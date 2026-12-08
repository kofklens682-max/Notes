/* Focus 2 — Coach (rebuilt 8 Dec after his review). Siri-like page: the orb in the middle, one big button for the speaking
   mock, Practice and Chat beside it. The voice = Gemini "Iapetus" (his pick) through the worker /focus/tts; the phone's best
   English voice takes over when the free voice allowance is used up.
   Mock: choose Full test / Part 1 / Part 2 / Part 3. Exam mode = the examiner reads, recording starts by itself, stops when you
   tap Done or after a few seconds of silence. Part 2 = 1 minute to prepare with a countdown, then 2 minutes. Each answer is
   checked in the background (/focus/speak) while the next question comes, like a real test. Practice = you read the questions.
   Result: band + 4 criteria, every answer with what you said, a Band 8 version, fixes, and upgrades to approve.
   Chat = iMessage: bubbles, typing dots, tap the speaker to hear a reply, save a phrase into your words. */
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

/* ---------- the page ---------- */
PAGES.coach=()=>{
  const T=today(),tp=paused(T)?topicOfWeek(0):topicFor(T),last=S.ai.chat.filter(m=>m.r==='a').pop();
  const notes=S.ai.mem.filter(m=>!m.beat).slice(-3).reverse(),ph=S.ai.phrases.filter(p=>!p.ok),tk=S.talks.slice(-1)[0];
  const greet=`This week is ${tp.name}. Ready for a speaking mock?`;
  return {html:`<div class="top"><div><div class="ds">${esc(tp.name)} · ${S.settings.voice==='phone'?'phone voice':'voice '+VOICE}</div><h1>Coach</h1></div><div class="acts"><button class="rb" data-a="open" data-p="chat" aria-label="Chat">${ico('chat')}</button></div></div>
    <div class="co-stage"><canvas id="orb"></canvas><div class="co-say" id="coSay">${esc(last&&Date.now()-last.at<36e5?last.t:greet)}</div>${VST.via==='phone'&&VST.why!=='set'?`<div class="co-vnote">${ico('sound')}${esc(voiceWhy())}</div>`:''}</div>
    <button class="co-main" data-a="mock" data-m="exam">${ico('mic')}<span><b>Speaking mock</b><small>I ask, you answer by voice · like the real test</small></span></button>
    <div class="co-what">What I do for you</div>
    <div class="co-two co3"><button class="g" data-a="mock" data-m="practice">${tile('read','c-ind')}<b>Practice</b><small>Speaking questions at your pace, a band after</small></button>
      <button class="g" data-a="essayCk">${tile('pen','c-org')}<b>Essay check</b><small>Write a Task 1 or 2, get a band + fixes</small></button>
      <button class="g" data-a="open" data-p="chat">${tile('chat','c-blu')}<b>Ask me</b><small>Grammar, a word, an idea, what to do</small></button></div>

    ${tk?`<div class="hdr">Last mock</div><div class="g pad co-last"><div><b>${tk.band}</b><small>band</small></div><span>${esc(fmtShort(tk.date))} · ${tk.n} answers · ${tk.mode==='exam'?'Exam mode':'Practice'}</span></div>`:''}
    ${ph.length?`<div class="hdr">Upgrades to approve<span class="t2" style="text-transform:none;font-weight:500">${ph.length}</span></div><div class="g list">${ph.slice(-5).reverse().map(p=>`<div class="row static"><div class="rc"><div class="tx"><b>${esc(p.to)}</b><small>instead of “${esc(p.from)}”${p.why?' · '+esc(p.why):''}</small></div><button class="pill" data-a="phOk" data-t="${esc(p.to)}">Keep</button><button class="mini-b red" data-a="phNo" data-t="${esc(p.to)}">−</button></div></div>`).join('')}</div>`:''}
    <div class="hdr">What I noticed about you<button data-a="open" data-p="memory">All</button></div>
    ${notes.length?notes.map(m=>`<div class="g pad co-note"><span class="ic ${{mistake:'c-red',strength:'c-grn',habit:'c-org',goal:'c-ind'}[m.k]||'c-gry'}">${ico({mistake:'target',strength:'star',habit:'laps',goal:'flag'}[m.k]||'spark')}</span><div><b>${esc(m.t)}</b><small>${{mistake:'Keeps coming back',strength:'You do this well',habit:'How you speak',goal:'Your goal'}[m.k]||'Noted'}${(m.n||1)>1?' · '+m.n+' times':''}</small></div></div>`).join(''):`<div class="g pad t2" style="font-size:15px;line-height:1.45">After your first mock or essay I note words you avoid, mistakes that repeat, topics you know well or badly, and how you speak.</div>`}
    <div class="hdr">Tonight · ${S.settings.wrap}</div><div class="g pad wrap">${wrapText()}</div>`,
    after:el=>{try{ORB&&ORB.destroy()}catch(e){}ORB=typeof Orb!=='undefined'?Orb.mount($('#orb',el),{size:230}):null;setTimeout(premake,2500)}};
};
function wrapText(){
  const T=today(),m=focusMins(T),tp=topicFor(T),st=paused(T)?null:stopOf(T),dn=st&&stopDone(tp.id,st.k);
  return `<b style="font-size:17px">${m?m+' minutes of focus today':'No focus logged yet today'}</b><div class="t2" style="margin-top:4px;font-size:14.5px;line-height:1.45">${st?(dn?'Today’s day is done: '+esc(st.name)+'.':'Today: '+esc(st.name)+'. Still open, no pressure.'):'Exam season: revision first.'} This week: ${weekMins(0)} min.</div>`;
}
ACT.essayCk=()=>{switchTab('learn');setTimeout(()=>push('day','write'),250)};
ACT.phOk=b=>{const p=S.ai.phrases.find(x=>x.to===b.dataset.t);if(p){p.ok=true;save();buzz(8);refresh()}};
ACT.phNo=b=>{S.ai.phrases=S.ai.phrases.filter(x=>x.to!==b.dataset.t);save();refresh()};
ACT.forget=b=>{S.ai.mem=S.ai.mem.filter(m=>m.t!==b.dataset.t);save();refresh()};

/* everything it remembers, grouped, delete any */
PAGES.memory=()=>{
  const G=[['mistake','Mistakes that come back','target','c-red'],['habit','How you speak','laps','c-org'],['strength','What you do well','star','c-grn'],['goal','Your goals','flag','c-ind']];
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}Coach</button></div><div class="lt">What I noticed</div><div class="lsub">Used in every check. Delete anything that is wrong.</div>
    ${G.map(([k,n,i,c])=>{const L=S.ai.mem.filter(m=>m.k===k&&!m.beat);return L.length?`<div class="hdr">${n}</div><div class="g list">${L.map(m=>`<div class="row static">${tile(i,c)}<div class="rc"><div class="tx">${esc(m.t)}<small>${m.n||1}× · since ${esc(fmtShort(m.at||today()))}</small></div><button class="mini-b red" data-a="forget" data-t="${esc(m.t)}">−</button></div></div>`).join('')}</div>`:''}).join('')||'<div class="g empty" style="margin-top:14px"><b>Nothing yet</b>It fills after your first mock or essay check.</div>'}`;
};

/* ---------- chat (iMessage) ---------- */
let typing=false;
PAGES.chat=()=>({html:`<div class="nav"><button class="back" data-a="back">${ico('back')}Coach</button><b>Coach</b><button class="nr" data-a="chatClear">Clear</button></div>
  <div class="msgs" id="msgs">${S.ai.chat.length?'':`<div class="m-hint">Ask about grammar, a word, an essay idea, or what to do now. I know this week’s topic, words and grammar.</div>`}
    ${S.ai.chat.map((m,i)=>`<div class="bub ${m.r}">${esc(m.t)}${m.r==='a'?`<div class="b-act"><button data-a="chatSay" data-i="${i}">${ico('sound')}</button><button data-a="chatSave" data-i="${i}">${ico('star')} Save</button></div>`:''}</div>`).join('')}
    ${typing?'<div class="bub a typing"><i></i><i></i><i></i></div>':''}</div>
  <div class="m-bar"><input id="cq" placeholder="Message" enterkeyhint="send" autocomplete="off"><button id="cGo" aria-label="Send">${ico('chev')}</button></div>`,
  after:el=>{const m=$('#msgs',el);el.scrollTop=el.scrollHeight;const go=()=>{const i=$('#cq',el),t=i.value.trim();if(!t||typing)return;i.value='';chatSend(t)};$('#cGo',el).onclick=go;$('#cq',el).onkeydown=e=>{if(e.key==='Enter')go()}}});
async function chatSend(t){
  S.ai.chat.push({r:'u',t,at:Date.now()});typing=true;save();refresh();scrollChat();
  try{const r=await ai('coach',{msgs:S.ai.chat.slice(-12)});S.ai.chat.push({r:'a',t:r.reply||'…',at:Date.now()});
    if(r.suggest&&r.suggest.title)S.tasks.push({id:uid(),date:r.suggest.day==='tomorrow'?addDays(today(),1):today(),from:'',mins:+r.suggest.min||20,title:r.suggest.title,done:false,from_ai:1})}
  catch(e){S.ai.chat.push({r:'a',t:e.message,at:Date.now()})}
  typing=false;save();refresh();scrollChat();
}
function scrollChat(){const v=stack[stack.length-1];if(v&&v.page==='chat')requestAnimationFrame(()=>v.el.scrollTop=v.el.scrollHeight)}
ACT.chatSay=b=>speak(S.ai.chat[+b.dataset.i].t);
ACT.chatSave=b=>{const t=S.ai.chat[+b.dataset.i].t;formSheet('Save to your words',[{k:'to',label:'Phrase',type:'text',value:t.length<60?t:'',ph:'the phrase to keep'}],v=>{if(!v.to)return 'Write the phrase';S.ai.phrases.push({from:'chat',to:v.to,ok:true,at:today()})})};
ACT.chatClear=()=>{S.ai.chat=[];save();refresh()};

/* ---------- speaking mock ---------- */
ACT.talk=()=>startMock('practice');
ACT.mock=b=>{const mode=b.dataset.m;
  sheet(sbar(mode==='exam'?'Speaking mock':'Practice','Cancel','')+`<div class="sbody"><div class="g list">
    ${[['full','Full test','Part 1 · 2 · 3 · about 12 minutes'],['1','Part 1','4 short questions · 4 minutes'],['2','Part 2','Cue card: 1 min to prepare, 2 min to talk'],['3','Part 3','Discussion · the examiner follows up on your answers']].map(([k,n,d])=>`<div class="row" data-k="${k}">${tile(k==='full'?'mic':'chat',k==='full'?'c-red':'c-ind')}<div class="rc"><div class="tx">${n}<small>${d}</small></div>${chev}</div></div>`).join('')}</div>
    <div class="foot">${mode==='exam'?'The examiner reads each question in the '+VOICE+' voice. Recording starts by itself.':'You read each question and tap the mic when ready.'} Headphones help.</div></div>`,{after:(el,close)=>{
      $$('[data-k]',el).forEach(r=>r.onclick=()=>{close();setTimeout(()=>startMock(mode,r.dataset.k),320)})}});
};
function mockQuestions(part){
  const T=today(),tp=paused(T)?topicOfWeek(0):topicFor(T),C=CONTENT[tp.id]||CONTENT.food,pick=(a,n)=>a.slice().sort(()=>Math.random()-.5).slice(0,n);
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
function startMock(mode,part='full'){
  const tp=paused(today())?topicOfWeek(0):topicFor(today());
  const M={mode,qs:mockQuestions(part),i:0,res:[],jobs:[],hist:[],rec:null,stream:null,off:false,lastP:0};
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
    if(band!=null){S.talks.push({date:today(),band,mode:M.mode,n:ok.length,crit:{fc:avg('fc'),lr:avg('lr'),gra:avg('gra'),p:avg('p')}});ups.slice(0,12).forEach(u=>{if(!S.ai.phrases.some(p=>p.to===u.to))S.ai.phrases.push({from:u.from,to:u.to,why:u.why,ok:false,at:today()})});save()}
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
