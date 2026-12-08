/* Focus 2 — Today. Opens with ONE big suggestion + Start. Swipe the card = your day. "I have 15/30/60/90" changes what fits.
   Other ideas sit in a row below. Small day = one short thing (once a week). Never forces anything. */
'use strict';

const HEX={'c-ind':'#5856D6','c-blu':'#0A84FF','c-grn':'#34C759','c-org':'#FF9500','c-red':'#FF3B30','c-pnk':'#FF2D55','c-tea':'#30B0C7','c-pur':'#AF52DE','c-yel':'#E0A800','c-gry':'#8E8E93','c-mnt':'#00C7BE','c-brn':'#A2845E'};
function dayPick(T){return S.picks[T]||(S.picks[T]={mins:0,first:null})}
function periodLabel(d){
  const h=holidayOf(d);if(h)return 'University off'+(h.name?' · '+h.name:'');
  if(DAYS_OFF[d])return DAYS_OFF[d];const p=periodOf(d);if(!p)return '';
  return p.k==='teach'?'Teaching week '+p.tw:(WIUT.find(x=>x[0]===p.from)||[])[3]||'';
}
function todayList(T){
  const pk=dayPick(T);let list=suggestions(T,0); // 8 Dec: the "I have" time chips are gone (his answer)
  if(pk.first){const i=list.findIndex(x=>x.id===pk.first);if(i>0)list=[list[i],...list.slice(0,i),...list.slice(i+1)]}
  return list;
}
function smallUsedThisWeek(T){const m=monOf(T);return Object.keys(S.small).some(d=>S.small[d]&&d>=m&&d<=addDays(m,6)&&d!==T)}

PAGES.today=()=>{
  const T=today(),list=todayList(T),s=list[0],pk=dayPick(T),fm=focusMins(T),bl=blocksFor(T),n=nowMin();
  const ex=nextExam(T),exD=ex?daysBetween(T,ex.date):null,tp=topicFor(T),small=!!S.small[T];
  const kick=paused(T)?'Before the course':'Week '+(weekNo(T)+1)+' · '+tp.name;
  const card=(x,i)=>{const C=tp&&CONTENT[tp.id],k=x.open&&x.open[0]==='day'?x.open[1]:null,ch=[];
    if(C&&k==='read')ch.push(C.articles.length+' articles',C.words.reduce((a,g)=>a+g.items.length,0)+' words');
    if(C&&k==='colS')ch.push(C.colS.length+' for speaking',C.colW.length+' for writing');
    if(C&&k==='phr')ch.push(C.phrasal.length+' phrasal verbs',C.expr.length+' expressions');
    if(C&&k==='write')ch.push('Task 2 · 40 min','Task 1 · 20 min');if(C&&k==='speak')ch.push('Part 1 · 2 · 3');
    return `<div class="sug" style="--c:${HEX[x.color]||'#5856D6'}">${ico(x.icon,'s-big')}<div class="s-top"><span>${esc(small?'Small day':i?'Idea '+(i+1):'Suggested now')}</span><span>${ico('clock')}${hrs(x.mins)}</span></div>
      <h2>${esc(x.title)}</h2><div class="s-sub">${esc(ch.length?ch.join(' · '):x.why)}</div>
      <div class="s-go"><button class="s1" data-a="startS" data-id="${x.id}">${ico('play')} Start</button>${x.open?`<button class="s2" data-a="openS" data-id="${x.id}">Open</button>`:''}</div></div>`};
  const HM=(S.settings.home||{cards:3,ideas:true,doneList:true}),cards=list.slice(0,HM.cards||3).map(card);
  if(!cards.length)cards.push('<div class="dayc g"><div class="kick t2">Nothing needed</div><h2 style="font-size:24px;margin-top:8px">You are free</h2><div class="t2" style="margin-top:6px">Nothing fits this time. Pick a longer time or rest.</div></div>');
  const left=bl.filter(b=>b.to>n);
  const wdone=paused(T)?0:WEEK.filter(w=>stopDone(tp.id,w.k)).length,ti=(wd(T)+6)%7;
  const dayCard=`<div class="dayc g" data-a="tab" data-t="plan"><div class="kick t2">This week${paused(T)?'':' · '+esc(tp.name)}</div>
      <div style="display:flex;align-items:center;gap:12px;margin-top:8px">${ringSvg(wdone/7,'#5856D6',44,7)}<div><b style="font-size:20px">${wdone} of 7 days</b><div class="t2" style="font-size:13.5px">${fm} min of focus today</div></div></div>
      <div class="wk7">${WEEK.map((w,i)=>`<span class="${!paused(T)&&stopDone(tp.id,w.k)?'on':''} ${i===ti?'td':''}"><b>${w.day.slice(0,1)}</b></span>`).join('')}</div></div>`;
  const alts=HM.ideas===false?[]:list.slice(HM.cards||3);
  return {html:`<div class="top"><div><div class="ds">${esc(kick)}</div><h1>Today</h1></div>
      <div class="acts"><button class="rb" data-a="clock" aria-label="Clock">${ico('clock')}</button><button class="rb" data-a="settings" aria-label="Settings">${ico('gear')}</button></div></div>
    ${ex&&exD<=30?`<div class="banner g" data-a="exams"><span class="ic c-red">${ico('flag')}</span><div style="flex:1"><b>${esc(ex.name)}</b><small>${exD===0?'Today':exD===1?'Tomorrow':'In '+exD+' days'} · ${esc(fmtShort(ex.date))}${ex.time?' · '+ex.time:''}</small></div>${chev}</div>`:''}
    ${stackHtml([...cards,dayCard],176)}
    ${alts.length?`<div class="hdr">More ideas<button data-a="skipTop">Not this one</button></div><div class="alts">${alts.map(a=>`<div class="alt g" data-a="altPick" data-id="${a.id}">${tile(a.icon,a.color)}<b>${esc(a.title)}</b><small>${hrs(a.mins)}</small></div>`).join('')}</div>`:''}
    <div class="hdr">Today</div>
    <div class="g list">
      <div class="row" data-a="smallDay">${tile('moon','c-pur')}<div class="rc"><div class="tx">${small?'Small day is on':'Small day'}<small>${small?'Only one short thing today. Tap to turn off.':smallUsedThisWeek(T)?'Already used this week':'One short thing, about 10 minutes'}</small></div><span class="sw ${small?'on':''}"></span></div></div>
      <div class="row" data-a="clock">${tile('clock','c-ind')}<div class="rc"><div class="tx">Clock<small>Timer, stopwatch, rounds, exam timer, sounds</small></div>${chev}</div></div>
      ${!paused(T)?`<div class="row" data-a="tab" data-t="learn">${tile(tp.icon,tp.color)}<div class="rc"><div class="tx">This week: ${esc(tp.name)}<small>${WEEK.filter(w=>stopDone(tp.id,w.k)).length} of 7 days done</small></div>${chev}</div></div>`:''}
    </div>
    ${fm&&HM.doneList!==false?`<div class="hdr">Done today</div><div class="g list">${S.focusLog.filter(f=>f.date===T).slice(-5).reverse().map(f=>`<div class="row static">${tile('check','c-grn')}<div class="rc"><div class="tx">${esc(f.what||'Focus')}<small>${tm(f.at)}</small></div><span class="rv">${f.mins} min</span></div></div>`).join('')}</div>`:''}`,
    after:el=>{const st=$('.stack',el);if(st)makeStack(st)}};
};

function findS(id){return todayList(today()).find(x=>x.id===id)||suggestions(today(),0).find(x=>x.id===id)}
function startSuggestion(s){
  if(!s)return;if(s.act&&ACT[s.act])return ACT[s.act]();
  const tp=topicFor(today()),ref={title:s.title};
  if(s.id==='main'&&tp)ref.stop=stopKey(tp.id,stopOf(today()).k);
  if(s.id.startsWith('cu')&&tp)ref.stop=stopKey(tp.id,s.id.slice(2));
  openClock('timer',{start:{mode:'timer',secs:s.mins*60,label:s.title,ref}});
}
ACT.startS=b=>startSuggestion(findS(b.dataset.id));
ACT.openS=b=>{const s=findS(b.dataset.id);if(s&&s.open)push(s.open[0],s.open[1])};
ACT.fit=b=>{const pk=dayPick(today());pk.mins=+b.dataset.v;pk.first=null;save();buzz(5);refresh()};
ACT.altPick=b=>{const s=findS(b.dataset.id);if(!s)return;
  sheet(sbar(s.title,'Close','')+`<div class="sbody"><div class="g pad" style="display:flex;gap:12px;align-items:center">${tile(s.icon,s.color,'l')}<div><b style="font-size:17px">${hrs(s.mins)}</b><div class="t2" style="font-size:14.5px;margin-top:2px">${esc(s.why)}</div></div></div><div class="sp2"></div>
    <button class="btn w" id="aGo">${ico('play')} Start now</button><div class="sp"></div>
    ${s.open?`<button class="btn l w" id="aOpen">Open the material</button><div class="sp"></div>`:''}
    <button class="btn l w" id="aTop">Put it first</button></div>`,{after:(el,close)=>{
      $('#aGo',el).onclick=()=>{close();startSuggestion(s)};if($('#aOpen',el))$('#aOpen',el).onclick=()=>{close();push(s.open[0],s.open[1])};
      $('#aTop',el).onclick=()=>{dayPick(today()).first=s.id;save();close();refresh()}}})};
ACT.skipTop=()=>{const T=today(),s=todayList(T)[0];if(!s)return;(S.skipped[T]=S.skipped[T]||[]).push(s.id);dayPick(T).first=null;save();toast('Hidden for today');refresh()};
ACT.smallDay=()=>{const T=today();if(!S.small[T]&&smallUsedThisWeek(T)){toast('Small day is once a week');return}S.small[T]=!S.small[T];save();buzz(8);refresh()};
ACT.clock=()=>openClock();
ACT.exams=()=>examsSheet();
