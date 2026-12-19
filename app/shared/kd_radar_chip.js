/* ===== kd_radar_chip.js: NÚT VÀO RADAR trên Trạm điều phối (nhẹ) =====
   Radar thật nằm ở radar.html (shared/kd_radar.js), KHÔNG nạp trong Trạm để Trạm không phải gánh hiệu ứng của Radar.
   Nút ở Trạm chỉ chuyển trang. Cờ DEMO dưới đây là công tắc duy nhất: TRƯỚC KHI PHÁT HÀNH đặt DEMO = false
   (khi đó nút chỉ hiện lúc đạt Vô Ngã, và Radar vẫn cần máy chủ thật). */
(function () {
  'use strict';
  if (window.KDRadarChip) return;
  var DEMO = false;   /* ĐÃ TẮT cho bản phát hành: nút Radar chỉ hiện khi đạt Vô Ngã, không có dòng chẩn đoán */
  window.KD_RADAR_DEMO = DEMO;
  var MODE = { A: ['#34d399', 'Đủ đồ'], B: ['#4aa3ff', 'Chỉ có đồng hồ'], C: ['#f6ad3b', 'Chỉ có cân'], D: ['#a99bd6', 'Chưa có thiết bị'] };
  var CSS = '.radar-chip.kdr-rise{animation:kdrRise 1.2s ease both}@keyframes kdrRise{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}' +
    '.radar-chip.locked .kdr-orb{filter:grayscale(.7) brightness(.85)}.radar-chip.locked .kdr-orb::before{opacity:.45}' +
    
    '.radar-chip{display:none;flex-direction:column;align-items:center;gap:5px;margin-left:auto;margin-right:2px;padding:0;border:0;background:none;color:#fff;font:700 13px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent;position:relative;flex:0 0 auto}' +
    '.radar-chip.show{display:flex}' +
    '.radar-chip .kdr-orb{position:relative;display:block;width:90px;height:90px;border-radius:50%;box-sizing:border-box;opacity:.92;transition:transform .15s;filter:drop-shadow(0 6px 12px rgba(20,12,60,.38))}' +
    '.radar-chip:active .kdr-orb{transform:scale(.95)}' +
    '.radar-chip .kdr-img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;-webkit-user-drag:none}' +
    '.radar-chip .kdr-orb::before{content:"";position:absolute;inset:16%;border-radius:50%;z-index:1;pointer-events:none;background:conic-gradient(from 0deg,rgba(110,240,255,0) 0deg,rgba(110,240,255,0) 250deg,rgba(110,240,255,.26) 330deg,rgba(215,252,255,.78) 360deg);animation:kdrBtnSw 3.6s linear infinite}' +
    '.radar-chip .kdr-bl{position:absolute;z-index:2;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff 0,var(--c) 45%,rgba(255,255,255,0) 72%);box-shadow:0 0 7px 2px var(--c);animation:kdrBlink var(--d) ease-in-out infinite;animation-delay:var(--w)}' +
    '.radar-chip .kdr-mchip{position:absolute;top:-3px;right:-4px;width:19px;height:19px;border-radius:50%;display:grid;place-items:center;font:800 11px/1 system-ui,sans-serif;color:#171039;border:2px solid #fff;box-shadow:0 2px 6px rgba(20,12,60,.35)}' +
    '.radar-chip .kdr-new{font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;line-height:1.3;padding:2px 8px;border-radius:999px;background:#ffe6a8;color:#2a1d45;box-shadow:0 2px 8px rgba(20,12,60,.25)}' +
    '.radar-chip.live .kdr-orb{opacity:1;animation:kdrGlow 2.4s ease-in-out infinite}' +
    '@keyframes kdrBtnSw{to{transform:rotate(360deg)}}' +
    '@keyframes kdrGlow{50%{box-shadow:0 0 0 5px rgba(255,213,74,.16),0 0 20px rgba(255,213,74,.4)}}' +
    '@media (prefers-reduced-motion:reduce){.radar-chip .kdr-orb::before{animation:none;transform:rotate(40deg)}.radar-chip .kdr-bl{animation:none;opacity:.9}.radar-chip.live .kdr-orb{animation:none}}' +
    '@media (max-height:740px){.radar-chip .kdr-orb{width:76px;height:76px}}';

  /* ===== CỔNG THẾ GIỚI: thay đĩa kim loại. Chỉ dùng transform và opacity; ảnh nạp một lần ===== */
  var PCSS = '.companion .comp-side{z-index:7}' +
    '.radar-chip .kdr-portal{position:relative;display:block;width:150px;height:134px;flex:none;-webkit-tap-highlight-color:transparent}' +
    '.radar-chip:active .kdr-portal{scale:.97}' +
    /* khung 741x777 đứng yên, thu bằng scale cho rộng khoảng 92% màn; tâm xoay trùng tâm lỗ đen */
    /* RADAR MỚI: mặt đồng hồ radar 3D đứng yên, hiệu ứng nằm trong kính: sóng toả ra từ điểm trắng (tọa độ đồng đội), chấm xanh nhấp nháy, mục tiêu xanh lục đập nhịp */
    '.kdr-portal .r-st{position:absolute;left:50%;top:50%;width:104px;height:104px;margin:-52px 0 0 -52px;transform:translate(var(--dx,0px),var(--dy,0px))}' +
    '.kdr-portal .rd-img{position:absolute;inset:0;width:100%;height:100%;max-width:none;display:block;pointer-events:none;-webkit-user-drag:none;filter:drop-shadow(0 5px 9px rgba(20,12,60,.45))}' +
    '.kdr-portal .rd-fx{position:absolute;inset:0;pointer-events:none;clip-path:circle(35.5% at 49.05% 49.05%)}' +
    /* kim quét: chùm sáng xoay quanh tâm kính như kim đồng hồ, 3 giây một vòng; các chấm */
    '.kdr-portal .rd-sw{position:absolute;inset:0;transform-origin:49.05% 49.05%;background:conic-gradient(from 0deg at 49.05% 49.05%,rgba(110,255,230,0) 0deg,rgba(110,255,230,0) 250deg,rgba(110,255,230,.16) 300deg,rgba(130,255,232,.5) 352deg,rgba(235,255,252,.95) 359deg,rgba(235,255,252,0) 360deg);animation:kdrSw 3s linear infinite}' +
    '.kdr-portal .r-badge{position:absolute;left:50%;margin-left:-16px;top:-12px;width:32px;height:32px;max-width:none;display:block;pointer-events:none;-webkit-user-drag:none}' +
    '.kdr-portal .r-hit{position:absolute;inset:-6px;z-index:5;pointer-events:auto;cursor:pointer;border-radius:50%}' +
    '.radar-chip.show{pointer-events:none}' +
    '.radar-chip.kdr-pause .kdr-portal *,.radar-chip.kdr-mod .kdr-portal *{animation-play-state:paused!important}' +
    '@keyframes kdrSw{to{transform:rotate(360deg)}}' +
    '@media (max-height:740px){.radar-chip .kdr-portal{width:126px;height:112px}}' +
    '';
  CSS += PCSS;
  function $(id) { return document.getElementById(id); }
  /* tạm dừng hoạt ảnh khi app bị ẩn hoặc nút ra khỏi màn hình */
  function watch(b) {
    var hid = false, off = false;
    function up() { b.classList.toggle('kdr-pause', hid || off); var P = b.__kdpP; if (P) { if (hid || off) P.stop(); else P.start(); } }
    document.addEventListener('visibilitychange', function () { hid = document.hidden; up(); });
    try { new IntersectionObserver(function (es) { off = !es[es.length - 1].isIntersecting; up(); }).observe(b); } catch (e) {}
  }
  function injectCss() { if ($('kdr-entry-css')) return; var st = document.createElement('style'); st.id = 'kdr-entry-css'; st.textContent = CSS; document.head.appendChild(st); }
  /* Radar Vũ Trụ mở cho mọi người; gửi lời chào và vào Trạm bạn bè mới cần gói hội viên */
  function isMember() { try { var t = window.KD && KD.tier && KD.tier(); return !!(t && t.id !== 't0' && t.active); } catch (e) { return false; } }
  /* nút hiện ngay khi người chơi đã chọn công ty; lần đầu chạm vào có bảng giới thiệu */
  function chosen() { try { return !!localStorage.getItem('kdrive_workplace'); } catch (e) { return false; } }
  function introSeen() { try { return localStorage.getItem('kd_radar_intro') === '1'; } catch (e) { return true; } }
  var IC = {
    mask: '<path d="M4 6c5 3 11 3 16 0v6c0 4-3.5 7-8 8-4.5-1-8-4-8-8z"/><circle cx="9" cy="11" r="1.2"/><circle cx="15" cy="11" r="1.2"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.8-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14.2c2.5 0 4.5 1.9 4.5 4.8"/>'
  };
  var PIC = { mask: 'radar_an_danh', lock: 'radar_an_toan', users: 'radar_cung_nhip' };   /* ba icon dễ thương của bảng giới thiệu Đồng đội Vũ Trụ */
  function tile(ic, col, bg, t, d) {
    return '<div style="display:flex;gap:12px;align-items:center;background:rgba(255,255,255,.07);border-radius:14px;padding:9px 12px 9px 9px"><img src="assets/ui2/' + PIC[ic] + '.webp" alt="" width="48" height="48" style="width:48px;height:48px;border-radius:13px;flex:none;display:block"><span><b style="display:block;font-size:14px;font-weight:700">' + t + '</b><span style="display:block;font-size:12.5px;color:#cfc8f5;line-height:1.4;text-wrap:pretty">' + d + '</span></span></div>';
  }
  function intro(go, member) {
    if ($('kdr-intro')) return;
    var ov = document.createElement('div'); ov.id = 'kdr-intro';
    ov.style.cssText = 'position:fixed;inset:0;z-index:9400;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.74);font-family:"Be Vietnam Pro",system-ui,sans-serif';
    ov.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Đồng đội Vũ Trụ" style="width:min(100%,360px);max-height:92vh;overflow-y:auto;background:#140f33;border:1px solid rgba(150,255,214,.35);border-radius:22px;padding:18px 16px 16px;color:#fff;box-shadow:0 20px 60px rgba(0,0,0,.6)">' +
      '<div style="display:flex;justify-content:center;margin:2px 0 10px"><svg width="80" height="80" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#0d2a2a" stroke="rgba(150,255,214,.55)" stroke-width="1.2"/><g fill="none" stroke="rgba(150,255,214,.4)" stroke-width="1"><circle cx="32" cy="32" r="19"/><circle cx="32" cy="32" r="9"/><path d="M32 3v58M3 32h58" stroke="rgba(150,255,214,.22)"/></g><path d="M32 32L52 20A24 24 0 0 0 32 8z" fill="rgba(150,255,214,.28)"/><circle cx="44" cy="40" r="2.4" fill="#7dffd0"/><circle cx="22" cy="24" r="2" fill="#7dffd0" opacity=".7"/><circle cx="26" cy="45" r="1.8" fill="#ffd45a"/></svg></div>' +
      '<div style="text-align:center;font-size:19px;font-weight:700;letter-spacing:.02em">Đồng đội Vũ Trụ</div>' +
      '<div style="text-align:center;font-size:13.5px;color:#cfc8f5;margin:6px auto 14px;max-width:270px;line-height:1.45;text-wrap:balance">Tìm đồng đội cùng nhịp, hoàn toàn ẩn danh.</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px">' +
      tile('mask', '#7dffd0', 'rgba(150,255,214,.16)', 'Ẩn danh', 'Chỉ hiện biệt danh và bạn đồng hành.') +
      tile('lock', '#cdbfff', 'rgba(185,166,255,.2)', 'An toàn', 'Dữ liệu cơ thể ở lại trên máy bạn.') +
      tile('users', '#ffd45a', 'rgba(255,212,90,.18)', 'Cùng nhịp', 'Gặp người cùng rèn kỷ luật.') +
      '</div><button type="button" id="kdr-go" style="display:block;width:100%;margin-top:14px;border:0;border-radius:14px;background:#FFC83A;color:#3a2200;font:700 15px \'Be Vietnam Pro\',system-ui,sans-serif;padding:12px;cursor:pointer">' + (member ? 'Mở Đồng đội' : 'Mở khóa Đồng đội') + '</button>' +
      '<button type="button" id="kdr-later" style="display:block;width:100%;margin-top:6px;border:0;background:none;color:#cfc8f5;font:500 13px \'Be Vietnam Pro\',system-ui,sans-serif;padding:10px;cursor:pointer">Để sau</button></div>';
    document.body.appendChild(ov);
    function close() { ov.remove(); }
    ov.addEventListener('click', function (e) { if (e.target === ov) (window.kdNudge||function(o){try{var c=o.firstElementChild;c&&c.animate&&c.animate([{translate:'0 0'},{translate:'-8px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:280,easing:'ease-out'})}catch(e){}})(ov); });
    $('kdr-later').onclick = close;
    $('kdr-go').onclick = function () { try { localStorage.setItem('kd_radar_intro', '1'); } catch (e) {} close(); go(); };
  }
  function radarNight() { try { return !!(window.KDClock && KDClock.asleep()); } catch (e) { return false; } }   /* Radar mở mọi giờ; chỉ khi nhân vật đang ngủ thì phải đánh thức trước */
  function open() {
    try { if (window.KDSfx) KDSfx.play('tap'); } catch (e) {}
    /* chưa đạt Vô Ngã lần nào: nút ở trạng thái khóa, chạm vào để xem lại phim giới thiệu Radar */
    /* chưa đạt Vô Ngã hôm nay: vào màn Radar khóa (nền Radar thật chạy mô phỏng, bảng hologram chặn). 0 đến 5 giờ sáng vẫn xem phim như cũ. */
    if (GATED && !radarNight()) { window.location.href = 'radar.html?lock=1'; return; }
    if (GATED && window.KDRadarFilm) { KDRadarFilm.play(null, { replay: true }); return; }
    if (!introSeen()) { intro(go, true); return; }
    go();
  }
  function go() {
    window.location.href = 'radar.html';
  }
  /* state: trạng thái bạn đồng hành; trust: 'device' | 'self'; mode: 'A'..'D' */
  var LAST = null, GATED = false, FKEY = 'kd_radarfilm_seen';
  function filmSeen() { try { return localStorage.getItem(FKEY) === '1'; } catch (e) { return false; } }
  /* phim giới thiệu vừa chiếu xong: lưu cờ, cho nút Radar hiện dần (đang khóa nếu chưa đạt Vô Ngã) */
  function pending() { try { return localStorage.getItem('kd_radar_pending') === '1'; } catch (e) { return false; } }
  function reveal() {
    var was = pending();
    try { localStorage.setItem(FKEY, '1'); localStorage.removeItem('kd_radar_pending'); } catch (e) {}
    if (was) { try { if (window.KDSfx) KDSfx.play('sparkle', 'a'); } catch (e) {} }   /* Radar mới mọc ra: tiếng tinh */
    var b = $('radar-chip'); if (b) { b.classList.add('kdr-rise'); setTimeout(function () { b.classList.remove('kdr-rise'); }, 1400); }
    if (LAST) syncEntry(LAST[0], LAST[1], LAST[2]); else syncEntry('', 'self', 'A');
  }
  /* ===== VẾT RÁCH VŨ TRỤ: canvas sao nhấp nháy + món bị hút vào tâm lỗ đen. Cả khung đứng yên ===== */
  var RIFT_K = .162, RIFT_CX = 272 / 360, RIFT_DY = -39;   /* vết rách nhỏ 120x126 dp (khung 360 dp): scale 0,162; tâm cách mép trái 272/360 bề ngang, và cao hơn tâm nút Radar 39 dp (tức 378 dp từ trên ở màn 360x800) */
  var RW = 741, RH = 777, RCX = 371, RCY = 383, RNAMES = ['phi_hanh_gia', 've_tinh', 'ten_lua'];
  function rR(a, b) { return a + Math.random() * (b - a); }
  /* vùng bấm = lòng vết rách + viền gần nó (bao lồi của mặt nạ, nở thêm một chút) */
  var HULL = null, HULLP = '';
  function buildHull(done) {
    if (HULL || HULLP === 'x') return; HULLP = 'x';
    var im = new Image(); im.onload = function () {
      try {
        var w = 185, h = 194, c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
        var d = x.getImageData(0, 0, w, h).data, pts = [], i, j, sx = 0, sy = 0;
        for (j = 0; j < h; j++) for (i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 40) { pts.push([i * RW / w, j * RH / h]); sx += i * RW / w; sy += j * RH / h; }
        if (pts.length < 20) return; var cx = sx / pts.length, cy = sy / pts.length;
        pts.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
        function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
        var lo = [], up = [], p;
        for (i = 0; i < pts.length; i++) { p = pts[i]; while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
        for (i = pts.length - 1; i >= 0; i--) { p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
        up.pop(); lo.pop(); HULL = lo.concat(up); HULL.c = [cx, cy]; HULLP = 'ok';
      } catch (e) { HULL = null; HULLP = ''; }
      done && done();
    }; im.onerror = function () { HULLP = ''; }; im.src = 'assets_rach/rach_mask.png';
  }
  function inPoly(poly, x, y) { var r = false, n = poly.length, i, j = n - 1; for (i = 0; i < n; j = i++) { if ((poly[i][1] > y) !== (poly[j][1] > y) && x < (poly[j][0] - poly[i][0]) * (y - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) r = !r; } return r; }
  function hitsRect(poly, rc) {
    var x, y, i, n = poly.length;
    for (y = rc.top; y <= rc.bottom; y += 6) for (x = rc.left; x <= rc.right; x += 6) if (inPoly(poly, x, y)) return true;
    for (i = 0; i < n; i++) { var a = poly[i], b = poly[(i + 1) % n], L = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)), t; for (t = 0; t <= L; t++) { x = a[0] + (b[0] - a[0]) * t / L; y = a[1] + (b[1] - a[1]) * t / L; if (x >= rc.left && x <= rc.right && y >= rc.top && y <= rc.bottom) return true; } }
    return false;
  }
  function avoidRects() {
    var out = [], ids = ['.comp-side', '.comp-tab', '.comp-bubble'], i; for (i = 0; i < ids.length; i++) { var el = document.querySelector('.companion ' + ids[i]); if (!el) continue; var cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue; var r = el.getBoundingClientRect(); if (r.width > 0) out.push({ left: r.left - 6, right: r.right + 6, top: r.top - 6, bottom: r.bottom + 6 }); }
    return out;
  }
  function hullClip(k) {   /* bao lồi của vết rách, nở thêm khoảng 10 dp để dễ bấm */
    var f = 1 + (10 / k) / 300, c = HULL.c;
    return 'polygon(' + HULL.map(function (q) { return (c[0] + (q[0] - c[0]) * f).toFixed(0) + 'px ' + (c[1] + (q[1] - c[1]) * f).toFixed(0) + 'px'; }).join(',') + ')';
  }
  function riftFit(b) {
    try {
      var st = b.querySelector('.r-st'), box = b.querySelector('.kdr-portal'); if (!st || !box) return;
      var vw = window.innerWidth || 360, k = RIFT_K * Math.min(vw, 430) / 360; st.style.setProperty('--k', k.toFixed(3));
      var r = box.getBoundingClientRect(); if (!(r.width > 0)) return;
      var ccx = r.left + r.width / 2, ccy = r.top + r.height / 2;
      var av = document.getElementById('comp-avatar'), ar = av && av.getBoundingClientRect(); st.style.setProperty('--dx', Math.round(((ar && ar.width > 0) ? vw - (ar.left + ar.width / 2) : vw * RIFT_CX) - ccx) + 'px');   /* Radar đối xứng với nhân vật: tâm Radar cách mép phải bằng tâm nhân vật cách mép trái */
      var dy = (ar && ar.height > 0) ? (ar.top + ar.height / 2 - ccy) : RIFT_DY * Math.min(vw, 430) / 360; st.style.setProperty('--dy', Math.round(dy) + 'px');   /* tâm Radar ngang tâm bạn nhân vật */
    } catch (e) {}
  }
  function mountRift(b, low) {
    if (b.__kdpP) return;
    var cv = b.querySelector('.r-cv'); if (!cv) return;
    var cx = cv.getContext && cv.getContext('2d'); if (!cx) return;
    var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) {}
    var stars = [], i; for (i = 0; i < 70; i++) stars.push({ x: rR(0, RW), y: rR(0, RH), r: rR(3, 6.5), p: rR(0, 6), s: rR(.8, 2.2) });
    var imgs = {}, ok = 0; RNAMES.forEach(function (n) { var im = new Image(); im.onload = function () { ok++; if (reduce) setTimeout(still, 50); }; im.src = 'assets_rach/' + n + '.webp'; imgs[n] = im; });
    var list = [], last = '', nextAt = 1, tt = 0, prev = 0, raf = 0, timer = 0, run = false, gap = low ? 33 : 0, acc = 0, nAcc = 0, lastDraw = 0;
    function spawn() {
      var pool = RNAMES.filter(function (n) { return n !== last; }), n = pool[Math.floor(Math.random() * pool.length)]; last = n;
      var im = imgs[n], ar = im.height / im.width, w = rR(.12, .17) * RW;   /* món rộng 12 đến 17% bề ngang vết rách khi ở xa */
      list.push({ im: im, w: w, h: w * ar, a0: rR(0, 6.283), r0: rR(230, 340), turns: rR(1.1, 1.8) * (Math.random() < .5 ? 1 : -1), dur: rR(16, 24), t0: null, rot: rR(-.4, .4), spin: rR(-.7, .7) });
    }
    function draw(t) {
      cx.clearRect(0, 0, RW, RH);
      for (var j = 0; j < stars.length; j++) { var s = stars[j]; cx.globalAlpha = reduce ? .7 : .25 + .75 * Math.abs(Math.sin(t * s.s + s.p)); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 7); cx.fill(); }
      cx.globalAlpha = 1;
      for (var q = list.length - 1; q >= 0; q--) {
        var o = list[q]; if (o.t0 === null) o.t0 = t; var u = (t - o.t0) / o.dur; if (u > 1) { list.splice(q, 1); continue; }
        var e = Math.pow(u, 1.7), r = o.r0 * (1 - e), an = o.a0 + o.turns * 6.283 * e, x = RCX + Math.cos(an) * r, y = RCY + Math.sin(an) * r * .82,
          al = Math.min(1, u * 6) * Math.min(1, (1 - u) * 5), sc = Math.max(.04, 1 - e * .96);
        cx.save(); cx.globalAlpha = al; cx.translate(x, y); cx.rotate(o.rot + o.spin * e * 6); cx.drawImage(o.im, -o.w * sc / 2, -o.h * sc / 2, o.w * sc, o.h * sc); cx.restore();
      }
    }
    function gate() { return !document.hidden && !b.classList.contains('kdr-pause') && !b.classList.contains('kdr-mod'); }
    function still() { if (!reduce || ok < 3) return; list = []; spawn(); list[0].t0 = 0; tt = list[0].dur * .6; draw(tt); }   /* giảm chuyển động: một khung tĩnh, có một món đang gần tâm */
    function tick(now) {
      raf = 0; if (!run) return;
      if (!gate()) { timer = setTimeout(function () { timer = 0; if (run && !raf) raf = requestAnimationFrame(tick); }, 400); prev = 0; return; }
      raf = requestAnimationFrame(tick);
      if (gap && now - lastDraw < gap - 4) return;
      var dt = prev ? Math.min(.1, (now - prev) / 1000) : 0; if (prev && !gap) { acc += now - prev; if (++nAcc >= 90) { if (acc / nAcc > 26) { gap = 33; } acc = 0; nAcc = 0; } }   /* máy tụt khung: tự hạ canvas xuống 30 khung/giây */
      prev = now; lastDraw = now; tt += dt;
      if (tt > nextAt && list.length < 2 && ok >= 3) { spawn(); nextAt = tt + rR(5, 9); }
      draw(tt);
    }
    var P = {
      start: function () { if (reduce) { still(); return; } if (run) return; run = true; prev = 0; if (!raf && !timer) raf = requestAnimationFrame(tick); },
      stop: function () { run = false; if (raf) cancelAnimationFrame(raf); raf = 0; if (timer) clearTimeout(timer); timer = 0; },
      gap: function () { return gap; },
      peek: function () { return list.map(function (o) { return o.t0 === null ? 0 : (tt - o.t0) / o.dur; }); }
    };
    b.__kdpP = P; P.start();
    try { var root = document.documentElement; new MutationObserver(function () { var m = root.classList.contains('kdfx-modal'); b.classList.toggle('kdr-mod', m); }).observe(root, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  }
  function syncEntry(state, trust, mode) {
    var b = $('radar-chip'); if (!b) return;
    LAST = [state, trust, mode];
    var m = MODE[mode] ? mode : 'A';
    var live = state === 'mushin' || state === 'done_self';
    /* Radar chỉ mở sau ngày Vô Ngã đầu tiên (hôm nay đạt, hoặc đã từng đạt). Chưa đạt lần nào thì ẩn, kể cả bản thử. */
    var ever = false; try { var ms = window.KDriveCore && KDriveCore.mushinStats && KDriveCore.mushinStats(); ever = !!(ms && ((ms.shopTotal || ms.total) > 0)); } catch (e) {}
    GATED = false;   /* Radar mở cho mọi người, không còn điều kiện Vô Ngã, giờ ngủ hay phim giới thiệu. Kết bạn và nhắn tin mới cần gói. */
    void live;

    b.classList.toggle('show', true);   /* Radar hiện ngay từ đầu; chưa đạt Vô Ngã hôm nay thì ở trạng thái khóa, chạm vào xem phim giới thiệu */   /* lần Vô Ngã đầu: Radar chờ xem xong phim mới mọc ra */
    b.classList.toggle('live', live);
    if (b.__kdp) riftFit(b);
    var A = 'assets/radar_portal/', L = 'abcd'.charAt('ABCD'.indexOf(m));
    if (!b.__kdp) {   /* dựng một lần: tránh nạp lại ảnh và khởi động lại hoạt ảnh */
      b.__kdp = 1;
      var im = function (c, f) { return '<img class="' + c + '" src="' + A + f + '.webp" alt="" draggable="false" decoding="async">'; };
      b.innerHTML = '<span class="kdr-portal" aria-hidden="true"><span class="r-st"><img class="rd-img" src="assets_radar/radar_chip.webp" alt="" draggable="false" decoding="async"><span class="rd-fx"><i class="rd-sw"></i></span>' + im('r-badge', 'huy-hieu-' + L) + '<i class="r-hit"></i></span></span>' + (DEMO ? '<b class="kdr-new">Mới</b>' : '');
      var low = false; try { low = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 4) <= 2; b.classList.toggle('kdr-low', low); } catch (e) {}
      riftFit(b); setTimeout(function () { riftFit(b); }, 400); setTimeout(function () { riftFit(b); }, 1600);
      watch(b);
      try { window.addEventListener('resize', function () { riftFit(b); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { riftFit(b); }); } catch (e) {}
    }
    var bg = b.querySelector('.r-badge'), bs = A + 'huy-hieu-' + L + '.webp';
    if (bg && bg.getAttribute('src') !== bs) bg.setAttribute('src', bs);
    b.classList.toggle('locked', GATED);   /* hôm nay chưa đạt Vô Ngã thì khóa; đạt rồi thì mở, người chưa là hội viên chạm vào sẽ thấy thẻ mời gói tháng */
    if (GATED) { var nw = b.querySelector('.kdr-new'); if (nw) nw.innerHTML = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1px;margin-right:3px"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Mở khóa'; }
    b.setAttribute('aria-label', (DEMO ? 'Mở Đồng đội Vũ Trụ, bản thử nghiệm mới' : 'Mở Đồng đội Vũ Trụ') + ', chế độ ' + m); b.title = 'Đồng đội Vũ Trụ';
  }
  injectCss();
  window.KDRadarChip = { isMember: isMember, open: open, syncEntry: syncEntry, reveal: reveal, filmSeen: filmSeen, demo: DEMO };
})();
