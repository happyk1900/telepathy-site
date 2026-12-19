/* ===== kd_icons.js: bộ icon riêng của K-DRIVE (thay emoji có sẵn của máy) =====
   Phong cách chung: nét bo tròn, lưới 24x24, nét chính theo màu chữ (currentColor), một chi tiết nhấn.
   Dùng:   KDIcons.svg('bolt')             -> chuỗi SVG (gắn vào innerHTML / template)
           <i data-kdi="bolt"></i>         -> tự thay bằng SVG khi trang nạp xong (hoặc gọi KDIcons.hydrate())
   Kích cỡ theo font-size của chỗ đặt (1em). Màu nhấn đổi bằng biến CSS --kdi-a. Ba màu Thủy/Hỏa/Phong: --kdi-w, --kdi-f, --kdi-v. */
(function () {
  'use strict';
  if (window.KDIcons) return;
  var P = {
    /* tia sét có vòng quỹ đạo nhỏ */
    bolt: '<circle class="f" cx="12" cy="12" r="9.2"/><path class="s" d="M13.4 4.6 7.6 13h4l-1 6.4 5.8-8.6h-4l1-6.2z"/>',
    /* vòng tiến độ: chỉ số & mục tiêu */
    ring: '<circle class="f" cx="12" cy="12" r="8.6"/><path class="a" d="M12 3.4a8.6 8.6 0 0 1 8.2 11.2"/><path class="s" d="M12 3.4a8.6 8.6 0 1 0 8.2 11.2" opacity=".35"/><circle class="d" cx="12" cy="12" r="2.2"/>',
    /* Tam Luân: ba vòng Thủy, Hỏa, Phong đan vào nhau */
    quad: '<circle class="a" cx="8.8" cy="8.8" r="5"/><circle class="w" cx="15.2" cy="8.8" r="5"/><circle class="fi" cx="8.8" cy="15.2" r="5"/><circle class="v" cx="15.2" cy="15.2" r="5"/>',
    trinity: '<circle class="w" cx="12" cy="8.3" r="5"/><circle class="fi" cx="8" cy="15.2" r="5"/><circle class="v" cx="16" cy="15.2" r="5"/>',
    journal: '<rect class="f s" x="5" y="3" width="14" height="18" rx="3"/><path class="s" d="M9.2 3v18"/><path class="s" d="M12.6 8.2h3.2M12.6 12h3.2"/><path class="d" d="M13.2 3h3.6v6.4l-1.8-1.4-1.8 1.4z"/>',
    speaker: '<path class="f s" d="M4 9.6h3.2L12 5.6v12.8l-4.8-4H4z"/><path class="a" d="M15.4 9.2a4.2 4.2 0 0 1 0 5.6"/><path class="a" d="M18 6.6a8 8 0 0 1 0 10.8"/>',
    speakeroff: '<path class="f s" d="M4 9.6h3.2L12 5.6v12.8l-4.8-4H4z"/><path class="a" d="m16 9.6 4.4 4.8M20.4 9.6 16 14.4"/>',
    watch: '<path class="s" d="M9 7.2 9.8 3h4.4l.8 4.2M9 16.8 9.8 21h4.4l.8-4.2"/><rect class="f s" x="6.8" y="7" width="10.4" height="10" rx="3.6"/><path class="a" d="M12 9.8V12l1.8 1.3"/>',
    scale: '<rect class="f s" x="3.8" y="3.8" width="16.4" height="16.4" rx="5"/><path class="s" d="M8 10.6a4 4 0 0 1 8 0"/><path class="a" d="m12 10.6 1.9-1.7"/><path class="s" d="M8.6 15.6h6.8"/>',
    bag: '<path class="f s" d="M6.2 8.4h11.6l-1 11.6H7.2z"/><path class="s" d="M9 8.4V7a3 3 0 0 1 6 0v1.4"/><path class="a" d="M10 12.4a2 2 0 0 0 4 0"/>',
    closet: '<rect class="f s" x="5" y="3.6" width="14" height="16.8" rx="2"/><path class="s" d="M12 3.6v16.8"/><path class="a" d="M9.6 11.2v2M14.4 11.2v2"/><path class="s" d="M7.4 20.4v1.2M16.6 20.4v1.2"/>',
    lock: '<rect class="f s" x="5" y="10.6" width="14" height="10" rx="3"/><path class="s" d="M8.4 10.6V8a3.6 3.6 0 0 1 7.2 0v2.6"/><circle class="d" cx="12" cy="15.4" r="1.3"/>',
    bulb: '<path class="f s" d="M12 3.2a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2v.3h5v-.3c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.2z"/><path class="a" d="M9.8 19.2h4.4M10.6 21.4h2.8"/>',
    skip: '<path class="f s" d="M6.5 5.6 15.6 12l-9.1 6.4z"/><path class="a" d="M18.6 5.4v13.2"/>',
    shield: '<path class="f s" d="M12 3 19 5.6v5.5c0 4.2-2.8 7.4-7 9.2-4.2-1.8-7-5-7-9.2V5.6z"/><path class="a" d="m8.8 12.2 2.3 2.3 4.3-4.7"/>',
    /* quả cầu có quỹ đạo: "K-DRIVE là gì" */
    orbit: '<circle class="f s" cx="12" cy="12" r="5.2"/><ellipse class="s" cx="12" cy="12" rx="9.6" ry="3.6" transform="rotate(-24 12 12)" opacity=".8"/><circle class="d" cx="19.2" cy="8.1" r="1.5"/>',
    /* ngón tay chỉ */
    hand: '<path class="f s" d="M9.4 12.6V5.6a1.7 1.7 0 0 1 3.4 0v5.2a1.5 1.5 0 0 1 2.9.4 1.5 1.5 0 0 1 2.8.7v4.2c0 3.2-2.3 5.4-5.2 5.4h-1.5c-1.8 0-3-.8-3.9-2.1L5.6 15.8c-.8-1 .3-2.4 1.5-1.7l2.3 1.4z"/><path class="a" d="M7.2 6.4a5.2 5.2 0 0 1 1-2.6M16.6 6.4a5.2 5.2 0 0 0-1-2.6" opacity=".9"/>',
    sunrise: '<path class="s" d="M3.5 18h17M7 21.2h10"/><path class="f s" d="M7 18a5 5 0 0 1 10 0"/><path class="a" d="M12 6.4v2M5.4 9.2l1.4 1.4M18.6 9.2l-1.4 1.4"/>',
    pulse: '<circle class="f" cx="12" cy="12" r="9.2"/><path class="a" d="M3.4 12.4h4.2l2-4.6 3.8 8.6 2.2-4h5"/>',
    /* radar: ba vòng sóng, tia quét và một tín hiệu */
    radar: '<circle class="f" cx="12" cy="12" r="9"/><circle class="s" cx="12" cy="12" r="9"/><circle class="s" cx="12" cy="12" r="5" opacity=".5"/><path class="a" d="M12 12 18.2 5.8"/><circle class="d" cx="16.4" cy="16" r="1.5"/>',
    /* đồng đội: hai người kết nối */
    team: '<circle class="f s" cx="9" cy="8.6" r="3.2"/><path class="f s" d="M3.2 19c0-3.2 2.6-5.2 5.8-5.2s5.8 2 5.8 5.2z"/><path class="a" d="M15.4 5.6a3 3 0 0 1 0 6M17.2 14.2c2 .5 3.6 2.2 3.6 4.8h-3"/>',
    /* đồng Coin */
    coin: '<circle class="f s" cx="12" cy="12" r="8.6"/><circle class="s" cx="12" cy="12" r="6" opacity=".45"/><path class="a" d="M9.9 8.8v6.4M9.9 12.2l3.9-3.4M11.7 11l2.5 4.2"/>'
  };
  var CSS = '.kdi{width:1em;height:1em;display:inline-block;vertical-align:-.14em;flex:none;overflow:visible;' +
    '--kdi-a:#f5b82e;--kdi-w:#4cb8ff;--kdi-f:#ff7a59;--kdi-v:#4fd6a0}' +
    '.kdi .s,.kdi .a,.kdi .w,.kdi .fi,.kdi .v{fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.kdi .s{stroke:currentColor}.kdi .a{stroke:var(--kdi-a)}' +
    '.kdi .f{fill:currentColor;fill-opacity:.16;stroke:none}.kdi .f.s{stroke:currentColor}' +
    '.kdi .d{fill:var(--kdi-a);stroke:none}' +
    '.kdi .w{stroke:var(--kdi-w)}.kdi .fi{stroke:var(--kdi-f)}.kdi .v{stroke:var(--kdi-v)}';
  function injectCss() {
    if (document.getElementById('kdi-css')) return;
    var st = document.createElement('style'); st.id = 'kdi-css'; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }
  function svg(name, extra) {
    var body = P[name]; if (!body) return '';
    return '<svg class="kdi' + (extra ? ' ' + extra : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + body + '</svg>';
  }
  function hydrate(root) {
    injectCss();
    var list = (root || document).querySelectorAll('[data-kdi]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i]; if (el.getAttribute('data-kdi-done')) continue;
      var name = el.getAttribute('data-kdi');
      if (!P[name]) continue;
      el.innerHTML = svg(name); el.setAttribute('data-kdi-done', '1');
      if (el.tagName === 'I') el.style.display = 'inline-flex';
    }
  }
  injectCss();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { hydrate(); }); else hydrate();
  window.KDIcons = { svg: svg, hydrate: hydrate, names: Object.keys(P) };
})();
