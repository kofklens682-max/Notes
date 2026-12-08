/* Focus 2.1 (5th review, 8 Dec) — shared look pieces, copied from Teacher: juicy gradient cards with a glass shine,
   white glass widgets with colored 3D icon tiles, rings, the picture icons (Gemini set), going back to a tab's first page. */
'use strict';
const HEX={'c-ind':'#4338FF','c-blu':'#007AFF','c-grn':'#34C759','c-org':'#FF9500','c-red':'#FF3B30','c-pnk':'#FF2D55','c-tea':'#30B0C7','c-pur':'#AF52DE','c-yel':'#E0A800','c-gry':'#8E8E93','c-mnt':'#00C7BE','c-brn':'#A2845E'};
const hexOf=c=>HEX[c]||'#4338FF';
/* the tab header, exactly like Teacher Home: a small gray line, the big title, round buttons on the title line */
const topBar=(title,eb,acts='')=>`<div class="top"><div class="tl"><div class="eb">${esc(eb)}</div><h1>${esc(title)}</h1></div>${acts?`<div class="acts">${acts}</div>`:''}</div>`;

/* picture icons (Gemini 3D set, icons/steps/*.png). Only the 7 steps and the 3 Coach tiles use them (his answer).
   A name not in PICS yet shows the line icon on its colored tile, so nothing is ever empty. */
const PICS={}; // filled from icons/steps/list.json when the set exists
const PIC_LINE={read:['read','c-tea'],colS:['chain','c-org'],phr:['quote','c-pnk'],gram:['grammar','c-ind'],lis:['head','c-pur'],write:['pen','c-blu'],speak:['mic','c-red'],
  practice:['mic','c-red'],essay:['pen','c-org'],askme:['chat','c-blu']};
function pic(k,cls=''){
  if(PICS[k])return `<span class="pic ${cls}"><img src="icons/steps/${k}.png" alt="" draggable="false"></span>`;
  const [i,c]=PIC_LINE[k]||['star','c-ind'];return tile(i,c,cls);
}
fetch('icons/steps/list.json').then(r=>r.ok?r.json():[]).then(l=>{(l||[]).forEach(k=>PICS[k]=1);if(l&&l.length&&typeof refresh==='function')refresh()}).catch(()=>{});

/* ring for juicy cards (white on color) and for white widgets (color on gray). v = 0..1 */
const jring=(v,txt,size=46)=>`<span class="jring" style="--p:${Math.round(clamp(v,0,1)*100)};--s:${size}px"><i>${txt}</i></span>`;

/* what is inside a step, one short line */
function stepInside(tp,k,i){
  const C=tp&&CONTENT[tp.id];if(!C)return ({read:'Articles + topic words',colS:'Collocations PDF + lists',phr:'Phrasal verbs PDF + lists',gram:'Lessons + copybook PDFs',lis:'2 talks + more talks',write:'Task 1 + Task 2',speak:'Part 1, 2, 3 + mock'})[k]||'';
  const nw=C.words.reduce((a,g)=>a+g.items.length,0);
  return ({read:Math.min(2,C.articles.length)+' articles + '+nw+' topic words',colS:'PDF + '+(basicOf('col',i).length+C.colS.length+C.colW.length)+' collocations',
    phr:basicOf('pv',i).length+' everyday + '+C.phrasal.length+' topic phrasal verbs',gram:gramOfTopic(i).length+' lessons + copybook PDFs',
    lis:Math.min(2,C.videos.length)+' talks + more talks',write:'Task 1 + Task 2 · Word files',speak:'Part 1 + Part 2 card + mock'})[k]||'';
}

/* words learned = the words of every step he marked done (topic words, collocations, phrasal verbs, expressions)
   + the upgrades he kept from the coach. "new" = from the last 7 days. */
function wordsLearned(){
  let n=0,nw=0;const wk=Date.now()-7*864e5;
  topicIds().forEach((id,i)=>{const C=CONTENT[id];if(!C)return;
    const cnt={read:C.words.reduce((a,g)=>a+g.items.length,0),colS:basicOf('col',i).length+C.colS.length+C.colW.length,phr:basicOf('pv',i).length+C.phrasal.length+basicOf('ex',i).length+C.expr.length};
    Object.keys(cnt).forEach(k=>{const d=S.stops[stopKey(id,k)];if(d){n+=cnt[k];if((d.at||0)>wk)nw+=cnt[k]}})});
  const kept=S.ai.phrases.filter(p=>p.ok);n+=kept.length;nw+=kept.filter(p=>p.at&&p.at>=addDays(today(),-7)).length;
  return {n,nw};
}
/* every band he got, oldest first: essays (writing) and mocks (speaking) */
function bandSeries(){
  return [...S.essays.filter(e=>e.band!=null).map(e=>({d:e.date,b:+e.band,k:'w'})),...S.talks.filter(t=>t.band!=null).map(t=>({d:t.date,b:+t.band,k:'s'}))].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
}
function goalBand(){const g=parseFloat((S.profile||{}).band);return isNaN(g)?8:g}
/* the next exam: university exams + the IELTS date from the profile */
function examNext(){
  const T=today(),L=S.exams.filter(e=>e.date&&e.date>=T).map(e=>({name:e.name,date:e.date,time:e.time}));
  const p=S.profile||{};if(p.date&&p.date>=T)L.push({name:'IELTS',date:p.date,ielts:1});
  return L.sort((a,b)=>a.date<b.date?-1:1)[0]||null;
}

/* the band line: writing + speaking over time, goal as a dashed line */
function bandLine(w=140,h=52){
  const L=bandSeries().slice(-8),g=goalBand();if(!L.length)return '';
  const lo=Math.min(5,...L.map(x=>x.b))-.5,hi=Math.max(g,...L.map(x=>x.b))+.3,Y=b=>(h-4-(b-lo)/(hi-lo)*(h-10)).toFixed(1),X=i=>L.length<2?w/2:(6+i*(w-12)/(L.length-1)).toFixed(1);
  const pts=L.map((x,i)=>X(i)+','+Y(x.b)).join(' ');
  return `<svg class="bl" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><line x1="0" x2="${w}" y1="${Y(g)}" y2="${Y(g)}" class="bl-g"/>
    ${L.length>1?`<polyline points="${pts}" class="bl-l" pathLength="1"/>`:''}${L.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x.b)}" r="3.2" class="bl-${x.k}"/>`).join('')}</svg>`;
}

/* go back to a tab's first page (after Mark done: back to Learn, the next step lit) */
function goRoot(t){const n=stack.length-1;if(n>0){jumpRoot=t;history.go(-n)}else if(t!==tab)mountTab(t,true);else refresh()}

/* the done moment: a big green tick that draws itself + confetti, then the callback */
function doneMoment(title,cb){
  const el=document.createElement('div');el.className='donefx';
  el.innerHTML=`<div class="df-c"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7.5 7.5L38 19"/></svg></div><b>${esc(title)}</b>`;
  $('#app').appendChild(el);reward();if(typeof Sound!=='undefined'&&Sound.chime)try{Sound.chime('done',.6)}catch(e){}
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),420);cb&&cb()},1150);
}
