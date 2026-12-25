'use strict'
const $=s=>document.querySelector(s),app=$('#app'),pop=$('#pop'),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const palette=[['#aa85ff','#7643cf'],['#ff96b8','#e65488'],['#ffda65','#eb9b1b'],['#62c1ff','#277edc'],['#61dbc6','#0ca993'],['#ffab79','#e6653c']]
const styles=['Ô ly','Kẻ ngang','Ô Hangul','Chấm bi','Giấy trắng']
const seeds=[
['Từ vựng',0,0,0,'학교|Trường học,친구|Bạn bè,책|Sách,사랑|Tình yêu,오늘|Hôm nay,아침|Buổi sáng'],
['Ăn uống',1,1,1,'김밥|Cơm cuộn,물|Nước,밥|Cơm,우유|Sữa,커피|Cà phê,사과|Táo'],
['Giao tiếp',2,2,1,'안녕하세요|Xin chào,감사합니다|Cảm ơn,미안해요|Xin lỗi,괜찮아요|Không sao,만나서 반가워요|Rất vui được gặp bạn,잘 자요|Ngủ ngon'],
['Ghi chú',3,3,0,'']]
function page(paper=0,guide=''){return {paper,guide,items:[]}}
function seed(){return {version:1,name:'Tú',books:seeds.map(([title,color,art,paper,list])=>{
const words=list?list.split(',').map(w=>w.split('|')):[]
const pages=[page(paper)]
if(words.length){pages[0].items.push({type:'text',x:62,y:107,t:title,c:palette[color][1],size:49})
words.forEach(([ko,vi],j)=>{pages[0].items.push({type:'text',x:62,y:220+105*j,t:ko,c:'#322450',size:37},{type:'text',x:446,y:220+105*j,t:vi,c:'#675886',size:29})});pages.push(page(paper))}
return {title,color,art,pages,words,last:0,quick:!list}
})}}
let data,db,tab=0,timer,saveTimer,filter='',dirty=false,actions={},failed=false
function toast(msg){const box=$('#toast');clearTimeout(timer);box.textContent=msg;box.className='show';timer=setTimeout(()=>box.className='',2700)}
function statusSet(s){if($('#status'))$('#status').textContent=s}
function fail(){failed=true;statusSet('Chưa lưu');toast('Không lưu được trên máy. Hãy xuất bản sao trong Cài đặt.')}
function flush(){
 clearTimeout(saveTimer)
 if(!dirty||!data)return
 if(!db){fail();return}
 try{const tx=db.transaction('notebook','readwrite');tx.objectStore('notebook').put(data,'library');dirty=false;tx.oncomplete=()=>{if(!dirty){failed=false;statusSet('Đã lưu')}};tx.onabort=()=>{dirty=true;fail()}}catch{fail()}
}
function save(){dirty=true;statusSet('Đang lưu…');clearTimeout(saveTimer);saveTimer=setTimeout(flush,130)}
window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
function start(){
 try{let req=indexedDB.open('hachi-note-1',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('notebook')
 req.onerror=offline
 req.onsuccess=()=>{db=req.result;let read=db.transaction('notebook').objectStore('notebook').get('library')
 read.onsuccess=()=>{const legacy=read.result?.version===1;data=upgrade(read.result||seed());initSchool();if(legacy)save();home()};read.onerror=()=>{db=null;offline()}}
 }catch{offline()}
}
function offline(){data=upgrade(seed());initSchool();home();fail()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b||b.disabled)return;const [a,...args]=b.dataset.do.split(':');actions[a]?.(...args)})
function ib(a,i,label,cl=''){return `<button type="button" class="ic ${cl}" data-do="${a}" aria-label="${esc(label)}" title="${esc(label)}">${icon(i)}</button>`}
function btn(a,i,l,cl='prime'){return `<button type="button" class="${cl}" data-do="${a}">${i?icon(i):''}${esc(l)}</button>`}
function modal(title,body){pop.innerHTML=`<div class="between"><h2>${esc(title)}</h2>${ib('close','close','Đóng')}</div>${body}`;if(!pop.open)pop.showModal();pop.scrollTop=0}
pop.addEventListener('click',e=>{if(e.target!==pop)return;let b=pop.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)pop.close()})
function form(title,fields,label,submit){modal(title,`<form>${fields}<button class="prime" type="submit">${label}</button></form>`);pop.querySelector('form').onsubmit=e=>{e.preventDefault();submit(new FormData(e.target))}}
function confirmDo(title,msg,label,fn){form(title,`<p>${esc(msg)}</p>`,label,()=>{pop.close();fn()})}
function shell(n,body){
 stopReading();releaseMic();tab=n;releaseSheet();pop.close();document.body.classList.remove('editing');window.scrollTo(0,0)
 app.innerHTML=`<header><div class="wrap"><button data-do="home" class="brand"><img src="logo.svg" alt="">Hachi Note</button><nav>${['Sổ tay','Học tập','Luyện viết','Ôn tập'].map((t,j)=>btn(['home','road','practice','review'][j],['book','road','pen','game'][j],t,n===[0,3,1,2][j]?'selected':'')).join('')}</nav><div class="actions">${ib('settings','gear','Cài đặt')}<button data-do="profile" aria-label="Cá nhân"><img class="avatar" src="avatar.svg" alt=""></button></div></div></header><main class="wrap">${body}</main>`
}
function deco(n){
 const items=[[[23,24,1],[72,17,0],[73,74,1],[26,76,0]],[[25,25,0],[70,20,1],[24,71,1],[71,82,0]],[[24,21,1],[68,23,0],[22,73,0],[72,77,1]],[[26,25,0],[69,28,1],[23,73,1],[71,77,0]]][n]
 return `<svg aria-hidden="true" class="decor" viewBox="0 0 100 100" fill="#fff" opacity=".77">${items.map(([x,y,k])=>k?`<path transform="translate(${x} ${y}) rotate(${x%2?15:-15}) scale(.8)" d="M0-5 1.6-1.7 5-1.3 2.5 1.4 3.1 5 0 3.3-3.1 5-2.6 1.3-5-1.3-1.6-1.7Z"/>`:`<circle cx="${x}" cy="${y}" r="1.55"/>`).join('')}</svg>`
}
function bookCard(b,i){
 let [col,deep]=palette[b.color],pat=['linear-gradient(#fff2 1px,transparent 1px) 0 0/9% 8%,linear-gradient(90deg,#fff2 1px,transparent 1px) 0 0/9% 8%','radial-gradient(#ffffff36 1.5px,transparent 1.7px) 0 0/9% 8%','repeating-linear-gradient(-45deg,transparent 0 15px,#ffffff17 15px 30px)','linear-gradient(#ffffff1c 1px,transparent 1px) 0 0/10% 9%,linear-gradient(90deg,#ffffff1c 1px,transparent 1px) 0 0/10% 9%','repeating-linear-gradient(90deg,#ffffff20 0 8%,transparent 8% 16%)','linear-gradient(transparent,transparent)'][b.pattern??b.art%4]
 return `<article class="book"><button class="cover" style="--color:${col};--deep:${deep};--pattern:${pat};--rotate:${[-6,7,-6,9][b.art%4]}deg" data-do="open:${i}" aria-label="Mở sổ ${esc(b.title)}"><span class="pages"></span><span class="face">${deco(b.art%4)}<img class="sticker" src="art${b.art}.webp" alt=""></span><span class="elastic"></span></button><div class="bookmeta"><button data-do="open:${i}"><span class="booktitle">${esc(b.title)}</span><span class="meta">${b.pages.length} trang · ${b.words.length} thẻ từ</span></button>${ib('menu:'+i,'more','Tùy chọn '+b.title)}</div></article>`
}
function home(){
 filter='';flush()
 shell(0,`<section class="hero"><div class="hello"><h1>Chào ${esc(data.name)}! <span class="wave">👋</span></h1><p>Hôm nay mình viết gì nhỉ?</p>${btn('quick','write','Viết nhanh')}</div></section>
 ${dailyLink()}<div class="between section"><h2>Sổ tay của mình <span class="count">${data.books.length}</span></h2><div class="row">${ib('filter','search','Tìm sổ và từ vựng')}${btn('new','plus','Tạo sổ')}</div></div><input id="filter" type="search" placeholder="Tìm tên sổ, từ tiếng Hàn, nghĩa hoặc văn bản…" aria-label="Tìm trong sổ" hidden><div class="shelf"></div>`)
 shelf();$('#filter').oninput=e=>{filter=e.target.value.trim().toLowerCase();shelf()}
}
function shelf(){$('.shelf').innerHTML=data.books.map((b,i)=>[b.title,...b.words.flatMap(w=>w.slice(0,3)),...b.pages.flatMap(p=>p.items.filter(s=>s.type==='text'||s.type==='note').map(s=>s.t))].some(t=>t.toLowerCase().includes(filter))?bookCard(b,i):'').join('')||`<p class="empty">${filter?'Không tìm thấy sổ phù hợp.':'Tạo cuốn sổ đầu tiên của bạn nhé!'}</p>`}
let picked={}
function editBook(i){
 let b=data.books[i];picked={color:b?.color??data.books.length%palette.length,art:b?.art??data.books.length%artNames.length,pattern:b?.pattern??(b?.art??data.books.length)%4}
 form(b?'Chỉnh sửa sổ':'Tạo sổ mới',`<div id="mockBook"></div><label>Tên sổ<input name="title" required maxlength="50" value="${esc(b?.title||'')}" placeholder="VD. Bài học Memrise"></label><label>Màu bìa</label><div class="pick" id="color"></div><label>Họa tiết</label><div class="pick" id="patterns"></div><label>Hình dán</label><div class="pick" id="art"></div>${b?'':`<label>Kiểu giấy<select name="paper">${styles.map((s,k)=>`<option value="${k}">${s}</option>`).join('')}</select></label>`}`,b?'Lưu thay đổi':'Tạo và mở sổ',f=>{
 const title=f.get('title').trim();if(!title)return
 if(b){Object.assign(b,picked,{title});save();home()}
 else{data.books.unshift({title,...picked,words:[],pages:[page(+f.get('paper'))],last:0});save();openBook(0)}
 })
 picks()
}
function picks(){
 $('#mockBook').innerHTML=bookCard({...picked,title:'',words:[],pages:[]},0).split('<div class="bookmeta">')[0]+'</article>';const prev=$('#mockBook .cover');prev.disabled=true;prev.removeAttribute('data-do');prev.setAttribute('aria-label','Xem trước bìa');
 $('#patterns').innerHTML=['Ô vuông','Chấm bi','Kẻ chéo','Ô mờ','Sọc dọc','Trơn'].map((t,k)=>`<button type="button" class="styleBtn ${picked.pattern===k?'chosen':''}" data-do="pick:pattern:${k}">${t}</button>`).join('');
 $('#color').innerHTML=palette.map(([c],k)=>`<button type="button" aria-label="${colorNames[k]}" class="swatch ${picked.color===k?'chosen':''}" data-do="pick:color:${k}" style="--color:${c}"></button>`).join('')
 $('#art').innerHTML=artNames.map((name,k)=>`<button type="button" class="${picked.art===k?'chosen':''}" data-do="pick:art:${k}"><img src="art${k}.webp" alt="${name}"></button>`).join('')
}
function quick(){
 let i=data.books.findIndex(b=>b.quick)
 if(i<0){i=data.books.push({title:'Ghi chú',color:3,art:3,pages:[page()],words:[],last:0,quick:true})-1}
 const b=data.books[i];if(b.pages.at(-1).items.length||b.pages.at(-1).guide)b.pages.push(page());b.last=b.pages.length-1;save();openBook(i)
}
function download(url,name){let a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove()}
function refresh(){[home,practice,groupsPage,road][tab]()}
function settings(){
 modal('Cài đặt',`<p>Sổ và tiến độ học được lưu trong trình duyệt trên thiết bị này. Hãy xuất bản sao trước khi xóa dữ liệu hoặc chuyển máy.</p>${btn('profile','pen','Đổi tên hiển thị','menu')}${btn('backup','save','Sao lưu sổ và tiến độ học','menu')}${btn('import','restore','Phục hồi từ bản sao','menu')}<input id="file" hidden type="file" accept=".json,application/json"><p id="err" class="danger"></p>`)
 $('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{const v=JSON.parse(await f.text())
 if(![1,2].includes(v.version)||(v.version===2&&!validGroups(v))||typeof v.name!=='string'||!Array.isArray(v.books))throw Error()
 for(let b of v.books){
 if(typeof b.title!=='string'||!Number.isInteger(b.art)||b.art<0||b.art>=artNames.length||(b.pattern!==undefined&&(!Number.isInteger(b.pattern)||b.pattern<0||b.pattern>5))||!Number.isInteger(b.color)||!palette[b.color]||!Number.isInteger(b.last)||!Array.isArray(b.pages)||!b.pages[b.last]||!Array.isArray(b.words)||!b.words.every(w=>validCard(w,v)))throw Error()
 for(let p of b.pages){
 if(!Number.isInteger(p.paper)||!styles[p.paper]||typeof p.guide!=='string'||!Array.isArray(p.items))throw Error()
 for(let s of p.items){if(isAttachment(s)){if(!validAttachment(s))throw Error();continue}if(!/^#[a-f0-9]{6}$/i.test(s.c)||!(s.type==='text'?typeof s.t==='string'&&[s.size,s.x,s.y].every(Number.isFinite):['pen','mark','pencil','fountain'].includes(s.type)&&Number.isFinite(s.size)&&Array.isArray(s.pts)&&s.pts.length>=2&&s.pts.length%2===0&&s.pts.every(Number.isFinite)))throw Error()}
 }}
 confirmDo('Phục hồi sổ?',`Bản sao có ${v.books.length} sổ và sẽ thay thế dữ liệu hiện tại trên thiết bị này.`,'Phục hồi',()=>{data=upgrade(v);initSchool();save();home()})
 }catch{$('#err').textContent='Tệp không đúng định dạng Hachi Note.'}
 }
}
Object.assign(actions,{home,quick,settings,close:()=>pop.close(),new:()=>editBook(),edit:editBook,pick:(key,k)=>{picked[key]=+k;picks()},filter:()=>{let el=$('#filter');el.hidden=!el.hidden;if(el.hidden){el.value='';filter='';shelf()}else el.focus()},
 menu:i=>modal(data.books[i].title,btn('edit:'+i,'pen','Sửa tên và bìa','menu')+btn('vocab:'+i,'card','Quản lý thẻ từ','menu')+btn('learn:'+i,'game','Ôn tập sổ này','menu')+btn('delbook:'+i,'trash','Xóa sổ','menu danger')),
 delbook:i=>confirmDo('Xóa sổ?',`Toàn bộ trang và thẻ từ trong “${data.books[i].title}” sẽ bị xóa.`,'Xóa sổ',()=>{data.books.splice(+i,1);save();home()}),
 profile:()=>form('Góc cá nhân',`<p>${data.books.length} sổ · ${data.books.reduce((s,b)=>s+b.pages.length,0)} trang · ${entries(-1).length} thẻ từ</p><p>${completed()} / ${scenes.length} bài giao tiếp · ${dueCards().length} thẻ đến hạn ôn</p><label>Tên hiển thị<input name="name" maxlength="12" value="${esc(data.name)}" required></label>`,'Lưu',f=>{data.name=f.get('name').trim()||'Tú';save();refresh()}),
 backup:()=>{let url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));download(url,'HachiNote-'+new Date().toISOString().slice(0,10)+'.json');setTimeout(()=>URL.revokeObjectURL(url),60000)},import:()=>$('#file').click()})
window.addEventListener('DOMContentLoaded',start)
