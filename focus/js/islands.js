'use strict';
/* Focus 2 - Progress map art: islands, sea, boat. Pure SVG strings. */
const ISLES = (function () {
  var IDS = ['food','sport','travel','family','education','work','culture','health','cities','media','language','tech','environment','money','global','crime','science','gov'];
  var seaN = 0;

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rnd(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, function (x) { return x + x; }); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function hex(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mixc(a, b, t) { var x = rgb(a), y = rgb(b); return hex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }
  function sh(h, t) { return t >= 0 ? mixc(h, '#ffffff', t) : mixc(h, '#000000', -t); }
  function n1(v) { return Math.round(v * 10) / 10; }

  function pal(state) {
    var S = { done: 1, now: 1.06, next: 0.5, far: 0.32 }[state];
    var T = state === 'far' ? 0.3 : state === 'next' ? 0.1 : 0;
    var tint = rgb('#9DBBD3');
    return function (h, t) {
      if (t) h = sh(h, t);
      var a = rgb(h), g = 0.3 * a[0] + 0.59 * a[1] + 0.11 * a[2];
      a = a.map(function (v) { return g + (v - g) * S; });
      if (T) a = a.map(function (v, i) { return v + (tint[i] - v) * T; });
      return hex(a);
    };
  }

  /* smooth closed blob */
  function blob(cx, cy, rx, ry, seed, wob, n) {
    n = n || 10; var R = rnd(seed), pts = [], i;
    for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2, w = 1 + (R() - 0.5) * 2 * wob; pts.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]); }
    var d = 'M' + n1(pts[0][0]) + ' ' + n1(pts[0][1]);
    for (i = 0; i < n; i++) {
      var p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += 'C' + n1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + n1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + n1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + n1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + n1(p2[0]) + ' ' + n1(p2[1]);
    }
    return d + 'Z';
  }

  /* generic small shapes */
  function R_(x, y, w, h, f, e) { return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" fill="' + f + '"' + (e || '') + '/>'; }
  function P_(d, f, e) { return '<path d="' + d + '" fill="' + f + '"' + (e || '') + '/>'; }
  function E_(x, y, rx, ry, f, e) { return '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(rx) + '" ry="' + n1(ry) + '" fill="' + f + '"' + (e || '') + '/>'; }
  function C_(x, y, r, f, e) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(r) + '" fill="' + f + '"' + (e || '') + '/>'; }
  function L_(x1, y1, x2, y2, s, w, e) { return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round"' + (e || '') + '/>'; }

  function mk(id, state) {
    var K = pal(state), u = id + '-' + state + '-', lit = state === 'done' || state === 'now';
    var seed = hash(id), V = 'url(#' + u;

    /* ---------- helpers bound to this island ---------- */
    function shadow(x, y, rx) { return E_(x + 3, y, rx, rx * 0.18, '#06324f', ' opacity=".28" filter="' + V + 'bl)"'); }
    function blk(x, y, w, h, d, col, o) {
      o = o || {};
      return P_('M' + (x + w) + ' ' + (y - h) + 'L' + (x + w + d) + ' ' + n1(y - h - d / 2) + 'L' + (x + w + d) + ' ' + n1(y - d / 2) + 'L' + (x + w) + ' ' + y + 'Z', K(col, -0.26)) +
        R_(x, y - h, w, h, K(col)) + R_(x, y - h, w, h, V + 'fg)') + R_(x, y - h, 1.4, h, '#fff', ' opacity=".22"') +
        (o.flat ? '' : P_('M' + x + ' ' + (y - h) + 'L' + (x + d) + ' ' + n1(y - h - d / 2) + 'L' + (x + w + d) + ' ' + n1(y - h - d / 2) + 'L' + (x + w) + ' ' + (y - h) + 'Z', K(col, 0.28)));
    }
    function win(x, y, w, h, i) {
      var on = lit && ((i * 7 + 3) % 5 !== 0);
      return R_(x, y, w, h, on ? '#FFE29A' : K('#A9BDCD'), on ? ' filter="' + V + 'wg)"' : ' opacity=".85"');
    }
    function grid(x, y, cols, rows, w, h, gx, gy) { var s = '', i = 0, r, c; for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) s += win(x + c * gx, y + r * gy, w, h, i++ + r); return s; }
    function cols(x, y, n, sp, h, w) { var s = '', i; w = w || 3; for (i = 0; i < n; i++) s += R_(x + i * sp, y - h, w, h, K('#F2ECDD')) + R_(x + i * sp + w * 0.62, y - h, w * 0.38, h, K('#CFC6AE')) + R_(x + i * sp - 0.6, y - h, w + 1.2, 1.6, K('#FBF7EC')); return s; }
    function ped(x, y, w, h, col, d) { /* triangular pediment */
      d = d || 0;
      return P_('M' + (x - 2) + ' ' + y + 'L' + (x + w / 2) + ' ' + (y - h) + 'L' + (x + w + 2) + ' ' + y + 'Z', K(col, 0.1)) + P_('M' + (x + 3) + ' ' + (y - 1) + 'L' + (x + w / 2) + ' ' + (y - h + 3.5) + 'L' + (x + w - 3) + ' ' + (y - 1) + 'Z', K(col, -0.08)) +
        P_('M' + (x + w / 2) + ' ' + (y - h) + 'L' + (x + w / 2 + d) + ' ' + n1(y - h - d / 2) + 'L' + (x + w + 2 + d) + ' ' + n1(y - d / 2) + 'L' + (x + w + 2) + ' ' + y + 'Z', K(col, -0.22));
    }
    function dome(x, y, r, col, rh) {
      rh = rh || r * 0.95;
      var d = 'M' + (x - r) + ' ' + y + 'A' + r + ' ' + rh + ' 0 0 1 ' + (x + r) + ' ' + y + 'Z';
      return P_(d, K(col)) + P_('M' + x + ' ' + n1(y - rh) + 'A' + r + ' ' + rh + ' 0 0 1 ' + (x + r) + ' ' + y + 'L' + x + ' ' + y + 'Z', '#0a2a40', ' opacity=".18"') +
        E_(x - r * 0.35, y - rh * 0.62, r * 0.28, rh * 0.18, '#fff', ' opacity=".35" transform="rotate(-28 ' + n1(x - r * 0.35) + ' ' + n1(y - rh * 0.62) + ')"');
    }
    function roof(x, y, w, d, rh, col) {
      return P_('M' + (x + w / 2) + ' ' + (y - rh) + 'L' + n1(x + w / 2 + d) + ' ' + n1(y - rh - d / 2) + 'L' + (x + w + 2 + d) + ' ' + n1(y - d / 2) + 'L' + (x + w + 2) + ' ' + y + 'Z', K(col, -0.25)) +
        P_('M' + (x - 2) + ' ' + y + 'L' + (x + w / 2) + ' ' + (y - rh) + 'L' + (x + w + 2) + ' ' + y + 'Z', K(col, 0.05)) +
        P_('M' + (x - 2) + ' ' + y + 'L' + (x + w / 2) + ' ' + (y - rh) + 'L' + (x + w / 2 + 2) + ' ' + (y - rh) + 'L' + (x + 1) + ' ' + y + 'Z', '#fff', ' opacity=".2"');
    }
    function steps(x, y, w, n) { var s = '', i; for (i = 0; i < n; i++) s += R_(x - i * 2, y - i * 1.8, w + i * 4, 1.9, K(i % 2 ? '#E6DECB' : '#D4CBB4')); return s; }
    function palm(x, y, s) {
      var tx = x + 5 * s, ty = y - 22 * s, out = '', a = [-172, -135, -92, -48, -8, 32, 150], i;
      out += E_(x + 1, y + 1, 5 * s, 1.6 * s, '#06324f', ' opacity=".25"');
      out += '<path d="M' + x + ' ' + y + 'Q' + (x + 2 * s) + ' ' + (y - 12 * s) + ' ' + tx + ' ' + ty + '" stroke="' + K('#8C6B45') + '" stroke-width="' + n1(2.4 * s) + '" fill="none" stroke-linecap="round"/>';
      for (i = 0; i < a.length; i++) out += '<path transform="translate(' + n1(tx) + ' ' + n1(ty) + ') rotate(' + a[i] + ') scale(' + s + ')" d="M0 0Q9 -9 22 1Q11 -3 0 0Z" fill="' + K(i % 2 ? '#3E8A4A' : '#5BAA55') + '"/>';
      return out + C_(tx, ty, 1.6 * s, K('#6B4A2B'));
    }
    function pine(x, y, s) {
      var o = E_(x, y + 1, 7 * s, 2 * s, '#06324f', ' opacity=".25"') + R_(x - 1 * s, y - 5 * s, 2 * s, 6 * s, K('#6B4A2B')), i;
      for (i = 0; i < 3; i++) { var yy = y - 4 * s - i * 7 * s, ww = (9 - i * 2) * s; o += P_('M' + n1(x - ww) + ' ' + n1(yy) + 'L' + n1(x) + ' ' + n1(yy - 11 * s) + 'L' + n1(x + ww) + ' ' + n1(yy) + 'Z', K('#2F7A4B')) + P_('M' + n1(x - ww) + ' ' + n1(yy) + 'L' + n1(x) + ' ' + n1(yy - 11 * s) + 'L' + n1(x + ww * 0.1) + ' ' + n1(yy) + 'Z', K('#4DA063'), ' opacity=".75"'); }
      return o;
    }
    function tree(x, y, s) {
      return E_(x, y + 1, 8 * s, 2.2 * s, '#06324f', ' opacity=".25"') + R_(x - 1.2 * s, y - 8 * s, 2.4 * s, 9 * s, K('#7A5A38')) +
        C_(x + 0.5 * s, y - 13 * s, 8 * s, K('#3F8D4B')) + C_(x - 2.5 * s, y - 14 * s, 6.5 * s, K('#58A95A')) + C_(x - 3.5 * s, y - 16 * s, 3.2 * s, '#fff', ' opacity=".16"') + C_(x + 4 * s, y - 11 * s, 4.5 * s, K('#347A44'), ' opacity=".7"');
    }
    function rock(x, y, s) {
      return E_(x + 1, y + 1.5, 6 * s, 1.8 * s, '#06324f', ' opacity=".25"') + P_('M' + (x - 6 * s) + ' ' + y + 'Q' + (x - 5 * s) + ' ' + (y - 6 * s) + ' ' + (x - 1 * s) + ' ' + (y - 6.5 * s) + 'Q' + (x + 5 * s) + ' ' + (y - 6 * s) + ' ' + (x + 6 * s) + ' ' + y + 'Z', K('#8E8B84')) +
        P_('M' + (x + 1 * s) + ' ' + (y - 6.4 * s) + 'Q' + (x + 5 * s) + ' ' + (y - 5.5 * s) + ' ' + (x + 6 * s) + ' ' + y + 'L' + (x + 0.5 * s) + ' ' + y + 'Z', '#0a2a40', ' opacity=".2"') +
        P_('M' + (x - 5 * s) + ' ' + (y - 2.5 * s) + 'Q' + (x - 4 * s) + ' ' + (y - 5.5 * s) + ' ' + (x - 1 * s) + ' ' + (y - 6 * s) + 'Q' + (x - 3.5 * s) + ' ' + (y - 4.5 * s) + ' ' + (x - 5 * s) + ' ' + (y - 2.5 * s) + 'Z', '#fff', ' opacity=".3"');
    }
    function flag(x, y) {
      return L_(x, y, x, y - 17, K('#5C4630'), 1.3) + P_('M' + x + ' ' + (y - 17) + 'L' + (x + 10) + ' ' + (y - 14) + 'L' + x + ' ' + (y - 10.5) + 'Z', '#3DBE6A') + P_('M' + x + ' ' + (y - 17) + 'L' + (x + 10) + ' ' + (y - 14) + 'L' + (x + 5) + ' ' + (y - 14.2) + 'Z', '#fff', ' opacity=".28"');
    }
    function bush(x, y, s) { return E_(x, y, 5 * s, 3 * s, K('#3E8A4A')) + E_(x - 1.5 * s, y - 1 * s, 3 * s, 2 * s, K('#67B35E')); }
    function flower(x, y, c) { return C_(x, y, 1.2, K(c)) + C_(x - 0.3, y - 0.3, 0.45, '#fff', ' opacity=".7"'); }

    /* ---------- landmarks (ground y = 20) ---------- */
    var LM = {};

    LM.food = function () {
      var s = '', i, fr = ['#F08A2B', '#E0463A', '#9BCB4A', '#F6C73C'];
      s += palm(-70, 28, 1.05) + tree(66, 24, 0.9);
      s += shadow(0, 24, 42);
      s += R_(-23, -10, 46, 30, K('#6E4627'));
      s += R_(-25, -12, 3, 33, K('#8C5C32')) + R_(22, -12, 3, 33, K('#8C5C32'));
      s += blk(-27, 24, 54, 12, 7, '#C98B4E');
      for (i = 0; i < 9; i++) s += C_(-22 + i * 5.6, 10.5, 2.2, K(fr[i % 4])) + C_(-22.6 + i * 5.6, 9.8, 0.7, '#fff', ' opacity=".5"');
      /* striped awning */
      for (i = 0; i < 6; i++) {
        var x0 = -30 + i * 10, t0 = -27 + i * 9, col = i % 2 ? '#F6EFE0' : '#D9503F';
        s += P_('M' + t0 + ' -22L' + (t0 + 9) + ' -22L' + (x0 + 10) + ' -4L' + x0 + ' -4Z', K(col)) + P_('M' + x0 + ' -4L' + (x0 + 10) + ' -4a5 4.5 0 0 1 -10 0Z', K(col));
      }
      s += R_(-27, -23.5, 54, 2.6, K('#B8402F')) + R_(-27, -23.5, 54, 0.9, '#fff', ' opacity=".3"');
      s += blk(34, 30, 18, 10, 6, '#D9A05B') + blk(-54, 31, 18, 9, 6, '#C98B4E');
      for (i = 0; i < 4; i++) s += C_(37 + i * 4.2, 20.6, 2.2, K(fr[i])) + C_(-51 + i * 4.2, 22.6, 2.2, K(fr[3 - i]));
      s += C_(-36, 20, 5, K('#F6C73C'), ' opacity="0"');
      s += L_(-30, -22, -42, -14, K('#7A4E2A'), 1.1) + L_(-42, -14, -42, 4, K('#7A4E2A'), 1) + P_('M-48 4h12v7h-12Z', K('#F6EFE0')) + R_(-47, 6, 10, 0.8, K('#D9503F')) + R_(-47, 8, 7, 0.8, K('#D9503F'));
      return s;
    };

    LM.sport = function () {
      var s = '', i;
      s += palm(-74, 32, 0.95) + palm(72, 30, 0.9);
      s += shadow(0, 30, 60);
      s += E_(0, 21, 58, 25, K('#6B7A8C'));                         /* outer wall */
      s += P_('M-58 12A58 25 0 0 0 58 12L58 21A58 25 0 0 1 -58 21Z', K('#586678'));
      s += E_(0, 12, 58, 25, K('#D8DEE6'));                          /* rim */
      s += E_(0, 12, 54, 22, K('#9AA7B8'));                          /* stands */
      s += E_(0, 13, 46, 17.5, K('#C4CDD9'), '');
      for (i = 0; i < 28; i++) { var a = i / 28 * Math.PI * 2; s += C_(Math.cos(a) * 50, 12 + Math.sin(a) * 20, 1, K(['#E0463A', '#3B82C4', '#F6C73C', '#fff'][i % 4])); }
      s += E_(0, 13, 40, 14.5, K('#4F9F52'));                        /* pitch */
      for (i = 0; i < 6; i++) s += R_(-36 + i * 12, 0, 6, 28, K('#5DB05D'), ' opacity=".55" clip-path="' + V + 'sp)"');
      s += '<g fill="none" stroke="#fff" stroke-width="0.9" opacity=".85" clip-path="' + V + 'sp)"><ellipse cx="0" cy="13" rx="36" ry="12.2"/><line x1="0" y1="0" x2="0" y2="27"/><ellipse cx="0" cy="13" rx="7" ry="3.6"/><rect x="-36" y="8" width="8" height="10"/><rect x="28" y="8" width="8" height="10"/></g>';
      [[-52, 4], [52, 4], [-46, 30], [46, 30]].forEach(function (p) { s += L_(p[0], p[1], p[0], p[1] - 22, K('#8793A3'), 1.6) + R_(p[0] - 4, p[1] - 27, 8, 5, K('#4B5868')) + R_(p[0] - 3, p[1] - 26, 6, 3, lit ? '#FFF3C4' : K('#DCE3EA')); });
      return s;
    };

    LM.travel = function () {
      var s = '';
      s += palm(-72, 33, 0.9) + bush(70, 36, 1);
      s += P_('M-78 34L-70 14L74 14L80 34Z', K('#5B6470')) + P_('M-78 34L-70 14L-66 14L-72 34Z', '#fff', ' opacity=".15"');
      for (var i = 0; i < 8; i++) s += R_(-60 + i * 17, 23.5, 9, 1.3, K('#F2EFE3'), ' opacity=".85"');
      s += R_(-72, 18, 150, 0.7, K('#F6C73C'), ' opacity=".5"');
      /* tower */
      s += shadow(-34, 14, 12);
      s += P_('M-38 14L-36.6 -22L-31.4 -22L-30 14Z', K('#EDEAE0')) + P_('M-33 -22L-31.4 -22L-30 14L-33 14Z', '#0a2a40', ' opacity=".15"');
      s += R_(-37.6, -4, 7.6, 3, K('#D9503F')) + R_(-37.2, -12, 6.8, 3, K('#D9503F'));
      s += P_('M-42 -22L-26 -22L-28 -30L-40 -30Z', K('#4C5A6B')) + P_('M-40 -30L-28 -30L-27.2 -27L-40.8 -27Z', lit ? '#BFE6F5' : K('#B8D4E2')) + R_(-41, -34, 14, 4, K('#E8EBEF'), ' rx="1"') + L_(-34, -34, -34, -42, K('#8793A3'), 1) + C_(-34, -42.5, 1.3, lit ? '#FF5252' : K('#E58'));
      /* terminal */
      s += blk(-8, 14, 24, 8, 5, '#DDE3EA') + R_(-6, 7, 20, 2.2, lit ? '#FFE29A' : K('#B8C7D3'));
      /* plane */
      s += '<g transform="translate(36 18)">' + E_(2, 6.5, 22, 2.4, '#06324f', ' opacity=".25"') +
        P_('M-22 0Q-22 -3.4 -16 -3.6L16 -3.6Q24 -3 26 0Q24 3 16 3.4L-16 3.4Q-22 3 -22 0Z', K('#F4F6F8')) +
        P_('M-22 0Q-22 -3.4 -16 -3.6L16 -3.6Q22 -3.2 25 -1.2L-20 -1.2Z', '#fff') + P_('M-22 0Q-22 3 -16 3.4L16 3.4Q22 3 26 0Z', '#0a2a40', ' opacity=".14"') +
        P_('M-20 -3.4L-26 -12L-21 -12L-14 -3.4Z', K('#3B82C4')) + P_('M-2 0L-8 -9L-2.5 -9L8 -1Z', K('#E3E8EE')) + P_('M-2 2.5L-10 11L-4.5 11L6 3Z', K('#C9D1DA')) +
        R_(14, -2.2, 6, 1.5, K('#5C86A8'), ' rx=".6"') + '<g fill="' + K('#7C93A8') + '"><circle cx="-6" cy="-0.5" r=".8"/><circle cx="-2" cy="-0.5" r=".8"/><circle cx="2" cy="-0.5" r=".8"/><circle cx="6" cy="-0.5" r=".8"/></g></g>';
      return s;
    };

    LM.family = function () {
      var s = '';
      s += tree(-70, 30, 1) + tree(70, 28, 0.9) + shadow(0, 24, 54);
      /* house 2 (back) */
      s += blk(10, 18, 30, 17, 8, '#9FB8CC') + roof(10, 1, 30, 8, 13, '#4F6D8A') + R_(24, 6, 6, 12, K('#6B4A2B')) + win(14, 5, 6, 6, 1) + R_(31.5, -9, 3.4, 8, K('#8A5B45'));
      /* house 1 (front-left) */
      s += blk(-40, 26, 34, 20, 9, '#F1E2C2') + roof(-40, 6, 34, 9, 15, '#C4543A') + R_(-27, 14, 8, 12, K('#7A4E2A')) + C_(-20.8, 20.5, 0.7, K('#F6C73C')) + win(-37, 11, 6, 6, 2) + win(-14, 11, 5, 6, 4);
      s += R_(-12.4, -11.5, 3.6, 8, K('#8A5B45')) + R_(-12.8, -12.4, 4.4, 1.6, K('#6E4636'));
      /* garden */
      s += P_('M-4 36L48 36L48 30L-4 30Z', K('#7DBB5A'), ' opacity=".9"');
      for (var i = 0; i < 10; i++) s += R_(-2 + i * 5, 29, 1.4, 7, K('#FBF7EC')) + P_('M' + (-2 + i * 5) + ' 29l0.7 -2l0.7 2Z', K('#FBF7EC'));
      s += R_(-4, 31, 52, 1.1, K('#FBF7EC'));
      s += flower(2, 38, '#E0463A') + flower(9, 39, '#F6C73C') + flower(17, 38.5, '#E58AB0') + flower(26, 39, '#E0463A') + flower(34, 38, '#F6C73C') + flower(41, 39, '#E58AB0');
      s += P_('M-32 26Q-28 31 -22 36L-18 36Q-26 30 -24 26Z', K('#E9DDBE'));
      return s;
    };

    LM.education = function () {
      var s = '';
      s += tree(-74, 32, 0.95) + tree(74, 30, 0.9) + shadow(0, 24, 62);
      s += blk(-58, 22, 26, 17, 7, '#D9B98A') + blk(32, 22, 26, 17, 7, '#D9B98A');
      s += grid(-53, 8, 3, 1, 4, 6, 7, 0) + grid(37, 8, 3, 1, 4, 6, 7, 0) + grid(-53, 15, 3, 1, 4, 5, 7, 0) + grid(37, 15, 3, 1, 4, 5, 7, 0);
      s += blk(-32, 22, 64, 24, 8, '#E4C896');
      s += R_(-32, -2, 64, 2.6, K('#F2ECDD')) + steps(-30, 22, 60, 2);
      s += cols(-27, 18, 8, 7.6, 18, 3.6);
      s += ped(-30, -2, 60, 11, '#EFE6CF', 8) + C_(0, -6, 3, K('#C9A24B')) + C_(0, -6, 1.4, K('#EAC66E'));
      s += R_(-16, -24, 32, 13, K('#DDBE8C')) + R_(-16, -24, 32, 1.6, K('#F2ECDD'));
      for (var i = 0; i < 5; i++) s += R_(-13 + i * 6.4, -22, 3, 9, K('#F2ECDD'));
      s += dome(0, -24, 15, '#3FA0B0', 13) + L_(0, -36.5, 0, -43, K('#C9A24B'), 1.2) + P_('M0 -43L7 -41.5L0 -40Z', lit ? '#3DBE6A' : K('#7DBB8A')) + C_(0, -36.5, 1.5, K('#EAC66E'));
      return s;
    };

    LM.work = function () {
      var s = '';
      s += tree(-66, 32, 0.9) + bush(66, 34, 1) + shadow(0, 24, 52);
      s += blk(18, 22, 24, 36, 8, '#8FA6BC') + grid(22, -9, 3, 5, 4, 3.6, 6.6, 6.2);
      s += blk(-44, 22, 24, 22, 8, '#B7A590') + grid(-40, 3, 3, 3, 4, 3.4, 6.6, 6);
      s += blk(-22, 22, 38, 70, 12, '#6C93B5');
      s += grid(-17, -42, 5, 9, 4.4, 4, 7.2, 7);
      s += blk(-17, -48, 28, 10, 8, '#6C93B5');
      s += grid(-13, -55, 4, 1, 4.4, 4, 7.2, 0);
      s += L_(-6, -58, -6, -72, K('#8793A3'), 1.2) + C_(-6, -72.5, 1.4, lit ? '#FF5252' : K('#E58'));
      s += R_(-12, 16, 26, 6, K('#2E4A66')) + R_(-10, 17, 22, 4, lit ? '#FFE29A' : K('#A9BDCD'), ' opacity=".9"');
      s += R_(-24, 22, 42, 1.6, K('#B9B2A3'));
      return s;
    };

    LM.culture = function () {
      var s = '', i;
      s += palm(-72, 32, 0.95) + palm(72, 30, 0.9) + shadow(0, 24, 58);
      s += blk(-38, 22, 76, 26, 8, '#EADFC6');
      s += R_(-38, -4, 76, 2.8, K('#F7F1E0')) + steps(-34, 22, 68, 3);
      s += cols(-31, 18, 9, 7.6, 19, 3.8);
      s += R_(-30, 4, 62, 0.01, '#000');
      s += ped(-35, -4, 70, 14, '#F2EAD3', 8);
      s += C_(0, -9, 4.4, K('#C9A24B')) + C_(0, -9, 2.8, K('#EAC66E')) + P_('M-2 -9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', K('#B3862F'), ' opacity=".7"');
      s += R_(-3.6, 4, 7.2, 14, K('#6E3B3B'));
      [-31, 25].forEach(function (x) { s += R_(x, 3, 7, 14, K('#B73A4A')) + P_('M' + x + ' 17L' + (x + 7) + ' 17L' + (x + 3.5) + ' 21Z', K('#B73A4A')) + R_(x, 3, 7, 1.4, K('#C9A24B')) + R_(x + 3, 7, 1.2, 7, K('#E8C879'), ' opacity=".7"'); });
      for (i = 0; i < 7; i++) s += C_(-33 + i * 11, 22.5, 0.9, lit ? '#FFE29A' : K('#C9D4DD'));
      return s;
    };

    LM.health = function () {
      var s = '', i;
      s += tree(-70, 32, 0.9) + bush(-52, 36, 0.9) + shadow(-6, 24, 52);
      s += blk(-44, 22, 54, 30, 8, '#EEF2F5');
      s += blk(-40, -8, 46, 7, 7, '#DCE6EC');
      s += grid(-39, 1, 6, 1, 5, 4.6, 8.4, 0) + grid(-39, 9, 6, 1, 5, 4.6, 8.4, 0);
      s += R_(-14, -26, 18, 18, K('#fff')) + R_(-12.8, -24.8, 15.6, 15.6, K('#fff'));
      s += R_(-7, -23, 4.2, 12, '#E04A4A') + R_(-10.9, -19.1, 12, 4.2, '#E04A4A');
      s += R_(-14, -26, 18, 18, 'none', ' stroke="' + K('#C3CFD8') + '" stroke-width="0.8"');
      s += R_(-12, 12, 20, 10, K('#4A8FB0')) + R_(-10, 13.5, 16, 8.5, lit ? '#BFE6F5' : K('#B8D4E2'), ' opacity=".9"') + P_('M-14 12h24l-2 -3h-20Z', '#E04A4A');
      s += '<g>' + E_(36, 26, 22, 8, K('#C7CFD6')) + E_(36, 24.5, 22, 8, K('#8F9AA6')) + E_(36, 24.5, 19.5, 6.8, K('#6F7B88'), ' stroke="#fff" stroke-width="1" stroke-opacity=".8"') +
        P_('M32 21.6h1.8v6h4.8v-6h1.8v6.2h0v1.6h-1.8v-2.6h-4.8v2.6H32Z', '#fff', ' transform="translate(-0.5 0) scale(1 0.9) translate(0 2.3)"') + '</g>';
      return s;
    };

    LM.cities = function () {
      var s = '', B = [
        [-52, 22, 18, 24, 6, '#B9A58E', 0], [-30, 20, 20, 42, 7, '#7F9DB7', 1], [18, 20, 20, 34, 7, '#9FB0BE', 2],
        [34, 24, 18, 22, 6, '#C9B89E', 3], [-8, 18, 22, 62, 8, '#5F86A8', 4], [-36, 28, 17, 18, 5, '#D5C4A8', 5], [8, 28, 20, 26, 6, '#7C95AA', 6]
      ], i, b;
      s += tree(-70, 34, 0.85) + shadow(0, 26, 62);
      B.sort(function (a, c) { return a[1] - c[1]; });
      for (i = 0; i < B.length; i++) {
        b = B[i];
        s += blk(b[0], b[1], b[2], b[3], b[4], b[5]) + grid(b[0] + 3, b[1] - b[3] + 4, Math.max(2, Math.floor((b[2] - 3) / 6)), Math.floor((b[3] - 6) / 6), 3.6, 3.2, 5.8, 6, b[6]);
      }
      s += L_(3, -44, 3, -56, K('#8793A3'), 1.2) + C_(3, -56.5, 1.3, lit ? '#FF5252' : K('#E58'));
      s += L_(-22, -22, -22, -30, K('#8793A3'), 1);
      s += R_(-60, 31, 4, 3, K('#E0463A')) ;
      return s;
    };

    LM.media = function () {
      var s = '', i;
      s += palm(-72, 32, 0.9) + tree(70, 30, 0.85) + shadow(-2, 24, 46);
      s += blk(-8, 22, 34, 14, 7, '#E3E7EB') + win(-4, 11, 6, 4.5, 1) + win(5, 11, 6, 4.5, 2) + win(14, 11, 6, 4.5, 3) + R_(-8, 15, 34, 1.4, K('#D9503F'));
      /* lattice tower */
      s += P_('M-30 22L-20 22L-24.2 -48L-25.8 -48Z', 'none', ' stroke="' + K('#C74A3A') + '" stroke-width="1.6" stroke-linejoin="round"');
      for (i = 0; i < 7; i++) { var y1 = 22 - i * 10, y2 = y1 - 10, w1 = 5 - i * 0.62, w2 = 5 - (i + 1) * 0.62; s += L_(-25 - w1, y1, -25 + w2, y2, K('#E9ECEF'), 1) + L_(-25 + w1, y1, -25 - w2, y2, K('#E9ECEF'), 1) + L_(-25 - w1, y1, -25 + w1, y1, K('#C74A3A'), 1); }
      s += R_(-27.2, -48, 4.4, 8, K('#F2EFE3')) + R_(-27.2, -44, 4.4, 2.6, K('#D9503F')) + L_(-25, -48, -25, -58, K('#8793A3'), 1.1);
      s += C_(-25, -58.6, 1.5, lit ? '#FF5252' : K('#E58'), lit ? ' filter="' + V + 'wg)"' : '');
      s += '<g fill="none" stroke="' + (lit ? '#fff' : K('#dfe8ee')) + '" stroke-width="1.1" stroke-linecap="round" opacity=".75"><path d="M-19 -56a7 7 0 0 0 0 -9"/><path d="M-15.5 -58a11 11 0 0 0 0 -13" opacity=".7"/><path d="M-31 -56a7 7 0 0 1 0 -9"/><path d="M-34.5 -58a11 11 0 0 1 0 -13" opacity=".7"/></g>';
      /* dish */
      s += L_(36, 24, 36, 14, K('#8793A3'), 2) + '<g transform="translate(36 11) rotate(-35)">' + E_(0, 0, 11, 5.5, K('#E9EDF1')) + E_(0.8, 0.4, 9, 4.2, K('#BFC9D2')) + E_(-1, -0.6, 6, 2.4, '#fff', ' opacity=".4"') + L_(0, 0, 8, -9, K('#6B7683'), 1) + C_(8, -9, 1.4, K('#D9503F')) + '</g>';
      return s;
    };

    LM.language = function () {
      var s = '', i, bk = ['#C4543A', '#3B82C4', '#E3B23C', '#4E9F6B'];
      s += tree(-70, 32, 0.9) + shadow(-2, 24, 52);
      s += blk(-36, 22, 62, 24, 9, '#B88655');
      s += R_(-36, -2, 62, 2.4, K('#D9B887')) + steps(-30, 22, 50, 2);
      for (i = 0; i < 4; i++) s += P_('M' + (-28 + i * 14) + ' 18v-10a5 5 0 0 1 10 0v10Z', lit ? '#FFE29A' : K('#A9BDCD')) + R_(-28 + i * 14 + 4.4, 3, 1.2, 15, K('#8E6137'), ' opacity=".7"');
      /* open book roof */
      s += P_('M-38 -4Q-20 -6 -5 -1L-5 -11Q-22 -17 -38 -14Z', K('#7A4E2A')) + P_('M-36 -5Q-20 -7 -5 -2L-5 -12Q-20 -17.5 -36 -15Z', K('#FBF3DE'));
      s += P_('M-5 -2Q10 -7 28 -4L28 -14Q10 -17.5 -5 -12Z', K('#EFE4C8')) + P_('M-5 -2Q10 -7 28 -4L30 -4L30 -15Q10 -19 -5 -12.5Z', K('#7A4E2A'), ' opacity="0"');
      for (i = 0; i < 4; i++) s += P_('M-33 ' + (-13 + i * 2.2) + 'Q-20 ' + (-15.5 + i * 2.2) + ' -8 ' + (-11 + i * 2.2), 'none', ' stroke="' + K('#B3A27E') + '" stroke-width="0.7"') + P_('M-2 ' + (-10 + i * 2.2) + 'Q10 ' + (-15 + i * 2.2) + ' 24 ' + (-12.4 + i * 2.2), 'none', ' stroke="' + K('#B3A27E') + '" stroke-width="0.7"');
      s += P_('M-5 -12Q-5 -7 -5 -1', 'none', ' stroke="' + K('#8E6137') + '" stroke-width="1.2"');
      /* book stack */
      for (i = 0; i < 4; i++) s += blk(34 - (i % 2) * 2, 36 - i * 5, 26 + (i % 3) * 2, 4.6, 5, bk[i]) + R_(36 - (i % 2) * 2, 34.4 - i * 5, 22, 0.7, '#fff', ' opacity=".35"');
      s += R_(-66, 34, 3, 12, K('#5C4630'), ' opacity="0"');
      return s;
    };

    LM.tech = function () {
      var s = '', i, j;
      s += bush(-66, 34, 1) + bush(72, 32, 0.9) + shadow(-2, 24, 52);
      s += blk(-40, 22, 42, 38, 10, '#46566B');
      for (i = 0; i < 6; i++) {
        s += R_(-37, -12 + i * 5.4, 36, 3.6, K('#2C384A'));
        for (j = 0; j < 7; j++) s += R_(-35 + j * 4.6, -11.2 + i * 5.4, 2.2, 1.6, lit ? ((i + j) % 3 ? '#5FE0A0' : '#6FB8FF') : K('#6C7D92'), lit ? ' filter="' + V + 'wg)"' : '');
      }
      s += R_(-40, -17, 42, 2.4, K('#6E80A0')) + L_(-26, -17, -26, -34, K('#8793A3'), 1.3) + L_(-26, -29, -20, -29, K('#8793A3'), 1) + L_(-26, -24, -32, -24, K('#8793A3'), 1) + C_(-26, -34.5, 1.5, lit ? '#6FB8FF' : K('#9ab'));
      s += P_('M-30 -34a5 5 0 0 1 8 0', 'none', ' stroke="' + (lit ? '#BFE6F5' : K('#bcd')) + '" stroke-width="0.9" opacity=".8"');
      /* chip */
      for (i = 0; i < 7; i++) s += L_(22 + i * 3.7, 22, 20 + i * 3.7, 27.5, K('#C9A24B'), 1) + L_(32 + i * 3.7, 10 + i * 0, 36 + i * 3.7 - 8, 9, K('#C9A24B'), 0);
      s += P_('M18 26L38 17L58 26L38 35Z', K('#1E2A3A')) + P_('M18 26L38 35L38 38L18 29Z', K('#101822')) + P_('M38 35L58 26L58 29L38 38Z', K('#0C131B'));
      for (i = 0; i < 6; i++) s += L_(23 + i * 2.8, 28.2 + i * 0.0 - i * 0, 20.5 + i * 2.8 - 0, 31 - i * 0, K('#C9A24B'), 0);
      s += P_('M27 26L38 21L49 26L38 31Z', K('#3B4D66')) + P_('M31 26L38 23L45 26L38 29Z', K('#6E83A6')) + C_(38, 26, 1.6, lit ? '#6FB8FF' : K('#abc'), lit ? ' filter="' + V + 'wg)"' : '');
      return s;
    };

    LM.environment = function () {
      var s = '', i;
      s += shadow(0, 28, 62);
      s += pine(-62, 32, 1) + pine(-52, 36, 0.8) + pine(-70, 38, 0.7) + tree(60, 36, 0.8);
      [[-30, 20, 1], [0, 16, 1.2], [32, 22, 0.9]].forEach(function (t, k) {
        var x = t[0], y = t[1], sc = t[2], hh = 44 * sc, rot = k * 40;
        s += E_(x + 2, y + 1, 5 * sc, 1.6, '#06324f', ' opacity=".25"');
        s += P_('M' + (x - 1.8 * sc) + ' ' + y + 'L' + (x - 0.9 * sc) + ' ' + (y - hh) + 'L' + (x + 0.9 * sc) + ' ' + (y - hh) + 'L' + (x + 1.8 * sc) + ' ' + y + 'Z', K('#EEF1F3')) + P_('M' + x + ' ' + (y - hh) + 'L' + (x + 0.9 * sc) + ' ' + (y - hh) + 'L' + (x + 1.8 * sc) + ' ' + y + 'L' + x + ' ' + y + 'Z', '#0a2a40', ' opacity=".14"');
        s += '<g transform="translate(' + x + ' ' + (y - hh) + ') rotate(' + rot + ')"><g class="isle-rot" style="animation-duration:' + (14 + k * 3) + 's">';
        for (i = 0; i < 3; i++) s += '<path transform="rotate(' + (i * 120) + ')" d="M-1 0L0 -' + n1(hh * 0.62) + 'L1 0Z" fill="' + K('#F8FAFB') + '" stroke="' + K('#C7CED4') + '" stroke-width="0.3"/>';
        s += '</g>' + C_(0, 0, 2, K('#DCE2E7')) + C_(-0.5, -0.5, 0.8, '#fff') + '</g>';
      });
      /* solar panels */
      for (i = 0; i < 3; i++) { var px = -20 + i * 22, py = 36; s += P_('M' + px + ' ' + py + 'L' + (px + 6) + ' ' + (py - 7) + 'L' + (px + 20) + ' ' + (py - 7) + 'L' + (px + 14) + ' ' + py + 'Z', K('#2F5C9A')) + P_('M' + px + ' ' + py + 'L' + (px + 6) + ' ' + (py - 7) + 'L' + (px + 9) + ' ' + (py - 7) + 'L' + (px + 3) + ' ' + py + 'Z', '#fff', ' opacity=".18"') + L_(px + 3.5, py - 3.5, px + 17.5, py - 3.5, K('#A9C4E6'), 0.5) + L_(px + 10, py - 7, px + 7, py, K('#A9C4E6'), 0.5) + L_(px + 4, py + 0.4, px + 14, py + 0.4, K('#6B7683'), 1); }
      return s;
    };

    LM.money = function () {
      var s = '', i;
      s += palm(-72, 32, 0.95) + shadow(0, 24, 56);
      s += blk(-36, 22, 64, 24, 8, '#E9E0C8') + R_(-36, -2, 64, 2.6, K('#F7F1E0')) + steps(-32, 22, 56, 3) + cols(-29, 18, 8, 7.6, 18, 3.6);
      s += ped(-33, -2, 62, 13, '#F2EAD3', 8);
      s += C_(-2, -6.4, 4.8, K('#C9A24B')) + C_(-2, -6.4, 3.4, K('#EAC66E')) + '<text x="-2" y="-4.4" font-family="Georgia,serif" font-weight="700" font-size="6.6" text-anchor="middle" fill="' + K('#9A7424') + '">$</text>';
      s += R_(-6, 6, 8, 12, K('#4B6A55'));
      /* coin stacks */
      [[44, 34, 6], [54, 30, 4], [36, 30, 3]].forEach(function (c) { for (i = 0; i < c[2]; i++) s += E_(c[0], c[1] - i * 2.4, 6.4, 2.4, K('#B3862F')) + E_(c[0], c[1] - i * 2.4 - 1, 6.4, 2.4, K('#EAC66E')) + E_(c[0] - 1.5, c[1] - i * 2.4 - 1.3, 3.2, 1, '#fff', ' opacity=".35"'); });
      return s;
    };

    LM.global = function () {
      var s = '', i;
      s += palm(-70, 32, 0.95) + palm(70, 32, 0.9) + shadow(0, 26, 48);
      s += blk(-30, 24, 60, 6, 8, '#CFC6B1') + blk(-22, 18, 44, 6, 7, '#DDD5C1') + blk(-12, 12, 24, 5, 6, '#EDE6D3');
      /* globe */
      s += '<g transform="translate(0 -16)">' +
        '<circle r="27" fill="' + K('#3B8ECB') + '"/><circle r="27" fill="' + V + 'gb)"/>' +
        '<g clip-path="' + V + 'gc)">' +
        P_('M-22 -10Q-14 -22 -4 -18Q0 -12 -8 -8Q-12 0 -18 -2Z', K('#59A862')) + P_('M4 -20Q14 -22 20 -12Q16 -6 10 -10Q6 -8 2 -12Z', K('#59A862')) + P_('M-4 2Q4 -2 12 4Q10 16 4 22Q-2 16 -4 8Z', K('#4E9C5A')) + P_('M14 8Q22 6 25 12Q20 18 15 14Z', K('#59A862')) + '</g>' +
        '<g fill="none" stroke="#fff" stroke-width="0.6" opacity=".4"><ellipse rx="27" ry="9"/><ellipse rx="10" ry="27"/><ellipse rx="22" ry="27" opacity=".5"/><line x1="-27" x2="27" y1="0" y2="0"/></g>' +
        '<ellipse cx="-9" cy="-12" rx="9" ry="5" fill="#fff" opacity=".28" transform="rotate(-35 -9 -12)"/>' +
        '<ellipse rx="34" ry="7.5" fill="none" stroke="' + K('#C9A24B') + '" stroke-width="1.8" transform="rotate(-18)"/>' + '<ellipse rx="34" ry="7.5" fill="none" stroke="#fff" stroke-width="0.6" opacity=".4" transform="rotate(-18)"/></g>';
      s += C_(32, -35, 1.6, K('#EAC66E'));
      var fl = ['#E0463A', '#3B82C4', '#F6C73C', '#4E9F6B', '#fff', '#E58AB0'];
      for (i = 0; i < 6; i++) s += L_(-40 + i * 16, 36, -40 + i * 16, 24, K('#8793A3'), 0.9) + P_('M' + (-40 + i * 16) + ' 24l6 2l-6 3Z', K(fl[i]));
      return s;
    };

    LM.crime = function () {
      var s = '', i;
      s += tree(-70, 32, 0.9) + bush(72, 34, 1) + shadow(-4, 24, 50);
      s += blk(-40, 22, 56, 22, 8, '#CFC9BC') + R_(-40, 0, 56, 2.6, K('#EDE8DC')) + steps(-36, 22, 48, 3) + cols(-34, 18, 6, 9.4, 17, 3.6);
      s += ped(-38, 0, 52, 11, '#E4DFD1', 8) + R_(-14, -8.5, 6, 0.01, '#000') + C_(-12, -4.2, 2.8, K('#B3862F'));
      s += R_(-14, 8, 8, 10, K('#4B4F5C'), ' opacity="0"');
      /* scales monument */
      s += blk(26, 27, 18, 5, 5, '#8E8A82') + R_(34, -6, 2.2, 24, K('#C9A24B')) + R_(34, -6, 0.8, 24, '#fff', ' opacity=".35"');
      s += P_('M24 -4Q35 -10 46 -4', 'none', ' stroke="' + K('#C9A24B') + '" stroke-width="1.6" stroke-linecap="round"') + C_(35, -6, 2, K('#EAC66E'));
      [[25.5, -3], [46, -3]].forEach(function (p) { s += L_(p[0], p[1], p[0] - 4, p[1] + 9, K('#B3862F'), 0.6) + L_(p[0], p[1], p[0] + 4, p[1] + 9, K('#B3862F'), 0.6) + P_('M' + (p[0] - 5) + ' ' + (p[1] + 9) + 'h10a5 2.4 0 0 1 -10 0Z', K('#EAC66E')); });
      return s;
    };

    LM.science = function () {
      var s = '', i;
      s += pine(-68, 34, 0.9) + rock(66, 34, 1) + shadow(0, 24, 46);
      s += blk(24, 22, 22, 12, 6, '#D5D9DE') + win(28, 14, 5, 4, 1) + win(37, 14, 5, 4, 3);
      /* cylinder */
      s += P_('M-24 22V-2A24 7 0 0 0 24 -2V22A24 7 0 0 1 -24 22Z', K('#E3E7EB')) + P_('M8 24.6V-0.4A24 7 0 0 0 24 -2V22A24 7 0 0 1 8 24.6Z', '#0a2a40', ' opacity=".15"');
      s += R_(-24, -2, 48, 1.8, K('#C74A3A'), ' opacity="0"') + R_(-4, 8, 8, 14, K('#4C5A6B')) + win(-18, 6, 5, 5, 2) + win(13, 6, 5, 5, 4);
      /* dome with slit */
      s += E_(0, -2, 24, 6, K('#C9D2DA')) + dome(0, -2, 22, '#EEF1F4', 20);
      s += P_('M-2.4 -20L2.4 -20L4 -3L-4 -3Z', K('#1F2E44')) + R_(-1, -20, 2, 17, lit ? '#2D4E84' : K('#5C6F8C'));
      s += '<g transform="translate(0 -9) rotate(-38)">' + R_(-2, -3, 22, 6, K('#8FA0B3'), ' rx="2.2"') + R_(18, -3.8, 5, 7.6, K('#4C5A6B'), ' rx="1.5"') + R_(-2, -3, 22, 1.8, '#fff', ' opacity=".35" rx="1"') + '</g>';
      s += '<g fill="' + (lit ? '#FFF3C4' : K('#DCE6EE')) + '">' + C_(-30, -34, 1.1, '') + C_(30, -26, 0.9, '') + C_(-18, -46, 0.8, '') + C_(22, -42, 1.2, '') + C_(-42, -14, 0.8, '') + '</g>';
      s += P_('M32 -44l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1Z', lit ? '#FFF3C4' : K('#DCE6EE'));
      return s;
    };

    LM.gov = function () {
      var s = '', i;
      s += palm(-74, 32, 0.9) + palm(74, 32, 0.9) + shadow(0, 25, 64);
      s += blk(-58, 22, 28, 18, 7, '#DCCFAE') + blk(30, 22, 28, 18, 7, '#DCCFAE');
      s += grid(-54, 8, 4, 2, 3.4, 5, 6.4, 7.6) + grid(34, 8, 4, 2, 3.4, 5, 6.4, 7.6);
      s += blk(-32, 22, 64, 20, 8, '#E8DDBF') + R_(-32, 2, 64, 2.4, K('#F5EFDC')) + steps(-30, 22, 60, 2) + cols(-26, 18, 8, 7.4, 16, 3.4);
      s += ped(-30, 2, 60, 8, '#EFE6CF', 8);
      s += blk(-14, 2, 28, 12, 7, '#DDBE8C') + R_(-14, -10, 28, 1.6, K('#F2ECDD'));
      for (i = 0; i < 5; i++) s += R_(-11 + i * 5.4, -9, 2.6, 9, K('#F2ECDD'));
      s += R_(-9, -14, 18, 5, K('#CDB07C')) + dome(0, -14, 12, '#B8A06A', 11) + R_(-1.4, -27, 2.8, 5, K('#E5D9B8')) + C_(0, -27.4, 1.6, K('#EAC66E'));
      s += L_(0, -28, 0, -44, K('#8793A3'), 1.2) + P_('M0 -44Q6 -46 12 -44Q18 -42 22 -44L22 -36Q18 -34 12 -36Q6 -38 0 -36Z', K('#C94A4A')) + P_('M0 -40.5Q6 -42.4 12 -40.5Q18 -38.6 22 -40.5L22 -38.5Q18 -36.6 12 -38.5Q6 -40.4 0 -38.5Z', '#fff', ' opacity=".85"') + P_('M0 -44Q6 -46 12 -44L12 -36Q6 -38 0 -36Z', K('#3B5A9A'));
      return s;
    };

    /* ---------- base island ---------- */
    var cx = 0, cy = 30;
    var defs = '<defs>' +
      '<filter id="' + u + 'sb" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<filter id="' + u + 'bl" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="2"/></filter>' +
      '<filter id="' + u + 'wg" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="0.9"/></filter>' +
      '<filter id="' + u + 'gl" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<radialGradient id="' + u + 'sd" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="' + K('#F6E9BE') + '"/><stop offset=".6" stop-color="' + K('#E8D49B') + '"/><stop offset="1" stop-color="' + K('#CBB27B') + '"/></radialGradient>' +
      '<radialGradient id="' + u + 'gr" cx=".32" cy=".25" r=".85"><stop offset="0" stop-color="' + K('#B6E08A') + '"/><stop offset=".55" stop-color="' + K('#79BC5B') + '"/><stop offset="1" stop-color="' + K('#3F8447') + '"/></radialGradient>' +
      '<radialGradient id="' + u + 'sh" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="' + K('#7FE3E0') + '" stop-opacity=".0"/><stop offset=".85" stop-color="' + K('#7FE3E0') + '" stop-opacity=".5"/><stop offset="1" stop-color="' + K('#7FE3E0') + '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + u + 'gw" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#FFD27A" stop-opacity="0"/><stop offset=".85" stop-color="#FFD27A" stop-opacity=".7"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + u + 'fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0a2a40" stop-opacity=".16"/></linearGradient>' +
      '<radialGradient id="' + u + 'gb" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#05203a" stop-opacity=".4"/></radialGradient>' +
      '<clipPath id="' + u + 'gc"><circle r="27"/></clipPath>' +
      '<clipPath id="' + u + 'sp"><ellipse cx="0" cy="13" rx="40" ry="14.5"/></clipPath>' +
      '<clipPath id="' + u + 'gt"><path d="' + blob(cx, cy - 2, 74, 28, seed + 3, 0.05) + '"/></clipPath>' +
      '</defs>';

    var base = '';
    if (state === 'now') base += '<g class="isle-glow"><ellipse cx="0" cy="34" rx="124" ry="62" fill="' + V + 'gw)"/><ellipse cx="0" cy="34" rx="108" ry="50" fill="none" stroke="#FFD27A" stroke-width="2.4" opacity=".7" filter="' + V + 'gl)"/></g>';
    base += E_(8, 64, 94, 24, '#06324f', ' opacity=".36" filter="' + V + 'sb)"');
    base += '<ellipse cx="0" cy="34" rx="112" ry="52" fill="' + V + 'sh)"/>';
    base += P_(blob(cx, cy + 7, 97, 41, seed, 0.04), K('#9C7F55'));                         /* rock thickness */
    base += P_(blob(cx, cy + 1, 101, 44, seed, 0.04), 'none', ' stroke="#fff" stroke-width="3.2" opacity=".55" filter="' + V + 'bl)"');   /* foam */
    base += P_(blob(cx, cy + 1, 100, 43, seed, 0.04), '#fff', ' opacity=".18"');
    base += P_(blob(cx, cy, 96, 40, seed, 0.04), K('#C8B07C'));                              /* wet sand */
    base += P_(blob(cx - 1, cy - 1.5, 92, 37, seed, 0.04), V + 'sd)');                       /* sand */
    base += P_(blob(cx, cy - 2, 78, 30, seed + 3, 0.05), K('#4E8F44'), ' opacity=".5"');
    base += P_(blob(cx, cy - 3, 76, 29, seed + 3, 0.05), V + 'gr)');                          /* grass */
    base += '<g clip-path="' + V + 'gt)">' + E_(-26, 6, 44, 10, '#fff', ' opacity=".13"') + E_(26, 40, 60, 14, '#0a2a40', ' opacity=".1"') + '</g>';
    var rr = rnd(seed + 9), t;
    for (t = 0; t < 7; t++) { var a = rr() * 6.28, rd = 0.86 + rr() * 0.1; base += C_(Math.cos(a) * 92 * rd, cy + Math.sin(a) * 38 * rd + 1, 0.8 + rr() * 0.9, K('#B5A072'), ' opacity=".8"'); }
    base += rock(-84, 44, 0.9) + rock(80, 48, 0.7);

    var art = LM[id] ? LM[id]() : '';
    var fl = (state === 'done') ? flag(70, 48) : '';
    if (state === 'done') fl += C_(70, 48, 0.1, 'none');
    var mist = state === 'far' ? '<ellipse cx="0" cy="40" rx="104" ry="34" fill="#BCD5E6" opacity=".35" filter="' + V + 'sb)"/>' : '';
    var g = '<g' + (state === 'far' ? ' opacity=".62"' : '') + ' data-isle="' + id + '" data-state="' + state + '">' + defs + base + '<g transform="translate(0 22) scale(1.14) translate(0 -22)">' + art + '</g>' + fl + mist + '</g>';
    return g;
  }

  /* ---------- sea ---------- */
  function sea(w, h) {
    var k = 'sea' + (seaN++) + '-', R = rnd(77), s = '', i, x, y, n = Math.max(14, Math.round(w * h / 9000));
    s += '<defs><linearGradient id="' + k + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3FA7D6"/><stop offset=".45" stop-color="#1F78AC"/><stop offset="1" stop-color="#0B4F7A"/></linearGradient>' +
      '<radialGradient id="' + k + 'l" cx=".28" cy=".08" r=".9"><stop offset="0" stop-color="#9BE7F2" stop-opacity=".32"/><stop offset=".6" stop-color="#9BE7F2" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + k + 'v" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#04243d" stop-opacity="0"/><stop offset="1" stop-color="#04243d" stop-opacity=".4"/></radialGradient></defs>' +
      '<style>.sw{animation:seaDrift 11s ease-in-out infinite;transform-box:fill-box}.sk{animation:seaTwinkle 4.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}' +
      '@keyframes seaDrift{0%,100%{transform:translateX(-8px)}50%{transform:translateX(8px)}}@keyframes seaTwinkle{0%,100%{transform:scale(.3)}50%{transform:scale(1)}}</style>' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#' + k + 'g)"/><rect width="' + w + '" height="' + h + '" fill="url(#' + k + 'l)"/>';
    for (i = 0; i < n; i++) {
      x = R() * w - 20; y = R() * h; var L = 28 + R() * 40, a = 3 + R() * 3, d = 'M' + n1(x) + ' ' + n1(y), j, seg = L / 4;
      for (j = 0; j < 4; j++) d += 'q' + n1(seg / 2) + ' ' + (j % 2 ? a : -a) + ' ' + n1(seg) + ' 0';
      s += '<path class="sw" style="animation-delay:-' + n1(R() * 11) + 's;animation-duration:' + n1(9 + R() * 6) + 's" d="' + d + '" fill="none" stroke="#fff" stroke-width="' + n1(0.8 + R() * 0.8) + '" stroke-linecap="round" opacity="' + n1(0.08 + R() * 0.12) + '"/>';
    }
    for (i = 0; i < Math.max(6, n >> 1); i++) {
      x = R() * w; y = R() * h; var r = 2 + R() * 2.2;
      s += '<path class="sk" style="animation-delay:-' + n1(R() * 4.5) + 's" d="M' + n1(x) + ' ' + n1(y - r * 2) + 'Q' + n1(x) + ' ' + n1(y) + ' ' + n1(x + r * 2) + ' ' + n1(y) + 'Q' + n1(x) + ' ' + n1(y) + ' ' + n1(x) + ' ' + n1(y + r * 2) + 'Q' + n1(x) + ' ' + n1(y) + ' ' + n1(x - r * 2) + ' ' + n1(y) + 'Q' + n1(x) + ' ' + n1(y) + ' ' + n1(x) + ' ' + n1(y - r * 2) + 'Z" fill="#fff" opacity=".7"/>';
    }
    return s + '<rect width="' + w + '" height="' + h + '" fill="url(#' + k + 'v)"/>';
  }

  /* ---------- boat ---------- */
  function boat() {
    return '<g class="isle-boat"><defs><linearGradient id="bt-s1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#DCE6EE"/></linearGradient><linearGradient id="bt-s2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F2F6F9"/><stop offset="1" stop-color="#C5D3DE"/></linearGradient><linearGradient id="bt-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B07A44"/><stop offset="1" stop-color="#6E4627"/></linearGradient></defs>' +
      '<ellipse cx="0" cy="4" rx="13" ry="2" fill="#06324f" opacity=".3"/>' +
      '<path d="M-14 0L14 0L9 5.4Q0 7 -9 5.4Z" fill="url(#bt-h)"/><path d="M-14 0L14 0L13.2 1.4L-13.2 1.4Z" fill="#E8C896"/><path d="M-9 5.4Q0 7 9 5.4L8 4.6Q0 6 -8 4.6Z" fill="#fff" opacity=".25"/>' +
      '<line x1="0" y1="0" x2="0" y2="-24" stroke="#6E4627" stroke-width="1.1" stroke-linecap="round"/>' +
      '<path d="M1.2 -22Q9 -12 12 -2L1.2 -2Z" fill="url(#bt-s2)"/><path d="M-1.2 -20Q-8 -11 -11 -2L-1.2 -2Z" fill="url(#bt-s1)"/><path d="M1.2 -22Q4 -14 5 -2L1.2 -2Z" fill="#fff" opacity=".35"/>' +
      '<path d="M0 -24L5 -22.6L0 -21.2Z" fill="#E0463A"/></g>';
  }

  var css = '.isle-bob{animation:isleBob 6s ease-in-out infinite;animation-delay:var(--d,0s);will-change:transform}' +
    '.isle-bob:nth-child(2n){animation-duration:5.2s}.isle-bob:nth-child(3n){animation-duration:6.8s}' +
    '@keyframes isleBob{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}' +
    '.isle-glow{animation:isleGlow 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}' +
    '@keyframes isleGlow{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.04)}}' +
    '.isle-rot{animation:isleRot 14s linear infinite;transform-box:view-box;transform-origin:0 0}' +
    '@keyframes isleRot{to{transform:rotate(360deg)}}';

  return { ids: IDS, art: mk, sea: sea, boat: boat, css: css };
})();
