/* ===== kd_qr.js: tạo mã QR (chế độ byte, mức sửa lỗi M, phiên bản 1 đến 10) và nội dung VietQR =====
   Tự viết, không dùng thư viện hay trang ngoài. KDQR.svg(text) trả chuỗi SVG; KDQR.vietqr({bin, acc, amount, content}) trả nội dung QR chuyển khoản. */
(function () {
  'use strict';
  if (window.KDQR) return;
  var ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];   /* mức M, theo phiên bản */
  var NUM_BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  var MAX_VER = 10;

  function rawModules(v) {
    var r = (16 * v + 128) * v + 64;
    if (v >= 2) { var na = Math.floor(v / 7) + 2; r -= (25 * na - 10) * na - 55; if (v >= 7) r -= 36; }
    return r;
  }
  function dataCodewords(v) { return Math.floor(rawModules(v) / 8) - ECC_PER_BLOCK[v] * NUM_BLOCKS[v]; }

  /* ---- Reed-Solomon trên GF(256), đa thức 0x11D ---- */
  function gfMul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; }
  function rsDivisor(deg) {
    var res = []; for (var i = 0; i < deg - 1; i++) res.push(0); res.push(1);
    var root = 1;
    for (i = 0; i < deg; i++) {
      for (var j = 0; j < res.length; j++) { res[j] = gfMul(res[j], root); if (j + 1 < res.length) res[j] ^= res[j + 1]; }
      root = gfMul(root, 2);
    }
    return res;
  }
  function rsRemainder(data, div) {
    var res = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ res.shift(); res.push(0);
      div.forEach(function (c, i) { res[i] ^= gfMul(c, f); });
    });
    return res;
  }

  function bytesOf(s) {   /* UTF-8 */
    var out = [], enc = unescape(encodeURIComponent(s));
    for (var i = 0; i < enc.length; i++) out.push(enc.charCodeAt(i));
    return out;
  }

  function buildCodewords(bytes, v) {
    var bits = [];
    function put(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16);
    bytes.forEach(function (b) { put(b, 8); });
    var cap = dataCodewords(v) * 8;
    put(0, Math.min(4, cap - bits.length));
    while (bits.length % 8) bits.push(0);
    for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
    var data = []; for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
    /* chia khối, thêm mã sửa lỗi, xen kẽ */
    var nb = NUM_BLOCKS[v], ecl = ECC_PER_BLOCK[v], raw = Math.floor(rawModules(v) / 8);
    var shortBlocks = nb - raw % nb, shortLen = Math.floor(raw / nb), div = rsDivisor(ecl), blocks = [], k = 0;
    for (i = 0; i < nb; i++) {
      var dl = shortLen - ecl + (i < shortBlocks ? 0 : 1), d = data.slice(k, k + dl); k += dl;
      var e = rsRemainder(d, div);
      if (i < shortBlocks) d.push(0);
      blocks.push(d.concat(e));
    }
    var res = [];
    for (i = 0; i < blocks[0].length; i++) blocks.forEach(function (bl, j) { if (i !== shortLen - ecl || j >= shortBlocks) res.push(bl[i]); });
    return res;
  }

  function encode(text) {
    var bytes = bytesOf(String(text)), v = 1;
    while (v <= MAX_VER && (4 + (v < 10 ? 8 : 16) + bytes.length * 8 > dataCodewords(v) * 8)) v++;
    if (v > MAX_VER) return null;
    var size = v * 4 + 17, mod = [], fn = [];
    for (var y = 0; y < size; y++) { mod.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
    function setF(x, y2, dark) { mod[y2][x] = dark; fn[y2][x] = true; }
    for (var i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    function finder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var dist = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) setF(xx, yy, dist !== 2 && dist !== 4);
      }
    }
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    if (v > 1) {
      var na = Math.floor(v / 7) + 2, step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2, pos = [6];
      for (var p = size - 7; pos.length < na; p -= step) pos.splice(1, 0, p);
      for (var a = 0; a < na; a++) for (var b = 0; b < na; b++) {
        if ((a === 0 && b === 0) || (a === 0 && b === na - 1) || (a === na - 1 && b === 0)) continue;
        for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) setF(pos[a] + dx, pos[b] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
    function drawFormat(mask) {
      var d = (0 << 3) | mask;   /* mức M = 00 */
      var rem = d; for (var j = 0; j < 10; j++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var bits = ((d << 10) | rem) ^ 0x5412;
      function g(n) { return ((bits >>> n) & 1) !== 0; }
      for (var j2 = 0; j2 <= 5; j2++) setF(8, j2, g(j2));
      setF(8, 7, g(6)); setF(8, 8, g(7)); setF(7, 8, g(8));
      for (j2 = 9; j2 < 15; j2++) setF(14 - j2, 8, g(j2));
      for (j2 = 0; j2 < 8; j2++) setF(size - 1 - j2, 8, g(j2));
      for (j2 = 8; j2 < 15; j2++) setF(8, size - 15 + j2, g(j2));
      setF(8, size - 8, true);
    }
    drawFormat(0);
    if (v >= 7) {
      var r2 = v; for (var q = 0; q < 12; q++) r2 = (r2 << 1) ^ ((r2 >>> 11) * 0x1F25);
      var vb = (v << 12) | r2;
      for (q = 0; q < 18; q++) { var bt = ((vb >>> q) & 1) !== 0, aa = size - 11 + q % 3, bb = Math.floor(q / 3); setF(aa, bb, bt); setF(bb, aa, bt); }
    }
    /* đặt dữ liệu theo đường zigzag */
    var cw = buildCodewords(bytes, v), idx = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (var j3 = 0; j3 < 2; j3++) {
        var x = right - j3, up = ((right + 1) & 2) === 0, yy2 = up ? size - 1 - vert : vert;
        if (!fn[yy2][x] && idx < cw.length * 8) { mod[yy2][x] = ((cw[idx >>> 3] >>> (7 - (idx & 7))) & 1) !== 0; idx++; }
      }
    }
    function applyMask(m) {
      for (var y3 = 0; y3 < size; y3++) for (var x3 = 0; x3 < size; x3++) {
        var inv;
        switch (m) {
          case 0: inv = (x3 + y3) % 2 === 0; break; case 1: inv = y3 % 2 === 0; break; case 2: inv = x3 % 3 === 0; break; case 3: inv = (x3 + y3) % 3 === 0; break;
          case 4: inv = (Math.floor(x3 / 3) + Math.floor(y3 / 2)) % 2 === 0; break; case 5: inv = x3 * y3 % 2 + x3 * y3 % 3 === 0; break;
          case 6: inv = (x3 * y3 % 2 + x3 * y3 % 3) % 2 === 0; break; default: inv = ((x3 + y3) % 2 + x3 * y3 % 3) % 2 === 0;
        }
        if (!fn[y3][x3] && inv) mod[y3][x3] = !mod[y3][x3];
      }
    }
    function penalty() {
      var res = 0, N1 = 3, N2 = 3, N3 = 40, N4 = 10;
      function runs(get) {
        for (var a2 = 0; a2 < size; a2++) {
          var run = 1, hist = [0, 0, 0, 0, 0, 0, 0], col = get(a2, 0);
          for (var b2 = 1; b2 < size; b2++) { if (get(a2, b2) === col) { run++; } else { res += run >= 5 ? N1 + run - 5 : 0; col = get(a2, b2); run = 1; } }
          res += run >= 5 ? N1 + run - 5 : 0;
          var s = ''; for (b2 = 0; b2 < size; b2++) s += get(a2, b2) ? '1' : '0';
          var re1 = /10111010000/g, re2 = /00001011101/g; while (re1.exec(s)) { res += N3; re1.lastIndex -= 10; } while (re2.exec(s)) { res += N3; re2.lastIndex -= 10; }
        }
      }
      runs(function (a2, b2) { return mod[a2][b2]; }); runs(function (a2, b2) { return mod[b2][a2]; });
      for (var y4 = 0; y4 < size - 1; y4++) for (var x4 = 0; x4 < size - 1; x4++) { var c = mod[y4][x4]; if (c === mod[y4][x4 + 1] && c === mod[y4 + 1][x4] && c === mod[y4 + 1][x4 + 1]) res += N2; }
      var dark = 0; mod.forEach(function (r) { r.forEach(function (c2) { if (c2) dark++; }); });
      var total = size * size, k2 = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1; res += k2 * N4;
      return res;
    }
    var best = 0, bestP = Infinity;
    for (var m = 0; m < 8; m++) { applyMask(m); drawFormat(m); var pn = penalty(); if (pn < bestP) { bestP = pn; best = m; } applyMask(m); }
    applyMask(best); drawFormat(best);
    return { size: size, mod: mod };
  }

  function svg(text, opt) {
    var q = encode(text); if (!q) return '';
    var border = 4, n = q.size + border * 2, d = '';
    for (var y = 0; y < q.size; y++) for (var x = 0; x < q.size; x++) if (q.mod[y][x]) d += 'M' + (x + border) + ',' + (y + border) + 'h1v1h-1z';
    var fg = (opt && opt.fg) || '#000', bg = (opt && opt.bg) || '#fff';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" role="img" aria-label="Mã QR chuyển khoản"><rect width="100%" height="100%" fill="' + bg + '"/><path d="' + d + '" fill="' + fg + '"/></svg>';
  }

  /* ---- VietQR (chuẩn EMVCo): chuyển nhanh 24/7 tới số tài khoản ---- */
  function tlv(id, val) { val = String(val); return id + ('0' + val.length).slice(-2) + val; }
  function crc16(s) {
    var crc = 0xFFFF;
    for (var i = 0; i < s.length; i++) { crc ^= s.charCodeAt(i) << 8; for (var j = 0; j < 8; j++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF; }
    return ('000' + crc.toString(16).toUpperCase()).slice(-4);
  }
  function vietqr(o) {
    var acct = tlv('00', 'A000000727') + tlv('01', tlv('00', o.bin) + tlv('01', o.acc)) + tlv('02', 'QRIBFTTA');
    var body = tlv('00', '01') + tlv('01', '12') + tlv('38', acct) + tlv('53', '704') + (o.amount ? tlv('54', Math.round(o.amount)) : '') + tlv('58', 'VN') + (o.content ? tlv('62', tlv('08', o.content)) : '') + '6304';
    return body + crc16(body);
  }

  window.KDQR = { svg: svg, encode: encode, vietqr: vietqr, crc16: crc16 };
})();
