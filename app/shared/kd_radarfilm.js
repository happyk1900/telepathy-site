/* K-DRIVE · Phim giới thiệu Radar Vũ Trụ (chiếu một lần sau khi chọn nơi làm việc lần đầu; chạm nút Radar đang khóa để xem lại).
   Dùng: KDRadarFilm.play(onDone, { replay: true|false }).
   Kịch bản (khoảng 19 giây), vẽ hoàn toàn bằng canvas, không dùng trang radar thật:
     mở đầu : quả cầu, chữ "Bạn không đơn độc", rồi quả cầu thu thành lõi Radar
     quét   : tia quét chạy ngay, các bạn cùng tần số và linh vật hiện dần; một hộp chữ: "Hoàn thành hết nhiệm vụ, mở radar, kết nối đồng đội cùng tần số"
     sau đó : màn hình đen "Định vị ẩn danh", rồi về Trạm, nút Radar hiện dần ở trạng thái khóa
   Không dùng ảnh ngoài, không emoji màu, phông Be Vietnam Pro và Fraunces đã đóng gói. Máy bật giảm chuyển động / tiết kiệm: bỏ qua phim. */
(function () {
  'use strict';
  if (window.KDRadarFilm) return;
  var TAU = Math.PI * 2, DUR = 19.9, R0 = 3.8, FONT = '"Be Vietnam Pro",system-ui,sans-serif', SERIF = '"KDFraunces",Georgia,serif';
  var BEATS = [0, 6, 9], T_SWEEP = 8.5, OM = TAU / 1.8;      /* tia quét 1,8 giây một vòng: mỗi ý giữ đúng 2 vòng quét = 3,6 giây */
  var T_REAL = 8.6, T_GOD = 999, T_DARK = 14.0, T_REVEAL = 17.3, T_CHIP = 18.1, T_MEM = 9.4, AVSP = .3, T_SOLO = 18.3;

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function ease(x) { x = clamp(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function eo(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* R = giây phát thật cộng R0 (R0 = đoạn mở đầu đã cắt); t = giờ nội bộ của cảnh: 0 đến 5 s chạy 1,2 lần, 5 đến 9 s giữ nguyên quả cầu cho người xem đọc chữ, sau đó 1,2 lần tới 9,2 rồi chạy thường */
  function tOf(R) { if (R <= 5) return R * 1.2; if (R <= 7.6) return 6; var t = 6 + (R - 7.6) * 1.2; return t <= 9.2 ? t : 9.2 + (R - 7.6 - 3.2 / 1.2); }
  function rOf(t) { return t <= 6 ? t / 1.2 : t <= 9.2 ? 7.6 + (t - 6) / 1.2 : 7.6 + 3.2 / 1.2 + (t - 9.2); }

  var G = { cy: 233, R: 133, core: 31 };                   /* hình học của Radar thật, đo từ trang radar.html */
  var STARS = null;
  function stars() { var r = rng(77), a = [], i; for (i = 0; i < 40; i++) a.push({ x: r(), y: r(), s: .5 + r() * 1, p: r() * TAU }); return a; }
  var ICO = {
    log: 'M-17 2h8l4.5-11 7 22 4.5-11h10',
    body: 'M-16 -8v16M-9 -12v24M9 -12v24M16 -8v16M-9 0h18',
    work: 'M-17 -4h34v19h-34zM-7 -4v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4M-17 6h34'
  };
  var P = {}; function path(k) { return P[k] || (P[k] = new Path2D(ICO[k])); }

  function ring3(c, x, y, r, prog, col, k, label, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha = a;
    c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,255,255,.22)'; c.stroke();
    c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 10;
    c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * prog); c.stroke(); c.shadowBlur = 0;
    c.translate(x, y); c.lineWidth = 3; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(path(k));
    c.restore();
    if (label) { c.save(); c.globalAlpha = a; c.font = '700 12px ' + FONT; c.fillStyle = '#cdbfff'; c.textAlign = 'center'; c.fillText(label, x, y + r + 20); c.restore(); }
  }

  /* chấm người cùng tập: không tên, không nhãn; hiện dần, mức Thần thêm vòng ngoài */
  var DOTS = null, DC = ['#6fe3ff', '#9dffa8', '#ffc86b', '#ff9ec8', '#c4a8ff'];
  function mkDots() {
    var r = rng(5), a = [], i;
    for (i = 0; i < 9; i++) a.push({ an: i * 0.7 + r() * .5, f: .36 + r() * .58, c: DC[i % 5], t0: 9.3 + i * .3, god: 0 });
    for (i = 0; i < 14; i++) a.push({ an: i * .47 + r() * .4 + .2, f: (i % 3 === 0 ? .42 + r() * .5 : 1.02 + r() * .22), c: DC[(i + 2) % 5], t0: T_GOD + .9 + i * .2, god: 1 });
    return a;
  }
  function people(c, cx, cy, Rp, t) {
    if (t < 9.2) return; if (!DOTS) DOTS = mkDots();
    var fade = 1 - seg(t, T_DARK - .2, T_DARK + 1.2), i, d, p, x, y;
    for (i = 0; i < DOTS.length; i++) {
      d = DOTS[i]; p = eo(seg(t, d.t0, d.t0 + .6)); if (p <= 0 || fade <= 0) continue;
      x = cx + Math.cos(d.an) * Rp * d.f; y = cy + Math.sin(d.an) * Rp * d.f + Math.sin(t * 1.1 + i) * 1.6;
      var r = 9.5 * (.5 + .5 * p), a = p * fade;
      c.save(); c.globalAlpha = a;
      var g = c.createRadialGradient(x, y, 0, x, y, 26); g.addColorStop(0, d.c + '66'); g.addColorStop(1, d.c + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 26, 0, TAU); c.fill();
      c.fillStyle = '#140f38'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.lineWidth = 2; c.strokeStyle = d.c; c.stroke();
      c.fillStyle = d.c; c.beginPath(); c.arc(x, y - r * .28, r * .26, 0, TAU); c.fill();
      c.beginPath(); c.arc(x, y + r * .72, r * .5, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 1.6; c.stroke();
      c.restore();
    }
  }

  /* linh vật cùng tập: ảnh linh vật có sẵn của app, vẽ trong vòng sáng, không tên, không nhãn */
  var AVS = [], AVP = [[.62, 5.0, 'A', '#6fe3ff'], [.98, 5.9, 'B', '#9dffa8'], [1.04, 0.2, 'A', '#ffc86b'], [.58, 2.3, 'C', '#ff9ec8'], [1.04, 3.2, 'A', '#c4a8ff'], [.9, 1.0, 'D', '#6fe3ff'], [1.06, 4.3, 'B', '#9dffa8'], [.74, 3.9, 'A', '#ffc86b']];
  var AVID = ['lion_zen', 'cat_mecha', 'dragon_gold', 'fox_quantum', 'pig', 'kuro', 'lumina', 'kairos'];
  function loadAv() {
    AVS = [];
    try {
      if (typeof kdMascot !== 'function') return;
      AVID.forEach(function (id) {
        var svg = kdMascot(id, 3, {}); if (!svg) return; if (svg.indexOf('xmlns=') < 0) svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
        var im = new Image(); im.decoding = 'async'; AVS.push(im); (window.kd3dInline ? kd3dInline : function (x, c) { c(x); })(svg, function (sv) { im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv); });
      });
    } catch (e) { AVS = []; }
  }
  function avatars(c, cx, cy, Rp, t) {
    if (t < T_MEM || !AVS.length) return;
    var fade = 1 - seg(t, T_DARK - .2, T_DARK + 1.2), i, im, P, p, x, y, r = 22;
    for (i = 0; i < AVS.length && i < AVP.length; i++) {
      im = AVS[i]; P = AVP[i]; p = eo(seg(t, T_MEM + .15 + i * AVSP, T_MEM + .85 + i * AVSP)); if (p <= 0 || fade <= 0 || !im.complete || !im.naturalWidth) continue;
      x = cx + Math.cos(P[1]) * Rp * P[0]; y = cy + Math.sin(P[1]) * Rp * P[0] + Math.sin(t * 1.2 + i * 1.7) * 2;
      var rr0 = r * (.55 + .45 * p);
      c.save(); c.globalAlpha = p * fade;
      var g = c.createRadialGradient(x, y, rr0 * .6, x, y, rr0 * 2.1); g.addColorStop(0, P[3] + '77'); g.addColorStop(1, P[3] + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, rr0 * 2.1, 0, TAU); c.fill();
      c.fillStyle = '#1a1346'; c.beginPath(); c.arc(x, y, rr0, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(x, y, rr0 - 1.5, 0, TAU); c.clip(); c.drawImage(im, x - rr0, y - rr0, rr0 * 2, rr0 * 2); c.restore();
      c.lineWidth = 2.4; c.strokeStyle = P[3]; c.beginPath(); c.arc(x, y, rr0, 0, TAU); c.stroke();
      var bx = x + rr0 * .72, by = y - rr0 * .72;
      c.fillStyle = P[3]; c.beginPath(); c.arc(bx, by, 7.5, 0, TAU); c.fill();
      c.fillStyle = '#10092e'; c.font = '800 9.5px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(P[2], bx, by + .5); c.textBaseline = 'alphabetic';
      c.restore();
    }
  }

  /* ===== phần 1: 3 việc -> quả cầu AI -> lõi Radar (t từ 0 đến 9,6) ===== */
  function scene(c, W, H, t, tp) {
    if (tp == null) tp = t;
    if (!STARS) STARS = stars();
    var cx = G.cx || W / 2, cy0 = G.cy + 80, cy = lerp(cy0, G.cy, ease(seg(t, 7, 9.2))), i, n;
    var bg = c.createRadialGradient(cx, H * .38, 20, cx, H * .38, H * .8); bg.addColorStop(0, '#1d1448'); bg.addColorStop(.55, '#0b0724'); bg.addColorStop(1, '#04030c');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    for (i = 0; i < STARS.length; i++) { n = STARS[i]; c.globalAlpha = .25 + .45 * (.5 + .5 * Math.sin(tp * 1.3 + n.p)); c.fillStyle = '#fff'; c.beginPath(); c.arc(n.x * W, n.y * H, n.s, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    /* quả cầu AI rồi thu thành lõi Radar */
    var oa = eo(seg(t, 4.7, 5.6)), k = ease(seg(t, 7, 9.2));
    if (oa <= 0) return;
    var gk = ease(seg(t, T_GOD, T_GOD + 1.6));
    var coreR = (t < 7 ? 72 * eo(seg(t, 4.7, 5.9)) : lerp(72, G.core, k)) * (1 + .05 * Math.sin(tp * 1.75)), Rp = G.R;
    if (k > 0) {
      c.save(); c.globalAlpha = k;
      var dg = c.createRadialGradient(cx, cy, 0, cx, cy, Rp); dg.addColorStop(0, 'rgba(150,120,255,.02)'); dg.addColorStop(1, 'rgba(150,120,255,.10)');
      c.fillStyle = dg; c.beginPath(); c.arc(cx, cy, Rp, 0, TAU); c.fill();
      c.lineWidth = 1; c.strokeStyle = 'rgba(190,170,255,.32)';
      [.376, .707, 1].forEach(function (f) { c.beginPath(); c.arc(cx, cy, Rp * f, 0, TAU); c.stroke(); });
      if (gk > 0) { c.globalAlpha = k * gk; c.strokeStyle = 'rgba(255,214,130,.5)'; c.lineWidth = 1.4; c.beginPath(); c.arc(cx, cy, Rp * 1.28, 0, TAU); c.stroke(); }
      c.restore();
    }
    var pw = seg(t, 7.2, 9.8);
    if (pw > 0 && pw < 1) for (i = 0; i < 3; i++) { var q = (pw * 1.5 + i / 3) % 1; c.globalAlpha = (1 - q) * .45; c.lineWidth = 2; c.strokeStyle = '#d6c4ff'; c.beginPath(); c.arc(cx, cy, Rp * (.3 + q * .9), 0, TAU); c.stroke(); }
    c.globalAlpha = 1;
    if (t >= T_SWEEP && c.createConicGradient) {
      var th = -Math.PI / 2 + OM * (t - T_SWEEP), wA = 1.92, f = wA / TAU, cg = c.createConicGradient(th - wA, cx, cy);
      cg.addColorStop(0, 'rgba(170,140,255,0)'); cg.addColorStop(f * .45, 'rgba(170,140,255,0)'); cg.addColorStop(f * .73, 'rgba(185,160,255,.10)'); cg.addColorStop(f * .999, 'rgba(214,196,255,.46)'); cg.addColorStop(Math.min(.9999, f + .0005), 'rgba(255,255,255,0)'); cg.addColorStop(1, 'rgba(255,255,255,0)');
      c.save(); c.globalAlpha = seg(t, T_SWEEP, T_SWEEP + .6); var Rs = Rp * (1 + .28 * gk); c.beginPath(); c.arc(cx, cy, Rs, 0, TAU); c.clip(); c.fillStyle = cg; c.fillRect(cx - Rs, cy - Rs, Rs * 2, Rs * 2); c.restore();
    }
    people(c, cx, cy, Rp, t); avatars(c, cx, cy, Rp, t);
    var halo = c.createRadialGradient(cx, cy, coreR * .5, cx, cy, coreR * 3.4); halo.addColorStop(0, 'rgba(255,214,150,.5)'); halo.addColorStop(.45, 'rgba(190,150,255,.26)'); halo.addColorStop(1, 'rgba(120,80,255,0)');
    c.globalAlpha = oa; c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, coreR * 3.4, 0, TAU); c.fill();
    var cb = c.createRadialGradient(cx - coreR * .3, cy - coreR * .36, coreR * .04, cx, cy, coreR);
    cb.addColorStop(0, '#fffaf0'); cb.addColorStop(.46, '#ffe2ae'); cb.addColorStop(.85, '#f4a97c'); cb.addColorStop(1, k < .3 ? 'rgb(120,70,160)' : '#f4a97c');
    c.fillStyle = cb; c.beginPath(); c.arc(cx, cy, coreR, 0, TAU); c.fill(); c.globalAlpha = 1;
  }

  /* ===== lời giải thích: các hộp có biểu tượng, xếp chồng từ dưới lên, hộp cũ ở lại ===== */
  var IP = {
    log: 'M2 12h4l3-7 4 14 3-7h6',
    lotus: 'M12 4c2.5 2.2 3.5 5 0 9-3.5-4-2.5-6.8 0-9zM4 9c3 0 6 1.7 8 6-4 .5-7.5-1.6-8-6zM20 9c-3 0-6 1.7-8 6 4 .5 7.5-1.6 8-6zM6 19h12',
    radar: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M16.5 12a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0M12 12l6-6',
    people: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3.3 2.7-5 6-5s6 1.7 6 5M17 11a2.6 2.6 0 1 0 0-5.2M18 15c2.2.3 3.6 1.8 3.6 4.5',
    crown: 'M3 18l-1-11 6 5 4-8 4 8 6-5-1 11zM4 21h16',
    medal: 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8.5 13.2L7 21l5-3 5 3-1.5-7.8',
    shield: 'M12 3l8 3v5c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6zM8.5 12l2.5 2.5 4.5-5',
    mask: 'M4 6c5 3 11 3 16 0v6c0 4-3.5 7-8 8-4.5-1-8-4-8-8zM9 11h.01M15 11h.01',
    lock: 'M5 14a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM8 11V8a4 4 0 0 1 8 0v3'
  };
  var IPP = {}; function ipath(k) { return IPP[k] || (IPP[k] = new Path2D(IP[k])); }
  var BOX = [
    { t0: 9.0, ic: 'radar', col: '#6fe3ff', a: 'Đồng đội mở khi xong nhiệm vụ', b: '' },
    { t0: T_SOLO, ic: 'lock', col: '#c4a8ff', a: 'Xong nhiệm vụ để mở Đồng đội', b: '', solo: true }
  ];

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function box(c, x, y, w, h, B, a) {
    c.save(); c.globalAlpha = a;
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 16; c.shadowOffsetY = 6;
    rr(c, x, y, w, h, 18); c.fillStyle = 'rgba(22,16,58,.9)'; c.fill(); c.shadowColor = 'transparent';
    var g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,.03)'); c.fillStyle = g; c.fill();
    c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.16)'; c.stroke();
    var ix = x + 14 + 20, iy = y + h / 2;
    c.fillStyle = 'rgba(12,8,36,.85)'; c.beginPath(); c.arc(ix, iy, 21, 0, TAU); c.fill();
    c.lineWidth = 2.6; c.strokeStyle = B.col; c.shadowColor = B.col; c.shadowBlur = 12; c.stroke(); c.shadowBlur = 0; c.shadowOffsetY = 0; c.shadowColor = 'transparent';
    if (B.ic === 'mini') {
      c.save(); c.translate(ix, iy); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,214,130,.55)';
      [5, 10, 15].forEach(function (q) { c.beginPath(); c.arc(0, 0, q, 0, TAU); c.stroke(); });
      [[-9, -6, '#6fe3ff'], [8, -8, '#9dffa8'], [10, 6, '#ff9ec8'], [-6, 9, '#c4a8ff']].forEach(function (d) { c.fillStyle = d[2]; c.beginPath(); c.arc(d[0], d[1], 2.6, 0, TAU); c.fill(); });
      c.fillStyle = '#ffd36a'; c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.fill(); c.restore();
    } else {
    c.save(); c.translate(ix - 12, iy - 12); c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = B.col === '#6fe3ff' || B.col === '#9dffa8' ? '#fff' : B.col; c.stroke(ipath(B.ic)); c.restore();
    }
    c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '800 16px ' + FONT; c.fillText(B.a, x + 66, y + h / 2 + (B.b ? -3 : 6));
    if (B.b) { c.fillStyle = '#b9b4d8'; c.font = '500 12.5px ' + FONT; c.fillText(B.b, x + 66, y + h / 2 + 15); }
    c.restore();
  }

  /* ===== thẻ mở đầu: việc quan trọng nhất mỗi ngày là đạt Vô Ngã, và 3 việc để đạt được ===== */
  function stuNow() { try { var w = localStorage.getItem('kdrive_workplace'); return w === 'school' || w === 'uni'; } catch (e) { return false; } }
  /* dòng "Bạn không đơn độc": hiện ngay dưới quả cầu lúc quả cầu vừa thành hình, giữ vài giây rồi mờ đi khi quả cầu thu thành lõi Radar. r = giây thật. */
  function intro(c, W, H, t, r) {
    var out = 1 - seg(r, 7.9, 8.7), A = out; if (A <= 0 || r < 3.6) return;
    var cx = W / 2, cy0 = G.cy + 80, top = cy0 + 72 + 34, fs1 = Math.min(W * .062, 25), fs2 = Math.min(W * .13, 52);
    var halo = c.createRadialGradient(cx, top + 40, 10, cx, top + 40, 200); halo.addColorStop(0, 'rgba(255,214,150,' + (.16 * A * eo(seg(r, 3.8, 5.4))) + ')'); halo.addColorStop(1, 'rgba(255,214,150,0)');
    c.save(); c.fillStyle = halo; c.fillRect(0, top - 140, W, 380); c.restore();
    c.save(); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    /* dòng trên: "Bạn không" (hai chữ hiện lần lượt, căn giữa cả cụm) */
    c.font = '300 ' + fs1 + 'px ' + SERIF; try { c.letterSpacing = (fs1 * .16) + 'px'; } catch (e) {}
    var w1 = c.measureText('Bạn').width, sp = fs1 * .7, w2 = c.measureText('không').width, x0 = cx - (w1 + sp + w2) / 2 + fs1 * .08, y1 = top + fs1;
    [['Bạn', 3.9, x0], ['không', 4.5, x0 + w1 + sp]].forEach(function (o) {
      var k = eo(seg(r, o[1], o[1] + 1.0)); if (k <= 0) return;
      c.save(); c.globalAlpha = k * A; c.fillStyle = '#ece6ff'; c.shadowColor = 'rgba(180,160,255,.5)'; c.shadowBlur = 12; c.fillText(o[0], o[2], y1 + (1 - k) * 12); c.restore();
    });
    /* dòng chính: "đơn độc", ánh kim */
    var k3 = eo(seg(r, 5.2, 6.4));
    if (k3 > 0) {
      c.save(); c.globalAlpha = k3 * A; c.textAlign = 'center'; c.font = '400 ' + fs2 + 'px ' + SERIF; try { c.letterSpacing = (fs2 * .03) + 'px'; } catch (e) {}
      var tw = c.measureText('đơn độc').width, yy = y1 + fs2 * 1.02, g = c.createLinearGradient(cx - tw / 2, yy - fs2, cx + tw / 2, yy + fs2 * .2); g.addColorStop(0, '#fff4cf'); g.addColorStop(.5, '#ffd36a'); g.addColorStop(1, '#ffb84a');
      c.translate(0, (1 - k3) * 14); c.shadowColor = 'rgba(255,200,107,.7)'; c.shadowBlur = 24; c.fillStyle = g; c.fillText('đơn độc', cx, yy); c.shadowBlur = 0; c.fillText('đơn độc', cx, yy);
      c.restore();
    }
    /* nét trang trí: hai vạch mảnh và một viên kim cương nhỏ */
    var dk = eo(seg(r, 6.6, 7.6)); if (dk > 0) {
      var dy = y1 + fs2 * 1.02 + fs2 * .42, lw = 64 * dk;
      c.globalAlpha = dk * A; var lg = c.createLinearGradient(cx - lw - 14, 0, cx - 14, 0); lg.addColorStop(0, 'rgba(255,214,130,0)'); lg.addColorStop(1, 'rgba(255,214,130,.85)'); c.fillStyle = lg; c.fillRect(cx - lw - 14, dy, lw, 1.3);
      var rg = c.createLinearGradient(cx + 14, 0, cx + 14 + lw, 0); rg.addColorStop(0, 'rgba(255,214,130,.85)'); rg.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = rg; c.fillRect(cx + 14, dy, lw, 1.3);
      c.fillStyle = '#ffe39a'; c.shadowColor = '#ffc86b'; c.shadowBlur = 10; c.beginPath(); c.moveTo(cx, dy - 5); c.lineTo(cx + 5, dy + .6); c.lineTo(cx, dy + 6.2); c.lineTo(cx - 5, dy + .6); c.closePath(); c.fill();
    }
    c.restore();
  }
  function stack(c, W, H, t, r) {
    intro(c, W, H, t, r);
    var n = BOX.length - 1, lat = -1, i, bw = Math.min(W - 40, 360), bh = 62, gap = 12, x = (W - bw) / 2, base = H - 70 - bh;
    for (i = 0; i < n; i++) if (t >= BOX[i].t0) lat = i;
    var out = 1 - seg(t, T_DARK - .2, T_DARK + 1.2);
    if (lat >= 0 && out > 0) {
      var kk = eo(seg(t, BOX[lat].t0, BOX[lat].t0 + .55));
      for (i = 0; i <= lat; i++) {
        var slot = i === lat ? 0 : (lat - 1 - i) + kk, al = (i === lat ? kk : 1) * clamp(3.7 - slot, 0, 1) * (i === lat ? 1 : (.72 + .28 * (1 - Math.min(1, slot / 3)))) * out;
        if (al <= 0) continue;
        box(c, x, base - slot * (bh + gap) + (i === lat ? (1 - kk) * 18 : 0), bw, bh, BOX[i], al);
      }
    }
    var L = BOX[n], la = Math.min(seg(t, L.t0, L.t0 + .6), 1 - seg(t, DUR - .6, DUR));
    if (la > 0) box(c, x, base + (1 - eo(seg(t, L.t0, L.t0 + .6))) * 14, bw, bh, L, la);
  }
  function overlay(c, W, H, t, r) {
    var i, cur = 0, da = 1 - seg(t, T_DARK, T_DARK + .8);
    if (da > 0) {
      for (i = 0; i < BEATS.length; i++) if (t >= BEATS[i]) cur = i;
      for (i = 0; i < BEATS.length; i++) { c.fillStyle = i <= cur ? 'rgba(255,213,74,' + da + ')' : 'rgba(255,255,255,' + (.28 * da) + ')'; c.beginPath(); c.arc(W / 2 - (BEATS.length - 1) * 9 + i * 18, 40, 4, 0, TAU); c.fill(); }
    }
    stack(c, W, H, t, r == null ? t : r);
    /* màn hình đen: lời cam kết riêng tư */
    var ka = Math.min(seg(t, T_DARK + .6, T_DARK + 1.4), 1 - seg(t, T_REVEAL - .7, T_REVEAL - .1));
    if (ka > 0) {
      var cx = W / 2, cy = H * .42, k2 = eo(seg(t, T_DARK + .6, T_DARK + 1.4));
      c.save(); c.globalAlpha = ka; c.translate(cx, cy - 74 + (1 - k2) * 10);
      var hg = c.createRadialGradient(0, 0, 8, 0, 0, 90); hg.addColorStop(0, 'rgba(157,255,168,.3)'); hg.addColorStop(1, 'rgba(157,255,168,0)'); c.fillStyle = hg; c.beginPath(); c.arc(0, 0, 90, 0, TAU); c.fill();
      c.save(); c.scale(3.2, 3.2); c.translate(-12, -12); c.lineWidth = 1.7; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#9dffa8'; c.shadowColor = '#9dffa8'; c.shadowBlur = 8; c.stroke(ipath('shield')); c.restore();
      c.restore();
      c.save(); c.globalAlpha = ka; c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '800 ' + (W < 340 ? 24 : 27) + 'px ' + FONT; c.shadowColor = 'rgba(157,255,168,.45)'; c.shadowBlur = 16;
      c.fillText('Định vị ẩn danh', cx, cy + 22 + (1 - k2) * 10);
      c.shadowBlur = 0; c.globalAlpha = ka * .8; c.fillStyle = '#dff7e6'; c.font = '600 ' + (W < 340 ? 14 : 16) + 'px ' + FONT;
      c.fillText('Mở cửa mọi giờ', cx, cy + 56 + (1 - k2) * 10);
      c.shadowBlur = 0;
      c.restore();
    }
  }

  /* ===== âm thanh: hoàn toàn tổng hợp, nhẹ và dễ thương (chuông hộp nhạc, tiếng "bộp" tròn, lấp lánh), KHÔNG có giọng đọc =====
     Tôn trọng nút loa: kd_mute_all = 1 hoặc kd_sfx_on = 0 thì im; âm lượng theo kd_sfx_vol (mặc định 0,5), cùng thanh với hiệu ứng của app. */
  var AC = null, MG = null, NZ = null;
  function lsv(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function sfxOn() { return lsv('kd_mute_all', '0') !== '1' && lsv('kd_sfx_on', '1') !== '0'; }
  function sfxVol() { var v = parseFloat(lsv('kd_sfx_vol', '0.5')); return v >= 0 && v <= 1 ? v : .5; }
  function audioInit() {
    if (!sfxOn()) return null;
    if (!AC) {
      try {
        var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
        AC = new C(); var cp = AC.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 4; MG = AC.createGain(); MG.connect(cp); cp.connect(AC.destination);
        var n = AC.sampleRate * 2, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; NZ = b;
      } catch (e) { AC = null; return null; }
    }
    try { MG.gain.value = Math.min(1.1, 1.3 * sfxVol()); if (AC.state === 'suspended') AC.resume(); } catch (e) {}
    return AC;
  }
  function tone(f, t0, d, o) {
    o = o || {}; var os = AC.createOscillator(), g = AC.createGain(), v = o.v || .22, a = o.a || .012;
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t0); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t0 + d * (o.bend || .5));
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    os.connect(g); g.connect(MG); os.start(t0); os.stop(t0 + d + .05);
  }
  function bell(f, t0, d, v) { v = v || .2; tone(f, t0, d, { v: v }); tone(f * 2.005, t0, d * .55, { v: v * .32 }); tone(f * 3.01, t0, d * .28, { v: v * .1 }); }
  function pop(f, t0, v) { tone(f * .72, t0, .17, { to: f * 1.22, bend: .4, v: v || .2, a: .008 }); }
  function boing(f, t0, v) { tone(f * .8, t0, .26, { to: f * 1.35, bend: .3, v: v || .13, a: .01, type: 'triangle' }); tone(f * 1.6, t0 + .02, .16, { v: (v || .13) * .3 }); }
  function sparkle(t0, f, v) { var k = [1, 1.25, 1.5, 2, 2.5]; for (var i = 0; i < k.length; i++) bell(f * k[i], t0 + i * .065, .55, (v || .11) * (1 - i * .1)); }
  function whoosh(t0, d, f0, f1, v) {
    var sr = AC.createBufferSource(); sr.buffer = NZ; sr.loop = true; var bp = AC.createBiquadFilter(), g = AC.createGain(); bp.type = 'bandpass'; bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(f0, t0); bp.frequency.exponentialRampToValueAtTime(f1, t0 + d);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v || .09, t0 + d * .5); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    sr.connect(bp); bp.connect(g); g.connect(MG); sr.start(t0); sr.stop(t0 + d + .05);
  }
  function ping(t0) { tone(880, t0, .9, { v: .1, a: .02 }); tone(1320, t0 + .02, .6, { v: .05, a: .02 }); }
  function lockClick(t0) { tone(1500, t0, .05, { v: .16, type: 'square', a: .003 }); tone(900, t0 + .07, .09, { v: .13, type: 'triangle', a: .004 }); }
  var N5 = [523.25, 587.33, 659.25, 784, 880, 1046.5];     /* C D E G A C: thang âm ngũ cung, nghe luôn êm tai */
  function mkCues() {
    var c = [], i;
    function A(t, fn) { c.push({ t: t, fn: fn, done: false }); }          /* t = giây thật kể cả R0 */
    function AT(t, fn) { A(rOf(t), fn); }                                   /* t = giờ nội bộ của cảnh */
    A(3.9, function (q) { bell(N5[0], q, 1.6, .24); bell(N5[3], q + .05, 1.6, .16); bell(N5[5], q + .1, 1.4, .1); sparkle(q + .3, N5[3] * 1.5, .08); });   /* quả cầu sáng lên */
    A(4.0, function (q) { pop(N5[2], q, .16); });                                                     /* "Bạn" */
    A(4.6, function (q) { pop(N5[3], q, .16); });                                                     /* "không" */
    A(5.3, function (q) { bell(N5[5] * 2, q, 1.2, .16); bell(N5[3] * 2, q + .06, 1.2, .1); sparkle(q + .15, N5[2] * 2, .08); });   /* "đơn độc" */
    A(6.7, function (q) { ping(q); });
    AT(7.0, function (q) { whoosh(q, 1.5, 2400, 400, .09); });                                         /* thu thành lõi Radar */
    AT(7.3, function (q) { pop(N5[4], q, .16); });
    [7.4, 7.95, 8.5].forEach(function (tt, k) { AT(tt, function (q) { tone(660 - k * 90, q, .5, { v: .1, to: 440 - k * 60, bend: .6, a: .02 }); }); });   /* ba gợn sóng */
    AT(8.5, ping);                                                     /* tia quét đi qua đỉnh */
    AT(9.2, function (q) { sparkle(q, N5[2] * 2, .07); });
    var DP = [2, 3, 4, 1, 3, 2, 4, 3, 5];
    for (i = 0; i < 9; i++) (function (i) { AT(9.3 + i * .3, function (q) { bell(N5[DP[i]] * (i % 2 ? 1 : 2), q, .5, .1); }); })(i);   /* mỗi người hiện ra là một nốt nhỏ */
    AT(T_MEM, function (q) { pop(N5[2], q, .17); lockClick(q + .1); sparkle(q + .2, N5[2] * 2, .1); });   /* "Hội viên": tiếng mở khóa */
    for (i = 0; i < 8; i++) (function (i) { AT(T_MEM + .15 + i * AVSP + .2, function (q) { boing(N5[(i + 1) % 5 + 1], q, .12); }); })(i);   /* linh vật hiện từng bạn */
    AT(T_DARK - .1, function (q) { whoosh(q, 1.3, 1800, 250, .07); });                                 /* màn hình tối dần */
    AT(T_DARK + .6, function (q) { bell(N5[3], q, 1.8, .2); bell(N5[5], q + .22, 2.2, .2); tone(130.8, q, 2.6, { v: .1, a: .5 }); });   /* "Bảo mật danh tính" */
    AT(T_DARK + 1.1, function (q) { sparkle(q, N5[4], .07); });
    AT(T_REVEAL, function (q) { whoosh(q, 1.2, 400, 2600, .06); });
    AT(T_CHIP, function (q) { sparkle(q, N5[3] * 1.5, .11); });                                        /* nút Radar hiện ra ở Trạm */
    AT(T_SOLO, function (q) { pop(N5[1], q, .17); lockClick(q + .08); });
    return c;
  }

  /* ===== người phát ===== */
  function calm() { try { return localStorage.getItem('kdrive_fx_low') === '1' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function mk(tag, css, id) { var e = document.createElement(tag); if (id) e.id = id; e.style.cssText = css; return e; }
  function play(done, opts) {
    opts = opts || {};
    /* Phim giới thiệu đã bỏ theo yêu cầu: giữ nguyên các việc phim lẽ ra làm khi xong (mở Radar, báo xong), chỉ không chiếu nữa. */
    try { if (!opts.replay && window.KDRadarChip && KDRadarChip.reveal) KDRadarChip.reveal(); } catch (e) {}
    try { if (!opts.replay) window.dispatchEvent(new Event('kd:radarchip')); } catch (e) {}
    try { if (done) done(); } catch (e) {}
    return;
    if (document.getElementById('kdrf')) return;
    function fin() { try { if (!opts.replay && window.KDRadarChip && KDRadarChip.reveal) KDRadarChip.reveal(); } catch (e) {} try { if (!opts.replay) window.dispatchEvent(new Event('kd:radarchip')); } catch (e) {} try { if (done) done(); } catch (e) {} }
    if (calm()) { fin(); return; }
    var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var root = mk('div', 'position:fixed;inset:0;z-index:9700;background:#04030c;overflow:hidden;transition:opacity 1.4s ease', 'kdrf');
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Giới thiệu Đồng đội Vũ Trụ');
    var cvS = mk('canvas', 'position:absolute;inset:0;width:100%;height:100%'), cvT = mk('canvas', 'width:100%;height:100%;display:block'), top = mk('div', 'position:fixed;inset:0;z-index:9710;pointer-events:none', 'kdrf-top');
    var flash = mk('div', 'position:absolute;inset:0;background:radial-gradient(circle at 50% 35%,rgba(255,236,190,.55),rgba(255,236,190,0) 65%);opacity:0;transition:opacity .6s ease;pointer-events:none');
    var blk = mk('div', 'position:absolute;inset:0;background:#04030c;opacity:0;transition:opacity 1.5s ease;pointer-events:none');
    var skip = mk('button', 'position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 56px);pointer-events:auto;height:32px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;font:700 13px ' + FONT + ';cursor:pointer');
    skip.type = 'button'; skip.textContent = 'Bỏ qua';
    [cvS, cvT].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
    root.appendChild(cvS); root.appendChild(flash); root.appendChild(blk);
    top.appendChild(cvT); try { if (!(window.kdSetupOn && window.kdSetupOn())) top.appendChild(skip); } catch (e) { top.appendChild(skip); }   /* cài đặt lần đầu: không có nút Bỏ qua */ document.body.appendChild(root); document.body.appendChild(top);
    var cS = cvS.getContext('2d'), cT = cvT.getContext('2d');
    loadAv(); var cues = mkCues(); audioInit();
    var started = false, dead = false, t = tOf(R0), R = R0, last = performance.now(), ev = {};
    G.cx = W / 2; G.cy = Math.min(H * .32, 233); G.R = Math.min(W * .92, H * .52, 400) / 2 * .8; G.core = G.R * .233;
    /* chờ phông Fraunces nạp xong (tối đa 1 giây) rồi mới chạy, để chữ không bị đổi phông giữa chừng */
    var go = function () { if (started || dead) return; started = true; last = performance.now(); requestAnimationFrame(loop); };
    try { Promise.all([document.fonts.load('300 40px KDFraunces'), document.fonts.load('400 40px KDFraunces')]).then(go, go); } catch (e) { go(); }
    setTimeout(go, 1000);
    /* chốt an toàn: nếu vì lý do gì phim không tự kết thúc thì gỡ lớp phủ và đi tiếp, không để app đứng */
    (function wd() { setTimeout(function () { if (dead) return; if (document.hidden) { wd(); return; } stop(); try { if (done) done(); } catch (e) {} }, (DUR - R0 + 14) * 1000); })();

    function stop() { dead = true; try { var A0 = AC; AC = null; MG = null; if (A0) setTimeout(function () { try { A0.close(); } catch (e) {} }, 3000); } catch (e) {} try { root.remove(); top.remove(); } catch (e) {} }
    /* Bỏ qua: tắt lớp Radar thật, nhảy tới đoạn mờ tối rồi về Trạm */
    skip.addEventListener('click', function () {
      if (t >= T_REVEAL - .2 || ev.skipped) return; ev.skipped = true; ev.god = true; R = Math.max(R, rOf(T_REVEAL - .4));
    });

    function loop(now) {
      if (dead) return;
      var dt = Math.min(.1, (now - last) / 1000); last = now; if (!document.hidden) R += dt; t = tOf(R);
      /* âm thanh theo thời gian */
      if (AC) for (var ci = 0; ci < cues.length; ci++) { var cu = cues[ci]; if (!cu.done && R >= cu.t) { cu.done = true; if (!(ev.skipped && cu.t < rOf(T_REVEAL) - 1.2) && R - cu.t < 1.5) { try { cu.fn(AC.currentTime + .01); } catch (e) {} } } }
      /* sự kiện theo thời gian */
      if (t >= T_GOD && !ev.god) { ev.god = true; flash.style.opacity = '1'; setTimeout(function () { flash.style.opacity = '0'; }, 500); }
      if (t >= T_DARK && !ev.dark) { ev.dark = true; blk.style.opacity = '1'; }
      if (t >= T_REVEAL && !ev.reveal) { ev.reveal = true; root.style.opacity = '0'; root.style.pointerEvents = 'none'; }   /* mờ rồi thì không được chặn chạm nữa */
      if (t >= T_CHIP && !ev.chip) { ev.chip = true; try { if (!opts.replay && window.KDRadarChip && KDRadarChip.reveal) KDRadarChip.reveal(); } catch (e) {} try { if (!opts.replay) window.dispatchEvent(new Event('kd:radarchip')); } catch (e) {} }
      try {   /* một khung vẽ lỗi không được làm phim đứng, vì lớp phủ toàn màn hình sẽ chặn mọi nút */
      cS.setTransform(dpr, 0, 0, dpr, 0, 0); scene(cS, W, H, t, R);
      cT.setTransform(1, 0, 0, 1, 0, 0); cT.clearRect(0, 0, cvT.width, cvT.height); cT.setTransform(dpr, 0, 0, dpr, 0, 0); overlay(cT, W, H, t, R);
      } catch (e) {}
      skip.style.opacity = t > T_REVEAL ? '0' : '1'; skip.style.pointerEvents = t > T_REVEAL ? 'none' : 'auto';
      if (t >= DUR) { stop(); try { if (done) done(); } catch (e) {} return; }
      requestAnimationFrame(loop);
    }
  }

  window.__RF = { loadAv: loadAv, R0: R0, tOf: tOf, rOf: rOf, DUR: DUR, scene: scene, overlay: overlay, G: G, T: { DARK: T_DARK, REVEAL: T_REVEAL, CHIP: T_CHIP }, seg: seg, eo: eo, DUR: DUR };
  window.KDRadarFilm = { DUR: DUR, play: play };
})();
