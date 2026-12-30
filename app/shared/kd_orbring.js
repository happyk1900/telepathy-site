/* VÒNG TIẾN ĐỘ MẢNH quanh quả cầu (chép từ mau_bay_dau_index.html của Bên B: đoạn "var NT=6" đến "render(pcur);").
   Chỉ đổi: dữ liệu lấy từ KDDaily.stats (NT = số việc hôm nay, cung = xong/tổng), tâm/bán kính đo theo quả cầu thật,
   bỏ thanh trượt demo. Chạm vòng = chạm quả cầu. Không có việc: ẩn vòng và sao. */
(function () {
  'use strict';
  var SV = 'http://www.w3.org/2000/svg', rm = false;
  try { rm = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) {}
  var NT = 0, dn = 0, pcur = 0, CX = 0, CY = 0, R = 0, CIRC = 0, tw = 0, built = '';
  var allDone = false, lastAuto = null, rg = null, gl, arc, nodes = [], sg, hit, lastDone = -1, lastNT = -1;
  function E(n, a, p) { var e = document.createElementNS(SV, n); for (var k in a) e.setAttribute(k, a[k]); (p || rg).appendChild(e); return e; }
  function orbEl() { return document.getElementById('sync-orb-btn'); }
  function ensureStyle() {
    if (document.getElementById('kd-orbring-css')) return;
    var st = document.createElement('style'); st.id = 'kd-orbring-css';
    st.textContent = '.orb-prog{position:absolute;left:50%;top:50%;overflow:visible;pointer-events:none;z-index:2}.orb-prog[hidden]{display:none}.orb-prog .hit{pointer-events:stroke;cursor:pointer}' +
      '.spk{transform-box:fill-box;transform-origin:center;animation:spk 2.6s ease-in-out infinite}@keyframes spk{0%,100%{transform:scale(.92) rotate(-6deg)}50%{transform:scale(1.08) rotate(6deg)}}@media(prefers-reduced-motion:reduce){.spk{animation:none}}' +
      '.orb-leds,.orb-notify-badge,#orb-notify-badge{display:none!important}';
    document.head.appendChild(st);
  }
  /* đặt tâm vòng đúng tâm quả cầu thật (đo lại mỗi lần, không dựa vào 50%/50% của khung) */
  function place() {
    try {
      var o = orbEl(), w = document.querySelector('.orb-wrapper'); if (!o || !w || !rg || !o.offsetWidth) return;
      var half = parseFloat(rg.getAttribute('width')) / 2; if (!half) return;
      /* luôn đo theo khung hình thật (tính cả transform, cuộn trang, đổi cỡ); chỉ ghi khi lệch quá 0,4px để không giật */
      var a = o.getBoundingClientRect(), b = w.getBoundingClientRect(), k = b.width ? w.offsetWidth / b.width : 1;
      var cx = (a.left + a.width / 2 - b.left) * k, cy = (a.top + a.height / 2 - b.top) * k;
      if (!isFinite(cx) || !isFinite(cy)) return;
      var ox = parseFloat(rg.style.left), oy = parseFloat(rg.style.top);
      if (ox === ox && oy === oy && Math.abs(ox - cx) < 0.4 && Math.abs(oy - cy) < 0.4) return;
      rg.style.left = cx + 'px'; rg.style.top = cy + 'px'; rg.style.marginLeft = -half + 'px'; rg.style.marginTop = -half + 'px';
    } catch (e) {}
  }
  function build(nt, r) {
    var key = nt + '/' + r; if (built === key) return; built = key;
    NT = nt; R = r; CIRC = 2 * Math.PI * R;
    var half = Math.ceil(R + 18), wrap = document.querySelector('.orb-wrapper'); if (!wrap) return;
    if (!rg) { rg = document.createElementNS(SV, 'svg'); rg.setAttribute('class', 'orb-prog'); rg.setAttribute('aria-hidden', 'true'); rg.setAttribute('hidden', ''); wrap.appendChild(rg); }
    rg.setAttribute('width', half * 2); rg.setAttribute('height', half * 2); rg.setAttribute('viewBox', '0 0 ' + half * 2 + ' ' + half * 2);
    rg.style.marginLeft = -half + 'px'; rg.style.marginTop = -half + 'px';
    place();
    CX = half; CY = half;
    rg.innerHTML = '<defs><filter id="fSoft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
      '<linearGradient id="gArc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#ffe28a"/></linearGradient>' +
      '<radialGradient id="gStar" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#fff6c8"/><stop offset=".6" stop-color="#ffc94a"/><stop offset="1" stop-color="#f09a26"/></radialGradient></defs>';
    /* vùng chạm vô hình: chạm vòng = chạm quả cầu */
    hit = E('circle', { cx: CX, cy: CY, r: R, fill: 'none', stroke: 'transparent', 'stroke-width': 22, 'class': 'hit' });
    hit.onclick = function () { try { if (typeof onOrbTap === 'function') onOrbTap(); } catch (e) {} };
    /* đường ray mảnh */
    E('circle', { cx: CX, cy: CY, r: R, fill: 'none', stroke: 'rgba(255,255,255,.45)', 'stroke-width': 1.6 });
    /* cung tiến độ mảnh */
    gl = E('circle', { cx: CX, cy: CY, r: R, fill: 'none', stroke: 'rgba(255,170,60,.55)', 'stroke-width': 6, 'stroke-linecap': 'round', transform: 'rotate(-90 ' + CX + ' ' + CY + ')', filter: 'url(#fSoft)' });
    arc = E('circle', { cx: CX, cy: CY, r: R, fill: 'none', stroke: 'url(#gArc)', 'stroke-width': 3.2, 'stroke-linecap': 'round', transform: 'rotate(-90 ' + CX + ' ' + CY + ')' });
    [gl, arc].forEach(function (c) { c.setAttribute('stroke-dasharray', CIRC); });
    /* các mốc: chấm nhỏ */
    nodes = []; for (var k = 1; k <= NT; k++) { var an = -Math.PI / 2 + k / NT * 6.2832; nodes.push(E('circle', { cx: CX + Math.cos(an) * R, cy: CY + Math.sin(an) * R, r: 3.4 })); }
    /* ngôi sao nhỏ ở đầu cung */
    var STAR = 'M0,-9 L2.6,-3 L9,-2.8 L4,1.4 L5.7,8 L0,4.4 L-5.7,8 L-4,1.4 L-9,-2.8 L-2.6,-3 Z';
    sg = E('g', {}); E('circle', { r: 11, fill: 'rgba(255,200,80,.5)', filter: 'url(#fSoft)' }, sg);
    var sh = E('g', { 'class': 'spk' }, sg); E('path', { d: STAR, fill: 'url(#gStar)', stroke: '#fff', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, sh);
    render(pcur);
  }
  function render(p) {
    if (!arc) return; var vis = p > 0.004;
    [gl, arc].forEach(function (c) { c.style.strokeDashoffset = CIRC * (1 - p); c.style.opacity = vis ? 1 : 0; });
    var e = -Math.PI / 2 + p * 6.2832; sg.setAttribute('transform', 'translate(' + (CX + Math.cos(e) * R).toFixed(1) + ',' + (CY + Math.sin(e) * R).toFixed(1) + ')'); sg.style.opacity = vis ? 1 : 0;
    var nd = Math.floor(p * NT + 0.001);
    nodes.forEach(function (n, i) { if (i + 1 <= nd) { n.setAttribute('fill', '#ffd66b'); n.setAttribute('stroke', '#fff'); n.setAttribute('stroke-width', 1); } else { n.setAttribute('fill', 'rgba(255,255,255,.25)'); n.setAttribute('stroke', 'rgba(255,255,255,.7)'); n.setAttribute('stroke-width', 1); } });
  }
  function go(to, instant) {
    var from = pcur, t0 = performance.now(), D = Math.abs(to - from) * 1400 + 300; cancelAnimationFrame(tw);
    if (rm || instant || from === to) { pcur = to; render(pcur); return; }
    (function step(now) { var u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 3); pcur = from + (to - from) * e; render(pcur); if (u < 1) tw = requestAnimationFrame(step); })(t0);
  }
  function night() { try { if (window.KDClock && KDClock.asleep) return !!KDClock.asleep(); } catch (e) {} return new Date().getHours() < 5; }   /* ngủ theo giờ cài đặt của người chơi; chỉ khi chưa có đồng hồ này mới dùng 0h-5h */
  function pod() { var b = document.getElementById('ins-chip'); return b && b.__pod; }
  /* đủ việc hôm nay: ngôi sao trong phi thuyền đội vương miện và giữ nguyên đến hết ngày (không bị các lần bay đổi mặt); window.__kdAllDone() cho kd_pod.js, kd_profile.js, kd_kiss.js đọc */
  window.__kdAllDone = function () { return allDone && !night(); };
  function setAll(v) { if (allDone === v) return; allDone = v; try { var pd = pod(); if (pd && pd.refresh) pd.refresh(); } catch (e) {} }
  /* xong việc: ngôi sao nhảy ra tặng nụ hôn (nạp kd_kiss.js khi cần; tự bỏ nếu đêm, có bảng phủ, hoặc không ở màn hình chính) */
  function kiss() { if (window.KDKiss) { KDKiss.play(); return; } if (kiss.ld) return; kiss.ld = 1; var sc = document.createElement('script'); sc.src = 'shared/kd_kiss.js'; sc.onload = function () { kiss.ld = 0; try { KDKiss.play(); } catch (e) {} }; sc.onerror = function () { kiss.ld = 0; }; document.head.appendChild(sc); }
  function refresh(auto) {
    try {
      ensureStyle();
      var orb = orbEl(), s = null;
      if (window.KDDaily && KDDaily.hasLevel && KDDaily.hasLevel()) s = KDDaily.stats(auto);
      if (!orb || !s || !s.total) { if (rg) rg.setAttribute('hidden', ''); lastNT = -1; lastDone = -1; setAll(false); return; }
      var r = Math.round(orb.offsetWidth / 2 * 1.13);
      if (!orb.offsetWidth) return;
      place();
      build(s.total, r); if (!rg) return; rg.removeAttribute('hidden');
      var old = lastDone; dn = s.done; lastNT = s.total; lastAuto = auto;
      go(dn / NT, night()); setAll(dn >= NT && NT > 0);
      if (old >= 0 && dn > old && !night()) { var pd = pod(); try { if (pd) { if (dn === NT) pd.react('all'); else pd.react('task'); } kiss(); } catch (e) {} }
      lastDone = dn;
    } catch (e) { try { window.kdErr && kdErr(e); } catch (x) {} }
  }
  window.KDOrbRing = { refresh: refresh };
  ['kd-daily', 'kd-level', 'visibilitychange'].forEach(function (n) { (n === 'visibilitychange' ? document : window).addEventListener(n, function () { if (lastAuto && !document.hidden) setTimeout(function () { refresh(lastAuto); }, 60); }); });
  ensureStyle();
  /* máy khác nhau (Note 20...) bố cục chốt trễ: đo lại khi đổi cỡ, xoay, tải xong, nạp font, và vài nhịp đầu */
  ['resize', 'orientationchange', 'pageshow', 'load'].forEach(function (n) { window.addEventListener(n, function () { place(); setTimeout(place, 250); }); });
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(); }); } catch (e) {}
  try { var ro = new ResizeObserver(function () { place(); }), t0 = setInterval(function () { var o = orbEl(), w = document.querySelector('.orb-wrapper'); if (o && w) { ro.observe(o); ro.observe(w); clearInterval(t0); } }, 300); setTimeout(function () { clearInterval(t0); }, 15000); } catch (e) {}
  [400, 1200, 2500, 5000].forEach(function (ms) { setTimeout(place, ms); });
  /* máy bố cục chốt trễ hoặc đổi sau khi mở (Note 20): đo lại đều đặn, nhẹ vì chỉ ghi khi có lệch */
  setInterval(function () { if (!document.hidden) place(); }, 700);
})();
