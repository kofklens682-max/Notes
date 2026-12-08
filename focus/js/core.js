/* Focus 2 — core: helpers, dates, icons, saved state, navigation (tabs + iPhone push/pop + Android back), glass sheets,
   toast, swipe stack, segmented control, iPhone wheel picker, growing numbers, reward. Screens live in their own files. */
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const buzz=(ms=8)=>{try{if(typeof S!=='undefined'&&S.settings&&S.settings.look&&S.settings.look.haptics===false)return;navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

/* ---------- dates (yyyy-mm-dd strings, local time). ?d=2026-12-28 in the address pretends another day (for checking) ---------- */
const pad2=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const parseIso=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const FAKE=(new URLSearchParams(location.search)).get('d');
const today=()=>FAKE||iso(new Date());
const addDays=(s,n)=>{const d=parseIso(s);d.setDate(d.getDate()+n);return iso(d)};
const daysBetween=(a,b)=>Math.round((parseIso(b)-parseIso(a))/864e5);
const wd=s=>parseIso(s).getDay(); // 0 = Sunday
const monOf=s=>addDays(s,-((wd(s)+6)%7));
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYL=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],DAY1=['S','M','T','W','T','F','S'];
const fmtShort=s=>{const d=parseIso(s);return d.getDate()+' '+MON[d.getMonth()]};
const fmtLong=s=>{const d=parseIso(s);return DAYL[d.getDay()]+', '+d.getDate()+' '+MONL[d.getMonth()]};
const hm=t=>{const [h,m]=String(t||'0:0').split(':').map(Number);return h*60+(m||0)};
const tm=m=>pad2(Math.floor(((m%1440)+1440)%1440/60))+':'+pad2(((m%60)+60)%60);
const nowMin=()=>{if(FAKE){const t=(new URLSearchParams(location.search)).get('t');if(t)return hm(t)}const d=new Date();return d.getHours()*60+d.getMinutes()};
const hrs=m=>m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min';

/* ---------- line icons (SF-Symbol-like). Gemini 3D pictures replace the tile icons later ---------- */
const IP={
 today:'<rect x="3.5" y="4.5" width="17" height="16" rx="3.5"/><path d="M3.5 9.5h17M8 2.8v3.4M16 2.8v3.4"/><circle cx="12" cy="14.6" r="2.2" fill="currentColor" stroke="none"/>',
 learn:'<path d="M4 19.5V6.2A2.2 2.2 0 0 1 6.2 4H20v13H6.3A2.3 2.3 0 0 0 4 19.3"/><path d="M4 19.5A2.3 2.3 0 0 0 6.3 21.8H20V17"/><path d="M9 8.5h6"/>',
 plan:'<path d="M5 6.5h14M5 12h9M5 17.5h11"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
 progress:'<path d="M4 20V13M10 20V8M16 20v-5M22 20H2"/><path d="M4 9l6-4 6 5 5-4"/>',
 coach:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 13.5c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2"/><path d="M9 9.6h.01M15 9.6h.01"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 share:'<path d="M12 3.5v11"/><path d="M8 7l4-4 4 4"/><path d="M6.5 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-.5"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
 back:'<path d="M15 4l-8 8 8 8"/>', chev:'<path d="M9 5l7 7-7 7"/>',down:'<path d="M6 9l6 6 6-6"/>', close:'<path d="M6 6l12 12M18 6L6 18"/>', check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 play:'<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none"/>', pause:'<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" stroke="none"/>',
 read:'<path d="M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1V19c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6.5V20"/>',
 words:'<path d="M4 7V5h16v2M9 20h6M12 5v15"/>', link:'<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
 pen:'<path d="M4 20l4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11z"/><path d="M14.5 6.5l3 3"/>', mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
 head:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.8"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.8"/>',
 grammar:'<path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 15l2 2 3.5-4"/>', chain:'<rect x="2.5" y="8.5" width="9" height="7" rx="3.5"/><rect x="12.5" y="8.5" width="9" height="7" rx="3.5"/>',
 spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
 quote:'<path d="M5 17c2-1 3-3 3-6H5V6h6v5c0 4-2 7-6 8zM14 17c2-1 3-3 3-6h-3V6h6v5c0 4-2 7-6 8z"/>',
 video:'<rect x="3" y="5.5" width="13" height="13" rx="3"/><path d="M16 10.5l5-3v9l-5-3z"/>', trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/>',
 fire:'<path d="M12 21c-4 0-6.5-2.6-6.5-6 0-3.6 3-5.6 3.8-9.5 2.4 1.5 3.6 3.6 3.7 6 .9-.8 1.6-2 1.8-3.4C17.4 10 18.5 12.5 18.5 15c0 3.4-2.5 6-6.5 6z"/>',
 moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>', target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
 trash:'<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>', edit:'<path d="M4 20l4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11z"/>', drag:'<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>',
 cal:'<rect x="3.5" y="4.5" width="17" height="16" rx="3.5"/><path d="M3.5 9.5h17M8 2.8v3.4M16 2.8v3.4"/>', beach:'<path d="M4 20h16M12 20V9M12 9c-4-4-8-1-8 1M12 9c4-4 8-1 8 1M12 9c0-4-4-6-6-5"/>',
 merge:'<path d="M6 4v5a4 4 0 0 0 4 4h8M14 9l4 4-4 4M6 20v-4"/>', group:'<rect x="3" y="4" width="18" height="16" rx="3.5"/><path d="M3 10h18M3 15h18"/>',
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>', bolt:'<path d="M13 2.5L4.5 13.5H11L10 21.5l8.5-11H12z"/>',
 star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.8z"/>', stop:'<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" stroke="none"/>',
 dice:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>', wheel:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6L6 18"/>',
 globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.7 5.4 3.7 8.5s-1.2 5.9-3.7 8.5c-2.5-2.6-3.7-5.4-3.7-8.5S9.5 6.1 12 3.5z"/>',
 sound:'<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>', image:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="9.5" r="1.8"/><path d="M20.5 16l-5-5-9 8.5"/>',
 expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', laps:'<path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M5 4v4h4"/>',
 food:'<path d="M5 3v8a2.5 2.5 0 0 0 5 0V3M7.5 3v18M17 21V3c-2.5 1-3.5 4-3.5 7 0 2 1 3 3.5 3"/>', sport:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M5.8 6c2.5 1.7 3.8 3.7 3.8 6s-1.3 4.3-3.8 6M18.2 6c-2.5 1.7-3.8 3.7-3.8 6s1.3 4.3 3.8 6"/>',
 plane:'<path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3l-4.5 4 .5 8L14 22l-2.5-7.5L8 18l.5 2.5L7 22l-1.5-3.5L2 17l1.5-1.5L6 16z"/>',
 home:'<path d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>', cap:'<path d="M2 9.5l10-5 10 5-10 5z"/><path d="M6 11.5V16c2 2 10 2 12 0v-4.5M22 9.5v5"/>',
 briefcase:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5h6v2M3 12.5h18"/>', palette:'<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.4-1.2-1.7-1.2-2.9 0-1 .8-1.6 1.9-1.6H17a3.5 3.5 0 0 0 3.5-3.5c0-4.1-3.8-7.3-8.5-7.3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>', city:'<path d="M3 21h18M5 21V9h5v12M10 21V4h6v17M16 21v-8h3v8M7 12h1M7 15h1M12.5 7h1M12.5 10h1M12.5 13h1"/>',
 megaphone:'<path d="M3.5 10v4h3l8 4.5v-13l-8 4.5zM6.5 14l1.5 5.5h2.5L9 14M18 9.5a3.5 3.5 0 0 1 0 5"/>', chat:'<path d="M20.5 12a8 8 0 0 1-11.7 7.1L4 20.5l1.4-4.6A8 8 0 1 1 20.5 12z"/>',
 cpu:'<rect x="6" y="6" width="12" height="12" rx="2.5"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
 leaf:'<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15M5 19l7-7"/>', coin:'<ellipse cx="12" cy="7" rx="7.5" ry="3"/><path d="M4.5 7v5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V7M4.5 12v5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-5"/>',
 scale:'<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>', atom:'<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="9" ry="3.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)"/>',
 landmark:'<path d="M3 21h18M4 10h16M12 3l8.5 5h-17zM6 10v8M10 10v8M14 10v8M18 10v8"/>', work:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5h6v2"/>', uni:'<path d="M2 9.5l10-5 10 5-10 5z"/><path d="M6 11.5V16c2 2 10 2 12 0v-4.5"/>',
 lesson:'<rect x="3" y="4" width="18" height="12" rx="2.5"/><path d="M8 20h8M12 16v4"/>', bus:'<rect x="4.5" y="3.5" width="15" height="14" rx="3"/><path d="M4.5 11h15M8 20.5v-3M16 20.5v-3M8 14.5h.01M16 14.5h.01"/>',
};
const ico=(n,cls='')=>`<svg viewBox="0 0 24 24" class="${cls}">${IP[n]||IP.star}</svg>`;
const tile=(n,c,cls='')=>`<span class="ic ${c} ${cls}">${ico(n)}</span>`;
const chev=`<svg class="chev" viewBox="0 0 8 13"><path d="M1.5 1.5l5 5-5 5"/></svg>`;

/* ---------- saved state (one key; a copy of the last 3 saves stays too) ---------- */
const KEY='focus2-v1';
function seedState(){
  return {v:1,created:today(),
    settings:{study:{from:'07:30',to:'09:00',days:[1,2,3,4,5,6,0]},work:{from:'10:00',to:'14:00',days:[1,2,3,4,5,6]},uni:{from:'15:00',to:'20:00',days:[1,2,3,4,5]},
      wrap:'21:00',learnView:'road',teacherBusy:true},
    exams:[{id:uid(),name:'Quantitative Methods',date:'2026-12-14',time:'',kind:'exam'}],
    holidays:[],busy:[],tasks:[],groups:[],
    course:{order:null,removed:[],start:null},  // start = Monday of topic week 1 (set after the last exam)
    stops:{},          // 'food:read' -> {at, mins}
    gramDone:[],focusLog:[],small:{},skipped:{},
    ai:{mem:[],checks:[],chat:[],phrases:[]},mistakes:[],essays:[],talks:[],
    clock:{sounds:{},bg:'black',bgc:0,names:[],world:['Europe/London','Asia/Seoul'],timer:null,rounds:{work:25,rest:5,n:4}},
    picks:{}};
}
let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
if(!S||S.v!==1)S=seedState();
let saveT=0;
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{const j=JSON.stringify(S);localStorage.setItem(KEY,j);const k=KEY+'-prev';localStorage.setItem(k,j)}catch(e){}},120)}

/* ---------- navigation ---------- */
const PAGES={},ACT={},TABS=[['today','Today','today'],['learn','Learn','learn'],['plan','Plan','plan'],['progress','Progress','progress'],['coach','Coach','coach']];
let tab='today',stack=[]; // stack of {page,arg,el}
function viewHtml(r){return typeof r==='string'?{html:r}:r}
function render(page,arg){const r=viewHtml(PAGES[page](arg));const el=document.createElement('div');el.className='view page';el.innerHTML=r.html;el._after=r.after;return el}
/* 5th review: switching tabs slides the pages sideways like Teacher (the new tab comes from its side of the bar) */
function mountTab(t,anim){
  const oi=TABS.findIndex(x=>x[0]===tab),ni=TABS.findIndex(x=>x[0]===t),dir=ni>=oi?1:-1;
  tab=t;const app=$('#app'),olds=$$('.view',app);stack=[];
  const el=render(t);el.dataset.page=t;app.insertBefore(el,$('#tabs'));if(el._after)el._after(el);
  if(anim&&olds.length){el.style.setProperty('--dx',dir*100+'%');el.classList.add('tin');
    olds.forEach(v=>{v.style.setProperty('--dx',-dir*100+'%');v.classList.add('tout');setTimeout(()=>v.remove(),460)});
    requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove('tin')))}
  else olds.forEach(v=>v.remove());
  stack.push({page:t,el});setTabUI();grow(el);
}
function refresh(keepScroll=true){
  const top=stack[stack.length-1];if(!top)return;const y=top.el.scrollTop;const r=viewHtml(PAGES[top.page](top.arg));
  top.el.innerHTML=r.html;if(r.after)r.after(top.el);if(keepScroll)top.el.scrollTop=y;
}
function push(page,arg){
  const app=$('#app'),prev=stack[stack.length-1],el=render(page,arg);el.dataset.page=page;el.classList.add('push');
  app.insertBefore(el,$('#tabs'));if(el._after)el._after(el);stack.push({page,arg,el});history.pushState({f:1},'');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.remove('push');if(prev)prev.el.classList.add('under')}));grow(el);
}
function pop(){
  if(stack.length<2)return false;const top=stack.pop(),prev=stack[stack.length-1];
  top.el.classList.add('push');prev.el.classList.remove('under');setTimeout(()=>top.el.remove(),450);
  refreshSoon();return true;
}
let rs=0;function refreshSoon(){clearTimeout(rs);rs=setTimeout(()=>refresh(),60)}
function back(){history.back()}
/* Android back: close the top layer (sheet, full screen, page) */
const layers=[];
let skipPop=0;
let jumpRoot=null; // goRoot(): back to a tab's first page in one move
function collapse(t){if(t!==tab||stack.length<2)return mountTab(t,true);const top=stack[stack.length-1];stack.slice(1,-1).forEach(x=>x.el.remove());stack=[stack[0],top];pop()}
addEventListener('popstate',()=>{if(skipPop){skipPop--;return}if(jumpRoot){const t=jumpRoot;jumpRoot=null;collapse(t);return}const l=layers.pop();if(l){l();return}if(!pop()&&tab!=='today')switchTab('today')});
function addLayer(close){layers.push(close);history.pushState({f:1},'')}
function dropLayer(close){const i=layers.indexOf(close);if(i>=0){layers.splice(i,1);skipPop++;history.back()}}

function setTabUI(){
  const bar=$('#tabs');if(!bar)return;$$('button',bar).forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
  const on=$('button.on',bar),k=$('.tk',bar);if(on&&k){k.style.width=on.offsetWidth+'px';k.style.transform=`translate3d(${on.offsetLeft}px,0,0)`}
}
function switchTab(t){if(t===tab&&stack.length===1){stack[0].el.scrollTo({top:0,behavior:'smooth'});return}buzz(6);mountTab(t,true)}
/* the tab bar like Teacher's: press and slide along it, the glass lens follows the finger, the tab under it lights up,
   letting go opens that tab. 5th review: on his Android phone the pointer version did not slide, so fingers use TOUCH
   events (touchmove not passive = the page can never take the swipe); the mouse keeps pointer events. */
let tabSlid=0;
function bindTabSlide(){
  const bar=$('#tabs'),k=$('.tk',bar);let st=null;
  const begin=(x,id)=>{st={x0:x,on:false,id,over:-1}};
  const move=x=>{if(!st)return false;
    if(!st.on){if(Math.abs(x-st.x0)<6)return false;st.on=true;bar.classList.add('sliding')}
    const bs=$$('button',bar),r=bar.getBoundingClientRect(),w=bs[0].offsetWidth,x0=bs[0].offsetLeft,x1=bs[bs.length-1].offsetLeft,xx=Math.min(x1,Math.max(x0,x-r.left-w/2));
    k.style.width=w+'px';k.style.transform=`translate3d(${xx}px,0,0)`;
    const over=bs.reduce((bi,b,i)=>Math.abs(b.offsetLeft-xx)<Math.abs(bs[bi].offsetLeft-xx)?i:bi,0);
    if(over!==st.over){if(st.over>=0)buzz(4);st.over=over;bs.forEach((b,i)=>b.classList.toggle('on',i===over))}return true};
  const end=()=>{const s=st;st=null;bar.classList.remove('sliding');if(!s||!s.on)return;tabSlid=Date.now();
    const b=$$('button',bar)[s.over];if(b&&(b.dataset.t!==tab||stack.length>1))switchTab(b.dataset.t);else setTabUI()};
  bar.addEventListener('touchstart',e=>{if(e.touches.length!==1){st=null;return}begin(e.touches[0].clientX,'touch')},{passive:true});
  bar.addEventListener('touchmove',e=>{if(!st||st.id!=='touch')return;if(move(e.touches[0].clientX)&&e.cancelable)e.preventDefault()},{passive:false});
  bar.addEventListener('touchend',()=>{if(st&&st.id==='touch')end()});
  bar.addEventListener('touchcancel',()=>{if(st&&st.id==='touch'){st.on=false;end();setTabUI()}});
  bar.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button>0)return;begin(e.clientX,e.pointerId)});
  bar.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!st||e.pointerId!==st.id)return;if(move(e.clientX)){try{bar.setPointerCapture(e.pointerId)}catch(_){}}});
  const up=e=>{if(e.pointerType==='touch'||!st||e.pointerId!==st.id)return;end()};
  bar.addEventListener('pointerup',up);bar.addEventListener('pointercancel',up);
}
function buildChrome(){
  const app=$('#app');
  app.insertAdjacentHTML('afterbegin','<div id="bg"><i></i><i></i><i></i></div>');
  app.insertAdjacentHTML('beforeend',`<nav id="tabs"><span class="tk"></span>${TABS.map(([t,n,i])=>`<button data-t="${t}">${ico(i)}<span>${n}</span></button>`).join('')}</nav>
    <button id="fab" aria-label="Add">${ico('plus')}</button><div id="scrim"></div><div id="toast"></div>`);
  $('#tabs').addEventListener('click',e=>{if(Date.now()-(tabSlid||0)<400)return;const b=e.target.closest('button[data-t]');if(b)switchTab(b.dataset.t)});
  bindTabSlide();
  $('#fab').addEventListener('click',()=>ACT.addMenu&&ACT.addMenu());
  addEventListener('resize',setTabUI);paintBg();setInterval(paintBg,10*60e3);
}
/* background colors follow the time of day: soft dawn, bright day, warm evening, deep night */
function paintBg(){
  const h=new Date().getHours(),bg=$('#bg');if(!bg)return;
  const P=h<6||h>=22?['#6F6CF2','#B07CFF','#5AA8FF']:h<10?['#FFB38A','#FF9AC8','#8F8CFF']:h<17?['#8F8CFF','#7FE3E0','#FFB0D6']:['#FF9F6E','#B07CFF','#FF8FB6'];
  bg.style.setProperty('--b1',P[0]);bg.style.setProperty('--b2',P[1]);bg.style.setProperty('--b3',P[2]);
}

/* ---------- actions: data-a="name" on anything ---------- */
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t||t.closest('[data-skip]'))return;const f=ACT[t.dataset.a];if(f){e.preventDefault();f(t,e)}});
ACT.back=()=>back();
ACT.open=b=>push(b.dataset.p,b.dataset.id);
ACT.tab=b=>switchTab(b.dataset.t);
ACT.url=b=>{window.open(b.dataset.u,'_blank','noopener')};

/* ---------- glass sheet: slides up, drag the top down to close ---------- */
function sheet(html,opts={}){
  const app=$('#app'),sc=$('#scrim'),el=document.createElement('div');
  el.className='sheet'+(opts.tall?' tall':'');el.innerHTML=`<div class="grab"></div>`+html;app.appendChild(el);
  const close=(fromBack)=>{if(el._gone)return;el._gone=true;el.classList.remove('on');if(!$$('.sheet.on').length)sc.classList.remove('on');setTimeout(()=>el.remove(),500);
    if(!fromBack)dropLayer(onBack);if(opts.onClose)opts.onClose()};
  const onBack=()=>close(true);addLayer(onBack);
  el._close=()=>close(false);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('on');sc.classList.add('on')}));
  sc.onclick=()=>{const top=$$('.sheet.on').pop();if(top&&top._close)top._close()};
  // drag down from the handle / bar
  let y0=null,dy=0;const start=e=>{if(!e.target.closest('.grab,.sbar'))return;y0=e.touches?e.touches[0].clientY:e.clientY;el.style.transition='none'};
  const move=e=>{if(y0==null)return;dy=Math.max(0,(e.touches?e.touches[0].clientY:e.clientY)-y0);el.style.transform=`translate3d(0,${dy}px,0)`};
  const end=()=>{if(y0==null)return;y0=null;el.style.transition='';el.style.transform='';if(dy>110)close(false);dy=0};
  el.addEventListener('touchstart',start,{passive:true});el.addEventListener('touchmove',move,{passive:true});el.addEventListener('touchend',end);
  el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')start(e)});addEventListener('pointermove',e=>{if(e.pointerType==='mouse')move(e)});addEventListener('pointerup',e=>{if(e.pointerType==='mouse')end()});
  $$('[data-x]',el).forEach(b=>b.onclick=()=>close(false));
  if(opts.after)opts.after(el,()=>close(false));
  return {el,close:()=>close(false)};
}
const sbar=(title,left='Cancel',right='')=>`<div class="sbar"><button data-x>${left}</button><b>${esc(title)}</b><button class="r" id="sOk">${right}</button></div>`;

function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2200)}

/* ---------- swipe stack: drag the top card sideways, it flies and goes to the back ---------- */
/* 9 Dec (his review): the card deck swipes UP and DOWN, like the class card in Teacher (an iPhone Smart Stack): swipe up = the
   next card rises from below, swipe down = back; at the first or last card it only gives a little. Dots stand on the right. */
function makeStack(box,onChange){
  const cs=$$('.sc',box).sort((a,b)=>a.dataset.i-b.dataset.i),n=cs.length,dw=box.parentNode.querySelector('.dots'),dots=dw?$$('i',dw):[];
  let cur=0,st=null,sup=0,wl=0,wt=0;
  const set=(k,quiet)=>{k=clamp(k,0,n-1);if(k!==cur&&!quiet)buzz(7);cur=k;
    cs.forEach((c,i)=>{c.style.setProperty('--off',i-k);c.style.removeProperty('--drag');c.classList.toggle('cur',i===k)});
    dots.forEach((d,i)=>d.classList.toggle('on',i===k));if(onChange)onChange(cur)};
  box.addEventListener('pointerdown',e=>{if(e.button>0||n<2)return;st={y0:e.clientY,x0:e.clientX,id:e.pointerId,on:false}});
  box.addEventListener('pointermove',e=>{if(!st||e.pointerId!==st.id)return;let dy=e.clientY-st.y0;
    if(!st.on){if(Math.abs(dy)<8)return;if(Math.abs(e.clientX-st.x0)>Math.abs(dy)){st=null;return}st.on=true;box.classList.add('drag');try{box.setPointerCapture(e.pointerId)}catch(_){}}
    if((cur===0&&dy>0)||(cur===n-1&&dy<0))dy/=3; // past the end it gives a little, like iPhone
    cs.forEach(c=>c.style.setProperty('--drag',dy+'px'))});
  const end=e=>{if(!st||e.pointerId!==st.id)return;const s=st;st=null;box.classList.remove('drag');if(!s.on)return;const dy=e.clientY-s.y0;sup=Date.now();
    if((cur===0&&dy>40)||(cur===n-1&&dy<-40)){set(cur,true);box.classList.remove('bump');void box.offsetWidth;box.classList.add('bump')}else set(cur+(dy<-40?1:dy>40?-1:0))};
  box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
  box.addEventListener('click',e=>{if(Date.now()-sup<350){e.stopPropagation();e.preventDefault()}},true);
  box.addEventListener('wheel',e=>{if(n<2||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;e.preventDefault();clearTimeout(wt);wt=setTimeout(()=>{wl=0},280); // one touchpad swipe = one card
    if(wl||Math.abs(e.deltaY)<8)return;wl=1;set(cur+(e.deltaY>0?1:-1))},{passive:false});
  dots.forEach((d,i)=>d.addEventListener('click',()=>set(i)));
  set(0,true);return {next:()=>set(cur+1)};
}
const stackHtml=(cards,h=300)=>`<div class="vdeck"><div class="stack" style="--h:${h}px">${cards.map((c,i)=>`<div class="sc" data-i="${i}" style="--off:${i}">${c}</div>`).join('')}</div>${cards.length>1?`<div class="dots v">${cards.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}</div>`;

/* ---------- segmented control ---------- */
const segHtml=(id,opts,val)=>`<div class="seg" id="${id}"><span class="knob"></span>${opts.map(([v,n])=>`<button data-v="${v}" class="${v===val?'on':''}">${esc(n)}</button>`).join('')}</div>`;
function segWire(el,onPick){
  const k=$('.knob',el),put=b=>{k.style.width=b.offsetWidth+'px';k.style.transform=`translate3d(${b.offsetLeft-2}px,0,0)`;$$('button',el).forEach(x=>x.style.color=x===b?'':'var(--t2)')};
  requestAnimationFrame(()=>{const on=$('button.on',el)||$('button',el);put(on)});
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',el).forEach(x=>x.classList.toggle('on',x===b));put(b);buzz(5);onPick(b.dataset.v)});
}

/* ---------- iPhone wheel picker (3D drum, snaps, small buzz per step) ---------- */
function wheelHtml(cols){ // cols: [{id, items:[[value,label]], value, unit}]
  return `<div class="wheel"><div class="band"></div>${cols.map(c=>`<div class="wcol" data-id="${c.id}"><div class="pad2"></div>${c.items.map(([v,l])=>`<div class="wi" data-v="${v}">${esc(l)}</div>`).join('')}<div class="pad2"></div></div>${c.unit?`<span class="unit">${esc(c.unit)}</span>`:''}`).join('')}</div>`;
}
function wheelWire(root,cols,onChange){
  const H=40,vals={};
  $$('.wcol',root).forEach((col,ci)=>{
    const c=cols[ci],items=$$('.wi',col);let last=-1;
    const paint=()=>{const y=col.scrollTop,mid=y/H;items.forEach((it,i)=>{const d=i-mid,a=clamp(d*18,-80,80);it.style.transform=`rotateX(${-a}deg) translateZ(0)`;it.style.opacity=String(clamp(1-Math.abs(d)*.22,.15,1))});
      const idx=clamp(Math.round(mid),0,items.length-1);if(idx!==last){last=idx;vals[c.id]=items[idx].dataset.v;buzz(3);onChange&&onChange({...vals})}};
    const i0=Math.max(0,c.items.findIndex(x=>String(x[0])===String(c.value)));vals[c.id]=String(c.items[i0][0]);
    requestAnimationFrame(()=>{col.scrollTop=i0*H;last=i0;paint()});
    let raf=0;col.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)},{passive:true});
    items.forEach((it,i)=>it.addEventListener('click',()=>col.scrollTo({top:i*H,behavior:'smooth'})));
  });
  return ()=>({...vals});
}
const HOURS=[...Array(24)].map((_,i)=>[pad2(i),pad2(i)]),MINS5=[...Array(12)].map((_,i)=>[pad2(i*5),pad2(i*5)]),MINS=[...Array(60)].map((_,i)=>[pad2(i),pad2(i)]);
/* time sheet: 24-hour wheel */
function timeSheet(title,val,cb){
  const [h,m]=(val||'08:00').split(':');const mm=String(Math.round(+m/5)*5%60).padStart(2,'0');
  const cols=[{id:'h',items:HOURS,value:h},{id:'m',items:MINS5,value:mm}];
  sheet(sbar(title,'Cancel','Done')+`<div class="sbody">${wheelHtml(cols)}</div>`,{after:(el,close)=>{const get=wheelWire(el,cols);$('#sOk',el).onclick=()=>{const v=get();cb(v.h+':'+v.m);close()}}});
}
/* minutes sheet (durations) */
function durSheet(title,mins,cb,max=180){
  const items=[];for(let i=5;i<=max;i+=5)items.push([i,String(i)]);
  const cols=[{id:'m',items,value:Math.round(mins/5)*5||30,unit:'min'}];
  sheet(sbar(title,'Cancel','Done')+`<div class="sbody">${wheelHtml(cols)}</div>`,{after:(el,close)=>{const get=wheelWire(el,cols);$('#sOk',el).onclick=()=>{cb(+get().m);close()}}});
}
/* date sheet: day / month / year wheels */
function dateSheet(title,val,cb){
  const d=parseIso(val||today()),ys=[d.getFullYear()-1,d.getFullYear(),d.getFullYear()+1,d.getFullYear()+2];
  const cols=[{id:'d',items:[...Array(31)].map((_,i)=>[i+1,String(i+1)]),value:d.getDate()},{id:'m',items:MON.map((n,i)=>[i,n]),value:d.getMonth()},{id:'y',items:ys.map(y=>[y,String(y)]),value:d.getFullYear()}];
  sheet(sbar(title,'Cancel','Done')+`<div class="sbody">${wheelHtml(cols)}</div>`,{after:(el,close)=>{const get=wheelWire(el,cols);$('#sOk',el).onclick=()=>{const v=get();const dd=new Date(+v.y,+v.m,1);const last=new Date(+v.y,+v.m+1,0).getDate();dd.setDate(Math.min(+v.d,last));cb(iso(dd));close()}}});
}

/* ---------- numbers that grow when a page opens ---------- */
function grow(root){
  $$('[data-grow]',root).forEach(el=>{const to=parseFloat(el.dataset.grow),dec=(el.dataset.grow.split('.')[1]||'').length,t0=performance.now(),D=700;
    const f=now=>{const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);el.textContent=(to*e).toFixed(dec);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
  $$('[data-ring]',root).forEach(el=>{const v=parseFloat(el.dataset.ring);el.style.strokeDashoffset='1';requestAnimationFrame(()=>requestAnimationFrame(()=>{el.style.transition='stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)';el.style.strokeDashoffset=String(1-v)}))});
}

/* ---------- reward: confetti + buzz ---------- */
function reward(title,sub){
  const app=$('#app'),c=document.createElement('div');c.className='conf';const cols=['#4338FF','#34C759','#FF9500','#FF2D55','#FFCC00','#30B0C7'];
  for(let i=0;i<60;i++){const e=document.createElement('i');e.style.left=Math.random()*100+'%';e.style.background=cols[i%6];e.style.animationDelay=Math.random()*.5+'s';e.style.setProperty('--dx',(Math.random()*120-60)+'px');c.appendChild(e)}
  app.appendChild(c);setTimeout(()=>c.remove(),3400);buzz([20,40,20]);if(title)toast(title+(sub?' · '+sub:''));
}

/* ring svg (Fitness style). v = 0..1 */
const ringSvg=(v,color,size=64,w=8,bg='rgba(118,118,128,.18)')=>{const r=(size-w)/2;return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${bg}" stroke-width="${w}"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" data-ring="${clamp(v,0,1)}"/></svg>`};

/* scrolling flag for the background (pause the glow while scrolling = smooth) */
let scT=0;document.addEventListener('scroll',()=>{document.documentElement.classList.add('scrolling');clearTimeout(scT);scT=setTimeout(()=>document.documentElement.classList.remove('scrolling'),300)},{capture:true,passive:true});
