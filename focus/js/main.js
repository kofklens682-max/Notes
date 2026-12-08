/* Focus 2 — start: + menu, settings, then Today. */
'use strict';
/* the + button: 4 quick ways in (5th review: tasks and the hour schedule are gone, so only what is used) */
ACT.addMenu=()=>{
  const items=[['essay','Essay check','pen','c-org'],['talk','Ask me','chat','c-blu'],['clock','Timer','clock','c-ind'],['exam','Exam date','flag','c-red']];
  sheet(sbar('Add','Close','')+`<div class="sbody"><div class="amenu">${items.map(([k,n,i,c])=>`<button data-k="${k}">${tile(i,c,'l')}<span>${n}</span></button>`).join('')}</div></div>`,{after:(el,close)=>{
    $$('[data-k]',el).forEach(b=>b.onclick=()=>{close();const k=b.dataset.k;setTimeout(()=>{
      if(k==='exam')examSheet();else if(k==='clock')openClock();else if(k==='talk')startCall();else if(k==='essay')push('essay')},300)})}});
};
ACT.picture=()=>toast('AI pictures move here from Notes later');
if(!ACT.talk)ACT.talk=()=>switchTab('coach');
buildChrome();mountTab((TABS.find(t=>t[0]===S.settings.startTab)||TABS[0])[0]);
