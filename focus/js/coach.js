/* Focus 2 — Coach (rebuilt 8 Dec after his review). Siri-like page: the orb in the middle, one big button for the speaking
   mock, Practice and Chat beside it. The voice = Gemini "Iapetus" (his pick) through the worker /focus/tts; the phone's best
   English voice takes over when the free voice allowance is used up.
   Mock: choose Full test / Part 1 / Part 2 / Part 3. Exam mode = the examiner reads, recording starts by itself, stops when you
   tap Done or after a few seconds of silence. Part 2 = 1 minute to prepare with a countdown, then 2 minutes. Each answer is
   checked in the background (/focus/speak) while the next question comes, like a real test. Practice = you read the questions.
   Result: band + 4 criteria, every answer with what you said, a Band 8 version, fixes, and upgrades to approve.
   Ask me (5th review) = a voice call about anything; Essay check = its own page (text, photo, Task 1 picture). */
'use strict';
let ORB=null;
const VOICE='Iapetus',VSTYLE='Speak as a calm, friendly British IELTS speaking examiner, at a natural pace';
const ttsCache=new Map();
/* 9 Dec: every line the Gemini voice says is kept on the phone (Cache Storage), so a line is paid from the free allowance
   only once: the fixed examiner lines and the bank questions cost nothing after the first time. */
const VCACHE='focus-voice-v1';
let VST={via:'gemini',why:''}; // what the last line used, for the note on screen
function voiceWhy(){const w=VST.why;return w==='set'?'Phone voice (Settings)':w==='rest'?'Phone voice · Gemini voice is off until tomorrow':w==='busy'?'Phone voice · Gemini voice busy, back in a minute':'Phone voice · no internet for the Gemini voice'}
function b64Blob(b64,type){const bin=atob(b64),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type})}
function pcmWav(b64,rate){const bin=atob(b64),n=bin.length,buf=new ArrayBuffer(44+n),v=new DataView(buf),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n,true);
  for(let i=0;i<n;i++)v.setUint8(44+i,bin.charCodeAt(i));return new Blob([buf],{type:'audio/wav'})}
const ttsWait=new Map();
async function ttsUrl(text){
  if(S.settings.voice==='phone')throw Object.assign(new Error('phone'),{why:'set'});
  if(ttsCache.has(text))return ttsCache.get(text);
  if(ttsWait.has(text))return ttsWait.get(text); // the same line is already on its way (prefetch)
  const p=(async()=>{
    const key='https://focus.voice/'+VOICE+'/'+encodeURIComponent(text);let c=null;
    try{c=await caches.open(VCACHE);const hit=await c.match(key);if(hit){const u=URL.createObjectURL(await hit.blob());ttsCache.set(text,u);return u}}catch(e){}
    let r,j;try{r=await fetch(AI_URL+'tts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text,voice:VOICE,style:VSTYLE})});j=await r.json().catch(()=>({error:'bad'}))}
    catch(e){throw Object.assign(new Error('offline'),{why:'offline'})}
    if(!r.ok||j.error)throw Object.assign(new Error(j.error||'tts'),{why:j.error==='rest'||j.error==='busy'?j.error:'offline'});
    const blob=/wav/.test(j.mime)?b64Blob(j.audio,'audio/wav'):pcmWav(j.audio,+((j.mime.match(/rate=(\d+)/)||[])[1]||24000));
    try{c&&await c.put(key,new Response(blob,{headers:{'content-type':'audio/wav'}}))}catch(e){}
    const url=URL.createObjectURL(blob);ttsCache.set(text,url);return url})();
  ttsWait.set(text,p);try{return await p}finally{ttsWait.delete(text)}
}
const prefetch=t=>{if(t&&S.settings.voice!=='phone')ttsUrl(t).catch(()=>{})};
/* the examiner's fixed lines (made once, then always from the phone) */
const LINES={p1:'Good morning. In this first part, I would like to ask you some questions about yourself and a familiar topic.',
  p2:'Now, I am going to give you a topic, and I would like you to talk about it for one to two minutes. You have one minute to think about what you are going to say. You can make some notes if you wish.',
  p2go:'All right. Remember, you have one to two minutes for this. Please start speaking now.',
  p3:'Thank you. Now let us talk about some more general questions related to this topic.',
  p3only:'Good morning. In this part, I would like to discuss some general questions with you.',
  end:'Thank you. That is the end of the speaking test.'};
function premake(){if(S.settings.voice==='phone'||premake.done)return;premake.done=1;
  (async()=>{for(const t of Object.values(LINES)){try{await ttsUrl(t)}catch(e){if(e.why!=='offline')return}await new Promise(r=>setTimeout(r,1500))}})()}
function phoneVoice(){const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));return vs.find(v=>/Google UK English Male/i.test(v.name))||vs.find(v=>/en-GB/i.test(v.lang)&&/male|Ryan|George|Arthur/i.test(v.name))||vs.find(v=>/en-GB/i.test(v.lang))||vs[0]}
let curAudio=null;
function stopVoice(){try{curAudio&&curAudio.pause()}catch(e){}curAudio=null;try{speechSynthesis.cancel()}catch(e){}}
/* speak: resolves when finished. orb (optional) shows speaking + the real loudness */
async function speak(text,orb){
  stopVoice();orb&&orb.state('think');
  try{const url=await ttsUrl(text);VST={via:'gemini',why:''};const a=new Audio(url);curAudio=a;orb&&orb.state('speak');
    let ac,an,raf;try{ac=new (window.AudioContext||window.webkitAudioContext)();const src=ac.createMediaElementSource(a);an=ac.createAnalyser();an.fftSize=256;src.connect(an);an.connect(ac.destination);const buf=new Uint8Array(an.fftSize);
      const lv=()=>{an.getByteTimeDomainData(buf);let s=0;for(const v of buf)s+=(v-128)*(v-128);orb&&orb.level(Math.min(1,Math.sqrt(s/buf.length)/28));raf=requestAnimationFrame(lv)};lv()}catch(e){}
    await new Promise(res=>{a.onended=res;a.onerror=res;a.play().catch(res)});cancelAnimationFrame(raf);try{ac&&ac.close()}catch(e){}
  }catch(e){ // no Gemini voice now: the phone voice, and the screen says why
    const was=VST.via;VST={via:'phone',why:e.why||'offline'};if(was!=='phone'&&e.why!=='set')toast(voiceWhy());
    orb&&orb.state('speak');await new Promise(res=>{try{const u=new SpeechSynthesisUtterance(text),v=phoneVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';u.rate=.96;u.onend=res;u.onerror=res;speechSynthesis.speak(u);setTimeout(res,Math.max(5000,text.length*95))}catch(er){res()}})}
  orb&&orb.state('idle');
}

/* ---------- the page (5th review): the speaking mock card on top, 3 equal tiles (Practice · Essay check · Ask me),
   your last checks. Ask me = a voice call about anything; Essay check = its own page. ---------- */
PAGES.coach=()=>{
  const tp=curTopic(),notes=S.ai.mem.filter(m=>!m.beat).slice(-3).reverse(),ph=S.ai.phrases.filter(p=>!p.ok);
  return {html:`${topBar('Coach',(S.settings.voice==='phone'?'Phone voice':'Voice '+VOICE)+' · '+tp.name)}
    <div class="comk" data-a="mock" data-m="exam"><canvas id="orb"></canvas>
      <div class="comk-k">${ico('mic')} Speaking mock</div><h2>${esc(tp.name)}</h2><div class="comk-s">Part 1 · 2 · 3 like the real test. The examiner speaks, you answer, you get a band.</div>
      <button class="comk-go" data-a="mock" data-m="exam">${ico('play')} Start</button></div>
    ${VST.via==='phone'&&VST.why!=='set'?`<div class="co-vnote">${ico('sound')}${esc(voiceWhy())}</div>`:''}
    <div class="co3e">
      <button class="wg co-t" data-a="mock" data-m="practice">${pic('practice')}<b>Practice</b><small>Mock test questions at your pace</small></button>
      <button class="wg co-t" data-a="open" data-p="essay">${pic('essay')}<b>Essay check</b><small>Grammar + vocabulary feedback</small></button>
      <button class="wg co-t" data-a="call">${pic('askme')}<b>Ask me</b><small>Talk about anything, by voice</small></button></div>
    ${checksHtml(4)}
    ${ph.length?`<div class="hdr">Upgrades to keep<span class="hs">${ph.length}</span></div><div class="g list">${ph.slice(-5).reverse().map(p=>`<div class="row static"><div class="rc"><div class="tx"><b>${esc(p.to)}</b><small>instead of “${esc(p.from)}”${p.why?' · '+esc(p.why):''}</small></div><button class="gpill sm" data-a="phOk" data-t="${esc(p.to)}">Keep</button><button class="mini-b red" data-a="phNo" data-t="${esc(p.to)}" aria-label="Remove">${ico('close')}</button></div></div>`).join('')}</div>`:''}
    <div class="hdr">What I noticed about you${notes.length?`<button data-a="open" data-p="memory">All</button>`:''}</div>
    ${notes.length?`<div class="g list">${notes.map(m=>`<div class="row static"><span class="ic ${{mistake:'c-red',strength:'c-grn',habit:'c-org',goal:'c-ind'}[m.k]||'c-gry'}">${ico({mistake:'target',strength:'star',habit:'laps',goal:'flag'}[m.k]||'spark')}</span><div class="rc"><div class="tx">${esc(m.t)}<small>${{mistake:'Keeps coming back',strength:'You do this well',habit:'How you speak',goal:'Your goal'}[m.k]||'Noted'}${(m.n||1)>1?' · '+m.n+' times':''}</small></div></div></div>`).join('')}</div>`:`<div class="g pad t2 pnote">After your first mock, essay or talk I note words you avoid, mistakes that repeat and how you speak.</div>`}`,
    after:el=>{try{ORB&&ORB.destroy()}catch(e){}ORB=typeof Orb!=='undefined'?Orb.mount($('#orb',el),{size:92}):null;setTimeout(premake,2500)}};
};
/* "Your last checks": mocks, checked essays and talks, newest first */
function allChecks(){return [...S.talks.filter(t=>t.band!=null).map(t=>({date:t.date,band:t.band,ic:'mic',c:'c-red',t:t.mode==='exam'?'Speaking mock':'Speaking practice',s:t.n+' answers'})),
  ...S.essays.filter(e=>e.res).map(e=>({date:e.date,band:e.res.summary?null:e.band,ic:'pen',c:'c-org',t:'Writing Task '+(e.task||2),s:(e.q||'').slice(0,60),p:'essay',id:e.key})),
  ...(S.ai.calls||[]).map((c,i)=>({date:c.date,ic:'chat',c:'c-blu',t:'Talk with the coach',s:Math.max(1,Math.round(c.secs/60))+' min · '+c.msgs.filter(m=>m.r==='u').length+' turns',p:'talk',id:String(i)}))].sort((a,b)=>a.date<b.date?1:-1)}
function checksHtml(n,bare){const L=allChecks();const row=x=>`<div class="row ${x.p?'':'static'}" ${x.p?`data-a="open" data-p="${x.p}" data-id="${esc(x.id)}"`:''}>${tile(x.ic,x.c)}<div class="rc"><div class="tx">${esc(x.t)}<small>${esc(fmtShort(x.date))}${x.s?' · '+esc(x.s):''}</small></div>${x.band!=null?`<span class="band-b">${(+x.band).toFixed(1)}</span>`:''}${x.p?chev:''}</div></div>`;
  return (bare?'':`<div class="hdr">Your last checks${L.length>n?`<button data-a="open" data-p="checks">Show all ${L.length}</button>`:''}</div>`)+(L.length?`<div class="g list">${L.slice(0,n).map(row).join('')}</div>`:`<div class="g pad t2 pnote">Your mocks, essay checks and talks show up here.</div>`)}
PAGES.checks=()=>`<div class="nav"><button class="back" data-a="back">${ico('back')}Coach</button></div><div class="lt">Your checks</div><div class="sp"></div>${checksHtml(999,1)}`;
ACT.phOk=b=>{const p=S.ai.phrases.find(x=>x.to===b.dataset.t);if(p){p.ok=true;save();buzz(8);refresh()}};
ACT.phNo=b=>{S.ai.phrases=S.ai.phrases.filter(x=>x.to!==b.dataset.t);save();refresh()};
ACT.forget=b=>{S.ai.mem=S.ai.mem.filter(m=>m.t!==b.dataset.t);save();refresh()};

/* everything it remembers, grouped, delete any */
PAGES.memory=()=>{
  const G=[['mistake','Mistakes that come back','target','c-red'],['habit','How you speak','laps','c-org'],['strength','What you do well','star','c-grn'],['goal','Your goals','flag','c-ind']];
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}Coach</button></div><div class="lt">What I noticed</div><div class="lsub">Used in every check. Delete anything that is wrong.</div>
    ${G.map(([k,n,i,c])=>{const L=S.ai.mem.filter(m=>m.k===k&&!m.beat);return L.length?`<div class="hdr">${n}</div><div class="g list">${L.map(m=>`<div class="row static">${tile(i,c)}<div class="rc"><div class="tx">${esc(m.t)}<small>${m.n||1}× · since ${esc(fmtShort(m.at||today()))}</small></div><button class="mini-b red" data-a="forget" data-t="${esc(m.t)}" aria-label="Delete">${ico('close')}</button></div></div>`).join('')}</div>`:''}).join('')||'<div class="g empty" style="margin-top:14px"><b>Nothing yet</b>It fills after your first mock or essay check.</div>'}`;
};

/* ---------- ESSAY CHECK (its own page): paste the text (word counter), or a photo of the handwriting; Task 1 / Task 2,
   the question, the Task 1 chart picture. Opened from Coach (empty) or from a Writing task (filled in). ---------- */
let ESS=null; // the draft on screen
function essayDraft(arg){
  if(!arg){let e=S.essays.find(x=>x.key==='free'&&!x.band);if(!e){e={key:'free',date:today(),task:'2',q:'',text:''};S.essays.push(e)}return e}
  const [t,i,tid]=String(arg).split('|'),C=CONTENT[tid]||{},q=(C[t==='1'?'wt1':'wt2']||[])[+i]||{},key=tid+':w'+t+':'+i;
  let e=S.essays.find(x=>x.key===key);if(!e){e={key,date:today(),task:t,q:q.q||'',text:'',topic:tid,chart:t==='1'?`files/${tid}/t1-${+i+1}.jpg`:''};S.essays.push(e)}return e;
}
PAGES.essay=arg=>{
  const e=ESS=S.essays.find(x=>x.key===arg)||essayDraft(arg),t1=e.task==='1',aim=t1?150:250;
  return {html:`<div class="nav"><button class="back" data-a="back">${ico('back')}Back</button><button class="nr" data-a="essayTimer" data-t="${e.task}">${ico('clock')}${t1?'20':'40'} min</button></div>
    <div class="lt">Essay check</div><div class="lsub">Type it, paste it, or take a photo of your copybook.</div><div class="sp"></div>
    ${segHtml('esT',[['1','Task 1 · report'],['2','Task 2 · essay']],e.task)}
    <div class="hdr">The question</div><textarea class="inp g esq" id="esQ" rows="3" placeholder="Paste the task question">${esc(e.q||'')}</textarea>
    ${t1?`<div class="hdr">Task 1 picture</div>${e.chart?`<div class="g attach"><img src="${esc(e.chart)}" alt=""><div class="at-b"><button class="gpill sm" data-a="esPick" data-k="chart">${ico('image')} Change</button><button class="gpill sm red" data-a="esDrop" data-k="chart">${ico('trash')} Remove</button></div></div>`
      :`<button class="addbox" data-a="esPick" data-k="chart">${ico('image')}<b>Attach the chart picture</b><small>The coach checks your numbers against it</small></button>`}`:''}
    <div class="hdr">Your ${t1?'report':'essay'}<span class="hs" id="wcN"></span></div>
    <textarea class="inp g essay" id="es" placeholder="Type or paste it here…">${esc(e.text||'')}</textarea>
    ${e.photo?`<div class="g attach"><img src="${e.photo}" alt=""><div class="at-b"><span class="t2">Photo of your handwriting</span><button class="gpill sm red" data-a="esDrop" data-k="photo">${ico('trash')} Remove</button></div></div>`
      :`<button class="addbox sm" data-a="esPick" data-k="photo">${ico('image')}<b>Or a photo of your handwriting</b></button>`}
    <div class="sp"></div><button class="ibig w" id="esChk">${ico('spark')} ${e.res?'Check again':'Get feedback'}</button>
    <div id="esRes">${e.res?essayRes(e.res,e):''}</div>`,
    after:el=>{const ta=$('#es',el),q=$('#esQ',el),wc=()=>{const n=(ta.value.match(/\S+/g)||[]).length;$('#wcN',el).textContent=n+' words · aim '+aim+'+';$('#wcN',el).classList.toggle('ok',n>=aim)};wc();
      ta.addEventListener('input',()=>{wc();e.text=ta.value;save()});q.addEventListener('input',()=>{e.q=q.value;save()});
      segWire($('#esT',el),v=>{e.task=v;save();refresh()});
      $('#esChk',el).onclick=()=>essayCheck(el,e)}};
};
const imgData=(src,max=1600)=>new Promise((res,rej)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.85))};im.onerror=rej;im.src=src});
ACT.esPick=b=>{const k=b.dataset.k,i=document.createElement('input');i.type='file';i.accept='image/*';if(k==='photo')i.capture='environment';
  i.onchange=async()=>{const f=i.files[0];if(!f||!ESS)return;try{const u=URL.createObjectURL(f);ESS[k]=await imgData(u);URL.revokeObjectURL(u);save();refresh()}catch(e){toast('Could not open the picture')}};i.click()};
ACT.esDrop=b=>{if(!ESS)return;ESS[b.dataset.k]='';save();refresh()};
async function essayCheck(el,e){
  const b=$('#esChk',el),words=(e.text.match(/\S+/g)||[]).length;
  if(!e.photo&&words<30){toast('Write at least 30 words, or add a photo');return}
  if(!e.q.trim()){toast('Add the question first');$('#esQ',el).focus();return}
  b.disabled=true;b.innerHTML='<span class="spin"></span> Checking…';
  try{const body={text:e.text,question:e.q,task:'Task '+e.task};
    if(e.task==='1'&&e.chart)body.chart=e.chart.startsWith('data:')?e.chart:await imgData(e.chart).catch(()=>undefined);
    if(e.photo)body.photo=e.photo;
    const r=await ai('write',body);e.res=r;delete e.band;e.done=1;e.date=today();if(r.transcript&&!e.text.trim())e.text=r.transcript;
    (r.marked||[]).slice(0,30).forEach(m=>{if(m.kind==='grammar'||m.kind==='word')S.mistakes.push({from:m.from,to:m.to,why:m.why,at:today(),src:'essay'})});save();refresh();reward('Checked',(r.marked||[]).length+' fixes');
  }catch(err){toast(err.message);b.disabled=false;b.innerHTML=ico('spark')+' Get feedback'}
}
function essayRes(r,e){
  const cr=r.crit||{},nm={tr:'Task',cc:'Coherence',lr:'Vocabulary',gra:'Grammar'},text=(e&&e.text)||'';
  const missed=aiProfile().targetWords.filter(w=>!new RegExp('\\b'+w.split(' ')[0].replace(/[^a-z-]/gi,''),'i').test(text)).slice(0,6);
  if(r.summary!=null){ /* 9 Dec, his words: no band, "feedback on vocab and grammar and suggests improvements" */
    const M=r.marked||[],gr=M.filter(m=>m.kind==='grammar'||m.kind==='punct'),vo=M.filter(m=>m.kind!=='grammar'&&m.kind!=='punct');
    const fixes=(L,t)=>L.length?sec(t,L.length+'',`<div class="g list">${L.map(m=>`<div class="row static"><div class="rc"><div class="tx"><s>${esc(m.from)}</s> → <b>${esc(m.to)}</b><small>${esc(m.why)}</small></div></div></div>`).join('')}</div>`):'';
    return `<div class="g pad" style="margin-top:14px;line-height:1.5;font-size:15.5px"><b style="display:block;margin-bottom:4px">Your language</b>${esc(r.summary)}</div>
    ${(r.good||[]).length?sec('What you did well','',`<div class="g list">${r.good.map(g=>`<div class="row static">${tile('star','c-grn')}<div class="rc"><div class="tx">${esc(g.t)}${g.ex?`<small>“${esc(g.ex)}”</small>`:''}</div></div></div>`).join('')}</div>`):''}
    ${(r.tips||[]).length?sec('How to improve','',`<div class="g list">${r.tips.map((t,i)=>`<div class="row static"><span class="band-b sm">${i+1}</span><div class="rc"><div class="tx">${esc(t.t)}${t.from?`<small><s>${esc(t.from)}</s><br><b style="color:#15171C">${esc(t.to||'')}</b></small>`:''}</div></div></div>`).join('')}</div>`):''}
    ${fixes(gr,'Grammar fixes')}${fixes(vo,'Vocabulary fixes')}
    ${missed.length?sec('Topic words you did not use','try one',`<div class="g pad"><div class="subs">${missed.map(w=>`<span>${esc(w)}</span>`).join('')}</div></div>`):''}
    ${(r.synonyms||[]).length?sec('Better words','',`<div class="g list">${r.synonyms.map(s=>`<div class="row static"><div class="rc"><div class="tx"><b>${esc(s.word)}</b><small>${esc((s.alts||[]).join(' · '))}</small></div></div></div>`).join('')}</div>`):''}
    ${r.better?sec('Your weakest paragraph, better','',`<div class="g pad" style="line-height:1.55;font-size:15.5px">${esc(r.better)}</div>`):''}`;
  }
  return `<div class="jc jband" style="--c:#4338FF"><div><small>Your band</small><b data-grow="${r.band||0}">0</b></div>
    <div class="crit">${Object.keys(nm).map(k=>cr[k]?`<div><b>${cr[k].band}</b><small>${nm[k]}</small></div>`:'').join('')}</div></div>
    ${Object.keys(nm).some(k=>cr[k]&&cr[k].why)?`<div class="g list" style="margin-top:12px">${Object.keys(nm).map(k=>cr[k]&&cr[k].why?`<div class="row static"><span class="band-b sm">${cr[k].band}</span><div class="rc"><div class="tx">${nm[k]}<small>${esc(cr[k].why)}</small></div></div></div>`:'').join('')}</div>`:''}
    ${(r.marked||[]).length?sec('Fix these',r.marked.length+'',`<div class="g list">${r.marked.map(m=>`<div class="row static"><div class="rc"><div class="tx"><s>${esc(m.from)}</s> → <b>${esc(m.to)}</b><small>${esc(m.why)}</small></div></div></div>`).join('')}</div>`):''}
    ${missed.length?sec('Topic words you did not use','try one',`<div class="g pad"><div class="subs">${missed.map(w=>`<span>${esc(w)}</span>`).join('')}</div></div>`):''}
    ${(r.synonyms||[]).length?sec('Better words','',`<div class="g list">${r.synonyms.map(s=>`<div class="row static"><div class="rc"><div class="tx"><b>${esc(s.word)}</b><small>${esc((s.alts||[]).join(' · '))}</small></div></div></div>`).join('')}</div>`):''}
    ${r.better?sec('Your weakest paragraph, better','',`<div class="g pad" style="line-height:1.55;font-size:15.5px">${esc(r.better)}</div>`):''}`;
}
ACT.essayTimer=b=>openClock('timer',{start:{mode:'timer',secs:(b.dataset.t==='1'?20:40)*60,label:'Writing Task '+b.dataset.t,ref:{title:'Writing Task '+b.dataset.t}}});

/* ---------- ASK ME: a voice call (big orb, you talk, it answers by voice, about anything; the transcript stays) ---------- */
const GREET=['Hey! How is your day going so far?','Hi there. What have you been up to today?','Hello! Anything interesting happen today?','Hey, good to hear you. What is on your mind?'];
ACT.call=()=>startCall();
function startCall(){
  /* 9 Dec: no SpeechRecognition any more (on Android it plays the Google beep at every start and stop). The app keeps one
     microphone stream open for the whole call, records each turn itself, notices when he stops talking (1.3 s of quiet)
     and sends the audio to the AI, which writes what he said and answers in one go. */
  if(!window.MediaRecorder||!navigator.mediaDevices){toast('Voice talk needs Chrome');return}
  const C={msgs:[],on:true,muted:false,t0:Date.now(),rec:null,busy:false,ms:null,ac:null,an:null,buf:null,iv:0,stopRec:null};
  const el=document.createElement('div');el.className='full call';$('#app').appendChild(el);
  el.innerHTML=`<div class="fbar"><span></span><span class="cl-t" id="clT">0:00</span><span></span></div>
    <div class="cl-top"><div class="cl-who">Coach</div><div class="cl-st" id="clS">Calling…</div></div>
    <div class="cl-orb" id="clO"><canvas id="clOrb"></canvas></div><div class="cl-live" id="clL"></div>
    <div class="fbody cl-tr" id="clTr"></div>
    <div class="cl-bar"><button class="cl-b" id="clMute">${ico('mic')}<span>Mute</span></button><button class="cl-b end" id="clEnd">${ico('close')}<span>End</span></button></div>`;
  const orb=typeof Orb!=='undefined'?Orb.mount($('#clOrb',el),{size:210}):null;
  const st=t=>{$('#clS',el).textContent=t},tick=setInterval(()=>{const s=Math.round((Date.now()-C.t0)/1000);$('#clT',el).textContent=Math.floor(s/60)+':'+pad2(s%60)},1000);
  const draw=()=>{$('#clTr',el).innerHTML=C.msgs.map(m=>`<div class="cl-m ${m.r}">${esc(m.t)}${m.note&&m.note.to?`<small>Say it like this: <b>${esc(m.note.to)}</b></small>`:''}</div>`).join('');const tr=$('#clTr',el);tr.scrollTop=tr.scrollHeight};
  const close=fromBack=>{if(!C.on)return;C.on=false;clearInterval(tick);C.stopRec&&C.stopRec();try{C.ms&&C.ms.getTracks().forEach(t=>t.stop());C.ac&&C.ac.close()}catch(e){}stopVoice();orb&&orb.destroy();
    if(C.msgs.some(m=>m.r==='u')){(S.ai.calls=S.ai.calls||[]).push({date:today(),at:C.t0,secs:Math.round((Date.now()-C.t0)/1000),msgs:C.msgs});
      C.msgs.forEach(m=>{if(m.note&&m.note.to&&!S.ai.phrases.some(p=>p.to===m.note.to))S.ai.phrases.push({from:m.note.from||'',to:m.note.to,why:'from your talk',ok:false,at:today()})});save()}
    el.classList.remove('on');setTimeout(()=>el.remove(),550);if(!fromBack)dropLayer(onBack);if(tab==='coach')refreshSoon()};
  const onBack=()=>close(true);addLayer(onBack);$('#clEnd',el).onclick=()=>close(false);
  $('#clMute',el).onclick=()=>{C.muted=!C.muted;$('#clMute',el).classList.toggle('on',C.muted);$('#clMute span',el).textContent=C.muted?'Unmute':'Mute';
    if(C.muted){C.stopRec&&C.stopRec();orb&&orb.state('idle');st('Muted')}else if(!C.busy)listen()};
  $('#clO',el).onclick=()=>{if(C.busy==='speak'){stopVoice();C.busy=false;listen()}}; // tap the orb = interrupt and talk
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
  const say=async t=>{C.busy='speak';st('Speaking…');await speak(t,orb);C.busy=false};
  async function mic(){
    if(C.ms)return true;
    try{C.ms=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
    catch(e){toast('The microphone is blocked');C.muted=true;$('#clMute',el).classList.add('on');st('Microphone blocked');return false}
    C.ac=new (window.AudioContext||window.webkitAudioContext)();C.an=C.ac.createAnalyser();C.an.fftSize=512;C.ac.createMediaStreamSource(C.ms).connect(C.an);C.buf=new Uint8Array(C.an.fftSize);return true;
  }
  const level=()=>{C.an.getByteTimeDomainData(C.buf);let s=0;for(let i=0;i<C.buf.length;i++){const d=(C.buf[i]-128)/128;s+=d*d}return Math.sqrt(s/C.buf.length)};
  async function listen(){
    if(!C.on||C.muted||C.busy||C.rec)return;
    if(!await mic()||!C.on||C.muted||C.busy||C.rec)return;
    try{C.ac.state==='suspended'&&C.ac.resume()}catch(e){}
    const chunks=[],rec=new MediaRecorder(C.ms);C.rec=rec;rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);rec.start(250);
    st('Listening…');orb&&orb.state('listen');$('#clL',el).textContent='';
    const t0=performance.now();let prev=t0,floor=0,nF=0,spoke=0,loud=0,talk=0;
    const finish=keep=>{if(C.rec!==rec)return;C.rec=null;clearInterval(C.iv);
      rec.onstop=()=>{orb&&orb.state('idle');if(!C.on)return;if(keep)answer(new Blob(chunks,{type:rec.mimeType||'audio/webm'}));else if(!C.muted)listen()};try{rec.stop()}catch(e){}};
    C.stopRec=()=>{if(C.rec!==rec)return;C.rec=null;clearInterval(C.iv);rec.onstop=null;try{rec.stop()}catch(e){}};
    C.iv=setInterval(()=>{const now=performance.now(),lv=level(),dt=now-prev;prev=now;
      if(now-t0<350){floor=(floor*nF+lv)/(++nF);return} // the room's own noise, measured first
      const thr=Math.max(.022,floor*2.6);orb&&orb.level(Math.min(1,lv*7));
      if(lv>thr){talk+=dt;loud=now;if(!spoke&&talk>200){spoke=now;$('#clL',el).textContent='…'}}else if(!spoke)talk=Math.max(0,talk-dt);
      if(spoke&&(now-loud>1300||now-spoke>45000))finish(true);   // he stopped talking (or 45 s)
      else if(!spoke&&now-t0>25000)finish(false);                 // nothing said: start a fresh recording
    },50);
  }
  async function answer(blob){
    C.busy='think';st('Thinking…');orb&&orb.state('think');let r=null;
    try{r=await ai('talk',{msgs:C.msgs.slice(-16),audio:await toB64(blob),mime:blob.type})}catch(e){toast(e.message)}
    if(!C.on)return;const heard=String((r&&r.heard)||'').trim();
    if(!heard||!r.reply){C.busy=false;listen();return}   // noise or silence: just keep listening
    C.msgs.push({r:'u',t:heard});C.msgs.push({r:'a',t:String(r.reply),note:r.note||null});draw();C.busy=false;await say(String(r.reply));if(C.on)listen();
  }
  (async()=>{const g=GREET[Math.floor(Math.random()*GREET.length)];C.msgs.push({r:'a',t:g});draw();await say(g);listen()})();
}
/* a saved talk */
PAGES.talk=i=>{const c=(S.ai.calls||[])[+i];if(!c)return '<div class="empty">Not found</div>';
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}Coach</button></div><div class="lt">Your talk</div><div class="lsub">${esc(fmtShort(c.date))} · ${Math.max(1,Math.round(c.secs/60))} min</div>
    <div class="msgs">${c.msgs.map(m=>`<div class="bub ${m.r}">${esc(m.t)}${m.note&&m.note.to?`<div class="b-note">Say it like this: <b>${esc(m.note.to)}</b></div>`:''}${m.r==='a'?`<div class="b-act"><button data-a="sayT" data-t="${esc(m.t)}">${ico('sound')} Hear</button></div>`:''}</div>`).join('')}</div>`};
ACT.sayT=b=>speak(b.dataset.t);

/* ---------- speaking mock ---------- */
ACT.talk=()=>startCall();
ACT.mock=b=>{const mode=b.dataset.m;
  sheet(sbar(mode==='exam'?'Speaking mock':'Practice','Cancel','')+`<div class="sbody"><div class="g list">
    ${[['full','Full test','Part 1 · 2 · 3 · about 12 minutes'],['1','Part 1','4 short questions · 4 minutes'],['2','Part 2','Cue card: 1 min to prepare, 2 min to talk'],['3','Part 3','Discussion · the examiner follows up on your answers']].map(([k,n,d])=>`<div class="row" data-k="${k}">${tile(k==='full'?'mic':'chat',k==='full'?'c-red':'c-ind')}<div class="rc"><div class="tx">${n}<small>${d}</small></div>${chev}</div></div>`).join('')}</div>
    <div class="foot">${mode==='exam'?'The examiner reads each question in the '+VOICE+' voice. Recording starts by itself.':'You read each question and tap the mic when ready.'} Headphones help.</div></div>`,{after:(el,close)=>{
      $$('[data-k]',el).forEach(r=>r.onclick=()=>{close();setTimeout(()=>startMock(mode,r.dataset.k),320)})}});
};
function mockQuestions(part,tid){
  const tp=tid?topicById(tid):curTopic(),C=CONTENT[tp.id]||CONTENT.food,pick=(a,n)=>a.slice().sort(()=>Math.random()-.5).slice(0,n);
  const p1=pick(C.sp1,4).map(q=>({p:1,q:q.q,secs:45})),p2=pick(C.sp2,1).map(q=>({p:2,q:q.q,b:q.b,secs:120,prep:60})),p3=pick(C.sp3,3).map(q=>({p:3,q:q.q,secs:80}));
  return part==='1'?p1:part==='2'?p2:part==='3'?p3:[...p1,...p2,...p3];
}
/* 9 Dec (his answer): a MIX, like a real examiner. The questions come from the real exam bank; after each answer the examiner
   (worker /focus/turn) hears it, reacts to what he said in a few words, and asks 1-2 follow-ups built on it:
   Part 1 one, Part 2 one rounding-off question, Part 3 up to two. If the live examiner is not reachable, the test goes on
   with the bank questions. */
const FU_MAX={1:1,2:1,3:2};
const toB64=blob=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.readAsDataURL(blob)});
const inTime=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),ms))]);
function startMock(mode,part='full',tid){
  const tp=tid?topicById(tid):curTopic();
  const M={mode,qs:mockQuestions(part,tp.id),i:0,res:[],jobs:[],hist:[],rec:null,stream:null,off:false,lastP:0};
  const el=document.createElement('div');el.className='full mock';$('#app').appendChild(el);
  el.innerHTML=`<div class="fbar"><button class="ck-x" id="mX">${ico('close')}</button><div class="mk-prog" id="mProg"></div><span style="width:40px"></span></div>
    <div class="fbody mbody"><div class="mk-part" id="mP"></div><div class="mk-v" id="mV" hidden></div><canvas id="mOrb"></canvas><div class="mq" id="mQ"></div><div class="mcue" id="mB"></div>
      <div class="mk-bar"><i id="mBar"></i></div><div class="mst" id="mS"></div><button class="mk-btn" id="mGo"></button><div class="mhint" id="mH"></div></div>`;
  const orb=typeof Orb!=='undefined'?Orb.mount($('#mOrb',el),{size:190}):null;
  const close=fromBack=>{M.off=true;stopRec(true);stopVoice();orb&&orb.destroy();el.classList.remove('on');setTimeout(()=>el.remove(),550);if(!fromBack)dropLayer(onBack);if(tab==='coach')refreshSoon()};
  const onBack=()=>close(true);addLayer(onBack);$('#mX',el).onclick=()=>close(false);
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
  const prog=()=>{$('#mProg',el).innerHTML=M.qs.map((q,i)=>`<i class="${i<M.i?'d':i===M.i?'c':''}${q.fu?' f':''}"></i>`).join('')};
  const vnote=()=>{const v=$('#mV',el);if(!v)return;const on=VST.via==='phone'&&VST.why!=='set';v.hidden=!on;if(on)v.textContent=voiceWhy()};
  const say=async t=>{if(M.off)return;await speak(t,orb);vnote()};
  let tLim=0,lvT=0,ac=null,t0=0,quiet=0,spoke=0;
  const bar=k=>{$('#mBar',el).style.transform=`scaleX(${clamp(k,0,1)})`};
  const stopRec=silent=>{clearTimeout(tLim);cancelAnimationFrame(lvT);if(M.rec&&M.rec.state!=='inactive'){M.rec._silent=silent;M.rec.stop()}if(M.stream)M.stream.getTracks().forEach(t=>t.stop());M.stream=null;try{ac&&ac.close()}catch(e){}ac=null};
  const btn=(kind)=>{const b=$('#mGo',el);b.className='mk-btn '+kind;b.innerHTML=kind==='rec'?`<span class="sq"></span>Done`:kind==='mic'?`${ico('mic')}Answer`:kind==='skip'?'Start now':'';b.disabled=kind==='wait'};
  const show=async()=>{
    if(M.off)return;const q=M.qs[M.i];if(!q)return finish();prog();
    $('#mP',el).textContent='Part '+q.p+(q.p===2&&!q.fu?' · cue card':q.fu?' · follow-up':'');$('#mS',el).textContent='';bar(0);
    const cue=q.b?'<div>You should say:</div><ul>'+q.b.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'';
    if(M.mode==='exam'){
      if(q.p!==M.lastP){$('#mQ',el).textContent='';$('#mB',el).innerHTML='';$('#mH',el).textContent='Listen…';btn('wait');
        if(q.p===1){await say(LINES.p1);await say('Let us talk about '+tp.name.toLowerCase()+'.')}
        else if(q.p===2)await say(LINES.p2);else await say(M.lastP?LINES.p3:LINES.p3only);
        if(M.off)return}
      M.lastP=q.p;$('#mQ',el).textContent=q.q;$('#mB',el).innerHTML=cue;btn('wait');$('#mH',el).textContent='Listen…';
      if(!q.said)await say(q.q);if(M.off)return;
      const nx=M.qs.slice(M.i+1).find(x=>!x.fu);if(nx)prefetch(nx.q); // the next bank question is ready before he finishes
    }else{M.lastP=q.p;$('#mQ',el).textContent=q.q;$('#mB',el).innerHTML=cue}
    if(q.prep){ // Part 2: one minute to think, countdown, then talk
      $('#mH',el).textContent='One minute to prepare. Make notes in your copybook.';btn('skip');const s0=Date.now();
      await new Promise(res=>{$('#mGo',el).onclick=res;const tk=()=>{if(M.off)return res();const k=(Date.now()-s0)/1000/q.prep;bar(k);$('#mS',el).textContent='Prepare · '+fmtClock(Math.max(0,q.prep-(Date.now()-s0)/1000));if(k>=1)return res();requestAnimationFrame(tk)};tk()});
      if(M.off)return;bar(0);if(M.mode==='exam')await say(LINES.p2go)}
    if(M.mode==='exam'&&!M.off)record();else{btn('mic');$('#mH',el).textContent='Tap Answer when you are ready.';$('#mGo',el).onclick=()=>record()}
  };
  const record=async()=>{
    try{M.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){toast('The microphone is blocked');btn('mic');$('#mGo',el).onclick=()=>record();return}
    const q=M.qs[M.i],chunks=[],rec=new MediaRecorder(M.stream);M.rec=rec;rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
    ac=new (window.AudioContext||window.webkitAudioContext)();const an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(M.stream).connect(an);const buf=new Uint8Array(an.fftSize);
    t0=Date.now();quiet=0;spoke=0;let lastT=t0;
    const minTalk=q.p===2&&!q.fu?60000:q.fu?3000:6000;
    const lv=()=>{an.getByteTimeDomainData(buf);let s=0;for(const v of buf)s+=(v-128)*(v-128);const L=Math.sqrt(s/buf.length);orb&&orb.level(Math.min(1,L/30));
      const now=Date.now(),dt=now-lastT;lastT=now;if(L>6){spoke+=dt;quiet=0}else quiet+=dt;const el2=(now-t0)/1000;bar(el2/q.secs);$('#mS',el).textContent=fmtClock(el2)+' / '+fmtClock(q.secs);
      // stops by itself after 3 s of silence once he has really talked (Part 2: after a minute)
      if(M.mode==='exam'&&spoke>minTalk&&quiet>3000)return stopRec(false);lvT=requestAnimationFrame(lv)};lv();
    orb&&orb.state('listen');btn('rec');$('#mH',el).textContent=M.mode==='exam'?'Speak. I move on when you stop, or tap Done.':'Tap Done when you finish.';$('#mGo',el).onclick=()=>stopRec(false);
    tLim=setTimeout(()=>stopRec(false),q.secs*1000+(q.p===2&&!q.fu?0:15000));
    rec.onstop=async()=>{if(rec._silent)return;orb&&orb.state('idle');const blob=new Blob(chunks,{type:rec.mimeType||'audio/webm'}),idx=M.res.length;M.res.push({q});
      M.jobs.push(check(blob,q,idx));if(M.mode==='exam')await turn(blob,q);if(M.off)return;M.i++;show()};
    rec.start();
  };
  const turn=async(blob,q)=>{ // the examiner hears the answer, reacts, and maybe asks a follow-up on it
    btn('wait');$('#mH',el).textContent='';$('#mS',el).textContent='';orb&&orb.state('think');
    const want=(q.depth||0)<FU_MAX[q.p]&&!(q.p===2&&q.fu);
    try{const r=await inTime(ai('turn',{audio:await toB64(blob),mime:blob.type,question:q.q,part:q.p,topic:tp.name,history:M.hist.slice(-6),follow:want}),14000);
      M.hist.push({q:q.q,a:r.transcript||''});if(M.off)return;
      const fol=want&&r.follow?String(r.follow).replace(/^["'\s]+|["'\s]+$/g,''):'',react=String(r.react||'').trim();
      if(fol){M.qs.splice(M.i+1,0,{p:q.p,q:fol,secs:q.p===3?70:35,depth:(q.depth||0)+1,fu:1,said:1});prog();
        $('#mP',el).textContent='Part '+q.p+' · follow-up';$('#mQ',el).textContent=fol;$('#mB',el).innerHTML='';
        await say(react?react+' '+fol:fol)}
      else if(react)await say(react);
    }catch(e){orb&&orb.state('idle')} // no live examiner now: on to the next bank question
  };
  const check=async(blob,q,idx)=>{ // marked in the background while the test goes on
    try{const r=await ai('speak',{audio:await toB64(blob),mime:blob.type,question:q.q,topic:tp.name});M.res[idx].r=r}catch(e){M.res[idx].err=e.message}
  };
  const finish=async()=>{
    prog();btn('wait');$('#mP',el).textContent='Checking';$('#mQ',el).textContent='Thank you. That is the end of the test.';$('#mB',el).innerHTML='';$('#mS',el).textContent='';$('#mH',el).textContent='Checking your answers…';bar(1);
    orb&&orb.state('think');if(M.mode==='exam')say(LINES.end);
    await Promise.all(M.jobs);if(M.off)return;
    const ok=M.res.filter(x=>x.r),avg=k=>ok.length?Math.round(ok.reduce((a,x)=>a+(+((x.r.crit||{})[k])||+x.r.band||0),0)/ok.length*2)/2:null,band=ok.length?Math.round(ok.reduce((a,x)=>a+(+x.r.band||0),0)/ok.length*2)/2:null;
    const ups=[];ok.forEach(x=>(x.r.mistakes||[]).forEach(m=>{if(m.from&&m.to&&!ups.some(u=>u.to===m.to))ups.push(m)}));
    if(band!=null){S.talks.push({date:today(),band,mode:M.mode,n:ok.length,topic:tp.id,crit:{fc:avg('fc'),lr:avg('lr'),gra:avg('gra'),p:avg('p')}});ups.slice(0,12).forEach(u=>{if(!S.ai.phrases.some(p=>p.to===u.to))S.ai.phrases.push({from:u.from,to:u.to,why:u.why,ok:false,at:today()})});save()}
    orb&&orb.state('idle');
    $('.mbody',el).innerHTML=`<div class="mres"><small>Your band</small><div class="mk-band">${band==null?'—':band}</div>
        ${band!=null?`<div class="mk-crit">${[['fc','Fluency'],['lr','Vocabulary'],['gra','Grammar'],['p','Pronunciation']].map(([k,n])=>`<div><b>${avg(k)}</b><span>${n}</span></div>`).join('')}</div>`:`<div style="opacity:.7;margin-top:8px">${esc((M.res.find(x=>x.err)||{}).err||'No answer was checked.')}</div>`}</div>
      ${ups.length?`<div class="mcard"><small>Natural upgrades · keep the ones you want</small>${ups.slice(0,12).map((u,i)=>`<div class="up"><div><s>${esc(u.from)}</s> → <b>${esc(u.to)}</b><span>${esc(u.why||'')}</span></div><button data-i="${i}">Keep</button></div>`).join('')}</div>`:''}
      ${M.res.map((x,i)=>`<div class="mcard"><small>Part ${x.q.p} · ${x.q.fu?'follow-up':'question'} ${i+1}${x.r?' · band '+x.r.band:''}</small><b>${esc(x.q.q)}</b>
        ${x.r?`<div class="mtr">${esc(x.r.transcript||'')}</div>${(x.r.fixes||[]).length?'<ul>'+x.r.fixes.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul>':''}
          ${x.r.band8?`<details><summary>Band 8 version</summary><div class="b8">${esc(x.r.band8)}</div><button class="mk-say" data-i="${i}">${ico('sound')} Hear it</button></details>`:''}`:`<div class="mtr">${esc(x.err||'Not checked')}</div>`}</div>`).join('')}
      <button class="btn wh w" id="mDone" style="margin-top:16px">Done</button>`;
    $$('.up button',el).forEach(b=>b.onclick=()=>{const u=ups[+b.dataset.i],p=S.ai.phrases.find(x=>x.to===u.to);if(p){p.ok=true;save()}b.textContent='Kept';b.disabled=true;buzz(6)});
    $$('.mk-say',el).forEach(b=>b.onclick=()=>speak(M.res[+b.dataset.i].r.band8));
    $('#mDone',el).onclick=()=>close(false);if(band!=null)reward('Mock done','band '+band);
  };
  show();
}
