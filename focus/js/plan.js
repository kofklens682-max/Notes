/* Focus 2 — Plan. Week strip + the day as a timeline (swipe sideways = next/previous day). Free gaps are green: tap one to put
   something in it. Tap a block to edit it. "Select" = pick 2–5 blocks and Merge them into one (travel + study + travel).
   University off (holiday) turns off only WIUT; work, lessons and study stay. Exams: add / edit / delete. */
'use strict';
let PD=null,PSEL=null;const PX=58; // px per hour
const pd=()=>PD||today();

/* ---------- a small form inside a sheet: rows with wheel pickers ---------- */
function formSheet(title,fields,onSave,onDelete){
  const v={};fields.forEach(f=>v[f.k]=f.value);
  const shown=f=>f.type==='text'?`<input id="f_${f.k}" value="${esc(v[f.k]||'')}" placeholder="${esc(f.ph||'')}">`
    :f.type==='days'?`<div class="chips" style="padding:0">${DAY1.map((d,i)=>`<button class="pill ${(v[f.k]||[]).includes(i)?'on':''}" data-d="${i}" style="width:32px;padding:0;justify-content:center">${d}</button>`).join('')}</div>`
    :`<button class="tv" data-k="${f.k}">${esc(f.type==='time'?(v[f.k]||'--:--'):f.type==='date'?(v[f.k]?fmtShort(v[f.k]):'Pick'):f.type==='dur'?hrs(v[f.k]||30):v[f.k])}</button>`;
  sheet(sbar(title,'Cancel','Save')+`<div class="sbody"><div class="g list">${fields.map(f=>`<div class="field" data-f="${f.k}"><label>${esc(f.label)}</label>${shown(f)}</div>`).join('')}</div>
    ${fields.some(f=>f.note)?`<div class="foot">${fields.filter(f=>f.note).map(f=>esc(f.note)).join(' ')}</div>`:''}
    ${onDelete?`<div class="sp2"></div><button class="btn l w" id="fDel" style="color:var(--red)">${ico('trash')} Delete</button>`:''}</div>`,{after:(el,close)=>{
      const paint=f=>{const b=$(`[data-k="${f.k}"]`,el);if(b)b.textContent=f.type==='time'?v[f.k]:f.type==='date'?fmtShort(v[f.k]):hrs(v[f.k])};
      fields.forEach(f=>{const row=$(`[data-f="${f.k}"]`,el);
        if(f.type==='days')$$('[data-d]',row).forEach(b=>b.onclick=()=>{const i=+b.dataset.d,a=v[f.k]=(v[f.k]||[]).slice();const j=a.indexOf(i);j<0?a.push(i):a.splice(j,1);b.classList.toggle('on');buzz(4)});
        const b=$(`[data-k="${f.k}"]`,row);if(!b)return;
        b.onclick=()=>{if(f.type==='time')timeSheet(f.label,v[f.k],x=>{v[f.k]=x;paint(f)});else if(f.type==='date')dateSheet(f.label,v[f.k],x=>{v[f.k]=x;paint(f)});else if(f.type==='dur')durSheet(f.label,v[f.k],x=>{v[f.k]=x;paint(f)},f.max||240)}});
      $('#sOk',el).onclick=()=>{fields.filter(f=>f.type==='text').forEach(f=>v[f.k]=$('#f_'+f.k,el).value.trim());const err=onSave(v);if(err){toast(err);return}close();save();refresh()};
      if(onDelete)$('#fDel',el).onclick=()=>{onDelete();close();save();refresh();toast('Deleted')};
      const first=$('input',el);if(first&&!first.value)setTimeout(()=>first.focus(),450)}});
}

/* ---------- add / edit things ---------- */
function taskSheet(t,date,from){
  const n=!t;t=t||{id:uid(),date:date||pd(),from:from||'',mins:30,title:'',done:false};
  formSheet(n?'New task':'Task',[{k:'title',label:'What',type:'text',value:t.title,ph:'e.g. Read chapter 3'},{k:'date',label:'Day',type:'date',value:t.date},{k:'from',label:'Starts',type:'time',value:t.from||'16:00'},{k:'mins',label:'How long',type:'dur',value:t.mins}],
    v=>{if(!v.title)return 'Write what it is';Object.assign(t,v);if(n)S.tasks.push(t)},n?null:()=>{S.tasks=S.tasks.filter(x=>x!==t)});
}
function busySheet(b,date,from){
  const n=!b;b=b||{id:uid(),date:date||pd(),from:from||'12:00',to:'13:00',title:'',repeat:[]};
  formSheet(n?'Busy time':'Busy',[{k:'title',label:'What',type:'text',value:b.title,ph:'e.g. Travel, gym'},{k:'date',label:'From day',type:'date',value:b.date},{k:'from',label:'Starts',type:'time',value:b.from},{k:'to',label:'Ends',type:'time',value:b.to},{k:'repeat',label:'Repeat',type:'days',value:b.repeat||[],note:'Pick days to repeat it every week, or none for one day only.'}],
    v=>{if(!v.title)return 'Write what it is';if(hm(v.to)<=hm(v.from))return 'Ends must be after starts';Object.assign(b,v);if(n)S.busy.push(b)},n?null:()=>{S.busy=S.busy.filter(x=>x!==b)});
}
function holidaySheet(h){
  const n=!h;h=h||{id:uid(),from:today(),to:'2027-01-10',name:''};
  formSheet(n?'University off':'University off',[{k:'name',label:'Name',type:'text',value:h.name,ph:'e.g. Winter break'},{k:'from',label:'From',type:'date',value:h.from},{k:'to',label:'Until',type:'date',value:h.to,note:'Only university is turned off. Work, lessons and your study block stay.'}],
    v=>{if(v.to<v.from)return 'Until must be after From';Object.assign(h,v);if(n)S.holidays.push(h)},n?null:()=>{S.holidays=S.holidays.filter(x=>x!==h)});
}
function examSheet(e){
  const n=!e;e=e||{id:uid(),name:'',date:addDays(today(),7),time:'10:00',kind:'exam'};
  formSheet(n?'New exam':'Exam',[{k:'name',label:'Subject',type:'text',value:e.name,ph:'e.g. Academic Communication Skills'},{k:'date',label:'Day',type:'date',value:e.date},{k:'time',label:'Time',type:'time',value:e.time||'10:00',note:'Exam season (university first) starts 10 days before an exam.'}],
    v=>{if(!v.name)return 'Write the subject';Object.assign(e,v);if(n)S.exams.push(e)},n?null:()=>{S.exams=S.exams.filter(x=>x!==e)});
}
function examsSheet(){
  const list=()=>S.exams.slice().sort((a,b)=>a.date<b.date?-1:1);
  sheet(sbar('Exams','Close','Add')+`<div class="sbody"><div class="g list">${list().map(e=>`<div class="row" data-id="${e.id}">${tile('flag',e.date<today()?'c-gry':'c-red')}<div class="rc"><div class="tx">${esc(e.name)}<small>${esc(fmtLong(e.date))}${e.time?' · '+e.time:''}</small></div><span class="rv">${e.date<today()?'done':daysBetween(today(),e.date)+' d'}</span>${chev}</div></div>`).join('')||'<div class="empty">No exams yet</div>'}</div>
    <div class="foot">Other exam dates are not published yet. Add each one the day it appears.</div></div>`,{after:(el,close)=>{
      $('#sOk',el).onclick=()=>{close();setTimeout(()=>examSheet(),300)};
      $$('.row',el).forEach(r=>r.onclick=()=>{close();setTimeout(()=>examSheet(S.exams.find(x=>x.id===r.dataset.id)),300)})}});
}
function routineSheet(){
  const st=S.settings,k=[['study','Study block'],['work','Work'],['uni','University']];
  sheet(sbar('Your routine','Close','')+`<div class="sbody">${k.map(([id,n])=>`<div class="hdr">${n}</div><div class="g list">
      <div class="field"><label>Starts</label><button class="tv" data-r="${id}" data-w="from">${st[id].from}</button></div>
      <div class="field"><label>Ends</label><button class="tv" data-r="${id}" data-w="to">${st[id].to}</button></div>
      <div class="field"><label>Days</label><div class="chips" style="padding:0">${DAY1.map((d,i)=>`<button class="pill ${st[id].days.includes(i)?'on':''}" data-r="${id}" data-d="${i}" style="width:30px;padding:0;justify-content:center">${d}</button>`).join('')}</div></div></div>`).join('')}
    <div class="hdr">Other</div><div class="g list"><div class="field"><label>Teacher lessons in my day</label><button class="sw ${st.teacherBusy?'on':''}" id="rT"></button></div>
      <div class="field"><label>Evening wrap-up</label><button class="tv" id="rW">${st.wrap}</button></div></div>
    <div class="foot">University is shown only in teaching weeks and not on holidays you add.</div></div>`,{onClose:()=>{save();refresh()},after:el=>{
      $$('[data-w]',el).forEach(b=>b.onclick=()=>timeSheet('Time',st[b.dataset.r][b.dataset.w],v=>{st[b.dataset.r][b.dataset.w]=v;b.textContent=v;save()}));
      $$('[data-d]',el).forEach(b=>b.onclick=()=>{const a=st[b.dataset.r].days,i=+b.dataset.d,j=a.indexOf(i);j<0?a.push(i):a.splice(j,1);b.classList.toggle('on');buzz(4);save()});
      $('#rT',el).onclick=e=>{st.teacherBusy=!st.teacherBusy;e.currentTarget.classList.toggle('on');save()};
      $('#rW',el).onclick=e=>{const b=e.currentTarget;timeSheet('Wrap-up',st.wrap,v=>{st.wrap=v;b.textContent=v;save()})}}});
}

/* ---------- the Plan page ---------- */
PAGES.plan=()=>{
  const d=pd(),m=monOf(d),bl=blocksFor(d),gaps=freeGaps(d),T=today();
  const lo=Math.min(7*60,...bl.map(b=>b.from)),hi=Math.max(22*60,...bl.map(b=>b.to)),h0=Math.floor(lo/60),h1=Math.ceil(hi/60),y=x=>(x-h0*60)/60*PX;
  const strip=[...Array(7)].map((_,i)=>{const x=addDays(m,i),n=blocksFor(x).length,ex=S.exams.some(e=>e.date===x),off=holidayOf(x);
    return `<button class="ws ${x===d?'on':''} ${x===T?'td':''}" data-a="pday" data-v="${x}"><small>${DAY1[wd(x)]}</small><b>${parseIso(x).getDate()}</b><i class="${ex?'ex':off?'off':n?'':'no'}"></i></button>`}).join('');
  const hours=[...Array(h1-h0+1)].map((_,i)=>`<div class="hr" style="top:${i*PX}px"><span>${pad2(h0+i)}:00</span></div>`).join('');
  const blocks=bl.map(b=>{const sel=PSEL&&PSEL.includes(b.id);return `<div class="blk k-${b.kind} ${sel?'sel':''} ${b.done?'dn':''}" data-a="blk" data-id="${b.id}" style="top:${y(b.from)+1}px;height:${Math.max(24,y(b.to)-y(b.from)-2)}px">
      ${b.kind==='group'?ico('group','bi'):''}${esc(b.title)}<small>${tm(b.from)}–${tm(b.to)}${b.sub?' · '+esc(b.sub):''}${b.parts?' · '+b.parts.length+' parts':''}</small></div>`}).join('');
  const gp=PSEL?'':gaps.filter(g=>g[1]-g[0]>=30).map(g=>`<div class="gap" data-a="gap" data-f="${g[0]}" data-t="${g[1]}" style="top:${y(g[0])+3}px;height:${Math.max(22,y(g[1])-y(g[0])-6)}px">Free ${hrs(g[1]-g[0])}<small>tap to use it</small></div>`).join('');
  const now=d===T&&nowMin()>=h0*60&&nowMin()<=h1*60?`<div class="now" style="top:${y(nowMin())}px"></div>`:'';
  const pl=periodLabel(d),hol=holidayOf(d);
  return {html:`<div class="top"><div><div class="ds">${esc(MONL[parseIso(d).getMonth()])} ${parseIso(d).getFullYear()}</div><h1>Plan</h1></div>
      <div class="acts"><button class="rb" data-a="pweek" data-v="-7">${ico('back')}</button><button class="rb" data-a="pweek" data-v="7" style="transform:scaleX(-1)">${ico('back')}</button></div></div>
    <div class="wstrip g">${strip}</div>
    <div class="dhead"><div><b>${esc(fmtLong(d))}</b><small>${esc(pl)}${hol?'':''}</small></div>
      ${d!==T?`<button class="pill" data-a="pday" data-v="${T}">Today</button>`:''}<button class="pill ${PSEL?'on':''}" data-a="psel">${PSEL?'Cancel':'Select'}</button></div>
    ${PSEL?`<div class="banner g"><span class="ic c-mnt">${ico('merge')}</span><div style="flex:1"><b>${PSEL.length} selected</b><small>Pick 2 to 5 blocks, then Merge</small></div><button class="btn sm" data-a="merge" ${PSEL.length<2?'disabled style="opacity:.4"':''}>Merge</button></div>`:''}
    <div class="tl g" id="tl" style="height:${(h1-h0)*PX+16}px;padding:8px 0">${hours}${gp}${blocks}${now}</div>
    <div class="foot">Swipe the day sideways for the next or previous day.</div>
    <div class="hdr">Settings for your days</div>
    <div class="g list">
      <div class="row" data-a="holidays">${tile('beach','c-tea')}<div class="rc"><div class="tx">University off<small>${S.holidays.length?S.holidays.map(h=>fmtShort(h.from)+'–'+fmtShort(h.to)).join(', '):'Holidays when you skip WIUT'}</small></div>${chev}</div></div>
      <div class="row" data-a="exams">${tile('flag','c-red')}<div class="rc"><div class="tx">Exams<small>${S.exams.filter(e=>e.date>=T).length} coming</small></div>${chev}</div></div>
      <div class="row" data-a="busyList">${tile('bus','c-pur')}<div class="rc"><div class="tx">Busy times<small>Travel, gym, anything that repeats</small></div>${chev}</div></div>
      <div class="row" data-a="routine">${tile('gear','c-gry')}<div class="rc"><div class="tx">Your routine<small>Study ${S.settings.study.from}–${S.settings.study.to} · Work ${S.settings.work.from}–${S.settings.work.to} · WIUT ${S.settings.uni.from}–${S.settings.uni.to}</small></div>${chev}</div></div>
    </div>`,after:el=>{
      const tl=$('#tl',el);let x0=null,y0=0,lock=null,dx=0;
      tl.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;lock=null;dx=0});
      tl.addEventListener('pointermove',e=>{if(x0==null)return;const mx=e.clientX-x0,my=e.clientY-y0;if(!lock){if(Math.abs(mx)<8&&Math.abs(my)<8)return;lock=Math.abs(mx)>Math.abs(my)*1.2?'x':'y'}
        if(lock==='x'){dx=mx;tl.style.transition='none';tl.style.transform=`translate3d(${mx*.6}px,0,0)`;tl.style.opacity=String(1-Math.min(.5,Math.abs(mx)/500))}});
      const up=()=>{if(x0==null)return;x0=null;if(lock==='x'){tl.style.transition='';if(Math.abs(dx)>70){const dir=dx<0?1:-1;tl.style.transform=`translate3d(${-dir*60}%,0,0)`;tl.style.opacity='0';buzz(5);
          setTimeout(()=>{PD=addDays(pd(),dir);refresh();const n=$('#tl');if(n){n.style.transition='none';n.style.transform=`translate3d(${dir*40}%,0,0)`;n.style.opacity='0';requestAnimationFrame(()=>requestAnimationFrame(()=>{n.style.transition='';n.style.transform='';n.style.opacity=''}))}},200)}
        else{tl.style.transform='';tl.style.opacity=''}}lock=null};
      tl.addEventListener('pointerup',up);tl.addEventListener('pointercancel',up);
      tl.addEventListener('click',e=>{if(Math.abs(dx)>8){e.stopPropagation();e.preventDefault()}},true);
      tl.style.touchAction='pan-y';
      if(d===T&&!el._scrolled){el._scrolled=1}
    }};
};
ACT.pday=b=>{PD=b.dataset.v;PSEL=null;buzz(5);refresh()};
ACT.pweek=b=>{PD=addDays(pd(),+b.dataset.v);refresh()};
ACT.psel=()=>{PSEL=PSEL?null:[];refresh()};
ACT.blk=b=>{
  const id=b.dataset.id,d=pd(),bl=blocksFor(d).find(x=>x.id===id);if(!bl)return;
  if(PSEL){const i=PSEL.indexOf(id);if(bl.kind==='group'){toast('Split it first to merge again');return}i<0?(PSEL.length<5?PSEL.push(id):toast('Up to 5 blocks')):PSEL.splice(i,1);buzz(4);refresh();return}
  if(bl.kind==='task')return taskSheet(S.tasks.find(t=>t.id===id));
  if(bl.kind==='busy')return busySheet(S.busy.find(t=>t.id===id));
  if(bl.kind==='exam')return examSheet(S.exams.find(e=>'ex'+e.id===id));
  if(bl.kind==='group'){const g=S.groups.find(x=>x.id===id);
    return sheet(sbar(g.name,'Close','')+`<div class="sbody"><div class="g pad center"><div class="big" style="font-size:30px">${tm(bl.from)} – ${tm(bl.to)}</div><div class="t2" style="margin-top:4px">${hrs(bl.to-bl.from)} in total</div></div>
      <div class="hdr">Parts</div><div class="g list">${bl.parts.map(p=>`<div class="row static"><span class="ic k-${p.kind}" style="box-shadow:none">${ico(p.kind==='study'?'learn':p.kind==='work'?'work':p.kind==='uni'?'uni':p.kind==='lesson'?'lesson':'bus')}</span><div class="rc"><div class="tx">${esc(p.title)}<small>${tm(p.from)}–${tm(p.to)}</small></div><span class="rv">${hrs(p.to-p.from)}</span></div></div>`).join('')}</div>
      <div class="sp2"></div><button class="btn l w" id="gRen">${ico('edit')} Rename</button><div class="sp"></div><button class="btn l w" id="gSplit">Split into parts again</button></div>`,{after:(el,close)=>{
        $('#gRen',el).onclick=()=>{close();setTimeout(()=>formSheet('Rename',[{k:'name',label:'Name',type:'text',value:g.name}],v=>{if(!v.name)return 'Write a name';g.name=v.name}),300)};
        $('#gSplit',el).onclick=()=>{S.groups=S.groups.filter(x=>x!==g);save();close();refresh();toast('Split')}}})}
  const what={study:'Your study block (90 min = 60 main + 30 extra). Change the time in Your routine.',work:'Work. Change the time in Your routine.',uni:'WIUT. Turn it off for a holiday with University off.',lesson:'A lesson from the Teacher app. It moves when you change it there.'}[bl.kind]||'';
  sheet(sbar(bl.title,'Close','')+`<div class="sbody"><div class="g pad"><b style="font-size:22px">${tm(bl.from)} – ${tm(bl.to)}</b><div class="t2" style="margin-top:6px;font-size:15px;line-height:1.4">${esc(what)}</div></div><div class="sp2"></div>
    ${bl.kind==='study'?`<button class="btn w" id="bGo">${ico('play')} Start the study block</button><div class="sp"></div>`:''}
    <button class="btn l w" id="bR">${bl.kind==='uni'?'University off…':'Change routine'}</button></div>`,{after:(el,close)=>{
      if($('#bGo',el))$('#bGo',el).onclick=()=>{close();const s=todayList(today())[0];if(s)startSuggestion(s);else openClock()};
      $('#bR',el).onclick=()=>{close();setTimeout(()=>bl.kind==='uni'?holidaySheet():routineSheet(),300)}}});
};
ACT.gap=b=>{
  const d=pd(),f=+b.dataset.f,t=+b.dataset.t,len=t-f,ideas=suggestions(d,len).filter(x=>!x.act).slice(0,4);
  sheet(sbar('Free '+tm(f)+'–'+tm(t),'Close','')+`<div class="sbody"><div class="hdr" style="padding-top:6px">Ideas that fit</div><div class="g list">${ideas.map(s=>`<div class="row" data-id="${s.id}">${tile(s.icon,s.color)}<div class="rc"><div class="tx">${esc(s.title)}<small>${hrs(s.mins)}</small></div>${ico('plus','pl')}</div></div>`).join('')||'<div class="empty">No ideas for this gap</div>'}</div>
    <div class="sp2"></div><button class="btn l w" id="gT">${ico('plus')} My own task</button><div class="sp"></div><button class="btn l w" id="gB">Mark as busy</button></div>`,{after:(el,close)=>{
      $$('.row',el).forEach(r=>r.onclick=()=>{const s=ideas.find(x=>x.id===r.dataset.id);S.tasks.push({id:uid(),date:d,from:tm(f),mins:Math.min(s.mins,len),title:s.title,done:false,sid:s.id});save();close();refresh();toast('Added at '+tm(f))});
      $('#gT',el).onclick=()=>{close();setTimeout(()=>taskSheet(null,d,tm(f)),300)};$('#gB',el).onclick=()=>{close();setTimeout(()=>busySheet(null,d,tm(f)),300)}}});
};
ACT.merge=()=>{
  if(!PSEL||PSEL.length<2)return;const ids=PSEL.slice(),d=pd();
  formSheet('Merge '+ids.length+' blocks',[{k:'name',label:'Name',type:'text',value:'',ph:'e.g. Library day',note:'They become one block. Tap it to see each part with its time.'}],
    v=>{if(!v.name)return 'Write a name';S.groups.push({id:uid(),date:d,ids,name:v.name});PSEL=null;buzz(10)});
};
ACT.holidays=()=>{
  sheet(sbar('University off','Close','Add')+`<div class="sbody"><div class="g list">${S.holidays.map(h=>`<div class="row" data-id="${h.id}">${tile('beach','c-tea')}<div class="rc"><div class="tx">${esc(h.name||'University off')}<small>${fmtShort(h.from)} – ${fmtShort(h.to)}</small></div>${chev}</div></div>`).join('')||'<div class="empty"><b>None</b>Add a break, e.g. until 10 January.</div>'}</div>
    <div class="foot">Only university is turned off. Work, lessons and your study block stay.</div></div>`,{after:(el,close)=>{
      $('#sOk',el).onclick=()=>{close();setTimeout(()=>holidaySheet(),300)};$$('.row',el).forEach(r=>r.onclick=()=>{close();setTimeout(()=>holidaySheet(S.holidays.find(x=>x.id===r.dataset.id)),300)})}});
};
ACT.busyList=()=>{
  sheet(sbar('Busy times','Close','Add')+`<div class="sbody"><div class="g list">${S.busy.map(b=>`<div class="row" data-id="${b.id}">${tile('bus','c-pur')}<div class="rc"><div class="tx">${esc(b.title)}<small>${b.from}–${b.to} · ${b.repeat&&b.repeat.length?'every '+b.repeat.sort().map(i=>DAYS[i]).join(', '):fmtShort(b.date)}</small></div>${chev}</div></div>`).join('')||'<div class="empty"><b>None yet</b>Travel, gym, anything that takes time.</div>'}</div></div>`,{after:(el,close)=>{
      $('#sOk',el).onclick=()=>{close();setTimeout(()=>busySheet(),300)};$$('.row',el).forEach(r=>r.onclick=()=>{close();setTimeout(()=>busySheet(S.busy.find(x=>x.id===r.dataset.id)),300)})}});
};
ACT.routine=()=>routineSheet();
ACT.addExam=()=>examSheet();
