/* 利歐上課：一個黑板畫面，用說的切換。沒有分頁和按鈕。 */
/* 學生作答的後台，和 2-1、1-2 網頁共用同一個 Apps Script 和試算表 */
const API='https://script.google.com/macros/s/AKfycbyj5rfCSuO0OqzUXLzJ51NkGHd5rGnCJL66DIeJyWWogb8XIFB4zsCmvk4vU7EYd0jR9Q/exec';
{
const $=i=>document.getElementById(i),ART=!!window.claude?.use,ONE=ART&&!!window.LEO_ONE,NOG=ART&&!ONE;
const HASH=location.hash,STU=/^#s\d*$/.test(HASH),TEA=HASH==='#t',ROOM=+HASH.slice(2)||1;addEventListener('hashchange',()=>location.reload());
const el=(t,o={},...k)=>{const e=document.createElement(t);for(const a in o)a==='class'?e.className=o[a]:a==='text'?e.textContent=o[a]:a in e?e[a]=o[a]:e.setAttribute(a,o[a]);e.append(...k.flat().filter(v=>v!=null&&v!==false));return e};
const pick=a=>a[Math.floor(Math.random()*a.length)],shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('leo-'+k));localStorage.setItem('leo-'+k,JSON.stringify(v))}catch{return null}};
const kept=(k,v)=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem(k));v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,JSON.stringify(v))}catch{return null}};
const lib=src=>lib[src]||=new Promise((r,j)=>{const s=el('script',{src,onload:r,onerror:()=>{delete lib[src];j(Error(src))}});document.head.append(s)});
const CDN='https://cdn.jsdelivr.net/npm/',LIBS=window.LEO_LIBS||{pdf:CDN+'pdfjs-dist@3.11.174/build/pdf.min.js',pdfw:CDN+'pdfjs-dist@3.11.174/build/pdf.worker.min.js',zip:CDN+'jszip@3.10.1/dist/jszip.min.js',docx:CDN+'docx-preview@0.3.5/dist/docx-preview.min.js',xlsx:CDN+'xlsx@0.18.5/dist/xlsx.full.min.js',pptx:CDN+'pptx-preview@1.0.7/dist/pptx-preview.umd.js',qr:CDN+'qrcode-generator@1.4.4/qrcode.js',ggb:ONE?'gg/deployggb.js':'https://www.geogebra.org/apps/deployggb.js'};

/* ===== 記住的事 ===== */
const S={vol:'1b',id:'',voice:true,rate:1,loud:1,vname:'',tpl:'',...(store('S')||{})},save=()=>store('S',S);
const VOL={'1a':'一上','1b':'一下','2a':'二上','2b':'二下','3a':'三上','3b':'三下'};
let U=UNITS.find(u=>u.v+u.n===S.id)||null,mode='home';
const setU=u=>{U=u;S.id=u.v+u.n;S.vol=u.v;save();now()};
const now=()=>{$('now').textContent=U?`${VOL[U.v]} ${U.n}　${U.t}`:''};

/* ===== 利歐的動作和投影 ===== */
let mood=0;const act=s=>{$('leo').dataset.s=s;clearTimeout(mood);if(s!=='idle'&&s!=='listen')mood=setTimeout(()=>act(Date.now()<awake?'listen':'idle'),2600)};
function beam(){const b=$('beam').querySelector('path'),v=$('view').firstElementChild;if(!v||mode==='home'){b.removeAttribute('d');return}
  const R=$('room').getBoundingClientRect(),p=v.getBoundingClientRect(),l=$('lens').getBoundingClientRect(),x=l.left+l.width/2-R.left-14,y=l.top-R.top-14;
  b.setAttribute('d',`M${x} ${y}L${p.right-R.left-14} ${p.top-R.top-14}L${p.left-R.left-14} ${p.top-R.top-14}L${p.left-R.left-14} ${p.bottom-R.top-14}Z`)}
let sizeT=0;addEventListener('resize',()=>{beam();fitDeck();clearTimeout(sizeT);sizeT=setTimeout(()=>{const v=$('view').firstElementChild;if(mode==='ggb'&&v){if(NOG){if(v.querySelector('svg'))plotDraw()}else if(G)G.setSize(v.clientWidth,v.clientHeight)}beam()},200)});
function show(m,node,wide){if(mode==='ggb'&&m!=='ggb')ggbOff();mode=m;document.body.classList.toggle('wide',!!wide);$('view').replaceChildren(node);act('point');requestAnimationFrame(beam);setTimeout(beam,650)}
const proj=(...k)=>el('section',{class:'proj'},...k);

/* ===== 說話 ===== */
let hush=0,talking=false,lastSay='',hideT=0,held=[],best=0,waiting='',tts=null;
const zh=()=>{const k=v=>(/TW/i.test(v.lang)?4:/CN/i.test(v.lang)?1:0)+(/natural|online|neural/i.test(v.name)?3:/google/i.test(v.name)?2:0);return(window.speechSynthesis?.getVoices()||[]).filter(v=>/^zh/i.test(v.lang)&&!/HK|yue/i.test(v.lang)).sort((a,b)=>k(b)-k(a))};window.speechSynthesis?.getVoices();
const sup={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'負','ⁿ':'n','ᵐ':'m'};
const spoken=s=>s.replace(/[⁰¹²³⁴-⁹⁻ⁿᵐ]+/g,m=>{const t=[...m].map(c=>sup[c]||'').join('');return t==='2'?'平方':t+'次方'}).replace(/(\d+)\s*\/\s*(\d+)/g,'$2分之$1').replace(/(\d|\)|[a-z])\s*−/g,'$1減').replace(/−/g,'負').replace(/＋/g,'加').replace(/＝/g,'等於').replace(/×/g,'乘').replace(/÷/g,'除以').replace(/√/g,'根號').replace(/＞/g,'大於').replace(/＜/g,'小於').replace(/≥/g,'大於等於').replace(/≤/g,'小於等於').replace(/∠/g,'角').replace(/°/g,'度').replace(/[｜|]/g,'').replace(/\(\s*([^(),]+),\s*([^(),]+)\)/g,'$1，$2').replace(/[「」《》]/g,'');
/* 聲音模板：同一台電腦有的聲音，配上不同的高低和快慢。cv 是 Claude 的聲音，只有 claude.ai 那版有 */
const TPL=[{n:'活潑小狗',v:/HsiaoYu|Xiaoyi|Yating|雅婷/,p:1.5,r:1.12},{n:'小男生',v:/Yunxia|YunJhe|Yunxi/,p:1.45,r:1.05},{n:'溫柔姊姊',v:/HsiaoChen|Hanhan|Xiaoxiao/,p:1,r:.92},{n:'開朗同學',v:/HsiaoYu|Yating|Xiaoyi/,p:1.15,r:1.05},{n:'大哥哥',v:/YunJhe|Zhiwei|Yunxi/,p:1,r:1},{n:'新聞主播',v:/HsiaoChen|Hanhan|Xiaoxiao/,p:.95,r:1.15},{n:'老爺爺',v:/YunJhe|Zhiwei|Yunjian/,p:.6,r:.82},{n:'慢慢說',v:/HsiaoChen|Hanhan|Xiaoxiao/,p:1.05,r:.75}];
const CTPL=[['Claude 聲音一','rounded',1],['Claude 聲音二','glassy',1],['Claude 聲音三','airy',1],['Claude 聲音四','buttery',1],['Claude 小狗快快說','glassy',1.25],['Claude 慢慢說','rounded',.8]].map(([n,cv,r])=>({n,cv,r}));
const tpls=()=>[...(ART&&ttsC?CTPL:[]),...(window.speechSynthesis?TPL:[])],tpl=()=>tpls().find(t=>t.n===S.tpl)||null;
let ttsC=null;/* Claude 的聲音 */
function voices(){const a=tpls();if(!a.length)return say('這台電腦不能出聲。','oops');const ol=el('ol',{class:'pts',style:'columns:2;column-gap:2em;list-style:none'},a.map((t,i)=>el('li',{class:t.n===S.tpl?'new':'',style:'cursor:pointer',onclick:()=>useVoice(i)},el('span',{class:'soft',text:(i+1)+'　'}),t.n)));
  show('voices',proj(el('h2',{text:'想要哪一種聲音？'}),ol,el('p',{class:'say',text:'說「第三個」，或點一下，就會試唸。'})));say('說第幾個，我唸給你聽。','talk')}
function useVoice(i){const t=tpls()[i];if(!t)return say(`只有 ${tpls().length} 種。`,'oops');stopTalk();S.tpl=t.n;S.voice=true;best=0;save();voicesMark(i);waitFor(12000);say('大家好，我是利歐。我們來上數學課吧！','cheer')}
const voicesMark=i=>{if(mode==='voices')document.querySelectorAll('#view ol.pts li').forEach((l,k)=>l.className=k===i?'new':'')};
function stopTalk(){if(aiCtl){aiCtl.abort();aiCtl=null}if(talking)talkEnd=Date.now();hush++;talking=false;waiting='';window.speechSynthesis?.cancel();tts?.stop?.();gate()}
/* 利歐說的話放在最下面，像字幕一樣一次一句，不蓋到黑板 */
let lines=[],li=0,capT=0;
function line(k){clearTimeout(capT);clearTimeout(hideT);if(k>=lines.length)return;li=k;const b=$('bub'),t=lines[k];b.textContent=t;const ms=Math.max(2600,t.length*300);if(k<lines.length-1)capT=setTimeout(()=>line(k+1),ms*(S.voice?2:1));else hideT=setTimeout(()=>b.hidden=true,ms+3500)}
function caption(t){lines=t.match(/[^。！？!?]+[。！？!?]*/g)||[t];$('bub').className='cap';$('bub').hidden=false;line(0)}
const fit=b=>{let f=26;b.style.fontSize=f+'px';while(f>13&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1))b.style.fontSize=--f+'px'};
new MutationObserver(m=>new Set(m.map(x=>x.target.closest?.('#bub,#ggbsay')).filter(Boolean)).forEach(b=>b.hidden||fit(b))).observe($('room'),{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
function say(t,mood='talk',read=t){lastSay=read;caption(t);act(mood);if(S.voice&&!STU)speak(read);ears()}
function rest(id){if(hush!==id)return;talking=false;talkEnd=Date.now();gate();if(after){awake=Date.now()+after;after=0}act(Date.now()<awake?'listen':'idle');ears()}
let useC=false;/* 電腦的聲音唸不出來，才改用 Claude 的 */
function speak(read,plan=best){const id=++hush,parts=spoken(read).match(/[^。！？!?]+[。！？!?]*/g)||[];if(!parts.length)return;talking=true;clearTimeout(speak.g);clearTimeout(speak.w);
  const st=tpl();if(ttsC&&tts&&(st?!st.v:useC||!zh().length)){gate();speak.g=setTimeout(()=>rest(id),4000+read.length*450);const T=tts,go=n=>T.speak(parts.join(''),st?{voice:st.cv,rate:Math.min(1.5,Math.max(.7,st.r*S.rate))}:{}).then(()=>setTimeout(()=>rest(id),350),e=>{if(hush!==id)return;if(e?.code==='busy'&&n<12)return setTimeout(()=>hush===id&&go(n+1),110);/* Claude 的聲音不能用，就換瀏覽器的 */if(window.speechSynthesis&&!/stop/.test(e?.code||'')){tts=null;clearTimeout(speak.g);speak(read);return}rest(id)});go(0);return}
  if(!window.speechSynthesis){talking=false;return}
  if(navigator.userActivation&&!navigator.userActivation.hasBeenActive){waiting=read;talking=false;return}
  gate();
  const v=[()=>st&&st.v&&zh().find(v=>st.v.test(v.name))||zh().find(v=>v.name===S.vname)||zh()[0],()=>zh().find(v=>v.localService&&!/online/i.test(v.name)),()=>null][plan]();let begun=false,over=false;
  const again=()=>{if(hush!==id||over)return;over=true;plan<(ttsC&&tts?1:2)?speak(read,plan+1):ttsC&&tts&&!useC?(useC=true,speak(read)):rest(id)};speak.g=setTimeout(()=>rest(id),4000+read.length*450);
  const same=parts.length===lines.length,bits=[];parts.forEach((p,k)=>{const b=bits.at(-1);b&&b.t.length+p.length<=60?(b.at.push([b.t.length,k]),b.t+=p):bits.push({t:p,at:[[0,k]]})});
  held=bits.map((b,k)=>{const u=new SpeechSynthesisUtterance(b.t),p=b.t;u.lang=v?v.lang:'zh-TW';if(v)u.voice=v;u.rate=Math.min(2,Math.max(.5,S.rate*(st&&st.v?st.r:1)));u.volume=S.loud;if(st&&st.v)u.pitch=st.p;else if(!plan)u.pitch=/[？?]/.test(p)?1.12:1.05;
    u.onstart=()=>{if(hush===id){if(same)line(b.at[0][1]);begun=true;best=plan;clearTimeout(speak.w);if(!/cheer|oops/.test($('leo').dataset.s)){clearTimeout(mood);$('leo').dataset.s='talk'}}};
    u.onboundary=e=>{if(!same||hush!==id)return;const n=b.at.findLast(a=>a[0]<=e.charIndex);if(n&&n[1]>li)line(n[1])};
    u.onend=()=>{if(k===bits.length-1)begun?setTimeout(()=>rest(id),350):again()};u.onerror=e=>{if(!/cancel|interrupt/.test(e.error||''))begun?k===bits.length-1&&rest(id):again()};return u});
  const go=()=>{if(hush!==id)return;held.forEach(u=>speechSynthesis.speak(u));speechSynthesis.resume?.();speak.w=setTimeout(()=>{if(!begun)again()},3000)};
  if(speechSynthesis.speaking||speechSynthesis.pending){speechSynthesis.cancel();setTimeout(go,150)}else go()}

/* ===== 聽 ===== */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,mute=false,awake=0,after=0,asked=false,earBad='';
const NAME=/[利里力李莉立麗理禮黎離裡裏栗璃俐粒]\s*[歐毆鷗奧偶嘔]|樂高|\b(?:leo|lego|rio|lio|li ?o|leto|lyo)\b|^\s*(?:嘿|嗨|欸|喂)?[，,\s]*(?:理由|里由|雷歐|淚歐|旅歐|綠歐|溜歐|劉歐|小狗)/i;
const waitFor=ms=>{asked=true;after=ms;awake=Date.now()+ms+(S.voice?20000:0)};
const put=(e,t)=>{if(e.textContent!==t)e.textContent=t};
function ears(){put($('ear'),earBad||(!SR?'打字跟我說':!rec?'點我一下，我就開始聽':mute&&!navigator.userActivation?.hasBeenActive?'點我一下，我才能出聲':talking?'':Date.now()<awake?'請說':'叫「利歐」，或按空白鍵'))}
setInterval(()=>{if(!STU&&!TEA){gate();ears();if(!talking&&/listen|idle/.test($('leo').dataset.s)){const m=rec&&Date.now()<awake?'listen':'idle';if($('leo').dataset.s!==m)$('leo').dataset.s=m}}},900);
/* 眨眼用計時器，不用一直跑動畫 */
if(!STU&&!TEA)setInterval(()=>{if(document.hidden)return;$('leo').classList.add('wink');setTimeout(()=>$('leo').classList.remove('wink'),130)},5300);
function hear(){if(rec||!SR)return;const r=new SR;r.lang='zh-TW';r.continuous=true;r.interimResults=true;r.maxAlternatives=4;let dead=false;earBad='';
  let done={},own={},wait=0;
  r.onresult=e=>{if(rec!==r)return;let part='',last=-1;for(let k=e.resultIndex;k<e.results.length;k++){const q=e.results[k];own[k]??=talking||Date.now()-talkEnd<500;
      if(!q.isFinal){part+=q[0].transcript;last=k;continue}
      clearTimeout(wait);const a=[...Array(q.length).keys()].map(n=>q[n].transcript.trim()).filter(Boolean);if(!a.length||own[k]&&echo(a[0]))continue;
      if(done[k]!==undefined){const f=flat(a[0]);if(f.length<done[k].length+2||!a.some(known))continue}heard(a)}
    if(!part)return;if(talking){if(NAME.test(part)&&!NAME.test(lastSay)&&!echo(part))stopTalk();else return}
    if(last>=0&&done[last]===undefined&&!(own[last]&&echo(part))){clearTimeout(wait);const f=flat(part);wait=setTimeout(()=>{if(rec===r&&heard([part.trim()],true))done[last]=f},/畫|[xyＸＹ]|加|減|平方|次方|等於|分|秒/i.test(f)?1100:600)}
    if(Date.now()<awake||NAME.test(part)){$('bub').className='cap hear';put($('bub'),part+'…');$('bub').hidden=false;clearTimeout(capT);clearTimeout(hideT);hideT=setTimeout(()=>$('bub').hidden=true,4000);if(Date.now()<awake)awake=Math.max(awake,Date.now()+4000)}};
  r.onstart=()=>{r.live=true;done={};own={};if(talking)gate()};
  r.onerror=e=>{const m={'not-allowed':ART?'請按「允許」，再點我一下':'麥克風沒開，按網址列左邊允許','service-not-allowed':'這個瀏覽器不能聽，請用 Edge','audio-capture':'找不到麥克風','network':'聽你說話要有網路'}[e.error];if(m){earBad=m;if(e.error!=='network')dead=true}};
  r.onend=()=>{r.live=false;if(talking)clearTimeout(wait);if(rec!==r)return;if(dead){rec=null;ears();return}if(!talking)setTimeout(gate,60)};
  rec=r;store('mic',1);gate();ears()}
/* 牠說話的時候不收音，說完才再聽，就不會聽到自己。要打斷牠：點牠、按空白鍵或打字 */
function gate(){const r=rec;if(!r)return;try{if(talking||document.hidden){if(r.live!==false)r.abort()}else if(!r.live)r.start()}catch{}}
document.addEventListener('visibilitychange',gate);
/* 關掉麥克風：真的停止收音，下次開網頁也不會自己打開。關了就聽不到，要點牠、按空白鍵或打字才會再開 */
function micOff(){const r=rec;rec=null;store('mic',0);awake=0;after=0;asked=false;try{r?.abort()}catch{}say(r?'麥克風關了。要我聽，就點我一下，或按空白鍵。':'麥克風本來就關著。');ears()}
/* 這些短口令不用先叫名字，整句剛好是這幾個字才算 */
const bare=t=>/^(打開簡報|開簡報|[上下]一[頁張步題]|第[\d零一二兩三四五六七八九十]+[頁張]|最後一頁|開始互動|停止作答|結束互動|玩遊戲|再來一局|看?答案|公布答案|回黑板|統計|文字雲|(關閉|關掉|關上|關)麥克風)$/.test(t);
const flat=s=>s.replace(/[，,。！!？?\s]/g,'');
/* 牠自己剛說的話又被麥克風收進來：大部分的字都在剛剛那句裡，就不理 */
let talkEnd=0;const echo=t=>{const f=flat(t),L=flat(lastSay);if(f.length<2)return true;let n=0;for(let i=0;i<f.length-1;i++)if(L.includes(f.slice(i,i+2)))n++;return n/(f.length-1)>=.5};
/* 聽錯字也猜得到：把字換成讀音，跟所有口令比，差一點點就當成那一句 */
const TONE={};for(const w of SOUND.split(' ')){const p=w.match(/^[a-z]+/)[0];for(const c of w.slice(p.length))TONE[c]=p}
const loose=p=>p.replace(/^zh/,'z').replace(/^ch/,'c').replace(/^sh/,'s').replace(/^n(?=[aeiouv])/,'l').replace(/^r/,'l').replace(/^h(?=u)/,'f').replace(/ng$/,'n').replace(/^fu(?=[ao])/,'f');
const syl=t=>[...digits(flat(t)).replace(/\d+/g,m=>m.length>1?m:'零一二三四五六七八九'[m])].map(c=>TONE[c]?loose(TONE[c]):c.toLowerCase());
const cost=(a,b)=>{if(a===b)return 0;if(!/^[a-z]{2,}$/.test(a)||!/^[a-z]{2,}$/.test(b))return 1;const v=x=>x.replace(/^[^aeiouv]+/,''),c=x=>x.slice(0,x.length-v(x).length);return v(a)===v(b)?.45:c(a)===c(b)&&v(a)[0]===v(b)[0]?.5:1};
function gap(a,b){let P=b.map((_,i)=>i+1);P.unshift(0);for(let i=1;i<=a.length;i++){const N=[i];for(let j=1;j<=b.length;j++)N[j]=Math.min(P[j]+1,N[j-1]+1,P[j-1]+cost(a[i-1],b[j-1]));P=N}return P[b.length]}
/* 數字聽起來不一樣就不能猜成同一句（一次函數、二次函數） */
const sameNum=(a,b)=>{const x=digits(a).replace(/\D/g,''),y=digits(b).replace(/\D/g,'');return!x||!y||x===y};
let SAYS=null;function guess(alts){SAYS||=[...new Set(['打開簡報','下一頁','上一頁','最後一頁','開始互動','停止作答','結束互動','玩遊戲','再來一局','換一個遊戲','關閉麥克風','終極密碼','坐標尋寶','玩搶答','看答案','公布答案','回黑板','下一步','下一課','上一課','教我指令','你示範','擦掉','數學史','說重點','找圖片','看圖表','最近的地震','現在的氣溫','再說一次','安靜','大聲一點','小聲一點','說慢一點','說快一點','抽號碼','停止倒數','老師後台','有哪些簡報','匯入檔案','出一題給大家','你會什麼','文字雲','畫三角形','畫拋物線','畫正方形','畫一個圓','畫x平方','畫x三次方','畫x四次方','關掉',...UNITS.flatMap(u=>[u.t,...u.k.filter(k=>k.length>2)]),...LESSONS.map(l=>'教我'+l.n.replace(/\s/g,'')),...Object.values(HIST).flatMap(h=>h[0].split(' ').filter(k=>k.length>2))])].map(t=>[t,syl(t)]);
  let best=null,low=1;for(const a of alts){const f=flat(a);for(const g of new Set([f,f.replace(OPEN,''),f.replace(/(好不好|可以嗎|好嗎|謝謝|一下|吧|喔|啊|了)$/,''),f.replace(OPEN,'').replace(/^(介紹|說明|什麼是|解釋)(一下)?/,'')])){const x=syl(g);if(x.length<2||x.length>16)continue;for(const[t,y]of SAYS){if(Math.abs(y.length-x.length)>1)continue;const d=gap(x,y)/y.length,m=y.length<3?.01:y.length<4?.2:.3;if(d<=m&&d<low&&sameNum(f,t)&&known(t)){low=d;best=t}}}}
  if(!best)for(const a of alts){const x=' '+syl(a).join(' ')+' ';let n=0;for(const u of UNITS)for(const k of u.k){const y=syl(k);if(y.length>1&&y.length>n&&x.includes(' '+y.join(' ')+' ')){n=y.length;best=k}}if(best)break}return best}
/* early：還沒講完就先試，只做聽得很清楚的口令 */
function heard(alts,early){const nd=alts.find(a=>NAME.test(a));if(early&&(riddle||CAN()&&alts.some(isAsk)))return false;if(!nd&&riddle&&flat(alts[0]).length>25)return false;/* 問題要等整句說完 */if(early&&(want==='ask'||/發問|問大家|問同學|問全班/.test(alts[0])))return false;
  if(talking){const cut=nd&&!NAME.test(lastSay)||alts.some(a=>{const f=flat(a);return(bare(f)||game&&mode==='game'&&game.hear(fix(a),true))&&!flat(lastSay).includes(f)});if(!cut)return false;stopTalk()}
  const soon=t=>!early||!/^(介紹|示範|畫|教我|找|看|打開|說明)$/.test(flat(t).replace(OPEN,'')||flat(t));
  if(nd){const all=[...nd.matchAll(new RegExp(NAME.source,'ig'))],m=all.at(-1),c=nd.slice(m.index+m[0].length).replace(/^[，,。！!？?\s]+/,'')||(all.length>1?'':'');
    if(/^(啊|呀|喂|在嗎|你好|哈囉)?[。？！?!]?$/.test(c)){if(/^\s*(理由|里由)/.test(nd))return false;cue();return true}
    const L=alts.map(a=>{const q=a.match(NAME);return q?a.slice(q.index+q[0].length).replace(/^[，,。！!？?\s]+/,''):a}).filter(Boolean),k=[c,...L].find(a=>known(a)&&soon(a));if(k){run(k);return true}if(early)return false;const g=guess([c,...L]);if(!g&&/^\s*(理由|里由|小狗|樂高)/.test(nd))return false;run(g||c);return true}
  const b=alts.find(a=>bare(flat(a)))||(game&&mode==='game'&&alts.find(a=>game.hear(fix(a),true)));if(b){run(b);return true}
  if(Date.now()<awake){
    /* 沒叫名字的接話要嚴一點：像在跟同學講話的句子不理 */
    if(!asked&&alts.some(a=>{const t=flat(a);return/我們|同學|大家|這題|這個|那個|多少|什麼|怎麼|為什麼|誰|有沒有|是不是|所以|然後|因為|如果|老師/.test(t)&&!/^(介紹|畫|教我|找|示範|打開|出一題)/.test(t)||t.length>18||mode!=='ggb'&&!/畫|圖/.test(t)&&drawList(a).length>0}))return false;
    const k=alts.find(a=>known(a)&&soon(a));if(k){run(k);return true}if(early)return false;const g=guess(alts);if(g||asked){run(g||alts[0]);return true}}
  else if(!early){const g=guess(alts);if(g&&bare(g)&&syl(g).length>=3&&gap(syl(alts[0]),syl(g))<=.5){run(g);return true}}
  return false}
/* 叫牠的時候不出聲，直接等你說 */
function cue(){stopTalk();if(SR&&!rec)hear();caption('請說。');act('listen');after=0;asked=true;awake=Date.now()+12000;ears()}
$('leo').onclick=()=>{if(waiting){const w=waiting;waiting='';if(SR&&!rec)hear();awake=Date.now()+12000;speak(w);return}if(!SR){openLine();return}cue()};
addEventListener('pointerup',e=>{if(waiting&&!e.target.closest('#leo')){const w=waiting;waiting='';setTimeout(()=>speak(w),60)}});

/* 打字也可以：利歐旁邊那條線。直接按鍵盤也會跳到那裡 */
const openLine=(c='')=>{const l=$('line');if(c)l.value=c;l.focus()};
$('line').onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.target.value='';e.target.blur()}else if(e.key==='Enter'&&!e.isComposing){const v=e.target.value.trim();e.target.value='';e.target.blur();if(v)run(v.replace(NAME,'').replace(/^[，,\s]+/,'')||'你好')}};
if(!STU&&!TEA)addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName)||e.target.closest?.('#ggb')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(['ArrowRight','PageDown'].includes(e.key)){e.preventDefault();step(1,true)}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();step(-1,true)}
  else if(e.key===' '){e.preventDefault();if(!e.repeat){if(e.target===$('leo'))e.target.blur();cue()}}
  else if(e.key.length===1||e.key==='Process')openLine()});

/* ===== 聽到的字先整理 ===== */
const D='零一二三四五六七八九',digits=s=>s.replace(/兩/g,'二').replace(/[一二三四五六七八九]?百(零?[一二三四五六七八九]?十?[一二三四五六七八九]?)/g,m=>{const h=m[1]==='百'?D.indexOf(m[0]):1,r=m.slice(m.indexOf('百')+1).replace('零','');return String(h*100+(r?+digits(r):0))}).replace(/[一二三四五六七八九]?十[一二三四五六七八九]?/g,m=>{const[a,b]=m.split('十');return String((a?D.indexOf(a):1)*10+(b?D.indexOf(b):0))}).replace(/[零一二三四五六七八九]/g,c=>D.indexOf(c)).replace(/(\d)\s*點\s*(\d)/g,'$1.$2').replace(/[負−－]\s*/g,'-');
const fix=s=>s.replace(/[座做作][標表](?!準)/g,'坐標').replace(/[吉機]([歐喔])[吉機]布拉|geo\s*gebra|g\s*g\s*b|[居雞積機記]{2}[逼比畢]|幾何布拉/ig,'GeoGebra').replace(/[簡減剪](報|暴|抱)/g,'簡報').replace(/(\d|[一二三四五六])\s*[之支隻枝杠槓]\s*(\d|[一二三四五六])/g,'$1之$2').replace(/([上下]一)[夜業葉]/g,'$1頁').replace(/(第[\d零一二兩三四五六七八九十]+)[夜業葉]/g,'$1頁').trim();
/* 從一句話找單元：節次（一下二之一、2-1）或名稱、關鍵字 */
function volOf(t){const m=t.match(/(?:國|年級?)?([一二三七八九123789])(?:年級?)?([上下])/);if(!m)return'';const g={一:1,二:2,三:3,七:1,八:2,九:3,1:1,2:2,3:3,7:1,8:2,9:3}[m[1]];return g+(m[2]==='上'?'a':'b')}
function findUnit(raw){/* 「一次方程」裡面藏著「次方」，先把方程式的名字整理好再找 */
  const N={1:'一',2:'二',兩:'二',而:'二',依:'一',以:'一'},n=c=>N[c]||c,t=fix(raw).replace(/\s/g,'').replace(/([12一二兩而])的?[元圓員源園]的?([12一二兩依以])[次式](?!方[^程]|方$)/g,(m,a,b)=>n(a)+'元'+n(b)+'次').replace(/元([一二])次的方/g,'元$1次方').replace(/方[程成城]式?/g,'方程式').replace(/元([一二])次方?$/,'元$1次方程式').replace(/方程式的?應用(問題)?/g,'應用問題').replace(/(^|[^元])([一二])次方程式/g,(m,a,b)=>a+(b==='一'&&S.vol==='1b'?'二':'一')+'元'+b+'次方程式'),v=volOf(t),m=digits(t.replace(/.*?[上下](?=[\d一二三四五六])/,'')).match(/(?:^|[^\d-])([1-6])(?:之|-|－|章第?|\.)([1-5])(?!\d)/);
  if(m){const n=m[1]+'-'+m[2],a=UNITS.filter(u=>u.n===n);return a.find(u=>u.v===(v||S.vol))||(v?null:a[0])||null}
  let best=null,len=1;for(const u of [...UNITS].sort((a,b)=>(b.v===(v||S.vol))-(a.v===(v||S.vol))))for(const k of [u.t,...u.k])if(k.length>len&&(k==='次方'?/(^|[^元].|^.)次方(?!程)/.test(t):t.toLowerCase().includes(k.toLowerCase()))){best=u;len=k.length}
  return best}
const findHist=t=>{let b='',len=1;for(const k in HIST)for(const w of [...HIST[k][0].split(' '),HIST[k][1]])if(w.length>len&&t.includes(w)){b=k;len=w.length}return b};

/* ===== 黑板首頁 ===== */
function home(){show('home',el('section',{class:'proj plain'},el('h2',{text:NOG?'想問什麼？':'今天上什麼？'})));$('now').textContent=''}

/* ===== 單元介紹、數學史 ===== */
let point=0;
function intro(u=U){if(!u)return listUnits();setU(u);point=0;const fig=el('figure'),ul=el('ul',{class:'pts'},u.p.map(t=>el('li',{text:t})));
  show('intro',proj(el('div',{class:'two'},el('div',{},el('h2',{},el('small',{text:VOL[u.v]+' '+u.n}),u.t),ul),fig)));
  if(u.i)photo(u.i,u.i.startsWith('w:')?'':IMG[u.i][1],fig);else fig.parentNode.style.gridTemplateColumns='1fr';say(u.s,'talk')}
function hist(k){if(!HIST[k])k=pick(Object.keys(HIST));const h=HIST[k];const fig=el('figure');
  show('hist',proj(el('div',{class:'two'},el('div',{},el('h2',{},el('small',{text:'數學史　'+h[2]}),h[1]),el('ul',{class:'pts'},h[4].map(t=>el('li',{text:t})))),fig)));
  if(h[5])photo(h[5],h[5].startsWith('w:')?'':IMG[h[5]][1],fig);else fig.parentNode.style.gridTemplateColumns='1fr';say(h[3],'talk')}
/* 不問要上哪個單元：只說冊別，就把那一冊的單元列在黑板上 */
const listUnits=(v=S.vol)=>{want='unit';show('list',proj(el('h2',{text:VOL[v]}),el('ul',{class:'pts',style:'columns:2;column-gap:2em;font-size:clamp(18px,min(1.9vw,3.6vh),30px)'},UNITS.filter(u=>u.v===v).map(u=>el('li',{text:u.n+'　'+u.t})))))};

/* ===== 真實圖片：維基共享資源，附作者和授權 ===== */
const getJ=async(u,o={})=>{const c=new AbortController,t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u,{...o,signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}};
const Q=o=>Object.entries({format:'json',formatversion:2,origin:'*',...o}).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
const strip=h=>new DOMParser().parseFromString(String(h||''),'text/html').body.textContent.replace(/\s+/g,' ').trim();
async function wikiPic(name){let file=name;if(ONE){const p=(window.PICS||{})[name];if(!p)throw Error('none');return{src:p[0],title:name,by:p[1],lic:p[2]}}
  if(name.startsWith('w:')||name.startsWith('?')){const p=name[0]==='?'?{generator:'search',gsrsearch:name.slice(1),gsrlimit:3}:{titles:name.slice(2),redirects:1,converttitles:1};
    const d=await getJ('https://zh.wikipedia.org/w/api.php?'+Q({action:'query',prop:'pageimages',piprop:'name',...p}));const g=(d.query?.pages||[]).sort((a,b)=>(a.index||0)-(b.index||0)).find(p=>p.pageimage&&!/\.svg$|logo/i.test(p.pageimage));if(!g)throw Error('none');file=g.pageimage;name=g.title}
  const d=await getJ('https://commons.wikimedia.org/w/api.php?'+Q({action:'query',prop:'imageinfo',iiprop:'url|extmetadata|mime',iiurlwidth:1280,titles:'File:'+file})),i=d.query?.pages?.[0]?.imageinfo?.[0];if(!i||!/^image\//.test(i.mime)||!/^https:/.test(i.thumburl||i.url))throw Error('none');
  const m=i.extmetadata||{};return{src:i.thumburl||i.url,title:name,by:strip(m.Artist?.value).slice(0,60)||'作者不詳',lic:strip(m.LicenseShortName?.value)||'',page:i.descriptionurl}}
async function photo(id,cap,fig){const own=IMG[id]||null;try{const p=await wikiPic(own?own[0]:id),im=el('img',{alt:cap||p.title,src:p.src});await new Promise((r,j)=>{im.onload=r;im.onerror=j});if(!fig.isConnected)return null;
    fig.replaceChildren(im,el('figcaption',{},cap||'',el('small',{},'維基共享資源，'+p.by+(p.lic?'，'+p.lic:''))));beam();return p}
  catch{if(fig.isConnected&&fig.closest('.two')&&!fig.dataset.must){fig.closest('.two').style.gridTemplateColumns='1fr';fig.remove()}return null}}
async function picture(q){const fig=el('figure',{});fig.dataset.must=1;fig.append(el('p',{class:'big',text:'正在找圖片…'}));const id=q||(U&&U.i)||pick(Object.keys(IMG));
  const own=IMG[id];show('photo',proj(fig));say(own?own[2]:'我找找看。','point');const p=await photo(id,own?own[1]:'',fig);if(!fig.isConnected)return;
  if(!p&&ONE){const k=id.replace(/^(w:|\?)/,'');fig.replaceChildren(el('p',{class:'big'},el('a',{href:'https://commons.wikimedia.org/w/index.php?search='+encodeURIComponent(k),target:'_blank',rel:'noopener',text:`看「${k}」的圖片`})));say('這張我沒帶，點黑板上的字就看得到。','point')}else if(!p){fig.replaceChildren(el('p',{class:'big',text:ART?'這一版不能載入外面的圖片，請用公開網頁版。':'找不到合適的圖片。'}));say(ART?'圖片要在公開網頁版才看得到。':'我找不到，換個說法試試看。','oops')}else if(!own)say(id[0]==='?'?`找到了，這是「${strip(p.title)}」。`:'找到了。','cheer')}

/* ===== 圖表、最近發生的事 ===== */
const fmt=n=>n.toLocaleString('en-US');
function chart(k){const c=CHART[k];if(!c)return say('這個單元沒有準備圖表。你可以說「最近的地震」或「現在的氣溫」。','oops');if(c.k==='live')return ONE?askAI(k==='temp'?'查台北、彰化、高雄、玉山和幾個國外城市現在的氣溫，列出來，再問一題最高和最低差幾度。':'查台灣最近一次比較大的地震：時間、規模、東經和北緯，再請大家說出它的坐標。',true):k==='temp'?temps():quakes();
  const mx=c.k==='bar'?Math.max(...c.d.map(d=>d[1])):0,body=c.k==='bar'?el('div',{class:'bars'},c.d.map(([a,v],i)=>el('div',{class:v===mx?'top':''},el('span',{text:a}),el('span',{},el('i',{style:`width:${v/mx*74}%;animation-delay:${i*.07}s`}),fmt(v))))):el('table',{class:'list'},c.d.map(r=>el('tr',{},r.map(t=>el('td',{text:t})))));
  const ans=el('p',{class:'big x',text:c.a,hidden:true});show('chart',proj(el('h2',{},el('small',{text:c.unit?'單位：'+c.unit:'圖表'}),c.t),body,el('p',{class:'big',text:c.q}),ans,el('p',{class:'say',text:'資料來源：'+c.src})));reveal=()=>{ans.hidden=false;say(c.a,'cheer');reveal=null};say(c.s+c.q,'talk')}
let reveal=null;
const CITY=[['台北',25.04,121.56],['彰化',24.08,120.54],['高雄',22.63,120.3],['玉山',23.47,120.95],['札幌',43.06,141.35],['紐約',40.71,-74.01],['雪梨',-33.87,151.21],['挪威北部',69.65,18.96]];
async function temps(){show('chart',proj(el('p',{class:'big',text:'正在看現在的氣溫…'})));act('point');try{const d=await getJ('https://api.open-meteo.com/v1/forecast?latitude='+CITY.map(c=>c[1]).join()+'&longitude='+CITY.map(c=>c[2]).join()+'&current=temperature_2m&timezone=Asia%2FTaipei');if(mode!=='chart')return;
    const v=CITY.map((c,i)=>[c[0],Math.round(d[i].current.temperature_2m*10)/10]).sort((a,b)=>b[1]-a[1]),lo=Math.min(-5,v.at(-1)[1]-3),hi=v[0][1]+3,W=1000,X=t=>40+(t-lo)/(hi-lo)*(W-80);
    const f=n=>String(n).replace('-','−'),dots=v.map(([n,t],i)=>{const y=[60,120,180][i%3];return`<line x1="${X(t)}" y1="230" x2="${X(t)}" y2="${y+8}" stroke="#ffffff55"/><circle cx="${X(t)}" cy="230" r="8" fill="${t<0?'#8fd6f5':'#ffd95e'}"/><text x="${Math.min(W-75,Math.max(80,X(t)))}" y="${y}" text-anchor="middle" font-size="25" fill="#f6f3e6">${n} ${f(t)}</text>`}).join('');
    let tick='';for(let t=Math.ceil(lo/5)*5;t<=hi;t+=5)tick+=`<line x1="${X(t)}" y1="222" x2="${X(t)}" y2="238" stroke="#f6f3e6" stroke-width="2"/><text x="${X(t)}" y="266" text-anchor="middle" font-size="22" fill="#c9d6cb">${f(t)}</text>`;
    const s=el('div');s.innerHTML=`<svg viewBox="0 0 ${W} 290" width="100%" role="img" aria-label="各地氣溫的數線"><line x1="10" y1="230" x2="${W-10}" y2="230" stroke="#f6f3e6" stroke-width="3"/>${tick}${dots}</svg>`;
    const gap=Math.round((v[0][1]-v.at(-1)[1])*10)/10,ans=el('p',{class:'big x',hidden:true,text:`${f(v[0][1])}−(${f(v.at(-1)[1])})＝${f(gap)}，差 ${f(gap)} 度。`}),q=`${v[0][0]}和${v.at(-1)[0]}，現在差幾度？`;
    $('view').firstElementChild.replaceChildren(el('h2',{},el('small',{text:'真的資料，剛剛抓的'}),'現在的氣溫（°C）'),s,el('p',{class:'big',text:q}),ans,el('p',{class:'say',text:`資料來源：Open-Meteo，${d[0].current.time.replace('T',' ')}`}));beam();reveal=()=>{ans.hidden=false;say(ans.textContent,'cheer');reveal=null};say('把溫度放在數線上。'+q,'talk')}catch{offline()}}
async function quakes(){show('chart',proj(el('p',{class:'big',text:'正在看最近的地震…'})));act('point');try{const since=new Date(Date.now()-120*864e5).toISOString().slice(0,10),d=await getJ(`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minlatitude=21&maxlatitude=26&minlongitude=119&maxlongitude=124&minmagnitude=4&orderby=time&limit=12&starttime=${since}`);if(mode!=='chart')return;const f=d.features;if(!f.length)throw 0;
    const X=x=>(x-119)*110+40,Y=y=>(26-y)*110+20;let g='';for(let k=119;k<=124;k++)g+=`<line x1="${X(k)}" y1="20" x2="${X(k)}" y2="570" stroke="#ffffff2e"/><text x="${X(k)}" y="596" text-anchor="middle" font-size="20" fill="#ffd95e">${k}</text>`;for(let k=21;k<=26;k++)g+=`<line x1="40" y1="${Y(k)}" x2="590" y2="${Y(k)}" stroke="#ffffff2e"/><text x="30" y="${Y(k)+7}" text-anchor="end" font-size="20" fill="#8fd6f5">${k}</text>`;
    const TW=[[121.56,25.29],[122.0,25.01],[121.83,24.6],[121.6,24.0],[121.35,23.1],[120.86,21.9],[120.7,22.3],[120.3,22.55],[120.08,23.1],[120.2,23.8],[120.65,24.6],[121.05,25.05]];
    const land='M'+TW.map(p=>X(p[0]).toFixed()+' '+Y(p[1]).toFixed()).join('L')+'Z',pts=f.map((q,i)=>{const[x,y]=q.geometry.coordinates,m=q.properties.mag;return`<circle cx="${X(x)}" cy="${Y(y)}" r="${(m-2.5)*5}" fill="${i?'#8fd6f5':'#ff9d8a'}" fill-opacity=".75" stroke="#19362e"/>`}).reverse().join('');
    const n=f[0],[lx,ly]=n.geometry.coordinates,when=new Date(n.properties.time),box=el('div');box.innerHTML=`<svg viewBox="0 0 620 610" style="max-height:62vh;width:100%" role="img" aria-label="地震位置的坐標圖">${g}<path d="${land}" fill="#f6f3e622" stroke="#f6f3e6" stroke-width="2"/>${pts}</svg>`;
    const at=`(${lx.toFixed(1)}, ${ly.toFixed(1)})`,ans=el('p',{class:'big x',hidden:true,text:`大約是 ${at}。`});
    $('view').firstElementChild.replaceChildren(el('div',{class:'two'},box,el('div',{},el('h2',{},el('small',{text:'真的資料，剛剛抓的'}),'台灣附近最近的地震'),el('p',{class:'big',text:`最近一次（紅點）是 ${when.getMonth()+1} 月 ${when.getDate()} 日，規模 ${n.properties.mag.toFixed(1)}。`}),el('p',{class:'big',text:'橫的是東經，直的是北緯。紅點的坐標是多少？'}),ans,el('p',{class:'say',text:'資料來源：美國地質調查所 USGS，規模 4 以上。台灣的形狀是大概畫的。'}))));beam();reveal=()=>{ans.hidden=false;say(ans.textContent,'cheer');reveal=null};say('地圖也是坐標平面。紅色的點，是最近一次地震的位置。它的坐標是多少？','talk')}catch{offline()}}
const offline=()=>{if(mode!=='chart')return;$('view').firstElementChild.replaceChildren(el('p',{class:'big',text:ART?'即時資料要在公開網頁版才抓得到。':'現在抓不到資料，檢查一下網路。'}));say(ART?'即時資料要在公開網頁版才看得到。':'我連不上網路，抓不到資料。','oops')};

/* ===== 真正的 GeoGebra ===== */
let G=null,gMine=false,gi=0,gs=[],gBusy=false,gBox=null,made=[];
const ggbOff=()=>{gs=[];$('ggbsay').hidden=true};
/* 打開網頁後先在背後載好，要用時馬上出現 */
let gP=null;const loadG=()=>gP||=(async()=>{gBox||=el('div',{id:'ggb'});let off=null;if(!gBox.isConnected){off=el('div',{style:'position:fixed;left:-3000px;top:0;width:1200px;height:680px;visibility:hidden','aria-hidden':'true'},gBox);document.body.append(off)}
  await lib(LIBS.ggb);const w=gBox.clientWidth||1200,h=gBox.clientHeight||680;G=await new Promise((r,j)=>{setTimeout(()=>j(Error('slow')),ONE?120000:30000);const a=new GGBApplet({appName:'classic',width:w,height:h,showToolBar:true,showAlgebraInput:true,showMenuBar:false,language:'zh_TW',errorDialogsActive:false,enableUndoRedo:true,showResetIcon:false,useBrowserForJS:true,showKeyboardOnFocus:false,disableAutoScale:true,...(window.LEO_GGB||{}),appletOnLoad:r},true);if(ONE)a.setHTML5Codebase(new URL('gg/HTML5/5.0/web3d/',location.href.split(/[?#]/)[0]).href);a.inject('ggb')});if(off&&!off.contains(gBox))off.remove()})().catch(e=>{gP=null;throw e});
async function ggb(u=U,mine=false){if(!u)mine=true;li2=LESSONS.indexOf(u);if(u&&u.v)setU(u);else if(li2>=0)$('now').textContent='GeoGebra 指令　'+u.n;else now();const say1=$('ggbsay'),box=el('section',{class:'proj plain',style:'padding:0;overflow:hidden'},gBox||=el('div',{id:'ggb'}));show('ggb',box,true);say1.hidden=false;gs=mine?[]:u.g;gi=0;const job=gs;
  if(NOG)say1.hidden=true;if(NOG&&mine){plotDraw();return say('這裡只有簡單的方格紙。真的 GeoGebra 在上課網頁。','talk')}
  if(NOG){box.replaceChildren(el('h2',{text:'用 GeoGebra 打這幾行'}),el('ul',{class:'pts'},u.g.map(([c,t])=>el('li',{},el('code',{text:c}),'　',el('small',{class:'soft',text:t})))));box.style.padding='';say('這一版不能開 GeoGebra，我把指令寫給你。公開網頁版可以直接畫。','talk');return}
  say1.textContent='正在打開 GeoGebra…';try{if(!G)await loadG();
    if(mode!=='ggb'||gs!==job)return;G.setSize(box.clientWidth,box.clientHeight);const keep=mine&&gMine;gMine=mine;if(!keep){G.newConstruction();made=[];await sleep(300);const w=box.clientWidth*.62,h=box.clientHeight;const k=Math.min(w/16,h/12);G.setCoordSystem(-w/2/k,w/2/k,-h/2/k,h/2/k)}if(mine){say1.hidden=true;return say('打開了。說要畫什麼，我就畫。','cheer')}ggbStep()}
  catch{if(mode==='ggb')say1.textContent='GeoGebra 打不開，檢查一下網路。';say('GeoGebra 打不開，檢查一下網路。','oops')}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),COL=[[47,107,178],[198,61,50],[42,133,86],[196,126,20],[120,80,170]];
async function ggbDo(c){if(/^SetValue/.test(c)){const m=c.match(/\((\w+),(.*)\)/);G.setValue(m[1],+m[2]);return true}if(/^ZoomIn/.test(c)){const a=c.slice(7,-1).split(',').map(Number);G.setCoordSystem(a[0],a[2],a[1],a[3]);return true}
  for(let k=0;k<25;k++)try{const r=G.evalCommandGetLabels(c);if(!r)return false;r.split(',').forEach((n,i)=>{const t=G.getObjectType(n);if(t==='point')G.setPointSize(n,6);else if(i===0&&!/numeric|text|boolean/.test(t)){const q=COL[made.length%5];G.setColor(n,...q);G.setLineThickness(n,7)}if(i===0)made.push(n)});return true}catch{await sleep(200)}return false}
/* 老師自己示範的時候，也可以用說的或打字，叫利歐打一行 */
function ggbLine(raw){let t=raw.replace(/\*\*/g,'^').replace(/[！-～]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[−－]/g,'-').replace(/，/g,',').replace(/[⁰¹²³⁴-⁹]+/g,m=>'^'+[...m].map(c=>sup[c]).join(''))
    .replace(/^\s*(請|幫我|你)*((打開|開)\s*GeoGebra\s*)?(畫出?|輸入|打)?\s*/i,'').replace(/(的)?(圖形|圖|直線|函數)$/,'').trim();
  if(/^拋物線$/.test(t))return'y=x^2';
  if(/等於|加|減|負|乘|除以|平方|立方|次方|根號|絕對值|分之/.test(t)){const d=mathWords(t);if(!/[\u4e00-\u9fff]/.test(d))t=d}
  if(/[\u4e00-\u9fff]/.test(t)||!t)return'';const low=t.toLowerCase().replace(/\s/g,'');
  if(/[xy]/.test(low)&&/^(?:[-+*/\d.xy^()=]|sqrt|abs|sin|cos)+$/.test(low)&&/[=^+*/\d(-]/.test(low))try{low.split('=').forEach(calc);return low}catch{return''}
  return/^[A-Za-z]\w*\s*(:|=|\().+/.test(t)||/^\(\s*-?[\d.]+\s*,\s*-?[\d.]+\s*\)$/.test(t)?t:''}
/* 從整句話裡抓出要畫的東西：式子（可以好幾個）、點，或常見的圖形 */
const mathWords=raw=>digits(raw.replace(/[！-～]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[−－]/g,'-').replace(/[⁰¹²³⁴-⁹]+/g,m=>'^'+[...m].map(c=>sup[c]).join('')).replace(/\*\*/g,'^').replace(/艾克斯|愛克斯/g,'x').replace(/\s*squared?/ig,'平方').replace(/\s*cubed?/ig,'立方').replace(/[sS](?=\s*的?\s*(平方|立方|\^|[\d一二兩三四五六七八九十]+次))/g,'x').replace(/[歪外](?=\s*等於)/g,'y').replace(/\s|的/g,'').replace(/平方/g,'^2').replace(/立方/g,'^3')).toLowerCase()
  .replace(/(\d+)分之(\d+)/g,'($2/$1)').replace(/([x)\d])(-\d+)次方/g,'$1^($2)').replace(/\^?(\(\d+\/\d+\)|\d+|x)次方/g,'^$1').replace(/(x\^?)(\d+)次(?!函數)/g,'x^$2').replace(/\^+/g,'^').replace(/等於/g,'=').replace(/加上?/g,'+').replace(/減去?/g,'-').replace(/乘以?/g,'*').replace(/除以/g,'/').replace(/根號(\([^)]*\)|\w+)/g,(m,a)=>`sqrt(${a.replace(/^\(|\)$/g,'')})`).replace(/絕對值(\([^)]*\)|\w+)/g,(m,a)=>`abs(${a.replace(/^\(|\)$/g,'')})`);
function drawList(raw){const one=ggbLine(raw);if(one)return[one];const t=flat(raw),only=digits(t).match(/^(\d{1,2})次方的?(?:圖形|圖)?$/);if(only)return['x^'+only[1]];
  const d=mathWords(raw),ok=e=>{const b=e.replace(/^[fgh]\(x\)=/,'');if(!/[xy]/.test(b)||!/[=^+*/\d-]/.test(b)||b.split('=').length>2)return false;try{b.split('=').forEach(calc);return true}catch{return false}};if(ok(d))return[d];if(/發問|問大家|問同學|問全班|選項|介紹/.test(t)||!/畫|圖|看|函數|方程式|直線/.test(t))return[];
  const m=(d.match(/(?:[fgh]\(x\)=)?(?:sqrt|abs|sin|cos|[-+*/\d.xy^()=])+/g)||[]).filter(ok);if(m.length)return m.slice(0,5);if(!/畫/.test(t))return[];
  const w=d.match(/\^(\(?-?\d+(?:\/\d+)?\)?)/)||d.match(/(\d+)次函數/);if(w&&/畫/.test(t)&&!/平方根|平方公|公式/.test(t))return[w[1]==='1'?'2x+1':'x^'+w[1]];
  const p=(d.match(/\(-?[\d.]+,-?[\d.]+\)/g)||[]);if(p.length)return p.slice(0,6);const n=+((d.match(/半徑(\d+\.?\d*)/)||[])[1]||3);
  if(/圓/.test(t)&&!/圓周|圓心角|圓錐|圓柱/.test(t))return[`x^2+y^2=${n*n}`];if(/拋物線/.test(t))return['y=x^2'];if(/水平線/.test(t))return['y=2'];if(/鉛[直垂]線|垂直線/.test(t))return['x=3'];
  const k=+((d.match(/正(\d+)邊形/)||[])[1]||(/正方形/.test(t)?4:/正三角形/.test(t)?3:0));if(k>2&&k<21)return['Polygon('+Array.from({length:k},(_,i)=>{const a=-Math.PI/2+Math.PI/k+i*2*Math.PI/k,f=v=>+v.toFixed(3);return`(${f(3*Math.cos(a))},${f(3*Math.sin(a))})`}).join()+')'];
  if(/直角三角形/.test(t))return['Polygon((-2,-1),(2,-1),(-2,2))'];if(/三角形/.test(t))return['Polygon((-3,-1),(3,-1),(1,3))'];if(/長方形|矩形/.test(t))return['Polygon((-3,-1),(3,-1),(3,2),(-3,2))'];if(/平行四邊形/.test(t))return['Polygon((-3,-1),(2,-1),(3,2),(-2,2))'];if(/梯形/.test(t))return['Polygon((-3,-1),(3,-1),(1,2),(-2,2))'];if(/線段/.test(t))return['Segment((-3,-1),(3,2))'];if(/直線/.test(t))return['y=x+1'];return[]}
/* 試用版不能開 GeoGebra，用這個簡單的方格紙代替：畫方程式和點 */
let plots=[];
function calc(src){let i=0;const s=src.replace(/\s/g,''),op=c=>s[i]===c&&++i;
  const atom=()=>{let m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);if(m){i+=m[0].length;const v=+m[0];return()=>v}if(m=s.slice(i).match(/^(sqrt|abs|sin|cos)\(/)){i+=m[0].length;const a=sum();if(!op(')'))throw 0;const f=Math[m[1]];return(x,y)=>f(a(x,y))}if(op('x'))return x=>x;if(op('y'))return(x,y)=>y;if(op('(')){const a=sum();if(!op(')'))throw 0;return a}throw 0};
  const pow=()=>{const a=atom();if(op('^')){const b=op('-')?(e=>(x,y)=>-e(x,y))(pow()):pow();return(x,y)=>Math.pow(a(x,y),b(x,y))}return a};
  const un=()=>{if(op('-')){const a=un();return(x,y)=>-a(x,y)}op('+');return pow()};
  const mul=()=>{let a=un();for(;;){const l=a;if(op('*')){const b=un();a=(x,y)=>l(x,y)*b(x,y)}else if(op('/')){const b=un();a=(x,y)=>l(x,y)/b(x,y)}else if(i<s.length&&/[\dxy(sac.]/.test(s[i])){const b=pow();a=(x,y)=>l(x,y)*b(x,y)}else return a}};
  const sum=()=>{let a=mul();for(;;){const l=a;if(op('+')){const b=mul();a=(x,y)=>l(x,y)+b(x,y)}else if(op('-')){const b=mul();a=(x,y)=>l(x,y)-b(x,y)}else return a}};
  const f=sum();if(i<s.length)throw 0;return f}
function plotAdd(c){const p=c.match(/^(?:([A-Z])\s*=\s*)?\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)$/);if(p){plots.push({p:[+p[2],+p[3]],t:(p[1]||'')+`(${p[2]}, ${p[3]})`});return true}
  const g=c.match(/^(Polygon|Segment)\(((?:\(-?[\d.]+,-?[\d.]+\),?)+)\)$/);if(g){plots.push({g:[...g[2].matchAll(/\((-?[\d.]+),(-?[\d.]+)\)/g)].map(m=>[+m[1],+m[2]]),t:''});return true}
  try{const e=c.replace(/^[a-z]\w*(\(x\)=|:)/,'').split('=');if(e.length>2)return false;const a=calc(e.length>1?e[0]:'y'),b=calc(e.at(-1));plots.push({f:(x,y)=>a(x,y)-b(x,y),t:e.length>1?e.join(' = '):'y = '+e[0]});return true}catch{return false}}
function plotDraw(){const V=$('view').firstElementChild;if(!V)return;const w=V.clientWidth,h=V.clientHeight,k=Math.min(w/18,h/11),X=x=>w/2+x*k,Y=y=>h/2-y*k,xm=w/2/k,ym=h/2/k,C=['#2f6bb2','#c63d32','#2a8556','#b8760f','#7850aa'];let g='',c='';
  for(let n=Math.ceil(-xm);n<=xm;n++)g+=`<line x1="${X(n)}" y1="0" x2="${X(n)}" y2="${h}" stroke="${n?'#d5dcd8':'#26313a'}"/>`+(n&&n%2===0?`<text x="${X(n)}" y="${Y(0)+18}" text-anchor="middle">${String(n).replace('-','−')}</text>`:'');for(let n=Math.ceil(-ym);n<=ym;n++)g+=`<line x1="0" y1="${Y(n)}" x2="${w}" y2="${Y(n)}" stroke="${n?'#d5dcd8':'#26313a'}"/>`+(n&&n%2===0?`<text x="${X(0)-8}" y="${Y(n)+5}" text-anchor="end">${String(n).replace('-','−')}</text>`:'');
  plots.forEach((o,q)=>{const col=C[q%5];if(o.p){c+=`<circle cx="${X(o.p[0])}" cy="${Y(o.p[1])}" r="7" fill="${col}"/>`;return}
    if(o.g){c+=`<path d="M${o.g.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')}Z" fill="${col}" fill-opacity=".15" stroke="${col}" stroke-width="4" stroke-linejoin="round"/>`;return}
    /* 一格一格看正負號有沒有變，把變號的地方連起來 */
    const N=240,M=Math.round(N*ym/xm),sx=2*xm/N,sy=2*ym/M,F=[];for(let a=0;a<=N;a++){F[a]=[];for(let b=0;b<=M;b++)F[a][b]=o.f(-xm+a*sx+1e-7,-ym+b*sy+1e-7)}let d='';
    for(let a=0;a<N;a++)for(let b=0;b<M;b++){const v=[F[a][b],F[a+1][b],F[a+1][b+1],F[a][b+1]];if(!v.every(isFinite)||Math.max(...v.map(Math.abs))>1e3)continue;const P=[[a,b],[a+1,b],[a+1,b+1],[a,b+1]],z=[];for(let e=0;e<4;e++){const m=v[e],n=v[(e+1)%4];if(m<0!==n<0){const t=m/(m-n),A=P[e],B=P[(e+1)%4];z.push([X(-xm+(A[0]+(B[0]-A[0])*t)*sx),Y(-ym+(A[1]+(B[1]-A[1])*t)*sy)])}}for(let e=0;e+1<z.length;e+=2)d+=`M${z[e][0].toFixed(1)} ${z[e][1].toFixed(1)}L${z[e+1][0].toFixed(1)} ${z[e+1][1].toFixed(1)}`}
    c+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`});
  V.style.background='#fdfcf6';V.innerHTML=`<svg width="${w}" height="${h}" style="display:block" font-size="15" fill="#4b5a53" role="img" aria-label="坐標平面">${g}${c}</svg>`;V.append(el('div',{style:'position:absolute;left:14px;top:10px;font-size:26px;line-height:1.35'},plots.map((o,q)=>el('div',{text:o.t.replace(/\^2/g,'²').replace(/\^3/g,'³').replace(/-/g,'−'),style:'color:'+C[q%5]}))))}
/* 還沒開 GeoGebra 就先開，再畫 */
async function ggbDraw(L){if(mode!=='ggb')await ggb(U,true);for(const c of L)await ggbRun(c)}
async function ggbRun(c){if(!G&&!NOG||mode!=='ggb')return;let ok;if(NOG){ok=plotAdd(c);if(ok)plotDraw()}else ok=await ggbDo(c);const b=$('ggbsay');$('bub').hidden=true;if(b){b.hidden=false;b.replaceChildren(el('code',{text:c}),ok?'好了。':NOG?'試用版畫不出這個，公開網頁版可以。':'GeoGebra 看不懂這行，檢查一下。');clearTimeout(ggbRun.t);ggbRun.t=setTimeout(()=>{if(!gs.length)b.hidden=true},6000)}act(ok?'cheer':'oops')}
/* 指令教學 */
let li2=-1;
const findLesson=raw=>{const t=flat(fix(raw)).toLowerCase();let b=null,len=0;for(const l of LESSONS)for(const w of [l.n.replace(/\s/g,''),...l.k.split(' '),l.c])if(w&&w.length>len&&t.includes(w.toLowerCase())){b=l;len=w.length}return b};
function lessonList(){show('lessons',proj(el('h2',{text:'GeoGebra 指令'}),el('ol',{class:'pts',style:'columns:3;column-gap:1.6em;font-size:clamp(15px,min(1.8vw,3.7vh),28px);list-style:none'},LESSONS.map((l,i)=>el('li',{},el('span',{class:'soft',text:(i+1)+' '}),l.n)))));say('說「教我中點」，或「第八個」。','point')}
const nextLesson=d=>ggb(LESSONS[(li2+d+LESSONS.length)%LESSONS.length]);
async function ggbStep(){if(gBusy||!G||mode!=='ggb')return;if(!gs.length)return say('說要畫什麼，我就畫。','talk');if(gi>=gs.length){say(li2>=0?'換你打打看。說「下一課」就學下一個。':'做完了。點可以拖拖看，左邊的指令也可以改。','cheer');return}gBusy=true;const[c,t]=gs[gi++],b=$('ggbsay');
  for(let i=1;i<=c.length&&mode==='ggb';i+=c.length>24?3:1){b.replaceChildren(el('code',{text:c.slice(0,i)+(i<c.length?'|':'')}));await sleep(45)}
  const ok=/^ZoomIn/.test(c)?(b.replaceChildren(t),await ggbDo(c)):(await ggbDo(c));if(b&&!/^ZoomIn/.test(c))b.replaceChildren(el('code',{text:c}),ok?t:'這行沒有成功。');gBusy=false;
  if(/^ZoomIn/.test(c)&&gi<gs.length)return ggbStep();if(gs[gi]&&/^ZoomIn/.test(gs[gi][0])&&gi===gs.length-1){await ggbDo(gs[gi++][0])}
  say(gi<gs.length||li2>=0?t:t+'示範完了，可以拖拖看。',ok?'point':'oops',t);$('bub').hidden=true}

/* ===== 簡報：檔案存在這台電腦的瀏覽器裡，下次說「打開簡報」就會出現 ===== */
let pages=[],pi=0,deckName='',ptok=0;
const idb=f=>new Promise((r,j)=>{const o=indexedDB.open('leo',1);o.onupgradeneeded=()=>o.result.createObjectStore('decks',{keyPath:'name'});o.onerror=()=>j(o.error);o.onsuccess=()=>{const t=o.result.transaction('decks','readwrite'),q=f(t.objectStore('decks'));t.oncomplete=()=>r(q&&q.result);t.onerror=()=>j(t.error)}});
const decks=async()=>{try{return(await idb(s=>s.getAll())).sort((a,b)=>b.at-a.at)}catch{return[]}};
async function deck(q=''){const a=await decks();if(!a.length){return dropBox('還沒有簡報。把檔案拖進來，或點這裡選。')}
  const n=digits(q).match(/第(\d+)[份個]/),d=n?a[n[1]-1]:q&&a.find(x=>q.includes(x.name.replace(/\.\w+$/,'')))||(pages.length&&!q?null:a[0]);if(!d&&pages.length)return showPage(pi);if(!d)return say('沒有這一份。你可以說「有哪些簡報」。','oops');await openDeck(d);say('簡報打開了，一共 '+pages.length+' 頁。','cheer')}
async function listDecks(){const a=await decks();show('list',proj(el('h2',{text:'存在這台電腦的簡報'}),a.length?el('ol',{class:'pts'},a.map((d,i)=>el('li',{text:`第 ${i+1} 份　${d.name}`}))):el('p',{class:'big',text:'還沒有。'}),el('p',{class:'say',text:'說「打開第二份簡報」。要加檔案，直接拖進畫面。'})));say(a.length?`有 ${a.length} 份。`:'還沒有簡報。','talk')}
function dropBox(t){const b=el('section',{class:'proj',id:'drop',tabIndex:0,role:'button',onclick:()=>$('file').click(),onkeydown:e=>{if(e.key==='Enter')$('file').click()}},el('p',{text:t}),el('p',{class:'soft'},el('small',{text:'PowerPoint、Word、Excel、CSV、文字檔、PDF、圖片都可以。檔案只留在這台電腦。'})));show('drop',b);say('把檔案拖進來，或點一下黑板選檔案。瀏覽器規定，選檔案一定要用手點。','point','把檔案拖進來，或點一下黑板選檔案。')}
$('file').onchange=e=>{const f=[...e.target.files];e.target.value='';take(f)};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();if(!STU&&!TEA&&e.dataTransfer?.files.length)take([...e.dataTransfer.files])});
async function take(fs){if(!fs.length)return;const im=fs.filter(f=>/^image\//.test(f.type)),rest=fs.filter(f=>!im.includes(f)),list=[];
  if(im.length)list.push({name:im.length>1?`${im[0].name} 等 ${im.length} 張圖`:im[0].name,blobs:im,at:Date.now()});rest.forEach((f,i)=>list.push({name:f.name,blobs:[f],at:Date.now()+i}));say('正在打開…','listen');let ok=0;
  for(const d of list){if(/\.(doc|xls|ppt)$/i.test(d.name)&&!/\.xls$/i.test(d.name)){say('舊格式打不開，請先另存成新的格式，或存成 PDF。','oops');continue}try{await idb(s=>s.put(d))}catch{}try{await openDeck(d);ok++}catch(e){console.warn(e);say(`「${d.name}」打不開，先另存成 PDF 再試一次。`,'oops')}}
  if(ok)say(`${deckName}，一共 ${pages.length} 頁。`,'cheer')}
const table=rows=>el('div',{class:'sheet fit'},el('table',{},rows.map(r=>el('tr',{},r.map(c=>el('td',{text:c==null?'':String(c)}))))));
const chunk=(a,n)=>a.length?Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n)):[];
async function openDeck(d){const f=d.blobs[0],x=(d.name.match(/\.(\w+)$/)||[])[1]?.toLowerCase()||'';let P=[];
  if(/^image\//.test(f.type))P=d.blobs.map(b=>{const u=URL.createObjectURL(b);return()=>el('img',{src:u,alt:b.name||''})});
  else if(x==='pdf'){await lib(LIBS.pdf);await lib(LIBS.pdfw);const doc=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;
    P=Array.from({length:doc.numPages},(_,i)=>async()=>{const p=await doc.getPage(i+1),v=p.getViewport({scale:1}),q=p.getViewport({scale:Math.min(1900/v.width,1500/v.height)}),c=el('canvas',{width:q.width,height:q.height});await p.render({canvasContext:c.getContext('2d'),viewport:q}).promise;return c})}
  else if(x==='pptx'){await lib(LIBS.pptx);const h=el('div',{style:'position:absolute;left:-9999px;top:0;width:1280px'});document.body.append(h);await pptxPreview.init(h,{width:1280,height:720}).preview(await f.arrayBuffer());
    const sl=[...h.querySelectorAll('.pptx-preview-slide-wrapper')];if(!sl.length)throw Error('no slides');h.remove();P=sl.map(s=>()=>{s.classList.add('fit');s.style.margin='0';return s})}
  else if(x==='docx'){await lib(LIBS.zip);await lib(LIBS.docx);const h=el('div',{style:'position:absolute;left:-9999px;top:0;width:1000px'}),st=el('div');document.body.append(h);h.append(st);const b=el('div');h.append(b);await docx.renderAsync(f,b,st,{inWrapper:false,ignoreLastRenderedPageBreak:false});await sleep(120);
    /* 直式的紙放在橫的黑板上字太小，所以依段落切成一段一段，每段放到滿版寬 */
    document.head.append(...st.querySelectorAll('style'));const cut=[...b.querySelectorAll('section')].flatMap(c=>{const top=c.getBoundingClientRect().top,w=c.offsetWidth,end=c.offsetHeight,max=w*.56,E=[...c.querySelectorAll('p,h1,h2,h3,h4,tr,li,img')].map(e=>{const q=e.getBoundingClientRect();return[q.top-top,q.bottom-top]}).filter(q=>q[1]>q[0]).sort((a,b)=>a[0]-b[0]),out=[];if(!E.length)return[];
      let y=E[0][0],last=y;for(const[a,z]of E){if(z-y>max&&last>y+20){out.push([c,w,y,last]);y=Math.max(last,Math.min(a,z))}last=Math.max(last,z);while(last-y>max*1.6){out.push([c,w,y,y+max]);y+=max}}if(last>y+4)out.push([c,w,y,Math.min(last,end)]);return out});h.remove();
    P=cut.map(([c,w,y,z])=>()=>{const box=el('div',{class:'fit',style:`width:${w}px;height:${z-y+36}px;overflow:hidden`}),clip=el('div',{style:`margin-top:18px;height:${z-y}px;overflow:hidden`});c.style.margin='0';c.style.transform=`translateY(${-y}px)`;clip.append(c);box.append(clip);return box})}
  else if(/^(xlsx|xls|csv|tsv)$/.test(x)){await lib(LIBS.xlsx);const raw=await f.arrayBuffer();let wb;if(/csv|tsv/.test(x)){let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(raw)}catch{t=new TextDecoder('big5').decode(raw)}wb=XLSX.read(t,{type:'string',raw:true})}else wb=XLSX.read(raw);
    P=wb.SheetNames.flatMap(n=>{const r=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:false,defval:''});if(!r.length)return[];const w=Math.max(...r.map(a=>a.length)),R=r.map(a=>Array.from({length:w},(_,i)=>a[i]??''));return(R.length>11?chunk(R.slice(1),10).map(c=>[R[0],...c]):[R]).map(c=>()=>table(c))})}
  else{const raw=await f.arrayBuffer();let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(raw)}catch{t=new TextDecoder('big5').decode(raw)}const L=t.replace(/\r/g,'').split('\n').flatMap(l=>l.length>32?l.match(/.{1,32}/g):[l]);P=chunk(L,11).map(c=>()=>el('div',{class:'sheet txt',text:c.join('\n')}))}
  if(!P.length)throw Error('empty');pages=P;pi=0;deckName=d.name;await showPage(0)}
async function showPage(n){if(!pages.length)return deck();pi=Math.max(0,Math.min(pages.length-1,n));const k=++ptok,d=el('section',{class:'proj',id:'deck'});const p=await pages[pi]();if(k!==ptok)return;d.append(p);if(mode==='deck')$('bub').hidden=true;show('deck',d,true);$('now').textContent=`${deckName}　${pi+1} / ${pages.length}`;fitDeck()}
function fitDeck(){const d=$('deck'),p=d?.firstElementChild;if(!p?.classList.contains('fit'))return;p.style.scale=1;const w=p.offsetWidth,h=p.offsetHeight;p.style.scale=Math.min((d.clientWidth-10)/w,(d.clientHeight-10)/h,2.4)}

/* ===== 學生掃碼作答 ===== */
const LIVE=!ART&&/^https?:/.test(API)&&(location.protocol==='https:'||!!window.LEO_TEST);
async function call(o,tries=1){for(let k=0;;k++)try{return window.LEO_TEST?await window.LEO_TEST(o):await(await fetch(API,{method:'POST',body:JSON.stringify(o)})).json()}catch{if(k>=tries-1)return{err:'net'};await sleep(600+Math.random()*1500)}}
const L={on:false,open:false,s:'',key:'',c:1,n:0,v:[],q:null,id:0,...(kept('leoLive')?{on:true,...kept('leoLive')}:{})};
const link=()=>location.href.split(/[?#]/)[0]+'#s'+(L.c>1?L.c:'');
const pack=q=>{let t=q.t;for(;;){const s='§'+JSON.stringify({k:'L',t,o:q.o||undefined});if(s.length<=198||t.length<8)return s;t=t.slice(0,-4)}};
const unpack=t=>{try{const q=JSON.parse(String(t).slice(1));return q.k==='L'&&typeof q.t==='string'?{t:q.t,o:Array.isArray(q.o)?q.o.map(String).slice(0,6):null}:null}catch{return null}};
const defQ=()=>({t:U?`學完「${U.t}」，你想到什麼？哪裡還不懂？`:'今天的數學課，你想到什麼？',o:null});
let todo=null;
function live(q){if(!LIVE)return ONE?hand(q||defQ()):say(ART?'學生作答要用公開的網頁版，這一版不行。':'要從網站打開，學生才連得進來。','oops');if(!L.on){todo=q||defQ();return login()}ask(q||defQ())}
/* 合併版：學生連不進 claude.ai，把題目帶去公開網頁問 */
const SITE='https://hsuan0106.github.io/mkxq73x2rfk/leo/';
function hand(q){const a=SITE+'#q'+encodeURIComponent(JSON.stringify({t:q.t,o:q.o||undefined,a:q.a,w:q.w}));show('hand',proj(el('h2',{text:q.t}),q.o?el('ul',{class:'pts'},q.o.map(o=>el('li',{text:o}))):'',el('p',{class:'big'},el('a',{href:a,target:'_blank',rel:'noopener',text:'點這裡，讓大家掃碼回答'}))));say('點黑板上的字，就會出現 QR code。','point')}
function login(m=''){const i=el('input',{type:'password',autocomplete:'current-password','aria-label':'班級密碼'}),e=el('p',{class:'big r',text:m});
  show('login',proj(el('h2',{text:'這一班的密碼'}),el('form',{class:'chalk',onsubmit:async v=>{v.preventDefault();const key=i.value.trim();if(!key)return;e.textContent='連線中…';const w=await call({a:'who',key},3);if(w.err){e.textContent=w.err==='key'?'密碼不對。':'連不上後台，檢查一下網路。';return}
    const z=new Date,p=n=>String(n).padStart(2,'0'),s=`${z.getFullYear()}-${p(z.getMonth()+1)}-${p(z.getDate())} ${p(z.getHours())}:${p(z.getMinutes())}${w.cls?' '+w.cls:''}`,r=await call({a:'set',key,s,q:'x',rev:false},3);if(!r.ok){e.textContent='沒有連上，再按一次。';return}
    Object.assign(L,{on:true,key,s,c:w.c||1,id:0});kept('leoLive',{key,s,c:L.c});kept('leoKey',key);ask(todo||defQ())}},i,el('button',{text:'開始'})),e,el('p',{class:'say',text:'密碼在試算表「設定」那一頁，一班一組。打一次，關掉瀏覽器之前都不用再打。'})));i.focus();say('請打這一班的密碼，打一次就好。','listen')}
async function ask(q){L.q=q;L.shown=false;L.id=Date.now()%1e6|0;L.open=true;L.n=0;L.v=[];drawLive();say('請大家掃碼回答。'+q.t,'cheer');await push();poll()}
const push=()=>call({a:'set',key:L.key,s:L.s,q:'6-'+L.id,ans:L.q.a||'',text:pack(L.q),rev:!L.open,title:L.q.t+(L.q.o?'（'+L.q.o.join('／')+'）':''),left:0},3).then(r=>{if(r.err){L.bad=1;if(r.err==='key'){L.on=false;kept('leoLive',null);login('密碼不對，再打一次。')}}else L.bad=0;return r});
let qrSVG='';async function qrBox(b){try{await lib(LIBS.qr);const q=qrcode(0,'M');q.addData(link());q.make();b.innerHTML=qrSVG=q.createSvgTag({cellSize:4,margin:0,scalable:true})}catch{b.textContent='用右邊的網址'}}
function drawLive(){const qr=el('div',{class:'qr'});if(qrSVG)qr.innerHTML=qrSVG;else qrBox(qr);const res=el('div',{id:'res'}),got=el('p',{class:'big',id:'got'});
  show('live',proj(el('h2',{text:L.q.t,style:'font-size:clamp(28px,3.2vw,48px)'}),el('div',{class:'join',style:'margin-top:18px'},el('div',{},qr,el('p',{class:'x',style:'overflow-wrap:anywhere;margin-top:8px',text:link().replace(/^https?:\/\//,'')}),el('p',{class:'soft'},el('small',{text:'掃碼，輸入座號就能回答。畫面上不會出現座號。'}))),el('div',{},got,res))));drawRes()}
let seen='';function drawRes(){const g=$('got'),r=$('res');if(!g)return;g.textContent=(L.open?`收到 ${L.n} 份`:`停止作答，一共 ${L.n} 份`)+(L.bad?'（連線不穩，重試中）':'');const sig=JSON.stringify([L.v,L.open,L.id,L.shown]);if(sig===seen&&r.childNodes.length)return;seen=sig;
  if(L.q.o){const c=L.q.o.map(o=>(L.v.find(v=>v[0]===o)||[0,0])[1]),m=Math.max(1,...c),done=!L.open&&L.q.a&&L.shown;r.replaceChildren(el('div',{class:'bars'},L.q.o.map((o,i)=>el('div',{class:done&&o===L.q.a?'top':'',style:`grid-template-columns:min(45%,${Math.max(...L.q.o.map(x=>x.length))+1}em) minmax(0,1fr)`},el('span',{text:o}),el('span',{},el('i',{style:`width:${c[i]/m*70}%`}),c[i]+' 人')))),done&&L.q.w?el('p',{class:'big x',text:L.q.a+'。'+L.q.w}):!L.open&&L.q.a&&!L.shown?el('p',{class:'big',text:'再想一下。要看答案就說「公布答案」。'}):'')}
  else cloud(r)}
const words=v=>v.split(/[\s,，、。;；!！?？]+/).map(w=>w.trim().slice(0,14)).filter(Boolean).slice(0,6);
function cloud(r){const f=new Map;L.v.forEach(([t,n])=>words(t).forEach(w=>f.set(w,(f.get(w)||0)+n)));const a=[...f].sort((x,y)=>y[1]-x[1]).slice(0,40),b=el('div',{class:'cloud'});r.replaceChildren(b);if(!a.length){b.append(el('p',{class:'soft',text:'大家寫的詞會出現在這裡。'}));return}
  const W=b.clientWidth,H=b.clientHeight,mx=a[0][1],used=[];a.forEach(([w,n],i)=>{const e=el('span',{text:w,title:'點一下拿掉',style:`font-size:${22+44*Math.sqrt(n/mx)*(n===1&&mx>1?.55:1)}px;color:${['#ffd95e','#f6f3e6','#8fd6f5'][i%3]};cursor:pointer`,onclick:()=>{L.v=L.v.filter(v=>!words(v[0]).includes(w));L.hide=(L.hide||[]).concat(w);e.remove()}});if((L.hide||[]).includes(w))return;b.append(e);const x0=e.offsetWidth,y0=e.offsetHeight;
    for(let t=0;t<1100;t++){const g=t*.22,x=W/2+Math.cos(g)*t*.34-x0/2,y=H/2+Math.sin(g)*t*.18-y0/2;if(x<0||y<0||x+x0>W||y+y0>H||used.some(u=>x<u[0]+u[2]+6&&x+x0+6>u[0]&&y<u[1]+u[3]+3&&y+y0+3>u[1]))continue;e.style.left=x+'px';e.style.top=y+'px';used.push([x,y,x0,y0]);return}e.remove()})}
let pt=0;async function poll(){clearTimeout(pt);if(L.on&&L.q&&!document.hidden){const id=L.id,r=await call({a:'board',key:L.key});L.bad=!!r.err;if(!r.err&&r.q==='6-'+id&&id===L.id){L.n=r.n;L.v=r.v||[]}drawRes();if(game)game.live?.()}if(L.on&&L.q&&(L.open||mode==='live'))pt=setTimeout(poll,2500)}
async function closeLive(){if(!L.on||!L.q)return say('現在沒有在作答。','oops');L.open=false;await push();const r=await call({a:'board',key:L.key});if(!r.err&&r.q==='6-'+L.id){L.n=r.n;L.v=r.v||[]}if(mode!=='live')drawLive();drawRes();const top=[...L.v].sort((a,b)=>b[1]-a[1])[0];const ok=L.q.a?(L.v.find(v=>v[0]===L.q.a)||[0,0])[1]:0;say(`停止作答，收到 ${L.n} 份。`+(L.q.a?(ok&&ok===L.n?'全班都答對，太棒了！':ok?`有 ${ok} 人答對，很棒！其他人再想一下，等等公布答案。`:'再想一下，等等公布答案。'):top&&L.q.o?`最多人選 ${top[0]}。`:''),'cheer')}
async function showAns(){if(L.open)await closeLive();stopTalk();L.shown=true;if(mode!=='live')drawLive();drawRes();const ok=(L.v.find(v=>v[0]===L.q.a)||[0,0])[1];say(`答案是 ${L.q.a}。${L.q.w||''}`+(ok?'答對的同學，給自己掌聲！':''),'cheer')}
async function endLive(){if(!L.on)return say('現在沒有在互動。','oops');await call({a:'set',key:L.key,s:'',q:'',rev:true},3);L.on=false;L.q=null;kept('leoLive',null);home();say('互動結束了。學生的答案都在試算表裡。','cheer')}
const teach=()=>{const u=location.href.split('#')[0]+'#t';show('list',proj(el('h2',{text:'看每位學生的回答'}),el('p',{class:'big',text:'用你的手機或另一台電腦打開：'}),el('p',{class:'big x',style:'overflow-wrap:anywhere',text:u.replace(/^https?:\/\//,'')}),el('p',{class:'say',text:'打老師密碼就看得到座號和答案。不要在投影的這台打開。'})));say('那一頁有座號，請在你自己的手機上看。','point')};

/* 答對要稱讚；答錯先讓大家再想，不直接說答案 */
const GOOD=['答對了，好厲害！','沒錯，你想得很清楚！','答對了，給自己掌聲！','就是這個，太棒了！','答對了，觀念很穩喔！'],AGAIN=['不對喔，再想一下。','還差一點，再想想看。','不是這個，沒關係，再試一次。'];

/* ===== 遊戲 ===== */
let game=null,team=0,score=[0,0],lastGame='';const TEAM=['黃隊','藍隊'];
const board=(...k)=>{const p=proj(el('div',{class:'score'},TEAM.map((n,i)=>el('span',{class:(i?'y':'x')+(team===i?' on':''),text:`${n} ${score[i]} 分`}))),...k);show('game',p)};
const opt=t=>{const m=digits(flat(t)).toUpperCase().match(/^(?:我|我們)?(?:選|答案是|是)?第?([1-4A-D])(?:個|號|選項|是對的)?$/);return m?/\d/.test(m[1])?+m[1]-1:'ABCD'.indexOf(m[1]):-1};
const winner=()=>score[0]===score[1]?'平手，兩隊都很厲害。':TEAM[score[0]>score[1]?0:1]+'贏了！';
function play(kind){if(!kind)kind=U&&U.n.startsWith('2-')&&U.v==='1b'?'treasure':U&&(U.v==='1b'&&U.n.startsWith('4-')||U.v==='1a'&&U.n==='1-1')?'bomb':'quiz';score=[0,0];team=0;lastGame=kind;({quiz,bomb,treasure})[kind]()}
/* 搶答：答錯換另一隊，一直到答對，或老師說「公布答案」 */
function quiz(){const own=U?U.q:UNITS.filter(u=>u.v===S.vol).flatMap(u=>u.q),near=U?UNITS.filter(u=>u.v===U.v&&u!==U&&u.n[0]===U.n[0]).flatMap(u=>u.q):[],qs=[...shuffle(own).slice(0,8),...shuffle(near)].slice(0,8);let i=-1,q,os,bad,tried,done;
  const draw=()=>board(el('p',{class:'soft',text:`第 ${i+1} 題，共 ${qs.length} 題`}),el('h2',{text:q.a,style:'font-size:clamp(32px,4vw,58px)'}),el('ol',{class:'opts'},os.map((o,k)=>el('li',{class:done&&k===q.k?'ok':bad.includes(k)?'no':''},el('b',{text:k+1}),o))),done?el('p',{class:'big x',style:'margin-top:.8em',text:q.w}):'');
  const next=()=>{if(++i>=qs.length)return over();const Q0=qs[i],o=shuffle(Q0.o.map((t,k)=>[t,k]));q={...Q0,k:o.findIndex(x=>x[1]===Q0.r)};os=o.map(x=>x[0]);bad=[];tried=0;done=false;draw();say(`${TEAM[team]}請回答。${q.a}`,'point');if(L.on)quizLive({t:q.a,o:os,a:os[q.k],w:q.w})};
  const end=()=>{done=true;draw();if(L.on){L.open=false;push()}},over=()=>{board(el('h2',{text:winner()}),el('p',{class:'big',text:'說「再來一局」，或「換一個遊戲」。'}));say(winner()+'再來一局嗎？','cheer');game={hear:()=>false,next:()=>play(lastGame),end:1}};
  game={hear(t,peek){let k=opt(t);if(k<0)k=os.findIndex(o=>flat(o)===flat(t));if(k<0||k>=os.length||done)return false;if(peek)return true;if(k===q.k){score[team]++;const who=TEAM[team];end();say(`${who}${pick(GOOD)}${q.w}`,'cheer');team^=1}else if(bad.includes(k))say('這個猜過了，換一個。','oops');else{bad.push(k);team^=1;draw();say(`${pick(AGAIN)}換${TEAM[team]}。`,'oops')}return true},next:()=>{if(!done)team^=1;next()},answer:()=>{if(!done){end();say('答案是 '+os[q.k]+'。'+q.w,'point');team^=1}},score:()=>`${TEAM[0]} ${score[0]} 分，${TEAM[1]} ${score[1]} 分。`};next()}
async function quizLive(q){L.q=q;L.shown=false;L.id=Date.now()%1e6|0;L.open=true;L.n=0;L.v=[];await push();poll()}
/* 終極密碼：在數線上縮小範圍 */
function bomb(){const key=1+Math.floor(Math.random()*100);let lo=0,hi=101,done=false,tries=[];const X=n=>20+n/101*960;
  const draw=()=>{const s=el('div');s.innerHTML=`<svg viewBox="0 0 1000 170" width="100%"><line x1="10" y1="90" x2="990" y2="90" stroke="#f6f3e6" stroke-width="4"/><rect x="${X(lo)}" y="76" width="${X(hi)-X(lo)}" height="28" fill="#8fd6f566"/>${[...new Set([1,100,...tries,...(done?[key]:[])])].map(n=>`<line x1="${X(n)}" y1="74" x2="${X(n)}" y2="106" stroke="${done&&n===key?'#ffd95e':'#f6f3e6'}" stroke-width="3"/><text x="${X(n)}" y="${done&&n===key?56:136}" text-anchor="middle" font-size="${done&&n===key?44:26}" fill="${done&&n===key?'#ffd95e':'#c9d6cb'}">${n}</text>`).join('')}</svg>`;
    board(el('h2',{text:done?`密碼是 ${key}`:`${lo} ＜ 密碼 ＜ ${hi}`}),s,el('p',{class:'big',text:done?'說「再來一局」。':`輪到${TEAM[team]}，說一個數字。`}))};
  game={hear(t,peek){const m=digits(flat(t)).match(/^(?:我|我們)?(?:猜|選|是)?(\d{1,3})(?:號)?$/);if(!m||done)return false;if(peek)return true;const n=+m[1];if(n<=lo||n>=hi){say(`要在 ${lo} 和 ${hi} 的中間。`,'oops');return true}
    tries.push(n);if(n===key){done=true;score[team]++;draw();say(`${pick(GOOD)}密碼就是 ${key}，${TEAM[team]}得一分。`,'cheer');team^=1;return true}n<key?lo=n:hi=n;team^=1;draw();say(`${n<key?'比 '+n+' 大':'比 '+n+' 小'}。換${TEAM[team]}。`,'talk');return true},next:()=>{if(done)bomb()},answer:()=>{done=true;draw();say(`密碼是 ${key}。`,'point')},score:()=>`${TEAM[0]} ${score[0]} 分，${TEAM[1]} ${score[1]} 分。`,again:()=>bomb()};draw();say(`我想了一個 1 到 100 的整數。${TEAM[team]}先猜。`,'cheer')}
/* 尋寶：說坐標 */
function treasure(){const g=[];while(g.length<4){const p=[Math.floor(Math.random()*11)-5,Math.floor(Math.random()*11)-5];if(!g.some(q=>Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])<3))g.push(p)}let dug=[],done=false,msg='';const U0=48,f=n=>String(n).replace('-','−');
  const draw=()=>{let s='';for(let n=-5;n<=5;n++)s+=`<line x1="${n*U0}" y1="-262" x2="${n*U0}" y2="262" stroke="#ffffff${n?'2e':''}" stroke-width="${n?1:3}"/><line x1="-262" y1="${n*U0}" x2="262" y2="${n*U0}" stroke="#ffffff${n?'2e':''}" stroke-width="${n?1:3}"/>`+(n?`<text x="${n*U0}" y="20" text-anchor="middle" font-size="16" fill="#ffd95e">${f(n)}</text><text x="-10" y="${-n*U0+6}" text-anchor="end" font-size="16" fill="#8fd6f5">${f(n)}</text>`:'');
    dug.forEach(d=>s+=d.n?`<circle cx="${d.p[0]*U0}" cy="${-d.p[1]*U0}" r="15" fill="#19362e" stroke="${d.t?'#8fd6f5':'#ffd95e'}" stroke-width="2"/><text x="${d.p[0]*U0}" y="${-d.p[1]*U0+6}" text-anchor="middle" font-size="18" fill="#f6f3e6">${d.n}</text>`:'');g.forEach(p=>{const h=dug.some(d=>!d.n&&d.p+''===p+'');if(h||done)s+=`<rect x="${p[0]*U0-15}" y="${-p[1]*U0-12}" width="30" height="24" rx="4" fill="#c98a45" stroke="#4a2d15" stroke-width="2"/><rect x="${p[0]*U0-4}" y="${-p[1]*U0-5}" width="8" height="9" fill="#ffd95e"/>`});
    const b=el('div');b.innerHTML=`<svg viewBox="-280 -280 560 560" style="width:100%;max-height:64vh">${s}</svg>`;board(el('div',{class:'two'},b,el('div',{},el('h2',{text:done?winner():'坐標尋寶'}),el('p',{class:'big',text:done?'說「再來一局」。':`輪到${TEAM[team]}，說一個坐標，例如「三逗號負二」。`}),el('p',{class:'big x',text:msg}),el('p',{class:'say',text:'數字是走到最近的寶藏要幾格，只能走上下左右。還有 '+(4-dug.filter(d=>!d.n).length)+' 個寶藏。'}))))};
  const pair=t=>{const d=digits(t.replace(/都好|豆號|逗點|都號/g,'逗號')),m=d.match(/(-?\d)\s*(?:逗號|[,，、和跟點\s])+\s*(-?\d)(?!\d)/)||flat(d).match(/^(-?\d)(-?\d)$/);return m?[+m[1],+m[2]]:null};
  game={hear(t,peek){const p=done?null:pair(t);if(!p)return false;if(peek)return true;if(p.some(n=>Math.abs(n)>5)){say('請說負 5 到 5 的數。','oops');return true}if(dug.some(d=>d.p+''===p+'')){say('這裡挖過了，換一個。','oops');return true}
    const left=g.filter(q=>!dug.some(d=>!d.n&&d.p+''===q+'')),n=Math.min(...left.map(q=>Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1]))),w=TEAM[team],at=`(${f(p[0])}, ${f(p[1])})`;dug.push({p,n,t:team});if(n){msg=`${w}挖 ${at}，沒有。最近的還有 ${n} 格。`;team^=1}else{score[team]++;msg=`${w}在 ${at} 挖到了！`;if(left.length===1)done=true}draw();say(msg+(done?winner():''),n?'talk':'cheer');return true},next:()=>{},answer:()=>{done=true;draw();say('寶藏都在這裡。','point')},score:()=>`${TEAM[0]} ${score[0]} 分，${TEAM[1]} ${score[1]} 分。`,again:()=>treasure()};draw();say(`有 4 個寶藏，${TEAM[team]}先說坐標。`,'cheer')}

/* ===== 計時、抽號碼 ===== */
/* 倒數提醒：2 分鐘以內剩 30 秒、超過 2 分鐘剩 1 分鐘 */
function warnT(k){let e=document.getElementById('warnT');if(!e){const s=document.createElement('style');s.textContent='#warnT{position:fixed;left:50%;top:14vh;transform:translateX(-50%);z-index:70;background:#ffd95e;color:#19362e;font-weight:700;font-size:clamp(34px,6vw,76px);line-height:1.2;padding:10px 34px;border-radius:6px;box-shadow:0 6px 20px #0b1f17aa;white-space:nowrap;pointer-events:none;animation:wt .5s ease-out 3}#warnT[hidden]{display:none}@keyframes wt{50%{transform:translateX(-50%) scale(1.08)}}';document.head.append(s);e=document.createElement('div');e.id='warnT';e.setAttribute('role','alert');document.body.append(e)}
  e.hidden=true;void e.offsetWidth;e.textContent=k===60?'剩 1 分鐘':'剩 30 秒';e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,6000)}
let ck=0,bag=[];function clock(n){let wd=0;const wn=n>120?60:30;clearInterval(ck);const c=$('clock');if(!n){c.hidden=true;return}const end=Date.now()+n*1000,t=()=>{const k=Math.max(0,Math.ceil((end-Date.now())/1000));c.hidden=false;c.className=k<=10?'hurry':'';c.textContent=k?Math.floor(k/60)+':'+String(k%60).padStart(2,'0'):'時間到';if(k===wn&&n>wn&&!wd){wd=1;warnT(wn);say(wn===60?'剩下一分鐘。':'剩下三十秒。','talk')}if(!k){clearInterval(ck);say('時間到！','cheer');setTimeout(()=>c.hidden=true,8000)}};ck=setInterval(t,250);t()}
const secs=t=>{const d=digits(t.replace(/個?半分鐘?/g,'點五分').replace(/半分鐘/g,'三十秒').replace(/分半/g,'分三十秒'));let k=0,m;if(m=d.match(/(\d+(?:\.\d+)?)分/))k+=m[1]*60;if(m=d.match(/(\d+)秒/))k+=+m[1];return Math.min(3600,Math.round(k))};

/* ===== 不會的事問 Claude（只有 Claude 網頁版，或後台填了金鑰時） ===== */
let AI=null,canSearch=false,aiCtl=null,aiP=null,riddle=null;const chat=[];
if(ART&&!STU&&!TEA){aiP=claude.use('sample').then(async f=>{canSearch=!!(await f?.limits?.().catch(()=>null))?.webSearch;return AI=f}).catch(()=>null);claude.use('tts').then(t=>{ttsC=tts=t}).catch(()=>{})}
/* 公開網站：老師在自己的電腦輸入 Claude API 金鑰，利歐才會回答。金鑰只留在這台瀏覽器，直接送給 Anthropic，不經過別的地方 */
const KEYN='leo-key',DAY=200;let KEY='';try{KEY=sessionStorage.getItem(KEYN)||localStorage.getItem(KEYN)||''}catch{}
const setKey=(k,keep)=>{KEY=k;try{sessionStorage.removeItem(KEYN);localStorage.removeItem(KEYN);if(k)(keep?localStorage:sessionStorage).setItem(KEYN,k)}catch{}if(k){AI=byKey;canSearch=true}else{AI=null;canSearch=false}};
const post=(b,signal)=>(window.LEO_AI||fetch)('https://api.anthropic.com/v1/messages',{method:'POST',signal,headers:{'x-api-key':KEY,'anthropic-version':'2023-06-01','content-type':'application/json','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify(b)});
async function byKey(messages,o={}){const day=new Date().toDateString();let used=store('ai');if(!used||used[0]!==day)used=[day,0];if(used[1]>=DAY)throw{code:'cap'};store('ai',[day,used[1]+1]);
  let msgs=messages,text='',sources=[];for(let k=0;k<3;k++){let r;try{r=await post({model:'claude-haiku-5-5',max_tokens:3000,messages:msgs,...(o.webSearch?{tools:[{type:'web_search_20250305',name:'web_search',max_uses:3,user_location:{type:'approximate',country:'TW',timezone:'Asia/Taipei'}}]}:{})},o.signal)}catch(e){throw o.signal?.aborted?e:{code:'net'}}
    const d=await r.json().catch(()=>({}));if(!r.ok){const m=String(d?.error?.message||'');throw{code:r.status===401||r.status===403?'key':/credit|billing|balance/i.test(m)?'money':r.status===429?'rate_limited':r.status>=500?'busy':'bad',message:m}}
    for(const b of d.content||[]){if(b.type==='text')text+=b.text;else if(b.type==='web_search_tool_result'&&Array.isArray(b.content))sources.push(...b.content.filter(x=>x.url).map(x=>({url:x.url,title:x.title})))}
    if(d.stop_reason!=='pause_turn')break;msgs=[...msgs,{role:'assistant',content:d.content}]}return{text,sources}}
if(!ART&&KEY)setKey(KEY,(()=>{try{return!!localStorage.getItem(KEYN)}catch{return false}})());
const CAN=()=>ART||!!KEY;
function keyPage(m=''){if(ART)return say('這一版不用金鑰，直接用你的 Claude。');const i=el('input',{type:'password',autocomplete:'off',spellcheck:false,'aria-label':'Claude API 金鑰',placeholder:'sk-ant-…'}),c=el('input',{type:'checkbox',id:'keep',style:'width:1.2em;height:1.2em;vertical-align:-.15em'}),e=el('p',{class:'big r',text:m});
  show('key',proj(el('h2',{text:KEY?'金鑰已經放好了':'放入 Claude 金鑰'}),el('form',{class:'chalk',onsubmit:async v=>{v.preventDefault();const k=i.value.trim();if(!/^sk-ant-\S{20,}$/.test(k)){e.textContent='這不像 Claude 的金鑰，開頭應該是 sk-ant-。';return}e.textContent='試試看能不能用…';const keep=c.checked;setKey(k,keep);i.value='';
    try{await byKey([{role:'user',content:'只回答：好'}],{});try{history.replaceState(null,'',location.pathname)}catch{}home();say('接好了，問我什麼都可以。','cheer')}catch(x){setKey('');e.textContent=ERR[x?.code]||'沒有接上，再試一次。'}}},i,el('button',{text:'放好'})),
    el('p',{style:'margin-top:.7em'},el('label',{},c,' 記在這台電腦（只有你自己用的電腦才勾）')),e,el('p',{class:'say',text:'金鑰等於付款密碼，投影的時候不要輸入。沒有勾選的話，關掉瀏覽器就會忘記。'}),KEY&&el('p',{class:'say'},el('button',{style:'background:none;border:2px solid;padding:.2em 1em;cursor:pointer',text:'把金鑰拿掉',onclick:()=>{setKey('');keyPage('拿掉了。')}}))));if(!KEY)i.focus()}
const ERR={rate_limited:'問得太快或用量到上限了，晚一點再試。',not_granted:'要先按允許，我才能用 Claude 回答。',key:'金鑰不能用，檢查一下有沒有貼完整。',money:'帳戶裡沒有額度了，要到 Claude Console 儲值。',net:'連不上網路，再問一次。',busy:'現在太多人在問，等一下再試。',cap:`今天已經問了 ${DAY} 次，先休息，明天再問。`};
/* 上課網址：claude.ai 那版直接讀 Notion，公開網站用 links.js */
let NL=null;const NBASE=()=>{const o={};for(const k in LINKS)o[k]=LINKS[k].map(x=>[...x]);return o};
function readNotion(md){const V={'一上':'1a','一下':'1b','二上':'2a','二下':'2b','三上':'3a','三下':'3b'},out={};let v='',k='';for(const l of String(md).split('\n')){let m;const plain=l.replace(/<[^>]+>/g,'');if(m=plain.match(/^##\s*\[?([一二三][上下])\]?(?:\((https:[^)]+)\))?/)){v=V[m[1]];k='';if(m[2])out[v]=[['雲端資料夾',m[2]]];continue}if(/^##/.test(l)){k=v='';continue}if(v&&(m=plain.match(/^\s*(\d-\d)\s/))){k=v+m[1];continue}
    if(k&&/^\s*-/.test(l)){const u=(l.match(/\]\((https:[^)]+)\)/)||l.match(/url="(https:[^"]+)"/)||[])[1];if(u)(out[k]||=[]).push([l.replace(/<mention[^>]*>.*?<\/mention>/g,'').replace(/<[^>]+>/g,'').replace(/^\s*-\s*/,'').replace(/\[?https?:\S+/g,'').replace(/[（(][^）)]*[）)]/g,'').trim()||'連結',u])}}return out}
async function notion(){if(NL)return NL;if(ART)try{const m=await Promise.race([claude.use('mcp'),sleep(15000)]);if(m){const r=await m.callTool('Notion','notion-fetch',{id:NOTION,instructions_version:'0.0.6'}),p=r?.payload,x=typeof p==='string'?p:p?.text||(r?.result?.content||[]).map(c=>c.text||'').join('\n');let md=x;try{md=JSON.parse(x).text||x}catch{}const o=readNotion(md);if(Object.keys(o).length)return NL=o}}catch(e){console.warn('notion',e?.code||e)}return NBASE()}
let shown=[];const open1=i=>{const x=shown[i];if(!x)return say(`只有 ${shown.length} 個。`,'oops');let w=null;if(!ART)try{w=window.open(x[1],'_blank');if(w)w.opener=null}catch{}say(w?'打開了。':ART?'點一下黑板上的那一行，就會打開。':'瀏覽器擋住了新分頁，點黑板上的那一行就會開。',w?'cheer':'point')};
async function links(u,word=''){show('links',proj(el('p',{class:'big',text:'正在找你的上課網址…'})));act('point');const D=await notion();if(mode!=='links')return;const own=u?D[u.v+u.n]||[]:[];let title='國中數學上課網址';
  if(u){title=VOL[u.v]+' '+u.n+' '+u.t;shown=own.length?own:[...(D[u.v]||[])]}else shown=[['整個 Notion 頁面',NOTION],...UNITS.filter(x=>x.v===S.vol&&D[x.v+x.n]).map(x=>[`${x.n} ${x.t}`,D[x.v+x.n][0][1]]),...(D[S.vol]||[])];
  if(u&&!shown.length)shown=[['整個 Notion 頁面',NOTION]];
  show('links',proj(el('h2',{text:title}),el('ol',{class:'pts',style:'list-style:none'},shown.map((x,i)=>el('li',{},el('span',{class:'soft',text:(i+1)+'　'}),el('a',{href:x[1],target:'_blank',rel:'noopener',text:x[0]})))),el('p',{class:'say',text:u&&!own.length?'這個單元在 Notion 裡還沒有網址。':ART?'點一下就會打開。':'說「第二個」，或點一下就會打開。'})));
  const hit=word?shown.findIndex(x=>x[0].includes(word)):-1;if(u&&own.length===1)open1(0);else if(hit>=0)open1(hit);else{waitFor(12000);say(u&&!own.length?'這個單元還沒有放網址。':ART?'找到了，點一下就會打開。':'要開第幾個？','point')}}
/* 問答版：聽起來是在問問題、要笑話或新聞，就直接問 Claude，不當成口令 */
const NEWS=/新聞|時事|最近|今天|昨天|最新|今年|現在|天氣|氣溫|地震|颱風|比賽|冠軍/;
const isAsk=raw=>{const t=flat(raw).replace(NAME,'');return CAN()&&!(!ART&&/^(看|查)?(一下)?(最近|現在)?的?(地震|氣溫)$/.test(t))&&want!=='ask'&&mode!=='game'&&/笑話|謎語|猜謎|冷知識|為什麼|為何|怎麼會|怎麼辦|誰|哪|多少|嗎$|呢$|是不是|有沒有|可不可以|能不能|新聞|時事|天氣|氣溫|地震|舉.*例|生活中|什麼用|差在|不一樣|幫我想|說說看|你覺得|推薦|[?？]/.test(t)&&!/倒數|抽.*(號|人|籤)|教我|指令|畫|示範|出.{0,3}題|發問|問大家|聽得到|數學史|說重點|再說|簡報|檔案|學生|沒交|文字雲|聲音|notion|網址|公布答案|看答案/i.test(t)};
const RULES=['你是「利歐」，一隻陪國中生上數學課的柴犬小助教，是電腦程式。老師在教室跟你說話，你的回答會投影給全班看並唸出來。','用台灣的繁體中文口語回答，短句子，不說客套話，不用表情符號和 Markdown。','老師的話可能來自語音辨識，常有同音錯字，先猜真正的意思。','什麼都可以問，不限數學。只說確定的事；不確定就說不確定，不要編造數字、年代、人名或新聞。算式先算清楚。','內容要適合 12 到 15 歲。不適合課堂的問題，溫和地說請找老師聊。不評論學生個人，不要求個資。政治爭議只說各方怎麼說，不選邊。','笑話要乾淨、國中生聽得懂，不嘲笑任何人。講笑話或謎語時，say 只說前半句的問題，請大家猜猜看，絕對不要說出謎底；謎底放在 ans，wait 設成 true。','你問全班問題時也一樣：不要說答案，答案和一句解釋放在 ans，wait 設成 true，points 裡也不能透露答案。','有同學回答你問的問題時：答對了，就具體稱讚他哪裡想得好，再簡短說明，wait 設成 false。答錯或只對一半，就溫和地說再想一下，給一個小提示，不要說出答案，wait 保持 true，ans 照舊。只有老師說公布答案時才說答案。','問到時事、新聞、最新的數字，一定要上網查，說出媒體和日期；查不到就說查不到。老師要跟課程有關的時事時，優先挑一則台灣的、真的、適合課堂的，避開選舉和政黨，說它用到什麼數學，再問全班一個小問題。避開血腥和災難細節。','最後只輸出一個 JSON，前後不要有別的字：{"say":"要唸出來的話，120 字內","title":"投影的標題，12 字內","points":["重點，每點 30 字內，最多 5 點"],"src":["你這次真的用到的那幾篇的完整網址，最多 2 個，沒上網查就給空陣列"],"wait":false,"ans":""}。如果有人問你是不是 AI，要老實說你是電腦程式。只是閒聊或笑話時，title 留空字串、points 給空陣列。'].join('\n');
const unJson=t=>{const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a>=0&&b>a)try{return JSON.parse(t.slice(a,b+1))}catch{}return{say:t.replace(/[{}"*#]/g,'').replace(/\b(say|title|points)\b\s*:?/g,'').trim().slice(0,200)}};
async function askAI(q,news){aiCtl?.abort();const c=aiCtl=new AbortController,look=news||NEWS.test(q);caption(look?'我上網查查看，等我一下。':'我想一下。');act('think');$('leo').dataset.s='listen';ears();
  const hold=setInterval(()=>{if(c.signal.aborted)return clearInterval(hold);awake=0;caption(look?'還在查，快好了。':'還在想，快好了。')},7000),stop=()=>clearInterval(hold);
  if(!AI&&aiP)await Promise.race([aiP,sleep(20000)]);if(c.signal.aborted)return stop();if(!AI){stop();return say('這裡接不到 Claude。要在 claude.ai 登入你的帳號再打開。','oops')}
  const t=[{role:'user',content:RULES},{role:'assistant',content:'知道了。'},...chat.slice(-4).flatMap(x=>[{role:'user',content:x[0]},{role:'assistant',content:x[1]}]),{role:'user',content:`現在時間：${new Date().toLocaleString('zh-TW')}\n正在上：${U?VOL[U.v]+' '+U.n+' '+U.t+'。重點：'+U.p.join('；'):'還沒選單元'}\n\n${riddle?`你剛剛問全班：${riddle.q}\n答案是（還沒公布）：${riddle.ans}\n下面這句可能是同學的回答。\n\n`:''}老師或同學說：${q}`}];
  let r;try{r=await AI(t,{cache:false,signal:c.signal,...(canSearch&&look?{webSearch:true}:{})})}catch(e){stop();if(c.signal.aborted)return;if(e?.code==='key'){setKey('');return keyPage(ERR.key)}return say(ERR[e?.code]||'我沒想出來，再問一次。','oops')}
  stop();if(c.signal.aborted)return;const o=unJson(String(r?.text||'')),A=x=>Array.isArray(x)?x.map(String):[],word=String(o.say||'').slice(0,320),found=(r.sources||[]).filter(u=>/^https?:\/\//.test(u?.url)),key=u=>String(u).replace(/^https?:\/\/(www\.|m\.)?/,'').replace(/[?#].*$/,'').replace(/\/$/,'').toLowerCase();
  /* 只列牠說有用到、搜尋結果裡也真的有的那幾篇 */
  const src=[...new Map(A(o.src).map(x=>found.find(u=>key(u.url)===key(x))).filter(Boolean).map(u=>[u.url,u])).values()].slice(0,2);chat.push([q.slice(0,200),word||'好']);const had=!!riddle;riddle=o.wait&&o.ans?{q:word,ans:String(o.ans).slice(0,200)}:null;
  const site=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return'連結'}};
  if(o.title||found.length)show('ai',proj(el('h2',{text:String(o.title||'查到的').slice(0,30)}),el('ul',{class:'pts'},A(o.points).slice(0,5).map(p=>el('li',{text:p.slice(0,70)}))),el('p',{class:'say'},src.length?'來源：':found.length?'這次沒有對得上的來源，先不要當真。':'',src.flatMap((u,i)=>[i?'、':'',el('a',{href:u.url,target:'_blank',rel:'noopener',text:(u.title||'').slice(0,24)||site(u.url)}),`（${site(u.url)}）`]))));
  else show('ai',proj(el('p',{class:'big',text:word})));
  if(riddle)waitFor(20000);say(word||'好了。',had&&!riddle||/笑話|謎/.test(q)?'cheer':'talk')}
function tellAns(){const a=riddle.ans;riddle=null;show('ai',proj(el('p',{class:'big x',text:a})));say('答案是，'+a,'cheer')}
const CMD=/^(請|幫我)?(介紹|畫|教我|打開|開啟|回黑板|出.{0,3}題|玩|抽|倒數|關|換|選|下一|上一|再說|安靜|停|大聲|小聲|說慢|說快|數學史|示範|公布|看答案)/;
/* 沒有 Claude 的時候，查維基百科 */
async function wiki(q){say('我查查看。','listen');try{const s=await getJ('https://zh.wikipedia.org/w/api.php?'+Q({action:'query',list:'search',srsearch:q,srlimit:1})),t=s.query.search[0]?.title;if(!t)throw 0;const d=await getJ('https://zh.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(t),{headers:{'accept-language':'zh-TW'}}),x=String(d.extract||'').replace(/（[^）]{0,80}）|\([^)]{0,80}\)/g,'').split(/(?<=。)/).slice(0,2).join('').slice(0,150);if(!x)throw 0;
    const fig=el('figure');show('wiki',proj(el('div',{class:'two'},el('div',{},el('h2',{text:d.title}),el('p',{class:'big',style:'margin-top:.6em',text:x}),el('p',{class:'say',text:'資料來源：維基百科，請老師再確認。'})),fig)));photo('w:'+t,'',fig);say(x,'talk');$('bub').hidden=true}catch{say('這個我不會，也查不到。','oops')}}

/* ===== 口令 ===== */
let want='',lastRun='';
function step(d,key){if(mode==='deck'){if(d>0&&pi===pages.length-1){if(!key)say('這是最後一頁了。','oops');return}if(d<0&&!pi){if(!key)say('這是第一頁。','oops');return}showPage(pi+d);return true}
  if(mode==='ggb'&&d>0){ggbStep();return true}if(mode==='game'&&d>0&&game){game.next();return true}if(reveal&&d>0&&mode==='chart'){reveal();return true}return false}
const OPEN=/^(請|幫我|你|麻煩|可以|我們|我|來|現在|今天|要|想|上|教|講|看|再)*/;
const known=a=>!!route(fix(a),true);
function help(){show('help',proj(el('h2',{text:'可以跟利歐說'}),el('ul',{class:'pts',style:'columns:2;column-gap:2em;font-size:clamp(20px,1.9vw,28px)'},['今天上一下二之一','介紹畢氏定理','重點、再說一次','數學史、介紹高斯','圖片、找金字塔的圖片','圖表、最近的地震、現在的氣溫','開 GeoGebra（你自己示範）','教我指令、教我中點、下一課','示範一下二之二、下一步','畫 x^3、畫四次方、畫三角形','打開簡報、下一頁、第三頁','有哪些簡報、匯入檔案','開始互動、停止作答','發問，你覺得哪裡最難','出一題給大家','玩遊戲、再來一局、換一個遊戲','終極密碼、尋寶、搶答','倒數三分鐘、抽號碼','老師後台、回黑板','安靜、大聲一點、說慢一點','按空白鍵也能叫我','關閉麥克風'].map(t=>el('li',{text:t}))))),say('這些都可以說。','point')}
/* 回傳要做的事；peek 只看聽不聽得懂 */
function route(raw,peek){const t=flat(raw).replace(NAME,''),d=digits(t),c=t.replace(OPEN,'');let m;const u=()=>findUnit(raw);
  if(!t)return null;
  if(riddle&&want!=='ask'){if(/公布答案|看答案|揭曉|^答案(是什麼|呢)?$|不知道|猜不到|想不到|放棄/.test(t))return tellAns;if(!CMD.test(t))return()=>askAI(raw.replace(NAME,'').replace(/^[，,\s]+/,''))}
  if((mode==='voices'||mode==='links')&&(m=d.match(/^(?:打?開|選|要)?第?(\d+)(?:個|種|號)?$/)))return()=>mode==='voices'?useVoice(m[1]-1):open1(m[1]-1);
  if(/金鑰/.test(t))return()=>keyPage();
  if(L.on&&L.q&&L.q.a&&mode!=='game'&&/公布答案|看答案|答案是什麼/.test(t))return showAns;
  if(want!=='ask'&&(/notion|上課(的)?(網址|網頁|連結)|雲端(資料夾|硬碟)|教學網頁/i.test(t)||/^(打開|開啟|開)/.test(t)&&!/簡報|投影片|geogebra|檔案|互動|作答|麥克風|聲音|第.{1,3}份/i.test(t)&&u())){const x=u();return()=>{if(x){S.vol=x.v;save()}else if(volOf(t)){S.vol=volOf(t);save()}return links(x,(t.match(/作答|說明|口令|問claude|投影|教室|開課|雲端/i)||[])[0])}}
  if(isAsk(raw))return()=>askAI(raw.replace(NAME,'').replace(/^[，,\s]+/,''));
  /* 學指令：放在畫圖前面，「教我畫圓」是要教，不是只畫 */
  if(want!=='ask'&&mode!=='game'){if(/^(下一課|下一個指令|學下一個)$/.test(t)||mode==='ggb'&&li2>=0&&/^下一個$/.test(t))return()=>nextLesson(1);if(/^(上一課|上一個指令)$/.test(t))return()=>nextLesson(-1);if(/n次方|x\^n$/i.test(t.replace(/的/g,''))&&!/介紹/.test(t))return()=>ggb(LESSONS.find(l=>l.k==='n次方'));
    if(mode==='lessons'&&(m=d.match(/^第?(\d+)(?:個|課|條)?$/))&&LESSONS[m[1]-1])return()=>ggb(LESSONS[m[1]-1]);
    const x=findLesson(raw),how=/教我|教大家|教一下|教學|指令|語法|怎麼(畫|打|用|做|量)|如何/.test(t)&&!/數學史|歷史/.test(t),word=x&&x.c&&t.toLowerCase()===x.c.toLowerCase();
    if(x&&(how||mode==='lessons'||word||/^示範/.test(t)&&!u()&&!drawList(raw).some(e=>/[xy]/.test(e))))return()=>ggb(x);
    if(/指令|(教我|學習?)geogebra|geogebra(的)?(教學|學習|怎麼用)/i.test(t)&&!u())return lessonList}
  if(want!=='ask'){const l=drawList(raw);if(l.length&&(mode==='ggb'||/畫/.test(t)||mode!=='game'&&(/[xy]/.test(l[0])||/^[A-Z]\w*\s*(=\s*)?\(/.test(l[0]))))return()=>ggbDraw(l)}
  if(mode==='ggb'){if(/擦掉|清空|清除|重來/.test(t))return()=>{plots=[];if(NOG)plotDraw();if(G){G.newConstruction();made=[]}say('擦掉了。')}}
  if(/geogebra/i.test(t)&&(/(讓|給|換)?我(自己|來)*(示範|操作|畫)|自己|空白/.test(t)||!/示範|指令|畫|操作|教|學/.test(t))){const x=u();return()=>ggb(x||U,true)}
  if(want==='ask'&&!peek){want='';return()=>live({t:raw,o:null})}
  if(want==='unit'){const x=u();if(x)return()=>{want='';intro(x)}}
  /* 畫面和聲音 */
  if(/(關閉|關掉|關上|關|停用|收起)(你的)?麥克風|麥克風(關閉|關掉|關上|關)|(不要|別|不用)(再)?(偷)?聽了?$|停止(聆聽|收音)/.test(t))return micOff;
  if(/(打開|開啟|開)(你的)?麥克風|麥克風(打開|開啟|開)|開始聽/.test(t))return()=>{if(!SR)return say('這個瀏覽器不能聽，請用 Edge。','oops');cue()};
  if(/^(安靜|停|停止|不要說了|閉嘴|噓)$/.test(c))return()=>{stopTalk();$('bub').hidden=true};
  if(/靜音|不要出聲/.test(t))return()=>{stopTalk();S.voice=false;save();say('好，我不出聲。')};if(/^(出聲|說話|開聲音)/.test(c))return()=>{S.voice=true;save();say('好，我會說出來。')};
  if(/大聲/.test(t))return()=>{S.loud=Math.min(1,S.loud+.25);S.voice=true;save();say(S.loud===1?'這是最大聲了，再大要調電腦。':'好，大聲一點。')};if(/小聲/.test(t))return()=>{S.loud=Math.max(.25,S.loud-.25);save();say('好，小聲一點。')};
  if(/慢一?點|太快/.test(t))return()=>{S.rate=Math.max(.6,S.rate-.15);save();say('好，我說慢一點。')};if(/快一?點|太慢/.test(t))return()=>{S.rate=Math.min(1.5,S.rate+.15);save();say('好，我說快一點。')};
  if(/(換|選|改|挑|試).*聲音|聲音(模板|樣板|種類)|(哪些|幾種)聲音/.test(t))return voices;
  if(/再說一(次|遍)|重複/.test(t))return()=>{const s=lastSay;say(s||'還沒說過話。')};
  if(/回(到)?(黑板|首頁|主畫面)|收起來|關掉|結束(簡報|遊戲)|不玩了/.test(t))return()=>{game=null;reveal=null;now();home();say('好。')};
  if(/全螢幕/.test(t))return()=>say('全螢幕要按鍵盤的 F11，瀏覽器不讓我用說的。','point');
  if(/你會什麼|能做什麼|可以說什麼|口令/.test(t))return help;
  if(/你好|哈囉|早安|午安/.test(t)&&t.length<7)return()=>say('大家好，我是利歐。','cheer');if(/你是誰|自我介紹/.test(t))return()=>say('我是利歐，陪大家上數學課的小狗，是電腦程式喔。','cheer');
  if(/上課(了|囉|啦)?$/.test(t)&&t.length<7)return()=>say('上課囉。','cheer');if(/下課(了|囉|啦)?$/.test(t))return()=>say('下課囉，大家辛苦了。','cheer');
  /* 遊戲 */
  if(/再來?一?(局|次|盤)$|再玩一次|重玩/.test(t)&&(game||lastGame))return()=>{if(game&&game.again&&mode==='game')game.again();else play(lastGame)};
  if(/換(一?個|種)?遊戲/.test(t))return()=>{const a=['quiz','bomb','treasure'];play(a[(a.indexOf(lastGame)+1)%3])};
  const gk=/終極密碼|猜數字/.test(t)?'bomb':/尋寶|挖寶/.test(t)?'treasure':/搶答/.test(t)?'quiz':/玩.*遊戲|^遊戲$/.test(t)?'any':'';if(gk){const x=u();return()=>{if(x)setU(x);play(gk==='any'?'':gk)}}
  if(game&&mode==='game'){if(game.hear(raw,true))return()=>game.hear(raw);if(opt(raw)>=0||/^\d+$/.test(d))return()=>{};if(/幾分|誰贏|比分/.test(t))return()=>say(game.score?game.score():winner())}
  /* 作答 */
  if(/停止(作答|互動|投票|回答)|時間到收/.test(t))return closeLive;if(/結束(互動|作答|投票)/.test(t))return endLive;
  if(m=raw.match(/(?:發問|問大家|問同學|問全班)[，,：:\s]*(.{2,})/))return()=>{const p=m[1].split(/選項(?:是|有)?[：:，,\s]*/),o=p[1]?p[1].split(/[，,、\s]+|還是|或是?/).map(x=>x.trim()).filter(Boolean).slice(0,6):null;live({t:p[0].replace(/[，,\s]+$/,''),o:o&&o.length>1?o:null})};
  if(/^(發問|問大家|問同學|問全班)$/.test(c))return()=>{want='ask';waitFor(15000);say('好，請說題目。','listen')};
  if(/出(一|1)?個?題(目)?給|出(一|1)個?題|考考?大家|出題/.test(t))return()=>{const a=(U||UNITS.find(x=>x.v===S.vol)).q,q=pick(a.filter(x=>x!==route.q));route.q=q;live({t:q.a,o:shuffle(q.o),a:q.o[q.r],w:q.w})};
  if(/老師後台|後台|看(每|哪)(一|幾)?(位|個)?(學生|同學)|誰(還)?沒(有)?(交|回答)/.test(t))return teach;
  if(/qr|二維碼|掃碼|開始(互動|作答|投票|回答)|學生作答/i.test(t))return()=>L.on&&L.q&&/qr|二維|掃碼/i.test(t)?drawLive():live();
  if(/文字雲|統計$|看結果|大家的(答案|想法)|投票結果/.test(t)&&L.on&&L.q)return()=>{drawLive();say(`現在收到 ${L.n} 份。`)};
  /* 簡報 */
  if(/匯入|上傳|選檔案|加入檔案|開檔案/.test(t))return()=>dropBox('把檔案拖進來，或點這裡選。');if(/(有)?哪些(簡報|檔案)|簡報清單/.test(t))return listDecks;
  if(/(打開|開啟|開|播放|顯示|回到|看)(第.{1,3}[份個])?.*(簡報|投影片)|^簡報$|^打開(?!geogebra)/i.test(t))return()=>deck(t.replace(/打開|開啟|簡報/g,''));
  if(m=d.match(/第(\d+)[頁張](?!統計)/))return()=>pages.length?(+m[1]>pages.length?say(`只有 ${pages.length} 頁。`,'oops'):showPage(m[1]-1)):deck();if(/最後一[頁張]/.test(t)&&pages.length)return()=>showPage(pages.length-1);
  if(/下一?[頁張]|翻頁/.test(t))return()=>mode==='deck'?step(1):pages.length?showPage(pi):deck();if(/上一?[頁張]|前一頁/.test(t))return()=>mode==='deck'?step(-1):pages.length?showPage(pi):deck();
  /* 下一步、答案 */
  if(/下一?(步|題|個)$|^繼續$/.test(t))return()=>{if(!step(1))say('現在沒有下一步。','oops')};
  if(/答案|公布|揭曉/.test(t)&&t.length<9)return()=>{if(mode==='game'&&game?.answer)game.answer();else if(mode==='live')closeLive();else if(reveal)reveal();else say('現在沒有題目。','oops')};
  /* 工具 */
  if(/小黑板/.test(t)&&window.BB){if(/擦|清/.test(t))return()=>{BB.clear();say('擦乾淨了。')};const v=!/關|收|不用/.test(t);return()=>{BB.show(v);say(v?'小黑板打開了。':'小黑板收起來了。')}}
  if(/倒數|計時|(分鐘|秒)(討論|作答|思考|休息)?$/.test(t)){if(/停|取消/.test(t))return()=>{clock(0);say('停了。')};const n=secs(t);return()=>n?(say('開始。'),clock(n)):(waitFor(9000),say('要多久？可以說「倒數三分鐘」。','listen'))}
  if(m=d.match(/抽(\d+)?(?:個)?(?:號|人|籤|座號|同學|學生)/))return()=>{const n=Math.min(10,+m[1]||1),out=[];while(out.length<n){if(!bag.length)bag=shuffle(Array.from({length:S.size||28},(_,i)=>i+1));out.push(bag.pop())}say(out.join('、')+' 號。','cheer')};if(m=d.match(/(?:全班|班上|我們班).*?(\d+)(?:個)?人/))return()=>{S.size=+m[1];bag=[];save();say(`好，全班 ${m[1]} 人。`)};
  /* 圖片 */
  if(m=raw.match(/(?:找|看|顯示|搜尋|給我看?|想看)?\s*(.{1,20}?)的?(?:圖片|照片|相片)/)){const k=flat(m[1]).replace(OPEN,'').replace(/^(找|一張|一些)+/,'').replace(/(真實|相關|的)+$/,'');if(k&&!/^(真實|生活|相關|這個單元|單元|一)$/.test(k))return()=>{const own=Object.keys(IMG).find(i=>k.length>1&&IMG[i][1].includes(k));picture(own||'?'+k)};return()=>picture()}if(/圖片|照片|生活中|生活例子/.test(t))return()=>picture();
  /* 圖表和時事 */
  if(/地震/.test(t))return quakes;if(/氣溫|溫度|天氣/.test(t))return temps;if(/新生兒|出生|嬰兒/.test(t))return()=>chart('birth');if(/高樓/.test(t))return()=>chart('tower');if(/發票/.test(t))return()=>chart('invoice');if(/麥粒圖/.test(t))return()=>chart('grain');
  if(/時事|新聞|最近發生/.test(t))return()=>AI?askAI(`找一則最近的新聞或時事，和「${U?U.t:'數學'}」有關，說明它用到什麼數學，並出一個小問題。原話：${raw}`,true):U&&U.c&&CHART[U.c].k==='live'?chart(U.c):U&&U.c==='birth'?chart('birth'):quakes();
  if(/圖表|統計圖|數據|真實資料/.test(t)&&!/單元|介紹/.test(t))return()=>chart(U?.c||'birth');
  /* GeoGebra */
  if(/geogebra|指令|示範|畫(給|出來|一次)|操作/i.test(t)){const x=u();return()=>ggb(x||U)}
  /* 數學史 */
  if(/數學史|歷史|由來|故事|誰發明/.test(t)){const x=u(),h=findHist(t);return()=>{if(x&&!h)setU(x);hist(h||(x||U)?.h)}}
  const h=findHist(t);if(h&&!(u()&&u().t.length>2&&t.includes(u().t)))return()=>hist(h);
  if(/重點|整理/.test(t)&&U&&!u())return()=>{intro();say(U.p.join('。')+'。')};
  if(/^(介紹|說明)?(這個|今天的?)?(單元|介紹)?$/.test(c)&&/介紹|單元/.test(t))return()=>intro();
  const x=u();if(x)return()=>intro(x);
  if(want!=='ask'){const l=findLesson(raw);if(l&&/介紹|說明|什麼是/.test(t))return()=>ggb(l)}
  if(volOf(t)&&t.length<8)return()=>{S.vol=volOf(t);save();listUnits()};
  return null}
function run(raw){asked=false;raw=fix(raw);lastRun=raw;awake=Date.now()+9000;after=9000;stopTalk();const f=route(raw);if(f){Promise.resolve(f()).catch(e=>{console.warn(e);say('出了一點問題，再說一次。','oops')});return}
  const q=raw.replace(NAME,'').replace(/^[，,\s]+/,'');if(CAN())return askAI(q);const m=flat(q).match(/^(?:請|幫我|再)*(?:介紹|說明|解釋|什麼是|查一?下?|告訴我)(?:一下)?(.{2,16})$/)||flat(q).match(/^(.{2,12})(?:是什麼|是誰|的意思)$/);if(m)return wiki(m[1]);
  waitFor(9000);say(`我聽到「${q.slice(0,24)}」，這個我不會。說「你會什麼」可以看清單。`,'oops','這個我不會，再說一次好嗎？')}

/* ===== 學生手機 ===== */
function student(){document.body.classList.add('page');const B=$('stu');B.hidden=false;let no=store('no')||'',cur='',mine='',sel='',S0='';const dev=store('dev')||(()=>{const d=Math.random().toString(36).slice(2,12);store('dev',d);return d})();
  const name=m=>{const i=el('input',{inputMode:'numeric',value:no,'aria-label':'座號'});B.replaceChildren(el('h2',{text:'數學課'}),el('form',{style:'display:grid;gap:14px',onsubmit:e=>{e.preventDefault();const n=+i.value;if(!(n>=1&&n<=99&&n%1===0))return name('請輸入 1 到 99 的座號。');no=n;store('no',n);wait('等老師出題。');follow()}},el('label',{text:'你的座號'}),i,el('button',{class:'send',text:'加入'})),el('p',{class:'r',text:m||''}),el('p',{class:'soft'},el('small',{text:'投影的畫面不會出現座號，老師看得到。'})))};
  const wait=t=>B.replaceChildren(el('p',{class:'soft',text:no+' 號'}),el('h2',{text:t}));
  function draw(q,rev){const note=el('p',{class:mine?'x':'',text:mine?`已送出：${mine}`:''}),send=async v=>{v=String(v||'').trim().slice(0,100);if(!v){note.textContent='先寫下你的答案。';return}note.textContent='送出中…';const id=cur,r=await call({a:'ans',c:ROOM,s:S0,q:id,no:+no,id:dev,v},4);if(id!==cur)return;if(r.ok){mine=v;note.className='x';note.textContent=`已送出：${v}。停止作答前都可以改。`}else{note.className='r';note.textContent=r.err==='closed'?'已經停止作答了。':'沒有送出，請再按一次。'}};
    const k=[el('p',{class:'soft',text:no+' 號'}),el('h2',{text:q.t})];if(rev)k.push(el('p',{text:mine?`你的答案：${mine}`:'停止作答了。'}),el('p',{class:'soft',text:'看黑板，聽老師說。'}));
    else if(q.o)k.push(...q.o.map(o=>el('button',{text:o,'aria-pressed':String(mine===o),onclick:e=>{B.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===e.currentTarget));send(o)}})),note);
    else{const a=el('textarea',{maxLength:100,value:sel,'aria-label':'你的答案',oninput:e=>sel=e.target.value,placeholder:'可以寫一句話，或幾個詞'});k.push(a,el('button',{class:'send',text:'送出',onclick:()=>send(a.value)}),note)}B.replaceChildren(...k)}
  let sig='';async function follow(){if(!document.hidden||!cur){const r=await call({a:'state',c:ROOM});if(!r.err){const q=/^§/.test(r.text||'')?unpack(r.text):null,n=JSON.stringify([r.q,r.rev,r.s,r.text]);S0=r.s;if(n!==sig){sig=n;if(r.q!==cur){cur=r.q;mine='';sel=''}if(!r.s)wait('還沒開始，等老師一下。');else if(!q)wait('看黑板，聽老師說。');else draw(q,r.rev)}}}setTimeout(follow,2500+Math.random()*1500)}
  LIVE?name():B.append(el('h2',{text:'老師還沒開放作答。'}))}

/* ===== 老師後台：每位學生的作答 ===== */
function teacher(){document.body.classList.add('page');const B=$('tea');B.hidden=false;let key=kept('leoKey')||'',size=store('size')||28,last=null;
  const form=m=>{const i=el('input',{type:'password',autocomplete:'current-password','aria-label':'密碼'});B.replaceChildren(el('h2',{text:'每位學生的作答'}),el('p',{text:'這一頁有座號，不要投影出來。'}),el('form',{style:'display:flex;gap:10px;flex-wrap:wrap',onsubmit:e=>{e.preventDefault();key=i.value.trim();loop()}},i,el('button',{class:'send',text:'看作答'})),el('p',{class:'r',text:m||''}))};
  const cls=x=>x.ok==='對'?'yes':x.ok==='錯'?'no':'',title=t=>{const q=/^§/.test(t||'')?unpack(t):null;return q?q.t:t||''};
  function draw(r){last=r;const nw=r.rows.filter(x=>x.q===r.q).sort((a,b)=>a.no-b.no),nos=new Set(nw.map(x=>x.no)),miss=[];for(let k=1;k<=size;k++)if(!nos.has(k))miss.push(k);const qs=[...new Map(r.rows.map(x=>[x.q,x.text]))],all=[...new Set(r.rows.map(x=>x.no))].sort((a,b)=>a-b),ok=nw.filter(x=>x.ok==='對').length;
    $('tb').replaceChildren(...(r.s&&/^6-\d/.test(r.q)?[el('h2',{text:title(r.text)}),el('p',{text:`${nos.size} 人已作答${nw.some(x=>x.ok)?`，${ok} 人答對`:''}。${miss.length?'還沒作答：'+miss.join('、'):'全班都作答了。'}`}),el('div',{id:'tiles'},nw.map(x=>el('div',{},el('b',{text:x.no}),el('span',{class:cls(x),text:x.v}))))]:[el('h2',{text:'現在沒有題目'})]),
      ...(all.length?[el('h2',{text:'這堂課的全部作答'}),el('div',{class:'scroll'},el('table',{},el('tr',{},el('th',{text:'座號'}),qs.map(([q,t])=>el('th',{text:title(t).slice(0,30)}))),all.map(n=>el('tr',{},el('th',{text:n}),qs.map(([q])=>{const x=r.rows.filter(x=>x.no===n&&x.q===q);return el('td',{class:x[0]?cls(x.at(-1)):'',text:x.map(y=>y.v).join('／')})}))))),el('button',{class:'send',style:'justify-self:start',text:'下載成 CSV',onclick:()=>{const c=v=>'"'+String(v??'').replace(/"/g,'""').replace(/^[=+@-]/,"'$&")+'"',t=[['座號',...qs.map(q=>title(q[1]))],...all.map(n=>[n,...qs.map(([q])=>r.rows.filter(x=>x.no===n&&x.q===q).map(x=>x.v+(x.ok?`（${x.ok}）`:'')).join('／'))])].map(a=>a.map(c).join(',')).join('\r\n');el('a',{href:URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv'})),download:`作答_${(r.s||'').replace(/[^\d\u4e00-\u9fff]+/g,'_')||'課堂'}.csv`}).click()}})]:[]))}
  let on=false;async function loop(){const r=await call({a:'full',key},3);if(r.err==='key'){on=false;form(key?'密碼不對。':'');return}if(!$('tb')){const i=el('input',{inputMode:'numeric',value:size,style:'width:80px','aria-label':'全班人數',oninput:e=>{size=Math.min(99,+e.target.value||0);store('size',size);if(last)draw(last)}});B.replaceChildren(el('p',{},'全班 ',i,' 人　',el('span',{class:'soft',text:'不要投影這一頁'}),el('span',{id:'net',class:'r'})),el('div',{id:'tb',style:'display:grid;gap:16px'}))}
    $('net').textContent=r.err?'　連線中斷，重試中':'';if(!r.err){kept('leoKey',key);draw(r)}setTimeout(loop,3000)}
  LIVE?key?loop():form():form('要從網站打開才看得到。')}

/* 網站更新後，瀏覽器可能還留著舊的頁面：開啟時看一下有沒有新版，有就換過去 */
if(!ART&&location.protocol==='https:'){const mine=+(document.querySelector('script[src*="app.js?v="]')?.src.match(/v=(\d+)/)||[])[1]||0;if(mine)fetch(location.pathname+'?t='+Date.now(),{cache:'no-store'}).then(r=>r.text()).then(h=>{const n=+(h.match(/app\.js\?v=(\d+)/)||[])[1]||0;if(n>mine&&kept('leoVer')!==n){kept('leoVer',n);location.replace(location.pathname+'?v='+n+HASH)}}).catch(()=>{})}
if(!STU&&!TEA&&!NOG&&(location.protocol==='https:'||window.LEO_PRE||ONE))setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>loadG().catch(()=>{})),ONE?300:2500);
if(STU)student();else if(TEA)teacher();else{now();home();if(HASH==='#g')ggb(null,true);if(HASH==='#k')keyPage();if(!ART&&/^#q./.test(HASH))try{const q=JSON.parse(decodeURIComponent(HASH.slice(2)));if(typeof q.t==='string'){history.replaceState(null,'',location.pathname);live({t:q.t.slice(0,120),o:Array.isArray(q.o)?q.o.map(x=>String(x).slice(0,60)).slice(0,6):null,a:q.a?String(q.a):undefined,w:q.w?String(q.w):undefined})}}catch{}if(store('mic')&&SR)hear();ears();if(SR&&store('mic')&&navigator.userActivation&&!navigator.userActivation.hasBeenActive){mute=true;ears()}}
window.LEO={run,heard,S,L,get mode(){return mode},get U(){return U},get game(){return game},get pages(){return pages},findUnit,route,take,get last(){return lastSay},get G(){return G},get awake(){return awake},get rec(){return rec},guess,heard,echo};
}
/* 小黑板：學生可以在上面算。只留在這台機器上，不會送出去 */
(()=>{if(/^#t/.test(location.hash)||window.BB)return;
const C=['#f6f3e6','#ffd95e','#8fd6f5','#ff9d8a'],N=['白','黃','藍','紅'];
const st=document.createElement('style');st.textContent=`
#bbo{font:inherit;font-size:20px}#bbo.fx{position:fixed;left:20px;top:12px;z-index:6;min-height:44px;padding:4px 16px;border:2px solid #f6f3e6;border-radius:4px;background:#8a5a33;color:#fff;font-weight:700;cursor:pointer}#bbo.in{display:block;position:static;margin:12px auto 0 18px}
#room:has(~#bbo.fx) #now{left:140px}
#bb{position:fixed;z-index:60;display:flex;flex-direction:column;background:#19362e;border:0 solid #8a5a33;color:#f6f3e6;font-size:18px}
#bb[hidden]{display:none}#bb.dn{left:0;right:0;bottom:0;height:var(--bh);border-top-width:8px}#bb.sd{top:0;bottom:0;right:0;width:var(--bw);border-left-width:8px}#bb.sd.lf{right:auto;left:0;border-left-width:0;border-right-width:8px}
#bbt{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 10px;background:#8a5a33}
#bbt button{font:inherit;min-height:44px;min-width:44px;padding:2px 12px;margin:0;border:2px solid transparent;border-radius:4px;background:none;color:#fff;cursor:pointer;flex:0 0 auto!important;width:auto}
#bbt button:hover{background:#ffffff26}#bbt button[aria-pressed=true]{border-color:#fff;background:#ffffff33}#bbt button:focus-visible{outline:3px solid #ffd95e;outline-offset:1px}
#bbt .c{padding:0;display:grid;place-items:center}#bbt .c i{width:24px;height:24px;border-radius:50%;border:2px solid #0b1f17}#bbt .sp{flex:1}
#bbw{position:relative;flex:1;min-height:0;touch-action:none;cursor:crosshair;overscroll-behavior:contain;user-select:none;-webkit-user-select:none}#bbw canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
#bbw.g{background-image:linear-gradient(#ffffff1c 1px,transparent 1px),linear-gradient(90deg,#ffffff1c 1px,transparent 1px);background-size:32px 32px}
/* 其他東西讓位：右邊空 --br、左邊空 --bl、下面空 --bd，什麼都不會被蓋住 */
body.bbon{margin-right:var(--br)!important;margin-left:var(--bl)!important;padding-bottom:var(--bd)!important}
body.bbon #room{right:var(--br);left:var(--bl);bottom:var(--bd)}body.bbon #gg{right:var(--br);left:var(--bl);padding-right:150px}body.bbon.gg #clock{right:calc(var(--br) + 14px)}
body.bbon:not(.stu):not(.play) main,body.bbon #ledge{padding-right:170px}body.bbon>#pet{right:calc(var(--br) + 34px);bottom:calc(var(--bd) + 6px);width:96px}body.bbdn.stu>#pet{display:none!important}body.bbon .pop{z-index:61}
body.bbon svg#board{height:auto!important;max-height:calc(100vh - 170px - var(--bd))!important;margin:auto}body.bbon #board{height:calc(100vh - 250px - var(--bd));min-height:220px}
body.bbn:not(.stu):not(.play) header{justify-content:flex-start;padding-block:4px;gap:2px 12px}body.bbn header h1{margin-right:auto}body.bbn header nav{order:3;flex:1 1 100%}body.bbn header nav button{min-height:40px;padding:2px 9px}body.bbn main{grid-template-columns:minmax(0,1fr)!important}body.bbn #board{height:auto;max-height:none;min-height:0;overflow:visible}body.bbn #board svg.fig2,body.bbn #board .nl{max-height:34vh}
body.bbon figure img,body.bbon #deck canvas,body.bbon #deck img{max-height:calc(100vh - 250px - var(--bd))}
body.bbn #view{right:28px;bottom:150px}body.bbn #room #pet{width:88px}body.bbn #room #ear{font-size:14px}body.bbn #room .cap{left:16px;right:120px;bottom:72px;font-size:20px}body.bbn #room #line{right:auto;left:16px;width:calc(100% - 140px);font-size:20px}body.bbn #room .two,body.bbn #room .join,body.bbn #room .opts{grid-template-columns:minmax(0,1fr)}
body.bbdn #bbt [data-a=side]{display:none}
@media(max-width:700px){#bbt{gap:2px;padding:4px 6px}#bbt button{padding:2px 8px;font-size:17px}#bbt .sp{display:none}}`;
document.head.append(st);
const o=document.createElement('button');o.id='bbo';o.type='button';o.textContent='小黑板';o.setAttribute('aria-expanded','false');
const f=document.querySelector('header #full'),ck=document.getElementById('check'),side=/^#[sp]/.test(location.hash)||!f;if(!side)f.before(o);else if(ck)ck.parentNode.append(o);else if(side&&/^#s/.test(location.hash)){o.className='in';document.body.prepend(o)}else{o.className='fx';document.body.append(o)}
const p=document.createElement('section');p.id='bb';p.hidden=true;p.setAttribute('aria-label','小黑板');
p.innerHTML=`<div id="bbt" role="toolbar" aria-label="小黑板工具">${C.map((c,i)=>`<button type="button" class="c" data-c="${i}" aria-label="${N[i]}色粉筆" aria-pressed="${!i}"><i style="background:${c}"></i></button>`).join('')}<button type="button" data-a="era" aria-pressed="false">板擦</button><button type="button" data-a="undo">復原</button><button type="button" data-a="clr">清空</button><button type="button" data-a="grid" aria-pressed="false">格線</button><span class="sp"></span><button type="button" data-a="side">換邊</button><button type="button" data-a="big">放大</button><button type="button" data-a="x">關閉</button></div><div id="bbw"><canvas></canvas></div>`;
document.body.append(p);
const w=p.querySelector('#bbw'),cv=p.querySelector('canvas'),g=cv.getContext('2d'),B=a=>p.querySelector(`[data-a="${a}"]`);
let L=[],bin=null,cur=null,pid=null,col=0,era=false,pen=false;
const line=s=>{g.globalCompositeOperation=s.e?'destination-out':'source-over';g.strokeStyle=g.fillStyle=s.e?'#000':C[s.c];g.lineWidth=s.e?34:3.4;g.lineCap=g.lineJoin='round';const q=s.p;g.beginPath();if(q.length<2){g.arc(q[0][0],q[0][1],g.lineWidth/2,0,7);g.fill();return}
  g.moveTo(q[0][0],q[0][1]);for(let i=1;i<q.length-1;i++)g.quadraticCurveTo(q[i][0],q[i][1],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2);g.lineTo(q.at(-1)[0],q.at(-1)[1]);g.stroke()};
const draw=()=>{const r=w.getBoundingClientRect(),d=Math.min(3,window.devicePixelRatio||1),W=Math.round(r.width*d),H=Math.round(r.height*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,r.width,r.height);L.forEach(line);if(cur)line(cur)};
let raf=0;const soon=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};
const at=e=>{const r=w.getBoundingClientRect();return[Math.round((e.clientX-r.left)*10)/10,Math.round((e.clientY-r.top)*10)/10]};
w.addEventListener('pointerdown',e=>{if(e.pointerType==='pen')pen=true;if(pid!==null||e.button>0||pen&&e.pointerType==='touch')return;e.preventDefault();pid=e.pointerId;try{w.setPointerCapture(pid)}catch{}cur={c:col,e:era,p:[at(e)]};soon()});
w.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!cur)return;e.preventDefault();for(const z of e.getCoalescedEvents?.()||[])cur.p.push(at(z));cur.p.push(at(e));soon()});
const up=e=>{if(e.pointerId!==pid)return;if(cur){L.push(cur);bin=null}cur=null;pid=null;soon()};w.addEventListener('pointerup',up);w.addEventListener('pointercancel',up);
const tool=()=>{p.querySelectorAll('.c').forEach((b,i)=>b.setAttribute('aria-pressed',!era&&i===col));B('era').setAttribute('aria-pressed',era)};
/* 分割畫面：寬的放旁邊，窄的放下面；放大也只是分多一點 */
let bg=false,left=false;const root=document.documentElement;
const lay=()=>{const v=!p.hidden,W=innerWidth,H=innerHeight,sd=W>=1000&&W>H,w=sd?Math.round(Math.min(W*(bg?.56:.4),W-460)):0,h=sd?0:Math.round(H*(bg?.64:.46)),on=v?1:0;
  p.className=sd?'sd'+(left?' lf':''):'dn';for(const[k,n]of[['bw',w],['bh',h],['br',left?0:w*on],['bl',left?w*on:0],['bd',h*on]])root.style.setProperty('--'+k,n+'px');
  const b=document.body.classList;b.toggle('bbon',v);b.toggle('bbdn',v&&!sd);b.toggle('bbn',v&&(W-w<900));B('big').textContent=bg?'縮小':'放大'};
const fit=()=>{lay();const z=document.getElementById('pet');if(z&&z.style.left){z.style.cssText='';z.classList.remove('flip','top')}
  dispatchEvent(new Event('bbfit'));dispatchEvent(new Event('resize'));soon()};
const show=v=>{const was=!p.hidden;p.hidden=!v;o.setAttribute('aria-expanded',v);if(!v)bg=false;if(v!==was)fit();if(!v){if(was)o.focus({preventScroll:true});return}
  aim()};
/* 手機：把題目捲到上面，看得到再算 */
const aim=()=>{if(document.body.classList.contains('bbdn')){const q=[...document.querySelectorAll('#count2,#board,#ask')].find(e=>e.offsetHeight>4&&e.textContent.trim());if(q){const t=q.getBoundingClientRect(),e=(ck&&ck.offsetHeight?ck:q).getBoundingClientRect(),free=innerHeight-p.offsetHeight;if(e.bottom>free||t.top<0)scrollBy(0,Math.min(t.top-10,Math.max(e.bottom-free+10,t.top<0?t.top-10:0)))}}};
addEventListener('resize',lay);
const clear=()=>{if(L.length){bin=L;L=[]}soon()};
o.onclick=()=>show(p.hidden);
p.querySelector('#bbt').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){col=+b.dataset.c;era=false;tool();return}const a=b.dataset.a;
  if(a==='era'){era=!era;tool()}else if(a==='undo'){if(!L.length&&bin){L=bin;bin=null}else L.pop();soon()}else if(a==='clr')clear();else if(a==='grid')b.setAttribute('aria-pressed',w.classList.toggle('g'));else if(a==='side'){left=!left;fit()}else if(a==='big'){bg=!bg;fit()}else show(false)};
p.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')show(false)});p.addEventListener('pointerdown',e=>e.stopPropagation());
new ResizeObserver(()=>{if(!p.hidden)soon()}).observe(w);
window.BB={show,aim,get box(){const r=p.getBoundingClientRect();return p.hidden?null:r},get area(){const c=getComputedStyle(root),n=k=>parseFloat(c.getPropertyValue(k))||0;return[n('--bl'),innerWidth-n('--br'),innerHeight-n('--bd')]},clear,get open(){return !p.hidden},get n(){return L.length},undo:()=>B('undo').click()};
})();
