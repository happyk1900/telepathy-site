/* ===== kd_tri_ky.js: TRI KỶ trên Radar =====
   - list(box)  : bảng Tri kỷ (bạn đánh số 01, 02..., lời mời, thanh 7 ngày chung, nút Chào / Nhận quà)
   - openChat(f): khung chat một dòng mỗi lời, chọn câu soạn sẵn theo gói, mua thêm gói ngay trong khung
   - openCloset(): Tủ Tri kỷ (36 món sưu tập, 4 hạng) + bảng tỉ lệ
   - claim(f)   : nhận quà 7 ngày chung (300 Coin vàng + 1 món), máy chủ quyết định món và Coin
   Dữ liệu chuỗi ngày chung, quà, tin nhắn đều do máy chủ tính; app chỉ hiển thị. Cần kd_radar.js đưa vào window.KDRadarCtx. */
(function () {
  'use strict';
  if (window.KDTriKy) return;
  var CYCLE = 7;
  var RAR = {
    c: { n: 'Thường', col: '#7f93b8', bg: '#eef2fb', bd: '#c9d4ec' },
    r: { n: 'Hiếm', col: '#3b8be8', bg: '#e3f0ff', bd: '#9cc6f5' },
    e: { n: 'Cực hiếm', col: '#8a4fe0', bg: '#f0e6ff', bd: '#c7a6f2' },
    l: { n: 'Huyền thoại', col: '#f0a800', bg: '#fff2cc', bd: '#f0c24b' },
    x: { n: 'Nhân vật hiếm', col: '#e0457b', bg: '#ffe6ef', bd: '#f3a3c0' }
  };
  var ODDS = { c: 60, r: 28, e: 10, l: 2 }, DUP = { c: 20, r: 60, e: 150, l: 400 };
  /* 36 món: id tk_01..tk_36, thứ tự hạng phải khớp máy chủ (Thường 01-18, Hiếm 19-28, Cực hiếm 29-34, Huyền thoại 35-36).
     sl = chỗ gắn: v = bong bóng bay quanh lõi Trạm (gắn tối đa 6, lưu ở equipped.tkv). Mỗi món là một bong bóng, ảnh: assets/tk/iNN.webp. Các chỗ cũ b/h/hd/o/p và g (quà) vẫn chạy cho quà tặng. */
  var SL = { v: 'Bong bóng quanh lõi (tối đa 6)', b: 'Lưng', h: 'Tay', hd: 'Đầu', o: 'Quỹ đạo', p: 'Thú bông đặt ở Trạm', g: 'Quà (tối đa 1)' };
  var DEF = [
    [1, 'c', 'Chìa Khóa Tri Kỷ', 'v'], [2, 'c', 'Đồng Hồ Vĩnh Cửu', 'v'], [3, 'c', 'Nhẫn Tinh Tú', 'v'], [4, 'c', 'Mặt Dây Trái Tim', 'v'],
    [5, 'c', 'Kính Viễn Vọng Nhỏ', 'v'], [6, 'c', 'La Bàn Định Mệnh', 'v'], [7, 'c', 'Hộp Âm Nhạc Tình Bạn', 'v'], [8, 'c', 'Cánh Thần Hộ Mệnh', 'v'],
    [9, 'c', 'Lọ Ước Tinh Cầu', 'v'], [10, 'c', 'Bút Lông Tinh Tú', 'v'], [11, 'c', 'Đồng Hồ Cát Tình Yêu', 'v'], [12, 'c', 'Hạc Giấy Ước Nguyện', 'v'],
    [13, 'c', 'Khóa Đôi Tâm Giao', 'v'], [14, 'c', 'Chuông Gió Bình Yên', 'v'], [15, 'c', 'Mặt Trăng Tri Kỷ', 'v'], [16, 'c', 'Ngọc Bội Song Sinh', 'v'],
    [17, 'c', 'Hộp Thư Tình Bạn', 'v'], [18, 'c', 'Đèn Bão Tinh Vân', 'v'], [19, 'r', 'Dây Chuyền Trăng Sao', 'v'], [20, 'r', 'Sách Ghi Ước Hẹn', 'v'],
    [21, 'r', 'Mũi Tên Tình Yêu', 'v'], [22, 'r', 'Hạt Mầm Tri Kỷ', 'v'], [23, 'r', 'Vương Miện Ánh Dương', 'v'], [24, 'r', 'Kính Thần Kỳ', 'v'],
    [25, 'r', 'Quả Cầu Ước Nguyện', 'v'], [26, 'r', 'Thắt Nút May Mắn', 'v'], [27, 'r', 'Cốc Trà Tri Kỷ', 'v'], [28, 'r', 'Chỉ Hồng Định Mệnh', 'v'],
    [29, 'e', 'Quạt Trăng Khuyết', 'v'], [30, 'e', 'Kèn Thần Tiên', 'v'], [31, 'e', 'Bông Hồng Pha Lê', 'v'], [32, 'e', 'Xúc Xắc Vận Mệnh', 'v'],
    [33, 'e', 'Cánh Diều Tâm Tình', 'v'], [34, 'e', 'Dây Ruy Băng Ước', 'v'], [35, 'l', 'Vòng Tay Chỉ Đỏ', 'v'], [36, 'l', 'Vỏ Sò Tinh Tú', 'v']
  ];
  var ITEMS = [];
  DEF.forEach(function (d) { ITEMS.push({ id: 'tk_' + pad(d[0]), n: d[0], r: d[1], name: d[2], sl: d[3], img: 'assets/tk/i' + pad(d[0]) + '.webp' }); });
  /* 6 nhân vật hiếm (hạng x, id tk_37..tk_42): mỗi bạn có thế giới riêng và bộ 3 phụ kiện nằm trong 36 món. art = đã có ảnh. Rơi: hộp A 1%, hộp khác 0,5% */
  var CHARS = [
    { id: 'tk_37', n: 37, key: 'anhsang', name: 'Thiên Thần Ánh Sáng', world: 'Thiên Đàng', set: [8, 23, 18], boxes: 'BA', art: true, w: true, col: '#f0b429' },
    { id: 'tk_38', n: 38, key: 'bongtoi', name: 'Thiên Thần Bóng Tối', world: 'Địa Ngục', set: [15, 10, 24], boxes: 'CA', art: true, w: true, col: '#7a5ccf' },
    { id: 'tk_39', n: 39, key: 'huyettoc', name: 'Bá Tước Huyết Tộc', world: 'Lâu đài đêm', set: [26, 35, 19], boxes: 'A', art: true, w: true, col: '#c0344a' },
    { id: 'tk_40', n: 40, key: 'luongtu', name: 'Phi Hành Gia Lượng Tử', world: 'Vũ trụ lượng tử', set: [5, 6, 9], boxes: 'A', art: true, w: true, col: '#3b8be8' },
    { id: 'tk_41', n: 41, key: 'dj', name: 'DJ Neon Thiên Hà', world: 'Sàn Nhảy Vũ Trụ', set: [30, 7, 32], boxes: 'CBA', art: true, w: true, col: '#d946ef' },
    { id: 'tk_42', n: 42, key: 'tinhyeu', name: 'Thần Tình Yêu', world: 'Vườn Tình Yêu', set: [21, 4, 25], boxes: 'DCBA', art: true, w: true, col: '#ef5b86' }
  ];
  CHARS.forEach(function (ch) { ch.r = 'x'; ch.isChar = true; });
  /* 21 món Quà tặng (id gf_*): bạn bè tặng bằng Coin vàng, nằm trong hộp quà ở Trạm (shared/kd_gifts.js), gắn tối đa 1 món (chỗ 'g', bay lơ lửng cạnh linh vật). Không nằm trong 36 món sưu tập và không rơi từ hộp.
     r: c Thường 49-99, r Hiếm 149-399, e Cao cấp 549-999, l Siêu hiếm 1.999-2.699. Danh sách và id phải khớp máy chủ. */
  var GDEF = [
    ['gf_f01', 'c', 'Chồi Tinh Vân', 49], ['gf_f02', 'c', 'Cốc Matcha Sao', 69], ['gf_f03', 'c', 'Nơ Thiên Thạch', 99], ['gf_f04', 'r', 'Đèn Lồng Bướm', 149], ['gf_f05', 'r', 'Rồng Con Ánh Sao', 279],
    ['gf_f06', 'r', 'Hộp Nhạc Pha Lê', 399], ['gf_f07', 'e', 'Tháp Pha Lê Cực Quang', 549], ['gf_f08', 'e', 'Tàu Bay Hoa Đăng', 999], ['gf_f09', 'l', 'Cung Điện Mây Thiên Hà', 1999], ['gf_f10', 'l', 'Rồng Nữ Hoàng Tinh Vân', 2699],
    ['gf_m01', 'c', 'Pin Năng Lượng Lõi', 49], ['gf_m02', 'c', 'Tai Nghe Phi Hành Gia', 89], ['gf_m03', 'c', 'La Bàn Vũ Trụ', 99], ['gf_m04', 'r', 'Robot Trợ Lý Mini', 179], ['gf_m05', 'r', 'Rồng Chiến Giáp Bạc', 279],
    ['gf_m06', 'r', 'Kính Thiên Văn Mini', 329], ['gf_m07', 'e', 'Tàu Tuần Tra Ngân Hà', 549], ['gf_m08', 'e', 'Cổng Dịch Chuyển Ánh Sáng', 999], ['gf_m09', 'l', 'Pháo Đài Bay Thiên Hà', 1999], ['gf_m10', 'l', 'Rồng Chúa Tể Ngân Hà', 2699],
    ['gf_x01', 'e', 'Tàu Cầu Sao', 799]
  ];
  var GRN = { c: 'Thường', r: 'Hiếm', e: 'Cao cấp', l: 'Siêu hiếm' };
  var GIFTS = GDEF.map(function (g) { return { id: g[0], r: g[1], rn: GRN[g[1]], name: g[2], price: g[3], sl: 'g', gift: true, img: 'assets/qua/' + g[0] + '.webp' }; });
  var BYID = {}; ITEMS.forEach(function (it) { BYID[it.id] = it; }); CHARS.forEach(function (ch) { BYID[ch.id] = ch; }); GIFTS.forEach(function (g) { BYID[g.id] = g; });
  function itemN(n) { return BYID['tk_' + pad(n)]; }
  function setOwn(ch, own) { var k = 0; ch.set.forEach(function (n) { if (own['tk_' + pad(n)]) k++; }); return k; }
  function setsOf(it) { return CHARS.filter(function (ch) { return ch.set.indexOf(it.n) > -1; }); }

  /* 4 hộp theo chế độ CHUNG của hai người (phải khớp TK_BOXES trên máy chủ). D 12 món, C 24, B 24, A đủ 36. */
  function rg(a, b) { var o = [], i; for (i = a; i <= b; i++) o.push(i); return o; }
  var BOX = {
    D: { odds: { c: 65, r: 27, e: 8, l: 0 }, pool: { c: rg(1, 8), r: rg(19, 21), e: [29], l: [] }, d: 'Hai bạn chưa chung thiết bị' },
    C: { odds: { c: 60, r: 28, e: 10, l: 2 }, pool: { c: rg(7, 18), r: rg(22, 28), e: rg(31, 34), l: [36] }, d: 'Hai bạn cùng có cân' },
    B: { odds: { c: 60, r: 28, e: 10, l: 2 }, pool: { c: rg(1, 12), r: rg(19, 25), e: rg(29, 32), l: [35] }, d: 'Hai bạn cùng có đồng hồ' },
    A: { odds: { c: 55, r: 28, e: 13, l: 4 }, pool: { c: rg(1, 18), r: rg(19, 28), e: rg(29, 34), l: rg(35, 36) }, d: 'Hai bạn đều đủ đồng hồ và cân' }
  };
  var BOXORDER = ['D', 'C', 'B', 'A'];
  var MODEN = { A: ['#34d399', 'Đủ đồ'], B: ['#4aa3ff', 'Chỉ có đồng hồ'], C: ['#f6ad3b', 'Chỉ có cân'], D: ['#a99bd6', 'Chưa có thiết bị'] };
  function hasW(m) { return m === 'A' || m === 'B'; }
  function hasS(m) { return m === 'A' || m === 'C'; }
  function boxOf(a, b) { var w = hasW(a) && hasW(b), sc = hasS(a) && hasS(b); return w && sc ? 'A' : w ? 'B' : sc ? 'C' : 'D'; }
  function boxIds(k) { var P = BOX[k].pool, o = {}; ['c', 'r', 'e', 'l'].forEach(function (r) { P[r].forEach(function (n) { o['tk_' + pad(n)] = 1; }); }); return o; }
  function boxN(k) { var P = BOX[k].pool; return P.c.length + P.r.length + P.e.length + P.l.length; }
  function mbadge(m, cls) { return MODEN[m] ? '<span class="tk-mb ' + (cls || '') + '" style="background:' + MODEN[m][0] + '" role="img" aria-label="Chế độ ' + m + ': ' + MODEN[m][1] + '">' + m + '</span>' : ''; }
  function bxChip(k) { return BOX[k] ? '<span class="tk-bxc" style="background:' + MODEN[k][0] + '">' + mbadge(k, 's') + 'Hộp ' + k + '</span>' : ''; }

  function C() { return window.KDRadarCtx || null; }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { n = Math.floor(+n) || 0; return (n < 10 ? '0' : '') + n; }
  /* tên riêng bạn tự đặt cho từng người bạn: chỉ lưu trên máy này (theo mã bạn), người kia không thấy */
  var AKEY = 'kd_alias';
  function aliasMap() { try { var o = JSON.parse(localStorage.getItem(AKEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function aliasOf(code) { var v = aliasMap()[code]; return typeof v === 'string' ? v : ''; }
  function aliasClean(v) { return String(v || '').replace(/[\u0000-\u001f<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20); }
  function aliasSet(code, name) { name = aliasClean(name); var m = aliasMap(); if (name) m[code] = name; else delete m[code]; try { localStorage.setItem(AKEY, JSON.stringify(m)); } catch (e) {} return name; }
  function nameOf(f) { return aliasOf(f.code) || ('Bạn ' + pad(f.n || 1)); }
  function renameDlg(f, done) {
    var c = C(); if (!c) return; var d = el('div', 'tk-ov tk-dim'), cur = aliasOf(f.code);
    d.innerHTML = '<div class="tk-dlg"><h3>Đặt tên cho Bạn ' + pad(f.n || 1) + '</h3><div class="tk-mn"><p>Chỉ hiện trên máy bạn, người kia không thấy.</p><input class="tk-in tk-ren" type="text" maxlength="20" autocomplete="off" placeholder="Tên bạn muốn gọi"><button type="button" class="ok" id="tk-rn-y">Lưu</button><button type="button" id="tk-rn-r">Về Bạn ' + pad(f.n || 1) + '</button><button type="button" id="tk-rn-x">Đóng</button></div></div>';
    var inp = d.querySelector('.tk-ren'); inp.value = cur;
    function close() { d.remove(); }
    d.querySelector('#tk-rn-x').onclick = function () { sfx('tap'); close(); };
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    d.querySelector('#tk-rn-y').onclick = function () { sfx('tap'); aliasSet(f.code, inp.value); close(); if (done) done(); };
    d.querySelector('#tk-rn-r').onclick = function () { sfx('tap'); aliasSet(f.code, ''); close(); if (done) done(); };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); d.querySelector('#tk-rn-y').click(); } });
    c.root().appendChild(d); try { inp.focus(); } catch (e) {}
  }
  function D() { return (window.KD && KD.data) || null; }
  function owned() { var d = D(), o = (d && d.owned_items) || [], out = {}; o.forEach(function (x) { if (BYID[x]) out[x] = 1; }); return out; }
  function sfx(n) { try { var c = C(); if (c) c.sfx(n); } catch (e) {} }

  /* ---------- hình ---------- */
  var SYM = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<symbol id="tkI-gem" viewBox="0 0 40 40"><path d="M8 15l5-8h14l5 8-12 18z" fill="currentColor"/><path d="M8 15h24M13 7l7 26M27 7l-7 26" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" fill="none" stroke-linejoin="round"/></symbol>' +
    '<symbol id="tkI-star" viewBox="0 0 40 40"><path d="M20 4l4.6 10.4 11.3 1.1-8.5 7.6 2.5 11.1L20 28.4 10.1 34.2l2.5-11.1L4.1 15.5l11.3-1.1z" fill="currentColor" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-linejoin="round"/></symbol>' +
    '<symbol id="tkI-rings" viewBox="0 0 40 40"><circle cx="15" cy="20" r="9.5" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="26" cy="20" r="9.5" fill="none" stroke="currentColor" stroke-width="5" opacity=".7"/></symbol>' +
    '<symbol id="tkI-crown" viewBox="0 0 40 40"><path d="M5 30L3 12l10 8 7-12 7 12 10-8-2 18z" fill="currentColor" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-linejoin="round"/><rect x="5" y="31" width="30" height="4" rx="2" fill="currentColor"/></symbol>' +
    '<symbol id="tkI-moon" viewBox="0 0 40 40"><path d="M27 6a15 15 0 1 0 8 25A12 12 0 0 1 27 6z" fill="currentColor"/></symbol>' +
    '<symbol id="tkI-flame" viewBox="0 0 40 40"><path d="M21 3c1 8 9 11 9 21a10 10 0 0 1-20 0c0-5 3-7 4-11 2 2 3 3 4 5 1-5 2-10 3-15z" fill="currentColor"/><path d="M20 22c1 3 4 4 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8z" fill="#fff" fill-opacity=".6"/></symbol>' +
    '<symbol id="tkI-wing" viewBox="0 0 40 40"><path d="M4 28C6 14 18 6 36 6c-2 8-6 12-12 14 3 0 5 0 7-1-2 6-7 9-14 9 2 1 3 1 5 1-3 3-8 4-18 0z" fill="currentColor"/></symbol>' +
    '<symbol id="tkI-bolt" viewBox="0 0 40 40"><path d="M23 3L8 23h10l-3 14 17-22H21z" fill="currentColor" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linejoin="round"/></symbol>' +
    '<symbol id="tkI-shield" viewBox="0 0 40 40"><path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="currentColor" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-linejoin="round"/></symbol>' +
    '<symbol id="tkI-heart" viewBox="0 0 40 40"><path d="M20 35C8 27 4 21 4 14.5A8.5 8.5 0 0 1 20 10a8.5 8.5 0 0 1 16 4.5C36 21 32 27 20 35z" fill="currentColor" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-linejoin="round"/></symbol>' +
    '<symbol id="tkI-chest" viewBox="0 0 48 48"><rect x="5" y="20" width="38" height="22" rx="4" fill="#c28d0c"/><path d="M5 22a19 12 0 0 1 38 0z" fill="#e0a92b"/><rect x="21" y="24" width="6" height="9" rx="2" fill="#fff3cc"/><path d="M5 22h38" stroke="#8a6a12" stroke-width="2"/></symbol>' +
    '</defs></svg>';
  function icon(name, col, s) { return '<svg width="' + s + '" height="' + s + '" style="color:' + col + '" aria-hidden="true"><use href="#tkI-' + name + '"/></svg>'; }
  function charIc(ch, s) {
    if (!ch.art) return '<span class="tk-chph" style="width:' + s + 'px;height:' + s + 'px;background:' + ch.col + '22;border-color:' + ch.col + '" aria-hidden="true"><b style="color:' + ch.col + ';font-size:' + Math.round(s * 0.42) + 'px">' + esc(ch.name.charAt(0)) + '</b></span>';
    return '<span class="tk-chw" style="width:' + s + 'px;height:' + Math.round(s * 1.2) + 'px"><img class="tk-im" src="assets/tk/c_' + ch.key + '_o.webp" alt="" draggable="false"><img class="tk-im tk-bl" src="assets/tk/c_' + ch.key + '_b.webp" alt="" draggable="false"></span>';
  }
  /* bong bóng bồng bềnh: dùng Web Animations (chạy mãi, không bị kd_fx dừng) */
  function bob(root) {
    try {
      var n = 0; root.querySelectorAll('.tk-it:not(.out):not(.x) > img.tk-im, .tk-big > img.tk-im').forEach(function (e) {
        if (e._bob) return; e._bob = 1; var i = n++;
        e.animate([{ transform: 'translateY(0) rotate(-2.5deg)' }, { transform: 'translateY(-7%) rotate(2.5deg)' }, { transform: 'translateY(0) rotate(-2.5deg)' }], { duration: 2500 + (i % 5) * 300, delay: -(i * 410), iterations: 1e8, easing: 'ease-in-out' });
      });
    } catch (e) {}
  }
  function itemIc(it, s) {
    if (it.isChar) return charIc(it, s);
    return '<img class="tk-im" src="' + it.img + '" alt="" width="' + s + '" height="' + s + '" draggable="false" style="width:' + s + 'px;height:' + s + 'px">';
  }
  var COIN = '<svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.2" fill="#f5c542" stroke="#d99800"/></svg>';
  var CHK = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.3l2.4 2.4 4.6-5"/></svg>';
  var GIFT = function (c) { return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="2" y="6" width="12" height="8" rx="1.5"/><path d="M1.5 4.5h13v1.5h-13zM8 4.5V14M8 4.5C6.2 4.5 4.6 3.9 4.9 2.8 5.3 1.6 7.4 2.5 8 4.5zM8 4.5c1.8 0 3.4-.6 3.1-1.7C10.7 1.6 8.6 2.5 8 4.5z"/></svg>'; };
  var HEART = function (on) { return '<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14C3 10.6 1.5 8 1.5 5.7A3.4 3.4 0 0 1 8 4.4a3.4 3.4 0 0 1 6.5 1.3C14.5 8 13 10.6 8 14z" fill="' + (on ? '#ef5b86' : '#eadff0') + '" stroke="' + (on ? '#d63e6c' : '#d6c9e6') + '" stroke-width="1"/></svg>'; };
  var SEND = '<svg width="14" height="14" viewBox="0 0 16 16" fill="#fff" aria-hidden="true"><path d="M2 8.2L14 2.5 10.6 14l-2.4-4.3z"/></svg>';
  var BACK = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#4a3b8a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 2L4 7l5 5"/></svg>';
  var PEN = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4a3b8a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/></svg>';
  var XICO = '<svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="#4a3b8a" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg>';

  /* ---------- kiểu ---------- */
  var cssOn = false;

  /* ---------- đeo đồ lên linh vật ----------
     Đồ đang đeo nằm ở KD.data.equipped.tkw = { b: lưng, h: tay, hd: đầu, o: [quỹ đạo, tối đa 2] }. Gửi lên Radar qua look.tkw (máy chủ tự kiểm tra có món trong kho).
     wear(tkw, mode) trả { b: lớp phía sau, f: lớp phía trước } để chèn vào khung linh vật. mode: 'dot' tĩnh (chấm Radar), 'sheet' động nhẹ, 'full' động đủ. */
  var HDP = { tk_02: [80, 10, -20], tk_21: [74, 13, -22], tk_24: [74, 13, -22], tk_28: [70, 15, -32] };   /* món đầu: [rộng %, trái %, trên %] */
  var HAP = { tk_03: [62, 72, 30, 14], tk_18: [70, 74, 26, 14], tk_26: [46, 70, 46, 10], tk_30: [74, 74, 24, 14], tk_31: [74, 74, 24, 14], tk_32: [74, 70, 24, 10], tk_33: [50, 72, 44, 16] };   /* món tay: [cao %, trái %, trên %, nghiêng độ] */
  function getW() {
    var d = D(), w = d && d.equipped && d.equipped.tkw; if (!d) return {};
    var own = owned(), o = {}; if (!w || typeof w !== 'object') w = {};
    ['b', 'h', 'hd', 'g'].forEach(function (k) { if (w[k] && own[w[k]] && BYID[w[k]].sl === k) o[k] = w[k]; });
    if (Array.isArray(w.o)) { var q = w.o.filter(function (id) { return own[id] && BYID[id].sl === 'o'; }).slice(0, 2); if (q.length) o.o = q; }
    var tv = d.equipped && d.equipped.tkv; if (Array.isArray(tv)) { var vv = tv.filter(function (id, i) { return own[id] && BYID[id] && BYID[id].sl === 'v' && tv.indexOf(id) === i; }).slice(0, 6); if (vv.length) o.v = vv; }
    return o;
  }
  function putW(w) { var d = D(); if (!d) return; d.equipped = d.equipped || {}; if (w.v && w.v.length) d.equipped.tkv = w.v.slice(0, 6); else delete d.equipped.tkv; w = Object.assign({}, w); delete w.v; if (Object.keys(w).length) d.equipped.tkw = w; else delete d.equipped.tkw; try { KD.save(); } catch (e) {} }
  function isWorn(id) { var w = getW(), it = BYID[id]; if (!it || it.isChar) return false; if (it.sl === 'v') return (w.v || []).indexOf(id) >= 0; return it.sl === 'o' ? (w.o || []).indexOf(id) >= 0 : w[it.sl] === id; }
  function toggleWear(id) {
    var it = BYID[id]; if (!it || it.isChar || it.sl === 'p') return false;
    var w = getW();
    if (it.sl === 'v') { var vq = (w.v || []).slice(), vi = vq.indexOf(id); if (vi >= 0) vq.splice(vi, 1); else { vq.push(id); if (vq.length > 6) vq.shift(); } if (vq.length) w.v = vq; else delete w.v; }
    else if (it.sl === 'o') { var q = (w.o || []).slice(), i = q.indexOf(id); if (i >= 0) q.splice(i, 1); else { q.push(id); if (q.length > 2) q.shift(); } if (q.length) w.o = q; else delete w.o; }
    else { if (w[it.sl] === id) delete w[it.sl]; else w[it.sl] = id; }
    putW(w); return isWorn(id);
  }
  function wimg(id, cls, style) { return '<img class="tkw-i ' + cls + '" src="' + BYID[id].img + '" alt="" draggable="false"' + (style ? ' style="' + style + '"' : '') + '>'; }
  function wear(w, mode) {
    css(); var b = '', f = '', has = false;
    if (!w || typeof w !== 'object') return { b: '', f: '', any: false };
    function ok(id, sl) { return typeof id === 'string' && BYID[id] && !BYID[id].isChar && BYID[id].sl === sl; }
    if (ok(w.b, 'b')) { has = true; b += wimg(w.b, 'tkw-b' + (w.b === 'tk_17' ? ' cape' : '')); }
    if (ok(w.hd, 'hd')) { has = true; var P = HDP[w.hd] || [72, 14, -22]; f += wimg(w.hd, 'tkw-hd', 'width:' + P[0] + '%;left:' + P[1] + '%;top:' + P[2] + '%'); }
    if (ok(w.h, 'h')) { has = true; var A = HAP[w.h] || [60, 72, 30, 12]; f += wimg(w.h, 'tkw-h', 'height:' + A[0] + '%;left:' + A[1] + '%;top:' + A[2] + '%;--r:' + A[3] + 'deg'); }
    if (ok(w.g, 'g')) { has = true; f += '<span class="tkw-gf">' + wimg(w.g, 'tkw-g') + '</span>'; }
    if (Array.isArray(w.o)) w.o.slice(0, 2).forEach(function (id, i, a) {
      if (!ok(id, 'o')) return; has = true;
      if (mode === 'dot') f += wimg(id, 'tkw-o st', 'left:' + (i ? -16 : -18) + '%;top:' + (i ? 58 : 4) + '%');
      else f += '<span class="tkw-orb' + (a.length > 1 && i ? ' two' : '') + '"><span class="tkw-oc">' + wimg(id, 'tkw-o') + '</span></span>';
    });
    var cl = 'tkw tkw-' + (mode || 'full');
    return { b: has && b ? '<span class="' + cl + ' bk" aria-hidden="true">' + b + '</span>' : '', f: has && f ? '<span class="' + cl + '" aria-hidden="true">' + f + '</span>' : '', any: has };
  }
  function wearCss() {
    return '.tkw{position:absolute;inset:0;pointer-events:none;z-index:4}.tkw.bk{z-index:-1}.tkw-i{position:absolute;display:block;max-width:none;user-select:none;-webkit-user-drag:none}' +
      '.tkw-b{left:50%;top:6%;width:170%;transform:translateX(-50%);transform-origin:50% 40%}.tkw-b.cape{width:120%;top:24%}' +
      '.tkw-hd{height:auto}.tkw-h{width:auto;transform:rotate(var(--r,12deg));transform-origin:50% 100%}' +
      '.tkw-gf{position:absolute;left:-44%;top:30%;width:46%;height:46%;display:block}.tkw-g{position:static;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(20,10,60,.35))}' +
      '.tkw-full .tkw-gf,.tkw-sheet .tkw-gf{animation:tkwGf 2.8s ease-in-out infinite}@keyframes tkwGf{0%,100%{transform:translateY(0)}50%{transform:translateY(-7%)}}' +
      '.tkw-o{width:30%;height:auto;left:50%;top:0;margin-left:-15%}.tkw-o.st{width:30%;margin:0}' +
      '.tkw-orb{position:absolute;inset:-14%}.tkw-oc{position:absolute;inset:0;display:block}' +
      '.tkw-full .tkw-orb,.tkw-sheet .tkw-orb{animation:tkwSpin 9s linear infinite}.tkw-orb.two{animation-delay:-4.5s}' +
      '.tkw-full .tkw-oc,.tkw-sheet .tkw-oc{animation:tkwSpin 9s linear infinite reverse}.tkw-orb.two .tkw-oc{animation-delay:-4.5s}' +
      '.tkw-dot .tkw-orb,.tkw-dot .tkw-oc{animation:none}' +
      '.tkw-full .tkw-b{animation:tkwBr 3.4s ease-in-out infinite}.tkw-full .tkw-hd{animation:tkwFl 2.6s ease-in-out infinite}' +
      '@keyframes tkwSpin{to{transform:rotate(360deg)}}@keyframes tkwBr{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.045)}}@keyframes tkwFl{0%,100%{transform:translateY(0)}50%{transform:translateY(-3%)}}' +
      '@media (prefers-reduced-motion:reduce){.tkw *{animation:none!important}}' +
      '.kdr-avw{isolation:isolate}.tkw-host{position:relative;isolation:isolate}';
  }
  function css() {
    if (cssOn) return; cssOn = true;
    var s = document.createElement('style'); s.id = 'tk-css';
    s.textContent =
      wearCss() +
      '.tk-im{object-fit:contain;display:block;pointer-events:none}.tk-chph{display:inline-flex;align-items:center;justify-content:center;border:2px dashed;border-radius:50%}.tk-chw{position:relative;display:inline-block}.tk-chw .tk-im{position:absolute;inset:0;width:100%;height:100%}.tk-chw .tk-bl{animation:tkBlink 4.6s infinite}@keyframes tkBlink{0%,93%,100%{opacity:0}95%,98%{opacity:1}}@media (prefers-reduced-motion:reduce){.tk-chw .tk-bl{animation:none}}' +
      '#kdr-rows{max-height:min(64vh,540px)}' +
      '.tk-tb{display:flex;justify-content:flex-start;margin:0 0 4px}' +
      '.tk-tu{display:flex;align-items:center;gap:7px;height:36px;padding:0 13px 0 9px;border-radius:18px;border:1.5px solid #f0c24b;background:linear-gradient(110deg,#fff7dc,#ffeeb3);color:#6a4a00;font:800 12.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '.tk-tu b{background:#fff;border-radius:10px;padding:1px 8px;color:#8a6a12;font-weight:800}' +
      '.tk-lb{display:flex;align-items:center;gap:6px;font-weight:700;font-size:11.5px;color:#7a6fae;margin:10px 2px 6px}.tk-lb i{flex:1;height:1px;background:linear-gradient(90deg,rgba(122,90,224,.25),transparent)}' +
      '.tk-inv{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:18px;background:linear-gradient(100deg,#fff4d1,#ffeaa6);border:1.5px dashed #e0a92b;margin-bottom:8px}' +
      '.tk-inv .t{flex:1;min-width:0}.tk-inv b{font-weight:800;font-size:14px;display:block;color:#2a2150}.tk-inv small{display:block;font-size:11px;color:#8a6a12;margin-top:1px}' +
      '.tk-btn{min-height:38px;padding:0 16px;border-radius:19px;border:0;font:700 13px "Be Vietnam Pro",system-ui,sans-serif;background:#5b3fc0;color:#fff;box-shadow:0 3px 0 #3d2893;cursor:pointer;flex:none;white-space:nowrap}' +
      '.tk-btn.no{width:38px;padding:0;background:rgba(80,60,160,.12);color:#4a3b8a;box-shadow:none;display:grid;place-items:center}' +
      '.tk-btn.off{background:#e6e1f5;color:#9a90c4;box-shadow:none}.tk-btn.gold{background:linear-gradient(145deg,#ffd75e,#f0a800);color:#5a3b00;box-shadow:0 3px 0 #b87a00}' +
      '.tk-num{flex:none;width:46px;height:46px;border-radius:16px;display:grid;place-items:center;font-weight:800;font-size:18px;color:#fff;background:linear-gradient(145deg,#8a6cf0,#5b3fc0);box-shadow:inset 0 -3px 0 rgba(0,0,0,.18),0 2px 6px rgba(91,63,192,.35);position:relative}' +
      '.tk-num.g{background:linear-gradient(145deg,#ffd75e,#f0a800);color:#5a3b00}.tk-num.d{background:#fff;color:#c28d0c;border:2px dashed #e0a92b;box-shadow:none}' +
      '.tk-num .dot{position:absolute;right:-5px;top:-5px;min-width:18px;height:18px;border-radius:9px;background:#ef5b86;color:#fff;font:800 10.5px/18px "Be Vietnam Pro",system-ui,sans-serif;text-align:center;padding:0 4px;border:2px solid #fff}' +
      '.tk-card.new{border-color:#ef5b86;box-shadow:0 0 0 3px rgba(239,91,134,.18)}.tk-msg{margin:6px 2px 2px;font:800 12.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#c42b5a;text-wrap:balance}.tk-btn.pink{background:#ef5b86;box-shadow:inset 0 -3px 0 rgba(0,0,0,.15)}' +
      '.tk-card{padding:10px 11px 11px;border-radius:20px;background:#fff;border:1px solid rgba(91,63,192,.14);box-shadow:0 2px 0 rgba(91,63,192,.07);margin-bottom:8px;text-align:left}' +
      '.tk-card.done{background:linear-gradient(160deg,#fffaf0,#fff2cc);border-color:#f0c24b;box-shadow:0 0 0 3px rgba(245,197,66,.18)}' +
      '.tk-r1{display:flex;align-items:center;gap:10px}.tk-r1 .t{flex:1;min-width:0}.tk-r1 b{font-weight:800;font-size:15px;display:block;color:#2a2150}' +
      '.tk-pips{display:flex;gap:4px;margin-top:3px}' +
      '.tk-tr{display:flex;align-items:center;margin:10px 2px 0}' +
      '.tk-st{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:#ece8fa;border:1.5px solid #d6cef2}.tk-st.on{background:#5b3fc0;border-color:#5b3fc0}' +
      '.tk-st.now{background:#fff;border:2px solid #5b3fc0;box-shadow:0 0 0 3px rgba(91,63,192,.16)}.tk-ln{flex:1;height:3px;background:#e1dbf4}.tk-ln.on{background:#5b3fc0}' +
      '.tk-st.gift{width:30px;height:30px;background:#fff3cc;border:1.5px solid #e0a92b}.tk-st.gift.on{background:linear-gradient(145deg,#ffd75e,#f0a800);border-color:#d99800}' +
      '.tk-cap{display:flex;justify-content:space-between;gap:8px;margin:7px 2px 0;font-size:11px;color:#7a6fae}.tk-cap b{color:#5b3fc0;font-weight:700}.tk-cap .gd{color:#8a6a12;font-weight:700}' +
      '.tk-claim{display:block;width:100%;margin-top:9px}.tk-claim[disabled]{opacity:.55;box-shadow:none}' +
      '#tk-bxv{z-index:60}' +
      '.tk-num{position:relative}.tk-mb{display:inline-grid;place-items:center;width:19px;height:19px;border-radius:50%;font:800 10.5px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#171039;border:2px solid #fff;box-shadow:0 1px 4px rgba(20,10,60,.35);box-sizing:border-box}.tk-num .tk-mb{position:absolute;right:-6px;bottom:-6px}.tk-mb.s{width:15px;height:15px;font-size:8.5px;border-width:1.5px}.tk-mb.l{width:26px;height:26px;font-size:14px;border-width:2.5px}' +
      '.tk-bxc{display:inline-flex;align-items:center;gap:4px;font-weight:800;font-size:10.5px;padding:2px 8px 2px 3px;border-radius:10px;color:#171039}.tk-ds{font-size:11px;color:#7a6fae;margin:5px 2px 0}.tk-sb{display:block;font-size:11px;color:#7a6fae;font-weight:600;margin-top:1px}' +
      '.tk-me{margin-left:auto;display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 5px;border-radius:14px;background:#f1edfc;font-weight:700;font-size:11.5px;color:#4a3b8a}' +
      '.tk-rvc{position:relative}.tk-rvc .tg{position:absolute;left:-9px;top:-9px}.tk-sub2{font-size:13px;color:#cfc8f5}' +
      '.tk-strip{width:100%;margin-top:14px;padding:11px 10px 10px;border-radius:22px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)}.tk-strip p{font-size:12px;color:#cfc8f5;margin:0 0 9px}.tk-bxs{display:flex;gap:8px}' +
      '.tk-bxk{flex:1;border-radius:16px;padding:9px 0 7px;display:flex;flex-direction:column;align-items:center;gap:3px;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.14);opacity:.55;cursor:pointer;color:#fff;font-family:inherit}.tk-bxk b{font-weight:800;font-size:12px}.tk-bxk small{font-size:10px;color:#cfc8f5}.tk-bxk.on{opacity:1;border-color:var(--k);background:rgba(255,255,255,.14);box-shadow:0 0 18px var(--k)}' +
      '.tk-btabs{display:flex;gap:6px;padding:8px 14px 8px}.tk-bt{flex:1;height:46px;border-radius:14px;background:#f1edfc;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border:2px solid transparent;font-family:inherit;color:#5b3fc0;position:relative;cursor:pointer}.tk-bt small{font-size:10px;font-weight:700;color:#8a80b8}.tk-bt.on{background:#fff;border-color:var(--k);box-shadow:0 0 0 3px rgba(91,63,192,.12)}.tk-bt.mine:after{content:"Của bạn";position:absolute;top:-8px;left:50%;transform:translateX(-50%);font-size:8.5px;font-weight:800;color:#171039;background:#ffd75e;border-radius:6px;padding:1px 5px;white-space:nowrap}' +
      '.tk-bsub{font-size:12px;color:#7a6fae;margin:0 16px 4px;line-height:1.4;text-wrap:balance}.tk-it.out{background:#f4f2fa;border:2px dashed #ddd6ef}.tk-it.out svg{opacity:.2;filter:grayscale(1)}.tk-it.out small{color:#b3abd6}.tk-it .lk{position:absolute;right:5px;top:5px}.tk-it .ck{position:absolute;left:5px;top:5px;width:16px;height:16px;border-radius:50%;background:#34d399;display:grid;place-items:center}' +
      '.tk-wk{display:flex;align-items:center;gap:8px;margin:0 2px 8px;padding:8px 12px;border-radius:14px;background:#fff6dc;border:1px solid #f0d58a;font-size:12px;line-height:1.35;color:#7a5a08;font-weight:600}.tk-wk b{font-weight:800;color:#5a3b00}.tk-wk.out{background:#f1edfc;border-color:#d6cef2;color:#5b3fc0}.tk-wk.out b{color:#3d2893}.tk-wk svg{flex:none}.tk-wk span{text-wrap:balance}' +
      '.tk-empty{display:flex;flex-direction:column;align-items:center;text-align:center;padding:6px 0 10px}.tk-empty p{font-weight:700;font-size:14px;color:#4a3b8a;margin:10px 0 0;text-wrap:balance}' +
      /* khung chat */
      '.tk-chat{position:absolute;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 10px);bottom:12px;z-index:45;max-width:420px;margin:0 auto;border-radius:28px;background:#faf8ff;box-shadow:0 0 0 100vmax rgba(6,4,20,.6),0 -10px 40px rgba(0,0,0,.45);display:flex;flex-direction:column;overflow:hidden;font-family:"Be Vietnam Pro",system-ui,sans-serif;color:#2a2150}' +
      '.tk-hd{display:flex;align-items:center;gap:10px;padding:14px 14px 10px;border-bottom:1px solid rgba(91,63,192,.1);background:#fff}' +
      '.tk-nr{display:flex;align-items:center;gap:6px;min-width:0}.tk-nr b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tk-ed{width:26px;height:26px;border-radius:50%;border:0;background:rgba(80,60,160,.1);display:grid;place-items:center;flex:none;padding:0;cursor:pointer}.tk-ren{width:100%;box-sizing:border-box;height:46px;border-radius:14px;border:1.5px solid rgba(91,63,192,.3);background:#fff;padding:0 14px;font:700 15px "Be Vietnam Pro",system-ui,sans-serif;color:#2a2150;margin-bottom:2px}.tk-mn button.ok{background:#5b3fc0;color:#fff;border-color:#5b3fc0}' +
      '.tk-more{width:34px;height:34px;border-radius:50%;border:0;background:rgba(80,60,160,.1);display:grid;place-items:center;flex:none;padding:0;cursor:pointer}' +
      '.tk-mn{display:flex;flex-direction:column;gap:8px}.tk-mn button{min-height:46px;border-radius:14px;border:1px solid rgba(91,63,192,.16);background:#f6f3fe;color:#2a2150;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}.tk-mn button.rd{color:#b42352;background:#fff0f4;border-color:#ffd3df}.tk-mn p{margin:0 0 4px;font:600 13.5px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#4a3b8a;text-wrap:pretty}' +
      '.tk-bk{width:34px;height:34px;border-radius:50%;border:0;background:rgba(80,60,160,.1);display:grid;place-items:center;flex:none;padding:0;cursor:pointer}' +
      '.tk-hd .num{flex:none;width:40px;height:40px;border-radius:14px;display:grid;place-items:center;font-weight:800;font-size:16px;color:#fff;background:linear-gradient(145deg,#8a6cf0,#5b3fc0);box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}' +
      '.tk-hd .t{flex:1;min-width:0}.tk-hd b{font-weight:800;font-size:15.5px;display:block;line-height:1.2}' +
      '.tk-mini{display:flex;align-items:center;gap:6px;margin-top:3px;font-size:11px;color:#7a6fae}.tk-mini .bar{display:flex;gap:2px}.tk-mini .bar i{width:9px;height:5px;border-radius:3px;background:#e1dbf4}.tk-mini .bar i.on{background:#5b3fc0}' +
      '.tk-hearts{display:flex;gap:3px;flex:none;padding:6px 9px;border-radius:14px;background:#fff0f4;border:1px solid #ffd3df}' +
      '.tk-thread{flex:1;min-height:0;padding:12px 14px 6px;display:flex;flex-direction:column;gap:8px;overflow-y:auto;background:linear-gradient(180deg,#faf8ff,#f3effd)}.tk-thread:before{content:"";flex:1 0 0}' +
      '.tk-day{align-self:center;font-size:10.5px;font-weight:700;color:#9a90c4;background:rgba(122,90,224,.09);padding:3px 10px;border-radius:10px}' +
      '.tk-row{display:flex;align-items:flex-end;gap:7px;flex:none}.tk-row.me{justify-content:flex-end}' +
      '.tk-av{flex:none;width:26px;height:26px;border-radius:9px;display:grid;place-items:center;font-weight:800;font-size:10.5px;color:#fff;background:linear-gradient(145deg,#8a6cf0,#5b3fc0)}' +
      '.tk-bub{max-width:76%;padding:9px 13px;border-radius:18px;font-size:13.5px;font-weight:600;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.tk-row.th .tk-bub{background:#fff;border:1px solid rgba(91,63,192,.16);border-bottom-left-radius:6px}' +
      '.tk-row.me .tk-bub{background:linear-gradient(145deg,#7a5ae0,#5b3fc0);color:#fff;border-bottom-right-radius:6px;box-shadow:0 2px 0 #3d2893}' +
      '.tk-tm{font-size:10px;color:#a79ecf;flex:none;margin-bottom:3px}' +
      '.tk-sys{align-self:center;font-size:11.5px;color:#8a6a12;font-weight:600;background:#fff4d1;padding:5px 12px;border-radius:12px;flex:none}' +
      '.tk-qr{flex:none;display:flex;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;gap:6px;padding:6px 12px;background:#f3effd}.tk-qr::-webkit-scrollbar{display:none}.tk-qr .tk-qb{flex:none;white-space:nowrap;min-height:32px}.tk-qr small{width:100%;font:700 11px "Be Vietnam Pro",system-ui,sans-serif;color:#8c84bf}.tk-qb{min-height:34px;padding:0 12px;border-radius:17px;border:1px solid rgba(91,63,192,.22);background:#fff;color:#4a2fb0;font:700 12.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}.tk-qb:active{transform:scale(.96)}' +
      '.tk-tray{flex:none;background:#fff;border-top:1px solid rgba(91,63,192,.12);padding:10px 12px 14px;box-shadow:0 -8px 20px rgba(60,40,140,.06)}' +
      '.tk-tabs{display:flex;gap:5px;overflow-x:auto;padding-bottom:9px;scrollbar-width:none}.tk-tabs::-webkit-scrollbar{display:none}' +
      '.tk-tab{flex:none;height:32px;padding:0 10px;border-radius:16px;font:700 12px "Be Vietnam Pro",system-ui,sans-serif;display:flex;align-items:center;gap:5px;background:#f1edfc;color:#5b3fc0;border:1px solid transparent;white-space:nowrap;cursor:pointer}' +
      '.tk-tab.on{background:#5b3fc0;color:#fff;box-shadow:0 2px 0 #3d2893}.tk-tab.lk{background:#fff;border-color:#e0d8f5;color:#8c84bf}' +
      '.tk-pr{display:inline-flex;align-items:center;gap:3px;font-weight:800;color:#8a6a12;background:#fff3cc;border-radius:9px;padding:1px 6px;font-size:11px}' +
      '.tk-lines{display:flex;flex-direction:column;gap:6px;max-height:150px;overflow-y:auto}' +
      '.tk-bub.fx{white-space:normal;overflow:visible;overflow-wrap:anywhere;text-overflow:clip}' +
      '.tk-cmp{display:flex;gap:8px;margin:0 0 4px}.tk-in{flex:1;min-width:0;height:42px;border-radius:21px;border:1.5px solid rgba(91,63,192,.22);padding:0 15px;background:#f6f3fe;color:#2a2150;font:600 14px "Be Vietnam Pro",system-ui,sans-serif;outline:none}.tk-in:focus{border-color:#5b3fc0;background:#fff}.tk-in:disabled{opacity:.5}' +
      '.tk-snd{flex:none;width:42px;height:42px;border-radius:50%;border:0;background:#5b3fc0;display:grid;place-items:center;padding:0;cursor:pointer;box-shadow:0 2px 0 #3d2893}.tk-snd:disabled{opacity:.45;cursor:default}' +
      '.tk-emo{flex:none;width:42px;height:42px;border-radius:50%;border:1.5px solid rgba(91,63,192,.22);background:#f6f3fe;font-size:21px;line-height:1;cursor:pointer;padding:0}.tk-emo.on{background:#e6defc;border-color:#5b3fc0}' +
      '.tk-emp{margin:0 0 8px;border-radius:16px;background:#f6f3fe;border:1px solid rgba(91,63,192,.16);overflow:hidden}.tk-emt{display:flex;gap:4px;padding:6px 8px 0}.tk-emt button{flex:1;border:0;border-radius:12px;background:none;font:700 12px "Be Vietnam Pro",system-ui,sans-serif;color:#8c84bf;padding:6px 0;cursor:pointer}.tk-emt button.on{background:#fff;color:#4a2fb0}.tk-emg{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;padding:6px 8px 8px;max-height:132px;overflow-y:auto}.tk-emg button{border:0;background:none;font-size:23px;line-height:1;padding:6px 0;border-radius:10px;cursor:pointer}.tk-emg button:active{background:#e6defc}' +
      '.tk-warn{font-size:11px;line-height:1.4;color:#c9a3d6;padding:0 4px 8px;text-wrap:balance}' +
      '.tk-rule{font-size:11px;color:#8c84bf;padding:0 4px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.tk-ln2{display:flex;align-items:center;gap:8px;min-height:40px;padding:0 6px 0 14px;border-radius:14px;background:#f6f3fe;border:1px solid rgba(91,63,192,.14);font:600 13px "Be Vietnam Pro",system-ui,sans-serif;color:#2a2150;text-align:left;cursor:pointer;width:100%;flex:none}' +
      '.tk-ln2 span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tk-ln2 .go{flex:none;width:30px;height:30px;border-radius:50%;background:#5b3fc0;display:grid;place-items:center}' +
      '.tk-ln2:disabled{opacity:.45;cursor:default}.tk-note{font-size:12px;color:#8c84bf;text-align:center;padding:10px 4px}' +
      /* hộp thoại, quà, tủ */
      '.tk-ov{position:absolute;inset:0;z-index:50;font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
      '.tk-dim{display:flex;align-items:flex-end;padding:0 8px 12px;background:rgba(8,5,26,.62)}.tk-dlg{width:100%;max-width:420px;margin:0 auto;border-radius:26px;background:#faf8ff;padding:16px 16px 14px;position:relative;overflow:hidden;color:#2a2150}' +
      '.tk-dlg h3{font-weight:800;font-size:19px;margin:0}.tk-dlg p{font-size:12.5px;color:#6b5fa3;margin:3px 0 10px}' +
      '.tk-pv{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}.tk-pv div{padding:9px 13px;border-radius:14px;background:#fff;border:1px solid rgba(91,63,192,.16);font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tk-pv em{font-style:normal;font-size:11px;color:#9a90c4;font-weight:600;margin:0 4px}' +
      '.tk-acts{display:flex;gap:8px}.tk-acts .tk-btn{flex:1;height:46px;border-radius:23px;font-size:14px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:7px}.tk-acts .tk-btn.g{flex:none;padding:0 20px;background:rgba(80,60,160,.1);color:#4a3b8a;box-shadow:none}' +
      '.tk-acts .c{background:#fff3cc;color:#8a6a12;border-radius:12px;padding:2px 8px;display:inline-flex;gap:4px;align-items:center;font-size:13px}' +
      '.tk-rv{display:flex;flex-direction:column;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 70px) 22px 22px;text-align:center;color:#fff;background:radial-gradient(circle at 50% 38%,rgba(120,80,230,.55),rgba(8,5,26,.94) 70%),#0a0822}' +
      '.tk-rv .h{font-weight:800;font-size:13px;color:#ffe08a}.tk-rv .tt{font-weight:800;font-size:25px;margin:4px 0 2px;text-wrap:balance}.tk-rv .sb{font-size:13px;color:#cfc8f5}' +
      '.tk-rvc{margin:26px 0 14px;width:200px;height:224px;border-radius:30px;border:3px solid;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#2a2150;animation:tkPop .5s cubic-bezier(.2,1.4,.4,1) both}' +
      '@keyframes tkPop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}@media (prefers-reduced-motion:reduce){.tk-rvc{animation:none}}' +
      '.tk-rvc b{font-weight:800;font-size:17px;padding:0 8px;text-wrap:balance}.tk-rar{font-weight:800;font-size:11.5px;color:#fff;border-radius:12px;padding:3px 12px}' +
      '.tk-rw{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:6px}.tk-chip{display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:18px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);font-weight:800;font-size:14px}' +
      '.tk-rv .pal{font-size:12.5px;color:#cfc8f5;margin-top:6px}.tk-rv .tk-btn{margin-top:auto;width:100%;height:50px;border-radius:25px;font-size:15px;font-weight:800}' +
      '.tk-cl{position:absolute;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 10px);bottom:12px;max-width:420px;margin:0 auto;z-index:45;border-radius:28px;background:#faf8ff;box-shadow:0 0 0 100vmax rgba(6,4,20,.6);display:flex;flex-direction:column;overflow:hidden;font-family:"Be Vietnam Pro",system-ui,sans-serif;color:#2a2150}' +
      '.tk-cl .hd2{display:flex;align-items:center;gap:10px;padding:14px 14px 8px}.tk-cl h2{font-weight:800;font-size:20px;flex:1;margin:0}.tk-cnt{font-weight:800;font-size:13px;color:#5b3fc0;background:#ece8fa;border-radius:14px;padding:5px 11px}' +
      '.tk-prog{margin:0 16px 10px;height:8px;border-radius:5px;background:#e8e2f8;overflow:hidden}.tk-prog i{display:block;height:100%;background:linear-gradient(90deg,#8a6cf0,#f0a800);border-radius:5px}' +
      '.tk-ftabs{display:flex;gap:5px;padding:0 14px 10px;overflow-x:auto;scrollbar-width:none}.tk-ftabs::-webkit-scrollbar{display:none}' +
      '.tk-ft{flex:none;height:30px;padding:0 10px;border-radius:15px;border:0;font:700 11.5px "Be Vietnam Pro",system-ui,sans-serif;display:flex;align-items:center;gap:5px;background:#f1edfc;color:#5b3fc0;white-space:nowrap;cursor:pointer}.tk-ft.on{background:#5b3fc0;color:#fff}.tk-ft i{width:8px;height:8px;border-radius:50%}' +
      '.tk-grid{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:9px;padding:6px 14px 10px;align-content:start}' +
      '.tk-stage{display:flex;align-items:center;gap:16px;margin:2px 14px 4px;padding:30px 12px 10px 52px;border-radius:20px;background:linear-gradient(160deg,#f3eefe,#e8f1ff);overflow:visible}.tk-sth{display:flex;flex-direction:column;gap:3px;min-width:0}.tk-sth b{font-weight:800;font-size:14px;color:#2a2150}.tk-sth span{font-size:12px;color:#6a5fa0;line-height:1.35;text-wrap:balance}' +
      'button.tk-it{font-family:inherit;cursor:pointer;padding:0}.tk-wn{position:absolute;left:5px;top:5px;background:#34b37a;color:#fff;font-weight:800;font-size:9.5px;border-radius:9px;padding:2px 7px}.tk-xnote{grid-column:1/-1;font-size:12px;color:#7a6fae;line-height:1.4;margin:2px 4px;text-wrap:balance}' +
      '.tk-itd{max-height:86vh;overflow-y:auto;text-align:center}.tk-big{width:150px;height:150px;margin:0 auto 6px;border-radius:26px;border:2px solid;display:flex;align-items:center;justify-content:center}.tk-tg{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:4px 0 8px}.tk-tag{font-weight:700;font-size:11.5px;color:#5b3fc0;background:#ece8fa;border-radius:12px;padding:3px 10px}.tk-sm{font-size:12.5px;color:#5d5290;line-height:1.45;margin:6px 4px;text-wrap:balance}' +
      '.tk-set{margin:8px 0}.tk-set>b{font-size:13px;color:#2a2150}.tk-sg{display:flex;gap:8px;justify-content:center;margin-top:6px}.tk-sc{display:flex;flex-direction:column;align-items:center;width:80px;gap:3px}.tk-sc small{font-size:10.5px;font-weight:700;line-height:1.2;text-wrap:balance;color:#2a2150}.tk-sc.no{opacity:.4;filter:grayscale(1)}.tk-wp{width:100%;max-width:170px;margin:6px auto;border-radius:16px;overflow:hidden;aspect-ratio:9/16}.tk-wp img{width:100%;height:100%;object-fit:cover;display:block}.tk-act{display:flex;flex-direction:column;gap:8px;margin-top:8px}' +
      '.tk-bxch{grid-column:1/-1;margin-top:4px}.tk-bxch p{font-size:12px;font-weight:700;color:#5b3fc0;margin:4px 2px 6px;line-height:1.35;text-wrap:balance}.tk-bxr{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}.tk-bxc2{flex:none;width:86px;border:2px solid #e2dcf3;border-radius:16px;background:#fff;padding:6px 4px;display:flex;flex-direction:column;align-items:center;gap:3px}.tk-bxc2 small{font-size:10px;font-weight:700;text-align:center;line-height:1.2;color:#2a2150;text-wrap:balance}' +
      '.tk-it{aspect-ratio:1/1.12;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;position:relative;border:2px solid}.tk-it small{font-weight:700;font-size:10.5px;text-align:center;line-height:1.2;padding:0 4px;text-wrap:balance}' +
      '.tk-it.x{background:#f1eefa;border-color:#e2dcf3;border-style:dashed}.tk-it.x small{color:#b3abd6}.tk-it.l{box-shadow:0 0 14px rgba(240,168,0,.35)}' +
      '.tk-new{position:absolute;right:-4px;top:-5px;background:#ef5b86;color:#fff;font-weight:800;font-size:9.5px;border-radius:9px;padding:2px 6px}' +
      '.tk-box{flex:none;margin:0 12px 12px;padding:11px 12px;border-radius:22px;background:linear-gradient(110deg,#2b2063,#4a2fa0);display:flex;align-items:center;gap:11px;color:#fff;box-shadow:0 4px 0 #1a1244}.tk-box .t{flex:1}.tk-box b{font-weight:800;font-size:14.5px;display:block}.tk-box span{font-size:11.5px;color:#cfc8f5}' +
      '.tk-odds{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}.tk-od{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:14px;font-weight:700;font-size:13px}.tk-od i{width:10px;height:10px;border-radius:50%}.tk-od span{flex:1}.tk-od b{font-weight:800}' +
      '.tk-md{margin:0 2px 10px;padding:10px 12px 8px;border-radius:16px;background:#f6f3fe;border:1px solid rgba(91,63,192,.14)}.tk-mh{font-weight:700;font-size:13px;color:#4a3b8a;margin-bottom:6px}.tk-mh b{font-weight:800;color:#2a2150}' +
      '.tk-mr{display:flex;align-items:center;gap:9px;padding:5px 6px;border-radius:12px}.tk-mr.me{background:#fff;box-shadow:0 0 0 1.5px #8a6cf0}.tk-mr b{display:block;font-weight:800;font-size:12.5px;color:#2a2150;line-height:1.25}.tk-mr small{display:block;font-size:11px;color:#7a6fae;line-height:1.25}' +
      '.tk-card{padding:10px 12px 10px;border-radius:18px}.tk-num{width:40px;height:40px;border-radius:14px;font-size:16px}.tk-r1 .tk-btn{min-height:32px;padding:0 13px;font-size:12.5px;box-shadow:none;border-radius:16px}.tk-r1{gap:8px}' +
      '.tk-tr{margin:8px 2px 0}.tk-st{width:18px;height:18px}.tk-st svg{width:10px;height:10px}.tk-ln{height:2px}.tk-st.gift{width:24px;height:24px}.tk-st.gift svg{width:13px;height:13px}' +
      '.tk-md{padding:8px 12px;cursor:pointer;margin-bottom:8px}.tk-mh{display:flex;align-items:center;gap:8px;margin:0;white-space:nowrap}.tk-mh small{font-weight:600;font-size:11.5px;color:#7a6fae;overflow:hidden;text-overflow:ellipsis}.tk-mh .chev{margin-left:auto;flex:none;display:grid;place-items:center;transition:transform .2s}.tk-md.open .chev{transform:rotate(180deg)}.tk-md.open .tk-mh{margin-bottom:6px}.tk-md:not(.open) .tk-mr,.tk-md:not(.open) p{display:none}' +
      '.tk-md p{margin:6px 4px 0;font-size:11.5px;line-height:1.45;color:#6a5fa0;text-wrap:pretty}';
    document.head.appendChild(s);
    if (!document.getElementById('tk-sym')) { var h = el('div', '', SYM); h.id = 'tk-sym'; h.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.appendChild(h); }
  }

  /* ---------- bảng Tri kỷ (danh sách bạn) ---------- */
  function dayState(f) {
    if (f.me && f.they) return 'Hôm nay: cả hai xong';
    if (f.me) return 'Hôm nay: bạn ấy chưa';
    if (f.they) return 'Hôm nay: bạn chưa';
    return 'Hôm nay: chưa ai xong';
  }
  function track(k, full) {
    var h = '', i;
    for (i = 1; i <= CYCLE; i++) { var on = i <= k, now = i === k + 1 && !full; h += '<span class="tk-st' + (on ? ' on' : now ? ' now' : '') + '">' + (on ? CHK : '') + '</span><span class="tk-ln' + (i <= k ? ' on' : '') + '"></span>'; }
    return h + '<span class="tk-st gift' + (full ? ' on' : '') + '">' + GIFT(full ? '#5a3b00' : '#c28d0c') + '</span>';
  }
  function unreadOf(code) { var n = 0, c = C(); try { (c.SOC.inbox || []).forEach(function (m) { if (m.code === code && !m.read) n++; }); } catch (e) {} return n; }
  function list(box) {
    var c = C(); if (!c) return; css();
    var S = c.SOC, fr = S.friends || [], inc = S.incoming || [], got = Object.keys(owned()).length;
    box.innerHTML = '';
    function refresh() { c.socLoad(function () { list(box); }); }
    var mm = S.myMd && MODEN[S.myMd] ? S.myMd : '', DESC = { A: ['Đủ đồng hồ và cân', 'Có xếp hạng'], B: ['Chỉ có đồng hồ', ''], C: ['Chỉ có cân', ''], D: ['Chưa có thiết bị', ''] };
    var CHEV = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#7a6fae" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    var mdBox = el('div', 'tk-md', '<div class="tk-mh">' + (mm ? mbadge(mm, '') + 'Chế độ <b>' + mm + '</b><small>' + DESC[mm][0] + '</small>' : 'Các chế độ Tri kỷ') + '<span class="chev">' + CHEV + '</span></div>' +
      ['A', 'B', 'C', 'D'].map(function (k) { return '<div class="tk-mr' + (k === mm ? ' me' : '') + '">' + mbadge(k, '') + '<div><b>' + DESC[k][0] + '</b>' + (DESC[k][1] ? '<small>' + DESC[k][1] + '</small>' : '') + '</div></div>'; }).join('') +
      '<p>Hộp quà theo thiết bị chung của hai bạn.</p>');
    mdBox.onclick = function () { sfx('tap'); mdBox.classList.toggle('open'); };
    box.appendChild(mdBox);
    var cw = S.cw, cap = (cw && cw.cap) || 2, used = cw ? (cw.used || 0) : 0, outOf = !!cw && used >= cap, leftW = Math.max(0, cap - used), nx = '';
    if (outOf && cw.next) { var nd = new Date(cw.next); if (!isNaN(nd)) nx = pad(nd.getDate()) + '/' + pad(nd.getMonth() + 1); }
    if (outOf) box.appendChild(el('div', 'tk-wk out', GIFT('#5b3fc0') + '<span>Bạn đã nhận <b>đủ ' + cap + ' quà</b> trong 7 ngày' + (nx ? ', mở lại từ <b>' + nx + '</b>.' : '.') + '</span>'));
    if (inc.length) {
      box.appendChild(el('div', 'tk-lb', 'Lời mời<i></i>'));
      inc.forEach(function (f, i) {
        var im = MODEN[f.md] ? f.md : '';
        var r = el('div', 'tk-inv', '<span class="tk-num d">' + pad(fr.length + 1 + i) + mbadge(im, '') + '</span><div class="t"><b>Bạn ' + pad(fr.length + 1 + i) + (im ? '-' + im : '') + '</b><small>' + (im ? MODEN[im][1] + ' · muốn kết nối' : 'Muốn kết nối với bạn') + '</small>' + (window.KDMemberBadge && f.mn ? '<div style="margin-top:3px">' + KDMemberBadge(f.mn) + '</div>' : '') + '</div>');
        var ok = el('button', 'tk-btn', 'Nhận'), no = el('button', 'tk-btn no', XICO); ok.type = no.type = 'button'; no.setAttribute('aria-label', 'Từ chối');
        ok.onclick = function () { sfx('tap'); c.api('respond', { code: f.code, accept: true }).then(refresh); };
        no.onclick = function () { sfx('tap'); c.api('respond', { code: f.code, accept: false }).then(refresh); };
        r.appendChild(ok); r.appendChild(no); box.appendChild(r);
      });
    }
    if (fr.length) box.appendChild(el('div', 'tk-lb', 'Tri kỷ của bạn<i></i>'));
    fr.forEach(function (f, idx) {
      var no = f.n || idx + 1, chain = f.chain || 0, full = !!f.soul && chain >= CYCLE ? true : false, k = chain % CYCLE, left = S.left[f.code] != null ? S.left[f.code] : S.limit, un = unreadOf(f.code);
      if (chain >= CYCLE && k === 0) { k = CYCLE; }
      var done = !!f.soul;
      var card = el('div', 'tk-card' + (done ? ' done' : '') + (un ? ' new' : ''));
      var hearts = ''; for (var h = 0; h < 3; h++) hearts += HEART(left > h);
      var mk = MODEN[f.md] ? f.md : '', bk = BOX[f.box] ? f.box : '';
      card.innerHTML = '<div class="tk-r1"><span class="tk-num' + (done ? ' g' : '') + '">' + pad(no) + mbadge(mk, '') + (un ? '<i class="dot">' + un + '</i>' : '') + '</span><div class="t"><div class="tk-nr"><b class="tk-nm">' + esc(nameOf(f)) + (mk ? '-' + mk : '') + '</b><button type="button" class="tk-ed" aria-label="Đặt tên">' + PEN + '</button></div>' + (mk ? '<span class="tk-sb">' + MODEN[mk][1] + '</span>' : '') + '<div style="margin-top:3px">' + (window.KDMemberBadge ? KDMemberBadge(f.mn) : '') + '</div><div class="tk-pips" aria-label="Còn ' + left + ' lượt hôm nay">' + hearts + '</div></div></div>' +
        '<div class="tk-tr">' + track(k, k >= CYCLE) + '</div>' +
        '<div class="tk-cap"><span>' + (chain >= CYCLE ? '<span class="gd">Chuỗi chung ' + chain + ' ngày</span>' : '<b>' + k + '/' + CYCLE + '</b> ngày chung') + '</span>' + (bk ? '<span class="tk-bxl" data-b="' + bk + '">' + bxChip(bk) + '</span>' : '<span>' + dayState(f) + '</span>') + '</div>' + (bk ? '<div class="tk-ds">' + dayState(f) + '</div>' : '');
      var bl = card.querySelector('.tk-bxl'); if (bl) { bl.style.cursor = 'pointer'; bl.onclick = function () { sfx('tap'); openBox(bl.getAttribute('data-b'), bl.getAttribute('data-b')); }; }
      var go = el('button', 'tk-btn' + (left > 0 ? '' : ' off'), left > 0 ? 'Chào' : 'Đủ lượt'); go.type = 'button';
      if (c.canGreet && !c.canGreet(f.code)) go.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:4px"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' + go.textContent;
      go.onclick = function () { sfx('tap'); if (c.canGreet && !c.canGreet(f.code)) { c.memberGate(); return; } openChat(f); };
      card.querySelector('.tk-r1').appendChild(go);
      if (window.KDInbox && KDInbox.invite) { var dv = el('button', 'tk-btn', 'Đấu'); dv.type = 'button'; dv.onclick = function (e) { e.stopPropagation(); sfx('tap'); KDInbox.invite(f.code, nameOf(f)); }; card.querySelector('.tk-r1').appendChild(dv); }
      var edb = card.querySelector('.tk-ed'); if (edb) edb.onclick = function (e) { e.stopPropagation(); sfx('tap'); renameDlg(f, function () { list(box); }); };
      if (un) { var nw = el('div', 'tk-msg', nameOf(f) + ' vừa nhắn cho bạn' + (un > 1 ? ' (' + un + ' tin)' : '')); card.insertBefore(nw, card.children[1]); go.textContent = 'Xem tin'; go.classList.add('pink'); }
      if (f.ready > 0) {
        var cl = el('button', 'tk-btn gold tk-claim', outOf ? 'Hết lượt nhận quà' + (nx ? ', mở lại ' + nx : '') : 'Nhận quà Tri kỷ'); cl.type = 'button';
        if (outOf) cl.disabled = true; else cl.onclick = function () { sfx('tap'); cl.disabled = true; claim(f, refresh); };
        card.appendChild(cl);
      }
      box.appendChild(card);
    });
    if (!fr.length && !inc.length) box.appendChild(el('div', 'tk-empty', '<svg width="190" height="96" viewBox="0 0 190 96" fill="none" aria-hidden="true"><circle cx="48" cy="48" r="26" stroke="#5b3fc0" stroke-width="5"/><circle cx="142" cy="48" r="26" stroke="#f0a800" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/><path d="M78 48h34" stroke="#b9acea" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><circle cx="95" cy="48" r="5" fill="#f0a800"/></svg><p>Chạm một chấm trên Đồng đội để kết nối.</p>'));
    var sx = box.parentNode && box.parentNode.querySelector('.kdr-list-s'); if (sx) sx.textContent = 'Cùng đạt Vô Ngã mỗi ngày. Đủ 7 ngày chung là có quà.';
  }

  /* ---------- cảnh nhận quà: đủ 7 ngày, quay hộp, mở hộp ---------- */
  var HQ = { D: 'hop_thuong', B: 'hop_hiem', C: 'hop_su_thi', A: 'hop_huyen_thoai' };   /* ảnh rương tạm, có assets/tk/rg_X.webp thì dùng ảnh đó */
  var SCRAR = { c: [16, ['#aab8d6', '#fff', '#7f93b8']], r: [26, ['#3b8be8', '#9cc6f5', '#fff']], e: [40, ['#8a4fe0', '#c7a6f2', '#fff', '#ffd75e']], l: [70, ['#ffd75e', '#f0a800', '#fff', '#ffe9a8']], x: [80, ['#ef5b86', '#ffb3cc', '#fff', '#ffd75e']] };
  function chestImg(k, cls) { return '<img class="' + cls + '" alt="" draggable="false" src="assets/tk/rg_' + k + '.webp" onerror="this.onerror=null;this.src=\'assets/hopqua/' + HQ[k] + '.png\'">'; }
  function imgOf(it) { return it.isChar ? 'assets/tk/c_' + it.key + '_o.webp' : it.img; }
  function weighted(o) { var t = 0, k; for (k in o) t += o[k]; var x = Math.random() * t; for (k in o) { x -= o[k]; if (x <= 0) return k; } return 'c'; }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function sceneCss() {
    if ($('tk-sc-css')) return;
    var s = document.createElement('style'); s.id = 'tk-sc-css'; s.textContent = ' .tkx,.tkx *{box-sizing:border-box}.tkx{--rc:#7f93b8;position:absolute;inset:0;z-index:50;overflow:hidden;background:#0a0822;color:#fff;isolation:isolate;user-select:none;-webkit-user-select:none;font-family:"Be Vietnam Pro",system-ui,sans-serif} .tkx-sky{position:absolute;inset:0;z-index:-3;background:radial-gradient(circle at 50% 40%,rgba(120,80,230,.5),rgba(8,5,26,.96) 72%),#0a0822} .tkx-stars{position:absolute;inset:0;z-index:-3;opacity:.7;background-image:radial-gradient(1.4px 1.4px at 12% 18%,#fff,transparent),radial-gradient(1.2px 1.2px at 78% 12%,#fff,transparent),radial-gradient(1.6px 1.6px at 33% 62%,#ffe9a8,transparent),radial-gradient(1.2px 1.2px at 90% 55%,#fff,transparent),radial-gradient(1.4px 1.4px at 8% 82%,#fff,transparent),radial-gradient(1.2px 1.2px at 60% 90%,#ffe9a8,transparent),radial-gradient(1px 1px at 52% 8%,#fff,transparent),radial-gradient(1.2px 1.2px at 22% 40%,#fff,transparent)} .tkx-bgw{position:absolute;inset:0;z-index:-2;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.1s ease;filter:brightness(.72) saturate(1.05)} .tkx.world .tkx-bgw{opacity:1} .tkx-veil{position:absolute;inset:0;z-index:-2;background:linear-gradient(180deg,rgba(8,5,26,.55),rgba(8,5,26,0) 30%,rgba(8,5,26,0) 55%,rgba(8,5,26,.8));opacity:0;transition:opacity .8s} .tkx.world .tkx-veil{opacity:1} .tkx-rays{position:absolute;left:50%;top:41%;width:170%;aspect-ratio:1;translate:-50% -50%;z-index:-1;opacity:0;background:repeating-conic-gradient(from 0deg,var(--rc) 0 5deg,transparent 5deg 16deg);-webkit-mask-image:radial-gradient(circle,#000 0,transparent 62%);mask-image:radial-gradient(circle,#000 0,transparent 62%);animation:tkxSpin 18s linear infinite;pointer-events:none} .tkx.burst .tkx-rays{opacity:.55;transition:opacity .5s} @keyframes tkxSpin{to{rotate:360deg}} .tkx-flash{position:absolute;inset:0;z-index:30;background:#fff;opacity:0;pointer-events:none}  .tkx-top{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 4.2%);display:flex;align-items:center;justify-content:center;gap:10px;transition:transform .7s cubic-bezier(.3,.9,.3,1),opacity .6s} .tkx-av{width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#5b3fc0,#2b2063);border:3px solid #8a6cf0;display:grid;place-items:end center;overflow:hidden;position:relative;flex:none} .tkx-av img{width:104%;height:104%;object-fit:cover;object-position:50% 12%} .tkx-av.tkx-b{border-color:#f0a800} .tkx-av small{position:absolute;bottom:-1px;left:0;right:0;font-size:9.5px;font-weight:800;background:rgba(10,8,34,.7);text-align:center;padding:1px 0} .tkx-days{display:flex;gap:5px;align-items:center} .tkx-dy{width:17px;height:17px;border-radius:50%;border:2px solid rgba(255,255,255,.28);display:grid;place-items:center;transition:all .25s} .tkx-dy svg{opacity:0;transition:opacity .2s} .tkx-dy.on{background:linear-gradient(145deg,#ffd75e,#f0a800);border-color:#ffe08a;box-shadow:0 0 10px rgba(255,200,60,.7);transform:scale(1.08)} .tkx-dy.on svg{opacity:1} .tkx[data-ph="p1"] .tkx-top,.tkx[data-ph="res"] .tkx-top{transform:translateY(-4%) scale(.78);opacity:.8} .tkx[data-ph="res"] .tkx-top{opacity:0;pointer-events:none}  .tkx-ttl{position:absolute;left:6%;right:6%;top:calc(env(safe-area-inset-top,0px) + 17.5%);text-align:center;transition:opacity .35s} .tkx-ttl h2{margin:0;font-size:22px;font-weight:800;text-wrap:balance;text-shadow:0 2px 14px rgba(0,0,0,.5)} .tkx-ttl p{margin:4px 0 0;font-size:13px;color:#d6cffa;text-wrap:balance;min-height:19px} .tkx-ttl .tkx-hc{color:#ffe08a;font-weight:800;font-size:12.5px;margin-bottom:2px} .tkx-ttl.out{opacity:0}  .tkx-chest{position:absolute;left:50%;top:32%;width:64%;aspect-ratio:1/1;translate:-50% 0;border:0;background:none;padding:0;color:inherit;cursor:default;transition:top .7s cubic-bezier(.3,.9,.3,1),scale .7s,opacity .5s;-webkit-tap-highlight-color:transparent} .tkx[data-ph="p1"] .tkx-chest{top:31%;scale:.86} .tkx[data-ph="p0"] .tkx-chest{opacity:0} .tkx[data-ph="p0"].boxin .tkx-chest{opacity:1} .tkx-cw{position:absolute;inset:0;transform-origin:50% 92%} .tkx-cw.tkx-shake{animation:tkxShk .16s linear infinite} @keyframes tkxShk{0%{transform:translate(0,0) rotate(0)}25%{transform:translate(calc(var(--sh,1)*-1px),0) rotate(calc(var(--sh,1)*-.35deg))}50%{transform:translate(calc(var(--sh,1)*1px),calc(var(--sh,1)*-.6px)) rotate(calc(var(--sh,1)*.35deg))}75%{transform:translate(calc(var(--sh,1)*-.6px),0) rotate(calc(var(--sh,1)*-.2deg))}100%{transform:translate(0,0) rotate(0)}} .tkx-cw.tkx-pulse{animation:tkxPls 1.1s ease-in-out infinite} @keyframes tkxPls{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}} .tkx-glow{position:absolute;left:-18%;right:-18%;top:-10%;bottom:-8%;border-radius:50%;background:radial-gradient(circle,var(--rc) 0,transparent 62%);opacity:.0;filter:blur(6px);transition:opacity .6s,background .6s} .tkx[data-ph="p1"] .tkx-glow,.tkx[data-ph="res"] .tkx-glow{opacity:.35} .tkx.hot .tkx-glow{opacity:.85} .tkx-part{position:absolute;inset:0} .tkx-part img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;filter:drop-shadow(0 14px 14px rgba(0,0,0,.45))} .tkx-part.tkx-lid{clip-path:inset(-60% -20% 49% -20%);transform-origin:88% 50%} .tkx-part.tkx-bodyp{clip-path:inset(49% -20% -20% -20%)} .tkx-beam{position:absolute;left:14%;right:14%;bottom:50%;height:0;border-radius:50% 50% 0 0;background:linear-gradient(0deg,#fff,var(--rc) 40%,transparent);opacity:0;filter:blur(3px);transform-origin:50% 100%} .tkx-mb{position:absolute;right:8%;top:6%;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:17px;color:#fff;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.4);scale:0;transition:scale .4s cubic-bezier(.2,1.6,.4,1)} .tkx.boxin .tkx-mb{scale:1} .tkx-tap{position:absolute;left:50%;bottom:-14%;translate:-50% 0;font-size:12.5px;font-weight:800;color:#ffe08a;white-space:nowrap;opacity:0;transition:opacity .3s;text-shadow:0 1px 8px rgba(0,0,0,.6)} .tkx.ready .tkx-tap{opacity:1;animation:tkxBob 1.2s ease-in-out infinite} @keyframes tkxBob{50%{transform:translateY(3px)}}  .tkx-reelz{position:absolute;left:0;right:0;top:66%;height:104px;opacity:0;pointer-events:none;transition:opacity .4s} .tkx[data-ph="p1"] .tkx-reelz{opacity:1} .tkx-reel{position:absolute;inset:0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 13%,#000 87%,transparent);mask-image:linear-gradient(90deg,transparent,#000 13%,#000 87%,transparent)} .tkx-strip{position:absolute;left:0;top:14px;display:flex;gap:8px;will-change:transform} .tkx-cell{flex:none;width:76px;height:76px;border-radius:17px;border:2px solid;display:grid;place-items:center;position:relative;transition:transform .4s cubic-bezier(.2,1.5,.4,1),box-shadow .4s} .tkx-cell img{width:58px;height:58px;object-fit:contain;display:block} .tkx-cell.tkx-win{transform:scale(1.16);box-shadow:0 0 0 3px var(--rc),0 0 26px var(--rc);z-index:2} .tkx-ptr{position:absolute;left:50%;top:0;bottom:0;width:3px;translate:-50% 0;background:linear-gradient(180deg,#ffd75e,#f0a800);border-radius:2px;box-shadow:0 0 10px rgba(255,200,60,.8);z-index:3} .tkx-ptr::before,.tkx-ptr::after{content:"";position:absolute;left:50%;translate:-50% 0;border:6px solid transparent} .tkx-ptr::before{top:-1px;border-top-color:#f0a800} .tkx-ptr::after{bottom:-1px;border-bottom-color:#f0a800} .tkx-rcap{position:absolute;left:0;right:0;bottom:-18px;text-align:center;font-size:11.5px;color:#bfb6ee;font-weight:600}  .tkx-resz{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 19%);display:flex;flex-direction:column;align-items:center;pointer-events:none} .tkx-res{width:206px;border-radius:30px;border:3px solid var(--rc);padding:14px 10px 12px;display:flex;flex-direction:column;align-items:center;gap:7px;color:#2a2150;text-align:center;opacity:0;transform:translateY(24%) scale(.3);position:relative} .tkx-res.tkx-x{width:228px} .tkx-res .tkx-art{width:122px;height:122px;flex:none} .tkx-res.tkx-x .tkx-art{width:150px;height:166px;flex:none} .tkx-res .tkx-art img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 8px rgba(40,20,90,.3))} .tkx-res b{font-weight:800;font-size:17px;padding:0 6px;text-wrap:balance;line-height:1.2} .tkx-pill{font-weight:800;font-size:11.5px;color:#fff;border-radius:12px;padding:3px 12px} .tkx-res .tkx-sm{font-size:11.5px;color:#6b5fa3;font-weight:600;text-wrap:balance;padding:0 6px;line-height:1.35} .tkx-set{display:flex;gap:5px;justify-content:center} .tkx-set span{width:36px;height:36px;border-radius:11px;background:#f1edfc;display:grid;place-items:center;filter:grayscale(1);opacity:.55} .tkx-set img{width:28px;height:28px;object-fit:contain} .tkx-chips{display:flex;gap:7px;flex-wrap:wrap;justify-content:center;margin-top:12px;opacity:0;transition:opacity .5s} .tkx-chip2{display:flex;align-items:center;gap:6px;padding:7px 13px;border-radius:18px;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.22);font-weight:800;font-size:13px} .tkx-note2{font-size:12px;color:#d6cffa;margin-top:7px;opacity:0;transition:opacity .5s;text-align:center;padding:0 24px;text-wrap:balance} .tkx.done .tkx-chips,.tkx.done .tkx-note2{opacity:1}  .tkx-foot{position:absolute;left:6%;right:6%;bottom:calc(env(safe-area-inset-bottom,0px) + 3.6%);display:flex;gap:8px;z-index:5} .tkx-btn{flex:1;height:50px;border:0;border-radius:25px;font:800 15px "Be Vietnam Pro",system-ui,sans-serif;color:#4a3300;background:linear-gradient(180deg,#ffd75e,#f0a800);box-shadow:0 4px 0 #b57c00;cursor:pointer;transition:opacity .3s,transform .1s} .tkx-btn:active{transform:translateY(2px);box-shadow:0 2px 0 #b57c00} .tkx-btn.tkx-g{flex:none;padding:0 20px;background:rgba(255,255,255,.14);color:#fff;box-shadow:none} .tkx-btn[hidden]{display:none} .tkx-btn:disabled{opacity:.0;pointer-events:none} .tkx-skip{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 11px);z-index:6;border:0;height:28px;padding:0 12px;border-radius:14px;background:rgba(255,255,255,.14);color:#fff;font:700 11.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .3s} .tkx.canskip .tkx-skip{opacity:1;pointer-events:auto} .tkx-cf{position:absolute;pointer-events:none;z-index:20}   .tkx-set span.on{filter:none;opacity:1}.tkx-op{opacity:0}.tkx-fn{font-weight:800;font-size:22px;color:#fff;align-self:center;margin-top:6px;grid-row:1}.tkx-av.f{background:linear-gradient(145deg,#8a6cf0,#4a2fa0)}.tkx-av.f small{bottom:0}.tkx-fb{position:absolute;right:-2px;top:-2px;z-index:2}.tkx-av.o>div{width:100%;height:100%}.tkx-btn[hidden],.tkx-skip[hidden]{display:none}'; document.head.appendChild(s);
  }
  function claim(f, after) {
    var c = C(); if (!c) return; css(); sceneCss();
    var bk = BOX[f.box] ? f.box : 'D', S = { skip: false, dead: false, res: null, j: null }, ov = el('div', 'tkx'), reduce = false, ended = false;
    try { reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); } catch (e) {}
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Quà Tri kỷ'); ov.dataset.ph = 'p0';
    var d0 = D(), mid = (d0 && d0.active_mascot) || 'pig', mh = '';
    try { var wo = (window.kdWornAcc && mid === 'pig') ? kdWornAcc() : {}; mh = window.kdMascot ? kdMascot(mid, 3, wo.acc ? { acc: wo.acc, noCrown: !!wo.noCrown } : undefined) : ''; } catch (e) { mh = ''; }
    var dh = '', i; for (i = 0; i < 7; i++) dh += '<span class="tkx-dy"><svg width="9" height="9" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 6.4l2.5 2.5 5-5.4" fill="none" stroke="#5a3b00" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
    ov.innerHTML = '<div class="tkx-sky"></div><div class="tkx-stars"></div><img class="tkx-bgw" alt="" draggable="false"><div class="tkx-veil"></div><div class="tkx-rays"></div>' +
      '<button type="button" class="tkx-skip">Để sau</button>' +
      '<div class="tkx-top"><div class="tkx-av o"><div>' + mh + '</div><small>Bạn</small></div><div class="tkx-days">' + dh + '</div><div class="tkx-av f"><span class="tkx-fn">' + pad(f.n || 1) + '</span>' + (MODEN[f.md] ? '<span class="tkx-fb">' + mbadge(f.md, 's') + '</span>' : '') + '<small>Bạn ' + pad(f.n || 1) + '</small></div></div>' +
      '<div class="tkx-ttl"><div class="tkx-hc"></div><h2></h2><p></p></div>' +
      '<button type="button" class="tkx-chest" aria-label="Hộp Tri kỷ" tabindex="-1"><div class="tkx-cw"><div class="tkx-glow"></div><div class="tkx-part tkx-cl">' + chestImg(bk, '') + '</div><div class="tkx-part tkx-op"><img alt="" draggable="false" src="assets/tk/rg_' + bk + '_mo.webp" onerror="this.onerror=null;this.style.display=\'none\'"></div><div class="tkx-beam"></div><span class="tkx-mb"></span></div><span class="tkx-tap">Chạm hộp để mở</span></button>' +
      '<div class="tkx-reelz"><div class="tkx-reel"><div class="tkx-strip"></div></div><div class="tkx-ptr"></div></div>' +
      '<div class="tkx-resz"></div>' +
      '<div class="tkx-foot"><button type="button" class="tkx-btn">Quay hộp</button><button type="button" class="tkx-btn tkx-g" hidden>Đóng</button></div><div class="tkx-flash"></div>';
    c.root().appendChild(ov);
    function Q(s) { return ov.querySelector(s); }
    var chest = Q('.tkx-chest'), cw = Q('.tkx-cw'), go = Q('.tkx-btn'), cls = Q('.tkx-btn.tkx-g'), skip = Q('.tkx-skip'), strip = Q('.tkx-strip'), mbE = Q('.tkx-mb');
    function setBox(k) { bk = k; var ci = ov.querySelector('.tkx-cl img'), oi = ov.querySelector('.tkx-op img'); if (ci) { ci.onerror = function () { ci.onerror = null; ci.src = 'assets/hopqua/' + HQ[k] + '.png'; }; ci.src = 'assets/tk/rg_' + k + '.webp'; } if (oi) { oi.style.display = ''; oi.onerror = function () { oi.onerror = null; oi.style.display = 'none'; }; oi.src = 'assets/tk/rg_' + k + '_mo.webp'; } mbE.textContent = k; mbE.style.background = MODEN[k][0]; }
    setBox(bk);
    function setRc(col) { ov.style.setProperty('--rc', col); }
    function text(hc, h, p) { Q('.tkx-hc').textContent = hc || ''; Q('h2').textContent = h; Q('.tkx-ttl p').textContent = p || ''; }
    function sleep(ms) { return new Promise(function (r) { setTimeout(function () { r(!S.dead); }, (S.skip || reduce) ? 0 : ms); }); }
    function anim(e, kf, o) { try { return e.animate(kf, Object.assign({ fill: 'forwards' }, o, reduce ? { duration: 1, delay: 0 } : {})); } catch (x) { return null; } }
    function finish() { if (ended) return; ended = true; S.dead = true; ov.remove(); if (after) after(); }
    function tick(i) { if (i % 2 === 0) sfx('tap'); }
    skip.onclick = function () {
      if (ov.dataset.ph === 'p0') { sfx('tap'); finish(); return; }
      S.skip = true; try { ov.getAnimations({ subtree: true }).forEach(function (a) { try { a.finish(); } catch (e) {} }); } catch (e) {}
    };
    function btn(label, fn) { go.hidden = false; go.disabled = false; go.textContent = label; go.onclick = function () { fn(); }; }
    function hideBtn() { go.disabled = true; }

    /* màn 1: đủ 7 ngày */
    async function p0() {
      text('', '7 ngày chung với ' + nameOf(f), 'Hai bạn cùng đạt Vô Ngã mỗi ngày'); hideBtn();
      var dots = ov.querySelectorAll('.tkx-dy');
      if (!(await sleep(350))) return;
      for (var i = 0; i < 7; i++) { dots[i].classList.add('on'); sfx('tap'); if (!(await sleep(230))) return; }
      await sleep(250); if (S.dead) return;
      ov.classList.add('boxin');
      anim(chest, [{ translate: '-50% -140%', opacity: 0 }, { translate: '-50% 0', opacity: 1, offset: .6 }, { translate: '-50% -8%', opacity: 1, offset: .78 }, { translate: '-50% 0', opacity: 1 }], { duration: 800, easing: 'ease-in' });
      if (!(await sleep(1060))) return;
      setRc(MODEN[bk][0]);
      text('Quà Tri kỷ', 'Hộp ' + bk, (BOX[bk] ? BOX[bk].d : '') + ' · ' + boxN(bk) + ' món');
      btn('Quay hộp', startClaim);
    }
    /* chốt quà ở máy chủ rồi mới quay */
    function startClaim() {
      hideBtn(); skip.hidden = true;
      c.api('bond_claim', { code: f.code }).then(function (r) {
        if (S.dead) return;
        if (r.status === 200 && r.json && r.json.item) {
          var j = r.json, d = D();
          try { if (d) { d.owned_items = d.owned_items || []; if (!j.item.dup && d.owned_items.indexOf(j.item.id) < 0) d.owned_items.push(j.item.id); if (typeof j.gold_total === 'number') d.coins = j.gold_total; else d.coins = (d.coins || 0) + j.gold; KD.save(); } } catch (e) {}
          S.j = j; sfx('coin');
          try { if (window.KDSync && KDSync.bootstrap) KDSync.bootstrap(); } catch (e) {}
          p1();
        } else {
          if (r.status === 429) c.toast('Tuần này bạn đã nhận đủ 2 lần quà, tuần sau nhận tiếp nhé');
          else if (r.status === 409) c.toast('Quà này đã nhận rồi');
          else c.toast(r.status === 0 ? 'Chưa có mạng' : 'Chưa nhận được quà, thử lại sau');
          finish();
        }
      });
    }
    /* màn 2: quay hộp */
    async function p1() {
      var j = S.j, W = BYID[j.item.id] || { id: j.item.id, r: j.item.r || 'c', name: 'Quà Tri kỷ', img: '' };
      S.res = W;
      if (BOX[j.box] && j.box !== bk) setBox(j.box);
      ov.dataset.ph = 'p1'; ov.classList.add('boxin');
      text('', 'Đang quay hộp', boxN(bk) + ' món trong Hộp ' + bk);
      var B = BOX[bk], N = 44, WI = 35, cells = [], pitch = 84, h = '', k, chs = CHARS.filter(function (x) { return x.boxes.indexOf(bk) >= 0; });
      function rc() {
        if (chs.length && Math.random() < .03) return rnd(chs);
        var r = weighted(B.odds), pl = B.pool[r] && B.pool[r].length ? B.pool[r] : B.pool.c;
        return BYID['tk_' + pad(rnd(pl))];
      }
      for (k = 0; k < N; k++) cells.push(k === WI ? W : rc());
      cells.forEach(function (x) { var R = RAR[x.r] || RAR.c; h += '<div class="tkx-cell" style="background:linear-gradient(160deg,#fff,' + R.bg + ');border-color:' + R.col + '"><img src="' + imgOf(x) + '" alt="" draggable="false"></div>'; });
      strip.innerHTML = h;
      var reel = Q('.tkx-reel'), vw = reel.clientWidth || 360, x0 = vw / 2 - 38, xf = vw / 2 - (WI * pitch + 38) + (Math.random() * 44 - 22), R = RAR[W.r] || RAR.c;
      strip.style.transform = 'translateX(' + x0 + 'px)';
      ov.classList.add('canskip'); skip.hidden = false; skip.textContent = 'Bỏ qua';
      if (!(await sleep(500))) return;
      cw.classList.add('tkx-shake');
      var dur = (reduce || S.skip) ? 1 : 4600, t0 = performance.now(), last = -1, warm = false;
      await new Promise(function (done) {
        function fr(now) {
          if (S.dead) return done();
          var p = S.skip ? 1 : Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4), x = x0 + (xf - x0) * e;
          strip.style.transform = 'translateX(' + x + 'px)';
          var idx = Math.floor((vw / 2 - x) / pitch); if (idx !== last) { last = idx; if (p < .97) tick(idx); }
          cw.style.setProperty('--sh', (1 + p * 3.2).toFixed(2));
          if (p > .62 && !warm) { warm = true; setRc(R.col); ov.classList.add('hot'); }
          if (p < 1) requestAnimationFrame(fr); else done();
        }
        requestAnimationFrame(fr);
      });
      if (S.dead) return;
      cw.classList.remove('tkx-shake'); cw.classList.add('tkx-pulse');
      if (strip.children[WI]) strip.children[WI].classList.add('tkx-win');
      setRc(R.col); ov.classList.add('hot', 'ready'); ov.classList.remove('canskip');
      text('', 'Quay xong', R.n + ' · chạm hộp để mở');
      chest.tabIndex = 0; chest.style.cursor = 'pointer'; chest.onclick = function () { if (ov.classList.contains('ready')) p2(); };
      btn('Mở hộp', p2);
    }
    /* màn 3: mở hộp */
    function confetti(r, n) {
      var cols = SCRAR[r][1], Wd = ov.clientWidth, Ht = ov.clientHeight, cx = Wd / 2, cy = Ht * .44;
      for (var i = 0; i < n; i++) {
        var d = document.createElement('i'); d.className = 'tkx-cf'; var sz = 5 + Math.random() * 7;
        d.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;width:' + sz + 'px;height:' + (r === 'x' && i % 2 ? sz : sz * .6) + 'px;background:' + cols[i % cols.length] + ';border-radius:' + (r === 'x' && i % 2 ? '50%' : '2px');
        ov.appendChild(d);
        var a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * (r === 'l' || r === 'x' ? 260 : 190), dx = Math.cos(a) * sp, dy = Math.sin(a) * sp - 80;
        try { var an = d.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (Math.random() * 540) + 'deg)', opacity: 1, offset: .55 }, { transform: 'translate(' + (dx * 1.1) + 'px,' + (dy + Ht * .4) + 'px) rotate(' + (Math.random() * 900) + 'deg)', opacity: 0 }], { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)' }); an.onfinish = function () { d.remove(); }; } catch (e) { d.remove(); }
      }
    }
    async function p2() {
      var W = S.res, j = S.j, R = RAR[W.r] || RAR.c, isX = !!W.isChar, big = (W.r === 'l' || isX);
      ov.dataset.ph = 'p1'; ov.classList.add('hot'); ov.classList.remove('ready', 'canskip'); setRc(R.col);
      hideBtn(); chest.onclick = null; chest.tabIndex = -1; skip.hidden = false; ov.classList.add('canskip');
      cw.classList.remove('tkx-pulse', 'tkx-shake'); Q('.tkx-reelz').style.opacity = 0;
      text('', 'Mở hộp…', '');
      var amps = [5, 9, 15], i;
      for (i = 0; i < 3; i++) {
        var a = amps[i];
        anim(cw, [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(' + (-a) + 'px,0) rotate(' + (-a * .35) + 'deg)' }, { transform: 'translate(' + a + 'px,-' + (a * .4) + 'px) rotate(' + (a * .35) + 'deg)' }, { transform: 'translate(' + (-a * .6) + 'px,0) rotate(' + (-a * .2) + 'deg)' }, { transform: 'translate(0,0) rotate(0)' }], { duration: 340, easing: 'ease-in-out' });
        sfx('tap');
        if (!(await sleep(big ? 520 : 400))) return;
      }
      if (isX && !S.skip && !reduce) { anim(cw, [{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-in-out' }); if (!(await sleep(520))) return; }
      var fl = Q('.tkx-flash'); fl.style.background = big ? 'radial-gradient(circle at 50% 46%,#fffbe6,#ffe08a 55%,#fff)' : 'radial-gradient(circle at 50% 46%,#fff,' + R.col + ' 70%)';
      anim(fl, [{ opacity: 0 }, { opacity: big ? 1 : .8, offset: .25 }, { opacity: 0 }], { duration: big ? 900 : 560, easing: 'ease-out' });
      sfx(isX ? 'unlock' : (W.r === 'c' ? 'coin' : 'victory'));
      ov.classList.add('burst');
      if (isX && W.w) { Q('.tkx-bgw').src = 'assets/tk/w_' + W.key + '.webp'; ov.classList.add('world'); }
      var opi = Q('.tkx-op img'); if (opi && opi.style.display !== 'none') { anim(Q('.tkx-cl'), [{ opacity: 1 }, { opacity: 0 }], { duration: 90 }); anim(Q('.tkx-op'), [{ opacity: 0 }, { opacity: 1 }], { duration: 90 }); anim(cw, [{ transform: 'scale(1)' }, { transform: 'scale(1.09)', offset: .35 }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); }
      anim(Q('.tkx-beam'), [{ opacity: 0, height: '0%' }, { opacity: .95, height: '170%' }], { duration: 520, easing: 'ease-out' });
      confetti(W.r, SCRAR[W.r][0]);
      if (!(await sleep(300))) return;
      Q('.tkx-ttl').classList.add('out');
      var own = owned(), setH = '';
      if (isX) setH = '<div class="tkx-set">' + W.set.map(function (n) { var m = itemN(n), has = !!own[m.id]; return '<span' + (has ? ' class="on"' : '') + '><img src="' + m.img + '" alt="' + esc(m.name) + '"></span>'; }).join('') + '</div><div class="tkx-sm">Phụ kiện phải quay tìm từng món. Có bạn này, ba món trong bộ rơi dễ hơn gấp đôi.</div>';
      var host = Q('.tkx-resz');
      host.innerHTML = '<div class="tkx-res' + (isX ? ' tkx-x' : '') + '" style="background:linear-gradient(160deg,#fff,' + R.bg + ');box-shadow:0 0 0 6px ' + R.col + '40,0 0 60px ' + R.col + 'a0"><div class="tkx-art"><img src="' + imgOf(W) + '" alt="' + esc(W.name) + '" draggable="false"></div><b>' + esc(W.name) + '</b><span class="tkx-pill" style="background:' + R.col + '">' + R.n + '</span>' + (isX ? '<div class="tkx-sm">Thế giới: ' + esc(W.world) + '</div>' + setH : '') + '</div>' +
        '<div class="tkx-chips"><div class="tkx-chip2">' + COIN + '+' + j.gold + ' Coin</div><div class="tkx-chip2">' + (j.item.dup ? 'Đã có, đổi ra Coin' : 'Đã vào Tín vật Tri kỷ') + '</div></div><div class="tkx-note2">Bạn ' + pad(f.n || 1) + ' cũng nhận quà của mình.</div>';
      ov.dataset.ph = 'res';
      anim(host.firstChild, [{ opacity: 0, transform: 'translateY(26%) scale(.25)' }, { opacity: 1, transform: 'translateY(-3%) scale(1.06)', offset: .7 }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 760, easing: 'cubic-bezier(.2,.8,.3,1)' });
      anim(chest, [{ opacity: 1, translate: '-50% 0' }, { opacity: 0, translate: '-50% 22%' }], { duration: 620, easing: 'ease-in', delay: 80 });
      anim(Q('.tkx-rays'), [{ opacity: 0 }, { opacity: big ? .8 : .5 }], { duration: 700 });
      if (!(await sleep(800))) return;
      ov.classList.add('done'); ov.classList.remove('canskip'); skip.hidden = true;
      go.textContent = 'Xem tín vật'; go.disabled = false; go.hidden = false; go.onclick = function () { sfx('tap'); var id = W.id; finish(); openCloset(id); };
      cls.hidden = false; cls.onclick = function () { sfx('tap'); finish(); };
    }
    p0();
  }

  /* ---------- Tủ Tri kỷ ---------- */
  function itemsOwned(own) { var n = 0; ITEMS.forEach(function (it) { if (own[it.id]) n++; }); return n; }
  /* khung linh vật của bạn, đang đeo đồ Tri kỷ (xem thử ngay trong Tủ) */
  function stageHtml(size) {
    var d = D(), mid = (d && d.active_mascot) || 'pig', w = wear(getW(), 'full'), m = '';
    try { var wo = (window.kdWornAcc && mid === 'pig') ? kdWornAcc() : {}; m = window.kdMascot ? kdMascot(mid, 3, wo.acc ? { acc: wo.acc, noCrown: !!wo.noCrown } : undefined) : ''; } catch (e) { m = ''; }
    return '<div class="tkw-host" style="width:' + size + 'px;height:' + size + 'px">' + w.b + '<div class="tk-stm" style="width:100%;height:100%">' + m + '</div>' + w.f + '</div>';
  }
  function openCloset(newId) {
    var c = C(); if (!c) return; css();
    var old = $('tk-cl'); if (old) old.remove();
    var ov = el('div', 'tk-cl'); ov.id = 'tk-cl'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Tín vật Tri kỷ');
    var own = owned(), flt = 'all';
    ov.innerHTML = '<div class="hd2"><button type="button" class="tk-bk" aria-label="Quay lại">' + BACK + '</button><h2>Tín vật Tri kỷ</h2><span class="tk-cnt" id="tk-cn"></span></div><div class="tk-prog"><i id="tk-pr"></i></div>' +
      '<div class="tk-stage" id="tk-st"></div><div class="tk-ftabs" id="tk-ft"></div><div class="tk-grid" id="tk-gr"></div>' +
      '<div class="tk-box">' + icon('chest', '#e0a92b', 46) + '<div class="t"><b>Quà mỗi 7 ngày chung</b><span>Có thể trúng món đã có</span></div><button type="button" class="tk-btn gold" id="tk-od">Xem 4 hộp</button></div>';
    ov.querySelector('.tk-bk').onclick = function () { sfx('tap'); ov.remove(); };
    ov.querySelector('#tk-od').onclick = function () { sfx('tap'); var m = (c.SOC && c.SOC.myMd) || ''; openBox(m ? boxOf(m, m) : 'A', m ? boxOf(m, m) : ''); };
    function stage() {
      var w = getW(), n = (w.b ? 1 : 0) + (w.h ? 1 : 0) + (w.hd ? 1 : 0) + (w.g ? 1 : 0) + (w.o ? w.o.length : 0) + (w.v ? w.v.length : 0);
      $('tk-st').innerHTML = stageHtml(84) + '<div class="tk-sth"><b>Linh vật của bạn</b><span>' + (n ? 'Đang gắn ' + n + ' món. Chạm một món để gắn hoặc tháo.' : 'Chạm một món để gắn vào bong bóng.') + '</span></div>';
    }
    function paint() {
      own = owned();
      var have = itemsOwned(own); $('tk-cn').textContent = have + '/' + ITEMS.length; $('tk-pr').style.width = Math.round(have / ITEMS.length * 100) + '%';
      stage();
      var tabs = [['all', 'Tất cả', '']].concat(['c', 'r', 'e', 'l', 'x'].map(function (r) { return [r, RAR[r].n, RAR[r].col]; }));
      $('tk-ft').innerHTML = ''; tabs.forEach(function (t) {
        var b = el('button', 'tk-ft' + (flt === t[0] ? ' on' : ''), (t[2] ? '<i style="background:' + t[2] + '"></i>' : '') + t[1]); b.type = 'button';
        b.onclick = function () { flt = t[0]; paint(); }; $('tk-ft').appendChild(b);
      });
      var g = $('tk-gr'); g.innerHTML = '';
      var list = flt === 'x' ? CHARS : ITEMS.filter(function (it) { return flt === 'all' || it.r === flt; });
      list.slice().sort(function (x, y) { return (own[y.id] ? 1 : 0) - (own[x.id] ? 1 : 0); }).forEach(function (it) {   /* món đã có lên đầu */
        var R = RAR[it.r], has = !!own[it.id], worn = isWorn(it.id), d;
        if (has) {
          d = el('button', 'tk-it ' + it.r, (it.id === newId ? '<span class="tk-new">Mới</span>' : '') + (worn ? '<span class="tk-wn">Đang gắn</span>' : '') + itemIc(it, it.isChar ? 60 : 70) + '<small>' + esc(it.name) + '</small>');
          d.type = 'button'; d.style.background = R.bg; d.style.borderColor = R.bd; d.onclick = function () { sfx('tap'); openItem(it, paint); };
        } else {
          d = el('div', 'tk-it x', '<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="12" fill="#e2dcf3"/><text x="17" y="23" text-anchor="middle" font-weight="800" font-size="17" fill="#b3abd6">?</text></svg><small>Chưa có</small>');
        }
        g.appendChild(d);
      });
      if (flt === 'x') g.insertAdjacentHTML('beforeend', '<p class="tk-xnote">Nhân vật hiếm rơi rất ít (khoảng 0,5%, hộp A 1%). Có nhân vật thì phụ kiện trong bộ của bạn ấy dễ rơi hơn gấp đôi.</p>');
    }
    c.root().appendChild(ov); paint(); bob(ov); try { new MutationObserver(function () { bob(ov); }).observe(ov, { childList: true, subtree: true }); } catch (e) {}
  }
  /* ---------- chi tiết một món: đeo, tháo, xem bộ ---------- */
  function openItem(it, done) {
    var c = C(); if (!c) return; css();
    var old = $('tk-itd'); if (old) old.remove();
    var own = owned(), R = RAR[it.r], ov = el('div', 'tk-ov tk-dim'); ov.id = 'tk-itd';
    var h = '<div class="tk-dlg tk-itd"><div class="tk-big" style="background:linear-gradient(160deg,#fff,' + R.bg + ');border-color:' + R.bd + '">' + itemIc(it, it.isChar ? 130 : 120) + '</div><h3>' + esc(it.name) + '</h3><div class="tk-tg"><span class="tk-rar" style="background:' + R.col + '">' + (it.rn || R.n) + '</span>';
    if (it.isChar) h += '<span class="tk-tag">Thế giới: ' + esc(it.world) + '</span></div>';
    else h += '<span class="tk-tag">' + (it.gift ? 'Quà tặng · ' : '') + (it.sl === 'v' ? 'Chỗ gắn: ' : 'Chỗ đeo: ') + SL[it.sl] + '</span></div>';
    if (it.isChar) {
      h += '<div class="tk-set"><b>Bộ phụ kiện ' + setOwn(it, own) + '/' + it.set.length + '</b><div class="tk-sg">' + it.set.map(function (n) { var m = itemN(n), has = !!own[m.id]; return '<div class="tk-sc' + (has ? '' : ' no') + '">' + itemIc(m, 44) + '<small>' + esc(m.name) + '</small></div>'; }).join('') + '</div></div>';
      h += '<p class="tk-sm">' + (it.w ? 'Thế giới ' + esc(it.world) + ' đi kèm bạn ấy.' : 'Ảnh thế giới ' + esc(it.world) + ' đang được vẽ.') + ' Phụ kiện phải quay tìm từng món.</p>';
      if (it.w) h += '<div class="tk-wp"><img src="assets/tk/w_' + it.key + '.webp" alt="" draggable="false"></div>';
    } else {
      var ss = setsOf(it);
      if (ss.length) h += '<p class="tk-sm">Thuộc bộ ' + ss.map(function (x) { return esc(x.name) + (own[x.id] ? ' (bạn đã có nhân vật này)' : ''); }).join(', ') + '.</p>';
      if (it.sl === 'p') h += '<p class="tk-sm">Thú bông sẽ đặt được ở Trạm ở bản sau.</p>';
    }
    h += '<div class="tk-act">';
    if (!it.isChar && it.sl !== 'p') h += '<button type="button" class="tk-btn gold" id="tk-wb">' + (isWorn(it.id) ? 'Tháo ra' : it.sl === 'v' ? 'Gắn vào bong bóng' : it.gift ? 'Gắn lên linh vật' : 'Đeo lên linh vật') + '</button>';
    h += '<button type="button" class="tk-btn g" id="tk-xb">Đóng</button></div></div>';
    ov.innerHTML = h;
    ov.querySelector('#tk-xb').onclick = function () { sfx('tap'); ov.remove(); };
    var wb = ov.querySelector('#tk-wb'); if (wb) wb.onclick = function () { sfx('tap'); var on = toggleWear(it.id); c.toast(on ? (it.gift || it.sl === 'v' ? 'Đã gắn ' : 'Đã đeo ') + it.name : 'Đã tháo ' + it.name); ov.remove(); if (done) done(); try { c.refreshLook && c.refreshLook(); } catch (e) {} };
    c.root().appendChild(ov); bob(ov);
  }
  function odds(host, k) {
    k = BOX[k] ? k : 'A';
    var ov = el('div', 'tk-ov tk-dim'), h = '', B = BOX[k];
    ['c', 'r', 'e', 'l'].forEach(function (r) { if (!B.odds[r]) return; var R = RAR[r]; h += '<div class="tk-od" style="background:' + R.bg + '"><i style="background:' + R.col + '"></i><span>' + R.n + ' · ' + B.pool[r].length + ' món</span><b>' + B.odds[r] + '%</b></div>'; });
    ov.innerHTML = '<div class="tk-dlg"><h3>Tỉ lệ Hộp ' + k + ' · ' + boxN(k) + ' món</h3><p>' + B.d + '. Mỗi lần đủ 7 ngày chung, mỗi bạn nhận 300 Coin vàng và 1 món. Trúng món đã có thì đổi ra Coin: ' + DUP.c + ' / ' + DUP.r + ' / ' + DUP.e + ' / ' + DUP.l + '.</p><div class="tk-odds">' + h + '</div><div class="tk-acts"><button type="button" class="tk-btn">Đã hiểu</button></div></div>';
    ov.querySelector('.tk-btn').onclick = function () { sfx('tap'); ov.remove(); };
    host.appendChild(ov);
  }
  /* ---------- màn đồ trong từng hộp ---------- */
  function openBox(k, mine) {
    var c = C(); if (!c) return; css();
    var old = $('tk-bxv'); if (old) old.remove();
    k = BOX[k] ? k : 'A'; mine = BOX[mine] ? mine : '';
    var own = owned(), ov = el('div', 'tk-cl'); ov.id = 'tk-bxv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Hộp Tri kỷ');
    ov.innerHTML = '<div class="hd2"><button type="button" class="tk-bk" aria-label="Quay lại">' + BACK + '</button><h2>Hộp Tri kỷ</h2><span class="tk-cnt" id="tk-bn"></span></div><div class="tk-bsub" id="tk-bs"></div><div class="tk-btabs" id="tk-bt"></div><div class="tk-grid" id="tk-bg"></div>' +
      '<div class="tk-box"><div class="t"><b id="tk-bo">Tỉ lệ</b><span id="tk-bo2"></span></div><button type="button" class="tk-btn gold" id="tk-od2">Chi tiết</button></div>';
    ov.querySelector('.tk-bk').onclick = function () { sfx('tap'); ov.remove(); };
    function paint() {
      var B = BOX[k], inb = boxIds(k);
      $('tk-bn').textContent = boxN(k) + '/' + ITEMS.length + ' món';
      $('tk-bs').textContent = 'Hộp ' + k + ': ' + B.d.toLowerCase() + '. Chỉ rơi món sáng màu.';
      var tb = $('tk-bt'); tb.innerHTML = '';
      BOXORDER.forEach(function (x) {
        var b = el('button', 'tk-bt' + (x === k ? ' on' : '') + (x === mine ? ' mine' : ''), mbadge(x, '') + '<small>' + boxN(x) + ' món</small>'); b.type = 'button'; b.style.setProperty('--k', MODEN[x][0]);
        b.setAttribute('aria-label', 'Hộp ' + x + ', ' + boxN(x) + ' món'); b.onclick = function () { sfx('tap'); k = x; paint(); };
        tb.appendChild(b);
      });
      var g = $('tk-bg'); g.innerHTML = '';
      ITEMS.forEach(function (it) {
        var R = RAR[it.r], yes = !!inb[it.id], hv = !!own[it.id];
        var d = el('div', 'tk-it ' + (yes ? it.r : 'out'), (hv && yes ? '<span class="ck">' + CHK.replace('width="12" height="12"', 'width="10" height="10"') + '</span>' : '') + itemIc(it, 62) + '<small>' + esc(it.name) + '</small>' +
          (yes ? '' : '<svg class="lk" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#b3abd6" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>'));
        if (yes) { d.style.background = R.bg; d.style.borderColor = R.bd; }
        g.appendChild(d);
      });
      var chs = CHARS.filter(function (ch) { return ch.boxes.indexOf(k) >= 0; });
      g.insertAdjacentHTML('beforeend', '<div class="tk-bxch"><p>Nhân vật hiếm có thể rơi ở Hộp ' + k + ' (khoảng ' + (k === 'A' ? '1' : '0,5') + '% mỗi lần mở)</p><div class="tk-bxr">' + chs.map(function (ch) { return '<div class="tk-bxc2"' + (own[ch.id] ? ' style="border-color:' + ch.col + '"' : '') + '>' + itemIc(ch, 46) + '<small>' + esc(ch.name) + '</small></div>'; }).join('') + '</div></div>');
      var od = BOX[k].odds; $('tk-bo').textContent = 'Tỉ lệ Hộp ' + k;
      $('tk-bo2').textContent = ['c', 'r', 'e', 'l'].filter(function (r) { return od[r]; }).map(function (r) { return RAR[r].n + ' ' + od[r] + '%'; }).join(' · ');
    }
    ov.querySelector('#tk-od2').onclick = function () { sfx('tap'); odds(ov, k); };
    c.root().appendChild(ov); paint(); bob(ov); try { new MutationObserver(function () { bob(ov); }).observe(ov, { childList: true, subtree: true }); } catch (e) {}
  }

  /* ---------- khung chat ---------- */
  var TABN = { gr_free: 'Cơ bản', gr_habit: 'Thói quen', gr_rival: 'Thi đua', gr_soul: 'Tri kỷ' };
  function hhmm(iso) { try { var d = new Date(iso); if (isNaN(d)) return ''; return pad(d.getHours()) + ':' + pad(d.getMinutes()); } catch (e) { return ''; } }
  function openChat(f) {
    var c = C(); if (!c) return; css();
    var old = $('tk-chat'); if (old) old.remove();
    var S = c.SOC, no = pad(f.n || 1), left = S.left[f.code] != null ? S.left[f.code] : S.limit, packs = c.GR(), cur = '', msgs = [];
    var ov = el('div', 'tk-chat'); ov.id = 'tk-chat'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Nói chuyện với ' + nameOf(f));
    var k = (f.chain || 0) % CYCLE; if ((f.chain || 0) >= CYCLE && k === 0) k = CYCLE;
    var bar = ''; for (var i = 1; i <= CYCLE; i++) bar += '<i' + (i <= k ? ' class="on"' : '') + '></i>';
    ov.innerHTML = '<div class="tk-hd"><button type="button" class="tk-bk" aria-label="Quay lại">' + BACK + '</button><span class="num">' + no + '</span><div class="t"><b id="tk-cn">' + esc(nameOf(f)) + '</b><div class="tk-mini"><span class="bar">' + bar + '</span><span>' + k + '/' + CYCLE + ' ngày chung</span></div></div><div class="tk-hearts" id="tk-h" aria-live="polite"></div><button type="button" class="tk-more" id="tk-more" aria-label="Tùy chọn"><svg width="16" height="16" viewBox="0 0 16 16" fill="#4a3b8a" aria-hidden="true"><circle cx="3" cy="8" r="1.6"/><circle cx="8" cy="8" r="1.6"/><circle cx="13" cy="8" r="1.6"/></svg></button></div>' +
      '<div class="tk-thread" id="tk-th"></div><div class="tk-qr" id="tk-qr" hidden></div><div class="tk-tray"><div class="tk-emp" id="tk-emp" hidden></div><form class="tk-cmp" id="tk-cmp" autocomplete="off"><input class="tk-in" id="tk-in" type="text" maxlength="200" enterkeyhint="send" autocomplete="off" aria-label="Nhắn tin cho bạn ấy" placeholder="Nhắn tin cho bạn ấy…"><button type="button" class="tk-emo" id="tk-emo" aria-label="Chọn icon" aria-expanded="false">🙂</button><button type="submit" class="tk-snd" id="tk-snd" aria-label="Gửi">' + SEND + '</button></form><div class="tk-rule" id="tk-rule">Chỉ chữ và emoji. Không link, số điện thoại, lời tục.</div><div class="tk-warn" id="tk-warn">Kiểm duyệt nghiêm ngặt. Lừa đảo, hẹn hò, xin thông tin bị báo cáo hoặc khóa rất khó mở lại.</div><div class="tk-tabs" id="tk-tabs"></div><div class="tk-lines" id="tk-lines"></div></div>';
    ov.querySelector('.tk-bk').onclick = function () { sfx('tap'); ov.remove(); c.socLoad(function () { var b = $('kdr-rows'); if (b && $('kdr-list') && $('kdr-list').classList.contains('on')) list(b); c.teamBadge(); }); };
    function hearts() { var h = ''; if ((S.limit || 3) > 3) h = HEART(left > 0) + '<b style="font:800 13px \'Be Vietnam Pro\',system-ui,sans-serif;color:#c42b5a;margin-left:2px">' + left + '</b>'; else for (var i = 0; i < 3; i++) h += HEART(left > i); $('tk-h').innerHTML = h; $('tk-h').setAttribute('aria-label', 'Còn ' + left + ' lượt hôm nay'); }
    function thread() {
      var th = $('tk-th'); th.innerHTML = '';
      if (!msgs.length) th.appendChild(el('div', 'tk-sys', 'Nhắn gì đó hoặc chọn một câu bên dưới'));
      else th.appendChild(el('div', 'tk-day', 'Hôm nay'));
      msgs.forEach(function (m) {
        var t = esc(m.text ? m.text : c.keyText(m.preset)), bc = m.text ? 'tk-bub fx' : 'tk-bub', tm = '<span class="tk-tm">' + hhmm(m.t) + '</span>';
        th.appendChild(m.mine ? el('div', 'tk-row me', tm + '<div class="' + bc + '">' + t + '</div>') : el('div', 'tk-row th', '<span class="tk-av">' + no + '</span><div class="' + bc + '">' + t + '</div>' + tm));
      });
      if (!f.they && msgs.length) th.appendChild(el('div', 'tk-sys', 'Bạn ấy chưa vào Vô Ngã hôm nay'));
      th.scrollTop = th.scrollHeight;
      quick();
    }
    /* trả lời nhanh: khi tin cuối là của bạn ấy thì hiện sẵn vài nút để bấm trả lời */
    function quick() {
      var q = $('tk-qr'); if (!q) return; q.innerHTML = '';
      var last = msgs[msgs.length - 1], rk = c.replyKeys ? c.replyKeys() : [];
      if (!last || last.mine || left <= 0 || !rk.length) { q.hidden = true; return; }
      q.hidden = false;
      rk.forEach(function (o) { var b = el('button', 'tk-qb', esc(o.t)); b.type = 'button'; b.onclick = function () { if (left > 0) send(o); }; q.appendChild(b); });
    }
    function isOpen(g) { return g.price === 0 || c.me().owned.indexOf(g.id) >= 0 || (g.bond && f.soul); }
    function tabs() {
      var t = $('tk-tabs'); t.innerHTML = '';
      packs.forEach(function (g) {
        var open = isOpen(g), b = el('button', 'tk-tab' + (g.id === cur ? ' on' : open ? '' : ' lk'), ''); b.type = 'button';
        var nm = TABN[g.id] || String(g.name || g.id).replace(/^(Gói|Lời chào)\s+/i, '');
        b.innerHTML = (g.bond && !open ? GIFT('#8c84bf') : '') + esc(nm) + (!open && g.price ? ' <span class="tk-pr">' + COIN + g.price + '</span>' : '');
        b.onclick = function () {
          sfx('tap');
          if (open) { cur = g.id; tabs(); lines(); }
          else if (g.bond) c.toast('Đủ ' + CYCLE + ' ngày chung thì mở gói này (còn ' + Math.max(1, CYCLE - ((f.chain || 0) % CYCLE)) + ' ngày)');
          else buyDlg(g);
        };
        t.appendChild(b);
      });
    }
    function lines() {
      var box = $('tk-lines'); box.innerHTML = '';
      var g = packs.filter(function (x) { return x.id === cur; })[0]; if (!g) return;
      c.packLines(g).forEach(function (o) {
        var b = el('button', 'tk-ln2', '<span>' + esc(o.t) + '</span><i class="go">' + SEND + '</i>'); b.type = 'button'; b.disabled = left <= 0;
        b.onclick = function () { if (left <= 0) return; send(o); };
        box.appendChild(b);
      });
      if (left <= 0) box.insertBefore(el('div', 'tk-note', 'Hôm nay bạn đã gửi đủ lượt, mai gửi tiếp nhé'), box.firstChild);
      try { composer(); } catch (e) {}
    }
    function send(o) {
      sfx('tap');
      c.api('send', { code: f.code, preset: o.k }).then(function (r) {
        if (r.status === 200 && r.json) { left = r.json.left; S.left[f.code] = left; msgs.push({ mine: true, preset: o.k, t: new Date().toISOString() }); }
        else if (r.status === 429 && r.json && r.json.error === 'rate_limited') { c.toast('Gửi chậm lại một chút nhé'); }
        else if (r.status === 429) { left = 0; S.left[f.code] = 0; c.toast('Hôm nay bạn đã gửi đủ lượt cho bạn này'); }
        else if (r.status === 403) { c.toast('Hai bạn chưa là bạn bè'); }
        else c.toast(r.status === 0 ? 'Chưa có mạng' : 'Chưa gửi được, thử lại sau');
        hearts(); thread(); lines();
      });
    }
    /* nhắn chữ tự do: máy chủ lọc link, số điện thoại, lời tục; ở đây chỉ hiện lời báo lỗi */
    var BADMSG = { blocked_link: 'Không gửi link nhé', blocked_contact: 'Không chia sẻ số điện thoại hay Zalo nhé', blocked_words: 'Tin có từ không phù hợp', too_long: 'Tin dài quá, tối đa 200 ký tự', duplicate: 'Bạn vừa gửi tin này rồi', chat_banned: 'Bạn đang bị khóa nhắn tin', blocked_scam: 'Tin này bị chặn để bảo vệ bạn. Đừng chuyển tiền hay đi gặp người lạ.' };
    /* nhắn chữ tự do chỉ cho hội viên từ 16 tuổi (máy chủ cũng kiểm tra lại); người khác dùng câu soạn sẵn bên dưới */
    function lockWhy() { if (c.isMember && !c.isMember()) return 'member'; if (c.ageOk && !c.ageOk()) return 'age'; return ''; }
    function gate(why) { sfx('tap'); if (why === 'member') { if (c.memberGate) c.memberGate('chat', function () { composer(); c.toast('Gói đã mở. Nhắn tin được rồi.'); }); } else c.toast('Bạn vẫn gửi được câu soạn sẵn'); }
    function composer() {
      var fm = $('tk-cmp'), inp = $('tk-in'), sb = $('tk-snd'), ru = $('tk-rule'); if (!fm || !inp) return;
      var why = lockWhy(), off = left <= 0;
      if (why) { inp.readOnly = true; inp.disabled = false; sb.disabled = false; inp.placeholder = why === 'member' ? 'Hội viên mới nhắn tin tự do' : 'Nhắn tin tự do'; if (ru) ru.textContent = 'Nhắn tự do dành cho hội viên'; return; }
      inp.readOnly = false; if (ru) ru.textContent = 'Chỉ chữ và emoji. Không link, số điện thoại, lời tục.';
      inp.disabled = off; sb.disabled = off; inp.placeholder = off ? 'Hôm nay đã đủ lượt, mai nhắn tiếp nhé' : 'Nhắn tin cho bạn ấy…';
    }
    function sendText() {
      var inp = $('tk-in'), sb = $('tk-snd'), v = (inp.value || '').replace(/\s+/g, ' ').trim(), why = lockWhy();
      if (why) { gate(why); return; }
      if (!v || left <= 0 || sb.disabled) return;
      var yr = 0; try { yr = parseInt(localStorage.getItem('kdrive_core_year') || '0', 10) || 0; } catch (e) {}
      sfx('tap'); sb.disabled = true;
      c.api('send', { code: f.code, text: v, year: yr || undefined }).then(function (r) {
        sb.disabled = false;
        if (r.status === 200 && r.json) { left = r.json.left; S.left[f.code] = left; msgs.push({ mine: true, preset: 'tx:0', text: v, t: new Date().toISOString() }); inp.value = ''; }
        else if (r.status === 400 && r.json && BADMSG[r.json.error]) c.toast(BADMSG[r.json.error]);
        else if ((r.status === 403 || r.status === 429) && r.json && (r.json.error === 'age_gap' || r.json.error === 'new_account_limit')) c.toast(r.json.error === 'age_gap' ? 'Chỉ dùng câu soạn sẵn với bạn này' : 'Tài khoản mới: 3 ngày nữa mới nhắn tự do');
        else if (r.status === 409 && r.json && r.json.error === 'duplicate') c.toast(BADMSG.duplicate);
        else if (r.status === 403 && r.json && r.json.error === 'chat_banned') c.toast(BADMSG.chat_banned);
        else if (r.status === 403 && r.json && (r.json.error === 'restricted' || r.json.error === 'geo_vn_only')) c.toast(r.json.error === 'restricted' ? 'Tài khoản đang bị hạn chế để an toàn' : 'Chỉ nhắn được khi ở Việt Nam');
        else if (r.status === 403 && r.json && r.json.error === 'need_member') gate('member');
        else if (r.status === 403 && r.json && r.json.error === 'age_locked') gate('age');
        else if (r.status === 403) c.toast('Hai bạn chưa là bạn bè');
        else if (r.status === 429 && r.json && r.json.error === 'rate_limited') c.toast('Gửi chậm lại một chút nhé');
        else if (r.status === 429) { left = 0; S.left[f.code] = 0; c.toast('Hôm nay bạn đã gửi đủ lượt cho bạn này'); }
        else c.toast(r.status === 0 ? 'Chưa có mạng' : 'Chưa gửi được, thử lại sau');
        hearts(); thread(); lines(); composer();
      });
    }
    function buyDlg(g) {
      var d2 = el('div', 'tk-ov tk-dim'), ls = c.packLines(g).slice(0, 3), more = Math.max(0, (g.lines || []).length - 3);
      d2.innerHTML = '<div class="tk-dlg"><h3>' + esc(TABN[g.id] ? 'Gói ' + TABN[g.id] : g.name) + '</h3><p>Dùng được với mọi người bạn. Mua một lần.</p><div class="tk-pv">' + ls.map(function (o) { return '<div>' + esc(o.t) + '</div>'; }).join('') + (more ? '<em>và ' + more + ' câu nữa</em>' : '') + '</div><div class="tk-acts"><button type="button" class="tk-btn g">Để sau</button><button type="button" class="tk-btn" id="tk-buy">Mở gói <span class="c">' + COIN + g.price + '</span></button></div></div>';
      d2.querySelector('.g').onclick = function () { sfx('tap'); d2.remove(); };
      d2.querySelector('#tk-buy').onclick = function () {
        var d = D(); if (!d) return;
        if ((d.coins || 0) < g.price) { c.toast('Chưa đủ Coin vàng, còn thiếu ' + (g.price - (d.coins || 0))); return; }
        d.coins -= g.price; d.owned_items = d.owned_items || []; if (d.owned_items.indexOf(g.id) < 0) d.owned_items.push(g.id);
        try { KD.save(); } catch (e) {}
        try { if (window.KDSync && KDSync.buyItem) KDSync.buyItem(g.id, function () { var dd = D(); if (!dd) return; dd.coins = (dd.coins || 0) + g.price; var q = (dd.owned_items || []).indexOf(g.id); if (q >= 0) dd.owned_items.splice(q, 1); try { KD.save(); } catch (e) {} c.toast('Chưa mua được, thử lại sau nhé'); tabs(); lines(); }); } catch (e) {}
        sfx('coin'); d2.remove(); cur = g.id; tabs(); lines(); c.toast('Đã mở ' + (TABN[g.id] ? 'Gói ' + TABN[g.id] : g.name));
      };
      ov.appendChild(d2);
    }
    /* Tùy chọn: hủy kết bạn, chặn, báo cáo (cần có để người chơi tự bảo vệ mình) */
    function moreMenu() {
      var d3 = el('div', 'tk-ov tk-dim'), nick = f.nick || ('Bạn ' + no);
      function close() { d3.remove(); }
      function ask(title, body, ok, action, okMsg, leave) {
        d3.innerHTML = '<div class="tk-dlg"><h3>' + esc(title) + '</h3><div class="tk-mn"><p>' + esc(body) + '</p><button type="button" class="rd" id="tk-mn-y">' + esc(ok) + '</button><button type="button" id="tk-mn-n">Thôi</button></div></div>';
        d3.querySelector('#tk-mn-n').onclick = function () { sfx('tap'); close(); };
        d3.querySelector('#tk-mn-y').onclick = function () {
          sfx('tap'); var yb = d3.querySelector('#tk-mn-y'); yb.disabled = true;
          action().then(function (r) {
            if (r.status === 200) { c.toast(okMsg); close(); if (leave) { clearInterval(pollT); ov.remove(); c.socLoad(function () { var b = $('kdr-rows'); if (b && $('kdr-list') && $('kdr-list').classList.contains('on')) list(b); c.teamBadge(); }); } }
            else if (r.status === 429) { c.toast('Hôm nay bạn đã báo cáo đủ lượt'); close(); }
            else { c.toast(r.status === 0 ? 'Chưa có mạng' : 'Chưa làm được, thử lại sau'); yb.disabled = false; }
          });
        };
      }
      d3.innerHTML = '<div class="tk-dlg"><h3>' + esc(nameOf(f)) + '</h3><div class="tk-mn"><button type="button" id="tk-m-rn">Đặt tên</button><button type="button" id="tk-m-un">Hủy kết bạn</button><button type="button" id="tk-m-bl" class="rd">Chặn</button><button type="button" id="tk-m-rp" class="rd">Báo cáo</button><button type="button" id="tk-m-x">Đóng</button></div></div>';
      d3.querySelector('#tk-m-x').onclick = function () { sfx('tap'); close(); };
      d3.querySelector('#tk-m-rn').onclick = function () { sfx('tap'); close(); renameDlg(f, function () { var cn = $('tk-cn'); if (cn) cn.textContent = nameOf(f); ov.setAttribute('aria-label', 'Nói chuyện với ' + nameOf(f)); }); };
      d3.addEventListener('click', function (e) { if (e.target === d3) close(); });
      d3.querySelector('#tk-m-un').onclick = function () { sfx('tap'); ask('Hủy kết bạn?', 'Hai bên sẽ không còn thấy nhau trong danh sách bạn bè.', 'Hủy kết bạn', function () { return c.api('remove', { code: f.code }); }, 'Đã hủy kết bạn', true); };
      d3.querySelector('#tk-m-bl').onclick = function () { sfx('tap'); ask('Chặn người này?', 'Hai bên sẽ không thấy nhau và không nhắn được. Bạn bè (nếu có) sẽ bị gỡ.', 'Chặn', function () { return c.api('block', { code: f.code }); }, 'Đã chặn', true); };
      d3.querySelector('#tk-m-rp').onclick = function () {
        sfx('tap');
        d3.innerHTML = '<div class="tk-dlg"><h3>Báo cáo vì sao?</h3><div class="tk-mn"><p>Người quản trị sẽ xem tin nhắn gần đây của hai bạn.</p><button type="button" class="rd" data-r="abuse">Nói bậy, xúc phạm</button><button type="button" class="rd" data-r="spam">Spam, quảng cáo, gửi link</button><button type="button" class="rd" data-r="other">Lý do khác</button><button type="button" id="tk-r-x">Thôi</button></div></div>';
        d3.querySelector('#tk-r-x').onclick = function () { sfx('tap'); close(); };
        Array.prototype.forEach.call(d3.querySelectorAll('[data-r]'), function (b) {
          b.onclick = function () {
            sfx('tap'); Array.prototype.forEach.call(d3.querySelectorAll('button'), function (x) { x.disabled = true; });
            c.api('report', { code: f.code, reason: b.getAttribute('data-r') }).then(function (r) {
              c.toast(r.status === 200 ? 'Đã gửi báo cáo, cảm ơn bạn' : (r.status === 429 ? 'Hôm nay bạn đã báo cáo đủ lượt' : (r.status === 0 ? 'Chưa có mạng' : 'Chưa gửi được, thử lại sau'))); close();
            });
          };
        });
      };
      ov.appendChild(d3);
    }
    var mb = ov.querySelector('#tk-more'); if (mb) mb.onclick = function () { sfx('tap'); moreMenu(); };
    c.root().appendChild(ov); hearts(); thread();
    /* bảng icon: chạm để chèn vào ô nhắn */
    var EMO = [
      ['Vui', '😀😄😁😂🤣😊😍🥰😘😎🤩🥳😜🤗😴😭'],
      ['Tim', '❤️🧡💛💚💙💜🩷💖💕💞💓💗😻🌹🌸✨'],
      ['Nhạc', '🎵🎶🎧🎤🎸🎹🥁🎺🎷🎻🪩🕺💃🔊📻🎼'],
      ['Chúc', '👍👏🙌🤝💪🙏👋✌️🔥⭐🌟🎉🎁🍀☀️🌈']
    ];
    (function () {
      var bt = $('tk-emo'), pn = $('tk-emp'); if (!bt || !pn) return;
      var tab = 0;
      function paint() {
        pn.innerHTML = '<div class="tk-emt"></div><div class="tk-emg"></div>';
        var tb = pn.firstChild, gr = pn.lastChild;
        EMO.forEach(function (g, i) { var b = el('button', i === tab ? 'on' : '', g[0]); b.type = 'button'; b.onclick = function () { sfx('tap'); tab = i; paint(); }; tb.appendChild(b); });
        Array.from(EMO[tab][1].match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*/gu) || []).forEach(function (e) {
          var b = el('button', '', e); b.type = 'button'; b.setAttribute('aria-label', e);
          b.onclick = function () {
            var w = lockWhy(); if (w) { gate(w); return; }
            var inp = $('tk-in'); if (!inp || inp.disabled) return;
            var a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
            if ([].concat(Array.from(inp.value)).length + 2 > 200) return;
            inp.value = inp.value.slice(0, a) + e + inp.value.slice(z);
            var p = a + e.length; try { inp.setSelectionRange(p, p); } catch (x) {}
          };
          gr.appendChild(b);
        });
      }
      bt.onclick = function () {
        sfx('tap');
        var w = lockWhy(); if (w) { gate(w); return; }
        var on = pn.hidden; pn.hidden = !on; bt.classList.toggle('on', on); bt.setAttribute('aria-expanded', on ? 'true' : 'false');
        if (on) paint();
      };
    })();
    var cmp = $('tk-cmp'); if (cmp) cmp.addEventListener('submit', function (e) { e.preventDefault(); sendText(); });
    var cin = $('tk-in'); if (cin) cin.addEventListener('click', function () { var w = lockWhy(); if (w) gate(w); });
    var first = packs.filter(isOpen)[0]; cur = first ? first.id : ''; tabs(); lines();
    c.api('thread', { code: f.code }).then(function (r) {
      if (r.status === 200 && r.json) { msgs = r.json.messages || []; if (typeof r.json.left === 'number') { left = r.json.left; S.left[f.code] = left; } hearts(); thread(); lines(); }
    });
    /* đang mở khung chat: 8 giây hỏi một lần xem bạn ấy có gửi gì mới (chỉ vẽ lại khi số tin đổi; nghỉ khi ẩn app hoặc quá 3 phút không chạm) */
    var touch = performance.now(), polling = false, pollT = setInterval(function () {
      if (!ov.isConnected) { clearInterval(pollT); return; }
      if (polling || document.visibilityState === 'hidden' || performance.now() - touch > 180000) return;
      polling = true;
      c.api('thread', { code: f.code }).then(function (r) {
        polling = false;
        if (r.status === 403 || r.status === 404) { clearInterval(pollT); return; }
        if (r.status === 200 && r.json) { var m = r.json.messages || []; if (m.length !== msgs.length) { msgs = m; if (typeof r.json.left === 'number') { left = r.json.left; S.left[f.code] = left; } hearts(); thread(); lines(); } }
      }, function () { polling = false; });
    }, 8000);
    ov.addEventListener('pointerdown', function () { touch = performance.now(); }, true);
  }

  window.KDTriKy = { alias: { get: aliasOf, set: aliasSet, name: nameOf, edit: renameDlg }, gifts: GIFTS, toggleWear: toggleWear, isWorn: isWorn, wear: wear, getW: getW, chars: CHARS, itemById: function (id) { return BYID[id] || null; }, list: list, openChat: openChat, openCloset: openCloset, openBox: openBox, boxOf: boxOf, claim: claim, items: ITEMS, rar: RAR, odds: ODDS, boxes: BOX };
})();
