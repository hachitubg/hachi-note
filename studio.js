'use strict'
paths.fountain='M4 20 6 9l7-4 6 6-4 7-11 2Zm0 0 6-6m2-2a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0ZM14 6l4-4 4 4-4 4'
paths.pencil='m4 15 12-12 5 5-12 12-6 1 1-6Zm0 0 5 5M13 6l5 5m-12 12h16'
paths.photo='M3 4h18v16H3zM3 17l5-5 4 4 4-6 5 7M10 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0'
let nib='pen',dragObj=null
const nibs={pen:'Bút mực',fountain:'Bút máy',pencil:'Bút chì'}
function drawNib(ctx,s){
 const a=s.pts
 ctx.save();ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=s.c
 const pencil=s.type==='pencil'
 if(pencil){
 // Deterministic grain so thumbnails and exported pages match.
 let seed=231
 const noise=()=>((seed=seed*16807%2147483647)/2147483647-.5)*s.size*.33
 ctx.globalAlpha=.24;ctx.lineWidth=s.size*.23
 for(let k=-2;k<=2;k++){
 const d=k*s.size*.14
 ctx.beginPath();ctx.moveTo(a[0]+d,a[1]+d)
 for(let i=2;i<a.length;i+=2)ctx.lineTo(a[i]+d+noise(),a[i+1]+d+noise())
 ctx.lineTo(a.at(-2)+d+.1,a.at(-1)+d);ctx.stroke()
 }
 }else{
 let w=.58
 for(let i=0;i<a.length;i+=2){
 const x=a[i],y=a[i+1],u=i?a[i-2]:x-.01,v=i?a[i-1]:y
 const len=Math.hypot(x-u,y-v)||1
 const angle=Math.abs((x-u+y-v)/len)*.707
 w=w*.42+.58*(.45+angle*1.2)/(1+len*.008)
 ctx.lineWidth=s.size*w;ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(x,y);ctx.stroke()
 }
 }
 ctx.restore()
}
function penPicker(){
 modal('Chọn loại bút',Object.entries(nibs).map(([k,v])=>`<button class="menu nibChoice" data-do="setNib:${k}">${icon(k)}${v}<canvas width="200" height="66"></canvas>${k===nib?icon('tick'):''}</button>`).join('')+btn('penInk',null,'Màu và độ dày','soft wide'))
 pop.querySelectorAll('canvas').forEach((c,i)=>{
 const pts=[]
 for(let x=6;x<194;x+=3)pts.push(x,33+Math.sin(x/13)*19)
 drawItem(c.getContext('2d'),{type:Object.keys(nibs)[i],c:inks[ink],size:7,pts})
 })
}
const noteColors=['#fff19c','#ffccdf','#baf2e1','#c8e6ff','#e1d4ff']
const isAttachment=s=>['sticker','photo','note'].includes(s.type)
function validAttachment(s){
 if(![s.x,s.y,s.w,s.h].every(Number.isFinite)||s.w<=0||s.h<=0||s.w>W+.01||s.h>H+.01)return false
 if(s.type==='sticker')return Number.isInteger(s.art)&&!!artNames[s.art]
 if(s.type==='photo')return typeof s.src==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(s.src)
 return s.type==='note'&&noteColors.includes(s.c)&&typeof s.t==='string'&&s.t.length<=220
}
const pictures=new WeakMap()
function picture(s){
 let im=pictures.get(s)
 if(!im){
 im=new Image();pictures.set(s,im)
 im.onload=()=>{
 if(base?.isConnected&&pg.items.includes(s))repaint()
 pop.querySelectorAll('.pagegrid canvas').forEach((c,i)=>{if(book.pages[i]?.items.includes(s))paint(c,book.pages[i])})
 }
 im.onerror=()=>toast('Không mở được ảnh này.')
 im.src=s.type==='photo'?s.src:'art'+s.art+'.webp'
 }
 return im
}
function noteLines(ctx,t){
 ctx.font='700 28px Nunito,system-ui,sans-serif'
 const lines=[]
 for(const line of t.split('\n')){
 let row=''
 for(const ch of line){
 if(ctx.measureText(row+ch).width>358){lines.push(row);row=''}
 row+=ch
 }
 lines.push(row)
 }
 return lines
}
function drawAttachment(ctx,s){
 if(s.type!=='note'){
 const im=picture(s)
 if(im.complete&&im.naturalWidth)ctx.drawImage(im,s.x,s.y,s.w,s.h)
 return
 }
 ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.w/400,s.w/400)
 const h=s.h/s.w*400
 ctx.fillStyle='#34224719';ctx.fillRect(4,7,400,h)
 ctx.fillStyle=s.c;ctx.fillRect(0,0,400,h)
 ctx.fillStyle='#49365717';ctx.fillRect(0,0,400,28)
 ctx.fillStyle='#312549';noteLines(ctx,s.t).forEach((l,i)=>ctx.fillText(l,20,67+39*i,360));ctx.restore()
}
function insertMenu(){
 modal('Thêm vào trang',btn('photo','photo','Ảnh hoặc ảnh chụp màn hình','menu')+'<input id="photoInput" type="file" accept="image/*" hidden>'+btn('sticky','paper','Giấy nhớ','menu')+btn('selectObject','hand','Di chuyển, sửa hoặc xóa','menu')+btn('readInk','write','Chữ viết tay → văn bản','menu')+`<h3>Sticker</h3><div class="artGrid">${artNames.map((name,k)=>`<button data-do="sticker:${k}"><img src="art${k}.webp" alt="${name}"></button>`).join('')}</div>`)
 $('#photoInput').onchange=addPhoto
}
function withinPage(s){
 s.x=clamp(s.x,0,Math.max(0,W-s.w));s.y=clamp(s.y,0,Math.max(0,H-s.h));return s
}
function paperCenter(){return toPaper([area.clientWidth/2,area.clientHeight/2])}
function place(s,old){
 const [x,y]=old?[old.x+old.w/2,old.y+old.h/2]:paperCenter()
 s.x=x-s.w/2;s.y=y-s.h/2;withinPage(s)
 if(old&&pictures.has(old))pictures.set(s,pictures.get(old))
 pop.close();tool='select';toolbar()
 change(old?pg.items.map(v=>v===old?s:v):[...pg.items,s])
 if(!old)toast('Kéo để di chuyển · Chạm để sửa hoặc đổi cỡ')
}
async function addPhoto(e){
 const file=e.target.files[0],target=pg
 if(!file)return
 const url=URL.createObjectURL(file),im=new Image(),c=document.createElement('canvas')
 try{
 im.src=url;await im.decode()
 if(!base?.isConnected||target!==pg||!e.target.isConnected||!pop.open)return
 const scale=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight))
 c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale))
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height)
 const src=c.toDataURL('image/jpeg',.9)
 if(!src.startsWith('data:image/jpeg'))throw Error()
 const f=Math.min(640/c.width,840/c.height)
 place({type:'photo',src,w:c.width*f,h:c.height*f})
 }catch{if(pop.open)modal('Chưa chèn được ảnh','<p>Thử chọn ảnh JPG, PNG hoặc chụp lại màn hình rồi chèn.</p>'+btn('insert',null,'Chọn lại'))}
 finally{URL.revokeObjectURL(url);c.width=c.height=1}
}
function startObject(x,y){
 const s=pg.items.findLast(s=>isAttachment(s)&&x>=s.x&&x<=s.x+s.w&&y>=s.y&&y<=s.y+s.h)
 if(s)dragObj={s,x,y}
 else toast('Chạm vào ảnh, sticker hoặc giấy nhớ để chỉnh sửa.')
}
function moveObject(x,y){
 const d=dragObj,{s}=d
 if(!d.item&&Math.hypot(x-d.x,y-d.y)*ratio*zoom<4)return
 d.item=withinPage({...s,x:s.x+x-d.x,y:s.y+y-d.y})
 if(pictures.has(s))pictures.set(d.item,pictures.get(s))
 paint(base,{...pg,items:pg.items.map(v=>v===s?d.item:v)})
}
function finishObject(){
 const {item,s}=dragObj;dragObj=null;origin=null
 if(item)change(pg.items.map(v=>v===s?item:v))
 else editObject(s)
}
function editObject(s){
 const note=!s||s.type==='note'
 const limit=note?W:Math.min(W,H*s.w/s.h)
 const max=Math.floor(limit)
 form(note?'Giấy nhớ':s.type==='photo'?'Ảnh':'Sticker',(note?`<textarea aria-label="Nội dung giấy nhớ" name="memo" placeholder="Viết điều cần nhớ…" maxlength="220" rows="4" required>${esc(s?.t||'')}</textarea><div class="memoColors">${noteColors.map((c,i)=>`<label style="--paper:${c}"><input type="radio" name="shade" value="${c}" aria-label="Màu giấy ${i+1}" ${(s?.c||noteColors[0])===c?'checked':''}><span></span></label>`).join('')}</div>`:'')+`<label>Độ rộng <output></output><input type="range" name="width" min="${Math.min(86,max)}" max="${max}" value="${s?.w||350}"></label>`+(s?'<button type="button" id="removeItem" class="linkbtn danger">Xóa khỏi trang</button>':''),'Lưu vào trang',f=>{
 let w=+f.get('width')
 if(!note)return place({...s,w,h:s.h*w/s.w},s)
 const t=f.get('memo').trim()
 if(!t)return
 const ctx=document.createElement('canvas').getContext('2d'),height=Math.max(200,60+39*noteLines(ctx,t).length)
 w=Math.min(w,H*400/height)
 place({type:'note',t,w,h:height*w/400,c:f.get('shade')},s)
 })
 const range=pop.querySelector('input[type=range]')
 range.oninput=()=>pop.querySelector('output').textContent=Math.round(range.value/W*100)+'% trang'
 range.oninput()
 if(s)$('#removeItem').onclick=()=>{pop.close();change(pg.items.filter(v=>v!==s))}
}
Object.assign(actions,{
 pens:penPicker,penInk:()=>{tool=nib;toolbar();showInk()},setNib:k=>{tool=nib=k;pop.close();toolbar()},
 insert:insertMenu,photo:()=>$('#photoInput').click(),sticky:()=>editObject(null),
 sticker:n=>place({type:'sticker',art:+n,w:166,h:166}),
 selectObject:()=>{tool='select';pop.close();toolbar();toast('Kéo để di chuyển · Chạm để sửa hoặc đổi cỡ')}
})
