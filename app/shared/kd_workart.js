/* K-DRIVE: ảnh nền cho 3 nơi làm việc (xưởng, giao vận, bán lẻ), mỗi nơi một cảnh gốc cận cảnh, đổi sắc sáng/trưa/chiều. Không có cảnh đêm.
   KDWorkArt.svg('factory'|'driver'|'retail'|'tea'|'realestate'|'livestream'|'security'|'construction'|'homemaker'|'community', 0|1|2) -> chuỗi <svg> viewBox 360x640 */
(function () {
  'use strict';
  var PER = [
    { sky: ['#a9d8f5', '#fde8c8'], sun: '#ffd98a', tint: 'rgba(255,214,150,.10)', shade: .28, lamp: '#fff3c4' },
    { sky: ['#58b0f2', '#d9eefc'], sun: '#fffbd6', tint: 'rgba(255,255,255,.06)', shade: .18, lamp: '#ffffff' },
    { sky: ['#f08a5d', '#ffd0a0'], sun: '#ff8a4d', tint: 'rgba(255,120,60,.16)', shade: .38, lamp: '#ffd9a0' }
  ];
  function head(id, P) {
    return '<defs><linearGradient id="s' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + P.sky[0] + '"/><stop offset="1" stop-color="' + P.sky[1] + '"/></linearGradient>' +
      '<linearGradient id="v' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#150b34" stop-opacity="0"/><stop offset="1" stop-color="#150b34" stop-opacity="' + P.shade + '"/></linearGradient>' +
      '<radialGradient id="g' + id + '" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + P.sun + '" stop-opacity=".9"/><stop offset="1" stop-color="' + P.sun + '" stop-opacity="0"/></radialGradient></defs>';
  }
  function win(x, y, c, r, w, g, on, lit) { var s = ''; for (var j = 0; j < r; j++) for (var i = 0; i < c; i++) s += '<rect x="' + (x + i * (w + g)) + '" y="' + (y + j * (w + g)) + '" width="' + w + '" height="' + w + '" rx="1.5" fill="' + (((i * 5 + j * 3) % 6 === 0) ? lit : on) + '"/>'; return s; }
  function box(x, y, w, h, c, d) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + c + '"/><rect x="' + x + '" y="' + (y + h * .38) + '" width="' + w + '" height="' + Math.max(3, h * .1) + '" fill="' + d + '"/><rect x="' + (x + w * .12) + '" y="' + (y + h * .62) + '" width="' + (w * .3) + '" height="' + (h * .16) + '" rx="1.5" fill="#fff" opacity=".85"/>'; }
  var S = {
    factory: function (P) {
      /* Xưởng may mặc: tường be, cửa cuốn, hai dãy bàn máy may, giá treo áo, kệ vải, bàn là ở tiền cảnh */
      function mach(x, y, k, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><rect x="0" y="14" width="46" height="8" rx="2" fill="' + c + '"/><rect x="2" y="0" width="12" height="16" rx="3" fill="' + c + '"/><rect x="2" y="0" width="38" height="8" rx="3" fill="' + c + '"/><rect x="34" y="6" width="5" height="16" fill="#8d94a3"/><rect x="10" y="22" width="30" height="3" fill="#6b7280"/></g>'; }
      function table(x, y, w, k) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (7 * k) + '" rx="2" fill="#d9c9a8"/><rect x="' + x + '" y="' + (y + 7 * k) + '" width="' + w + '" height="' + (4 * k) + '" fill="#a8946d"/><rect x="' + (x + 4) + '" y="' + (y + 11 * k) + '" width="4" height="' + (24 * k) + '" fill="#6b5f48"/><rect x="' + (x + w - 8) + '" y="' + (y + 11 * k) + '" width="4" height="' + (24 * k) + '" fill="#6b5f48"/>'; }
      var o = '<rect width="360" height="640" fill="#efe3cd"/>';
      /* trần và dầm */
      o += '<rect width="360" height="58" fill="#c9b58f"/><path d="M0 58H360" stroke="#a8946d" stroke-width="4"/><path d="M120 0l22 58h-26zM250 0l-22 58h26z" fill="#b39e76"/><rect x="40" y="30" width="92" height="9" rx="4" fill="' + P.lamp + '"/><rect x="228" y="30" width="92" height="9" rx="4" fill="' + P.lamp + '"/>';
      /* cửa sổ có trời */
      o += '<rect x="22" y="84" width="82" height="96" rx="5" fill="#8a7650"/><rect x="29" y="91" width="68" height="82" rx="3" fill="url(#sF)"/><circle cx="62" cy="122" r="26" fill="url(#gF)"/><path d="M63 91v82M29 132h68" stroke="#8a7650" stroke-width="4"/>';
      /* cửa cuốn + dải vàng */
      o += '<rect x="128" y="94" width="104" height="132" fill="#c9bfa8"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return '<rect x="128" y="' + (94 + i * 12) + '" width="104" height="2.5" fill="#a89e86"/>'; }).join('') + '<rect x="122" y="88" width="116" height="8" fill="#8a7650"/><rect x="122" y="214" width="116" height="12" fill="#f2b705"/>';
      /* biển hiệu công ty gia đình MAZANO trên cửa cuốn */
      o += '<rect x="134" y="62" width="92" height="24" rx="5" fill="#1f3a86" stroke="#f2b705" stroke-width="2.5"/><text x="180" y="79.5" text-anchor="middle" font-size="15" letter-spacing="2" fill="#fff" font-family="Be Vietnam Pro,Arial,sans-serif" font-weight="800">MAZANO</text>';
      /* đồng hồ, biển hiệu, quạt */
      o += '<circle cx="270" cy="104" r="20" fill="#fff" stroke="#8a7650" stroke-width="4"/><path d="M270 104V91M270 104l9 5" stroke="#3a3350" stroke-width="2.5" stroke-linecap="round"/><rect x="300" y="86" width="40" height="46" rx="4" fill="#fff6d6" stroke="#8a7650" stroke-width="3"/><path d="M320 94l12 24H308z" fill="#f2b705" stroke="#3a3350" stroke-width="2" stroke-linejoin="round"/><rect x="318" y="102" width="4" height="9" fill="#3a3350"/>';
      /* giá treo áo bên trái */
      o += '<rect x="8" y="190" width="112" height="6" rx="3" fill="#6b7280"/><rect x="12" y="190" width="5" height="120" fill="#6b7280"/><rect x="112" y="190" width="5" height="120" fill="#6b7280"/>' + ['#e24b4a', '#2f7fd0', '#f2b705', '#5dca9a', '#9a6bd8', '#ff9a3c', '#e0527a'].map(function (c, i) { var x = 22 + i * 13; return '<path d="M' + x + ' 196l-5 6v50h12v-50z" fill="' + c + '"/><path d="M' + x + ' 196v-5" stroke="#6b7280" stroke-width="1.5"/>'; }).join('');
      /* kệ vải bên phải */
      o += '<rect x="244" y="150" width="112" height="170" rx="3" fill="#8a7650"/><rect x="250" y="156" width="100" height="158" fill="#6e5d3e"/>' + [0, 1, 2].map(function (r) { var y = 156 + r * 52, cols = [['#e24b4a', '#2f7fd0', '#f2b705'], ['#5dca9a', '#9a6bd8', '#ff9a3c'], ['#2f7fd0', '#e0527a', '#5dca9a']][r]; return '<rect x="250" y="' + (y + 50) + '" width="100" height="4" fill="#8a7650"/>' + cols.map(function (c, i) { return '<rect x="' + (254 + i * 31) + '" y="' + (y + 22) + '" width="28" height="28" rx="3" fill="' + c + '"/><rect x="' + (254 + i * 31) + '" y="' + (y + 12) + '" width="28" height="12" rx="3" fill="' + c + '" opacity=".75"/>'; }).join(''); }).join('');
      /* sàn xanh + vạch vàng */
      o += '<rect y="318" width="360" height="322" fill="#2f6f66"/><path d="M118 318L-40 640M242 318L400 640" stroke="#f2b705" stroke-width="7" stroke-linecap="round"/><rect y="318" width="360" height="6" fill="#1f4f48"/>';
      /* hai dãy bàn máy may lùi xa */
      o += table(4, 372, 96, 1) + mach(14, 350, 1, '#d8d4c6') + mach(54, 350, 1, '#d8d4c6') + table(260, 372, 96, 1) + mach(272, 350, 1, '#d8d4c6') + mach(310, 350, 1, '#d8d4c6');
      o += '<g fill="#8b94a8"><circle cx="40" cy="342" r="9"/><rect x="28" y="350" width="24" height="22" rx="8"/><circle cx="302" cy="342" r="9"/><rect x="290" y="350" width="24" height="22" rx="8"/></g><g fill="#a7b0c0"><rect x="30" y="338" width="20" height="6" rx="3"/><rect x="292" y="338" width="20" height="6" rx="3"/></g>';
      o += table(2, 440, 120, 1.3) + mach(14, 410, 1.3, '#e4e0d2') + mach(70, 410, 1.3, '#e4e0d2') + table(238, 440, 120, 1.3) + mach(250, 410, 1.3, '#e4e0d2') + mach(306, 410, 1.3, '#e4e0d2');
      o += '<g fill="#e0a85a"><circle cx="58" cy="400" r="11"/><circle cx="296" cy="400" r="11"/></g><g fill="#7f8aa3"><rect x="44" y="410" width="28" height="26" rx="9"/><rect x="282" y="410" width="28" height="26" rx="9"/></g>';
      /* tiền cảnh: bàn máy may lớn, ống chỉ, kéo, vải, rổ */
      o += '<rect x="0" y="520" width="360" height="120" fill="#1d3f3a"/><rect x="26" y="500" width="308" height="22" rx="6" fill="#e6d7b8"/><rect x="26" y="520" width="308" height="14" fill="#b8a47c"/><rect x="40" y="534" width="8" height="106" fill="#6b5f48"/><rect x="312" y="534" width="8" height="106" fill="#6b5f48"/>';
      o += '<g transform="translate(96 410)"><rect x="0" y="62" width="168" height="26" rx="6" fill="#e9e4d6"/><rect x="6" y="14" width="46" height="60" rx="10" fill="#e9e4d6"/><rect x="6" y="14" width="150" height="28" rx="12" fill="#e9e4d6"/><rect x="128" y="28" width="14" height="62" rx="3" fill="#9aa1b1"/><rect x="132" y="74" width="6" height="14" fill="#6b7280"/><circle cx="30" cy="38" r="12" fill="#cfc8b4"/><rect x="40" y="46" width="70" height="5" rx="2" fill="#cfc8b4"/><rect x="10" y="88" width="148" height="6" rx="2" fill="#bdb5a0"/></g>';
      o += '<path d="M178 498h76l-8 14h-60z" fill="#e24b4a"/><path d="M250 496h56l-4 16h-52z" fill="#2f7fd0"/><path d="M262 506h48v8h-48z" fill="#f2b705"/>';
      o += [['#e24b4a', 52], ['#5dca9a', 70], ['#2f7fd0', 88], ['#9a6bd8', 106]].map(function (a) { return '<rect x="' + a[1] + '" y="478" width="12" height="22" rx="2" fill="' + a[0] + '"/><rect x="' + (a[1] - 2) + '" y="476" width="16" height="4" rx="2" fill="#cfc8b4"/><rect x="' + (a[1] - 2) + '" y="498" width="16" height="4" rx="2" fill="#cfc8b4"/>'; }).join('');
      o += '<path d="M280 492l16 8m-16 0l16-8" stroke="#e24b4a" stroke-width="3" stroke-linecap="round"/><circle cx="278" cy="504" r="5" fill="none" stroke="#e24b4a" stroke-width="3"/><circle cx="298" cy="504" r="5" fill="none" stroke="#e24b4a" stroke-width="3"/>';
      /* bàn ủi + thớt ủi góc phải dưới */
      o += '<g transform="translate(220 556)"><rect x="0" y="22" width="120" height="14" rx="7" fill="#e9e4d6"/><rect x="14" y="36" width="5" height="50" fill="#8b94a8"/><rect x="98" y="36" width="5" height="50" fill="#8b94a8"/><path d="M26 22q-2-18 18-18h34q24 0 24 18z" fill="#6aa0c8"/><path d="M26 22q-2-18 18-18h34" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><path d="M60 4q4-14 18-10" stroke="#2f323f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M52 -8q-5-9 0-16M66 -8q-5-9 0-16" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
      o += '<rect x="0" y="598" width="360" height="42" fill="#102a26"/>';
      return o;
    },
    driver: function (P) {
      var o = '<rect width="360" height="640" fill="url(#sD)"/><circle cx="90" cy="120" r="80" fill="url(#gD)"/>';
      o += '<rect x="10" y="150" width="90" height="190" rx="4" fill="#8b96b6"/><rect x="112" y="110" width="70" height="230" rx="4" fill="#6d789a"/><rect x="262" y="130" width="88" height="210" rx="4" fill="#7e89aa"/>' + win(18, 164, 4, 8, 12, 8, '#cdd6f0', P.lamp) + win(120, 124, 3, 9, 12, 8, '#b9c4e6', P.lamp) + win(270, 144, 4, 8, 12, 6, '#cdd6f0', P.lamp);
      o += '<rect y="340" width="360" height="300" fill="#4a4f66"/><path d="M0 396h360" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><path d="M-20 640L130 400M380 640L230 400" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-dasharray="18 14"/>';
      o += '<g transform="translate(180 250)"><rect x="-96" y="-8" width="192" height="150" rx="14" fill="#18a864"/><rect x="-96" y="-8" width="192" height="34" rx="14" fill="#0f8a50"/><circle cx="0" cy="68" r="34" fill="#fff"/><path d="M-15 68l11 11 21-23" stroke="#18a864" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="-126" y="70" width="32" height="70" rx="6" fill="#d83a3a"/><rect x="94" y="70" width="32" height="70" rx="6" fill="#d83a3a"/><rect x="-82" y="140" width="164" height="22" rx="8" fill="#2a2f3a"/></g>';
      o += '<g transform="translate(24 328)">' + box(0, 0, 80, 64, '#d9964a', '#b3732d') + box(88, 12, 52, 52, '#e8c36a', '#c49a3a') + '</g><g transform="translate(236 340)">' + box(0, 0, 90, 58, '#e8c36a', '#c49a3a') + '</g>';
      o += '<rect x="136" y="404" width="88" height="40" rx="12" fill="#1b1d28"/><circle cx="148" cy="436" r="9" fill="#e24b4a"/><circle cx="212" cy="436" r="9" fill="#e24b4a"/><rect x="118" y="440" width="124" height="140" rx="44" fill="#161821"/><rect x="146" y="468" width="68" height="84" rx="26" fill="#2a2e3d"/>';
      o += '<rect x="0" y="560" width="360" height="80" fill="#232733"/><path d="M20 560Q60 520 120 540H240Q300 520 340 560" fill="none" stroke="#0f1018" stroke-width="16" stroke-linecap="round"/><g transform="rotate(-2 180 600)"><rect x="104" y="566" width="152" height="98" rx="16" fill="#12141f"/><rect x="112" y="574" width="136" height="82" rx="9" fill="#dfeaf8"/><path d="M122 640l22-30 18 14 24-30 28 20" stroke="#2f7fd0" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="214" cy="614" r="7" fill="#e24b4a"/><rect x="118" y="582" width="70" height="10" rx="5" fill="#7a8bb0"/></g>';
      return o;
    },
    retail: function (P) {
      var o = '<rect width="360" height="640" fill="#f6dfe6"/><rect width="360" height="640" fill="url(#sR)" opacity=".45"/><circle cx="300" cy="90" r="80" fill="url(#gR)" opacity=".7"/>';
      o += '<rect width="360" height="120" fill="#fff"/><g fill="#e0527a"><path d="M0 0h45l-6 120H0z"/><path d="M90 0h45l-2 120H88z"/><path d="M180 0h45v120h-45z"/><path d="M270 0h45l6 120h-45z"/></g><path d="M0 120q22 28 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0" fill="#e0527a"/>';
      o += '<rect y="226" width="360" height="8" fill="#d9a9b8"/><rect y="340" width="360" height="8" fill="#d9a9b8"/>' + ['#e24b4a', '#2f7fd0', '#f2b705', '#5dca9a', '#9a6bd8', '#e0527a', '#ff9a3c'].map(function (c, i) { return '<rect x="' + (14 + i * 48) + '" y="' + (176 - (i % 3) * 8) + '" width="36" height="' + (50 + (i % 3) * 8) + '" rx="5" fill="' + c + '"/><rect x="' + (14 + i * 48) + '" y="' + (286 - (i % 2) * 10) + '" width="36" height="' + (54 + (i % 2) * 10) + '" rx="5" fill="' + c + '" opacity=".85"/><rect x="' + (18 + i * 48) + '" y="' + (196 - (i % 3) * 8) + '" width="28" height="10" rx="2" fill="#fff" opacity=".7"/>'; }).join('');
      o += '<rect x="130" y="130" width="100" height="34" rx="8" fill="#fff"/><text x="180" y="153" text-anchor="middle" font-size="16" fill="#e0527a" font-family="Be Vietnam Pro,sans-serif" font-weight="800">GIÁ TỐT</text>';
      o += '<rect y="430" width="360" height="210" fill="#a86a50"/><rect y="418" width="360" height="26" fill="#c9825f"/><rect x="40" y="380" width="30" height="50" rx="4" fill="#fff"/><rect x="290" y="376" width="34" height="56" rx="4" fill="#5dca9a"/>';
      o += '<rect x="64" y="440" width="232" height="200" rx="22" fill="#2f323f"/><rect x="76" y="452" width="208" height="124" rx="12" fill="#dff3f7"/><rect x="90" y="466" width="90" height="12" rx="6" fill="#6aa0c8"/><text x="270" y="520" text-anchor="end" font-size="34" fill="#2a3a55" font-family="Be Vietnam Pro,sans-serif" font-weight="800">248.000</text><path d="M92 556l40-34 30 20 50-44 50 40" stroke="#e0527a" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
      o += '<g><rect x="76" y="590" width="64" height="36" rx="9" fill="#ffd45a"/><rect x="148" y="590" width="64" height="36" rx="9" fill="#7fa0ff"/><rect x="220" y="590" width="64" height="36" rx="9" fill="#5fe0a8"/></g><rect x="310" y="468" width="42" height="150" rx="14" fill="#e0527a"/><rect x="316" y="480" width="30" height="40" rx="6" fill="#fff" opacity=".8"/>';
      return o;
    },
    school: function (P) {
      var o = '<rect width="360" height="640" fill="#f2e4c4"/><rect width="360" height="300" fill="url(#sS)" opacity=".16"/>';
      /* cửa sổ lớp bên trái */
      o += '<rect x="14" y="54" width="86" height="150" rx="6" fill="#8a6a44"/><rect x="22" y="62" width="70" height="134" rx="3" fill="url(#sS)"/><circle cx="56" cy="104" r="30" fill="url(#gS)"/><path d="M57 62v134M22 129h70" stroke="#8a6a44" stroke-width="4"/>';
      /* đồng hồ */
      o += '<circle cx="300" cy="84" r="26" fill="#fff" stroke="#8a6a44" stroke-width="5"/><path d="M300 84V68M300 84l12 7" stroke="#3a3350" stroke-width="3" stroke-linecap="round"/><circle cx="300" cy="84" r="2.5" fill="#3a3350"/>';
      /* bảng xanh */
      o += '<rect x="112" y="100" width="222" height="150" rx="8" fill="#a3753f"/><rect x="120" y="108" width="206" height="134" rx="4" fill="#2f5f55"/><rect x="120" y="108" width="206" height="134" rx="4" fill="#fff" opacity=".05"/>';
      o += '<text x="223" y="156" text-anchor="middle" font-size="25" fill="#f6f3e6" font-family="Be Vietnam Pro,sans-serif" font-weight="800" opacity=".95">Tiên học lễ,</text><text x="223" y="196" text-anchor="middle" font-size="25" fill="#f6f3e6" font-family="Be Vietnam Pro,sans-serif" font-weight="800" opacity=".95">hậu học văn</text><path d="M156 212h134" stroke="#ffd45a" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>';
      o += '<rect x="118" y="244" width="210" height="9" rx="3" fill="#8a5f2e"/><rect x="140" y="241" width="22" height="5" rx="2" fill="#f6f3e6"/><rect x="170" y="241" width="14" height="5" rx="2" fill="#ffb3c8"/>';
      /* sàn gỗ */
      o += '<rect y="330" width="360" height="310" fill="#c99a62"/><rect y="330" width="360" height="10" fill="#a87a45"/>' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M0 ' + (360 + i * 52) + 'H360" stroke="#b5864f" stroke-width="2"/>'; }).join('');
      /* bàn giáo viên */
      o += '<g transform="translate(18 290)"><rect x="0" y="22" width="104" height="14" rx="3" fill="#7a5230"/><rect x="6" y="36" width="92" height="66" fill="#8c6038"/><rect x="14" y="46" width="34" height="48" rx="3" fill="#7a5230"/><circle cx="76" cy="14" r="9" fill="#e24b4a"/><path d="M76 6q2-5 6-6" stroke="#4d8a3a" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="24" y="8" width="34" height="16" rx="2" fill="#2f7fd0"/><rect x="24" y="4" width="34" height="6" rx="2" fill="#5aa4ee"/></g>';
      /* hàng bàn học sinh */
      [0, 1].forEach(function (r) { [0, 1].forEach(function (c) { var x = 150 + c * 100, y = 350 + r * 56; o += '<g transform="translate(' + x + ' ' + y + ')"><rect x="6" y="30" width="62" height="40" rx="4" fill="#6d4a2a" opacity=".35"/><rect x="0" y="0" width="76" height="26" rx="5" fill="#e4b676"/><rect x="0" y="22" width="76" height="6" rx="3" fill="#c98f4f"/><path d="M8 28v34M68 28v34" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><rect x="12" y="-14" width="26" height="14" rx="2" fill="#fff" stroke="#d9c6a0" stroke-width="1.5"/></g>'; }); });
      /* bàn gần: sách vở, hộp bút */
      o += '<rect y="500" width="360" height="140" fill="#e4b676"/><rect y="500" width="360" height="12" fill="#c98f4f"/>';
      o += '<g transform="rotate(-4 120 580)"><rect x="40" y="520" width="170" height="108" rx="6" fill="#fff"/><path d="M125 520v108" stroke="#d9c6a0" stroke-width="2"/><path d="M54 546h58M54 564h50M54 582h56M138 546h58M138 564h46M138 582h54" stroke="#9aa6c8" stroke-width="3" stroke-linecap="round"/></g>';
      o += '<g transform="translate(236 530)"><rect width="84" height="30" rx="10" fill="#2f7fd0"/><rect y="10" width="84" height="6" fill="#1f5fb0"/><rect x="10" y="-26" width="9" height="30" rx="2" fill="#f2b705" transform="rotate(-8 14 0)"/><rect x="26" y="-30" width="9" height="34" rx="2" fill="#e24b4a" transform="rotate(4 30 0)"/><rect x="42" y="-24" width="9" height="28" rx="2" fill="#5dca9a" transform="rotate(12 46 0)"/></g>';
      o += '<g transform="translate(240 580) rotate(-6)"><rect width="86" height="52" rx="5" fill="#9a6bd8"/><rect y="40" width="86" height="12" rx="4" fill="#7a4fb8"/><rect x="10" y="10" width="40" height="8" rx="3" fill="#fff" opacity=".8"/></g>';
      return o;
    },
    uni: function (P) {
      var o = '<rect width="360" height="640" fill="#2a2f4a"/><rect width="360" height="330" fill="url(#sU)" opacity=".22"/>';
      /* cửa sổ cao hai bên */
      o += '<rect x="10" y="40" width="40" height="200" rx="6" fill="#4a5278"/><rect x="16" y="46" width="28" height="188" rx="3" fill="url(#sU)"/><rect x="310" y="40" width="40" height="200" rx="6" fill="#4a5278"/><rect x="316" y="46" width="28" height="188" rx="3" fill="url(#sU)"/><path d="M16 140h28M316 140h28" stroke="#4a5278" stroke-width="4"/>';
      /* màn chiếu */
      o += '<rect x="64" y="62" width="232" height="146" rx="6" fill="#161a2e"/><rect x="72" y="70" width="216" height="130" rx="3" fill="#f6f8ff"/><rect x="72" y="70" width="216" height="130" rx="3" fill="url(#gU)" opacity=".18"/>';
      o += '<text x="86" y="94" font-size="14" fill="#2f3a6a" font-family="Be Vietnam Pro,sans-serif" font-weight="800">Bài giảng tuần này</text><path d="M86 106h120" stroke="#9aa6c8" stroke-width="3" stroke-linecap="round"/>';
      o += '<g>' + [28, 52, 40, 70, 58].map(function (h, i) { return '<rect x="' + (92 + i * 22) + '" y="' + (188 - h) + '" width="14" height="' + h + '" rx="3" fill="' + ['#7fa0ff', '#5fe0a8', '#ffd45a', '#ff8fa8', '#b08cff'][i] + '"/>'; }).join('') + '</g><path d="M214 176l22-28 18 14 26-38" stroke="#2f7fd0" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="276" cy="124" r="4" fill="#2f7fd0"/>';
      o += '<rect x="170" y="208" width="20" height="14" fill="#161a2e"/>';
      /* bục giảng + giảng đường bậc thang */
      o += '<rect y="300" width="360" height="340" fill="#3a3f62"/>';
      [0, 1, 2, 3].forEach(function (i) { var y = 300 + i * 56, c = ['#454b72', '#50577f', '#5d658d', '#6a729a'][i]; o += '<rect y="' + y + '" width="360" height="56" fill="' + c + '"/><rect y="' + y + '" width="360" height="8" fill="#7d86ad" opacity=".7"/>'; });
      o += '<g transform="translate(138 262)"><rect x="0" y="22" width="84" height="48" rx="4" fill="#8c6038"/><rect x="-6" y="14" width="96" height="12" rx="4" fill="#a87a45"/><rect x="26" y="-2" width="32" height="18" rx="2" fill="#2a2f4a"/><rect x="30" y="2" width="24" height="10" fill="#7fa0ff" opacity=".8"/></g>';
      /* ghế các dãy */
      [[318, 14, 12, '#9a6bd8'], [374, 8, 14, '#5aa4ee']].forEach(function (r) { for (var i = 0; i < 6; i++) { var x = r[1] + i * 58; o += '<rect x="' + x + '" y="' + (r[0] - 20) + '" width="40" height="22" rx="8" fill="' + r[3] + '"/><rect x="' + (x + 4) + '" y="' + (r[0] + 2) + '" width="32" height="8" rx="3" fill="#2a2f4a" opacity=".5"/>'; } });
      /* bàn gần: laptop, vở, cà phê */
      o += '<rect y="520" width="360" height="120" fill="#c9a074"/><rect y="520" width="360" height="12" fill="#a87f55"/>';
      o += '<g transform="translate(70 540)"><path d="M0 86L12 8h128l12 78z" fill="#d6dae8"/><rect x="16" y="12" width="120" height="66" rx="3" fill="#161a2e"/><rect x="24" y="20" width="60" height="7" rx="3" fill="#7fa0ff"/><rect x="24" y="34" width="86" height="5" rx="2" fill="#5fe0a8"/><rect x="24" y="46" width="70" height="5" rx="2" fill="#9aa6c8"/></g>';
      o += '<g transform="translate(24 560) rotate(-8)"><rect width="74" height="54" rx="4" fill="#fff"/><path d="M10 14h46M10 26h38M10 38h42" stroke="#9aa6c8" stroke-width="3" stroke-linecap="round"/></g>';
      o += '<g transform="translate(274 560)"><rect x="0" y="0" width="38" height="44" rx="8" fill="#fff"/><path d="M38 12h8a8 8 0 0 1 0 22h-8" stroke="#fff" stroke-width="5" fill="none"/><rect x="4" y="4" width="30" height="8" rx="4" fill="#5a3a1f"/></g>';
      return o;
    },
    tea: function (P) {
      var o = '<rect width="360" height="640" fill="#f4e8ff"/><rect width="360" height="640" fill="url(#sT)" opacity=".32"/><circle cx="300" cy="96" r="80" fill="url(#gT)" opacity=".6"/>';
      var st = ''; for (var i = 0; i < 8; i++) { var c = i % 2 ? '#fff4e0' : '#4b2a8a'; st += '<rect x="' + (i * 45) + '" y="0" width="45" height="104" fill="' + c + '"/><path d="M' + (i * 45) + ' 104q22.5 30 45 0z" fill="' + c + '"/>'; }
      o += st + '<rect y="100" width="360" height="5" fill="#f2c14e" opacity=".0"/>';
      o += '<path d="M156 142L162 120L172 130L180 112L188 130L198 120L204 142Z" fill="#f2c14e" stroke="#c98f1e" stroke-width="2.4" stroke-linejoin="round"/><circle cx="162" cy="118" r="4" fill="#ffe08a"/><circle cx="180" cy="110" r="4.5" fill="#ffe08a"/><circle cx="198" cy="118" r="4" fill="#ffe08a"/>';
      o += '<rect x="64" y="142" width="232" height="64" rx="18" fill="#2c1560" stroke="#f2c14e" stroke-width="3.5"/><rect x="72" y="150" width="216" height="48" rx="12" fill="none" stroke="#f2c14e" stroke-opacity=".45" stroke-width="1.5"/><text x="180" y="186" text-anchor="middle" font-size="31" fill="#ffd770" font-family="Be Vietnam Pro,sans-serif" font-weight="800" letter-spacing="2">ROYAL TEA</text>';
      /* bảng menu */
      o += '<rect x="16" y="228" width="152" height="172" rx="12" fill="#2a1c3f" stroke="#b07a4a" stroke-width="5"/><text x="92" y="256" text-anchor="middle" font-size="16" fill="#ffd770" font-family="Be Vietnam Pro,sans-serif" font-weight="800">MENU</text>';
      [['Trà sữa', '35K'], ['Oolong', '38K'], ['Matcha', '42K'], ['Trân châu', '10K']].forEach(function (r, i) { var y = 284 + i * 28; o += '<circle cx="34" cy="' + (y - 5) + '" r="6" fill="' + ['#d9a441', '#c8843a', '#6fbf73', '#3b2417'][i] + '"/><text x="48" y="' + y + '" font-size="14" fill="#efe7ff" font-family="Be Vietnam Pro,sans-serif" font-weight="600">' + r[0] + '</text><text x="154" y="' + y + '" text-anchor="end" font-size="14" fill="#ffd770" font-family="Be Vietnam Pro,sans-serif" font-weight="800">' + r[1] + '</text>'; });
      /* kệ hũ trà */
      o += '<rect x="186" y="304" width="156" height="9" rx="3" fill="#b07a4a"/>' + ['#c0462e', '#3f8f5a', '#d9a441', '#8a5a3a'].map(function (c, i) { var x = 194 + i * 37; return '<rect x="' + x + '" y="262" width="28" height="40" rx="7" fill="' + c + '"/><rect x="' + (x - 1) + '" y="255" width="30" height="9" rx="4" fill="#f2c14e"/><rect x="' + (x + 5) + '" y="274" width="18" height="12" rx="3" fill="#fff" opacity=".8"/>'; }).join('');
      o += '<rect x="186" y="366" width="156" height="9" rx="3" fill="#b07a4a"/>' + [0, 1, 2, 3].map(function (i) { var x = 196 + i * 36; return '<path d="M' + x + ' 336h26l-3 30h-20z" fill="#fff" fill-opacity=".85" stroke="#d9c6f2" stroke-width="2"/><rect x="' + (x - 1) + '" y="331" width="28" height="7" rx="3" fill="#e0527a"/>'; }).join('');
      /* quầy */
      o += '<rect y="440" width="360" height="22" fill="#fff"/><rect y="460" width="360" height="5" fill="#f2c14e"/><rect y="465" width="360" height="175" fill="#4b2a8a"/>';
      /* bình trà */
      o += '<rect x="26" y="344" width="72" height="96" rx="14" fill="#fff" fill-opacity=".55" stroke="#b9a3e6" stroke-width="2.5"/><path d="M28 376h68v50a12 12 0 0 1-12 12H40a12 12 0 0 1-12-12z" fill="#c8843a" opacity=".88"/><rect x="34" y="334" width="56" height="14" rx="6" fill="#4b2a8a"/><rect x="56" y="430" width="14" height="14" rx="3" fill="#f2c14e"/><path d="M36 352v70" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>';
      /* ly trà sữa to */
      o += '<path d="M126 352h108l-12 86h-84z" fill="#f1d3a8"/><path d="M126 352h108l-3 22h-102z" fill="#e9bf8c"/><rect x="120" y="340" width="120" height="16" rx="7" fill="#fff" stroke="#d9c6f2" stroke-width="2.5"/><path d="M196 340L214 282" stroke="#e0527a" stroke-width="9" stroke-linecap="round"/>';
      o += [[146, 424], [162, 428], [178, 424], [194, 428], [210, 424], [154, 414], [170, 416], [186, 414], [202, 416]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="7" fill="#3b2417"/><circle cx="' + (q[0] - 2) + '" cy="' + (q[1] - 2) + '" r="2" fill="#fff" opacity=".4"/>'; }).join('');
      o += '<path d="M180 384l-9 18h6l-2 12 12-18h-7l4-12z" fill="#f2c14e" stroke="#c98f1e" stroke-width="1.6" stroke-linejoin="round"/><path d="M134 362v60" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>';
      /* máy ép nắp */
      o += '<rect x="254" y="396" width="88" height="44" rx="10" fill="#2c1560"/><rect x="266" y="386" width="64" height="14" rx="5" fill="#f2c14e"/><circle cx="326" cy="418" r="5" fill="#7dffb0"/><rect x="268" y="410" width="40" height="8" rx="4" fill="#8f6bd8"/>';
      /* máy tính tiền */
      o += '<rect x="36" y="484" width="288" height="140" rx="20" fill="#1d1038"/><rect x="48" y="496" width="264" height="112" rx="12" fill="#efe7ff"/><text x="62" y="526" font-size="20" fill="#2c1560" font-family="Be Vietnam Pro,sans-serif" font-weight="800">ORDER #12</text><text x="298" y="526" text-anchor="end" font-size="17" fill="#8f6bd8" font-family="Be Vietnam Pro,sans-serif" font-weight="800">2 ly</text><rect x="62" y="540" width="236" height="10" rx="5" fill="#cfc3ea"/>';
      o += '<g><rect x="62" y="562" width="68" height="34" rx="9" fill="#ffd45a"/><rect x="146" y="562" width="68" height="34" rx="9" fill="#9a6bd8"/><rect x="230" y="562" width="68" height="34" rx="9" fill="#e0527a"/></g>';
      return o;
    },
    realestate: function (P) {
      var F = 'font-family="Be Vietnam Pro,sans-serif" font-weight="800"';
      var o = '<rect width="360" height="640" fill="url(#sE)"/><circle cx="290" cy="92" r="76" fill="url(#gE)"/>';
      o += '<rect x="14" y="200" width="70" height="230" rx="3" fill="#7b8bb6"/><rect x="96" y="120" width="92" height="310" rx="3" fill="#6677a6"/><rect x="200" y="170" width="76" height="260" rx="3" fill="#8999c2"/><rect x="288" y="214" width="64" height="216" rx="3" fill="#7686b0"/>';
      o += win(22, 214, 4, 9, 11, 6, '#d6def5', P.lamp) + win(104, 134, 5, 12, 12, 6, '#cdd6f0', P.lamp) + win(208, 184, 4, 10, 12, 6, '#d6def5', P.lamp) + win(296, 228, 3, 8, 12, 6, '#cdd6f0', P.lamp);
      o += '<rect x="56" y="44" width="248" height="58" rx="14" fill="#1f7a5a" stroke="#ffd770" stroke-width="3.5"/><text x="180" y="83" text-anchor="middle" font-size="26" fill="#fff6d6" ' + F + ' letter-spacing="1">CĂN HỘ MẪU</text>';
      o += '<path d="M120 102v26M240 102v26" stroke="#8a6a3a" stroke-width="5"/>';
      o += '<rect y="430" width="360" height="12" fill="#5ea36f"/><rect y="442" width="360" height="198" fill="#9c6a48"/><rect y="442" width="360" height="14" fill="#b98259"/>';
      o += '<g transform="translate(34 372)"><rect x="0" y="22" width="60" height="62" fill="#f1e7d6"/><path d="M-6 24L30 -6L66 24z" fill="#c0462e"/><rect x="24" y="48" width="14" height="36" fill="#8a5a3a"/><rect x="8" y="34" width="12" height="12" fill="#9fd0f2"/><rect x="42" y="34" width="12" height="12" fill="#9fd0f2"/></g>';
      o += '<g transform="translate(124 346)"><rect x="0" y="0" width="44" height="98" rx="3" fill="#dfe6f7"/>' + win(6, 8, 3, 8, 8, 4, '#8fa4d8', '#ffe9a8') + '</g><g transform="translate(176 380)"><rect x="0" y="0" width="38" height="64" rx="3" fill="#cfd8ee"/>' + win(5, 8, 3, 5, 8, 4, '#8fa4d8', '#ffe9a8') + '</g>';
      o += '<g transform="translate(240 392)"><circle cx="20" cy="20" r="18" fill="#6fbf73"/><circle cx="46" cy="26" r="14" fill="#58a862"/><rect x="18" y="36" width="5" height="16" fill="#7a5233"/></g>';
      o += '<g transform="rotate(-3 180 560)"><rect x="34" y="486" width="292" height="144" rx="12" fill="#fffdf6"/><rect x="34" y="486" width="292" height="30" rx="12" fill="#e8dfc6"/><text x="180" y="508" text-anchor="middle" font-size="16" fill="#3b2a14" ' + F + '>HỢP ĐỒNG ĐẶT CỌC</text><rect x="52" y="532" width="256" height="7" rx="3" fill="#d9d0b8"/><rect x="52" y="550" width="210" height="7" rx="3" fill="#d9d0b8"/><rect x="52" y="568" width="236" height="7" rx="3" fill="#d9d0b8"/><path d="M60 606q16-22 30 0t30-6" stroke="#2f55b8" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="270" cy="590" r="24" fill="none" stroke="#d83a3a" stroke-width="4"/><text x="270" y="596" text-anchor="middle" font-size="12" fill="#d83a3a" ' + F + '>DUYỆT</text></g>';
      o += '<g transform="translate(300 470) rotate(28)"><circle cx="0" cy="0" r="14" fill="none" stroke="#f2c14e" stroke-width="7"/><rect x="-3" y="12" width="7" height="46" rx="3" fill="#f2c14e"/><rect x="4" y="38" width="12" height="6" fill="#f2c14e"/><rect x="4" y="50" width="9" height="6" fill="#f2c14e"/></g>';
      return o;
    },
    livestream: function (P) {
      var F = 'font-family="Be Vietnam Pro,sans-serif" font-weight="800"';
      var o = '<rect width="360" height="640" fill="#2a1450"/><rect width="360" height="640" fill="url(#sL)" opacity=".28"/><circle cx="180" cy="230" r="170" fill="url(#gL)" opacity=".5"/>';
      o += '<rect x="14" y="14" width="74" height="30" rx="15" fill="#e0314a"/><circle cx="32" cy="29" r="6" fill="#fff"/><text x="62" y="35" text-anchor="middle" font-size="16" fill="#fff" ' + F + '>LIVE</text><rect x="96" y="14" width="86" height="30" rx="15" fill="#000" opacity=".4"/><text x="139" y="35" text-anchor="middle" font-size="14" fill="#fff" ' + F + '>12,4K xem</text>';
      o += '<rect x="20" y="70" width="320" height="8" rx="3" fill="#7a4cc0"/><rect x="20" y="138" width="320" height="8" rx="3" fill="#7a4cc0"/>' + ['#e0527a', '#ffd45a', '#5fe0a8', '#7fa0ff', '#ff9a3c', '#c77dff'].map(function (c, i) { return '<rect x="' + (34 + i * 52) + '" y="' + (i % 2 ? 98 : 92) + '" width="34" height="' + (i % 2 ? 40 : 46) + '" rx="6" fill="' + c + '"/><rect x="' + (38 + i * 52) + '" y="' + (i % 2 ? 108 : 104) + '" width="26" height="9" rx="2" fill="#fff" opacity=".7"/>'; }).join('');
      o += '<circle cx="180" cy="330" r="112" fill="none" stroke="' + P.lamp + '" stroke-width="16" opacity=".95"/><circle cx="180" cy="330" r="112" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>';
      o += '<rect x="124" y="262" width="112" height="196" rx="18" fill="#0f0b1f" stroke="#d8c8ff" stroke-width="3"/><rect x="132" y="276" width="96" height="164" rx="8" fill="#ffd0e0"/><circle cx="180" cy="344" r="22" fill="#f5b7a0"/><path d="M148 410q32-44 64 0v30h-64z" fill="#e0527a"/><rect x="164" y="268" width="32" height="5" rx="2.5" fill="#3a2a60"/>';
      o += '<path d="M180 458v70M150 600l30-72 30 72" stroke="#d8c8ff" stroke-width="6" fill="none" stroke-linecap="round"/>';
      var bub = [['Chốt đơn!', 232, 190, '#fff'], ['Giá sao shop?', 22, 230, '#ffe08a'], ['Mã còn không', 238, 270, '#c9f0ff']];
      o += bub.map(function (b) { return '<rect x="' + b[1] + '" y="' + b[2] + '" width="106" height="30" rx="15" fill="' + b[3] + '" opacity=".92"/><text x="' + (b[1] + 53) + '" y="' + (b[2] + 20) + '" text-anchor="middle" font-size="12.5" fill="#2a1450" ' + F + '>' + b[0] + '</text>'; }).join('');
      o += '<path d="M316 440c-14-14 4-30 14-16 10-14 28 2 14 16l-14 14z" fill="#ff4d7d"/><path d="M40 420c-10-10 3-22 10-12 7-10 20 2 10 12l-10 10z" fill="#ff8aa8"/>';
      o += '<rect y="560" width="360" height="80" fill="#1b0f38"/><rect y="552" width="360" height="14" fill="#7a4cc0"/><rect x="26" y="566" width="82" height="52" rx="10" fill="#e0527a"/><rect x="118" y="574" width="64" height="44" rx="10" fill="#ffd45a"/><rect x="256" y="566" width="78" height="52" rx="10" fill="#5fe0a8"/><text x="67" y="598" text-anchor="middle" font-size="13" fill="#fff" ' + F + '>-50%</text><text x="295" y="598" text-anchor="middle" font-size="13" fill="#1b0f38" ' + F + '>GHIM</text>';
      return o;
    },
    security: function (P) {
      var F = 'font-family="Be Vietnam Pro,sans-serif" font-weight="800"';
      var o = '<rect width="360" height="640" fill="url(#sG)"/><circle cx="82" cy="104" r="74" fill="url(#gG)"/>';
      o += '<rect x="150" y="96" width="200" height="270" rx="4" fill="#7886a6"/>' + win(160, 112, 7, 9, 18, 8, '#c5cfe8', P.lamp) + '<rect x="0" y="372" width="360" height="268" fill="#4b5068"/><path d="M0 372h360" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>';
      o += '<g transform="translate(14 232)"><rect x="0" y="22" width="132" height="124" rx="6" fill="#e8eef9"/><path d="M-8 24L66 -10L140 24z" fill="#2f55b8"/><rect x="14" y="42" width="104" height="52" rx="6" fill="#9fd0f2" stroke="#fff" stroke-width="3"/><rect x="14" y="108" width="104" height="18" fill="#2f55b8"/><text x="66" y="122" text-anchor="middle" font-size="12" fill="#fff" ' + F + '>BẢO VỆ</text></g>';
      o += '<rect x="150" y="364" width="22" height="48" rx="4" fill="#3b4258"/><g><rect x="160" y="378" width="190" height="14" rx="4" fill="#fff"/>' + [0, 1, 2, 3, 4].map(function (i) { return '<rect x="' + (172 + i * 36) + '" y="378" width="18" height="14" fill="#e24b4a"/>'; }).join('') + '</g>';
      o += '<path d="M60 372l-26 80M300 372l26 80" stroke="#fff" stroke-opacity=".4" stroke-width="5" stroke-dasharray="14 12"/>';
      o += '<g transform="translate(226 430)"><rect x="0" y="22" width="108" height="50" rx="12" fill="#2f7fd0"/><rect x="14" y="4" width="70" height="28" rx="10" fill="#4b93e0"/><circle cx="24" cy="74" r="12" fill="#1b1d28"/><circle cx="86" cy="74" r="12" fill="#1b1d28"/><rect x="34" y="52" width="40" height="14" rx="3" fill="#fff"/><text x="54" y="63" text-anchor="middle" font-size="8" fill="#1b1d28" ' + F + '>29A-123.45</text></g>';
      o += '<rect y="520" width="360" height="120" fill="#232733"/><rect x="26" y="498" width="308" height="142" rx="18" fill="#14172a"/><rect x="38" y="510" width="284" height="114" rx="10" fill="#0e2a24"/>';
      [[48, 520], [184, 520], [48, 574], [184, 574]].forEach(function (q, i) { o += '<rect x="' + q[0] + '" y="' + q[1] + '" width="128" height="46" rx="5" fill="' + ['#2c5d70', '#3a6b52', '#46557a', '#5a4a6e'][i] + '"/><circle cx="' + (q[0] + 12) + '" cy="' + (q[1] + 10) + '" r="3.5" fill="#ff5c5c"/>'; });
      o += '<path d="M60 560l30-10 24 12M200 560h24l16-10 30 14M70 612l26-8 28 6M206 612l24-10 30 8" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>';
      o += '<g transform="translate(300 474)"><path d="M0 0l26 8v20c0 14-10 24-26 30-16-6-26-16-26-30V8z" fill="#f2c14e" stroke="#c98f1e" stroke-width="2.5"/><path d="M-10 26l8 9 16-18" stroke="#2f55b8" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
      return o;
    },
    homemaker: function (P) {
      var F = 'font-family="Be Vietnam Pro,sans-serif" font-weight="800"';
      var o = '<rect width="360" height="640" fill="#f4e4d0"/><rect y="410" width="360" height="230" fill="#c9a77c"/><path d="M0 410h360" stroke="#a98458" stroke-width="4"/>';
      o += '<rect x="214" y="70" width="112" height="132" rx="8" fill="#8a6a44"/><rect x="222" y="78" width="96" height="116" rx="4" fill="url(#sH)"/><circle cx="262" cy="118" r="34" fill="url(#gH)"/><path d="M270 78v116M222 136h96" stroke="#8a6a44" stroke-width="5"/>';
      o += '<path d="M206 70q64-26 128 0v14q-64-24-128 0z" fill="#e0624a"/>';
      o += '<rect x="24" y="96" width="150" height="8" rx="3" fill="#a98458"/>' + [0, 1, 2].map(function (i) { return '<rect x="' + (34 + i * 46) + '" y="' + (62 + (i % 2) * 6) + '" width="34" height="' + (34 - (i % 2) * 6) + '" rx="6" fill="' + ['#e8b94a', '#8fbf7a', '#e07a5f'][i] + '"/><rect x="' + (34 + i * 46) + '" y="' + (58 + (i % 2) * 6) + '" width="34" height="7" rx="3" fill="#fff"/>'; }).join('');
      o += '<rect x="24" y="150" width="150" height="8" rx="3" fill="#a98458"/><g fill="#fff" stroke="#d9c7ab" stroke-width="2"><ellipse cx="60" cy="146" rx="22" ry="5"/><ellipse cx="108" cy="146" rx="22" ry="5"/><ellipse cx="148" cy="146" rx="18" ry="5"/></g>';
      o += '<rect x="20" y="300" width="320" height="110" rx="6" fill="#e9d8bd"/><rect x="14" y="290" width="332" height="16" rx="6" fill="#fff8ea"/>';
      o += '<g transform="translate(34 232)"><rect x="0" y="40" width="120" height="22" rx="4" fill="#4a4e5e"/><circle cx="26" cy="44" r="12" fill="#2e313d"/><circle cx="26" cy="44" r="5" fill="#ff8a4d"/><circle cx="80" cy="44" r="12" fill="#2e313d"/><circle cx="80" cy="44" r="5" fill="#ff8a4d"/><rect x="8" y="0" width="64" height="44" rx="8" fill="#c8ccd6"/><rect x="0" y="6" width="80" height="8" rx="4" fill="#9aa0ae"/><path d="M26 -4q-6-12 0-22M46 -4q-6-12 0-22M64 -4q-6-12 0-22" stroke="#fff" stroke-opacity=".75" stroke-width="4" fill="none" stroke-linecap="round"/></g>';
      o += '<g transform="translate(212 262)"><rect x="0" y="14" width="96" height="44" rx="10" fill="#d28a4a"/><path d="M8 14C8 -6 88 -6 88 14" stroke="#a96a30" stroke-width="6" fill="none"/><circle cx="26" cy="12" r="12" fill="#e24b4a"/><circle cx="52" cy="8" r="12" fill="#7cc06a"/><path d="M70 14q14-22 20-4-4 14-20 4z" fill="#ff9a3c"/><path d="M36 14l8-16 8 16z" fill="#8fd16a"/></g>';
      o += '<g transform="translate(40 452)"><ellipse cx="46" cy="104" rx="52" ry="9" fill="#000" opacity=".14"/><rect x="0" y="22" width="84" height="80" rx="16" fill="#2f7fd0"/><rect x="10" y="6" width="64" height="28" rx="12" fill="#4b93e0"/><rect x="14" y="52" width="56" height="34" rx="9" fill="#1f5fa8"/><path d="M42 52v34" stroke="#ffd23c" stroke-width="4"/><rect x="24" y="68" width="36" height="6" rx="3" fill="#ffd23c"/></g>';
      o += '<g transform="translate(160 446)"><rect x="0" y="8" width="70" height="52" rx="10" fill="#f2b705"/><rect x="8" y="22" width="54" height="26" rx="6" fill="#fff8d6"/><path d="M16 36h38" stroke="#e0624a" stroke-width="5" stroke-linecap="round"/><rect x="22" y="0" width="26" height="12" rx="5" fill="#e8a020"/></g>';
      o += '<g transform="translate(262 400)"><path d="M26 0V150" stroke="#8a6a44" stroke-width="8" stroke-linecap="round"/><path d="M0 148h54l-8 34H8z" fill="#e0b84a"/><path d="M8 150v32M22 150v32M36 150v32M46 150v32" stroke="#b98f2a" stroke-width="3"/></g>';
      return o;
    },
    community: function (P) {
      var F = 'font-family="Be Vietnam Pro,sans-serif" font-weight="800"';
      var o = '<rect width="360" height="640" fill="url(#sM)"/><circle cx="84" cy="100" r="74" fill="url(#gM)"/>';
      o += '<rect x="150" y="120" width="190" height="250" rx="4" fill="#d8b98c"/><path d="M142 124L245 84L348 124z" fill="#b5483a"/><rect x="160" y="150" width="170" height="10" fill="#c9a574"/>' + win(168, 176, 5, 4, 20, 10, '#9fd0f2', P.lamp) + '<rect x="222" y="296" width="46" height="74" rx="4" fill="#6a4a2e"/><rect x="190" y="132" width="110" height="20" rx="5" fill="#2f55b8"/><text x="245" y="147" text-anchor="middle" font-size="11" fill="#fff" ' + F + '>NHÀ VĂN HÓA</text>';
      o += '<path d="M330 124V40" stroke="#8a6a44" stroke-width="4"/><path d="M330 42h-34l8 10-8 10h34z" fill="#e0301e"/><path d="M316 56l2 5h5l-4 3 1.5 5-4.5-3-4.5 3 1.5-5-4-3h5z" fill="#ffd23c" transform="translate(-4 -6) scale(.9)"/>';
      o += '<rect x="0" y="370" width="360" height="270" fill="#9c9a94"/><path d="M0 370h360" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><rect y="390" width="360" height="14" fill="#7fa86a"/>';
      o += '<g transform="translate(22 250)"><rect x="8" y="30" width="8" height="100" fill="#6a4a2e"/><rect x="120" y="30" width="8" height="100" fill="#6a4a2e"/><rect x="0" y="0" width="136" height="96" rx="6" fill="#8a6a44"/><rect x="8" y="8" width="120" height="80" rx="3" fill="#f2e8d0"/><text x="68" y="26" text-anchor="middle" font-size="11" fill="#b5483a" ' + F + '>THÔNG BÁO</text><rect x="16" y="36" width="42" height="22" fill="#fff"/><rect x="64" y="34" width="52" height="26" fill="#ffe9a8"/><rect x="18" y="64" width="32" height="18" fill="#cfe8ff"/><rect x="58" y="66" width="58" height="16" fill="#fff"/><circle cx="37" cy="36" r="3" fill="#e0301e"/><circle cx="90" cy="34" r="3" fill="#2f55b8"/></g>';
      o += '<g transform="translate(40 452)"><ellipse cx="60" cy="96" rx="58" ry="8" fill="#000" opacity=".16"/><rect x="0" y="70" width="120" height="14" rx="4" fill="#5b4a3a"/><rect x="10" y="84" width="8" height="12" fill="#3a2e24"/><rect x="102" y="84" width="8" height="12" fill="#3a2e24"/><rect x="14" y="22" width="92" height="52" rx="6" fill="#f6f2e6"/><path d="M26 40h68M26 52h50M26 62h58" stroke="#b7a98a" stroke-width="4" stroke-linecap="round"/><circle cx="92" cy="30" r="9" fill="#e0301e"/><path d="M88 30l3 3 6-6" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>';
      o += '<g transform="translate(184 462) scale(.74)"><path d="M0 40q36-34 72-4l-6 18q-28-20-60 4z" fill="#f7cba8"/><path d="M140 40q-36-34-72-4l6 18q28-20 60 4z" fill="#e9b48f"/><rect x="-18" y="34" width="26" height="30" rx="8" fill="#ff9ab0"/><rect x="132" y="34" width="26" height="30" rx="8" fill="#2f7fd0"/><circle cx="70" cy="30" r="7" fill="#ffd23c"/></g>';
      o += '<g transform="translate(308 510) scale(.9)"><rect x="0" y="0" width="44" height="64" rx="6" fill="#2f9a6a"/><rect x="-3" y="-8" width="50" height="12" rx="4" fill="#23805a"/><path d="M22 20l-6 10h12zM16 30l6 8M28 30l-6 8" stroke="#eafff0" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/></g>';
      return o;
    },
    construction: function (P) {
      var F = 'font-family="Be Vietnam Pro,sans-serif" font-weight="800"';
      var o = '<rect width="360" height="640" fill="url(#sC)"/><circle cx="76" cy="100" r="74" fill="url(#gC)"/>';
      o += '<rect x="196" y="150" width="130" height="250" fill="#8e9ab4"/>' + win(206, 166, 5, 9, 16, 6, '#c9d3ea', P.lamp);
      o += '<path d="M40 400V120h12v280M52 120h250M52 150l60-30 60 30M52 150h250" stroke="#f2b705" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M262 120v90" stroke="#555d70" stroke-width="3"/><rect x="250" y="208" width="26" height="22" rx="3" fill="#e0524a"/>';
      o += '<g stroke="#d89a1e" stroke-width="5">' + [0, 1, 2, 3].map(function (i) { return '<path d="M40 ' + (180 + i * 55) + 'h160M58 ' + (180 + i * 55) + 'v55"/>'; }).join('') + '</g>';
      o += '<rect y="400" width="360" height="240" fill="#a89a82"/><rect y="400" width="360" height="12" fill="#c4b79d"/>';
      o += '<g transform="translate(212 410)"><path d="M0 40h96v20H0z" fill="#e8a020"/><rect x="6" y="20" width="84" height="26" fill="#f2b705"/><path d="M20 20L60 -10L68 -4L32 20z" fill="#c98f1e"/></g><g transform="translate(20 424)"><rect width="64" height="44" rx="3" fill="#7b8294"/><rect y="12" width="64" height="6" fill="#5a6072"/><rect y="28" width="64" height="6" fill="#5a6072"/></g>';
      o += '<g transform="translate(150 442)"><ellipse cx="30" cy="40" rx="34" ry="8" fill="#000" opacity=".15"/><rect x="2" y="12" width="56" height="26" rx="4" fill="#c97a4a"/><rect x="8" y="2" width="44" height="14" fill="#d98a58"/></g>';
      o += '<rect x="26" y="500" width="308" height="130" rx="16" fill="#2d3040"/><rect x="38" y="512" width="284" height="106" rx="10" fill="#f2f2ea"/><path d="M48 600V530h12v70M60 530h40M48 560h40" stroke="#2f55b8" stroke-width="2.5" fill="none"/><path d="M130 596V532h94v64zM130 564h94M177 532v64" stroke="#2f55b8" stroke-width="2.5" fill="none"/><path d="M244 600l40-60 24 30" stroke="#2f55b8" stroke-width="2.5" fill="none"/><text x="290" y="520" text-anchor="end" font-size="11" fill="#2f55b8" ' + F + '>BẢN VẼ 02</text>';
      o += '<g transform="translate(296 452)"><path d="M-4 22a24 22 0 0 1 56 0z" fill="#f2b705" stroke="#c98f1e" stroke-width="2.5"/><rect x="-8" y="21" width="64" height="7" rx="3" fill="#e8a020"/><rect x="20" y="0" width="8" height="12" rx="2" fill="#c98f1e"/></g>';
      return o;
    }
  };
  var ID = { factory: 'F', driver: 'D', retail: 'R', school: 'S', uni: 'U', tea: 'T', realestate: 'E', livestream: 'L', security: 'G', construction: 'C', homemaker: 'H', community: 'M' };
  window.KDWorkArt = {
    svg: function (job, p) {
      var P = PER[p] || PER[0], f = S[job]; if (!f) return '';
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + head(ID[job], P) + f(P) + '<rect width="360" height="640" fill="' + P.tint + '"/><rect width="360" height="640" fill="url(#v' + ID[job] + ')"/></svg>';
    }
  };
})();
