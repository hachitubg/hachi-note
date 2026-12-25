'use strict'
// Local shape comparison. No network, camera or microphone access.
const glyphBank=[],glyphGrid=16
let glyphCanvas,inkTimer,scanBox
function signature(rgba,stride,offset,b){
 let l=b,r=0,t=b,d=0
 const pts=[]
 for(let y=0;y<b;y++)for(let x=0;x<b;x++){
 const a=rgba[4*(offset+y*stride+x)+3]
 if(a<65)continue
 l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);d=Math.max(d,y)
 pts.push(x,y)
 }
 if(!pts.length)return null
 const w=r-l+1,h=d-t+1,n=glyphGrid,v=new Float32Array(n*n)
 for(let i=0;i<pts.length;i+=2){
 const u=1+(pts[i]-l+.5)*(n-3)/w,z=1+(pts[i+1]-t+.5)*(n-3)/h
 const x=Math.floor(u),y=Math.floor(z),a=u-x,c=z-y,p=x+y*n
 v[p]+=(1-a)*(1-c);v[p+1]+=a*(1-c);v[p+n]+=(1-a)*c;v[p+n+1]+=a*c
 }
 const out=new Float32Array(v.length)
 let norm=0
 for(let j=0;j<v.length;j++){
 const a=v[j]+.45*((v[j-1]||0)+(v[j+1]||0)+(v[j-n]||0)+(v[j+n]||0))
 out[j]=Math.sqrt(a);norm+=a
 }
 norm=Math.sqrt(norm)
 for(let j=0;j<v.length;j++)out[j]/=norm
 return {out,aspect:Math.log(w/h)}
}
function prepareGlyphs(){
 if(glyphBank.length)return
 const common=new Set([...allLetters.map(r=>r[0]),...Array.from([...dictMap.keys(),...entries().map(r=>r.w[0])].join('')).filter(x=>/[가-힣]/.test(x))])
 const chars=[...common]
 for(let n=44032;n<=55203;n++){
 const ch=String.fromCharCode(n)
 if(!common.has(ch))chars.push(ch)
 }
 const b=40,c=document.createElement('canvas');c.width=b*16;c.height=b*8
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.font='32px "Apple SD Gothic Neo","Noto Sans CJK KR",system-ui,sans-serif'
 ctx.textAlign='center';ctx.textBaseline='middle'
 let index=0
 function batch(){
 ctx.clearRect(0,0,c.width,c.height)
 const end=Math.min(index+128,chars.length)
 for(let i=index;i<end;i++)ctx.fillText(chars[i],(i%16+.5)*b,(Math.floor(i/16)%8+.46)*b)
 const pixels=ctx.getImageData(0,0,c.width,c.height).data
 for(let i=index;i<end;i++){
 const sig=signature(pixels,c.width,(i%16+Math.floor(i/16)%8*c.width)*b,b)
 if(sig)glyphBank.push({...sig,ch:chars[i],bonus:common.has(chars[i])?.042:0})
 }
 index=end
 if(index<chars.length)setTimeout(batch,9)
 else{c.width=c.height=1;if($('#inkChoices'))$('#inkChoices').dispatchEvent(new Event('refresh'))}
 }
 batch()
}
function nearestGlyphs(sig){
 if(!sig)return []
 const scores=[]
 for(const g of glyphBank){
 let score=g.bonus-.12*Math.min(2,Math.abs(g.aspect-sig.aspect))
 for(let j=0;j<sig.out.length;j++)score+=sig.out[j]*g.out[j]
 scores.push([score,g.ch])
 }
 return scores.sort((a,b)=>b[0]-a[0]).slice(0,10).map(r=>r[1])
}
function scanDown(x,y){scanBox={x,y}}
function scanMove(x,y){
 const ctx=overlay.getContext('2d');clearLive()
 ctx.save();ctx.fillStyle='#7444ee24';ctx.strokeStyle='#6033d3';ctx.lineWidth=3
 ctx.fillRect(scanBox.x,scanBox.y,x-scanBox.x,y-scanBox.y)
 ctx.strokeRect(scanBox.x,scanBox.y,x-scanBox.x,y-scanBox.y);ctx.restore()
}
function scanEnd(u,v){
 const {x,y}=scanBox;scanBox=null;clearLive();tool=nib;toolbar()
 const box=[Math.min(x,u),Math.min(y,v),Math.abs(x-u),Math.abs(y-v)]
 const strokes=inkWithin(box)
 if(!strokes.length)return toast('Chưa chọn trọn nét. Kéo khung quanh một chữ.')
 readInk(box,strokes)
}
function inkWithin([x,y,w,h]){
 return pg.items.filter(s=>s.pts&&s.type!=='mark'&&s.pts.every((a,i)=>i%2?a>=y&&a<=y+h:a>=x&&a<=x+w))
}
function readInk(box=null,source=[]){
 if(pad){
 cancelAdvance();const [x,y,g]=cellBounds()
 box=[x,y,g,g];source=inkWithin(box)
 }
 const fromPage=source.length>0
 modal('Nhận chữ Hàn',`<div class="readInk"><p>${fromPage?'Kiểm tra gợi ý cho nét đã chọn. Chỉ các nét này sẽ được thay khi lưu.':'Viết từng chữ vào ô rồi chọn gợi ý bên dưới. Bạn cũng có thể sửa bằng bàn phím.'}</p>
 <div class="inkZone"><canvas id="inkPad" width="320" height="320" aria-label="Viết một chữ Hàn"></canvas><div><button id="inkUndo" aria-label="Bỏ nét">${icon('undo')}</button><button id="inkClear" aria-label="Viết lại">${icon('erase')}</button></div></div>
 <div id="inkChoices"></div>
 <div class="inkOutput"><input id="inkResult" lang="ko" maxlength="${pad?1:18}" placeholder="Chữ đã chọn" aria-label="Chữ đã chọn"><button id="spaceInk" ${pad?'hidden':''}>Cách</button><button id="undoChar" aria-label="Bỏ chữ">${icon('left')}</button></div>
 <button class="prime wide" disabled id="saveInk">${fromPage?'Thay nét bằng văn bản':'Chèn vào trang'}</button>
 ${!pad?btn('scanPage','search','Chọn một chữ trên trang','linkbtn wide'):''}</div>`)
 prepareGlyphs()
 const canvas=$('#inkPad'),ctx=canvas.getContext('2d'),output=$('#inkResult'),choices=$('#inkChoices'),submit=$('#saveInk')
 let drawn=[],pointer=null
 if(fromPage){
 const [x,y,w,h]=box,f=282/Math.max(w,h)
 drawn=source.map(s=>s.pts.map((v,i)=>160+f*(v-(i%2?y+h/2:x+w/2))))
 }
 function refresh(){
 if(!canvas.isConnected||!pop.open||pointer!=null)return
 const c=glyphCanvas??=document.createElement('canvas');c.width=c.height=64
 const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(canvas,0,0,64,64)
 const sig=signature(cx.getImageData(0,0,64,64).data,64,0,64)
 choices.innerHTML=sig?nearestGlyphs(sig).map(ch=>`<button lang="ko">${ch}</button>`).join(''):'<small>Gợi ý sẽ hiện ở đây</small>'
 }
 function paintInk(){
 ctx.clearRect(0,0,320,320)
 for(const pts of drawn)drawItem(ctx,{type:'pen',c:'#352960',size:12,pts})
 clearTimeout(inkTimer)
 if(pointer==null)inkTimer=setTimeout(refresh,130)
 }
 const point=e=>{const r=canvas.getBoundingClientRect();return [clamp((e.clientX-r.left)*320/r.width,4,316),clamp((e.clientY-r.top)*320/r.height,4,316)]}
 canvas.onpointerdown=e=>{if(pointer!=null)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;drawn.push(point(e));paintInk()}
 canvas.onpointermove=e=>{if(e.pointerId===pointer){drawn.at(-1).push(...point(e));paintInk()}}
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(e.pointerId===pointer){pointer=null;paintInk()}}
 choices.addEventListener('refresh',refresh)
 output.oninput=()=>submit.disabled=!output.value.trim()
 choices.onclick=e=>{
 if(e.target.tagName!=='BUTTON')return
 output.value=(pad?'':output.value).concat(e.target.textContent).slice(0,output.maxLength);output.oninput()
 drawn=[];paintInk();output.scrollLeft=output.scrollWidth
 }
 $('#inkClear').onclick=()=>{drawn=[];paintInk()}
 $('#inkUndo').onclick=()=>{drawn.pop();paintInk()}
 $('#spaceInk').onclick=()=>{if(output.value.length<output.maxLength)output.value+=' '}
 $('#undoChar').onclick=()=>{output.value=output.value.slice(0,-1);output.oninput()}
 submit.onclick=()=>{
 const t=output.value.trim();if(!t)return
 const [u,v]=paperCenter(),[x,y,w,h]=box||[u-225,v-40,450,80]
 const z=Math.min(pad?w*.8:96,h*.8,Math.max(24,w/t.length))
 const text={type:'text',c:inks[ink],t,size:z,x:clamp(x+Math.max(0,(w-z*t.length)/2),5,W-10-Math.min(W-20,z*t.length)),y:clamp(y+h/2+z*.35,z,H-8)}
 pop.close();change([...pg.items.filter(s=>!source.includes(s)),text])
 if(pad)stepCell(1)
 }
 paintInk()
}
Object.assign(actions,{readInk:()=>readInk(),scanPage:()=>{pop.close();tool='scan';toolbar();toast('Kéo khung bao trọn một chữ viết tay trên trang.')}})
