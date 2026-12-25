'use strict'
let gameSource='all',gameLesson=0,round=null
const gameTypes=[
 ['match','Ghép cặp','Nối tiếng Hàn với nghĩa',2,'#e4d9ff'],
 ['ear','Nghe và chọn','Nghe trước, tìm nghĩa sau',10,'#c8edff'],
 ['build','Xếp câu','Sắp xếp các từ hoặc âm tiết',0,'#ffdfb7'],
 ['gap','Ô chữ còn thiếu','Điền âm tiết bị che',17,'#ffdaea'],
 ['reply','Đáp lời','Chọn lời đáp trong hội thoại',4,'#c2f1e3']
]
const arcadeLink=()=>`<div class="gameBanner"><button data-do="games:all">${art(10)}<span><strong>Phòng trò chơi</strong><small>5 cách luyện · ${progressData.stars} điểm</small></span>${icon('game',28)}</button></div>${dueCards().length?btn('games:due','clock','Ôn '+dueCards().length+' thẻ đến hạn','soft wide'):''}`
function packWords(src){
 if(src==='lesson')return courseRows(scenes[gameLesson])
 if(src==='abc')return allLetters.map(r=>r.slice())
 if(src==='due')return dueCards()
 if(src==='list')return pool.map(t=>t.w.slice(0,3))
 if(src==='saved')return entries().map(e=>e.w.slice(0,3))
 if(src==='current')return courseRows(scenes[nextUp()])
 return scenes.flatMap(courseRows)
}
function dedup(list){
 const ks=new Set(),vs=new Set()
 return list.filter(([ko,vi])=>{
 const k=ko.toLowerCase().replace(/[\s.,?!]/g,''),v=vi.trim().toLowerCase()
 if(!k||!v||ks.has(k)||vs.has(v))return false
 ks.add(k);vs.add(v);return true
 })
}
function piecesFor(ko){const p=ko.trim().split(/\s+/);return p.length>1?p:Array.from(ko.replace(/[.?!,]/gu,''))}
function candidates(type){
 const raw=packWords(gameSource)
 if(type==='reply'){
 const chapters=gameSource==='lesson'?[scenes[gameLesson]]:gameSource==='current'?[scenes[nextUp()]]:scenes
 return chapters.flatMap(s=>s.lines.map((_,i)=>i).filter(i=>i%2).map(idx=>({pair:s.lines[idx],prompt:s.lines[idx-1],scene:s})))
 }
 let items=dedup(raw)
 if(gameSource==='due'&&items.length>0&&items.length<4&&['match','ear'].includes(type)){
 const extra=items.every(([k])=>spokenLetters.has(k))?allLetters:scenes.flatMap(s=>s.words)
 items=dedup([...items,...shuffle(extra)]).slice(0,4)
 }
 if(type==='build')items=items.filter(r=>{const p=piecesFor(r[0]);return p.length<=16&&new Set(p).size>1})
 if(type==='gap')items=items.filter(r=>r[0].match(/[가-힣]/g)?.length>=2)
 return items.map(pair=>({pair}))
}
function games(source='all',n=0){
 gameSource=source;gameLesson=+n
 const options=[['current','Bài đang học · '+scenes[nextUp()].title],['all','Tất cả '+scenes.length+' bài'],['saved','Tất cả thẻ cá nhân'],['abc','Bảng chữ cái'],['due','Đến hạn ôn · '+dueCards().length]]
 if(source==='list')options.unshift(['list',chosenBook>=0?data.books[chosenBook].title+' · '+groupName(group):groupName(group)])
 if(source==='lesson')options.unshift(['lesson','Bài '+pretty(gameLesson+1)+' · '+scenes[gameLesson].title])
 const dest=source==='lesson'?'lesson:'+gameLesson:source==='list'?'returnList':source==='abc'?'letters':'review'
 shell(2,`<div class="academy arcade"><div class="between">${backTo(dest,source==='lesson'?'Bài học':source==='list'?'Danh sách':source==='abc'?'Hangul':'Ôn tập')}<div class="score">${art(17)} ${progressData.stars} điểm</div></div>
 <h1>Phòng trò chơi</h1><label>Bộ thẻ<select id="gameSource">${options.map(([val,label])=>`<option value="${val}" ${val===source?'selected':''}>${esc(label)}</option>`).join('')}</select></label>
 ${source==='due'&&!dueCards().length?'<p class="tips">Bạn đã ôn hết thẻ đến hạn. Chọn bộ thẻ khác để chơi tiếp nhé.</p>':source==='due'&&dueCards().length<4?'<p class="lead">Khi có ít thẻ, trò ghép cặp và nghe sẽ thêm lựa chọn từ cùng bộ chữ hoặc từ vựng cơ bản.</p>':''}<div class="pickGame">${gameTypes.map(([type,name,desc,pic,c])=>{
 const count=candidates(type).length,disabled=type==='reply'?!['all','lesson','current'].includes(source):count<(['match','ear'].includes(type)?2:1)
 return `<button style="--game:${c}" data-do="startRound:${type}" ${disabled?'disabled':''}>${art(pic)}<span><strong>${name}</strong><small>${disabled?(type==='reply'?'Chọn bộ bài hội thoại':type==='match'||type==='ear'?'Cần hai thẻ khác nghĩa':'Cần từ có nhiều âm tiết'):desc}</small></span></button>`}).join('')}</div>
 <p class="lead">Mỗi lượt đúng ngay lần đầu được 10 điểm. Câu nhầm sẽ xuất hiện trong phần ôn đến hạn.</p></div>`)
 $('#gameSource').onchange=e=>games(e.target.value,gameLesson)
}
function startRound(type,retry=false){
 const source=retry?round.source:candidates(type)
 let items=retry?round.errors.slice():shuffle(source)
 if(type==='ear'&&gameSource==='due'&&!retry){
 const due=new Set(dueCards().map(p=>p[0]))
 items=items.filter(c=>due.has(c.pair[0]))
 }
 if(type==='build'&&source.some(c=>c.pair[0].includes(' '))&&!retry)items.sort((a,b)=>Number(b.pair[0].includes(' '))-Number(a.pair[0].includes(' ')))
 if(type==='match'&&items.length===1)items=items.concat(source.filter(c=>c.pair[0]!==items[0].pair[0]).slice(0,3))
 if(!items.length)return games(gameSource,gameLesson)
 round={type,source,items:items.slice(0,type==='match'?4:6),errors:[],pos:0,points:0,locked:false,title:gameTypes.find(t=>t[0]===type)[1]}
 if(type==='match')return matchGame()
 gameTurn()
}
function roundHeader(){
 const {title,items,pos,points}=round
 return `<div class="between"><h2>${title}</h2>${ib('returnGames','close','Rời trò chơi')}</div><div class="gameProgress"><small>${round.type==='match'?pos:Math.min(pos+1,items.length)}/${items.length}</small><div class="meter"><div style="width:${100*pos/items.length}%"></div></div><b>${points} điểm</b></div>`
}
function award(item,win){
 if(!win)round.errors.push(item)
 else{round.points+=10;progressData.stars+=10}
 recordReview(item.pair,win)
}
function gameEnd(){
 const n=round.items.length-round.errors.length
 shell(2,`<div class="academy result panel">${art(n===round.items.length?17:5)}<h1>${n}/${round.items.length} câu đúng</h1><div class="score">+${round.points} điểm</div><p>${round.errors.length?'Nghe và nói lại những câu vừa nhầm.':'Bạn đã hoàn thành lượt chơi!'}</p>
 ${round.errors.length?speeds()+round.errors.map(({pair:p})=>phrase(...p.slice(0,2))).join(''):''}
 ${btn(round.errors.length?'retryRound':'startRound:'+round.type,'redo',round.errors.length?'Luyện lại câu nhầm':'Chơi tiếp')}
 ${btn('returnGames','game','Đổi trò chơi','soft')+(['lesson','current'].includes(gameSource)?btn('lesson:'+(gameSource==='current'?nextUp():gameLesson),null,'Về bài học','linkbtn'):'')}</div>`)
}
function matchGame(){
 const side=(lang)=>shuffle(round.items.map((it,j)=>`<button data-do="pickPair:${lang}:${j}" lang="${lang?'vi':'ko'}">${esc(it.pair[lang])}</button>`)).join('')
 round.chosen=[null,null];round.solved=new Set();round.mistakes=new Set()
 shell(2,`<div class="academy arcade">${roundHeader()}<p class="lead">Chạm một ô ở mỗi cột để ghép cặp.</p><div class="matches"><div>${side(0)}</div><div>${side(1)}</div></div><div id="pairMsg" aria-live="polite"></div></div>`)
}
function pickPair(lang,j){
 lang=+lang;j=+j
 const r=round;if(r.locked||r.solved.has(j))return
 const el=(side,i)=>$('[data-do="pickPair:'+side+':'+i+'"]')
 if(r.chosen[lang]!=null)el(lang,r.chosen[lang]).classList.remove('pairSelected')
 r.chosen[lang]=j;el(lang,j).classList.add('pairSelected')
 const [a,b]=r.chosen
 if(a===null||b===null)return
 const yes=a===b
 for(const button of [el(0,a),el(1,b)]){
 button.classList.remove('pairSelected')
 if(yes){button.classList.add('pairedOk');button.disabled=true;button.insertAdjacentHTML('afterbegin',icon('tick',16))}
 else{button.classList.remove('miss');void button.offsetWidth;button.classList.add('miss')}
 }
 r.chosen=[null,null]
 if(yes){
 r.solved.add(a);r.pos++;award(r.items[a],!r.mistakes.has(a))
 $('.gameProgress b').textContent=r.points+' điểm'
 $('.gameProgress small').textContent=r.pos+'/'+r.items.length
 $('.gameProgress .meter div').style.width=(100*r.pos/r.items.length)+'%'
 $('#pairMsg').innerHTML=`<div class="between"><b>${esc(r.items[a].pair[0])} · ${esc(r.items[a].pair[1])}</b>${speaker(r.items[a].pair[0])}</div>`
 if(r.pos===r.items.length)$('#pairMsg').insertAdjacentHTML('beforeend',btn('gameEnd','tick','Xem kết quả','prime wide'))
 }else{r.mistakes.add(a);$('#pairMsg').textContent='Chưa khớp. Chọn lại hai ô nhé.'}
}
function mixed(list){
 let result=shuffle(list)
 if(list.join(' ')===result.join(' '))result.push(result.shift())
 return result
}
function gameTurn(){
 const r=round
 if(r.pos>=r.items.length)return gameEnd()
 r.locked=false
 const it=r.items[r.pos],[ko,vi]=it.pair
 let prompt='',controls='',correct,wrong
 if(r.type==='build'){
 const pieces=piecesFor(ko)
 r.parts=mixed(pieces);r.chips=[];r.goal=pieces.join(' ')
 prompt=`<p>Xếp lại câu mẫu theo nghĩa tiếng Việt</p><h2>${esc(vi)}</h2><div class="quizListen">${speaker(ko)}${speeds('')}</div>`
 controls=`<div class="chosenTokens"></div><div class="freeTokens"></div><div class="between">${btn('resetChips','undo','Xếp lại','linkbtn')+btn('checkChips','tick','Kiểm tra')}</div>`
 }else{
 if(r.type==='ear'){
 correct=vi;wrong=shuffle(r.source.filter(t=>t.pair[0]!==ko).map(t=>t.pair[1]))
 prompt=`<p>Nghe tiếng Hàn và chọn nghĩa phù hợp.</p>${speaker(ko,'bigEar').replace('Nghe '+esc(ko),'Nghe câu hỏi')}${speeds('')}${btn('showHint',null,'Hiện chữ Hàn','linkbtn')}<div id="hint"></div>`
 }else if(r.type==='reply'){
 correct=ko;wrong=shuffle(it.scene.lines.filter((p,k)=>k%2===1&&p[0]!==ko).map(a=>a[0]))
 prompt=`<p>${it.scene.title}</p>${phrase(...it.prompt)}<small>Chọn câu đáp có nghĩa</small><h3>${esc(vi)}</h3>`
 }else{
 const letters=Array.from(ko),idx=shuffle(letters.map((c,i)=>/[가-힣]/.test(c)?i:-1).filter(i=>i>=0))[0]
 correct=letters[idx];letters[idx]='＿'
 wrong=shuffle([...new Set(Array.from(r.source.map(c=>c.pair[0]).join('')+'가나다라').filter(c=>c!==correct&&/[가-힣]/.test(c)))])
 prompt=`<p>Chọn âm tiết còn thiếu</p><h2 lang="ko">${esc(letters.join(''))}</h2><p>${esc(vi)}</p><div class="quizListen">${speaker(ko)+speedSelect()}</div>`
 }
 r.choices=shuffle([correct,...wrong.slice(0,3)]);r.correct=r.choices.indexOf(correct)
 controls=`<div class="answers">${r.choices.map((text,j)=>btn('gameAnswer:'+j,null,text,'answer')).join('')}</div>`
 }
 shell(2,`<div class="academy arcade play">${roundHeader()}<div class="panel gamePrompt">${prompt}</div>${controls}<section id="outcome" aria-live="polite"></section></div>`)
 if(r.type==='build')paintChips()
}
function paintChips(){
 const r=round
 $('.freeTokens').innerHTML=r.parts.map((v,j)=>`<button data-do="chip:${j}" ${r.chips.includes(j)||r.locked?'disabled':''}>${esc(v)}</button>`).join('')
 $('.chosenTokens').innerHTML=r.chips.map((k,j)=>`<button data-do="unChip:${j}" ${r.locked?'disabled':''}>${esc(r.parts[k])}</button>`).join('')||'<small>Chạm từng mảnh để ghép. Chạm lại để gỡ.</small>'
 $('[data-do=checkChips]').disabled=r.chips.length!==r.parts.length||r.locked
 $('[data-do=resetChips]').disabled=r.locked||!r.chips.length
}
function gradeTurn(choice){
 const r=round
 if(r.locked)return
 const it=r.items[r.pos],building=r.type==='build'
 r.locked=true
 const yes=building?r.chips.map(k=>r.parts[k]).join(' ')===r.goal:+choice===r.correct
 if(building)paintChips()
 else document.querySelectorAll('.answer').forEach((b,i)=>{
 b.disabled=true
 if(i===r.correct){b.classList.add('right');b.insertAdjacentHTML('afterbegin',icon('tick'))}
 else if(i===+choice)b.classList.add('wrong')
 })
 award(it,yes)
 $('.gameProgress b').textContent=r.points+' điểm'
 $('.gameProgress .meter div').style.width=(100*(r.pos+1)/r.items.length)+'%'
 $('#outcome').innerHTML=`<h3>${yes?'Đúng rồi! +10 điểm':building?'Thứ tự trong câu mẫu':'Cùng xem lại nhé'}</h3>${phrase(...it.pair.slice(0,2))}${btn('nextGame',null,r.pos===r.items.length-1?'Xem kết quả':'Tiếp tục','prime wide')}`
 $('#outcome').scrollIntoView({block:'nearest'})
}
Object.assign(actions,{games,startRound:t=>startRound(t),returnGames:()=>games(gameSource,gameLesson),retryRound:()=>startRound(round.type,true),
 pickPair,gameEnd,gameAnswer:gradeTurn,
 showHint:()=>{$('#hint').textContent=round.items[round.pos].pair[0]},
 chip:k=>{if(!round.locked&&!round.chips.includes(+k))round.chips.push(+k);paintChips()},
 unChip:k=>{round.chips.splice(+k,1);paintChips()},resetChips:()=>{round.chips=[];paintChips()},checkChips:()=>gradeTurn(-1),
 nextGame:()=>{round.pos++;gameTurn()}})
