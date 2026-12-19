/* ===== kd_stage_own2.js: sân khấu riêng của 6 bạn đồng hành còn lại (Hát + DJ) =====
   Lumina, Aether, Mèo Mecha, Cáo Lượng Tử, Sư Tử Hoa Sen, Thần Long Hoàng Kim.
   Nạp SAU kd_stage_own.js và TRƯỚC kd_stage.js. Mở rộng KDStageOwn (has / build / css), không sửa file gốc.
   Mỗi cảnh: nền thế giới + đạo cụ + chính linh vật (kdMascot, không cầm mic) + hiệu ứng nhảy theo nhịp (--bt).
   Bản DJ có đếm ngược 3-2-1 rồi drop (data-ph do kd_stage.js đặt). */
(function () {
  'use strict';
  var base = window.KDStageOwn || { has: function () { return false; }, build: function () { return ''; }, css: function () { return ''; } };
  var IDS = ['lumina', 'aether', 'cat_mecha', 'fox_quantum', 'lion_zen', 'dragon_gold'];
  var R = function (a, b) { return a + Math.random() * (b - a); };
  var RN = function (a, b) { return R(a, b).toFixed(0); };

  /* ---------- đồ dùng chung ---------- */
  function stars(n, y1, c) { var s = '', i; for (i = 0; i < n; i++) s += '<circle class="tw" style="animation-delay:-' + R(0, 3).toFixed(1) + 's" cx="' + RN(0, 390) + '" cy="' + RN(0, y1) + '" r="' + R(.5, 1.5).toFixed(1) + '" fill="' + (c || '#fff') + '" opacity="' + R(.35, .95).toFixed(2) + '"/>'; return s; }
  function lg(id, a, b, c) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/>' + (c ? '<stop offset=".55" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/>' : '<stop offset="1" stop-color="' + b + '"/>') + '</linearGradient>'; }
  function rg(id, a, b) { return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '" stop-opacity="0"/></radialGradient>'; }
  function rip(cx, cy, rx, ry, n, col, w) { var s = '', i; for (i = 0; i < n; i++) s += '<ellipse class="rp a" style="transform-origin:' + cx + 'px ' + cy + 'px;--d:' + (-i * 1) + '" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2.4) + '"/>'; return s; }
  function mist(y, col) { return '<g class="mst a"><ellipse cx="60" cy="' + y + '" rx="150" ry="16" fill="' + (col || '#fff') + '" opacity=".16"/><ellipse cx="320" cy="' + (y + 10) + '" rx="170" ry="18" fill="' + (col || '#fff') + '" opacity=".14"/><ellipse cx="560" cy="' + y + '" rx="150" ry="16" fill="' + (col || '#fff') + '" opacity=".16"/></g>'; }
  function mas(ch, dy) {   /* linh vật ở giữa sân khấu, thân nhún theo nhịp */
    var m = ''; try { m = kdMascot(ch, 4); } catch (e) {}
    m = m.replace(/<svg /, '<svg x="85" y="' + (292 + (dy || 0)) + '" width="220" height="220" overflow="visible" ');
    return '<g class="mw a" style="transform-origin:195px ' + (500 + (dy || 0)) + 'px">' + m + '</g>';
  }
  function pads(x, y, w, cols, c1, c2) { var s = '', i, j; for (i = 0; i < cols; i++) for (j = 0; j < 2; j++) s += '<rect class="pd a" style="--d:' + (-((i + j * 2) % 4) * .25) + '" x="' + (x + i * (w / cols)) + '" y="' + (y + j * 22) + '" width="' + (w / cols - 5) + '" height="17" rx="4" fill="' + ((i + j) % 2 ? c1 : c2) + '"/>'; return s; }
  function orbit(cx, cy, rx, ry, n, r, col, rev) { var s = '', i; for (i = 0; i < n; i++) s += '<g class="orb a ' + (rev ? 'rv' : '') + '" style="transform-origin:' + cx + 'px ' + cy + 'px;animation-delay:calc(var(--bt) * -' + (i * 16 / n) + ')"><circle cx="' + (cx + rx) + '" cy="' + cy + '" r="' + r + '" fill="' + col + '" style="filter:drop-shadow(0 0 6px ' + col + ')"/></g>'; return s; }
  function petal(cx, cy, ang, len, col, st) { return '<path class="pt a" style="transform-origin:' + cx + 'px ' + cy + 'px;--r:' + ang + 'deg" transform="rotate(' + ang + ' ' + cx + ' ' + cy + ')" d="M' + cx + ' ' + cy + ' Q' + (cx - len * .34) + ' ' + (cy - len * .55) + ' ' + cx + ' ' + (cy - len) + ' Q' + (cx + len * .34) + ' ' + (cy - len * .55) + ' ' + cx + ' ' + cy + 'Z" fill="' + col + '" stroke="' + st + '" stroke-width="1.6"/>'; }

  /* ---------- 1. LUMINA: phi công tiên phong, trạm không gian ---------- */
  function lumina(dj) {
    var s = '<defs>' + lg('lm_sk', '#0b0626', '#2b1260', '#6a2a86') + rg('lm_n1', '#ff8ad1', '#ff8ad1') + rg('lm_n2', '#7a5cff', '#7a5cff') + rg('lm_gl', '#bfe8ff', '#bfe8ff') + '<clipPath id="lm_pt"><circle cx="195" cy="360" r="150"/></clipPath></defs>';
    s += '<rect width="390" height="780" fill="url(#lm_sk)"/>' + stars(70, 600);
    s += '<circle cx="90" cy="170" r="150" fill="url(#lm_n1)" opacity=".38"/><circle cx="320" cy="260" r="170" fill="url(#lm_n2)" opacity=".4"/>';
    /* cửa sổ tròn nhìn ra tinh vân */
    s += '<g clip-path="url(#lm_pt)"><rect x="40" y="200" width="320" height="320" fill="#1a0c45"/><g class="neb a" style="transform-origin:195px 360px"><circle cx="150" cy="320" r="90" fill="url(#lm_n1)" opacity=".7"/><circle cx="250" cy="400" r="100" fill="url(#lm_n2)" opacity=".8"/>' + stars(20, 520, '#ffe6fb') + '</g>' +
      '<g class="sat a" style="--d:0"><rect x="-30" y="300" width="22" height="8" rx="2" fill="#cfd8ff"/><rect x="-40" y="296" width="10" height="16" fill="#7de8ff"/><rect x="-8" y="296" width="10" height="16" fill="#7de8ff"/></g><g class="sat a" style="--d:-9"><rect x="-30" y="420" width="18" height="7" rx="2" fill="#ffd1f0"/><rect x="-38" y="416" width="8" height="15" fill="#ff8ad1"/></g></g>';
    s += '<circle cx="195" cy="360" r="150" fill="none" stroke="#c9cff2" stroke-width="12"/><circle cx="195" cy="360" r="156" fill="none" stroke="#6a6fa8" stroke-width="3"/>';
    for (var i = 0; i < 12; i++) s += '<circle cx="' + (195 + 150 * Math.cos(i * Math.PI / 6)).toFixed(1) + '" cy="' + (360 + 150 * Math.sin(i * Math.PI / 6)).toFixed(1) + '" r="3.4" fill="#ff8ad1"/>';
    if (!dj) {   /* khoang lái kính cầu */
      s += '<circle cx="195" cy="420" r="128" fill="url(#lm_gl)" opacity=".16"/><path d="M80 420 A115 115 0 0 1 310 420" fill="none" stroke="#e8f6ff" stroke-width="3" opacity=".8"/><path d="M110 360 A100 100 0 0 1 160 310" fill="none" stroke="#fff" stroke-width="5" opacity=".6" stroke-linecap="round"/>';
      s += '<path d="M30 640 Q195 560 360 640 L390 780 L0 780Z" fill="#12113a"/><path d="M30 640 Q195 560 360 640" fill="none" stroke="#7de8ff" stroke-width="3"/>';
      for (i = 0; i < 9; i++) s += '<circle class="bl a" style="--d:' + (-i * .3) + '" cx="' + (70 + i * 31) + '" cy="' + (650 + Math.abs(i - 4) * 5) + '" r="4" fill="' + (i % 2 ? '#ff8ad1' : '#7de8ff') + '"/>';
    } else {   /* bàn điều khiển radar vũ trụ 3D */
      s += '<g opacity=".95"><ellipse cx="195" cy="600" rx="170" ry="40" fill="#0a0a30" stroke="#7de8ff" stroke-width="2"/>' + rip(195, 600, 170, 40, 3, '#ff8ad1', 3) +
        '<ellipse cx="195" cy="600" rx="110" ry="26" fill="none" stroke="#7de8ff" stroke-width="2" stroke-dasharray="6 8"/><g transform="translate(195 600) scale(1 .235)"><g><path d="M0 0 L170 -34 A174 174 0 0 1 170 34Z" fill="#7de8ff" opacity=".4"/><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="3.2s" repeatCount="indefinite"/></g></g></g>';
      s += '<g class="hud a" style="--d:0"><rect x="14" y="420" width="64" height="96" rx="8" fill="#0b1a4a" stroke="#7de8ff" stroke-width="1.6" opacity=".9"/><path d="M24 440 h44 M24 456 h30 M24 472 h40 M24 488 h22" stroke="#7de8ff" stroke-width="2" opacity=".8"/></g><g class="hud a" style="--d:-.5"><rect x="312" y="400" width="64" height="110" rx="8" fill="#2a0a45" stroke="#ff8ad1" stroke-width="1.6" opacity=".9"/><circle cx="344" cy="440" r="18" fill="none" stroke="#ff8ad1" stroke-width="2"/><path d="M322 480 h44 M322 494 h28" stroke="#ff8ad1" stroke-width="2"/></g>';
    }
    return s + mas('lumina') + (dj ? '' : '') + mist(690, '#9aa8ff');
  }

  /* ---------- 2. AETHER: linh hồn sao, hồ gương ---------- */
  function aether(dj) {
    var s = '<defs>' + lg('ae_sk', '#070b2e', '#1d1a63', '#5b4aa8') + lg('ae_wt', '#2a2480', '#0a1245', '#050824') + rg('ae_gl', '#ffe27a', '#ffe27a') + '</defs>';
    s += '<rect width="390" height="780" fill="url(#ae_sk)"/>' + stars(110, 540, '#fff7d0');
    s += '<g class="wtr' + (dj ? ' hue a' : '') + '"><rect y="560" width="390" height="220" fill="url(#ae_wt)"/><path d="M0 560 H390" stroke="#b9a6ff" stroke-width="2" opacity=".8"/>' + stars(60, 220, '#ffe27a').replace(/cy="(\d+)"/g, function (m, v) { return 'cy="' + (570 + (+v)) + '"'; }) + '<g opacity=".25">' + [0, 1, 2, 3].map(function (i) { return '<ellipse cx="195" cy="' + (590 + i * 40) + '" rx="' + (150 + i * 20) + '" ry="5" fill="none" stroke="#b9a6ff" stroke-width="1.4"/>'; }).join('') + '</g>';
    s += rip(195, 580, 130, 20, 4, dj ? '#8fd3f4' : '#ffe27a', 2.6) + '</g>';
    if (!dj) {   /* ngôi sao nhỏ lơ lửng trước ngực (không cầm) */
      s += '<g class="stp a" style="transform-origin:300px 470px"><path d="M300 440 L307 462 L330 464 L312 478 L318 500 L300 487 L282 500 L288 478 L270 464 L293 462Z" fill="#ffe27a" stroke="#fff7d0" stroke-width="1.6" style="filter:drop-shadow(0 0 10px #ffe27a)"/></g>';
    } else {
      s += orbit(195, 440, 130, 0, 5, 9, '#8fd3f4') + orbit(195, 470, 100, 0, 4, 7, '#ffe27a', 1);
      s += '<g class="shs">' + [0, 1, 2].map(function (i) { return '<path class="sh a" style="--d:' + (-i * 1.6) + ';--y:' + (90 + i * 70) + 'px" d="M-70 0 L10 0" stroke="#fff7d0" stroke-width="3" stroke-linecap="round" transform="translate(' + (60 + i * 90) + ' 0)"/>'; }).join('') + '</g>';
    }
    s += mas('aether', -12);
    /* bóng phản chiếu dưới mặt nước */
    s += '<g opacity=".28" style="transform-origin:195px 580px;transform:scaleY(-.55)"><g>' + (function () { var m = ''; try { m = kdMascot('aether', 4); } catch (e) {} return m.replace(/<svg /, '<svg x="85" y="280" width="220" height="220" overflow="visible" '); })() + '</g></g>';
    return s + mist(560, '#b9a6ff');
  }

  /* ---------- 3. MÈO MECHA: hacker neon, hẻm mưa ---------- */
  function mecha(dj) {
    var s = '<defs>' + lg('mc_sk', '#05030f', '#140a35', '#2a0d4a') + '</defs><rect width="390" height="780" fill="url(#mc_sk)"/>';
    var wl = '';
    wl += '<rect x="-10" y="120" width="96" height="560" fill="#0b0720"/><rect x="304" y="90" width="100" height="590" fill="#0b0720"/>';
    wl += '<rect class="ng a" style="--d:0" x="14" y="190" width="14" height="150" rx="5" fill="none" stroke="#ff4fa0" stroke-width="3.4"/><rect class="ng a" style="--d:-.7" x="40" y="260" width="30" height="14" rx="5" fill="none" stroke="#5be3ff" stroke-width="3.4"/><rect class="ng a" style="--d:-1.3" x="322" y="170" width="52" height="14" rx="5" fill="none" stroke="#5be3ff" stroke-width="3.4"/><rect class="ng a" style="--d:-.3" x="338" y="210" width="14" height="110" rx="5" fill="none" stroke="#ff4fa0" stroke-width="3.4"/>';
    wl += '<path d="M120 640 L120 420 M270 640 L270 440" stroke="#1c1348" stroke-width="10"/><path d="M95 430 H145 M245 450 H295" stroke="#1c1348" stroke-width="7"/>';
    s += wl + '<rect y="640" width="390" height="140" fill="#07041a"/><rect y="640" width="390" height="3" fill="#5be3ff"/><rect y="646" width="390" height="60" fill="#ff4fa0" opacity=".12"/>';
    s += '<g class="rn a" opacity=".5">' + (function () { var t = '', i; for (i = 0; i < 40; i++) t += '<path d="M' + RN(0, 390) + ' ' + RN(-40, 700) + ' l-6 26" stroke="#bfe8ff" stroke-width="1.2"/>'; return t; })() + '</g>';
    if (!dj) {   /* ngồi vắt vẻo trên biển neon */
      s += '<rect x="80" y="506" width="230" height="22" rx="10" fill="#1b0f40" stroke="#ff4fa0" stroke-width="3.4" style="filter:drop-shadow(0 0 10px #ff4fa0)"/><path d="M110 528 V560 M280 528 V560" stroke="#5be3ff" stroke-width="4"/>';
      s += '<g class="spk a"><path d="M90 440 l-14 -22 l22 8 l4 -22 l12 22" stroke="#ffd36b" stroke-width="2.4" fill="none"/></g>';
    } else {   /* thùng loa cơ khí + hai cánh tay robot chà đĩa */
      s += '<rect x="60" y="520" width="270" height="130" rx="14" fill="#10102e" stroke="#5be3ff" stroke-width="3"/><circle class="cn a" style="transform-origin:130px 585px" cx="130" cy="585" r="44" fill="#1b1b55" stroke="#5be3ff" stroke-width="3"/><circle class="cn a" style="transform-origin:260px 585px" cx="260" cy="585" r="44" fill="#1b1b55" stroke="#ff4fa0" stroke-width="3"/><circle cx="130" cy="585" r="14" fill="#5be3ff"/><circle cx="260" cy="585" r="14" fill="#ff4fa0"/>';
      s += '<g class="arm a" style="transform-origin:48px 600px"><path d="M60 600 L22 540 L52 504" stroke="#9db6dd" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle class="vn a" style="transform-origin:46px 492px" cx="46" cy="492" r="26" fill="#0b0720" stroke="#5be3ff" stroke-width="3"/><circle cx="46" cy="492" r="8" fill="#ff4fa0"/><path d="M46 470 a22 22 0 0 1 20 12" stroke="#5be3ff" stroke-width="2" fill="none"/></g>';
      s += '<g class="arm a rv" style="transform-origin:342px 600px"><path d="M330 600 L368 540 L338 504" stroke="#9db6dd" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle class="vn a" style="transform-origin:344px 492px" cx="344" cy="492" r="26" fill="#0b0720" stroke="#ff4fa0" stroke-width="3"/><circle cx="344" cy="492" r="8" fill="#5be3ff"/></g>';
      s += pads(110, 668, 170, 4, '#5be3ff', '#ff4fa0');
      s += '<g class="gli a" opacity=".0"><rect x="0" y="260" width="390" height="10" fill="#5be3ff"/><rect x="40" y="330" width="300" height="6" fill="#ff4fa0"/><rect x="0" y="400" width="390" height="12" fill="#5be3ff"/></g>';
    }
    return s + mas('cat_mecha', dj ? -12 : -4);
  }

  /* ---------- 4. CÁO LƯỢNG TỬ: pháp sư tinh quái, cõi hai mặt trăng ---------- */
  function cao(dj) {
    var s = '<defs>' + lg('cx_sk', '#08051f', '#1b0f4a', '#3a1f6a') + rg('cx_m1', '#ffb0e0', '#ff7ac8') + rg('cx_m2', '#a8f0ff', '#5be3ff') + '</defs><rect width="390" height="780" fill="url(#cx_sk)"/>' + stars(80, 640, '#fff0c8');
    s += '<g class="mn a" style="--d:0;transform-origin:70px 220px"><circle cx="70" cy="220" r="96" fill="url(#cx_m1)" opacity=".55"/><circle cx="70" cy="220" r="70" fill="#ffc9ea" opacity=".9"/><circle cx="48" cy="200" r="12" fill="#e89cc8"/><circle cx="88" cy="244" r="16" fill="#e89cc8"/></g>';
    s += '<g class="mn a" style="--d:-.5;transform-origin:330px 190px"><circle cx="330" cy="190" r="86" fill="url(#cx_m2)" opacity=".55"/><circle cx="330" cy="190" r="62" fill="#c8f6ff" opacity=".9"/><circle cx="312" cy="176" r="10" fill="#8cd0e0"/><circle cx="350" cy="214" r="14" fill="#8cd0e0"/></g>';
    s += '<g class="fl a" opacity=".8">' + (function () { var t = '', i; for (i = 0; i < 18; i++) t += '<text x="' + RN(10, 380) + '" y="' + RN(60, 700) + '" font-size="12" font-family="monospace" fill="' + (i % 2 ? '#9b6bff' : '#ff9a4d') + '" opacity=".6">' + (i % 3 ? '01' : '10') + '</text>'; return t; })() + '</g>';
    if (!dj) {
      s += '<ellipse cx="195" cy="560" rx="140" ry="30" fill="#1a1050" stroke="#9b6bff" stroke-width="3"/><ellipse cx="195" cy="560" rx="104" ry="20" fill="none" stroke="#ff9a4d" stroke-width="2" stroke-dasharray="5 7"/><g class="spin a" style="transform-origin:195px 560px"><ellipse cx="195" cy="560" rx="122" ry="25" fill="none" stroke="#ffd36b" stroke-width="2" stroke-dasharray="3 14"/></g>';
      s += [[60, 470], [330, 500], [346, 420]].map(function (p, i) { return '<g class="gf a" style="--d:' + (-i * .6) + '"><path d="M' + p[0] + ' ' + p[1] + ' q-16 -22 0 -46 q16 24 0 46z" fill="#5bd0ff" opacity=".85" style="filter:drop-shadow(0 0 10px #5bd0ff)"/></g>'; }).join('');
      s += '<g class="fn a" style="transform-origin:96px 440px"><path d="M96 480 L56 410 Q96 380 136 410Z" fill="#2a1b6a" stroke="#ffd36b" stroke-width="2"/><path d="M96 480 L72 414 M96 480 L96 396 M96 480 L120 414" stroke="#ffd36b" stroke-width="1.4"/><text x="82" y="430" font-size="9" font-family="monospace" fill="#5bd0ff">0101</text></g>';
    } else {
      s += '<g class="spin a" style="transform-origin:110px 580px"><ellipse cx="110" cy="580" rx="100" ry="24" fill="#1a1050" stroke="#9b6bff" stroke-width="3"/><ellipse cx="110" cy="580" rx="70" ry="16" fill="none" stroke="#ff9a4d" stroke-width="2" stroke-dasharray="6 6"/></g><g class="spin a rv" style="transform-origin:280px 580px"><ellipse cx="280" cy="580" rx="100" ry="24" fill="#1a1050" stroke="#5be3ff" stroke-width="3"/><ellipse cx="280" cy="580" rx="70" ry="16" fill="none" stroke="#ffd36b" stroke-width="2" stroke-dasharray="6 6"/></g>';
      s += '<g class="lz a">' + [-1, 1].map(function (d) { return [-34, -12, 10].map(function (a, i) { return '<path d="M' + (195 + d * 50) + ' 440 L' + (195 + d * (200 + i * 30)) + ' ' + (330 + a * 6) + '" stroke="' + (d < 0 ? '#ff7ac8' : '#5be3ff') + '" stroke-width="3" stroke-linecap="round" style="filter:drop-shadow(0 0 8px ' + (d < 0 ? '#ff7ac8' : '#5be3ff') + ')"/>'; }).join(''); }).join('') + '</g>';
      s += rip(195, 580, 150, 34, 3, '#ffd36b', 3);
    }
    return s + mas('fox_quantum', dj ? 12 : 26);
  }

  /* ---------- 5. SƯ TỬ HOA SEN: võ sư thiền, đạo viện trong sương ---------- */
  function sutu(dj) {
    var s = '<defs>' + lg('sl_sk', '#2a1f55', '#8a5a9a', '#ffd6b8') + '</defs><rect width="390" height="780" fill="url(#sl_sk)"/>' + stars(26, 260, '#fff1e0');
    s += '<circle cx="290" cy="190" r="56" fill="#fff1e0" opacity=".85"/>';
    s += '<path d="M0 470 L60 340 L120 420 L190 300 L270 430 L330 350 L390 440 V640 H0Z" fill="#3a2a68" opacity=".75"/><path d="M0 520 L90 420 L170 500 L250 400 L330 490 L390 430 V640 H0Z" fill="#251a50" opacity=".9"/>';
    s += '<g><path d="M250 520 V400 M320 520 V400" stroke="#d6283a" stroke-width="10"/><path d="M236 408 H334 M246 430 H324" stroke="#d6283a" stroke-width="9" stroke-linecap="round"/><path d="M228 400 Q285 384 342 400" stroke="#ffd36b" stroke-width="5" fill="none"/></g>';
    s += '<path d="M0 360 Q50 330 110 360 M0 392 Q70 372 130 394" stroke="#143a2a" stroke-width="5" fill="none"/><path d="M390 330 Q340 310 280 336" stroke="#143a2a" stroke-width="5" fill="none"/>';
    s += mist(520, '#fff1e0') + mist(580, '#ffd6e6');
    s += '<rect y="640" width="390" height="140" fill="#1a1238"/><rect y="640" width="390" height="3" fill="#ffd36b" opacity=".6"/>';
    var pet = '';
    if (!dj) { [-60, -30, 0, 30, 60].forEach(function (a) { pet += petal(195, 600, a, 96, '#ffd6e6', '#c98aa8'); }); pet += '<ellipse cx="195" cy="604" rx="120" ry="22" fill="#e8d6c4" stroke="#9a7a5a" stroke-width="3"/>'; }
    else { [-80, -50, -20, 20, 50, 80].forEach(function (a, i) { pet += petal(195, 600, a, 112, '#ffd36b', '#8a5a12'); }); pet += '<ellipse cx="195" cy="606" rx="130" ry="24" fill="#c98a1a" stroke="#fff1e0" stroke-width="3"/>'; }
    s += pet;
    if (!dj) { s += orbit(195, 440, 120, 0, 8, 6, '#ffd36b') + rip(195, 606, 130, 24, 3, '#ffd6e6', 2.4); }
    else {
      s += '<g class="tk a" style="transform-origin:46px 590px"><ellipse cx="46" cy="560" rx="38" ry="12" fill="#e8b868" stroke="#7a3a12" stroke-width="3"/><path d="M8 560 V620 Q46 640 84 620 V560" fill="#a8421c" stroke="#7a3a12" stroke-width="3"/></g><g class="tk a" style="transform-origin:344px 590px;--d:-.5"><ellipse cx="344" cy="560" rx="38" ry="12" fill="#e8b868" stroke="#7a3a12" stroke-width="3"/><path d="M306 560 V620 Q344 640 382 620 V560" fill="#a8421c" stroke="#7a3a12" stroke-width="3"/></g>';
      s += rip(195, 450, 140, 60, 3, '#fff1e0', 3.4);
    }
    return s + mas('lion_zen', dj ? 40 : 46);
  }

  /* ---------- 6. THẦN LONG HOÀNG KIM: hoàng đế, cung điện mây vàng ---------- */
  function rong(dj) {
    var s = '<defs>' + lg('dg_sk', '#3a0d12', '#c9602a', '#ffc93c') + rg('dg_au', '#fff2a8', '#ffc93c') + '</defs><rect width="390" height="780" fill="url(#dg_sk)"/>';
    s += '<circle cx="195" cy="380" r="200" fill="url(#dg_au)" opacity="' + (dj ? .7 : .5) + '" class="pul a"/>';
    s += '<g fill="#7a1c10" opacity=".9"><path d="M20 520 V400 L60 360 L100 400 V520Z"/><path d="M290 520 V380 L335 336 L380 380 V520Z"/><path d="M110 520 V430 L195 380 L280 430 V520Z"/></g><path d="M100 430 Q195 360 290 430" stroke="#ffc93c" stroke-width="5" fill="none"/><path d="M10 400 Q60 340 110 400 M280 380 Q335 316 390 380" stroke="#ffc93c" stroke-width="4" fill="none"/>';
    s += '<g class="cld a" opacity=".9"><ellipse cx="60" cy="560" rx="120" ry="26" fill="#ffe08a" opacity=".5"/><ellipse cx="330" cy="580" rx="140" ry="28" fill="#ffd36b" opacity=".5"/><ellipse cx="200" cy="640" rx="200" ry="34" fill="#ffc93c" opacity=".45"/></g>';
    s += [[40, 250], [350, 280], [90, 330], [310, 380], [200, 220]].map(function (p, i) { return '<g class="ln a" style="--d:' + (-i * .5) + '"><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="15" ry="19" fill="#d6283a" stroke="#ffc93c" stroke-width="2.4" style="filter:drop-shadow(0 0 10px #ff6a3d)"/><path d="M' + p[0] + ' ' + (p[1] + 19) + ' v18" stroke="#ffc93c" stroke-width="2.4"/></g>'; }).join('');
    if (!dj) {   /* thuyền rồng mạ vàng */
      s += '<g class="bt a" style="transform-origin:195px 600px"><path d="M40 560 Q195 640 350 560 L330 600 Q195 650 60 600Z" fill="#e5922a" stroke="#fff2a8" stroke-width="3"/><path d="M40 560 Q10 530 32 500 Q54 512 46 540" fill="#ffc93c" stroke="#fff2a8" stroke-width="3"/><circle cx="36" cy="510" r="5" fill="#3fc1b5"/><path d="M350 560 Q376 546 366 520" stroke="#fff2a8" stroke-width="3" fill="none"/></g>';
    } else {   /* ngai vàng nâng cao, rồng vàng phun pháo hoa */
      s += '<path d="M120 640 H270 V600 H150Z" fill="#a8421c"/><path d="M120 560 Q195 440 270 560 L270 600 H120Z" fill="#e5922a" stroke="#fff2a8" stroke-width="3"/><path d="M110 600 H280 V640 H110Z" fill="#ffc93c" stroke="#fff2a8" stroke-width="3"/>';
      s += '<g class="dr a" style="transform-origin:40px 520px"><path d="M10 640 C40 600 0 560 40 520 S20 460 60 430" stroke="#ffc93c" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="62" cy="428" r="10" fill="#ffc93c"/></g><g class="dr a rv" style="transform-origin:350px 520px"><path d="M380 640 C350 600 390 560 350 520 S370 460 330 430" stroke="#ffc93c" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="328" cy="428" r="10" fill="#ffc93c"/></g>';
      s += [[70, 300], [320, 260], [195, 190]].map(function (p, i) { return '<g class="fw a" style="--d:' + (-i * 1.3) + ';transform-origin:' + p[0] + 'px ' + p[1] + 'px">' + (function () { var l = '', k; for (k = 0; k < 12; k++) l += '<path d="M' + p[0] + ' ' + p[1] + ' l' + (30 * Math.cos(k * Math.PI / 6)).toFixed(1) + ' ' + (30 * Math.sin(k * Math.PI / 6)).toFixed(1) + '" stroke="' + (k % 2 ? '#fff2a8' : '#ff6a3d') + '" stroke-width="3" stroke-linecap="round"/>'; return l; })() + '</g>'; }).join('');
    }
    s += mas('dragon_gold', dj ? -2 : 40);
    if (dj) {   /* kính mát vương giả + bàn mixer */
      s += '<g transform="translate(0 50)"><g class="mw a" style="transform-origin:195px 450px"><path d="M148 345 Q150 370 175 370 Q192 370 192 348Z M198 348 Q198 370 215 370 Q240 370 242 345Z" fill="#0b0b12" stroke="#ffc93c" stroke-width="2"/><path d="M190 350 H200" stroke="#ffc93c" stroke-width="3"/></g></g>';
      s += '<rect x="70" y="650" width="250" height="40" rx="10" fill="#2a0d12" stroke="#ffc93c" stroke-width="3"/><circle class="cn a" style="transform-origin:130px 670px" cx="130" cy="670" r="14" fill="#ffc93c"/><circle class="cn a" style="transform-origin:260px 670px;--d:-.4" cx="260" cy="670" r="14" fill="#ffc93c"/><rect x="170" y="662" width="50" height="8" rx="4" fill="#d6283a"/>';
    }
    return s;
  }

  var SCENES = { lumina: lumina, aether: aether, cat_mecha: mecha, fox_quantum: cao, lion_zen: sutu, dragon_gold: rong };
  var LABEL = { lumina: 'owl', aether: 'owa', cat_mecha: 'owm', fox_quantum: 'owf', lion_zen: 'ows', dragon_gold: 'owd' };

  var CSS = '' +
    '#kd-stage .owx{position:absolute;inset:0;overflow:hidden;pointer-events:none;--m:#ff8ad1;--c:#7de8ff}' +
    '#kd-stage .owx .scn{position:absolute;inset:0;width:100%;height:100%}' +
    '#kd-stage .owx .cd{position:absolute;left:0;right:0;top:17%;text-align:center;font:800 64px/1 system-ui;color:#fff;text-shadow:0 0 22px var(--m),0 0 46px var(--c);opacity:0;transform:scale(.8);transition:opacity .2s,transform .2s}' +
    '#kd-stage .owx .cd.on{opacity:1;transform:scale(1)}' +
    '#kd-stage .owx .a{transform-box:view-box}' +
    '#kd-stage .owx .tw{animation:owxTw 3s ease-in-out infinite}' +
    '@keyframes owxTw{50%{opacity:.25}}' +
    /* linh vật: Hát đung đưa chậm, DJ nhún theo nhịp */
    '#kd-stage.sing .owx .mw{animation:owxSway calc(var(--bt,.8s) * 4) ease-in-out infinite}' +
    '#kd-stage.dj .owx .mw{animation:owxBounce var(--bt,.45s) ease-in-out infinite}' +
    '#kd-stage.dj[data-ph=drop] .owx .mw{animation-name:owxBounceBig}' +
    '@keyframes owxSway{0%,100%{transform:translateY(0) rotate(-2.4deg)}50%{transform:translateY(-9px) rotate(2.4deg)}}' +
    '@keyframes owxBounce{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-16px) scale(.98,1.03)}}' +
    '@keyframes owxBounceBig{0%,100%{transform:translateY(2px) scale(1.04,.96)}50%{transform:translateY(-30px) scale(.96,1.06)}}' +
    /* sóng nước / vòng xung */
    '#kd-stage .owx .rp{animation:owxRip calc(var(--bt,.8s) * 4) ease-out infinite;animation-delay:calc(var(--bt,.8s) * var(--d,0))}' +
    '@keyframes owxRip{0%{transform:scale(.25);opacity:.95}100%{transform:scale(1.25);opacity:0}}' +
    '#kd-stage .owx .spin{animation:owxSpin calc(var(--bt,.8s) * 16) linear infinite}#kd-stage .owx .spin.rv,#kd-stage .owx .orb.rv,#kd-stage .owx .arm.rv{animation-direction:reverse}' +
    '#kd-stage.dj .owx .spin{animation-duration:calc(var(--bt,.45s) * 12)}' +
    '@keyframes owxSpin{to{transform:rotate(360deg)}}' +
    '#kd-stage .owx .orb{animation:owxSpin calc(var(--bt,.8s) * 16) linear infinite}' +
    '#kd-stage.dj .owx .orb{animation-duration:calc(var(--bt,.45s) * 12)}' +
    '#kd-stage .owx .swp{animation:owxSpin calc(var(--bt,.45s) * 8) linear infinite}' +
    '#kd-stage .owx .pul{transform-origin:195px 380px;animation:owxPul calc(var(--bt,.5s) * 2) ease-in-out infinite}' +
    '@keyframes owxPul{50%{transform:scale(1.1)}}' +
    '#kd-stage .owx .bl{animation:owxBl calc(var(--bt,.8s) * 2) ease-in-out infinite;animation-delay:calc(var(--bt,.8s) * var(--d,0))}' +
    '@keyframes owxBl{50%{opacity:.2}}' +
    '#kd-stage .owx .hud,#kd-stage .owx .ng{animation:owxFlick calc(var(--bt,.8s) * 3) steps(2,end) infinite;animation-delay:calc(var(--bt,.8s) * var(--d,0))}' +
    '@keyframes owxFlick{0%,100%{opacity:1}45%{opacity:.35}55%{opacity:1}80%{opacity:.6}}' +
    '#kd-stage .owx .sat{animation:owxSat calc(var(--bt,.8s) * 40) linear infinite;animation-delay:calc(var(--bt,.8s) * var(--d,0))}' +
    '@keyframes owxSat{from{transform:translateX(0)}to{transform:translateX(440px)}}' +
    '#kd-stage .owx .neb{animation:owxSpin calc(var(--bt,.8s) * 120) linear infinite}' +
    '#kd-stage .owx .mst{animation:owxMst calc(var(--bt,.8s) * 40) ease-in-out infinite alternate}' +
    '@keyframes owxMst{to{transform:translateX(-90px)}}' +
    /* Aether */
    '#kd-stage .owx .hue{animation:owxHue calc(var(--bt,.45s) * 32) linear infinite}' +
    '@keyframes owxHue{0%,100%{filter:hue-rotate(-55deg) saturate(1.3)}50%{filter:hue-rotate(45deg) saturate(1.5)}}' +
    '#kd-stage .owx .stp{animation:owxStar calc(var(--bt,.8s) * 4) ease-in-out infinite}' +
    '@keyframes owxStar{50%{transform:translateY(-12px) rotate(10deg) scale(1.1)}}' +
    '#kd-stage .owx .sh{animation:owxShoot calc(var(--bt,.45s) * 8) ease-in infinite;animation-delay:calc(var(--bt,.45s) * var(--d,0));opacity:0}' +
    '@keyframes owxShoot{0%{transform:translate(260px,-40px);opacity:0}10%{opacity:1}60%{transform:translate(-120px,160px);opacity:0}100%{opacity:0}}' +
    /* Mèo Mecha */
    '#kd-stage .owx .rn{animation:owxRain .5s linear infinite}@keyframes owxRain{to{transform:translate(-14px,60px)}}' +
    '#kd-stage .owx .cn{animation:owxCone var(--bt,.45s) ease-out infinite}@keyframes owxCone{0%{transform:scale(1.16)}100%{transform:scale(1)}}' +
    '#kd-stage .owx .vn{animation:owxSpin calc(var(--bt,.45s) * 4) linear infinite}' +
    '#kd-stage .owx .arm{animation:owxArm calc(var(--bt,.45s) * 2) ease-in-out infinite}@keyframes owxArm{50%{transform:rotate(-7deg)}}' +
    '#kd-stage .owx .pd{animation:owxPad calc(var(--bt,.45s) * 4) steps(1,end) infinite;animation-delay:calc(var(--bt,.45s) * var(--d,0));opacity:.35}' +
    '@keyframes owxPad{0%{opacity:1}30%,100%{opacity:.3}}' +
    '#kd-stage .owx .gli{opacity:0}#kd-stage.dj[data-ph=drop] .owx .gli{animation:owxGli calc(var(--bt,.45s) * 2) steps(2,end) infinite}' +
    '@keyframes owxGli{0%{opacity:.55;transform:translateX(-12px)}50%{opacity:0}100%{opacity:.5;transform:translateX(16px)}}' +
    '#kd-stage .owx .spk{animation:owxFlick calc(var(--bt,.8s) * 1) steps(2,end) infinite}' +
    /* Cáo */
    '#kd-stage .owx .mn{animation:owxPul calc(var(--bt,.8s) * 4) ease-in-out infinite;animation-delay:calc(var(--bt,.8s) * var(--d,0))}' +
    '#kd-stage.dj .owx .mn{animation-duration:calc(var(--bt,.45s) * 2)}' +
    '#kd-stage .owx .gf{animation:owxGf calc(var(--bt,.8s) * 2) ease-in-out infinite;animation-delay:calc(var(--bt,.8s) * var(--d,0))}@keyframes owxGf{50%{transform:translateY(-14px) scale(1.12);opacity:.6}}' +
    '#kd-stage .owx .fn{animation:owxFan calc(var(--bt,.8s) * 4) ease-in-out infinite}@keyframes owxFan{50%{transform:rotate(14deg) translateY(-8px)}}' +
    '#kd-stage .owx .fl{animation:owxFl calc(var(--bt,.8s) * 8) ease-in-out infinite}@keyframes owxFl{50%{transform:translateY(-24px)}}' +
    '#kd-stage .owx .lz{opacity:.45;animation:owxLz var(--bt,.45s) ease-in-out infinite}@keyframes owxLz{50%{opacity:1}}' +
    /* Sư tử */
    '#kd-stage .owx .pt{transition:transform .4s}#kd-stage.dj .owx .pt{animation:owxPt var(--bt,.45s) ease-in-out infinite}@keyframes owxPt{50%{transform:rotate(calc(var(--r) * 1.18))}}' +
    '#kd-stage .owx .tk{animation:owxTk calc(var(--bt,.45s) * 2) ease-out infinite;animation-delay:calc(var(--bt,.45s) * var(--d,0) * -1)}@keyframes owxTk{0%{transform:scale(1.14)}100%{transform:scale(1)}}' +
    /* Rồng vàng */
    '#kd-stage .owx .ln{animation:owxLn calc(var(--bt,.8s) * 4) ease-in-out infinite;animation-delay:calc(var(--bt,.8s) * var(--d,0))}@keyframes owxLn{50%{transform:translateY(-12px)}}' +
    '#kd-stage .owx .cld{animation:owxMst calc(var(--bt,.8s) * 30) ease-in-out infinite alternate}' +
    '#kd-stage .owx .bt{animation:owxSway calc(var(--bt,.8s) * 4) ease-in-out infinite}' +
    '#kd-stage .owx .dr{animation:owxDr calc(var(--bt,.45s) * 4) ease-in-out infinite}@keyframes owxDr{50%{transform:rotate(7deg) scaleY(1.05)}}' +
    '#kd-stage .owx .fw{animation:owxFw calc(var(--bt,.45s) * 8) ease-out infinite;animation-delay:calc(var(--bt,.45s) * var(--d,0));opacity:0}@keyframes owxFw{0%{transform:scale(.2);opacity:1}60%{opacity:1}100%{transform:scale(1.8);opacity:0}}' +
    '#kd-stage.lowfx .owx *{animation:none!important;filter:none!important}';

  window.KDStageOwn = {
    has: function (ch) { return SCENES[ch] ? true : base.has(ch); },
    build: function (ch, dj) {
      if (!SCENES[ch]) return base.build(ch, dj);
      return '<div class="kds-own owx ' + LABEL[ch] + '"><svg class="scn" viewBox="0 0 390 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + SCENES[ch](!!dj) + '</svg><div class="cd"></div></div>';
    },
    css: function () { return base.css() + '\n' + CSS; }
  };
})();
