/* Focus 2 — Progress. Then vs now (first vs latest), Mistakes I beat, Topic map (islands joined like a constellation),
   focus minutes for 14 days. Numbers grow when the page opens. */
'use strict';
function firstLast(arr,get){const a=arr.filter(x=>get(x)!=null);return a.length?[get(a[0]),get(a[a.length-1]),a.length]:[null,null,0]}
function weekMins(off){const m=addDays(monOf(today()),-7*off);let s=0;for(let i=0;i<7;i++)s+=focusMins(addDays(m,i));return s}
/* Islands world (8 Dec, his pick A): one illustrated island per topic week on a sea you can pan in both directions.
   The boat waits at this week's island. Tap any island: the boat sails there along the route, then a sheet shows that week. */
const IW={W:860,H:1400,s:.72};
function islePos(){const ids=topicIds(),P=[];ids.forEach((_,i)=>{const r=Math.floor(i/3),c=i%3,col=r%2?2-c:c,j=((i*37)%23)-11;P.push([150+col*280+j*1.6,190+r*205+((c===1)?30:0)+j])});return P}
function isleState(i){const cur=weekNo(today()),ids=topicIds(),d=WEEK.filter(w=>stopDone(ids[i],w.k)).length;return d===7||(cur>=0&&i<cur)?'done':i===Math.max(cur,0)?'now':i===Math.max(cur,0)+1?'next':'far'}
function routeD(P){let d='M'+P[0][0]+' '+P[0][1];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];
  d+='C'+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+' '+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+' '+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+' '+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+' '+p2[0].toFixed(1)+' '+p2[1].toFixed(1)}return d}
function boatAt(p){return [p[0]+84,p[1]+28]}
function islandWorld(){
  if(typeof ISLES==='undefined')return '';
  const ids=topicIds(),P=islePos(),cur=Math.max(0,weekNo(today())),bp=boatAt(P[Math.min(cur,P.length-1)]);
  const isl=ids.map((id,i)=>{const t=topicById(id),st=isleState(i),d=WEEK.filter(w=>stopDone(id,w.k)).length,[x,y]=P[i];
    return `<g class="iw-i ${st}" data-i="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="isle-bob" style="--d:-${(i*.7)%6}s"><g transform="scale(${IW.s})">${ISLES.art(ISLES.ids.includes(id)?id:'food',st)}</g></g>
      <g transform="translate(0 64)"><rect x="-66" y="-12" width="132" height="24" rx="12" class="iw-lb"/><circle cx="-53" r="8.5" class="iw-n"/><text class="iw-nt" x="-53" y="3.5">${st==='done'?'✓':i+1}</text><text x="7" y="4.3">${esc(t.name.split(/ [&,]/)[0])}</text></g>
      <g transform="translate(-27 86)">${WEEK.map((w,k)=>`<circle cx="${k*9}" r="3" class="${stopDone(id,w.k)?'on':''}"/>`).join('')}</g>${st==='now'?'<text class="iw-here" y="-76">THIS WEEK</text>':''}</g>`}).join('');
  const done=P.slice(0,cur+1);
  return `<div class="iw-wrap"><div class="iw" id="iw"><svg viewBox="0 0 ${IW.W} ${IW.H}" width="${IW.W}" height="${IW.H}">${ISLES.sea(IW.W,IW.H)}
      <path d="${routeD(P)}" class="iw-route"/>${done.length>1?`<path d="${routeD(done)}" class="iw-route on"/>`:''}
      ${isl}<g id="iwBoat" style="transform:translate(${bp[0]}px,${bp[1]}px)"><g class="iw-bob"><g transform="scale(1.5)">${ISLES.boat()}</g></g></g></svg></div><div class="iw-fx"><i></i><i></i></div></div>
    <div class="iw-legend"><span><i class="d"></i>Done</span><span><i class="n"></i>This week</span><span><i class="f"></i>Ahead</span><button class="pill" id="iwHome">Find my boat</button></div>`;
}
function mountWorld(el){
  const box=$('#iw',el);if(!box)return;const P=islePos(),cur=Math.max(0,weekNo(today()));
  if(!document.getElementById('isleCss')){const st=document.createElement('style');st.id='isleCss';st.textContent=ISLES.css;document.head.appendChild(st)}
  const center=(p,smooth)=>box.scrollTo({left:p[0]-box.clientWidth/2,top:p[1]-box.clientHeight/2+30,behavior:smooth?'smooth':'auto'});
  center(P[Math.min(cur,P.length-1)]);$('#iwHome',el).onclick=()=>center(P[Math.min(cur,P.length-1)],true);
  let at=Math.min(cur,P.length-1);const boatG=$('#iwBoat',el);
  // drag to pan with a mouse too (fingers already scroll)
  let dr=null;box.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;dr={x:e.clientX,y:e.clientY,l:box.scrollLeft,t:box.scrollTop,m:0}});
  addEventListener('pointermove',e=>{if(!dr)return;dr.m=Math.max(dr.m,Math.abs(e.clientX-dr.x)+Math.abs(e.clientY-dr.y));box.scrollLeft=dr.l-(e.clientX-dr.x);box.scrollTop=dr.t-(e.clientY-dr.y)});
  addEventListener('pointerup',()=>setTimeout(()=>dr=null,0));
  $$('.iw-i',el).forEach(g=>g.addEventListener('click',()=>{if(dr&&dr.m>6)return;const i=+g.dataset.i;if(i===at)return isleSheet(i);
    // sail: hop through every island between, a short leg each
    const step=at<i?1:-1,legs=[];for(let k=at+step;step>0?k<=i:k>=i;k+=step)legs.push(k);const per=Math.max(260,Math.min(700,2200/legs.length));
    boatG.style.transition='transform '+per+'ms cubic-bezier(.45,.05,.4,1)';center(P[i],true);Sound&&Sound.chime&&Sound.chime('click',.4);
    let n=0;const go=()=>{const b=boatAt(P[legs[n]]);boatG.style.transform='translate('+b[0]+'px,'+b[1]+'px) scaleX('+(step>0?1:-1)+')';n++;if(n<legs.length)setTimeout(go,per);else setTimeout(()=>{at=i;buzz(6);isleSheet(i)},per+60)};go()}));
}
function isleSheet(i){
  const id=topicIds()[i],t=topicById(id),st=isleState(i),s0=addDays(courseStart(),i*7),C=CONTENT[id],d=WEEK.filter(w=>stopDone(id,w.k)).length;
  const words=C?C.words.reduce((a,g)=>a+g.items.length,0)+C.colS.length+C.colW.length+C.phrasal.length+C.expr.length:0;
  const ess=S.essays.filter(e=>e.topic===id&&e.band),tk=S.talks.filter(x=>x.topic===id&&x.band);
  sheet(sbar(t.name,'Close','')+`<div class="sbody"><div class="iw-hero"><svg viewBox="-120 -95 240 175">${ISLES.art(ISLES.ids.includes(id)?id:'food',st==='far'||st==='next'?'next':st)}</svg>
      <div><small>Week ${i+1} · ${esc(fmtShort(s0))} – ${esc(fmtShort(addDays(s0,6)))}</small><b>${st==='done'?'Explored':st==='now'?'You are here':'Not reached yet'}</b><span>${d} of 7 days · ${C?words+' words and phrases':'materials coming'}</span></div></div>
    <div class="hdr" style="margin-top:4px">Learned here</div><div class="g list">${gramOfWeek(i).map(g=>`<div class="row" data-gi="${GRAM.indexOf(g)}">${tile('grammar','c-ind')}<div class="rc"><div class="tx">${esc(g.n)}<small>Grammar · tap to open</small></div>${chev}</div></div>`).join('')}<div class="row" data-t1="1">${tile('progress','c-org')}<div class="rc"><div class="tx">Task 1 · ${esc(t1Week(i).f[1])}<small>${esc(t1Week(i).f[2])}</small></div>${chev}</div></div></div>
    <div class="hdr">The 7 days</div><div class="g list">${WEEK.map(w=>`<div class="row static">${tile(w.icon,stopDone(id,w.k)?'c-grn':'c-gry')}<div class="rc"><div class="tx">${w.day} · ${esc(w.name)}<small>${stopDone(id,w.k)?'Done':'Not done'}</small></div>${stopDone(id,w.k)?'<span class="rv" style="color:#34C759">✓</span>':''}</div></div>`).join('')}</div>
    ${ess.length||tk.length?`<div class="sp2"></div><div class="g list">${ess.length?`<div class="row static">${tile('pen','c-blu')}<div class="rc"><div class="tx">Essay band<small>${ess.length} checked</small></div><span class="rv">${ess[ess.length-1].band}</span></div></div>`:''}${tk.length?`<div class="row static">${tile('mic','c-red')}<div class="rc"><div class="tx">Speaking band<small>${tk.length} mocks</small></div><span class="rv">${tk[tk.length-1].band}</span></div></div>`:''}</div>`:''}
    <div class="sp2"></div><button class="btn w" id="isGo">Open this week</button></div>`,{after:(el,close)=>{$('#isGo',el).onclick=()=>{close();setTimeout(()=>push('week',String(i)),300)};
    $('[data-gi]',el).forEach(r=>r.onclick=()=>{close();setTimeout(()=>push('grammar',r.dataset.gi),300)});
    $('[data-t1]',el).forEach(r=>r.onclick=()=>{close();setTimeout(()=>push('day','write|'+id),300)})}});
}
PAGES.progress=()=>{
  const ess=S.essays.filter(e=>e.band),tk=S.talks.filter(t=>t.band);
  const [e0,e1,en]=firstLast(ess,e=>e.band),[s0,s1,sn]=firstLast(tk,t=>t.band);
  const wNow=weekMins(0),wPrev=weekMins(1),days=[...Array(14)].map((_,i)=>addDays(today(),i-13)),mx=Math.max(60,...days.map(focusMins));
  const mist=S.ai.mem.filter(m=>m.k==='mistake'),beat=mist.filter(m=>m.beat),open=mist.filter(m=>!m.beat).sort((a,b)=>(b.n||1)-(a.n||1));
  const stopsDone=Object.keys(S.stops).length;
  const dlt=(a,b,dec)=>{const d=+(b-a).toFixed(dec?1:0);return d>0?`<em class="up">↑ ${d}</em>`:d<0?`<em class="dn">↓ ${-d}</em>`:'<em class="eq">=</em>'};
  const tvn=(lbl,a,b,n,what)=>`<div class="tvn g"><small>${lbl}</small>${a==null?`<b class="t3">—</b><span>Not yet · after your first ${what}</span>`:`<div class="tv3"><span class="old">${(+a).toFixed(1)}</span><i>→</i><b>${(+b).toFixed(1)}</b>${n>1?dlt(a,b,1):''}</div><span>${n} ${what}${n===1?'':'s'} · first → latest</span>`}</div>`;
  const daysW=off=>{const m=addDays(monOf(today()),-7*off),wk=weekNo(m);if(wk<0)return 0;const id=topicIds()[wk%topicIds().length];return WEEK.filter(w=>{const x=S.stops[stopKey(id,w.k)];return x}).length};
  const words=S.ai.phrases.filter(p=>p.ok),wNew=words.filter(p=>p.at&&p.at>=monOf(today())).length;
  return {html:`<div class="top"><div><div class="ds">${stopsDone} study days done</div><h1>Progress</h1></div></div>
    <div class="hdr">Then vs now</div>
    <div class="tvgrid">${tvn('Writing band',e0,e1,en,'essay')}${tvn('Speaking band',s0,s1,sn,'mock')}
      <div class="tvn g"><small>Days done</small><div class="tv3"><span class="old">${daysW(1)}</span><i>→</i><b>${daysW(0)}</b>${dlt(daysW(1),daysW(0))}</div><span>of 7 · last week → this week</span></div>
      <div class="tvn g"><small>Words to use</small><div class="tv3"><b>${words.length}</b>${wNew?`<em class="up">+${wNew}</em>`:''}</div><span>upgrades you kept${wNew?' · this week':''}</span></div></div></div>
    <div class="hdr">Mistakes I beat<span class="t2" style="text-transform:none;font-weight:500">${beat.length} beaten</span></div>
    <div class="g list">${open.slice(0,6).map(m=>`<div class="row static">${tile('target','c-red')}<div class="rc"><div class="tx">${esc(m.t)}<small>seen ${m.n||1}×</small></div><button class="pill" data-a="beat" data-t="${esc(m.t)}">Beaten</button></div></div>`).join('')}
      ${beat.slice(-5).reverse().map(m=>`<div class="row static">${tile('check','c-grn')}<div class="rc"><div class="tx"><s class="t2">${esc(m.t)}</s><small>beaten ${m.beat?fmtShort(m.beat):''}</small></div></div></div>`).join('')}
      ${!mist.length?'<div class="empty"><b>Nothing yet</b>The coach notes your repeated mistakes when it checks an essay or an answer. They show here, and move down when you beat them.</div>':''}</div>
    <div class="hdr">Your islands<span class="t2" style="text-transform:none;font-weight:500">tap one to sail</span></div>${islandWorld()}`,after:el=>mountWorld(el)};
};
ACT.beat=b=>{const m=S.ai.mem.find(x=>x.t===b.dataset.t);if(m){m.beat=today();save();reward('Beaten');refresh()}};
