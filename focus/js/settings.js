/* Focus 2 — Settings (8 Dec, his ask: "customize my profile and every flexibility the Teacher app has").
   A full page like Teacher's: Profile on top, then Look, Tabs & Home, Study, Coach, Data. Everything saves at once. */
'use strict';
const ACCENTS=[['#5856D6','Indigo'],['#007AFF','Blue'],['#34C759','Green'],['#FF9500','Orange'],['#FF2D55','Pink'],['#AF52DE','Purple'],['#1C1C1E','Graphite']];
function prof(){return S.profile||(S.profile={name:'',photo:'',band:'8.0',now:'',date:'',uni:'WIUT',city:'Tashkent'})}
function sset(){const s=S.settings;s.look=s.look||{acc:'#5856D6',text:'normal',haptics:true,sounds:true};s.home=s.home||{cards:3,ideas:true,doneList:true,greet:true};s.startTab=s.startTab||'today';s.tabOrder=s.tabOrder||TABS.map(t=>t[0]);s.voice=s.voice||'Iapetus';return s}
function applyLook(){const L=sset().look,r=document.documentElement.style;
  r.setProperty('--acc',L.acc);r.setProperty('--acc2',`color-mix(in srgb,${L.acc} 70%,#fff)`);r.setProperty('--tint',`color-mix(in srgb,${L.acc} 12%,transparent)`);
  document.documentElement.classList.toggle('bigtext',L.text==='large')}
function orderTabs(){const o=sset().tabOrder,all=TABS.slice();TABS.length=0;o.forEach(k=>{const t=all.find(x=>x[0]===k);if(t)TABS.push(t)});all.forEach(t=>{if(!TABS.includes(t))TABS.push(t)})}
/* buzz / sounds follow the switches */

function initials(n){return (n||'Me').split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase()}
function avatar(size){const p=prof();return p.photo?`<img class="av" src="${p.photo}" style="width:${size}px;height:${size}px" alt="">`:`<span class="av" style="width:${size}px;height:${size}px;font-size:${size*.38}px">${esc(initials(p.name))}</span>`}

PAGES.settings=()=>{
  const p=prof(),s=sset(),L=s.look,H=s.home,dleft=p.date?daysBetween(today(),p.date):null;
  const sw=(id,on)=>`<span class="sw ${on?'on':''}" id="${id}"></span>`;
  const row=(id,ic,c,t,sub,end=chev)=>`<div class="row" id="${id}">${tile(ic,c)}<div class="rc"><div class="tx">${t}${sub?`<small>${sub}</small>`:''}</div>${end}</div></div>`;
  return {html:`<div class="nav"><button class="back" data-a="back">${ico('back')}Back</button></div><div class="lt">Settings</div>
    <div class="g pf" id="pfEdit"><label class="pf-ph">${avatar(66)}<input type="file" accept="image/*" id="pfPic" hidden><span class="pf-cam">${ico('image')}</span></label>
      <div class="pf-x"><b>${esc(p.name||'Your name')}</b><small>${esc([p.uni,p.city].filter(Boolean).join(' · '))}</small>
        <div class="pf-ch"><span>Goal ${esc(p.band||'8.0')}</span>${p.now?`<span>Now ${esc(p.now)}</span>`:''}${dleft!=null&&dleft>=0?`<span>IELTS in ${dleft} days</span>`:''}</div></div>${chev}</div>

    <div class="hdr">Look</div>
    <div class="g pad"><div class="lbl2">Accent color</div><div class="accs">${ACCENTS.map(([c,n])=>`<button class="acc ${L.acc===c?'on':''}" data-c="${c}" style="--c:${c}" aria-label="${n}"></button>`).join('')}</div></div>
    <div class="sp"></div><div class="g list">
      ${row('stText','read','c-gry','Text size',L.text==='large'?'Large':'Normal')}
      ${row('stHap','bell','c-org','Vibration','Small taps when you press',sw('swHap',L.haptics!==false))}
      ${row('stSnd','sound','c-red','App sounds','Clock and wheel sounds',sw('swSnd',L.sounds!==false))}</div>

    <div class="hdr">Tabs & Home</div>
    <div class="g list">
      ${row('stStart','today','c-ind','Opens on',(TABS.find(t=>t[0]===s.startTab)||TABS[0])[1])}
      ${row('stOrder','plan','c-blu','Tab order',s.tabOrder.map(k=>(TABS.find(t=>t[0]===k)||[0,k])[1]).join(' · '))}
      ${row('stCards','spark','c-pnk','Ideas on Today',H.cards+' big card'+(H.cards>1?'s':''))}
      ${row('stIdeas','laps','c-mnt','“More ideas” row','',sw('swIdeas',H.ideas))}
      ${row('stDone','check','c-grn','“Done today” list','',sw('swDone',H.doneList))}</div>

    <div class="hdr">Study</div>
    <div class="g list">
      ${row('stR','gear','c-gry','Your routine',`Study ${s.study.from} · Work ${s.work.from} · WIUT ${s.uni.from}`)}
      ${row('stT','learn','c-ind','Topics','Order, remove, add back')}
      ${row('stL','learn','c-tea','Learn view',s.learnView==='road'?'Road map':'Stack of cards')}
      ${row('stE','moon','c-pur','Evening wrap-up',s.wrap)}</div>

    <div class="hdr">Coach</div>
    <div class="g list">
      ${row('stV','mic','c-red','Coach voice',s.voice==='phone'?'Phone voice (works offline)':'Iapetus · Gemini')}
      ${row('stM','target','c-org','What the coach noticed',S.ai.mem.length+' notes')}</div>

    <div class="hdr">Data</div>
    <div class="g list">
      ${row('stX','share','c-grn','Save a copy','A file with all your data')}
      ${row('stI','read','c-blu','Restore from a copy','Pick a saved file')}
      ${row('stU','laps','c-ind','Update the app','Focus '+(typeof APP_VERSION!=='undefined'?APP_VERSION:'2')+((typeof swNew!=='undefined'&&swNew)?' · new version ready':' · gets the newest version'))}
      ${row('stZ','trash','c-red','Start over','Deletes everything in this draft')}</div>
    <div class="foot center">Focus · draft 2 · ${esc(fmtLong(today()))}</div>`,
  after:el=>{
    const re=()=>{save();applyLook();refresh()};
    $('#pfPic',el).onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),z=200,k=Math.max(z/im.width,z/im.height);c.width=c.height=z;
      c.getContext('2d').drawImage(im,(z-im.width*k)/2,(z-im.height*k)/2,im.width*k,im.height*k);prof().photo=c.toDataURL('image/jpeg',.85);URL.revokeObjectURL(im.src);re()};im.src=URL.createObjectURL(f)};
    $('#pfEdit',el).onclick=e=>{if(e.target.closest('.pf-ph'))return;const p=prof();
      formSheet('Profile',[{k:'name',label:'Name',type:'text',value:p.name,ph:'Your name'},{k:'band',label:'Goal band',type:'text',value:p.band,ph:'8.0'},{k:'now',label:'Band now',type:'text',value:p.now,ph:'e.g. 7.0'},
        {k:'date',label:'IELTS date',type:'date',value:p.date||addDays(today(),120)},{k:'uni',label:'University',type:'text',value:p.uni,ph:'WIUT'},{k:'city',label:'City',type:'text',value:p.city,ph:'Tashkent'}],
        v=>{if(v.band&&!/^\d(\.[05])?$/.test(v.band))return 'Band like 7.5 or 8';Object.assign(prof(),v);applyLook()})};
    $$('.acc',el).forEach(b=>b.onclick=()=>{sset().look.acc=b.dataset.c;buzz(6);re()});
    $('#stText',el).onclick=()=>{const L=sset().look;L.text=L.text==='large'?'normal':'large';re()};
    $('#stHap',el).onclick=()=>{const L=sset().look;L.haptics=L.haptics===false;re()};
    $('#stSnd',el).onclick=()=>{const L=sset().look;L.sounds=L.sounds===false;re()};
    $('#stIdeas',el).onclick=()=>{const H=sset().home;H.ideas=!H.ideas;re()};
    $('#stDone',el).onclick=()=>{const H=sset().home;H.doneList=!H.doneList;re()};
    $('#stCards',el).onclick=()=>pickSheet('Ideas on Today',[[1,'1 card','Just the best idea'],[2,'2 cards',''],[3,'3 cards','Swipe through them']],sset().home.cards,v=>{sset().home.cards=+v;re()});
    $('#stStart',el).onclick=()=>pickSheet('Opens on',TABS.map(t=>[t[0],t[1],'']),sset().startTab,v=>{sset().startTab=v;re()});
    $('#stOrder',el).onclick=orderSheet;
    $('#stR',el).onclick=()=>routineSheet();$('#stT',el).onclick=()=>push('topics');
    $('#stL',el).onclick=()=>{const s=sset();s.learnView=s.learnView==='road'?'stack':'road';re()};
    $('#stE',el).onclick=()=>timeSheet('Wrap-up',sset().wrap,v=>{sset().wrap=v;re()});
    $('#stV',el).onclick=()=>pickSheet('Coach voice',[['Iapetus','Iapetus · Gemini','Natural, calm. Free voices per day are limited.'],['phone','Phone voice','Always works, also offline']],sset().voice,v=>{sset().voice=v;re()});
    $('#stM',el).onclick=()=>push('memory');
    $('#stX',el).onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download='focus-backup-'+today()+'.json';a.click();toast('Saved')};
    $('#stI',el).onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{try{const j=JSON.parse(await i.files[0].text());if(!j||!j.settings)throw 0;
      sheet(sbar('Restore?','Cancel','')+`<div class="sbody"><div class="g pad">This replaces what is in the app now with the copy from the file. The current data is kept as a backup first.</div><div class="sp2"></div><button class="btn w" id="rsOk">Restore</button></div>`,{after:(e2,close)=>{$('#rsOk',e2).onclick=()=>{localStorage.setItem(KEY+'-before-restore',JSON.stringify(S));localStorage.setItem(KEY,JSON.stringify(j));close();location.reload()}}})}catch(e){toast('This file is not a Focus copy')}};i.click()};
    $('#stU',el).onclick=async()=>{if(typeof swReg!=='undefined'&&swReg)return applyUpdate();toast('Updating…');try{const n=[...document.scripts].map(s=>s.src).concat([...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href),[location.href]);await Promise.all(n.filter(Boolean).map(u=>fetch(u,{cache:'reload'})))}catch(e){}location.reload()};
    $('#stZ',el).onclick=()=>sheet(sbar('Start over?','Cancel','')+`<div class="sbody"><div class="g pad">Everything in this draft is deleted: plan, notes, essays, what the coach noticed. A copy is kept on this phone just in case.</div><div class="sp2"></div><button class="btn w" id="zOk" style="background:var(--red)">Delete everything</button></div>`,{after:(e2,close)=>{$('#zOk',e2).onclick=()=>{localStorage.setItem(KEY+'-before-reset',JSON.stringify(S));localStorage.removeItem(KEY);localStorage.removeItem(KEY+'-prev');close();location.reload()}}});
  }};
};
function pickSheet(title,opts,cur,cb){
  sheet(sbar(title,'Close','')+`<div class="sbody"><div class="g list">${opts.map(([v,n,d])=>`<div class="row" data-v="${v}"><div class="rc"><div class="tx">${esc(n)}${d?`<small>${esc(d)}</small>`:''}</div>${String(v)===String(cur)?`<span class="ck2">${ico('check')}</span>`:''}</div></div>`).join('')}</div></div>`,
    {after:(el,close)=>$$('[data-v]',el).forEach(r=>r.onclick=()=>{cb(r.dataset.v);buzz(5);close()})});
}
function orderSheet(){
  const o=sset().tabOrder.slice();
  const draw=el=>{$('#ordL',el).innerHTML=o.map((k,i)=>{const t=TABS.find(x=>x[0]===k);return `<div class="row static">${tile(t[2],'c-ind')}<div class="rc"><div class="tx">${t[1]}</div><button class="mini-b" data-m="${i}" data-d="-1" ${i?'':'disabled style="opacity:.3"'}>↑</button><button class="mini-b" data-m="${i}" data-d="1" ${i<o.length-1?'':'disabled style="opacity:.3"'}>↓</button></div></div>`}).join('');
    $$('[data-m]',el).forEach(b=>b.onclick=()=>{const i=+b.dataset.m,j=i+ +b.dataset.d;[o[i],o[j]]=[o[j],o[i]];buzz(4);draw(el)})};
  sheet(sbar('Tab order','Cancel','Save')+`<div class="sbody"><div class="g list" id="ordL"></div><div class="foot">The tab bar changes after you save.</div></div>`,{after:(el,close)=>{draw(el);
    $('#sOk',el).onclick=()=>{sset().tabOrder=o;save();close();setTimeout(()=>location.reload(),350)}}});
}
ACT.settings=()=>push('settings');
sset();applyLook();orderTabs();
