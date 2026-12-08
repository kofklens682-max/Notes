'use strict';
/* Focus ambient sound mixer: pure Web Audio synthesis, no files, works offline.
   API: Sound.list, Sound.set(id, vol), Sound.get(id), Sound.stopAll(), Sound.playing(), Sound.chime(kind) */
const Sound = (function () {
  const LIST = [
    { id: 'rain', name: 'Soft rain', group: 'Nature' },
    { id: 'thunder', name: 'Thunder', group: 'Nature' },
    { id: 'forest', name: 'Forest + birds', group: 'Nature' },
    { id: 'river', name: 'River', group: 'Nature' },
    { id: 'ocean', name: 'Ocean waves', group: 'Nature' },
    { id: 'fire', name: 'Campfire', group: 'Nature' },
    { id: 'wind', name: 'Wind', group: 'Nature' },
    { id: 'cafe', name: 'Café', group: 'Places' },
    { id: 'library', name: 'Library', group: 'Places' },
    { id: 'keys', name: 'Keyboard', group: 'Places' },
    { id: 'white', name: 'White noise', group: 'Noise' },
    { id: 'pink', name: 'Pink noise', group: 'Noise' },
    { id: 'brown', name: 'Brown noise', group: 'Noise' },
    { id: 'tick', name: 'Clock ticking', group: 'Clock' }
  ];

  let ctx = null, master = null, bufs = null;
  const layers = {};            // id -> layer
  const LOOKAHEAD = 1.0;        // seconds scheduled ahead (safe if timers get throttled)

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- context + noise buffers ---------- */
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.8;
      let out = master;
      if (ctx.createDynamicsCompressor) {
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -10; comp.knee.value = 12; comp.ratio.value = 4;
        comp.attack.value = 0.01; comp.release.value = 0.3;
        master.connect(comp); comp.connect(ctx.destination);
      } else master.connect(ctx.destination);
      bufs = makeBuffers();
    }
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
    return ctx;
  }

  function makeBuffers() {
    const sr = ctx.sampleRate, n = sr * 4;
    const mk = () => ctx.createBuffer(1, n, sr);
    const white = mk(), pink = mk(), brown = mk();
    const w = white.getChannelData(0), p = pink.getChannelData(0), b = brown.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const x = Math.random() * 2 - 1;
      w[i] = x * 0.5;
      // Paul Kellet pink filter
      b0 = 0.99886 * b0 + x * 0.0555179;
      b1 = 0.99332 * b1 + x * 0.0750759;
      b2 = 0.96900 * b2 + x * 0.1538520;
      b3 = 0.86650 * b3 + x * 0.3104856;
      b4 = 0.55000 * b4 + x * 0.5329522;
      b5 = -0.7616 * b5 - x * 0.0168980;
      p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + x * 0.5362) * 0.11;
      b6 = x * 0.115926;
      // brown: integrated white
      last = (last + 0.02 * x) / 1.02;
      b[i] = last * 3.5;
    }
    // crossfade the loop seam so it never clicks
    const f = Math.floor(sr * 0.05);
    [w, p, b].forEach(d => {
      for (let i = 0; i < f; i++) {
        const k = i / f;
        d[n - f + i] = d[n - f + i] * (1 - k) + d[i] * k;
      }
    });
    return { white, pink, brown };
  }

  /* ---------- node helpers ---------- */
  function noiseSrc(L, type) {
    const s = ctx.createBufferSource();
    s.buffer = bufs[type];
    s.loop = true;
    s.start(0, rnd(0, 3.5));
    L.srcs.push(s);
    return s;
  }
  function filt(type, freq, q) {
    const f = ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq;
    if (q != null) f.Q.value = q;
    return f;
  }
  function gain(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function chain(nodes) { for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); return nodes[nodes.length - 1]; }
  function lfo(L, freq, depth, param) {
    const o = ctx.createOscillator(), g = gain(depth);
    o.type = 'sine'; o.frequency.value = freq;
    o.connect(g); g.connect(param); o.start();
    L.srcs.push(o);
    return o;
  }
  function panner(p) {
    if (!ctx.createStereoPanner) return null;
    const n = ctx.createStereoPanner(); n.pan.value = p; return n;
  }
  // continuous looping noise -> filters -> gain -> layer out; returns the final gain node
  function bed(L, type, filters, level) {
    const g = gain(level);
    const nodes = [noiseSrc(L, type)].concat(filters, [g]);
    chain(nodes); g.connect(L.out);
    return g;
  }
  // short enveloped noise burst
  function burst(dest, t, o) {
    const s = ctx.createBufferSource();
    s.buffer = bufs[o.buf || 'white'];
    const f = filt(o.ftype || 'bandpass', o.freq, o.q || 1);
    const g = ctx.createGain();
    const atk = o.atk || 0.001, dur = o.dur;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.peak, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let last = chain([s, f, g]);
    if (o.pan != null) { const p = panner(o.pan); if (p) { last.connect(p); last = p; } }
    last.connect(dest);
    s.start(t, rnd(0, 3.5)); s.stop(t + dur + 0.02);
  }
  // short enveloped tone
  function tone(dest, t, freq, peak, decay, pan, type) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    let last = chain([o, g]);
    if (pan != null) { const p = panner(pan); if (p) { last.connect(p); last = p; } }
    last.connect(dest);
    o.start(t); o.stop(t + decay + 0.03);
  }
  // look-ahead scheduler: stepFn(t) schedules an event at t and returns seconds until the next one
  function sched(L, delay, stepFn) {
    const st = { t: ctx.currentTime + delay };
    const run = () => {
      if (L.stopped) return;
      const now = ctx.currentTime;
      if (st.t < now - 0.3) st.t = now + 0.05;
      let guard = 0;
      while (st.t < now + LOOKAHEAD && guard++ < 200) st.t += stepFn(st.t);
    };
    run();
    L.timers.push(setInterval(run, 200));
  }

  /* ---------- sound builders ---------- */
  const B = {};

  B.white = (L) => { bed(L, 'white', [], 0.45); };
  B.pink = (L) => { bed(L, 'pink', [], 1.0); };
  B.brown = (L) => { bed(L, 'brown', [], 0.9); };

  B.rain = (L) => {
    const g = bed(L, 'pink', [filt('highpass', 450, 0.7), filt('lowpass', 9000, 0.5)], 0.75);
    lfo(L, 0.07, 0.1, g.gain);
    bed(L, 'white', [filt('highpass', 4500, 0.7)], 0.05);
    sched(L, 0.1, (t) => {
      burst(L.out, t, { buf: 'white', freq: rnd(2200, 6500), q: 2.5, dur: rnd(0.004, 0.012), peak: rnd(0.04, 0.2), pan: rnd(-0.8, 0.8) });
      return rnd(0.012, 0.09);
    });
  };

  B.thunder = (L) => {
    sched(L, rnd(2, 6), (t) => {
      const main = (tt, peak, cut, decay) => {
        const s = ctx.createBufferSource(); s.buffer = bufs.brown; s.loop = true;
        const f = filt('lowpass', cut, 0.7), g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, tt);
        g.gain.linearRampToValueAtTime(peak, tt + 1.5);
        g.gain.setTargetAtTime(0.0001, tt + 1.6, decay / 3.2);
        chain([s, f, g]); g.connect(L.out);
        s.start(tt, rnd(0, 3)); s.stop(tt + 1.6 + decay + 1);
      };
      main(t, rnd(1.3, 2.2), 120, 5);
      if (Math.random() < 0.6) main(t + rnd(1.5, 3.5), rnd(0.6, 1.3), 90, 4);
      return rnd(20, 60);
    });
  };

  B.forest = (L) => {
    const g = bed(L, 'pink', [filt('bandpass', 420, 0.5)], 0.3);
    lfo(L, 0.05, 0.12, g.gain);
    bed(L, 'brown', [filt('lowpass', 260, 0.5)], 0.12);
    sched(L, rnd(0.5, 2), (t) => {
      const pan = rnd(-0.9, 0.9);
      const notes = 2 + Math.floor(Math.random() * 5);
      const base = rnd(2400, 4600), style = Math.random();
      let tt = t;
      for (let i = 0; i < notes; i++) {
        const o = ctx.createOscillator(), g2 = ctx.createGain();
        o.type = 'sine';
        const f0 = base * rnd(0.85, 1.2), f1 = f0 * (style < 0.5 ? rnd(1.25, 1.7) : rnd(0.55, 0.8));
        const d = rnd(0.05, 0.12);
        o.frequency.setValueAtTime(f0, tt);
        o.frequency.exponentialRampToValueAtTime(f1, tt + d);
        if (style > 0.8) o.frequency.exponentialRampToValueAtTime(f0, tt + d * 1.8);
        g2.gain.setValueAtTime(0.0001, tt);
        g2.gain.linearRampToValueAtTime(0.05, tt + 0.012);
        g2.gain.exponentialRampToValueAtTime(0.0001, tt + d * 1.9);
        let last = chain([o, g2]);
        const p = panner(pan); if (p) { last.connect(p); last = p; }
        last.connect(L.out);
        o.start(tt); o.stop(tt + d * 1.9 + 0.03);
        tt += d * 1.9 + rnd(0.04, 0.12);
      }
      return rnd(3, 9) + (tt - t);
    });
  };

  B.river = (L) => {
    const g1 = bed(L, 'pink', [filt('bandpass', 1100, 0.6)], 0.55);
    lfo(L, 5.3, 0.12, g1.gain); lfo(L, 8.1, 0.08, g1.gain);
    const f = filt('bandpass', 2800, 0.8);
    const g2 = bed(L, 'white', [f], 0.18);
    lfo(L, 11, 0.07, g2.gain);
    lfo(L, 0.2, 500, f.frequency);
    bed(L, 'brown', [filt('lowpass', 300, 0.5)], 0.25);
  };

  B.ocean = (L) => {
    const f = filt('lowpass', 600, 0.6);
    const g = bed(L, 'brown', [f], 0.55);
    const per = rnd(8, 12);
    lfo(L, 1 / per, 0.4, g.gain);
    lfo(L, 1 / per, 380, f.frequency);
    const f2 = filt('highpass', 1800, 0.6);
    const g2 = bed(L, 'pink', [f2], 0.14);
    lfo(L, 1 / (per * 0.93), 0.1, g2.gain);
    const g3 = bed(L, 'pink', [filt('lowpass', 1200, 0.5)], 0.25);
    lfo(L, 1 / (per * 1.17), 0.15, g3.gain);
  };

  B.fire = (L) => {
    const g = bed(L, 'brown', [filt('lowpass', 420, 0.6)], 0.6);
    lfo(L, 0.4, 0.15, g.gain);
    bed(L, 'pink', [filt('bandpass', 900, 0.7)], 0.05);
    sched(L, 0.1, (t) => {
      const big = Math.random() < 0.12;
      burst(L.out, t, { buf: 'white', ftype: 'highpass', freq: rnd(1200, 3800), q: 0.7, dur: big ? rnd(0.012, 0.03) : rnd(0.002, 0.012), peak: big ? rnd(0.4, 0.7) : rnd(0.06, 0.35), pan: rnd(-0.5, 0.5) });
      if (Math.random() < 0.3) burst(L.out, t + rnd(0.004, 0.02), { buf: 'white', ftype: 'highpass', freq: rnd(2000, 5000), dur: rnd(0.002, 0.008), peak: rnd(0.05, 0.2) });
      const r = Math.random();
      return 0.03 + r * r * 0.37;
    });
  };

  B.wind = (L) => {
    const f = filt('bandpass', 600, 1.2);
    const g = bed(L, 'pink', [f], 0.9);
    lfo(L, 0.11, 0.18, g.gain);
    sched(L, 0, (t) => {
      f.frequency.setTargetAtTime(rnd(280, 1100), t, 1.6);
      g.gain.setTargetAtTime(rnd(0.45, 1.0), t, 1.4);
      return rnd(2, 5);
    });
  };

  B.cafe = (L) => {
    const f1 = filt('bandpass', 550, 0.6);
    const g1 = bed(L, 'brown', [f1], 0.9);
    lfo(L, 0.13, 0.2, g1.gain); lfo(L, 0.31, 0.1, g1.gain);
    const f2 = filt('bandpass', 760, 1.0);
    const g2 = bed(L, 'brown', [f2], 0.45);
    lfo(L, 0.23, 0.2, g2.gain);
    lfo(L, 0.17, 200, f2.frequency);
    lfo(L, 0.09, 150, f1.frequency);
    sched(L, 0, (t) => {
      g1.gain.setTargetAtTime(rnd(0.6, 1.1), t, 0.7);
      return rnd(1.5, 4);
    });
    sched(L, rnd(2, 5), (t) => {
      const n = 1 + Math.floor(Math.random() * 3), pan = rnd(-0.8, 0.8);
      let tt = t;
      for (let i = 0; i < n; i++) {
        const fr = rnd(2000, 4000);
        tone(L.out, tt, fr, rnd(0.025, 0.05), rnd(0.15, 0.4), pan);
        tone(L.out, tt, fr * 1.51, 0.012, 0.12, pan);
        tt += rnd(0.07, 0.25);
      }
      return rnd(4, 12) + (tt - t);
    });
  };

  B.library = (L) => {
    bed(L, 'brown', [filt('lowpass', 220, 0.5)], 0.18);
    bed(L, 'pink', [filt('bandpass', 900, 0.5)], 0.018);
    sched(L, rnd(2, 6), (t) => {
      const d = rnd(0.25, 0.5);
      const s = ctx.createBufferSource(); s.buffer = bufs.white;
      const f = filt('bandpass', rnd(1200, 2000), 1.0), g = ctx.createGain();
      f.frequency.setValueAtTime(f.frequency.value, t);
      f.frequency.exponentialRampToValueAtTime(rnd(3200, 5000), t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(rnd(0.08, 0.14), t + d * 0.4);
      g.gain.linearRampToValueAtTime(0.0001, t + d);
      let last = chain([s, f, g]);
      const p = panner(rnd(-0.6, 0.6)); if (p) { last.connect(p); last = p; }
      last.connect(L.out);
      s.start(t, rnd(0, 3.5)); s.stop(t + d + 0.02);
      if (Math.random() < 0.3) burst(L.out, t + d, { buf: 'brown', ftype: 'lowpass', freq: 500, dur: 0.05, peak: 0.1 });
      return rnd(6, 15);
    });
  };

  B.keys = (L) => {
    let left = 0;
    const key = (t) => {
      const pan = rnd(-0.3, 0.3);
      burst(L.out, t, { buf: 'white', freq: rnd(1800, 3200), q: 1.5, dur: rnd(0.006, 0.012), peak: rnd(0.12, 0.28), pan });
      burst(L.out, t, { buf: 'brown', ftype: 'lowpass', freq: 500, dur: 0.02, peak: rnd(0.2, 0.45), pan });
    };
    sched(L, 0.3, (t) => {
      if (left <= 0) { left = 3 + Math.floor(Math.random() * 10); return rnd(0.6, 3); }
      key(t); left--;
      if (left <= 0) return rnd(0.8, 3.5);
      return Math.random() < 0.15 ? rnd(0.2, 0.35) : rnd(0.07, 0.18);
    });
  };

  B.tick = (L) => {
    let odd = false;
    sched(L, 0.1, (t) => {
      const fr = odd ? 1500 : 2200;
      burst(L.out, t, { buf: 'white', freq: fr, q: 4, dur: 0.025, peak: 0.9 });
      tone(L.out, t, odd ? 900 : 1300, 0.12, 0.03);
      odd = !odd;
      return 1.0;
    });
  };

  /* ---------- layer control ---------- */
  function startLayer(id, vol) {
    const L = { id, vol, out: ctx.createGain(), srcs: [], timers: [], stopped: false };
    L.out.gain.value = 0;
    L.out.connect(master);
    layers[id] = L;
    B[id](L);
    const now = ctx.currentTime;
    L.out.gain.setValueAtTime(0, now);
    L.out.gain.linearRampToValueAtTime(vol, now + 0.8);
  }
  function stopLayer(id) {
    const L = layers[id];
    if (!L) return;
    delete layers[id];
    L.stopped = true;
    L.timers.forEach(clearInterval);
    const now = ctx.currentTime, g = L.out.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + 0.4);
    setTimeout(() => {
      L.srcs.forEach(s => { try { s.stop(); } catch (e) { } try { s.disconnect(); } catch (e) { } });
      try { L.out.disconnect(); } catch (e) { }
    }, 500);
  }

  function set(id, vol) {
    if (!B[id]) return;
    vol = Math.max(0, Math.min(1, +vol || 0));
    if (!ensure()) return;
    const L = layers[id];
    if (vol <= 0) { stopLayer(id); return; }
    if (!L) { startLayer(id, vol); return; }
    L.vol = vol;
    const now = ctx.currentTime;
    L.out.gain.cancelScheduledValues(now);
    L.out.gain.setValueAtTime(L.out.gain.value, now);
    L.out.gain.setTargetAtTime(vol, now, 0.15);
  }
  function get(id) { return layers[id] ? layers[id].vol : 0; }
  function stopAll() { Object.keys(layers).forEach(stopLayer); }
  function playing() {
    const o = {};
    Object.keys(layers).forEach(id => { o[id] = layers[id].vol; });
    return o;
  }

  /* ---------- timer chimes ---------- */
  // Apple-style tones: soft, short, clean. Own gentle bus so chimes never clip.
  let cOut = null;
  function chimeBus() {
    if (cOut) return cOut;
    cOut = ctx.createGain(); cOut.gain.value = 0.55;
    if (ctx.createDynamicsCompressor) {
      const c = ctx.createDynamicsCompressor();
      c.threshold.value = -18; c.knee.value = 20; c.ratio.value = 6; c.attack.value = 0.003; c.release.value = 0.2;
      cOut.connect(c); c.connect(master);
    } else cOut.connect(master);
    return cOut;
  }
  // soft tone: gentle attack, exponential decay
  function soft(t, freq, peak, decay, type, atk) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + (atk || 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g); g.connect(chimeBus());
    o.start(t); o.stop(t + decay + 0.03);
  }
  // soft bell: sine + quiet inharmonic partial at ~2.76x
  function bell(t, freq, peak, decay) {
    soft(t, freq, peak, decay, 'sine', 0.008);
    soft(t, freq * 2.76, peak * 0.12, decay * 0.35, 'sine', 0.004);
  }
  // woody picker-detent click: very short bandpassed noise burst
  function click(t, freq, peak, dur) {
    const s = ctx.createBufferSource();
    s.buffer = bufs.white;
    const f = filt('bandpass', freq, 1.4), g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.0015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    chain([s, f, g]); g.connect(chimeBus());
    s.start(t, rnd(0, 3.5)); s.stop(t + dur + 0.02);
  }
  function chime(kind, vol) {
    try { if (S.settings.look && S.settings.look.sounds === false) return; } catch (e) {}
    if (!ensure()) return;
    const t = ctx.currentTime + 0.02;
    const v = (vol == null || isNaN(vol)) ? 1 : Math.max(0, Math.min(1, vol));
    if (kind === 'end') {
      // calm repeating bell pattern (Radial-like): 3 repeats over ~2.4 s
      for (let i = 0; i < 3; i++) {
        const b = t + i * 0.8;
        bell(b, 880, 0.22, 0.55);
        bell(b + 0.16, 1174.66, 0.18, 0.6);
        bell(b + 0.32, 1318.5, 0.15, 0.7);
      }
    } else if (kind === 'warn') {
      bell(t, 987.77, 0.2 * v, 0.9);
    } else if (kind === 'tick') {
      click(t, 3000, 0.16 * v, 0.012);
    } else if (kind === 'click') {
      click(t, 3300, 0.1 * v, 0.008);
    } else if (kind === 'lap') {
      click(t, 2300, 0.1 * v, 0.010);
    } else if (kind === 'start') {
      soft(t, 659.25, 0.16, 0.12, 'sine', 0.02);
      soft(t, 659.25, 0.03, 0.12, 'triangle', 0.02);
      soft(t + 0.07, 987.77, 0.17, 0.11, 'sine', 0.02);
      soft(t + 0.07, 987.77, 0.03, 0.11, 'triangle', 0.02);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (ctx && ctx.state !== 'running' && Object.keys(layers).length && ctx.resume) ctx.resume();
  });

  return { list: LIST, set, get, stopAll, playing, chime };
})();
