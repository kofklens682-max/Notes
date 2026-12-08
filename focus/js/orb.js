/* Orb - Siri-style wobbling multicolor orb on a canvas. Vanilla JS, global `Orb`. */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var COLORS = [
    [255, 95, 162],   // pink
    [139, 124, 255],  // violet
    [79, 214, 255],   // cyan
    [255, 179, 71]    // orange
  ];
  var N = 8; // points per blob

  // per-state target parameters
  var STATES = {
    idle:   { amp: 0.07, speed: 0.45, scale: 0.66, bright: 0.80, swirl: 0.12, shimmer: 0.0 },
    listen: { amp: 0.10, speed: 0.90, scale: 0.68, bright: 1.00, swirl: 0.25, shimmer: 0.0 },
    think:  { amp: 0.09, speed: 1.10, scale: 0.58, bright: 0.95, swirl: 1.10, shimmer: 1.0 },
    speak:  { amp: 0.10, speed: 1.20, scale: 0.68, bright: 0.95, swirl: 0.30, shimmer: 0.0 }
  };

  function rgba(c, a) {
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')';
  }

  function mount(canvas, opts) {
    opts = opts || {};
    var size = opts.size || 220;
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    var ctx = canvas.getContext('2d');
    var W = canvas.width;
    var C = W / 2;
    var R = W / 2 * 0.94; // backdrop radius

    // ---- pre-rendered static layers (shadowBlur only used here, once) ----
    var back = document.createElement('canvas');
    back.width = back.height = W;
    (function () {
      var b = back.getContext('2d');
      // faint outer glow
      var g = b.createRadialGradient(C, C, R * 0.8, C, C, C);
      g.addColorStop(0, 'rgba(139,124,255,0.28)');
      g.addColorStop(1, 'rgba(139,124,255,0)');
      b.fillStyle = g;
      b.fillRect(0, 0, W, W);
      // dark indigo disc
      var d = b.createRadialGradient(C * 0.85, C * 0.78, R * 0.1, C, C, R);
      d.addColorStop(0, '#2b2670');
      d.addColorStop(0.7, '#181446');
      d.addColorStop(1, '#0f0c33');
      b.fillStyle = d;
      b.beginPath();
      b.arc(C, C, R, 0, TAU);
      b.fill();
    })();

    var hi = document.createElement('canvas'); // soft white highlight, top-left
    hi.width = hi.height = W;
    (function () {
      var h = hi.getContext('2d');
      var g = h.createRadialGradient(C * 0.68, C * 0.56, 0, C * 0.68, C * 0.56, R * 0.55);
      g.addColorStop(0, 'rgba(255,255,255,0.45)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.12)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      h.fillStyle = g;
      h.fillRect(0, 0, W, W);
    })();

    // ---- per-blob random-ish but deterministic phases ----
    var blobs = [];
    for (var i = 0; i < COLORS.length; i++) {
      blobs.push({
        color: COLORS[i],
        ph: i * 1.7 + 0.3,
        f1: 0.7 + i * 0.13,
        f2: 1.3 + i * 0.17,
        f3: 2.1 + i * 0.11,
        k: 1.3 + i * 0.4,
        size: 0.92 - i * 0.04,
        orbit: 0.16 + (i % 2) * 0.05,
        dir: i % 2 ? -1 : 1
      });
    }

    // ---- state ----
    var cur = {}, target = STATES.idle, key;
    for (key in STATES.idle) cur[key] = STATES.idle[key];
    var stateName = 'idle';
    var levelTarget = 0, level = 0;
    var t = 0;          // animation time (advances by speed)
    var swirlA = 0;     // accumulated swirl angle
    var shimA = 0;
    var raf = 0, dead = false, last = 0;
    var pts = [];
    for (i = 0; i < N; i++) pts.push([0, 0]);

    function drawBlob(b, e, sc, ampNow, cx0, cy0) {
      var base = R * sc * b.size;
      var ox = cx0 + Math.cos(swirlA * b.dir + b.ph) * R * b.orbit * sc;
      var oy = cy0 + Math.sin(swirlA * b.dir * 0.9 + b.ph * 1.3) * R * b.orbit * sc;
      var j, a, r;
      for (j = 0; j < N; j++) {
        a = j / N * TAU + b.ph * 0.5 + t * 0.05 * b.dir;
        r = base * (1 + ampNow * (
          Math.sin(t * b.f1 + j * b.k + b.ph) * 0.55 +
          Math.sin(t * b.f2 - j * 1.9 + b.ph * 2) * 0.30 +
          Math.sin(t * b.f3 + j * 0.7) * 0.15
        ) * 2.2);
        pts[j][0] = ox + Math.cos(a) * r;
        pts[j][1] = oy + Math.sin(a) * r;
      }
      ctx.beginPath();
      var p0 = pts[0], p1 = pts[N - 1];
      ctx.moveTo((p1[0] + p0[0]) / 2, (p1[1] + p0[1]) / 2);
      for (j = 0; j < N; j++) {
        var p = pts[j], q = pts[(j + 1) % N];
        ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
      }
      ctx.closePath();
      var g = ctx.createRadialGradient(ox, oy, base * 0.05, ox, oy, base * 1.15);
      g.addColorStop(0, rgba(b.color, 0.95 * e));
      g.addColorStop(0.6, rgba(b.color, 0.55 * e));
      g.addColorStop(1, rgba(b.color, 0));
      ctx.fillStyle = g;
      ctx.fill();
    }

    function frame(now) {
      if (dead) return;
      if (!canvas.isConnected) { dead = true; return; }
      raf = global.requestAnimationFrame(frame);
      if (document.hidden) { last = 0; return; }
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;

      // smooth parameters (~400ms settle)
      var k = 1 - Math.exp(-dt / 0.13);
      for (var key in target) cur[key] += (target[key] - cur[key]) * k;
      level += (levelTarget - level) * (1 - Math.exp(-dt / 0.07));

      t += dt * cur.speed * 2.2;
      swirlA += dt * cur.swirl * 2.2;
      shimA += dt * 1.4;

      // effective loudness
      var lv = 0;
      if (stateName === 'listen') {
        lv = level;
      } else if (stateName === 'speak') {
        var env = 0.5 + 0.5 * Math.sin(now / 1000 * 7.5);
        env *= 0.55 + 0.45 * Math.sin(now / 1000 * 2.6 + 1.1);
        env = Math.max(0, Math.min(1, env));
        lv = Math.max(env * 0.8, level);
      }
      var ampNow = cur.amp * (1 + lv * 2.2);
      var sc = cur.scale * (1 + lv * 0.10);
      if (stateName === 'idle') sc *= 1 + 0.025 * Math.sin(now / 1000 * 1.1); // breathing
      var e = cur.bright;

      ctx.clearRect(0, 0, W, W);
      ctx.drawImage(back, 0, 0);

      ctx.save();
      ctx.beginPath();
      ctx.arc(C, C, R * 0.985, 0, TAU);
      ctx.clip();
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < blobs.length; i++) drawBlob(blobs[i], e, sc, ampNow, C, C);

      // rotating shimmer while thinking
      if (cur.shimmer > 0.01) {
        var sx = C + Math.cos(shimA) * R * 0.38, sy = C + Math.sin(shimA) * R * 0.38;
        var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R * 0.45);
        sg.addColorStop(0, 'rgba(255,255,255,' + (0.30 * cur.shimmer).toFixed(3) + ')');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, W, W);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(hi, 0, 0);
      ctx.restore();
    }

    raf = global.requestAnimationFrame(frame);

    return {
      state: function (s) {
        if (STATES[s]) { stateName = s; target = STATES[s]; }
      },
      level: function (v) {
        v = +v;
        levelTarget = v > 0 ? (v > 1 ? 1 : v) : 0;
      },
      destroy: function () {
        dead = true;
        if (raf) global.cancelAnimationFrame(raf);
      }
    };
  }

  global.Orb = { mount: mount };
})(typeof window !== 'undefined' ? window : this);

/* SELF-CHECK / API
   <script src="js/orb.js"></script>
   const o = Orb.mount(canvasEl, {size:220});  // sizes canvas (dpr max 2), starts rAF loop
   o.state('idle'|'listen'|'think'|'speak');   // params lerp over ~400ms
   o.level(0..1);                              // mic loudness, smoothed (listen; also boosts speak)
   o.destroy();                                // stop loop
   Loop also stops by itself when canvas.isConnected is false, and idles while document.hidden.
*/
