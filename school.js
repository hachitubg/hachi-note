'use strict'
palette.push(['#ff746e','#bf3841'],['#ffbc44','#e07615'],['#ace75b','#64a724'],['#49c797','#118561'],['#4bdbeb','#1484aa'],['#7281fa','#474bc8'],['#404b87','#222451'],['#dab6ff','#9658da'],['#f572d4','#b83b9d'],['#ffc6af','#c87661'],['#d8ae86','#8d6049'],['#71859a','#3a4d69'])
const colorNames=['Tím','Hồng','Vàng','Xanh da trời','Xanh ngọc','Cam','San hô','Mật ong','Xanh non','Lá bạc hà','Xanh biển','Chàm','Xanh đêm','Tử đinh hương','Hồng tím','Đào','Nâu sữa','Xám xanh']
const artNames=['Sách','Cơm nắm','Hội thoại','Sữa dâu','Thỏ trắng','Hổ con','Hoa anh đào','Cung điện','Cà phê','Máy tính','Tai nghe','Máy ảnh','Ba lô','Máy bay','Tàu điện','Nắng','Mì ramyeon','Ngôi sao','Trái tim','Xương rồng']
paths.road='M2 9 12 4l10 5-10 5L2 9Zm4 2v6q6 5 12 0v-6m4-2v7'
paths.mic='M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6'
paths.chat='M3 4h18v13H9l-6 4V4Zm5 6h.1m3.9 0h.1m4 0h.1'
const extraJamo=[['ㄲ','Phụ âm căng kk · 쌍기역','ssang-gi-yeok'],['ㄸ','Phụ âm căng tt · 쌍디귿','ssang-di-geut'],['ㅃ','Phụ âm căng pp · 쌍비읍','ssang-bi-eup'],['ㅆ','Phụ âm căng ss · 쌍시옷','ssang-si-ot'],['ㅉ','Phụ âm căng jj · 쌍지읒','ssang-ji-eut'],...Array.from('ㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ',l=>[l,'Nguyên âm '+spokenLetters.get(l),vowels[l.charCodeAt(0)-12623]])]
extraJamo.forEach(a=>examples.set(a[0],a[2]))
const allLetters=[...alphabet,...extraJamo]
for(const [key,v] of Object.entries({'시예요':'si-ye-yo','몇':'myeot','몇몇':'myeon-myeot','어떻게':'eo-tteo-ke','어떤':'eo-tteon','같은':'ga-teun','작은':'ja-geun','맞아요':'ma-ja-yo','괜찮으세요':'gwaen-cha-neu-se-yo','괜찮아요':'gwaen-cha-na-yo','괜찮다':'gwaen-chan-ta','괜찮아요?':'gwaen-cha-na-yo?','없어요':'eop-seo-yo','없다':'eop-da','합니다':'ham-ni-da','좋다':'jo-ta','좋아해요':'jo-a-hae-yo','그렇게':'geu-reo-ke','십육':'sim-nyuk','같이':'ga-chi','한국어':'han-gu-geo','연락하다':'yeol-la-ka-da','연락할게요':'yeol-la-kal-ge-yo','할게요':'hal-ge-yo','읽어요':'il-geo-yo','한글':'han-geul','몇 시':'myeot si','잘 부탁드립니다':'jal bu-tak-deu-rim-ni-da','놓고':'no-ko','놓을까요':'no-eul-kka-yo','많이':'ma-ni','앞에서':'a-pe-seo','짧게':'jjal-ge','길이':'gi-ri','맛있다':'ma-sit-da','육천':'yuk-cheon','원이에요':'wo-ni-e-yo','만나요':'man-na-yo','같아요':'ga-ta-yo'}))examples.set(key,v)
const courseRows=s=>[...s.words,...s.lines].map(([k,v])=>[k,v,roman(k)])
const art=(i,cls='')=>`<img class="${cls}" src="art${i}.webp" alt="">`
const pretty=n=>String(n).padStart(2,'0')
const dayIndex=()=>{let d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
let progressData,lessonId=0,lessonView=0,roleState=null,checkpoint=-1,hiddenVi=false,hiddenRo=false
function initSchool(){
 const d=data.learning||{}
 const id=x=>Number.isInteger(x)&&x>=0&&x<scenes.length
 const log=Object.create(null)
 for(const r of Object.values(d.log||{})){
 if(!Array.isArray(r?.pair)||r.pair.length!==2||!r.pair.every(x=>typeof x==='string')||!Number.isInteger(r.due)||!Number.isInteger(r.level)||r.level<0||r.level>5)continue
 log[JSON.stringify(r.pair)]={pair:r.pair,due:r.due,level:r.level}
 }
 const nums=(a,limit)=>[...new Set(Array.isArray(a)?a.filter(n=>Number.isInteger(n)&&n>=0&&n<limit):[])]
 progressData=data.learning={done:nums(d.done,scenes.length),tests:nums(d.tests,stages.length),current:id(d.current)?d.current:0,log,marks:nums(d.marks,scenes.length),stars:Math.min(999999,Math.max(0,parseInt(d.stars,10)||0))}
 // Preserve existing cards, including edits and removals, when adding advanced letters.
 if(!d.extended&&data.lists.some(([id])=>id==='abc')){
 const seen=new Set(entries().map(e=>e.w[0]))
 for(const item of extraJamo)if(!seen.has(item[0]))data.loose.push([...item,'abc'])
 }
 progressData.extended=true
}
function completed(){return progressData.done.length}
function nextUp(){
 return progressData.done.includes(progressData.current)?(scenes.find(s=>!progressData.done.includes(s.id))?.id??progressData.current):progressData.current
}
function recordReview(w,ok){
 const pair=w.slice(0,2),key=JSON.stringify(pair),last=progressData.log[key]
 const level=ok?Math.min(5,(last?.level||0)+(last?.due>dayIndex()?0:1)):0
 progressData.log[key]={pair,due:dayIndex()+[0,1,3,7,14,30][level],level}
 save()
}
function dueCards(){return Object.values(progressData.log).filter(r=>r.due<=dayIndex()).sort((a,b)=>a.due-b.due).map(r=>[...r.pair,roman(r.pair[0])])}
function dailyLink(){
 const i=nextUp(),n=dueCards().length
 return `<section class="daily"><button data-do="lesson:${i}">${art(stages[Math.floor(i/6)][2])}<span><small>${completed()===scenes.length?'Học lại':('Bài '+pretty(i+1)+' · Giao tiếp')}</small><b>${scenes[i].title}</b></span></button>${n?btn('games:due','clock','Ôn '+n+' thẻ','soft'):btn('road','road','Học tập','soft')}</section>`
}
let courseLevel=0
actions.level=k=>{courseLevel=+k;chapterList($('#findLesson').value)}
function road(){
 const count=completed(),id=nextUp(),due=dueCards().length
 shell(3,`<div class="academy"><section class="pathhero"><div><small>TIẾNG HÀN GIAO TIẾP</small><h1>${count===scenes.length?'Cùng luyện lại nhé!':'Học từng cuộc trò chuyện'}</h1>
 <div class="meter"><div style="width:${count/scenes.length*100}%"></div></div><p>${count}/${scenes.length} bài đã luyện · ${progressData.tests.length}/${stages.length} thử thách</p>
 ${btn('lesson:'+id,'chat',count===scenes.length?'Học lại':count?'Học tiếp bài '+pretty(id+1):'Bắt đầu bài 01')}</div>${art(4)}</section>
 <div class="resources">${btn('letters','book','Hangul','tileLink')+btn('numbers','clock','Số & giờ','tileLink')+btn('grammar','chat','Đặt câu','tileLink')+btn('games:all','game','Trò chơi','tileLink')}</div>
 ${due?btn('games:due','clock','Ôn '+due+' thẻ đến hạn','soft wide'):''}
 ${btn('dictionary','search','Từ điển Hàn – Việt','dictLink wide')}
 <div class="between pathTitle"><h2>${stages.length} chặng giao tiếp</h2>${btn('studyGuide',null,'Cách học','linkbtn')}</div>
 <input type="search" id="findLesson" placeholder="Tìm chủ đề, từ hoặc câu…" aria-label="Tìm bài học">
 <div class="splitNav" id="levels"></div><div id="chapters"></div></div>`)
 $('#findLesson').oninput=e=>chapterList(e.target.value);chapterList('')
}
function chapterList(search){
 const q=search.trim().toLowerCase()
 $('#levels').innerHTML=['Tất cả','Sơ cấp','Trung cấp'].map((l,i)=>btn('level:'+i,null,l,i===courseLevel?'on':'')).join('')
 $('#chapters').innerHTML=stages.map(([title,sub,sticker],k)=>{
 if(courseLevel&&courseLevel!==(k<14?1:2))return ''
 const arr=scenes.slice(k*6,k*6+6),n=arr.filter(s=>progressData.done.includes(s.id)).length
 const results=arr.filter(s=>[title,s.title,s.pattern,...s.words.flat(),...s.lines.flat()].join(' ').toLowerCase().includes(q))
 if(!results.length)return ''
 return `<details class="chapter" ${q||k===(courseLevel===2?Math.max(14,Math.floor(nextUp()/6)):courseLevel===1&&nextUp()>=84?0:Math.floor(nextUp()/6))?'open':''}><summary>${art(sticker)}<span><strong>${k+1}. ${title}</strong><small>${sub}</small></span><b>${n}/6</b>${icon('right',18)}</summary>
 ${results.map(s=>`<div class="lessonEntry"><button data-do="lesson:${s.id}"><span class="unitNumber ${progressData.done.includes(s.id)?'done':''}">${progressData.done.includes(s.id)?icon('tick',18):pretty(s.id+1)}</span><span><strong>${s.title}</strong><small lang="ko">${s.pattern}</small></span></button>${ib('games:lesson:'+s.id,'game','Chơi bài '+(s.id+1))}</div>`).join('')}
 ${btn('test:'+k,progressData.tests.includes(k)?'tick':'mic','Thử thách · '+exams[k][0],'testLink')}</details>`
 }).join('')||'<p class="empty">Chưa tìm thấy bài phù hợp.</p>'
}
const backTo=(act,label)=>btn(act,'left',label,'linkbtn')
function openLesson(n,view=0){
 lessonId=+n;lessonView=+view;const s=scenes[lessonId]
 progressData.current=lessonId;save()
 shell(3,`<div class="academy lesson"><div class="between">${backTo('road','Học tập')}<small>Bài ${pretty(s.id+1)} / ${scenes.length}</small>${ib('games:lesson:'+s.id,'game','Luyện bằng trò chơi')}</div>
 <h1>${s.title}</h1><p class="lead">${s.challenge}</p>
 <div class="splitNav">${['Hội thoại','Từ vựng','Mẫu câu'].map((t,k)=>btn('lesson:'+lessonId+':'+k,'',t,lessonView===k?'on':'')).join('')}</div>
 <div class="readingTools">${btn('hide:vi',null,hiddenVi?'Hiện nghĩa':'Ẩn nghĩa','linkbtn')+btn('hide:ro',null,hiddenRo?'Hiện phiên âm':'Ẩn phiên âm','linkbtn')+speedSelect()}</div>
 <section id="lessonContent" class="${hiddenVi?'noVi':''} ${hiddenRo?'noRo':''}">${lessonBody(s)}</section>
 <div class="lessonActions">${btn('roleChoice','mic','Đóng vai')+btn('games:lesson:'+lessonId,'game','Trò chơi','soft')}</div>
 ${btn('collect','card','Lưu '+(s.words.length+s.lines.length)+' thẻ vào Ôn tập','linkbtn wide')}
 <div class="between">${s.id?backTo('lesson:'+(s.id-1),'Bài trước'):backTo('letters','Hangul')}${s.id%6===5?btn('test:'+Math.floor(s.id/6),null,'Thử thách','soft'):btn('lesson:'+(s.id+1),null,'Bài sau','soft')}</div></div>`)
}
function phrase(ko,vi,tools=''){
 return `<div class="talk"><div><strong lang="ko">${esc(ko)}</strong><span class="reading">${esc(roman(ko))}</span><span class="translation">${esc(vi)}</span></div><div class="quickTools">${speaker(ko)}${tools}</div></div>`
}
function lessonBody(s){
 if(lessonView===1)return s.words.map(([k,v],j)=>phrase(k,v,ib('traceScene:'+j,'pen','Luyện viết '+k))).join('')
 if(lessonView===2)return `<div class="grammar"><h2 lang="ko">${s.pattern}</h2><p>${s.note}</p></div><h3>Thử nói bằng lời của bạn</h3><p class="lead">${s.challenge}</p>${s.lines.map((_,j)=>linkedLine(s,j)).join('')}`
 return '<p class="lexHint">Chạm vào từ tiếng Hàn để xem nghĩa và cách dùng.</p>'+s.lines.map(([k,v],j)=>`<div class="lineTalk ${j%2?'you':''}"><b>${j%2?'B':'A'}</b>${linkedLine(s,j)}</div>`).join('')
}
function collect(){
 const s=scenes[lessonId],id='course'+s.id
 if(!data.lists.some(l=>l[0]===id))data.lists.push([id,pretty(s.id+1)+' · '+s.title])
 const set=new Set(entries().filter(t=>t.w[3]===id).map(t=>t.w[0]))
 let n=0
 for(const row of courseRows(s))if(!set.has(row[0])){data.loose.push([...row,id]);n++}
 save();toast(n?'Đã thêm '+n+' thẻ vào Ôn tập':'Bạn đã lưu đủ thẻ của bài này')
}
const exams=[
 ['Gặp đồng nghiệp mới','Bạn gặp một đồng nghiệp Hàn Quốc lần đầu.','Tên và quê quán|Công việc hiện tại|Lý do bạn học tiếng Hàn','안녕하세요. 저는 베트남에서 온 뚜입니다. 하노이에서 개발자로 일해요. 한국 동료하고 이야기하고 싶어서 한국어를 배워요.','Chào bạn, mình là Tú đến từ Việt Nam. Mình làm lập trình viên ở Hà Nội. Mình học tiếng Hàn để nói chuyện với đồng nghiệp Hàn Quốc.'],
 ['Gọi món mang đi','Bạn vào một quán cà phê và cần mua đồ uống cho hai người.','Hai ly cà phê đá|Mang đi|Thanh toán bằng thẻ','아이스 아메리카노 두 잔 주세요. 가져갈게요. 카드로 결제해도 돼요?','Cho mình hai Americano đá mang đi. Mình trả bằng thẻ được không?'],
 ['Tìm khách sạn','Bạn ở gần ga tàu, chưa biết lối ra và muốn đi bộ.','Đưa địa chỉ khách sạn|Hỏi cửa ra|Hỏi thời gian đi bộ','이 주소로 가고 싶어요. 몇 번 출구로 나가야 해요? 걸어서 얼마나 걸려요?','Mình muốn đến địa chỉ này. Cần ra cửa số mấy? Đi bộ mất bao lâu?'],
 ['Hẹn lại buổi gặp','Bạn bận đột xuất và không thể đi chơi như đã hẹn.','Xin lỗi và nêu lý do|Đề nghị một ngày khác|Chốt giờ và địa điểm','미안해요. 오늘 일이 있어서 못 가요. 내일은 어때요? 오후 세 시에 카페에서 만날까요?','Xin lỗi, hôm nay mình có việc nên không đi được. Mai được không? Ba giờ chiều gặp ở quán cà phê nhé?'],
 ['Xử lý sự cố','Máy điều hòa ở căn hộ vừa thuê bị hỏng.','Mô tả vấn đề|Yêu cầu sửa|Nêu giờ có mặt','에어컨에서 찬 바람이 안 나와요. 수리해 주실 수 있어요? 내일 오전 열 시에 집에 있어요.','Điều hòa không có gió lạnh. Anh sửa giúp được không? Mười giờ sáng mai tôi có nhà.'],
 ['Báo cáo trong cuộc họp','Bạn vừa phát hiện lỗi khi kiểm thử tính năng mới.','Nêu thao tác gây lỗi|Báo thiết bị bị ảnh hưởng|Cam kết mốc cập nhật','저장 버튼을 누르면 화면이 멈춥니다. 아이폰에서도 재현됩니다. 오늘 오후 네 시까지 확인해서 결과를 공유하겠습니다.','Nhấn lưu thì màn hình treo. Trên iPhone cũng tái hiện được. Tôi sẽ kiểm tra và báo kết quả chậm nhất bốn giờ chiều nay.']
]
let micSession=null
function releaseMic(){
 const current=micSession;micSession=null
 if(!current)return
 if(current.rec?.state==='recording')current.rec.stop()
 current.stream?.getTracks().forEach(t=>t.stop())
 clearTimeout(current.timer)
 if(current.url)URL.revokeObjectURL(current.url)
}
function recorderUi(){return `<div id="micPanel">${btn('record','mic','Thu giọng của mình','soft')}<small>Bản thu chỉ để nghe lại tại đây, tự xóa khi đổi lượt.</small></div>`}
async function record(){
 const box=$('#micPanel');if(!box)return
 if(micSession?.rec?.state==='recording'){micSession.rec.stop();return}
 releaseMic()
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){box.innerHTML='<small>Trình duyệt chưa hỗ trợ ghi âm. Bạn vẫn có thể nói thành tiếng và tự đối chiếu.</small>';return}
 const m={};micSession=m;box.innerHTML='<small>Đang mở mic…</small>'
 try{
 const stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(m!==micSession||!box.isConnected){stream.getTracks().forEach(t=>t.stop());return}
 m.stream=stream;const pieces=[]
 const rec=m.rec=new MediaRecorder(stream)
 rec.ondataavailable=e=>{if(e.data.size)pieces.push(e.data)}
 rec.onstop=()=>{
 stream.getTracks().forEach(t=>t.stop());clearTimeout(m.timer)
 if(m!==micSession)return
 if(!pieces.length){box.innerHTML=btn('record','mic','Thu lại','soft');return}
 m.url=URL.createObjectURL(new Blob(pieces,{type:rec.mimeType||pieces[0].type}))
 box.innerHTML=`<audio controls playsinline></audio>${btn('record','redo','Thu lại','linkbtn')}`
 box.querySelector('audio').src=m.url
 }
 rec.start();box.innerHTML=btn('record','stop','Dừng thu','soft')+'<small>Đang thu · tối đa 60 giây</small>'
 m.timer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},60000)
 }catch{if(m===micSession){releaseMic();box.innerHTML='<small>Chưa mở được mic. Bạn có thể tiếp tục bằng cách nói thành tiếng.</small>'+btn('record','mic','Thử lại','linkbtn')}}
}
window.addEventListener('pagehide',releaseMic)
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseMic()})
document.addEventListener('click',e=>{
 if(!e.target.closest('[data-say], [data-do="showSample"], [data-do="showRole"]'))return
 if(micSession?.rec?.state==='recording')micSession.rec.stop()
 $('#micPanel audio')?.pause()
},true)
function roleChoice(){
 modal('Chọn vai của bạn',`<p>Nghe câu gợi ý rồi nói thành tiếng trước khi mở đáp án. Mỗi vai có ${scenes[lessonId].lines.length/2} lượt. Bạn tự đánh giá sau khi đối chiếu.</p>${[0,1].map(j=>btn('role:'+j,'chat','Vai '+(j?'B':'A')+' · '+scenes[lessonId].lines[j][1],'menu')).join('')}`)
}
function roleTurn(){
 const {side,num,won}=roleState,s=scenes[lessonId],i=side+num*2
 const turns=s.lines.length/2
 if(num===turns){
 const passed=won===turns
 if(passed&&!progressData.done.includes(s.id)){progressData.done.push(s.id);save()}
 shell(3,`<div class="academy result panel">${art(passed?17:4)}<h1>${won}/${turns} lượt tự nói được</h1><p>${passed?'Bạn đã luyện xong bài này. Hãy nói thêm một lần với thông tin thật của bạn.':'Luyện lại đến khi bạn có thể nói đủ các lượt mà không nhìn đáp án.'}</p><p>${s.challenge}</p>
 ${passed?(s.id%6===5?btn('test:'+Math.floor(s.id/6),'mic','Thử thách cuối chặng'):btn('lesson:'+(s.id+1),'book','Bài tiếp theo')):btn('role:'+side,'redo','Luyện lại vai này')}
 ${btn('role:'+(1-side),'chat','Đổi vai','soft')+btn('lesson:'+s.id,null,'Về bài học','linkbtn')}</div>`);return
 }
 shell(3,`<div class="academy training"><div class="between">${backTo('lesson:'+s.id,'Bài học')}<small>Vai ${side?'B':'A'} · Lượt ${num+1}/${turns}</small></div><h1>${s.title}</h1>
 ${speeds()}
 ${i?linkedLine(s,i-1):'<p class="tips">Bạn mở đầu cuộc trò chuyện.</p>'}
 <div class="panel prompt"><small>ĐẾN LƯỢT BẠN</small><h2>${s.lines[i][1]}</h2>${recorderUi()}</div>
 <section id="roleReveal">${btn('showRole','chat','Xem câu mẫu','prime wide')}</section></div>`)
}
function showRole(){
 const r=roleState
 $('#roleReveal').innerHTML=linkedLine(scenes[lessonId],r.side+r.num*2)+`<p class="lead">Bạn đã nói được ý này trước khi xem mẫu chưa?</p><div class="selfRate">${btn('rateRole:0',null,'Cần luyện','soft')+btn('rateRole:1','tick','Nói được')}</div>`
 $('#roleReveal').scrollIntoView({block:'nearest'})
}
function exam(k){
 checkpoint=+k
 const [title,intro,tasks]=exams[k]
 shell(3,`<div class="academy training"><div class="between">${backTo('road','Học tập')}<small>Thử thách chặng ${+k+1}</small></div><h1>${title}</h1><p class="lead">${intro}</p>
 <div class="panel prompt"><h3>Nói đủ ba ý bằng tiếng Hàn</h3><ol>${tasks.split('|').map(s=>`<li>${s}</li>`).join('')}</ol>${recorderUi()}</div><section id="sampleTest">${btn('showSample','chat','Đối chiếu câu mẫu','prime wide')}</section></div>`)
}
Object.assign(actions,{
 road,lesson:openLesson,collect,roleChoice,record,showRole,test:exam,
 role:k=>{roleState={side:+k,num:0,won:0};roleTurn()},
 rateRole:ok=>{const r=roleState;recordReview(scenes[lessonId].lines[r.side+r.num*2],+ok);r.num++;r.won+=+ok;roleTurn()},
 showSample:()=>{const [,,,ko,vi]=exams[checkpoint];$('#sampleTest').innerHTML=speeds()+phrase(ko,vi)+`<p class="lead">Cách diễn đạt có thể khác mẫu. Tự kiểm tra xem bạn đã truyền đạt được cả ba ý chưa.</p><div class="selfRate">${btn('test:'+checkpoint,null,'Nói lại','soft')+btn('passTest','tick','Đã đủ 3 ý')}</div>`;$('#sampleTest').scrollIntoView({block:'nearest'})},
 passTest:()=>{if(!progressData.tests.includes(checkpoint)){progressData.tests.push(checkpoint);save()}road();toast('Đã hoàn thành thử thách chặng '+(checkpoint+1))},
 traceScene:k=>practice(scenes[lessonId].words[k][0]),
 hide:k=>{
 const vi=k==='vi'
 const hidden=vi?(hiddenVi=!hiddenVi):(hiddenRo=!hiddenRo)
 $('#lessonContent').classList.toggle(vi?'noVi':'noRo',hidden)
 $('[data-do="hide:'+k+'"]').textContent=(hidden?'Hiện ':'Ẩn ')+(vi?'nghĩa':'phiên âm')
 },
 studyGuide:()=>modal('Học 20 phút mỗi ngày','<p><b>3 phút</b> ôn thẻ đến hạn. Trả lời sai thì ôn lại trong ngày. Thẻ trả lời đúng sẽ giãn dần theo các mốc 1, 3, 7, 14 và 30 ngày.</p><p><b>5 phút</b> nghe và nhại từng câu. Ẩn nghĩa, sau đó ẩn phiên âm. Dùng nút loa để nghe lại.</p><p><b>7 phút</b> đóng vai, thu âm nếu muốn và tự so với mẫu. Mỗi bài được đánh dấu khi bạn tự nói được đủ các lượt của một vai.</p><p><b>5 phút</b> thay thông tin trong mẫu, chơi một ván hoặc nói với một người thật. Cuối mỗi chặng có thử thách không cho sẵn câu tiếng Hàn.</p><p>Phiên âm chỉ gợi ý cách đọc. Kết quả nói do bạn tự đánh giá.</p>')
})


const syllables=['ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ','ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ','-ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ']
function letters(){
 shell(3,`<div class="academy lesson">${backTo('road','Học tập')}<h1>Hangul · 한글</h1><p class="lead">19 phụ âm, 21 nguyên âm. Ghép một âm đầu, một nguyên âm và thêm âm cuối nếu cần.</p>
 <div class="panel builder"><h3>Ghép một âm tiết</h3><div class="buildRow">${syllables.map((str,k)=>`<label>${['Âm đầu','Nguyên âm','Âm cuối'][k]}<select class="syllable">${Array.from(str,(ch,i)=>`<option value="${i}" ${[18,0,4][k]===i?'selected':''}>${ch==='-'?'Không':ch}</option>`).join('')}</select></label>`).join('')}</div><div id="joined"></div></div>
 <details class="guideBox"><summary>Cách ghép và đọc âm cuối</summary><p>가 ghép ㄱ ở trái, ㅏ ở phải. 고 đặt ㅗ dưới ㄱ. 한 có thêm ㄴ ở đáy. Âm cuối ở đáy gọi là 받침 (batchim).</p><p>ㅇ đứng đầu không tạo âm riêng, cuối âm tiết đọc ng. Khi đứng trước một khoảng dừng, các âm cuối quy về bảy nhóm âm sau.</p>${[['국','k · canh'],['눈','n · mắt'],['옷','t · quần áo'],['물','l · nước'],['밤','m · đêm'],['밥','p · cơm'],['방','ng · phòng']].map(p=>phrase(...p)).join('')}<p>Khi theo sau là âm tiết mở đầu bằng ㅇ, nhiều âm cuối được nối sang. Ví dụ 밥을 đọc gần như 바블. Nghe cả cụm để làm quen với hiện tượng nối âm.</p>${phrase('밥을 먹어요.','Tôi ăn cơm.')}</details>
 ${speeds()}<p class="lead">Chạm vào chữ để nghe tên chữ và mở trang luyện viết. Phụ âm riêng được đọc theo tên, khi ghép chữ âm sẽ thay đổi.</p>
 ${[syllables[0],syllables[1]].map((str,k)=>`<h2>${k?'Nguyên âm':'Phụ âm'}</h2><div class="jamoGrid">${Array.from(str,l=>`<button data-do="jamo:${l}"><strong>${l}</strong><small>${esc(roman(l))}</small></button>`).join('')}</div>`).join('')}
 ${btn('games:abc','game','Chơi với bảng chữ cái','prime wide')}<p class="lead">Tra cứu thêm ở <a href="https://www.korean.go.kr/eng_hangeul/principle/001.html" target="_blank" rel="noopener">Viện Quốc ngữ Hàn Quốc</a>.</p></div>`)
 const selects=[...document.querySelectorAll('.syllable')]
 function update(){
 stopReading();const [a,b,c]=selects.map(s=>+s.value)
 const result=String.fromCharCode(44032+a*588+b*28+c)
 $('#joined').innerHTML=`<div class="joinResult"><strong>${result}</strong><span class="reading">${roman(result)}</span>${speaker(result)+ib('writeLetter:'+result,'pen','Viết '+result)}</div>`
 }
 selects.forEach(s=>s.onchange=update);update()
}
const digits=['영','일','이','삼','사','오','육','칠','팔','구']
const nativeNums=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두']
function sino(n){if(n===0)return digits[0];return (n>=10?(n>=20?digits[Math.floor(n/10)]:'')+'십':'')+(n%10?digits[n%10]:'')}
function numbers(){
 const items=[
 ['Hai hệ đếm', 'Số thuần Hàn thường dùng cho giờ và số lượng. Trước đơn vị đếm, 하나, 둘, 셋, 넷 lần lượt thành 한, 두, 세, 네. Dùng số Hán Hàn cho phút, ngày tháng và giá tiền.',...('하나 둘 셋 넷 다섯 여섯 일곱 여덟 아홉 열'.split(' ').map((n,k)=>[n,'Thuần Hàn · '+(k+1)])),...digits.map((n,k)=>[n,'Hán Hàn · '+k]),['십','10'],['백','100'],['천','1.000'],['만','10.000'],['스물','20 · Thuần Hàn'],['서른','30 · Thuần Hàn']],
 ['Thứ và ngày tháng','Nói năm trước, rồi tới tháng và ngày. Tháng sáu đọc 유월, tháng mười đọc 시월.',...'월 화 수 목 금 토 일'.split(' ').map((n,k)=>[n+'요일',k===6?'Chủ nhật':'Thứ '+(k+2)]),['오늘','Hôm nay'],['내일','Ngày mai'],['다음 주','Tuần sau'],['유월 십오일','Ngày 15 tháng 6'],['시월 삼일','Ngày 3 tháng 10']],
 ['Đếm đồ và tính tiền','Đặt số và đơn vị đếm sau danh từ. Dùng 공 khi đọc số 0 trong số điện thoại.', ['한 명','Một người'],['두 개','Hai cái'],['세 잔','Ba ly'],['네 장','Bốn tờ, tấm'],['다섯 병','Năm chai'],['스무 살','Hai mươi tuổi'],['이만 오천 원','25.000 won'],['공일공','Đầu số 010']]
 ]
 shell(3,`<div class="academy lesson">${backTo('road','Học tập')}<h1>Số, giờ và ngày tháng</h1><div class="panel builder"><label for="clock">Chọn giờ để nghe cách nói</label><div class="timeField"><input type="time" id="clock" value="19:30"></div><div id="showTime"></div></div>${speeds()}${items.map(([t,n,...p],k)=>`<details class="guideBox" ${k?'':'open'}><summary>${t}</summary><p>${n}</p>${p.map(a=>phrase(...a)).join('')}</details>`).join('')}</div>`)
 const update=()=>{stopReading();let v=$('#clock').value;if(!v){$('#showTime').textContent='Chọn một giờ.';return}
 let [h,m]=v.split(':').map(Number)
 const ko=(h<12?'오전 ':'오후 ')+nativeNums[h%12||12]+' 시'+(m===30?' 반':m?' '+sino(m)+' 분':'')
 $('#showTime').innerHTML=phrase(ko,v+' · Giờ dùng số thuần Hàn, phút dùng số Hán Hàn.')}
 $('#clock').oninput=update;update()
}
Object.assign(actions,{numbers,letters,jamo:l=>{
 const a=allLetters.find(r=>r[0]===l)
 modal('Luyện đọc',phrase(a[0],a[1])+speeds()+btn('writeLetter:'+l,'pen','Luyện viết '+l))
 playReading(pop.querySelector('.listen'))
},writeLetter:l=>practice(l)})


// Curated combinations keep the verb endings and the noun particles in context.
const sentenceSets=[
 ['Học','공부해요','공부했어요','공부할 거예요','học',[['한국어를','tiếng Hàn'],['문법을','ngữ pháp'],['영어를','tiếng Anh']]],
 ['Ăn','먹어요','먹었어요','먹을 거예요','ăn',[['김밥을','kimbap'],['사과를','táo'],['라면을','mì ramyeon']]],
 ['Uống','마셔요','마셨어요','마실 거예요','uống',[['물을','nước'],['커피를','cà phê'],['우유를','sữa']]],
 ['Đọc','읽어요','읽었어요','읽을 거예요','đọc',[['책을','sách'],['신문을','báo'],['만화를','truyện tranh']]],
 ['Xem','봐요','봤어요','볼 거예요','xem',[['영화를','phim'],['드라마를','phim bộ'],['뉴스를','tin tức']]]
]
const places=[['집에서','ở nhà'],['학교에서','ở trường'],['회사에서','ở công ty'],['카페에서','ở quán cà phê']]
const grammarNotes=[
 ['Trật tự từ trong câu','Trong câu đơn, động từ thường ở cuối. Hãy nói ai làm, ở đâu và làm gì. Có thể lược bỏ chủ thể khi cả hai bên đều biết đang nói về ai.', ['저는 집에서 책을 읽어요.','Mình đọc sách ở nhà.'],['지금 뭐 해요?','Giờ bạn đang làm gì?'],['책을 읽어요.','Mình đang đọc sách.']],
 ['Chủ đề 은/는 và chủ ngữ 이/가','은/는 đánh dấu chủ đề hoặc nêu sự đối chiếu. 이/가 đánh dấu chủ ngữ. Dùng 은, 이 sau phụ âm cuối và 는, 가 sau nguyên âm.', ['저는 학생이에요.','Về mình thì mình là sinh viên.'],['동생은 회사원이에요.','Còn em mình là nhân viên công ty.'],['누가 왔어요?','Ai đến vậy?'],['친구가 왔어요.','Bạn mình đến.'],['시간이 있어요.','Mình có thời gian.']],
 ['Tân ngữ 을/를','Dùng 을 khi danh từ có phụ âm cuối, 를 khi kết thúc bằng nguyên âm. Trong hội thoại có thể lược bớt tiểu từ.', ['밥을 먹어요.','Mình ăn cơm.'],['커피를 마셔요.','Mình uống cà phê.']],
 ['Địa điểm 에 và 에서','에 có thể chỉ đích đến, nơi tồn tại hoặc thời điểm. 에서 thường chỉ nơi diễn ra hoạt động.', ['학교에 가요.','Mình đi đến trường.'],['학교에 있어요.','Mình đang ở trường.'],['학교에서 공부해요.','Mình học ở trường.'],['세 시에 만나요.','Gặp nhau lúc ba giờ nhé.']],
 ['Đuôi lịch sự 아요/어요','Bỏ 다 để tìm thân động từ. Với động từ có quy tắc, nguyên âm cuối ㅏ hoặc ㅗ thường đi với 아요, các âm khác đi với 어요. 하다 thường thành 해요. Hai nguyên âm có thể gộp lại như 보아요 thành 봐요.', ['가다','Đi'],['가요.','Mình đi.'],['먹다','Ăn'],['먹어요.','Mình ăn.'],['공부해요.','Mình học.']],
 ['Kể chuyện và nói dự định','Dùng 았어요 hoặc 었어요 khi kể việc đã qua. Với dự định, dùng ㄹ 거예요 sau nguyên âm hoặc 을 거예요 sau đa số phụ âm cuối. Hãy thử cả ba mốc ở khung phía trên.', ['어제 영화를 봤어요.','Hôm qua mình đã xem phim.'],['내일 뭐 할 거예요?','Mai bạn định làm gì?'],['집에서 쉴 거예요.','Mình sẽ nghỉ ở nhà.']],
 ['Phủ định 안 và 못','안 thường dùng để phủ định. 못 diễn tả việc không thể làm. Với 공부하다, đặt 안 hoặc 못 trước 하다.', ['오늘은 안 가요.','Hôm nay mình không đi.'],['오늘은 못 가요.','Hôm nay mình không đi được.'],['어제 공부를 못 했어요.','Hôm qua mình không học được.'],['저는 학생이 아니에요.','Mình không phải là sinh viên.']],
 ['Hỏi và nhờ lịch sự','Khi hỏi thân mật ở mức lịch sự, bạn có thể giữ dạng đuôi 요 và lên giọng. Dùng 주세요 để yêu cầu một món và 아/어 주세요 để nhờ làm gì đó.', ['시간 있어요?','Bạn có thời gian không?'],['물 한 잔 주세요.','Cho mình một ly nước.'],['다시 말해 주세요.','Làm ơn nói lại nhé.'],['조금만 기다려 주세요.','Vui lòng chờ một chút.']],
 ['Mong muốn và gợi ý','Thêm 고 싶어요 vào thân động từ để nói điều mình muốn. Dùng (으)ㄹ까요 khi gợi ý cùng làm gì.', ['한국에 가고 싶어요.','Mình muốn đến Hàn Quốc.'],['같이 갈까요?','Mình cùng đi nhé?'],['뭐 먹을까요?','Mình ăn gì nhỉ?']],
 ['Nối ý khi nói','고 nối các hành động. 아서/어서 có thể nối nguyên nhân với kết quả. 지만 nối hai ý tương phản.', ['밥을 먹고 산책해요.','Mình ăn cơm rồi đi dạo.'],['길이 막혀서 늦었어요.','Mình đến muộn vì tắc đường.'],['어렵지만 재미있어요.','Tuy khó nhưng thú vị.']]
]
function grammar(){
 const choose=(name,list,id)=>`<label>${name}<select id="${id}">${list.map((t,n)=>`<option value="${n}">${t}</option>`).join('')}</select></label>`
 shell(3,`<div class="academy lesson">${backTo('road','Học tập')}<h1>Tự đặt câu</h1>
 <p class="lead">Chọn một việc bạn muốn nói. Thử nói thành tiếng trước, sau đó mở câu mẫu để đối chiếu.</p>
 <div class="panel builder"><div class="builderOptions">${choose('Hoạt động',sentenceSets.map(s=>s[0]),'verb')+choose('Đối tượng',[],'thing')+choose('Địa điểm',places.map(s=>s[1]),'place')+choose('Thời gian',['Thường ngày','Hôm qua','Ngày mai'],'when')}</div><div id="makeLine" aria-live="polite"></div></div>
 ${speeds()}<h2>10 điểm ngữ pháp</h2>${grammarNotes.map(([t,p,...pairs])=>`<details class="guideBox"><summary>${t}</summary><p>${p}</p>${pairs.map(pair=>phrase(...pair)).join('')}</details>`).join('')}</div>`)
 function render(reset){
 stopReading()
 const v=sentenceSets[$('#verb').value]
 if(reset)$('#thing').innerHTML=v[5].map((pair,j)=>`<option value="${j}">${pair[1]}</option>`).join('')
 const [obj,what]=v[5][$('#thing').value], [location,where]=places[$('#place').value], time=+$('#when').value
 const line=`저는 ${['보통','어제','내일'][time]} ${location} ${obj} ${v[time+1]}.`
 const meaning=`${['Mình thường','Hôm qua mình đã','Ngày mai mình sẽ'][time]} ${v[4]} ${what} ${where}.`
 $('#makeLine').innerHTML=`<h3>${meaning}</h3><details class="guideBox"><summary>Xem câu mẫu</summary>${phrase(line,meaning)}<p>${location} chỉ nơi diễn ra hoạt động. ${obj} là tân ngữ. Động từ ${v[time+1]} nằm cuối câu.</p></details>`
 }
 for(const el of document.querySelectorAll('.builderOptions select'))el.onchange=()=>render(el.id==='verb')
 render(true)
}
actions.grammar=grammar
