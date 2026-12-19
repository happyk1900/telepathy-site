/* K-DRIVE · Biểu tượng 4 nhánh nghề (hộp "Bạn muốn đi theo nhánh nào?"): nét mảnh kiểu neon, tự vẽ bằng SVG, không ảnh ngoài, không emoji.
   Dùng: KDBranchArt.svg('office'|'service'|'labor'|'industry'|'study'|'home'). Màu lấy theo currentColor (CSS đặt màu cho từng nhánh). */
(function () {
  'use strict';
  function gear(cx, cy, r1, r2, n) {
    var d = '', i, step = Math.PI * 2 / n, w = step * .24, q, j, a;
    for (i = 0; i < n; i++) {
      a = i * step; q = [[a - w * 1.6, r1], [a - w, r2], [a + w, r2], [a + w * 1.6, r1]];
      for (j = 0; j < 4; j++) d += (i === 0 && j === 0 ? 'M' : 'L') + (cx + Math.cos(q[j][0]) * q[j][1]).toFixed(1) + ' ' + (cy + Math.sin(q[j][0]) * q[j][1]).toFixed(1);
    }
    return d + 'Z';
  }
  var ART = {
    office: '<rect x="7" y="16" width="34" height="23" rx="4"/><path d="M18 16v-3a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3"/><path d="M7 26c6 3 11 4.5 17 4.5S35 29 41 26"/><rect x="21" y="25" width="6" height="7" rx="1.6"/>',
    service: '<path d="M12 18l1.8 17.5a3 3 0 0 0 3 2.7h6.4a3 3 0 0 0 3-2.7L28 18"/><path d="M10 18h20"/><path d="M13 18v-3.5h14V18"/><path d="M21 14.5l2-6"/><circle cx="20" cy="28" r="3.6"/><rect x="34" y="15" width="7" height="13" rx="3.5"/><path d="M32 26a5.5 5.5 0 0 0 11 0"/><path d="M37.5 31.5V37M34 37.5h7"/>',
    labor: '<circle cx="12" cy="35" r="4.2"/><circle cx="35" cy="35" r="4.2"/><path d="M16.2 35h14.6"/><path d="M31 35l-3-9h-9"/><path d="M33 21l2.4 10.6"/><path d="M30 20.5h6"/><rect x="7" y="20" width="12" height="9" rx="1.8"/><path d="M3 31h4M4 35h3"/><circle cx="40" cy="11" r="5"/><path d="M42.2 8.8l-1.7 4.4-3.8 1.7 1.7-4.4z"/>',
    industry: '<path d="' + gear(17, 30, 9, 12.5, 8) + '"/><circle cx="17" cy="30" r="3.8"/><path d="M40 11v28M35 39h10"/><path d="M36 17l8 6M44 17l-8 6M36 25l8 6M44 25l-8 6"/><path d="M26 11h21M30 11v8"/><circle cx="30" cy="21" r="1.6"/>',
    home: '<path d="M6 24L24 8l18 16"/><path d="M11 21v19a3 3 0 0 0 3 3h20a3 3 0 0 0 3-3V21"/><path d="M24 36c-5-3-7-5-7-7.6 0-1.8 1.4-3.2 3.1-3.2 1.6 0 3 .9 3.9 2.3.9-1.4 2.3-2.3 3.9-2.3 1.7 0 3.1 1.4 3.1 3.2 0 2.6-2 4.6-7 7.6z"/>',
    study: '<path d="M24 9l20 10-20 10L4 19z"/><path d="M13 25v8c0 3.2 5.4 6 11 6s11-2.8 11-6v-8"/><path d="M44 19v12"/><circle cx="44" cy="33" r="2"/><path d="M24 29v6"/>'
  };
  var UI = (function () { try { var u = document.currentScript && document.currentScript.src; if (u && /shared\/[^\/]*$/.test(u)) return u.replace(/shared\/[^\/]*$/, 'assets/ui/'); } catch (e) {} return 'assets/ui/'; })();
  window.KDBranchArt = {
    has: function (k) { return !!ART[k]; },
    svg: function (k) {
      if (!ART[k]) return '';
      return '<img src="' + UI + 'br_' + k + '.webp" alt="" width="48" height="48" draggable="false">';   /* icon 3D vẽ sẵn (assets/ui/br_*.webp) */
      var KI = { office: 'briefcase', service: 'cup', labor: 'box', industry: 'gear', study: 'cap', home: 'house' };
      if (window.KDIco && KDIco.names.indexOf(KI[k]) >= 0) return KDIco.html(KI[k], 40);   /* loại 1: phẳng tô màu */
      /* vẽ thẳng bằng SVG nét mảnh: sắc ở mọi độ phân giải (ảnh webp 128px cũ bị vỡ trên màn đặc) */
      return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ART[k] + '</svg>';
    }
  };
})();
