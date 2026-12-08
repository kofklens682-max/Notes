/* Focus — working draft (6 Dec 2026). Everything saves in this browser (localStorage + IndexedDB for recordings/files).
   Not connected yet: Teacher lessons, push reminders, AI checks, AI pictures, sync. */
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseIso=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=parseIso(s);d.setDate(d.getDate()+n);return iso(d)};
const wd=s=>parseIso(s).getDay();
const today=()=>iso(new Date());
const daysBetween=(a,b)=>Math.round((parseIso(b)-parseIso(a))/864e5);
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYL=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const DAYS1=['S','M','T','W','T','F','S'];
const fmtLong=s=>{const d=parseIso(s);return DAYL[d.getDay()]+', '+d.getDate()+' '+MONL[d.getMonth()]};
const fmtShort=s=>{const d=parseIso(s);return d.getDate()+' '+MON[d.getMonth()]};
const hm=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}};
const ico=(id,cls='')=>`<svg class="${cls}"><use href="#${id}"/></svg>`;
const chev=`<svg class="chev"><use href="#i-chev"/></svg>`;

/* ---------- data ---------- */
const KEY='focus-draft-v2';
const TOPICS=['Education','Crime and justice','Environment','Technology','Health','Work and careers','Media and advertising','Globalisation','Cities and housing','Family and society','Culture and tradition','Travel and tourism'];
function seed(){
  const t=today(), d=parseIso(t); const toMon=(8-d.getDay())%7||7; // next Monday (today is Sunday 6 Dec)
  const start=d.getDay()===1?t:addDays(t,toMon);
  const mods=['Academic Communication Skills','Critical Thinking and Citizenship','Introduction to Business and Economics','Visual Programming','Quantitative Methods','Professional Skills and Employability'];
  const col=['#007AFF','#34C759','#FF9500','#AF52DE','#8E8E93','#30B0C7'];
  const words=[['compulsory education','school that every child must attend by law'],['curriculum','the subjects taught in a school'],['tuition fees','money paid for teaching at a university'],['rote learning','learning by repeating, not understanding'],['critical thinking','judging ideas carefully and logically'],['vocational training','teaching practical skills for a job'],['literacy rate','% of people who can read and write'],['extracurricular activities','activities outside normal lessons'],['academic achievement','how well a student does in studies'],['lifelong learning','continuing to learn during your whole life']];
  return {v:2,
    settings:{study:{from:'07:30',to:'09:00',days:[1,2,3,4,5,6]},work:{from:'10:00',to:'14:00',days:[1,2,3,4,5,6]},wiut:{from:'15:00',to:'20:00',days:[1,2,3,4,5]},
      teacherBusy:true,tiles:['now','next','every','deadline','focus'],streak:'strict',focusGoal:120,maxTasks:4,coach:{morning:'07:00',evening:'21:00',sunday:'20:00'}},
    minimums:[{id:'words',name:'IELTS words',unit:'words',amount:10},{id:'speak',name:'Speaking recording',unit:'min',amount:2},{id:'read',name:'Read an article',unit:'a day',amount:1}],
    minLog:{}, minCount:{}, snooze:{}, wordLog:[], bandLog:[], screen:{}, chat:[], cal:null, holidays:null, tasks:[], busy:[], flags:{}, planned:{}, skipped:{},
    ielts:{now:{L:8.5,R:7,W:6.5,S:6.5},goal:{L:9,R:8.5,W:8,S:8},exam:null,topics:TOPICS.slice(),cur:0,start,
      rhythm:{0:{t:"Review the week's words",m:20},1:{t:'Writing Task 2',m:40},2:{t:'Speaking Part 2',m:20},3:{t:'Words + article',m:30},4:{t:'Reading passage',m:20},5:{t:'Podcast + notes',m:30},6:{t:'Writing Task 1',m:20}},
      words:words.map(([w,m])=>({id:uid(),topic:'Education',w,m,box:0,due:t})),mistakes:[]},
    modules:mods.map((n,i)=>({id:uid(),name:n,color:col[i],archived:false})),
    deadlines:[],
    folders:[{id:'quick',name:'Quick notes',color:'#FF9500'},{id:uid(),name:'Ideas',color:'#FFCC00'},{id:uid(),name:'Teaching',color:'#007AFF'},{id:uid(),name:'Family history',color:'#34C759'}],
    notes:[], focusLog:[], pics:[]};
}
let S; try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){} if(!S||S.v!==2){S=seed();S._fresh=true} if(!S.created) S.created=today();
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const modById=id=>S.modules.find(m=>m.id===id);
const shortMod=n=>n.length>18?n.split(' ').filter(w=>w.length>3).map(w=>w[0]).join('').toUpperCase():n;

/* ---------- IndexedDB for recordings / files ---------- */
let _db; const idb=()=>_db||(_db=new Promise((res,rej)=>{const q=indexedDB.open('focus-draft',1);q.onupgradeneeded=()=>q.result.createObjectStore('files',{keyPath:'id'});q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}));
const fput=async r=>{const d=await idb();return new Promise(ok=>{const tx=d.transaction('files','readwrite');tx.objectStore('files').put(r);tx.oncomplete=ok})};
const flist=async owner=>{const d=await idb();return new Promise(ok=>{const q=d.transaction('files').objectStore('files').getAll();q.onsuccess=()=>ok(q.result.filter(f=>f.owner===owner).sort((a,b)=>b.date-a.date))})};
const fdel=async id=>{const d=await idb();return new Promise(ok=>{const tx=d.transaction('files','readwrite');tx.objectStore('files').delete(id);tx.oncomplete=ok})};

/* ---------- planning engine ---------- */
const flagsOf=d=>S.flags[d]||(S.flags[d]={});
function topicIndexFor(d){const w=Math.floor(daysBetween(S.ielts.start,d)/7);return Math.max(0,w)+S.ielts.cur}
const topicFor=d=>S.ielts.topics[topicIndexFor(d)%S.ielts.topics.length];
function busyFor(d){
  const f=S.flags[d]||{}, w=wd(d), st=S.settings, out=[];
  if(!f.dayOff){
    if(st.work.days.includes(w)&&!f.noWork) out.push({title:'Work',from:st.work.from,to:st.work.to,icon:'i-bag'});
    if(st.wiut.days.includes(w)&&!f.noWiut&&teachDay(d)) out.push({title:'WIUT',from:st.wiut.from,to:st.wiut.to,icon:'i-cap'});
  }
  S.busy.filter(b=>b.date===d).forEach(b=>out.push({...b,icon:'i-clock',own:true}));
  return out.sort((a,b)=>hm(a.from)-hm(b.from));
}
const hasStudy=d=>S.settings.study.days.includes(wd(d))&&!(S.flags[d]||{}).dayOff;
const tasksFor=d=>S.tasks.filter(t=>t.date===d);
const PARTS=[['morning','Morning'],['afternoon','Afternoon'],['evening','Evening'],['any','Any time']];
function ensurePlanned(d){
  const T=today(); if(d<T||S.planned[d]) return;
  if(d===T) S.tasks.filter(t=>!t.done&&!t.sample&&t.date&&t.date<T).forEach(t=>{t.date=T;t.main=false;t.carried=true});
  const r=S.ielts.rhythm[wd(d)], ex=examMode(d);
  if(ex&&!S.tasks.some(t=>t.ref==='ielts:'+d)) S.tasks.push({id:uid(),title:'IELTS minimum · 15 words',date:d,part:'evening',mins:15,track:'ielts',ref:'ielts:'+d,auto:true});
  else if(!ex&&r&&r.t&&!S.tasks.some(t=>t.ref==='ielts:'+d)) S.tasks.push({id:uid(),title:r.t+' · '+topicFor(d),date:d,part:'morning',mins:r.m,track:'ielts',ref:'ielts:'+d,auto:true});
  S.deadlines.forEach(dl=>dl.steps.forEach(st=>{
    if(st.done||S.tasks.some(t=>t.ref==='step:'+st.id)) return;
    if(st.date===d||(d===T&&st.date<T)){const m=modById(dl.module);S.tasks.push({id:uid(),title:(m?shortMod(m.name)+': ':'')+st.title,date:d,part:'evening',mins:30,track:'wiut',ref:'step:'+st.id,auto:true})}
  }));
  if(ex){ // exam mode: WIUT revision takes the study block
    tasksFor(d).filter(t=>t.track==='wiut'&&t.auto&&!t.done).forEach(t=>t.part='morning');
    const exm=S.deadlines.filter(x=>x.type==='exam'&&x.due>=d).sort((a,b)=>a.due<b.due?-1:1)[0];
    if(exm&&!tasksFor(d).some(t=>t.track==='wiut')&&!S.tasks.some(t=>t.ref==='rev:'+d)) S.tasks.push({id:uid(),title:'Revise: '+exm.name,date:d,part:'morning',mins:60,track:'wiut',ref:'rev:'+d,auto:true});
  }
  const day=tasksFor(d);
  if(!day.some(t=>t.main)){
    const urgent=day.find(t=>t.ref&&t.ref.startsWith('step:')&&(()=>{const dl=S.deadlines.find(x=>x.steps.some(s=>'step:'+s.id===t.ref));return dl&&daysBetween(d,dl.due)<=3})());
    const pick=urgent||(ex&&day.find(t=>t.track==='wiut'&&!t.done))||day.find(t=>t.track==='ielts')||day.find(t=>!t.done);
    if(pick) pick.main=true;
  }
  const rest=tasksFor(d).filter(t=>!t.main&&!t.done);
  if(rest.length>S.settings.maxTasks){rest.sort((a,b)=>(b.auto|0)-(a.auto|0)).slice(0,rest.length-S.settings.maxTasks).forEach(t=>t.date=addDays(d,1))}
  S.planned[d]=true; save();
}
function orderDay(d){
  const pi=p=>({morning:0,afternoon:1,evening:2,any:3}[p||'any']);
  return tasksFor(d).sort((a,b)=>(b.main|0)-(a.main|0)||pi(a.part)-pi(b.part));
}
function pickNow(d){const sk=S.skipped[d]||[];const l=orderDay(d).filter(t=>!t.done);return l.find(t=>!sk.includes(t.id))||l[0]||null}
function shortTask(d,not){return orderDay(d).find(t=>!t.done&&t!==not&&t.mins&&t.mins<=20)||null}
function minsDone(d){const l=S.minLog[d]||{};return S.minimums.filter(m=>l[m.id]).length}
function streak(id){let n=0,d=today();if(!(S.minLog[d]||{})[id]) d=addDays(d,-1);while((S.minLog[d]||{})[id]){n++;d=addDays(d,-1)}return n}
function showedUp(d){const main=tasksFor(d).find(t=>t.main);return !!main&&main.done&&minsDone(d)===S.minimums.length}
function focusMins(d){return S.focusLog.filter(f=>f.date===d).reduce((a,f)=>a+f.mins,0)}
function nearestDeadline(){const T=today();return S.deadlines.filter(x=>x.due>=T).sort((a,b)=>a.due<b.due?-1:1)[0]}
function overall(o){const a=(o.L+o.R+o.W+o.S)/4;return Math.round(a*2)/2}
function setTaskDone(t,v){t.done=v;if(t.ref&&t.ref.startsWith('step:')){const id=t.ref.slice(5);S.deadlines.forEach(dl=>dl.steps.forEach(s=>{if(s.id===id)s.done=v}))}}

/* ---------- plain-words parser ---------- */
function parseTask(text){
  let s=' '+text+' ', o={date:today(),part:null,mins:null,at:null,track:null};
  const cut=re=>{const m=s.match(re);if(m)s=s.replace(m[0],' ');return m};
  let m;
  if(m=cut(/\s(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours)\b/i)) o.mins=Math.round(parseFloat(m[1])*60);
  if(m=cut(/\s(\d+)\s*(m|min|mins|minutes)\b/i)) o.mins=+m[1];
  if(cut(/\s(tomorrow|tmrw)\b/i)) o.date=addDays(today(),1);
  else if(cut(/\s(today|tonight)\b/i)) o.date=today();
  else if(m=cut(/\sin\s(\d+)\sdays?\b/i)) o.date=addDays(today(),+m[1]);
  else if(m=cut(/\s(on\s)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|wed|thu|fri|sat)\b/i)){const k=m[2].slice(0,3).toLowerCase();const t=['sun','mon','tue','wed','thu','fri','sat'].indexOf(k);let n=(t-wd(today())+7)%7||7;o.date=addDays(today(),n)}
  if(m=cut(/\s(?:on\s)?(\d{1,2})(?:st|nd|rd|th)?\s(?:of\s)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i)){const mo=MON.findIndex(x=>x.toLowerCase()===m[2].slice(0,3).toLowerCase());let y=new Date().getFullYear();let c=iso(new Date(y,mo,+m[1]));if(c<today())c=iso(new Date(y+1,mo,+m[1]));o.date=c}
  if(m=cut(/\s(morning|afternoon|evening|tonight)\b/i)) o.part=m[1].toLowerCase()==='tonight'?'evening':m[1].toLowerCase();
  if(m=cut(/\s(at\s)?(\d{1,2}):(\d{2})\b/i)) o.at=pad(+m[2])+':'+m[3];
  else if(m=cut(/\s(at\s)?(\d{1,2})\s?(am|pm)\b/i)){let h=+m[2]%12;if(m[3].toLowerCase()==='pm')h+=12;o.at=pad(h)+':00'}
  if(o.at&&!o.part){const h=+o.at.slice(0,2);o.part=h<12?'morning':h<17?'afternoon':'evening'}
  const low=text.toLowerCase();
  if(/ielts|writing task|speaking|cue card|reading passage|listening|vocab/.test(low)) o.track='ielts';
  else if(/coursework|wiut|module|lecture|seminar|exam|essay/.test(low)||S.modules.some(md=>low.includes(md.name.toLowerCase().split(' ')[0]))) o.track='wiut';
  o.title=s.replace(/\s+/g,' ').trim().replace(/^\w/,c=>c.toUpperCase());
  return o;
}

/* ---------- view stack ---------- */
const views=$('#views'); let stack=[], curTab='today', planSel=null, editMode={};
const PAGES={};
function renderView(v){
  const r=PAGES[v.fn](...v.args); const st=v.el.scrollTop; v.el.classList.toggle('noanim',!!v.drawn); v.drawn=true;
  v.el.innerHTML=r.html||r; v.el.scrollTop=st; r.after&&r.after(v.el);
}
function refresh(){stack.forEach(renderView)}
function mountRoot(fn){
  views.innerHTML=''; stack=[];
  const el=document.createElement('div');el.className='view';views.appendChild(el);
  const v={fn,args:[],el};stack.push(v);renderView(v);
  $$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===fn));
}
function push(fn,...args){
  const el=document.createElement('div');el.className='view push';views.appendChild(el);
  const v={fn,args,el};stack.push(v);renderView(v);
  const under=stack[stack.length-2].el;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.remove('push');under.classList.add('under')}));
  history.pushState({l:1},'');
}
function popPage(){
  if(stack.length<2) return false;
  const v=stack.pop(); v.el.classList.add('push'); stack[stack.length-1].el.classList.remove('under');
  setTimeout(()=>v.el.remove(),400); refresh(); return true;
}
let layers=[];
function closeTop(){
  const l=layers.pop(); if(l){l.close();return true}
  return popPage();
}
window.addEventListener('popstate',()=>{closeTop()});
history.replaceState({root:1},'');
const back=()=>history.back();

/* ---------- sheets / toast / menu ---------- */
function sheet(html,bind){
  const dim=document.createElement('div');dim.className='dim';
  const sh=document.createElement('div');sh.className='sheet';sh.innerHTML='<div class="grab"></div>'+html;
  $('#app').append(dim,sh);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{dim.classList.add('in');sh.classList.add('in')}));
  const layer={close(){dim.classList.remove('in');sh.classList.remove('in');setTimeout(()=>{dim.remove();sh.remove()},380);layer.onclose&&layer.onclose()},el:sh};
  layers.push(layer); history.pushState({l:1},'');
  dim.onclick=back; bind&&bind(sh,layer); return layer;
}
let toastT;
function toast(msg,undo){
  $('.toast')?.remove(); const t=document.createElement('div');t.className='toast';t.innerHTML=esc(msg)+(undo?'<button>Undo</button>':'');
  $('#app').appendChild(t); requestAnimationFrame(()=>t.classList.add('in'));
  if(undo) t.querySelector('button').onclick=()=>{undo();t.remove()};
  clearTimeout(toastT); toastT=setTimeout(()=>{t.classList.remove('in');setTimeout(()=>t.remove(),400)},undo?6000:2200);
}

/* ---------- small html helpers ---------- */
const navBar=(left,right='')=>`<div class="nav">${left}${right||'<span></span>'}</div>`;
const backBtn=label=>`<button data-a="back"><svg class="bk"><use href="#i-back"/></svg>${esc(label)}</button>`;
const stepper=(a,id,val)=>`<span class="val2">${val}</span><div class="stp"><button data-a="${a}" data-id="${id}" data-d="-1">−</button><i></i><button data-a="${a}" data-id="${id}" data-d="1">+</button></div>`;
function taskRow(t,opt={}){
  const meta=[t.carried?'from yesterday':'',t.track==='ielts'?'IELTS':t.track==='wiut'?'WIUT':'',t.at?'at '+t.at:'',t.mins?t.mins+' min':''].filter(Boolean).join(' · ');
  return `<div class="cell ${t.done?'done':''}"><div class="c"><button class="circ ${t.done?'on':''}" data-a="tick" data-id="${t.id}" aria-label="Done"></button>
    <div class="tx" data-a="editTask" data-id="${t.id}" style="cursor:pointer">${t.main?'<span style="color:var(--orange)">★ </span>':''}${esc(t.title)}${meta?`<small>${esc(meta)}</small>`:''}</div>
    ${opt.start&&!t.done?`<button class="pill" data-a="focus" data-id="${t.id}">${ico('i-play')}Start</button>`:''}</div></div>`;
}
function dayListHtml(d){
  ensurePlanned(d);
  const l=orderDay(d), busy=busyFor(d); let h='';
  if(hasStudy(d)) h+=`<div class="hdr">Morning · study block ${S.settings.study.from}–${S.settings.study.to}</div>`; else h+=`<div class="hdr">Morning</div>`;
  const by=p=>l.filter(t=>(t.part||'any')===p);
  const grp=(arr,empty)=>arr.length?`<div class="group">${arr.map(t=>taskRow(t)).join('')}</div>`:(empty?`<div class="group"><div class="cell"><div class="c"><div class="tx" style="color:var(--sec);font-size:15px">${empty}</div></div></div></div>`:'');
  h+=grp(by('morning'),'Nothing yet');
  if(busy.length) h+=`<div class="hdr">Busy</div><div class="group">${busy.map(b=>`<div class="cell"><div class="c"><div class="tile" style="background:var(--gray)">${ico(b.icon)}</div><div class="tx" style="color:#3A3A3C">${esc(b.title)}</div><div class="r">${b.from}–${b.to}</div>${b.own?`<button class="minus" data-a="delBusy" data-id="${b.id}" aria-label="Remove"></button>`:''}</div></div>`).join('')}</div>`;
  if(by('afternoon').length) h+=`<div class="hdr">Afternoon</div>`+grp(by('afternoon'));
  h+=`<div class="hdr">Evening</div>`+grp(by('evening'),'Nothing yet');
  if(by('any').length) h+=`<div class="hdr">Any time</div>`+grp(by('any'));
  h+=`<div class="group" style="margin-top:14px"><div class="cell tap" data-a="addTask" data-date="${d}"><div class="c"><div class="addc">+</div><div class="tx link">Add task</div></div></div></div>`;
  return h;
}

/* ---------- TODAY ---------- */
const TILE_DEF={
  now:{name:'Now',color:'var(--acc)',icon:'i-play',f:1},next:{name:'Next busy',color:'var(--orange)',icon:'i-clock'},every:{name:'Every day',color:'var(--green)',icon:'i-check'},
  deadline:{name:'Deadline',color:'var(--red)',icon:'i-cal'},focus:{name:'Focus today',color:'var(--indigo,#5856D6)',icon:'i-bolt'},
  ielts:{name:'IELTS band',color:'var(--teal)',icon:'i-book'},words:{name:'Words due',color:'var(--purple)',icon:'i-cards'},speak:{name:'Speaking streak',color:'var(--pink)',icon:'i-mic'}};
function tileHtml(id,T,now){
  const D=TILE_DEF[id]; if(!D) return '';
  let num='—',nm=D.name.replace(' busy',''),val='',a='';
  if(id==='now'){num=now?(now.mins?now.mins+'′':'▶'):'✓';val=now?now.title.split(' · ')[0]:'All done';a='dayList'}
  if(id==='next'){const nx=busyFor(T).find(b=>hm(b.to)>nowMin());nm='Next';if(nx){num=hm(nx.from)<=nowMin()?'now':nx.from;val=nx.title}else val='Nothing busy';a='plan'}
  if(id==='every'){num=minsDone(T)+'/'+S.minimums.length;val=S.minimums.filter(m=>(S.minLog[T]||{})[m.id]).map(m=>m.name.split(' ')[0]).join(', ')||'Not started';a='minimums'}
  if(id==='deadline'){const dl=nearestDeadline();if(dl){const n=daysBetween(T,dl.due);num=n===0?'today':n+'d';const m=modById(dl.module);val=dl.name+(m?' · '+shortMod(m.name):'')}else{num='+';val='Add deadline'}a='wiut'}
  if(id==='ielts'){num=overall(S.ielts.now).toFixed(1);val='goal '+overall(S.ielts.goal).toFixed(1);a='ielts'}
  if(id==='words'){num=S.ielts.words.filter(w=>w.due<=T).length;val='to review';a='words'}
  if(id==='speak'){num=streak('speak');val='days in a row';a='speaking'}
  if(id==='focus'){const f=focusMins(T),g=S.settings.focusGoal;return `<button class="st wide" data-a="open" data-p="week"><div class="tile" style="background:${D.color}">${ico(D.icon)}</div><div><div class="nm">Focus today</div><div class="val">${f} min of ${g>=60?(g/60)+' h':g+' min'}</div></div><div class="bar"><i style="width:${Math.min(100,f/g*100)}%"></i></div></button>`}
  return `<button class="st" data-a="open" data-p="${a}"><div class="top"><div class="tile" style="background:${D.color}">${ico(D.icon,D.f?'f':'')}</div><div class="num">${esc(num)}</div></div><div class="nm">${esc(nm)}</div><div class="val">${esc(val)}</div></button>`;
}
PAGES.today=()=>{
  const T=today(); ensurePlanned(T);
  const f=flagsOf(T), now=pickNow(T), sh=shortTask(T,now), left=orderDay(T).filter(t=>!t.done&&t!==now&&t!==sh).length;
  const total=tasksFor(T).length, main=tasksFor(T).filter(t=>t.main).length;
  let h=navBar('<span></span>',`<button data-a="todayMenu" aria-label="More">${ico('i-more','ico')}</button>`)+`<div class="lt">Today</div><div class="lsub">${fmtLong(T)}${f.dayOff?' · day off':''}</div>`;
  if(!f.planOk&&total) h+=`<div class="plan"><div class="tx">Today is planned<small>${main} main + ${total-main} task${total-main===1?'':'s'}</small></div><button class="pill t" data-a="open" data-p="dayList">Change</button><button class="pill" data-a="planOk">Looks good</button></div>`;
  h+=`<div class="smart">${S.settings.tiles.map(id=>tileHtml(id,T,now)).join('')}</div>`;
  h+=`<div class="hdr">Now</div>`;
  if(now) h+=`<div class="group">${taskRow(now,{start:1})}<div class="cell tap" data-a="skip" data-id="${now.id}"><div class="c"><div class="tx link" style="font-size:15px">Not now — show the next one</div></div></div></div>`;
  else h+=`<div class="empty"><b>${total?'All done for today':'Nothing planned'}</b>${total?'Rest, or tap + to add something.':'Tap + to add a task.'}</div>`;
  if(sh) h+=`<div class="hdr">Got 15 minutes?</div><div class="group">${taskRow(sh)}</div>`;
  if(left) h+=`<div class="group" style="margin-top:14px"><div class="cell tap" data-a="open" data-p="dayList"><div class="c"><div class="tx link">${left} more today</div>${chev}</div></div></div>`;
  return h;
};
PAGES.dayList=(d=today())=>navBar(backBtn('Today'),`<button data-a="addTask" data-date="${d}">${ico('i-plus','ico')}</button>`)+`<div class="lt">${d===today()?'Today':fmtShort(d)}</div><div class="lsub">${fmtLong(d)}</div>`+dayListHtml(d)+`<div class="foot">Tap a task to change it. Unfinished tasks move to tomorrow by themselves.</div>`;

/* ---------- PLAN ---------- */
PAGES.plan=()=>{
  const T=today(); if(!planSel) planSel=addDays(T,1);
  const d0=parseIso(planSel), mon=addDays(planSel,-((d0.getDay()+6)%7));
  if(planSel<=addDays(T,1)) ensurePlanned(planSel);
  const lab=planSel===T?'Today':planSel===addDays(T,1)?'Tomorrow':'';
  let strip='';for(let i=0;i<7;i++){const d=addDays(mon,i);strip+=`<button class="${d===planSel?'sel':''} ${d===T?'tdy':''} ${holidayOf(d)?'hol':''}" data-a="planDay" data-d="${d}">${DAYS1[wd(d)]}<b>${parseIso(d).getDate()}</b><i class="${tasksFor(d).length?'':'no'}"></i></button>`}
  return navBar(`<button data-a="planWeek" data-d="-7">‹ Week</button>`,`<button data-a="planWeek" data-d="7">Week ›</button>`)+`<div class="lt">Plan</div><div class="lsub">${lab?lab+' · ':''}${fmtLong(planSel)}</div>${planCalLine(planSel)}<div class="strip" style="margin-top:12px">${strip}</div>`+dayListHtml(planSel)+
   (planSel>addDays(T,1)?`<div class="foot">Days after tomorrow are filled by the app the night before. You can add things already.</div>`:`<div class="foot">The app builds each day at night from your tracks and what's left. Change anything here.</div>`);
};

/* ---------- TRACKS ---------- */
PAGES.tracks=()=>{
  const T=today(), dl=nearestDeadline();
  let h=navBar('<span></span>',`<button data-a="open" data-p="settings">${ico('i-gear','ico')}</button>`)+`<div class="lt">Tracks</div>`;
  h+=`<div class="group" style="margin-top:14px">
   <div class="cell tap" data-a="open" data-p="ielts"><div class="c"><div class="tile sq" style="background:var(--acc)">${ico('i-book')}</div><div class="tx">IELTS<small>${overall(S.ielts.now).toFixed(1)} → ${overall(S.ielts.goal).toFixed(1)} · ${esc(topicFor(T))}</small></div>${chev}</div></div>
   <div class="cell tap" data-a="open" data-p="wiut"><div class="c"><div class="tile sq" style="background:var(--teal)">${ico('i-cap')}</div><div class="tx">WIUT<small>${S.modules.filter(m=>!m.archived).length} modules${dl?' · next: '+esc(dl.name)+' '+fmtShort(dl.due):''}</small></div>${chev}</div></div></div>`;
  h+=`<div class="hdr">Folders · new notes come from the + menu</div><div class="group">${S.folders.map(f=>`<div class="cell tap" data-a="open" data-p="folder" data-id="${f.id}"><div class="c"><div class="tile sq" style="background:${f.color}">${ico('i-folder')}</div><div class="tx">${esc(f.name)}</div><div class="r">${S.notes.filter(n=>n.folder===f.id).length} ${chev}</div></div></div>`).join('')}
   <div class="cell tap" data-a="newFolder"><div class="c"><div class="addc">+</div><div class="tx link">New folder</div></div></div></div>`;
  return h;
};

/* ---------- IELTS ---------- */
const SK={L:'Listening',R:'Reading',W:'Writing',S:'Speaking'};
PAGES.ielts=()=>{
  const T=today(), I=S.ielts, wk=topicIndexFor(T)+1, top=topicFor(T);
  const mon=T<I.start?I.start:addDays(T,-((wd(T)+6)%7));
  let h=navBar(backBtn('Tracks'),`<button data-a="open" data-p="goals">Goals</button>`)+`<div class="lt">IELTS</div>`;
  h+=`<div class="hero" style="margin-top:12px"><div class="row"><div><small>Now → goal</small><div class="big">${overall(I.now).toFixed(1)} → ${overall(I.goal).toFixed(1)}</div></div><div style="text-align:right"><small>${I.exam?'Exam '+fmtShort(I.exam)+' · '+daysBetween(T,I.exam)+' days':'Week '+wk+' of '+I.topics.length}</small><div style="font-size:20px;font-weight:700">${esc(top)}</div></div></div></div>`;
  h+=`<div class="skills">${Object.keys(SK).map(k=>`<div class="sk"><div class="n">${SK[k]}</div><div class="v">${I.now[k].toFixed(1)} <span>/ ${I.goal[k].toFixed(1)}</span></div><div class="b"><i style="width:${Math.min(100,I.now[k]/I.goal[k]*100)}%"></i></div></div>`).join('')}</div>`;
  h+=`<div class="hdr">${T<I.start?'Starts '+fmtShort(I.start):'This week'} · ${esc(T<I.start?topicFor(I.start):top)}</div><div class="group">`;
  for(let i=0;i<7;i++){const d=addDays(mon,i),r=I.rhythm[wd(d)];if(!r||!r.t)continue;const t=S.tasks.find(x=>x.ref==='ielts:'+d);
    h+=`<div class="cell ${t&&t.done?'done':''}"><div class="c"><button class="circ ${t&&t.done?'on':''}" ${t?`data-a="tick" data-id="${t.id}"`:'disabled style="opacity:.4"'}></button><div class="tx">${DAYL[wd(d)].slice(0,3)} · ${esc(r.t)}</div>${d===T?'<span class="tag">today</span>':''}</div></div>`}
  h+=`</div><div class="hdr">Library · ${esc(top)}</div><div class="group">
   <div class="cell tap" data-a="open" data-p="speaking"><div class="c"><div class="tile sq" style="background:var(--green)">${ico('i-mic')}</div><div class="tx">Speaking — record yourself</div>${chev}</div></div>
   <div class="cell tap" data-a="open" data-p="writing"><div class="c"><div class="tile sq" style="background:var(--blue)">${ico('i-pen')}</div><div class="tx">Writing questions</div>${chev}</div></div>
   <div class="cell tap" data-a="open" data-p="words"><div class="c"><div class="tile sq" style="background:var(--acc)">${ico('i-cards')}</div><div class="tx">Words &amp; flashcards</div><div class="r">${I.words.filter(w=>w.due<=T).length} due ${chev}</div></div></div>
   <div class="cell tap" data-a="open" data-p="mistakes"><div class="c"><div class="tile sq" style="background:var(--red)">${ico('i-doc')}</div><div class="tx">My mistakes</div><div class="r">${I.mistakes.length} ${chev}</div></div></div>
   <div class="cell"><div class="c"><div class="tile sq" style="background:var(--orange)">${ico('i-book')}</div><div class="tx">Articles &amp; podcasts<small>Next step: I fill these from your Telegram channels</small></div></div></div></div>`;
  return h;
};
PAGES.goals=()=>{
  const I=S.ielts, T=today();
  let h=navBar(backBtn('IELTS'))+`<div class="lt">Goals</div><div class="hdr">Band now</div><div class="group">`+
   Object.keys(SK).map(k=>`<div class="cell"><div class="c"><div class="tx">${SK[k]}</div>${stepper('band','now.'+k,I.now[k].toFixed(1))}</div></div>`).join('')+`<div class="cell"><div class="c"><div class="tx" style="font-weight:600">Overall</div><span class="val2" style="font-weight:700">${overall(I.now).toFixed(1)}</span></div></div></div>`+
   `<div class="hdr">Goal</div><div class="group">`+Object.keys(SK).map(k=>`<div class="cell"><div class="c"><div class="tx">${SK[k]}</div>${stepper('band','goal.'+k,I.goal[k].toFixed(1))}</div></div>`).join('')+`<div class="cell"><div class="c"><div class="tx" style="font-weight:600">Overall</div><span class="val2" style="font-weight:700">${overall(I.goal).toFixed(1)}</span></div></div></div>`+
   `<div class="group" style="margin-top:14px"><div class="cell"><div class="c"><div class="tx">Exam date</div>${I.exam?`<input type="date" value="${I.exam}" data-ch="exam">`:''}<button class="sw ${I.exam?'on':''}" data-a="examSw"></button></div></div></div>`+
   `<div class="hdr">Topics · current is marked</div><div class="group">`+I.topics.map((t,i)=>`<div class="cell"><div class="c"><div class="tx" data-a="curTopic" data-i="${i}" style="cursor:pointer">${i+1} · ${esc(t)}</div>${i===topicIndexFor(T)%I.topics.length?'<span class="tag">now</span>':''}<div class="grip"><button data-a="moveTopic" data-i="${i}" data-d="-1">▲</button><button data-a="moveTopic" data-i="${i}" data-d="1">▼</button></div><button class="minus" data-a="delTopic" data-i="${i}"></button></div></div>`).join('')+
   `<div class="cell tap" data-a="addTopic"><div class="c"><div class="addc">+</div><div class="tx link">Add topic</div></div></div></div><div class="foot">Tap a topic to make it this week's topic.</div>`+
   `<div class="hdr">Week rhythm</div><div class="group">`+[1,2,3,4,5,6,0].map(w=>{const r=I.rhythm[w]||{};return `<div class="cell tap" data-a="rhythm" data-w="${w}"><div class="c"><div class="tx">${DAYL[w]}</div><div class="r">${r.t?esc(r.t)+' · '+r.m+'′':'Rest'} ${chev}</div></div></div>`}).join('')+`</div>`;
  return h;
};

/* speaking */
const CUES={Education:[['Describe a teacher who influenced you.',['who this teacher was','what they taught you','how they taught','and explain why they influenced you']],['Describe a skill you learned outside school.',['what the skill is','how you learned it','how long it took','and explain why it is useful']],['Describe a subject you enjoyed at school.',['what it was','who taught it','what you learned','and explain why you enjoyed it']]],
  'Crime and justice':[['Describe a time you saw someone break a rule.',['where it happened','what they did','how people reacted','and explain how you felt']]],
  Environment:[['Describe a place in nature you like.',['where it is','how often you go','what you do there','and explain why you like it']]],
  Technology:[['Describe a piece of technology you use every day.',['what it is','when you got it','how you use it','and explain how life would be without it']]]};
const GEN=t=>[[`Describe something about ${t.toLowerCase()} that matters to you.`,['what it is','when you first noticed it','how it affects people','and explain why it matters to you']]];
let cueIdx=0;
PAGES.speaking=()=>{
  const top=topicFor(today()), list=CUES[top]||GEN(top), c=list[cueIdx%list.length], owner='speak:'+top;
  return {html:navBar(backBtn('IELTS'),`<button data-a="nextCue">Next card</button>`)+`<div class="lt" style="font-size:28px">Speaking Part 2</div><div class="lsub">${esc(top)}</div>
   <div class="cue" style="margin-top:12px"><b>${esc(c[0])}</b><ul>${c[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="chips">${S.ielts.words.filter(w=>w.topic===top).slice(0,4).map(w=>`<span class="tag">try: ${esc(w.w)}</span>`).join('')}</div></div>
   <div class="group" style="margin-top:12px"><div class="cell tap" data-a="record" data-owner="${owner}" data-title="${esc(c[0])}"><div class="c"><div class="tile" style="background:var(--red)">${ico('i-mic')}</div><div class="tx">Record my answer<small>1 min to prepare, up to 2 min to speak</small></div>${chev}</div></div></div>
   <div class="hdr">My recordings</div><div id="recs"><div class="empty">Loading…</div></div>
   <div class="foot">AI feedback (vocabulary, grammar, coherence — not fluency) comes when the app is connected to our AI worker.</div>`,
   after:el=>fillFiles(owner,$('#recs',el),'No recordings yet.')};
};
async function fillFiles(owner,box,emptyText){
  if(!box) return; const l=await flist(owner);
  box.innerHTML=l.length?`<div class="group">${l.map(f=>{const url=URL.createObjectURL(f.blob);const isA=f.type.startsWith('audio');
    return `<div class="cell"><div class="c" style="flex-wrap:wrap"><div class="tx">${esc(f.name)}<small>${new Date(f.date).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}${f.dur?' · '+Math.round(f.dur)+' s':''}</small>${isA?`<audio controls src="${url}"></audio>`:''}</div>${isA?'':`<a class="pill t" href="${url}" target="_blank">Open</a>`}<button class="minus" data-a="delFile" data-id="${f.id}"></button></div></div>`}).join('')}</div>`:`<div class="empty">${emptyText}</div>`;
}
const WQ={Education:['Some people think universities should provide graduates with the knowledge and skills needed in the workplace. Others think the true function of a university should be to give access to knowledge for its own sake. Discuss both views and give your own opinion.','Many people believe that children should start school at a very early age. To what extent do you agree or disagree?','In some countries, students pay high tuition fees for university. Do the advantages of free higher education outweigh the disadvantages?','Some people say that the main purpose of schools is to turn children into good citizens and workers, rather than to benefit them as individuals. To what extent do you agree?'],
  'Crime and justice':['Some people think that the best way to reduce crime is to give longer prison sentences. Others believe there are better alternatives. Discuss both views and give your opinion.','Young people who commit crimes should be punished in the same way as adults. To what extent do you agree or disagree?']};
PAGES.writing=()=>{
  const top=topicFor(today()), l=WQ[top]||[`Write about a problem connected with ${top.toLowerCase()} and suggest solutions.`];
  return navBar(backBtn('IELTS'))+`<div class="lt" style="font-size:28px">Writing questions</div><div class="lsub">${esc(top)} · Task 2</div><div class="group" style="margin-top:12px">${l.map((q,i)=>`<div class="cell"><div class="c" style="align-items:flex-start"><div class="tx" style="font-size:15.5px;line-height:1.4">${esc(q)}</div><button class="pill t" data-a="qToTask" data-i="${i}">+ Plan</button></div></div>`).join('')}</div><div class="foot">“+ Plan” puts the essay into your next free study morning. More questions from your Telegram channels come next.</div>`;
};
PAGES.words=()=>{
  const T=today(), I=S.ielts, due=I.words.filter(w=>w.due<=T);
  return navBar(backBtn('IELTS'),`<button data-a="addWord">${ico('i-plus','ico')}</button>`)+`<div class="lt">Words</div><div class="lsub">${I.words.length} words · ${due.length} to review today</div>`+
   (due.length?`<button class="pill" style="margin-top:14px;width:100%;justify-content:center;padding:14px" data-a="review">${ico('i-play')}Review ${due.length} words</button>`:'')+
   `<div class="hdr">All words</div><div class="group">${I.words.map(w=>`<div class="cell"><div class="c"><div class="tx">${esc(w.w)}<small>${esc(w.m)}${w.topic?' · '+esc(w.topic):''}</small></div><div class="r">${w.due<=T?'<span class="tag">due</span>':fmtShort(w.due)}</div><button class="minus" data-a="delWord" data-id="${w.id}"></button></div></div>`).join('')||'<div class="empty">No words yet</div>'}</div><div class="foot">Each word comes back after 1, 3, 7, 21 and 60 days. Forget it — it starts again.</div>`;
};
PAGES.mistakes=()=>navBar(backBtn('IELTS'),`<button data-a="addMistake">${ico('i-plus','ico')}</button>`)+`<div class="lt">Mistakes</div><div class="group" style="margin-top:14px">${S.ielts.mistakes.map(m=>`<div class="cell"><div class="c"><div class="tx"><span style="color:var(--red);text-decoration:line-through">${esc(m.bad)}</span><small style="color:#248A3D;font-weight:600">${esc(m.good)}</small></div><button class="minus" data-a="delMistake" data-id="${m.id}"></button></div></div>`).join('')||'<div class="empty"><b>No mistakes yet</b>Add one with +. Later the AI checks add them by themselves.</div>'}</div>`;

/* ---------- WIUT ---------- */
PAGES.wiut=()=>{
  const T=today(), ed=editMode.wiut, act=S.modules.filter(m=>!m.archived), old=S.modules.filter(m=>m.archived);
  const dls=S.deadlines.slice().sort((a,b)=>a.due<b.due?-1:1);
  let h=navBar(backBtn('Tracks'),`<button class="${ed?'b':''}" data-a="editWiut">${ed?'Done':'Edit'}</button>`)+`<div class="lt">WIUT</div><div class="lsub">${act.length} modules</div>`;
  h+=`<div class="hdr">Deadlines</div><div class="group">${dls.map(dl=>{const m=modById(dl.module),n=daysBetween(T,dl.due),dn=dl.steps.filter(s=>s.done).length;
     return `<div class="cell tap" ${ed?'':`data-a="editDeadline" data-id="${dl.id}"`}><div class="c">${ed?`<button class="minus" data-a="delDeadline" data-id="${dl.id}"></button>`:`<div class="tile" style="background:${n<0?'var(--gray)':n<=3?'var(--red)':'var(--orange)'}">${ico('i-cal')}</div>`}<div class="tx">${esc(dl.name)}<small>${m?esc(m.name)+' · ':''}${fmtShort(dl.due)}${dl.steps.length?' · '+dn+'/'+dl.steps.length+' steps':''}</small></div><div class="r">${n<0?'past':n===0?'today':n+' d'} ${ed?'':chev}</div></div></div>`}).join('')}
   <div class="cell tap" data-a="editDeadline"><div class="c"><div class="addc">+</div><div class="tx link">Add deadline</div></div></div></div>`;
  h+=`<div class="hdr">Modules</div><div class="group">${act.map((m,i)=>`<div class="cell tap" ${ed?'':`data-a="open" data-p="module" data-id="${m.id}"`}><div class="c">${ed?`<button class="minus" data-a="archMod" data-id="${m.id}"></button>`:`<div class="tile sq" style="background:${m.color}">${ico('i-doc')}</div>`}<div class="tx" ${ed?`data-a="renameMod" data-id="${m.id}" style="cursor:pointer"`:''}>${esc(m.name)}</div>${ed?`<div class="grip"><button data-a="moveMod" data-id="${m.id}" data-d="-1">▲</button><button data-a="moveMod" data-id="${m.id}" data-d="1">▼</button></div>`:chev}</div></div>`).join('')}
   <div class="cell tap" data-a="addMod"><div class="c"><div class="addc">+</div><div class="tx link">Add module</div></div></div></div>`;
  if(old.length) h+=`<div class="hdr">Old modules</div><div class="group">${old.map(m=>`<div class="cell"><div class="c"><div class="tx" style="color:var(--sec)">${esc(m.name)}</div><button class="pill t" data-a="unarch" data-id="${m.id}">Bring back</button></div></div>`).join('')}</div>`;
  h+=ed?`<div class="foot">Red minus moves a module to “Old modules” with its notes. Tap a name to rename it.</div>`:'';
  return h;
};
PAGES.module=id=>{
  const m=modById(id); if(!m) return navBar(backBtn('WIUT'));
  const owner='mod:'+id, notes=S.notes.filter(n=>n.folder===owner).sort((a,b)=>b.upd-a.upd), dls=S.deadlines.filter(d=>d.module===id);
  return {html:navBar(backBtn('WIUT'))+`<div class="lt" style="font-size:28px">${esc(m.name)}</div>`+
   (dls.length?`<div class="hdr">Deadlines</div><div class="group">${dls.map(dl=>`<div class="cell tap" data-a="editDeadline" data-id="${dl.id}"><div class="c"><div class="tx">${esc(dl.name)}<small>${fmtShort(dl.due)}</small></div>${chev}</div></div>`).join('')}</div>`:'')+
   `<div class="hdr">Notes</div><div class="group">${notes.map(n=>noteRow(n)).join('')}<div class="cell tap" data-a="newNote" data-f="${owner}"><div class="c"><div class="addc">+</div><div class="tx link">New note</div></div></div></div>`+
   `<div class="hdr">Photos, PDFs, recordings</div><div class="group"><label class="cell tap"><div class="c"><div class="addc">+</div><div class="tx link">Add photo or PDF</div></div><input type="file" accept="image/*,application/pdf" hidden data-file="${owner}"></label>
   <div class="cell tap" data-a="record" data-owner="${owner}" data-title="Lecture"><div class="c"><div class="addc" style="background:var(--red)">●</div><div class="tx link">Record a lecture</div></div></div></div><div id="mfiles" style="margin-top:12px"></div><div class="foot">AI summary of lecture recordings comes with the AI worker.</div>`,
   after:el=>fillFiles(owner,$('#mfiles',el),'Nothing added yet.')};
};

/* ---------- folders, notes, pics ---------- */
const noteRow=n=>`<div class="cell tap" data-a="open" data-p="note" data-id="${n.id}"><div class="c"><div class="tx">${esc(n.title||n.body.split('\n')[0]||'New note')}<small>${new Date(n.upd).toLocaleDateString('en-GB',{day:'numeric',month:'short'})} · ${esc((n.body||'').replace(/\n/g,' ').slice(0,60))}</small></div>${chev}</div></div>`;
PAGES.folder=id=>{
  const f=S.folders.find(x=>x.id===id); if(!f) return navBar(backBtn('Tracks'));
  const notes=S.notes.filter(n=>n.folder===id).sort((a,b)=>b.upd-a.upd), owner='folder:'+id;
  return {html:navBar(backBtn('Tracks'),`<button data-a="folderMenu" data-id="${id}">${ico('i-more','ico')}</button>`)+`<div class="lt">${esc(f.name)}</div>
   <div class="group" style="margin-top:14px">${notes.map(noteRow).join('')}<div class="cell tap" data-a="newNote" data-f="${id}"><div class="c"><div class="addc">+</div><div class="tx link">New note</div></div></div></div>
   <div class="hdr">Voice notes</div><div id="ffiles"></div>`,after:el=>fillFiles(owner,$('#ffiles',el),'No voice notes.')};
};
PAGES.note=id=>{
  const n=S.notes.find(x=>x.id===id); if(!n) return navBar(backBtn('Back'));
  return {html:navBar(backBtn('Back'),`<button data-a="delNote" data-id="${id}" class="danger" style="color:var(--red)">Delete</button>`)+`<input class="ned-title" placeholder="Heading (optional)" value="${esc(n.title)}" data-note="${id}" data-k="title"><textarea class="ned-body" placeholder="Start writing…" data-note="${id}" data-k="body">${esc(n.body)}</textarea>`,
   after:el=>{const ta=$('.ned-body',el);if(!n.body&&!n.title)setTimeout(()=>ta.focus(),420)}};
};
PAGES.pics=()=>navBar(backBtn('Tracks'))+`<div class="lt">AI pictures</div><div class="group" style="margin-top:14px"><div class="cell"><div class="c"><input class="inp" id="picp" placeholder="Describe a picture…"><button class="pill" data-a="makePic">Make</button></div></div></div>
  <div class="foot">Just for fun. In the real app this calls our AI worker; here it saves your idea so we can test the flow.</div>
  <div class="group" style="margin-top:14px">${S.pics.map(p=>`<div class="cell"><div class="c"><div class="tile sq" style="background:var(--pink)">${ico('i-spark')}</div><div class="tx">${esc(p.prompt)}<small>${fmtShort(p.date)} · waiting for AI</small></div><button class="minus" data-a="delPic" data-id="${p.id}"></button></div></div>`).join('')||'<div class="empty">No pictures yet</div>'}</div>`;

/* ---------- WEEK ---------- */
PAGES.week=()=>{
  const T=today(), mon=addDays(T,-((wd(T)+6)%7)); let dots='',bars='';const fm=[];
  for(let i=0;i<7;i++){const d=addDays(mon,i);fm.push(focusMins(d))}
  const mx=Math.max(60,...fm);
  for(let i=0;i<7;i++){const d=addDays(mon,i),ok=showedUp(d);dots+=`<div>${DAYS1[wd(d)]}<b class="${ok?'y':d<T&&d>=S.created?'n':''} ${d===T?'t':''}"></b></div>`;
    bars+=`<div><span>${fm[i]?fm[i]+'′':''}</span><i class="${fm[i]?'':'no'}" style="height:${fm[i]/mx*100}%"></i>${DAYS1[wd(d)]}</div>`}
  const learned=S.ielts.words.filter(w=>w.box>=2).length, tot=fm.reduce((a,b)=>a+b,0);
  return navBar('<span></span>')+`<div class="lt">Week</div><div class="lsub">${fmtShort(mon)} – ${fmtShort(addDays(mon,6))}</div>
   <div class="hdr">Showed up · main thing + all minimums</div><div class="group" style="padding:10px 6px"><div class="dots">${dots}</div></div>
   <div class="hdr">Focus · ${Math.floor(tot/60)} h ${tot%60} min</div><div class="group" style="padding:14px 12px 10px"><div class="bars">${bars}</div></div>
   <div class="hdr">IELTS</div><div class="stat3"><div class="stat"><b>${topicIndexFor(T)+1}/${S.ielts.topics.length}</b><small>topic week</small></div><div class="stat"><b>${learned}</b><small>words learned</small></div><div class="stat"><b>${overall(S.ielts.now).toFixed(1)}</b><small>band now</small></div></div>
   <div class="hdr">Streaks</div><div class="group">${S.minimums.map(m=>`<div class="cell"><div class="c"><div class="tx">${esc(m.name)}</div><div class="r">${streak(m.id)} days</div></div></div>`).join('')}</div>`;
};

/* ---------- minimums ---------- */
PAGES.minimums=()=>{
  const T=today(), ed=editMode.mins, l=S.minLog[T]||{};
  return navBar(backBtn('Today'),`<button class="${ed?'b':''}" data-a="editMins">${ed?'Done':'Edit'}</button>`)+`<div class="lt">Every day</div><div class="lsub">${minsDone(T)} of ${S.minimums.length} done today</div>
   <div class="group" style="margin-top:14px">${S.minimums.map(m=>ed?`<div class="cell"><div class="c"><button class="minus" data-a="delMin" data-id="${m.id}"></button><div class="tx">${esc(m.name)}<small>${esc(m.unit)}</small></div>${stepper('minAmt',m.id,m.amount)}</div></div>`
     :`<div class="cell ${l[m.id]?'done':''}"><div class="c"><button class="circ ${l[m.id]?'on':''}" data-a="tickMin" data-id="${m.id}"></button><div class="tx">${esc(m.name)}<small>${m.amount} ${esc(m.unit)}</small></div><div class="r">🔥 ${streak(m.id)}</div></div></div>`).join('')}
   ${ed?`<div class="cell tap" data-a="addMin"><div class="c"><div class="addc">+</div><div class="tx link">Add a minimum</div></div></div>`:''}</div>
   ${ed?`<div class="hdr">Streak rule</div><div class="segm" style="margin-top:0">${[['strict','Strict'],['twice','Never miss twice'],['none','No streaks']].map(([k,n])=>`<button class="${S.settings.streak===k?'on':''}" data-a="streakRule" data-k="${k}">${n}</button>`).join('')}</div>`:`<div class="foot">Strict streak: miss one day and it starts from 0.</div>`}`;
};

/* ---------- settings ---------- */
PAGES.settings=()=>{
  const st=S.settings, blk=(k,name)=>`<div class="hdr">${name}</div><div class="group"><div class="cell"><div class="c"><div class="tx">Time</div><input type="time" value="${st[k].from}" data-ch="time" data-k="${k}.from">–<input type="time" value="${st[k].to}" data-ch="time" data-k="${k}.to"></div></div><div class="cell"><div class="c"><div class="days">${[1,2,3,4,5,6,0].map(w=>`<button class="${st[k].days.includes(w)?'on':''}" data-a="dayT" data-k="${k}" data-w="${w}">${DAYS1[w]}</button>`).join('')}</div></div></div></div>`;
  const allT=Object.keys(TILE_DEF), on=st.tiles, off=allT.filter(t=>!on.includes(t));
  return navBar(backBtn('Tracks'))+`<div class="lt">Settings</div>`+blk('study','Morning study block')+blk('work','Work')+blk('wiut','WIUT')+
   `<div class="hdr">Teacher lessons</div><div class="group"><div class="cell"><div class="c"><div class="tx">Show as busy<small>Connects when Focus becomes a real app</small></div><button class="sw ${st.teacherBusy?'on':''}" data-a="teacherSw"></button></div></div></div>`+
   `<div class="hdr">Plan</div><div class="group"><div class="cell"><div class="c"><div class="tx">Tasks a day (besides the main)</div>${stepper('maxT','x',st.maxTasks)}</div></div><div class="cell"><div class="c"><div class="tx">Focus goal a day, min</div>${stepper('fgoal','x',st.focusGoal)}</div></div></div>`+
   settingsExtra()+
   `<div class="group" style="margin-top:24px"><div class="cell tap" data-a="resetAll"><div class="c"><div class="tx" style="color:var(--red)">Start again with clean data</div></div></div></div><div class="foot">This draft keeps everything in this browser only.</div>`;
};

/* ---------- sheets ---------- */
function addTaskSheet(date,voice){
  sheet(`<div class="bar"><button data-x>Cancel</button><b>New task</b><button class="b" data-ok>Add</button></div>
   <div class="group"><div class="cell"><div class="c"><input class="inp" id="tin" placeholder="Say or type: essay due 20 December" autocomplete="off"><button class="mic" id="tmic" aria-label="Speak">${ico('i-mic')}</button></div></div></div>
   <div class="chips" id="tch"></div><div id="tdl"></div>
   <div class="group" style="margin-top:14px"><div class="cell"><div class="c"><div class="tx">Main thing of that day</div><button class="sw" id="tmain"></button></div></div></div>
   <div class="foot">Write it in plain words: day (today, tomorrow, Friday), part of the day, minutes, time (18:00).</div>`,(sh,ly)=>{
    const inp=$('#tin',sh), ch=$('#tch',sh), mn=$('#tmain',sh);
    const upd=()=>{const o=parseTask(inp.value);if(date&&!/tomorrow|today|tonight|day\b|days/i.test(inp.value))o.date=o.date===today()?date:o.date;
      const dlx=$('#tdl',sh);dlx.innerHTML=(/due|deadline|exam|essay|coursework|presentation|report/i.test(inp.value)&&o.date!==today())?`<button class="pill t" style="margin-top:10px" id="asdl">Make it a deadline with steps</button>`:'';if($('#asdl',sh))$('#asdl',sh).onclick=()=>{back();setTimeout(()=>deadlineSheet(null,{name:o.title.replace(/\b(due|deadline)\b/ig,'').replace(/\s+/g,' ').trim(),due:o.date,type:/exam/i.test(inp.value)?'exam':/presentation/i.test(inp.value)?'presentation':'coursework',module:(S.modules.find(md=>inp.value.toLowerCase().includes(md.name.toLowerCase().split(' ')[0]))||{}).id}),120)};
      ch.innerHTML=inp.value.trim()?[o.date===today()?'Today':o.date===addDays(today(),1)?'Tomorrow':fmtLong(o.date),o.part,o.mins&&o.mins+' min',o.at&&'⏰ '+o.at,o.track&&o.track.toUpperCase()].filter(Boolean).map(x=>`<span class="tag">${esc(x)}</span>`).join(''):'';return o};
    inp.oninput=upd; mn.onclick=()=>mn.classList.toggle('on');
    const ok=()=>{const o=upd();if(!o.title)return;if(mn.classList.contains('on'))S.tasks.filter(t=>t.date===o.date).forEach(t=>t.main=false);
      S.tasks.push({id:uid(),title:o.title,date:o.date,part:o.part||'any',mins:o.mins,at:o.at,track:o.track,main:mn.classList.contains('on')});save();back();refresh();toast('Added to '+(o.date===today()?'today':fmtShort(o.date)))};
    $('[data-ok]',sh).onclick=ok; inp.onkeydown=e=>{if(e.key==='Enter')ok()}; $('[data-x]',sh).onclick=back; $('#tmic',sh).onclick=()=>listen(inp,upd,$('#tmic',sh)); if(voice) setTimeout(()=>listen(inp,upd,$('#tmic',sh)),380); else setTimeout(()=>inp.focus(),350);
  });
}
function editTaskSheet(id){
  const t=S.tasks.find(x=>x.id===id); if(!t) return;
  sheet(`<div class="bar"><button data-x>Cancel</button><b>Task</b><button class="b" data-ok>Save</button></div>
   <div class="group"><div class="cell"><div class="c"><input class="inp" id="et" value="${esc(t.title)}"></div></div></div>
   <div class="segm" id="ep">${PARTS.map(([k,n])=>`<button data-k="${k}" class="${(t.part||'any')===k?'on':''}">${n}</button>`).join('')}</div>
   <div class="group"><div class="cell"><div class="c"><div class="tx">Day</div><input type="date" id="ed" value="${t.date}"></div></div>
    <div class="cell"><div class="c"><div class="tx">Minutes</div><span class="val2" id="emv">${t.mins||'—'}</span><div class="stp"><button id="emm">−</button><i></i><button id="emp">+</button></div></div></div>
    <div class="cell"><div class="c"><div class="tx">Main thing</div><button class="sw ${t.main?'on':''}" id="emain"></button></div></div></div>
   <div class="group" style="margin-top:14px"><div class="cell tap" id="edel"><div class="c"><div class="tx" style="color:var(--red)">Delete task</div></div></div></div>`,(sh)=>{
    let mins=t.mins||0, part=t.part||'any';
    $$('#ep button',sh).forEach(b=>b.onclick=()=>{part=b.dataset.k;$$('#ep button',sh).forEach(x=>x.classList.toggle('on',x===b))});
    const mv=$('#emv',sh), setM=n=>{mins=Math.max(0,n);mv.textContent=mins||'—'};
    $("#emm",sh).onclick=()=>setM(mins-5); $("#emp",sh).onclick=()=>setM(mins+5);
    $('#emain',sh).onclick=e=>e.currentTarget.classList.toggle('on');
    $('[data-x]',sh).onclick=back;
    $('[data-ok]',sh).onclick=()=>{t.title=$('#et',sh).value.trim()||t.title;t.part=part;t.mins=mins||null;const nd=$('#ed',sh).value||t.date;
      const mainOn=$('#emain',sh).classList.contains('on');if(mainOn)S.tasks.filter(x=>x.date===nd&&x!==t).forEach(x=>x.main=false);t.main=mainOn;t.date=nd;save();back();refresh()};
    $('#edel',sh).onclick=()=>{const i=S.tasks.indexOf(t);S.tasks.splice(i,1);save();back();refresh();toast('Task deleted',()=>{S.tasks.splice(i,0,t);save();refresh()})};
  });
}
function dayChangedSheet(){
  const T=today(), f=flagsOf(T);
  sheet(`<div class="bar"><button data-x>Close</button><b>Day changed</b><span style="width:44px"></span></div>
   <div class="group">
    <div class="cell"><div class="c"><div class="tx">No university today</div><button class="sw ${f.noWiut?'on':''}" data-f="noWiut"></button></div></div>
    <div class="cell"><div class="c"><div class="tx">No work today</div><button class="sw ${f.noWork?'on':''}" data-f="noWork"></button></div></div>
    <div class="cell"><div class="c"><div class="tx">Day off</div><button class="sw ${f.dayOff?'on':''}" data-f="dayOff"></button></div></div></div>
   <div class="hdr">Extra job / busy time</div><div class="group"><div class="cell"><div class="c"><input class="inp" id="bt" placeholder="Extra job" value="Extra job"></div></div>
    <div class="cell"><div class="c"><div class="tx">Time</div><input type="time" id="bf" value="${pad(Math.min(23,new Date().getHours()+1))}:00">–<input type="time" id="bto" value="${pad(Math.min(23,new Date().getHours()+3))}:00"></div></div>
    <div class="cell tap" id="badd"><div class="c"><div class="addc">+</div><div class="tx link">Add busy time today</div></div></div></div>
   <div class="foot">The rest of today is rebuilt around this. The Now task skips anything that doesn't fit.</div>`,(sh)=>{
    $$('[data-f]',sh).forEach(b=>b.onclick=()=>{b.classList.toggle('on');f[b.dataset.f]=b.classList.contains('on');save();refresh();buzz()});
    $('#badd',sh).onclick=()=>{S.busy.push({id:uid(),date:T,title:$('#bt',sh).value||'Busy',from:$('#bf',sh).value,to:$('#bto',sh).value});save();back();refresh();toast('Busy time added')};
    $('[data-x]',sh).onclick=back;
  });
}
function deadlineSheet(id,pre={}){
  const T=today(), dl=id?S.deadlines.find(d=>d.id===id):null, act=S.modules.filter(m=>!m.archived);
  const STEPS={coursework:['Read the brief','Research, 3 sources','Outline','First draft','References + final check'],exam:['List the exam topics','Revise first half of topics','Revise second half','Past paper','Review weak topics'],presentation:['Plan the talk','Make slides','Practise twice','Final run'],other:[]};
  let type=dl?dl.type:(pre.type||'coursework'), steps=dl?JSON.parse(JSON.stringify(dl.steps)):[];
  sheet(`<div class="bar"><button data-x>Cancel</button><b>${dl?'Deadline':'New deadline'}</b><button class="b" data-ok>${dl?'Save':'Add'}</button></div>
   <div class="group"><div class="cell"><div class="c"><input class="inp" id="dn" placeholder="Name, e.g. Reflective essay" value="${esc(dl?dl.name:(pre.name||''))}"></div></div>
    <div class="cell"><div class="c"><div class="tx">Module</div><select id="dm" style="border:0;background:var(--tint);color:var(--acc);border-radius:8px;padding:6px;font-size:15px;max-width:190px">${act.map(m=>`<option value="${m.id}" ${(dl?dl.module:pre.module)===m.id?'selected':''}>${esc(m.name)}</option>`).join('')}</select></div></div></div>
   <div class="segm" id="dty">${['coursework','exam','presentation','other'].map(k=>`<button data-k="${k}" class="${type===k?'on':''}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>
   <div class="group"><div class="cell"><div class="c"><div class="tx">Due</div><input type="date" id="dd" value="${dl?dl.due:(pre.due||addDays(T,14))}"></div></div>
    <div class="cell"><div class="c"><div class="tx">Start working</div><input type="date" id="ds" value="${dl?dl.start||T:T}"></div></div>
    <div class="cell tap" id="dsplit"><div class="c"><div class="tx link">${steps.length?'Split again into steps':'Split into steps with dates'}</div></div></div></div>
   <div class="hdr">Steps</div><div class="group" id="dsteps"></div>
   ${dl?`<div class="group" style="margin-top:14px"><div class="cell tap" id="ddel"><div class="c"><div class="tx" style="color:var(--red)">Delete deadline</div></div></div></div>`:''}`,(sh)=>{
    const box=$('#dsteps',sh);
    const draw=()=>{box.innerHTML=steps.map((s,i)=>`<div class="cell"><div class="c"><button class="circ ${s.done?'on':''}" data-i="${i}" data-k="done"></button><div class="tx"><input class="inp" style="width:100%" value="${esc(s.title)}" data-i="${i}" data-k="title"><input type="date" style="margin-top:4px;font-size:13px;padding:3px 6px" value="${s.date}" data-i="${i}" data-k="date"></div><button class="minus" data-i="${i}" data-k="del"></button></div></div>`).join('')+`<div class="cell tap" data-k="add"><div class="c"><div class="addc">+</div><div class="tx link">Add step</div></div></div>`};
    draw();
    box.onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const i=+b.dataset.i,k=b.dataset.k;
      if(k==='done'){steps[i].done=!steps[i].done;draw()} if(k==='del'){steps.splice(i,1);draw()} if(k==='add'){steps.push({id:uid(),title:'New step',date:$('#dd',sh).value,done:false});draw()}};
    box.oninput=e=>{const b=e.target;if(b.dataset.k==='title'||b.dataset.k==='date')steps[+b.dataset.i][b.dataset.k]=b.value};
    $$('#dty button',sh).forEach(b=>b.onclick=()=>{type=b.dataset.k;$$('#dty button',sh).forEach(x=>x.classList.toggle('on',x===b))});
    $('#dsplit',sh).onclick=()=>{const st=$('#ds',sh).value,due=$('#dd',sh).value,names=STEPS[type];if(!names.length){toast('Add your own steps with +');return}
      const span=Math.max(1,daysBetween(st,due)-1);steps=names.map((n,i)=>({id:uid(),title:n,date:addDays(st,Math.round(span*i/Math.max(1,names.length-1))),done:false}));draw()};
    $('[data-x]',sh).onclick=back;
    $('[data-ok]',sh).onclick=()=>{const name=$('#dn',sh).value.trim();if(!name){$('#dn',sh).focus();return}
      const o={id:dl?dl.id:uid(),name,module:$('#dm',sh).value,type,due:$('#dd',sh).value,start:$('#ds',sh).value,steps};
      if(dl){Object.assign(dl,o)}else S.deadlines.push(o);
      // keep task copies in step with steps
      S.tasks=S.tasks.filter(t=>!(t.ref&&t.ref.startsWith('step:')&&!t.done&&!S.deadlines.some(d=>d.steps.some(s=>'step:'+s.id===t.ref))));
      steps.forEach(s=>{const t=S.tasks.find(x=>x.ref==='step:'+s.id);if(t){t.done=s.done;const m=modById(o.module);t.title=(m?shortMod(m.name)+': ':'')+s.title}});
      const T2=today();[T2,addDays(T2,1)].forEach(d=>{if(S.planned[d]){S.planned[d]=false}});ensurePlanned(T2);
      save();back();refresh();toast(dl?'Saved':'Deadline added')};
    if(dl) $('#ddel',sh).onclick=()=>{const i=S.deadlines.indexOf(dl);S.deadlines.splice(i,1);S.tasks=S.tasks.filter(t=>!(t.ref&&dl.steps.some(s=>'step:'+s.id===t.ref)&&!t.done));save();back();refresh();toast('Deadline deleted')};
  });
}
function promptSheet(title,fields,onOk){
  sheet(`<div class="bar"><button data-x>Cancel</button><b>${esc(title)}</b><button class="b" data-ok>Save</button></div><div class="group">${fields.map((f,i)=>`<div class="cell"><div class="c"><input class="inp" data-i="${i}" placeholder="${esc(f.ph)}" value="${esc(f.v||'')}"></div></div>`).join('')}</div>`,(sh)=>{
    const ins=$$('input',sh); setTimeout(()=>ins[0].focus(),350);
    const ok=()=>{const v=ins.map(i=>i.value.trim());if(!v[0])return;onOk(v);save();back();refresh()};
    $('[data-ok]',sh).onclick=ok; ins.forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')ok()}); $('[data-x]',sh).onclick=back;
  });
}
function rhythmSheet(w){
  const opts=[['Writing Task 2',40],['Writing Task 1',20],['Speaking Part 2',20],['Speaking Part 3',20],['Words + article',30],['Reading passage',20],['Full reading test',60],['Podcast + notes',30],['Listening test',30],["Review the week's words",20],['Mock test',170]];
  sheet(`<div class="bar"><button data-x>Cancel</button><b>${DAYL[w]}</b><span style="width:50px"></span></div><div class="group">${opts.map(([t,m],i)=>`<div class="cell tap" data-i="${i}"><div class="c"><div class="tx">${t}</div><div class="r">${m}′</div></div></div>`).join('')}<div class="cell tap" data-i="-1"><div class="c"><div class="tx" style="color:var(--sec)">Rest</div></div></div></div>`,(sh)=>{
    $$('[data-i]',sh).forEach(c=>c.onclick=()=>{const i=+c.dataset.i;S.ielts.rhythm[w]=i<0?null:{t:opts[i][0],m:opts[i][1]};save();back();refresh()});
    $('[data-x]',sh).onclick=back;
  });
}
function reviewSheet(){
  const T=today(), due=S.ielts.words.filter(w=>w.due<=T); let i=0, shown=false; const GAP=[1,3,7,21,60];
  sheet(`<div class="bar"><button data-x>Close</button><b id="rc"></b><span style="width:44px"></span></div><div id="rv"></div>`,(sh,ly)=>{
    const rv=$('#rv',sh);
    const draw=()=>{if(i>=due.length){rv.innerHTML=`<div class="empty" style="margin-top:20px"><b>Done for today</b>${due.length} words reviewed.</div>`;$('#rc',sh).textContent='';return}
      const w=due[i];$('#rc',sh).textContent=(i+1)+' of '+due.length;
      rv.innerHTML=`<div class="cue" style="text-align:center;padding:40px 16px;cursor:pointer" id="card"><b style="font-size:26px">${esc(w.w)}</b>${shown?`<div style="margin-top:14px;font-size:17px;color:#3A3A3C">${esc(w.m)}</div>`:'<div style="margin-top:14px;color:var(--sec)">Tap to see the meaning</div>'}</div>
       ${shown?`<div class="fbtns"><button class="p" id="no">Forgot</button><button class="d" id="yes">Knew it</button></div>`:''}`;
      $('#card',rv).onclick=()=>{shown=true;draw()};
      if(shown){$('#no',rv).onclick=()=>{w.box=0;w.due=addDays(T,1);next()};$('#yes',rv).onclick=()=>{w.due=addDays(T,GAP[Math.min(w.box,4)]);w.box++;if(w.box===2)S.wordLog.push({date:T,n:1});next()}}};
    const next=()=>{buzz();i++;const c=S.minCount[T]||(S.minCount[T]={});c.words=(c.words||0)+1;shown=false;save();draw()};
    draw(); $('[data-x]',sh).onclick=back; ly.onclose=()=>{const l=S.minLog[T]||(S.minLog[T]={});if(i>=Math.min(due.length,S.minimums.find(m=>m.id==='words')?.amount||10)){l.words=true;save()}refresh()};
  });
}
let rec=null;
function recorderSheet(owner,title){
  sheet(`<div class="bar"><button data-x>Close</button><b>${esc(title||'Record')}</b><span style="width:44px"></span></div>
   <div class="rec"><button class="recbtn" id="rb"><i></i></button><div class="wave" id="wv">${'<i style="height:10%"></i>'.repeat(32)}</div><div id="rt" style="font-size:15px;font-variant-numeric:tabular-nums;color:var(--sec);width:40px">0:00</div></div>
   <div class="foot" id="rmsg">Tap the red button to start. Tap again to stop and save.</div>`,(sh,ly)=>{
    const rb=$('#rb',sh), bars=$$('#wv i',sh), rt=$('#rt',sh);let t0,timer,an,raf;
    const stopAll=()=>{if(rec){try{rec.mr.state!=='inactive'&&rec.mr.stop()}catch(e){};rec.stream.getTracks().forEach(t=>t.stop());}cancelAnimationFrame(raf);clearInterval(timer)};
    rb.onclick=async()=>{
      if(rec&&rec.mr.state==='recording'){rec.mr.stop();return}
      try{
        const stream=await navigator.mediaDevices.getUserMedia({audio:true}); const mr=new MediaRecorder(stream), chunks=[];
        rec={mr,stream}; mr.ondataavailable=e=>chunks.push(e.data);
        mr.onstop=async()=>{const dur=(Date.now()-t0)/1000;stopAll();rb.classList.remove('on');const blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'});
          await fput({id:uid(),owner,name:title||'Recording',type:blob.type,blob,date:Date.now(),dur});rec=null;
          if(owner.startsWith('speak:')){const l=S.minLog[today()]||(S.minLog[today()]={});if(dur>=60*Math.min(2,S.minimums.find(m=>m.id==='speak')?.amount||2)-5){l.speak=true;save()}}
          back();refresh();toast('Recording saved')};
        mr.start();t0=Date.now();rb.classList.add('on');buzz();$('#rmsg',sh).textContent='Recording… tap to stop.';
        timer=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);rt.textContent=Math.floor(s/60)+':'+pad(s%60)},250);
        const ac=new AudioContext(),src=ac.createMediaStreamSource(stream);an=ac.createAnalyser();an.fftSize=64;src.connect(an);const buf=new Uint8Array(32);
        const loop=()=>{an.getByteFrequencyData(buf);bars.forEach((b,i)=>b.style.height=(8+buf[i]/255*92)+'%');raf=requestAnimationFrame(loop)};loop();
      }catch(e){$('#rmsg',sh).textContent='The microphone is blocked. Allow it in the browser to record.'}
    };
    $('[data-x]',sh).onclick=back; ly.onclose=()=>{if(rec)stopAll();rec=null};
  });
}

/* ---------- focus timer ---------- */
function openFocus(id){
  const t=S.tasks.find(x=>x.id===id); if(!t) return;
  let at0=nowMin(), total=(t.mins||25)*60, start=Date.now(), paused=0, pausedAt=0, running=true, tick;
  const el=document.createElement('div');el.className='focus';
  el.innerHTML=`<div class="nav"><button data-x>Close</button><span></span></div><div class="k">${t.track==='ielts'?'IELTS':t.track==='wiut'?'WIUT':'Focus'}${t.main?' · main thing':''}</div><div class="m">${esc(t.title)}</div>
   <div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="#EEEEFC" stroke-width="5"/><circle id="fr" cx="50" cy="50" r="45" fill="none" stroke="#5856D6" stroke-width="5" stroke-linecap="round" stroke-dasharray="282.7" stroke-dashoffset="0"/></svg><div class="t"><b id="fc"></b><small id="fo"></small></div></div>
   <div class="fchips">${[15,25,40,60].map(m=>`<button data-m="${m}">${m}</button>`).join('')}<button data-m="-5">−5</button><button data-m="+5">+5</button></div>
   <div class="fbtns"><button class="p" id="fp">Pause</button><button class="d" id="fd">Done</button></div><div class="foot" style="margin-top:20px">Stay on this screen. On the real app the countdown also shows on the lock screen.</div>`;
  $('#app').appendChild(el); $('#tabs').classList.add('hide'); $('#fab').classList.add('hide');
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('in')));
  const elapsed=()=>Math.floor(((running?Date.now():pausedAt)-start-paused)/1000);
  const draw=()=>{const left=Math.max(0,total-elapsed());$('#fc',el).textContent=Math.floor(left/60)+':'+pad(left%60);$('#fo',el).textContent='of '+Math.round(total/60)+' min';
    $('#fr',el).setAttribute('stroke-dashoffset',282.7*(1-left/total));$$('.fchips button',el).forEach(b=>b.classList.toggle('on',+b.dataset.m===Math.round(total/60)));
    document.title=Math.floor(left/60)+':'+pad(left%60)+' · Focus'; if(left===0&&running){running=false;pausedAt=Date.now();buzz();try{navigator.vibrate([200,100,200])}catch(e){};toast('Time is up')}};
  tick=setInterval(draw,500); draw();
  $$('.fchips button',el).forEach(b=>b.onclick=()=>{const v=b.dataset.m;total=v[0]==='+'||v[0]==='-'?Math.max(300,total+parseInt(v)*60):+v*60;draw()});
  $('#fp',el).onclick=e=>{if(running){running=false;pausedAt=Date.now();e.target.textContent='Resume'}else{paused+=Date.now()-pausedAt;running=true;e.target.textContent='Pause'}};
  const log=()=>{const m=Math.round(elapsed()/60);if(m>=1)S.focusLog.push({date:today(),mins:m,task:t.id,track:t.track||'other',at:at0,kind:kindOf(t.title)});return m};
  const layer={close(){clearInterval(tick);document.title='Focus';el.classList.remove('in');setTimeout(()=>el.remove(),420);$('#tabs').classList.remove('hide');$('#fab').classList.remove('hide')}};
  layers.push(layer); history.pushState({l:1},'');
  $('[data-x]',el).onclick=()=>{const m=log();save();back();refresh();if(m)toast(m+' min saved')};
  $('#fd',el).onclick=()=>{const m=log();setTaskDone(t,true);save();back();refresh();buzz();toast('Done'+(m?' · '+m+' min':''))};
}

/* ---------- fab: tap = new task, hold = menu ---------- */
const fab=$('#fab'); let holdT, held=false;
fab.addEventListener('pointerdown',()=>{held=false;holdT=setTimeout(()=>{held=true;buzz();openMenu()},450)});
['pointerup','pointerleave','pointercancel'].forEach(e=>fab.addEventListener(e,()=>clearTimeout(holdT)));
fab.addEventListener('click',()=>{if(held)return;addTaskSheet(curTab==='plan'?planSel:null)});
fab.addEventListener('contextmenu',e=>e.preventDefault());
function openMenu(){
  const dim=document.createElement('div');dim.className='dim';dim.style.background='rgba(0,0,0,.12)';
  const m=document.createElement('div');m.className='menu';
  m.innerHTML=[['task','Task','i-check'],['day','Day changed / busy','i-clock'],['note','Note','i-doc'],['voice','Voice note','i-mic'],['pic','AI picture','i-spark']].map(([k,n,i])=>`<button data-k="${k}">${n}${ico(i)}</button>`).join('');
  $('#app').append(dim,m);requestAnimationFrame(()=>{dim.classList.add('in');m.classList.add('in')});
  const layer={close(){m.classList.remove('in');dim.classList.remove('in');setTimeout(()=>{m.remove();dim.remove()},250)}};
  layers.push(layer);history.pushState({l:1},'');dim.onclick=back;
  m.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;history.back();
    setTimeout(()=>{if(k==='task')addTaskSheet();if(k==='day')dayChangedSheet();if(k==='note')newNote('quick');if(k==='voice')recorderSheet('folder:quick','Voice note');if(k==='pic'){switchTab('tracks');push('pics')}},60)};
}
function newNote(folder){const n={id:uid(),folder,title:'',body:'',upd:Date.now()};S.notes.push(n);save();refresh();push('note',n.id)}

/* ---------- actions ---------- */
function switchTab(t){curTab=t;layers.slice().forEach(()=>{});mountRoot(t)}
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab===curTab&&stack.length>1){mountRoot(curTab);return}switchTab(b.dataset.tab);buzz()};
const ACT={
  back:()=>back(),
  open:b=>push(b.dataset.p,b.dataset.id),
  tick:b=>{const t=S.tasks.find(x=>x.id===b.dataset.id);if(!t)return;setTaskDone(t,!t.done);buzz();save();refresh();if(t.done)toast('Done',()=>{setTaskDone(t,false);save();refresh()})},
  editTask:b=>editTaskSheet(b.dataset.id),
  focus:b=>openFocus(b.dataset.id),
  skip:b=>{const T=today();(S.skipped[T]||(S.skipped[T]=[])).push(b.dataset.id);save();refresh()},
  planOk:()=>{flagsOf(today()).planOk=true;save();refresh();buzz()},
  addTask:b=>addTaskSheet(b.dataset.date),
  todayMenu:()=>{sheet(`<div class="bar"><span></span><b>Today</b><button data-x>Close</button></div><div class="group">
     <div class="cell tap" data-k="day"><div class="c"><div class="tile" style="background:var(--orange)">${ico('i-swap')}</div><div class="tx">Day changed<small>Extra job, no university, day off</small></div>${chev}</div></div>
     <div class="cell tap" data-k="list"><div class="c"><div class="tile" style="background:var(--acc)">${ico('i-today')}</div><div class="tx">Whole day</div>${chev}</div></div>
     <div class="cell tap" data-k="set"><div class="c"><div class="tile" style="background:var(--gray)">${ico('i-gear')}</div><div class="tx">Settings</div>${chev}</div></div></div>`,(sh)=>{
     $$('[data-k]',sh).forEach(c=>c.onclick=()=>{const k=c.dataset.k;back();setTimeout(()=>{if(k==='day')dayChangedSheet();if(k==='list')push('dayList');if(k==='set')push('settings')},80)});$('[data-x]',sh).onclick=back})},
  planDay:b=>{planSel=b.dataset.d;refresh()},
  planWeek:b=>{planSel=addDays(planSel,+b.dataset.d);refresh()},
  delBusy:b=>{S.busy=S.busy.filter(x=>x.id!==b.dataset.id);save();refresh()},
  tickMin:b=>{const T=today(),l=S.minLog[T]||(S.minLog[T]={});l[b.dataset.id]=!l[b.dataset.id];buzz();save();refresh()},
  editMins:()=>{editMode.mins=!editMode.mins;refresh()},
  minAmt:b=>{const m=S.minimums.find(x=>x.id===b.dataset.id);const st=m.amount>=30?15:1;m.amount=Math.max(1,m.amount+st*b.dataset.d);save();refresh()},
  delMin:b=>{const i=S.minimums.findIndex(x=>x.id===b.dataset.id),m=S.minimums[i];S.minimums.splice(i,1);save();refresh();toast('Removed',()=>{S.minimums.splice(i,0,m);save();refresh()})},
  addMin:()=>promptSheet('New minimum',[{ph:'Name, e.g. Read 10 pages'},{ph:'Unit, e.g. pages'}],v=>S.minimums.push({id:uid(),name:v[0],unit:v[1]||'',amount:1})),
  streakRule:b=>{S.settings.streak=b.dataset.k;save();refresh()},
  band:b=>{const [g,k]=b.dataset.id.split('.');const o=S.ielts[g];o[k]=Math.min(9,Math.max(4,o[k]+0.5*b.dataset.d));save();refresh()},
  examSw:()=>{S.ielts.exam=S.ielts.exam?null:addDays(today(),60);save();refresh()},
  curTopic:b=>{const i=+b.dataset.i,T=today();S.ielts.start=T<=S.ielts.start?S.ielts.start:addDays(T,-((wd(T)+6)%7));S.ielts.cur=i;S.tasks.filter(t=>t.track==='ielts'&&t.auto&&!t.done&&t.date>=T).forEach(t=>{t.title=t.title.split(' · ')[0]+' · '+topicFor(t.date)});save();refresh();toast(S.ielts.topics[i]+' is now this week')},
  moveTopic:b=>{const a=S.ielts.topics,i=+b.dataset.i,j=i+ +b.dataset.d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];save();refresh()},
  delTopic:b=>{if(S.ielts.topics.length<2)return;S.ielts.topics.splice(+b.dataset.i,1);save();refresh()},
  addTopic:()=>promptSheet('New topic',[{ph:'e.g. Space exploration'}],v=>S.ielts.topics.push(v[0])),
  rhythm:b=>rhythmSheet(+b.dataset.w),
  nextCue:()=>{cueIdx++;refresh()},
  record:b=>recorderSheet(b.dataset.owner,b.dataset.title),
  delFile:async b=>{await fdel(b.dataset.id);refresh()},
  qToTask:b=>{const top=topicFor(today()),q=(WQ[top]||[])[+b.dataset.i]||'Writing Task 2';let d=addDays(today(),1);for(let i=0;i<7&&!hasStudy(d);i++)d=addDays(d,1);
    S.tasks.push({id:uid(),title:'Writing Task 2: '+q.slice(0,60)+'…',date:d,part:'morning',mins:40,track:'ielts'});save();toast('Planned for '+fmtShort(d))},
  addWord:()=>promptSheet('New word',[{ph:'Word or phrase'},{ph:'Meaning'}],v=>S.ielts.words.unshift({id:uid(),topic:topicFor(today()),w:v[0],m:v[1]||'',box:0,due:today()})),
  delWord:b=>{S.ielts.words=S.ielts.words.filter(w=>w.id!==b.dataset.id);save();refresh()},
  review:()=>reviewSheet(),
  addMistake:()=>promptSheet('Mistake',[{ph:'What I wrote / said'},{ph:'Correct version'}],v=>S.ielts.mistakes.unshift({id:uid(),bad:v[0],good:v[1]||''})),
  delMistake:b=>{S.ielts.mistakes=S.ielts.mistakes.filter(m=>m.id!==b.dataset.id);save();refresh()},
  editWiut:()=>{editMode.wiut=!editMode.wiut;refresh()},
  editDeadline:b=>deadlineSheet(b.dataset.id),
  delDeadline:b=>{const i=S.deadlines.findIndex(d=>d.id===b.dataset.id),dl=S.deadlines[i];S.deadlines.splice(i,1);save();refresh();toast('Deadline deleted',()=>{S.deadlines.splice(i,0,dl);save();refresh()})},
  archMod:b=>{const m=modById(b.dataset.id);m.archived=true;save();refresh();toast('Moved to Old modules',()=>{m.archived=false;save();refresh()})},
  unarch:b=>{modById(b.dataset.id).archived=false;save();refresh()},
  renameMod:b=>{const m=modById(b.dataset.id);promptSheet('Module name',[{ph:'Name',v:m.name}],v=>m.name=v[0])},
  moveMod:b=>{const a=S.modules,i=a.findIndex(m=>m.id===b.dataset.id),j=i+ +b.dataset.d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];save();refresh()},
  addMod:()=>promptSheet('New module',[{ph:'Module name'}],v=>S.modules.push({id:uid(),name:v[0],color:['#007AFF','#34C759','#FF9500','#AF52DE','#30B0C7','#FF2D55'][S.modules.length%6],archived:false})),
  newFolder:()=>promptSheet('New folder',[{ph:'Folder name'}],v=>S.folders.push({id:uid(),name:v[0],color:['#FF9500','#007AFF','#34C759','#AF52DE','#30B0C7'][S.folders.length%5]})),
  folderMenu:b=>{const f=S.folders.find(x=>x.id===b.dataset.id);sheet(`<div class="bar"><span></span><b>${esc(f.name)}</b><button data-x>Close</button></div><div class="group"><div class="cell tap" data-k="ren"><div class="c"><div class="tx">Rename</div></div></div>${f.id==='quick'?'':`<div class="cell tap" data-k="del"><div class="c"><div class="tx" style="color:var(--red)">Delete folder (notes go to Quick notes)</div></div></div>`}</div>`,(sh)=>{
     $('[data-x]',sh).onclick=back;$$('[data-k]',sh).forEach(c=>c.onclick=()=>{back();setTimeout(()=>{if(c.dataset.k==='ren')promptSheet('Rename',[{ph:'Name',v:f.name}],v=>f.name=v[0]);
       if(c.dataset.k==='del'){S.notes.filter(n=>n.folder===f.id).forEach(n=>n.folder='quick');S.folders=S.folders.filter(x=>x!==f);save();back();setTimeout(refresh,100)}},80)})})},
  newNote:b=>newNote(b.dataset.f),
  delNote:b=>{const i=S.notes.findIndex(n=>n.id===b.dataset.id),n=S.notes[i];S.notes.splice(i,1);save();back();setTimeout(()=>toast('Note deleted',()=>{S.notes.splice(i,0,n);save();refresh()}),50)},
  makePic:()=>{const p=$('#picp');if(!p||!p.value.trim())return;S.pics.unshift({id:uid(),prompt:p.value.trim(),date:today()});save();refresh();toast('Saved — AI comes in the real app')},
  delPic:b=>{S.pics=S.pics.filter(p=>p.id!==b.dataset.id);save();refresh()},
  dayT:b=>{const a=S.settings[b.dataset.k].days,w=+b.dataset.w,i=a.indexOf(w);i<0?a.push(w):a.splice(i,1);save();refresh()},
  teacherSw:()=>{S.settings.teacherBusy=!S.settings.teacherBusy;save();refresh()},
  maxT:b=>{S.settings.maxTasks=Math.max(1,Math.min(8,S.settings.maxTasks+ +b.dataset.d));save();refresh()},
  fgoal:b=>{S.settings.focusGoal=Math.max(15,S.settings.focusGoal+15*b.dataset.d);save();refresh()},
  tileOff:b=>{S.settings.tiles=S.settings.tiles.filter(t=>t!==b.dataset.k);save();refresh()},
  tileOn:b=>{if(S.settings.tiles.length>=6){toast('Up to 6 tiles');return}S.settings.tiles.push(b.dataset.k);save();refresh()},
  moveTile:b=>{const a=S.settings.tiles,i=+b.dataset.i,j=i+ +b.dataset.d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];save();refresh()},
  resetAll:()=>{sheet(`<div class="bar"><button data-x>Cancel</button><b>Start again?</b><span style="width:50px"></span></div><div class="empty">All tasks, notes, words and settings in this draft are deleted.</div><div class="group" style="margin-top:14px"><div class="cell tap" id="rok"><div class="c"><div class="tx" style="color:var(--red);text-align:center">Delete everything</div></div></div></div>`,(sh)=>{
     $('[data-x]',sh).onclick=back;$('#rok',sh).onclick=()=>{localStorage.removeItem(KEY);location.reload()}})},
};
$('#app').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]'); if(!b||!$('#app').contains(b)) return;
  if(b.closest('.sheet,.focus,.menu')&&!b.closest('.view')) return;
  e.stopPropagation(); const f=ACT[b.dataset.a]; f&&f(b);
});
$('#app').addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.note){const n=S.notes.find(x=>x.id===t.dataset.note);if(n){n[t.dataset.k]=t.value;n.upd=Date.now();save()}}
});
$('#app').addEventListener('change',async e=>{
  const t=e.target;
  if(t.dataset.ch==='time'){const [k,f]=t.dataset.k.split('.');S.settings[k][f]=t.value;save();refresh()}
  if(t.dataset.ch==='exam'){S.ielts.exam=t.value||null;save();refresh()}
  if(t.dataset.file){const f=t.files[0];if(!f)return;await fput({id:uid(),owner:t.dataset.file,name:f.name,type:f.type,blob:f,date:Date.now()});refresh();toast('Added')}
});

/* ---------- day rollover ---------- */
let lastDay=today();
setInterval(()=>{if(today()!==lastDay){lastDay=today();ensurePlanned(lastDay);refresh()}else if(curTab==='today'&&stack.length===1&&!layers.length)refresh()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(today()!==lastDay){lastDay=today();ensurePlanned(lastDay)}refresh()}});

