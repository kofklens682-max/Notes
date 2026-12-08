/* Focus look = the same as Teacher and Budget (7 Dec, his words: "use the glass effects, the scrolling, a little wobbling effect,
   everything we have done on the stylistic side"). Ported from Teacher: liquid.js (lens that bends the picture at the edge of the
   tab bar, sheen, off while moving), glass.js (press = the lens swells and springs back like a drop), bounce.js (pull past the top or
   bottom and the page gives a little), press.js (whatever you touch sinks a little and springs back), tab bar gets smaller while
   you scroll down. Only "transform", "opacity" and the lens numbers move, so it stays smooth on the phone. */
'use strict';
(function(){
  const root=document.documentElement,bar=()=>document.getElementById('tabs');
  root.classList.add('glass');

  /* 1. the lens: a map that pushes the picture inward near the rounded edge (Chrome only; others keep frosted glass) */
  function lens(){
    const tabs=bar();if(!tabs)return;const w=Math.round(tabs.offsetWidth),h=Math.round(tabs.offsetHeight),r=Math.min(h/2,36),band=14;if(!w||!h)return;
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),img=x.createImageData(w,h),d=img.data;
    for(let py=0;py<h;py++)for(let px=0;px<w;px++){
      const cx=Math.min(Math.max(px+.5,r),w-r),cy=Math.min(Math.max(py+.5,r),h-r),vx=px+.5-cx,vy=py+.5-cy,len=Math.hypot(vx,vy);let dist,nx=0,ny=0;
      if(len>0){dist=r-len;nx=-vx/len;ny=-vy/len}else{const dl=px+.5,dr=w-px-.5,dt=py+.5,db=h-py-.5;dist=Math.min(dl,dr,dt,db);if(dist===dl)nx=1;else if(dist===dr)nx=-1;else if(dist===dt)ny=1;else ny=-1}
      const k=dist<band?Math.pow(1-Math.max(dist,0)/band,2):0,i=(py*w+px)*4;d[i]=128+nx*k*127;d[i+1]=128+ny*k*127;d[i+2]=128;d[i+3]=255}
    x.putImageData(img,0,0);
    const old=document.getElementById('g2-svg');if(old)old.remove();
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='g2-svg';svg.setAttribute('width',0);svg.setAttribute('height',0);svg.style.position='absolute';
    svg.innerHTML=`<filter id="g2lens-tabs" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/>`
      +`<feDisplacementMap in="SourceGraphic" in2="m" scale="42" xChannelSelector="R" yChannelSelector="G" result="dr"/><feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cr"/>`
      +`<feDisplacementMap in="SourceGraphic" in2="m" scale="38" xChannelSelector="R" yChannelSelector="G" result="dg"/><feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cg"/>`
      +`<feDisplacementMap in="SourceGraphic" in2="m" scale="34" xChannelSelector="R" yChannelSelector="G" result="db"/><feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cb"/>`
      +`<feBlend in="cr" in2="cg" mode="screen" result="rg"/><feBlend in="rg" in2="cb" mode="screen"/></filter>`;
    document.body.appendChild(svg);
    const ok=window.CSS&&CSS.supports&&CSS.supports('backdrop-filter','url(#a) blur(2px)')&&/Chrome\//.test(navigator.userAgent);
    root.classList.toggle('g2-lens',!!ok);
  }
  setTimeout(lens,500);addEventListener('resize',()=>setTimeout(lens,200));

  /* 2. press the bar or +: the lens swells and settles with a damped spring (the "drop of rain" wobble) + the sheen slides over */
  let raf=0;
  function wobble(peak){
    const maps=document.querySelectorAll('#g2lens-tabs feDisplacementMap');if(!maps.length)return;maps.forEach(m=>{if(m._b==null)m._b=+m.getAttribute('scale')});
    cancelAnimationFrame(raf);const t0=performance.now(),D=900;
    const step=now=>{const t=Math.min(1,(now-t0)/D),k=Math.exp(-5*t)*Math.cos(9*t);maps.forEach(m=>m.setAttribute('scale',(m._b+peak*k).toFixed(1)));if(t<1)raf=requestAnimationFrame(step)};
    raf=requestAnimationFrame(step);
  }
  let held=null;
  document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#tabs,#fab');if(!b)return;wobble(34);if(b.id==='tabs'){b.classList.add('press');held=b}},{passive:true,capture:true});
  ['pointerup','pointercancel'].forEach(k=>addEventListener(k,()=>{if(held){held.classList.remove('press');held=null}},{passive:true,capture:true}));

  /* 3. while the page moves: plain blur on the bar (the lens re-drawn on every scroll step lagged on the phone) */
  let mt=0,mv=false;
  const move=ms=>{const b=bar();if(!b)return;if(!mv){mv=true;b.classList.add('mv')}clearTimeout(mt);mt=setTimeout(()=>{mv=false;b.classList.remove('mv')},ms||260)};
  document.addEventListener('scroll',()=>move(),{capture:true,passive:true});document.addEventListener('touchmove',()=>move(),{capture:true,passive:true});

  /* 4. the tab bar gets smaller while you scroll down, comes back when you scroll up (after 28 px in one direction) */
  const last=new WeakMap();let down=false;
  const setDown=v=>{v=false;if(v===down)return;down=v;const b=bar(),f=document.getElementById('fab');if(b)b.classList.toggle('g2d',v);if(f)f.classList.toggle('g2d',v)};
  document.addEventListener('scroll',ev=>{const el=ev.target;if(!el||el.nodeType!==1||!el.classList.contains('view'))return;const y=el.scrollTop;let a=last.get(el);if(a===undefined)a=y;
    if(down){if(y>a)a=y;else if(a-y>28||y<=60){setDown(false);a=y}}else if(y<a)a=y;else if(y-a>28&&y>60){setDown(true);a=y}last.set(el,a)},{capture:true,passive:true});
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#tabs'))setDown(false)},true);

  /* 5. rubber band: pull past the top or the bottom, the page gives a little and springs back (like iPhone) */
  let st=null;
  const atTop=el=>el.scrollTop<=0,atEnd=el=>el.scrollTop+el.clientHeight>=el.scrollHeight-1;
  document.addEventListener('touchstart',e=>{const el=e.target.closest&&e.target.closest('.view');if(!el||e.touches.length>1||e.target.closest('.stack,.tl,textarea,input,.wheel'))return;st={el,y:e.touches[0].clientY,x:e.touches[0].clientX,on:false,dir:0}},{passive:true,capture:true});
  document.addEventListener('touchmove',e=>{if(!st)return;const t=e.touches[0],dy=t.clientY-st.y;
    if(!st.on){if(Math.abs(t.clientX-st.x)>Math.abs(dy))return void(st=null);if(dy>0&&atTop(st.el))st.dir=1;else if(dy<0&&atEnd(st.el))st.dir=-1;else return;st.on=true;st.y=t.clientY;st.el.style.willChange='transform';return}
    const d=Math.max(0,(t.clientY-st.y)*st.dir),pull=st.dir*Math.min(110,110*(1-Math.exp(-d/220)));st.el.style.transform=`translate3d(0,${pull.toFixed(1)}px,0)`},{passive:true,capture:true});
  const end=()=>{if(!st)return;const el=st.el,on=st.on;st=null;if(!on)return;el.style.transition='transform .55s cubic-bezier(.3,1.45,.5,1)';el.style.transform='';setTimeout(()=>{el.style.transition='';el.style.willChange=''},600)};
  document.addEventListener('touchend',end,true);document.addEventListener('touchcancel',end,true);

  /* 6. press: a button sinks to 96 %, a row or card to 98 % and dims; springs back with a small overshoot. A finger that scrolls cancels it. */
  const SKIP='#tabs,#fab,input,textarea,select,.stack,.tl,.wheel';
  const BTN='button,a.pill,[data-a],.row,.alt,.stop';
  const ROW='.row,.alt,.g.tap,.stop';
  let cur=null,x0=0,y0=0,dn=0;
  const anim=(el,to,ms,ease)=>{try{el.animate([to],{duration:ms,easing:ease,fill:'forwards'})}catch(e){}};
  const release=()=>{const el=cur;cur=null;clearTimeout(dn);if(!el)return;anim(el,{scale:'1',opacity:'1'},320,'cubic-bezier(.32,1.25,.5,1)');
    setTimeout(()=>{try{el.getAnimations().forEach(a=>{if(a.effect&&a.effect.getKeyframes().some(k=>'scale' in k))a.cancel()})}catch(e){}},360)};
  document.addEventListener('pointerdown',e=>{if(e.button>0)return;const t=e.target.closest&&e.target.closest(BTN);if(!t||t.closest(SKIP))return;
    const r=t.getBoundingClientRect();if(r.height>innerHeight*.6)return;const big=t.matches(ROW);x0=e.clientX;y0=e.clientY;cur=t;
    dn=setTimeout(()=>{if(cur===t)anim(t,big?{scale:'0.98',opacity:'0.85'}:{scale:'0.96',opacity:'0.9'},110,'ease-out')},45)},{passive:true,capture:true});
  document.addEventListener('pointermove',e=>{if(cur&&Math.hypot(e.clientX-x0,e.clientY-y0)>8)release()},{passive:true,capture:true});
  ['pointerup','pointercancel','scroll'].forEach(k=>document.addEventListener(k,release,{passive:true,capture:true}));
})();
