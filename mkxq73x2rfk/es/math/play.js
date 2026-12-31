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
#pg{font-size:19px}
#pbar{background:var(--wood);border-bottom:6px solid var(--wood2);display:flex;align-items:center;gap:8px;padding:6px max(12px,2vw)}
#pbar a,#pbar button{min-height:44px;min-width:44px;padding:0 10px;display:inline-flex;align-items:center;justify-content:center;border:0;color:inherit;text-decoration:none;background:none;border-radius:4px}#pbar a:hover,#pbar button:hover{background:#ffffff26}
#pbar strong{flex:1;font-size:22px;line-height:1.2}
.bn{display:inline-flex;align-items:center;gap:6px;font-weight:700;white-space:nowrap}.bone{width:34px;height:21px}
.star{width:24px;height:24px;fill:none;stroke:#c9d6cb;stroke-width:1.6;stroke-linejoin:round}.star.on{fill:var(--x);stroke:var(--x)}
#trk{max-width:900px;margin:0 auto;padding:6px 20px 0}
#way{position:relative;height:104px}
#way .ln2{position:absolute;left:36px;right:36px;bottom:12px;border-bottom:4px dashed #ffffff66}
#way i{position:absolute;bottom:5px;width:18px;height:18px;margin-left:-9px;border-radius:50%;border:3px solid var(--soft);background:var(--bg)}#way i.d{background:var(--x);border-color:var(--x)}
#way .goal{position:absolute;right:0;bottom:2px;width:56px;height:34px}
#run{position:absolute;bottom:18px;width:92px;margin-left:-46px;transition:left .7s cubic-bezier(.4,0,.3,1)}#run #leo{pointer-events:none;transform:scaleX(-1)}
#info{display:flex;justify-content:space-between;gap:12px;color:var(--soft);min-height:30px}#info b{color:var(--x)}
body.play.quiz main{align-items:start;max-width:940px;padding-top:8px;padding-bottom:40px}
@media(min-width:701px){body.play #board:not(svg){height:auto;min-height:260px;max-height:calc(100vh - 230px);justify-content:flex-start}body.play.quiz:not(.wide) main{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
@media(max-width:700px){body.play main em{white-space:normal}body.play main .ln{flex-wrap:wrap}body.play #board .tb{font-size:16px}body.play #board .tb td,body.play #board .tb th{padding:3px 6px}body.play #board .tv{font-size:14px;border-collapse:separate;border-spacing:0}body.play #board .tv tr{display:table-cell;vertical-align:top}body.play #board .tv td,body.play #board .tv th{display:block;height:30px;line-height:24px;box-sizing:border-box}body.play #extra .xy input{min-width:0}body.play #panel{gap:12px}body.play #say{min-height:3.4em}}
#nx{font-size:22px;padding:6px 30px}
.pop{position:fixed;z-index:30;pointer-events:none;display:flex;align-items:center;gap:4px;font-size:26px;font-weight:700;color:var(--x);animation:pop 1.1s ease-out both}@keyframes pop{0%{opacity:0;transform:translateY(10px) scale(.6)}25%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-54px)}}
#map{max-width:560px;margin:auto;padding:18px 16px 50px}
#map>p{color:var(--soft)}
#map ol{list-style:none;margin:20px 0 0;padding:0;position:relative}
#map li{position:relative;padding-bottom:34px}
#map li:not(:last-child)::after{content:'';position:absolute;left:50%;top:76px;height:34px;border-left:4px dashed #ffffff66}
#map li button{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;width:100%;min-height:76px;text-align:left;background:var(--deep);border:2px solid #ffffff55;border-radius:6px;padding:8px 14px}
#map li button:hover{border-color:var(--ink);background:#1d3e34}
#map li.now button{border-color:var(--x);border-width:3px}
#map .no{font-size:32px;font-weight:700;color:var(--x);text-align:center}#map .nm{font-size:22px;line-height:1.3}#map .nm small{display:block;font-size:16px;color:var(--soft)}
#map .hd{display:flex;align-items:center;gap:16px}#map .hd .dg{width:112px;flex:none}#map .hd p{font-size:20px;line-height:1.45}
#fin{max-width:560px;margin:auto;padding:20px 16px 50px;text-align:center;display:grid;gap:16px;justify-items:center}
#fin h2{font-size:36px}#fin .dg{width:190px;margin-top:40px}#fin .st .star{width:62px;height:62px}#fin .st .on{animation:pin .45s cubic-bezier(.3,1.6,.6,1) both}#fin .st .on:nth-child(2){animation-delay:.25s}#fin .st .on:nth-child(3){animation-delay:.5s}@keyframes pin{from{opacity:0;transform:scale(.2) rotate(-40deg)}}
#fin .row{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}#fin .bn{font-size:24px}
#pg a.lnk{color:var(--soft);display:inline-block;padding:10px 0}
.warn{color:var(--red)}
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
function map(){if(run)ev('離開');run=null;document.body.classList.remove('quiz','help','help2');const now=LV.find(t=>!G.s[t])??-1,m=LEO.me()||{},all=LV.reduce((a,t)=>a+(G.s[t]||0),0);
  pg.innerHTML=bar(`<a href="${A}math/" aria-label="回到所有單元">←</a>`,`${UNO} ${wash(TITLE)}`)+`<div id="map"><div class="hd"><div class="dg"></div><p>${all>=LV.length*3?'星星全部拿到了，你好厲害！':all?`已經拿到 ${all} 顆星，再來一關吧。`:`每關 ${N} 題。答對，利歐就往前走一步。`}</p></div><ol>${LV.map((t,k)=>`<li class="${t===now?'now':''}"><button data-t="${t}"><span class="no">${k+1}</span><span class="nm">${wash(names[t])}<small>練會 ${(G.m[t]||[]).length} / ${lens[t]} 題</small></span><span role="img" aria-label="${G.s[t]||0} 顆星">${[1,2,3].map(j=>LEO.STAR((G.s[t]||0)>=j)).join('')}</span></button></li>`).join('')}</ol>
  <p>${m.guest?'現在不會記錄作答。':`${wash(m.cls||'')}${/班$/.test(m.cls)?'':' 班'} ${m.no||''} 號`} <button id="me" style="border:0;text-decoration:underline;padding:0 8px">${m.guest?'填班級座號':'不是你？'}</button></p></div>`;
  put('.dg');wire();leo('idle');$('me').onclick=()=>LEO.who(map,1);pg.querySelectorAll('li button').forEach(b=>b.onclick=()=>go(+b.dataset.t));scrollTo(0,0)}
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
function right(){const x=run.q.shift(),clean=!x.miss&&!run.used;run.over=true;run.done++;LEO.sfx('ok');if(clean){run.first++;run.combo++;const M=G.m[run.t]=G.m[run.t]||[];if(!M.includes(x.i))M.push(x.i)}else run.combo=0;
  gain(clean?(run.combo%3===0?3:1):1);D.day.n++;if(D.day.n>=10&&!D.day.got){D.day.got=1;D.b+=5;run.gift=1}LEO.save();paintRun();$('cnt').textContent=`完成 ${run.done} 題，共 ${N} 題`;after()}
function after(){nx.hidden=false;nx.textContent=run.q.length?'下一題':'看結果';nx.focus({preventScroll:true});const r=nx.getBoundingClientRect();if(r.bottom>innerHeight)nx.scrollIntoView({block:'center',behavior:'smooth'})}
/* 看了答案：這題排到最後面再試一次；第二次還是不會就先往前走 */
const given=()=>setTimeout(()=>{if(!run||run.over||!PL.shown)return;run.over=true;run.combo=0;const x=run.q.shift();x.miss=1;if(!x.re)run.q.push({i:x.i,re:1,miss:1,n:x.n});else run.done++;paintRun();after()},0);
$('stepBtn')?.addEventListener('click',()=>{if(run){if(!run.used)ev('看步驟',{t:title()});run.used=true;run.q[0]&&!run.over&&(run.q[0].miss=1);given()}});$('reveal').addEventListener('click',()=>{if(run){if(!run.over)ev('看答案',{t:title()});given()}});
let nt=0;nx.onclick=()=>{if(!run||!run.over||Date.now()-nt<300)return;nt=Date.now();run.q.length?ask():fin()};
function fin(){const s=run.first>=N?3:run.first>=N-3?2:1,_=ev('過關',{r:s+' 顆星'}),t=run.t,up=s>(G.s[t]||0),k=LV.indexOf(t),nxt=LV[k+1];D.b+=s*2;run.bone+=s*2;G.s[t]=Math.max(s,G.s[t]||0);LEO.save();document.body.classList.remove('quiz');
  pg.innerHTML=bar('<button id="quit" aria-label="回到關卡">←</button>',wash(names[t]))+`<div id="fin"><div class="dg"></div><div class="st" role="img" aria-label="${s} 顆星">${[1,2,3].map(j=>LEO.STAR(j<=s)).join('')}</div><h2>${s===3?'全部一次答對！':s===2?'過關了，做得很好！':'過關了！'}</h2><p>${N} 題裡，第一次就答對 ${run.first} 題。${s<3?'再玩一次，可以拿更多星星。':''}</p><p class="bn">＋${run.bone} ${LEO.BONE}</p>${run.gift?'<p>今天答對 10 題，利歐多送你 5 根骨頭。</p>':''}<div class="row">${nxt!==undefined?'<button class="main" id="n1">下一關</button>':''}<button id="n2">再玩一次</button><button id="n3">選關卡</button></div><a class="lnk" href="${A}math/#closet">用骨頭幫利歐換裝</a></div>`;
  put('.dg');wire();$('quit').onclick=$('n3').onclick=map;$('n2').onclick=()=>go(t);if($('n1'))$('n1').onclick=()=>go(nxt);leo('cheer');LEO.sfx('win');if(s>1)LEO.boom();scrollTo(0,0);run=null}
LEO.see.push(s=>{if(s==='cls'&&!document.querySelector('.lk'))LEO.who(()=>{if(!run)map()},1)});
LEO.who(map)})();
