'use strict'
let pad=null
const delays=[750,1200,1800,2500,0]
function cancelAdvance(){
 if(!pad)return
 clearTimeout(pad.timer)
 pad.progress.style.animation='none'
}
function closePad(){
 if(!pad)return
 cancelAdvance()
 const old=pad;pad=null;old.container.remove();old.target.remove()
 $('.editor')?.classList.remove('paired')
 if(area?.isConnected){toolbar();fit()}
}
function togglePad(){
 if(pad)return closePad()
 if(points.size)return
 tool='pen'
 const gap=[50,56,160,80,80][pg.paper]
 const cols=Math.floor(W/gap),rows=Math.floor(H/gap)
 const letters=pg.paper===2?Array.from(pg.guide.replace(/\s/g,'')):[]
 const first=letters.length?Math.ceil(letters.length/cols)*cols:0
 let pos=Number.isInteger(pg.cursor)&&pg.cursor>=0&&pg.cursor<cols*rows?pg.cursor:first
 const target=document.createElement('div');target.className='cellTarget';sheet.append(target)
 const container=document.createElement('section');container.className='pad'
 const delay=delays.includes(data.delay)?data.delay:1200
 container.innerHTML=`<div class="padHead"><div class="padTitle"><b>Viết lớn</b><small id="place"></small></div><select id="waitTime" aria-label="Thời gian tự chuyển ô">${delays.map(d=>`<option value="${d}" ${delay===d?'selected':''}>${d?'Sau '+String(d/1000).replace('.',',')+' giây':'Thủ công'}</option>`).join('')}</select>${btn('pad',null,'Xong','soft')}</div>
 <div class="padMain"><div class="padSide">${ib('backCell','left','Ô trước')}${ib('wipeCell','erase','Xóa nét trong ô')}</div><div class="drawBox"><canvas id="writing" width="640" height="640" aria-label="Khung viết phóng đại"></canvas><div class="track"><div></div></div></div><div class="padSide">${ib('nextCell','right','Ô tiếp theo')}${ib('newLine','redo','Xuống hàng')}</div></div>
 <div class="padCaption"></div>`
 $('.editor').classList.add('paired');$('.editor').append(container)
 pad={gap,cols,rows,letters,first,pos,delay,container,target,progress:$('.track div'),canvas:$('#writing'),scroll:null}
 $('#waitTime').onchange=e=>{cancelAdvance();data.delay=pad.delay=Number(e.target.value);save();updatePad()}
 const c=pad.canvas
 c.onpointerdown=padDown;c.onpointermove=padMove;c.onpointerup=padUp
 c.onpointercancel=c.onlostpointercapture=e=>{if(pad?.pointer===e.pointerId){pad.pointer=null;pad.live=null;updatePad()}}
 c.oncontextmenu=e=>e.preventDefault()
 toolbar();positionPad()
}
function cellBounds(){
 const {pos,cols,gap}=pad
 return [(pos%cols)*gap,Math.floor(pos/cols)*gap,gap]
}
function positionPad(){
 if(!pad)return
 const [x,y,g]=cellBounds()
 ratio=Math.min((area.clientWidth-14)/W,1.15);zoom=1;dx=0;dy=area.clientHeight/2-(y+g/2)*ratio
 transform()
 Object.assign(pad.target.style,{left:x/W*100+'%',top:y/H*100+'%',width:g/W*100+'%',height:g/H*100+'%'})
 updatePad()
}
function updatePad(){
 if(!pad)return
 const [x,y,g]=cellBounds(),{cols,rows,pos,letters}=pad
 const ctx=pad.canvas.getContext('2d')
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(base,2*x,2*y,2*g,2*g,0,0,640,640)
 if(pad.live){ctx.setTransform(640/g,0,0,640/g,-x*640/g,-y*640/g);drawItem(ctx,pad.live)}
 $('#place').textContent=`Hàng ${Math.floor(pos/cols)+1} · Ô ${pos%cols+1}`
 $('[data-do=backCell]').disabled=pos===0
 $('[data-do=nextCell]').disabled=pos===cols*rows-1
 $('[data-do=newLine]').disabled=pos>=cols*(rows-1)
 const line=$('.padCaption')
 line.textContent=pos===cols*rows-1?'Ô cuối trang · Chọn Xong để thêm trang':letters.length?pg.guide+'  ·  '+readingFor(pg.guide):'Chạm trên trang để chọn ô viết'
}
function chooseCell(pos){
 if(!pad||pad.live)return
 cancelAdvance();pad.pos=clamp(pos,0,pad.cols*pad.rows-1)
 pg.cursor=pad.pos;positionPad();save()
}
function stepCell(dir){
 if(!pad)return
 const {pos,letters,first,cols}=pad
 let next=pos+dir
 if(letters.length&&letters.length<first){
 for(let n=0;n<3;n++){
 const end=first*n+letters.length
 if(dir>0&&pos===end-1)next=first*(n+1)
 if(dir<0&&pos===first*(n+1))next=end-1
 }}
 chooseCell(next)
}
function armAdvance(){
 if(!pad||!pad.delay||pad.pos===pad.cols*pad.rows-1)return
 cancelAdvance()
 void pad.progress.offsetWidth
 pad.progress.style.animation='advance '+pad.delay+'ms linear forwards'
 pad.timer=setTimeout(()=>{if(pad&&!pop.open&&!pad.live&&!document.hidden)stepCell(1)},pad.delay)
}
function padPoint(e){
 const [x,y,g]=cellBounds(),r=pad.canvas.getBoundingClientRect(),edge=pad.live?.size/2||1
 return [x+clamp((e.clientX-r.left)/r.width*g,edge,g-edge),y+clamp((e.clientY-r.top)/r.height*g,edge,g-edge)].map(n=>Math.round(n*10)/10)
}
function padDown(e){
 if(!pad||pad.pointer!=null||e.button!==0)return
 e.preventDefault();cancelAdvance()
 const scale=pad.gap/160
 pad.pointer=e.pointerId;pad.canvas.setPointerCapture(e.pointerId)
 pad.live={type:'pen',size:[2.7,4.8,7.8][size]*scale,c:inks[ink],pts:[]}
 pad.live.pts.push(...padPoint(e));updatePad()
}
function padMove(e){
 if(!pad||pad.pointer!==e.pointerId||!pad.live)return
 e.preventDefault()
 const a=pad.live.pts,events=e.getCoalescedEvents?.()
 for(const sample of events?.length?events:[e]){
 const [x,y]=padPoint(sample)
 if(Math.hypot(x-a.at(-2),y-a.at(-1))>.0015*pad.gap)a.push(x,y)
 }
 updatePad()
}
function padUp(e){
 if(!pad||pad.pointer!==e.pointerId||!pad.live)return
 padMove(e)
 const stroke=pad.live;pad.live=null;pad.pointer=null
 pg.cursor=pad.pos
 change([...pg.items,stroke]);armAdvance()
}
function wipeCell(){
 if(!pad||pad.live)return
 cancelAdvance();const [x,y,g]=cellBounds()
 const keep=pg.items.filter(s=>s.type==='text'||!s.pts.every((v,k)=>{const lo=k%2?y:x;return v>=lo&&v<=lo+g}))
 if(keep.length!==pg.items.length)change(keep)
}
function topDown(e){
 cancelAdvance();if(pad.live||pad.scroll)return
 area.setPointerCapture(e.pointerId);pad.scroll={id:e.pointerId,p:position(e),dy}
}
function topMove(e){
 if(pad.scroll?.id!==e.pointerId)return
 dy=pad.scroll.dy+position(e)[1]-pad.scroll.p[1];transform()
}
function topUp(e){
 if(pad.scroll?.id!==e.pointerId)return
 const p=position(e),q=pad.scroll.p;pad.scroll=null
 if(Math.hypot(p[0]-q[0],p[1]-q[1])>7)return
 const [x,y]=toPaper(p),{cols,rows,gap}=pad
 if(x>=0&&y>=0&&x<cols*gap&&y<rows*gap)chooseCell(Math.floor(y/gap)*cols+Math.floor(x/gap))
}
document.addEventListener('pointerdown',e=>{if(pad&&e.target!==pad.canvas)cancelAdvance()},true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAdvance()})
Object.assign(actions,{pad:togglePad,backCell:()=>stepCell(-1),nextCell:()=>stepCell(1),wipeCell,newLine:()=>chooseCell(pad.pos-pad.pos%pad.cols+pad.cols)})
