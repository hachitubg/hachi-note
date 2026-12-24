'use strict'
// Letter names are separate from the sounds letters represent in a syllable.
const alphabet=[
 ['ㄱ','Phụ âm g / k · 기역','gi-yeok'],['ㄴ','Phụ âm n · 니은','ni-eun'],['ㄷ','Phụ âm d / t · 디귿','di-geut'],
 ['ㄹ','Phụ âm r / l · 리을','ri-eul'],['ㅁ','Phụ âm m · 미음','mi-eum'],['ㅂ','Phụ âm b / p · 비읍','bi-eup'],
 ['ㅅ','Phụ âm s · 시옷','si-ot'],['ㅇ','Đầu âm tiết câm, cuối đọc ng · 이응','i-eung'],['ㅈ','Phụ âm j · 지읒','ji-eut'],
 ['ㅊ','Phụ âm ch · 치읓','chi-eut'],['ㅋ','Phụ âm k bật hơi · 키읔','ki-euk'],['ㅌ','Phụ âm t bật hơi · 티읕','ti-eut'],
 ['ㅍ','Phụ âm p bật hơi · 피읖','pi-eup'],['ㅎ','Phụ âm h · 히읗','hi-eut'],
 ...['a','ya','eo','yeo','o','yo','u','yu','eu','i'].map((v,j)=>['ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'[j],'Nguyên âm '+ '아야어여오요우유으이'[j],v])
]
const examples=new Map([...alphabet.map(([l,,name])=>[l,name]),...Object.entries({
 '학교':'hak-gyo','친구':'chin-gu','책':'chaek','사랑':'sa-rang','오늘':'o-neul','아침':'a-chim',
 '김밥':'gim-bap','물':'mul','밥':'bap','우유':'u-yu','커피':'keo-pi','사과':'sa-gwa',
 '안녕하세요':'an-nyeong-ha-se-yo','감사합니다':'gam-sa-ham-ni-da','미안해요':'mi-an-hae-yo',
 '괜찮아요':'gwaen-cha-na-yo','만나서 반가워요':'man-na-seo ban-ga-wo-yo','잘 자요':'jal ja-yo',
 '한글':'han-geul','한국어':'han-gu-geo','안녕':'an-nyeong','같이':'ga-chi','좋아요':'jo-a-yo','읽다':'ik-da','많이':'ma-ni','맛있어요':'ma-si-sseo-yo','있어요':'i-sseo-yo','없어요':'eop-seo-yo'
})])
const onsets=['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h']
const vowels='a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i'.split(' ')
const codas=['','k','k','k','n','n','n','t','l','k','m','l','l','l','p','l','m','p','p','t','t','ng','t','t','k','t','p','t']
const links=['','g','kk','ks','n','nj','n','d','r','lg','lm','lb','ls','lt','lp','r','m','b','ps','s','ss','','j','ch','k','t','p','']
// Approximate spelling-based help, editable for exceptions and word boundaries.
function romanWord(word){
 if(examples.has(word))return examples.get(word)
 const parts=Array.from(word,ch=>{const n=ch.charCodeAt(0)-44032;return {a:onsets[Math.floor(n/588)],v:vowels[Math.floor(n/28)%21],f:n%28,c:codas[n%28]}})
 for(let i=1;i<parts.length;i++){
 const p=parts[i-1],q=parts[i]
 if(!p.c)continue
 if(!q.a&&p.f!==21){
 const z=links[p.f];p.c=z.slice(0,-1);q.a=z.slice(-1)
 if(p.f===2||p.f===20){p.c='';q.a=z}
 if(p.f===23){p.c='';q.a='ch'}
 if(q.v==='i'&&[7,25].includes(p.f))q.a=p.f===7?'j':'ch'
 }else if((p.c==='l'&&['n','r'].includes(q.a))||(p.c==='n'&&q.a==='r')){p.c=q.a='l'}
 else if([6,15,27].includes(p.f)&&['g','d','b','j'].includes(q.a)){p.c=p.f===6?'n':p.f===15?'l':'';q.a=({g:'k',d:'t',b:'p',j:'ch'})[q.a]}
 else if(q.a==='h'&&['k','t','p'].includes(p.c)){q.a=p.f===22?'ch':p.c;p.c=''}
 else if(['n','m','r'].includes(q.a)){if(q.a==='r')q.a='n';p.c=({k:'ng',t:'n',p:'m'})[p.c]||p.c}
 }
 return parts.map(p=>p.a+p.v+p.c).join('-')
}
function roman(s){
 s=s.trim().normalize('NFC')
 if(examples.has(s))return examples.get(s)
 return s.replace(/[가-힣]+|[ㄱ-ㅎㅏ-ㅣ]/gu,w=>{
 if(w.charCodeAt(0)>=44032)return romanWord(w)
 return examples.get(w)||onsets['ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.indexOf(w)]||vowels[w.charCodeAt(0)-12623]||w
 })
}
function readingFor(t){return entries(-1).find(({w})=>w[0]===t)?.w[2]||roman(t)}
function upgrade(d){
 if(d.version===2)return d
 d.lists=[['abc','Chữ cái'],['words','Từ đơn giản'],['talk','Câu nói']];d.loose=alphabet.map(row=>[...row,'abc'])
 for(const b of d.books)for(const w of b.words){
 const ko=w[0],group=alphabet.some(a=>a[0]===ko)?'abc':seeds[2][4].split(',').some(v=>v.startsWith(ko+'|'))||/\s|[?!.요다]$/.test(ko)&&!examples.has(ko)?'talk':seeds.slice(0,2).some(s=>s[4].split(',').some(v=>v.startsWith(ko+'|')))?'words':'other'
 w.push(roman(ko),group)
 }
 d.version=2;return d
}
function validCard(w,v){
 return Array.isArray(w)&&w.length===(v.version===1?2:4)&&w.every(x=>typeof x==='string')&&(v.version===1||w[3]==='other'||v.lists.some(g=>g[0]===w[3]))
}
function validGroups(v){return Array.isArray(v.lists)&&v.lists.every(g=>Array.isArray(g)&&g.length===2&&typeof g[0]==='string'&&/^[a-z0-9]+$/.test(g[0])&&!['other','all'].includes(g[0])&&typeof g[1]==='string')&&new Set(v.lists.map(g=>g[0])).size===v.lists.length&&Array.isArray(v.loose)&&v.loose.every(w=>validCard(w,v))}
function readingHelp(){modal('Cách đọc phiên âm',`<p>Dấu gạch nối tách các âm tiết. Ví dụ <b>사랑 · sa-rang</b> có hai âm tiết.</p><div class="tips"><b>eo</b> gần âm ơ · <b>eu</b> gần âm ư<br><b>yeo</b> gần âm yơ · <b>ae</b> gần âm e<br><b>ng</b> như cuối từ “sang”<br><b>k, t, p</b> ở cuối âm tiết thì khép âm, không bật hơi.</div><p>Với phụ âm đứng riêng, phiên âm là tên chữ. Ví dụ ㄱ có tên <b>gi-yeok</b>, khi ghép với ㅏ thành 가 thì đọc <b>ga</b>.</p><p>Phiên âm tự động là gợi ý. Nhấn vào thẻ để sửa cách đọc khi gặp ngoại lệ.</p><a href="https://www.korean.go.kr/front_eng/roman/roman_01.do" rel="noopener noreferrer" target="_blank">Bảng chuyển tự của Viện Quốc ngữ Hàn Quốc</a>`)}
