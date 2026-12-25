'use strict'
const dictMap=new Map()
function registerWord(k,v,base=k){
 if(!dictMap.has(k))dictMap.set(k,{k,v,base,samples:[]})
 return dictMap.get(k)
}
for(const s of scenes)for(const [k,v] of s.words)registerWord(k,v)
for(const row of wordGloss.split('\n')){
 const [k,def]=row.split('='),[v,base]=def.split(':')
 registerWord(k,v,base)
}
const infinitives=`하다 làm|있다 có, ở|되다 trở thành, được|없다 không có|가다 đi|오다 đến|보다 xem, thử|먹다 ăn|마시다 uống|자다 ngủ|알다 biết|주다 cho, làm giúp|듣다 nghe|받다 nhận|나오다 đi ra|배우다 học|좋다 tốt|들다 cầm, tốn, đi vào|들어가다 đi vào|걸리다 mất thời gian|걸다 treo, gọi|보이다 trông thấy, có vẻ|제출하다 nộp|타다 đi bằng phương tiện|열다 mở|놀다 chơi|사다 mua|팔다 bán|맵다 cay|크다 lớn|작다 nhỏ|쓰다 viết, dùng|춥다 lạnh|덥다 nóng|쉽다 dễ|어렵다 khó|맞다 đúng, vừa|맞추다 điều chỉnh|다르다 khác|이야기하다 trò chuyện|생기다 xuất hiện|만나다 gặp|내다 trả, nộp|웃다 cười|피곤하다 mệt|듣기 kỹ năng nghe|읽다 đọc|말하다 nói|살다 sống|재미있다 thú vị|끝나다 kết thúc|맡기다 gửi nhờ|괜찮다 ổn|아프다 đau|신다 đi giày|걸어가다 đi bộ|씻다 rửa|씻기다 tắm rửa cho|작성하다 soạn, viết|알리다 thông báo|놓다 đặt xuống|두다 để|놓치다 bỏ lỡ|좋아하다 thích|기다리다 đợi|읽기 kỹ năng đọc|전화하다 gọi điện|이해하다 hiểu|지우다 xóa|연장하다 gia hạn|예약하다 đặt chỗ|운동하다 tập thể dục|필요하다 cần|찍다 chụp|기억나다 nhớ ra|행복하다 hạnh phúc|예쁘다 đẹp|찾다 tìm|물어보다 hỏi|담당하다 phụ trách|끝내다 hoàn tất|입다 mặc|주문하다 đặt món|학교 trường học|친구 bạn bè|커피 cà phê|사랑 tình yêu|사랑하다 yêu|사랑해요 tôi yêu bạn|감사합니다 xin cảm ơn|감사하다 biết ơn|고맙다 cảm ơn|미안하다 xin lỗi|저 tôi|이것 cái này|그것 cái đó|아니다 không phải|어디 đâu|열 mười, sốt|씨 anh, chị (cách gọi)|수 khả năng, số lượng`
for(const r of infinitives.split('|')){
 const i=r.indexOf(' '),k=r.slice(0,i),v=r.slice(i+1)
 registerWord(k,v)
}
dictMap.get('열').v='mười / sốt'
dictMap.get('배').v='bụng, tàu thủy, quả lê'
dictMap.get('안').v='không (phủ định), bên trong'
dictMap.get('일').v='việc, ngày, một (Hán Hàn)'
dictMap.get('저도').base='저'
dictMap.get('저도').v='tôi cũng vậy'
const glossIn=(k,line)=>{
 let e=dictMap.get(k)
 const pick=(v,base=k)=>({...e,v,base})
 if(k==='열'&&line.includes('열 시'))return pick('mười')
 if(k==='안')return pick('không (phủ định)')
 if(k==='이')return pick(line.includes('이 인분')?'hai (Hán Hàn)':'này')
 if(k==='네')return pick(/네 (명|시|개|장)/.test(line)?'bốn':'vâng')
 if(k==='일'&&line.includes('무슨 일'))return pick('việc, chuyện')
 if(k==='일'&&line.includes('일 번'))return pick('một')
 if(k==='일'&&line.includes('일 호선'))return pick('một')
 if(k==='들어요'&&line.includes('마음에'))return pick('hợp ý, ưng','들다')
 if(k==='들어요'&&line.includes('비용'))return pick('tốn','들다')
 if(k==='밖에'&&line.includes('밖에 눈'))return pick('bên ngoài','밖')
 if(k==='분')return pick('phút')
 if(k==='가'&&line.includes('가 보고'))return pick('đi','가다')
 if(k==='이게'||k==='이거')return pick('cái này','이것')
 return e
}
const recurring=new Map()
for(const s of scenes)for(const p of s.lines)for(const k of tokensOf(p[0]))recurring.set(k,(recurring.get(k)||0)+1)
for(const s of scenes){
 const pool=new Set()
 for(const [j,p] of s.lines.entries())for(const k of tokensOf(p[0])){
 const e=glossIn(k,p[0]);if(!e)continue
 const root=dictMap.get(e.base)
 for(const record of new Set([dictMap.get(k),root]))if(!record.samples.some(v=>v[0]===p[0]))record.samples.push([...p,s.id,j])
 pool.add(k)
 }
 if(!s.words.length){
 const picked=new Set()
 for(const k of [...pool].sort((a,b)=>recurring.get(a)-recurring.get(b))){
 const entry=dictMap.get(k),root=dictMap.get(entry.base)
 const chosen=root&&root.v.length<=30&&!['차','배','안','것','이','수','일','분'].includes(root.k)?root:entry
 if(picked.has(chosen.k)||s.words.some(([t,v])=>v===chosen.v||t===chosen.k))continue
 picked.add(chosen.k);s.words.push([chosen.k,chosen.v]);if(s.words.length===4)break
 }
 }
}
const suffixNotes={
 은:'nêu chủ đề sau phụ âm',는:'nêu chủ đề hoặc đối chiếu',가:'đánh dấu chủ ngữ',이:'đánh dấu chủ ngữ',을:'đánh dấu tân ngữ',를:'đánh dấu tân ngữ',에:'nơi chốn, đích đến hoặc thời điểm',에서:'nơi diễn ra hành động hoặc nơi xuất phát',으로:'hướng, phương tiện hoặc cách thức',로:'hướng, phương tiện hoặc cách thức',도:'cũng, cả',만:'chỉ',부터:'từ, bắt đầu',까지:'đến tận, kể cả',보다:'mốc so sánh',하고:'và, cùng với',한테:'đến người nhận',과:'và, với',와:'và, với',의:'quan hệ sở hữu',마저:'ngay cả',마다:'mỗi',씩:'chia đều theo đơn vị',이에요:'là, theo sau phụ âm',예요:'là, theo sau nguyên âm',입니다:'là, trang trọng',에서는:'nêu nơi làm chủ đề',에는:'nhấn vào thời điểm hoặc nơi',에도:'cả ở, ngay cả lúc',에서도:'cả ở nơi đó',에게:'người nhận',이라면:'nếu là'
}
function explainForm(e){
 const {k,base}=e
 if(base!==k&&k.startsWith(base)&&suffixNotes[k.slice(base.length)])return k.slice(base.length)+' · '+suffixNotes[k.slice(base.length)]
 const special={안녕하세요:'Lời chào lịch sự. 안녕하다 kết hợp với đuôi kính ngữ -(으)세요.',감사합니다:'감사하다 kết hợp với đuôi trang trọng -ㅂ니다.',한:'하나 → 한 trước đơn vị đếm.',두:'둘 → 두 trước đơn vị đếm.',세:'셋 → 세 trước đơn vị đếm.',네:'넷 → 네 trước đơn vị đếm. Khi đáp lời, 네 có nghĩa là vâng.',제가:'저 + 가 → 제가 · tôi làm chủ ngữ.',게:'것이 → 게 · dạng rút gọn khi nói.',건:'것은 → 건 · nêu chủ đề.',걸:'것을 → 걸 · làm tân ngữ.',뭘:'무엇을 → 뭘 · hỏi về đối tượng của hành động.',나서:'-고 나서 · sau khi làm xong.',달걀밖에:'밖에 đi với phủ định, nghĩa là chỉ còn.',개씩요:'씩 · chia theo từng đơn vị, 요 để nói lịch sự.'}
 if(special[k])return special[k]
 if(base===k)return ({수:'수 있다 diễn đạt khả năng thực hiện.',것:'Danh từ phụ thuộc, dùng để gọi tên một việc hoặc một thứ.',씨:'Đặt sau tên để gọi lịch sự.',안:'Phủ định ngay trước động từ hoặc tính từ.',못:'Đặt trước động từ để nói không thể làm.',명:'Dùng để đếm người.',잔:'Dùng để đếm đồ uống theo ly.',개:'Đơn vị đếm đồ vật.',좀:'Giúp lời nhờ nhẹ nhàng hơn.',네:'Có thể là lời đáp hoặc số bốn trước đơn vị đếm.',때:'Mốc thời gian xảy ra hành động.'})[k]||''
 if(!base.endsWith('다'))return ''
 for(const [re,tip] of [
 [/거나$/,'-거나 · nêu một lựa chọn'],[/아도$|어도$|해도$/,'-아/어도 · dù có làm, kết hợp với 되다 để hỏi hoặc cho phép'],[/고도$/,'-고도 · dù đã làm'],[/거든요$/,'-거든요 · giải thích lý do hoặc hoàn cảnh'],[/는데요?$/,'-는데 · nêu bối cảnh, mở lời hoặc đối chiếu'],
 [/자마자$/,'-자마자 · ngay khi'],[/느라고$/,'-느라고 · vì bận làm gì'],[/더라도$/,'-더라도 · cho dù'],[/더라고요$/,'-더라고요 · kể lại trải nghiệm trực tiếp'],[/지만$/,'-지만 · nối hai ý tương phản'],[/다가$/,'-다가 · đang làm thì chuyển sang việc khác'],[/면서$/,'-(으)면서 · hai hành động đồng thời'],[/려고요?$/,'-(으)려고 · có ý định'],[/기로$/,'-기로 하다 · quyết định'],[/[았었였셨했]|[갔봤줬졌췄뒀됐냈웠샀켰썼웠]/,'-았/었- · việc hoặc trạng thái trong quá khứ'],[/겠/,'-겠- · ý định, suy đoán hoặc lời hỏi lịch sự'],[/세요$/,'-(으)세요 · kính ngữ hoặc lời đề nghị'],[/까요$/,'-(으)ㄹ까요 · gợi ý hoặc hỏi ý kiến'],[/게요$/,'-(으)ㄹ게요 · hứa hoặc nhận làm'],[/면$/,'-(으)면 · điều kiện'],[/고$/,'-고 · nối hành động hoặc kết hợp với động từ theo sau'],[/서$/,'-아/어서 · lý do hoặc trình tự'],[/기$/,'-기 · biến hành động thành danh từ'],[/네요$/,'-네요 · điều vừa nhận thấy'],[/나요$/,'-나요 · hỏi nhẹ nhàng'],[/는$/,'-는 · bổ nghĩa cho danh từ phía sau'],[/요$/,'Đuôi 요 · lời nói lịch sự'],[/니다$/,'Đuôi câu trang trọng']
 ])if(re.test(k))return tip
 return ''
}
const dictKeys=new WeakMap()
const cleanLookup=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').normalize('NFC').replace(/[\s.,?!-]+/g,'')
let dicRows=[],dicLimit=25,personalOnly=false,popupWord=null
function dictionary(){
 shell(3,`<div class="academy dictScreen">${backTo('road','Học tập')}<div class="between"><h1>Từ điển Hàn – Việt</h1>${ib('newTerm','plus','Thêm từ cá nhân','active')}</div>
 <div class="dictSearch"><input type="search" aria-label="Tra từ" placeholder="Tiếng Hàn, tiếng Việt, phiên âm…" id="dictQ" autocorrect="off" autocomplete="off">
 <div class="between"><small id="dicCount"></small>${btn('onlyMine','word','Của tôi','linkbtn')}</div></div><div id="dictList"></div></div>`)
 $('#dictQ').oninput=()=>{dicLimit=25;renderDict()};renderDict()
}
function renderDict(){
 const own=entries().map(({w,i,j})=>({k:w[0],v:w[1],pro:w[2],i,j,base:dictMap.get(w[0])?.base||w[0],mine:true}))
 const q=cleanLookup($('#dictQ').value.trim()),seen=new Set()
 const result=[]
 for(const e of [...own,...(personalOnly?[]:dictMap.values())]){
 const id=[e.k,cleanLookup(e.v)].join('\n');if(seen.has(id))continue
 seen.add(id)
 if(q&&!dictKeys.has(e))dictKeys.set(e,[cleanLookup(e.k),cleanLookup(e.v),cleanLookup(e.pro||roman(e.k))])
 const [ko,vi,pro]=dictKeys.get(e)||[]
 const score=!q?0:ko===q?1:vi===q||pro===q?2:ko.startsWith(q)||vi.startsWith(q)?3:ko.includes(q)||vi.includes(q)||pro.includes(q)?4:0
 if(!q||score)result.push({e,score})
 }
 dicRows=result.sort((a,b)=>a.score-b.score).map(d=>d.e)
 $('#dicCount').textContent=dicRows.length+' mục · '+(personalOnly?'Thẻ cá nhân':'Tất cả')
 $('[data-do=onlyMine]').setAttribute('aria-pressed',personalOnly)
 $('#dictList').innerHTML=dicRows.slice(0,dicLimit).map((e,i)=>`<div class="dicRow"><button data-do="term:${i}"><b lang="ko">${esc(e.k)}</b> ${e.mine?icon('word',15):''}<small>${esc(e.pro||roman(e.k))}</small><span>${esc(e.v)}</span></button>${speaker(e.k)}</div>`).join('')+(dicRows.length>dicLimit?btn('moreTerms',null,'Xem thêm','soft wide'):'')+(!dicRows.length?`<p>Chưa có mục phù hợp. Thử một phần của từ hoặc thêm thẻ riêng.</p>${btn('newTerm','plus','Thêm thẻ')}`:'')
}
function termEditor(row){
 const q=$('#dictQ').value,ko=row?.k||(/[가-힣]/.test(q)?q:''),vi=row?.v||(ko?'':q)
 form(row?'Sửa thẻ':'Thêm từ cá nhân',`<label>Tiếng Hàn<input name="ko" required maxlength="60" value="${esc(ko)}"></label><label>Nghĩa tiếng Việt<input name="vi" required maxlength="120" value="${esc(vi)}"></label><label>Phiên âm<input name="pron" value="${esc(row?.pro||roman(ko))}" placeholder="Tự điền khi lưu" maxlength="220"></label>`,'Lưu vào từ điển',f=>{
 const k=f.get('ko').trim(),v=f.get('vi').trim();if(!k||!v)return
 const p=f.get('pron').trim()||roman(k)
 if(row){const prev=cards(row.i)[row.j];cards(row.i)[row.j]=[k,v,p,prev[3]]}
 else addToDic({k,v,pro:p})
 save();pop.close();$('#dictQ').value=k;renderDict()
 })
 pop.querySelector('[name=ko]').oninput=e=>pop.querySelector('[name=pron]').value=roman(e.target.value)
}
function addToDic(e){
 if(entries().some(({w})=>w[0]===e.k&&w[1]===e.v))return false
 if(!data.lists.some(l=>l[0]==='mydict'))data.lists.push(['mydict','Từ điển của tôi'])
 data.loose.unshift([e.k,e.v,e.pro||roman(e.k),'mydict']);save();return true
}
function termDetail(e,lesson=null,j=0){
 stopReading();popupWord=e
 const match=dictMap.get(e.k),samples=match?.samples||[],s=lesson==null?null:scenes[lesson]
 const note=explainForm(e)
 const saved=e.mine||entries().some(({w})=>w[0]===e.k&&w[1]===e.v)
 modal(s?'Từ trong câu':'Tra nghĩa',`<div class="dicDetail"><div class="between"><b lang="ko">${esc(e.k)}</b>${speaker(e.k)}</div><strong class="reading">${esc(e.pro||roman(e.k))}</strong><h3>${esc(e.v)}</h3>
 ${e.base!==e.k?`<div class="baseForm">Dạng gốc <b lang="ko">${esc(e.base)}</b> ${speaker(e.base)}</div>`:''}
 ${note?`<p class="tips">${esc(note)}</p>`:''}
 ${s?`<small>Bài ${pretty(s.id+1)} · ${esc(s.title)}</small>${phrase(...s.lines[j])}<div class="grammar"><b>${esc(s.pattern)}</b><p>${esc(s.note)}</p></div>`:samples.slice(0,2).map(([k,v,id])=>phrase(k,v)+btn('lesson:'+id,null,'Bài '+pretty(id+1)+' · '+scenes[id].title,'linkbtn')).join('')}
 <div class="dicButtons">${e.mine?btn('editTerm','pen','Sửa thẻ','soft'):saved?'<span>✓ Đã lưu</span>':btn('saveTerm','word','Lưu từ','soft')}${e.k.length<=10?btn('traceTerm','write','Luyện viết','soft'):''}</div></div>`)
}
function linkedLine(s,j){
 const [k,v]=s.lines[j]
 const linked=k.replace(/[가-힣]+/gu,w=>`<button lang="ko" class="lexWord" data-do="analyze:${s.id}:${j}:${w}">${w}</button>`)
 return phrase(k,v).replace(esc(k),linked)
}
Object.assign(actions,{dictionary,newTerm:()=>termEditor(),editTerm:()=>termEditor(popupWord),
 moreTerms:()=>{dicLimit+=30;renderDict()},onlyMine:()=>{personalOnly=!personalOnly;dicLimit=25;renderDict()},
 term:n=>termDetail(dicRows[n]),traceTerm:()=>practice(popupWord.k),
 saveTerm:()=>{if(addToDic(popupWord))toast('Đã lưu vào Từ điển của tôi');pop.close();if($('#dictQ'))renderDict()},
 analyze:(n,j,k)=>termDetail(glossIn(k,scenes[n].lines[j][0]),+n,+j)})
