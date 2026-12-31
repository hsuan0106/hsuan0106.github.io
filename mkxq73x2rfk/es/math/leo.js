/* 利歐闖關：共用的存檔、換裝、音效、送作答 */
const LEO=(()=>{
  const URL_='https://script.google.com/macros/s/AKfycbz-yR3HFtP7EndeTi2TrFHtYsf4H_2ocdhIkOsNieBprFOENB1j5113WTgIBvyif5SAMQ/exec';
  const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
  const D={b:0,own:[],on:{},u:{},day:{d:'',n:0,got:0},snd:1,...get('leoGame',{})};
  const today=()=>{const z=new Date;return z.getFullYear()+'-'+(z.getMonth()+1)+'-'+z.getDate()};
  if(D.day.d!==today())D.day={d:today(),n:0,got:0};
  const save=()=>put('leoGame',D);
  /* 換裝：座標和利歐的圖一樣，跟著頭一起動 */
  const P=(d,f,w=20)=>`<path d="${d}" fill="${f}" stroke-width="${w}"/>`;
  const ITEMS=[
    {id:'party',k:'hat',n:'派對帽',c:10,s:P('M440 118L525 -70L610 118Q525 146 440 118Z','#8fd6f5')+P('M470 52Q525 78 581 54','none',16)+'<circle cx="525" cy="-76" r="24" fill="#ffd95e" stroke-width="16"/>'},
    {id:'round',k:'face',n:'圓眼鏡',c:15,s:'<g stroke-width="16"><circle cx="446" cy="236" r="56" fill="#ffffff33"/><circle cx="604" cy="236" r="56" fill="#ffffff33"/><path d="M502 232Q525 218 548 232" fill="none"/></g>'},
    {id:'bow',k:'neck',n:'藍領結',c:20,s:P('M525 440L446 398Q430 440 446 486Z','#5aa9e6')+P('M525 440L604 398Q620 440 604 486Z','#5aa9e6')+'<circle cx="525" cy="441" r="22" fill="#8fd6f5" stroke-width="16"/>'},
    {id:'beanie',k:'hat',n:'毛線帽',c:30,s:P('M392 122Q400 -30 525 -30Q650 -30 658 122Z','#ff9d8a')+P('M384 92H666Q684 92 684 114T666 138H384Q366 138 366 114T384 92Z','#f6f3e6')+'<circle cx="525" cy="-46" r="32" fill="#f6f3e6" stroke-width="18"/>'},
    {id:'sun',k:'face',n:'墨鏡',c:40,s:'<path d="M384 204H508Q508 288 448 288Q386 288 384 204ZM542 204H666Q664 288 602 288Q542 288 542 204ZM508 214H542" fill="#26313a" stroke-width="16"/><path d="M410 226L436 224M568 226L594 224" stroke="#f6f3e6" stroke-width="12"/>'},
    {id:'grad',k:'hat',n:'學士帽',c:60,s:P('M430 60V126Q525 160 620 126V60Z','#35506b')+P('M525 -40L712 36L525 112L338 36Z','#46688a')+'<path d="M525 36L672 62V128" fill="none" stroke="#1b2145" stroke-width="26"/><path d="M525 36L672 62V132" fill="none" stroke="#ffd95e" stroke-width="12"/>'},
    {id:'medal',k:'neck',n:'金牌',c:80,s:'<path d="M452 398L525 470L598 398" fill="none" stroke="#1b2145" stroke-width="40"/><path d="M452 398L525 470L598 398" fill="none" stroke="#5aa9e6" stroke-width="20"/><circle cx="525" cy="488" r="46" fill="#ffd02e" stroke-width="18"/><path d="M525 462L533 480L552 482L538 495L542 514L525 504L508 514L512 495L498 482L517 480Z" fill="#fff6d0" stroke="none"/>'},
    {id:'crown',k:'hat',n:'皇冠',c:120,s:P('M412 124L392 -20L464 44L525 -56L586 44L658 -20L638 124Q525 152 412 124Z','#ffd02e')+'<circle cx="525" cy="78" r="18" fill="#ff6f86" stroke-width="12"/><circle cx="456" cy="86" r="12" fill="#8fd6f5" stroke-width="10"/><circle cx="594" cy="86" r="12" fill="#8fd6f5" stroke-width="10"/>'}];
  const layer=on=>['neck','face','hat'].map(k=>ITEMS.find(i=>i.id===on[k])?.s||'').join('');
  function dress(svg,on=D.on){if(!svg)return;svg.querySelectorAll('.wear').forEach(e=>e.remove());const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','wear');g.innerHTML=layer(on);svg.querySelector('.head').append(g)}
  /* 音效：很短的幾個音 */
  let ac;const tone=(f,t,d,v=.12,type='triangle')=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+d);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+d)};
  const sfx=n=>{if(!D.snd)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext);ac.resume?.();
    if(n==='ok'){tone(660,0,.14);tone(880,.09,.22)}else if(n==='no')tone(230,0,.2,.08,'sine');else if(n==='win')[523,659,784,1047].forEach((f,i)=>tone(f,i*.12,.3));else tone(988,0,.12,.07)}catch{}};
  /* 送作答：先存在手機裡，送到了才刪掉，斷線也不會不見 */
  const me=()=>get('leoMe',null),setMe=v=>put('leoMe',v),dev=()=>{let d=get('leoDevP','');if(!d){d=Math.random().toString(36).slice(2,8);put('leoDevP',d)}return d};
  const call=async o=>{try{const r=await fetch(URL_,{method:'POST',body:JSON.stringify(o)});return await r.json()}catch{return{err:'net'}}};
  let busy=0,timer=0,state='';const see=[];
  const tell=s=>{state=s;see.forEach(f=>f(s))};
  /* leoQ＝答案，leoH＝歷程（每個動作）。舊版後台不收歷程，就先留在手機裡 */
  let hv=null;
  async function flush(){clearTimeout(timer);const m=me(),Q=get('leoQ',[]),H=get('leoH',[]);if(busy||!m||m.guest||!Q.length&&!(H.length&&hv!==false))return;const f=Q[0]||H[0],same=x=>x.cls===f.cls&&x.no===f.no,ago=x=>({...x,ago:Date.now()-x.at}),q=Q.slice(0,8).filter(same),h=H.slice(0,30).filter(same);busy=1;
    const r=await call({a:'prac',cls:f.cls,no:f.no,id:dev(),rows:q.map(ago),ev:h.map(ago)});busy=0;
    if(r.ok){hv=!!r.ev||h.length&&hv||false;const done=new Set([...q,...r.ev?h:[]].map(x=>x.k)),a=get('leoQ',[]).filter(x=>!done.has(x.k)),b=get('leoH',[]).filter(x=>!done.has(x.k));put('leoQ',a);put('leoH',b);tell(a.length?'wait':'sent');if(a.length||b.length&&hv)timer=setTimeout(flush,r.ev||a.length?1500:30000)}
    else{tell(r.err==='cls'?'cls':'wait');timer=setTimeout(flush,30000)}}
  const add=(key,x,max)=>{const m=me();if(!m||m.guest)return;const Q=get(key,[]);Q.push({...x,cls:m.cls,no:m.no,at:Date.now(),k:dev()+Date.now().toString(36)+Math.random().toString(36).slice(2,5)});put(key,Q.slice(-max));clearTimeout(timer);timer=setTimeout(flush,x.act==='過關'?300:2500)};
  let sid='',sno=0,own='';
  function ev(x){const m=me();if(!m||m.guest)return;const w=m.cls+'|'+m.no;if(!sid||own!==w){sid=Date.now().toString(36)+Math.random().toString(36).slice(2,5);sno=0;own=w}add('leoH',{...x,s:sid,i:++sno},600)}
  function log(x){add('leoQ',x,400)}
  addEventListener('online',flush);
  /* 第一次來：填班級和座號 */
  const CSS=`.lk{position:fixed;inset:0;z-index:50;background:#0b1f17cc;display:grid;place-items:center;padding:16px;overflow:auto}.lk form{background:#21443a;color:#f6f3e6;border:10px solid #8a5a33;padding:22px;width:min(440px,100%);display:grid;gap:14px;font:19px/1.55 "LXGW WenKai TC","BiauKai","DFKai-SB","Kaiti TC",serif}.lk h2{margin:0;font-size:30px;line-height:1.25}.lk p{margin:0}.lk .two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.lk label{display:grid;gap:4px}.lk input{font:inherit;font-size:28px;width:100%;min-height:54px;padding:4px 10px;text-align:center;border:2px solid #c9d6cb;border-radius:4px;background:#19362e;color:#f6f3e6;box-sizing:border-box}.lk button{font:inherit;color:#f6f3e6;background:none;border:2px solid #f6f3e6;border-radius:4px;min-height:48px;cursor:pointer}.lk button.main{background:#f6f3e6;color:#19362e;font-weight:700}.lk .er{color:#ff9d8a}.lk .er:empty{display:none}.lk button.lkg{border:0;text-decoration:underline;text-underline-offset:4px;color:#c9d6cb}`;
  function who(cb,force){const m=me();if(m&&!force)return cb(m);const w=document.createElement('div');w.className='lk';w.innerHTML=`<style>${CSS}</style><form><h2>你是哪一班、幾號？</h2><p>填好以後，老師看得到你練習的答案。</p><div class="two"><label>班級<input id="lkC" autocomplete="off" maxlength="20" placeholder="401"></label><label>座號<input id="lkN" inputmode="numeric" autocomplete="off" maxlength="2" placeholder="12"></label></div><p class="er" role="alert"></p><button class="main">開始練習</button><button type="button" class="lkg">先玩玩看，不記錄</button></form>`;
    document.body.append(w);const $=s=>w.querySelector(s),end=v=>{/* 班級打錯而送不出去的，改成新的班級座號再送 */if(state==='cls'&&m)for(const k of['leoQ','leoH'])put(k,v.guest?[]:get(k,[]).map(x=>x.cls===m.cls&&x.no===m.no?{...x,cls:v.cls,no:v.no}:x));state='';setMe(v);w.remove();flush();cb(v)};if(m&&!m.guest){$('#lkC').value=m.cls;$('#lkN').value=m.no}$('#lkC').focus();
    $('.lkg').onclick=()=>end({guest:1});
    $('form').onsubmit=async e=>{e.preventDefault();const cls=$('#lkC').value.normalize('NFKC').trim(),no=+$('#lkN').value.normalize('NFKC'),er=$('.er');if(!cls){er.textContent='請填班級。';return}if(!(no>=1&&no<=99&&no%1===0)){er.textContent='座號請填 1 到 99。';return}
      const b=$('.main');b.disabled=true;b.textContent='確認中…';const r=await call({a:'pcls',cls});b.disabled=false;b.textContent='開始練習';if(r.err==='cls'){er.textContent='找不到這一班，請照老師說的班級名稱填。';return}end({cls:r.cls||cls,no})}}
  function boom(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=document.createElement('div');c.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden';document.body.append(c);const K=['#ffd95e','#8fd6f5','#ff9d8a','#f6f3e6'];
    for(let i=0;i<46;i++){const p=document.createElement('i'),x=Math.random()*100;p.style.cssText=`position:absolute;top:-20px;left:${x}%;width:${7+Math.random()*7}px;height:${10+Math.random()*8}px;background:${K[i%4]}`;c.append(p);p.animate([{transform:'none'},{transform:`translate(${(Math.random()-.5)*160}px,${innerHeight+60}px) rotate(${Math.random()*900}deg)`}],{duration:1500+Math.random()*1500,delay:Math.random()*350,easing:'cubic-bezier(.3,.2,.7,1)',fill:'forwards'})}setTimeout(()=>c.remove(),3600)}
  const BONE='<svg class="bone" viewBox="0 0 40 24" aria-hidden="true"><path d="M9 8C6 1 -1 6 4 12C-1 18 6 23 9 16H31C34 23 41 18 36 12C41 6 34 1 31 8Z" fill="#fff6e0" stroke="#1b2145" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  const STAR=on=>`<svg class="star ${on?'on':''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5L14.9 9L21.8 9.7L16.6 14.4L18.1 21.3L12 17.7L5.9 21.3L7.4 14.4L2.2 9.7L9.1 9Z"/></svg>`;
  setTimeout(flush,1500);
  return{D,save,today,ITEMS,layer,dress,sfx,me,setMe,who,log,ev,flush,boom,BONE,STAR,see,call,get state(){return state}}})();

/* 國小版：貼紙、彩帶、鼓勵話 */
const FUN=(()=>{
  const D=LEO.D;D.stk=D.stk||{};
  /* r：1 普通、2 稀有、3 超稀有 */
  const STK=[
    ['dog','🐶','小狗',1],['cat','🐱','小貓',1],['bun','🐰','兔子',1],['bear','🐻','小熊',1],['panda','🐼','熊貓',1],['koala','🐨','無尾熊',1],['frog','🐸','青蛙',1],['chick','🐥','小雞',1],['peng','🐧','企鵝',1],['turt','🐢','烏龜',1],
    ['apple','🍎','蘋果',1],['straw','🍓','草莓',1],['melon','🍉','西瓜',1],['donut','🍩','甜甜圈',1],['ice','🍦','冰淇淋',1],['sun','🌻','向日葵',1],['rain','🌈','彩虹',1],['star','⭐','星星',1],['ball','🎈','氣球',1],['car','🚗','小汽車',1],
    ['uni','🦄','獨角獸',2],['dolp','🐬','海豚',2],['lion','🦁','獅子',2],['tiger','🐯','老虎',2],['rock','🚀','火箭',2],['horse','🎠','旋轉木馬',2],['cake','🍰','蛋糕',2],['bfly','🦋','蝴蝶',2],['octo','🐙','章魚',2],['train','🚂','火車',2],
    ['drag','🐉','神龍',3],['crown','👑','皇冠',3],['gem','💎','鑽石',3],['cup','🏆','獎盃',3],['shine','🌟','閃亮星',3],['dino','🦖','恐龍',3]
  ].map(([id,e,n,r])=>({id,e,n,r}));
  const RN=['','普通','稀有','超稀有'];
  /* 星星越多，越容易抽到稀有的 */
  function draw(stars){const p=stars>=3?[60,30,10]:stars===2?[75,20,5]:[88,10,2],x=Math.random()*100,r=x<p[0]?1:x<p[0]+p[1]?2:3,L=STK.filter(s=>s.r===r),s=L[Math.floor(Math.random()*L.length)];
    const isNew=!D.stk[s.id];D.stk[s.id]=(D.stk[s.id]||0)+1;LEO.save();return{...s,isNew,n2:D.stk[s.id]}}
  const html=(s,size=72)=>`<span class="stk r${s.r}" style="--z:${size}px"><span>${s.e}</span></span>`;
  const have=()=>STK.filter(s=>D.stk[s.id]).length;
  const CSS=`.stk{--z:72px;display:inline-grid;place-items:center;width:var(--z);height:var(--z);border-radius:50%;background:#e8f6ff;border:calc(var(--z)*.07) solid #fff;box-shadow:0 3px 0 #0000001f,0 6px 14px #00000022;font-size:calc(var(--z)*.52);line-height:1;position:relative;overflow:hidden;flex:none}
.stk.r2{background:radial-gradient(circle at 35% 30%,#f3e1ff,#c79bff)}
.stk.r3{background:radial-gradient(circle at 35% 30%,#fff7c2,#ffc93c);border-color:#fff3a8}
.stk.r3::after{content:'';position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 40%,#ffffffcc 50%,transparent 60%);animation:shine 2.4s ease-in-out infinite}
@keyframes shine{from{transform:translateX(-60%)}to{transform:translateX(60%)}}
.stk.no{background:#eef0f4;filter:grayscale(1);opacity:.55}.stk.no span{font-size:.6em;color:#9aa0ad;font-weight:700}
.fx{position:fixed;pointer-events:none;z-index:45;font-weight:700;line-height:1}`;
  const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
  const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* 從一個點噴出彩色小紙片和星星 */
  function burst(x,y,n=16){if(reduce())return;const K=['#ff6fa5','#ffc93c','#4aa8ff','#5cc96b','#ff8a3d','#b57bff'];
    for(let i=0;i<n;i++){const p=document.createElement('i'),a=Math.PI*2*i/n+Math.random()*.4,d=50+Math.random()*60,star=i%4===0;p.className='fx';
      p.style.cssText=`left:${x}px;top:${y}px;width:${star?18:9}px;height:${star?18:9}px;border-radius:${star?0:'50%'};background:${star?'none':K[i%6]};color:${K[i%6]};font-size:18px;margin:-5px`;if(star)p.textContent='★';
      document.body.append(p);p.animate([{transform:'translate(0,0) scale(.4)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-20}px) scale(1) rotate(${Math.random()*300}deg)`,opacity:1,offset:.7},{transform:`translate(${Math.cos(a)*d*1.1}px,${Math.sin(a)*d+30}px) scale(.8)`,opacity:0}],{duration:900+Math.random()*300,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>p.remove()}}
  const GOOD=['答對了！','好棒！','你好厲害！','太讚了！','完全正確！','利歐好開心！','做得好！','一百分！'];
  const cheer=combo=>combo>=5?`連對 ${combo} 題！停不下來！`:combo>=3?`連對 ${combo} 題！好強！`:GOOD[Math.floor(Math.random()*GOOD.length)];
  return{STK,RN,draw,html,have,burst,cheer,reduce}
})();
