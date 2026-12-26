/* K-DRIVE — nhân vật cho 5 gói thành viên.  KDTierArt.svg(id) -> chuỗi SVG nhân vật đầy đủ (viewBox 0 0 160 190)
   KDTierArt.icon(id) -> huy hiệu tròn (đầu + mũ) dùng cho thanh Thành viên ngoài hub */
(function (g) {
  var n = 0;
  var SK = '#FFDDBE', SK2 = '#F2B48A';

  function defs(u, c) {
    return '<defs>' +
      '<radialGradient id="' + u + 's" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#FFEBD6"/><stop offset=".7" stop-color="' + SK + '"/><stop offset="1" stop-color="' + SK2 + '"/></radialGradient>' +
      '<radialGradient id="' + u + 'a" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + c + '" stop-opacity=".55"/><stop offset=".6" stop-color="' + c + '" stop-opacity=".18"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + u + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A3"/><stop offset=".55" stop-color="#F2B632"/><stop offset="1" stop-color="#B8780A"/></linearGradient>' +
      '</defs>';
  }
  function face(u, mood) {
    var mouth = mood === 'grin' ? '<path d="M73 101 Q80 109 87 101 Q80 104 73 101Z" fill="#8A2F2F"/>' : '<path d="M75 102 Q80 106.5 85 102" stroke="#8A3B2E" stroke-width="2" fill="none" stroke-linecap="round"/>';
    return '<ellipse cx="80" cy="88" rx="32" ry="31" fill="url(#' + u + 's)"/>' +
      '<ellipse cx="68" cy="91" rx="4.8" ry="6.4" fill="#2A1A38"/><ellipse cx="92" cy="91" rx="4.8" ry="6.4" fill="#2A1A38"/>' +
      '<circle cx="66.4" cy="88.4" r="1.9" fill="#fff"/><circle cx="90.4" cy="88.4" r="1.9" fill="#fff"/>' +
      '<circle cx="69.8" cy="94" r="1" fill="#fff" opacity=".8"/><circle cx="93.8" cy="94" r="1" fill="#fff" opacity=".8"/>' +
      '<ellipse cx="57" cy="100" rx="5.5" ry="3.3" fill="#FF8FA3" opacity=".5"/><ellipse cx="103" cy="100" rx="5.5" ry="3.3" fill="#FF8FA3" opacity=".5"/>' + mouth;
  }
  function hand(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="6.5" fill="' + SK + '" stroke="' + SK2 + '" stroke-width="1"/>'; }
  function ground(c) { return '<ellipse cx="80" cy="184" rx="40" ry="5" fill="#000" opacity=".22"/>'; }

  function rays(c, count, r1, r2, op) {
    var s = '', i, a, b, x1, y1, x2, y2, x3, y3;
    for (i = 0; i < count; i++) {
      a = (i / count) * Math.PI * 2; b = a + 0.12;
      x1 = 80 + Math.cos(a) * r1; y1 = 92 + Math.sin(a) * r1;
      x2 = 80 + Math.cos(a + .06) * r2; y2 = 92 + Math.sin(a + .06) * r2;
      x3 = 80 + Math.cos(b) * r1; y3 = 92 + Math.sin(b) * r1;
      s += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' L' + x3.toFixed(1) + ' ' + y3.toFixed(1) + 'Z" fill="' + c + '" opacity="' + op + '"/>';
    }
    return s;
  }
  function leaf(x, y, r, col, o) { return '<path transform="translate(' + x + ' ' + y + ') rotate(' + r + ')" d="M0 0 Q8 -9 18 0 Q8 9 0 0Z" fill="' + col + '" opacity="' + (o || 1) + '"/>'; }

  var ART = {
    /* ---------- t0 LỮ KHÁCH ---------- */
    t0: function (u, c) {
      return '<circle cx="80" cy="100" r="76" fill="url(#' + u + 'a)"/>' + ground() +
        '<rect x="98" y="128" width="28" height="40" rx="9" fill="#8B5E3C"/><rect x="104" y="138" width="16" height="12" rx="4" fill="#A97B52"/>' +
        '<path d="M48 182 Q44 134 80 124 Q116 134 112 182Z" fill="#7F8C9B"/><path d="M48 182 Q44 134 80 124 Q116 134 112 182Z" fill="none" stroke="#5B6775" stroke-width="2"/>' +
        '<path d="M66 128 Q80 144 94 128 L90 124 Q80 134 70 124Z" fill="#B8C3CF"/>' +
        '<path d="M60 130 L100 172" stroke="#8B5E3C" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="151" r="4" fill="#E3C27A"/>' +
        '<path d="M48 96 Q40 112 52 120 Q56 106 54 94Z M112 96 Q120 112 108 120 Q104 106 106 94Z" fill="#6B4A2F"/>' +
        face(u) +
        '<path d="M52 66 Q50 96 72 112 M108 66 Q110 96 88 112" stroke="#8B5E3C" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M80 18 L130 68 Q80 80 30 68 Z" fill="#EBCB86"/>' +
        '<ellipse cx="80" cy="67" rx="53" ry="11" fill="#D9B05F"/><path d="M34 67 Q80 80 126 67" stroke="#B88A3A" stroke-width="2" fill="none"/>' +
        '<path d="M80 18 L58 46 M80 18 L70 52 M80 18 L90 52 M80 18 L102 46 M46 58 Q80 66 114 58" stroke="#C99C48" stroke-width="1.6" fill="none"/>' +
        '<circle cx="80" cy="17" r="3.2" fill="#C99C48"/>' +
        '<path d="M134 56 L134 184" stroke="#7A5232" stroke-width="5.5" stroke-linecap="round"/><circle cx="134" cy="54" r="6.5" fill="#E3C27A" stroke="#B88A3A" stroke-width="1.5"/>' + hand(130, 140);
    },
    /* ---------- t1 HÀNH GIẢ ---------- */
    t1: function (u, c) {
      return '<circle cx="80" cy="100" r="78" fill="url(#' + u + 'a)"/>' + ground() +
        leaf(16, 40, -30, '#6FE3A1', .9) + leaf(122, 30, 20, '#4CCB86', .9) + leaf(130, 104, 60, '#8EF0B3', .8) + leaf(14, 120, -50, '#4CCB86', .8) +
        '<path d="M50 182 Q46 132 80 124 Q114 132 110 182Z" fill="#1FA463"/><path d="M50 182 Q46 132 80 124 Q114 132 110 182Z" fill="none" stroke="#0F7A47" stroke-width="2"/>' +
        '<path d="M68 124 L80 142 L92 124 Z" fill="#F6EBD0"/>' +
        '<path d="M48 154 L112 142 L112 156 L48 168 Z" fill="#F2C14E"/><path d="M48 154 L112 142 M48 168 L112 156" stroke="#B8780A" stroke-width="1.4"/>' +
        '<circle cx="80" cy="155" r="6" fill="#FFE08A" stroke="#B8780A" stroke-width="1.5"/>' +
        '<path d="M28 60 L28 184" stroke="#7A5232" stroke-width="5.5" stroke-linecap="round"/>' +
        '<ellipse cx="28" cy="76" rx="7" ry="6.5" fill="#D9A441"/><ellipse cx="28" cy="92" rx="10" ry="10.5" fill="#E8B955"/><path d="M24 88 Q28 84 32 88" stroke="#fff" opacity=".5" stroke-width="2" fill="none"/>' +
        '<path d="M28 68 Q24 60 30 56" stroke="#4CCB86" stroke-width="2" fill="none"/>' + hand(31, 138) +
        face(u, 'grin') +
        '<path d="M47 84 Q44 46 80 44 Q116 46 113 84 Q104 66 80 66 Q56 66 47 84Z" fill="#1D1B26"/><path d="M68 48 L80 28 L92 48Z" fill="#1D1B26"/><path d="M60 56 Q72 48 80 52" stroke="#4A4660" stroke-width="2" fill="none"/>' +
        '<path d="M47 76 Q80 62 113 76 L113 84 Q80 70 47 84Z" fill="#1FA463"/><path d="M47 76 Q80 62 113 76" stroke="#F2C14E" stroke-width="2" fill="none"/>' +
        '<path transform="translate(80 66) rotate(-10)" d="M0 0 Q-12 -14 0 -22 Q12 -14 0 0Z" fill="#8EF0B3" stroke="#0F7A47" stroke-width="1.4"/>';
    },
    /* ---------- t2 TẦM LONG ---------- */
    t2: function (u, c) {
      return '<circle cx="80" cy="100" r="80" fill="url(#' + u + 'a)"/>' +
        '<ellipse cx="80" cy="182" rx="62" ry="9" fill="none" stroke="#8FC0FF" stroke-width="2" opacity=".55"/><ellipse cx="80" cy="182" rx="44" ry="6" fill="none" stroke="#8FC0FF" stroke-width="2" opacity=".8"/>' +
        '<path d="M42 184 Q38 134 80 122 Q122 134 118 184Z" fill="#1F54B0"/><path d="M46 184 Q44 138 80 126 Q116 138 114 184Z" fill="#2F7BE8"/>' +
        '<path d="M80 132 L80 184" stroke="#1F54B0" stroke-width="2"/>' +
        '<path d="M70 126 Q80 140 90 126 Z" fill="#CFE3FF"/><circle cx="80" cy="140" r="7.5" fill="#9FD0FF" stroke="#fff" stroke-width="1.5"/><path d="M76 140 Q80 134 84 140 Q80 146 76 140Z" fill="#2F7BE8"/>' +
        '<path d="M40 112 Q34 40 80 34 Q126 40 120 112Z" fill="#1F54B0"/>' +
        face(u) +
        '<path d="M44 100 Q38 42 80 38 Q122 42 116 100 Q116 62 80 58 Q44 62 44 100Z" fill="#2F7BE8" stroke="#1F54B0" stroke-width="2"/>' +
        '<path d="M54 72 Q66 80 76 62 Q84 80 96 66 Q104 74 108 68 Q100 56 80 56 Q60 56 54 72Z" fill="#D5E6FF"/>' +
        '<circle cx="124" cy="152" r="34" fill="#FFD76A" opacity=".28"/><circle cx="124" cy="152" r="20" fill="#FFE9A3" opacity=".38"/>' +
        '<path d="M124 124 L124 134" stroke="#7A5232" stroke-width="2.4"/><path d="M116 134 Q124 126 132 134" stroke="#7A5232" stroke-width="2.4" fill="none"/>' +
        '<rect x="115" y="134" width="18" height="30" rx="6" fill="#FFE08A" stroke="#B8780A" stroke-width="2"/><path d="M118 142 L130 142 M118 154 L130 154" stroke="#B8780A" stroke-width="1.2" opacity=".6"/><rect x="114" y="162" width="20" height="5" rx="2" fill="#B8780A"/>' +
        '<path d="M124 120 L124 128" stroke="#7A5232" stroke-width="2"/>' + hand(124, 122) +
        /* rồng con trên vai */
        '<path d="M48 126 Q30 130 26 146 Q34 138 44 138" fill="#4F96FF"/>' +
        '<path d="M52 114 Q40 96 24 100 Q34 108 38 116Z" fill="#9FD0FF" stroke="#4F96FF" stroke-width="1.2"/>' +
        '<ellipse cx="50" cy="122" rx="12" ry="9.5" fill="#5CA3FF"/><ellipse cx="50" cy="126" rx="7.5" ry="5" fill="#D5E6FF"/>' +
        '<circle cx="42" cy="110" r="8.5" fill="#5CA3FF"/><path d="M38 103 L36 95 L43 101Z M46 102 L50 95 L50 104Z" fill="#CFE3FF"/><circle cx="39.5" cy="109" r="2" fill="#2A1A38"/><circle cx="39" cy="108.4" r=".7" fill="#fff"/><path d="M36 114 Q40 117 44 114" stroke="#1F54B0" stroke-width="1.2" fill="none"/>';
    },
    /* ---------- t3 THỦ HỘ ---------- */
    t3: function (u, c) {
      return '<circle cx="80" cy="96" r="82" fill="url(#' + u + 'a)"/>' + rays('#C9A4FF', 14, 62, 92, .22) + ground() +
        '<path d="M52 128 Q10 96 8 52 Q34 70 60 108Z" fill="#C9A4FF" opacity=".85"/><path d="M52 138 Q16 120 10 90 Q34 98 58 122Z" fill="#E2CCFF" opacity=".9"/>' +
        '<path d="M108 128 Q150 96 152 52 Q126 70 100 108Z" fill="#C9A4FF" opacity=".85"/><path d="M108 138 Q144 120 150 90 Q126 98 102 122Z" fill="#E2CCFF" opacity=".9"/>' +
        '<path d="M40 184 Q30 136 80 124 Q130 136 120 184Z" fill="#4E1D8F"/>' +
        '<path d="M52 184 Q48 134 80 124 Q112 134 108 184Z" fill="#6A2DB8"/>' +
        '<path d="M60 132 Q80 142 100 132 L98 164 Q80 174 62 164Z" fill="#8A3FE0" stroke="#F2C14E" stroke-width="2.6"/>' +
        '<path d="M80 144 L88 154 L80 166 L72 154Z" fill="#FFE08A" stroke="#B8780A" stroke-width="1.4"/>' +
        '<path d="M60 172 L100 172" stroke="#F2C14E" stroke-width="3"/>' +
        '<circle cx="48" cy="134" r="13" fill="url(#' + u + 'g)" stroke="#B8780A" stroke-width="1.5"/><circle cx="48" cy="134" r="6" fill="#6A2DB8"/>' +
        '<circle cx="112" cy="134" r="13" fill="url(#' + u + 'g)" stroke="#B8780A" stroke-width="1.5"/><circle cx="112" cy="134" r="6" fill="#6A2DB8"/>' +
        face(u) +
        '<path d="M44 90 Q38 36 80 34 Q122 36 116 90 L108 108 L106 80 Q104 62 80 60 Q56 62 54 80 L52 108Z" fill="#8A3FE0" stroke="#F2C14E" stroke-width="2.4"/>' +
        '<path d="M80 36 Q86 10 118 12 Q102 26 100 46 Q90 38 80 40Z" fill="url(#' + u + 'g)" stroke="#B8780A" stroke-width="1.4"/>' +
        '<path d="M66 44 Q68 28 56 22 Q52 36 60 46Z M96 44 Q94 28 104 22 Q110 36 100 46Z" fill="#C9A4FF" stroke="#6A2DB8" stroke-width="1"/>' +
        '<path d="M80 54 L86 62 L80 70 L74 62Z" fill="#FFE08A" stroke="#B8780A" stroke-width="1.4"/>' +
        '<path d="M16 124 L58 124 L58 152 Q58 176 37 188 Q16 176 16 152Z" fill="#4E1D8F" stroke="url(#' + u + 'g)" stroke-width="3.2"/>' +
        '<circle cx="37" cy="150" r="17" fill="#FFE08A" opacity=".28"/><path d="M37 138 L47 150 L37 164 L27 150Z" fill="#FFE08A" stroke="#fff" stroke-width="1.2"/><path d="M30 150 Q37 144 44 150 Q37 156 30 150Z" fill="#8A3FE0"/>' +
        hand(60, 150);
    },
    /* ---------- t4 LONG VƯƠNG ---------- */
    t4: function (u, c) {
      return '<circle cx="80" cy="96" r="86" fill="url(#' + u + 'a)"/>' + rays('#FFD76A', 18, 58, 94, .3) + ground() +
        /* rồng vàng uốn quanh */
        '<path d="M136 186 Q160 152 132 132 Q104 114 128 90 Q142 74 130 56" stroke="#B8780A" stroke-width="13" fill="none" stroke-linecap="round"/>' +
        '<path d="M136 186 Q160 152 132 132 Q104 114 128 90 Q142 74 130 56" stroke="url(#' + u + 'g)" stroke-width="9" fill="none" stroke-linecap="round"/>' +
        '<path d="M136 186 Q160 152 132 132 Q104 114 128 90 Q142 74 130 56" stroke="#8A5206" stroke-width="9" fill="none" stroke-dasharray="1.6 7" opacity=".6"/>' +
        '<path d="M122 52 Q124 36 140 34 Q154 34 156 44 Q146 42 142 48 Q146 56 136 60Z" fill="url(#' + u + 'g)" stroke="#B8780A" stroke-width="1.4"/>' +
        '<path d="M128 38 L124 24 L134 34Z M138 34 L144 20 L146 34Z" fill="#FFE9A3" stroke="#B8780A" stroke-width="1"/><circle cx="141" cy="41" r="2.4" fill="#C62828"/><circle cx="140.4" cy="40.4" r=".8" fill="#fff"/>' +
        '<path d="M154 46 Q164 50 162 60" stroke="#FFD76A" stroke-width="1.6" fill="none"/>' +
        /* tóc dài */
        '<path d="M46 88 Q32 130 46 164 Q60 138 56 100Z M114 88 Q128 130 114 164 Q100 138 104 100Z" fill="#FFF1C2" stroke="#E8CF84" stroke-width="1.2"/>' +
        /* áo bào */
        '<path d="M42 184 Q36 132 80 122 Q124 132 118 184Z" fill="#B3261E"/>' +
        '<path d="M42 184 Q36 132 80 122 Q124 132 118 184Z" fill="none" stroke="url(#' + u + 'g)" stroke-width="4"/>' +
        '<path d="M66 124 Q80 148 94 124 L100 128 Q80 160 60 128Z" fill="url(#' + u + 'g)"/>' +
        '<circle cx="80" cy="156" r="12" fill="url(#' + u + 'g)" stroke="#8A5206" stroke-width="1.4"/><path d="M72 156 Q80 146 88 156 Q80 164 72 156Z" fill="#B3261E"/><path d="M75 156 Q80 151 85 156" stroke="#FFE9A3" stroke-width="1.4" fill="none"/>' +
        '<path d="M52 178 L108 178" stroke="url(#' + u + 'g)" stroke-width="3"/>' +
        '<circle cx="46" cy="134" r="11" fill="url(#' + u + 'g)" stroke="#8A5206" stroke-width="1.4"/><circle cx="114" cy="134" r="11" fill="url(#' + u + 'g)" stroke="#8A5206" stroke-width="1.4"/>' +
        face(u) +
        '<path d="M47 84 Q45 48 80 46 Q115 48 113 84 Q102 62 80 62 Q58 62 47 84Z" fill="#FFF1C2" stroke="#E8CF84" stroke-width="1.2"/>' +
        '<path d="M60 66 Q70 58 80 62 Q90 58 100 66" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>' +
        /* vương miện + sừng rồng */
        '<path d="M52 58 Q34 46 36 22 Q50 34 62 48Z M108 58 Q126 46 124 22 Q110 34 98 48Z" fill="url(#' + u + 'g)" stroke="#8A5206" stroke-width="1.4"/>' +
        '<path d="M53 62 L53 46 L66 55 L80 34 L94 55 L107 46 L107 62 Q80 69 53 62Z" fill="url(#' + u + 'g)" stroke="#8A5206" stroke-width="1.6"/>' +
        '<circle cx="80" cy="47" r="4.2" fill="#E5333A" stroke="#fff" stroke-width="1"/><circle cx="64" cy="57" r="3" fill="#3FA0FF" stroke="#fff" stroke-width=".8"/><circle cx="96" cy="57" r="3" fill="#3FE0A0" stroke="#fff" stroke-width=".8"/>' +
        /* quyền trượng */
        '<path d="M26 74 L26 184" stroke="#8A5206" stroke-width="7" stroke-linecap="round"/><path d="M26 74 L26 184" stroke="url(#' + u + 'g)" stroke-width="4.6" stroke-linecap="round"/>' +
        '<path d="M14 66 Q12 48 28 46 Q42 48 38 62 Q34 54 28 56 Q30 66 20 72Z" fill="url(#' + u + 'g)" stroke="#8A5206" stroke-width="1.3"/><circle cx="30" cy="53" r="2" fill="#C62828"/>' +
        '<circle cx="26" cy="124" r="7" fill="#E5333A" stroke="#FFE9A3" stroke-width="1.6"/>' + hand(30, 142);
    }
  };

  /* ảnh 3D cho cả 5 gói */
  var TB = (function () { try { var s = document.currentScript && document.currentScript.src; if (s && /shared\/[^\/]*$/.test(s)) return s.replace(/shared\/[^\/]*$/, 'assets/mascots/'); } catch (e) {} return 'assets/mascots/'; })();
  var IMGS = { t0: 1, t1: 1, t2: 1, t3: 1, t4: 1 };
  var IVB = { t0: '12 0 176 176', t1: '12 0 176 176', t2: '12 0 176 176', t3: '12 0 176 176', t4: '12 0 176 176' };   /* lấy cả người, không phóng vào đầu */
  function svg(id, o) {
    o = o || {};
    if (id === 't5') id = 't0';
    if (IMGS[id] && !g.KD_TIER_FLAT && !o.flat) return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (o.vb || '0 0 200 200') + '" role="img" aria-label="' + (o.label || '') + '"><image href="' + TB + 'tier_' + id + '_open.webp" x="0" y="0" width="200" height="200"/></svg>';
    var c = { t0: '#6C7A89', t1: '#1FA463', t2: '#2F7BE8', t3: '#8A3FE0', t4: '#D98A0B' }[id] || '#6C7A89';
    var u = 'ta' + (++n) + '_', fn = ART[id] || ART.t0;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (o.vb || '-10 0 180 190') + '" role="img" aria-label="' + (o.label || '') + '">' + defs(u, c) + fn(u, c) + '</svg>';
  }
  /* huy hiệu tròn: cắt vào đầu + mũ */
  function icon(id) {
    if (id === 't5') id = 't0';
    if (IMGS[id] && !g.KD_TIER_FLAT) return svg(id, { vb: IVB[id] });
    var vb = { t0: '26 14 108 108', t1: '34 22 92 92', t2: '30 30 100 100', t3: '30 8 100 100', t4: '24 12 112 112' }[id] || '30 20 100 100';
    return svg(id, { vb: vb });
  }
  g.KDTierArt = { svg: svg, icon: icon };
})(window);
