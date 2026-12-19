/* ===== kd_tiles.js: ô icon dùng chung cho các hộp thoại (icon nét mảnh tự vẽ, không emoji, không tải gì từ ngoài) =====
   KDTiles.ico('lock', 22)            -> chuỗi <svg> (màu theo currentColor)
   KDTiles.grid([{i:'lock',t:'Tiêu đề',s:'Dòng phụ',c:'blue'}], cols)   -> HTML lưới ô; c: violet | gold | green | blue */
(function () {
  'use strict';
  if (window.KDTiles) return;
  var P = {
    briefcase: '<rect x="3" y="7.5" width="18" height="12.5" rx="3"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3.2 12.6c3 1.6 5.8 2.3 8.8 2.3s5.8-.7 8.8-2.3"/><rect x="10.4" y="11.8" width="3.2" height="3.4" rx=".9" fill="currentColor"/>',
    brain: '<path d="M12 5.2a3 3 0 0 0-5.4-1 3.2 3.2 0 0 0-2.3 4.3A3.3 3.3 0 0 0 5 13.9a3.2 3.2 0 0 0 3.6 4.4A2.9 2.9 0 0 0 12 19.2zM12 5.2a3 3 0 0 1 5.4-1 3.2 3.2 0 0 1 2.3 4.3A3.3 3.3 0 0 1 19 13.9a3.2 3.2 0 0 1-3.6 4.4A2.9 2.9 0 0 1 12 19.2z"/><path d="M8.2 9.5c1.2 0 2 .8 2.2 2M15.8 9.5c-1.2 0-2 .8-2.2 2M8 14.4c1.3-.2 2.2.4 2.5 1.5M16 14.4c-1.3-.2-2.2.4-2.5 1.5" stroke-width="1.5"/>',
    bolt: '<path d="M13.5 2.8L5.2 13.2h6.2l-1 8 8.4-10.8h-6.3z"/><path d="M19 3.5v3M17.5 5h3" stroke-width="1.4"/>',
    target: '<circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4.4"/><circle cx="11" cy="13" r="1" fill="currentColor"/><path d="M11 13l8-8M15.6 4.4h4v4"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M4 10h16"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    arrows: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
    pinoff: '<g class="kdt-bounce"><path d="M12 21s-6.3-5.4-6.3-10.6a6.3 6.3 0 0 1 12.6 0C18.3 15.6 12 21 12 21z" fill="currentColor" fill-opacity=".28"/><circle cx="12" cy="10.2" r="2.4" fill="currentColor" stroke="none"/></g><path class="kdt-draw" d="M4 4l16 16" stroke="#FF8A80" stroke-width="2.2"/>',
    useroff: '<g class="kdt-sway"><circle cx="12" cy="8" r="3.6" fill="currentColor" fill-opacity=".28"/><path d="M5 20.5c0-3.6 3-6 7-6s7 2.4 7 6" fill="currentColor" fill-opacity=".28"/></g><path class="kdt-draw" d="M4 4l16 16" stroke="#FF8A80" stroke-width="2.2"/>',
    clock: '<circle cx="12" cy="12" r="8.6" fill="currentColor" fill-opacity=".22"/><path d="M12 3.4v1.2M12 19.4v1.2M3.4 12h1.2M19.4 12h1.2" stroke-width="1.5"/><path d="M12 12V8" stroke-width="2.1"/><g class="kdt-spin" style="transform-origin:12px 12px;animation-duration:5s"><path d="M12 12l4 2.4" stroke-width="2"/></g><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
    toggle: '<rect x="2.8" y="7.5" width="18.4" height="9" rx="4.5" fill="currentColor" fill-opacity=".3"/><circle class="kdt-slide" cx="7.5" cy="12" r="3" fill="currentColor" stroke="none"/>',
    sparkle: '<path d="M12 3l2 5.5L19.5 10 14 12l-2 5.5L10 12 4.5 10 10 8.5z"/><path d="M19 17l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    coffee: '<path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v2M12 3v2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    cloudsun: '<g class="kdt-spin" style="transform-origin:8.5px 8.5px"><path d="M8.5 1.6v1.9M1.6 8.5h1.9M3.6 3.6l1.3 1.3M13.4 3.6l-1.3 1.3" stroke="#FFD54A" stroke-width="1.9"/></g><circle cx="8.5" cy="8.5" r="3.3" fill="#FFD54A" stroke="#FFD54A" stroke-width="1.4"/><g class="kdt-float"><path d="M8 20.2h9.6a3.6 3.6 0 0 0 .4-7.2 5.2 5.2 0 0 0-10 1.4A3.1 3.1 0 0 0 8 20.2z" fill="#fff" stroke="#fff" stroke-width="1.4"/></g>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z"/>',
    bed: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    scale: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10a4.5 4 0 0 1 7 0M12 10l1.8-2"/>',
    watch: '<rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6l.6-3h4.8l.6 3M9 18l.6 3h4.8l.6-3"/>',
    chat: '<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4 3.5V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>',
    flag: '<path d="M5 21V4M5 5h11l-2 4 2 4H5"/>'
  };
  var F = {
    briefcase: '<rect x="3" y="7.5" width="18" height="12.5" rx="3"/>',
    brain: '<path d="M12 5.2a3 3 0 0 0-5.4-1 3.2 3.2 0 0 0-2.3 4.3A3.3 3.3 0 0 0 5 13.9a3.2 3.2 0 0 0 3.6 4.4A2.9 2.9 0 0 0 12 19.2zM12 5.2a3 3 0 0 1 5.4-1 3.2 3.2 0 0 1 2.3 4.3A3.3 3.3 0 0 1 19 13.9a3.2 3.2 0 0 1-3.6 4.4A2.9 2.9 0 0 1 12 19.2z"/>',
    bolt: '<path d="M13.5 2.8L5.2 13.2h6.2l-1 8 8.4-10.8h-6.3z"/>',
    target: '<circle cx="11" cy="13" r="8"/>'
  };
  function ico(n, z) { z = z || 22; return '<svg viewBox="0 0 24 24" width="' + z + '" height="' + z + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (F[n] ? '<g fill="currentColor" stroke="none" opacity=".24">' + F[n] + '</g>' : '') + (P[n] || P.sparkle) + '</svg>'; }
  function grid(a, cols) {
    return '<div class="kdt-g" style="grid-template-columns:repeat(' + (cols || 2) + ',minmax(0,1fr))">' + a.map(function (x) {
      var KF = { pinoff: 'pin', useroff: 'user', clock: 'clock', toggle: 'toggle', lock: 'lock', moon: 'moon', sun: 'sun' }, flat = window.KDIco && KF[x.i] && KDIco.names.indexOf(KF[x.i]) >= 0;   /* loại 1: phẳng tô màu */
      return '<div class="kdt-c"><span class="kdt-i kdt-' + (x.c || 'violet') + '">' + (flat ? KDIco.html(KF[x.i], 30) : ico(x.i, 27)) + '</span><b>' + x.t + '</b>' + (x.s ? '<small>' + x.s + '</small>' : '') + '</div>';
    }).join('') + '</div>';
  }
  var css = '.kdt-g{display:grid;gap:9px;margin:12px 0 0;text-align:left}.kdt-c{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:12px 11px;min-width:0}' +
    '.kdt-i{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;margin-bottom:8px}.kdt-violet{background:rgba(124,92,255,.22);color:#cbbcff}.kdt-gold{background:rgba(246,198,55,.2);color:#ffd45a}.kdt-green{background:rgba(79,209,165,.2);color:#7ee8b0}.kdt-blue{background:rgba(74,157,255,.2);color:#9cc8ff}.kdt-pink{background:rgba(255,138,110,.2);color:#FF9E8A}.kdt-i svg{filter:drop-shadow(0 0 5px currentColor)}' +
    '.kdt-c b{display:block;font:700 14px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#FFE4A8;text-wrap:pretty}.kdt-c small{display:block;font:500 12px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#B0AEC7;margin-top:2px;text-wrap:pretty}' +
    '.kdt-i svg,.kdcf-hero svg{overflow:visible}.kdt-i svg g,.kdcf-hero svg g,.kdt-i svg .kdt-slide,.kdt-i svg .kdt-draw{transform-box:fill-box;transform-origin:center}' +
    '.kdt-i{animation:kdtDance 2.6s ease-in-out infinite}.kdt-c:nth-child(2) .kdt-i{animation-delay:.3s}.kdt-c:nth-child(3) .kdt-i{animation-delay:.6s}.kdt-c:nth-child(4) .kdt-i{animation-delay:.9s}' +
    '.kdcf-hero{animation:kdtHero 3s ease-in-out infinite}' +
    '.kdt-i svg g.kdt-spin,.kdcf-hero svg g.kdt-spin{transform-box:view-box}.kdt-spin{animation:kdtSpin 9s linear infinite}.kdt-float{animation:kdtFloat 3s ease-in-out infinite}.kdt-bounce{animation:kdtBounce 1.5s ease-in-out infinite}.kdt-sway{animation:kdtSway 2.4s ease-in-out infinite}.kdt-slide{animation:kdtSlide 2.2s ease-in-out infinite}.kdt-draw{stroke-dasharray:24;animation:kdtDraw 2.6s ease-in-out infinite}' +
    '@keyframes kdtDance{0%,100%{transform:rotate(0) scale(1)}20%{transform:rotate(-7deg) scale(1.08)}50%{transform:translateY(-3px) rotate(0) scale(1.1)}75%{transform:rotate(7deg) scale(1.06)}}' +
    '@keyframes kdtHero{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-4px) rotate(-4deg)}65%{transform:translateY(-2px) rotate(4deg)}}' +
    '@keyframes kdtSpin{to{transform:rotate(360deg)}}@keyframes kdtFloat{0%,100%{transform:translateX(0)}50%{transform:translateX(2.2px) translateY(-1px)}}' +
    '@keyframes kdtBounce{0%,100%{transform:translateY(0) scaleY(1)}40%{transform:translateY(-2.5px) scaleY(1.06)}60%{transform:translateY(0) scaleY(.94)}}' +
    '@keyframes kdtSway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}@keyframes kdtSlide{0%,100%{transform:translateX(0)}50%{transform:translateX(9px)}}' +
    '@keyframes kdtDraw{0%{stroke-dashoffset:24;opacity:.2}35%,80%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:24;opacity:.2}}' +
    'html.kdfx-low .kdt-i,html.kdfx-low .kdcf-hero,html.kdfx-low .kdt-spin,html.kdfx-low .kdt-float,html.kdfx-low .kdt-bounce,html.kdfx-low .kdt-sway,html.kdfx-low .kdt-slide,html.kdfx-low .kdt-draw{animation:none}' +
    '@media (prefers-reduced-motion:reduce){.kdt-i,.kdcf-hero,.kdt-spin,.kdt-float,.kdt-bounce,.kdt-sway,.kdt-slide,.kdt-draw{animation:none}}' +
    '.kdt-g.three .kdt-c b{white-space:nowrap;font-size:13px}.kdt-g.three .kdt-c{text-align:center;padding:12px 6px}.kdt-g.three .kdt-i{margin:0 auto 6px}';
  /* icon đứng yên (không rung, không nhảy) và cùng một tông: ô sáng trung tính viền vàng nhạt */
  css += '.kdt-i,.kdcf-hero,.kdt-spin,.kdt-float,.kdt-bounce,.kdt-sway,.kdt-slide,.kdt-draw{animation:none!important}' +
    '.kdt-i.kdt-violet,.kdt-i.kdt-gold,.kdt-i.kdt-green,.kdt-i.kdt-blue,.kdt-i.kdt-pink{background:rgba(255,255,255,.08);color:#ffd45a;border:1px solid rgba(255,212,90,.28)}';
  var s = document.createElement('style'); s.textContent = css; (document.head || document.documentElement).appendChild(s);
  window.KDTiles = { ico: ico, grid: grid };
})();
