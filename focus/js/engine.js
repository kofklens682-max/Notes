/* Focus 2 — the brain. 5th review (8 Dec): a library tracker. The course = topics of 7 steps in order, never tied to a day.
   - WIUT calendar 2026–27 (from his photo) and exams stay for the exam countdown and the exam sheets.
   - 18 topics, easy → hard; he can reorder / remove them on the Plan tab. Grammar = 2–3 structures per topic. */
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

/* ---------- the course (5th review, 8 Dec): NO weekdays, NO dates. Each topic = 7 steps in a fixed recommended order.
   The app always shows the first step not done as NEXT. All 7 done = the next topic opens at once. Missed days: nothing. ---------- */
const STEPS=[
 {k:'read', name:'Reading',      icon:'read',   color:'c-tea'},
 {k:'colS', name:'Collocations', icon:'chain',  color:'c-org'},
 {k:'phr',  name:'Phrasal verbs',icon:'quote',  color:'c-pnk'},
 {k:'gram', name:'Grammar',      icon:'grammar',color:'c-ind'},
 {k:'lis',  name:'Listening',    icon:'head',   color:'c-pur'},
 {k:'write',name:'Writing',      icon:'pen',    color:'c-blu'},
 {k:'speak',name:'Speaking',     icon:'mic',    color:'c-red'}];
const WEEK=STEPS; // old name, same list
const stepOf=k=>STEPS.find(s=>s.k===k);
function topicIds(){const all=TOPICS.map(t=>t.id),o=(S.course.order||all).filter(id=>all.includes(id)&&!S.course.removed.includes(id));all.forEach(id=>{if(!o.includes(id)&&!S.course.removed.includes(id))o.push(id)});return o}
const topicById=id=>TOPICS.find(t=>t.id===id);
const stopKey=(tid,k)=>tid+':'+k;
const stopDone=(tid,k)=>!!S.stops[stopKey(tid,k)];
const stepsDone=tid=>STEPS.filter(s=>stopDone(tid,s.k)).length;
/* the current topic = the first one with a step not done (so old data moves over by itself) */
function curIdx(){const ids=topicIds(),i=ids.findIndex(id=>stepsDone(id)<STEPS.length);return i<0?ids.length:i}
const courseDone=()=>curIdx()>=topicIds().length;
function curTopic(){const ids=topicIds();return topicById(ids[Math.min(curIdx(),ids.length-1)])}
const topicIndex=id=>topicIds().indexOf(id);
function nextStep(){if(courseDone())return null;const tp=curTopic();return {tp,i:curIdx(),step:STEPS.find(s=>!stopDone(tp.id,s.k))}}
const stepNo=k=>STEPS.findIndex(s=>s.k===k)+1;
function courseCount(){const ids=topicIds();let d=0;ids.forEach(id=>d+=stepsDone(id));return {done:d,total:ids.length*STEPS.length}}
/* can this topic's steps be ticked? only the current one (and undo on the topic just finished, while nothing of the next is done) */
function canMark(tid){const i=topicIndex(tid),c=curIdx();if(i===c)return true;if(i===c-1){const ids=topicIds();return !ids[c]||stepsDone(ids[c])===0}return false}
/* old names, kept so the clock, coach and islands still work: the "week" is now the topic number */
const weekNo=()=>Math.min(curIdx(),topicIds().length-1);
const topicFor=()=>curTopic();
const paused=()=>false;
const topicOfWeek=n=>topicById(topicIds()[clamp(n,0,topicIds().length-1)]);

/* grammar: easy → hard, 3 structures per topic (some topics 2, the hard ones) */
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

function suggestions(){return []} // the weekday suggestions are gone (5th review)
const gramOfTopic=i=>gramOfWeek(i);
function focusMins(d){return S.focusLog.filter(f=>f.date===d).reduce((a,f)=>a+f.mins,0)}
function logFocus(mins,what,kind){if(mins<1)return;S.focusLog.push({date:today(),at:nowMin(),mins:Math.round(mins),what,kind});save()}
