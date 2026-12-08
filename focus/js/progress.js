/* Focus 2 — Progress. Then vs now (first vs latest), Steps done, Words, Mistakes I beat, the islands (one per topic). */
'use strict';
function firstLast(arr,get){const a=arr.filter(x=>get(x)!=null);return a.length?[get(a[0]),get(a[a.length-1]),a.length]:[null,null,0]}
/* Islands world (8 Dec, his pick A): one illustrated island per topic on a sea you can pan in both directions.
   The boat waits at the current topic. Tap any island: the boat sails there, then a sheet shows that topic. */
const IW={W:860,H:1400,s:.72};
function islePos(){const ids=topicIds(),P=[];ids.forEach((_,i)=>{const r=Math.floor(i/3),c=i%3,col=r%2?2-c:c,j=((i*37)%23)-11;P.push([150+col*280+j*1.6,190+r*205+((c===1)?30:0)+j])});return P}
function isleState(i){const cur=curIdx(),ids=topicIds(),d=stepsDone(ids[i]);return d===7||i<cur?'done':i===cur?'now':i===cur+1?'next':'far'}
function routeD(P){let d='M'+P[0][0]+' '+P[0][1];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];
  d+='C'+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+' '+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+' '+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+' '+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+' '+p2[0].toFixed(1)+' '+p2[1].toFixed(1)}return d}
function boatAt(p){return [p[0]+84,p[1]+28]}
function islandWorld(){
  if(typeof ISLES==='undefined')return '';
  const ids=topicIds(),P=islePos(),cur=weekNo(),bp=boatAt(P[Math.min(cur,P.length-1)]);
  const isl=ids.map((id,i)=>{const t=topicById(id),st=isleState(i),d=stepsDone(id),[x,y]=P[i];
    return `<g class="iw-i ${st}" data-i="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="isle-bob" style="--d:-${(i*.7)%6}s"><g transform="scale(${IW.s})">${ISLES.art(ISLES.ids.includes(id)?id:'food',st)}</g></g>
      <g transform="translate(0 64)"><rect x="-66" y="-12" width="132" height="24" rx="12" class="iw-lb"/><circle cx="-53" r="8.5" class="iw-n"/><text class="iw-nt" x="-53" y="3.5">${st==='done'?'✓':i+1}</text><text x="7" y="4.3">${esc(t.name.split(/ [&,]/)[0])}</text></g>
      <g transform="translate(-27 86)">${STEPS.map((w,k)=>`<circle cx="${k*9}" r="3" class="${stopDone(id,w.k)?'on':''}"/>`).join('')}</g>${st==='now'?'<text class="iw-here" y="-76">YOU ARE HERE</text>':''}</g>`}).join('');
  const done=P.slice(0,cur+1);
  return `<div class="iw-wrap"><div class="iw" id="iw"><svg viewBox="0 0 ${IW.W} ${IW.H}" width="${IW.W}" height="${IW.H}">${ISLES.sea(IW.W,IW.H)}
      <path d="${routeD(P)}" class="iw-route"/>${done.length>1?`<path d="${routeD(done)}" class="iw-route on"/>`:''}
      ${isl}<g id="iwBoat" style="transform:translate(${bp[0]}px,${bp[1]}px)"><g class="iw-bob"><g transform="scale(1.5)">${ISLES.boat()}</g></g></g></svg></div><div class="iw-fx"><i></i><i></i></div></div>
    <div class="iw-legend"><span><i class="d"></i>Done</span><span><i class="n"></i>Now</span><span><i class="f"></i>Ahead</span><button class="pill" id="iwHome">Find my boat</button></div>`;
}
function mountWorld(el){
  const box=$('#iw',el);if(!box)return;const P=islePos(),cur=weekNo();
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
  const id=topicIds()[i],t=topicById(id),st=isleState(i),C=CONTENT[id],d=stepsDone(id);
  const words=C?C.words.reduce((a,g)=>a+g.items.length,0)+C.colS.length+C.colW.length+C.phrasal.length+C.expr.length:0;
  const ess=S.essays.filter(e=>e.topic===id&&e.band),tk=S.talks.filter(x=>x.topic===id&&x.band);
  sheet(sbar(t.name,'Close','')+`<div class="sbody"><div class="iw-hero"><svg viewBox="-120 -95 240 175">${ISLES.art(ISLES.ids.includes(id)?id:'food',st==='far'||st==='next'?'next':st)}</svg>
      <div><small>Topic ${i+1}</small><b>${st==='done'?'Explored':st==='now'?'You are here':'Not reached yet'}</b><span>${d} of 7 steps · ${C?words+' words and phrases':'materials coming'}</span></div></div>
    <div class="hdr" style="margin-top:4px">Learned here</div><div class="g list">${gramOfTopic(i).map(g=>`<div class="row" data-gi="${GRAM.indexOf(g)}">${tile('grammar','c-ind')}<div class="rc"><div class="tx">${esc(g.n)}<small>Grammar · tap to open</small></div>${chev}</div></div>`).join('')}<div class="row" data-t1="1">${tile('progress','c-org')}<div class="rc"><div class="tx">Task 1 · ${esc(t1Week(i).f[1])}<small>${esc(t1Week(i).f[2])}</small></div>${chev}</div></div></div>
    <div class="hdr">The 7 steps</div><div class="g list">${STEPS.map(w=>`<div class="row static">${tile(w.icon,stopDone(id,w.k)?'c-grn':'c-gry')}<div class="rc"><div class="tx">${esc(w.name)}<small>${stopDone(id,w.k)?'Done':'Not done'}</small></div>${stopDone(id,w.k)?'<span class="rv" style="color:#34C759">✓</span>':''}</div></div>`).join('')}</div>
    ${ess.length||tk.length?`<div class="sp2"></div><div class="g list">${ess.length?`<div class="row static">${tile('pen','c-blu')}<div class="rc"><div class="tx">Essay band<small>${ess.length} checked</small></div><span class="rv">${ess[ess.length-1].band}</span></div></div>`:''}${tk.length?`<div class="row static">${tile('mic','c-red')}<div class="rc"><div class="tx">Speaking band<small>${tk.length} mocks</small></div><span class="rv">${tk[tk.length-1].band}</span></div></div>`:''}</div>`:''}
    <div class="sp2"></div><button class="ibig w" id="isGo">Open this topic</button></div>`,{after:(el,close)=>{$('#isGo',el).onclick=()=>{close();setTimeout(()=>push('topic',id),300)};
    $$('[data-gi]',el).forEach(r=>r.onclick=()=>{close();setTimeout(()=>push('grammar',r.dataset.gi),300)});
    $$('[data-t1]',el).forEach(r=>r.onclick=()=>{close();setTimeout(()=>push('step','write|'+id),300)})}});
}
/* 5th review: same content, islands unchanged; the tiles = Teacher's juicy glass widgets. "Days done" became STEPS DONE. */
PAGES.progress=()=>{
  const ess=S.essays.filter(e=>e.band),tk=S.talks.filter(t=>t.band);
  const [e0,e1,en]=firstLast(ess,e=>e.band),[s0,s1,sn]=firstLast(tk,t=>t.band);
  const mist=S.ai.mem.filter(m=>m.k==='mistake'),beat=mist.filter(m=>m.beat),open=mist.filter(m=>!m.beat).sort((a,b)=>(b.n||1)-(a.n||1));
  const cc=courseCount(),tp=curTopic(),n=stepsDone(tp.id),wl=wordsLearned();
  const dlt=(a,b)=>{const d=+(b-a).toFixed(1);return d>0?`<em class="up">↑ ${d}</em>`:d<0?`<em class="dn">↓ ${-d}</em>`:'<em class="eq">=</em>'};
  const tvn=(lbl,ic,c,a,b,k,what)=>`<div class="wg tvw"><div class="wg-h">${tile(ic,c)}<span>${lbl}</span>${a!=null&&k>1?dlt(a,b):''}</div>
    ${a==null?`<div class="wg-big t3">—</div><small class="wg-s">after your first ${what}</small>`:`<div class="tv3"><span class="old">${(+a).toFixed(1)}</span><i>→</i><b>${(+b).toFixed(1)}</b></div><small class="wg-s">${k} ${what}${k===1?'':'s'} · first → latest</small>`}</div>`;
  return {html:`${topBar('Progress',cc.done+' of '+cc.total+' steps done')}
    <div class="hdr">Then vs now</div>
    <div class="wgrid">${tvn('Writing','pen','c-blu',e0,e1,en,'essay')}${tvn('Speaking','mic','c-red',s0,s1,sn,'mock')}
      <div class="wg tvw" data-a="tab" data-t="learn"><div class="wg-h">${tile('check','c-grn')}<span>Steps done</span></div>
        <div class="wg-ring sm">${ringSvg(n/7,'#34C759',54,8)}<b>${n}<small>/7</small></b></div><small class="wg-s">in ${esc(tp.name)}</small></div>
      <div class="wg tvw" data-a="open" data-p="words"><div class="wg-h">${tile('words','c-org')}<span>Words</span>${wl.nw?`<em class="up">+${wl.nw}</em>`:''}</div>
        <div class="wg-big"><b data-grow="${wl.n}">${wl.n}</b></div><small class="wg-s">words and phrases learned</small></div></div>
    <div class="hdr">Mistakes I beat<span class="hs">${beat.length} beaten</span></div>
    <div class="g list">${open.slice(0,6).map(m=>`<div class="row static">${tile('target','c-red')}<div class="rc"><div class="tx">${esc(m.t)}<small>seen ${m.n||1}×</small></div><button class="gpill sm" data-a="beat" data-t="${esc(m.t)}">${ico('check')} Beaten</button></div></div>`).join('')}
      ${beat.slice(-5).reverse().map(m=>`<div class="row static">${tile('check','c-grn')}<div class="rc"><div class="tx"><s class="t2">${esc(m.t)}</s><small>beaten ${m.beat?fmtShort(m.beat):''}</small></div></div></div>`).join('')}
      ${!mist.length?'<div class="empty"><b>Nothing yet</b>The coach notes your repeated mistakes when it checks an essay or an answer. They show here, and move down when you beat them.</div>':''}</div>
    <div class="hdr">Your islands<span class="hs">tap one to sail</span></div>${islandWorld()}`,after:el=>mountWorld(el)};
};
ACT.beat=b=>{const m=S.ai.mem.find(x=>x.t===b.dataset.t);if(m){m.beat=today();save();reward('Beaten');refresh()}};
