/* Focus 2.1 — Plan = THE WHOLE COURSE MAP (5th review, 8 Dec). Every topic on one road, in order: done ones colored,
   the current one marked, the rest ahead. No weekdays, no dates. Tap a topic = a read-only look at its 7 steps, its
   grammar and its Task 1 type (only the current topic can be ticked, on its step pages). Topic order lives here too. */
'use strict';
PAGES.plan=()=>{
  const ids=topicIds(),c=curIdx(),cc=courseCount(),tDone=Math.min(c,ids.length);
  return {html:`${topBar('Plan','IELTS course · '+ids.length+' topics','')}
    <div class="psum g"><div><b data-grow="${tDone}">${tDone}</b><small>topics done</small></div><div><b data-grow="${cc.done}">${cc.done}</b><small>steps done</small></div><div><b>${Math.max(0,ids.length-tDone)}</b><small>topics to go</small></div></div>
    <div class="road2">${ids.map((id,i)=>{const t=topicById(id),n=stepsDone(id),st=i<c?'done':i===c?'now':'far',g=gramOfTopic(i);
      return `<div class="rd ${st}" data-a="open" data-p="topic" data-id="${id}" style="--c:${hexOf(t.color)}"><div class="rd-l"><i>${st==='done'?ico('check'):i+1}</i></div>
        <div class="rd-c ${st==='now'?'jc':'g'}"><div class="rd-k"><span>Topic ${i+1}</span>${st==='done'?'<em>Done</em>':st==='now'?'<b>Now · '+n+' of 7</b>':CONTENT[id]?'<span>Ready</span>':''}</div>
          <div class="rd-t">${st==='now'?`<span class="jw sm">${ico(t.icon)}</span>`:tile(t.icon,st==='far'?'c-gry':t.color)}<div><h3>${esc(t.name)}</h3><small>${esc(g.map(x=>x.n).slice(0,2).join(' · '))}</small></div>${chev}</div>
          <div class="rd-bar">${STEPS.map(s=>`<i class="${stopDone(id,s.k)?'on':''}"></i>`).join('')}</div></div></div>`}).join('')}</div>
    <button class="wpill w" data-a="open" data-p="topics">${ico('drag')}<span>Change topic order</span></button>`,
    after:el=>{const now=$('.rd.now',el);if(now&&!el._sc){el._sc=1;requestAnimationFrame(()=>{const y=now.offsetTop-el.clientHeight/2+80;if(y>0)el.scrollTop=y})}}};
};
/* one topic, read only */
PAGES.topic=id=>{
  const t=topicById(id),i=topicIndex(id),c=curIdx(),st=i<c?'done':i===c?'now':'far',n=stepsDone(id),g=gramOfTopic(i),t1=t1Week(i),C=CONTENT[id];
  return `<div class="nav"><button class="back" data-a="back">${ico('back')}Plan</button></div>
    <div class="jc jhead" style="--c:${hexOf(t.color)}"><span class="jpic">${ico(t.icon)}</span><div class="jx"><small>Topic ${i+1} · ${st==='done'?'done':st==='now'?'now':'ahead'}</small><b>${esc(t.name)}</b><p>${C?'Materials ready':'Materials come before you reach it'}</p></div>${jring(n/7,n+'/7')}</div>
    <div class="hdr">The 7 steps</div><div class="g list">${STEPS.map(s=>{const d=stopDone(id,s.k);return `<div class="row" data-a="open" data-p="step" data-id="${s.k}|${id}">${pic(s.k)}<div class="rc"><div class="tx">${esc(s.name)}<small>${esc(stepInside(t,s.k,i))}</small></div>${d?`<span class="okc">${ico('check')}</span>`:''}${chev}</div></div>`}).join('')}</div>
    <div class="hdr">Grammar</div><div class="g list">${g.map(x=>`<div class="row" data-a="open" data-p="grammar" data-id="${GRAM.indexOf(x)}">${tile('grammar','c-ind')}<div class="rc"><div class="tx">${esc(x.n)}<small>${esc(x.ex)}</small></div>${chev}</div></div>`).join('')}</div>
    <div class="hdr">Writing Task 1</div><div class="g list"><div class="row static">${tile('progress','c-blu')}<div class="rc"><div class="tx">${esc(t1.f[1])}<small>${esc(t1.f[2])}${t1.r?' · revision: '+esc(t1.r[1].toLowerCase()):''}</small></div></div></div></div>
    <div class="hdr">What it covers</div><div class="g pad"><div class="subs">${t.subs.map(s=>`<span>${esc(s)}</span>`).join('')}</div></div>
    ${st==='far'?`<div class="foot center">Opens after ${esc(curTopic().name)}. Only the current topic can be ticked.</div>`:''}`;
};
