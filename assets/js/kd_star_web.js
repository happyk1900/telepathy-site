/* Bạn Sao trên trang chủ: đi lững thững trên thanh K-DRIVE; khi khách cuộn trang thì bung dù, bay chậm xuống dải băng vàng và đi chơi ở đó.
   Dùng lại bộ ảnh Sao của app (assets/pod/bb). Không ảnh hưởng nút bấm (pointer-events:none). Tôn trọng "giảm chuyển động". */
(function () {
  'use strict';
  if (window.__kdStarWeb) return; window.__kdStarWeb = 1;
  var bar = document.querySelector('.bar'), trust = document.querySelector('.trust');
  if (!bar || !trust) return;
  var RM = false; try { RM = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) {}
  var SPEED = window.__kdStarSpeed || 1, BASE = 'assets/pod/bb/', V = '?v=1';
  var css = '#kdst{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}' +
    '#kdst .h{position:absolute;left:0;top:0;will-change:transform}' +
    '#kdst .s{position:absolute;inset:0;transform-origin:50% 100%}#kdst .s img{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '#kdst .lg{filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}#kdst .o,#kdst .c{filter:drop-shadow(0 3px 3px rgba(0,0,0,.35))}#kdst .c{opacity:0}' +
    '#kdst .l{transform-origin:38.5% 82%}#kdst .r{transform-origin:61.5% 82%}' +
    '#kdst .ch{position:absolute;left:50%;transform-origin:50% 100%;opacity:0;will-change:transform,opacity}#kdst .ch img{width:100%;display:block}' +
    '.trust .tlane{position:absolute;left:-30px;right:-30px;top:50%;height:50px;margin-top:-25px;transform:rotate(-2.4deg);pointer-events:none;z-index:3}' +
    '@media(min-width:900px){.trust .tlane{height:58px;margin-top:-29px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var lane = document.createElement('div'); lane.className = 'tlane'; lane.setAttribute('aria-hidden', 'true'); trust.appendChild(lane);

  var sc = innerWidth >= 900 ? 1.05 : .85, HW = 60 * sc, HH = 55 * sc;
  var root = document.createElement('div'); root.id = 'kdst'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<div class="h"><div class="ch"><img alt="" src="' + BASE + 'chute.webp' + V + '"></div><div class="s"><img class="lg l" alt="" src="' + BASE + 'legL.webp' + V + '"><img class="lg r" alt="" src="' + BASE + 'legR.webp' + V + '"><img class="o" alt="" src="' + BASE + 'open.webp' + V + '"><img class="c" alt="" src="' + BASE + 'closed.webp' + V + '"></div></div>';
  var hero = root.querySelector('.h'), hs = root.querySelector('.s'), chute = root.querySelector('.ch'),
    lgL = root.querySelector('.l'), lgR = root.querySelector('.r'), bo = root.querySelector('.o'), bc = root.querySelector('.c');
  var H = { x: 0, y: 0, sx: 1, sy: 1, r: 0, dir: 1, lift: 0, cs: 1, co: 0, sit: 0, ph: 0, leg: 0, cr: 0 };
  var mode = 'bar', EDGE = 0, run = 0, T = [], raf = 0;

  function ease(u) { return u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
  function putH() {
    var walk = Math.sin(H.ph), bob = H.leg ? Math.abs(walk) * 1.4 * sc : 0, sway = H.leg ? walk * 1.6 : 0;
    hero.style.width = HW + 'px'; hero.style.height = HH + 'px';
    hero.style.transform = 'translate(' + H.x.toFixed(1) + 'px,' + (EDGE + H.y - H.lift * sc).toFixed(1) + 'px)';
    hs.style.transform = 'translateY(' + (H.sit * 5 * sc - bob).toFixed(1) + 'px) rotate(' + (sway + H.r).toFixed(1) + 'deg) scale(' + (H.dir * H.sx).toFixed(3) + ',' + (H.sy * (1 - .07 * H.sit)).toFixed(3) + ')';
    var sw = H.leg ? walk * 17 : 0, s = H.sit * 62;
    lgL.style.transform = 'rotate(' + (sw + s).toFixed(1) + 'deg)'; lgR.style.transform = 'rotate(' + (-sw - s).toFixed(1) + 'deg)';
    chute.style.width = (138 * sc) + 'px'; chute.style.marginLeft = (-69 * sc) + 'px'; chute.style.bottom = (50 * sc) + 'px';
    chute.style.transform = 'rotate(' + (H.cr || 0).toFixed(1) + 'deg) scale(' + H.cs.toFixed(3) + ')'; chute.style.opacity = H.co;
  }
  function eyes(c) { bc.style.opacity = c ? 1 : 0; bo.style.opacity = c ? 0 : 1; }
  function later(f, ms, id) { T.push(setTimeout(function () { if (id === run) f(); }, ms / SPEED)); }
  function tween(ms, fn, done, id) {
    var t0 = performance.now(); ms = ms / SPEED;
    (function f(t) {
      if (id !== run) return;
      var u = Math.min(1, (t - t0) / ms); fn(u, t); if (u < 1) raf = requestAnimationFrame(f); else if (done) done();
    })(t0);
  }
  function stopAll() { run++; T.forEach(clearTimeout); T = []; cancelAnimationFrame(raf); H.leg = 0; H.ph = 0; H.lift = 0; H.r = 0; H.sx = H.sy = 1; H.sit = 0; }

  /* ---- chỗ đứng ---- */
  function placeBar() { mode = 'bar'; bar.appendChild(root); root.style.zIndex = '-1'; EDGE = bar.offsetHeight - 7; H.y = -HH; }
  function placeLane() { mode = 'lane'; lane.appendChild(root); root.style.zIndex = ''; EDGE = 0; H.y = -HH + 3 * sc; }
  function span() {
    if (mode === 'bar') return [8, Math.max(60, innerWidth - HW - 8)];
    var W = lane.offsetWidth; return [40, Math.max(80, Math.min(W, innerWidth + 60) - HW - 40)];
  }

  /* ---- hành động chung ---- */
  function walk(id, done) {
    var sp = span(), mid = (sp[0] + sp[1]) / 2, tx = H.x + (H.x > mid ? -1 : 1) * (90 * sc + Math.random() * 140 * sc);
    tx = Math.max(sp[0], Math.min(sp[1], tx)); if (Math.abs(tx - H.x) < 50 * sc) tx = H.x > mid ? sp[0] + 4 : sp[1] - 4;
    var dir = tx > H.x ? 1 : -1, x0 = H.x, ms = Math.abs(tx - H.x) / (24 * sc) * 1000; H.dir = dir; H.leg = 1;
    tween(ms, function (u, t) { H.x = x0 + (tx - x0) * u; H.ph = t / 230; putH(); }, function () { H.leg = 0; H.ph = 0; putH(); done(); }, id);
  }
  function dance(id, ms, done) {
    var t0 = performance.now(); ms = ms / SPEED; H.leg = 1;
    (function f(t) {
      if (id !== run) return;
      var u = (t - t0) / ms, w = t / 210;
      H.ph = w; H.lift = Math.abs(Math.sin(w)) * 7; H.r = Math.sin(w) * 11; H.sx = 1 + Math.sin(w * 2) * .05; H.sy = 1 - Math.sin(w * 2) * .05; putH();
      if (u < 1) raf = requestAnimationFrame(f);
      else { H.leg = 0; H.ph = 0; H.lift = 0; H.r = 0; H.sx = H.sy = 1; putH(); done(); }
    })(performance.now());
  }
  var last = '';
  function play(id) {
    var n, nx = function (ms) { later(function () { play(id); }, ms, id); };
    if (last !== 'walk') n = 'walk';
    else { var p = mode === 'lane' ? ['walk', 'walk', 'dance', 'sit', 'blink', 'look'] : ['walk', 'walk', 'blink', 'look', 'sit']; n = p[Math.floor(Math.random() * p.length)]; }
    last = n;
    if (n === 'walk') walk(id, function () { nx(400 + Math.random() * 1200); });
    else if (n === 'dance') dance(id, 3000 + Math.random() * 2500, function () { nx(600); });
    else if (n === 'blink') { eyes(true); later(function () { eyes(false); later(function () { eyes(true); later(function () { eyes(false); nx(1200 + Math.random() * 1500); }, 150, id); }, 170, id); }, 280, id); }
    else if (n === 'look') { H.dir = -H.dir; putH(); nx(1800 + Math.random() * 1800); }
    else tween(900, function (u) { H.sit = ease(u); putH(); }, function () { later(function () { tween(700, function (u) { H.sit = 1 - ease(u); putH(); }, function () { nx(500); }, id); }, 2200 + Math.random() * 1800, id); }, id);
  }

  /* ---- nhảy dù xuống dải băng ---- */
  function laneTarget(xl) {
    var r = lane.getBoundingClientRect(), W = lane.offsetWidth, h = lane.offsetHeight, th = -2.4 * Math.PI / 180;
    var cx = r.left + r.width / 2 + scrollX, cy = r.top + r.height / 2 + scrollY, lx = xl - W / 2, ly = (-HH + 3 * sc) - h / 2;
    return [cx + lx * Math.cos(th) - ly * Math.sin(th), cy + lx * Math.sin(th) + ly * Math.cos(th)];
  }
  function jump() {
    stopAll(); var id = run;
    /* đổi sang toạ độ trang (tuyệt đối) để thả xuống */
    var br = bar.getBoundingClientRect(), dx = br.left + scrollX + H.x, dy = br.top + scrollY + EDGE + H.y;
    mode = 'fly'; document.body.appendChild(root); root.style.zIndex = '40'; EDGE = 0; H.x = dx; H.y = dy; putH();
    var sp = [40, Math.max(80, Math.min(lane.offsetWidth, innerWidth + 60) - HW - 40)];
    var xl = Math.max(sp[0], Math.min(sp[1], dx - scrollX + 30)), t0 = laneTarget(xl), sx0 = dx, sy0 = dy;
    var dist = Math.max(300, t0[1] - sy0), ms = Math.max(8000, Math.min(22000, dist / .085)), amp0 = Math.min(70, innerWidth * .16);
    H.dir = -1;
    tween(ms, function (u) {
      var tg = laneTarget(xl), w = Math.sin(u * 6.28 * 1.5 - .6), vxn = Math.cos(u * 6.28 * 1.5 - .6),
        amp = amp0 * Math.min(1, u * 5) * (1 - u * u * u);
      H.x = sx0 + (tg[0] - sx0) * ease(Math.min(1, u * 1.05)) + w * amp; H.y = sy0 + (tg[1] - sy0) * Math.pow(u, .92);
      H.r = vxn * 6 * (1 - u * .6); H.cr = vxn * 9 * (1 - u * .7); H.dir = vxn > 0 ? 1 : -1;
      H.cs = u < .1 ? .2 + u / .1 * .8 : 1; H.co = Math.min(1, u * 8); putH();
    }, function () { land(id, xl); }, id);
  }
  function land(id, xl) {
    placeLane(); H.x = xl; H.r = 0; H.cr = 0; H.dir = 1; last = ''; putH();
    tween(900, function (u) { H.cs = 1 - .55 * u; H.co = 1 - u; H.sy = 1 - .07 * Math.sin(u * 3.14); putH(); },
      function () { H.co = 0; H.sy = 1; putH(); later(function () { play(id); }, 800, id); }, id);
  }

  /* ---- khởi động ---- */
  eyes(false);
  if (RM) { placeLane(); H.x = Math.min(innerWidth * .55, span()[1]); putH(); return; }
  if (scrollY > 30) { placeLane(); H.x = span()[0] + 60; putH(); play(run); return; }
  placeBar(); H.x = Math.min(innerWidth * .35, span()[1]); putH(); play(run);
  function onScroll() { if (scrollY > 30 && mode === 'bar') { removeEventListener('scroll', onScroll); jump(); } }
  addEventListener('scroll', onScroll, { passive: true });
  window.__kdStarJump = function () { removeEventListener('scroll', onScroll); if (mode === 'bar') jump(); };
})();
