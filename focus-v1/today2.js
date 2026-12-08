/* Focus Today "D" (6 Dec night): weekly mission map (topic × C1–C2 grammar) on top, Now card, swipe deck
   (band estimate / streak / you now know / grammar map), your day, today's list with picture icons, reward on done. */
'use strict';

/* ---------- C1–C2 grammar path: one structure a week, same weeks as the IELTS topics ---------- */
const GRAM=[
 {n:'Inversion',ex:'Never before have universities faced such pressure to prove their value.',
  why:'Puts a negative or limiting word first for emphasis. Examiners read it as C1–C2 control of grammar, but one or two per essay is enough.',
  rules:[['Negative adverb first → question word order','Never / Rarely / Seldom / Little + auxiliary + subject','Rarely do students question what they are taught.'],
         ['Only + time/condition','Only after / Only when / Only by / Only if … + auxiliary + subject (in the second part)','Only when exams are removed do pupils start to enjoy learning.'],
         ['Not only … but also','Not only + auxiliary + subject … but (subject) also …','Not only does online learning save money, but it also saves time.'],
         ['No sooner … than / Hardly … when','Past perfect: No sooner had + subject + V3 … than …','No sooner had the reform started than teachers began to complain.'],
         ['Under no circumstances / In no way / At no time','Strong prohibition or denial','Under no circumstances should cheating be tolerated.'],
         ['Not until','Not until + time/clause + auxiliary + subject','Not until the 1990s did most schools have computers.'],
         ['So / Such … that','So + adjective + auxiliary + subject … that','So expensive have tuition fees become that many students give up.']],
  traps:['Keep the auxiliary: "Never I have seen" is wrong → "Never have I seen".','Use do/does/did when there is no auxiliary: "Rarely do they…".','"Only" inverts the SECOND clause: "Only when X do they Y".'],
  quiz:[['I have never seen such a crowded classroom. (Never …)','Never have I seen such a crowded classroom.'],['Students rarely read the whole textbook. (Rarely …)','Rarely do students read the whole textbook.'],['The government only acted after the protests. (Only after …)','Only after the protests did the government act.'],['Online courses are cheap and they are flexible. (Not only …)','Not only are online courses cheap, but they are also flexible.'],['The bell had just rung when the students ran out. (No sooner …)','No sooner had the bell rung than the students ran out.']]},
 {n:'Cleft sentences',ex:'What worries teachers most is the lack of funding.'},
 {n:'Inverted conditionals',ex:'Had the government invested earlier, the crisis could have been avoided.'},
 {n:'Mixed conditionals',ex:'If I had studied medicine, I would be a doctor now.'},
 {n:'Participle clauses',ex:'Having completed the course, graduates enter the job market with confidence.'},
 {n:'Nominalisation',ex:'The reduction of emissions requires international cooperation.'},
 {n:'Advanced passive',ex:'Social media is thought to have changed the way we read.'},
 {n:'Hedging',ex:'It could be argued that exams tend to reward memory rather than understanding.'},
 {n:'Fronting and emphasis',ex:'Particularly worrying is the rise in youth unemployment.'},
 {n:'Subjunctive',ex:'It is essential that every child be given equal access to education.'},
 {n:'Concession',ex:'Much as I admire his ideas, I cannot agree with his conclusion.'},
 {n:'Advanced relative clauses',ex:'This is the system whereby students are graded by their peers.'},
 {n:'Reduced relative clauses',ex:'Students living in rural areas often lack internet access.'},
 {n:'Modal perfects',ex:'The government should have consulted teachers before the reform.'},
 {n:'Causatives',ex:'Many parents have their children tutored after school.'},
 {n:'Wish, if only, would rather',ex:'Many teachers would rather their students asked more questions.'},
 {n:'Advanced comparatives',ex:'The more students read, the wider their vocabulary becomes.'},
 {n:'Ellipsis and substitution',ex:'Some students prefer online classes; others do not.'},
 {n:'Reporting verbs',ex:'Critics accuse the system of favouring wealthy families.'},
 {n:'Gerund vs infinitive meaning',ex:'He stopped to check his notes, then stopped worrying.'},
 {n:'Future perfect and continuous',ex:'By 2030, most universities will have moved online.'},
 {n:'Articles with abstract nouns',ex:'Education is a right; the education he received was poor.'},
 {n:'Academic linking',ex:'Consequently, the gap between rich and poor schools has widened.'},
 {n:'Dependent prepositions',ex:'Success depends on effort rather than on talent alone.'}];
function gramState(){if(!S.gram)S.gram={done:[],order:GRAM.map((_,i)=>i)};if(!S.mission)S.mission={};return S.gram}
const weekIdx=d=>{const i=Math.floor(daysBetween(S.ielts.start,d)/7);return Math.max(0,i)};
const gramFor=d=>GRAM[gramState().order[(weekIdx(d)+S.ielts.cur)%GRAM.length]];
const gramIdxFor=d=>gramState().order[(weekIdx(d)+S.ielts.cur)%GRAM.length];
const weekStartFor=d=>d<S.ielts.start?S.ielts.start:addDays(S.ielts.start,7*weekIdx(d));
function missionOf(d){
  gramState();const ws=weekStartFor(d),m=S.mission[ws]||(S.mission[ws]={rules:false,articles:0,essay:false});
  let w=0;for(let i=0;i<7;i++)w+=((S.minCount[addDays(ws,i)]||{}).words||0);
  return {ws,m,words:w,steps:[
    {k:'words',ic:'🃏',n:'20 words',done:w>=20,sub:Math.min(w,20)+' of 20'},
    {k:'rules',ic:'📐',n:gramFor(d).n+' rules',done:m.rules,sub:m.rules?'learned':'lesson + 5 checks'},
    {k:'articles',ic:'📰',n:'2 articles',done:m.articles>=2,sub:m.articles+' of 2'},
    {k:'essay',ic:'✍️',n:'Essay with it',done:m.essay,sub:m.essay?'written':'Task 2, 40 min'}]};
}
function checkMissionDone(d){
  const mo=missionOf(d),g=gramState(),gi=gramIdxFor(d);
  if(mo.steps.every(s=>s.done)&&!g.done.includes(gi)){g.done.push(gi);save();setTimeout(()=>reward('🏆','Mission complete!',`${gramFor(d).n} is lit on your grammar map · ${topicFor(d)} done deep`),350)}
}

/* ---------- picture icons (emoji placeholders until the Gemini 3D icons are made) ---------- */
const PI={Writing:['✍️','ind'],Speaking:['🎙️','pk'],Reading:['📰','tl'],Listening:['🎧','pu'],Words:['🃏','gr'],wiut:['📊','or'],exam:['🎓','rd'],other:['📌','gy']};
function picOf(t){if(t.track==='wiut')return /revis|exam/i.test(t.title)?PI.exam:PI.wiut;if(t.track==='ielts')return PI[kindOf(t.title)]||PI.Words;return PI.other}
const pic=(e,c,s='')=>`<span class="pi ${c} ${s}">${e}</span>`;

/* ---------- numbers for the deck ---------- */
function streakAll(){const T=today();let n=0,d=showedUp(T)?T:addDays(T,-1);while(showedUp(d)&&d>=S.created){n++;d=addDays(d,-1)}return n}
function bestStreak(){let best=0,run=0;for(let d=S.created;d<=today();d=addDays(d,1)){run=showedUp(d)?run+1:0;best=Math.max(best,run)}return best}
const ovr=e=>Math.round((e.L+e.R+e.W+e.S)/4*10)/10;
function bandSpark(){
  const log=S.bandLog.slice().sort((a,b)=>a.date<b.date?-1:1);if(log.length<2)return '';
  const xs=log.map((e,i)=>i/(log.length-1)*300),ys=log.map(e=>52-(ovr(e)-6)/(Math.max(...log.map(ovr),8.5)-6+.01)*46);const gy=52-(ovr(S.ielts.goal)-6)/(Math.max(...log.map(ovr),8.5)-6+.01)*46;
  return `<svg class="d-spark" viewBox="0 0 300 60" preserveAspectRatio="none"><line x1="0" x2="300" y1="${gy}" y2="${gy}" stroke="#34C759" stroke-dasharray="5 5" stroke-width="1.5"/><path d="${xs.map((x,i)=>(i?'L':'M')+x.toFixed(1)+' '+ys[i].toFixed(1)).join(' ')}" pathLength="1" class="draw" fill="none" stroke="#5856D6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/* ---------- mission card ---------- */
function missionCard(T){
  const mo=missionOf(T),g=gramFor(T),cur=mo.steps.findIndex(s=>!s.done),wk=weekIdx(T)+1,soon=T<S.ielts.start;
  const pos=[[9,80],[36,40],[66,62],[91,22]];
  const nodes=mo.steps.map((s,i)=>`<button class="node ${s.done?'done':i===cur?'cur':''}" style="left:${pos[i][0]}%;top:${pos[i][1]}%" data-a="mStep" data-k="${s.k}"><b>${s.done?'✓':i===cur?'▶':s.ic}</b><span>${esc(s.n)}</span><small>${esc(s.sub)}</small></button>`).join('');
  const doneN=mo.steps.filter(s=>s.done).length,seg=['M30 120 C 80 120, 70 60, 120 60','S 190 110, 220 90','S 280 30, 305 30'];
  let lit='M30 120 C 80 120, 70 60, 120 60';if(doneN>=3)lit+=' S 190 110, 220 90';if(doneN>=4)lit+=' S 280 30, 305 30';
  return `<div class="mission">
    <div class="m-stars"></div><div class="hk">✦ ${soon?'Starts Monday '+fmtShort(S.ielts.start):'This week\'s mission · week '+wk+' of '+S.ielts.topics.length}</div>
    <div class="m-title">${esc(topicFor(T))} × ${esc(g.n)}</div>
    <div class="hs">${doneN} of 4 done · go deep into one topic, master one C1–C2 structure</div>
    <div class="map"><svg viewBox="0 0 330 150" preserveAspectRatio="none"><path d="M30 120 C 80 120, 70 60, 120 60 S 190 110, 220 90 S 280 30, 305 30" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-dasharray="6 6"/>${doneN>=2||(doneN>=1&&mo.steps[0].done)?`<path d="${lit}" fill="none" stroke="#34C759" stroke-width="4" stroke-linecap="round" pathLength="1" class="draw"/>`:''}</svg>${nodes}</div>
    <button class="gex" data-a="open" data-p="grammar">${esc(g.ex).replace(/^(\w+(?: \w+)?)\b/,'$1')}<span>Open lesson ›</span></button>
  </div>`;
}

/* ---------- TODAY ---------- */
PAGES.today=()=>{
  const T=today();ensurePlanned(T);gramState();
  const now=pickNow(T),hol=holidayOf(T),ex=examMode(T),wlearn=S.wordLog.reduce((a,w)=>a+w.n,0)+S.ielts.words.filter(w=>w.box>=2&&!S.wordLog.length).length;
  const log=S.bandLog.slice().sort((a,b)=>a.date<b.date?-1:1),est=log.length?ovr(log[log.length-1]):overall(S.ielts.now),first=log.length?ovr(log[0]):est;
  const lowK=['L','R','W','S'].sort((a,b)=>(S.ielts.now[a]-S.ielts.goal[a])-(S.ielts.now[b]-S.ielts.goal[b]))[0];
  const sk=streakAll(),best=Math.max(bestStreak(),sk),g=gramState();
  let h=`<div class="d-top"><div><div class="d-date">${fmtLong(T).toUpperCase()}${hol?' · '+esc(hol.n).toUpperCase():''}</div><div class="lt" style="padding:0">Today</div></div><div class="d-acts"><button class="d-ab" style="background:var(--orange)" data-a="dTimer" aria-label="Timer">⏱</button><button class="d-ab" style="background:var(--acc)" data-a="tab" data-t="coach" aria-label="Coach">✦</button><button class="d-ab" style="background:#8E8E93" data-a="todayMenu" aria-label="More">⋯</button></div></div>`;
  const cds=countdowns(T);
  h+=`<div class="cds">${cds.map(x=>`<span class="cd ${x.red?'red':''}">${esc(x.t)}</span>`).join('')}${ex?'<span class="cd">exam mode</span>':''}</div>`;
  h+=missionCard(T);
  // Now card
  if(now)h+=`<div class="d-now"><div class="hk">▶ Now${now.main?' · main thing':''}${now.part==='morning'&&hasStudy(T)?' · '+S.settings.study.from:now.at?' · '+now.at:''}</div><div class="d-nt">${esc(now.title.split(' · ')[0])}</div>
    <div class="d-nrow"><button class="d-play" data-a="focus" data-id="${now.id}" aria-label="Start"><i></i></button><div class="d-meta">${now.mins?now.mins+' min':'no time set'}${ex?' · exam mode':''}<br><b>Phone away.</b></div><button class="d-done" data-a="dDone" data-id="${now.id}">Done</button></div>
    <button class="d-skip" data-a="skip" data-id="${now.id}">Not now, next one ›</button></div>`;
  else h+=`<div class="d-now calm"><div class="hk">✓ All done</div><div class="d-nt">${tasksFor(T).length?'Everything for today is done.':'Nothing planned today.'}</div><div class="d-meta" style="margin-top:6px">Hold + to add time, or open the mission.</div></div>`;
  // deck
  h+=`<div class="deck" id="ddeck">
    <div class="dc" data-a="open" data-p="ielts"><div class="dk">${pic('📈','ind','s')}Band estimate</div><div class="big">${est.toFixed(1)} <span>→ ${overall(S.ielts.goal).toFixed(1)}</span></div>${bandSpark()}<div class="note">${log.length>1?`${est>=first?'+':''}${(est-first).toFixed(1)} since ${fmtShort(log[0].date)}. `:''}${SK[lowK]} pulls you down: ${S.ielts.now[lowK].toFixed(1)}.</div></div>
    <div class="dc" data-a="tab" data-t="week"><div class="dk">${pic('🔥','or','s')}Days in a row</div><div style="display:flex;align-items:flex-end;gap:12px;margin-top:6px"><span class="flame ${sk?'':'off'}">🔥</span><div class="big">${sk} <span>day${sk===1?'':'s'}</span></div></div>
      <div class="wk7">${[6,5,4,3,2,1,0].map(i=>{const d=addDays(T,-i);return `<i class="${showedUp(d)?'y':''} ${d===T?'t':''}"></i>`}).join('')}</div><div class="note">${sk>=best&&sk?'Your best ever. Keep it alive today.':`Best ever: ${best}. ${best-sk+1} more day${best-sk+1===1?'':'s'} to beat it.`}</div></div>
    <div class="dc" data-a="open" data-p="ielts"><div class="dk">${pic('🧠','gr','s')}You now know</div><div class="lrn"><div><b>${wlearn}</b><small>words</small></div><div><b>${g.done.length}/${GRAM.length}</b><small>C1–C2 grammar</small></div><div><b>${g.done.length}</b><small>topics deep</small></div></div><div class="note">This week: <b>${esc(gramFor(T).n)}</b> + topic <b>${esc(topicFor(T))}</b>.</div></div>
    <div class="dc" data-a="open" data-p="gmap"><div class="dk">${pic('🗺️','tl','s')}C1–C2 grammar map</div><div class="gmini">${GRAM.map((x,i)=>`<i class="${g.done.includes(i)?'on':i===gramIdxFor(T)?'cur':''}"></i>`).join('')}</div><div class="note">${g.done.length} of ${GRAM.length} lit. Now: ${esc(gramFor(T).n)}. Next: ${esc(gramFor(addDays(weekStartFor(T),7)).n)}.</div></div>
  </div><div class="d-dots" id="ddots"><i class="on"></i><i></i><i></i><i></i></div>`;
  // your day
  const gl=freeGaps(T),free=gl.reduce((a,x)=>a+x[1]-x[0],0);
  h+=`<div class="card"><div class="d-ct">${pic('🗓️','or')}<div>Your day<small>${free?hrs(free)+' free · tap a green gap':'No free gaps left'}</small></div></div>${timelineHtml(T)}</div>`;
  // list
  const rest=orderDay(T).filter(t=>t!==now),all=tasksFor(T);
  h+=`<div class="hdr">Today's list · ${all.filter(t=>t.done).length} of ${all.length}</div><div class="group d-list">${rest.map(t=>{const [e,c]=picOf(t);const meta=[t.main?'main':'',t.part&&t.part!=='any'?t.part:'',t.at||'',t.mins?t.mins+' min':''].filter(Boolean).join(' · ');
    return `<div class="cell ${t.done?'done':''}"><div class="c">${pic(e,c,'s')}<div class="tx" data-a="editTask" data-id="${t.id}" style="cursor:pointer">${esc(t.title)}${meta?`<small>${esc(meta)}</small>`:''}</div><button class="circ ${t.done?'on':''}" data-a="tick" data-id="${t.id}" aria-label="Done"></button></div></div>`}).join('')}
    <div class="cell tap" data-a="addTask" data-date="${T}"><div class="c"><div class="addc">+</div><div class="tx link">Add task</div></div></div></div>`;
  // minimums (counted by the app)
  const ml=S.minLog[T]||{},mi={words:['🃏','gr'],speak:['🎙️','pk'],read:['📰','tl']};
  h+=`<div class="hdr">Every day · counted by the app</div><div class="group d-list">${S.minimums.map(m=>{const [e,c]=mi[m.id]||['⭐','yl'];return `<div class="cell ${ml[m.id]?'done':''}"><div class="c">${pic(e,c,'s')}<div class="tx">${esc(m.name)}<small>${m.id==='words'?((S.minCount[T]||{}).words||0)+' of '+m.amount:m.id==='speak'?m.amount+' min recording':'Today\'s read'}</small></div><div class="r">🔥 ${streak(m.id)}</div><button class="circ ${ml[m.id]?'on':''}" data-a="tickMin" data-id="${m.id}"></button></div></div>`}).join('')}</div>`;
  return {html:h,after:el=>{const dk=$('#ddeck',el),dt=$$('#ddots i',el);if(dk)dk.onscroll=()=>{const i=Math.round(dk.scrollLeft/(dk.clientWidth*.88));dt.forEach((x,j)=>x.classList.toggle('on',j===i))}}};
};

/* ---------- grammar lesson + map pages ---------- */
PAGES.grammar=(gi)=>{
  const T=today(),i=gi!=null&&gi!==''?+gi:gramIdxFor(T),g=GRAM[i],mo=missionOf(T),isNow=i===gramIdxFor(T),done=gramState().done.includes(i);
  let h=navBar(backBtn('Back'))+`<div class="lt" style="font-size:30px">${esc(g.n)}</div><div class="lsub">C1–C2 grammar · ${done?'lit on your map':isNow?'this week':'week '+(gramState().order.indexOf(i)+1)}</div>`;
  h+=`<div class="gx-hero"><small>Example</small><b>${esc(g.ex)}</b></div>`;
  if(!g.rules)return h+`<div class="empty" style="margin-top:12px"><b>Lesson comes in its week</b>The full lesson, traps and checks open when this structure becomes the week's mission.</div>`;
  h+=`<div class="card"><div class="d-ct">${pic('💡','yl')}<div>Why it matters</div></div><div class="note" style="margin-top:8px">${esc(g.why)}</div></div>`;
  h+=`<div class="hdr">The ${g.rules.length} patterns</div>`+g.rules.map((r,k)=>`<div class="card gx-rule"><div class="gx-n">${k+1}</div><b>${esc(r[0])}</b><code>${esc(r[1])}</code><p>${esc(r[2])}</p></div>`).join('');
  h+=`<div class="card"><div class="d-ct">${pic('⚠️','rd')}<div>Traps</div></div>${g.traps.map(x=>`<p class="note">• ${esc(x)}</p>`).join('')}</div>`;
  h+=`<div class="hdr">5 checks · rewrite, then tap to see the answer</div><div class="group">${g.quiz.map((q,k)=>`<div class="cell tap gx-q" data-a="gxShow" data-k="${k}"><div class="c" style="flex-direction:column;align-items:stretch;gap:4px"><div class="tx" style="font-size:15.5px">${k+1}. ${esc(q[0])}</div><div class="gx-a" id="gxa${k}">${esc(q[1])}</div></div></div>`).join('')}</div>`;
  if(isNow)h+=`<button class="d-big ${mo.m.rules?'on':''}" data-a="gxDone">${mo.m.rules?'✓ Rules learned':'I can use it · light this step'}</button>`;
  return h;
};
PAGES.gmap=()=>{
  const T=today(),g=gramState(),cur=gramIdxFor(T);
  return navBar(backBtn('Today'))+`<div class="lt">Grammar map</div><div class="lsub">${g.done.length} of ${GRAM.length} C1–C2 structures lit</div><div class="gmap">${g.order.map((gi,k)=>`<button class="${g.done.includes(gi)?'on':gi===cur?'cur':''}" data-a="open" data-p="grammar" data-id="${gi}"><b>${g.done.includes(gi)?'✓':k+1}</b><span>${esc(GRAM[gi].n)}</span></button>`).join('')}</div><div class="foot">A square lights up when you finish its week: 20 words, the rules, 2 articles and an essay using it. You already know the basics (tenses, passive, reported speech, complex sentences), so the map starts at C1.</div>`;
};

/* ---------- mission step sheets ---------- */
function stepSheet(k){
  const T=today(),mo=missionOf(T),g=gramFor(T),top=topicFor(T);
  if(k==='words'){if(S.ielts.words.some(w=>w.due<=T))reviewSheet();else push('words');return}
  if(k==='rules'){push('grammar');return}
  if(k==='articles'){
    sheet(`<div class="bar"><button data-x>Close</button><b>2 articles · ${esc(top)}</b><span style="width:44px"></span></div>
     <div class="foot" style="padding-top:0">Read two articles on ${esc(top)}. Find two sentences that use or could use <b>${esc(g.n)}</b>.</div>
     <div class="group" style="margin-top:10px">${[0,1].map(i=>`<div class="cell"><div class="c">${pic('📰','tl','s')}<div class="tx">Article ${i+1}<small>${i<mo.m.articles?'read ✓':'from my researched list (loading next step)'}</small></div><button class="circ ${i<mo.m.articles?'on':''}" data-art="${i}"></button></div></div>`).join('')}</div>
     <div class="foot">Real articles (National Geographic, New Scientist and others I check one by one) come in the next step. Until then tick what you read yourself.</div>`,(sh)=>{
      $('[data-x]',sh).onclick=back;$$('[data-art]',sh).forEach(b=>b.onclick=()=>{const i=+b.dataset.art;mo.m.articles=i<mo.m.articles?i:i+1;if(mo.m.articles>=1){const l=S.minLog[T]||(S.minLog[T]={});l.read=true}save();back();refresh();checkMissionDone(T)})});
    return}
  if(k==='essay'){
    const q=(WQ[top]||[`Some people believe ${top.toLowerCase()} needs urgent change. To what extent do you agree?`])[0];
    sheet(`<div class="bar"><button data-x>Close</button><b>Essay with ${esc(g.n)}</b><span style="width:44px"></span></div>
     <div class="cue"><b style="font-size:16px">${esc(q)}</b><ul><li>40 minutes, at least 250 words</li><li>Use <b>${esc(g.n)}</b> at least twice</li><li>Use 5 words from this week's list</li></ul></div>
     <div class="cbtn" style="margin-top:12px"><button class="pill" id="es1">${ico('i-play')}Plan it for tomorrow 07:30</button><button class="pill t" id="es2">${mo.m.essay?'✓ Written':'I wrote it'}</button></div>
     <div class="foot">The laptop link (CDI-style editor) and AI check come later.</div>`,(sh)=>{
      $('[data-x]',sh).onclick=back;
      $('#es1',sh).onclick=()=>{let d=addDays(T,1);for(let i=0;i<7&&!hasStudy(d);i++)d=addDays(d,1);S.tasks.push({id:uid(),title:'Writing Task 2 with '+g.n,date:d,part:'morning',mins:40,track:'ielts'});save();back();toast('Planned for '+fmtShort(d))};
      $('#es2',sh).onclick=()=>{mo.m.essay=!mo.m.essay;save();back();refresh();checkMissionDone(T)}});
  }
}

/* ---------- reward ---------- */
function reward(icon,title,sub){
  const app=$('#app'),c=document.createElement('div');c.className='conf';const cols=['#5856D6','#34C759','#FF9500','#FF2D55','#FFCC00','#30B0C7'];
  for(let i=0;i<70;i++){const e=document.createElement('i');e.style.left=Math.random()*100+'%';e.style.background=cols[i%6];e.style.animationDelay=Math.random()*.4+'s';e.style.transform='rotate('+Math.random()*180+'deg)';c.appendChild(e)}
  const t=document.createElement('div');t.className='rw-card';t.innerHTML=`<div style="font-size:44px">${icon}</div><b>${esc(title)}</b><small>${esc(sub)}</small>`;
  app.append(c,t);requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('in')));try{navigator.vibrate&&navigator.vibrate([30,40,30])}catch(e){}
  t.onclick=()=>t.classList.remove('in');setTimeout(()=>t.classList.remove('in'),2800);setTimeout(()=>{c.remove();t.remove()},3300);
}
function afterDone(t){
  if(!t||!t.done)return;const T=today(),r=ringsOf(T);
  if(t.main)reward('🎯','Main thing done!',`${r.fm?r.fm+' min focus today · ':''}🔥 ${streakAll()} day${streakAll()===1?'':'s'} in a row`);
  else if(tasksFor(T).every(x=>x.done))reward('🌟','Whole list done!','Rest, or get ahead on the mission.');
}

/* ---------- actions ---------- */
const _tick=ACT.tick,_tickMin=ACT.tickMin;
Object.assign(ACT,{
  tick:b=>{_tick(b);afterDone(S.tasks.find(x=>x.id===b.dataset.id))},
  dDone:b=>{const t=S.tasks.find(x=>x.id===b.dataset.id);if(!t)return;setTaskDone(t,true);save();buzz();refresh();afterDone(t)},
  dTimer:()=>{const n=pickNow(today());if(n)openFocus(n.id);else addTimeSheet()},
  mStep:b=>stepSheet(b.dataset.k),
  gxShow:b=>{const a=$('#gxa'+b.dataset.k);if(a)a.classList.toggle('on')},
  gxDone:()=>{const T=today(),mo=missionOf(T);mo.m.rules=!mo.m.rules;save();refresh();if(mo.m.rules){toast(gramFor(T).n+' rules learned');checkMissionDone(T)}},
});
/* focus timer "Done" also rewards */
const _openFocus=openFocus;
openFocus=function(id){_openFocus(id);const t=S.tasks.find(x=>x.id===id),fd=$('.focus #fd');if(fd&&t){const o=fd.onclick;fd.onclick=e=>{o(e);afterDone(t)}}};

// mountRoot moved to samples.js // mountRoot('today');
