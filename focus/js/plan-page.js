/* Focus 2 — Plan, look A (8 Dec, his pick): like Teacher's schedule. The week as tiles, 3 per row, each with small colored
   blocks. Tap a day = its list below (things in order, free time between them). Swipe the tiles = next / previous week.
   Replaces the long hour timeline (he called it the worst). Select + Merge, gaps, edits: same actions as plan.js. */
'use strict';
const KCOL={study:'#5856D6',work:'#8E8E93',uni:'#30B0C7',lesson:'#FF9500',busy:'#AF52DE',task:'#007AFF',exam:'#FF3B30',group:'#00C7BE'};
const KICO={study:'learn',work:'work',uni:'uni',lesson:'lesson',busy:'bus',task:'pen',exam:'flag',group:'group'};
PAGES.plan=()=>{
  const d=pd(),T=today(),m=monOf(d),bl=blocksFor(d),gaps=freeGaps(d);
  const tiles=[...Array(7)].map((_,i)=>{const x=addDays(m,i),b=blocksFor(x),off=holidayOf(x)||DAYS_OFF[x];
    return `<button class="pt ${x===d?'on':''} ${x===T?'td':''} ${x<T?'past':''}" data-a="pday" data-v="${x}">
      <div class="pt-h"><b>${DAYS[wd(x)]}</b><span>${parseIso(x).getDate()}</span></div>
      ${off?`<div class="pt-off">${esc(holidayOf(x)?'Uni off':DAYS_OFF[x])}</div>`:''}
      ${b.slice(0,4).map(k=>`<i style="--k:${KCOL[k.kind]}">${tm(k.from)} ${esc(k.title)}</i>`).join('')}${b.length>4?`<small>+${b.length-4} more</small>`:''}
      ${!b.length?'<small class="free">Free day</small>':''}</button>`}).join('');
  // the day as a list: things in order, free time between them
  const items=[];let c=d===T?Math.max(hm('07:00'),Math.ceil(nowMin()/5)*5):hm('07:00');
  bl.forEach(b=>{const g=gaps.find(g=>g[1]<=b.from&&g[0]>=c-1);if(g&&!PSEL&&g[1]-g[0]>=30)items.push({gap:g});items.push({b});c=Math.max(c,b.to)});
  const last=gaps.filter(g=>g[0]>=c-1&&g[1]-g[0]>=30).pop();if(last&&!PSEL)items.push({gap:last});
  const nowM=nowMin();
  const list=items.map(it=>{if(it.gap){const [f,t]=it.gap;return `<button class="pa-free" data-a="gap" data-f="${f}" data-t="${t}">${ico('plus')}<span>Free ${hrs(t-f)}</span><small>${tm(f)}–${tm(t)} · tap to add</small></button>`}
    const b=it.b,sel=PSEL&&PSEL.includes(b.id),live=d===T&&nowM>=b.from&&nowM<b.to;
    return `<div class="pa ${sel?'sel':''} ${b.done?'dn':''} ${live?'live':''}" data-a="blk" data-id="${b.id}" style="--k:${KCOL[b.kind]}">
      <div class="pa-t"><b>${tm(b.from)}</b><span>${tm(b.to)}</span></div><em></em>
      <span class="ic" style="background:var(--k)">${ico(KICO[b.kind])}</span>
      <div class="pa-x"><b>${esc(b.title)}</b><small>${esc(b.parts?b.parts.map(p=>p.title).join(' + '):b.sub||hrs(b.to-b.from))}${live?' · now':''}</small></div>
      ${PSEL?`<span class="pa-ck">${sel?ico('check'):''}</span>`:chev}</div>`}).join('');
  const busyMin=bl.reduce((a,b)=>a+(b.to-b.from),0),freeMin=gaps.reduce((a,g)=>a+(g[1]-g[0]),0);
  return {html:`<div class="top"><div><div class="ds">${esc(fmtShort(m))} – ${esc(fmtShort(addDays(m,6)))}</div><h1>Plan</h1></div>
      <div class="acts"><button class="rb" data-a="pweek" data-v="-7" aria-label="Previous week">${ico('back')}</button><button class="rb" data-a="pweek" data-v="7" aria-label="Next week" style="transform:scaleX(-1)">${ico('back')}</button></div></div>
    <div class="ptiles" id="ptiles">${tiles}<button class="pt add" data-a="addMenu">${ico('plus')}<span>Add</span></button></div>
    <div class="dhead"><div><b>${esc(fmtLong(d))}</b><small>${esc(periodLabel(d)||' ')}${bl.length?' · '+hrs(busyMin)+' planned · '+hrs(freeMin)+' free':''}</small></div>
      ${d!==T?`<button class="pill" data-a="pday" data-v="${T}">Today</button>`:''}${bl.length>1?`<button class="pill ${PSEL?'on':''}" data-a="psel">${PSEL?'Cancel':'Merge'}</button>`:''}</div>
    ${PSEL?`<div class="banner g"><span class="ic c-mnt">${ico('merge')}</span><div style="flex:1"><b>${PSEL.length} selected</b><small>Tap 2 to 5 blocks, then Merge</small></div><button class="btn sm" data-a="merge" ${PSEL.length<2?'disabled style="opacity:.4"':''}>Merge</button></div>`:''}
    <div class="g plist">${list||'<div class="empty"><b>Nothing planned</b>Tap + to add a task or busy time.</div>'}</div>
    <div class="hdr">Your days</div>
    <div class="g list">
      <div class="row" data-a="holidays">${tile('beach','c-tea')}<div class="rc"><div class="tx">University off<small>${S.holidays.length?S.holidays.map(h=>fmtShort(h.from)+' – '+fmtShort(h.to)).join(', '):'Holidays when you skip WIUT'}</small></div>${chev}</div></div>
      <div class="row" data-a="exams">${tile('flag','c-red')}<div class="rc"><div class="tx">Exams<small>${S.exams.filter(e=>e.date>=T).map(e=>e.name+' · '+fmtShort(e.date)).join(', ')||'None coming'}</small></div>${chev}</div></div>
      <div class="row" data-a="busyList">${tile('bus','c-pur')}<div class="rc"><div class="tx">Busy times<small>Travel, gym, anything that repeats</small></div>${chev}</div></div>
      <div class="row" data-a="routine">${tile('gear','c-gry')}<div class="rc"><div class="tx">Your routine<small>Study ${S.settings.study.from} · Work ${S.settings.work.from} · WIUT ${S.settings.uni.from}</small></div>${chev}</div></div>
    </div>`,after:el=>{
      const box=$('#ptiles',el);let x0=null,y0=0,lock=null,dx=0;
      box.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;lock=null;dx=0});
      box.addEventListener('pointermove',e=>{if(x0==null)return;const mx=e.clientX-x0,my=e.clientY-y0;if(!lock){if(Math.abs(mx)<8&&Math.abs(my)<8)return;lock=Math.abs(mx)>Math.abs(my)?'x':'y'}
        if(lock==='x'){dx=mx;box.style.transition='none';box.style.transform=`translate3d(${mx*.5}px,0,0)`}});
      const up=()=>{if(x0==null)return;x0=null;if(lock==='x'){box.style.transition='';box.style.transform='';if(Math.abs(dx)>70){PD=addDays(pd(),dx<0?7:-7);buzz(5);refresh()}}lock=null};
      box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
      box.addEventListener('click',e=>{if(Math.abs(dx)>8){e.stopPropagation();e.preventDefault()}},true);box.style.touchAction='pan-y'}};
};

/* 8 Dec (3rd review): the Plan is the COURSE ROAD MAP (his pick). His week hours live in Budget, so no schedule here.
   Every topic week: dates, topic, grammar, Task 1 type, days done; WIUT exams sit inside their week; tap a week = its days. */
PAGES.plan=()=>{
  const T=today(),ids=topicIds(),cur=weekNo(T),exs=S.exams.filter(e=>e.date>=T).sort((a,b)=>a.date<b.date?-1:1),end=addDays(weekMon(ids.length-1),6);
  const doneW=ids.filter((id,i)=>i<cur||WEEK.every(w=>stopDone(id,w.k))).length;
  const card=(id,i)=>{const t=topicById(id),mon=weekMon(i),sun=addDays(mon,6),g=gramOfWeek(i),t1=t1Week(i).f,d=WEEK.filter(w=>stopDone(id,w.k)).length,
      st=i<cur?'past':i===cur?'now':'next',ex=exs.filter(e=>e.date>=mon&&e.date<=sun);
    return `<div class="rm ${st}" data-a="open" data-p="week" data-id="${i}"><div class="rm-l"><i></i></div><div class="rm-c g">
      <div class="rm-k"><span>Week ${i+1} · ${esc(fmtShort(mon))} – ${esc(fmtShort(sun))}</span>${st==='now'?'<b>This week</b>':st==='past'?`<em>${d}/7</em>`:''}</div>
      <div class="rm-t">${tile(t.icon,t.color)}<div><h3>${esc(t.name)}</h3><small>${esc(g.map(x=>x.n).join(' · ')||'Grammar review')}</small><small>Task 1: ${esc(t1[1].toLowerCase())}${CONTENT[id]?'':' · materials come the week before'}</small></div></div>
      ${st!=='next'?`<div class="rm-bar">${WEEK.map(w=>`<i class="${stopDone(id,w.k)?'on':''}"></i>`).join('')}</div>`:''}
      ${ex.map(e=>`<div class="rm-ex">${ico('flag')}<b>${esc(e.name)}</b><span>${esc(fmtShort(e.date))}</span></div>`).join('')}</div></div>`};
  return {html:`<div class="top"><div><div class="ds">IELTS course · ${ids.length} weeks · ends ${esc(fmtShort(end))}</div><h1>Plan</h1></div>
      <div class="acts"><button class="rb" data-a="open" data-p="topics" aria-label="Edit topics">${ico('gear')}</button></div></div>
    <div class="g pad rm-sum"><div><b>${cur<0?0:Math.min(cur+1,ids.length)}</b><small>week now</small></div><div><b>${doneW}</b><small>weeks done</small></div><div><b>${exs.length}</b><small>exams ahead</small></div></div>
    <div class="rmap">${ids.map(card).join('')}</div>
    <div class="foot">Change the order or remove topics with the gear. Exams: + button · Exam.</div>`,
    after:el=>{const c=$('.rm.now',el);if(c)setTimeout(()=>{const v=el.closest('.view')||el;v.scrollTop=Math.max(0,c.offsetTop-140)},60)}};
};
