/* Focus as a real phone app: offline copy (sw.js), Update button, backup / restore, and the coach's 4 reminders a day
   as real phone notifications (through the free reminder server Notes used: it only ever gets the times, never the text). */
'use strict';
const APP_VERSION='1.0';
const PUSH={url:'https://notes-reminders.kofklens682.workers.dev',key:'BJ8PssMPplcKVQT2EdyQCyCqN-_McJvkUKH-8uEMQ0mbUzin_SeJzse6-ITHIE5pzoZteunNye8GRgxhnu18vWE'};
let swReg=null,swNew=false;

/* ---------- offline + update ---------- */
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').then(reg=>{swReg=reg;
    const watch=w=>{if(!w)return;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller){swNew=true;toastUpdate()}})};
    if(reg.waiting&&navigator.serviceWorker.controller){swNew=true;toastUpdate()}
    watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
    setInterval(()=>reg.update().catch(()=>{}),30*60e3);
  }).catch(()=>{});
  let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!reloading){reloading=true;location.reload()}});
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='coach')mountRoot('coach')});
}
function toastUpdate(){toast('New version ready',()=>applyUpdate());const b=$('.toast button');if(b)b.textContent='Update'}
async function applyUpdate(){
  if(!swReg){location.reload();return}
  if(swReg.waiting){swReg.waiting.postMessage('skip');return}
  toast('Checking for an update…');
  try{await swReg.update()}catch(e){}
  setTimeout(()=>{if(swReg.waiting)swReg.waiting.postMessage('skip');else if(swReg.installing)toast('Downloading the new version…');else toast('You have the newest version ('+APP_VERSION+')')},1500);
}

/* ---------- backup ---------- */
function saveBackup(){
  const blob=new Blob([JSON.stringify({app:'focus',version:APP_VERSION,saved:new Date().toISOString(),S})],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='focus-backup-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();
  S.lastBackup=today();save();refresh();toast('Backup saved to Downloads');
}
function restoreBackup(){
  const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';
  inp.onchange=async()=>{const f=inp.files[0];if(!f)return;let j;try{j=JSON.parse(await f.text())}catch(e){toast('That file is not a Focus backup');return}
    if(!j||j.app!=='focus'||!j.S||j.S.v!==2){toast('That file is not a Focus backup');return}
    sheet(`<div class="bar"><button data-x>Cancel</button><b>Restore backup?</b><span style="width:50px"></span></div><div class="foot" style="padding-top:0">Backup from ${esc(new Date(j.saved).toLocaleString('en-GB'))}. Everything in the app now is replaced by it (recordings stay).</div><div class="cbtn"><button class="pill" id="rbOk" style="background:var(--red,#FF3B30)">Replace with backup</button></div>`,sh=>{
      $('[data-x]',sh).onclick=back;$('#rbOk',sh).onclick=()=>{localStorage.setItem(KEY,JSON.stringify(j.S));location.reload()}})};
  inp.click();
}

/* ---------- coach reminders ---------- */
const b64u=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64uDec=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');return Uint8Array.from(atob(s+'==='.slice((s.length+3)%4)),c=>c.charCodeAt(0))};
function deviceId(){let id=localStorage.getItem('focus-device');if(!id){id=b64u(crypto.getRandomValues(new Uint8Array(18))).replace(/[-_]/g,'x');localStorage.setItem('focus-device',id)}return id}
const atMs=(d,t)=>{const x=parseIso(d),[h,m]=t.split(':').map(Number);x.setHours(h,m,0,0);return x.getTime()};
function coachItems(){
  const T=today(),c=S.settings.coach,st=S.settings.study,out=[],now=Date.now();
  for(let i=0;i<14;i++){const d=addDays(T,i),dow=wd(d),near=i<=1,main=near?tasksFor(d).find(t=>t.main):null;
    out.push({key:'m:'+d,kind:'morning',at:atMs(d,c.morning),title:'Morning order',body:near?morningOrder(d):'Your plan for today is ready. Open Focus.'});
    if(st.days.includes(dow)&&!holidayOf(d))out.push({key:'s:'+d,kind:'study',at:atMs(d,st.from),title:'Study time · phone away',body:main?main.title.split(' · ')[0]+(main.mins?' · '+main.mins+' min':''):'Start the main thing. Press ▶.'});
    out.push({key:'e:'+d,kind:'evening',at:atMs(d,c.evening),title:'Evening report',body:'Your score for today, and plan tomorrow in one tap.'});
    if(dow===0)out.push({key:'w:'+d,kind:'sunday',at:atMs(d,c.sunday),title:'Sunday report',body:'Your week in graphs, and what changes next week.'})}
  return out.filter(r=>r.at>now-60e3&&!(new Date(r.at).getHours()>=23||new Date(r.at).getHours()<7)).sort((a,b)=>a.at-b.at);
}
async function remindSync(force){
  if(!S.remind||!swReg||!('PushManager' in window)||Notification.permission!=='granted')return 'off';
  const items=coachItems(),device=deviceId();
  const cache=await caches.open('focus-remind');await cache.put('./remind.json',new Response(JSON.stringify({device,items}),{headers:{'content-type':'application/json'}}));
  let sub=await swReg.pushManager.getSubscription();if(!sub)sub=await swReg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uDec(PUSH.key)});
  const body=JSON.stringify({device,endpoint:sub.endpoint,times:[...new Set(items.map(r=>r.at))]});
  if(!force&&localStorage.getItem('focus-synced')===body&&Date.now()-(+localStorage.getItem('focus-synced-at')||0)<6*3600e3)return 'same';
  const r=await fetch(PUSH.url+'/sync',{method:'POST',headers:{'content-type':'text/plain'},body});if(!r.ok)throw new Error('server '+r.status);
  const res=await r.json().catch(()=>({}));
  if(res.dead){await sub.unsubscribe().catch(()=>{});return remindSync(true)}
  localStorage.setItem('focus-synced',body);localStorage.setItem('focus-synced-at',Date.now());return 'ok';
}
async function remindOn(){
  if(!('Notification' in window)||!('PushManager' in window)){toast('This browser cannot show reminders');return}
  const p=await Notification.requestPermission();if(p!=='granted'){toast('Notifications are blocked for Focus in Chrome settings');return}
  S.remind=true;save();
  try{if(!swReg)swReg=await navigator.serviceWorker.ready;await remindSync(true);toast('Coach reminders on');}catch(e){toast('Could not reach the reminder server')}refresh();
}
async function remindOff(){S.remind=false;save();try{const sub=swReg&&await swReg.pushManager.getSubscription();if(sub)await fetch(PUSH.url+'/sync',{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({device:deviceId(),endpoint:sub.endpoint,times:[]})})}catch(e){}refresh();toast('Coach reminders off')}
async function remindTest(){
  if(!S.remind){toast('Switch reminders on first');return}
  const cache=await caches.open('focus-remind'),r=await cache.match('./remind.json'),j=r?await r.json():{items:[]},at=Date.now()+60e3;
  j.items.push({key:'t:'+at,kind:'test',at,title:'Reminders work',body:'The coach will write like this. You can close Focus now.'});
  await cache.put('./remind.json',new Response(JSON.stringify(j),{headers:{'content-type':'application/json'}}));
  const sub=await swReg.pushManager.getSubscription();
  await fetch(PUSH.url+'/sync',{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({device:deviceId(),endpoint:sub.endpoint,times:[...new Set(j.items.map(x=>x.at))]})});
  localStorage.removeItem('focus-synced');toast('A test reminder comes in 1 minute. Close the app.');
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')remindSync().catch(()=>{})});
setTimeout(()=>remindSync().catch(()=>{}),4000);

/* ---------- Settings: app rows ---------- */
const _settingsExtra=settingsExtra;
settingsExtra=function(){
  const sw=S.remind?'on':'';
  return _settingsExtra()+`<div class="hdr">Phone</div><div class="group">
   <div class="cell"><div class="c"><div class="tx">Coach reminders<small>Morning order, study time, evening report, Sunday report</small></div><button class="pill ${S.remind?'t':''}" data-a="remToggle">${S.remind?'On':'Turn on'}</button></div></div>
   ${S.remind?`<div class="cell tap" data-a="remTest"><div class="c"><div class="tx link">Send a test reminder</div></div></div>`:''}
   <div class="cell tap" data-a="appUpdate"><div class="c"><div class="tx">Update<small>Focus ${APP_VERSION}${swNew?' · new version ready':''}</small></div><span class="r" style="color:var(--acc)">${swNew?'Update now':'Check'}</span></div></div>
   <div class="cell tap" data-a="bkSave"><div class="c"><div class="tx">Save backup<small>${S.lastBackup?'Last: '+fmtShort(S.lastBackup):'Never saved'} · a file in Downloads</small></div>${chev}</div></div>
   <div class="cell tap" data-a="bkLoad"><div class="c"><div class="tx">Restore from backup</div>${chev}</div></div>
   <div class="cell tap" data-a="open" data-p="samples"><div class="c"><div class="tx">What's inside<small>Lessons, daily card, articles, speaking, writing, coach</small></div>${chev}</div></div></div>`;
};
Object.assign(ACT,{remToggle:()=>S.remind?remindOff():remindOn(),remTest:()=>remindTest(),appUpdate:()=>applyUpdate(),bkSave:()=>saveBackup(),bkLoad:()=>restoreBackup()});

/* a notification tap opens the coach */
if(/[?&]coach=/.test(location.search)){history.replaceState(null,'',location.pathname);setTimeout(()=>mountRoot('coach'),50)}
