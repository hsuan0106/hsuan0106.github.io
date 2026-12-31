/* 國小版利歐闖關：放在國小單元網頁上，網址最後是 #p 的時候才會開 */
(()=>{
const {S,$,lens,names,fresh,leo}=PL,D=LEO.D,N=8;
const A=PL.base,MU=location.pathname.match(/\/(\d[ab])\/(\d+)\/(?:index\.html)?$/)||[,'2a','1'],UID='es/'+MU[1]+'/'+MU[2];
const SEM='國小'+'一二三四五六'[MU[1][0]-1]+(MU[1][1]==='a'?'上':'下'),UNO=MU[2],TITLE=$('h1').textContent.replace(/^南一\S*\s*/,'');
document.title=TITLE+'｜利歐闖關';
const st=document.createElement('style');st.textContent=`
body.play header,body.play #ledge,body.play #pet,body.play #live,body.play #crowd,body.play #prev,body.play #next,body.play #count,body.play #top,body.play #openLive{display:none!important}
body.play:not(.help) #stepBtn,body.play:not(.help2) #reveal{display:none!important}
body.play:not(.quiz) main{display:none!important}
body.play{background:linear-gradient(180deg,#9fdcff 0,#d8f1ff 260px,#fff6d6 100%) fixed;min-height:100vh}
body.play main{color:var(--ink)}
#pg{font-size:19px;color:#2d2a4a;--o:#ff8a3d;--pk:#ff6fa5;--g:#5cc96b;--b:#4aa8ff;--y:#ffc93c;--ink2:#2d2a4a;--mut:#6b6789}
#pg button{color:inherit}
#pbar{background:linear-gradient(#ffa452,#ff7d32);color:#fff;border-radius:0 0 22px 22px;box-shadow:0 4px 0 #e2621a;display:flex;align-items:center;gap:8px;padding:6px max(10px,2vw);position:relative;z-index:3}
#pbar a,#pbar button{min-height:44px;min-width:44px;padding:0 10px;display:inline-flex;align-items:center;justify-content:center;border:0;color:#fff;text-decoration:none;background:none;border-radius:14px;font-size:20px}#pbar a:hover,#pbar button:hover{background:#ffffff33}
#pbar>a:first-child,#pbar>button:first-child{font-size:28px;font-weight:700}
#pbar strong{flex:1;font-size:22px;line-height:1.2;text-shadow:0 2px 0 #d9561566}
#pbar .bn{background:#fff;color:#2d2a4a;border-radius:99px;padding:2px 12px 2px 6px;box-shadow:0 2px 0 #0000001f}
#pbar #snd{font-size:16px;background:#ffffff2e}
.bn{display:inline-flex;align-items:center;gap:6px;font-weight:700;white-space:nowrap}.bone{width:34px;height:21px}
.star{width:26px;height:26px;fill:#fff;stroke:#d7cfbd;stroke-width:1.6;stroke-linejoin:round}.star.on{fill:#ffc93c;stroke:#f0a500}
#trk{max-width:900px;margin:12px 12px 0;padding:4px 16px 6px;background:#ffffffd9;border-radius:22px;box-shadow:0 4px 0 #0000001a;position:relative}
@media(min-width:930px){#trk{margin:12px auto 0}}
#way{position:relative;height:108px}
#way .ln2{position:absolute;left:36px;right:36px;bottom:10px;height:10px;border-radius:9px;background:#f1e3c3;box-shadow:inset 0 2px 0 #e2cfa6}
#way i{position:absolute;bottom:6px;width:20px;height:20px;margin-left:-10px;border-radius:50%;border:3px solid #ffb27a;background:#fff;transition:.3s}#way i.d{background:#ffc93c;border-color:#f0a500;transform:scale(1.15)}
#way .goal{position:absolute;right:-4px;bottom:0;width:60px;height:36px;animation:goal 1.4s ease-in-out infinite}@keyframes goal{50%{transform:translateY(-6px) rotate(-6deg)}}
#run{position:absolute;bottom:16px;width:92px;margin-left:-46px;transition:left .7s cubic-bezier(.4,0,.3,1)}#run #leo{pointer-events:none;transform:scaleX(-1)}
#run.hop{animation:hop .55s cubic-bezier(.3,1.5,.6,1)}@keyframes hop{40%{transform:translateY(-26px)}}
#info{display:flex;justify-content:space-between;gap:12px;color:#6b6789;min-height:30px;font-weight:700}#info b{color:#ff6fa5;font-size:21px}
.cheer{position:absolute;z-index:4;left:50%;bottom:-24px;transform:translateX(-50%);white-space:nowrap;background:#fff;color:#ff5c93;border:3px solid #ff6fa5;border-radius:18px;padding:4px 14px;font-size:24px;font-weight:700;box-shadow:0 4px 0 #ff6fa555;animation:cheer 1.6s cubic-bezier(.3,1.5,.5,1) both;pointer-events:none}
.cheer.big{background:#ff6fa5;color:#fff;border-color:#fff;font-size:26px}
@keyframes cheer{0%{opacity:0;transform:translate(-50%,16px) scale(.5)}18%{opacity:1;transform:translate(-50%,0) scale(1.08)}28%{transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-14px)}}
body.play.quiz main{align-items:start;max-width:900px;margin:12px 12px 40px;padding:16px 16px 22px;background:#21443a;border:9px solid #c08243;border-radius:22px;box-shadow:inset 0 0 0 3px #00000033,0 6px 0 #8a5a33,0 12px 22px #0000002a}
@media(min-width:930px){body.play.quiz main{margin:12px auto 40px}}
@media(min-width:701px){body.play #board:not(svg){height:auto;min-height:260px;max-height:calc(100vh - 230px);justify-content:flex-start}body.play.quiz:not(.wide) main{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
@media(max-width:700px){body.play main em{white-space:normal}body.play main .ln{flex-wrap:wrap}body.play #board .tb{font-size:16px}body.play #board .tb td,body.play #board .tb th{padding:3px 6px}body.play #board .tv{font-size:14px;border-collapse:separate;border-spacing:0}body.play #board .tv tr{display:table-cell;vertical-align:top}body.play #board .tv td,body.play #board .tv th{display:block;height:30px;line-height:24px;box-sizing:border-box}body.play #extra .xy input{min-width:0}body.play #panel{gap:12px}body.play #say{min-height:3.4em}}
body.play #check,#nx{border-radius:16px!important;font-weight:700}
body.play #check{background:#ffc93c!important;color:#2d2a4a!important;border:0!important;box-shadow:0 4px 0 #d99a00}
#nx{font-size:23px;padding:6px 30px;background:#ffc93c!important;color:#2d2a4a!important;border:0!important;box-shadow:0 4px 0 #e0a100;animation:nxin .4s cubic-bezier(.3,1.6,.6,1)}@keyframes nxin{from{transform:scale(.6)}}
.pop{position:fixed;z-index:30;pointer-events:none;display:flex;align-items:center;gap:4px;font-size:28px;font-weight:700;color:#ff8a3d;text-shadow:0 2px 0 #fff;animation:pop 1.1s ease-out both}@keyframes pop{0%{opacity:0;transform:translateY(10px) scale(.6)}25%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-54px)}}
/* 地圖 */
#map{max-width:560px;margin:auto;padding:14px 14px 50px;position:relative}
#map .hd{display:flex;align-items:center;gap:10px}#map .hd .dg{width:104px;flex:none}
#map .hd p{position:relative;background:#fff;border-radius:20px;padding:10px 16px;font-size:20px;line-height:1.45;box-shadow:0 4px 0 #0000001a}
#map .hd p::before{content:'';position:absolute;left:-12px;top:50%;margin-top:-10px;border:10px solid transparent;border-right:14px solid #fff;border-left:0}
.cloud{position:absolute;background:#fff;border-radius:99px;opacity:.85;z-index:0;animation:drift 18s ease-in-out infinite alternate}.cloud::before,.cloud::after{content:'';position:absolute;background:#fff;border-radius:50%}
.cloud::before{width:55%;height:180%;left:15%;bottom:20%}.cloud::after{width:40%;height:140%;right:12%;bottom:25%}
@keyframes drift{to{transform:translateX(40px)}}
#road{position:relative;margin-top:54px}
#road svg.rd{position:absolute;left:0;top:0;width:100%;overflow:visible;z-index:0}
#road ol{list-style:none;margin:0;padding:0;position:relative;z-index:1}
#road li{position:relative;height:132px}
#road .stn{position:absolute;top:22px;width:88px;height:88px;margin-left:-44px;border-radius:50%;border:0;padding:0;background:#4aa8ff;color:#fff;font-size:40px;font-weight:700;box-shadow:0 7px 0 #2b7fd1,0 12px 16px #0000002a;display:grid;place-items:center}
#road .stn:active{transform:translateY(5px);box-shadow:0 2px 0 #2b7fd1}
#road li.ok .stn{background:#5cc96b;box-shadow:0 7px 0 #3a9e4a,0 12px 16px #0000002a}
#road li.now .stn{background:#ff8a3d;box-shadow:0 7px 0 #d9621a,0 12px 16px #0000002a;animation:breath 1.4s ease-in-out infinite}
@keyframes breath{50%{transform:scale(1.08)}}
#road .lab{position:absolute;top:24px;width:calc(50% + 6px);background:#fff;border-radius:18px;padding:8px 12px;box-shadow:0 4px 0 #0000001a;text-align:left;border:0;display:block;min-height:0;color:#2d2a4a}
#road .lab .nm{display:block;font-size:21px;line-height:1.25;font-weight:700}#road .lab small{display:block;font-size:15px;color:#6b6789}
#road .lab .sr{display:flex;gap:2px;margin-top:2px}#road .lab .star{width:22px;height:22px}
#road li:nth-child(odd) .stn{left:24%}#road li:nth-child(odd) .lab{right:0}
#road li:nth-child(even) .stn{left:76%}#road li:nth-child(even) .lab{left:0}
#road li .dg{position:absolute;top:-46px;width:78px;margin-left:-39px;z-index:2;pointer-events:none}
#road li:nth-child(odd) .dg{left:24%}#road li:nth-child(even) .dg{left:76%}
#road li.now .stn{top:26px}
#road .flag{text-align:center;font-size:20px;font-weight:700;color:#3a9e4a;padding-top:4px}
#road .flag span{display:inline-block;font-size:44px;animation:goal 1.6s ease-in-out infinite}
#map .me{margin-top:14px;text-align:center;color:#6b6789}#map .me button{border:0;text-decoration:underline;padding:0 8px;color:#2d2a4a}
/* 結果 */
#fin{max-width:560px;margin:auto;padding:16px 16px 50px;text-align:center;display:grid;gap:14px;justify-items:center}
#fin .card{background:#fff;border-radius:26px;padding:18px 18px 22px;box-shadow:0 6px 0 #0000001a;display:grid;gap:10px;justify-items:center;width:100%}
#fin h2{font-size:34px;color:#ff6fa5}#fin .dg{width:170px;margin-top:30px}#fin .st .star{width:64px;height:64px}#fin .st .on{animation:pin .45s cubic-bezier(.3,1.6,.6,1) both}#fin .st .on:nth-child(2){animation-delay:.25s}#fin .st .on:nth-child(3){animation-delay:.5s}@keyframes pin{from{opacity:0;transform:scale(.2) rotate(-40deg)}}
#fin .row{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}#fin .bn{font-size:24px}
#fin .row button{border-radius:16px;border:3px solid #4aa8ff;background:#fff;color:#2b7fd1;font-weight:700}
#fin .row .main{background:#ff8a3d;border:0;color:#fff;box-shadow:0 4px 0 #d9621a;font-size:22px}
#gift{display:grid;gap:8px;justify-items:center;width:100%;border:3px dashed #ffb6cf;border-radius:22px;padding:14px;background:#fff6fa}
#gift .box{font-size:70px;line-height:1;border:0;background:none;padding:0;min-height:0;animation:shake 1.2s ease-in-out infinite;cursor:pointer}
@keyframes shake{0%,60%,100%{transform:none}70%{transform:rotate(-10deg)}80%{transform:rotate(10deg)}90%{transform:rotate(-6deg)}}
#gift .got{animation:flip .7s cubic-bezier(.3,1.5,.5,1) both}@keyframes flip{from{transform:rotateY(90deg) scale(.4)}}
#gift .tag{display:inline-block;border-radius:99px;padding:0 12px;font-size:16px;font-weight:700;color:#fff;background:#4aa8ff}#gift .tag.r2{background:#b57bff}#gift .tag.r3{background:#f0a500}
#gift .new{color:#ff5c93;font-weight:700}
#pg a.lnk{color:#2b7fd1;display:inline-block;padding:6px 0;font-weight:700}
.warn{color:#e24a3b}
`;document.head.append(st);document.body.classList.add('play');
const G=D.u[UID]=D.u[UID]||{s:{},m:{}},LV=[];
for(let t=0;t<5;t++){if(!(lens[t]>=N))continue;S.tab=t;S.i[t]=0;fresh();if(!$('check').hidden)LV.push(t)}
const pg=document.createElement('div');pg.id='pg';document.body.prepend(pg);
const dog=$('leo'),home=document.createElement('div');dog.removeAttribute('aria-label');dog.setAttribute('aria-hidden','true');dog.tabIndex=-1;LEO.dress(dog.querySelector('svg'));
const put=(sel,cls)=>{const b=pg.querySelector(sel);b.append(dog)};
const wash=h=>h.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
const bar=(back,t)=>`<div id="pbar">${back}<strong>${t}</strong><span class="bn" aria-label="骨頭">${LEO.BONE}<span id="bones">${D.b}</span></span><button id="snd" aria-pressed="${!!D.snd}">${D.snd?'音效開':'音效關'}</button></div>`;
const wire=()=>{const b=$('snd');b.onclick=()=>{D.snd=D.snd?0:1;LEO.save();b.textContent=D.snd?'音效開':'音效關';b.setAttribute('aria-pressed',!!D.snd);LEO.sfx('tap')}};
let run=null,rn=0;
/* 歷程：每個動作記一筆，秒數從這一關開始算 */
const ev=(act,x={})=>run&&LEO.ev({u:SEM+' '+UNO+' '+TITLE,lv:names[run.t],ln:LV.indexOf(run.t)+1,g:run.g,sec:Math.round((Date.now()-run.t0)/100)/10,act,...x});
/* ===== 選關卡 ===== */
function map(){if(run)ev('離開');run=null;document.body.classList.remove('quiz','help','help2');const now=LV.find(t=>!G.s[t])??-1,m=LEO.me()||{},all=LV.reduce((a,t)=>a+(G.s[t]||0),0),H=132,n=LV.length;
  const X=k=>k%2?76:24,road=LV.map((t,k)=>k?`C${X(k-1)} ${H*(k-1)+126},${X(k)} ${H*k+6},${X(k)} ${H*k+66}`:`M${X(0)} 66`).join(' ')+` C${X(n-1)} ${H*n},50 ${H*n-30},50 ${H*n+10}`;
  const say=all>=n*3?'星星全部拿到了，你好厲害！':all?`已經拿到 ${all} 顆星，再來一關吧！`:`沿著路走，每關 ${N} 題。答對，利歐就往前走一步！`;
  pg.innerHTML=bar(`<a href="${A}math/" aria-label="回到所有單元">←</a>`,wash(TITLE))+`<div id="map"><span class="cloud" style="width:90px;height:26px;left:4%;top:150px"></span><span class="cloud" style="width:70px;height:22px;right:6%;top:330px;animation-duration:23s"></span><div class="hd"><div class="dg"></div><p>${say}</p></div>
  <div id="road"><svg class="rd" viewBox="0 0 100 ${H*n+30}" preserveAspectRatio="none" style="height:${H*n+30}px" aria-hidden="true"><path d="${road}" fill="none" stroke="#f1e3c3" stroke-width="34" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="${road}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
  <ol>${LV.map((t,k)=>`<li class="${t===now?'now':G.s[t]?'ok':''}"><button class="stn" data-t="${t}" aria-label="第 ${k+1} 關 ${wash(names[t])}">${G.s[t]>=3?'★':k+1}</button><button class="lab" data-t="${t}" tabindex="-1"><span class="nm">${wash(names[t])}</span><small>練會 ${(G.m[t]||[]).length} / ${lens[t]} 題</small><span class="sr" role="img" aria-label="${G.s[t]||0} 顆星">${[1,2,3].map(j=>LEO.STAR((G.s[t]||0)>=j)).join('')}</span></button></li>`).join('')}</ol>
  <p class="flag"><span>🏁</span><br>${all>=n*3?'全部三顆星！':'終點'}</p></div>
  <p class="me">${m.guest?'現在不會記錄作答。':`${wash(m.cls||'')}${/班$/.test(m.cls)?'':' 班'} ${m.no||''} 號`} <button id="me">${m.guest?'填班級座號':'不是你？'}</button></p></div>`;
  const li=pg.querySelectorAll('#road li')[Math.max(0,LV.indexOf(now))]||pg.querySelector('#road li'),dg=document.createElement('div');dg.className='dg';li.append(dg);dg.append(dog);
  wire();leo('idle');$('me').onclick=()=>LEO.who(map,1);pg.querySelectorAll('#road [data-t]').forEach(b=>b.onclick=()=>go(+b.dataset.t));scrollTo(0,0)}
/* ===== 闖關 ===== */
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function go(t){const ok=new Set(G.m[t]||[]),all=Array.from({length:lens[t]},(_,i)=>i),q=[...mix(all.filter(i=>!ok.has(i))),...mix(all.filter(i=>ok.has(i)))].slice(0,N).sort((a,b)=>a-b);
  run={t,q:q.map(i=>({i,re:0})),done:0,first:0,combo:0,bone:0,wrong:0,over:false,used:false,g:++rn,t0:Date.now()};ev('開始');LEO.sfx('tap');
  pg.innerHTML=bar('<button id="quit" aria-label="回到關卡">←</button>',wash(names[t]))+`<div id="trk"><div id="way"><div class="ln2"></div>${Array.from({length:N},(_,k)=>`<i style="left:${pos(k+1)}"></i>`).join('')}<div class="goal">${LEO.BONE.replace('class="bone"','width="56" height="34"')}</div><div id="run"></div></div><div id="info"><span id="cnt"></span><span id="cmb" aria-live="polite"></span></div></div>`;
  $('run').append(dog);wire();$('quit').onclick=map;document.body.classList.add('quiz');ask()}
const pos=k=>`calc(46px + (100% - 128px) * ${k/N})`;
function ask(){const x=run.q[0];run.wrong=0;run.over=false;run.used=false;document.body.classList.remove('help','help2');S.tab=run.t;S.i[run.t]=x.i;fresh();paintRun();nx.hidden=true;leo('idle');if(innerWidth>700)document.querySelector('#extra input,#extra button')?.focus({preventScroll:true});scrollTo(0,0);if(window.BB?.open)BB.aim()}
function paintRun(){$('run').style.left=pos(run.done);pg.querySelectorAll('#way i').forEach((e,k)=>e.classList.toggle('d',k<run.done));$('cnt').textContent=`第 ${Math.min(run.done+1,N)} 題，共 ${N} 題${run.q[0]?.re?'（再試一次）':''}`;$('cmb').innerHTML=run.combo>1?`<b>連對 ${run.combo} 題</b>`:'';$('bones').textContent=D.b}
const nx=document.createElement('button');nx.id='nx';nx.className='main';nx.textContent='下一題';nx.hidden=true;$('check').after(nx);
function gain(n){D.b+=n;run.bone+=n;const r=$('run').getBoundingClientRect(),p=document.createElement('div');p.className='pop';p.style.left=r.left+'px';p.style.top=Math.max(8,r.top-6)+'px';p.innerHTML='＋'+n+LEO.BONE;document.body.append(p);setTimeout(()=>p.remove(),1200)}
/* 學生寫了什麼：借用原本送出作答的那一段，只讀答案，不送到上課的題目 */
function grab(){const say=$('say'),h=say.innerHTML;let v='';PL.v=null;try{PL.submit()}catch{}v=PL.v;$('check').disabled=false;say.innerHTML=h;if(v==null)return null;v=String(v);
  if(UID==='2-1'){if(run.t===3)v=['第一象限','第二象限','第三象限','第四象限','x 軸上','y 軸上','原點'][v]||v;else if(/^-?[\d.]+,-?[\d.]+$/.test(v))v='('+v.replace(/-/g,'−').replace(',',', ')+')'}
  else if(/^[A-F](、[A-F])*$/.test(v)){const B=[...document.querySelectorAll('#extra button')];v=v.split('、').map(l=>{const b=B.find(e=>e.textContent.trim()[0]===l);const s=b&&PL.plain(b.innerHTML.replace(/<sup>([^<]*)<\/sup>/g,'^$1').replace(/<span class="fr"><i>([^<]*)<\/i><i>([^<]*\^[^<]*)<\/i><\/span>/g,'($1)/($2)')).replace(/\s+/g,' ').trim().slice(1).trim();return s||l}).join('、')}
  return v.slice(0,100)}
const title=()=>String(PL.full((UID==='2-1'?run.t+'-':'6-'+run.t+'.')+S.i[run.t],'')||'').replace(/^[^：]*：/,'').slice(0,200);
let got=null;
$('check').addEventListener('click',()=>{if(!run||run.over)return;got=grab();$('leo').dataset.s='idle'},true);
$('check').addEventListener('click',()=>{if(!run||run.over)return;const s=dog.dataset.s;if(s!=='cheer'&&s!=='oops')return;const x=run.q[0],ok=s==='cheer';
  LEO.log({u:SEM+' '+UNO+' '+TITLE,act:names[run.t],t:title(),v:got||'',ok:ok?1:0,n:x.n=(x.n||0)+1,h:run.used?1:0,q:UID+'|'+run.t+'|'+x.i});
  ev('作答',{t:title(),v:got||'',r:ok?'對':'錯'});
  if(ok)right();else{run.wrong++;run.combo=0;x.miss=1;LEO.sfx('no');document.body.classList.add('help');if(run.wrong>1)document.body.classList.add('help2');paintRun()}});
function yay(c){const r=$('run');r.classList.remove('hop');void r.offsetWidth;r.classList.add('hop');const b=r.getBoundingClientRect();FUN.burst(b.left+b.width/2,b.top+b.height/2,c>=3?24:16);
  const t=pg.querySelector('.cheer');t&&t.remove();const e=document.createElement('div');e.className='cheer'+(c>=3?' big':'');e.textContent=FUN.cheer(c);$('trk').append(e);setTimeout(()=>e.remove(),1700)}
function right(){const x=run.q.shift(),clean=!x.miss&&!run.used;run.over=true;run.done++;LEO.sfx('ok');if(clean){run.first++;run.combo++;const M=G.m[run.t]=G.m[run.t]||[];if(!M.includes(x.i))M.push(x.i)}else run.combo=0;
  gain(clean?(run.combo%3===0?3:1):1);yay(clean?run.combo:0);D.day.n++;if(D.day.n>=10&&!D.day.got){D.day.got=1;D.b+=5;run.gift=1}LEO.save();paintRun();$('cnt').textContent=`完成 ${run.done} 題，共 ${N} 題`;after()}
function after(){nx.hidden=false;nx.textContent=run.q.length?'下一題':'看結果';nx.focus({preventScroll:true});const r=nx.getBoundingClientRect();if(r.bottom>innerHeight)nx.scrollIntoView({block:'center',behavior:'smooth'})}
/* 看了答案：這題排到最後面再試一次；第二次還是不會就先往前走 */
const given=()=>setTimeout(()=>{if(!run||run.over||!PL.shown)return;run.over=true;run.combo=0;const x=run.q.shift();x.miss=1;if(!x.re)run.q.push({i:x.i,re:1,miss:1,n:x.n});else run.done++;paintRun();after()},0);
$('stepBtn')?.addEventListener('click',()=>{if(run){if(!run.used)ev('看步驟',{t:title()});run.used=true;run.q[0]&&!run.over&&(run.q[0].miss=1);given()}});$('reveal').addEventListener('click',()=>{if(run){if(!run.over)ev('看答案',{t:title()});given()}});
let nt=0;nx.onclick=()=>{if(!run||!run.over||Date.now()-nt<300)return;nt=Date.now();run.q.length?ask():fin()};
function fin(){const s=run.first>=N?3:run.first>=N-3?2:1,_=ev('過關',{r:s+' 顆星'}),t=run.t,k=LV.indexOf(t),nxt=LV[k+1];D.b+=s*2;run.bone+=s*2;G.s[t]=Math.max(s,G.s[t]||0);LEO.save();document.body.classList.remove('quiz');const sk=FUN.draw(s);
  pg.innerHTML=bar('<button id="quit" aria-label="回到關卡">←</button>',wash(names[t]))+`<div id="fin"><div class="dg"></div><div class="card"><div class="st" role="img" aria-label="${s} 顆星">${[1,2,3].map(j=>LEO.STAR(j<=s)).join('')}</div><h2>${s===3?'全部一次答對！':s===2?'過關了，做得很好！':'過關了！'}</h2><p>${N} 題裡，第一次就答對 ${run.first} 題。${s<3?'再玩一次，可以拿更多星星。':''}</p><p class="bn">＋${run.bone} ${LEO.BONE}</p>${run.gift?'<p>今天答對 10 題，利歐多送你 5 根骨頭。</p>':''}
  <div id="gift"><button class="box" id="box" aria-label="打開禮物">🎁</button><p id="gtx">利歐送你一張貼紙！點禮物打開。</p></div></div>
  <div class="row">${nxt!==undefined?'<button class="main" id="n1">下一關</button>':''}<button id="n2">再玩一次</button><button id="n3">回地圖</button></div><a class="lnk" href="${A}math/#closet">用骨頭幫利歐換裝</a><a class="lnk" href="${A}math/#book">看我的貼紙簿</a></div>`;
  const open=()=>{const g=$('gift');if(!g||g.dataset.o)return;g.dataset.o=1;LEO.sfx('win');g.innerHTML=`<div class="got">${FUN.html(sk,110)}</div><p style="font-size:24px;font-weight:700">${sk.n} <span class="tag r${sk.r}">${FUN.RN[sk.r]}</span></p><p class="${sk.isNew?'new':''}">${sk.isNew?'新貼紙！已經收集 '+FUN.have()+' / '+FUN.STK.length+' 張':'這張你有 '+sk.n2+' 張了'}</p>`;const b=g.getBoundingClientRect();FUN.burst(b.left+b.width/2,b.top+70,sk.r>1?30:20);if(sk.r>1)LEO.boom()};
  $('box').onclick=open;
  put('.dg');wire();$('quit').onclick=$('n3').onclick=map;$('n2').onclick=()=>go(t);if($('n1'))$('n1').onclick=()=>go(nxt);leo('cheer');LEO.sfx('win');if(s>1)LEO.boom();scrollTo(0,0);run=null}
LEO.see.push(s=>{if(s==='cls'&&!document.querySelector('.lk'))LEO.who(()=>{if(!run)map()},1)});
LEO.who(map)})();
