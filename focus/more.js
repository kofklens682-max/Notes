/* Focus v2 (6 Dec 2026): WIUT calendar + exam mode, graphs everywhere, coach, voice, add time by hand, screen time.
   The coach here works from your own data with fixed rules; the real AI (chat, screenshots, speaking, writing) connects later. */
'use strict';
const C={focus:'#5856D6',ielts:'#34C759',wiut:'#FF9500',other:'#C7C7CC'};
const KIND_C={Writing:'#5856D6',Speaking:'#FF2D55',Reading:'#30B0C7',Listening:'#AF52DE',Words:'#34C759',Other:'#C7C7CC'};
function kindOf(t){t=(t||'').toLowerCase();return /writing|essay|task 1|task 2/.test(t)?'Writing':/speak|cue card/.test(t)?'Speaking':/word|vocab|flashcard/.test(t)?'Words':/read|article|passage/.test(t)?'Reading':/listen|podcast/.test(t)?'Listening':'Other'}
const byDue=(a,b)=>a.due<b.due?-1:1;
const hmTxt=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const hrs=m=>m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min';

/* ---------- WIUT calendar 2026-27 (from his photo; editable on the Semester page) ---------- */
function calSeed(){
  const P=[],add=(n,k,s,e,sem,tw)=>P.push({id:uid(),n,k,s,e,sem,tw});
  add('Orientation Week','orient','2026-09-02','2026-09-05',1);
  for(let i=0;i<6;i++){const s=addDays('2026-09-07',7*i);add('Teaching Week '+(i+1),'teach',s,addDays(s,4),1,i+1)}
  add('Mid-Term Assessment Week','mid','2026-10-19','2026-10-23',1);
  for(let i=0;i<6;i++){const s=addDays('2026-10-26',7*i);add('Teaching Week '+(i+7),'teach',s,addDays(s,4),1,i+7)}
  add('Reflection Week','refl','2026-12-07','2026-12-11',1);
  add('Assessment Week 1','exam','2026-12-14','2026-12-18',1);
  add('Assessment Week 2','exam','2026-12-21','2026-12-25',1);
  add('Assessment Processing','proc','2026-12-28','2027-01-08',1);
  for(let i=0;i<6;i++){const s=addDays('2027-01-11',7*i);add('Teaching Week '+(i+1),'teach',s,addDays(s,4),2,i+1)}
  add('Mid-Term Assessment Week','mid','2027-02-22','2027-02-26',2);
  for(let i=0;i<6;i++){const s=addDays('2027-03-01',7*i);add('Teaching Week '+(i+7),'teach',s,addDays(s,4),2,i+7)}
  add('Reflection Week','refl','2027-04-12','2027-04-16',2);
  add('Assessment Week 1','exam','2027-04-19','2027-04-23',2);
  add('Assessment Week 2','exam','2027-04-26','2027-04-30',2);
  add('Boards and results','proc','2027-05-03','2027-06-04',3);
  add('Resit Assessment Week 1','resit','2027-06-07','2027-06-11',3);
  add('Resit Assessment Week 2','resit','2027-06-14','2027-06-18',3);
  add('Boards and results (resits)','proc','2027-06-21','2027-07-23',3);
  return P;
}
const HOL0=[{d:'2026-10-01',n:"Teacher's Day"},{d:'2026-12-08',n:'Constitution Day'},{d:'2027-01-01',n:'New Year'},{d:'2027-03-08',n:"Women's Day"},{d:'2027-03-21',n:'Navruz'}];
const KCOL={teach:'#DCDBFA',mid:'#FF9500',refl:'#FFCC00',exam:'#FF3B30',resit:'#FF6482',proc:'#D1D1D6',orient:'#5AC8FA'};
const KNAME={teach:'Teaching',mid:'Mid-term',refl:'Reflection',exam:'Exams',resit:'Resits',proc:'Processing',orient:'Orientation'};
const calAt=d=>(S.cal||[]).find(p=>d>=p.s&&d<=addDays(p.e,2));
const holidayOf=d=>(S.holidays||[]).find(h=>h.d===d);
const teachDay=d=>{const p=calAt(d);return !!p&&p.k==='teach'&&!holidayOf(d)};
const examMode=d=>{const p=calAt(d);return !!p&&['refl','exam','mid','resit'].includes(p.k)};
const weekLabel=d=>{const p=calAt(d);if(!p)return 'Break';return p.k==='teach'?'Teaching Week '+p.tw+(p.sem===2?' · Sem 2':''):p.n};
function countdowns(T){
  const out=[],cur=calAt(T);
  const ew=(S.cal||[]).filter(p=>(p.k==='exam'||p.k==='resit')&&p.s>T).sort((a,b)=>a.s<b.s?-1:1)[0];
  if(ew&&!(cur&&cur.k==='exam')){const n=daysBetween(T,ew.s);if(n<=60)out.push({t:'Exams in '+n+' days',red:n<=14})}
  S.deadlines.filter(x=>x.type==='exam'&&x.due>=T).sort(byDue).slice(0,2).forEach(ex=>{const m=modById(ex.module),n=daysBetween(T,ex.due),nm=m?(m.name.length<=22?m.name:shortMod(m.name)):ex.name;out.push({t:n===0?nm+' exam today':nm+' in '+n+' d',red:n<=10})});
  if(cur&&cur.k!=='teach'){const nx=(S.cal||[]).filter(p=>p.k==='teach'&&p.s>T).sort((a,b)=>a.s<b.s?-1:1)[0];if(nx&&nx.tw===1)out.push({t:'Sem '+nx.sem+' in '+daysBetween(T,nx.s)+' days'})}
  const h=(S.holidays||[]).find(h=>h.d>=T&&daysBetween(T,h.d)<=7);if(h)out.push({t:h.n+(h.d===T?' today':' in '+daysBetween(T,h.d)+' d')});
  return out.slice(0,3);
}
const chipsHtml=T=>{const c=countdowns(T);return c.length?`<div class="cds">${c.map(x=>`<span class="cd ${x.red?'red':''}">${esc(x.t)}</span>`).join('')}</div>`:''};
function planCalLine(d){const h=holidayOf(d);return `<div class="cal1"><span class="tw ${examMode(d)?'ex':''}">${esc(weekLabel(d))}${examMode(d)?' · exam mode':''}</span>${h?`<span class="cd hol">${esc(h.n)} · day off</span>`:''}</div>`+chipsHtml(today())}

/* ---------- sample history so the graphs speak from day one ---------- */
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function addSample(){
  const r=rng(7), T=today(), rh=S.ielts.rhythm; S.sampleDays=[];
  for(let i=28;i>=1;i--){
    const d=addDays(T,-i), w=wd(d); S.sampleDays.push(d);
    if(r()<0.12) continue;
    const it=(rh[w]&&rh[w].t)?rh[w]:{t:"Review the week's words",m:20};
    let fm=0;const lg=(o)=>{S.focusLog.push({date:d,sample:1,...o});fm+=o.mins};
    const m1=Math.round(it.m*(0.6+r()*0.8)); lg({mins:m1,track:'ielts',at:450+Math.round(r()*15),kind:kindOf(it.t)});
    S.tasks.push({id:uid(),title:it.t,date:d,part:'morning',mins:it.m,track:'ielts',main:true,done:r()<0.88,sample:1});
    if(w>=1&&w<=5&&r()<0.75){const m2=20+Math.round(r()*45);lg({mins:m2,track:'wiut',at:1235+Math.round(r()*40),kind:'Other'});S.tasks.push({id:uid(),title:['QM: practice set','CTC: reading','IBE: seminar prep','VP: lab task'][Math.floor(r()*4)],date:d,part:'evening',mins:m2,track:'wiut',done:true,sample:1})}
    if(r()<0.35) lg({mins:15+Math.round(r()*25),track:r()<0.5?'ielts':'other',at:840+Math.round(r()*30),kind:r()<0.5?'Reading':'Other'});
    if(w===6&&r()<0.6) lg({mins:30+Math.round(r()*30),track:'ielts',at:1080,kind:'Listening'});
    const ml=S.minLog[d]={words:r()<0.95,speak:r()<0.72,read:r()<0.78};
    S.minCount[d]={words:ml.words?(i<=5?16+Math.round(r()*5):8+Math.round(r()*8)):0};
    S.wordLog.push({date:d,n:Math.round(r()*5),sample:1});
    if(i<=12){const tot=Math.round(420-fm*1.6+r()*60);const ig=Math.round(tot*(.35+r()*.1)),tg=Math.round(tot*(.2+r()*.08)),yt=Math.round(tot*(.15+r()*.08));
      S.screen[d]={total:tot,apps:[{n:'Instagram',m:ig},{n:'Telegram',m:tg},{n:'YouTube',m:yt},{n:'Other',m:Math.max(0,tot-ig-tg-yt)}],sample:1}}
  }
  S.ielts.mistakes=[['informations','information','Grammar',26],['discuss about the problem','discuss the problem','Grammar',22],['more better','much better','Grammar',19],['In nowadays','Nowadays','Vocabulary',15],['depend of','depend on','Grammar',12],['make a research','do research','Vocabulary',9],['people is','people are','Grammar',6],['on the other side','on the other hand','Vocabulary',3]].map(([b,g,k,ago])=>({id:uid(),bad:b,good:g,kind:k,date:addDays(T,-ago),sample:1}));
  S.bandLog=[{date:addDays(T,-75),L:8,R:6.5,W:6,S:6,sample:1},{date:addDays(T,-45),L:8.5,R:6.5,W:6,S:6.5,sample:1},{date:addDays(T,-14),L:8.5,R:7,W:6.5,S:6.5,sample:1}];
  S.created=addDays(T,-28); S.sample=true;
}
function clearSample(){
  const sd=S.sampleDays||[];
  S.focusLog=S.focusLog.filter(x=>!x.sample);S.tasks=S.tasks.filter(x=>!x.sample);S.wordLog=S.wordLog.filter(x=>!x.sample);
  S.bandLog=S.bandLog.filter(x=>!x.sample);S.ielts.mistakes=S.ielts.mistakes.filter(x=>!x.sample);
  Object.keys(S.screen).forEach(k=>{if(S.screen[k].sample)delete S.screen[k]});sd.forEach(d=>{delete S.minLog[d];delete S.minCount[d]});
  S.sample=false;S.created=today();save();refresh();toast('Sample data cleared');
}
function seedExtras(){
  if(!S.cal) S.cal=calSeed();
  if(!S.holidays) S.holidays=HOL0.slice();
  if(S._fresh){
    delete S._fresh; if(/^(localhost|127.)/.test(location.hostname))addSample(); // the real phone starts clean (no example history)
    const qm=S.modules.find(m=>m.name==='Quantitative Methods'), T=today(), due='2026-12-15';
    if(qm&&due>T){const names=['List the exam topics','Revise first half of topics','Revise second half','Past paper','Review weak topics'],span=Math.max(1,daysBetween(T,due)-1);
      S.deadlines.push({id:uid(),name:'Quantitative Methods exam',module:qm.id,type:'exam',due,start:T,steps:names.map((n,i)=>({id:uid(),title:n,date:addDays(T,Math.round(span*i/(names.length-1))),done:false}))})}
  }
  save();
}

/* ---------- numbers ---------- */
const focusOf=(d,k)=>S.focusLog.filter(f=>f.date===d&&(!k||(f.track||'other')===k)).reduce((a,f)=>a+f.mins,0);
function ringsOf(d){
  const tr=k=>{const l=tasksFor(d).filter(t=>t.track===k);return l.length?{p:l.filter(t=>t.done).length/l.length,n:l.filter(t=>t.done).length,of:l.length}:null};
  const fm=focusMins(d);return {fm,f:Math.min(1,fm/S.settings.focusGoal),i:tr('ielts'),w:tr('wiut')};
}
function scoreOf(d){const r=ringsOf(d);const parts=[[r.f,40],[r.i&&r.i.p,30],[r.w&&r.w.p,30]].filter(p=>p[0]!=null);const tot=parts.reduce((a,p)=>a+p[1],0);return Math.round(parts.reduce((a,p)=>a+p[0]*p[1],0)/tot*100)}
const avgFocus=(T,n)=>{let s=0;for(let i=1;i<=n;i++)s+=focusMins(addDays(T,-i));return Math.round(s/n)};
function missRun(id,T){let n=0,d=addDays(T,-1);while(n<14&&d>=S.created&&!(S.minLog[d]||{})[id]){n++;d=addDays(d,-1)}return n}
function raiseAsk(T){
  for(const id of ['words']){const m=S.minimums.find(x=>x.id===id);if(!m||(S.snooze[id]&&S.snooze[id]>T))continue;
    const c=[1,2,3,4,5].map(i=>((S.minCount[addDays(T,-i)]||{})[id])||0);
    if(c.every(v=>v>=m.amount*1.4)){const avg=Math.round(c.reduce((a,b)=>a+b,0)/5);return {id,name:m.name,avg,from:m.amount,to:m.amount+5}}}
  return null;
}
function semStart(T){const ps=(S.cal||[]).filter(p=>p.k==='teach'&&p.tw===1&&p.s<=T).sort((a,b)=>a.s<b.s?1:-1);return ps[0]?ps[0].s:addDays(T,-90)}

/* ---------- charts (Apple Health style) ---------- */
function barChart(items,o={}){
  const max=Math.max(o.min||1,...items.map(x=>x.parts.reduce((a,p)=>a+p.v,0)),o.goal||0,o.avg||0)*1.08;
  const ln=(v,c,l)=>v?`<div class="cl ${c}" style="bottom:${v/max*100}%"><span>${l}</span></div>`:'';
  return `<div class="chart"><div class="ctip">${esc(o.hint||'Tap a bar')}</div><div class="cb" style="height:${o.h||120}px;gap:${items.length>14?2:items.length>8?4:8}px">${ln(o.avg,'avg','avg '+Math.round(o.avg))}${ln(o.goal,'goal','goal')}${items.map((x,i)=>{const tot=x.parts.reduce((a,p)=>a+p.v,0);
    return `<div class="col" data-tip="${esc(x.tip||x.l+' · '+tot)}"><div class="stk ${tot?'':'z'}" style="height:${tot/max*100}%;animation-delay:${Math.min(i*18,400)}ms">${x.parts.filter(p=>p.v).map(p=>`<i style="flex:${p.v};background:${p.c}"></i>`).join('')}</div></div>`}).join('')}</div>
    <div class="cx" style="gap:${items.length>14?2:items.length>8?4:8}px">${items.map(x=>`<span>${esc(x.l||'')}</span>`).join('')}</div>${o.legend?legend(o.legend):''}</div>`;
}
const legend=l=>`<div class="lg">${l.map(([n,c])=>`<span><i style="background:${c}"></i>${esc(n)}</span>`).join('')}</div>`;
function lineChart(series,o){
  const W=320,H=150,L=30,R=10,Tp=12,B=22,sx=x=>L+(x-o.xmin)/((o.xmax-o.xmin)||1)*(W-L-R),sy=y=>Tp+(1-(y-o.ymin)/(o.ymax-o.ymin))*(H-Tp-B);
  let g=o.yt.map(y=>`<line x1="${L}" x2="${W-R}" y1="${sy(y)}" y2="${sy(y)}" class="gl"/><text x="${L-6}" y="${sy(y)+3.5}" text-anchor="end">${y}</text>`).join('');
  g+=(o.xl||[]).map(x=>`<text x="${sx(x.x)}" y="${H-5}" text-anchor="middle">${esc(x.l)}</text>`).join('');
  const s=series.map(se=>{if(se.goal!=null)return `<line x1="${L}" x2="${W-R}" y1="${sy(se.goal)}" y2="${sy(se.goal)}" stroke="${se.c}" stroke-dasharray="4 4" stroke-width="1.5" opacity=".7"/><text x="${W-R}" y="${sy(se.goal)-4}" text-anchor="end" fill="${se.c}">goal ${se.goal}</text>`;
    if(!se.pts.length)return '';const d=se.pts.map((p,i)=>(i?'L':'M')+sx(p.x).toFixed(1)+' '+sy(p.y).toFixed(1)).join(' ');
    return (se.area?`<path d="${d} L${sx(se.pts[se.pts.length-1].x)} ${sy(o.ymin)} L${sx(se.pts[0].x)} ${sy(o.ymin)} Z" fill="${se.c}" opacity=".12" class="fade"/>`:'')+`<path d="${d}" pathLength="1" class="draw" fill="none" stroke="${se.c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`+
      (se.dots===false?'':se.pts.map(p=>`<circle cx="${sx(p.x)}" cy="${sy(p.y)}" r="4" fill="#fff" stroke="${se.c}" stroke-width="2"/><circle cx="${sx(p.x)}" cy="${sy(p.y)}" r="12" fill="transparent" data-tip="${esc(p.tip||'')}"/>`).join(''))}).join('');
  return `<div class="chart"><div class="ctip">${esc(o.hint||'Tap a dot')}</div><svg class="ln" viewBox="0 0 ${W} ${H}">${g}${s}</svg>${o.legend?legend(o.legend):''}</div>`;
}
function rings(vals,size=118,sw=13,gap=3){
  let h='';vals.forEach((v,i)=>{const r=size/2-sw/2-i*(sw+gap),L=2*Math.PI*r,p=v.p==null?0:Math.max(0,Math.min(1,v.p));
    h+=`<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${v.c}" stroke-opacity="${v.p==null?.08:.2}" stroke-width="${sw}"/>`+(p>0?`<circle class="arc" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${v.c}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${L.toFixed(1)}" stroke-dashoffset="${(L*(1-p)).toFixed(1)}" style="--f:${L.toFixed(1)}"/>`:'')});
  return `<svg class="rings" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${h}</svg>`;
}
const ring3=d=>{const r=ringsOf(d);return [{p:r.f,c:C.focus},{p:r.i?r.i.p:null,c:C.ielts},{p:r.w?r.w.p:null,c:C.wiut}]};
function hbars(list,o={}){
  const max=Math.max(1,...list.map(x=>x.v));
  return `<div class="hb">${list.map((x,i)=>`<div class="hr"><span class="hn">${esc(x.n)}</span><div class="ht"><i style="width:${x.v/max*100}%;background:${x.c||C.focus};animation-delay:${i*60}ms"></i></div><b>${esc(x.t||String(x.v))}</b></div>`).join('')}</div>`;
}
const card=(title,body,note,extra='')=>`<div class="card"${extra}>${title?`<div class="ct">${title}</div>`:''}${body}${note?`<div class="cn">${note}</div>`:''}</div>`;

/* day timeline 07:00-23:00 */
function freeGaps(d){
  const S0=420,S1=1380,T=today();let from=d===T?Math.max(S0,Math.ceil(nowMin()/15)*15):S0;
  const occ=busyFor(d).map(b=>[hm(b.from),hm(b.to)]);if(hasStudy(d))occ.push([hm(S.settings.study.from),hm(S.settings.study.to)]);
  occ.sort((a,b)=>a[0]-b[0]);const out=[];let cur=from;
  occ.forEach(([a,b])=>{if(a>cur&&a-cur>=30)out.push([cur,Math.min(a,S1)]);cur=Math.max(cur,b)});
  if(S1-cur>=30)out.push([cur,S1]);return out.filter(g=>g[1]-g[0]>=30);
}
function timelineHtml(d){
  const S0=420,span=960,pc=m=>Math.max(0,Math.min(100,(m-S0)/span*100)),T=today();
  let h='';
  if(hasStudy(d)){const a=hm(S.settings.study.from),b=hm(S.settings.study.to);h+=`<i class="tb study" style="left:${pc(a)}%;width:${pc(b)-pc(a)}%"><span>Study</span></i>`}
  busyFor(d).forEach(b=>{const a=hm(b.from),e=hm(b.to);h+=`<i class="tb busy" style="left:${pc(a)}%;width:${pc(e)-pc(a)}%"><span>${esc(b.title)}</span></i>`});
  S.focusLog.filter(f=>f.date===d&&f.at!=null).forEach(f=>{h+=`<i class="tb done ${f.track||''}" style="left:${pc(f.at)}%;width:${Math.max(.8,pc(f.at+f.mins)-pc(f.at))}%"></i>`});
  freeGaps(d).forEach(([a,b])=>{h+=`<i class="tb gap" data-a="gap" data-f="${a}" data-t="${b}" style="left:${pc(a)}%;width:${pc(b)-pc(a)}%"></i>`});
  if(d===T){const n=nowMin();if(n>=S0&&n<=S0+span)h+=`<b class="now" style="left:${pc(n)}%"></b>`}
  const g=freeGaps(d);
  return `<div class="tl">${h}</div><div class="tlx">${[7,11,15,19,23].map(x=>`<span>${x}</span>`).join('')}</div>`+
    (g.length?`<div class="gaps">${g.slice(0,4).map(([a,b])=>`<button data-a="gap" data-f="${a}" data-t="${b}">Free ${hmTxt(a)}–${hmTxt(b)}</button>`).join('')}</div>`:'');
}

/* semester strip Sep → Jul */
function semStrip(T,big){
  const A='2026-09-01',Z='2027-07-31',N=daysBetween(A,Z),pc=d=>Math.max(0,Math.min(100,daysBetween(A,d)/N*100));
  let h=(S.cal||[]).map(p=>`<i style="left:${pc(p.s)}%;width:${Math.max(.5,pc(addDays(p.e,1))-pc(p.s))}%;background:${KCOL[p.k]}" data-tip="${esc(p.n)} · ${fmtShort(p.s)}–${fmtShort(p.e)}"></i>`).join('');
  h+=(S.holidays||[]).map(x=>`<u style="left:${pc(x.d)}%" data-tip="${esc(x.n)} · ${fmtShort(x.d)}"></u>`).join('');
  const dots=S.deadlines.map(x=>{const m=modById(x.module);return `<s style="left:${pc(x.due)}%;background:${m?m.color:C.focus}" data-tip="${esc(x.name)} · ${fmtShort(x.due)}"></s>`}).join('');
  const ms=['S','O','N','D','J','F','M','A','M','J','J'].map((l,i)=>{const d=iso(new Date(2026,8+i,1));return `<span style="left:${pc(d)}%">${l}</span>`}).join('');
  return `<div class="chart"><div class="ctip">${esc(weekLabel(T))} · tap a block</div><div class="ss ${big?'big':''}">${h}<b class="pin" style="left:${pc(T)}%"><em>you</em></b></div><div class="ssd">${dots}</div><div class="ssm">${ms}</div>
    ${legend(['teach','mid','refl','exam','resit','proc'].map(k=>[KNAME[k],KCOL[k]]))}</div>`;
}
function ganttHtml(T){
  const dls=S.deadlines.filter(d=>d.due>=addDays(T,-2)).sort(byDue);if(!dls.length)return '';
  const A=dls.reduce((a,d)=>d.start&&d.start<a?d.start:a,addDays(T,-1)),Z=addDays(dls.reduce((a,d)=>d.due>a?d.due:a,T),1),N=Math.max(1,daysBetween(A,Z)),pc=d=>Math.max(0,Math.min(100,daysBetween(A,d)/N*100));
  let worst=null;
  const rows=dls.map(dl=>{const m=modById(dl.module),st=dl.start||A,tot=dl.steps.length,dn=dl.steps.filter(s=>s.done).length,
      exp=Math.max(0,Math.min(1,daysBetween(st,T)/Math.max(1,daysBetween(st,dl.due)))),got=tot?dn/tot:0,due=dl.steps.filter(s=>!s.done&&s.date<T).length,behind=due>0||got<exp-.2;
      if(behind&&(!worst||dl.due<worst.dl.due))worst={dl,dn,tot,due};
      const col=behind?'var(--red)':(m?m.color:C.focus);
      return `<div class="gr"><div class="gn">${esc(dl.name)}<span>${fmtShort(dl.due)} · ${daysBetween(T,dl.due)} d</span></div><div class="gt"><i class="gbar" style="left:${pc(st)}%;width:${Math.max(2,pc(dl.due)-pc(st))}%;border-color:${col}"><i style="width:${got*100}%;background:${col}"></i></i>${dl.steps.map(s=>`<u style="left:${pc(s.date)}%" class="${s.done?'on':''}" data-tip="${esc(s.title)} · ${fmtShort(s.date)}${s.done?' · done':''}"></u>`).join('')}</div></div>`}).join('');
  const note=worst?`${esc(worst.dl.name)}: ${worst.dn} of ${worst.tot} steps done${worst.due?', '+worst.due+' late':''}, ${daysBetween(T,worst.dl.due)} days left.`:`All deadlines are on time.`;
  return card('Deadline timeline',`<div class="chart"><div class="ctip">Tap a step dot</div><div class="gantt">${rows}<b class="gnow" style="left:${pc(T)}%"></b></div></div>`,note);
}

/* ---------- coach (rules on your data now; real AI later) ---------- */
function eveningReport(T){
  const r=ringsOf(T),sc=scoreOf(T),main=tasksFor(T).find(t=>t.main),avg=avgFocus(T,7),l=S.minLog[T]||{},wc=(S.minCount[T]||{}).words||0,well=[],bad=[];
  if(main&&main.done)well.push(`Main thing done: ${main.title.split(' · ')[0]}.`);
  if(r.fm>=S.settings.focusGoal)well.push(`Focus ${r.fm} min, goal met.`);else if(r.fm>avg&&r.fm)well.push(`Focus ${r.fm} min, ${r.fm-avg} more than your 7-day average.`);
  if(wc>=(S.minimums.find(m=>m.id==='words')||{}).amount)well.push(`${wc} words reviewed.`);
  if(main&&!main.done)bad.push(`Main thing not done: ${main.title.split(' · ')[0]}.`);
  if(r.fm<S.settings.focusGoal)bad.push(`Focus ${r.fm} of ${S.settings.focusGoal} min.`);
  S.minimums.forEach(m=>{if(!l[m.id]){const n=missRun(m.id,T)+1;bad.push(`${m.name}: skipped${n>1?' '+n+' days in a row':' today'}.`)}});
  const sc2=S.screen[T];if(sc2&&sc2.total>240)bad.push(`Phone ${hrs(sc2.total)}.`);
  return {sc,well:well.slice(0,2),bad:bad.slice(0,2),r};
}
function morningOrder(T){
  const main=tasksFor(T).find(t=>t.main),w=(S.minimums.find(m=>m.id==='words')||{}).amount||10,c=countdowns(T)[0];
  const restart=S.minimums.find(m=>missRun(m.id,T)>=3),once=S.minimums.find(m=>missRun(m.id,T)===1);
  return (main?`Main thing: ${main.title.split(' · ')[0]}${hasStudy(T)&&main.part==='morning'?' at '+S.settings.study.from:''}.`:'Nothing planned yet.')+
    (restart?` Restart small: ${restart.name.toLowerCase()} for 5 minutes only.`:once?` ${once.name} was skipped yesterday, it goes first.`:` Then ${w} words.`)+(c?` ${c.t}.`:'');
}
function weekReport(T){
  const mon=addDays(T,-((wd(T)+6)%7));let tot=0,last=0,closed=0,best=null;
  for(let i=0;i<7;i++){const d=addDays(mon,i),m=focusMins(d);tot+=m;last+=focusMins(addDays(d,-7));if(d<=T&&scoreOf(d)>=80)closed++;if(!best||m>best.m)best={d,m}}
  return {tot,last,closed,best};
}
function coachLine(T){
  const n=nowMin(),st=hm(S.settings.study.from),ev=hm(S.settings.coach.evening),main=tasksFor(T).find(t=>t.main),now=pickNow(T);
  if(n>=ev){const e=eveningReport(T);return {when:'Evening report',t:`Today ${e.sc}/100. ${e.bad[0]||e.well[0]||''}`,evening:true}}
  if(wd(T)===0&&n>=hm(S.settings.coach.sunday)){const w=weekReport(T);return {when:'Sunday report',t:`This week ${hrs(w.tot)} of focus, ${w.tot>=w.last?'+':''}${w.tot-w.last} min vs last week.`}}
  if(hasStudy(T)&&main&&!main.done&&n>=st-30&&n<hm(S.settings.study.to))return {when:'Study block',t:`${S.settings.study.from}. ${main.title.split(' · ')[0]}. Phone away.`};
  if(n<st||n<hm('10:00'))return {when:'Morning',t:morningOrder(T)};
  const left=orderDay(T).filter(t=>!t.done).length,c=countdowns(T)[0];
  return {when:'Now',t:now?`${left} left today. Next: ${now.title.split(' · ')[0]}.${c?' '+c.t+'.':''}`:`Everything done today.${c?' '+c.t+'.':''}`};
}
function findings(T){
  const out=[],D=[];for(let i=1;i<=28;i++)D.push(addDays(T,-i));
  const logs=S.focusLog.filter(f=>D.includes(f.date)&&f.at!=null);
  if(logs.length>4){
    const hb=Array(18).fill(0);logs.forEach(f=>{const h=Math.floor(f.at/60);if(h>=6&&h<24)hb[h-6]+=f.mins});
    const days=new Set(logs.map(f=>f.date)).size||1,mor=logs.filter(f=>f.at<720).reduce((a,f)=>a+f.mins,0)/days,eve=logs.filter(f=>f.at>=1080).reduce((a,f)=>a+f.mins,0)/days;
    const bi=hb.indexOf(Math.max(...hb));
    out.push({t:'Best time to study',s:`Your best hour is ${bi+6}:00: ${hb[bi]} min in 4 weeks. Mornings ${Math.round(mor)} min a day, evenings ${Math.round(eve)}.`,
      g:barChart(hb.map((v,i)=>({l:(i+6)%3===0?String(i+6):'',parts:[{v,c:i===bi?C.focus:'#B9B8F0'}],tip:`${i+6}:00 · ${v} min in 4 weeks`})),{h:90})});
  }
  const kinds={Writing:0,Speaking:0,Reading:0,Listening:0,Words:0};S.focusLog.filter(f=>D.slice(0,14).includes(f.date)&&f.track==='ielts').forEach(f=>{const k=f.kind||'Other';if(k in kinds)kinds[k]+=f.mins});
  const ks=Object.entries(kinds).sort((a,b)=>b[1]-a[1]);
  if(ks[0][1]>0){const lo=ks[ks.length-1],hi=ks[0];out.push({t:'What you avoid',s:`${lo[0]} got ${lo[1]} min in 14 days, ${hi[0]} got ${hi[1]}.`,g:hbars(ks.map(([n,v])=>({n,v,c:KIND_C[n],t:v+' min'})))})}
  const dl=S.deadlines.filter(x=>x.due>=T).sort(byDue)[0];
  if(dl){const left=dl.steps.filter(s=>!s.done).length,n=daysBetween(T,dl.due);out.push({t:'Deadline danger',s:`${dl.name}: ${left} steps left in ${n} days, one step every ${Math.max(1,Math.floor(n/Math.max(1,left)))} day${Math.floor(n/Math.max(1,left))>1?'s':''}.`,g:''})}
  const sd=Object.keys(S.screen).filter(d=>d<T);
  if(sd.length>=4){const hi=sd.filter(d=>S.screen[d].total>=240),lo=sd.filter(d=>S.screen[d].total<240);
    if(hi.length&&lo.length){const a=Math.round(hi.reduce((s,d)=>s+focusMins(d),0)/hi.length),b=Math.round(lo.reduce((s,d)=>s+focusMins(d),0)/lo.length);
      out.push({t:'Phone and focus',s:`On days with 4 h+ of phone you focused ${b-a} min less (${a} vs ${b} min).`,g:barChart(sd.slice(-10).map(d=>({l:DAYS1[wd(d)],parts:[{v:S.screen[d].total,c:S.screen[d].total>=240?'#FF9F99':'#C7C7CC'}],tip:`${fmtShort(d)} · phone ${hrs(S.screen[d].total)} · focus ${focusMins(d)} min`})),{h:80,goal:240})})}}
  const ra=raiseAsk(T);if(ra)out.push({t:'Ready for more',s:`${ra.name}: ${ra.avg} a day for 5 days, your minimum is ${ra.from}.`,g:''});
  return out;
}
function coachAnswer(q){
  const T=today(),l=q.toLowerCase(),now=pickNow(T);
  if(/reading|writing|speaking|listening/.test(l)&&/ or |which|what skill/.test(l)){
    const gap=k=>S.ielts.goal[k]-S.ielts.now[k],mins=k=>S.focusLog.filter(f=>f.kind===SK[k]&&daysBetween(f.date,T)<=14).reduce((a,f)=>a+f.mins,0);
    const ks=['R','W','S','L'].filter(k=>l.includes(SK[k].toLowerCase()));const pick=(ks.length?ks:['R','W','S']).sort((a,b)=>(gap(b)*60-mins(b)/10)-(gap(a)*60-mins(a)/10))[0];
    return `${SK[pick]}. Gap to goal ${gap(pick).toFixed(1)} (${S.ielts.now[pick].toFixed(1)} → ${S.ielts.goal[pick].toFixed(1)}), only ${mins(pick)} min in the last 14 days.`}
  if(/exam|quant|qm|deadline/.test(l)){const ex=S.deadlines.filter(x=>x.due>=T).sort(byDue)[0];if(!ex)return 'No deadlines saved. Add them on the WIUT page.';const st=ex.steps.find(s=>!s.done);return `${ex.name} in ${daysBetween(T,ex.due)} days. Next step: ${st?st.title+' ('+fmtShort(st.date)+')':'all steps done, do a past paper'}.`}
  if(/tired|lazy|energy|bored/.test(l)){const s=shortTask(T,null);return s?`Do only this: ${s.title} (${s.mins} min). Then stop if you want.`:`Review 10 words (5 min). That keeps the streak.`}
  if(/phone|screen/.test(l)){const f=findings(T).find(x=>x.t==='Phone and focus');return f?f.s:'Send screen-time screenshots for 4 days and I will compare them with your focus.'}
  if(/week|progress|how am i|doing/.test(l)){const w=weekReport(T);return `This week ${hrs(w.tot)} of focus, ${w.tot>=w.last?'+':''}${w.tot-w.last} min vs last week. ${w.closed} days scored 80+.`}
  if(/now|next|what.*do|start/.test(l))return now?`${now.title}${now.mins?' · '+now.mins+' min':''}. ${now.main?'It is the main thing today.':'Main thing is done or later.'}`:'Everything for today is done. Rest, or review words.';
  return 'Ask me: what to do now, reading or writing, my exam, phone, how is my week. The full AI chat connects in the real app.';
}

/* ---------- TODAY ---------- */
PAGES.today=()=>{
  const T=today();ensurePlanned(T);
  const now=pickNow(T),r=ringsOf(T),cl=coachLine(T),ra=raiseAsk(T),hol=holidayOf(T),ex=examMode(T);
  let h=navBar('<span></span>',`<button data-a="todayMenu" aria-label="More">${ico('i-more','ico')}</button>`)+`<div class="lt">Today</div><div class="lsub">${fmtLong(T)}${hol?' · '+esc(hol.n):''}${ex?' · <b style="color:var(--red)">exam mode</b>':''}</div>`+chipsHtml(T);
  h+=`<div class="coach" data-a="tab" data-t="coach"><div class="cw">${ico('i-coach')}${esc(cl.when)}</div><div class="cq">${esc(cl.t)}</div>${cl.evening?`<div class="cbtn"><button class="pill t" data-a="planTomorrow">Plan tomorrow</button><button class="pill t" data-a="screenTime">Send screen time</button></div>`:''}</div>`;
  if(ra)h+=`<div class="ask"><div>${esc(ra.name)}: ${ra.avg} a day for 5 days. Raise the minimum to ${ra.to}?</div><div class="cbtn"><button class="pill" data-a="raiseYes" data-id="${ra.id}" data-to="${ra.to}">Yes</button><button class="pill t" data-a="raiseNo" data-id="${ra.id}">Not now</button></div></div>`;
  const row=(c,n,v,s)=>`<div class="rl"><i style="background:${c}"></i><div><b>${n}</b><span>${v}</span></div><small>${s}</small></div>`;
  h+=`<div class="card rcard" data-a="tab" data-t="week">${rings(ring3(T))}<div class="rls">${row(C.focus,'Focus',`${r.fm}/${S.settings.focusGoal} min`,Math.round(r.f*100)+'%')}${row(C.ielts,'IELTS',r.i?`${r.i.n}/${r.i.of} done`:'none today',r.i?Math.round(r.i.p*100)+'%':'—')}${row(C.wiut,'WIUT',r.w?`${r.w.n}/${r.w.of} done`:'none today',r.w?Math.round(r.w.p*100)+'%':'—')}</div></div>`;
  h+=card('Your day',timelineHtml(T),freeGaps(T).length?`${freeGaps(T).reduce((a,g)=>a+g[1]-g[0],0)} free minutes left. Tap a green gap.`:'No free gaps left today.');
  h+=`<div class="hdr">Now</div>`;
  if(now)h+=`<div class="group">${taskRow(now,{start:1})}<div class="cell tap" data-a="skip" data-id="${now.id}"><div class="c"><div class="tx link" style="font-size:15px">Not now, show the next one</div></div></div></div>`;
  else h+=`<div class="empty"><b>${tasksFor(T).length?'All done for today':'Nothing planned'}</b>${tasksFor(T).length?'Rest, or hold + to add time.':'Tap + to add a task.'}</div>`;
  const rest=orderDay(T).filter(t=>t!==now);
  h+=`<div class="hdr">Today's list · ${tasksFor(T).filter(t=>t.done).length}/${tasksFor(T).length}</div><div class="group">${rest.map(t=>taskRow(t)).join('')}<div class="cell tap" data-a="addTask" data-date="${T}"><div class="c"><div class="addc">+</div><div class="tx link">Add task</div></div></div></div>`;
  const ml=S.minLog[T]||{};
  h+=`<div class="hdr">Every day · counted by the app</div><div class="group">${S.minimums.map(m=>`<div class="cell ${ml[m.id]?'done':''}"><div class="c"><button class="circ ${ml[m.id]?'on':''}" data-a="tickMin" data-id="${m.id}"></button><div class="tx">${esc(m.name)}<small>${m.id==='words'?((S.minCount[T]||{}).words||0)+' of '+m.amount+' · counts in flashcards':m.id==='speak'?m.amount+' min · counts when you record':m.id==='read'?'counts when you finish Today\'s read':m.amount+' '+esc(m.unit)}</small></div><div class="r">🔥 ${streak(m.id)}</div></div></div>`).join('')}<div class="cell tap" data-a="open" data-p="minimums"><div class="c"><div class="tx link" style="font-size:15px">Change minimums</div>${chev}</div></div></div>`;
  return h;
};

/* ---------- WEEK (all graphs; he removes the ones he doesn't like) ---------- */
let wkRange='week';
const WK_ALL=[['focus','Focus minutes'],['rings','Daily rings'],['split','Where the time went'],['vs','This vs last'],['dots','Showed up'],['hours','When you focus'],['kinds','IELTS skills'],['phone','Phone'],['streaks','Streaks']];
PAGES.week=()=>{
  const T=today();if(!S.wkHide)S.wkHide=[];const ed=editMode.week;
  let days=[],label,prev=[];
  if(wkRange==='week'){const mon=addDays(T,-((wd(T)+6)%7));for(let i=0;i<7;i++)days.push(addDays(mon,i));label=fmtShort(mon)+' – '+fmtShort(addDays(mon,6));prev=days.map(d=>addDays(d,-7))}
  else if(wkRange==='month'){for(let i=29;i>=0;i--)days.push(addDays(T,-i));label='Last 30 days';prev=days.map(d=>addDays(d,-30))}
  else{const s=semStart(T);for(let d=s;d<=T;d=addDays(d,1))days.push(d);label='Semester since '+fmtShort(s);prev=[]}
  const past=days.filter(d=>d<=T&&d>=S.created),sum=a=>a.reduce((x,d)=>x+focusMins(d),0);
  let h=navBar('<span></span>',`<button class="${ed?'b':''}" data-a="editWeek">${ed?'Done':'Edit'}</button>`)+`<div class="lt">Week</div><div class="lsub">${esc(label)}</div>`+
    `<div class="segm">${[['week','Week'],['month','Month'],['sem','Semester']].map(([k,n])=>`<button class="${wkRange===k?'on':''}" data-a="wkRange" data-k="${k}">${n}</button>`).join('')}</div>`;
  if(ed)return h+`<div class="hdr">Graphs on this page</div><div class="group">${WK_ALL.map(([k,n])=>`<div class="cell"><div class="c"><div class="tx">${n}</div><button class="sw ${S.wkHide.includes(k)?'':'on'}" data-a="wkToggle" data-k="${k}"></button></div></div>`).join('')}</div><div class="foot">Switch off the graphs you don't like.</div>`;
  const show=k=>!S.wkHide.includes(k),G=[];
  // focus bars (stacked by track)
  if(show('focus')){
    let items,avg,goal=S.settings.focusGoal;
    if(wkRange==='sem'){const wks=[];for(let i=0;i<days.length;i+=7)wks.push(days.slice(i,i+7));
      items=wks.map((w,i)=>{const p=k=>w.reduce((a,d)=>a+focusOf(d,k),0);const c=calAt(w[0]);return {l:c&&c.k==='teach'?String(c.tw):c?KNAME[c.k][0]:'',parts:[{v:p('ielts'),c:C.ielts},{v:p('wiut'),c:C.wiut},{v:p('other'),c:C.other}],tip:`${weekLabel(w[0])} · ${hrs(sum(w))}`}});
      avg=items.length?items.reduce((a,x)=>a+x.parts.reduce((s,p)=>s+p.v,0),0)/items.length:0;goal=goal*6;}
    else{items=days.map((d,i)=>({l:wkRange==='week'?DAYS1[wd(d)]:(i%5===0?String(parseIso(d).getDate()):''),parts:[{v:focusOf(d,'ielts'),c:C.ielts},{v:focusOf(d,'wiut'),c:C.wiut},{v:focusOf(d,'other'),c:C.other}],tip:`${fmtShort(d)} · ${focusMins(d)} min`}));avg=past.length?sum(past)/past.length:0}
    const best=past.slice().sort((a,b)=>focusMins(b)-focusMins(a))[0],tot=sum(past),pt=sum(prev.filter(d=>d>=S.created));
    const note=wkRange==='week'?`${hrs(tot)} so far, ${tot>=pt?'+':''}${tot-pt} min vs last week.`:wkRange==='month'?`Average ${Math.round(avg)} min a day. Best day ${best?fmtShort(best)+', '+focusMins(best)+' min':'—'}.`:`${hrs(tot)} this semester in the app, ${Math.round(avg/60*10)/10} h a week on average.`;
    G.push(card(`Focus · ${hrs(tot)}`,barChart(items,{avg,goal,h:130,legend:[['IELTS',C.ielts],['WIUT',C.wiut],['Other',C.other]]}),note));
  }
  if(show('rings')){
    const pd=past.length?past:[T];
    if(wkRange==='week')G.push(card('Daily rings',`<div class="mr">${days.map(d=>`<div class="${d===T?'t':''}">${rings(ring3(d),40,5,1.5)}<span>${DAYS1[wd(d)]}</span></div>`).join('')}</div>`,`${days.filter(d=>d<=T&&scoreOf(d)>=80).length} of ${days.filter(d=>d<=T).length} days scored 80 or more.`));
    else G.push(card('Day score',`<div class="chart"><div class="ctip">Tap a day</div><div class="heat">${days.map(d=>{const s=d<=T&&d>=S.created?scoreOf(d):null;return `<i data-tip="${fmtShort(d)} · ${s==null?'—':s+'/100'}" style="background:${s==null?'#F2F2F7':`rgba(88,86,214,${.12+s/100*.88})`}"></i>`}).join('')}</div></div>`,`Average day score ${Math.round(pd.reduce((a,d)=>a+scoreOf(d),0)/pd.length)}/100.`));
  }
  if(show('split')){const t={ielts:0,wiut:0,other:0};past.forEach(d=>{t.ielts+=focusOf(d,'ielts');t.wiut+=focusOf(d,'wiut');t.other+=focusOf(d,'other')});const all=t.ielts+t.wiut+t.other||1;
    G.push(card('Where the time went',`<div class="split">${['ielts','wiut','other'].map(k=>`<i style="flex:${t[k]||0.001};background:${C[k]}"></i>`).join('')}</div>`+hbars([{n:'IELTS',v:t.ielts,c:C.ielts,t:hrs(t.ielts)},{n:'WIUT',v:t.wiut,c:C.wiut,t:hrs(t.wiut)},{n:'Other',v:t.other,c:C.other,t:hrs(t.other)}]),
      `IELTS took ${Math.round(t.ielts/all*100)}% of your focus${examMode(T)?', exam weeks: WIUT should lead now.':'.'}`))}
  if(show('vs')&&prev.length){const a=sum(past),b=sum(prev.filter(d=>d>=S.created).slice(0,past.length));
    G.push(card(wkRange==='week'?'This week vs last':'This month vs last',hbars([{n:'Now',v:a,c:C.focus,t:hrs(a)},{n:'Before',v:b,c:'#C7C7CC',t:hrs(b)}]),b?`${a>=b?'Up':'Down'} ${Math.abs(Math.round((a-b)/b*100))}% for the same number of days.`:'Not enough history yet.'))}
  if(show('dots')){const dd=wkRange==='week'?days:days.slice(-28);const ok=dd.filter(d=>showedUp(d)).length;
    G.push(card('Showed up · main thing + every-day minimums',`<div class="${wkRange==='week'?'dots':'dgrid'}">${dd.map(d=>`<div>${wkRange==='week'?DAYS1[wd(d)]:''}<b class="${showedUp(d)?'y':d<T&&d>=S.created?'n':''} ${d===T?'t':''}"></b></div>`).join('')}</div>`,`${ok} of ${dd.filter(d=>d<=T&&d>=S.created).length} days.`))}
  if(show('hours')){const hb=Array(18).fill(0);S.focusLog.filter(f=>days.includes(f.date)&&f.at!=null).forEach(f=>{const x=Math.floor(f.at/60);if(x>=6&&x<24)hb[x-6]+=f.mins});const bi=hb.indexOf(Math.max(...hb));
    G.push(card('When you focus',barChart(hb.map((v,i)=>({l:(i+6)%3===0?String(i+6):'',parts:[{v,c:i===bi?C.focus:'#B9B8F0'}],tip:`${i+6}:00 · ${v} min`})),{h:90}),Math.max(...hb)?`Your strongest hour is ${bi+6}:00 with ${hb[bi]} min.`:'No focus sessions yet.'))}
  if(show('kinds')){const k={Writing:0,Speaking:0,Reading:0,Listening:0,Words:0};S.focusLog.filter(f=>days.includes(f.date)&&f.track==='ielts').forEach(f=>{if((f.kind||'')in k)k[f.kind]+=f.mins});const ks=Object.entries(k).sort((a,b)=>b[1]-a[1]);
    G.push(card('IELTS skills',hbars(ks.map(([n,v])=>({n,v,c:KIND_C[n],t:v+' min'}))),ks[0][1]?`${ks[ks.length-1][0]} got the least: ${ks[ks.length-1][1]} min.`:'No IELTS time yet.'))}
  if(show('phone')){const sd=days.filter(d=>S.screen[d]);
    if(sd.length){const apps={};sd.forEach(d=>S.screen[d].apps.forEach(a=>apps[a.n]=(apps[a.n]||0)+a.m));const av=Math.round(sd.reduce((a,d)=>a+S.screen[d].total,0)/sd.length),f=findings(T).find(x=>x.t==='Phone and focus');
      G.push(card('Phone',barChart(sd.map(d=>({l:wkRange==='week'?DAYS1[wd(d)]:String(parseIso(d).getDate()),parts:[{v:S.screen[d].total,c:S.screen[d].total>=240?'#FF9F99':'#C7C7CC'}],tip:`${fmtShort(d)} · ${hrs(S.screen[d].total)}`})),{h:90,goal:240,hint:'Tap a day'})+`<div class="ct" style="margin-top:12px">Top apps</div>`+hbars(Object.entries(apps).filter(a=>a[0]!=='Other').sort((a,b)=>b[1]-a[1]).slice(0,4).map(([n,v])=>({n,v:Math.round(v/sd.length),c:'#FF9F99',t:hrs(Math.round(v/sd.length))+'/day'}))),
        (f?f.s:`Average ${hrs(av)} a day.`)+`<br><button class="pill t" style="margin-top:8px" data-a="screenTime">Send today's screenshot</button>`))}
    else G.push(card('Phone',`<div class="empty" style="padding:12px">No screen time yet.</div>`,`<button class="pill t" data-a="screenTime">Send today's screenshot</button>`))}
  if(show('streaks'))G.push(card('Streaks',hbars(S.minimums.map(m=>({n:m.name,v:streak(m.id),c:C.ielts,t:streak(m.id)+' days'}))),`Longest now: ${S.minimums.slice().sort((a,b)=>streak(b.id)-streak(a.id))[0].name}, ${Math.max(...S.minimums.map(m=>streak(m.id)))} days.`));
  return h+G.join('')+(S.sample?`<div class="foot">Graphs show 4 weeks of sample data so you can judge them. Clear it in Settings.</div>`:'');
};

/* ---------- COACH tab ---------- */
PAGES.coach=()=>{
  const T=today(),cl=coachLine(T),e=eveningReport(T),f=findings(T),n=nowMin(),evOn=n>=hm(S.settings.coach.evening);
  let h=navBar('<span></span>')+`<div class="lt">Coach</div><div class="lsub">Strict, short, from your numbers</div>`;
  h+=`<div class="coach big"><div class="cw">${ico('i-coach')}${esc(cl.when)}</div><div class="cq">${esc(cl.t)}</div></div>`;
  h+=card(`Evening report${evOn?'':' · so far'}`,`<div class="rep">${rings(ring3(T),84,9,2)}<div><div class="score">${e.sc}<span>/100</span></div><div class="rw">${e.well.map(x=>`<p class="ok">${esc(x)}</p>`).join('')}${e.bad.map(x=>`<p class="no">${esc(x)}</p>`).join('')}</div></div></div>
    <div class="cbtn"><button class="pill t" data-a="planTomorrow">Plan tomorrow</button><button class="pill t" data-a="screenTime">Send screen time</button></div>`,evOn?'':`The full report comes at ${S.settings.coach.evening}.`);
  h+=`<div class="hdr">Ask the coach</div><div class="chat">${(S.chat||[]).slice(-6).map(m=>`<p class="${m.who}">${esc(m.text)}</p>`).join('')}</div>
    <div class="chips" style="padding-top:0">${['What now?','Reading or writing?','My exam','How is my week?'].map(q=>`<button class="tag" data-a="ask" data-q="${q}">${q}</button>`).join('')}</div>
    <div class="group" style="margin-top:8px"><div class="cell"><div class="c"><input class="inp" id="askin" placeholder="Ask about your day…"><button class="pill" data-a="ask">Ask</button></div></div></div>`;
  h+=`<div class="hdr">What I see</div>`+(f.length?f.map(x=>card(esc(x.t),x.g||'',esc(x.s))).join(''):`<div class="empty">Findings appear after a few days of use.</div>`);
  h+=`<div class="hdr">When I write</div><div class="group">${[['Morning',S.settings.coach.morning,'today\'s order'],['Before study',S.settings.study.from,'main thing, phone away'],['Evening',S.settings.coach.evening,'score, well and badly'],['Sunday',S.settings.coach.sunday,'week report with graphs']].map(([a,b,c])=>`<div class="cell"><div class="c"><div class="tx">${a}<small>${c}</small></div><div class="r">${b}</div></div></div>`).join('')}</div>
    <div class="foot">Never during lessons, WIUT lectures, work or 23:00–07:00. Change times in Settings. Reminders on the phone come with the real app.</div>`;
  return h;
};

/* ---------- IELTS + WIUT pages get graphs ---------- */
let bandSkill='all';
const _ielts=PAGES.ielts;
PAGES.ielts=()=>{
  const T=today(),I=S.ielts,base=_ielts();
  const log=S.bandLog.slice().sort((a,b)=>a.date<b.date?-1:1),x0=log.length?log[0].date:addDays(T,-30),xs=d=>daysBetween(x0,d);
  const col={L:'#AF52DE',R:'#30B0C7',W:'#5856D6',S:'#FF2D55'},ks=bandSkill==='all'?['L','R','W','S']:[bandSkill];
  const series=ks.map(k=>({c:col[k],pts:log.map(e=>({x:xs(e.date),y:e[k],tip:`${SK[k]} ${e[k].toFixed(1)} · ${fmtShort(e.date)}`}))}));
  if(bandSkill!=='all')series.push({c:col[bandSkill],goal:I.goal[bandSkill]});
  const xmax=Math.max(1,xs(T));
  const band=card('Band per skill',`<div class="segm sm">${[['all','All'],['L','L'],['R','R'],['W','W'],['S','S']].map(([k,n])=>`<button class="${bandSkill===k?'on':''}" data-a="bandSkill" data-k="${k}">${n}</button>`).join('')}</div>`+
    (log.length?lineChart(series,{xmin:0,xmax,ymin:5.5,ymax:9,yt:[6,7,8,9],xl:log.map(e=>({x:xs(e.date),l:fmtShort(e.date)})),legend:bandSkill==='all'?ks.map(k=>[SK[k],col[k]]):null}):`<div class="empty">Add your first test result.</div>`),
    (log.length>1?(()=>{const a=log[0],b=log[log.length-1],gains=['L','R','W','S'].map(k=>[k,b[k]-a[k]]).sort((p,q)=>q[1]-p[1]);return `${SK[gains[0][0]]} grew most (+${gains[0][1].toFixed(1)}); ${SK[gains[3][0]]} ${gains[3][1]>0?'+'+gains[3][1].toFixed(1):'did not move'}.`})():'')+`<br><button class="pill t" style="margin-top:8px" data-a="addBand">+ Add test result</button>`);
  const wl=S.wordLog.slice().sort((a,b)=>a.date<b.date?-1:1);let cum=0;const pts=[],D0=addDays(T,-28);
  for(let d=D0;d<=T;d=addDays(d,1)){cum+=wl.filter(w=>w.date===d).reduce((a,w)=>a+w.n,0);pts.push({x:daysBetween(D0,d),y:cum,tip:`${fmtShort(d)} · ${cum} words learned`})}
  const wmax=Math.max(10,Math.ceil(cum/10)*10),wk2=pts.length>7?cum-pts[pts.length-8].y:cum;
  const words=card('Words learned',lineChart([{c:C.ielts,area:1,dots:false,pts}],{xmin:0,xmax:28,ymin:0,ymax:wmax,yt:[0,Math.round(wmax/2),wmax],xl:[{x:0,l:fmtShort(D0)},{x:28,l:'today'}],hint:'Last 4 weeks'}),`${cum} words learned in 4 weeks, ${wk2} in the last 7 days.`);
  const wkTopic=(i)=>{const s=addDays(I.start,7*(i-I.cur));const ts=[];for(let j=0;j<7;j++){const t=S.tasks.find(x=>x.ref==='ielts:'+addDays(s,j));if(t)ts.push(t)}return {s,p:ts.length?ts.filter(t=>t.done).length/ts.length:0,now:T>=s&&T<addDays(s,7)}};
  const topics=card('Topic path',`<div class="tr">${I.topics.map((t,i)=>{const w=wkTopic(i);return `<div class="${w.now?'now':''}" data-tip="${esc(t)}">${rings([{p:w.p,c:C.ielts}],40,5)}<span>${esc(t.split(' ')[0])}</span></div>`}).join('')}</div>`,`Week ${topicIndexFor(T)+1} of ${I.topics.length}: ${esc(topicFor(T))}${T<I.start?', starts '+fmtShort(I.start):''}${examMode(T)?'. Exam weeks: only 15 minutes a day.':'.'}`);
  const mw=[];for(let i=3;i>=0;i--){const a=addDays(T,-7*i-6),b=addDays(T,-7*i);const l=I.mistakes.filter(m=>m.date&&m.date>=a&&m.date<=b);mw.push({l:i?i+' wk ago':'this wk',parts:[{v:l.filter(m=>m.kind==='Grammar').length,c:'#FF3B30'},{v:l.filter(m=>m.kind!=='Grammar').length,c:'#FF9F99'}],tip:`${l.length} mistakes`})}
  const gram=I.mistakes.filter(m=>m.kind==='Grammar').length;
  const mist=card('My mistakes',barChart(mw,{h:80,legend:[['Grammar','#FF3B30'],['Vocabulary','#FF9F99']]}),I.mistakes.length?`${gram} of ${I.mistakes.length} are grammar. Most common: "${esc(I.mistakes[0].bad)}" → "${esc(I.mistakes[0].good)}".`:'No mistakes saved yet.');
  const read=card("Today's read",`<div class="tread"><div class="tile sq" style="background:var(--orange)">${ico('i-book')}</div><div><b>1 article + 1 video on ${esc(topicFor(T))}</b><small>I research each topic week ahead: 5+ articles and 5+ videos a day from credible sources, different subtopics. The coach picks one of each; the rest wait in the library. Loading this content is the next step.</small></div></div>`,'');
  return base.replace('<div class="hdr">',read+band+words+topics+mist+'<div class="hdr">');
};
const _wiut=PAGES.wiut;
PAGES.wiut=()=>{
  const T=today(),base=_wiut(),ex=S.deadlines.filter(d=>d.type==='exam').sort(byDue);
  const exams=`<div class="hdr">Exams · Assessment weeks</div><div class="group">${ex.map(dl=>{const m=modById(dl.module),n=daysBetween(T,dl.due);return `<div class="cell tap" data-a="editDeadline" data-id="${dl.id}"><div class="c"><div class="tile" style="background:${n<0?'var(--gray)':n<=10?'var(--red)':'var(--orange)'}">${ico('i-cap')}</div><div class="tx">${esc(m?m.name:dl.name)}<small>${fmtLong(dl.due)} · ${dl.steps.filter(s=>s.done).length}/${dl.steps.length} revision steps</small></div><div class="r">${n<0?'past':n===0?'today':n+' d'} ${chev}</div></div></div>`}).join('')}
    <div class="cell tap" data-a="addExam"><div class="c"><div class="addc">+</div><div class="tx link">Add exam</div></div></div></div><div class="foot">Tap an exam to change the date, module or revision steps, or to delete it.</div>`;
  const strip=card(`<span data-a="open" data-p="semester" style="cursor:pointer">Semester · ${esc(weekLabel(T))} <span class="link" style="font-weight:500">Edit ›</span></span>`,semStrip(T),'')+chipsHtml(T);
  return base.replace('<div class="hdr">Deadlines</div>',strip+exams+ganttHtml(T)+'<div class="hdr">All deadlines</div>');
};
PAGES.semester=()=>{
  const T=today();
  return navBar(backBtn('WIUT'))+`<div class="lt">Semester</div><div class="lsub">${esc(weekLabel(T))}</div>`+card('',semStrip(T,1),'')+
    [1,2,3].map(sm=>`<div class="hdr">${sm===3?'Resits (referral / deferral)':'Semester '+sm}</div><div class="group">${S.cal.filter(p=>p.sem===sm).sort((a,b)=>a.s<b.s?-1:1).map(p=>`<div class="cell tap" data-a="editPeriod" data-id="${p.id}"><div class="c"><i class="kd" style="background:${KCOL[p.k]}"></i><div class="tx">${esc(p.n)}<small>${fmtShort(p.s)} – ${fmtShort(p.e)}</small></div>${T>=p.s&&T<=addDays(p.e,2)?'<span class="tag">now</span>':''}${chev}</div></div>`).join('')}<div class="cell tap" data-a="editPeriod" data-sem="${sm}"><div class="c"><div class="addc">+</div><div class="tx link">Add week</div></div></div></div>`).join('')+
    `<div class="hdr">Holidays · no lectures</div><div class="group">${S.holidays.slice().sort((a,b)=>a.d<b.d?-1:1).map((x,i)=>`<div class="cell"><div class="c"><div class="tx">${esc(x.n)}<small>${fmtLong(x.d)}</small></div><button class="minus" data-a="delHol" data-d="${x.d}"></button></div></div>`).join('')}<div class="cell tap" data-a="addHol"><div class="c"><div class="addc">+</div><div class="tx link">Add holiday (Eid dates when announced)</div></div></div></div>
    <div class="foot">Reflection, mid-term and assessment weeks switch on exam mode: WIUT first, IELTS 15 minutes a day.</div>`;
};
function settingsExtra(){
  const c=S.settings.coach;
  return `<div class="hdr">Coach messages</div><div class="group">${[['morning','Morning order'],['evening','Evening report'],['sunday','Sunday report']].map(([k,n])=>`<div class="cell"><div class="c"><div class="tx">${n}</div><input type="time" value="${c[k]}" data-ch="coachT" data-k="${k}"></div></div>`).join('')}<div class="cell"><div class="c"><div class="tx">Before study<small>Follows the study block</small></div><div class="r">${S.settings.study.from}</div></div></div></div>
   <div class="hdr">University calendar</div><div class="group"><div class="cell tap" data-a="open" data-p="semester"><div class="c"><div class="tx">Semester weeks and holidays</div>${chev}</div></div></div>
   ${S.sample?`<div class="group" style="margin-top:24px"><div class="cell tap" data-a="clearSample"><div class="c"><div class="tx" style="color:var(--acc)">Clear sample data<small>The 4 weeks of example history behind the graphs</small></div></div></div></div>`:''}`;
}

/* ---------- sheets ---------- */
function gapSheet(f,t){
  const T=today(),len=t-f,fit=orderDay(T).filter(x=>!x.done&&(!x.mins||x.mins<=len)).slice(0,4),wc=(S.minCount[T]||{}).words||0,wm=(S.minimums.find(m=>m.id==='words')||{}).amount||10;
  sheet(`<div class="bar"><button data-x>Close</button><b>Free ${hmTxt(f)}–${hmTxt(t)}</b><span style="width:44px"></span></div>
    <div class="foot" style="padding-top:0">${len} minutes. This fits:</div><div class="group" style="margin-top:8px">
    ${fit.map(x=>`<div class="cell"><div class="c"><div class="tx">${esc(x.title)}<small>${x.mins?x.mins+' min':'no time set'}${x.main?' · main thing':''}</small></div><button class="pill" data-go="${x.id}">${ico('i-play')}Start</button></div></div>`).join('')}
    ${wc<wm?`<div class="cell"><div class="c"><div class="tx">Review words<small>${wm-wc} left for today · 5 min</small></div><button class="pill t" data-rev>Review</button></div></div>`:''}
    ${!(S.minLog[T]||{}).speak?`<div class="cell"><div class="c"><div class="tx">Speaking recording<small>${(S.minimums.find(m=>m.id==='speak')||{}).amount||2} min</small></div><button class="pill t" data-spk>Record</button></div></div>`:''}
    ${!fit.length&&wc>=wm&&(S.minLog[T]||{}).speak?`<div class="cell"><div class="c"><div class="tx">Read ahead for tomorrow<small>Everything for today is done</small></div></div></div>`:''}</div>`,(sh)=>{
    $('[data-x]',sh).onclick=back;
    $$('[data-go]',sh).forEach(b=>b.onclick=()=>{back();setTimeout(()=>openFocus(b.dataset.go),120)});
    const rv=$('[data-rev]',sh);if(rv)rv.onclick=()=>{back();setTimeout(reviewSheet,120)};
    const sp=$('[data-spk]',sh);if(sp)sp.onclick=()=>{back();setTimeout(()=>{switchTab('tracks');push('ielts');push('speaking')},120)};
  });
}
function addTimeSheet(){
  let mins=30,track='ielts',kind='Writing';
  sheet(`<div class="bar"><button data-x>Cancel</button><b>Add time by hand</b><button class="b" data-ok>Add</button></div>
   <div class="fchips" id="am">${[15,30,45,60,90].map(m=>`<button data-m="${m}" class="${m===30?'on':''}">${m}</button>`).join('')}</div>
   <div class="segm" id="atr">${[['ielts','IELTS'],['wiut','WIUT'],['other','Other']].map(([k,n])=>`<button data-k="${k}" class="${k===track?'on':''}">${n}</button>`).join('')}</div>
   <div class="chips" id="akd" style="padding-top:0">${['Writing','Speaking','Reading','Listening','Words'].map(k=>`<button class="tag ${k===kind?'on':''}" data-k="${k}">${k}</button>`).join('')}</div>
   <div class="group" style="margin-top:12px"><div class="cell"><div class="c"><div class="tx">Started at</div><input type="time" id="aat" value="${hmTxt(Math.max(0,nowMin()-30))}"></div></div><div class="cell"><div class="c"><div class="tx">Day</div><input type="date" id="ad" value="${today()}"></div></div></div>
   <div class="foot">For study you did without the timer: a lecture, a library hour, a mock test on paper.</div>`,(sh)=>{
    $$('#am button',sh).forEach(b=>b.onclick=()=>{mins=+b.dataset.m;$$('#am button',sh).forEach(x=>x.classList.toggle('on',x===b))});
    $$('#atr button',sh).forEach(b=>b.onclick=()=>{track=b.dataset.k;$$('#atr button',sh).forEach(x=>x.classList.toggle('on',x===b));$('#akd',sh).style.display=track==='ielts'?'':'none'});
    $$('#akd button',sh).forEach(b=>b.onclick=()=>{kind=b.dataset.k;$$('#akd button',sh).forEach(x=>x.classList.toggle('on',x===b))});
    $('[data-x]',sh).onclick=back;
    $('[data-ok]',sh).onclick=()=>{S.focusLog.push({date:$('#ad',sh).value||today(),mins,track,at:hm($('#aat',sh).value||'12:00'),kind:track==='ielts'?kind:'Other',manual:1});save();back();refresh();toast('+'+mins+' min '+(track==='ielts'?kind:track.toUpperCase()))};
  });
}
function screenSheet(){
  const T=today(),cur=S.screen[T]&&!S.screen[T].sample?S.screen[T]:{total:0,apps:[{n:'Instagram',m:0},{n:'Telegram',m:0},{n:'YouTube',m:0}]};
  sheet(`<div class="bar"><button data-x>Cancel</button><b>Screen time today</b><button class="b" data-ok>Save</button></div>
   <div class="group"><label class="cell tap"><div class="c"><div class="tile" style="background:var(--gray)">${ico('i-phone')}</div><div class="tx link">Attach the screenshot<small id="sss">From Settings → Digital Wellbeing</small></div></div><input type="file" accept="image/*" hidden id="ssf"></label></div>
   <div class="foot">In the real app the AI reads the screenshot by itself. In this draft, type the numbers once:</div>
   <div class="group" style="margin-top:8px"><div class="cell"><div class="c"><div class="tx" style="font-weight:600">Total, min</div><input class="inp" type="number" id="stt" value="${cur.total||''}" placeholder="e.g. 245" style="text-align:right;max-width:100px"></div></div>
   ${cur.apps.slice(0,3).map((a,i)=>`<div class="cell"><div class="c"><input class="inp" data-an="${i}" value="${esc(a.n)}"><input class="inp" type="number" data-am="${i}" value="${a.m||''}" placeholder="min" style="text-align:right;max-width:80px"></div></div>`).join('')}</div>`,(sh)=>{
    $('#ssf',sh).onchange=async e=>{const f=e.target.files[0];if(!f)return;await fput({id:uid(),owner:'screen:'+T,name:'Screen time '+fmtShort(T),type:f.type,blob:f,date:Date.now()});$('#sss',sh).textContent='Attached: '+f.name};
    $('[data-x]',sh).onclick=back;
    $('[data-ok]',sh).onclick=()=>{const tot=+$('#stt',sh).value||0;if(!tot){$('#stt',sh).focus();return}
      const apps=[0,1,2].map(i=>({n:$(`[data-an="${i}"]`,sh).value||'App',m:+$(`[data-am="${i}"]`,sh).value||0}));apps.push({n:'Other',m:Math.max(0,tot-apps.reduce((a,x)=>a+x.m,0))});
      S.screen[T]={total:tot,apps};save();back();refresh();toast('Screen time saved')};
  });
}
function bandSheet(){
  const o={...S.ielts.now};
  sheet(`<div class="bar"><button data-x>Cancel</button><b>Test result</b><button class="b" data-ok>Save</button></div>
   <div class="group"><div class="cell"><div class="c"><div class="tx">Date</div><input type="date" id="bd" value="${today()}"></div></div>${['L','R','W','S'].map(k=>`<div class="cell"><div class="c"><div class="tx">${SK[k]}</div><span class="val2" id="bv${k}">${o[k].toFixed(1)}</span><div class="stp"><button data-k="${k}" data-d="-1">−</button><i></i><button data-k="${k}" data-d="1">+</button></div></div></div>`).join('')}</div>
   <div class="foot">Saves a dot on the band line and updates "Band now".</div>`,(sh)=>{
    $$('.stp button',sh).forEach(b=>b.onclick=()=>{const k=b.dataset.k;o[k]=Math.min(9,Math.max(4,o[k]+0.5*b.dataset.d));$('#bv'+k,sh).textContent=o[k].toFixed(1)});
    $('[data-x]',sh).onclick=back;
    $('[data-ok]',sh).onclick=()=>{const d=$('#bd',sh).value||today();S.bandLog.push({date:d,...o});S.ielts.now={...o};save();back();refresh();toast('Result saved')};
  });
}
function periodSheet(id,sem){
  const p=id?S.cal.find(x=>x.id===id):{n:'',k:'teach',s:today(),e:addDays(today(),4),sem:+sem||1};
  sheet(`<div class="bar"><button data-x>Cancel</button><b>${id?'Week':'New week'}</b><button class="b" data-ok>Save</button></div>
   <div class="group"><div class="cell"><div class="c"><input class="inp" id="pn" value="${esc(p.n)}" placeholder="Name, e.g. Teaching Week 3"></div></div></div>
   <div class="segm" id="pk" style="flex-wrap:wrap">${Object.keys(KNAME).map(k=>`<button data-k="${k}" class="${p.k===k?'on':''}" style="flex:1 0 30%">${KNAME[k]}</button>`).join('')}</div>
   <div class="group"><div class="cell"><div class="c"><div class="tx">Start</div><input type="date" id="ps" value="${p.s}"></div></div><div class="cell"><div class="c"><div class="tx">End</div><input type="date" id="pe" value="${p.e}"></div></div></div>
   ${id?`<div class="group" style="margin-top:14px"><div class="cell tap" id="pdel"><div class="c"><div class="tx" style="color:var(--red)">Delete</div></div></div></div>`:''}`,(sh)=>{
    let k=p.k;$$('#pk button',sh).forEach(b=>b.onclick=()=>{k=b.dataset.k;$$('#pk button',sh).forEach(x=>x.classList.toggle('on',x===b))});
    $('[data-x]',sh).onclick=back;
    $('[data-ok]',sh).onclick=()=>{const n=$('#pn',sh).value.trim()||KNAME[k];const tw=(n.match(/Teaching Week (\d+)/i)||[])[1];Object.assign(p,{n,k,s:$('#ps',sh).value,e:$('#pe',sh).value,tw:tw?+tw:p.tw});if(!id){p.id=uid();S.cal.push(p)}
      S.planned={};save();back();refresh();toast('Saved')};
    if(id)$('#pdel',sh).onclick=()=>{S.cal=S.cal.filter(x=>x!==p);save();back();refresh()};
  });
}

/* ---------- voice (Chrome on Android understands speech) ---------- */
function listen(inp,upd,btn){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast('Voice needs Chrome');return}
  const r=new SR();r.lang='en-US';r.interimResults=true;r.continuous=false;
  btn&&btn.classList.add('on');
  r.onresult=e=>{inp.value=[...e.results].map(x=>x[0].transcript).join(' ');upd&&upd()};
  r.onerror=()=>{btn&&btn.classList.remove('on');toast('Did not hear you. Tap the mic again.')};
  r.onend=()=>{btn&&btn.classList.remove('on')};
  try{r.start()}catch(e){}
}

/* ---------- + menu (hold) ---------- */
function openMenu(){
  const dim=document.createElement('div');dim.className='dim';dim.style.background='rgba(0,0,0,.12)';
  const m=document.createElement('div');m.className='menu';
  m.innerHTML=[['say','Say it','i-mic'],['task','Type a task','i-check'],['time','Add time by hand','i-time'],['day','Day changed / busy','i-clock'],['screen','Screen time','i-phone'],['note','Note','i-doc'],['voice','Voice note','i-mic'],['folders','Folders','i-folder'],['pic','Picture','i-spark']].map(([k,n,i])=>`<button data-k="${k}">${n}${ico(i)}</button>`).join('');
  $('#app').append(dim,m);requestAnimationFrame(()=>{dim.classList.add('in');m.classList.add('in')});
  const layer={close(){m.classList.remove('in');dim.classList.remove('in');setTimeout(()=>{m.remove();dim.remove()},250)}};
  layers.push(layer);history.pushState({l:1},'');dim.onclick=back;
  m.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;history.back();
    setTimeout(()=>{if(k==='say')addTaskSheet(null,true);if(k==='task')addTaskSheet();if(k==='time')addTimeSheet();if(k==='day')dayChangedSheet();if(k==='screen')screenSheet();
      if(k==='note')newNote('quick');if(k==='voice')recorderSheet('folder:quick','Voice note');if(k==='folders')switchTab('tracks');if(k==='pic')push('pics')},60)};
}

/* ---------- actions ---------- */
Object.assign(ACT,{
  tab:b=>{if(b.closest('.chart'))return;switchTab(b.dataset.t)},
  gap:b=>gapSheet(+b.dataset.f,+b.dataset.t),
  planTomorrow:()=>{planSel=addDays(today(),1);ensurePlanned(planSel);switchTab('plan')},
  screenTime:()=>screenSheet(),
  raiseYes:b=>{const m=S.minimums.find(x=>x.id===b.dataset.id);m.amount=+b.dataset.to;save();refresh();toast('Minimum is now '+m.amount)},
  raiseNo:b=>{S.snooze[b.dataset.id]=addDays(today(),7);save();refresh()},
  wkRange:b=>{wkRange=b.dataset.k;stack[0].drawn=false;refresh()},
  editWeek:()=>{editMode.week=!editMode.week;refresh()},
  wkToggle:b=>{const k=b.dataset.k,i=S.wkHide.indexOf(k);i<0?S.wkHide.push(k):S.wkHide.splice(i,1);save();refresh()},
  bandSkill:b=>{bandSkill=b.dataset.k;stack[stack.length-1].drawn=false;refresh()},
  addBand:()=>bandSheet(),
  addExam:()=>deadlineSheet(null,{type:'exam',due:'2026-12-14'>today()?'2026-12-14':addDays(today(),14),module:(S.modules.find(m=>!m.archived)||{}).id}),
  editPeriod:b=>periodSheet(b.dataset.id,b.dataset.sem),
  delHol:b=>{S.holidays=S.holidays.filter(x=>x.d!==b.dataset.d);save();refresh()},
  addHol:()=>sheet(`<div class="bar"><button data-x>Cancel</button><b>Holiday</b><button class="b" data-ok>Add</button></div><div class="group"><div class="cell"><div class="c"><input class="inp" id="hn" placeholder="e.g. Eid al-Fitr"></div></div><div class="cell"><div class="c"><div class="tx">Date</div><input type="date" id="hd" value="${today()}"></div></div></div>`,(sh)=>{$('[data-x]',sh).onclick=back;$('[data-ok]',sh).onclick=()=>{S.holidays.push({d:$('#hd',sh).value,n:$('#hn',sh).value||'Holiday'});save();back();refresh()}}),
  clearSample:()=>clearSample(),
  ask:b=>{const inp=$('#askin');const q=b.dataset.q||(inp&&inp.value.trim());if(!q)return;S.chat.push({who:'me',text:q},{who:'co',text:coachAnswer(q)});if(S.chat.length>40)S.chat=S.chat.slice(-40);save();refresh();setTimeout(()=>{const v=stack[stack.length-1].el;v.scrollTop=$('.chat',v)?$('.chat',v).offsetTop-120:v.scrollTop},30)},
});
$('#app').addEventListener('click',e=>{const t=e.target.closest('[data-tip]');if(!t)return;const ch=t.closest('.chart');if(!ch)return;const tip=$('.ctip',ch);if(tip)tip.textContent=t.dataset.tip;$$('.sel',ch).forEach(x=>x.classList.remove('sel'));t.classList.add('sel');ch.classList.add('has-sel')},true);
$('#app').addEventListener('change',e=>{const t=e.target;if(t.dataset.ch==='coachT'){S.settings.coach[t.dataset.k]=t.value;save();refresh()}});
$('#app').addEventListener('keydown',e=>{if(e.target.id==='askin'&&e.key==='Enter')ACT.ask(e.target)});

seedExtras();

