/* kd_fx.js — chất lượng đồ họa: 'low' (Máy yếu) / 'std' (Tiêu chuẩn, mặc định) / 'hi' (Cao).
   Lưu: kdrive_fx_low = '1' cho Máy yếu (giữ tương thích cũ), kdrive_fx_q = 'hi' cho bản Cao.
   Gắn class lên <html>: kdfx-low | kdfx-std | kdfx-hi, và kdfx-modal khi có bảng đang mở.
   - Khi có bảng mở: tạm dừng mọi hiệu ứng nền (mây, chim, sao, đom đóm, vòng sáng quả cầu).
   - Tiêu chuẩn: bớt hạt nền, bảng không làm mờ kính (nhẹ hơn). Cao: giữ làm mờ kính, nhiều hạt mưa, 60 khung/giây. */
(function () {
  'use strict';
  var root = document.documentElement;
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function mode() { return ls('kdrive_fx_low') === '1' ? 'low' : ls('kdrive_fx_q') === 'hi' ? 'hi' : 'std'; }
  var css = document.createElement('style');
  css.textContent =
    'html.kdfx-modal #kd-scene *,html.kdfx-modal .sync-orb *,html.kdfx-modal .sync-orb::before,html.kdfx-modal .sync-orb::after{animation-play-state:paused!important}' +
    'html.kdfx-std .pastel-modal,html.kdfx-low .pastel-modal{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(36,26,72,.5)!important}' +
    'html.kdfx-std #kd-scene .pollen:nth-child(n+7),html.kdfx-std #kd-scene .ff:nth-child(n+9),html.kdfx-std #kd-scene .star:nth-child(n+21){display:none}' +
    'html.kdfx-low #kd-scene .pollen,html.kdfx-low #kd-scene .ff,html.kdfx-low #kd-scene .shoot,html.kdfx-low #kd-scene .bird{display:none}' +
    'html.kdfx-low .pastel-modal,html.kdfx-low .quest-chip,html.kdfx-low .wx-chip{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
    /* Tiêu chuẩn và Máy yếu: bỏ các hiệu ứng lặp vô hạn bắt máy vẽ lại mỗi khung (đổi box-shadow, đổi background-position), giữ hình tĩnh cho đỡ nóng. Bản Cao giữ nguyên. */
    'html:not(.kdfx-hi) .sync-orb.urgent .orb-sub{animation:none!important;background-position:0 0!important}' +
    'html:not(.kdfx-hi) .comp-tab.new{animation:none!important;box-shadow:0 4px 12px rgba(60,30,90,.18),0 0 0 4px rgba(255,196,70,.3)!important}' +
    'html:not(.kdfx-hi) #quest-chip.vn-open:not(.vn-burst){animation:none!important;box-shadow:none!important;filter:drop-shadow(0 0 8px rgba(170,100,255,.6))}' +
    'html:not(.kdfx-hi) #quest-chip.vn u:nth-child(n+5){display:none}' +
    'html.kdfx-std .quest-chip,html.kdfx-std .wx-chip{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
    /* Hạt sáng quanh quả cầu và lá thời tiết: Tiêu chuẩn giảm một nửa, Máy yếu bỏ hẳn (mỗi hạt là một lớp đồ họa chạy riêng). Bản Cao giữ nguyên. */
    'html.kdfx-std .orb-fx i:nth-child(even){display:none}' +
    'html.kdfx-low .orb-fx{display:none!important}' +
    'html:not(.kdfx-hi) .orb-fx i.st{filter:none!important}' +
    'html.kdfx-std #kd-wx .pp i:nth-child(n+6){display:none}' +
    'html.kdfx-std #kd-wx .fogb.b2{display:none}' +
    'html.kdfx-low #kd-wx .fogb{display:none!important}' +
    'html.kdfx-low #kd-wx .pp{display:none!important}';
  document.head.appendChild(css);
  function paint() {
    var m = mode();
    root.classList.remove('kdfx-low', 'kdfx-std', 'kdfx-hi'); root.classList.add('kdfx-' + m);
    root.classList.toggle('kdj-calm', m === 'low');
    smil();
  }
  /* Hai viên ngọc vệ tinh (đồng hồ, cân) dùng SVG SMIL chạy vô hạn: mỗi khung hình bắt trình duyệt tính lại bố cục (~65 lần/giây khi Trạm đứng yên). Tiêu chuẩn và Máy yếu: đóng băng ở hình đầu cho đỡ nóng máy; Cao: chạy như cũ. */
  function smil() {
    var hi = mode() === 'hi';
    try { document.querySelectorAll('.jw3 svg, .sat svg').forEach(function (s) { try { if (hi) { if (s.animationsPaused && s.animationsPaused()) s.unpauseAnimations(); } else if (s.animationsPaused && !s.animationsPaused()) s.pauseAnimations(); } catch (e) {} }); } catch (e) {}
  }
  /* Bảng đang mở (hoặc lớp phủ toàn màn hình): mọi hiệu ứng lặp vô hạn phía sau (quả cầu, vệ tinh, nút Hành trình, thời tiết...) tạm dừng hẳn; đóng bảng thì chạy tiếp. */
  var OVER = '.pastel-modal.active, .kdp-ov.on, .kdcf-ov.on';
  var frozen = [], wasOver = false, lateT = 0;
  function freeze() {
    try {
      document.getAnimations().forEach(function (a) {
        try {
          if (a.playState !== 'running') return;
          var e = a.effect, tm = e && e.getTiming && e.getTiming();
          if (!tm || tm.iterations !== Infinity) return;
          var t = e.target;
          if (t && t.closest && t.closest(OVER)) return;
          a.pause(); frozen.push(a);
        } catch (x) {}
      });
    } catch (e) {}
  }
  function thaw() {
    clearTimeout(lateT);
    var f = frozen; frozen = [];
    f.forEach(function (a) { try { if (a.playState === 'paused') a.play(); } catch (e) {} });
  }
  var busy = false;
  function modalWatch() {
    if (busy) return; busy = true;
    requestAnimationFrame(function () {
      busy = false;
      var over = !!document.querySelector(OVER);
      root.classList.toggle('kdfx-modal', !!document.querySelector('.pastel-modal.active'));
      if (over !== wasOver) {
        wasOver = over;
        if (over) { freeze(); lateT = setTimeout(function () { if (wasOver) freeze(); }, 700); }
        else thaw();
      }
      smil();
    });
  }
  function startWatch() {
    try { new MutationObserver(modalWatch).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true }); } catch (e) {}
    modalWatch();
  }
  window.KDFx = {
    mode: mode,
    set: function (m) {
      if (m === 'low') lset('kdrive_fx_low', '1');
      else { lset('kdrive_fx_low', '0'); lset('kdrive_fx_q', m === 'hi' ? 'hi' : 'std'); }
      paint();
      try { window.dispatchEvent(new CustomEvent('kdfx', { detail: m })); } catch (e) {}
    },
    paint: paint
  };
  paint();
  if (document.body) startWatch(); else document.addEventListener('DOMContentLoaded', startWatch);
})();
