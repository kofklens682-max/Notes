/* Focus 2 — start: + menu, settings, then Today. */
'use strict';
ACT.addMenu=()=>{
  const items=[['exam','Exam','flag','c-red'],['task','Task','pen','c-ind'],['clock','Timer','clock','c-org'],['talk','Talk to coach','mic','c-pnk']]; // 8 Dec: busy time / university off / merge went with the hour schedule
  sheet(sbar('Add','Close','')+`<div class="sbody"><div class="amenu">${items.map(([k,n,i,c])=>`<button data-k="${k}">${tile(i,c,'l')}<span>${n}</span></button>`).join('')}</div></div>`,{after:(el,close)=>{
    $$('[data-k]',el).forEach(b=>b.onclick=()=>{close();const k=b.dataset.k;setTimeout(()=>{
      if(k==='task')taskSheet();else if(k==='busy')busySheet();else if(k==='hol')holidaySheet();else if(k==='exam')examSheet();
      else if(k==='merge'){if(tab!=='plan')mountTab('plan',true);PSEL=[];refresh();toast('Tap 2–5 blocks, then Merge')}
      else if(k==='clock')openClock();else if(k==='talk')ACT.talk();else if(k==='pic')ACT.picture()},300)})}});
};
ACT.picture=()=>toast('AI pictures move here from Notes later');
if(!ACT.talk)ACT.talk=()=>switchTab('coach');
buildChrome();mountTab((TABS.find(t=>t[0]===S.settings.startTab)||TABS[0])[0]);
