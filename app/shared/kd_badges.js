/* K-DRIVE: biểu tượng vẽ tay (SVG) cho Điện Danh Dự, 3 mốc Vô Ngã và 9 mảnh vảy ở Đài Cửu Giới.
   Dùng: KDBadges.html(id, kích thước px) trả về chuỗi <svg>. Mỗi lần gọi đổi id gradient riêng nên đặt nhiều hình cùng trang vẫn đúng màu.
   Thêm biểu tượng mới: thêm một hàm vào ART (nhận tiền tố id u) và trả về phần ruột <svg viewBox="0 0 64 64">. */
(function () {
  var n = 0;
  /* 9 mảnh Hư Không: ảnh vảy vẽ sẵn ở assets/vay/vay_1..9.png (nền trong suốt), số 1 đến 9 vẽ đè ở giữa bằng chữ để luôn nét và đổi được */
  var BASE = ''; try { BASE = (document.currentScript && document.currentScript.src || '').replace(/shared\/kd_badges\.js.*$/, ''); } catch (e) {}
  function vay(id, size) {
    var k = +id.slice(4), h = size || 40, w = Math.round(h * 194 / 248);
    return '<svg viewBox="31 4 194 248" width="' + w + '" height="' + h + '" aria-hidden="true" focusable="false"><image href="' + BASE + 'assets/vay/vay_' + k + '.png" x="0" y="0" width="256" height="256"/><text x="128" y="172" text-anchor="middle" font-family="Be Vietnam Pro,Arial,sans-serif" font-size="84" font-weight="800" font-style="normal" fill="#fff" stroke="rgba(20,10,40,.78)" stroke-width="9" stroke-linejoin="round" paint-order="stroke">' + k + '</text></svg>';
  }
  var SCALE = 'M32 5C47 13 55 29 32 59C9 29 17 13 32 5Z';
  function g(u, id, a, b) { return '<linearGradient id="' + u + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
  function scale(u, a, b, glyph, stroke) {
    return '<defs>' + g(u, 's', a, b) + '</defs><path d="' + SCALE + '" fill="url(#' + u + 's)" stroke="' + (stroke || '#fff') + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M32 12C42 19 47 29 32 50" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>' + glyph;
  }
  var ART = {
    /* ---- Điện Danh Dự ---- */
    dn_tap: function (u) { return '<defs>' + g(u, 'b', '#e3a56a', '#8a4f22') + '</defs><circle cx="32" cy="32" r="26" fill="url(#' + u + 'b)" stroke="#ffe2bd" stroke-width="2.4"/><path d="M32 46V30" stroke="#2f6b2a" stroke-width="3" stroke-linecap="round"/><path d="M32 33c-1-8-8-10-14-8 1 8 7 11 14 8zM32 30c1-8 8-10 14-8-1 8-7 11-14 8z" fill="#7bd45a" stroke="#2f6b2a" stroke-width="1.6" stroke-linejoin="round"/>'; },
    dn_khung7: function (u) { var s = ''; for (var i = 0; i < 12; i++) { var a = i * 30 * Math.PI / 180; s += '<path d="M' + (32 + 22 * Math.sin(a) - 4).toFixed(1) + ' ' + (32 - 22 * Math.cos(a)).toFixed(1) + 'q4 -5 8 0" fill="none" stroke="#d7fff0" stroke-width="1.8" stroke-linecap="round" transform="rotate(' + (i * 30) + ' ' + (32 + 22 * Math.sin(a)).toFixed(1) + ' ' + (32 - 22 * Math.cos(a)).toFixed(1) + ')"/>'; } return '<defs>' + g(u, 'j', '#7fe8c0', '#1c8a64') + '</defs><circle cx="32" cy="32" r="27" fill="none" stroke="url(#' + u + 'j)" stroke-width="9"/><circle cx="32" cy="32" r="22.5" fill="none" stroke="#d7fff0" stroke-width="1.4" stroke-opacity=".8"/>' + s + '<circle cx="32" cy="32" r="31" fill="none" stroke="#0f5a40" stroke-width="1.2" stroke-opacity=".5"/>'; },
    dn_giunhip: function (u) { return '<defs>' + g(u, 'r', '#ffd36b', '#b0731a') + '</defs><path d="M32 4l22 8v18c0 14-10 24-22 30C20 54 10 44 10 30V12z" fill="url(#' + u + 'r)" stroke="#fff3c9" stroke-width="2.2" stroke-linejoin="round"/><path d="M15 33h9l4-10 6 20 4-10h11" fill="none" stroke="#5a2f08" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'; },
    dn_vophuc: function (u) { return '<circle cx="32" cy="32" r="30" fill="#e9e7f2" opacity=".35"/><path d="M12 18l12-8 8 10 8-10 12 8-6 12v24H18V30z" fill="#fff" stroke="#222" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 10l8 10 8-10" fill="none" stroke="#222" stroke-width="3.4" stroke-linejoin="round"/><path d="M18 40h28v6H18z" fill="#222"/><path d="M32 20v20" stroke="#222" stroke-width="2"/>'; },
    dn_tia: function (u) { return '<defs>' + g(u, 'h', '#7ff0ff', '#2a6fff') + '</defs><path d="M32 3l23 13v32L32 61 9 48V16z" fill="#0b1a3a" stroke="url(#' + u + 'h)" stroke-width="3" stroke-linejoin="round"/><path d="M36 10L20 36h10l-4 18 18-28H33z" fill="url(#' + u + 'h)" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>'; },
    dn_khung60: function (u) { var st = ''; [[12, 18], [50, 12], [54, 40], [10, 46], [30, 6], [30, 58]].forEach(function (p) { st += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#fff"/>'; }); return '<defs>' + g(u, 'v', '#2b2760', '#05050f') + '</defs><circle cx="32" cy="32" r="27" fill="none" stroke="url(#' + u + 'v)" stroke-width="9"/><circle cx="32" cy="32" r="22" fill="none" stroke="#9aa0ff" stroke-opacity=".7" stroke-width="1.4"/><circle cx="32" cy="32" r="30.5" fill="none" stroke="#c9ccff" stroke-opacity=".55" stroke-width="1.2"/><circle cx="32" cy="32" r="16" fill="none" stroke="#9aa0ff" stroke-opacity=".3" stroke-width="1"/>' + st; },
    /* ---- 3 mốc Vô Ngã ---- */
    ti_39: function (u) { return scale(u, '#7ffaf0', '#1a7a9a', '<circle cx="32" cy="34" r="6" fill="#fff"/><circle cx="32" cy="34" r="2.6" fill="#1a7a9a"/>', '#d6fffb'); },
    ti_79: function (u) { return '<defs>' + g(u, 'a', '#6a5cff', '#120a40') + '</defs><path d="M32 4l24 10v20c0 14-10 22-24 28C18 56 8 48 8 34V14z" fill="url(#' + u + 'a)" stroke="#cfc6ff" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 14l14 6v12c0 8-6 13-14 17-8-4-14-9-14-17V20z" fill="none" stroke="#cfc6ff" stroke-opacity=".8" stroke-width="1.8"/><circle cx="32" cy="30" r="5" fill="#cfc6ff"/>'; },
    ti_99: function (u) { var r = ''; for (var i = 0; i < 12; i++) r += '<path d="M32 4v9" stroke="#fff6c8" stroke-width="2.4" stroke-linecap="round" transform="rotate(' + (i * 30) + ' 32 32)"/>'; return '<defs><radialGradient id="' + u + 'c"><stop offset="0" stop-color="#fffbe0"/><stop offset=".6" stop-color="#ffd36b"/><stop offset="1" stop-color="#b8861a"/></radialGradient></defs>' + r + '<circle cx="32" cy="32" r="17" fill="url(#' + u + 'c)" stroke="#fff" stroke-width="2"/><path d="M22 36q4-12 10-4t10-6" fill="none" stroke="#7a4a08" stroke-width="2.6" stroke-linecap="round"/><circle cx="38" cy="26" r="2" fill="#7a4a08"/>'; }
  };
  window.KDBadges = {
    has: function (id) { return !!ART[id] || /^vay_[1-9]$/.test(id); },
    html: function (id, size) { if (/^vay_[1-9]$/.test(id)) return vay(id, size); var f = ART[id]; if (!f) return ''; var u = 'kdb' + (++n) + '_'; return '<svg viewBox="0 0 64 64" width="' + (size || 40) + '" height="' + (size || 40) + '" aria-hidden="true" style="display:block">' + f(u) + '</svg>'; }
  };
})();
