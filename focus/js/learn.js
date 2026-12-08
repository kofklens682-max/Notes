/* Focus 2.1 — Learn (5th review, 8 Dec, his pick A). ONLY the current topic: a juicy topic card (progress ring + the NEXT
   step inside it) and the 7 steps as white glass tiles in their fixed order (picture icon, tick when done, NEXT pill).
   Other topics live on the Plan tab only, so Learn and Plan never point at each other.
   Step pages (all follow his Reading pattern): colored header card (picture icon, what is inside, a ring of what he has
   opened) → Files first with a Teacher-style Share all → the step's blocks → More → a big green "Mark … done".
   Mark done = a tick + confetti, then back to Learn with the next step lit. No flashcards: he writes in his copybook. */
'use strict';

/* ---------- AI (free Gemini through the worker; key never in the app) ---------- */
const AI_URL='https://notes-ai.kofklens682.workers.dev/focus/';
function aiProfile(){
  const tp=curTopic(),i=weekNo(),C=CONTENT[tp.id]||{},nx=nextStep();
  return {topic:tp.name,topicNo:i+1,nextStep:nx&&nx.step.name,grammar:gramOfTopic(i).map(g=>g.n),
    targetWords:[...(C.words||[]).flatMap(w=>w.items.map(x=>x[0])),...(C.colS||[]).map(c=>c[0]),...(C.colW||[]).map(c=>c[0]),...(C.phrasal||[]).map(c=>c[0])].slice(0,80),
    exams:S.exams.filter(e=>e.date>=today()).map(e=>e.name+' '+e.date),goal:goalBand()};
}
async function ai(job,body){
  const mem=S.ai.mem.slice().sort((a,b)=>(b.n||1)-(a.n||1)).slice(0,40);
  const r=await fetch(AI_URL+job,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...body,profile:aiProfile(),mem})});
  const j=await r.json().catch(()=>({error:'bad'}));
  if(!r.ok||j.error){const e=new Error(j.error==='rest'?'The AI rests until tomorrow (free limit).':j.error==='short'?'Write at least 30 words first.':j.error==='busy'?'The AI is busy. Try again in a minute.':'The AI could not answer. Try again.');e.code=r.status===404?'missing':j.error;throw e}
  (j.learned||[]).forEach(l=>{if(!l||!l.t)return;const o=S.ai.mem.find(m=>m.t.toLowerCase()===l.t.toLowerCase());if(o){o.n=(o.n||1)+1;o.at=today()}else S.ai.mem.push({k:l.k||'habit',t:l.t,n:1,at:today()})});
  save();return j;
}
const tC=tp=>CONTENT[tp.id]||null;
const learnTopic=()=>curTopic();
function speakWord(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.95;speechSynthesis.speak(u)}catch(e){}}
const sec=(t,sub,body)=>`<div class="hdr">${esc(t)}${sub?`<span class="hs">${esc(sub)}</span>`:''}</div>${body}`;

/* ---------- the Learn tab ---------- */
let LHL=null; // the step to light up when Learn opens after "Mark done"
PAGES.learn=()=>{
  const ids=topicIds();
  if(courseDone())return `${topBar('Learn','All '+ids.length+' topics done')}
    <div class="jc jtopic" style="--c:#34C759"><div class="jk"><span>${ico('trophy')} Course complete</span></div><h2>You finished every topic</h2><p class="jp">Open the Plan to look back at any of them.</p></div>`;
  const {tp,i,step}=nextStep(),n=stepsDone(tp.id),hl=LHL;LHL=null;
  return `${topBar('Learn','Topic '+(i+1)+' of '+ids.length)}
    <div class="jc jtopic" style="--c:${hexOf(tp.color)}">
      <div class="jt"><div><div class="jk"><span>Current topic · step ${n+1} of 7</span></div><h2>${esc(tp.name)}</h2></div>${jring(n/7,n+'/7',50)}</div>
      <div class="jin ${hl===step.k?'hl':''}" data-a="open" data-p="step" data-id="${step.k}|${tp.id}"><span class="jw">${pic(step.k)}</span><div class="jx"><small>Next step</small><b>${esc(step.name)}</b><span>${esc(stepInside(tp,step.k,i))}</span></div><span class="jgo">${ico('chev')}</span></div></div>
    <div class="hdr">The 7 steps, in order</div>
    <div class="sgrid">${STEPS.map((s,k)=>{const d=stopDone(tp.id,s.k),nx=s.k===step.k;
      return `<div class="st ${k===6?'wide':''} ${nx?'nx':''} ${d?'dn':''} ${hl===s.k?'hl':''}" data-a="open" data-p="step" data-id="${s.k}|${tp.id}">
        <div class="st-t">${pic(s.k)}${d?`<span class="okc">${ico('check')}</span>`:nx?'<span class="nxp">NEXT</span>':`<span class="stn">${k+1}</span>`}</div>
        <div class="st-x"><b>${esc(s.name)}</b><small>${esc(stepInside(tp,s.k,i))}</small></div></div>`}).join('')}</div>`;
};

/* ---------- files ---------- */
const gramSlug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const fileRow=f=>{const pdf=f.kind!=='docx';return `<div class="row frow" data-a="fOpen" data-f="${esc(f.file)}" data-seen="f:${esc(f.file)}"><span class="fic ${pdf?'pdf':'doc'}">${pdf?'PDF':'W'}</span>
  <div class="rc"><div class="tx">${esc(f.title)}<small>${esc(f.sub||'')}</small></div><button class="ib" data-a="fShare" data-f="${esc(f.file)}" data-t="${esc(f.title)}" aria-label="Share">${ico('share')}</button></div></div>`};
const shareAllBtn=(fs,label)=>fs.length>1?`<button class="wpill w" data-a="fShareAll" data-fs="${esc(fs.map(f=>f.file).join('|'))}">${ico('share')} ${esc(label||'Share all '+fs.length+' files')}</button>`:'';
const filesBlock=(fs,label)=>fs.length?`<div class="hdr">Files</div><div class="g list">${fs.map(fileRow).join('')}</div>${shareAllBtn(fs,label)}`:'';
function fileCard(f){return `<div class="g list">${fileRow(f)}</div>`}
ACT.fOpen=b=>{window.open(b.dataset.f,'_blank','noopener')};
const blobFile=async u=>{const bl=await (await fetch(u)).blob(),name=u.split('/').pop();return new File([bl],name,{type:bl.type||(name.endsWith('.pdf')?'application/pdf':name.endsWith('.jpg')?'image/jpeg':'application/vnd.openxmlformats-officedocument.wordprocessingml.document')})};
ACT.fShare=async b=>{try{const file=await blobFile(b.dataset.f);
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:b.dataset.t});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.appendChild(a);a.click();a.remove();toast('Saved to Downloads')}
  catch(e){if(e.name!=='AbortError')toast('Could not share')}};
ACT.fShareAll=async b=>{const us=b.dataset.fs.split('|');
  try{const files=await Promise.all(us.map(blobFile));
    if(navigator.canShare&&navigator.canShare({files})){await navigator.share({files,title:'Focus files'});return}
    files.forEach(f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove()});toast('Saved to Downloads')}
  catch(e){if(e.name!=='AbortError')toast('Could not share')}};
ACT.shareLink=async b=>{const url=b.dataset.u,title=b.dataset.t||'';
  try{if(navigator.share){await navigator.share({title,url});return}}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);toast('Link copied')}catch(e){toast(url)}};

/* ---------- word cards ---------- */
function hiEx(ex,w){const k=w.split(' ')[0].replace(/[^a-z-]/gi,'').slice(0,Math.max(4,w.split(' ')[0].length-2));if(!k)return esc(ex);
  return esc(ex).replace(new RegExp('\\b('+k+'[a-z-]*'+(w.includes(' ')?'(?: [a-z-]+){0,'+(w.split(' ').length-1)+'}':'')+')','i'),'<em>$1</em>')}
const wcards=(list,tid)=>`<div class="wcards">${list.map(x=>{const syn=x[3]||((typeof SYN!=='undefined'&&SYN[tid||'food'])||{})[x[0]]||[];
  return `<div class="wc2 g" data-a="say" data-t="${esc(x[0])}"><div class="wc-h"><b>${esc(x[0])}</b><span class="ib">${ico('sound')}</span></div>
    <div class="wc-m">${esc(x[1])}</div>${x[2]?`<div class="wc-e">${hiEx(x[2],x[0])}</div>`:''}${syn.length?`<div class="wc-s"><span>Also</span>${syn.map(s=>`<i>${esc(s)}</i>`).join('')}</div>`:''}</div>`}).join('')}</div>`;
const clip1=(inner,n)=>n>1?`<div class="clip">${inner}</div><button class="wpill w showall" data-a="showAll" data-n="${n}"><span>Show all ${n}</span>${ico('down')}</button>`:inner;
ACT.showAll=b=>{const c=b.previousElementSibling;if(!c)return;const on=c.classList.toggle('open');b.classList.toggle('on',on);$('span',b).textContent=on?'Show less':'Show all '+b.dataset.n;buzz(5);
  if(!on){const r=c.getBoundingClientRect();if(r.top<0)c.scrollIntoView({block:'start',behavior:'smooth'})}};

/* ---------- link cards (cover picture with the source's own mark) ---------- */
const BRAND=[[/ted\.com/,'TED','#E62B1E','#B3170C','Talk'],[/bbc\./,'BBC','#1A1A1A','#3A3A3A','Podcast'],[/theconversation/,'The Conversation','#D8352A','#9E1F17','Article'],[/nationalgeographic/,'National Geographic','#FFCE00','#E0A800','Article'],
  [/youtube|youtu\.be/,'YouTube','#FF0000','#B00000','Video'],[/ucdavis/,'UC Davis','#022851','#0B3D7A','Article'],[/t\.me/,'Telegram','#2AABEE','#1E88C7','Post'],[/wikipedia/,'Wikipedia','#3A3A3C','#1C1C1E','Article']];
function brandOf(u){const b=BRAND.find(x=>x[0].test(u||''));if(b)return {name:b[1],c1:b[2],c2:b[3],kind:b[4]};let h='';try{h=new URL(u).hostname.replace(/^www\./,'')}catch(e){}return {name:h||'Link',c1:'#4338FF',c2:'#2A1FD1',kind:'Article'}}
function brandMark(b){
  if(b.name==='TED')return '<span class="bm ted">TED</span>';
  if(b.name==='BBC')return '<span class="bm bbc"><i>B</i><i>B</i><i>C</i></span>';
  if(b.name==='National Geographic')return '<span class="bm ng"><i></i>NATIONAL<br>GEOGRAPHIC</span>';
  if(b.name==='YouTube')return '<span class="bm yt"><i></i>YouTube</span>';
  if(b.name==='Telegram')return `<span class="bm tg">${ico('chev')}</span>`;
  return `<span class="bm txt">${esc(b.name)}</span>`;
}
const artCard=(a,size)=>{const b=brandOf(a.url),yt=(a.url||'').match(/(?:v=|youtu\.be\/)([\w-]{11})/),media=b.kind==='Talk'||b.kind==='Video'||b.kind==='Podcast';
  return `<div class="lc g ${size||''}" data-a="url" data-u="${esc(a.url)}" data-seen="u:${esc(a.url)}"><div class="lc-cov" style="--c1:${b.c1};--c2:${b.c2}">${yt?`<img src="https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg" alt="">`:brandMark(b)}
      <span class="lc-k">${esc(b.kind)}</span><span class="lc-t">${a.min} min</span>${media?`<span class="lc-play">${ico('play')}</span>`:''}</div>
    <div class="lc-x"><small>${esc(a.src||b.name)} · ${a.min} min</small><b>${esc(a.title)}</b>
      ${a.task&&size!=='sm'?`<div class="atask"><span>${media?'Listen for':'Then'}</span>${esc(a.task)}</div>`:a.why&&size!=='sm'?`<div class="lc-w">${esc(a.why)}</div>`:''}</div>
    <button class="ib lc-sh" data-a="shareLink" data-u="${esc(a.url)}" data-t="${esc(a.title)}" aria-label="Share link">${ico('share')}</button></div>`};

/* ---------- writing task cards (W1: the tasks here, "Check" opens the Coach essay check filled in) ---------- */
const T1PLAN=[['line','Line graphs','change over time: trends, peaks, falls'],['bar','Bar charts','compare groups and categories'],['pie','Pie charts','shares of a whole'],
  ['table','Tables','pick the key numbers, group them'],['map','Maps','how a place changed'],['process','Processes','stages in order, passive voice'],['mixed','Mixed charts','two visuals, link them']];
function t1Week(n){const f=T1PLAN[n%T1PLAN.length],r=n>0?T1PLAN[(n-1)%T1PLAN.length]:null;return {f,r}}
const t1Is=(q,k)=>(q.type||'').toLowerCase().includes(k);
function taskCard(t,i,q,tid){const n=i+1,docx=`files/${tid}/write-t${t}-${n}.docx`,pic1=t==='1'?`files/${tid}/t1-${n}.jpg`:'';
  return `<div class="tcard g"><div class="tc-k"><span class="${t==='1'?'k1':'k2'}">Task ${t}</span><span>${t==='1'?'20 min · 150+ words':'40 min · 250+ words'}</span></div>
    ${pic1?`<img class="tc-pic" src="${pic1}" alt="" loading="lazy" data-a="fOpen" data-f="${pic1}" data-seen="w${t}:${i}">`:''}
    <div class="tc-q">${esc(q.q)}</div>${q.src?`<div class="tc-s">${esc(q.src)}${q.type?' · '+esc(q.type):''}</div>`:''}
    <div class="tc-b"><button class="gpill" data-a="fShare" data-f="${docx}" data-t="Task ${t}" data-seen="w${t}:${i}">${ico('share')} Word file</button>
      <button class="ipill" data-a="open" data-p="essay" data-id="${t}|${i}|${tid}">Check my ${t==='1'?'report':'essay'} ${ico('chev')}</button></div></div>`}
function t1Pick(C,n){const {f,r}=t1Week(n),all=C.wt1.map((q,i)=>[q,i]),main=all.filter(([q])=>t1Is(q,f[0])),rev=r?all.filter(([q])=>t1Is(q,r[0])).slice(0,1):[];
  return {f,r,main:main.length?main:all.slice(0,1),rev}}

/* ---------- the step pages ---------- */
function stepFiles(tp,k){const id=tp.id,whole={file:`files/${id}/${id}-week.pdf`,title:'The whole topic',sub:'All words, collocations and phrasal verbs',kind:'pdf'};
  if(k==='read')return [{file:`files/${id}/${id}-1-words.pdf`,title:'Topic words',sub:'Meaning · example · synonyms',kind:'pdf'},whole];
  if(k==='colS')return [{file:`files/${id}/${id}-2-collocations.pdf`,title:'Collocations',sub:'Everyday + speaking + writing, with examples',kind:'pdf'},whole];
  if(k==='phr')return [{file:`files/${id}/${id}-3-basic.pdf`,title:'Everyday phrasal verbs + expressions',sub:'make, do, get, take… for speaking',kind:'pdf'},{file:`files/${id}/${id}-3-phrasal.pdf`,title:'Topic phrasal verbs + expressions',sub:'Meaning, example, synonyms',kind:'pdf'},whole];
  if(k==='lis')return [];
  return [];
}
/* the 3 word groups of Collocations and Phrasal verbs */
function wgroups(tp,k,i){const C=tC(tp);if(!C)return [];
  return k==='colS'?[['Everyday','make, do, have, take',basicOf('col',i),'chain','c-org'],['For speaking',tp.name,C.colS,'mic','c-red'],['For writing','academic',C.colW,'pen','c-blu']]
    :[['Everyday','for any topic',basicOf('pv',i),'quote','c-pnk'],['Topic',tp.name,C.phrasal,'link','c-pur'],['Expressions','natural phrases',[...basicOf('ex',i),...C.expr],'chat','c-tea']];
}
function stepMain(k,tp,C,i){
  if(!C)return `<div class="g empty" style="margin-top:14px"><b>Materials come soon</b>Each topic is collected before you reach it. ${esc(tp.name)} is not ready yet.</div>`;
  const fs=stepFiles(tp,k);
  if(k==='read')return filesBlock(fs)+sec('Read first','2 articles',C.articles.slice(0,2).map(a=>artCard(a,'sm')).join(''));
  if(k==='colS'||k==='phr')return filesBlock(fs)+sec('The 3 groups','tap one to hear them',`<div class="ggrid">${wgroups(tp,k,i).map(([n,sub,list,ic,c],g)=>`<div class="gw" data-a="open" data-p="wlist" data-id="${k}|${tp.id}|${g}" data-seen="g:${g}">
      <div class="gw-t">${tile(ic,c)}<span class="gw-n">${list.length}</span></div><b>${esc(n)}</b><small>${esc(sub)}</small></div>`).join('')}</div>`);
  if(k==='gram'){const g=gramOfTopic(i),pdfs=g.map(x=>({file:`files/grammar/${gramSlug(x.n)}.pdf`}));
    return sec(g.length+' lessons','tap a lesson',g.map(x=>{const f=`files/grammar/${gramSlug(x.n)}.pdf`;return `<div class="lcard g"><div class="lc-top" data-a="open" data-p="grammar" data-id="${GRAM.indexOf(x)}" data-seen="g:${esc(x.n)}">${tile('grammar','c-ind')}<div><b>${esc(x.n)}</b><small>Lesson · ${x.quiz.length} checks</small></div>${chev}</div>
      <div class="tc-b"><button class="gpill" data-a="fOpen" data-f="${f}">${ico('read')} Open PDF</button><button class="gpill" data-a="fShare" data-f="${f}" data-t="${esc(x.n)}">${ico('share')} Share</button></div></div>`}).join(''))
      +shareAllBtn(pdfs,'Share all '+pdfs.length+' PDFs')}
  if(k==='lis')return sec('Listen',Math.min(2,C.videos.length)+' talks',C.videos.slice(0,2).map(a=>artCard(a)).join(''))
    +(C.videos.length>2?sec('More talks','',C.videos.slice(2).map(a=>artCard(a,'sm')).join('')):'');
  if(k==='write'){const t1=t1Pick(C,i),used=[...t1.main,...t1.rev].map(x=>x[1]);
    const docs=[...used.map(n=>({file:`files/${tp.id}/write-t1-${n+1}.docx`})),...C.wt2.map((_,n)=>({file:`files/${tp.id}/write-t2-${n+1}.docx`}))];
    return sec('Task 1 · '+t1.f[1],t1.f[2],clip1(t1.main.map(([q,n])=>taskCard('1',n,q,tp.id)).join(''),t1.main.length))
      +(t1.rev.length?sec('Revision','Task 1 · '+t1.r[1].toLowerCase(),t1.rev.map(([q,n])=>taskCard('1',n,q,tp.id)).join('')):'')
      +sec('Task 2','',clip1(C.wt2.map((q,n)=>taskCard('2',n,q,tp.id)).join(''),C.wt2.length))+`<div class="sp"></div>`+shareAllBtn(docs,'Share all '+docs.length+' Word files')}
  if(k==='speak')return `<button class="ibig w" data-a="mockTopic" data-tid="${tp.id}" data-seen="mock">${ico('mic')} Start the speaking mock</button><div class="foot center">Part 1 · 2 · 3 about ${esc(tp.name.toLowerCase())}, about 12 minutes, with a band at the end.</div>`
    +sec('Part 1',C.sp1.length+' questions · tap to hear',clip1(`<div class="qcards">${C.sp1.map(q=>`<div class="qc g" data-a="say" data-t="${esc(q.q)}"><b>${esc(q.q)}</b><span class="ib">${ico('sound')}</span></div>`).join('')}</div>`,C.sp1.length))
    +sec('Part 2 cue card','1 min to prepare · 2 min to talk',clip1(C.sp2.map(q=>`<div class="cue g"><div class="tc-k"><span class="k2">Part 2</span></div><div class="tc-q">${esc(q.q)}</div><div class="cu-y">You should say:</div><ul class="ul">${q.b.map(b=>`<li>${esc(b)}</li>`).join('')}</ul></div>`).join(''),C.sp2.length));
  return '';
}
function stepMore(k,tp,C,i){
  if(!C)return '';
  if(k==='read')return sec('Read inside Focus','topic words marked',`<div class="g list">${C.wiki.map(w=>`<div class="row" data-a="open" data-p="wiki" data-id="${esc(w.page)}|${tp.id}">${tile('globe','c-tea')}<div class="rc"><div class="tx">${esc(w.title)}<small>Wikipedia · ${esc(w.sub)}</small></div>${chev}</div></div>`).join('')}</div>`)
    +C.words.map(g=>sec(g.sub,g.items.length+' words',wcards(g.items,tp.id))).join('')
    +(C.articles.length>2?sec('More to read','',C.articles.slice(2).map(a=>artCard(a,'sm')).join('')):'');
  if(k==='write'){const t1=t1Pick(C,i),used=[...t1.main,...t1.rev].map(x=>x[1]),other=C.wt1.map((q,n)=>[q,n]).filter(([,n])=>!used.includes(n));
    return (other.length?sec('Other Task 1 practice','',other.map(([q,n])=>taskCard('1',n,q,tp.id)).join('')):'')
      +sec('Ideas you can use','for Task 2',`<div class="g list">${C.ideas.map(x=>`<div class="row static">${tile('spark','c-yel')}<div class="rc"><div class="tx">${esc(x.point)}<small>${esc(x.example)}</small></div></div></div>`).join('')}</div>`)}
  if(k==='speak')return sec('Part 3',C.sp3.length+' questions · tap to hear',`<div class="qcards">${C.sp3.map(q=>`<div class="qc g" data-a="say" data-t="${esc(q.q)}"><b>${esc(q.q)}</b><span class="ib">${ico('sound')}</span></div>`).join('')}</div>`);
  return '';
}
const MORE_NAME={read:'Wikipedia inside Focus, all the topic words, more articles',write:'Other Task 1 practice, ideas for Task 2',speak:'Part 3 questions'};
const seenKey=(tid,k)=>tid+':'+k;
function stepHead(s,tp,i){const d=stopDone(tp.id,s.k);
  return `<div class="jc jhead" style="--c:${hexOf(s.color)}"><span class="jpic">${pic(s.k,'l')}</span><div class="jx"><small>Step ${stepNo(s.k)} · ${esc(tp.name)}</small><b>${esc(s.name)}</b><p>${esc(stepInside(tp,s.k,i))}</p></div>
    <span class="jr" data-ring>${d?jring(1,ico('check')):''}</span></div>`}
PAGES.step=arg=>{
  const [k,tid]=String(arg).split('|'),tp=tid?topicById(tid):curTopic(),s=stepOf(k)||STEPS[0],C=tC(tp),i=topicIndex(tp.id),d=stopDone(tp.id,k),more=stepMore(k,tp,C,i),can=canMark(tp.id);
  const foot=can?`<button class="donebtn ${d?'isdone':''}" data-a="stopDone" data-k="${k}" data-tid="${tp.id}">${ico('check')} ${d?esc(s.name)+' is done · tap to undo':'Mark '+esc(s.name)+' done'}</button>`
    :d?`<div class="stnote ok">${ico('check')} Done</div>`:`<div class="stnote">${ico('flag')} Opens after ${esc(curTopic().name)}. You can look now.</div>`;
  return {html:`<div class="nav"><button class="back" data-a="back">${ico('back')}Back</button></div>
    ${stepHead(s,tp,i)}${stepMain(k,tp,C,i)}
    ${more?`<div class="hdr">More</div><div class="g list"><div class="row" data-a="open" data-p="stepmore" data-id="${k}|${tp.id}">${tile('plus','c-gry')}<div class="rc"><div class="tx">More for this step<small>${esc(MORE_NAME[k]||'')}</small></div>${chev}</div></div></div>`:''}
    <div class="sp2"></div>${foot}`,after:el=>paintSeen(el,tp.id,k)};
};
PAGES.day=PAGES.step; // old name (islands sheet)
/* the header ring = how much of the step's main page he has opened (files, articles, groups, lessons, tasks) */
function paintSeen(el,tid,k){const r=$('[data-ring]',el);if(!r||stopDone(tid,k))return;
  const all=[...new Set($$('[data-seen]',el).map(x=>x.dataset.seen))],got=(S.seen&&S.seen[seenKey(tid,k)]||[]).filter(x=>all.includes(x)).length;
  r.innerHTML=all.length?jring(got/all.length,got+'/'+all.length):''}
document.addEventListener('click',e=>{const t=e.target.closest('[data-seen]');if(!t)return;const top=stack[stack.length-1];if(!top||top.page!=='step')return;
  const [k,tid]=String(top.arg).split('|'),key=seenKey(tid,k);S.seen=S.seen||{};const L=S.seen[key]||(S.seen[key]=[]);if(!L.includes(t.dataset.seen)){L.push(t.dataset.seen);save();paintSeen(top.el,tid,k)}},true);
PAGES.stepmore=arg=>{const [k,tid]=String(arg).split('|'),tp=topicById(tid),s=stepOf(k);
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}${esc(s.name)}</button></div><div class="lt">More</div><div class="lsub">${esc(s.name)} · ${esc(tp.name)}</div>${stepMore(k,tp,tC(tp),topicIndex(tid))}`};
PAGES.daymore=PAGES.stepmore;
/* one word group: every card, tap to hear */
PAGES.wlist=arg=>{const [k,tid,g]=String(arg).split('|'),tp=topicById(tid),G=wgroups(tp,k,topicIndex(tid))[+g];
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}${esc(stepOf(k).name)}</button></div><div class="lt">${esc(G[0])} ${k==='colS'?'collocations':g==='2'?'':'phrasal verbs'}</div>
    <div class="lsub">${G[2].length} · ${esc(G[1])} · tap a card to hear it</div><div class="sp"></div>${wcards(G[2],tid)}`};

ACT.say=b=>speakWord(b.dataset.t);
ACT.stopDone=b=>{const tid=b.dataset.tid,k=b.dataset.k,key=stopKey(tid,k);if(!canMark(tid))return;
  if(S.stops[key]){delete S.stops[key];save();buzz(8);refresh();return}
  const wasIdx=curIdx();S.stops[key]={at:Date.now()};save();
  const nx=nextStep(),topicDone=curIdx()>wasIdx;LHL=nx?nx.step.k:null;
  doneMoment(topicDone?topicById(tid).name+' done!':stepOf(k).name+' done',()=>{goRoot('learn');if(topicDone&&nx)setTimeout(()=>toast('New topic: '+nx.tp.name),500)})};
ACT.mockTopic=b=>startMock('exam','full',b.dataset.tid);

/* ---------- Wikipedia inside Focus ---------- */
PAGES.wiki=arg=>{
  const [page,tid]=String(arg).split('|'),tp=tid?topicById(tid):curTopic(),C=tC(tp)||{},w=(C.wiki||[]).find(x=>x.page===page)||{title:page.replace(/_/g,' ')};
  return {html:`<div class="nav"><button class="back" data-a="back">${ico('back')}Back</button><span class="nr t2" id="wkN"></span></div><div class="lt">${esc(w.title)}</div>
    <div class="g pad" style="margin-top:12px"><div class="wk" id="wk"><div class="t2">Loading…</div></div></div>`,
    after:el=>{if(!$('#wiki-css')){const s=document.createElement('style');s.id='wiki-css';s.textContent=Wiki.css;document.head.appendChild(s)}
      const words=[...(C.words||[]).flatMap(g=>g.items.map(x=>x[0])),...(C.colS||[]).map(c=>c[0]),...(C.colW||[]).map(c=>c[0]),...(C.phrasal||[]).map(c=>c[0])];
      Wiki.load(page).then(r=>{const box=$('#wk',el);if(!box)return;box.innerHTML=Wiki.mark(r.html,words)+Wiki.attribution(r.url);const n=$('#wkN',el);if(n)n.textContent=r.words+' words · '+Math.max(1,Math.round(r.words/200))+' min';
        $$('mark',box).forEach(m=>m.onclick=()=>speakWord(m.textContent))}).catch(e=>{const box=$('#wk',el);if(box)box.innerHTML=`<div class="empty">${esc(e.message)}</div>`})}};
};

/* ---------- grammar lesson ---------- */
PAGES.grammar=i=>{
  const g=GRAM[+i];if(!g)return '<div class="empty">Not found</div>';
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}Grammar</button></div>
    <div class="jc jhead" style="--c:#4338FF"><span class="jpic">${pic('gram','l')}</span><div class="jx"><small>Grammar lesson</small><b>${esc(g.n)}</b><p>${esc(g.ex)}</p></div></div>
    <div class="g pad" style="margin-top:12px"><div class="t2" style="font-size:15px;line-height:1.45">${esc(g.why)}</div></div>
    ${sec('Copybook PDF','',fileCard({file:'files/grammar/'+gramSlug(g.n)+'.pdf',title:g.n,sub:'Formula, examples, exercises, answer key',kind:'pdf'}))}
    ${sec('Formula',g.rules.length+'',clip1(g.rules.map(r=>`<div class="g pad rule2"><div class="fx">${esc(r[0])}</div><div class="t2">${esc(r[1])}</div><i>${esc(r[2])}</i></div>`).join(''),g.rules.length))}
    ${(typeof GEX!=='undefined'&&GEX[g.n])?sec('Examples',GEX[g.n].examples.length+'',clip1(`<div class="g list">${GEX[g.n].examples.map(e=>`<div class="row" data-a="say" data-t="${esc(e.replace(/\[\[|\]\]/g,''))}"><div class="rc"><div class="tx gx">${esc(e).replace(/\[\[(.+?)\]\]/g,'<em>$1</em>')}</div>${ico('sound','pl')}</div></div>`).join('')}</div>`,GEX[g.n].examples.length))+sec('Common mistakes','',clip1(GEX[g.n].mistakes.map(x=>`<div class="g pad mx"><s>${esc(x[0])}</s><b>${esc(x[1])}</b><small>${esc(x[2])}</small></div>`).join(''),GEX[g.n].mistakes.length)):''}
    ${g.traps?sec('Traps','',`<div class="g pad"><ul class="ul">${g.traps.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`):''}
    ${g.no?sec('When not to use it','',`<div class="g pad"><ul class="ul">${g.no.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`):''}
    ${sec('Check yourself','say it, then tap to see',clip1(`<div class="g list">${g.quiz.map(q=>`<div class="row qz" data-a="reveal"><div class="rc"><div class="tx">${esc(q[0])}<small class="ans">${esc(q[1])}</small></div></div></div>`).join('')}</div>`,g.quiz.length))}
    ${sec('Say it in speaking','',`<div class="g list">${g.speak.map(s=>`<div class="row" data-a="say" data-t="${esc(s)}"><div class="rc"><div class="tx">${esc(s)}</div>${ico('sound','pl')}</div></div>`).join('')}</div>`)}
    ${g.spot?`<div class="foot">${esc(g.spot)}</div>`:''}`;
};
ACT.reveal=b=>{b.classList.toggle('open');buzz(4)};

/* ---------- topics: order, remove, add back (opened from the Plan) ---------- */
PAGES.topics=()=>{
  const ids=topicIds(),rem=S.course.removed,c=curIdx();
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}Plan</button></div><div class="lt">Topic order</div><div class="lsub">Easy to hard. Move or remove any topic you have not started.</div>
    <div class="g list" style="margin-top:14px">${ids.map((id,i)=>{const t=topicById(id),lock=i<=c&&stepsDone(id)>0;return `<div class="row static ${i===c?'curt':''}">${tile(t.icon,t.color)}<div class="rc"><div class="tx">${esc(t.name)}<small>Topic ${i+1}${i<c?' · done':i===c?' · now':''}${CONTENT[id]?' · ready':''}</small></div>
      ${lock?'':`<button class="mini-b" data-a="tMove" data-id="${id}" data-d="-1" ${i>c+(stepsDone(ids[c]||'')>0?1:0)?'':'disabled'} aria-label="Move up">${ico('back','up')}</button><button class="mini-b" data-a="tMove" data-id="${id}" data-d="1" ${i<ids.length-1?'':'disabled'} aria-label="Move down">${ico('back','dn')}</button><button class="mini-b red" data-a="tRem" data-id="${id}" aria-label="Remove">${ico('close')}</button>`}</div></div>`}).join('')}</div>
    ${rem.length?`<div class="hdr">Removed</div><div class="g list">${rem.map(id=>{const t=topicById(id);return `<div class="row static">${tile(t.icon,'c-gry')}<div class="rc"><div class="tx">${esc(t.name)}</div><button class="mini-b" data-a="tAdd" data-id="${id}" aria-label="Add back">${ico('plus')}</button></div></div>`}).join('')}</div>`:''}`;
};
ACT.tMove=b=>{const ids=topicIds(),i=ids.indexOf(b.dataset.id),j=i+ +b.dataset.d;if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];S.course.order=ids;save();buzz(5);refresh()};
ACT.tRem=b=>{if(topicIds().length<=2)return;S.course.removed.push(b.dataset.id);save();refresh()};
ACT.tAdd=b=>{S.course.removed=S.course.removed.filter(x=>x!==b.dataset.id);save();refresh()};
