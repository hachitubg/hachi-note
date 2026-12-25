const W=800,H=1120,inks=['#251f42','#364bea','#8738ed','#f03864','#049c83','#f89e12'],high=['#ffe24d','#ff87c9','#74dfeb','#7beb93','#bb8aff','#ffab53']
let bi,book,pg,tool='pen',ink=0,hi=0,size=1,historyPast=[],future=[],area,sheet,base,overlay,zoom=1,dx=0,dy=0,ratio=1,live=null,points=new Map(),gesture=null,original=null,origin=null,observer
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function paperDraw(ctx,p){
 ctx.fillStyle='#fffefa';ctx.fillRect(0,0,W,H)
 const gap=[50,56,160,40,0][p.paper]
 ctx.fillStyle='#c3c9d8';ctx.lineWidth=1.4;ctx.strokeStyle='#d8e0eb'
 if(gap){
 if(p.paper===3){for(let y=gap;y<H;y+=gap)for(let x=gap;x<W;x+=gap){ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill()}}
 else{
 ctx.beginPath()
 for(let y=0;y<=H;y+=gap){ctx.moveTo(0,y);ctx.lineTo(W,y)}
 if(p.paper!==1)for(let x=0;x<=W;x+=gap){ctx.moveTo(x,0);ctx.lineTo(x,H)}
 ctx.stroke()
 if(p.paper===2){
 ctx.setLineDash([6,6]);ctx.strokeStyle='#e5d9ed';ctx.beginPath()
 for(let y=80;y<H;y+=160){ctx.moveTo(0,y);ctx.lineTo(W,y)}
 for(let x=80;x<W;x+=160){ctx.moveTo(x,0);ctx.lineTo(x,H)}
 ctx.stroke();ctx.setLineDash([])
 if(p.guide){ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='112px system-ui,sans-serif'
 const letters=Array.from(p.guide).filter(x=>x.trim());let rows=Math.max(1,Math.ceil(letters.length/5))
 for(let j=0;j<3&&j*rows<6;j++){ctx.fillStyle=['#352960','#c6bfd9','#e0dcec'][j];letters.forEach((ch,k)=>ctx.fillText(ch,80+160*(k%5),82+160*(Math.floor(k/5)+rows*j),145))}
 ctx.restore()}
 }}
 }
}
function drawItem(ctx,s){
 if(isAttachment(s))return drawAttachment(ctx,s)
 if(s.type==='fountain'||s.type==='pencil')return drawNib(ctx,s)
 ctx.save();ctx.fillStyle=ctx.strokeStyle=s.c
 if(s.type==='text'){ctx.font='700 '+s.size+'px Nunito,system-ui,sans-serif';ctx.fillText(s.t,s.x,s.y,W-s.x-10)
 // Add a reading under the Korean column of the built-in sample sheets.
 if(s.c==='#322450'&&s.x===62&&s.size===37&&/[가-힣]/.test(s.t)){
 ctx.fillStyle='#7139b9';ctx.font='700 26px Nunito,system-ui,sans-serif'
 ctx.fillText(book?.words.find(a=>a[0]===s.t)?.[2]||roman(s.t),s.x,s.y+36,367)
 }}
 else{
 const a=s.pts;ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=s.size;ctx.globalAlpha=s.type==='mark'?.38:1
 ctx.beginPath();ctx.moveTo(a[0],a[1])
 if(a.length===2)ctx.lineTo(a[0]+.01,a[1])
 for(let j=2;j<a.length-2;j+=2)ctx.quadraticCurveTo(a[j],a[j+1],(a[j]+a[j+2])/2,(a[j+1]+a[j+3])/2)
 ctx.lineTo(a.at(-2),a.at(-1));ctx.stroke()
 }
 ctx.restore()
}
function paint(can,p){const ctx=can.getContext('2d'),r=can.width/W;ctx.setTransform(r,0,0,r,0,0);paperDraw(ctx,p);p.items.forEach(s=>drawItem(ctx,s))}
function repaint(){paint(base,pg);updateUndo();updatePad();paperSpeakers();syncPaperBar()}
function updateUndo(){$('[data-do=undo]').disabled=!historyPast.length;$('[data-do=redo]').disabled=!future.length}
function change(items){historyPast.push(pg.items);if(historyPast.length>80)historyPast.shift();future=[];pg.items=items;repaint();save()}
function jump(n){if(n<0||n>=book.pages.length)return;book.last=n;save();openBook(bi)}
function releaseSheet(){
 scanBox=dragObj=null;closePad();observer?.disconnect()
 for(const c of [base,overlay])if(c){c.width=1;c.height=1}
 base=overlay=null
}
let showedTip=false
function openBook(i,large=false){
 stopReading()
 pop.close();releaseSheet();bi=+i;book=data.books[bi];pg=book.pages[book.last];tool=nib;historyPast=[];future=[];live=null;gesture=null;original=null;points.clear()
 document.body.classList.add('editing')
 app.innerHTML=`<div class="editor"><div class="row etop">${ib('home','left','Về tủ sổ')}<div class="docname"><strong>${esc(book.title)}</strong><small id="status">${failed?'Chưa lưu':dirty?'Đang lưu…':'Đã lưu'}</small></div>${ib('undo','undo','Hoàn tác')+ib('redo','redo','Làm lại')+ib('vocab:'+bi,'word','Thẻ từ của sổ')+ib('options','more','Tùy chọn trang')}</div>
 <div class="tools"></div><div class="pageVoice"></div><div class="viewport"><div class="sheet"><canvas width="1600" height="2240"></canvas><canvas width="1600" height="2240"></canvas></div></div>
 <div class="row efoot">${ib('pages','tiles','Xem tất cả trang')}${ib('prev','left','Trang trước')}<button data-do="pages">${book.last+1} / ${book.pages.length}</button>${ib('next','right','Trang sau')}${ib('addpage','plus','Thêm trang mới')}${ib('zout','minus','Thu nhỏ')}<button class="zoom" title="Vừa trang" data-do="fit">100%</button>${ib('zin','plus','Phóng to')}</div></div>`
 $('[data-do=prev]').disabled=book.last===0;$('[data-do=next]').disabled=book.last===book.pages.length-1
 area=$('.viewport');sheet=$('.sheet');[base,overlay]=sheet.children;overlay.getContext('2d').scale(2,2)
 toolbar();fit();repaint();if(!large&&!showedTip&&area.clientWidth<760){showedTip=true;toast('Một ngón để viết · Hai ngón để kéo và thu phóng')}observer=new ResizeObserver(()=>{if(area.isConnected)pad?positionPad():fit()});observer.observe(area)
 area.onpointerdown=down;area.onpointermove=move;area.onpointerup=end;area.onpointercancel=cancel;area.onlostpointercapture=e=>{if(points.has(e.pointerId))cancel(e)}
 area.oncontextmenu=area.ongesturestart=area.ongesturechange=e=>e.preventDefault()
 area.onwheel=e=>{e.preventDefault();if(pad){dy-=e.deltaY;transform();return}const p=position(e);if(e.ctrlKey||e.metaKey)scaleAt(zoom*Math.exp(-e.deltaY*.008),...p);else{dx-=e.deltaX;dy-=e.deltaY;transform()} };if(large)togglePad()
}
function toolbar(){
 $('.tools').innerHTML=['pen','mark','erase','text','hand'].map((t,k)=>ib(k?'tool:'+t:'pens',k?t:nib,['Chọn loại bút','Bút nhớ dòng','Tẩy nét','Chèn hoặc sửa chữ','Di chuyển'][k],(k?tool===t:tool===nib)?'active':'')).join('')+`<b></b><button class="ic" aria-label="Màu và độ dày" data-do="ink"><i style="--color:${tool==='mark'?high[hi]:inks[ink]}"></i></button>`+btn('pad',null,'Viết lớn','padOpen soft')+'<b></b>'+ib('insert','plus','Chèn và chỉnh sửa',tool==='select'?'active':'')
 if(pad)$('.tools').innerHTML=ib('pens',nib,'Chọn loại bút','active')+'<button class="ic" aria-label="Màu mực" data-do="ink"><i style="--color:'+inks[ink]+'"></i></button>'+btn('ink',null,['Mảnh','Vừa','Đậm'][size],'penSize')+btn('readInk',null,'Nhận chữ','linkbtn')+(pg.guide?speaker(pg.guide)+speedSelect():'');area.className='viewport '+(tool==='hand'?'moving':tool==='erase'?'erasing':'')
}
function fit(){zoom=1;ratio=Math.min((area.clientWidth-16)/W,(area.clientHeight-16)/H);dx=dy=0;transform()}
function transform(){
 const w=W*zoom*ratio,h=H*zoom*ratio,aw=area.clientWidth,ah=area.clientHeight
 dx=w<=aw?(aw-w)/2:clamp(dx,aw-w-12,12);dy=h<=ah?(ah-h)/2:clamp(dy,ah-h-12,12)
 sheet.style.width=w+'px';sheet.style.height=h+'px';sheet.style.transform=`translate3d(${dx}px,${dy}px,0)`
 $('.zoom').textContent=Math.round(zoom*100)+'%'
}
function scaleAt(z,x=area.clientWidth/2,y=area.clientHeight/2){z=clamp(z,1,5);dx=x-(x-dx)*z/zoom;dy=y-(y-dy)*z/zoom;zoom=z;transform()}
function position(e){const r=area.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function toPaper([x,y]){return [Math.round((x-dx)/ratio/zoom),Math.round((y-dy)/ratio/zoom)]}
function pinch(){const [[x,y],[a,b]]=points.values();return [(x+a)/2,(y+b)/2,Math.max(1,Math.hypot(x-a,y-b))]}
function clearLive(){live=null;overlay.getContext('2d').clearRect(0,0,W,H)}
function abortStroke(){scanBox=null;if(dragObj){dragObj=null;repaint()}clearLive();if(original){pg.items=original;original=null;repaint()}origin=null}
function hit(s,x,y){
 if(isAttachment(s))return false
 const r=12/(ratio*zoom)+s.size/2
 if(s.type==='text'){const ctx=base.getContext('2d');ctx.font='700 '+s.size+'px Nunito,system-ui,sans-serif';return x>=s.x-8&&x<=s.x+ctx.measureText(s.t).width+8&&y>=s.y-s.size&&y<=s.y+10}
 const a=s.pts
 for(let j=0;j<a.length;j+=2){
 const u=a[j],v=a[j+1],X=(a[j+2]??u)-u,Y=(a[j+3]??v)-v,t=clamp(((x-u)*X+(y-v)*Y)/(X*X+Y*Y||1),0,1)
 if((x-u-X*t)**2+(y-v-Y*t)**2<r*r)return true
 }return false
}
function erase(x,y){const keep=pg.items.filter(s=>!hit(s,x,y));if(keep.length!==pg.items.length){pg.items=keep;repaint()}}
function down(e){if(pad)return topDown(e);
 if(e.button!==0)return;e.preventDefault();area.setPointerCapture(e.pointerId)
 const p=position(e);points.set(e.pointerId,p)
 if(points.size>1){abortStroke();gesture=pinch();return}
 const [x,y]=toPaper(p);origin=p
 if(tool==='scan')return scanDown(x,y)
 if(tool==='select')return startObject(x,y)
 if(tool==='hand'||x<0||x>W||y<0||y>H)return
 if(tool==='erase'){original=pg.items;erase(x,y);return}
 if(tool==='text')return
 live={type:tool,c:tool==='mark'?high[hi]:inks[ink],size:tool==='mark'?[17,32,52][size]:[3,5,9][size],pts:[x,y]};preview()
}
function preview(){
 const ctx=overlay.getContext('2d'),a=live.pts
 let minX=W,minY=H,maxX=0,maxY=0
 for(let k=0;k<a.length;k+=2){minX=Math.min(minX,a[k]);maxX=Math.max(maxX,a[k]);minY=Math.min(minY,a[k+1]);maxY=Math.max(maxY,a[k+1])}
 const b=live.size+2
 ctx.clearRect(minX-b,minY-b,maxX-minX+2*b,maxY-minY+2*b)
 drawItem(ctx,live)
}
function move(e){if(pad)return topMove(e);
 if(!points.has(e.pointerId))return;e.preventDefault()
 const p=position(e),old=points.get(e.pointerId);points.set(e.pointerId,p)
 if(gesture){
 if(points.size>=2){const [x,y,d]=pinch();dx+=x-gesture[0];dy+=y-gesture[1];scaleAt(zoom*d/gesture[2],x,y);gesture=[x,y,d]}return}
 if(scanBox)return scanMove(...toPaper(p))
 if(dragObj)return moveObject(...toPaper(p))
 if(tool==='hand'){dx+=p[0]-old[0];dy+=p[1]-old[1];transform();return}
 const samples=e.getCoalescedEvents?.();for(const point of samples?.length?samples:[e]){
 const [x,y]=toPaper(position(point))
 if(original)erase(x,y)
 if(live){const a=live.pts;if(Math.hypot(a.at(-2)-x,a.at(-1)-y)>1)a.push(x,y)}
 }
 if(live)preview()
}
function end(e){if(pad)return topUp(e);
 if(!points.has(e.pointerId))return
 points.delete(e.pointerId)
 if(gesture){if(!points.size)gesture=null;else if(points.size>=2)gesture=pinch();return}
 const [x,y]=toPaper(position(e))
 if(scanBox)return scanEnd(x,y)
 if(dragObj)return finishObject()
 if(live){if(Math.hypot(x-live.pts.at(-2),y-live.pts.at(-1))>1)live.pts.push(x,y);drawItem(base.getContext('2d'),live);historyPast.push(pg.items);if(historyPast.length>80)historyPast.shift();pg.items=[...pg.items,live];future=[];clearLive();updateUndo();save()}
 if(original){const after=pg.items;pg.items=original;original=null;if(after!==pg.items)change(after)}
 if(tool==='text'&&origin&&x>=0&&x<W&&y>=0&&y<H)textAt(x,y)
 origin=null
}
function cancel(e){if(pad){pad.scroll=null;return}points.delete(e.pointerId);abortStroke();if(!points.size)gesture=null}
function textAt(x,y){
 let old=pg.items.findLast(s=>s.type==='text'&&hit(s,x,y))
 form(old?'Sửa chữ':'Thêm chữ',`<label>Nội dung<input required name="text" maxlength="70" value="${esc(old?.t||'')}" placeholder="안녕하세요"></label>`,'Lưu vào trang',f=>{
 let item=old?{...old}:{type:'text',x:clamp(x,12,620),y:clamp(y,58,1100),size:[27,39,55][size],c:inks[ink]};item.t=f.get('text').trim();if(!item.t)return;pop.close();change(old?pg.items.map(s=>s===old?item:s):[...pg.items,item])
 });$('dialog input').focus()
}
function showInk(){
 const mark=tool==='mark'
 modal('Màu và độ dày',`<div class="pick">${(mark?high:inks).map((c,k)=>`<button aria-label="Màu ${k+1}" class="swatch ${(mark?hi:ink)===k?'chosen':''}" style="--color:${c}" data-do="chooseink:${k}"></button>`).join('')}</div><br><div class="sizing">${['Mảnh','Vừa','Đậm'].map((l,k)=>`<button class="${k===size?'chosen':''}" data-do="size:${k}"><span style="height:${[2,4,7][k]}px"></span>${l}</button>`).join('')}</div>`)
}
function pagePicker(){
 modal('Các trang',`<div class="pagegrid">${book.pages.map((p,k)=>`<button data-do="jump:${k}" class="${book.last===k?'chosen':''}"><canvas width="200" height="280"></canvas>Trang ${k+1}</button>`).join('')}</div>${btn('addpage','plus','Thêm trang')}`)
 pop.querySelectorAll('canvas').forEach((c,k)=>paint(c,book.pages[k]))
}
Object.assign(actions,{open:openBook,padHelp:()=>modal('Khung viết lớn','<p>Viết một chữ trong khung dưới. Mỗi lần nhấc tay, vạch tím sẽ chạy lại từ đầu. Khi vạch đầy, khung tự chuyển ô.</p><p>Chọn thời gian chờ dài hơn nếu cần viết nhiều nét, hoặc chọn Thủ công. Chạm lên trang để chọn ô bất kỳ, kéo trang để xem các hàng khác.</p><p>Nút tẩy xóa các nét nằm trọn trong ô hiện tại. Dùng Hoàn tác để lấy lại nét vừa xóa.</p>'),fit,jump:n=>jump(+n),prev:()=>jump(book.last-1),next:()=>jump(book.last+1),addpage:()=>{book.pages.push(page(pg.paper));jump(book.pages.length-1)},pages:pagePicker,zin:()=>scaleAt(zoom*1.5),zout:()=>scaleAt(zoom/1.5),
 tool:t=>{if(tool===t&&['mark','pen'].includes(t))return showInk();tool=t;toolbar();if(t==='text')toast('Chạm vào trang để thêm hoặc sửa chữ');if(t==='hand')toast('Kéo để di chuyển trang')},
 undo:()=>{if(historyPast.length){future.push(pg.items);pg.items=historyPast.pop();save();repaint()}},redo:()=>{if(future.length){historyPast.push(pg.items);pg.items=future.pop();save();repaint()}},
 ink:showInk,sizes:showInk,chooseink:k=>{if(tool==='mark')hi=+k;else{ink=+k;if(tool!=='text')tool=nib}toolbar();pop.close()},size:k=>{size=+k;toolbar();pop.close()},
 options:()=>modal('Tùy chọn trang',btn('insert','plus','Chèn và chỉnh sửa','menu')+btn('padHelp','write','Cách dùng khung viết lớn','menu')+btn('papers','paper','Đổi kiểu giấy','menu')+btn('pageexport','save','Tải ảnh trang này','menu')+btn('guide','hand','Cách viết trên điện thoại','menu')+btn('clear','erase','Xóa nội dung trang','menu danger')+btn('delpage','trash','Xóa trang','menu danger')),
 guide:()=>modal('Viết bằng ngón tay','<p class="tips">Dùng một ngón để viết. Chụm hoặc tách hai ngón để thu phóng, kéo bằng hai ngón để di chuyển giấy.</p><p>Chạm vào phần trăm để vừa trang. Chạm bút để chọn loại, chạm chấm màu để đổi mực và cỡ nét. Dấu cộng mở ảnh, giấy nhớ, sticker và nhận chữ. Tẩy xóa cả nét.</p><p>Nhấn biểu tượng dấu trang có dấu cộng để tạo thẻ từ cho phần ôn tập.</p>'),
 pageexport:()=>{download(base.toDataURL('image/png'),'HachiNote-trang-'+(book.last+1)+'.png');pop.close()},
 papers:()=>modal('Chọn kiểu giấy',styles.map((t,k)=>btn('paper:'+k,pg.paper===k?'tick':'paper',t,'menu')).join('')),
 paper:k=>{closePad();delete pg.cursor;pg.paper=+k;pop.close();repaint();save()},
 clear:()=>confirmDo('Xóa nội dung?','Toàn bộ nội dung trên trang này sẽ được xóa. Bạn có thể hoàn tác ngay sau đó.','Xóa nội dung',()=>change([])),
 delpage:()=>confirmDo('Xóa trang?',`Trang ${book.last+1} sẽ bị xóa vĩnh viễn.`,'Xóa trang',()=>{book.pages.splice(book.last,1);if(!book.pages.length)book.pages.push(page());jump(Math.min(book.last,book.pages.length-1))})
})
