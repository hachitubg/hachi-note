let chosenBook=-1,quiz=[],quizAt=0,missed=[],mode,shown,answered,visible=[],pool=[]
function bookOptions(index,all=false){return (all?`<option value="-1" ${index===-1?'selected':''}>Tất cả sổ</option>`:'')+data.books.map((b,k)=>`<option value="${k}" ${k===index?'selected':''}>${esc(b.title)}</option>`).join('')}
function practice(text='한글',idx=data.books.findIndex(b=>b.quick)){
 if(idx<0&&data.books.length)idx=0
 const sample=[...new Set(['한글','안녕','사랑','한국어','가나다라마',...data.books.flatMap(b=>b.words.map(w=>w[0])).filter(w=>[...w].length<=10)])]
 shell(1,`<div class="study"><h1>Luyện viết Hangul</h1><p class="lead">Đọc mẫu, tô theo chữ mờ rồi thử viết lại ở hàng trống.</p><div class="panel"><label>Chữ muốn luyện<input lang="ko" id="phrase" value="${esc(text)}" maxlength="10" placeholder="Nhập tối đa 10 chữ"></label>
 <div class="pick">${sample.slice(0,9).map((t,k)=>`<button class="pill" data-do="sample:${k}">${esc(t)}</button>`).join('')}</div><div class="readingListen"><div class="reading" id="phonetic"></div>${speaker(text)}${speedSelect()}</div><div class="guideletters"></div>
 <label>Lưu trang luyện vào<select id="destination">${bookOptions(idx)}<option value="-1">Tạo sổ Luyện viết</option></select></label>
 ${btn('startWrite','pen','Mở trang luyện viết')}</div></div>`)
 const update=()=>{refreshListen($('.readingListen'),$('#phrase').value);const value=$('#phrase').value.replace(/\s/g,'');let arr=Array.from(value);document.getElementById("phonetic").textContent=readingFor(document.getElementById("phrase").value);$('.guideletters').innerHTML=Array.from({length:Math.max(5,Math.ceil(arr.length/5)*5)},(_,j)=>`<span>${esc(arr[j]||'')}</span>`).join('');$('[data-do=startWrite]').disabled=!value;document.querySelectorAll('.pill').forEach((el,j)=>el.classList.toggle('active',sample[j]===value))}
 actions.sample=k=>{$('#phrase').value=sample[k];update()};$('#phrase').oninput=update;update()
}
function startWrite(){
 let i=+$('#destination').value,text=$('#phrase').value.trim()
 if(!text)return
 let p=page(2,text)
 if(i===-1)i=data.books.push({title:'Luyện viết',art:0,color:4,last:0,pages:[p],words:[]})-1
 else{let b=data.books[i];b.last=b.pages.push(p)-1}
 save();openBook(i,true)
}
let group='all'
function groups(){return [...data.lists,['other','Chưa phân loại']]}
function groupName(id){return groups().find(g=>g[0]===id)?.[1]||'Tất cả thẻ'}
function cards(i){return +i===-2?data.loose:data.books[+i].words}
function entries(i=-1){
 const all=data.books.flatMap((b,k)=>+i===-1||+i===k?b.words.map((w,j)=>({w,i:k,j})):[])
 return +i===-1?all.concat(data.loose.map((w,j)=>({w,i:-2,j}))):all
}
function wordList(list,mini=false){
 return `<div class="wlist">${list.map(({w:[ko,vi,pron,g],i,j})=>`<div class="between"><button data-do="word:${i}:${j}" title="Sửa thẻ"><b lang="ko">${esc(ko)}</b> <span class="reading">${esc(pron)}</span><small>${esc(vi)}</small>${mini||group==='all'?`<small class="tag">${esc(groupName(g))}</small>`:''}</button>${speaker(ko)}${!mini&&ko.length<=10?ib('trace:'+i+':'+j,'pen','Luyện viết '+ko):''}${ib('deleteword:'+i+':'+j,'trash','Xóa thẻ '+ko)}</div>`).join('')||'<p class="lead">Chưa có thẻ nào ở đây.</p>'}</div>`
}
function vocab(i){
 modal('Thẻ từ · '+data.books[i].title,`<p>Chạm vào thẻ để sửa phiên âm hoặc chuyển danh sách.</p>${btn('word:'+i,'plus','Thêm thẻ','soft')} ${btn('learn:'+i,'game','Ôn sổ này','soft')}${speeds()}${wordList(entries(i),true)}`)
}
function returnWords(i,g){
 if(tab===2&&!document.body.classList.contains('editing')){if(g)group=g;review()}
 else{if(!document.body.classList.contains('editing'))shelf();else repaint();vocab(i)}
}
function word(i,j){
 const old=cards(i)[j],inStudy=tab===2&&!document.body.classList.contains('editing')
 const listId=old?.[3]||(inStudy&&group!=='all'?group:'other')
 form(old?'Sửa thẻ':'Thêm thẻ',`<label>Danh sách<select name="list">${groups().map(([id,name])=>`<option value="${id}" ${id===listId?'selected':''}>${esc(name)}</option>`).join('')}<option value="newlist">＋ Tạo danh sách mới</option></select></label>
 <div hidden id="newlist"><label>Tên danh sách<input name="fresh" maxlength="45"></label></div>
 <label for="cardKorean">Tiếng Hàn</label><div class="editListen"><input id="cardKorean" name="ko" lang="ko" value="${esc(old?.[0]||'')}" placeholder="사랑" required maxlength="60">${speaker(old?.[0]||"")}${speedSelect()}</div>
 <label>Phiên âm<input name="pron" value="${esc(old?.[2]||'')}" placeholder="sa-rang" maxlength="300" autocapitalize="none"></label><small>Tự gợi ý khi nhập tiếng Hàn. Bạn có thể sửa lại.</small>
 <label>Nghĩa tiếng Việt<input name="vi" value="${esc(old?.[1]||'')}" placeholder="Tình yêu" required maxlength="90"></label>
 ${inStudy&&!old?`<label>Gắn với sổ<select name="dest"><option value="-2">Không gắn sổ</option>${bookOptions(+i)}</select></label>`:''}<div class="danger" id="issue"></div>`,'Lưu thẻ',f=>{
 let g=f.get('list'),ko=f.get('ko').trim(),vi=f.get('vi').trim()
 if(!ko||!vi){$('#issue').textContent='Nhập cả tiếng Hàn và nghĩa nhé.';return}
 if(g==='newlist'){g=createGroup(f.get('fresh'));if(!g)return}
 const dest=f.has('dest')?+f.get('dest'):+i
 const w=[ko,vi,f.get('pron').trim()||roman(ko),g]
 if(old)cards(i)[j]=w;else cards(dest).unshift(w)
 if(inStudy&&chosenBook!==-1)chosenBook=dest<0?-1:dest
 save();returnWords(i,g)
 })
 const fields=pop.querySelector('form').elements
 fields.ko.oninput=()=>{refreshListen($('.editListen'),fields.ko.value);fields.pron.value=roman(fields.ko.value)}
 fields.list.onchange=()=>{$('#newlist').hidden=fields.list.value!=='newlist';fields.fresh.required=!$('#newlist').hidden}
}
function createGroup(raw,id){
 const name=raw.trim()
 if(!name||groups().some(([key,title])=>key!==id&&title.toLowerCase()===name.toLowerCase())){$('#issue').textContent='Chọn tên khác, không để trống hoặc trùng tên.';return}
 if(id)data.lists.find(l=>l[0]===id)[1]=name
 else{id='g'+Date.now().toString(36);data.lists.push([id,name])}
 return id
}
function editGroup(id){
 form(id?'Đổi tên danh sách':'Tạo danh sách',`<label>Tên danh sách<input name="title" value="${id?esc(groupName(id)):''}" required maxlength="45" placeholder="VD. Mẫu câu ở công ty"></label><p id="issue" class="danger"></p>`,id?'Lưu tên':'Tạo danh sách',f=>{
 const g=createGroup(f.get('title'),id);if(!g)return;save();group=g;if(!id)chosenBook=-1;review()
 })
}
function groupsPage(){
 group='all';chosenBook=-1
 const every=entries()
 const groupsHtml=[...groups(),['all','Tất cả thẻ']].map(([g,title],k)=>{
 const set=g==='all'?every:every.filter(t=>t.w[3]===g)
 if(!set.length&&g==='other')return ''
 const color=({abc:0,words:3,talk:1,all:4,other:5})[g]??(k+5)%6
 return `<button class="listTile" data-do="group:${g}" style="--accent:${palette[color][0]}"><span class="listIcon">${({abc:'가',words:'책',talk:'안녕',all:icon('tiles',26),other:icon('card',26)})[g]||icon('book',26)}</span><span><b>${esc(title)}</b><small>${set.length} thẻ</small></span></button>`
 }).join('')
 shell(2,`<div class="study"><div class="between"><h1>Ôn tập</h1>${btn('newgroup','plus','Tạo danh sách')}</div><p class="lead">Chọn một danh sách để học hoặc thêm thẻ mới.</p>${arcadeLink()}<div class="listGrid">${groupsHtml}</div><div class="between listExtra">${btn('word:-2','plus','Thêm thẻ','soft')}${btn('reading',null,'Cách đọc phiên âm','linkbtn')}</div>
 <h2>Ôn theo sổ</h2><div class="bookRow">${data.books.map((b,k)=>`<button data-do="learn:${k}"><img src="art${b.art}.webp" alt=""><span>${esc(b.title)}</span><small>${b.words.length} thẻ</small></button>`).join('')}</div></div>`)
}
function review(){
 if(!data.books[chosenBook])chosenBook=-1
 const src=entries(chosenBook)
 if(!groups().some(g=>g[0]===group))group='all'
 pool=src.filter(e=>group==='all'||e.w[3]===group)
 const possible=new Set(pool.map(e=>e.w[1])).size>=2&&new Set(pool.map(e=>e.w[0])).size>=2
 const attached=chosenBook!==-1
 shell(2,`<div class="study"><div class="between"><button class="linkbtn" data-do="review">${icon('left',18)}Danh sách</button>${btn('reading',null,'Cách đọc phiên âm','linkbtn')}</div>
 <div class="between groupTitle"><h1>${esc(attached?data.books[chosenBook].title:groupName(group))}</h1>${!['all','other'].includes(group)?ib('groupmenu','more','Quản lý danh sách'):''}</div>
 ${attached?`<select class="groupselect" aria-label="Chọn danh sách trong sổ">${[['all','Tất cả danh sách'],...groups()].map(([id,n])=>`<option value="${id}" ${group===id?'selected':''}>${esc(n)}</option>`).join('')}</select>`:''}
 <div class="panel practiceBar"><div class="row">${btn('play:quiz','game','Trắc nghiệm')+btn('play:flip','card','Lật thẻ','soft')}</div>${pool.length?btn('games:list','game','Trò chơi luyện tập','allGames'):''}${possible?'':'<p>Cần hai thẻ khác từ và khác nghĩa để chơi trắc nghiệm.</p>'}</div>
 <div class="between"><h2>${pool.length} thẻ</h2>${btn('word:'+(attached?chosenBook:-2),'plus','Thêm thẻ','soft')}</div>
 <input id="wordSearch" type="search" placeholder="Tìm từ, phiên âm hoặc nghĩa" aria-label="Tìm thẻ">${speeds()}<div id="wordBody">${wordList(pool)}</div></div>`)
 if(attached)$('.groupselect').onchange=e=>{group=e.target.value;review()}
 $('#wordSearch').oninput=e=>{stopReading();const query=e.target.value.toLowerCase().replace(/[-\s]/g,'');$('#wordBody').innerHTML=wordList(pool.filter(({w})=>w.slice(0,3).some(s=>s.toLowerCase().replace(/[-\s]/g,'').includes(query))))}
 $('[data-do="play:quiz"]').disabled=!possible;$('[data-do="play:flip"]').disabled=!pool.length
}
Object.assign(actions,{
 review:groupsPage,returnList:review,group:id=>{group=id;chosenBook=-1;review()},newgroup:()=>editGroup(),renamegroup:()=>editGroup(group),
 groupmenu:()=>modal(groupName(group),btn('renamegroup','pen','Đổi tên','menu')+btn('dropgroup','trash','Xóa danh sách','menu danger')),
 dropgroup:()=>confirmDo('Xóa danh sách?','Tất cả thẻ trong danh sách này sẽ chuyển sang “Chưa phân loại”. Các thẻ vẫn nằm trong sổ gốc.','Chuyển thẻ và xóa',()=>{
 entries().forEach(({w})=>{if(w[3]===group)w[3]='other'});data.lists=data.lists.filter(l=>l[0]!==group);save();groupsPage()
 }),reading:readingHelp,
 practice:()=>practice(),startWrite,learn:i=>{chosenBook=+i;group='all';review()},vocab,word,
 trace:(i,j)=>practice(cards(i)[j][0],+i<0?undefined:+i),
 deleteword:(i,j)=>confirmDo('Xóa thẻ?',cards(i)[j].slice(0,2).join(' · '),'Xóa thẻ',()=>{cards(i).splice(+j,1);save();returnWords(i)}),
 play:m=>play(m),retry:()=>play(mode,missed),answer,advance,
 flip:()=>{$('.cardface span').textContent=quiz[quizAt].w[1];$('.answers').innerHTML=btn('forgot',null,'Chưa nhớ','soft')+btn('advance',null,'Đã nhớ')},forgot:()=>{missed.push(quiz[quizAt]);advance()}
})

function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function play(m,items=pool){mode=m;quiz=shuffle(items);quizAt=0;missed=[];question()}
function question(){
 answered=false
 if(quizAt===quiz.length){shell(2,`<div class="study"><div class="summary panel"><img src="avatar.svg" alt=""><h1>${missed.length?'Cố lên, '+esc(data.name)+'!':'Giỏi lắm, '+esc(data.name)+'!'}</h1><p class="lead">${mode==='flip'?'Đã nhớ':'Trả lời đúng'} ${quiz.length-missed.length}/${quiz.length} thẻ.</p>${missed.length?btn('retry','redo','Ôn lại '+missed.length+' thẻ còn nhầm'):btn('play:'+mode,'redo','Ôn lại từ đầu')}<br><br>${btn('returnList','card','Về danh sách từ','soft')}</div></div>`);return}
 const [ko,vi]=quiz[quizAt].w
 const alternatives=shuffle([...new Set(pool.filter(t=>t.w[0]!==ko).map(t=>t.w[1]).filter(v=>v!==vi))]).slice(0,3)
 shown=shuffle([vi,...alternatives])
 const flip=mode==='flip'
 shell(2,`<div class="study"><div class="between"><h2>${flip?'Lật thẻ':'Trắc nghiệm'} · ${quizAt+1}/${quiz.length}</h2>${ib('returnList','close','Kết thúc')}</div><div class="progress"><div style="width:${100*quizAt/quiz.length}%"></div></div>
 <div class="panel listenCard"><button class="cardface" ${flip?'data-do="flip"':'disabled style="opacity:1"'}><strong lang="ko">${esc(ko)}</strong><small class="reading">${esc(quiz[quizAt].w[2])}</small><span>${flip?'Chạm để xem nghĩa':'Nghĩa nào là đúng?'}</span></button><div class="quizListen">${speaker(ko)}${speeds('')}</div></div>
 <div class="answers">${flip?'':shown.map((s,k)=>btn('answer:'+k,null,s,'answer')).join('')}</div><div class="between nextline" aria-live="polite"></div></div>`)
}
function answer(k){
 if(answered)return;answered=true
 const vi=quiz[quizAt].w[1],good=shown[k]===vi
 if(!good)missed.push(quiz[quizAt])
 document.querySelectorAll('.answer').forEach((b,j)=>{b.disabled=true;if(shown[j]===vi){b.classList.add('right');b.insertAdjacentHTML('afterbegin',icon('tick'))}else if(+k===j)b.classList.add('wrong')})
 $('.nextline').innerHTML=`<p class="bold">${good?'Chính xác!':'Đáp án đúng là “'+esc(vi)+'”.'}</p>${btn('advance',null,quizAt===quiz.length-1?'Xem kết quả':'Câu tiếp')}`
}
function advance(){recordReview(quiz[quizAt].w,!missed.includes(quiz[quizAt]));quizAt++;question()}
