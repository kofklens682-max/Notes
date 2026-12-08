/* Focus 2 — tools: Number randomizer + Name wheel. Fills a full-screen dark-glass panel. Needs core.js helpers. */
'use strict';
const Tools=(()=>{
  const SPR='cubic-bezier(.32,1.28,.5,1)';
  const tick=(k,v)=>{try{typeof Sound!=="undefined"&&Sound.chime(k,v)}catch(e){}};
  function css(){
    if(document.getElementById('tools-css'))return;
    const s=document.createElement('style');s.id='tools-css';
    s.textContent=`
.tl-wrap{height:100%;overflow-y:auto;overflow-x:hidden;padding:18px 16px 28px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:14px;-webkit-tap-highlight-color:transparent;scrollbar-width:none}
.tl-wrap::-webkit-scrollbar{display:none}
.tl-card{width:100%;background:rgba(255,255,255,.1);border:.5px solid rgba(255,255,255,.2);border-radius:22px;-webkit-backdrop-filter:blur(24px) saturate(1.5);backdrop-filter:blur(24px) saturate(1.5);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 12px 30px -16px rgba(0,0,0,.5)}
.tl-range{display:flex;gap:12px;width:100%}
.tl-field{flex:1;padding:12px 10px 14px;display:flex;flex-direction:column;align-items:center;gap:8px}
.tl-field label{font-size:12px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:rgba(255,255,255,.6)}
.tl-num{width:100%;text-align:center;background:transparent;border:0;outline:0;color:#fff;font-size:38px;font-weight:800;font-variant-numeric:tabular-nums;padding:0;-moz-appearance:textfield}
.tl-num::-webkit-outer-spin-button,.tl-num::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.tl-st{display:flex;gap:14px}
.tl-rb{width:44px;height:44px;border-radius:50%;border:.5px solid rgba(255,255,255,.3);background:rgba(255,255,255,.16);color:#fff;font-size:26px;font-weight:500;line-height:1;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.35);transition:transform .25s ${SPR},background .2s;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.tl-rb:active{transform:scale(.86);background:rgba(255,255,255,.3)}
.tl-sw-row{width:100%;display:flex;align-items:center;justify-content:space-between;padding:13px 18px;font-size:16.5px;font-weight:600}
.tl-sw{position:relative;width:51px;height:31px;border-radius:99px;background:rgba(120,120,128,.4);transition:background .25s;flex:none}
.tl-sw::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.3);transition:transform .35s ${SPR}}
.tl-sw.on{background:#34C759}.tl-sw.on::after{transform:translateX(20px)}
.tl-big{position:relative;width:100%;min-height:170px;display:flex;align-items:center;justify-content:center;overflow:visible}
.tl-glow{position:absolute;left:50%;top:50%;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;background:radial-gradient(closest-side,rgba(125,122,255,.55),rgba(125,122,255,0));opacity:0;transform:scale(.6);pointer-events:none}
.tl-glow.on{animation:tlGlow 1.2s ease-out forwards}
@keyframes tlGlow{0%{opacity:0;transform:scale(.5)}30%{opacity:1}100%{opacity:.25;transform:scale(1.15)}}
.tl-res{font-size:120px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-3px;text-shadow:0 8px 30px rgba(67,56,255,.7);position:relative}
.tl-res.rolling{opacity:.92;filter:blur(.4px)}
.tl-res.pop{animation:tlPop .6s ${SPR}}
@keyframes tlPop{0%{transform:scale(.7)}100%{transform:scale(1)}}
.tl-go{width:100%;height:64px;border-radius:99px;font-size:22px;font-weight:800;color:#fff;background:linear-gradient(180deg,#7A70FF,#4338FF);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 14px 30px -12px rgba(67,56,255,.9);transition:transform .3s ${SPR},opacity .2s;touch-action:manipulation}
.tl-go:active{transform:scale(.95)}.tl-go[disabled]{opacity:.55}
.tl-hist{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;min-height:36px}
.tl-hc{min-width:42px;height:34px;padding:0 12px;border-radius:99px;background:rgba(255,255,255,.12);border:.5px solid rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;font-variant-numeric:tabular-nums;animation:tlPop .45s ${SPR}}
.tl-link{color:rgba(255,255,255,.75);font-size:15px;font-weight:600;padding:8px 14px;border-radius:99px}
.tl-link:active{background:rgba(255,255,255,.12)}
.tl-chips{display:flex;gap:8px;width:100%;overflow-x:auto;scrollbar-width:none;padding:2px}
.tl-chips::-webkit-scrollbar{display:none}
.tl-ch{flex:none;height:38px;padding:0 16px;border-radius:99px;background:rgba(255,255,255,.12);border:.5px solid rgba(255,255,255,.22);color:#fff;font-weight:600;font-size:15px;transition:transform .3s ${SPR},background .2s;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.tl-ch:active{transform:scale(.93)}
.tl-ch.on{background:#4338FF;border-color:transparent;box-shadow:0 8px 18px -10px rgba(67,56,255,.9)}
.tl-ch.add{color:#9D9BFF}
.tl-stage{position:relative;width:min(300px,86vw);aspect-ratio:1;margin:6px 0 2px;flex:none}
.tl-stage canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;touch-action:none;box-shadow:0 18px 40px -14px rgba(0,0,0,.6),0 0 0 5px rgba(255,255,255,.14);cursor:grab}
.tl-ptr{position:absolute;left:50%;top:-12px;width:30px;height:34px;margin-left:-15px;z-index:3;transform-origin:50% 8px;filter:drop-shadow(0 3px 5px rgba(0,0,0,.45));pointer-events:none}
.tl-hub{position:absolute;left:50%;top:50%;width:78px;height:78px;margin:-39px 0 0 -39px;border-radius:50%;z-index:2;font-weight:800;font-size:15px;letter-spacing:1px;color:#2b2a7a;background:radial-gradient(circle at 35% 25%,#fff,#e4e3ff 55%,#b9b7f5);box-shadow:inset 0 2px 3px #fff,inset 0 -4px 8px rgba(67,56,255,.35),0 6px 16px rgba(0,0,0,.4);transition:transform .3s ${SPR};touch-action:manipulation}
.tl-hub:active{transform:scale(.9)}
.tl-msg{text-align:center;color:rgba(255,255,255,.75);font-size:16px;line-height:1.4;padding:34px 24px}
.tl-win{position:relative;width:100%;padding:18px 16px 16px;text-align:center;animation:tlPop .55s ${SPR};overflow:hidden}
.tl-win small{display:block;font-size:12px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:rgba(255,255,255,.6)}
.tl-win b{display:block;font-size:34px;font-weight:800;margin:4px 0 14px;word-break:break-word;text-shadow:0 4px 22px rgba(255,204,0,.6)}
.tl-win .tl-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.tl-b2{height:44px;padding:0 20px;border-radius:99px;font-weight:700;font-size:16px;color:#fff;background:rgba(255,255,255,.16);border:.5px solid rgba(255,255,255,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.3);transition:transform .3s ${SPR}}
.tl-b2:active{transform:scale(.93)}.tl-b2.pri{background:#4338FF;border-color:transparent}
.tl-cf{position:absolute;top:50%;left:50%;width:8px;height:8px;border-radius:2px;pointer-events:none;animation:tlCf 1s cubic-bezier(.2,.8,.3,1) forwards}
@keyframes tlCf{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
.tl-ta{min-height:150px;resize:none;line-height:1.4;font-family:inherit}
`;
    document.head.appendChild(s);
  }

  /* ================= 1) Number randomizer ================= */
  function random(el){
    css();
    const R=S.clock.rand=S.clock.rand||{from:1,to:30};
    let from=+R.from,to=+R.to;if(!isFinite(from))from=1;if(!isFinite(to))to=30;
    const drawn=new Set(),hist=[];let noRep=false,rolling=false,last=null,timers=[];
    el.innerHTML=`<div class="tl-wrap">
      <div class="tl-range">
        <div class="tl-card tl-field"><label>From</label><input class="tl-num" id="tlF" type="number" inputmode="numeric"><div class="tl-st"><button class="tl-rb" data-s="f-" aria-label="Minus">&minus;</button><button class="tl-rb" data-s="f+" aria-label="Plus">+</button></div></div>
        <div class="tl-card tl-field"><label>To</label><input class="tl-num" id="tlT" type="number" inputmode="numeric"><div class="tl-st"><button class="tl-rb" data-s="t-" aria-label="Minus">&minus;</button><button class="tl-rb" data-s="t+" aria-label="Plus">+</button></div></div>
      </div>
      <div class="tl-card tl-sw-row" id="tlNr"><span>No repeats</span><span class="tl-sw"></span></div>
      <div class="tl-big"><div class="tl-glow"></div><div class="tl-res" id="tlRes">?</div></div>
      <button class="tl-go" id="tlGo">Roll</button>
      <div class="tl-hist" id="tlHist"></div>
      <button class="tl-link" id="tlReset">Reset</button>
    </div>`;
    const $f=$('#tlF',el),$t=$('#tlT',el),res=$('#tlRes',el),glow=$('.tl-glow',el),go=$('#tlGo',el),sw=$('.tl-sw',el);
    const put=()=>{$f.value=from;$t.value=to};put();
    const store=()=>{S.clock.rand={from,to};save()};
    const norm=v=>clamp(Math.round(+v)||0,-99999,99999);
    $f.onchange=()=>{from=norm($f.value);put();store()};
    $t.onchange=()=>{to=norm($t.value);put();store()};
    [$f,$t].forEach(i=>i.addEventListener('focus',()=>i.select()));
    // steppers: tap + hold to repeat (accelerates)
    let hold=0,hi=0;
    const step=k=>{if(k[0]==='f')from=norm(from+(k[1]==='+'?1:-1));else to=norm(to+(k[1]==='+'?1:-1));put();buzz(3)};
    const stop=()=>{clearTimeout(hold);clearInterval(hi);if(hi||hold){store()}hold=hi=0};
    el.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-s]');if(!b)return;const k=b.dataset.s;step(k);let n=0;
      hold=setTimeout(()=>{hi=setInterval(()=>{n++;step(k);if(n===12){clearInterval(hi);hi=setInterval(()=>{step(k);step(k);step(k)},80)}},85)},380)});
    ['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,stop,true));
    $('#tlNr',el).onclick=()=>{noRep=!noRep;sw.classList.toggle('on',noRep);buzz(6);if(!noRep)drawn.clear()};
    const paintHist=()=>{$('#tlHist',el).innerHTML=hist.slice(0,10).map(n=>`<span class="tl-hc">${n}</span>`).join('')};
    const clearT=()=>{timers.forEach(clearTimeout);timers=[]};
    go.onclick=()=>{
      if(rolling)return;
      from=norm($f.value);to=norm($t.value);if(from>to){const x=from;from=to;to=x}put();store();
      let pool=[];for(let i=from;i<=to;i++)if(!(noRep&&drawn.has(i)))pool.push(i);
      if(!pool.length){toast('All numbers were drawn. Tap Reset.');buzz([10,30,10]);return}
      const final=pool[Math.floor(Math.random()*pool.length)];
      rolling=true;go.disabled=true;glow.classList.remove('on');res.classList.remove('pop');res.classList.add('rolling');
      const N=Math.min(26,Math.max(8,to-from+6)),T=1100,all=[];for(let i=from;i<=to;i++)all.push(i);
      let prev=last;
      for(let k=1;k<=N;k++){
        const at=T*(1-Math.pow(1-k/N,2.6));
        timers.push(setTimeout(()=>{
          let v=final;
          if(k<N){if(all.length>1){do{v=all[Math.floor(Math.random()*all.length)]}while(v===prev)}else v=all[0]}
          prev=v;res.textContent=v;res.style.fontSize=String(v).length>5?'72px':String(v).length>3?'96px':'';
          buzz(3);tick('click',.4+.6*(1-k/N));
          if(k===N){rolling=false;go.disabled=false;last=final;res.classList.remove('rolling');void res.offsetWidth;res.classList.add('pop');glow.classList.remove('on');void glow.offsetWidth;glow.classList.add('on');
            if(noRep)drawn.add(final);hist.unshift(final);paintHist();buzz([12,30,12])}
        },at));
      }
    };
    $('#tlReset',el).onclick=()=>{clearT();rolling=false;go.disabled=false;drawn.clear();hist.length=0;last=null;paintHist();res.textContent='?';res.style.fontSize='';res.classList.remove('rolling','pop');glow.classList.remove('on');buzz(8);toast('Reset')};
  }

  /* ================= 2) Name wheel ================= */
  const PAL=['#4338FF','#FF9500','#34C759','#FF2D55','#30B0C7','#AF52DE','#FFCC00','#007AFF','#FF3B30','#00C7BE'];
  function wheel(el){
    css();
    const C=S.clock;if(!Array.isArray(C.names))C.names=[];
    if(!C.names.length){C.names.push({id:uid(),name:'Example',items:['Aziz','Malika','Timur','Dilnoza','Sardor','Kamila']});save()}
    let cur=C.nameSel&&C.names.find(l=>l.id===C.nameSel)?C.nameSel:C.names[0].id;
    let removed=new Set();      // names removed from the wheel for this round
    let rot=0,omega=0,spinning=false,dragging=false,lastIdx=-1,tiltV=0,tilt=0,lastTick=0,raf=0,names=[],off=null,size=300,dpr=1;
    const list=()=>C.names.find(l=>l.id===cur)||C.names[0];

    el.innerHTML=`<div class="tl-wrap">
      <div class="tl-chips" id="wChips"></div>
      <div id="wBody" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:14px"></div>
    </div>`;
    const chips=$('#wChips',el),body=$('#wBody',el);

    function paintChips(){
      chips.innerHTML=C.names.map(l=>`<button class="tl-ch ${l.id===cur?'on':''}" data-id="${l.id}">${esc(l.name)}</button>`).join('')+`<button class="tl-ch add" data-new="1">+ New list</button>`;
    }
    let lp=0,lpFired=false;
    chips.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-id]');lpFired=false;if(!b)return;lp=setTimeout(()=>{lpFired=true;buzz(15);editList(b.dataset.id)},550)});
    ['pointerup','pointercancel','pointerleave','pointermove'].forEach(ev=>chips.addEventListener(ev,()=>clearTimeout(lp)));
    chips.addEventListener('contextmenu',e=>e.preventDefault());
    chips.addEventListener('click',e=>{
      if(lpFired){lpFired=false;return}
      const n=e.target.closest('[data-new]');if(n){editList(null);return}
      const b=e.target.closest('[data-id]');if(!b||spinning)return;
      cur=b.dataset.id;C.nameSel=cur;save();removed=new Set();buzz(5);paintChips();build();
    });

    function editList(id){
      const l=id?C.names.find(x=>x.id===id):null;
      sheet(sbar(l?'Edit list':'New list','Cancel','Save')+`<div class="sbody" style="padding:6px 16px 18px">
        <input class="inp" id="tlTitle" placeholder="List title (for example Class 7A)" value="${esc(l?l.name:'')}" maxlength="40">
        <div style="height:10px"></div>
        <textarea class="inp tl-ta" id="tlNames" placeholder="One name per line">${esc(l?l.items.join('\n'):'')}</textarea>
        <div class="foot">One name per line. You need at least 2 names to spin.</div>
        ${l?`<div style="height:12px"></div><button class="btn l w" id="tlDel" style="color:var(--red)">Delete list</button>`:''}</div>`,
        {tall:true,after:(s,close)=>{
          $('#sOk',s).onclick=()=>{
            const items=$('#tlNames',s).value.split('\n').map(x=>x.trim()).filter(Boolean);
            const name=$('#tlTitle',s).value.trim()||('List '+(C.names.length+1));
            if(l){l.name=name;l.items=items}else{const n={id:uid(),name,items};C.names.push(n);cur=n.id}
            C.nameSel=cur;removed=new Set();save();close();paintChips();build();
          };
          const d=$('#tlDel',s);if(d)d.onclick=()=>{C.names=C.names.filter(x=>x.id!==l.id);if(!C.names.length)C.names.push({id:uid(),name:'My list',items:[]});cur=C.names[0].id;C.nameSel=cur;save();close();removed=new Set();paintChips();build();toast('List deleted')};
        }});
    }

    /* ---- drawing ---- */
    let cv=null,ctx=null,hub=null,ptr=null;
    function build(){
      cancelAnimationFrame(raf);spinning=false;omega=0;dragging=false;
      const l=list();names=l.items.filter(n=>!removed.has(n));
      if(names.length<2){
        body.innerHTML=`<div class="tl-card tl-msg">${names.length?'Add at least 2 names to spin the wheel.':'This list has no names yet.'}<br><br><button class="tl-b2 pri" id="wEdit">Edit list</button>${removed.size?` <button class="tl-b2" id="wRestore">Put everyone back</button>`:''}</div>`;
        const e=$('#wEdit',body);if(e)e.onclick=()=>editList(l.id);const r=$('#wRestore',body);if(r)r.onclick=()=>{removed=new Set();build()};
        return;
      }
      body.innerHTML=`<div class="tl-stage" id="wStage"><svg class="tl-ptr" viewBox="0 0 30 34"><path d="M15 33L2 7a14 14 0 0 1 26 0z" fill="#fff"/><circle cx="15" cy="12" r="4" fill="#FF3B30"/></svg>
        <canvas id="wCv"></canvas><button class="tl-hub" id="wHub">SPIN</button></div>
        <div id="wRes" style="width:100%"></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="tl-b2 pri" id="wSpin">Spin</button><button class="tl-b2" id="wEditB">Edit list</button>${removed.size?`<button class="tl-b2" id="wRestore">Put everyone back</button>`:''}</div>
        <div class="foot" style="text-align:center">Tap SPIN or flick the wheel.</div>`;
      const stage=$('#wStage',body);size=stage.clientWidth||300;dpr=Math.min(3,window.devicePixelRatio||1);
      cv=$('#wCv',body);cv.width=cv.height=Math.round(size*dpr);ctx=cv.getContext('2d');hub=$('#wHub',body);ptr=$('.tl-ptr',body);
      drawOff();frame(true);
      $('#wSpin',body).onclick=hub.onclick=()=>spin();
      $('#wEditB',body).onclick=()=>editList(l.id);
      const r=$('#wRestore',body);if(r)r.onclick=()=>{removed=new Set();build()};
      wireDrag();
    }
    function drawOff(){
      const px=cv.width,R=px/2,n=names.length,a=Math.PI*2/n;
      off=document.createElement('canvas');off.width=off.height=px;const g=off.getContext('2d');
      g.translate(R,R);
      for(let i=0;i<n;i++){
        g.beginPath();g.moveTo(0,0);g.arc(0,0,R-2*dpr,i*a,(i+1)*a);g.closePath();g.fillStyle=PAL[i%PAL.length];g.fill();
        g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.5*dpr;g.stroke();
      }
      // soft gloss
      const gr=g.createRadialGradient(-R*.3,-R*.4,R*.1,0,0,R);gr.addColorStop(0,'rgba(255,255,255,.28)');gr.addColorStop(.6,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.18)');
      g.beginPath();g.arc(0,0,R-2*dpr,0,Math.PI*2);g.fillStyle=gr;g.fill();
      // names
      const maxW=R*.62,base=Math.min(20*dpr,Math.max(11*dpr,R*Math.sin(a/2)*.9));
      g.textBaseline='middle';g.textAlign='right';g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=3*dpr;
      for(let i=0;i<n;i++){
        g.save();g.rotate(i*a+a/2);let fs=base;const t=names[i];
        g.font=`700 ${fs}px -apple-system,"SF Pro Display",Roboto,sans-serif`;
        const w=g.measureText(t).width;if(w>maxW){fs=Math.max(8*dpr,fs*maxW/w);g.font=`700 ${fs}px -apple-system,"SF Pro Display",Roboto,sans-serif`}
        g.fillStyle=PAL[i%PAL.length]==='#FFCC00'?'#3a2f00':'#fff';g.shadowColor=PAL[i%PAL.length]==='#FFCC00'?'transparent':'rgba(0,0,0,.35)';
        let txt=t;while(g.measureText(txt).width>maxW&&txt.length>2)txt=txt.slice(0,-2);if(txt!==t)txt=txt.trimEnd()+'…';
        g.fillText(txt,R-16*dpr,0);g.restore();
      }
    }
    const TAU=Math.PI*2;
    const idxAt=()=>{const n=names.length,a=TAU/n;let loc=((-Math.PI/2-rot)%TAU+TAU)%TAU;return Math.floor(loc/a)%n};
    function frame(still){
      if(!el.isConnected){cancelAnimationFrame(raf);return}
      ctx.clearRect(0,0,cv.width,cv.height);ctx.save();ctx.translate(cv.width/2,cv.height/2);ctx.rotate(rot);ctx.drawImage(off,-cv.width/2,-cv.height/2);ctx.restore();
      ptr.style.transform=`rotate(${tilt}deg)`;
    }
    let tPrev=0;
    function loop(t){
      if(!el.isConnected||!ctx)return;
      const dt=Math.min(.05,(t-tPrev)/1000||.016);tPrev=t;
      if(spinning){
        rot+=omega*dt;omega*=Math.exp(-1.0*dt);
        if(omega<.12){spinning=false;omega=0;ended()}
      }
      checkTick();
      tilt*=Math.exp(-14*dt);if(Math.abs(tilt)<.1)tilt=0;
      frame();
      if(spinning||dragging||tilt)raf=requestAnimationFrame(loop);
    }
    function checkTick(){
      const i=idxAt();
      if(lastIdx>=0&&i!==lastIdx){
        const now=performance.now();buzz(3);if(now-lastTick>35){tick('click',Math.max(.35,1-Math.abs(omega)/40));lastTick=now}
        tilt=Math.min(18,6+Math.abs(omega)*.5)*(omega>=0?-1:1);
      }
      lastIdx=i;
    }
    function spin(v){
      if(spinning||!names.length)return;
      $('#wRes',body).innerHTML='';
      omega=v||(18+Math.random()*14);spinning=true;lastIdx=idxAt();tPrev=performance.now();buzz(10);
      cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
    }
    function ended(){
      const name=names[idxAt()];buzz([15,40,25]);tick('warn');
      const box=$('#wRes',body);
      box.innerHTML=`<div class="tl-card tl-win"><small>Winner</small><b>${esc(name)}</b><div class="tl-btns"><button class="tl-b2" id="wRm">Remove ${esc(name.length>14?name.slice(0,13)+'…':name)}</button><button class="tl-b2 pri" id="wAgain">Spin again</button></div></div>`;
      const win=$('.tl-win',box);
      for(let i=0;i<28;i++){const c=document.createElement('i');c.className='tl-cf';c.style.background=PAL[i%PAL.length];const ang=Math.random()*TAU,d=70+Math.random()*120;
        c.style.setProperty('--x',Math.cos(ang)*d+'px');c.style.setProperty('--y',Math.sin(ang)*d*.8-30+'px');c.style.setProperty('--r',(Math.random()*540-270)+'deg');win.appendChild(c)}
      $('#wAgain',box).onclick=()=>{box.innerHTML='';spin()};
      $('#wRm',box).onclick=()=>{removed.add(name);buzz(8);toast(name+' removed for this round');build()};
      box.scrollIntoView({block:'nearest',behavior:'smooth'});
    }
    /* flick with a finger: wheel follows the finger, release speed becomes the spin */
    function wireDrag(){
      let a0=0,r0=0,pts=[];
      const ang=e=>{const b=cv.getBoundingClientRect();return Math.atan2(e.clientY-(b.top+b.height/2),e.clientX-(b.left+b.width/2))};
      cv.addEventListener('pointerdown',e=>{
        if(spinning)return;dragging=true;cv.setPointerCapture(e.pointerId);a0=ang(e);r0=rot;pts=[[performance.now(),rot]];lastIdx=idxAt();
        cancelAnimationFrame(raf);tPrev=performance.now();raf=requestAnimationFrame(loop);cv.style.cursor='grabbing';
      });
      cv.addEventListener('pointermove',e=>{
        if(!dragging)return;let d=ang(e)-a0;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;
        rot=r0+d;a0=ang(e);r0=rot;const t=performance.now();pts.push([t,rot]);if(pts.length>6)pts.shift();
      });
      const up=()=>{
        if(!dragging)return;dragging=false;cv.style.cursor='';
        const a=pts[0],b=pts[pts.length-1];const dt=(b[0]-a[0])/1000;const v=dt>0&&performance.now()-b[0]<120?(b[1]-a[1])/dt:0;
        if(Math.abs(v)>3){omega=clamp(v,-40,40);if(Math.abs(omega)<10)omega=Math.sign(omega)*10;spinning=true;$('#wRes',body).innerHTML='';lastIdx=idxAt();tPrev=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
      };
      cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
      hub.addEventListener('pointerdown',e=>e.stopPropagation());
    }
    paintChips();build();
  }

  return {random,wheel};
})();
