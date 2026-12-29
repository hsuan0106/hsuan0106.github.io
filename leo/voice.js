/* 讓 GeoGebra 裡的利歐聽得到、說得出來。由「我的最愛」按鈕載入，只在 geogebra.org 的「利歐的指令教室」執行。
   聽到的話放進「跟利歐說」那一格；利歐的泡泡寫什麼就念什麼。 */
(()=>{'use strict';
if(window.LEOV){window.LEOV.toggle();return}
const zh=()=>{const k=v=>(/TW/i.test(v.lang)?4:/CN/i.test(v.lang)?1:0)+(/natural|online|neural/i.test(v.name)?3:/google/i.test(v.name)?2:0);return(window.speechSynthesis?.getVoices()||[]).filter(v=>/^zh/i.test(v.lang)&&!/HK|yue/i.test(v.lang)).sort((a,b)=>k(b)-k(a))};window.speechSynthesis?.getVoices();
const sup={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'負','ⁿ':'n','ᵐ':'m'};
const spoken=s=>s.replace(/[⁰¹²³⁴-⁹⁻ⁿᵐ]+/g,m=>{const t=[...m].map(c=>sup[c]||'').join('');return t==='2'?'平方':t+'次方'}).replace(/(\d+)\s*\/\s*(\d+)/g,'$2分之$1').replace(/(\d|\)|[a-z])\s*−/g,'$1減').replace(/−/g,'負').replace(/＋/g,'加').replace(/＝/g,'等於').replace(/×/g,'乘').replace(/÷/g,'除以').replace(/√/g,'根號').replace(/＞/g,'大於').replace(/＜/g,'小於').replace(/≥/g,'大於等於').replace(/≤/g,'小於等於').replace(/∠/g,'角').replace(/°/g,'度').replace(/[｜|]/g,'').replace(/\(\s*([^(),]+),\s*([^(),]+)\)/g,'$1，$2').replace(/[「」《》]/g,'');
const NAME=/[利里力李莉立麗理禮黎離裡裏栗璃俐粒]\s*[歐毆鷗奧偶嘔]|樂高|\b(?:leo|lego|rio|lio|li ?o|leto|lyo)\b|^\s*(?:嘿|嗨|欸|喂)?[，,\s]*(?:理由|里由|雷歐|淚歐|旅歐|綠歐|溜歐|劉歐|小狗)/i;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let G=null,rec=null,talking=false,awake=0,asked=false,last='',read='',seen='',seenAt=0,busyTill=0,hush=0,bad='',held=[],pendingSay='',showT=0;
const POSES=/^leo(Idle|Talk|Point|Cheer|Oops|Think)$/;
/* 利歐左邊的一小張紙：看得到牠有沒有在聽、聽到什麼 */
const box=document.createElement('div');box.id='leo-voice';box.setAttribute('role','button');box.tabIndex=-1;box.title='點一下就開始說';
box.style.cssText='position:fixed;right:232px;bottom:12px;z-index:9999;max-width:min(420px,40vw);padding:5px 12px;background:#fbe89c;color:#2b2b2b;font:17px/1.5 "Noto Sans TC","Microsoft JhengHei",sans-serif;cursor:pointer;user-select:none';document.body.append(box);
const note=(t,ms=0)=>{box.textContent=t;clearTimeout(showT);showT=ms?setTimeout(()=>{showT=0;status()},ms):0};
function status(){if(showT)return;const t=bad||(!SR?'這個瀏覽器不能聽，請用 Edge 或 Chrome':!rec?'麥克風關著，點這裡打開':pendingSay?'點這裡一下，我才能出聲':talking?'要插話就點這裡，或按空白鍵':Date.now()<awake?'請說':'叫「利歐」，或按空白鍵');if(box.textContent!==t)box.textContent=t}
/* ===== 說 ===== */
const wide=t=>{let k=0;for(const c of t)k+=c.charCodeAt(0)>255?2:1.1;return k};
/* 泡泡為了排版會把一句話切成好幾行，先接回去；指令、選項和清單不念 */
function aloud(t){const L=t.split('\n'),out=[];let cur='';L.forEach((l,i)=>{cur+=l;const n=L[i+1];if(n!==undefined&&wide(l)>=31&&!/^(・|\d+\. |\d-\d )/.test(n)&&!/[。？！]$/.test(l))return;out.push(cur);cur=''});
  return out.filter(l=>/[\u4e00-\u9fff]/.test(l)&&!/^\d+\. |^\d-\d |　.*　|看我打：$|按 Enter|^打 1 到|hsuan0106/.test(l)).map(l=>l.replace(/^・/,'').replace(/打「/g,'說「').replace(/這樣打：$/,'這樣說。')).map(l=>/[。？！]$/.test(l)?l:l+'。').join('')}
function quiet(){hush++;talking=false;pendingSay='';try{speechSynthesis.cancel()}catch{}gate()}
function rest(id){if(id!==hush)return;talking=false;asked=false;awake=Date.now()+9000;gate();status()}
function speak(t,plan=0){if(!t||!window.speechSynthesis)return;const id=++hush,parts=spoken(t).match(/[^。！？!?]+[。！？!?]*/g)||[];if(!parts.length)return;talking=true;gate();status();
  const v=plan?zh().find(v=>v.localService):zh()[0];let begun=false,done=false;const fail=()=>{if(id!==hush||done)return;done=true;plan?rest(id):speak(t,1)};
  held=parts.map((p,i)=>{const u=new SpeechSynthesisUtterance(p);u.lang=v?v.lang:'zh-TW';if(v)u.voice=v;u.onstart=()=>{begun=true};u.onend=()=>{if(i===parts.length-1)setTimeout(()=>rest(id),350)};
    u.onerror=e=>{if(e.error==='not-allowed'){if(id===hush){hush++;talking=false;pendingSay=t;gate();status()}}else if(!/cancel|interrupt/.test(e.error||''))fail()};return u});
  const go=()=>{if(id!==hush)return;held.forEach(u=>speechSynthesis.speak(u));setTimeout(()=>{if(!begun)fail()},3500);setTimeout(()=>rest(id),5000+t.length*450)};
  if(speechSynthesis.speaking||speechSynthesis.pending){speechSynthesis.cancel();setTimeout(go,150)}else go()}
/* 看泡泡：字停下來半秒沒再變，就念出來（示範時指令是一個字一個字打的） */
function watch(){let t='';try{G=window.ggbApplet||G;t=G.getValueString('bubble')}catch{return}
  if(t!==seen){seen=t;seenAt=Date.now();return}
  if(t===read||Date.now()-seenAt<450)return;read=t;if(/^嗯？要做什麼？/.test(t)&&Date.now()>busyTill){return}speak(aloud(t))}
function paper(t){try{G.setValue('bl',t.split('\n').length);G.setValue('bw',Math.min(60,Math.max(8,...t.split('\n').map(wide))));G.setTextValue('bubble',t)}catch{}}
/* ===== 聽 ===== */
function gate(){const r=rec;if(!r)return;try{if(talking||document.hidden){if(r.live!==false)r.abort()}else if(!r.live)r.start()}catch{}}
function micOn(){if(rec||!SR)return;const r=new SR;r.lang='zh-TW';r.continuous=true;r.interimResults=true;r.maxAlternatives=4;bad='';let wait=0,dead=false,used=-1;
  const act=(alts,k,early)=>{if(rec!==r||k===used||talking)return;if(heard(alts,early)){used=k;return true}};
  r.onstart=()=>{r.live=true;used=-1;if(talking)gate()};
  r.onresult=e=>{if(rec!==r||talking)return;for(let k=e.resultIndex;k<e.results.length;k++){const q=e.results[k],a=[...Array(q.length).keys()].map(n=>q[n].transcript.trim()).filter(Boolean);if(!a.length||k===used)continue;clearTimeout(wait);
    if(Date.now()<awake||a.some(x=>NAME.test(x)))note(a[0]+(q.isFinal?'':'…'),3500);
    if(q.isFinal)act(a,k,false);else wait=setTimeout(()=>act(a,k,true),/畫|[xy]|加|減|平方|次方|等於/i.test(a[0])?1200:750)}};
  r.onerror=e=>{const m={'not-allowed':'麥克風沒開，按網址列左邊允許','service-not-allowed':'這個瀏覽器不能聽，請用 Edge','audio-capture':'找不到麥克風','network':'聽你說話要有網路'}[e.error];if(m){bad=m;if(e.error!=='network')dead=true;status()}};
  r.onend=()=>{r.live=false;clearTimeout(wait);if(rec!==r)return;if(dead){rec=null;status();return}if(!talking)setTimeout(gate,80)};
  rec=r;gate();status()}
function micOff(){const r=rec;rec=null;awake=0;try{r&&r.abort()}catch{}paper('麥克風關了。');status()}
const flat=s=>s.replace(/[，,。！!？?\s]/g,'');
/* 不用先叫名字的短句 */
const BARE=/^(下一步|下一題|下一課|上一課|再來一題|換一題|再說一[次遍]|再畫一次|自動播完|擦掉|看?答案|公布答案|(關閉|關掉|關上|關)麥克風)$/;
const ONE={一:1,衣:1,醫:1,依:1,二:2,兩:2,餓:2,而:2,三:3,山:3,傘:3,四:4,是:4,事:4,市:4};
/* 正在作答或玩終極密碼：聽到數字就是答案 */
function number(t){const quiz=/打 1 到 \d+ 回答|再想想/.test(seen),game=/^終極密碼|^\d+ 到 \d+。$|^要猜 /.test(seen);if(!quiz&&!game)return'';const f=flat(t).replace(/^(我猜|猜|我選|選|答案是|應該是)+/,'');if(quiz&&f.length===1&&ONE[f])return String(ONE[f]);return/^第?[\d零一二兩三四五六七八九十百]+(個|號)?$/.test(f)||quiz&&/^[a-d]$/i.test(f)?f:''}
const START=/^(請|幫我)?(介紹|畫|教我|示範|出.*題|抽|數學史|說重點|終極密碼|什麼是|[一二三國][上下一二三])/;
const HALF=/^(介紹|示範|畫|教我|教我畫|找|看|打開|說明|出|抽|第)$/;
function heard(alts,early){
  const nd=alts.find(a=>NAME.test(a));
  if(nd){const all=[...nd.matchAll(new RegExp(NAME.source,'ig'))],m=all.at(-1),c=nd.slice(m.index+m[0].length).replace(/^[，,。！!？?\s]+/,'');
    if(!flat(c)||/^(啊|呀|喂|在嗎|你好|哈囉)$/.test(flat(c))){if(/^\s*(理由|里由)/.test(nd))return false;if(early&&!flat(c))return false;cue();return true}
    if(early&&HALF.test(flat(c)))return false;if(/^\s*(理由|里由|小狗|樂高)/.test(nd)&&!START.test(flat(c)))return false;send(c);return true}
  const b=alts.find(a=>BARE.test(flat(a))&&(!/答案/.test(a)||/打 1 到 \d+ 回答|再想想/.test(seen)));if(b){send(b);return true}
  for(const a of alts){const n=number(a);if(n){if(early&&/十$|百$/.test(n))return false;send(n);return true}}
  if(Date.now()<awake){const t=flat(alts[0]);if(early&&HALF.test(t))return false;
    if(asked){send(alts[0]);return true}
    if(t.length<=16&&START.test(t)){send(alts[0]);return true}}
  return false}
function cue(){quiet();micOn();asked=true;awake=Date.now()+12000;note('請說',0);status()}
function send(raw){let t=raw.replace(/[。！!？?]+$/,'').trim(),f=flat(t);asked=false;awake=Date.now()+9000;busyTill=Date.now()+4000;
  if(/(關閉|關掉|關上|關)麥克風|不要聽|別聽/.test(f))return micOff();
  if(/^(安靜|停|閉嘴|不要說了|別說了)$/.test(f))return quiet();
  if(/聽得?到|用說的|會說話/.test(f)){paper('聽得到，直接說就好。');return}
  read='';/* 就算泡泡的字一樣，也再念一次 */seenAt=Date.now();
  try{G.setTextValue('ask',t)}catch{}}
/* ===== 開關 ===== */
const typing=e=>/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable;
const poke=()=>{if(pendingSay){const t=pendingSay;pendingSay='';speak(t);return}cue()};
box.onclick=poke;addEventListener('pointerup',e=>{if(pendingSay&&e.target!==box){const t=pendingSay;pendingSay='';setTimeout(()=>speak(t),60)}},true);
addEventListener('keydown',e=>{if(e.key!==' '||e.repeat||e.ctrlKey||e.altKey||e.metaKey||typing(e))return;e.preventDefault();e.stopImmediatePropagation();poke()},true);
document.addEventListener('visibilitychange',gate);
let tries=0;(function start(){G=window.ggbApplet;let t=null;try{t=G.getValueString('bubble')}catch{}
  if(!t){if(++tries>80)return note('這一頁沒有利歐，請先打開「利歐的指令教室」');note('利歐還在準備…');return setTimeout(start,300)}
  seen=read=t;showT=0;setInterval(watch,150);setInterval(()=>{gate();status()},900);micOn();status();paper('我聽得到了。\n叫「利歐」就可以說。')})();
window.LEOV={toggle(){rec?micOff():cue()},send,heard,state:()=>({rec:!!rec,talking,awake:awake-Date.now(),asked,pendingSay,bad,note:box.textContent}),aloud};
})();
