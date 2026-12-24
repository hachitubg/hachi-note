'use strict'
paths.volume='M11 4 5.5 9H2v6h3.5l5.5 5V4Zm4.1 4.3a5.2 5.2 0 0 1 0 7.4m3.2-10.6a9.8 9.8 0 0 1 0 13.8'
paths.stop='M6 6h12v12H6Z'
const rates=[0.5,0.75,1]
let speed=1,activeAudio=null
try{const pref=Number(localStorage.getItem('hachi.listen.rate'));if(rates.includes(pref))speed=pref}catch{}
const spokenLetters=new Map(alphabet.map(([letter,desc])=>[letter,desc.match(/[가-힣]+$/)[0]]))
for(const [l,s] of Object.entries({'ㄲ':'쌍기역','ㄸ':'쌍디귿','ㅃ':'쌍비읍','ㅆ':'쌍시옷','ㅉ':'쌍지읒'}))spokenLetters.set(l,s)
for(let i=0;i<21;i++)spokenLetters.set(String.fromCharCode(12623+i),String.fromCharCode(44032+11*588+i*28))
function spokenKorean(raw){
 const value=raw.trim().normalize('NFC')
 return value.replace(/[ㄱ-ㅎㅏ-ㅣ]/gu,ch=>spokenLetters.has(ch)?' '+spokenLetters.get(ch)+' ':ch).replace(/\s+/g,' ').trim()
}
function speaker(t,extra=''){
 return `<button type="button" class="listen ${extra}" data-say="${esc(t)}" aria-label="Nghe ${esc(t)}" aria-pressed="false" ${!t.trim()?'disabled':''}>${icon('volume',21)}</button>`
}
function speedLabel(n){return String(n).replace('.',',')+'×'}
function speeds(label='Tốc độ nghe'){
 return `<div class="speedBar" role="group" aria-label="Tốc độ nghe">${label?`<b>${esc(label)}</b>`:''}<div class="speeds">${rates.map(r=>`<button type="button" data-rate="${r}" aria-pressed="${speed===r}" aria-label="Tốc độ ${speedLabel(r)}">${speedLabel(r)}</button>`).join('')}</div></div>`
}
function speedSelect(){
 return `<select class="speedSelect" aria-label="Tốc độ nghe">${rates.map(r=>`<option value="${r}" ${r===speed?'selected':''}>${speedLabel(r)}</option>`).join('')}</select>`
}
function audioSetRate(rate){
 if(!rates.includes(rate))return
 speed=rate
 try{localStorage.setItem('hachi.listen.rate',String(rate))}catch{}
 document.querySelectorAll('[data-rate]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.rate===rate)))
 document.querySelectorAll('.speedSelect').forEach(s=>s.value=rate)
 if(activeAudio){const btn=activeAudio.btn;stopReading();if(btn.isConnected)playReading(btn)}
}
function showStatus(msg){
 const region=pop.open?pop:document.body
 let line=region.querySelector(':scope > .listenNotice')
 if(!line){line=document.createElement('div');line.className='listenNotice';line.setAttribute('role','status');region.append(line)}
 line.textContent=msg;clearTimeout(line.tt);line.tt=setTimeout(()=>line.remove(),5500)
}
function markSpeaker(b,playing){
 b.setAttribute('aria-pressed',String(playing));b.setAttribute('aria-label',(playing?'Dừng đọc ':'Nghe ')+b.dataset.say)
 b.innerHTML=icon(playing?'stop':'volume',21)
}
function finishReading(session,msg){
 if(session!==activeAudio)return
 clearTimeout(session.timeout);activeAudio=null;markSpeaker(session.btn,false)
 if(msg)showStatus(msg)
}
function stopReading(){
 if(!activeAudio)return
 const old=activeAudio;finishReading(old);old.stop?.()
}
function playReading(btn){
 const was=activeAudio?.btn===btn
 stopReading()
 document.querySelectorAll('.listenNotice').forEach(n=>n.remove())
 if(was)return
 const text=spokenKorean(btn.dataset.say)
 if(!text)return
 const session={btn,text,speed};activeAudio=session;markSpeaker(btn,true)
 try{beginReading(session)}catch{finishReading(session,'Chưa thể phát âm thanh. Hãy kiểm tra giọng tiếng Hàn trên thiết bị.')}
}
function refreshListen(container,text){
 const b=container.querySelector('[data-say]')
 if(activeAudio?.btn===b)stopReading()
 b.dataset.say=text;b.disabled=!text.trim();markSpeaker(b,false)
}
document.addEventListener('click',e=>{
 const speaker=e.target.closest('[data-say]'),control=e.target.closest('[data-rate]')
 if(speaker){playReading(speaker);return}
 if(control){audioSetRate(+control.dataset.rate);return}
 if(e.target.closest('[data-do]'))stopReading()
},true)
document.addEventListener('change',e=>{if(e.target.matches('.speedSelect'))audioSetRate(Number(e.target.value))})
pop.addEventListener('close',()=>{if(activeAudio&&(!activeAudio.btn.isConnected||pop.contains(activeAudio.btn)))stopReading()})
window.addEventListener('pagehide',stopReading)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopReading()})
function paperSpeakers(){
 if(!sheet?.isConnected)return
 const matches=pg.items.filter(s=>s.type==='text'&&s.c==='#322450'&&s.x===62&&s.size===37&&/[가-힣]/.test(s.t))
 const id=JSON.stringify(matches.map(s=>[s.t,s.y]))
 if(sheet.dataset.voices===id)return
 sheet.dataset.voices=id
 sheet.querySelector('.sheetSpeakers')?.remove()
 if(!matches.length)return
 const wrap=document.createElement('div');wrap.className='sheetSpeakers'
 for(const s of matches){
 const box=document.createElement('div');box.style.top=(s.y-9)/H*100+'%';box.innerHTML=speaker(s.t)
 wrap.append(box)
 }
 wrap.addEventListener('pointerdown',e=>e.stopPropagation())
 sheet.append(wrap)
}
function paperBar(){
 if(!pg.guide&&!sheet.querySelector('.sheetSpeakers'))return ''
 return `<div class="sheetAudio">${pg.guide?speaker(pg.guide)+'<strong lang="ko">'+esc(pg.guide)+'</strong>':'<b>Tốc độ nghe</b>'}${speedSelect()}</div>`
}


const voiceEngine=window.speechSynthesis
const missingVoice='Chưa có giọng tiếng Hàn. Trên iPhone, vào Cài đặt › Trợ năng, tìm Giọng nói và tải giọng Tiếng Hàn. Sau đó mở lại Hachi Note.'
let koreanVoice=null,hasVoiceList=false
function findVoice(){
 if(!voiceEngine)return
 const voices=voiceEngine.getVoices()
 hasVoiceList=voices.length>0
 const korean=voices.filter(v=>/^ko([_-]KR)?$/i.test(v.lang))
 const rank=v=>8*Number(!!v.localService)+4*Number(/^ko[-_]KR$/i.test(v.lang))+2*Number(/premium|enhanced|고급/i.test(v.name))+Number(!!v.default)
 koreanVoice=korean.sort((a,b)=>rank(b)-rank(a))[0]||null
}
if(voiceEngine){
 voiceEngine.addEventListener?.('voiceschanged',findVoice)
 try{findVoice()}catch{}
}
function beginReading(s){
 if(!voiceEngine||typeof window.SpeechSynthesisUtterance!=='function'){
 finishReading(s,'Trình duyệt này chưa hỗ trợ đọc. Hãy mở Hachi Note trong Safari trên iPhone.')
 return
 }
 findVoice()
 if(!koreanVoice&&hasVoiceList){finishReading(s,missingVoice);return}
 const u=new SpeechSynthesisUtterance(s.text)
 s.utterance=u
 u.lang='ko-KR'
 if(koreanVoice)u.voice=koreanVoice
 u.rate=s.speed
 u.pitch=1
 u.volume=1
 s.stop=()=>voiceEngine.cancel()
 const watchdog=ms=>{
 clearTimeout(s.timeout)
 s.timeout=setTimeout(()=>{
 if(activeAudio!==s)return
 finishReading(s,missingVoice)
 voiceEngine.cancel()
 },ms)
 }
 u.onstart=()=>{if(activeAudio===s)watchdog(Math.max(15000,(s.text.length+6)*1000/s.speed))}
 u.onend=()=>finishReading(s)
 u.onerror=e=>{
 if(activeAudio!==s)return
 let msg='Không phát được âm thanh. Hãy kiểm tra âm lượng và thử lại.'
 if(['language-unavailable','voice-unavailable','synthesis-unavailable','synthesis-failed'].includes(e.error))msg=missingVoice
 if(e.error==='not-allowed')msg='Hãy mở ứng dụng bằng Safari và chạm lại vào nút loa.'
 if(['canceled','interrupted'].includes(e.error))msg=''
 finishReading(s,msg)
 }
 watchdog(8500)
 if(voiceEngine.paused)voiceEngine.resume()
 voiceEngine.speak(u)
}
function syncPaperBar(){
 const box=$('.pageVoice')
 if(!box)return
 const mark=JSON.stringify([pg.guide,!!sheet.querySelector('.sheetSpeakers')])
 if(mark!==box.dataset.audio){
 box.innerHTML=paperBar()
 box.dataset.audio=mark
 }
}
