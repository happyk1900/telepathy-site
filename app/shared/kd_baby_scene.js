/* Cảnh "Sao nhảy dù xuống biển Baby Boo": cứ đúng giờ tròn (cùng lúc bài hát tiếng Việt đầu giờ) vệ tinh bay lên điểm cao nhất
   (trên ô thời tiết), sao nhảy dù lượn chậm xuống thanh Baby Boo, chơi 2 phút (đi, hát, nhảy, ngồi, ngủ một lần), rồi vệ tinh xuống đón.
   Chỉ chạy ở màn chính thật (không chạy trong bản xem trước Trạm), không chạy lúc ngủ, khi có bảng mở, hoặc khi thanh Baby Boo không hiện. */
(function () {
  'use strict';
  if (window.__kdBBScene) return; window.__kdBBScene = true;
  try { if (window.KD_VISIT || window.self !== window.top) return; } catch (e) { return; }
  var PLAY = 120000, FALL = 15000, SPEED = 1, run = 0, T = [], raf = 0, on = false;
  var BASE = 'assets_pod/bb/';
  var css = '#kdbb{position:fixed;left:0;top:0;width:0;height:0;z-index:7;pointer-events:none}' +
    '#kdbb .h{position:absolute;left:0;top:0;opacity:0;will-change:transform}' +
    '#kdbb .s{position:absolute;inset:0;transform-origin:50% 100%}#kdbb .s img{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '#kdbb .lg{filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}#kdbb .o,#kdbb .c{filter:drop-shadow(0 3px 3px rgba(0,0,0,.35))}#kdbb .c{opacity:0}' +
    '#kdbb .l{transform-origin:38.5% 82%}#kdbb .r{transform-origin:61.5% 82%}' +
    '#kdbb .ch{position:absolute;left:50%;transform-origin:50% 100%;pointer-events:none;will-change:transform,opacity}#kdbb .ch img{width:100%;display:block}' +
    '#kdbb .sh{position:absolute;left:0;top:0;height:7px;border-radius:50%;background:rgba(0,0,0,.4);filter:blur(2px);opacity:0;will-change:transform}' +
    '#kdbb i{position:absolute;width:6px;height:6px;margin:-3px;border-radius:50%;background:#fff3b0;box-shadow:0 0 8px 2px rgba(255,214,90,.9);opacity:0}' +
    '#kdbb b{position:absolute;font:800 12px "Be Vietnam Pro",system-ui,sans-serif;color:#d8ccff;text-shadow:0 0 6px rgba(160,140,255,.9);opacity:0}' +
    '.kdp-chip.kd-empty .kdpod-dome{opacity:0}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var root, hero, hs, lgL, lgR, bo, bc, chute, sh, HW = 60, HH = 55, sc = 1;
  function build() {
    root = document.createElement('div'); root.id = 'kdbb';
    root.innerHTML = '<div class="sh"></div><div class="h"><div class="ch"><img alt="" src="' + BASE + 'chute.webp"></div><div class="s"><img class="lg l" alt="" src="' + BASE + 'legL.webp"><img class="lg r" alt="" src="' + BASE + 'legR.webp"><img class="o" alt="" src="' + BASE + 'open.webp"><img class="c" alt="" src="' + BASE + 'closed.webp"></div></div>';
    document.body.appendChild(root);
    sh = root.querySelector('.sh'); hero = root.querySelector('.h'); hs = root.querySelector('.s'); chute = root.querySelector('.ch');
    lgL = root.querySelector('.l'); lgR = root.querySelector('.r'); bo = root.querySelector('.o'); bc = root.querySelector('.c');
  }
  function ctl() { return window.__kdPodCtl; }
  function chip() { return document.getElementById('quest-chip'); }   /* chỉ để biết còn bạn miễn phí kế tiếp (vn-led); biển này đã ẩn */
  /* chỗ đậu: mép trên thẻ Đoàn Xiếc (thẻ việc thêm), không có thì thẻ việc chính đang hiện */
  function perch() { var a = document.getElementById('pc-card'); if (a && a.offsetWidth > 50) return a; var l = document.querySelectorAll('#wcar .module-card'); for (var i = 0; i < l.length; i++) if (l[i].offsetWidth > 50) return l[i]; return null; }
  var lastG = null, softAt = 0;
  function geo() {
    var c = perch(), r = c ? c.getBoundingClientRect() : null;
    if (!r || r.width < 50) return lastG;   /* màn đang vẽ lại (chạm, bảng mở): dùng khung vừa đo được, không bỏ cuộc */
    sc = Math.max(.8, Math.min(1.15, r.width / 340)); HW = 60 * sc; HH = 55 * sc;
    lastG = { L: r.left, W: r.width, edge: r.top + 2, xmin: r.width * .42, xmax: r.width * .72 - HW };
    return lastG;
  }
  /* Chỉ dừng hẳn khi app ra nền hoặc tới giờ ngủ. Chạm màn hình, mở bảng, rời màn chính chỉ là gián đoạn tạm: cảnh vẫn chạy tiếp, chơi xong tàu mới xuống đón. Quá 30 giây liền không ở màn chính mới bỏ. */
  function alive() {
    if (document.hidden) return false;
    try { if (window.KDClock && KDClock.asleep()) return false; } catch (e) {}
    var ok = true;
    if (document.querySelector('.pastel-modal.active,.kdg.on,#kdts')) ok = false;
    var P = ctl(); if (!P || !P.hubOk()) ok = false;
    var c = chip(); if (!c || !c.classList.contains('vn-led')) ok = false;
    if (ok) { var pc = perch(); if (!pc) ok = false; }
    if (ok) { var r = pc.getBoundingClientRect(); if (r.width < 50 || r.top < 0 || r.bottom > innerHeight + 2 || r.left < -2 || r.right > innerWidth + 2) ok = false; }
    if (ok) { var w = document.getElementById('wx-cap'); if (!w || !w.offsetWidth) ok = false; }
    if (ok) { softAt = 0; return true; }
    if (!on) return false;   /* chưa bắt đầu: điều kiện không đủ thì không bắt đầu */
    if (!softAt) softAt = Date.now();
    return Date.now() - softAt < 30000;
  }
  var H, S0;   /* H: x tính từ mép trái thanh, y tính từ mép trên thanh (âm = ở trên) */
  function ease(u) { return u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
  function putH() {
    var g = geo(); if (!g) return;
    var walk = Math.sin(H.ph), bob = H.leg ? Math.abs(walk) * 1.4 * sc : 0, sway = H.leg ? walk * 1.6 : 0;
    hero.style.width = HW + 'px'; hero.style.height = HH + 'px'; hero.style.opacity = H.o;
    hero.style.transform = 'translate(' + (g.L + H.x).toFixed(1) + 'px,' + (g.edge + H.y - H.lift * sc).toFixed(1) + 'px)';
    var dy = H.sit * 5 * sc - H.lie * HW / 2 - bob;
    hs.style.transform = 'translateY(' + dy.toFixed(1) + 'px) rotate(' + (-90 * H.lie + sway + H.r).toFixed(1) + 'deg) scale(' + (H.dir * H.sx).toFixed(3) + ',' + (H.sy * (1 - .07 * H.sit)).toFixed(3) + ')';
    var sw = H.leg ? walk * 17 : 0, s = H.sit * 62, l = H.lie * 14;
    lgL.style.transform = 'rotate(' + (sw + s + l).toFixed(1) + 'deg)'; lgR.style.transform = 'rotate(' + (-sw - s - l).toFixed(1) + 'deg)';
    chute.style.width = (138 * sc) + 'px'; chute.style.marginLeft = (-69 * sc) + 'px'; chute.style.bottom = (50 * sc) + 'px';
    chute.style.transform = 'rotate(' + (H.cr || 0).toFixed(1) + 'deg) scale(' + H.cs.toFixed(3) + ')'; chute.style.opacity = H.co;
    sh.style.width = (38 * sc) + 'px';
    sh.style.transform = 'translate(' + (g.L + H.x + HW / 2 - 19 * sc).toFixed(1) + 'px,' + (g.edge - 2) + 'px) scaleX(' + (1 + H.lie * .5).toFixed(2) + ')';
  }
  function eyes(c) { bc.style.opacity = c ? 1 : 0; bo.style.opacity = c ? 0 : 1; }
  function resetH() { H = { x: 0, y: 0, sx: 1, sy: 1, r: 0, dir: 1, lift: 0, o: 0, cs: 1, co: 0, sit: 0, lie: 0, ph: 0, leg: 0, cr: 0 }; eyes(false); sh.style.opacity = 0; hero.style.opacity = 0; }
  function spark(x, y) { for (var i = 0; i < 7; i++) (function (i) { var e = document.createElement('i'); root.appendChild(e); var a = i / 7 * 6.28, t0 = performance.now(); (function f(t) { var u = (t - t0) / 700; if (u >= 1) { e.remove(); return; } e.style.opacity = (1 - u).toFixed(2); e.style.transform = 'translate(' + (x + Math.cos(a) * u * 34) + 'px,' + (y + Math.sin(a) * u * 34) + 'px) scale(' + (1 - u * .5) + ')'; requestAnimationFrame(f); })(t0); })(i); }
  function glyph(txt, x, y, dur, rise, dx) { var e = document.createElement('b'); e.textContent = txt; root.appendChild(e); var t0 = performance.now(); (function f(t) { var u = (t - t0) / (dur / SPEED); if (u >= 1) { e.remove(); return; } e.style.opacity = (Math.sin(u * 3.14) * .9).toFixed(2); e.style.transform = 'translate(' + (x + dx * u) + 'px,' + (y - u * rise) + 'px) scale(' + (.9 + u * .4) + ')'; requestAnimationFrame(f); })(t0); }
  function note(x, y) { glyph(Math.random() < .5 ? '\u266A' : '\u266B', x, y, 1800, 34, (Math.random() - .5) * 30); }
  function zz(x, y) { glyph('z', x, y, 2200, 30, 14); }
  function vx() { var g = geo(); return g ? g.L + H.x : 0; }
  function vy() { var g = geo(); return g ? g.edge + H.y : 0; }

  function later(f, ms, id) { T.push(setTimeout(function () { if (id === run && on) f(); }, ms / SPEED)); }
  function tween(ms, fn, done, id) {
    var t0 = performance.now(); ms = ms / SPEED;
    (function f(t) {
      if (id !== run || !on) return;
      if (!alive()) { abort(); return; }
      var u = Math.min(1, (t - t0) / ms); fn(u, t); if (u < 1) raf = requestAnimationFrame(f); else if (done) done();
    })(t0);
  }
  function cleanup() {
    run++; T.forEach(clearTimeout); T = []; cancelAnimationFrame(raf);
    try { var P = ctl(); if (P) { P.empty(false); P.release(); P.hold(false); } } catch (e) {}
    if (root) { root.remove(); root = null; } on = false;
  }
  function abort() {
    /* bị gián đoạn giữa chừng (mở bảng, sang trang khác, tới giờ ngủ): sao về khoang, vệ tinh quay lại chỗ cũ */
    var P = ctl(); try { if (P && S0) { P.hop([S0[0], S0[1], S0[2]], 10, function () {}); } } catch (e) {}
    cleanup();
  }

  /* ---------- kịch bản ---------- */
  function begin() {
    var P = ctl(), g = geo(); if (!P || !g) return;
    on = true; softAt = 0; run++; var id = run; S0 = P.home(); P.hold(true); build(); resetH();
    var w = document.getElementById('wx-cap').getBoundingClientRect(), pw = P.size();
    var topV = [w.left + w.width / 2, Math.max(pw / 2 + 4, w.top - pw * .32)];
    var tw = P.toWrap(topV[0], topV[1]);
    later(function () {
      P.hop([tw[0], tw[1], 1.05], 4200, function () {
        later(function () { jump(id, topV); }, 2200, id);
      });
    }, 600, id);
  }
  function jump(id, topV) {
    var P = ctl(); P.empty(true);
    var g = geo(); if (!g) { abort(); return; }
    var pw = P.size(), sx0 = topV[0] - HW / 2 - g.L, sy0 = topV[1] + pw * .05 - g.edge, yl = -HH + 3 * sc;
    var cx = g.W * .5 - HW / 2, amp0 = Math.min(g.W * .28, 95 * sc);
    H.o = 1; H.dir = -1; H.leg = 0;
    tween(FALL, function (u) {
      var amp = amp0 * Math.min(1, u * 5) * (1 - Math.pow(u, 3) * .8), w = Math.sin(u * 6.28 * 1.5 - .6), vxn = Math.cos(u * 6.28 * 1.5 - .6);
      H.x = cx + (sx0 - cx) * (1 - Math.min(1, u * 3)) + w * amp; H.y = sy0 + (yl - sy0) * Math.pow(u, .92);
      H.sx = H.sy = .5 + .5 * Math.min(1, u * 5); H.r = vxn * 6 * (1 - u * .6); H.cr = vxn * 9 * (1 - u * .7); H.dir = vxn > 0 ? 1 : -1;
      H.cs = u < .1 ? .2 + u / .1 * .8 : 1; H.co = Math.min(1, u * 8); sh.style.opacity = (.5 * u).toFixed(2); putH();
    }, function () { land(id); }, id);
  }
  var tAt = 0, slept = false, last = '';
  function land(id) {
    H.r = 0; H.cr = 0; H.dir = 1; slept = false; last = '';
    tween(900, function (u) { H.cs = 1 - .55 * u; H.co = 1 - u; H.y = -HH + 3 * sc; H.sy = 1 - .07 * Math.sin(u * 3.14); putH(); },
      function () { H.co = 0; H.sy = 1; putH(); tAt = performance.now(); later(function () { play(id); }, 800, id); }, id);
  }
  function remain() { return PLAY - (performance.now() - tAt) * SPEED; }
  function sing(id, ms, pose, done) {
    var t0 = performance.now(), nt = 0; ms = ms / SPEED;
    if (pose === 'sit') tween(700, function (u) { H.sit = ease(u); putH(); }, go, id); else go();
    function go() {
      (function f(t) {
        if (id !== run || !on) return; if (!alive()) { abort(); return; }
        var u = (t - t0) / ms; H.r = Math.sin(t / (380 / SPEED)) * 5; putH();
        if (t > nt) { nt = t + 700 / SPEED; note(vx() + HW / 2, vy() - HH * (pose === 'sit' ? .1 : .5)); }
        if (u < 1) raf = requestAnimationFrame(f);
        else { H.r = 0; if (pose === 'sit') tween(700, function (v) { H.sit = 1 - ease(v); putH(); }, done, id); else { putH(); done(); } }
      })(performance.now());
    }
  }
  function dance(id, ms, done) {
    var t0 = performance.now(), nt = 0; ms = ms / SPEED; H.leg = 1;
    (function f(t) {
      if (id !== run || !on) return; if (!alive()) { abort(); return; }
      var u = (t - t0) / ms, w = t / (210 / SPEED);
      H.ph = w; H.lift = Math.abs(Math.sin(w)) * 7; H.r = Math.sin(w) * 11; H.sx = 1 + Math.sin(w * 2) * .05; H.sy = 1 - Math.sin(w * 2) * .05; H.dir = Math.sin(w * .5) > 0 ? 1 : -1; putH();
      if (t > nt) { nt = t + 900 / SPEED; note(vx() + HW / 2, vy() - HH * .2); }
      if (u < 1) raf = requestAnimationFrame(f);
      else { H.leg = 0; H.ph = 0; H.lift = 0; H.r = 0; H.sx = H.sy = 1; putH(); done(); }
    })(performance.now());
  }
  function walk(id, done, sg) {
    var g = geo(); if (!g) { abort(); return; }
    var mid = (g.xmin + g.xmax) / 2, tx = H.x + (H.x > mid ? -1 : 1) * (110 * sc + Math.random() * 90 * sc);
    tx = Math.max(g.xmin, Math.min(g.xmax, tx)); if (Math.abs(tx - H.x) < 60 * sc) tx = H.x > mid ? g.xmin + 4 : g.xmax - 4;
    var dir = tx > H.x ? 1 : -1, sx0 = H.x, ms = Math.abs(tx - H.x) / (20 * sc) * 1000, nt = 0; H.dir = dir; H.leg = 1;
    tween(ms, function (u, t) { H.x = sx0 + (tx - sx0) * u; H.ph = t / 230 * Math.min(SPEED, 3); if (sg && t > nt) { nt = t + 800 / SPEED; note(vx() + HW / 2, vy() - HH * .6); } putH(); },
      function () { H.leg = 0; H.ph = 0; putH(); done(); }, id);
  }
  function play(id) {
    var left = remain();
    if (left <= 0) { pickup(id); return; }
    var pool = ['sing', 'singsit', 'dance', 'sit', 'blink', 'look']; if (!slept && left < PLAY * .7) pool.push('lie', 'lie');
    var n;
    if (last !== 'walk' && last !== 'walksing') n = Math.random() < .5 ? 'walk' : 'walksing';
    else { pool = pool.filter(function (k) { return k !== 'look'; }); n = Math.random() < .35 ? (Math.random() < .5 ? 'walk' : 'walksing') : pool[Math.floor(Math.random() * pool.length)]; }
    last = n;
    var nx = function (ms) { later(function () { play(id); }, ms, id); };
    if (n === 'walk') walk(id, function () { nx(300 + Math.random() * 700); });
    else if (n === 'walksing') walk(id, function () { nx(300 + Math.random() * 700); }, true);
    else if (n === 'sing') sing(id, 3500 + Math.random() * 2500, 'stand', function () { nx(500); });
    else if (n === 'singsit') sing(id, 4000 + Math.random() * 3000, 'sit', function () { nx(500); });
    else if (n === 'dance') dance(id, 4000 + Math.random() * 3000, function () { nx(600); });
    else if (n === 'blink') { eyes(true); later(function () { eyes(false); later(function () { eyes(true); later(function () { eyes(false); nx(1200 + Math.random() * 1500); }, 150, id); }, 170, id); }, 280, id); }
    else if (n === 'look') { H.dir = -H.dir; putH(); nx(2000 + Math.random() * 2000); }
    else if (n === 'sit') tween(900, function (u) { H.sit = ease(u); putH(); }, function () { later(function () { tween(700, function (u) { H.sit = 1 - ease(u); putH(); }, function () { nx(600); }, id); }, 2500 + Math.random() * 2000, id); }, id);
    else {
      slept = true;
      tween(1200, function (u) { H.lie = ease(u); putH(); }, function () {
        eyes(true);
        var z = function () { if (!H.lie || id !== run || !on) return; zz(vx() + 6, vy() - 4); T.push(setTimeout(z, 1300 / SPEED)); }; z();
        later(function () { eyes(false); tween(1000, function (u) { H.lie = 1 - ease(u); putH(); }, function () { nx(800); }, id); }, 8000 + Math.random() * 4000, id);
      }, id);
    }
  }
  /* hết giờ chơi: vệ tinh bay xuống đón, khoang trống cho tới khi sao vào */
  function pickup(id) {
    var P = ctl(), go = function () {
      var g = geo(); if (!g) { abort(); return; }
      var pw = P.size(), tv = [g.L + H.x + HW / 2, g.edge - HH - pw * .55 - 6], tw = P.toWrap(tv[0], tv[1]);
      P.hop([tw[0], tw[1], 1], 4200, function () {
        tween(1100, function (u) { H.r = Math.sin(u * 6.28) * 5; putH(); }, function () { H.r = 0; board(id); }, id);
      });
    };
    if (H.lie || H.sit) tween(900, function (u) { H.lie = H.lie * (1 - u); H.sit = H.sit * (1 - u); putH(); }, function () { H.lie = H.sit = 0; putH(); go(); }, id); else go();
  }
  function board(id) {
    var P = ctl(), sx = H.x, sy = H.y; sh.style.opacity = 0; H.leg = 0;
    var pv = P.vp(), g = geo(); if (!g) { abort(); return; }
    var ex = pv[0] - HW / 2 - g.L, ey = pv[1] - g.edge - HH * .5;
    tween(1400, function (u) { var e = ease(u); H.x = sx + (ex - sx) * e; H.y = sy + (ey - sy) * e; H.sx = H.sy = 1 - .78 * e; H.o = 1 - Math.max(0, (u - .8) / .2); putH(); },
      function () {
        H.o = 0; putH(); var q = P.vp(); spark(q[0], q[1]); P.empty(false);
        later(function () {
          P.hop([S0[0], S0[1], S0[2]], 3600, function () { cleanup(); });
        }, 800, id);
      }, id);
  }

  /* ---------- lịch: đúng giờ tròn, một lần mỗi giờ ---------- */
  function key(d) { return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate() + '-' + d.getHours(); }
  function tick() {
    if (on) return;
    var d = new Date(), k = key(d), last; try { last = localStorage.getItem('kd_bb_hour'); } catch (e) {}
    if (last === k) return;
    if (d.getMinutes() !== 0 || d.getSeconds() > 45) return;   /* chỉ ở những giây đầu của giờ tròn */
    var P = ctl(); if (!P || !P.ok() || !alive()) return;
    try { localStorage.setItem('kd_bb_hour', k); } catch (e) {}
    begin();
  }
  setInterval(tick, 5000);
  window.__kdBBTest = function (speed) { SPEED = speed || 1; var P = ctl(); if (!P || !P.ok() || !alive()) return false; begin(); return true; };
})();
