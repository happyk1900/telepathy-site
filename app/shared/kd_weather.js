/* ===== kd_weather.js: thời tiết thật + mùa trên lớp phong cảnh của Trạm điều phối =====
   Gắn lên lớp #kd-scene do kd_scene.js tạo (không thay nó): thêm tông trời, mưa, giông, sương mù, nắng nóng, gió, lá và cánh hoa bay.
   Thời tiết CHỈ để tạo không khí, không gắn với nhiệm vụ hay điểm số.

   PHẢI ĐƯỢC ĐỒNG Ý TRƯỚC (opt-in). Đây là chỗ duy nhất trong toàn app gọi ra Internet, nên mặc định TẮT:
   chưa ai bấm đồng ý thì refresh() không chạy và không gói tin nào rời khỏi máy. Người dùng gặp lời hỏi ở
   màn cài đặt lúc chọn tỉnh (gioi_thieu_thiet_bi.html) hoặc ở công tắc thời tiết trong Trạm điều phối.
   Chữ trong lời hỏi nằm ở hằng CONSENT ngay dưới, dùng chung cho cả hai nơi.

   Nguồn dữ liệu (theo thứ tự):
     1. Chế độ thử của tester (TEST = true): ép kiểu trời / gió / mùa.
     2. Thời tiết thật từ Open-Meteo, theo tỉnh người dùng chọn một lần. Máy chỉ gửi đi toạ độ trung tâm của tỉnh,
        không gửi mã người dùng hay vị trí chính xác. Lưu tạm 30 phút; quá 3 giờ không có mạng thì bỏ.
     3. CHƯA ĐỒNG Ý bật thời tiết thật: trời mô phỏng theo mùa và theo giờ, tính ngay trong máy, không gọi mạng
        (xem simWeather dưới). Có mưa, sương, gió nhẹ nhưng KHÔNG có số nhiệt độ, vì bịa số là nói dối người dùng.
        Giao diện gọi tên nguồn này là 'sim' và nói rõ "trời theo mùa" để không ai tưởng là thời tiết thật.
     4. Đã đồng ý nhưng tự tay tắt công tắc: tắt hẳn, không thay bằng trời mô phỏng. Người dùng đã chọn thì tôn trọng.
     5. Đã đồng ý, đang bật, nhưng mất mạng: giữ phong cảnh theo buổi và hạt theo mùa, không bịa mưa gió.

   CẢNH TRONG NHÀ: cảnh nào không nhìn thấy trời thì không vẽ thời tiết (bảng INDOOR dưới). Cả ba bài luyện tập
   đều là phòng riêng nên luôn tắt: để mưa rơi trong phòng là vô lý.

   TRƯỚC KHI PHÁT HÀNH:
     - đặt TEST = false (tắt ?wx=... và bảng "Thử thời tiết").
     - Open-Meteo miễn phí cho mục đích phi thương mại: xem lại điều khoản, hoặc chuyển sang gọi qua máy chủ riêng (lưu theo tỉnh).
     - Khai mục này trong Data Safety của Google Play (có gọi dịch vụ bên thứ ba, bên đó thấy địa chỉ IP).
     - Chính sách quyền riêng tư trong index.html đã có mục riêng cho thời tiết: sửa ở đây thì sửa cả bên đó.

   AN TOÀN: sét chỉ loé nhẹ ở nửa trên màn hình, mỗi đợt tối đa 2 lần chớp trong 0,5 giây và cách nhau nhiều giây; tắt hẳn khi tới giờ ngủ.
   Chỉ dùng transform / opacity; dừng khi ẩn app. Có công tắc tắt (kdrive_wx_off = 1) và tôn trọng "Giảm hiệu ứng" (kdrive_fx_low = 1)
   cùng chế độ giảm chuyển động của máy: khi đó chỉ còn tông màu tĩnh, không có hạt hay mưa chạy. */
(function () {
  'use strict';
  if (window.KDWeather) return;
  var TEST = true;

  var K_PROV = 'kdrive_wx_prov', K_ON = 'kdrive_wx_on', K_OK = 'kdrive_wx_consent', K_CACHE = 'kdrive_wx_cache', K_FORCE = 'kdrive_wx_force';
  /* Lời giải thích dùng chung cho mọi nơi hỏi đồng ý (màn cài đặt và công tắc ở Trạm điều phối).
     Sửa chữ ở đây là sửa cả hai nơi, không để hai bản lệch nhau. */
  var EN_LANG = (function () { try { return !!(window.KDLang && window.KDLang.lang() === 'en'); } catch (e) { return false; } })();
  var CONSENT = EN_LANG ? {
    title: 'Turn on real weather?',
    body: 'To match the sky in K-DRIVE to where you live, the app sends the <b>centre coordinates of the province you pick</b> to the Open-Meteo weather service, about once every 30 minutes while the app is open.',
    bullets: [
      'Your name, email, account and device id are never sent.',
      'No GPS, no precise position. Everyone in the same province sends the same number.',
      'As with any network connection, the weather service sees your IP address.',
      'Every feature works without it. You can switch it off again at any time.',
      'Say no and the sky still changes with the season and the hour, worked out on your phone alone.'
    ],
    ok: 'Agree and turn on',
    no: 'No thanks'
  } : {
    title: 'Bật thời tiết thật',
    sub: 'Trời trong app đổi theo tỉnh của bạn',
    tiles: [
      { i: 'pinoff', t: 'Không GPS', s: 'Tự chọn tỉnh/thành', c: 'green' },
      { i: 'useroff', t: 'Ẩn danh', s: 'Tuyệt đối không lưu danh tính', c: 'pink' },
      { i: 'clock', t: 'Cập nhật định kỳ', s: 'Tiết kiệm pin & dữ liệu', c: 'gold' },
      { i: 'toggle', t: 'Chủ động kiểm soát', s: 'Bật / tắt bất kỳ lúc nào', c: 'violet' }
    ],
    fine: 'Dữ liệu từ Open-Meteo',
    icon: 'cloudsun', tone: 'blue',
    body: '', bullets: [],
    ok: 'Bật thời tiết',
    no: 'Không, cảm ơn'
  };
  var TTL = 30 * 60 * 1000, STALE = 3 * 3600 * 1000;

  /* Tỉnh, thành (34 đơn vị). Toạ độ là trung tâm hành chính gần đúng, đủ cho thời tiết nền. */
  var PROV = [
    ['hanoi', 'Hà Nội', 21.03, 105.85], ['haiphong', 'Hải Phòng', 20.86, 106.68], ['hue', 'Huế', 16.46, 107.59],
    ['danang', 'Đà Nẵng', 16.05, 108.20], ['hcm', 'TP. Hồ Chí Minh', 10.78, 106.70], ['cantho', 'Cần Thơ', 10.03, 105.78],
    ['tuyenquang', 'Tuyên Quang', 21.82, 105.21], ['laocai', 'Lào Cai', 22.48, 103.97], ['thainguyen', 'Thái Nguyên', 21.59, 105.85],
    ['phutho', 'Phú Thọ', 21.32, 105.40], ['bacninh', 'Bắc Ninh', 21.19, 106.07], ['hungyen', 'Hưng Yên', 20.65, 106.05],
    ['ninhbinh', 'Ninh Bình', 20.25, 105.97], ['caobang', 'Cao Bằng', 22.67, 106.26], ['dienbien', 'Điện Biên', 21.39, 103.02],
    ['laichau', 'Lai Châu', 22.40, 103.46], ['sonla', 'Sơn La', 21.33, 103.91], ['langson', 'Lạng Sơn', 21.85, 106.76],
    ['quangninh', 'Quảng Ninh', 20.95, 107.08], ['thanhhoa', 'Thanh Hóa', 19.81, 105.78], ['nghean', 'Nghệ An', 18.68, 105.68],
    ['hatinh', 'Hà Tĩnh', 18.34, 105.91], ['quangtri', 'Quảng Trị', 16.82, 107.10], ['quangngai', 'Quảng Ngãi', 15.12, 108.80],
    ['gialai', 'Gia Lai', 13.98, 108.00], ['khanhhoa', 'Khánh Hòa', 12.24, 109.19], ['lamdong', 'Lâm Đồng', 11.94, 108.44],
    ['daklak', 'Đắk Lắk', 12.67, 108.04], ['dongnai', 'Đồng Nai', 10.95, 106.82], ['tayninh', 'Tây Ninh', 11.31, 106.10],
    ['vinhlong', 'Vĩnh Long', 10.25, 105.97], ['dongthap', 'Đồng Tháp', 10.46, 105.63], ['camau', 'Cà Mau', 9.18, 105.15],
    ['angiang', 'An Giang', 10.39, 105.43]
  ];
  function provById(id) { for (var i = 0; i < PROV.length; i++) if (PROV[i][0] === id) return PROV[i]; return null; }

  function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lset(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function reduced() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function low() { return ls('kdrive_fx_low', '0') === '1' || reduced(); }
  /* ---------- đồng ý gọi dịch vụ thời tiết ----------
     Mặc định TẮT. App chỉ gọi ra ngoài sau khi người dùng đọc lời giải thích và tự bấm đồng ý.
     kdrive_wx_consent = '1' khi đã đồng ý; kdrive_wx_on = '1' khi hiệu ứng đang bật.
     Chưa đồng ý thì refresh() không chạy, nên không có gói tin nào rời khỏi máy. */
  function consented() { return ls(K_OK, '') === '1'; }
  function setConsent(b) { lset(K_OK, b ? '1' : '0'); if (!b) lset(K_ON, '0'); }
  function enabled() { return consented() && ls(K_ON, '0') === '1'; }
  function hardOff() { return ls('kdrive_wx_off', '0') === '1'; }

  /* ---------- THỜI TIẾT PHỤ (mô phỏng, không gọi mạng) ----------
     Chưa ai bấm đồng ý thì trời vẫn phải sống, nếu không cả 9 thế giới đứng im quanh năm.
     Bầu trời khi đó suy ra từ NGÀY TRONG NĂM và GIỜ, hoàn toàn trong máy, không gửi đi đâu một byte nào.
     Ai đã đồng ý rồi mà tự tay tắt công tắc thì tôn trọng: tắt hẳn, không thay bằng trời giả.
     Cùng một ngày và cùng khung 3 tiếng thì luôn ra cùng một kiểu trời, nên mở app mấy lần vẫn thấy giống nhau,
     không nhấp nháy. Không bịa nhiệt độ: st.temp để trống, giao diện sẽ không hiện số độ. */
  function simOn() { return !consented() && !hardOff(); }
  function hash32(n) { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) | 0; n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); return (n ^ (n >>> 15)) >>> 0; }
  /* tỉ lệ từng kiểu trời theo mùa, cộng dồn phải bằng 1 */
  var SIM_MIX = {
    xuan: [['clear', .18], ['partly', .32], ['overcast', .26], ['drizzle', .18], ['fog', .06]],   /* nồm ẩm, mưa phùn */
    ha:   [['clear', .34], ['partly', .34], ['overcast', .12], ['rain', .14], ['thunder', .06]],
    thu:  [['clear', .40], ['partly', .34], ['overcast', .16], ['drizzle', .06], ['rain', .04]],
    dong: [['clear', .18], ['partly', .26], ['overcast', .34], ['drizzle', .12], ['fog', .10]],
    mua:  [['clear', .26], ['partly', .32], ['overcast', .14], ['rain', .20], ['thunder', .08]],  /* miền Nam */
    kho:  [['clear', .52], ['partly', .34], ['overcast', .10], ['drizzle', .04]]
  };
  function simWeather(now, season) {
    var y = now.getFullYear(), doy = Math.floor((now - new Date(y, 0, 0)) / 864e5), hr = now.getHours(), blk = Math.floor(hr / 3);
    var h = hash32(y * 100000 + doy * 10 + blk), r = (h % 1000) / 1000, rw = ((h >>> 10) % 1000) / 1000;
    var mix = SIM_MIX[season] || SIM_MIX.thu, k = 'partly', acc = 0, i;
    for (i = 0; i < mix.length; i++) { acc += mix[i][1]; if (r < acc) { k = mix[i][0]; break; } }
    if (k === 'fog' && hr >= 9) k = 'overcast';                      /* sương chỉ có sáng sớm */
    if (k === 'thunder' && (hr < 13 || hr >= 20)) k = 'rain';        /* giông chiều, không giông đêm */
    return { kind: k, heavy: k === 'thunder', wind: rw < .62 ? 0 : rw < .9 ? 1 : 2 };
  }

  /* ---------- CẢNH TRONG NHÀ: không có trời nên không vẽ thời tiết ----------
     Khoá là <tầng>_<thế giới>: world = Trạm điều phối, park = Test nhanh, room = phòng riêng (ba bài luyện tập).
     Cả tầng room đều tính là trong nhà: lúc đó người chơi đã vào phòng, để mưa rơi trong phòng là vô lý.
     Vài cảnh ở tầng room thật ra ngoài trời (biển sao của Aether, Đạo Viện, Cung Điện Mây Vàng, Cõi Lượng Tử);
     muốn trả mưa gió lại cho riêng mấy cảnh đó thì bỏ dòng t === 'room' và liệt kê từng cảnh vào bảng dưới. */
  var INDOOR = {
    world_hac_long: 1, park_hac_long: 1,   /* Hư Không: không có trời */
    world_lumina: 1,                                                        /* boong quan sát, kính vòm, ngoài là vũ trụ */
    park_hero: 1, park_boo: 1, park_kairos: 1, park_lumina: 1, park_fox_quantum: 1, park_dragon_gold: 1   /* văn phòng, sàn xiếc, buồng lái, khoang điều khiển, sảnh ba cổng, sảnh cán cân */
  };
  function indoor() {
    if (!host) return false;
    var t = host.getAttribute('data-t') || '', w = host.getAttribute('data-w') || '';
    /* 3 cõi Hộ Vệ có trời thật: Trạm (bến đò, vực đá, vọng lâu) và Test nhanh của Tầm Long, Long Vương là ngoài trời; sảnh đá Thủ Hộ và các phòng riêng là trong nhà */
    var gf = document.documentElement.getAttribute('data-gform') || '';
    if (w === 'hac_long' && /^(tam_long|thu_ho|long_vuong)$/.test(gf)) { if (t === 'world') return false; if (t === 'park') return gf === 'thu_ho'; return true; }
    return t === 'room' || !!INDOOR[t + '_' + w];
  }

  /* ---------- mùa ---------- */
  function seasonOf(lat, d) {
    var m = d.getMonth() + 1;
    if (lat >= 16) { if (m >= 2 && m <= 4) return 'xuan'; if (m >= 5 && m <= 8) return 'ha'; if (m >= 9 && m <= 11) return 'thu'; return 'dong'; }
    return (m >= 5 && m <= 11) ? 'mua' : 'kho';
  }
  var SEASON_NAME = { xuan: 'Xuân', ha: 'Hè', thu: 'Thu', dong: 'Đông', mua: 'Mùa mưa', kho: 'Mùa khô' };

  /* ---------- phân loại mã thời tiết (WMO) ---------- */
  function classify(code, windKmh) {
    var k = 'clear', heavy = false;
    if (code === 0) k = 'clear';
    else if (code === 1 || code === 2) k = 'partly';
    else if (code === 3) k = 'overcast';
    else if (code === 45 || code === 48) k = 'fog';
    else if (code >= 51 && code <= 57) k = 'drizzle';
    else if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) { k = 'rain'; heavy = (code === 65 || code === 67 || code === 82); }
    else if (code >= 95) { k = 'thunder'; heavy = true; }
    else if ((code >= 71 && code <= 77) || code === 85 || code === 86) k = 'overcast';
    else k = 'partly';
    var w = windKmh >= 32 ? 2 : windKmh >= 15 ? 1 : 0;
    return { kind: k, heavy: heavy, wind: w };
  }

  /* ---------- trạng thái ---------- */
  var st = { kind: 'clear', heavy: false, wind: 0, temp: null, season: null, src: 'none', prov: null, at: 0 };
  var KINDS = ['clear', 'partly', 'overcast', 'drizzle', 'rain', 'thunder', 'fog'];

  function readForce() {
    var f = null;
    if (!TEST) return null;
    try {
      var q = location.search, m = /[?&]wx=([a-z]+)/.exec(q), w = /[?&]wind=([0-2])/.exec(q), s = /[?&]season=(xuan|ha|thu|dong|mua|kho)/.exec(q);
      if (m || w || s) f = { kind: m ? m[1] : '', wind: w ? +w[1] : -1, season: s ? s[1] : '' };
    } catch (e) {}
    if (!f) { try { f = JSON.parse(ls(K_FORCE, 'null')); } catch (e) { f = null; } }
    if (f && !f.kind && f.wind < 0 && !f.season) return null;
    return f;
  }

  function cached(id) {
    try { var c = JSON.parse(ls(K_CACHE, 'null')); if (c && c.prov === id && Date.now() - c.t < STALE) return c; } catch (e) {}
    return null;
  }

  function compute() {
    var pid = ls(K_PROV, ''), p = provById(pid), now = new Date(), f = readForce();
    var o = { kind: 'clear', heavy: false, wind: 0, temp: null, season: p ? seasonOf(p[2], now) : null, src: 'none', prov: p ? p[1] : null, at: 0 };
    var c = p ? cached(pid) : null;
    if (c) { var cl = classify(c.code, Math.max(c.wind || 0, (c.gust || 0) * 0.65)); o.kind = cl.kind; o.heavy = cl.heavy; o.wind = cl.wind; o.temp = c.temp; o.src = 'live'; o.at = c.t; }
    /* chưa đồng ý bật thời tiết thật: dựng trời theo mùa ngay trong máy. Chưa chọn tỉnh thì lấy mùa miền Bắc (vĩ độ 21). */
    if (!c && simOn()) { if (!o.season) o.season = seasonOf(21, now); var sw = simWeather(now, o.season); o.kind = sw.kind; o.heavy = sw.heavy; o.wind = sw.wind; o.src = 'sim'; }
    if (f) {
      o.src = 'test';
      if (f.kind && KINDS.indexOf(f.kind) >= 0) { o.kind = f.kind; o.heavy = (f.kind === 'thunder'); if (f.kind === 'clear' || f.kind === 'partly') o.temp = o.temp; }
      if (f.wind >= 0) o.wind = f.wind;
      if (f.season) o.season = f.season;
      if (f.temp != null) o.temp = f.temp;
      if (f.heavy) o.heavy = true;
    }
    return o;
  }

  /* ---------- hạt: lá và cánh hoa ---------- */
  var LEAF_COL = { thu: ['#e0a13a', '#d4742c', '#c9503a', '#b9852f'], dong: ['#b9852f', '#a46a2a', '#8b5a2b'], green: ['#6fbf73', '#4aa57a', '#8ccf7e'], xuan: ['#ffc7d9', '#ffdbe6', '#fff'] };
  function particleType(o) {
    if (!o.season) return '';
    if (o.kind === 'drizzle' || o.kind === 'rain' || o.kind === 'thunder' || o.kind === 'fog') return o.wind === 2 ? 'leaf' : '';
    if (o.season === 'xuan') return 'petal';
    if (o.season === 'thu') return 'leaf';
    return o.wind >= 1 ? 'leaf' : '';
  }
  function leafColors(o) { return o.season === 'thu' ? LEAF_COL.thu : o.season === 'dong' ? LEAF_COL.dong : LEAF_COL.green; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function buildParticles(o, pt) {
    if (!pt) return '';
    var n = o.wind === 2 ? 14 : o.wind === 1 ? 9 : 6, cols = pt === 'petal' ? LEAF_COL.xuan : leafColors(o), h = '', i;
    for (i = 0; i < n; i++) {
      var dur, anim, style;
      var col = cols[i % cols.length], sz = pt === 'petal' ? rnd(7, 11) : rnd(10, 16);
      if (o.wind === 0) { dur = rnd(14, 22); anim = 'wxFall'; style = '--x0:' + rnd(2, 96).toFixed(0) + 'vw;--dx:' + rnd(-18, 18).toFixed(0) + 'vw;--y0:-8vh;--dy:112vh'; }
      else { dur = o.wind === 1 ? rnd(9, 15) : rnd(3.4, 6); anim = 'wxBlow'; style = '--y0:' + rnd(6, 80).toFixed(0) + 'vh;--dy:' + rnd(o.wind === 2 ? 8 : -6, o.wind === 2 ? 40 : 18).toFixed(0) + 'vh'; }
      style += ';--rot:' + rnd(300, 900).toFixed(0) + 'deg;animation-name:' + anim + ';animation-duration:' + dur.toFixed(1) + 's;animation-delay:-' + rnd(0, dur).toFixed(1) + 's';
      h += '<i style="' + style + '"><b class="' + (pt === 'petal' ? 'pt' : 'lf') + '" style="width:' + sz.toFixed(0) + 'px;height:' + (pt === 'petal' ? sz : sz * 1.25).toFixed(0) + 'px;background:' + col + ';animation-duration:' + rnd(1.6, 3.2).toFixed(1) + 's"></b></i>';
    }
    return h;
  }

  /* ---------- giao diện (CSS + DOM) ---------- */
  var CSS = '' +
    '#kd-wx{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden}' +
    '#kd-wx *{pointer-events:none}' +
    '#kd-wx .tint,#kd-wx .veil,#kd-wx .heat,#kd-wx .flash,#kd-wx .bolt,#kd-wx .rain,#kd-wx .fogb{opacity:0;transition:opacity 1.6s ease}' +
    '#kd-wx .tint{position:absolute;inset:0;background:linear-gradient(180deg,rgba(98,112,158,.85),rgba(150,150,190,.7) 55%,rgba(130,124,170,.8))}' +
    '#kd-wx .veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(238,240,250,.78),rgba(228,230,244,.6))}' +
    '#kd-wx .heat{position:absolute;inset:0;background:radial-gradient(circle at 84% 9%,rgba(255,206,100,.75),rgba(255,160,70,.28) 36%,transparent 66%);animation:wxHeat 5s ease-in-out infinite paused}' +
    '#kd-wx canvas.rain{position:absolute;left:0;top:0;width:100%;height:100%}' +
    '#kd-wx .fogb{position:absolute;left:-25%;width:150%;height:36%;background:radial-gradient(ellipse at 50% 50%,rgba(255,255,255,.8),rgba(255,255,255,0) 70%);animation:wxFog 26s ease-in-out infinite alternate paused}' +
    '#kd-wx .fogb.b1{top:30%}#kd-wx .fogb.b2{top:56%;animation-duration:34s;animation-direction:alternate-reverse}' +
    '#kd-wx .flash{position:absolute;inset:0;background:radial-gradient(ellipse 85% 46% at var(--fx,50%) 16%,rgba(255,255,255,.95),rgba(205,215,255,.45) 46%,transparent 76%);animation:wxFlash 9s linear infinite paused}' +
    '#kd-wx .bolt{position:absolute;top:8%;left:var(--fx,50%);width:64px;height:30%;margin-left:-32px;animation:wxBolt 9s linear infinite paused}' +
    '#kd-wx .bolt svg{display:block;width:100%;height:100%;filter:drop-shadow(0 0 8px rgba(220,225,255,.9))}' +
    '#kd-wx .pp{position:absolute;inset:0;opacity:0;transition:opacity 1.2s ease}' +
    '#kd-wx .pp.on{opacity:1}' +
    '#kd-wx .pp i{position:absolute;left:0;top:0;will-change:transform;animation-timing-function:linear;animation-iteration-count:infinite}' +
    '#kd-wx .pp b{display:block;animation:wxSway ease-in-out infinite alternate}' +
    '#kd-wx .pp .lf{border-radius:0 100% 0 100%;box-shadow:inset -2px -2px 0 rgba(0,0,0,.14)}' +
    '#kd-wx .pp .pt{border-radius:60% 0 60% 60%;box-shadow:inset -1px -1px 0 rgba(255,120,160,.35)}' +
    '@keyframes wxFog{from{transform:translateX(-7%)}to{transform:translateX(7%)}}' +
    '@keyframes wxHeat{0%,100%{opacity:.7}50%{opacity:1}}' +
    '@keyframes wxFlash{0%,86%,100%{opacity:0}87%{opacity:.5}88.5%{opacity:.1}90%{opacity:.38}93%{opacity:0}}' +
    '@keyframes wxBolt{0%,86%,100%{opacity:0}87%,88%{opacity:.95}88.6%{opacity:.15}90%{opacity:.8}92%{opacity:0}}' +
    '@keyframes wxFall{from{transform:translate3d(var(--x0),var(--y0),0) rotate(0)}to{transform:translate3d(calc(var(--x0) + var(--dx)),var(--dy),0) rotate(var(--rot))}}' +
    '@keyframes wxBlow{from{transform:translate3d(-12vw,var(--y0),0) rotate(0)}to{transform:translate3d(116vw,calc(var(--y0) + var(--dy)),0) rotate(var(--rot))}}' +
    '@keyframes wxSway{from{transform:translateY(-9px) rotate(-14deg)}to{transform:translateY(9px) rotate(14deg)}}' +
    /* tông trời theo kiểu */
    '#kd-scene[data-wk=overcast] #kd-wx .tint{opacity:.16}' +
    '#kd-scene[data-wk=drizzle] #kd-wx .tint{opacity:.3}' +
    '#kd-scene[data-wk=rain] #kd-wx .tint{opacity:.46}' +
    '#kd-scene[data-wk=rain][data-wh="1"] #kd-wx .tint{opacity:.58}' +
    '#kd-scene[data-wk=thunder] #kd-wx .tint{opacity:.7}' +
    '#kd-scene[data-wk=fog] #kd-wx .veil{opacity:.9}' +
    '#kd-scene[data-wk=fog] #kd-wx .fogb,#kd-scene[data-wcold="1"] #kd-wx .fogb{opacity:.75;animation-play-state:running}' +
    '#kd-scene[data-wcold="1"] #kd-wx .fogb{opacity:.34}' +
    '#kd-scene[data-wheat="1"] #kd-wx .heat{opacity:1;animation-play-state:running}' +
    /* mưa: canvas hạt rơi ngẫu nhiên (xem RainFx) */
    '#kd-scene[data-wk=drizzle] #kd-wx .rain,#kd-scene[data-wk=rain] #kd-wx .rain,#kd-scene[data-wk=thunder] #kd-wx .rain{opacity:1}' +
    '#kd-scene[data-wk=thunder] #kd-wx .flash,#kd-scene[data-wk=thunder] #kd-wx .bolt{animation-play-state:running;opacity:0}' +
    'body.night-sleep #kd-wx .flash,body.night-sleep #kd-wx .bolt{display:none}' +
    /* phong cảnh gốc: mây nặng hơn, bớt chim, sao, đom đóm khi mưa */
    '#kd-scene[data-wk=overcast][data-p] .cloud{color:rgba(206,212,238,.88)}' +
    '#kd-scene[data-wk=drizzle][data-p] .cloud,#kd-scene[data-wk=rain][data-p] .cloud{color:rgba(112,120,154,.86)}' +
    '#kd-scene[data-wk=thunder][data-p] .cloud{color:rgba(66,70,108,.92)}' +
    '#kd-scene[data-wk=fog][data-p] .cloud{color:rgba(240,240,250,.7)}' +
    '#kd-scene[data-wk=drizzle] .bird,#kd-scene[data-wk=rain] .bird,#kd-scene[data-wk=thunder] .bird,#kd-scene[data-wk=fog] .bird,#kd-scene[data-wd="2"] .bird,' +
    '#kd-scene[data-wk=drizzle] .pollen,#kd-scene[data-wk=rain] .pollen,#kd-scene[data-wk=thunder] .pollen,#kd-scene[data-wk=fog] .pollen,' +
    '#kd-scene[data-wk=drizzle] .ff,#kd-scene[data-wk=rain] .ff,#kd-scene[data-wk=thunder] .ff,' +
    '#kd-scene[data-wk=overcast] .shoot,#kd-scene[data-wk=drizzle] .shoot,#kd-scene[data-wk=rain] .shoot,#kd-scene[data-wk=thunder] .shoot,#kd-scene[data-wk=fog] .shoot,' +
    '#kd-scene[data-wk=rain] .star,#kd-scene[data-wk=thunder] .star,#kd-scene[data-wk=fog] .star{display:none}' +
    '#kd-scene[data-wd="1"] .cloud{animation-duration:62s!important}#kd-scene[data-wd="2"] .cloud{animation-duration:30s!important}' +
    /* nút chấm, tạm dừng, giảm chuyển động */
    '#kd-scene[data-wpause] #kd-wx *{animation-play-state:paused!important}' +
    '#kd-scene[data-wlow] #kd-wx *{animation:none!important}#kd-scene[data-wlow] #kd-wx .rain,#kd-scene[data-wlow] #kd-wx .flash,#kd-scene[data-wlow] #kd-wx .bolt,#kd-scene[data-wlow] #kd-wx .pp{display:none}' +
    '#kd-scene[data-woff] #kd-wx{display:none}';


  /* ---------- mưa: hạt rơi ngẫu nhiên trên 1 canvas ----------
     Mỗi hạt có độ dài, tốc độ, độ mờ riêng và rơi ở vị trí ngẫu nhiên, nên không còn cảm giác "sọc".
     Chất lượng đồ họa (kdrive_fx_q): 'hi' = bản cao (nhiều hạt, 60 khung/giây, nét hơn), còn lại = tiêu chuẩn (ít hạt, 30 khung/giây).
     Tự dừng khi ẩn app, khi tắt thời tiết, khi "Giảm hiệu ứng", hoặc khi trời không mưa. */
  function fxHi() { return ls('kdrive_fx_q', 'std') === 'hi'; }
  var RainFx = (function () {
    var cv = null, cx = null, drops = [], raf = 0, last = 0, W = 0, H = 0, dpr = 1, cfg = { n: 0, wind: 0, heavy: 0, kind: '' };
    function mk(randY) {
      var len = rnd(6, 16) * (cfg.heavy ? 1.25 : 1), sp = rnd(520, 980) * (cfg.heavy ? 1.2 : 1);
      return { x: rnd(-0.1, 1.1) * W, y: randY ? rnd(-0.1, 1) * H : rnd(-0.2, 0) * H, l: len, v: sp, a: rnd(0.25, 0.75), w: rnd(0.8, 1.6) };
    }
    function size() {
      if (!cv || !cv.parentNode) return false;
      var r = cv.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
      dpr = Math.min(window.devicePixelRatio || 1, fxHi() ? 2 : 1.25);
      var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      W = r.width; H = r.height; return true;
    }
    function frame(t) {
      raf = 0;
      if (!cv || document.hidden || !cfg.n || document.documentElement.classList.contains('kd-eco')) return;
      var minGap = fxHi() ? 14 : 30;
      if (t - last < minGap) { raf = requestAnimationFrame(frame); return; }
      var dt = Math.min((t - last) / 1000, 0.06); last = t;
      if (!size()) { raf = requestAnimationFrame(frame); return; }
      var tilt = cfg.wind === 2 ? 0.34 : cfg.wind === 1 ? 0.14 : 0.03, k = dpr, i;
      while (drops.length < cfg.n) drops.push(mk(true));
      if (drops.length > cfg.n) drops.length = cfg.n;
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
      cx.setTransform(k, 0, 0, k, 0, 0); cx.lineCap = 'round';
      for (i = 0; i < drops.length; i++) {
        var d = drops[i], dx = -tilt * d.v * dt, dy = d.v * dt;
        d.x += dx; d.y += dy;
        if (d.y - d.l > H || d.x < -30) { drops[i] = d = mk(false); d.x = rnd(0, 1.15) * W; }
        cx.strokeStyle = 'rgba(226,236,255,' + d.a.toFixed(2) + ')'; cx.lineWidth = d.w;
        cx.beginPath(); cx.moveTo(d.x, d.y); cx.lineTo(d.x + tilt * d.l, d.y - d.l); cx.stroke();
      }
      raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && cv && cfg.n && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; } else kick(); });
    document.addEventListener('kd-eco-off', kick);
    return {
      bind: function (el) { cv = el; cx = el ? el.getContext('2d') : null; },
      /* kind: drizzle | rain | thunder ; còn lại = dừng hẳn */
      set: function (kind, heavy, wind, off) {
        var base = kind === 'drizzle' ? 26 : kind === 'rain' ? (heavy ? 78 : 50) : kind === 'thunder' ? 90 : 0;
        if (off || low()) base = 0;
        var n = Math.round(base * (fxHi() ? 1.7 : 1));
        cfg = { n: n, wind: wind || 0, heavy: heavy ? 1 : 0, kind: kind };
        if (!n) { if (raf) cancelAnimationFrame(raf); raf = 0; drops = []; if (cx && cv) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); } }
        else kick();
      },
      count: function () { return drops.length; }
    };
  })();

  var host = null, layer = null, pp = null, sig = '';

  /* Thời tiết chỉ hiện ở nút thời tiết và bảng chọn tỉnh. Cảnh nền không vẽ lá bay, mưa, sương, sấm chớp hay phủ màu nữa (đỡ nóng máy). */
  function ensureLayer() {
    host = document.getElementById('kd-scene');
    if (!host) return false;
    var old = document.getElementById('kd-wx'); if (old && old.parentNode) old.parentNode.removeChild(old);
    return true;
  }

  function render() {
    if (!ensureLayer()) return;
    st = compute();
    ['data-woff', 'data-wlow', 'data-wk', 'data-wh', 'data-wd', 'data-wcold', 'data-wheat'].forEach(function (a) { host.removeAttribute(a); });
    notify();
  }

  function notify() { try { window.dispatchEvent(new CustomEvent('kdweather', { detail: st })); } catch (e) {} }

  /* ---------- lấy thời tiết thật ---------- */
  var busy = false;
  function refresh(force) {
    var pid = ls(K_PROV, ''), p = provById(pid);
    if (!consented()) return Promise.resolve(false);   /* chưa đồng ý: tuyệt đối không gọi ra ngoài */
    if (!p || busy || !enabled()) return Promise.resolve(false);
    var c = cached(pid);
    if (!force && c && Date.now() - c.t < TTL) return Promise.resolve(true);
    if (typeof fetch !== 'function') return Promise.resolve(false);
    busy = true;
    var ctl = ('AbortController' in window) ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + p[2] + '&longitude=' + p[3] +
      '&current=temperature_2m,weather_code,wind_speed_10m,wind_gusts_10m,is_day&hourly=weather_code,temperature_2m&forecast_days=2&wind_speed_unit=kmh&timezone=auto';
    return fetch(url, ctl ? { signal: ctl.signal } : undefined).then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); }).then(function (j) {
      clearTimeout(tm); busy = false;
      var c2 = j && j.current; if (!c2 || typeof c2.weather_code !== 'number') throw new Error('data');
      /* dự báo chiều nay (16h đến 19h, giờ địa phương của tỉnh) để bạn đồng hành nhắc lúc đi về */
      var eve = null, eveDate = '';
      try {
        var hh = j.hourly, day = String(c2.time || (hh && hh.time && hh.time[0]) || '').slice(0, 10);
        if (hh && hh.time && day) { eve = []; eveDate = day; for (var q = 0; q < hh.time.length; q++) { var tm2 = String(hh.time[q]); if (tm2.slice(0, 10) === day) { var H = +tm2.slice(11, 13); if (H >= 16 && H <= 19) eve.push({ c: hh.weather_code[q], t: Math.round(hh.temperature_2m[q]) }); } } if (!eve.length) eve = null; }
      } catch (e) { eve = null; }
      lset(K_CACHE, JSON.stringify({ prov: pid, t: Date.now(), code: c2.weather_code, temp: Math.round(c2.temperature_2m), wind: c2.wind_speed_10m || 0, gust: c2.wind_gusts_10m || 0, day: c2.is_day, eve: eve, eveDate: eveDate }));
      render(); return true;
    }).catch(function () { clearTimeout(tm); busy = false; return false; });
  }

  /* ---------- câu nhắc theo thời tiết (cho bạn đồng hành) ---------- */
  var HOT_AT = 30, COLD_AT = 20;   /* ngưỡng chung cho mọi lời nhắc: Hà Nội từ 20 độ trở xuống là lạnh, từ 33 độ là nóng */
  function kindOf(kind, temp) {      /* ưu tiên: giông, mưa, nóng, lạnh, sương mù, còn lại là dễ chịu */
    if (kind === 'thunder') return 'thunder';
    if (kind === 'rain' || kind === 'drizzle') return 'rain';
    if (temp != null && temp >= HOT_AT) return 'hot';
    if (temp != null && temp <= COLD_AT) return 'cold';
    if (kind === 'fog') return 'fog';
    return 'ok';
  }
  /* thời tiết bây giờ: {k, t}; '' khi chưa bật thời tiết thật (không bịa số) */
  function today() {
    if (!enabled() || (st.src !== 'live' && st.src !== 'test')) return null;
    return { k: kindOf(st.kind, st.temp), t: st.temp };
  }
  /* chiều nay (16h đến 19h): trời xấu nhất trong các giờ đó, {k, t}; sương mù không tính */
  function evening() {
    if (!enabled()) return null;
    if (st.src === 'test') { var a = today(); return a && a.k === 'fog' ? { k: 'ok', t: a.t } : a; }
    var p = provById(ls(K_PROV, '')), c = p ? cached(p[0]) : null;
    if (!c || !c.eve || !c.eve.length) return null;
    var n = new Date(), d = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
    if (c.eveDate !== d) return null;
    var order = ['thunder', 'rain', 'hot', 'cold'], best = { k: 'ok', t: null }, tmax = -99, tmin = 99;
    c.eve.forEach(function (h) {
      var cl = classify(h.c, 0), k = kindOf(cl.kind, h.t); if (k === 'fog') k = 'ok';
      if (order.indexOf(k) >= 0 && (best.k === 'ok' || order.indexOf(k) < order.indexOf(best.k))) best = { k: k, t: h.t };
      if (h.t > tmax) tmax = h.t; if (h.t < tmin) tmin = h.t;
    });
    if (best.k === 'hot') best.t = tmax; else if (best.k === 'cold') best.t = tmin;
    return best;
  }
  function hint() {
    if (!enabled() || (st.src !== 'live' && st.src !== 'test')) return '';
    var t = st.temp;
    if (st.kind === 'thunder') return 'Có giông, tập trong nhà nhé.';
    if (st.kind === 'rain' && st.heavy) return 'Mưa to đấy, bạn tập trong nhà và giữ ấm nhé.';
    if (st.kind === 'rain' || st.kind === 'drizzle') return 'Trời đang mưa, bạn nhớ giữ ấm nhé.';
    if (t != null && t >= HOT_AT) return 'Hôm nay nắng nóng ' + t + ' độ. Nhớ mang mũ, áo chống nắng và nước nhé.';
    if (t != null && t <= COLD_AT) return 'Trời lạnh ' + t + ' độ, bạn khởi động kỹ rồi hãy tập nhé.';
    if (st.wind === 2) return 'Gió to đấy, bạn nhớ giữ ấm nhé.';
    if (st.kind === 'fog') return 'Hôm nay có sương mù, bạn đi đường cẩn thận nhé.';
    return '';
  }

  function label() {
    var n = { clear: 'Trời quang', partly: 'Ít mây', overcast: 'Nhiều mây', drizzle: 'Mưa phùn', rain: st.heavy ? 'Mưa to' : 'Mưa', thunder: 'Giông, sét', fog: 'Sương mù' }[st.kind] || '';
    if (st.wind === 2) n += ', gió mạnh'; else if (st.wind === 1) n += ', gió nhẹ';
    return n;
  }

  /* ---------- khởi động ---------- */
  function start() {
    var tries = 0;
    (function wait() {
      if (ensureLayer()) {
        render(); refresh(false);
        /* kd_scene đổi buổi: vẽ lại để cập nhật nắng nóng ban đêm */
        try { new MutationObserver(function () { render(); }).observe(host, { attributes: true, attributeFilter: ['data-p', 'data-t', 'data-w'] }); } catch (e) {}
        return;
      }
      if (++tries < 60) setTimeout(wait, 100);
    })();
    document.addEventListener('visibilitychange', function () {
      if (!host) return;
      if (document.hidden) host.setAttribute('data-wpause', ''); else { host.removeAttribute('data-wpause'); render(); refresh(false); }
    });
    window.addEventListener('online', function () { refresh(true); });
    /* trời mô phỏng đổi theo khung 3 tiếng, nên vẽ lại định kỳ để phiên dài vẫn bắt được lúc giao khung */
    setInterval(function () { if (!document.hidden) { refresh(false); if (simOn()) render(); } }, 10 * 60 * 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('kdfx', function () { if (host) render(); });

  /* nhớ tên tỉnh đã chọn để trang Radar (không nạp file thời tiết) vẫn đọc được khi chia sẻ Thành phố */
  function cacheProvName() { try { var p = provById(ls(K_PROV, '')); if (p) localStorage.setItem('kd_wx_prov_name', p[1]); else localStorage.removeItem('kd_wx_prov_name'); } catch (e) {} }
  cacheProvName();
  window.KDWeather = {
    provinces: PROV.map(function (p) { return { id: p[0], name: p[1] }; }),
    province: function () { var p = provById(ls(K_PROV, '')); return p ? { id: p[0], name: p[1] } : null; },
    setProvince: function (id) { lset(K_PROV, provById(id) ? id : null); cacheProvName(); if (!provById(id)) lset(K_CACHE, null); render(); return refresh(true); },
    enabled: enabled,
    /* Bật chỉ ăn thua khi đã đồng ý. Gọi setEnabled(true) lúc chưa đồng ý thì không bật và trả về false,
       để giao diện biết phải hỏi trước. */
    setEnabled: function (b) {
      if (b && !consented()) return false;
      lset(K_ON, b ? '1' : '0'); render(); if (b) refresh(false);
      return true;
    },
    consented: consented,
    /* Đồng ý rồi thì bật luôn, vì người dùng vừa bấm đúng nút đó. Rút lại thì tắt theo. */
    setConsent: function (b) { setConsent(b); if (b) { lset(K_ON, '1'); render(); refresh(true); } else { lset(K_CACHE, null); render(); } },
    CONSENT: CONSENT,
    state: function () { return compute(); },
    rainCount: function () { return RainFx.count(); },
    refresh: refresh,
    hint: hint,
    today: today,
    evening: evening,
    label: label,
    seasonName: function () { return st.season ? SEASON_NAME[st.season] : ''; },
    test: TEST,
    force: function (o) { if (!TEST) return; lset(K_FORCE, o ? JSON.stringify(o) : null); render(); },
    _classify: classify, _season: seasonOf
  };
})();
