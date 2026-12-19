/* Hiệu ứng nền sống của Hư Không Giới (Hắc Long Thần): tinh vân cuộn xoáy, bụi sao trôi, vết rách không gian nhấp nháy, sao băng tím.
   Tự gắn vào lớp nền #kd-scene (Trạm, công viên Test nhanh, phòng Tập luyện) khi thế giới đang dùng là hac_long. Không có tương tác, nằm dưới mọi nội dung. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var low = (navigator.hardwareConcurrency || 8) <= 4;
  var CSS =
    '.kdv{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}' +
    '.kdv .sw{position:absolute;width:150vmax;height:150vmax;border-radius:50%;filter:blur(38px);opacity:.75;will-change:transform;' +
    'background:conic-gradient(from 0deg,rgba(26,11,46,.0),rgba(88,28,160,.55),rgba(26,11,46,.0) 28%,rgba(6,182,212,.22) 42%,rgba(26,11,46,0) 56%,rgba(124,58,237,.5) 74%,rgba(26,11,46,0))}' +
    '.kdv .sw.a{left:-95vmax;top:-95vmax;animation:kdvSpin 90s linear infinite}' +
    '.kdv .sw.b{right:-95vmax;top:-95vmax;animation:kdvSpin 120s linear infinite reverse}' +
    '.kdv .fog{position:absolute;left:-20%;right:-20%;top:38%;height:34%;background:radial-gradient(ellipse at 50% 50%,rgba(76,29,149,.32),rgba(26,11,46,0) 70%);animation:kdvDrift 26s ease-in-out infinite alternate;will-change:transform}' +
    '.kdv .p{position:absolute;border-radius:50%;background:#e9d5ff;box-shadow:0 0 4px rgba(168,85,247,.8);opacity:0;animation:kdvFloat var(--d,14s) linear var(--w,0s) infinite}' +
    '.kdv .p.c{background:#a5f3fc;box-shadow:0 0 4px rgba(6,182,212,.8)}' +
    '.kdv svg.rf{position:absolute;inset:0;width:100%;height:100%;opacity:0}' +
    '.kdv svg.rf.on{animation:kdvRift 1.1s ease-out forwards}' +
    '.kdv .fl{position:absolute;inset:0;background:radial-gradient(60% 50% at var(--x,50%) var(--y,30%),rgba(168,85,247,.28),rgba(6,182,212,.08) 50%,transparent 75%);opacity:0}' +
    '.kdv .fl.on{animation:kdvFlash .9s ease-out forwards}' +
    '.kdv .sh{position:absolute;height:2px;width:120px;background:linear-gradient(90deg,transparent,#c4b5fd,#fff);border-radius:2px;opacity:0;transform-origin:100% 50%}' +
    '.kdv .sh.on{animation:kdvShoot 1.2s ease-in forwards}' +
    '.kdv .tw{position:absolute;width:12px;height:12px;opacity:0;background:radial-gradient(circle,#fff 0,#e9d5ff 18%,rgba(168,85,247,0) 62%);animation:kdvTw var(--d,3s) ease-in-out var(--w,0s) infinite}'+
    '.kdv .tw::before,.kdv .tw::after{content:"";position:absolute;left:50%;top:50%;background:linear-gradient(90deg,transparent,#fff,transparent);transform:translate(-50%,-50%)}.kdv .tw::before{width:26px;height:1.5px}.kdv .tw::after{width:1.5px;height:26px;background:linear-gradient(180deg,transparent,#fff,transparent)}.kdv .tw.c{background:radial-gradient(circle,#fff 0,#a5f3fc 18%,rgba(6,182,212,0) 62%)}'+
    '@keyframes kdvTw{0%,100%{opacity:0;transform:scale(.2) rotate(0)}50%{opacity:1;transform:scale(1) rotate(45deg)}}'+
    '@keyframes kdvSpin{to{transform:rotate(360deg)}}' +
    '@keyframes kdvDrift{from{transform:translateX(-6%)}to{transform:translateX(6%)}}' +
    '@keyframes kdvFloat{0%{opacity:0;transform:translate(0,0)}12%{opacity:.95}80%{opacity:.7}100%{opacity:0;transform:translate(var(--dx,20px),-38vh)}}' +
    '@keyframes kdvRift{0%{opacity:0}12%{opacity:1}100%{opacity:0}}' +
    '@keyframes kdvFlash{0%{opacity:0}15%{opacity:1}100%{opacity:0}}' +
    '@keyframes kdvShoot{0%{opacity:0;transform:translate(0,0) rotate(var(--r,28deg))}12%{opacity:1}100%{opacity:0;transform:translate(var(--tx,-260px),var(--ty,140px)) rotate(var(--r,28deg))}}';
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function mount(host) {
    if (host.querySelector('.kdv')) return;
    var st = document.getElementById('kdv-css');
    if (!st) { st = document.createElement('style'); st.id = 'kdv-css'; st.textContent = CSS; document.head.appendChild(st); }
    var v = document.createElement('div'); v.className = 'kdv'; v.setAttribute('aria-hidden', 'true');
    v.innerHTML = '<div class="fog"></div><div class="fl"></div><svg class="rf" viewBox="0 0 360 640" preserveAspectRatio="none"></svg>';
    var n = reduce ? 0 : (low ? 10 : 16), i;
    for (i = 0; i < n; i++) {
      var p = document.createElement('i'); p.className = 'p' + (i % 3 === 0 ? ' c' : '');
      var s = rnd(1.4, 3.2); p.style.cssText = 'left:' + rnd(2, 98).toFixed(1) + '%;top:' + rnd(35, 100).toFixed(1) + '%;width:' + s.toFixed(1) + 'px;height:' + s.toFixed(1) + 'px;--d:' + rnd(10, 20).toFixed(1) + 's;--w:-' + rnd(0, 18).toFixed(1) + 's;--dx:' + rnd(-40, 40).toFixed(0) + 'px';
      v.appendChild(p);
    }
    var T = reduce ? 6 : (low ? 6 : 10);
    for (i = 0; i < T; i++) { var t = document.createElement('i'); t.className = 'tw' + (i % 2 ? ' c' : ''); t.style.cssText = 'left:' + rnd(3, 96).toFixed(1) + '%;top:' + rnd(3, 75).toFixed(1) + '%;--d:' + rnd(2.2, 5).toFixed(1) + 's;--w:-' + rnd(0, 5).toFixed(1) + 's;' + (reduce ? 'opacity:.8;animation:none' : ''); v.appendChild(t); }
    var sh = document.createElement('i'); sh.className = 'sh'; v.appendChild(sh);
    host.appendChild(v);
    if (reduce) return;
    var svg = v.querySelector('svg.rf'), fl = v.querySelector('.fl');
    function rift() {
      if (document.hidden) return;
      var x0 = rnd(20, 340), y0 = rnd(30, 330), a = rnd(-.6, .6) + Math.PI / 2.4, L = rnd(80, 190), pts = [[x0, y0]], k;
      for (k = 1; k <= 8; k++) pts.push([x0 + Math.cos(a) * L * k / 8 + rnd(-9, 9), y0 + Math.sin(a) * L * k / 8 + rnd(-9, 9)]);
      var d = 'M' + pts.map(function (q) { return q[0].toFixed(0) + ' ' + q[1].toFixed(0); }).join(' L');
      svg.innerHTML = '<path d="' + d + '" fill="none" stroke="#06B6D4" stroke-width="6" opacity=".18"/><path d="' + d + '" fill="none" stroke="#fff" stroke-width="1.1"/>';
      svg.classList.remove('on'); fl.classList.remove('on'); void svg.getBoundingClientRect();
      fl.style.setProperty('--x', (x0 / 3.6).toFixed(0) + '%'); fl.style.setProperty('--y', (y0 / 6.4).toFixed(0) + '%');
      svg.classList.add('on'); fl.classList.add('on');
      try { navigator.vibrate && 0; } catch (e) {}
    }
    function shoot() {
      if (document.hidden) return;
      sh.style.cssText = 'left:' + rnd(40, 95).toFixed(0) + '%;top:' + rnd(4, 30).toFixed(0) + '%;--r:' + rnd(18, 36).toFixed(0) + 'deg;--tx:' + (-rnd(180, 300)).toFixed(0) + 'px;--ty:' + rnd(90, 190).toFixed(0) + 'px';
      sh.classList.remove('on'); void sh.offsetWidth; sh.classList.add('on');
    }
    (function loopR() { setTimeout(function () { rift(); loopR(); }, rnd(2200, 5200)); })();
    (function loopS() { setTimeout(function () { shoot(); loopS(); }, rnd(9000, 16000)); })();
    setTimeout(rift, 800);
    setTimeout(function () { if (!document.hidden) rift(); }, 1900);
  }
  var tries = 0;
  function look() {
    var h = document.getElementById('kd-scene');
    if (h && h.getAttribute('data-w') === 'hac_long' && /^(tam_long|thu_ho|long_vuong)$/.test(document.documentElement.getAttribute('data-gform') || '')) { var o2 = h.querySelector('.kdv'); if (o2) o2.remove(); return; }   /* cõi Hộ Vệ có cảnh riêng: không phủ tia sét Hắc Long Thần */
    if (h && h.getAttribute('data-w') === 'hac_long') { mount(h); return; }
    if (h && h.getAttribute('data-w') && h.getAttribute('data-w') !== 'hac_long') { var o = h.querySelector('.kdv'); if (o) o.remove(); }
    if (++tries < 60) setTimeout(look, 500); else if (h) { /* thế giới có thể đổi sau: kiểm tra lại thưa hơn */ setTimeout(look, 4000); }
  }
  document.addEventListener('visibilitychange', function () { tries = 0; });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', look); else look();
})();
