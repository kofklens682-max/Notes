/* Focus 2 — the brain. Suggests, never forces (his rule, 7 Dec): what fits now, what your day looks like, which topic week you are in.
   - WIUT calendar 2026–27 (from his photo): teaching weeks, reflection, assessment, holidays.
   - Exam season = university first; IELTS course paused until the last exam is over.
   - Topic week (his design): Mon read + topic words · Tue collocations · Wed phrasal verbs + expressions · Thu grammar ·
     Fri listening + review · Sat writing · Sun speaking mock + proof. Learn first, produce at the end.
   - 18 topics, easy → hard, one week each; he can reorder / remove. Grammar = its own track, 2–4 structures a week. */
'use strict';

/* ---------- WIUT 2026–27 ---------- */
const WIUT=[
 ['2026-09-07','2026-10-16','teach','Teaching weeks 1–6',1],['2026-10-19','2026-10-23','mid','Mid-term assessment'],['2026-10-26','2026-12-04','teach','Teaching weeks 7–12',7],
 ['2026-12-07','2026-12-11','refl','Reflection week'],['2026-12-14','2026-12-18','assess','Assessment week 1'],['2026-12-21','2026-12-25','assess','Assessment week 2'],
 ['2026-12-28','2027-01-08','proc','Break · results processing'],
 ['2027-01-11','2027-02-19','teach','Teaching weeks 1–6',1],['2027-02-22','2027-02-26','mid','Mid-term assessment'],['2027-03-01','2027-04-09','teach','Teaching weeks 7–12',7],
 ['2027-04-12','2027-04-16','refl','Reflection week'],['2027-04-19','2027-04-23','assess','Assessment week 1'],['2027-04-26','2027-04-30','assess','Assessment week 2'],
 ['2027-06-07','2027-06-18','resit','Resits']];
const DAYS_OFF={'2026-12-08':'Constitution Day','2027-01-01':'New Year','2027-03-08':"Women's Day",'2027-03-21':'Navruz'};
const periodOf=d=>{const p=WIUT.find(x=>d>=x[0]&&d<=x[1]);return p?{from:p[0],to:p[1],k:p[2],n:p[3],tw:p[2]==='teach'?p[4]+Math.floor(daysBetween(p[0],d)/7):0}:null};
const holidayOf=d=>S.holidays.find(h=>d>=h.from&&d<=h.to);

/* ---------- exams + season ---------- */
const examsAfter=d=>S.exams.filter(e=>e.date&&e.date>=d).sort((a,b)=>a.date<b.date?-1:1);
const nextExam=d=>examsAfter(d)[0]||null;
function lastExamDay(){ // the end of exam season: the later of the last known exam and the end of assessment week 2
  const known=S.exams.filter(e=>e.date).map(e=>e.date).sort().pop()||'',fixed='2026-12-25';return known>fixed?known:fixed}
function examSeason(d){const p=periodOf(d);if(p&&(p.k==='refl'||p.k==='assess'||p.k==='resit'))return true;const e=nextExam(d);return !!(e&&daysBetween(d,e.date)<=10)}

/* ---------- topic course ---------- */
const WEEK=[
 {k:'read', day:'Mon',name:'Reading + topic words',short:'Read',icon:'read',color:'c-tea',main:'Read 2 articles and learn the topic words',extra:'Read one more page inside Focus'},
 {k:'colS', day:'Tue',name:'Collocations',short:'Collocations',icon:'chain',color:'c-org',main:'Collocations for speaking, say each one in a sentence',extra:'Collocations for writing'},
 {k:'phr',  day:'Wed',name:'Phrasal verbs + expressions',short:'Phrasal',icon:'quote',color:'c-pnk',main:'Phrasal verbs, then natural expressions',extra:'Say a 1-minute story using 5 of them'},
 {k:'gram', day:'Thu',name:'Grammar',short:'Grammar',icon:'grammar',color:'c-ind',main:'This week’s structures: lesson + 5 checks',extra:'Write 5 sentences about the topic with them'},
 {k:'lis',  day:'Fri',name:'Listening + review',short:'Listen',icon:'head',color:'c-pur',main:'One talk or podcast, then review the week',extra:'Re-read your copybook words aloud'},
 {k:'write',day:'Sat',name:'Writing',short:'Write',icon:'pen',color:'c-blu',main:'Task 2 essay (40 min) with the week’s words',extra:'Task 1 (20 min)'},
 {k:'speak',day:'Sun',name:'Speaking mock + proof',short:'Speak',icon:'mic',color:'c-red',main:'Speaking mock with the coach (Part 1, 2, 3)',extra:'See what you learned this week'}];
const stopOf=d=>WEEK[(wd(d)+6)%7];
function topicIds(){const all=TOPICS.map(t=>t.id),o=(S.course.order||all).filter(id=>all.includes(id)&&!S.course.removed.includes(id));all.forEach(id=>{if(!o.includes(id)&&!S.course.removed.includes(id))o.push(id)});return o}
const topicById=id=>TOPICS.find(t=>t.id===id);
function courseStart(){if(!S.course.start){S.course.start=monOf(today());save()}return S.course.start} // 8 Dec: the course does not wait for exams (his answer)
function weekNo(d){const s=courseStart();return d<s?-1:Math.floor(daysBetween(s,d)/7)}
function topicOfWeek(n){const ids=topicIds();return n<0?null:topicById(ids[n%ids.length])}
const topicFor=d=>topicOfWeek(weekNo(d));
const weekMon=n=>addDays(courseStart(),7*n);
const stopKey=(tid,k)=>tid+':'+k;
const stopDone=(tid,k)=>!!S.stops[stopKey(tid,k)];
const paused=d=>weekNo(d)<0; // exams never pause the course now

/* grammar track: easy → hard, 3 structures a week (some weeks 2, the hard ones), separate from topics */
const GORDER=['Advanced comparatives','Concession','Participle clauses','Reduced relative clauses','Advanced relative clauses','Cleft sentences','Fronting and emphasis','Inversion',
 'Modal perfects','Wish, if only, would rather','Mixed conditionals','Inverted conditionals','Causatives','Advanced passive','Hedging','Reporting verbs','Nominalisation','Academic linking',
 'Discourse markers','Gerund vs infinitive meaning','Future perfect and continuous','Ellipsis and substitution','Dependent prepositions','Articles with abstract nouns','Subjunctive',
 'Punctuation and semicolons','C2 collocations and idioms'];
function gramOfWeek(n){if(n<0)return [];const sizes=[3,3,3,3,3,3,3,2,2,2];let i=0,w=0;const out=[];const L=GORDER.length;
  while(w<n){i+=sizes[w%sizes.length];w++}const k=sizes[n%sizes.length];for(let j=0;j<k;j++)out.push(GORDER[(i+j)%L]);return out.map(nm=>GRAM.find(g=>g.n===nm)).filter(Boolean)}

/* ---------- the day: blocks ---------- */
function teacherLessons(d){ // Teacher publishes "teacher-roster" on this same site (kofklens682-max.github.io), so Focus reads it straight from the phone
  if(!S.settings.teacherBusy)return [];
  try{const r=JSON.parse(localStorage.getItem('teacher-roster')||'null');if(!r||!r.groups)return [];
    return r.groups.flatMap(g=>(g.slots||[]).filter(s=>s.d===wd(d)).map(s=>({from:s.from,to:s.from+s.len,title:g.name,kind:'lesson',sub:'Lesson'})))}catch(e){return []}
}
function uniDay(d){const p=periodOf(d);return !!(p&&p.k==='teach'&&!DAYS_OFF[d]&&!S.holidays.some(h=>d>=h.from&&d<=h.to))}
function blocksFor(d){
  const st=S.settings,w=wd(d),out=[];
  if(st.study.days.includes(w))out.push({from:hm(st.study.from),to:hm(st.study.to),title:'Study block',kind:'study',sub:'your protected time',id:'study'});
  if(st.work.days.includes(w))out.push({from:hm(st.work.from),to:hm(st.work.to),title:'Work',kind:'work',id:'work'});
  if(st.uni.days.includes(w)&&uniDay(d)){const p=periodOf(d);out.push({from:hm(st.uni.from),to:hm(st.uni.to),title:'WIUT',sub:p&&p.tw?'Teaching week '+p.tw:'',kind:'uni',id:'uni'})}
  S.exams.filter(e=>e.date===d).forEach(e=>{const f=e.time?hm(e.time):hm('10:00');out.push({from:f,to:f+120,title:e.name+' exam',kind:'exam',id:'ex'+e.id})});
  teacherLessons(d).forEach((l,i)=>out.push({...l,id:'les'+i}));
  S.busy.filter(b=>b.date===d||(b.repeat&&b.repeat.includes(w)&&b.date<=d)).forEach(b=>out.push({from:hm(b.from),to:hm(b.to),title:b.title,kind:'busy',id:b.id}));
  S.tasks.filter(t=>t.date===d&&t.from).forEach(t=>out.push({from:hm(t.from),to:hm(t.from)+t.mins,title:t.title,kind:'task',id:t.id,done:t.done,ref:t}));
  // merged groups (travel + study + travel = one block that still lists its parts)
  S.groups.filter(g=>g.date===d).forEach(g=>{const parts=out.filter(b=>g.ids.includes(b.id));if(parts.length<2)return;parts.forEach(p=>p.hidden=true);
    out.push({from:Math.min(...parts.map(p=>p.from)),to:Math.max(...parts.map(p=>p.to)),title:g.name,kind:'group',id:g.id,parts:parts.sort((a,b)=>a.from-b.from)})});
  return out.filter(b=>!b.hidden).sort((a,b)=>a.from-b.from);
}
function freeGaps(d,from=hm('07:00'),to=hm('23:00')){
  const n=d===today()?Math.max(from,Math.ceil(nowMin()/5)*5):from;const bl=blocksFor(d).filter(b=>b.kind!=='study'||S.tasks.some(t=>t.date===d&&t.from&&hm(t.from)>=b.from&&hm(t.from)<b.to)).sort((a,b)=>a.from-b.from);
  const gaps=[];let c=n;bl.forEach(b=>{if(b.from-c>=15)gaps.push([c,b.from]);c=Math.max(c,b.to)});if(to-c>=15)gaps.push([c,to]);
  return gaps;
}

/* ---------- suggestions (what fits now) ---------- */
function suggestions(d,mins){
  const out=[],T=d,n=weekNo(T),tp=topicFor(T);
  if(n<0){const t0=topicOfWeek(0);out.push({id:'prev',title:'Look at week 1: '+t0.name,why:'Your course starts '+fmtShort(courseStart())+'.',mins:15,kind:'learn',icon:'learn',color:t0.color,open:['week','0']})}
  else{
    const s=stopOf(T),done=stopDone(tp.id,s.k);
    if(!done)out.push({id:'main',title:s.name,why:tp.name+' · '+s.main,mins:60,kind:'learn',icon:s.icon,color:s.color,open:['day',s.k]});
    // earlier days of this week not done yet (catch up, no pressure)
    WEEK.slice(0,(wd(T)+6)%7).filter(x=>!stopDone(tp.id,x.k)).slice(0,2).forEach(x=>out.push({id:'cu'+x.k,title:'Catch up: '+x.name,why:'From '+x.day+' · '+tp.name,mins:45,kind:'learn',icon:x.icon,color:x.color,open:['day',x.k]}));
    out.push({id:'extra',title:s.extra,why:'The 30-minute part of '+s.name.toLowerCase(),mins:30,kind:'learn',icon:'spark',color:'c-ind',open:['day',s.k]});
    if((wd(T)+6)%7>=3){const g=gramOfWeek(n);if(g.length)out.push({id:'use',title:'Use '+g.map(x=>x.n.toLowerCase()).join(', '),why:'Say 3 sentences about '+tp.name.toLowerCase()+' with it',mins:10,kind:'learn',icon:'grammar',color:'c-ind',open:['grammar',String(GRAM.indexOf(g[0]))]})}
  }
  if(examSeason(T)&&!S.exams.some(e=>/communication|acs/i.test(e.name)))out.push({id:'addex',title:'Add your ACS exam date',why:'Not published yet. Add it the day it appears.',mins:2,kind:'info',icon:'cal',color:'c-gry',act:'addExam'});
  if(S.small[T])return out.filter(x=>x.mins<=15).slice(0,1);
  return out.filter(x=>!(S.skipped[T]||[]).includes(x.id));
}
function focusMins(d){return S.focusLog.filter(f=>f.date===d).reduce((a,f)=>a+f.mins,0)}
function logFocus(mins,what,kind){if(mins<1)return;S.focusLog.push({date:today(),at:nowMin(),mins:Math.round(mins),what,kind});save()}
