/* Focus 2 — Clock (his round 7 Dec: "the timer and clocks are terrible" → a full toolkit):
   Timer (Fitness ring + iPhone wheel), Stopwatch (laps, analog dial), Rounds (study + break cycles), Exam (IELTS timings, 10/5-min warnings),
   Clocks (smooth analog, ring clock of your day, world clocks), Tools (number randomizer, name wheel),
   Sounds mixer (rain, forest, ocean, fire, café, library, noise, ticking), Backgrounds (moving glow, scenes, plain), Focus mode (full screen, screen stays on).
   Every timer runs from the real clock (end time), so it never drifts when the screen is off or the app is in the background. */
'use strict';
const CK={el:null,sec:'timer',raf:0,lock:null};
const BGS=[{id:'black',n:'Black',k:'plain',c:'#000'},{id:'gra',n:'Graphite',k:'plain',c:'#1C1C1E'},{id:'mid',n:'Midnight',k:'plain',c:'#0B1020'},{id:'moss',n:'Deep green',k:'plain',c:'#0D1A14'}];
const EXAMS=[{id:'L',n:'Listening',m:32,note:'30 min + 2 min to check'},{id:'R',n:'Reading',m:60,note:'3 passages · 20 min each'},
 {id:'W',n:'Writing',m:60,note:'Task 1 20 min → Task 2 40 min',marks:[20]},{id:'S',n:'Speaking',m:14,note:'Part 1 · Part 2 · Part 3',marks:[5,8]}];

const fmtClock=(s,cs)=>{s=Math.max(0,s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=Math.floor(s%60);return (h?h+':'+pad2(m):pad2(m))+':'+pad2(x)+(cs!=null?'.'+pad2(cs):'')};

/* ---------- open / close ---------- */
function openClock(sec,opt){
  if(CK.el){ckSection(sec||CK.sec);return}
  const el=document.createElement('div');el.className='full ck';CK.el=el;$('#app').appendChild(el);
  el.innerHTML=`<div class="ck-bg" id="ckBg"></div><div class="fbar"><button class="ck-x" id="ckX">${ico('back')}</button>
    <div class="ck-tabs">${[['timer','Timer'],['sw','Stopwatch'],['rounds','Rounds'],['exam','Exam'],['clocks','Clocks'],['tools','Tools']].map(([k,n])=>`<button data-s="${k}">${n}</button>`).join('')}</div>
    <button class="ck-x" id="ckMore">${ico('sound')}</button></div><div class="fbody" id="ckBody"></div>
    <div class="ck-dock"><button id="ckSnd">${ico('sound')}<span>Sounds</span></button><button id="ckBgB">${ico('image')}<span>Background</span></button><button id="ckFull">${ico('expand')}<span>Focus mode</span></button></div>`;
  const close=fromBack=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});document.documentElement.classList.remove('full');el.classList.remove('on');cancelAnimationFrame(CK.raf);stopBgAnim();
    setTimeout(()=>{el.remove();CK.el=null},550);if(!fromBack)dropLayer(onBack);refreshSoon()};
  const onBack=()=>close(true);addLayer(onBack);CK.close=()=>close(false);
  $('#ckX',el).onclick=()=>close(false);
  $$('.ck-tabs button',el).forEach(b=>b.onclick=()=>{buzz(5);ckSection(b.dataset.s)});
  $('#ckSnd',el).onclick=$('#ckMore',el).onclick=soundSheet;$('#ckBgB',el).onclick=bgSheet;$('#ckFull',el).onclick=focusMode;
  paintClockBg();requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
  if(opt&&opt.start)startTimer(opt.start);
  ckSection(sec||(S.clock.timer?S.clock.timer.mode==='rounds'?'rounds':S.clock.timer.mode==='exam'?'exam':'timer':'timer'));
}
function ckSection(s){
  CK.sec=s;const el=CK.el;$$('.ck-tabs button',el).forEach(b=>b.classList.toggle('on',b.dataset.s===s));
  const on=$('.ck-tabs button.on',el);if(on)on.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
  cancelAnimationFrame(CK.raf);const body=$('#ckBody',el);body.innerHTML='';body.className='fbody ck-'+s;
  ({timer:secTimer,sw:secSw,rounds:secRounds,exam:secExam,clocks:secClocks,tools:secTools})[s](body);
}

/* ---------- running countdowns (timer / rounds / exam share one engine) ---------- */
function startTimer(o){ // o: {mode, secs, label, ref, phases?, marks?}
  const phases=o.phases||[{k:'work',secs:o.secs,label:o.label||'Focus'}];
  S.clock.timer={mode:o.mode||'timer',label:o.label||'',ref:o.ref||null,phases,pi:0,end:Date.now()+phases[0].secs*1000,left:null,started:Date.now(),warned:{},marks:o.marks||[]};
  save();typeof Sound!=="undefined"&&Sound.chime('start');buzz(12);wake(true);
}
function tState(){const t=S.clock.timer;if(!t)return null;const ph=t.phases[t.pi],left=t.left!=null?t.left:Math.max(0,(t.end-Date.now())/1000);return {t,ph,left,total:ph.secs,paused:t.left!=null}}
function pauseTimer(){const s=tState();if(!s)return;if(s.paused){s.t.end=Date.now()+s.t.left*1000;s.t.left=null}else s.t.left=s.left;save();buzz(8)}
function stopTimer(finished){
  const s=tState();if(!s)return;const t=s.t;
  // count the focus minutes of work phases that ran
  let secs=0;t.phases.forEach((p,i)=>{if(p.k!=='work')return;if(i<t.pi)secs+=p.secs;else if(i===t.pi)secs+=p.secs-(finished?0:s.left)});
  logFocus(secs/60,t.label||'Focus',t.mode);S.clock.timer=null;save();wake(false);
  if(finished&&t.ref)askDone(t.ref,Math.round(secs/60));
}
function tickTimer(){ // called every frame while the Clock is open; also by a 1 s interval for the end alert
  const s=tState();if(!s||s.paused)return s;
  const t=s.t,el=Math.round(s.total-s.left);
  // warnings (exam: 10 and 5 minutes left; writing: "move to Task 2" marks)
  if(t.mode==='exam'){[600,300].forEach(w=>{if(s.left<=w&&s.left>w-2&&!t.warned[w]){t.warned[w]=1;typeof Sound!=="undefined"&&Sound.chime('warn');buzz([30,60,30]);toast((w/60)+' minutes left')}});
    (t.marks||[]).forEach(m=>{if(el>=m*60&&!t.warned['m'+m]){t.warned['m'+m]=1;typeof Sound!=="undefined"&&Sound.chime('warn');buzz(40);toast(m+' min gone · '+(t.label==='Writing'?'move on to Task 2':'next part'))}})}
  if(s.left<=0){
    typeof Sound!=="undefined"&&Sound.chime('end');buzz([60,80,60,80,120]);notify(s.ph.k==='work'?(t.label||'Time is up'):'Break is over',s.ph.k==='work'?'Well done. Take a breath.':'Back to focus.');
    if(t.pi<t.phases.length-1){t.pi++;t.end=Date.now()+t.phases[t.pi].secs*1000;save();toast(t.phases[t.pi].k==='rest'?'Break · '+Math.round(t.phases[t.pi].secs/60)+' min':'Round '+(Math.floor(t.pi/2)+1))}
    else{stopTimer(true);reward('Done','focus logged');if(CK.el)ckSection(CK.sec)}
  }
  return tState();
}
setInterval(()=>{if(S.clock.timer&&!CK.el)tickTimer()},1000);
function notify(title,body){try{if('Notification' in window&&Notification.permission==='granted'){navigator.serviceWorker&&navigator.serviceWorker.getRegistration?navigator.serviceWorker.getRegistration().then(r=>r?r.showNotification(title,{body,tag:'focus-timer'}):new Notification(title,{body})):new Notification(title,{body})}}catch(e){}}
async function wake(on){try{if(on&&'wakeLock' in navigator&&!CK.lock){CK.lock=await navigator.wakeLock.request('screen');CK.lock.addEventListener('release',()=>CK.lock=null)}else if(!on&&CK.lock){CK.lock.release();CK.lock=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S.clock.timer)wake(true)});

/* the big Fitness ring */
function ringBig(){return `<div class="ck-ring"><svg viewBox="0 0 300 300"><defs><linearGradient id="ckg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9F0A"/><stop offset="1" stop-color="#FF9F0A"/></linearGradient>
  <linearGradient id="ckr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#30D158"/><stop offset="1" stop-color="#30D158"/></linearGradient></defs>
  <circle cx="150" cy="150" r="130" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="22"/>
  <circle id="ckArc" cx="150" cy="150" r="130" fill="none" stroke="url(#ckg)" stroke-width="22" stroke-linecap="round" pathLength="1000" stroke-dasharray="1000" transform="rotate(-90 150 150)"/>
  <circle id="ckDot" cx="150" cy="20" r="7" fill="#fff"/></svg>
  <div class="ck-in"><small id="ckLab"></small><b id="ckTime">00:00</b><span id="ckEnd"></span></div></div>`}
function paintRing(s){
  const arc=$('#ckArc'),dot=$('#ckDot');if(!arc)return;const k=s?clamp(s.left/s.total,0,1):1;
  arc.setAttribute('stroke-dashoffset',String(1000*(1-k)));arc.setAttribute('stroke',s&&s.ph.k==='rest'?'url(#ckr)':'url(#ckg)');
  const a=-Math.PI/2+2*Math.PI*k;dot.setAttribute('cx',150+130*Math.cos(a));dot.setAttribute('cy',150+130*Math.sin(a));
  $('#ckTime').textContent=fmtClock(s?Math.ceil(s.left):0);
  $('#ckLab').textContent=s?(s.ph.k==='rest'?'Break':(s.t.label||'Focus'))+(s.t.phases.length>1?' · '+(Math.floor(s.t.pi/2)+1)+'/'+Math.ceil(s.t.phases.length/2):''):'';
  const end=s&&!s.paused?new Date(Date.now()+s.left*1000):null;$('#ckEnd').innerHTML=end?`${ico('bell')} ${pad2(end.getHours())}:${pad2(end.getMinutes())}`:(s?'Paused':'');
}
function runningUi(body,extra=''){
  body.innerHTML=ringBig()+`<div class="ck-ctl"><button class="ck-cb gray" id="ckCancel">Cancel</button><button class="ck-cb" id="ckPause"></button></div>${extra}`;
  const loop=()=>{const s=tickTimer();if(!s){ckSection(CK.sec);return}paintRing(s);$('#ckPause').textContent=s.paused?'Resume':'Pause';$('#ckPause').classList.toggle('org',!s.paused);CK.raf=requestAnimationFrame(loop)};loop();
  $('#ckPause').onclick=()=>pauseTimer();
  $('#ckCancel').onclick=()=>{const s=tState();const m=s?Math.round((s.total-s.left)/60):0;stopTimer(false);if(m)toast(m+' min logged');ckSection(CK.sec)};
}

/* ---------- Timer ---------- */
function secTimer(body){
  const s=tState();if(s&&s.t.mode==='timer'){runningUi(body);return}
  const last=S.clock.lastTimer||{h:0,m:25,s:0};
  const cols=[{id:'h',items:[...Array(24)].map((_,i)=>[i,String(i)]),value:last.h,unit:'hours'},{id:'m',items:[...Array(60)].map((_,i)=>[i,String(i)]),value:last.m,unit:'min'},{id:'s',items:[...Array(60)].map((_,i)=>[i,String(i)]),value:last.s,unit:'sec'}];
  body.innerHTML=`<div class="ck-set">${wheelHtml(cols)}</div>
   <div class="chips ck-pre">${[5,10,15,25,30,45,60,90].map(m=>`<button class="chip" data-m="${m}">${m<60?m+' min':m/60+' h'+(m%60?' 30':'')}</button>`).join('')}</div>
   <div class="ck-row"><span>Label</span><input id="ckLabel" placeholder="Focus" value="${esc(S.clock.lastLabel||'')}"></div>
   <div class="ck-ctl"><button class="ck-cb gray" disabled>Cancel</button><button class="ck-cb grn" id="ckStart">Start</button></div>`;
  const get=wheelWire(body,cols);
  $$('.ck-pre .chip',body).forEach(c=>c.onclick=()=>{const m=+c.dataset.m;S.clock.lastTimer={h:Math.floor(m/60),m:m%60,s:0};ckSection('timer')});
  $('#ckStart',body).onclick=()=>{const v=get(),secs=(+v.h)*3600+(+v.m)*60+(+v.s);if(!secs){toast('Set a time first');return}
    S.clock.lastTimer={h:+v.h,m:+v.m,s:+v.s};S.clock.lastLabel=$('#ckLabel',body).value.trim();startTimer({mode:'timer',secs,label:S.clock.lastLabel||'Focus'});ckSection('timer')};
}

/* ---------- Stopwatch ---------- */
function swState(){if(!S.clock.sw)S.clock.sw={run:false,start:0,acc:0,laps:[],face:'digital'};return S.clock.sw}
const swNow=w=>w.acc+(w.run?Date.now()-w.start:0);
function secSw(body){
  const w=swState();
  body.innerHTML=`<div class="ck-swface" id="swFace">${w.face==='analog'?swDial():`<div class="ck-swd" id="swD">00:00.00</div>`}</div><div class="ck-hint">Tap the time to switch face</div>
   <div class="ck-ctl"><button class="ck-cb gray" id="swL">${w.run?'Lap':'Reset'}</button><button class="ck-cb ${w.run?'red':'grn'}" id="swS">${w.run?'Stop':'Start'}</button></div><div class="ck-laps" id="swLaps"></div>`;
  const laps=()=>{const L=w.laps,ds=L.map((x,i)=>x-(L[i-1]||0)),mx=Math.max(...ds),mn=Math.min(...ds),cur=swNow(w)-(L[L.length-1]||0);
    $('#swLaps',body).innerHTML=(w.run||w.acc?`<div class="ck-lap"><span>Lap ${L.length+1}</span><b>${fmtMs(cur)}</b></div>`:'')+L.map((x,i)=>[i,ds[i]]).reverse().map(([i,dv])=>`<div class="ck-lap ${L.length>2&&dv===mx?'worst':L.length>2&&dv===mn?'best':''}"><span>Lap ${i+1}</span><b>${fmtMs(dv)}</b></div>`).join('')};
  const loop=()=>{const ms=swNow(w);const d=$('#swD',body);if(d)d.textContent=fmtMs(ms);else paintDial(ms);const f=$('.ck-lap b',body);if(f&&w.run)f.textContent=fmtMs(ms-(w.laps[w.laps.length-1]||0));CK.raf=requestAnimationFrame(loop)};
  laps();loop();
  $('#swFace',body).onclick=()=>{w.face=w.face==='analog'?'digital':'analog';save();ckSection('sw')};
  $('#swS',body).onclick=()=>{if(w.run){w.acc=swNow(w);w.run=false}else{w.start=Date.now();w.run=true;typeof Sound!=="undefined"&&Sound.chime('start')}buzz(10);save();ckSection('sw')};
  $('#swL',body).onclick=()=>{if(w.run){w.laps.push(swNow(w));typeof Sound!=="undefined"&&Sound.chime('lap');buzz(6);laps()}else{if(w.acc)logFocus(w.acc/60000,'Stopwatch','sw');w.acc=0;w.laps=[];save();ckSection('sw')}save()};
}
const fmtMs=ms=>{const cs=Math.floor(ms/10)%100,s=Math.floor(ms/1000);return fmtClock(s,cs)};
function swDial(){let t='';for(let i=0;i<240;i++){const a=i*1.5*Math.PI/180,l=i%20===0?14:i%4===0?9:5,r1=138,r2=r1-l;t+=`<line x1="${150+r1*Math.sin(a)}" y1="${150-r1*Math.cos(a)}" x2="${150+r2*Math.sin(a)}" y2="${150-r2*Math.cos(a)}" stroke="${i%20===0?'#fff':'rgba(255,255,255,.45)'}" stroke-width="${i%20===0?2.4:1.2}"/>`}
  const nums=[...Array(12)].map((_,i)=>{const v=i*5||60,a=i*30*Math.PI/180;return `<text x="${150+112*Math.sin(a)}" y="${150-112*Math.cos(a)+7}" text-anchor="middle" font-size="19" font-weight="600" fill="#fff">${v}</text>`}).join('');
  return `<svg viewBox="0 0 300 300" class="ck-dial">${t}${nums}<circle cx="150" cy="200" r="34" fill="none" stroke="rgba(255,255,255,.25)"/><line id="dMin" x1="150" y1="200" x2="150" y2="172" stroke="#FF9500" stroke-width="2.4" stroke-linecap="round"/>
   <text id="dTxt" x="150" y="110" text-anchor="middle" font-size="22" font-weight="600" fill="#fff">00:00.00</text><line id="dSec" x1="150" y1="172" x2="150" y2="18" stroke="#FF9500" stroke-width="2.4" stroke-linecap="round"/><circle cx="150" cy="150" r="7" fill="#FF9500"/><circle cx="150" cy="150" r="3" fill="#000"/></svg>`}
function paintDial(ms){const s=$('#dSec'),m=$('#dMin'),t=$('#dTxt');if(!s)return;s.setAttribute('transform',`rotate(${(ms/1000%60)*6} 150 150)`);m.setAttribute('transform',`rotate(${(ms/60000%30)*12} 150 200)`);t.textContent=fmtMs(ms)}

/* ---------- Rounds (study + break cycles) ---------- */
function secRounds(body){
  const s=tState();if(s&&s.t.mode==='rounds'){runningUi(body,`<div class="ck-dots">${s.t.phases.filter(p=>p.k==='work').map((_,i)=>`<i class="${i<Math.floor(s.t.pi/2)?'on':i===Math.floor(s.t.pi/2)?'cur':''}"></i>`).join('')}</div>`);return}
  const R=S.clock.rounds;
  body.innerHTML=`<div class="ck-title">Study + break cycles</div>
   <div class="ck-steps">${[['work','Focus',R.work,'min',5,120],['rest','Break',R.rest,'min',1,30],['n','Rounds',R.n,'',1,12]].map(([k,n,v,u,a,b])=>`<div class="ck-step"><span>${n}</span><div><button data-k="${k}" data-d="-1">−</button><b id="r_${k}">${v}</b><small>${u}</small><button data-k="${k}" data-d="1">+</button></div></div>`).join('')}</div>
   <div class="ck-sum" id="rSum"></div>
   <div class="chips ck-pre">${[[25,5,4,'Classic 25/5'],[50,10,3,'Deep 50/10'],[45,15,2,'Study block 90'],[90,20,2,'Long 90/20']].map(([w,r,n,l])=>`<button class="chip" data-p="${w},${r},${n}">${l}</button>`).join('')}</div>
   <div class="ck-ctl"><span></span><button class="ck-cb grn" id="rGo">Start</button></div>`;
  const sum=()=>{const tot=R.work*R.n+R.rest*(R.n-1);$('#rSum',body).textContent=`${R.n} × ${R.work} min focus · ends at ${tm(nowMin()+tot)} (${hrs(tot)})`};sum();
  const lim={work:[5,120,5],rest:[1,30,1],n:[1,12,1]};
  $$('.ck-step button',body).forEach(b=>{let iv;const step=()=>{const k=b.dataset.k,[a,z,st]=lim[k];R[k]=clamp(R[k]+(+b.dataset.d)*st,a,z);$('#r_'+k,body).textContent=R[k];buzz(4);sum();save()};
    b.onpointerdown=()=>{step();iv=setTimeout(function rep(){step();iv=setTimeout(rep,90)},450)};b.onpointerup=b.onpointerleave=()=>clearTimeout(iv)});
  $$('[data-p]',body).forEach(c=>c.onclick=()=>{const [w,r,n]=c.dataset.p.split(',').map(Number);Object.assign(R,{work:w,rest:r,n});save();ckSection('rounds')});
  $('#rGo',body).onclick=()=>{const ph=[];for(let i=0;i<R.n;i++){ph.push({k:'work',secs:R.work*60});if(i<R.n-1)ph.push({k:'rest',secs:R.rest*60})}startTimer({mode:'rounds',phases:ph,label:'Focus'});ckSection('rounds')};
}

/* ---------- Exam simulation (IELTS) ---------- */
function secExam(body){
  const s=tState();if(s&&s.t.mode==='exam'){runningUi(body,`<div class="ck-hint">Warnings at 10 and 5 minutes${s.t.marks.length?' · marks at '+s.t.marks.join(', ')+' min':''}</div>`);return}
  body.innerHTML=`<div class="ck-title">IELTS exam timer</div><div class="ck-hint" style="margin-top:-6px">Real test timings. A soft ping at 10 and 5 minutes left.</div>
   <div class="ck-exams">${EXAMS.map(e=>`<button class="ck-ex" data-e="${e.id}">${ico({L:'head',R:'read',W:'pen',S:'mic'}[e.id])}<b>${e.n}</b><span>${e.m} min</span><small>${e.note}</small></button>`).join('')}</div>`;
  $$('.ck-ex',body).forEach(b=>b.onclick=()=>{const e=EXAMS.find(x=>x.id===b.dataset.e);startTimer({mode:'exam',secs:e.m*60,label:e.n,marks:e.marks});ckSection('exam')});
}

/* ---------- Clocks: analog sweep, ring of your day, world ---------- */
const CITIES=[['Europe/London','London'],['Asia/Seoul','Seoul'],['Europe/Moscow','Moscow'],['Asia/Dubai','Dubai'],['Europe/Istanbul','Istanbul'],['America/New_York','New York'],['America/Los_Angeles','Los Angeles'],['Asia/Tokyo','Tokyo'],['Asia/Shanghai','Beijing'],['Asia/Kolkata','Delhi'],['Europe/Berlin','Berlin'],['Australia/Sydney','Sydney'],['Asia/Almaty','Almaty'],['Asia/Singapore','Singapore']];
function tzParts(tz){const p=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(new Date());const g=k=>+p.find(x=>x.type===k).value;return {h:g('hour')%24,m:g('minute'),s:g('second')}}
function analogSvg(id,size){let t='';for(let i=0;i<60;i++){const a=i*6*Math.PI/180,big=i%5===0,r1=140,r2=big?124:132;t+=`<line x1="${150+r1*Math.sin(a)}" y1="${150-r1*Math.cos(a)}" x2="${150+r2*Math.sin(a)}" y2="${150-r2*Math.cos(a)}" stroke="${big?'#fff':'rgba(255,255,255,.4)'}" stroke-width="${big?3:1.4}" stroke-linecap="round"/>`}
  const nums=size>150?[...Array(12)].map((_,i)=>{const a=(i+1)*30*Math.PI/180;return `<text x="${150+105*Math.sin(a)}" y="${150-105*Math.cos(a)+9}" text-anchor="middle" font-size="26" font-weight="600" fill="#fff">${i+1}</text>`}).join(''):'';
  return `<svg viewBox="0 0 300 300" width="${size}" height="${size}" class="ck-an"><circle cx="150" cy="150" r="148" fill="rgba(255,255,255,.06)"/>${t}${nums}
   <line id="${id}h" x1="150" y1="162" x2="150" y2="85" stroke="#fff" stroke-width="7" stroke-linecap="round"/><line id="${id}m" x1="150" y1="166" x2="150" y2="42" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
   <line id="${id}s" x1="150" y1="178" x2="150" y2="30" stroke="#FF9500" stroke-width="2" stroke-linecap="round"/><circle cx="150" cy="150" r="7" fill="#FF9500"/><circle cx="150" cy="150" r="2.5" fill="#000"/></svg>`}
function setHands(id,h,m,s,ms){const S1=s+ms/1000,M=m+S1/60,H=(h%12)+M/60;const q=k=>document.getElementById(id+k);if(!q('s'))return;q('s').setAttribute('transform',`rotate(${S1*6} 150 150)`);q('m').setAttribute('transform',`rotate(${M*6} 150 150)`);q('h').setAttribute('transform',`rotate(${H*30} 150 150)`)}
function secClocks(body){
  const face=S.clock.face||'analog';
  body.innerHTML=`<div class="ck-seg">${segHtml('ckFaceSeg',[['analog','Analog'],['ring','Your day'],['world','World']],face)}</div><div id="ckFaceBox"></div>`;
  segWire($('#ckFaceSeg',body),v=>{S.clock.face=v;save();draw()});
  const draw=()=>{cancelAnimationFrame(CK.raf);const f=S.clock.face||'analog',box=$('#ckFaceBox',body);
    if(f==='analog'){box.innerHTML=`<div class="ck-big">${analogSvg('an',300)}</div><div class="ck-dig" id="anD"></div><div class="ck-hint" id="anDate"></div>`;
      const loop=()=>{const d=new Date();setHands('an',d.getHours(),d.getMinutes(),d.getSeconds(),d.getMilliseconds());$('#anD',box).textContent=pad2(d.getHours())+':'+pad2(d.getMinutes());$('#anDate',box).textContent='Tashkent · '+fmtLong(iso(d));CK.raf=requestAnimationFrame(loop)};loop()}
    else if(f==='ring'){box.innerHTML=ringClock();const loop=()=>{const d=new Date(),m=d.getHours()*60+d.getMinutes()+d.getSeconds()/60,a=m/1440*360;const n=$('#rcNow');if(n)n.setAttribute('transform',`rotate(${a} 150 150)`);const t=$('#rcT');if(t)t.textContent=pad2(d.getHours())+':'+pad2(d.getMinutes())+':'+pad2(d.getSeconds());CK.raf=requestAnimationFrame(loop)};loop()}
    else{const L=S.clock.world;box.innerHTML=`<div class="ck-world">${['Asia/Tashkent',...L].map((tz,i)=>{const nm=tz==='Asia/Tashkent'?'Tashkent':(CITIES.find(c=>c[0]===tz)||[0,tz.split('/')[1]])[1];
        return `<div class="ck-wc">${analogSvg('w'+i,74)}<div class="tx"><b>${esc(nm)}</b><small id="wo${i}"></small></div><b class="ck-wt" id="wt${i}"></b>${i?`<button class="ck-wdel" data-tz="${tz}">${ico('close')}</button>`:''}</div>`}).join('')}</div>
        <button class="btn gl w" id="wAdd">${ico('plus')} Add a city</button>`;
      const all=['Asia/Tashkent',...L],off=tz=>{const a=tzParts(tz),b=tzParts('Asia/Tashkent');let dmin=(a.h*60+a.m)-(b.h*60+b.m);if(dmin>720)dmin-=1440;if(dmin<-720)dmin+=1440;return dmin===0?'Same time':(dmin>0?'+':'−')+hrs(Math.abs(dmin)).replace(' min','m').replace(' h','h')+(dmin>0?' ahead':' behind')};
      all.forEach((tz,i)=>{const o=$('#wo'+i,box);if(o)o.textContent=i?off(tz):'Here'});
      const loop=()=>{const ms=new Date().getMilliseconds();all.forEach((tz,i)=>{const p=tzParts(tz);setHands('w'+i,p.h,p.m,p.s,ms);const e=$('#wt'+i,box);if(e)e.textContent=pad2(p.h)+':'+pad2(p.m)});CK.raf=requestAnimationFrame(loop)};loop();
      $$('.ck-wdel',box).forEach(b=>b.onclick=()=>{S.clock.world=S.clock.world.filter(x=>x!==b.dataset.tz);save();draw()});
      $('#wAdd',box).onclick=()=>sheet(sbar('Add a city','Cancel','')+`<div class="sbody"><div class="g list">${CITIES.filter(c=>!L.includes(c[0])).map(c=>`<div class="row" data-tz="${c[0]}"><div class="rc"><div class="tx">${c[1]}</div></div></div>`).join('')}</div></div>`,{after:(el,close)=>$$('[data-tz]',el).forEach(r=>r.onclick=()=>{S.clock.world.push(r.dataset.tz);save();close();draw()})})}};
  draw();
}
function ringClock(){ // the day as a circle: midnight at the top, your blocks around it, a hand for now
  const T=today(),bl=blocksFor(T),arc=(f,t,r)=>{const a0=f/1440*2*Math.PI,a1=t/1440*2*Math.PI,x0=150+r*Math.sin(a0),y0=150-r*Math.cos(a0),x1=150+r*Math.sin(a1),y1=150-r*Math.cos(a1);return `M${x0} ${y0} A${r} ${r} 0 ${t-f>720?1:0} 1 ${x1} ${y1}`};
  const col={study:'#8F8CFF',work:'#C7C7CC',uni:'#5CD3E8',lesson:'#FFB547',busy:'#CC7BF0',task:'#7A70FF',exam:'#FF6E66',group:'#4BE3D9'};
  const hours=[0,3,6,9,12,15,18,21].map(h=>{const a=h/24*2*Math.PI;return `<text x="${150+96*Math.sin(a)}" y="${150-96*Math.cos(a)+5}" text-anchor="middle" font-size="13" fill="rgba(255,255,255,.6)">${h}</text>`}).join('');
  const night=`<path d="${arc(23*60,1440,128)}" stroke="rgba(255,255,255,.08)" stroke-width="20" fill="none"/><path d="${arc(0,7*60,128)}" stroke="rgba(255,255,255,.08)" stroke-width="20" fill="none"/>`;
  return `<div class="ck-big"><svg viewBox="0 0 300 300" width="300" height="300"><circle cx="150" cy="150" r="128" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="20"/>${night}
   ${bl.map(b=>`<path d="${arc(b.from,Math.min(b.to,1439),128)}" stroke="${col[b.kind]||'#fff'}" stroke-width="20" fill="none" stroke-linecap="butt"/>`).join('')}${hours}
   <g id="rcNow"><line x1="150" y1="150" x2="150" y2="14" stroke="#FF3B30" stroke-width="3" stroke-linecap="round"/><circle cx="150" cy="14" r="5" fill="#FF3B30"/></g><circle cx="150" cy="150" r="58" fill="rgba(0,0,0,.25)"/>
   <text id="rcT" x="150" y="158" text-anchor="middle" font-size="24" font-weight="700" fill="#fff"></text></svg></div>
   <div class="ck-legend">${bl.map(b=>`<span><i style="background:${col[b.kind]}"></i>${esc(b.title)} ${tm(b.from)}–${tm(b.to)}</span>`).join('')||'<span>Nothing planned today</span>'}</div>`;
}

/* ---------- Tools (randomizer + name wheel, in tools.js) ---------- */
function secTools(body){
  const t=S.clock.tool||'random';
  body.innerHTML=`<div class="ck-seg">${segHtml('ckToolSeg',[['random','Random number'],['wheel','Name wheel']],t)}</div><div id="ckToolBox"></div>`;
  segWire($('#ckToolSeg',body),v=>{S.clock.tool=v;save();go()});
  const go=()=>{const box=$('#ckToolBox',body);box.innerHTML='';if((typeof Tools!=="undefined"))Tools[S.clock.tool||'random'](box);else box.innerHTML='<div class="ck-hint">Loading…</div>'};go();
}

/* ---------- Sounds mixer ---------- */
function soundSheet(){
  if(typeof Sound==="undefined"){toast('Sounds are loading');return}
  const groups=[...new Set(Sound.list.map(x=>x.group))];
  const sh=sheet(sbar('Sounds','Done','Stop all')+`<div class="sbody">${groups.map(g=>`<div class="hdr">${g}</div><div class="g list">${Sound.list.filter(x=>x.group===g).map(x=>{const v=Sound.get(x.id)||0;
    return `<div class="row static snd ${v?'on':''}" data-id="${x.id}"><div class="rc"><button class="snd-b">${ico(v?'pause':'play')}</button><div class="tx">${x.name}<input type="range" min="0" max="100" value="${Math.round((v||S.clock.sounds[x.id]||.6)*100)}" class="snd-r"></div></div></div>`}).join('')}</div>`).join('')}
    <div class="foot">Mix as many as you like. Sounds are made on the phone, so they work offline.</div></div>`,{after:(el,close)=>{
      $('#sOk',el).onclick=()=>{Sound.stopAll();S.clock.sounds={};save();close()};
      $$('.snd',el).forEach(r=>{const id=r.dataset.id,rng=$('.snd-r',r),b=$('.snd-b',r);
        const setv=on=>{const v=on?(+rng.value/100||.6):0;Sound.set(id,v);r.classList.toggle('on',!!v);b.innerHTML=ico(v?'pause':'play');S.clock.sounds[id]=v||undefined;save()};
        b.onclick=()=>{buzz(5);setv(!Sound.get(id))};rng.oninput=()=>{if(Sound.get(id))Sound.set(id,+rng.value/100)}})}});
  sh.el.classList.add('dark');
}
/* ---------- Backgrounds ---------- */
function bgSheet(){
  sheet(sbar('Background','Done','')+`<div class="sbody"><div class="bg-grid">${BGS.map(b=>`<button class="bg-o ${S.clock.bg===b.id?'on':''}" data-b="${b.id}" style="${bgPreview(b)}"><span>${b.n}</span></button>`).join('')}</div></div>`,{after:(el,close)=>{
    $$('.bg-o',el).forEach(o=>o.onclick=()=>{S.clock.bg=o.dataset.b;save();$$('.bg-o',el).forEach(x=>x.classList.toggle('on',x===o));paintClockBg();buzz(5)})}}).el.classList.add('dark');
}
function bgPreview(b){if(b.k==='glow')return `background:radial-gradient(circle at 20% 20%,${b.c[0]},transparent 60%),radial-gradient(circle at 80% 70%,${b.c[1]},transparent 60%),radial-gradient(circle at 30% 90%,${b.c[2]},transparent 60%),#0B0B18`;
  if(b.k==='plain')return 'background:'+b.c;return {rain:'background:linear-gradient(#26324A,#0E1424)',ocean:'background:linear-gradient(#0E5C8C,#06263F)',forest:'background:linear-gradient(#24452F,#0D1F14)',night:'background:radial-gradient(circle at 70% 20%,#2A2F6A,#05060F 70%)'}[b.k]}
let bgRaf=0;function stopBgAnim(){cancelAnimationFrame(bgRaf)}
function paintClockBg(){
  const box=$('#ckBg');if(!box)return;stopBgAnim();const b=BGS.find(x=>x.id===S.clock.bg)||BGS[0];if(b.k==='plain'){box.style.cssText='';box.innerHTML='';box.style.background=b.c;return}box.style.cssText='';box.innerHTML='';
  if(b.k==='glow'){box.style.background='#07070F';box.innerHTML=b.c.map((c,i)=>`<i style="background:${c}"></i>`).join('');return}
  if(b.k==='plain'){box.style.background=b.c;return}
  box.style.cssText=bgPreview(b);const cv=document.createElement('canvas');box.appendChild(cv);const dpr=Math.min(2,devicePixelRatio||1),W=box.clientWidth||400,H=box.clientHeight||800;cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
  const P=[...Array(b.k==='rain'?120:b.k==='night'?160:b.k==='forest'?40:0)].map(()=>({x:Math.random()*W,y:Math.random()*H,v:.5+Math.random(),r:Math.random()}));
  let t0=performance.now();
  const frame=now=>{const t=(now-t0)/1000;x.clearRect(0,0,W,H);
    if(b.k==='rain'){x.strokeStyle='rgba(200,220,255,.35)';x.lineWidth=1;P.forEach(p=>{p.y+=6+p.v*8;p.x+=1;if(p.y>H){p.y=-20;p.x=Math.random()*W}x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-2,p.y-12-p.v*6);x.stroke()})}
    else if(b.k==='night'){P.forEach(p=>{const a=.3+.7*Math.abs(Math.sin(t*p.v+p.r*9));x.fillStyle=`rgba(255,255,255,${a*.8})`;x.beginPath();x.arc(p.x,p.y*0.8,p.r*1.4+.3,0,7);x.fill()})}
    else if(b.k==='forest'){for(let k=0;k<3;k++){x.fillStyle=['rgba(40,90,55,.55)','rgba(25,65,38,.7)','rgba(12,38,22,.9)'][k];x.beginPath();x.moveTo(0,H);for(let i=0;i<=W;i+=10)x.lineTo(i,H*(.55+k*.12)+Math.sin(i/(60+k*20)+k)*25+Math.sin(t*.3+i/90)*3*(k+1));x.lineTo(W,H);x.fill()}
      P.forEach(p=>{p.y+=.4+p.v*.6;p.x+=Math.sin(t+p.r*9)*.6;if(p.y>H){p.y=-10;p.x=Math.random()*W}x.fillStyle='rgba(255,230,140,.55)';x.beginPath();x.arc(p.x,p.y,1.6+p.r,0,7);x.fill()})}
    else if(b.k==='ocean'){for(let k=0;k<4;k++){x.fillStyle=`rgba(${40+k*20},${140+k*15},${200-k*10},${.18+k*.1})`;x.beginPath();x.moveTo(0,H);for(let i=0;i<=W;i+=8)x.lineTo(i,H*(.5+k*.11)+Math.sin(i/70+t*(.5+k*.15)+k)*14+Math.sin(i/31+t*.9)*4);x.lineTo(W,H);x.fill()}}
    bgRaf=requestAnimationFrame(frame)};bgRaf=requestAnimationFrame(frame);
}
/* ---------- Focus mode: full screen + screen stays on ---------- */
async function focusMode(){
  const on=!document.documentElement.classList.contains('ckfocus');document.documentElement.classList.toggle('ckfocus',on);
  try{if(on&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen({navigationUI:'hide'});else if(!on&&document.fullscreenElement)await document.exitFullscreen()}catch(e){}
  wake(on||!!S.clock.timer);toast(on?'Focus mode · tap the screen edge ⤢ to leave':'Focus mode off');buzz(10);
}

/* after a planned piece ends: ask if it is done (suggest, never force) */
function askDone(ref,mins){
  sheet(sbar('Time is up','Not yet','')+`<div class="sbody"><div class="center" style="padding:8px 0 4px"><div class="big" data-grow="${mins}">0</div><div class="t2">minutes of focus</div></div>
   <div class="foot center" style="padding-bottom:14px">${esc(ref.title||'')}</div><button class="btn w" id="dYes">${ico('check')} Mark it done</button><div class="sp"></div><button class="btn l w" data-x>Keep it for later</button></div>`,{after:(el,close)=>{grow(el);
    $('#dYes',el).onclick=()=>{markRef(ref);close();reward('Done',ref.title)}}});
}
function markRef(ref){if(ref.stop){S.stops[ref.stop]={at:Date.now()};save()}if(ref.task){const t=S.tasks.find(x=>x.id===ref.task);if(t)t.done=true;save()}refreshSoon()}
