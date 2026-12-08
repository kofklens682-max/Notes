/* Focus 7 Dec: SAMPLES for his final feedback (1–2 of everything): full grammar lessons (all 26 written),
   daily grammar card (5th mission node), 2 real articles + 2 videos, speaking check, writing check, coach chat
   with AI memory, 2 top widgets, practice-test entry. After his OK: the rest of the content + release. */
'use strict';
const AI_URL='https://notes-ai.kofklens682.workers.dev/focus/';

/* ---------- grammar: new structures join the path, lesson page gets the extra sections ---------- */
const _gramState=gramState;
gramState=function(){const g=_gramState();GRAM.forEach((_,i)=>{if(!g.order.includes(i))g.order.push(i)});return g};
PAGES.grammar=(gi)=>{
  const T=today(),i=gi!=null&&gi!==''?+gi:gramIdxFor(T),g=GRAM[i],mo=missionOf(T),isNow=i===gramIdxFor(T),done=gramState().done.includes(i);
  const wk=gramState().order.indexOf(i),top=S.ielts.topics[(wk+S.ielts.cur)%S.ielts.topics.length];
  let h=navBar(backBtn('Back'))+`<div class="lt" style="font-size:30px">${esc(g.n)}</div><div class="lsub">C1–C2 grammar · ${done?'lit on your map':isNow?'this week':'week '+(wk+1)} · examples on ${esc(top)}</div>`;
  h+=`<div class="gx-hero"><small>Example</small><b>${esc(g.ex)}</b></div>`;
  h+=`<div class="card"><div class="d-ct">${pic('💡','yl')}<div>Why it matters</div></div><div class="note" style="margin-top:8px">${esc(g.why)}</div></div>`;
  h+=`<div class="hdr">The ${g.rules.length} patterns · writing</div>`+g.rules.map((r,k)=>`<div class="card gx-rule"><div class="gx-n">${k+1}</div><b>${esc(r[0])}</b><code>${esc(r[1])}</code><p>${esc(r[2])}</p></div>`).join('');
  if(g.speak)h+=`<div class="card"><div class="d-ct">${pic('🎙️','pk')}<div>Speaking use<small>How C1–C2 speakers say it naturally</small></div></div>${g.speak.map(x=>`<p class="note">“${esc(x)}”</p>`).join('')}</div>`;
  h+=`<div class="card"><div class="d-ct">${pic('⚠️','rd')}<div>Traps</div></div>${g.traps.map(x=>`<p class="note">• ${esc(x)}</p>`).join('')}</div>`;
  if(g.no)h+=`<div class="card"><div class="d-ct">${pic('🚫','gy')}<div>Where NOT to use it</div></div>${g.no.map(x=>`<p class="note">• ${esc(x)}</p>`).join('')}</div>`;
  if(g.spot)h+=`<div class="card"><div class="d-ct">${pic('🔎','tl')}<div>Spot it in the article</div></div><div class="note" style="margin-top:8px">${esc(g.spot)}</div></div>`;
  h+=`<div class="hdr">5 checks · rewrite, then tap to see the answer</div><div class="group">${g.quiz.map((q,k)=>`<div class="cell tap gx-q" data-a="gxShow" data-k="${k}"><div class="c" style="flex-direction:column;align-items:stretch;gap:4px"><div class="tx" style="font-size:15.5px">${k+1}. ${esc(q[0])}</div><div class="gx-a" id="gxa${k}">${esc(q[1])}</div></div></div>`).join('')}</div>`;
  if(isNow)h+=`<button class="d-big ${mo.m.rules?'on':''}" data-a="gxDone">${mo.m.rules?'✓ Rules learned':'I can use it · light this step'}</button>`;
  return h;
};

/* ---------- daily grammar card: 1 new a day + spaced repetition 1/3/7/21 ---------- */
function dailyState(){if(!S.daily)S.daily={next:0,cards:{},log:{}};return S.daily}
function dailyFor(T){
  const D=dailyState();if(D.log[T])return D.log[T];
  const due=Object.entries(D.cards).filter(([i,c])=>c.due<=T&&c.box<4).map(([i])=>+i);
  const ids=[...due.slice(0,2)];if(D.next<DAILY.length)ids.unshift(D.next);
  D.log[T]={ids,done:false};return D.log[T];
}
function dailySheet(){
  const T=today(),D=dailyState(),l=dailyFor(T);let k=0;
  const show=()=>{const i=l.ids[k],c=DAILY[i],rev=D.cards[i];
    sheet(`<div class="bar"><button data-x>Close</button><b>Daily card ${k+1} of ${l.ids.length}</b><span style="width:44px"></span></div>
     <div class="dcard"><span class="dk2">${{ru:'Russian-speaker trap',basic:'Basics used naturally',phrasal:'Phrasal verb',idiom:'Idiom'}[c.k]}${rev?' · review':' · new'}</span><b>${esc(c.t)}</b>
      <p class="w">✗ ${esc(c.w)}</p><p class="r">✓ ${esc(c.r)}</p><p class="e">${esc(c.ex)}</p></div>
     <div class="foot" style="padding-top:4px">Say the example out loud once, then make your own sentence about this week's topic.</div>
     <div class="cbtn"><button class="pill t" id="dc0">Not sure yet</button><button class="pill" id="dc1">I know it</button></div>`,sh=>{
      $('[data-x]',sh).onclick=back;
      const go=ok=>{const c0=D.cards[i]||(D.cards[i]={box:0,due:T});c0.box=ok?Math.min(4,c0.box+1):0;c0.due=addDays(T,[1,1,3,7,21][c0.box]);if(i===D.next)D.next++;k++;
        if(k>=l.ids.length){l.done=true;save();back();refresh();toast('Daily card done');checkMissionDone(T)}else{save();back();setTimeout(show,180)}};
      $('#dc0',sh).onclick=()=>go(false);$('#dc1',sh).onclick=()=>go(true)})};
  show();
}

/* ---------- mission: 5 nodes (daily card added) ---------- */
const _missionOf=missionOf;
missionOf=function(d){const mo=_missionOf(d);const l=d===today()?dailyFor(d):(dailyState().log[d]||{done:false,ids:[]});
  mo.steps.push({k:'daily',ic:'🗂️',n:'Daily card',done:!!l.done,sub:l.done?'done today':(l.ids.length||1)+' card'+(l.ids.length===1?'':'s')+' · 2 min'});
  return mo};
missionCard=function(T){
  const mo=missionOf(T),g=gramFor(T),cur=mo.steps.findIndex(s=>!s.done),wk=weekIdx(T)+1,soon=T<S.ielts.start;
  const pos=[[8,82],[30,40],[52,72],[73,34],[92,70]];
  const nodes=mo.steps.map((s,i)=>`<button class="node ${s.done?'done':i===cur?'cur':''}" style="left:${pos[i][0]}%;top:${pos[i][1]}%" data-a="mStep" data-k="${s.k}"><b>${s.done?'✓':i===cur?'▶':s.ic}</b><span>${esc(s.n)}</span><small>${esc(s.sub)}</small></button>`).join('');
  const doneN=mo.steps.filter(s=>s.done).length,P=pos.map(p=>[p[0]*3.3,p[1]*1.5]);
  const path=P.map((p,i)=>(i?'L':'M')+p[0].toFixed(0)+' '+p[1].toFixed(0)).join(' '),lit=P.slice(0,Math.max(0,doneN)).map((p,i)=>(i?'L':'M')+p[0].toFixed(0)+' '+p[1].toFixed(0)).join(' ');
  return `<div class="mission">
    <div class="m-stars"></div><div class="hk">✦ ${soon?'Starts Monday '+fmtShort(S.ielts.start):'This week\'s mission · week '+wk+' of '+S.ielts.topics.length}</div>
    <div class="m-title">${esc(topicFor(T))} × ${esc(g.n)}</div>
    <div class="hs">${doneN} of 5 done · one topic deep, one C1–C2 structure, a card a day</div>
    <div class="map"><svg viewBox="0 0 330 150" preserveAspectRatio="none"><path d="${path}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-dasharray="6 6"/>${doneN>=2?`<path d="${lit}" fill="none" stroke="#34C759" stroke-width="4" stroke-linecap="round" pathLength="1" class="draw"/>`:''}</svg>${nodes}</div>
    <button class="gex" data-a="open" data-p="grammar">${esc(g.ex)}<span>Open lesson ›</span></button>
  </div>`;
};
const _stepSheet=stepSheet;
stepSheet=function(k){if(k==='daily')return dailySheet();if(k==='articles')return push('articles');if(k==='essay')return push('writing');return _stepSheet(k)};

/* ---------- articles + videos (Education, 2 samples each; real, checked 7 Dec) ---------- */
const ARTS={Education:[
 {id:'ed1',src:'Aeon',title:'Can school today teach anything more than how to pass exams?',by:'John Taylor, director of Learning, Teaching and Innovation, Cranleigh School',date:'6 Oct 2016',min:13,url:'https://aeon.co/essays/can-school-today-teach-anything-more-than-how-to-pass-exams',
  q:'Excellent. A long, carefully argued essay by an experienced teacher; edited by a philosopher (Nigel Warburton). Very rich, natural C2 vocabulary; free to read. Opinion, but backed with research and named thinkers (Nussbaum, Popper).',
  sum:['Taylor starts with an ideal class: a circle of students debating an open question. Then he compares it with the normal lesson, built around exam syllabuses and model answers.','His main claim: a “teach to the test” culture produces passive students who are not curious, and he supports it with a survey of university staff.','He sees education as a philosophical process: the teacher is a Socratic guide, and long projects build persistence and reflection.','He concedes that students first need knowledge, so independence has to be handed over step by step, like learning to drive.','He ends by arguing that teaching students to think does not harm exam results, citing research on Socratic dialogue with disadvantaged pupils.'],
  words:[['serried ranks','closely packed rows (of desks, people)'],['suffused with','completely filled with (a quality)'],['in withering terms','in very harshly critical words'],['desiccated','dry and lifeless (of ideas, an approach)'],['stultifying','so dull that it stops you thinking'],['extrinsically motivated','driven by outside rewards (marks), not interest'],['a laudable goal','an aim that deserves praise'],['a naïve conception','a simple, uncritical idea of something'],['enshrined in','formally kept as a principle in'],['demagogic rhetoric','speech that manipulates people\'s emotions'],['etiolated','weak and pale (figurative: minds)'],['mildly paradoxical','slightly contradictory, surprisingly']],
  gram:[['Far from being open spaces for free enquiry','“Far from + V-ing” = concession/contrast (C2)'],['The best thing that could happen in schools is…','Wh/pseudo-cleft: puts the key idea at the end'],['students need to be taught to be independent','Passive infinitive “need to be taught”']],
  qs:['What does Taylor mean by “teaching to the test”, and what effect does he say it has?','Why does he compare independent learning to learning to drive?','Do you agree that exams make students less curious? Give one example from your own teaching.']},
 {id:'ed2',src:'The India Forum',title:'Rote Learning and the Destruction of Creativity',by:'Anurag Mehra, teaches engineering and policy at IIT Bombay',date:'8 Mar 2022',min:13,url:'https://www.theindiaforum.in/article/rote-learning-school-snuffs-out-creativity',
  q:'Good. Independent journal; the author is an IIT Bombay professor. Strong academic vocabulary, very close to IELTS Task 2 ideas (memorisation, exams, coaching, EdTech). A little dense in places. Free to read.',
  sum:['Mehra argues that Indian schools value memorising facts and finishing huge syllabuses, so pupils learn to score, not to understand.','Exams reward recalling known patterns and keywords, which punishes creative answers that would show real thinking.','Inflated marks, a large coaching industry and too few teachers keep this system alive.','The real solutions, he says, are money, more teachers, better buildings and reformed exams, not the digital tools being promoted.','Without these, EdTech and small policy changes only create an illusion of progress.'],
  words:[['regurgitation','repeating information without understanding it'],['engender','to cause or produce (a feeling, a result)'],['an impediment to','an obstacle to'],['a hindrance','something that slows progress'],['the antithesis of','the direct opposite of'],['illusory','seeming real but false'],['obsequious','too eager to please or obey'],['sycophancy','flattering powerful people to gain something'],['eulogisation','excessive, uncritical praise'],['dilapidation','a state of disrepair (buildings)'],['folklore','popular beliefs that may not be true'],['a cliché','an idea used so often it means little']],
  gram:[['It was only because Albert Einstein understood…','It-cleft with “only because”'],['Given the scarcity of jobs and higher education opportunities','“Given + noun” = participle-style clause of reason'],['the evolution of syllabi seems to have happened','Hedging: seems to have + V3']],
  qs:['According to Mehra, why do exams kill creativity?','Why does he doubt that EdTech will fix the problem?','Which of his solutions would help schools in Uzbekistan most, and why?']}]};
const VIDS={Education:[
 {id:'v1',src:'TED · 19 min',title:'Do schools kill creativity? — Sir Ken Robinson',url:'https://www.ted.com/talks/sir_ken_robinson_do_schools_kill_creativity',q:'The most-watched TED talk ever. Funny, natural British speech; perfect model for Speaking fluency and for Task 2 ideas on creativity and exams. Transcript on the page.',task:'Watch with English subtitles. Write down 5 phrases he uses to tell a story, then use 2 in today\'s speaking answer.'},
 {id:'v2',src:'BBC Learning English · 6 min',title:'6 Minute English: Which country has the best schools?',url:'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english',q:'Short, clear podcast with a transcript and worksheet. Easy level for you, but useful for natural chunks on comparing education systems.',task:'Listen once without the transcript. Note the 6 key words, then check with the transcript.'}]};
const artTopic=()=>ARTS[topicFor(today())]?topicFor(today()):'Education';
function readState(){if(!S.reads)S.reads={};return S.reads}
PAGES.articles=()=>{
  const top=artTopic(),T=today(),mo=missionOf(T),R=readState();
  let h=navBar(backBtn('Today'))+`<div class="lt">Read & watch</div><div class="lsub">${esc(top)} · ${mo.m.articles} of 2 read this week</div>`;
  h+=`<div class="hdr">Articles · checked one by one</div><div class="group d-list">${ARTS[top].map(a=>`<div class="cell tap" data-a="open" data-p="article" data-id="${a.id}"><div class="c">${pic('📰','tl','s')}<div class="tx">${esc(a.title)}<small>${esc(a.src)} · ${a.min} min${R[a.id]?' · read ✓':''}</small></div>${chev}</div></div>`).join('')}</div>`;
  h+=`<div class="hdr">Videos & podcasts</div><div class="group d-list">${VIDS[top].map(v=>`<div class="cell"><div class="c">${pic('🎬','pu','s')}<div class="tx">${esc(v.title)}<small>${esc(v.src)} · ${esc(v.q)}</small><small style="color:var(--acc)">Task: ${esc(v.task)}</small></div><a class="pill t" href="${v.url}" target="_blank" rel="noopener">Open</a></div></div>`).join('')}</div>`;
  h+=`<div class="foot">Sample: 2 articles + 2 videos. After your OK every topic gets 5+ articles and 5+ videos, ready before its week.</div>`;
  return h;
};
PAGES.article=(id)=>{
  const a=Object.values(ARTS).flat().find(x=>x.id===id),R=readState(),have=new Set(S.ielts.words.map(w=>w.w.toLowerCase()));
  let h=navBar(backBtn('Back'),`<a class="pill t" href="${a.url}" target="_blank" rel="noopener" style="margin-right:6px">Open article</a>`)+`<div class="lt" style="font-size:26px;line-height:1.15">${esc(a.title)}</div><div class="lsub">${esc(a.src)} · ${esc(a.date)} · ${a.min} min read</div>`;
  h+=`<div class="card"><div class="d-ct">${pic('✅','gr')}<div>Why I chose it<small>${esc(a.by)}</small></div></div><div class="note" style="margin-top:8px">${esc(a.q)}</div></div>`;
  h+=`<div class="card"><div class="d-ct">${pic('🧭','ind')}<div>My summary<small>Read this first, then the article</small></div></div>${a.sum.map((x,i)=>`<p class="note"><b>${i+1}.</b> ${esc(x)}</p>`).join('')}</div>`;
  h+=`<div class="hdr">Key words · tap to add to flashcards</div><div class="group">${a.words.map(([w,m])=>`<div class="cell tap" data-a="artWord" data-w="${esc(w)}" data-m="${esc(m)}"><div class="c"><div class="tx"><b>${esc(w)}</b><small>${esc(m)}</small></div><span class="r">${have.has(w.toLowerCase())?'✓ added':'+ card'}</span></div></div>`).join('')}</div>`;
  h+=`<div class="hdr">Grammar spotted in it</div>${a.gram.map(([s,n])=>`<div class="card"><p class="note" style="margin:0"><mark class="hl">${esc(s)}</mark></p><div class="note" style="margin-top:6px">${esc(n)}</div></div>`).join('')}`;
  h+=`<div class="hdr">Think & answer · out loud or in writing</div><div class="group">${a.qs.map((q,i)=>`<div class="cell"><div class="c"><div class="tx">${i+1}. ${esc(q)}</div></div></div>`).join('')}</div>`;
  h+=`<button class="d-big ${R[a.id]?'on':''}" data-a="artRead" data-id="${a.id}">${R[a.id]?'✓ Read':'I read it · count for the mission'}</button>`;
  h+=`<div class="foot">The full text stays on the publisher's site (copyright). Opens in Chrome.</div>`;
  return h;
};

/* ---------- AI: the learner memory that keeps growing ---------- */
function aiState(){if(!S.ai)S.ai={mem:[],checks:[]};return S.ai}
function profile(){
  const T=today(),log=S.bandLog.slice().sort((a,b)=>a.date<b.date?-1:1).slice(-6);
  return {today:T,topic:topicFor(T),grammar:gramFor(T).n,bandNow:S.ielts.now,goal:S.ielts.goal,bandLine:log.map(e=>({d:e.date,L:e.L,R:e.R,W:e.W,S:e.S})),
    exam:S.ielts.exam,streak:streakAll(),wordsKnown:S.wordLog.reduce((a,w)=>a+w.n,0),grammarDone:gramState().done.map(i=>GRAM[i].n),
    focusMinToday:focusMins(T),focusMinWeek:[0,1,2,3,4,5,6].reduce((a,i)=>a+focusMins(addDays(T,-i)),0),
    deadlines:S.deadlines.filter(d=>d.due>=T).map(d=>({name:d.name,due:d.due})),lastChecks:aiState().checks.slice(-5).map(c=>({kind:c.kind,date:c.date,band:c.band}))};
}
function learn(items){
  const A=aiState();(items||[]).forEach(x=>{if(!x||!x.t)return;const t=String(x.t).slice(0,100),key=t.toLowerCase().slice(0,40);
    const old=A.mem.find(m=>m.t.toLowerCase().slice(0,40)===key);if(old){old.n++;old.at=today()}else A.mem.unshift({k:x.k||'habit',t,n:1,at:today()})});
  A.mem.sort((a,b)=>b.n-a.n||(a.at<b.at?1:-1));A.mem=A.mem.slice(0,60);save();
}
async function askAI(job,body){
  const A=aiState();
  try{const r=await fetch(AI_URL+job,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...body,profile:profile(),mem:A.mem.slice(0,40)})});
    const j=await r.json().catch(()=>({error:'ai'}));if(j.error)return j;learn(j.learned);return j}
  catch(e){return {error:'offline'}}
}
const aiErr=j=>j.error==='rest'?'AI rests until tomorrow. Today\'s free checks are used up.':j.error==='offline'?'No internet right now.':j.error==='short'?'Write at least 30 words first.':'AI is not connected yet (it switches on with the release).';
PAGES.aimem=()=>{const A=aiState();return navBar(backBtn('Coach'))+`<div class="lt">What the coach knows</div><div class="lsub">${A.mem.length} things learned from your checks and chats</div>`+
  (A.mem.length?`<div class="group">${A.mem.map(m=>`<div class="cell"><div class="c"><div class="tx">${esc(m.t)}<small>${esc(m.k)} · seen ${m.n}× · last ${fmtShort(m.at)}</small></div></div></div>`).join('')}</div>`:`<div class="empty">Empty for now. Every speaking check, essay check and chat adds what the coach notices: repeated mistakes, what you already do well, your habits. Each next check uses all of it.</div>`)};

/* ---------- speaking: 2 sample questions + AI check ---------- */
const SPQ=[{p:'Part 2',q:'Describe a teacher who had a strong influence on you.',b:['who this teacher was','what subject they taught','what they did that was special','and explain why they influenced you so much'],tip:'Try once: “Never have I met…” or “Not only did she…, but…”'},
 {p:'Part 3',q:'Some people say exams are the fairest way to judge students. To what extent do you agree?',b:['give your view in the first sentence','one reason + a real example','admit the other side (Much as… / Admittedly…)','finish with a short conclusion'],tip:'Aim for 45–60 seconds. Use one inversion and one concession.'}];
let spI=0,spRec=null;
PAGES.speakai=()=>{const s=SPQ[spI],A=aiState(),last=A.checks.filter(c=>c.kind==='speak'&&c.q===s.q).slice(-1)[0];
  let h=navBar(backBtn('Back'),`<button data-a="spNext">Next ›</button>`)+`<div class="lt" style="font-size:28px">Speaking ${esc(s.p)}</div><div class="lsub">${esc(topicFor(today()))} · sample ${spI+1} of ${SPQ.length}</div>`;
  h+=`<div class="cue" style="margin-top:12px"><b>${esc(s.q)}</b><ul>${s.b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="note" style="margin-top:6px">${esc(s.tip)}</div></div>`;
  h+=`<button class="d-big" id="spBtn" data-a="spRec">${spRec?'■ Stop and check':'● Record my answer'}</button><div class="foot" id="spSt">${spRec?'Recording…':'1 min to think, then up to 2 min. The recording stays on your phone; only the check is sent to the AI.'}</div>`;
  if(last)h+=spResult(last.r);
  return h};
function spResult(r){return `<div class="card"><div class="d-ct">${pic('🎯','ind')}<div>Band ${esc(String(r.band))}<small>Fluency ${r.crit.fc} · Vocabulary ${r.crit.lr} · Grammar ${r.crit.gra} · Pronunciation ${r.crit.p}</small></div></div></div>
  <div class="card"><div class="d-ct">${pic('📝','gy')}<div>What you said</div></div><div class="note" style="margin-top:8px">${esc(r.transcript)}</div></div>
  <div class="card"><div class="d-ct">${pic('⭐','yl')}<div>Band 8 version</div></div><div class="note" style="margin-top:8px">${esc(r.band8)}</div></div>
  <div class="card"><div class="d-ct">${pic('🛠️','or')}<div>3 fixes for next time</div></div>${(r.fixes||[]).map((x,i)=>`<p class="note"><b>${i+1}.</b> ${esc(x)}</p>`).join('')}</div>
  ${(r.mistakes||[]).length?`<div class="hdr">Mistakes · added to your list</div><div class="group">${r.mistakes.map(m=>`<div class="cell"><div class="c"><div class="tx"><s>${esc(m.from)}</s> → <b>${esc(m.to)}</b><small>${esc(m.why)}</small></div></div></div>`).join('')}</div>`:''}`}
async function spToggle(){
  if(spRec){spRec.stop();return}
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast('Microphone is blocked');return}
  const mr=new MediaRecorder(stream),ch=[],t0=Date.now();spRec=mr;refresh();
  mr.ondataavailable=e=>ch.push(e.data);
  mr.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());spRec=null;const blob=new Blob(ch,{type:mr.mimeType||'audio/webm'}),dur=(Date.now()-t0)/1000,s=SPQ[spI],T=today();
    await fput({id:uid(),owner:'speak:'+topicFor(T),name:s.q,type:blob.type,blob,date:Date.now(),dur});
    if(dur>=60){const l=S.minLog[T]||(S.minLog[T]={});l.speak=true;save()}
    refresh();const st=$('#spSt');if(st)st.textContent='Checking… (10–20 seconds)';
    const b64=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result).split(',')[1]);fr.readAsDataURL(blob)});
    const r=await askAI('speak',{audio:b64,mime:blob.type,question:s.q,topic:topicFor(T)});
    if(r.error){const st2=$('#spSt');if(st2)st2.textContent=aiErr(r)+' Your recording is saved.';return}
    aiState().checks.push({kind:'speak',date:T,q:s.q,band:r.band,r});(r.mistakes||[]).forEach(m=>S.ielts.mistakes.unshift({id:uid(),date:T,bad:m.from,good:m.to+" ("+m.why+")",from:'speaking'}));save();refresh()};
  mr.start();
}

/* ---------- writing: in-app essay page + AI check ---------- */
let wrTimer=null;
PAGES.writing=()=>{
  const T=today(),top=topicFor(T),g=gramFor(T),q=(WQ[top]||WQ.Education)[0],W=S.essay||(S.essay={q,text:'',start:0}),A=aiState(),last=A.checks.filter(c=>c.kind==='write').slice(-1)[0];
  const n=W.text.trim()?W.text.trim().split(/\s+/).length:0;
  let h=navBar(backBtn('Back'),`<button data-a="wrCheck">Check</button>`)+`<div class="lt" style="font-size:28px">Writing Task 2</div><div class="lsub">${esc(top)} · use ${esc(g.n)} twice</div>`;
  h+=`<div class="cue" style="margin-top:12px"><b>${esc(W.q)}</b></div>`;
  h+=`<div class="wr-bar"><span id="wrN">${n} words</span><span id="wrT">${W.start?'':'40:00'}</span><button class="pill t" data-a="wrStart">${W.start?'Restart timer':'Start 40 min'}</button></div>`;
  h+=`<textarea id="wrTx" class="wr-tx" placeholder="Write your essay here. It saves as you type.">${esc(W.text)}</textarea>`;
  h+=`<button class="d-big" data-a="wrCheck">Check with AI · band per criterion</button><div class="foot" id="wrSt">On a laptop: open the same link in Chrome. The check marks every mistake and gives many synonyms.</div>`;
  if(last)h+=wrResult(last.r);
  return {html:h,after:el=>{const tx=$('#wrTx',el);tx.oninput=()=>{W.text=tx.value;const c=tx.value.trim()?tx.value.trim().split(/\s+/).length:0;$('#wrN',el).textContent=c+' words';save()};wrTick()}};
};
function wrTick(){clearInterval(wrTimer);const W=S.essay;if(!W||!W.start)return;const f=()=>{const e=$('#wrT');if(!e){clearInterval(wrTimer);return}const left=Math.max(0,40*60-Math.round((Date.now()-W.start)/1000));e.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');e.classList.toggle('red',left<300)};f();wrTimer=setInterval(f,1000)}
function wrResult(r){const C=r.crit||{},nm={tr:'Task response',cc:'Coherence',lr:'Vocabulary',gra:'Grammar'};
  return `<div class="card"><div class="d-ct">${pic('🎯','ind')}<div>Band ${esc(String(r.band))}<small>${Object.keys(nm).map(k=>nm[k]+' '+((C[k]||{}).band||'–')).join(' · ')}</small></div></div>${Object.keys(nm).map(k=>C[k]?`<p class="note"><b>${nm[k]}:</b> ${esc(C[k].why)}</p>`:'').join('')}</div>
  ${(r.marked||[]).length?`<div class="hdr">Marked · ${r.marked.length} things to fix</div><div class="group">${r.marked.map(m=>`<div class="cell"><div class="c"><div class="tx"><s>${esc(m.from)}</s> → <b>${esc(m.to)}</b><small>${esc(m.kind)} · ${esc(m.why)}</small></div></div></div>`).join('')}</div>`:''}
  ${(r.synonyms||[]).length?`<div class="hdr">Synonyms · say it more precisely</div><div class="group">${r.synonyms.map(s=>`<div class="cell"><div class="c"><div class="tx"><b>${esc(s.word)}</b><small>${(s.alts||[]).map(esc).join(' · ')}</small></div></div></div>`).join('')}</div>`:''}
  ${r.better?`<div class="card"><div class="d-ct">${pic('⭐','yl')}<div>Your weakest paragraph at Band 8</div></div><div class="note" style="margin-top:8px">${esc(r.better)}</div></div>`:''}`}
async function wrCheck(){const W=S.essay;if(!W)return;const st=$('#wrSt');if(st)st.textContent='Checking… (up to 30 seconds)';
  const r=await askAI('write',{text:W.text,question:W.q,task:'Task 2'});
  if(r.error){const s2=$('#wrSt');if(s2)s2.textContent=aiErr(r);return}
  const T=today();aiState().checks.push({kind:'write',date:T,band:r.band,r});(r.marked||[]).filter(m=>m.kind==='grammar'||m.kind==='word').forEach(m=>S.ielts.mistakes.unshift({id:uid(),date:T,bad:m.from,good:m.to+" ("+m.why+")",from:'essay'}));
  const mo=missionOf(T);mo.m.essay=true;save();refresh();checkMissionDone(T)}

/* ---------- coach chat with AI (rules answer when AI is off) ---------- */
async function coachAsk(q){
  S.chat.push({who:'me',text:q},{who:'co',text:'…'});save();refresh();
  const msgs=S.chat.slice(-12,-1).map(m=>({r:m.who==='me'?'u':'a',t:m.text}));
  const r=await askAI('coach',{msgs});const last=S.chat[S.chat.length-1];
  if(r.error)last.text=coachAnswer(q)+(r.error==='rest'?' (AI rests until tomorrow.)':'');
  else{last.text=r.reply;if(r.suggest&&r.suggest.title)last.sug=r.suggest}
  if(S.chat.length>40)S.chat=S.chat.slice(-40);save();refresh();
}
const _coach=PAGES.coach;
PAGES.coach=()=>{let h=_coach();const A=aiState(),T=today();
  const top=`<div class="co-hero"><div class="co-av">✦</div><div class="co-bub"><b>${esc(coachLine(T).t)}</b><small>I remember ${A.mem.length} thing${A.mem.length===1?'':'s'} about you · <u data-a="open" data-p="aimem">see them</u></small></div></div>`;
  h=h.replace(/<div class="coach big">[\s\S]*?<\/div><\/div>/,()=>top);
  const sug=(S.chat||[]).slice(-6).filter(m=>m.sug&&!m.sugDone);
  if(sug.length)h=h.replace('<div class="chips" style="padding-top:0">',sug.map(m=>`<div class="plan"><div class="tx">Coach suggests<small>${esc(m.sug.title)} · ${m.sug.min||20} min · ${esc(m.sug.day||'today')}</small></div><button class="pill" data-a="sugOk" data-i="${S.chat.indexOf(m)}">Approve</button></div>`).join('')+'<div class="chips" style="padding-top:0">');
  return h};

/* ---------- 2 top widget samples: Tracks band gauge, Plan heat strip ---------- */
function gauge(v,goal){const a=x=>Math.PI*(1-(Math.min(9,Math.max(4,x))-4)/5),pt=(x,r)=>[110+r*Math.cos(a(x)),110-r*Math.sin(a(x))];const [x1,y1]=pt(v,86),[gx,gy]=pt(goal,86);
  return `<svg viewBox="0 0 220 124" class="gauge"><path d="M24 110 A86 86 0 0 1 196 110" fill="none" stroke="var(--fill,#E5E5EA)" stroke-width="16" stroke-linecap="round"/><path d="M24 110 A86 86 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="#5856D6" stroke-width="16" stroke-linecap="round" pathLength="1" class="draw"/><circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="6" fill="#34C759" stroke="#fff" stroke-width="2"/><text x="110" y="98" text-anchor="middle" font-size="34" font-weight="800" fill="currentColor">${v.toFixed(1)}</text><text x="110" y="118" text-anchor="middle" font-size="11" fill="#8E8E93">goal ${goal.toFixed(1)}</text></svg>`}
const _tracks=PAGES.tracks;
PAGES.tracks=()=>{const r=_tracks(),h=r.html||r,log=S.bandLog.slice().sort((a,b)=>a.date<b.date?-1:1),est=log.length?ovr(log[log.length-1]):overall(S.ielts.now);
  const w=`<div class="card wow" data-a="open" data-p="ielts">${gauge(est,overall(S.ielts.goal))}<div class="note" style="text-align:center">Band estimate · ${(overall(S.ielts.goal)-est).toFixed(1)} to go · <u>tap for the line</u></div></div>`;
  const out=h.replace(/(<div class="lt">[^<]*<\/div>(?:<div class="lsub">[^<]*<\/div>)?)/,'$1'+w);return r.html?{...r,html:out}:out};
const _plan=PAGES.plan;
PAGES.plan=()=>{const h=_plan(),T=today(),days=[];for(let i=27;i>=0;i--)days.push(addDays(T,-i));
  const lv=d=>{const m=focusMins(d);return m>=90?4:m>=60?3:m>=30?2:m>0||showedUp(d)?1:0};
  const w=`<div class="card wow"><div class="d-ct">${pic('🔥','or','s')}<div>Last 4 weeks<small>${days.filter(d=>lv(d)>0).length} of 28 days you showed up</small></div></div><div class="heat4">${days.map(d=>`<i class="l${lv(d)} ${d===T?'t':''}" title="${d}"></i>`).join('')}</div><div class="heatk"><span>less</span><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>90+ min</span></div></div>`;
  return h.replace('<div class="strip"',w+'<div class="strip"')};

/* ---------- practice test + jumpinto score ---------- */
function testSheet(){
  sheet(`<div class="bar"><button data-x>Close</button><b>Practice test</b><span style="width:44px"></span></div>
   <div class="foot" style="padding-top:0">Do a full practice test (you choose the Cambridge book), or a quick one on jumpinto. Then type your scores: the band line on Today and IELTS updates.</div>
   <div class="cbtn"><a class="pill t" href="https://www.jumpinto.com/ielts/practice" target="_blank" rel="noopener">Open jumpinto</a></div>
   <div class="group" style="margin-top:10px">${['L','R','W','S'].map(k=>`<div class="cell"><div class="c"><div class="tx">${SK[k]}</div><input class="inp" style="max-width:80px;text-align:right" inputmode="decimal" id="ts${k}" placeholder="${S.ielts.now[k]}"></div></div>`).join('')}</div>
   <div class="cbtn"><button class="pill" id="tsOk">Save scores</button></div>`,sh=>{
    $('[data-x]',sh).onclick=back;$('#tsOk',sh).onclick=()=>{const e={date:today()};let ok=false;['L','R','W','S'].forEach(k=>{const v=parseFloat($('#ts'+k,sh).value);e[k]=v>=1&&v<=9?Math.round(v*2)/2:S.ielts.now[k];if(v)ok=true});
      if(!ok){toast('Type at least one score');return}S.bandLog.push(e);['L','R','W','S'].forEach(k=>S.ielts.now[k]=e[k]);save();back();refresh();reward('📈','Scores saved','Band estimate '+ovr(e).toFixed(1))}});
}

/* ---------- SAMPLES page: everything to review in one place ---------- */
PAGES.samples=()=>{const T=today(),g=gramFor(T);
  const row=(e,c,t,s,a,p,id)=>`<div class="cell tap" data-a="${a}" ${p?`data-p="${p}"`:''} ${id!=null?`data-id="${id}"`:''}><div class="c">${pic(e,c,'s')}<div class="tx">${esc(t)}<small>${esc(s)}</small></div>${chev}</div></div>`;
  return navBar(backBtn('Today'))+`<div class="lt">Samples</div><div class="lsub">1–2 of everything · look, then tell me what to change</div>
   <div class="hdr">Grammar lessons (all 27 are written)</div><div class="group d-list">${row('📐','ind','Inversion','Week 1 · Education','open','grammar',0)}${row('📐','ind','Cleft sentences','Week 2 · Crime and justice','open','grammar',1)}${row('🗺️','tl','Grammar map','27 squares now (3 new: punctuation, C2 collocations and idioms, discourse markers)','open','gmap')}</div>
   <div class="hdr">Daily grammar card (new 5th mission step)</div><div class="group d-list">${row('🗂️','gr','Today\'s card','Russian-speaker traps, basics, phrasal verbs, idioms · repeats 1/3/7/21 days','smpDaily')}</div>
   <div class="hdr">Articles & videos</div><div class="group d-list">${row('📰','tl','Aeon · exams vs thinking','Reader: summary, 12 words, grammar spotted, questions','open','article','ed1')}${row('📰','tl','The India Forum · rote learning','Same format','open','article','ed2')}${row('🎬','pu','All of Education · 2 articles + 2 videos','TED Ken Robinson, BBC 6 Minute English','open','articles')}</div>
   <div class="hdr">Speaking & writing (AI checks)</div><div class="group d-list">${row('🎙️','pk','Speaking Part 2 + Part 3','Record → transcript, band, Band 8 version, 3 fixes, mistakes','open','speakai')}${row('✍️','ind','Writing Task 2 page','Timer, word count → band per criterion, marked essay, many synonyms','open','writing')}</div>
   <div class="hdr">Coach</div><div class="group d-list">${row('✦','ind','Coach chat with memory','Knows your numbers, suggests → you approve, remembers your mistakes','tab',null)}${row('🧠','gr','What the coach knows','Grows with every check and chat','open','aimem')}</div>
   <div class="hdr">Top widgets (2 samples)</div><div class="group d-list">${row('🧭','ind','Tracks · band gauge','','tab',null)}${row('🔥','or','Plan · 4-week heat strip','','tab',null)}</div>
   <div class="hdr">Tests</div><div class="group d-list">${row('🎓','rd','Practice test + jumpinto score','You pick the Cambridge test; scores feed the band line','smpTest')}</div>
   <div class="foot">This week's structure: ${esc(g.n)}. After your feedback: the rest of the articles/videos for every topic, 40+ Gemini 3D icons, release on your phone.</div>`;
};
/* fix tab rows on the samples page (data-t per row) */
const _samples=PAGES.samples;PAGES.samples=()=>{let h=_samples();let n=0;const tabs=['coach','tracks','plan'];return h.replace(/data-a="tab" /g,()=>`data-a="tab" data-t="${tabs[n++]}" `)};

Object.assign(ACT,{
  artWord:b=>{const w=b.dataset.w;if(S.ielts.words.some(x=>x.w.toLowerCase()===w.toLowerCase())){toast('Already in your cards');return}S.ielts.words.unshift({id:uid(),topic:artTopic(),w,m:b.dataset.m,box:0,due:today()});save();refresh();toast('Added to flashcards')},
  artRead:b=>{const R=readState(),T=today(),mo=missionOf(T);R[b.dataset.id]=!R[b.dataset.id];mo.m.articles=Math.max(0,Math.min(2,mo.m.articles+(R[b.dataset.id]?1:-1)));if(R[b.dataset.id]){const l=S.minLog[T]||(S.minLog[T]={});l.read=true}save();refresh();if(R[b.dataset.id])checkMissionDone(T)},
  spRec:()=>spToggle(),spNext:()=>{spI=(spI+1)%SPQ.length;refresh()},
  wrStart:()=>{S.essay.start=Date.now();save();wrTick();toast('40 minutes · go')},wrCheck:()=>wrCheck(),
  ask:b=>{const inp=$('#askin');const q=b.dataset.q||(inp&&inp.value.trim());if(!q)return;coachAsk(q)},
  sugOk:b=>{const m=S.chat[+b.dataset.i];if(!m||!m.sug)return;const d=m.sug.day==='tomorrow'?addDays(today(),1):today();S.tasks.push({id:uid(),title:m.sug.title,date:d,part:'any',mins:+m.sug.min||20,track:'ielts'});m.sugDone=true;save();refresh();toast('Added to '+(m.sug.day||'today'))},
  smpDaily:()=>dailySheet(),smpTest:()=>testSheet(),
});
mountRoot('today');
