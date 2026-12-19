/* KDGodFx: hiệu ứng riêng của 3 cõi Hộ Vệ ở Tầng 1 (Trạm điều phối)
   1) Quả cầu năng lượng riêng: Tầm Long (Thủy Nguyệt), Thủ Hộ (Tinh Thể Khiên), Long Vương (Nhật Hoa Thiên Văn)
   2) Hiệu ứng thời tiết dị tượng: hạt, sương, mây, tia chớp (canvas + lớp CSS) gắn vào #kd-scene
   Chỉ chạy khi html[data-gform] là một trong ba vị. Tự dọn khi đổi bạn đồng hành. Tôn trọng prefers-reduced-motion. */
(function () {
  'use strict';
  var FORMS = /^(tam_long|thu_ho|long_vuong)$/;
  var root = document.documentElement, orbEl = null, cur = '', curSig = '', cv = null, raf = 0, last = 0, parts = [], bolt = null, nextBolt = 0, wxEls = [];
  var reduce = false; try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- CSS ---------- */
  var css = '' +
    '.gfx-orb{position:absolute;left:-22px;top:-22px;width:206px;height:206px;pointer-events:none;z-index:0;overflow:visible}' +
    '.gfx-orb svg{width:100%;height:100%;display:block;overflow:visible}' +
    '.sync-orb .orb-txt,.sync-orb .orb-goal{position:relative;z-index:2}' +
    '.gfx-sp{transform-box:fill-box;transform-origin:center}' +
    '@keyframes gfxSpin{to{transform:rotate(360deg)}}@keyframes gfxSpinR{to{transform:rotate(-360deg)}}' +
    '@keyframes gfxRise{0%{transform:translateY(0);opacity:0}15%{opacity:.95}85%{opacity:.7}100%{transform:translateY(-120px);opacity:0}}' +
    '@keyframes gfxWave{to{transform:translateX(-50px)}}' +
    '@keyframes gfxShield{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.045)}}' +
    '@keyframes gfxFlip{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.55)}}' +
    '@keyframes gfxBeat{0%,100%{transform:scale(1)}14%{transform:scale(1.06)}28%{transform:scale(1)}42%{transform:scale(1.045)}56%{transform:scale(1)}}' +
    '@keyframes gfxDrift{from{transform:translateX(-12%)}to{transform:translateX(12%)}}' +
    '@keyframes gfxDriftB{from{transform:translateX(10%)}to{transform:translateX(-10%)}}' +
    /* 1) nhịp thở 4-7-8: hít 4s (1.0 -> 1.08), giữ 3s, thở ra 5s */
    '@keyframes gfxBreath{0%{transform:scale(1);filter:brightness(1)}33.33%{transform:scale(1.08);filter:brightness(1.12)}58.33%{transform:scale(1.08);filter:brightness(1.12)}100%{transform:scale(1);filter:brightness(1)}}' +
    'html[data-gform] .sync-orb:not(.scanning):not(:active){animation:gfxBreath 12s ease-in-out infinite!important}' +
    /* 2) chạm: sóng nước (Tầm Long), xung khiên (Thủ Hộ) */
    '.gfx-rip{position:fixed;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:2px solid rgba(190,225,255,.95);box-shadow:0 0 14px rgba(99,179,237,.85),inset 0 0 8px rgba(160,210,255,.6);pointer-events:none;z-index:99999;animation:gfxRip 1.3s ease-out forwards}' +
    '@keyframes gfxRip{0%{transform:scale(.4);opacity:.95}100%{transform:scale(15);opacity:0}}' +
    '.gfx-shock{position:fixed;width:60px;height:60px;margin:-30px 0 0 -30px;pointer-events:none;z-index:99999;animation:gfxShock 1s ease-out forwards}' +
    '@keyframes gfxShock{0%{transform:scale(.5) rotate(0);opacity:1}100%{transform:scale(6) rotate(30deg);opacity:0}}' +
    /* 3) mandala dưới chân bệ ở Phòng riêng */
    '.gfx-mandala{position:absolute;z-index:1;left:50%;bottom:-62px;width:300px;height:300px;margin-left:-150px;transform:rotateX(66deg);pointer-events:none;opacity:.55}' +
    '.gfx-mandala svg{width:100%;height:100%;display:block;animation:gfxSpin 140s linear infinite}' +
    /* màu lõi quả cầu theo từng vị (thay viên ngọc trắng chung) */
    'html[data-gform="tam_long"] .sync-orb:not(.kdo),html[data-gform="tam_long"] .sync-orb.kdo-scale0{background:radial-gradient(circle at 36% 28%,#ffffff 0%,#d6ecff 34%,#7fbdf2 70%,#3b86cf 100%)!important;border-color:#e6f3ff!important;box-shadow:0 0 34px 8px rgba(99,179,237,.55),0 0 90px 18px rgba(99,179,237,.5),0 0 40px 4px rgba(230,240,255,.7),inset 0 0 28px rgba(255,255,255,.7)!important}' +
    'html[data-gform="thu_ho"] .sync-orb:not(.kdo),html[data-gform="thu_ho"] .sync-orb.kdo-scale0{background:radial-gradient(circle at 36% 28%,#ffffff 0%,#eadcff 36%,#b794f4 74%,#7a3fd0 100%)!important;border-color:#f3e8ff!important;box-shadow:0 0 34px 8px rgba(183,148,244,.6),0 0 90px 18px rgba(229,62,62,.38),0 0 40px 4px rgba(255,220,240,.6),inset 0 0 28px rgba(255,255,255,.6)!important}' +
    'html[data-gform="long_vuong"] .sync-orb:not(.kdo),html[data-gform="long_vuong"] .sync-orb.kdo-scale0{background:radial-gradient(circle at 36% 28%,#fffbe6 0%,#ffe9a0 34%,#ecc94b 72%,#b8791a 100%)!important;border-color:#fff3c4!important;box-shadow:0 0 34px 8px rgba(236,201,75,.65),0 0 90px 18px rgba(255,200,80,.5),0 0 40px 4px rgba(255,248,214,.7),inset 0 0 28px rgba(255,255,255,.6)!important}' +
    'html[data-gform="long_vuong"] .sync-orb:not(.kdo) .orb-title,html[data-gform="long_vuong"] .sync-orb.kdo-scale0 .orb-title{color:#4a2f06!important;text-shadow:0 0 8px rgba(255,248,214,.9)!important}' +
    'html[data-gform="long_vuong"] .sync-orb:not(.kdo) .orb-sub{color:#6a4510!important}' +
    /* lớp thời tiết */
    '.gfx-wx{position:absolute;pointer-events:none}' +
    '.gfx-mist{left:-30%;width:160%;height:150px;border-radius:50%;filter:blur(16px)}' +
    '.gfx-cloud{left:-30%;width:160%;border-radius:50%;filter:blur(10px)}' +
    '@media(prefers-reduced-motion:reduce){.gfx-orb *,.gfx-wx{animation:none!important}}';
  var st = document.createElement('style'); st.id = 'kd-godfx-css'; st.textContent = css; document.head.appendChild(st);

  /* ---------- Quả cầu ---------- */
  function ring(rx, ry, rot, dur, rev, col, w) {
    return '<g class="gfx-sp" style="transform:rotate(' + rot + 'deg)"><g class="gfx-sp" style="animation:' + (rev ? 'gfxSpinR' : 'gfxSpin') + ' ' + dur + 's linear infinite"><ellipse cx="0" cy="0" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" opacity=".85" style="filter:drop-shadow(0 0 3px ' + col + ')"/></g></g>';
  }
  function hex(r, rot, dur, rev, col, w, pulseDelay) {
    var p = '', i; for (i = 0; i < 6; i++) { var a = i * Math.PI / 3; p += (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1); }
    return '<g class="gfx-sp" style="transform:rotate(' + rot + 'deg)"><g class="gfx-sp" style="animation:' + (rev ? 'gfxSpinR' : 'gfxSpin') + ' ' + dur + 's linear infinite"><g class="gfx-sp" style="animation:gfxShield 2.4s ease-in-out ' + (pulseDelay || 0) + 's infinite"><path d="' + p + 'Z" fill="none" stroke="' + col + '" stroke-width="' + w + '" style="filter:drop-shadow(0 0 4px ' + col + ')"/></g></g></g>';
  }
  function gear(r, teeth, dur, rev, col, w) {
    var p = '', i, n = teeth * 2; for (i = 0; i < n; i++) { var a = i * Math.PI / teeth, q = i % 2 ? r * .9 : r; p += (i ? 'L' : 'M') + (q * Math.cos(a)).toFixed(1) + ' ' + (q * Math.sin(a)).toFixed(1); }
    return '<g class="gfx-sp gfx-gear" style="animation:' + (rev ? 'gfxSpinR' : 'gfxSpin') + ' ' + dur + 's linear infinite"><path d="' + p + 'Z" fill="none" stroke="' + col + '" stroke-width="' + w + '" opacity=".9" style="filter:drop-shadow(0 0 3px ' + col + ')"/></g>';
  }
  function orbSvg(f) {
    var o = '<svg viewBox="-103 -103 206 206" xmlns="http://www.w3.org/2000/svg">';
    if (f === 'tam_long') {
      var b = '', i; for (i = 0; i < 9; i++) { var x = -46 + (i * 11.5) % 92, d = (i * .83) % 5.2; b += '<circle cx="' + x.toFixed(0) + '" cy="68" r="' + (1.6 + (i % 3) * .8).toFixed(1) + '" fill="#fff" opacity="0" style="animation:gfxRise ' + (4.4 + (i % 4) * .7).toFixed(1) + 's ease-in ' + d.toFixed(1) + 's infinite;filter:drop-shadow(0 0 3px #63B3ED)"/>'; }
      o += '<defs><clipPath id="gfxc"><circle r="79"/></clipPath><linearGradient id="gfxw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ad0ff" stop-opacity=".1"/><stop offset="1" stop-color="#3b86cf" stop-opacity=".55"/></linearGradient></defs>' +
        '<g clip-path="url(#gfxc)"><g style="animation:gfxWave 3.6s linear infinite"><path d="M-160 20q25-14 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V120H-160z" fill="url(#gfxw)"/></g><g style="animation:gfxWave 5.4s linear infinite reverse"><path d="M-160 38q25-12 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V120H-160z" fill="#63B3ED" opacity=".3"/></g>' + b + '</g>' +
        ring(100, 34, -25, 9, false, '#cfe9ff', 1.6) + ring(100, 34, 35, 12, true, '#63B3ED', 1.4) + ring(100, 34, 95, 15, false, '#e6f3ff', 1.2);
    } else if (f === 'thu_ho') {
      o += '<defs><linearGradient id="gfxk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#B794F4"/><stop offset="1" stop-color="#E53E3E"/></linearGradient></defs>' +
        '<g class="gfx-sp" style="animation:gfxFlip 4s ease-in-out infinite"><g class="gfx-sp" style="animation:gfxSpin 18s linear infinite"><path d="M0-44L38-22V22L0 44L-38 22V-22Z" fill="url(#gfxk)" opacity=".42" stroke="#fff" stroke-width="1.4" style="filter:drop-shadow(0 0 8px #B794F4)"/><path d="M0-44V0M-38-22L0 0L38-22M0 0V44" stroke="#fff" stroke-width="1" opacity=".65" fill="none"/></g></g>' +
        hex(98, 0, 14, false, '#B794F4', 2.4, 0) + hex(90, 45, 18, true, '#E53E3E', 2, 1.2);
    } else {
      o += '<defs><radialGradient id="gfxs"><stop offset="0" stop-color="#fffbe6"/><stop offset=".55" stop-color="#ECC94B" stop-opacity=".9"/><stop offset="1" stop-color="#b8791a" stop-opacity="0"/></radialGradient></defs>' +
        '<g class="gfx-sp" style="animation:gfxBeat 1.8s ease-in-out infinite"><circle r="50" fill="url(#gfxs)" opacity=".7"/>' + gear(98, 22, 28, false, '#fff3c4', 1.8) + gear(88, 18, 20, true, '#ECC94B', 1.6) + gear(78, 14, 14, false, '#ffd27a', 1.4) + '</g>';
    }
    return o + '</svg>';
  }
  function setOrb(f) {
    var orb = document.getElementById('sync-orb-btn'); orbEl = orb;
    if (!orb) return;
    var old = orb.querySelector('.gfx-orb'); if (old) old.remove();
    if (!f) return;
    var d = document.createElement('div'); d.className = 'gfx-orb'; d.innerHTML = orbSvg(f);
    orb.insertBefore(d, orb.firstChild);
  }

  /* ---------- Thời tiết dị tượng ---------- */
  function clearWx() { cancelAnimationFrame(raf); raf = 0; if (cv && cv.parentNode) cv.parentNode.removeChild(cv); cv = null; wxEls.forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); wxEls = []; parts = []; bolt = null; }
  function addEl(host, cls, style) { var e = document.createElement('div'); e.className = cls; e.style.cssText = style; host.appendChild(e); wxEls.push(e); return e; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function mkParts(f, W, H) {
    var n = f === 'long_vuong' ? 46 : f === 'thu_ho' ? 38 : 44, a = [], i;
    for (i = 0; i < n; i++) a.push(spawn(f, W, H, true));
    return a;
  }
  function spawn(f, W, H, init) {
    if (f === 'tam_long') return { x: rnd(-40, W), y: init ? rnd(0, H) : rnd(-30, 0), vx: rnd(.1, .22), vy: rnd(.28, .55), s: rnd(.8, 2.2), a: rnd(.3, .8), p: rnd(0, 6) };
    if (f === 'thu_ho') return { x: rnd(0, W), y: init ? rnd(0, H) : H + rnd(0, 30), vx: 0, vy: -rnd(.3, .9), s: rnd(1, 3), a: rnd(.4, .9), p: rnd(0, 6), c: Math.random() < .55 ? '190,110,255' : '255,110,60' };
    return { x: init ? rnd(0, W) : -10, y: rnd(H * .08, H * .85), vx: rnd(.3, .75), vy: 0, s: rnd(.8, 2.2), a: rnd(.35, .9), p: rnd(0, 6), amp: rnd(8, 26), by: 0 };
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (!cv || document.hidden) return;
    var dt = Math.min(48, t - last); last = t; var k = dt / 16.7;
    var ctx = cv.getContext('2d'), W = cv.width, H = cv.height, f = cur, i, p;
    ctx.clearRect(0, 0, W, H);
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (f === 'tam_long') {
        p.x += p.vx * k; p.y += p.vy * k;
        if (p.y > H + 10 || p.x > W + 10) parts[i] = spawn(f, W, H, false);
        ctx.fillStyle = 'rgba(160,210,255,' + (p.a * .22).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 3, 0, 6.3); ctx.fill();
        ctx.fillStyle = 'rgba(200,230,255,' + p.a.toFixed(2) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.3); ctx.fill();
      } else if (f === 'thu_ho') {
        p.y += p.vy * k; p.x += Math.sin(t / 700 + p.p) * .35 * k;
        if (p.y < -10) parts[i] = spawn(f, W, H, false);
        var fade = Math.min(1, p.y / (H * .35)); if (fade < 0) fade = 0;
        ctx.fillStyle = 'rgba(' + p.c + ',' + (p.a * .2 * fade).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 3, 0, 6.3); ctx.fill();
        ctx.fillStyle = 'rgba(' + p.c + ',' + (p.a * fade).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.3); ctx.fill();
      } else {
        p.x += p.vx * k; if (!p.by) p.by = p.y; p.y = p.by + Math.sin(t / 900 + p.p + p.x / 60) * p.amp;
        if (p.x > W + 10) { parts[i] = spawn(f, W, H, false); parts[i].by = parts[i].y; }
        var tw = .55 + .45 * Math.sin(t / 300 + p.p * 3);
        ctx.fillStyle = 'rgba(255,214,110,' + (p.a * .22 * tw).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 3.2, 0, 6.3); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,170,' + (p.a * tw).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.3); ctx.fill();
      }
    }
    if (f === 'thu_ho') {   /* vệt chớp tím mỏng chạy dọc sườn núi đá */
      if (!bolt && t > nextBolt) {
        var x0 = rnd(W * .08, W * .8), y0 = H * rnd(.4, .5), pts = [[x0, y0]], j, dir = Math.random() < .5 ? -1 : 1;
        for (j = 1; j < 9; j++) pts.push([pts[j - 1][0] + dir * rnd(6, 20), pts[j - 1][1] + rnd(8, 18)]);
        bolt = { pts: pts, t0: t }; nextBolt = t + rnd(6000, 12000);
      }
      if (bolt) {
        var age = (t - bolt.t0) / 420;
        if (age >= 1) bolt = null;
        else {
          var al = (age < .15 ? age / .15 : 1 - (age - .15) / .85) * .95;
          ctx.save(); ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(190,120,255,1)'; ctx.shadowBlur = 14;
          ctx.strokeStyle = 'rgba(225,190,255,' + al.toFixed(2) + ')'; ctx.lineWidth = 1.6; ctx.beginPath();
          bolt.pts.forEach(function (q, ix) { if (ix) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke();
          ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,' + al.toFixed(2) + ')'; ctx.lineWidth = .7; ctx.stroke(); ctx.restore();
        }
      }
    }
  }
  function sizeCv() { if (!cv) return; var r = cv.parentNode.getBoundingClientRect(); cv.width = Math.max(1, Math.round(r.width)); cv.height = Math.max(1, Math.round(r.height)); }
  function setWx(f) {
    clearWx();
    var host = document.getElementById('kd-scene');
    if (!f || !host || !document.getElementById('sync-orb-btn')) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'fixed';
    /* lớp sương / mây (CSS) */
    if (f === 'tam_long') {
      addEl(host, 'gfx-wx gfx-mist', 'bottom:6%;background:radial-gradient(ellipse at center,rgba(170,215,255,.42),rgba(170,215,255,0) 70%);animation:gfxDrift 24s ease-in-out infinite alternate');
      addEl(host, 'gfx-wx gfx-mist', 'bottom:-2%;height:120px;background:radial-gradient(ellipse at center,rgba(220,238,255,.38),rgba(220,238,255,0) 70%);animation:gfxDriftB 32s ease-in-out infinite alternate');
    } else if (f === 'long_vuong') {
      addEl(host, 'gfx-wx gfx-cloud', 'bottom:16%;height:90px;background:radial-gradient(ellipse at center,rgba(255,226,150,.38),rgba(255,226,150,0) 70%);animation:gfxDrift 46s ease-in-out infinite alternate');
      addEl(host, 'gfx-wx gfx-cloud', 'bottom:9%;height:110px;background:radial-gradient(ellipse at center,rgba(255,205,110,.46),rgba(255,205,110,0) 70%);animation:gfxDriftB 30s ease-in-out infinite alternate');
      addEl(host, 'gfx-wx gfx-cloud', 'bottom:0;height:130px;background:radial-gradient(ellipse at center,rgba(255,190,90,.55),rgba(255,190,90,0) 70%);animation:gfxDrift 19s ease-in-out infinite alternate');
    }
    if (reduce) return;
    cv = document.createElement('canvas'); cv.className = 'gfx-wx'; cv.style.cssText = 'left:0;top:0;width:100%;height:100%'; host.appendChild(cv);
    sizeCv(); parts = mkParts(f, cv.width, cv.height); nextBolt = performance.now() + 3500; last = performance.now(); raf = requestAnimationFrame(frame);
  }

  /* ---------- Mandala dưới chân bệ (Phòng riêng) ---------- */
  var MC = { tam_long: ['#bfe3ff', '#63B3ED'], thu_ho: ['#e9d5ff', '#E53E3E'], long_vuong: ['#fff3c4', '#ECC94B'] };
  function mandalaSvg(f) {
    var c = MC[f], a = c[0], b = c[1], s = '<svg viewBox="-100 -100 200 200" xmlns="http://www.w3.org/2000/svg" fill="none">', i;
    s += '<circle r="96" stroke="' + a + '" stroke-width="1.2" opacity=".8"/><circle r="90" stroke="' + b + '" stroke-width="1" stroke-dasharray="2 5" opacity=".9"/><circle r="70" stroke="' + a + '" stroke-width="1"/><circle r="52" stroke="' + b + '" stroke-width="1.2"/><circle r="30" stroke="' + a + '" stroke-width="1"/>';
    for (i = 0; i < 12; i++) { var g = i * 30; s += '<g transform="rotate(' + g + ')"><path d="M0-52Q10-62 0-70Q-10-62 0-52Z" stroke="' + b + '" stroke-width="1.1"/><path d="M0-70L0-90" stroke="' + a + '" stroke-width="1"/><circle cy="-93" r="2" fill="' + a + '"/></g>'; }
    for (i = 0; i < 8; i++) s += '<g transform="rotate(' + (i * 45 + 22.5) + ')"><path d="M0-30Q14-42 0-52Q-14-42 0-30Z" stroke="' + a + '" stroke-width="1"/></g>';
    s += '<path d="M0-30L26 15H-26Z M0 30L-26-15H26Z" stroke="' + b + '" stroke-width="1" opacity=".9"/>';
    return s + '</svg>';
  }
  var mandalaEl = null;
  function setMandala(f) {
    if (mandalaEl && mandalaEl.parentNode) mandalaEl.parentNode.removeChild(mandalaEl); mandalaEl = null;
    var disc = document.querySelector('.bd-disc'); if (!f || !disc || !disc.parentNode) return;
    mandalaEl = document.createElement('div'); mandalaEl.className = 'gfx-mandala'; mandalaEl.innerHTML = mandalaSvg(f);
    disc.parentNode.insertBefore(mandalaEl, disc);
  }

  /* ---------- chạm vào màn hình ---------- */
  function hexSvg(col) { var p = '', i; for (i = 0; i < 6; i++) { var a = i * Math.PI / 3; p += (i ? 'L' : 'M') + (30 + 28 * Math.cos(a)).toFixed(1) + ' ' + (30 + 28 * Math.sin(a)).toFixed(1); } return '<svg viewBox="0 0 60 60" width="60" height="60"><path d="' + p + 'Z" fill="none" stroke="' + col + '" stroke-width="2.4" style="filter:drop-shadow(0 0 6px ' + col + ')"/></svg>'; }
  function burst(cls, html, x, y, ms) { var e = document.createElement('div'); e.className = cls; e.style.left = x + 'px'; e.style.top = y + 'px'; if (html) e.innerHTML = html; document.body.appendChild(e); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, ms); }
  function spinFast() {
    var o = document.querySelector('.gfx-orb'); if (!o || !o.getAnimations) return;
    var an = o.getAnimations({ subtree: true }).filter(function (a) { return a.effect && a.effect.target && a.effect.target.classList && a.effect.target.classList.contains('gfx-gear'); });
    an.forEach(function (a) { a.playbackRate = 8; });
    var r = 8, iv = setInterval(function () { r -= 1.2; if (r <= 1) { r = 1; clearInterval(iv); } an.forEach(function (a) { a.playbackRate = r; }); }, 90);
    setTimeout(function () { an.forEach(function (a) { a.playbackRate = 1; }); clearInterval(iv); }, 1500);
  }
  document.addEventListener('pointerdown', function (ev) {
    if (!cur || reduce) return;
    var t = ev.target && ev.target.closest ? ev.target : null; if (!t) return;
    if (cur === 'tam_long' && document.getElementById('sync-orb-btn')) {
      burst('gfx-rip', '', ev.clientX, ev.clientY, 1400); setTimeout(function () { burst('gfx-rip', '', ev.clientX, ev.clientY, 1400); }, 180);
    } else if (cur === 'thu_ho') {
      var el = t.closest('.comp-avatar,.comp-side,.bd-char'); if (el) { var r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; burst('gfx-shock', hexSvg('#B794F4'), x, y, 1100); setTimeout(function () { burst('gfx-shock', hexSvg('#E53E3E'), x, y, 1100); }, 140); }
    } else if (cur === 'long_vuong') {
      if (t.closest('#sync-orb-btn')) spinFast();
    }
  }, true);

  /* ---------- điều phối ---------- */
  function sync() {
    var f = root.getAttribute('data-gform') || ''; if (!FORMS.test(f)) f = '';
    var tram = !!document.getElementById('sync-orb-btn'), room = !!document.querySelector('.bd-disc');
    var sig = f + '|' + (tram ? 1 : 0) + (room ? 1 : 0);
    var ok = tram ? (!f || !!(document.querySelector('.gfx-orb')) && (reduce || cv !== null || wxEls.length)) : true;
    if (sig === curSig && ok && (!room || !f || mandalaEl)) return;
    curSig = sig; cur = f;
    if (tram) { setOrb(f); setWx(f); }
    if (room) setMandala(f);
  }
  window.addEventListener('resize', function () { if (cv) { sizeCv(); parts = mkParts(cur, cv.width, cv.height); } });
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-gform'] });
  document.addEventListener('DOMContentLoaded', sync); window.addEventListener('load', sync);
  setInterval(sync, 1500);   /* phòng khi quả cầu hoặc nền vừa được dựng lại */
  sync();
  window.KDGodFx = { sync: sync };
})();
