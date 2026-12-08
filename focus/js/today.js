/* Focus 2.1 — Today (5th review, 8 Dec). Header like Teacher Home (title + clock + settings on one line under the status bar).
   First: the NEXT STEP as a big juicy card (tap = open it). Then small glass widgets, 2 per row, equal height:
   Course ring · Band line · Exam countdown · Words learned. No weekdays, no "today's day", no catch-up, no streaks. */
'use strict';

function nextCard(){
  const nx=nextStep();
  if(!nx)return `<div class="jc jbig" style="--c:#34C759" data-a="tab" data-t="plan"><div class="jk"><span class="jpill">${ico('trophy')} Course complete</span></div>
    <div class="jrow"><span class="jpic">${ico('trophy')}</span><div class="jx"><h2>All ${topicIds().length} topics done</h2><p>Open the Plan to look back at any topic.</p></div></div></div>`;
  const {tp,i,step}=nx,n=stepsDone(tp.id);
  return `<div class="jc jbig" style="--c:${hexOf(step.color)}" data-a="open" data-p="step" data-id="${step.k}|${tp.id}">
    <div class="jk"><span class="jpill">Next step · ${esc(tp.name)}</span><span>${stepNo(step.k)} of 7</span></div>
    <div class="jrow"><span class="jpic">${pic(step.k,'xl')}</span><div class="jx"><h2>${esc(step.name)}</h2><p>${esc(stepInside(tp,step.k,i))}</p></div><span class="jgo">${ico('chev')}</span></div>
    <div class="jbar">${STEPS.map(s=>`<i class="${stopDone(tp.id,s.k)?'on':s.k===step.k?'cur':''}"></i>`).join('')}</div></div>`;
}
function widgets(){
  const cc=courseCount(),pc=cc.total?cc.done/cc.total:0,bs=bandSeries(),last=bs[bs.length-1],ex=examNext(),exD=ex?daysBetween(today(),ex.date):null,wl=wordsLearned();
  const w1=`<div class="wg" data-a="tab" data-t="plan"><div class="wg-h">${tile('target','c-ind')}<span>Course</span></div>
    <div class="wg-ring">${ringSvg(pc,'#4338FF',66,9)}<b>${Math.round(pc*100)}<small>%</small></b></div><small class="wg-s">${cc.done} of ${cc.total} steps</small></div>`;
  /* 9 Dec, his words: the Band widget becomes how many essays (Task 2) and reports (Task 1) he has written and checked */
  const wr=S.essays.filter(e=>e.res||e.band!=null),n2=wr.filter(e=>String(e.task||'2')!=='1').length,n1=wr.length-n2;
  const w2=`<div class="wg" data-a="open" data-p="checks"><div class="wg-h">${tile('pen','c-pnk')}<span>Writing</span></div>
    <div class="wg-big"><b data-grow="${wr.length}">${wr.length}</b><small>written</small></div><small class="wg-s">${n2} essay${n2===1?'':'s'} · ${n1} report${n1===1?'':'s'}</small></div>`;
  const w3=ex?`<div class="wg" data-a="exams"><div class="wg-h">${tile('flag','c-red')}<span>Exam</span></div>
    <div class="wg-big"><b data-grow="${exD}">${exD}</b><small>${exD===1?'day':'days'}</small></div><small class="wg-s">${esc(ex.name)} · ${esc(fmtShort(ex.date))}</small></div>`
    :`<div class="wg" data-a="addExam"><div class="wg-h">${tile('flag','c-red')}<span>Exam</span></div><div class="wg-big t3">—</div><small class="wg-s">No exam · tap to add</small></div>`;
  const w4=`<div class="wg" data-a="open" data-p="words"><div class="wg-h">${tile('words','c-grn')}<span>Words</span>${wl.nw?`<em class="up">+${wl.nw}</em>`:''}</div>
    <div class="wg-big"><b data-grow="${wl.n}">${wl.n}</b></div><small class="wg-s">words and phrases learned</small></div>`;
  return `<div class="wgrid">${w1}${w2}${w3}${w4}</div>`;
}
PAGES.today=()=>{
  const T=today(),doneT=Object.entries(S.stops).filter(([,v])=>v&&v.at&&iso(new Date(v.at))===T).map(([k])=>{const [tid,sk]=k.split(':');return {tp:topicById(tid),s:stepOf(sk)}}).filter(x=>x.tp&&x.s);
  return `${topBar('Today',fmtLong(T).replace(/^\w+, /,''),`<button class="rb" data-a="clock" aria-label="Clock">${ico('clock')}</button><button class="rb" data-a="settings" aria-label="Settings">${ico('gear')}</button>`)}
    ${nextCard()}${widgets()}
    ${doneT.length?`<div class="hdr">Done today</div><div class="g list">${doneT.map(x=>`<div class="row" data-a="open" data-p="step" data-id="${x.s.k}|${x.tp.id}">${pic(x.s.k)}<div class="rc"><div class="tx">${esc(x.s.name)}<small>${esc(x.tp.name)}</small></div><span class="okc">${ico('check')}</span></div></div>`).join('')}</div>`:''}`;
};

/* all the words he learned, by topic (the Words widget) */
PAGES.words=()=>{
  const groups=[];topicIds().forEach((id,i)=>{const C=CONTENT[id],tp=topicById(id);if(!C)return;const L=[];
    if(stopDone(id,'read'))C.words.forEach(g=>L.push([g.sub,g.items]));
    if(stopDone(id,'colS'))L.push(['Collocations',[...basicOf('col',i),...C.colS,...C.colW]]);
    if(stopDone(id,'phr'))L.push(['Phrasal verbs + expressions',[...basicOf('pv',i),...C.phrasal,...basicOf('ex',i),...C.expr]]);
    if(L.length)groups.push({tp,L})});
  const kept=S.ai.phrases.filter(p=>p.ok);
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}Today</button></div><div class="lt">Your words</div><div class="lsub">${wordsLearned().n} words and phrases from the steps you finished</div>
    ${groups.map(g=>g.L.map(([n,items])=>sec(g.tp.name+' · '+n,items.length+'',`<div class="g list">${items.map(x=>`<div class="row" data-a="say" data-t="${esc(x[0])}"><div class="rc"><div class="tx">${esc(x[0])}<small>${esc(x[1]||'')}</small></div>${ico('sound','pl')}</div></div>`).join('')}</div>`)).join('')).join('')}
    ${kept.length?sec('Kept from the coach',kept.length+'',`<div class="g list">${kept.map(p=>`<div class="row" data-a="say" data-t="${esc(p.to)}"><div class="rc"><div class="tx">${esc(p.to)}${p.from&&p.from!=='chat'?`<small>instead of “${esc(p.from)}”</small>`:''}</div>${ico('sound','pl')}</div></div>`).join('')}</div>`):''}
    ${!groups.length&&!kept.length?'<div class="g empty" style="margin-top:14px"><b>Nothing yet</b>Finish Reading, Collocations or Phrasal verbs and their words show up here.</div>':''}`;
};
ACT.clock=()=>openClock();
ACT.exams=()=>examsSheet();
