/* Focus 2 as a phone app: offline copy (sw.js), "New version" toast + Settings > Update the app.
   Replaces Focus 1 at the same address. Focus 1's data stays on the phone under its own key (focus-draft-v2), untouched.
   Focus 1's coach reminders (if they were on) are switched off once, so no old messages keep coming. */
'use strict';
const APP_VERSION='2.1.1';
let swReg=null,swNew=false;
function toastUpdate(){toast('New version ready · tap Update in Settings')}
async function applyUpdate(){
  if(!swReg){location.reload();return}
  if(swReg.waiting){swReg.waiting.postMessage('skip');return}
  toast('Checking for an update…');
  try{await swReg.update()}catch(e){}
  setTimeout(()=>{if(swReg.waiting)swReg.waiting.postMessage('skip');else if(swReg.installing)toast('Downloading the new version…');else toast('You have the newest version ('+APP_VERSION+')')},1500);
}
if('serviceWorker' in navigator&&!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){
  navigator.serviceWorker.register('sw.js').then(reg=>{swReg=reg;
    const watch=w=>{if(!w)return;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller){swNew=true;toastUpdate()}})};
    if(reg.waiting&&navigator.serviceWorker.controller){swNew=true;toastUpdate()}
    watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
    setInterval(()=>reg.update().catch(()=>{}),30*60e3);
    // Focus 1's reminders off (once): tell the reminder server "no times" and drop the subscription
    if(!localStorage.getItem('focus2-remind-off'))reg.pushManager.getSubscription().then(async sub=>{
      if(sub){const dev=localStorage.getItem('focus-device');
        try{if(dev)await fetch('https://notes-reminders.kofklens682.workers.dev/sync',{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({device:dev,endpoint:sub.endpoint,times:[]})})}catch(e){}
        try{await sub.unsubscribe()}catch(e){}}
      localStorage.setItem('focus2-remind-off','1')}).catch(()=>{});
  }).catch(()=>{});
  let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!reloading){reloading=true;location.reload()}});
}
