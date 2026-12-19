/* ===== kd_earth.js: Quả cầu Check-in là Trái Đất 3D tự quay (WebGL) =====
   Chỉ thay mặt quả cầu mặc định (kdo-scale0) khi chưa vào dạng thần. Không có WebGL hoặc tải ảnh lỗi thì giữ nguyên quả cầu kính cũ.
   Nhẹ máy: vẽ tối đa 30 hình/giây (máy yếu 15), tạm dừng khi ẩn trang, khi có bảng mở, khi quả cầu ra khỏi màn hình. */
(function () {
  'use strict';
  if (window.__kdEarth) return; window.__kdEarth = 1;
  var S0 = 'html:not([data-god]) .orb-wrapper .sync-orb.kdo-scale0', S = S0 + '.kd-earth-on';
  var css = '' +
    S + '{background:#0a2744!important;border-color:rgba(190,255,240,.9)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;' +
      'box-shadow:0 0 30px 6px rgba(120,240,225,.55),0 0 76px 16px rgba(120,200,255,.28),0 10px 26px rgba(20,40,90,.3)!important}' +
    S + ':not(.urgent)::before{display:none!important;content:none!important}' +
    S + ' .kds-spin{display:none!important}' +
    S + ' .orb-title{text-shadow:0 1px 3px rgba(0,24,50,.95),0 0 10px rgba(0,30,60,.9),0 0 18px rgba(0,30,60,.7)!important}' +
    S0 + ' .orb-sub{background:none!important;-webkit-background-clip:border-box!important;background-clip:border-box!important;-webkit-text-fill-color:#fff3c8!important;color:#fff3c8!important;animation:none!important;text-shadow:0 1px 2px rgba(0,16,40,1),0 0 6px rgba(0,16,40,1),0 0 14px rgba(0,24,50,.95)!important}' +
    S + ' .orb-title::before{display:none!important}' +
    S + ' .orb-txt{display:none!important}' +
    S + ' .orb-txt{background:radial-gradient(ellipse at 50% 50%,rgba(4,22,52,.84) 0,rgba(4,22,52,.62) 52%,rgba(4,22,52,0) 80%)}' +
    '.kd-earth{display:none;position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%;pointer-events:none;z-index:1}' +
    S + ' .kd-earth{display:block}' +
    'img.kd-earth{object-fit:cover;object-position:50% 50%}';
  var st = document.createElement('style'); st.id = 'kd-earth-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);

  var orb, cv, gb, ready = false, vis = true, failed = false, io, flat = false;
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) {}
  function root() { return document.documentElement; }
  function allowed() { return !failed && ready && vis && !document.hidden && !root().hasAttribute('data-god') && orb && orb.classList.contains('kdo-scale0') && !root().classList.contains('kdfx-modal'); }
  function nowF() { try { if (window.KDScene && KDScene.now) return KDScene.now(); } catch (e) {} return new Date(); }
  function minGap() { return root().classList.contains('kdfx-low') ? 66 : 33; }
  function draw() { if (gb) try { gb.draw(); } catch (e) { fail(); } }
  function start() { if (gb && !flat) gb.start(); }
  function stop() { if (gb) gb.stop(); }
  function fail() { failed = true; stop(); if (orb) orb.classList.remove('kd-earth-on'); }
  function sync() { if (!orb) return; var ok = ready && !failed && orb.classList.contains('kdo-scale0') && !root().hasAttribute('data-god'); orb.classList.toggle('kd-earth-on', ok); if (ok) { if (reduce) { try { draw(); } catch (e) {} } else start(); } else stop(); }
  function init() {
    orb = document.getElementById('sync-orb-btn'); if (!orb || cv) return;
    var FLAT = 'assets_qua_cau/trai-dat.webp';
    cv = document.createElement('canvas'); cv.className = 'kd-earth'; cv.setAttribute('aria-hidden', 'true');
    /* canvas theo kích thước hiển thị thật của quả cầu (không kéo giãn): bề rộng quả cầu x tỉ lệ màn hình, tối đa 2 */
    var dpr = Math.min(window.devicePixelRatio || 1, 2), ow = Math.round(orb.getBoundingClientRect().width || 160); cv.width = cv.height = Math.max(160, Math.min(Math.round(ow * dpr), 768));
    if (!window.KDGlobe) { failed = true; return; }
    try {
      gb = KDGlobe.mount(cv, {
        day: FLAT, night: 'assets_qua_cau/trai-dem.webp', now: nowF,
        gate: function () { return allowed(); }, gap: minGap,
        onfail: function () { failed = true; stop(); if (orb) orb.classList.remove('kd-earth-on'); }
      });
    } catch (e) { gb = null; }
    if (!gb) {
      /* máy không có WebGL: ảnh phẳng Trái Đất cắt tròn */
      flat = true; cv = document.createElement('img'); cv.className = 'kd-earth'; cv.alt = ''; cv.setAttribute('aria-hidden', 'true'); cv.src = FLAT;
      cv.onload = function () { ready = true; sync(); }; cv.onerror = function () { failed = true; };
    } else {
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fail(); });
      ready = true;
    }
    orb.insertBefore(cv, orb.firstChild);
    if (!flat) sync();
    try { new MutationObserver(sync).observe(orb, { attributes: true, attributeFilter: ['class'] }); new MutationObserver(function () { sync(); if (allowed()) start(); }).observe(root(), { attributes: true, attributeFilter: ['data-god', 'class'] }); } catch (e) {}
    try { io = new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; if (vis) start(); else stop(); }); io.observe(orb); } catch (e) {}
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  setTimeout(init, 1200);
})();
