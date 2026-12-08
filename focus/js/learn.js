/* Focus 2 — Learn. The week as a road of 7 stops (or a stack of cards, in Settings). Each stop opens a day page with the
   materials: article cards (link + short summary), Wikipedia read inside Focus, topic words, collocations, phrasal verbs,
   expressions, talks, real exam questions (Telegram), an essay editor with the AI check, speaking questions. No flashcards:
   he writes in his copybook; the AI knows the week's target words + grammar and tells him what he missed. */
'use strict';

/* ---------- AI (free Gemini through the worker; key never in the app) ---------- */
const AI_URL='https://notes-ai.kofklens682.workers.dev/focus/';
function aiProfile(){
  const T=today(),tp=paused(T)?topicOfWeek(0):topicFor(T),n=Math.max(0,weekNo(T)),C=CONTENT[tp.id]||{};
  return {topic:tp.name,week:n+1,examSeason:examSeason(T),grammar:gramOfWeek(n).map(g=>g.n),
    targetWords:[...(C.words||[]).flatMap(w=>w.items.map(i=>i[0])),...(C.colS||[]).map(c=>c[0]),...(C.colW||[]).map(c=>c[0]),...(C.phrasal||[]).map(c=>c[0])].slice(0,80),
    exams:S.exams.filter(e=>e.date>=T).map(e=>e.name+' '+e.date)};
}
async function ai(job,body){
  const mem=S.ai.mem.slice().sort((a,b)=>(b.n||1)-(a.n||1)).slice(0,40);
  const r=await fetch(AI_URL+job,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...body,profile:aiProfile(),mem})});
  const j=await r.json().catch(()=>({error:'bad'}));
  if(!r.ok||j.error)throw new Error(j.error==='rest'?'The AI rests until tomorrow (free limit).':j.error==='short'?'Write at least 30 words first.':'The AI could not answer. Try again.');
  (j.learned||[]).forEach(l=>{if(!l||!l.t)return;const o=S.ai.mem.find(m=>m.t.toLowerCase()===l.t.toLowerCase());if(o){o.n=(o.n||1)+1;o.at=today()}else S.ai.mem.push({k:l.k||'habit',t:l.t,n:1,at:today()})});
  save();return j;
}

/* ---------- which topic the Learn tab shows ---------- */
const learnWeek=()=>{const T=today();return Math.max(0,weekNo(T))};
const learnTopic=()=>topicOfWeek(learnWeek());
const tC=tp=>CONTENT[tp.id]||null;
function speakWord(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.95;speechSynthesis.speak(u)}catch(e){}}

/* ---------- road map: the 7 stops winding down the page ---------- */
function roadHtml(tp,n){
  const T=today(),cur=paused(T)?-1:(wd(T)+6)%7,W=343,step=104,H=WEEK.length*step+30;
  const pts=WEEK.map((_,i)=>[i%2?W-78:78,50+i*step]);
  let d=`M${pts[0][0]} ${pts[0][1]}`;for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i];d+=` C${x0} ${y0+step*.62} ${x1} ${y1-step*.62} ${x1} ${y1}`}
  const doneN=WEEK.filter(w=>stopDone(tp.id,w.k)).length;
  return `<div class="road" style="height:${H}px"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}" class="rd-bg"/><path d="${d}" class="rd-on" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:${1-doneN/7}"/></svg>
    ${WEEK.map((w,i)=>{const dn=stopDone(tp.id,w.k),[x,y]=pts[i];return `<button class="stop ${dn?'dn':''} ${i===cur?'cur':''} ${i%2?'r':'l'}" style="left:${x/W*100}%;top:${y}px" data-a="open" data-p="day" data-id="${w.k}">
      <span class="ic l ${w.color}">${ico(dn?'check':w.icon)}</span><span class="sl"><small>${w.day}${i===cur?' · today':''}</small><b>${esc(w.short)}</b></span></button>`}).join('')}</div>`;
}
function stackStops(tp){
  const T=today(),cur=paused(T)?0:(wd(T)+6)%7,order=[...WEEK.slice(cur),...WEEK.slice(0,cur)];
  return stackHtml(order.map(w=>`<div class="hero g" data-a="open" data-p="day" data-id="${w.k}">${tile(w.icon,w.color,'l')}<div class="kick t2" style="margin-top:12px">${w.day}${stopDone(tp.id,w.k)?' · done':''}</div><h2>${esc(w.name)}</h2><div class="why t2">${esc(w.main)}.</div><div class="t2" style="margin-top:auto;font-size:14px">Extra: ${esc(w.extra)}</div></div>`),290);
}

PAGES.learn=()=>{
  const T=today(),n=learnWeek(),tp=learnTopic(),C=tC(tp),gr=gramOfWeek(n),ps=paused(T),ids=topicIds();
  const head=ps?`<div class="g pad banner2"><span class="ic l c-red">${ico('flag')}</span><div><b>Paused for exams</b><small>Week 1 (${esc(tp.name)}) starts ${esc(fmtLong(courseStart()))}. You can look now.</small></div></div>`:'';
  return {html:`<div class="top"><div><div class="ds">Week ${n+1} of ${ids.length}${ps?' · starts '+fmtShort(courseStart()):''}</div><h1>Learn</h1></div>
      <div class="acts"><button class="rb" data-a="open" data-p="topics" aria-label="Topics">${ico('plan')}</button></div></div>
    ${head}
    <div class="g tophero ${tp.color}" style="--c:${HEX[tp.color]||'#5856D6'}"><span class="shine"></span>${ico(tp.icon,'big-ic')}<div class="kick">This week's topic</div><h2>${esc(tp.name)}</h2>
      <div class="subs">${tp.subs.slice(0,3).map(s=>`<span>${esc(s)}</span>`).join('')}${tp.subs.length>3?`<span>+${tp.subs.length-3}</span>`:''}</div></div>
    ${!C?`<div class="g pad" style="margin-top:12px"><b>Materials come before this week</b><div class="t2" style="font-size:14.5px;margin-top:4px">Food & diet is ready. Each next topic is collected from Telegram and good sources the week before.</div></div>`:''}
    <div class="hdr">Your week${S.settings.learnView==='road'?'':' · swipe'}</div>
    ${S.settings.learnView==='road'?roadHtml(tp,n):stackStops(tp)}
    <div class="hdr">Grammar this week<span class="t2" style="text-transform:none;font-weight:500">focus on Thursday</span></div>
    <div class="g list">${gr.map(g=>`<div class="row" data-a="open" data-p="grammar" data-id="${GRAM.indexOf(g)}">${tile('grammar','c-ind')}<div class="rc"><div class="tx">${esc(g.n)}<small>${esc(g.ex)}</small></div>${chev}</div></div>`).join('')}</div>
    <div class="hdr">Next topics<button data-a="open" data-p="topics">Edit</button></div>
    <div class="chips">${ids.slice(n+1,n+7).map((id,i)=>{const t=topicById(id);return `<button class="chip" data-a="open" data-p="week" data-id="${n+1+i}">${ico(t.icon,'ci')}${esc(t.name)}</button>`}).join('')}</div>`,
    after:el=>{const s=$('.stack',el);if(s)makeStack(s)}};
};

/* ---------- a week preview ---------- */
PAGES.week=arg=>{
  const n=+arg||0,tp=topicOfWeek(n),gr=gramOfWeek(n),mon=weekMon(n);
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}Learn</button></div>
    <div class="lt">${esc(tp.name)}</div><div class="lsub">Week ${n+1} · ${esc(fmtShort(mon))} – ${esc(fmtShort(addDays(mon,6)))}</div>
    <div class="hdr">Subtopics</div><div class="g pad"><div class="subs dark">${tp.subs.map(s=>`<span>${esc(s)}</span>`).join('')}</div></div>
    <div class="hdr">The 7 days</div><div class="g list">${WEEK.map(w=>`<div class="row" data-a="open" data-p="day" data-id="${w.k}|${tp.id}">${tile(w.icon,w.color)}<div class="rc"><div class="tx">${w.day} · ${esc(w.name)}<small>${esc(w.main)}</small></div>${chev}</div></div>`).join('')}</div>
    <div class="hdr">Grammar</div><div class="g list">${gr.map(g=>`<div class="row" data-a="open" data-p="grammar" data-id="${GRAM.indexOf(g)}">${tile('grammar','c-ind')}<div class="rc"><div class="tx">${esc(g.n)}</div>${chev}</div></div>`).join('')}</div>`;
};

/* ---------- a day page ---------- */
/* 9 Dec (his answer): what is already in the PDFs is not listed in full. ONE sample shows; "Show all N" opens the rest. */
const clip1=(inner,n)=>n>1?`<div class="clip">${inner}</div><button class="showall" data-a="showAll" data-n="${n}"><span>Show all ${n}</span>${ico('chev')}</button>`:inner;
ACT.showAll=b=>{const c=b.previousElementSibling;if(!c)return;const on=c.classList.toggle('open');b.classList.toggle('on',on);$('span',b).textContent=on?'Show less':'Show all '+b.dataset.n;buzz(5);
  if(!on){const r=c.getBoundingClientRect();if(r.top<0)c.scrollIntoView({block:'start',behavior:'smooth'})}};
const sec=(t,sub,body)=>`<div class="hdr">${esc(t)}${sub?`<span class="t2" style="text-transform:none;font-weight:500">${esc(sub)}</span>`:''}</div>${body}`;
/* 8 Dec redo (his review): every day = its files first (PDF to open or share), then clean word cards with meaning, example and
   synonyms. Links = cover-picture cards with the source's own mark. Writing = cue cards + the Word file ready to write in. */
const gramSlug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const DAYFILES={read:['1-words','Topic words','Word · meaning · example · synonyms'],colS:['2-collocations','Collocations','Speaking + writing, with examples'],phr:['3-phrasal','Phrasal verbs + expressions','Meaning, example, synonyms']};
function fileCard(f){ // f = {file,title,sub,pages,kind:'pdf'|'docx'}
  const pdf=f.kind!=='docx';
  return `<div class="fcard g"><div class="fc-ic ${pdf?'pdf':'doc'}"><b>${pdf?'PDF':'W'}</b></div><div class="fc-x"><b>${esc(f.title)}</b><small>${esc(f.sub||'')}${f.pages?' · '+f.pages+' pages':''}</small></div>
    <button class="fc-b" data-a="fOpen" data-f="${esc(f.file)}" aria-label="Open">${ico(pdf?'read':'pen')}</button><button class="fc-b" data-a="fShare" data-f="${esc(f.file)}" data-t="${esc(f.title)}" aria-label="Share">${ico('share')}</button></div>`;
}
ACT.fOpen=b=>{window.open(b.dataset.f,'_blank','noopener')};
ACT.fShare=async b=>{const u=b.dataset.f,name=u.split('/').pop();
  try{const r=await fetch(u),bl=await r.blob(),file=new File([bl],name,{type:bl.type||(name.endsWith('.pdf')?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document')});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:b.dataset.t});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Saved to Downloads')}
  catch(e){if(e.name!=='AbortError')toast('Could not share')}};
function hiEx(ex,w){const k=w.split(' ')[0].replace(/[^a-z-]/gi,'').slice(0,Math.max(4,w.split(' ')[0].length-2));if(!k)return esc(ex);
  return esc(ex).replace(new RegExp('\\b('+k+'[a-z-]*'+(w.includes(' ')?'(?: [a-z-]+){0,'+(w.split(' ').length-1)+'}':'')+')','i'),'<em>$1</em>')}
const triples=(list,tid)=>clip1(`<div class="wcards">${list.map(x=>{const syn=((typeof SYN!=='undefined'&&SYN[tid||'food'])||{})[x[0]]||[];
  return `<div class="wc2 g"><div class="wc-h"><b>${esc(x[0])}</b><button data-a="say" data-t="${esc(x[0])}" aria-label="Say">${ico('sound')}</button></div>
    <div class="wc-m">${esc(x[1])}</div><div class="wc-e">${hiEx(x[2],x[0])}</div>${syn.length?`<div class="wc-s"><span>Also</span>${syn.map(s=>`<i>${esc(s)}</i>`).join('')}</div>`:''}</div>`}).join('')}</div>`,list.length);
const BRAND=[[/ted\.com/,'TED','#E62B1E','#B3170C','Talk'],[/bbc\./,'BBC','#1A1A1A','#3A3A3A','Podcast'],[/theconversation/,'The Conversation','#D8352A','#9E1F17','Article'],[/nationalgeographic/,'National Geographic','#FFCE00','#E0A800','Article'],
  [/youtube|youtu\.be/,'YouTube','#FF0000','#B00000','Video'],[/ucdavis/,'UC Davis','#022851','#0B3D7A','Article'],[/t\.me/,'Telegram','#2AABEE','#1E88C7','Post'],[/wikipedia/,'Wikipedia','#3A3A3C','#1C1C1E','Article']];
function brandOf(u){const b=BRAND.find(x=>x[0].test(u||''));if(b)return {name:b[1],c1:b[2],c2:b[3],kind:b[4]};let h='';try{h=new URL(u).hostname.replace(/^www\./,'')}catch(e){}return {name:h||'Link',c1:'#5856D6',c2:'#3634A3',kind:'Article'}}
function brandMark(b){
  if(b.name==='TED')return '<span class="bm ted">TED</span>';
  if(b.name==='BBC')return '<span class="bm bbc"><i>B</i><i>B</i><i>C</i></span>';
  if(b.name==='National Geographic')return '<span class="bm ng"><i></i>NATIONAL<br>GEOGRAPHIC</span>';
  if(b.name==='YouTube')return '<span class="bm yt"><i></i>YouTube</span>';
  if(b.name==='Telegram')return `<span class="bm tg">${ico('chev')}</span>`;
  return `<span class="bm txt">${esc(b.name)}</span>`;
}
const artCard=(a,size)=>{const b=brandOf(a.url),yt=(a.url||'').match(/(?:v=|youtu\.be\/)([\w-]{11})/);
  return `<div class="lc g ${size||''}" data-a="url" data-u="${esc(a.url)}"><div class="lc-cov" style="--c1:${b.c1};--c2:${b.c2}">${yt?`<img src="https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg" alt="">`:brandMark(b)}
      <span class="lc-k">${esc(b.kind)}</span><span class="lc-t">${a.min} min</span>${b.kind==='Talk'||b.kind==='Video'||b.kind==='Podcast'?`<span class="lc-play">${ico('play')}</span>`:''}</div>
    <div class="lc-x"><small><img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent((a.url||'').split('/')[2]||'')}&sz=64" alt="">${esc(a.src||b.name)}</small><b>${esc(a.title)}</b>
      ${a.why&&size!=='sm'?`<div class="lc-w">${esc(a.why)}</div>`:''}${a.task&&size!=='sm'?`<div class="atask">${ico('pen')}${esc(a.task)}</div>`:''}</div><button class="lc-sh" data-a="shareLink" data-u="${esc(a.url)}" data-t="${esc(a.title)}" aria-label="Share link">${ico('share')}</button></div>`};
function cueCard(t,i,q){const n=i+1,docx=`files/${'food'}/write-t${t}-${n}.docx`,pic=t==='1'?`files/food/t1-${n}.jpg`:'';
  return `<div class="cue2 g"><div class="cu-k"><span class="${t==='1'?'t1':'t2b'}">Task ${t}</span>${t==='1'?'20 min · 150+ words':'40 min · 250+ words'}<em>${esc(q.src||'')}</em></div>
    ${pic?`<img class="cu-pic" src="${pic}" alt="" loading="lazy" data-a="fOpen" data-f="${pic}">`:''}
    <div class="cu-q">${esc(q.q)}${q.type?`<small>${esc(q.type)}</small>`:''}</div>
    <div class="cu-b"><button class="btn sm" data-a="fShare" data-f="${docx}" data-t="Task ${t}">${ico('share')} Word file</button><button class="btn sm l" data-a="open" data-p="write" data-id="${t}|${i}">${ico('pen')} Write here</button><button class="btn sm l" data-a="essayTimer" data-t="${t}" aria-label="Timer">${ico('clock')}</button></div></div>`}
/* 8 Dec (3rd review): a day = a MAIN page with what matters (files to open or share all at once, the 2 articles, the task),
   and a MORE page for the extras (Read inside Focus, the full word lists, more articles, other practice). Not for grammar. */
const T1PLAN=[['line','Line graphs','change over time: trends, peaks, falls'],['bar','Bar charts','compare groups and categories'],['pie','Pie charts','shares of a whole'],
  ['table','Tables','pick the key numbers, group them'],['map','Maps','how a place changed'],['process','Processes','stages in order, passive voice'],['mixed','Mixed charts','two visuals, link them']];
function t1Week(n){const f=T1PLAN[n%T1PLAN.length],r=n>0?T1PLAN[(n-1)%T1PLAN.length]:null;return {f,r}}
const t1Is=(q,k)=>(q.type||'').toLowerCase().includes(k);
function fileList(tp,k){const F=DAYFILES[k];if(!F)return [];return [{file:`files/${tp.id}/${tp.id}-${F[0]}.pdf`,title:F[1]+' · '+tp.name,sub:F[2],kind:'pdf'},{file:`files/${tp.id}/${tp.id}-week.pdf`,title:'The whole week',sub:'All words, collocations and phrasal verbs',kind:'pdf'}]}
const shareAllBtn=fs=>fs.length>1?`<button class="btn l w sm shareall" data-a="fShareAll" data-fs="${esc(fs.map(f=>f.file).join('|'))}">${ico('share')} Share all ${fs.length} files</button>`:'';
const filesBlock=fs=>fs.length?`<div class="hdr">Files</div>${fs.map(fileCard).join('')}${shareAllBtn(fs)}`:'';
ACT.fShareAll=async b=>{const us=b.dataset.fs.split('|');
  try{const files=await Promise.all(us.map(async u=>{const bl=await (await fetch(u)).blob(),name=u.split('/').pop();return new File([bl],name,{type:bl.type||(name.endsWith('.pdf')?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document')})}));
    if(navigator.canShare&&navigator.canShare({files})){await navigator.share({files,title:'Focus files'});return}
    files.forEach(f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove()});toast('Saved to Downloads')}
  catch(e){if(e.name!=='AbortError')toast('Could not share')}};
ACT.shareLink=async b=>{const url=b.dataset.u,title=b.dataset.t||'';
  try{if(navigator.share){await navigator.share({title,url});return}}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);toast('Link copied')}catch(e){toast(url)}};
const t1Block=(C,n)=>{const {f,r}=t1Week(n),main=C.wt1.map((q,i)=>[q,i]).filter(([q])=>t1Is(q,f[0])),rev=r?C.wt1.map((q,i)=>[q,i]).filter(([q])=>t1Is(q,r[0])).slice(0,1):[];
  return {main,rev,f,r,html:sec('Task 1 · '+f[1],'this week’s focus',`<div class="g pad t1f"><b>${esc(f[1])}</b><span>${esc(f[2])}</span>${r?`<small>Revision: ${esc(r[1].toLowerCase())}</small>`:''}</div>`
    +(main.length?clip1(main.map(([q,i])=>cueCard('1',i,q)).join(''),main.length):`<div class="g pad t2" style="font-size:14.5px;margin-top:8px">No ${esc(f[1].toLowerCase())} task for this topic yet. It comes with the week’s materials.</div>`))
    +(rev.length?sec('Revision','Task 1 · '+r[1].toLowerCase(),rev.map(([q,i])=>cueCard('1',i,q)).join('')):'')}};
function dayMain(k,tp,C){
  if(!C)return `<div class="g empty"><b>Not ready yet</b>The materials for ${esc(tp.name)} come the week before.</div>`;
  const fs=fileList(tp,k);
  if(k==='read')return filesBlock(fs)+sec('Read first','2 articles',C.articles.slice(0,2).map(a=>artCard(a)).join(''));
  if(k==='colS'||k==='phr')return filesBlock(fs)+`<div class="foot">Open the PDF, copy the ones you like into your copybook. The full lists are under More.</div>`;
  if(k==='gram'){const g=gramOfWeek(learnWeek());
    return sec('This week’s grammar','tap a lesson',g.map(x=>`<div class="g gl2"><div class="gl-x" data-a="open" data-p="grammar" data-id="${GRAM.indexOf(x)}">${tile('grammar','c-ind')}<div><b>${esc(x.n)}</b><small>${esc(x.why)}</small></div>${chev}</div>
      <div class="gl-f"><span>${ico('read')} Copybook PDF to print</span><button class="fc-b" data-a="fOpen" data-f="files/grammar/${gramSlug(x.n)}.pdf" aria-label="Open">${ico('read')}</button><button class="fc-b" data-a="fShare" data-f="files/grammar/${gramSlug(x.n)}.pdf" data-t="${esc(x.n)}" aria-label="Share">${ico('share')}</button></div></div>`).join(''))
      +`<div class="foot">The lesson here and the PDF are the same lesson: the PDF is the copybook version to print and write in.</div>`}
  if(k==='lis')return sec('Listen','pick one, notes in your copybook',C.videos.slice(0,2).map(a=>artCard(a,'sm')).join(''))+sec('Review the week','',`<div class="g pad t2" style="font-size:15px;line-height:1.5">Read your copybook page aloud. Say each collocation in a new sentence about you. The coach checks on Sunday which ones you used.</div>`)
    +filesBlock([{file:`files/${tp.id}/${tp.id}-week.pdf`,title:'The whole week',sub:'For the review',kind:'pdf'}]);
  if(k==='write'){const t1=t1Block(C,learnWeek()),used=[...t1.main,...t1.rev].map(x=>x[1]);
    const docs=[...C.wt2.map((_,i)=>({file:`files/food/write-t2-${i+1}.docx`})),...used.map(i=>({file:`files/food/write-t1-${i+1}.docx`}))];
    return t1.html+sec('Task 2','40 min',clip1(C.wt2.map((q,i)=>cueCard('2',i,q)).join(''),C.wt2.length))+(docs.length>1?`<div class="sp"></div>${shareAllBtn(docs).replace('files</button>','Word files</button>')}`:'')}
  if(k==='speak')return `<button class="btn w" data-a="mock" data-m="exam" style="margin-top:14px">${ico('mic')} Speaking mock with the coach</button>`
    +sec('Part 2','2 minutes',clip1(C.sp2.map(q=>`<div class="cue2 g"><div class="cu-k"><span class="t2b">Part 2</span>1 min to prepare · 2 min to talk</div><div class="cu-q">${esc(q.q)}</div><div class="t2" style="font-size:14px;margin-top:8px">You should say:</div><ul class="ul">${q.b.map(b=>`<li>${esc(b)}</li>`).join('')}</ul></div>`).join(''),C.sp2.length));
  return '';
}
function dayMore(k,tp,C){
  if(!C)return '';
  if(k==='read')return sec('Read inside Focus','topic words marked',`<div class="g list">${C.wiki.map(w=>`<div class="row" data-a="open" data-p="wiki" data-id="${esc(w.page)}">${tile('read','c-tea')}<div class="rc"><div class="tx">${esc(w.title)}<small>Wikipedia · ${esc(w.sub)}</small></div>${chev}</div></div>`).join('')}</div>`)
    +C.words.map(g=>sec(g.sub,g.items.length+' words',triples(g.items,tp.id))).join('')
    +(C.articles.length>2?sec('More to read','extra',C.articles.slice(2).map(a=>artCard(a,'sm')).join('')):'');
  if(k==='lis')return C.videos.length>2?sec('More talks','',C.videos.slice(2).map(a=>artCard(a,'sm')).join('')):'';
  if(k==='colS')return sec('For speaking',C.colS.length+'',triples(C.colS,tp.id))+sec('For writing',C.colW.length+'',triples(C.colW,tp.id));
  if(k==='phr')return sec('Phrasal verbs',C.phrasal.length+'',triples(C.phrasal,tp.id))+sec('Natural expressions',C.expr.length+'',triples(C.expr,tp.id));
  if(k==='write'){const t1=t1Block(C,learnWeek()),used=[...t1.main,...t1.rev].map(x=>x[1]),other=C.wt1.map((q,i)=>[q,i]).filter(([,i])=>!used.includes(i));
    return (other.length?sec('Other Task 1 practice','not this week’s focus',other.map(([q,i])=>cueCard('1',i,q)).join('')):'')
      +sec('Ideas you can use','for Task 2',clip1(`<div class="g list">${C.ideas.map(x=>`<div class="row static">${tile('spark','c-yel')}<div class="rc"><div class="tx">${esc(x.point)}<small>${esc(x.example)}</small></div></div></div>`).join('')}</div>`,C.ideas.length))}
  if(k==='speak')return sec('Part 1','',clip1(`<div class="g list">${C.sp1.map(q=>`<div class="row static"><div class="rc"><div class="tx">${esc(q.q)}${q.src?`<small>${esc(q.src)}</small>`:''}</div></div></div>`).join('')}</div>`,C.sp1.length))
    +sec('Part 3','',clip1(`<div class="g list">${C.sp3.map(q=>`<div class="row static"><div class="rc"><div class="tx">${esc(q.q)}${q.src?`<small>${esc(q.src)}</small>`:''}</div></div></div>`).join('')}</div>`,C.sp3.length));
  return '';
}
const MORE_NAME={read:'Wikipedia, all the words, more articles',colS:'All collocations, with examples',phr:'All phrasal verbs and expressions',write:'Other Task 1 practice, ideas for Task 2',speak:'Part 1 and Part 3 questions',lis:'More talks and podcasts'};
PAGES.day=arg=>{
  const [k,tid]=String(arg).split('|'),tp=tid?topicById(tid):learnTopic(),w=WEEK.find(x=>x.k===k),C=tC(tp),dn=stopDone(tp.id,k),more=C&&dayMore(k,tp,C);
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}Back</button><button class="nr" data-a="dayTimer" data-k="${k}" data-tid="${tp.id}">Timer</button></div>
    <div class="dayhead">${tile(w.icon,w.color,'l')}<div><div class="lt" style="padding:0">${esc(w.name)}</div><div class="lsub" style="padding:0">${w.day} · ${esc(tp.name)}</div></div></div>
    <div class="g pad plan2"><div><b>60 min</b><span>${esc(w.main)}</span></div><div><b>30 min</b><span>${esc(w.extra)}</span></div></div>
    ${dayMain(k,tp,C)}
    ${more?`<div class="hdr">More</div><div class="g list"><div class="row" data-a="open" data-p="daymore" data-id="${k}|${tp.id}">${tile('plus','c-gry')}<div class="rc"><div class="tx">More for this day<small>${esc(MORE_NAME[k]||'')}</small></div>${chev}</div></div></div>`:''}
    <div class="sp2"></div><button class="btn w ${dn?'l':''}" data-a="stopDone" data-k="${k}" data-tid="${tp.id}">${ico('check')} ${dn?'Done · tap to undo':'Mark this day done'}</button>`;
};
PAGES.daymore=arg=>{const [k,tid]=String(arg).split('|'),tp=topicById(tid),w=WEEK.find(x=>x.k===k);
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}${esc(w.name)}</button></div><div class="lt">More</div><div class="lsub">${w.day} · ${esc(tp.name)}</div>${dayMore(k,tp,tC(tp))}`};

ACT.say=b=>speakWord(b.dataset.t);
ACT.stopDone=b=>{const key=stopKey(b.dataset.tid,b.dataset.k);if(S.stops[key])delete S.stops[key];else{S.stops[key]={at:Date.now()};reward('Day done')}save();refresh()};
ACT.dayTimer=b=>{const w=WEEK.find(x=>x.k===b.dataset.k);openClock('timer',{start:{mode:'timer',secs:3600,label:w.name,ref:{title:w.name,stop:stopKey(b.dataset.tid,w.k)}}})};

/* ---------- Wikipedia inside Focus ---------- */
PAGES.wiki=page=>{
  const tp=learnTopic(),C=tC(tp)||{},w=(C.wiki||[]).find(x=>x.page===page)||{title:page.replace(/_/g,' ')};
  return {html:`<div class="nav"><button class="back" data-a="back">${ico('back')}Back</button><span class="t2" id="wkN"></span></div><div class="lt">${esc(w.title)}</div>
    <div class="g pad" style="margin-top:12px"><div class="wk" id="wk"><div class="t2">Loading…</div></div></div>`,
    after:el=>{if(!$('#wiki-css')){const s=document.createElement('style');s.id='wiki-css';s.textContent=Wiki.css;document.head.appendChild(s)}
      const words=[...(C.words||[]).flatMap(g=>g.items.map(i=>i[0])),...(C.colS||[]).map(c=>c[0]),...(C.colW||[]).map(c=>c[0]),...(C.phrasal||[]).map(c=>c[0])];
      Wiki.load(page).then(r=>{const box=$('#wk',el);if(!box)return;box.innerHTML=Wiki.mark(r.html,words)+Wiki.attribution(r.url);const n=$('#wkN',el);if(n)n.textContent=r.words+' words · '+Math.max(1,Math.round(r.words/200))+' min';
        $$('mark',box).forEach(m=>m.onclick=()=>speakWord(m.textContent))}).catch(e=>{const box=$('#wk',el);if(box)box.innerHTML=`<div class="empty">${esc(e.message)}</div>`})}};
};

/* ---------- grammar lesson ---------- */
PAGES.grammar=i=>{
  const g=GRAM[+i];if(!g)return '<div class="empty">Not found</div>';
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}Back</button></div><div class="lt">${esc(g.n)}</div>
    <div class="g pad solid" style="margin-top:12px"><div class="kick" style="opacity:.8">Example</div><div style="font-size:19px;font-weight:600;line-height:1.35;margin-top:6px">${esc(g.ex)}</div><div class="t2" style="margin-top:10px;font-size:14.5px;line-height:1.45">${esc(g.why)}</div></div>
    ${fileCard({file:'files/grammar/'+gramSlug(g.n)+'.pdf',title:g.n+' · copybook PDF',sub:'Formula, examples, exercises, answer key',kind:'pdf'})}${sec('Formula',g.rules.length+'',clip1(g.rules.map(r=>`<div class="g pad rule2"><div class="fx">${esc(r[0])}</div><div class="t2">${esc(r[1])}</div><i>${esc(r[2])}</i></div>`).join(''),g.rules.length))}${(typeof GEX!=='undefined'&&GEX[g.n])?sec('Examples',GEX[g.n].examples.length+'',clip1(`<div class="g list">${GEX[g.n].examples.map(e=>`<div class="row" data-a="say" data-t="${esc(e.replace(/\[\[|\]\]/g,''))}"><div class="rc"><div class="tx gx">${esc(e).replace(/\[\[(.+?)\]\]/g,'<em>$1</em>')}</div>${ico('sound','pl')}</div></div>`).join('')}</div>`,GEX[g.n].examples.length))+sec('Common mistakes','',clip1(GEX[g.n].mistakes.map(x=>`<div class="g pad mx"><s>${esc(x[0])}</s><b>${esc(x[1])}</b><small>${esc(x[2])}</small></div>`).join(''),GEX[g.n].mistakes.length)):''}
    ${g.traps?sec('Traps','',clip1(`<div class="g pad"><ul class="ul">${g.traps.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`,g.traps.length)):''}
    ${g.no?sec('When not to use it','',clip1(`<div class="g pad"><ul class="ul">${g.no.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`,g.no.length)):''}
    ${sec('Check yourself','say it, then tap to see',clip1(`<div class="g list">${g.quiz.map(q=>`<div class="row qz" data-a="reveal"><div class="rc"><div class="tx">${esc(q[0])}<small class="ans">${esc(q[1])}</small></div></div></div>`).join('')}</div>`,g.quiz.length))}
    ${sec('Say it in speaking','',clip1(`<div class="g list">${g.speak.map(s=>`<div class="row" data-a="say" data-t="${esc(s)}"><div class="rc"><div class="tx">${esc(s)}</div>${ico('sound','pl')}</div></div>`).join('')}</div>`,g.speak.length))}
    ${g.spot?`<div class="foot">${esc(g.spot)}</div>`:''}`;
};
ACT.reveal=b=>{b.classList.toggle('open');buzz(4)};

/* ---------- essay editor + AI check ---------- */
PAGES.write=arg=>{
  const [t,i]=String(arg).split('|'),tp=learnTopic(),C=tC(tp),q=C[t==='1'?'wt1':'wt2'][+i],key=tp.id+':w'+t+':'+i,old=S.essays.find(e=>e.key===key)||{};
  return {html:`<div class="nav"><button class="back" data-a="back">${ico('back')}Back</button><button class="nr" data-a="essayTimer" data-t="${t}">${t==='1'?'20':'40'} min timer</button></div>
    <div class="g pad"><div class="kick t2">Task ${t} · ${esc(q.src||'')}</div><div style="font-size:16.5px;font-weight:600;line-height:1.4;margin-top:6px">${esc(q.q)}</div>
      ${q.url?`<button class="pill" style="margin-top:10px" data-a="url" data-u="${esc(q.url)}">${ico('link','ci')} See the post</button>`:''}</div>
    <div class="sp"></div><textarea class="inp g essay" id="es" placeholder="Write here. The coach knows this week's words and grammar.">${esc(old.text||'')}</textarea>
    <div class="wc"><span id="wcN">0 words</span><span class="t2">aim ${t==='1'?150:250}+</span></div>
    <button class="btn w" id="esChk">${ico('spark')} Check with the coach</button><div id="esRes">${old.res?essayRes(old.res):''}</div>`,
    after:el=>{const ta=$('#es',el),wc=()=>{const n=(ta.value.match(/\S+/g)||[]).length;$('#wcN',el).textContent=n+' words'};wc();
      ta.addEventListener('input',()=>{wc();let e=S.essays.find(x=>x.key===key);if(!e){e={key,date:today(),task:t,q:q.q};S.essays.push(e)}e.text=ta.value;save()});
      $('#esChk',el).onclick=async()=>{const b=$('#esChk',el);b.disabled=true;b.innerHTML='Checking…';
        try{const r=await ai('write',{text:ta.value,question:q.q,task:'Task '+t});let e=S.essays.find(x=>x.key===key);e.res=r;e.band=r.band;save();
          (r.marked||[]).slice(0,30).forEach(m=>{if(m.kind==='grammar'||m.kind==='word')S.mistakes.push({from:m.from,to:m.to,why:m.why,at:today(),src:'essay'})});save();
          $('#esRes',el).innerHTML=essayRes(r);grow(el)}catch(err){toast(err.message)}b.disabled=false;b.innerHTML=ico('spark')+' Check again'}}};
};
function essayRes(r){
  const cr=r.crit||{},nm={tr:'Task',cc:'Coherence',lr:'Vocabulary',gra:'Grammar'};
  const missed=aiProfile().targetWords.filter(w=>!new RegExp('\\b'+w.split(' ')[0].replace(/[^a-z-]/gi,''),'i').test(($('#es')||{}).value||'')).slice(0,6);
  return `<div class="g pad" style="margin-top:14px"><div class="center"><div class="big" data-grow="${r.band||0}">0</div><div class="t2">band</div></div>
    <div class="crit">${Object.keys(nm).map(k=>cr[k]?`<div><b>${cr[k].band}</b><small>${nm[k]}</small><span>${esc(cr[k].why||'')}</span></div>`:'').join('')}</div></div>
    ${(r.marked||[]).length?sec('Fix these',r.marked.length+'',`<div class="g list">${r.marked.map(m=>`<div class="row static"><div class="rc"><div class="tx"><s>${esc(m.from)}</s> → <b>${esc(m.to)}</b><small>${esc(m.why)}</small></div></div></div>`).join('')}</div>`):''}
    ${missed.length?sec('Week words you did not use','try one',`<div class="g pad"><div class="subs dark">${missed.map(w=>`<span>${esc(w)}</span>`).join('')}</div></div>`):''}
    ${(r.synonyms||[]).length?sec('Better words','',`<div class="g list">${r.synonyms.map(s=>`<div class="row static"><div class="rc"><div class="tx"><b>${esc(s.word)}</b><small>${esc((s.alts||[]).join(' · '))}</small></div></div></div>`).join('')}</div>`):''}
    ${r.better?sec('Your weakest paragraph, better','',`<div class="g pad" style="line-height:1.55;font-size:15.5px">${esc(r.better)}</div>`):''}`;
}
ACT.essayTimer=b=>openClock('timer',{start:{mode:'timer',secs:(b.dataset.t==='1'?20:40)*60,label:'Writing Task '+b.dataset.t,ref:{title:'Writing Task '+b.dataset.t}}});

/* ---------- topics: order, remove, add back ---------- */
PAGES.topics=()=>{
  const ids=topicIds(),rem=S.course.removed,n=learnWeek();
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}Back</button></div><div class="lt">Topics</div><div class="lsub">One week each, easy to hard. Move or remove any.</div>
    <div class="g list" style="margin-top:14px">${ids.map((id,i)=>{const t=topicById(id);return `<div class="row static ${i===n?'curt':''}">${tile(t.icon,t.color)}<div class="rc"><div class="tx">${esc(t.name)}<small>Week ${i+1} · ${fmtShort(weekMon(i))}${CONTENT[id]?' · ready':''}</small></div>
      <button class="mini-b" data-a="tMove" data-id="${id}" data-d="-1" ${i?'':'disabled'}>↑</button><button class="mini-b" data-a="tMove" data-id="${id}" data-d="1" ${i<ids.length-1?'':'disabled'}>↓</button><button class="mini-b red" data-a="tRem" data-id="${id}">−</button></div></div>`}).join('')}</div>
    ${rem.length?`<div class="hdr">Removed</div><div class="g list">${rem.map(id=>{const t=topicById(id);return `<div class="row static">${tile(t.icon,'c-gry')}<div class="rc"><div class="tx">${esc(t.name)}</div><button class="mini-b" data-a="tAdd" data-id="${id}">+</button></div></div>`}).join('')}</div>`:''}`;
};
ACT.tMove=b=>{const ids=topicIds(),i=ids.indexOf(b.dataset.id),j=i+ +b.dataset.d;if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];S.course.order=ids;save();buzz(5);refresh()};
ACT.tRem=b=>{if(topicIds().length<=2)return;S.course.removed.push(b.dataset.id);save();refresh()};
ACT.tAdd=b=>{S.course.removed=S.course.removed.filter(x=>x!==b.dataset.id);save();refresh()};
