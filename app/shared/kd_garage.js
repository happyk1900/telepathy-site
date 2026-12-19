/* ===== kd_garage.js: CỬA HÀNG PHI THUYỀN của Alien (bản tàu nguyên con) =====
   Mỗi phi thuyền là một bộ ảnh vẽ riêng (assets/art/ship2/<mã>_<lai|nghi|ngu>.webp, nền trong suốt), có đủ ba tư thế:
   Lái, Nghỉ, Ngủ. Chọn tàu nào thì thay nguyên ảnh đĩa bay bằng tàu đó, không ghép từng phần như bản cũ.
   Tàu gốc (Bạc xanh gốc) vẫn là ảnh assets/art/ufo_on / ufo_happy / ufo_off và luôn có sẵn.
   Mọi ảnh tàu nhìn cùng một hướng như đĩa gốc trong Trạm (Alien nhìn sang phải). Thêm tàu mới: lật ảnh cho đúng hướng rồi chép vào ship2 và thêm một dòng vào SHIPS.
   Dữ liệu: mua = thêm id 'ga_s_...' vào KD.data.owned_items (trừ coin xanh); đang dùng = KD.data.equipped.ufo = { hull: 'ga_s_...' }.
   (Giữ khóa 'hull' để máy chủ vẫn nhận bộ đồ khi đồng bộ; các món cũ đèn gầm, đèn nóc, đuôi xả, kính vòm đã bỏ.)
   Cần nạp trước: kdrive_core.js. API:
     KDGarage.open() | close() | skin() | owns(id)
     KDGarage.layers(root)  : root có <span class="ga-fl"> chứa các <img> đĩa bay; hàm đổi ảnh theo tàu đang dùng (img.ia = Lái, img.ib = Nghỉ, img.ic = Ngủ, img trơn = Lái), tự cập nhật khi đổi
     KDGarage.onChange(fn)  */
(function () {
  'use strict';
  if (window.KDGarage) return;
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/shared\/kd_garage\.js.*$/, '');
  var ART = BASE + 'assets/art/';

  var SHIP2 = ART + 'ship2/';
  /* ---------- danh mục (giá là coin xanh, chỉnh tại đây; mã bán hàng khai báo ở máy chủ: seed_ships.sql, giá x10) ---------- */
  var SECS = [{ id: 'hull', name: 'Phi thuyền' }];
  var SHIPS = [
    { id: 'ga_s_duck', k: 'duck', name: 'Đĩa Vịt Vàng', rar: 'Thường', price: 199 },
    { id: 'ga_s_codien', k: 'codien', name: 'Đĩa Cổ Điển', rar: 'Thường', price: 249 },
    { id: 'ga_s_keo', k: 'keo', name: 'Đĩa Kẹo Dẻo', rar: 'Thường', price: 299 },
    { id: 'ga_s_may', k: 'may', name: 'Đĩa Mây Trời', rar: 'Hiếm', price: 449 },
    { id: 'ga_s_hoanggia', k: 'hoanggia', name: 'Đĩa Hoàng Gia', rar: 'Hiếm', price: 599 },
    { id: 'ga_s_tinhvan', k: 'tinhvan', name: 'Đĩa Tinh Vân', rar: 'Cao cấp', price: 899 },
    { id: 'ga_s_rong', k: 'rong', name: 'Đĩa Rồng Lửa', rar: 'Cao cấp', price: 1199 },
    { id: 'ga_s_banhkem', k: 'banhkem', name: 'Đĩa Bánh Kem', rar: 'Cao cấp', price: 999 },
    { id: 'ga_s_thienha', k: 'thienha', name: 'Đĩa Thiên Hà', rar: 'Huyền thoại', price: 1999 }
  ];
  var ITEMS = [{ id: 'ga_h_goc', slot: 'hull', k: '', name: 'Bạc xanh gốc', rar: 'Có sẵn', price: 0 }].concat(SHIPS.map(function (s) { return { id: s.id, slot: 'hull', k: s.k, name: s.name, rar: s.rar, price: s.price }; }));
  var NONE = {};
  var STATES = [{ id: 'lai', name: 'Lái', old: 'ufo_on.webp' }, { id: 'nghi', name: 'Nghỉ', old: 'ufo_happy.webp' }, { id: 'ngu', name: 'Ngủ', old: 'ufo_off.webp' }];
  var pvSt = 'lai';
  var cur = 'hull', sel = '', root = null, onChg = [], mounted = [], toastT = null;


  /* ---------- dữ liệu ---------- */
  function D() { return (window.KD && KD.data) || null; }
  function find(id) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i]; return null; }
  function owns(id) {
    var it = find(id); if (!it) return false; if (!it.price) return true;
    var d = D(); return !!(d && Array.isArray(d.owned_items) && d.owned_items.indexOf(id) >= 0);
  }
  function skin() {
    var d = D(), e = d && d.equipped && d.equipped.ufo, o = {};
    if (!e || typeof e !== 'object') return o;
    SECS.forEach(function (s) { var it = find(e[s.id]); if (it && it.slot === s.id && owns(it.id)) o[s.id] = it; });
    return o;
  }
  function setEq(slot, id) {
    var d = D(); if (!d) return;
    d.equipped = d.equipped || {};
    var u = {}; var old = d.equipped.ufo || {}; Object.keys(old).forEach(function (k) { u[k] = old[k]; });
    if (id) u[slot] = id; else delete u[slot];
    d.equipped.ufo = u;
    try { KD.save(); } catch (e) {}
    changed();
  }
  function changed() {
    mounted = mounted.filter(function (r) { return document.contains(r); });
    mounted.forEach(paintRoot);
    onChg.forEach(function (f) { try { f(); } catch (e) {} });
  }
  function sfx(n) { try { if (window.KDSfx) KDSfx.play(n); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function coin(sz) { try { return '<span style="color:#cfe6ff">' + KD.coinIco('b', sz || '1.1em') + '</span>'; } catch (e) { return ''; } }
  /* COIN XANH (tiền cuốc của Alien): đã nhận kd_mg_rev, đã tiêu kd_mg_spent, số dư là hiệu hai số — cùng cách Trạm tính */
  function num(k) { try { return parseFloat(localStorage.getItem(k)) || 0; } catch (e) { return 0; } }
  function bal() { return Math.max(0, Math.round((num('kd_mg_rev') - num('kd_mg_spent')) * 10) / 10); }
  function spend(n) { if (!(n > 0) || bal() < n) return false; try { localStorage.setItem('kd_mg_spent', String(Math.round((num('kd_mg_spent') + n) * 10) / 10)); } catch (e) { return false; } return true; }
  /* ĐỔI COIN VÀNG -> COIN XANH (một chiều). Giá đồ phi thuyền tính bằng coin xanh và rất cao: người chơi đều đặn kiếm chậm (3 xanh/ngày), ai muốn có sớm thì nạp coin vàng rồi đổi.
     Chỉnh tỉ lệ ở RATE. Cộng coin xanh bằng cách giảm kd_mg_spent (số dư = kd_mg_rev - kd_mg_spent) nên Trạm, Bạn đồng hành, Tập luyện đọc số dư đều đúng, còn thống kê "đã kiếm" không bị lẫn. */
  var RATE = 10;                        /* 10 coin vàng = 1 coin xanh */
  function gold() { try { return Math.max(0, Math.floor(KD.data.coins || 0)); } catch (e) { return 0; } }
  function exchange(n) {
    n = Math.floor(n); var d = D(); if (!d || !(n > 0)) return { ok: false, why: 'none' };
    try { if (KD.isGuest && KD.isGuest()) return { ok: false, why: 'guest' }; } catch (e) {}
    var cost = n * RATE; if (gold() < cost) return { ok: false, why: 'gold', need: cost - gold() };
    d.coins = (d.coins || 0) - cost;
    try { localStorage.setItem('kd_mg_spent', String(Math.round((num('kd_mg_spent') - n) * 10) / 10)); } catch (e) { d.coins += cost; return { ok: false, why: 'none' }; }
    try { KD.save(); } catch (e) {}
    try { if (window.KDSync && KDSync.exchange) KDSync.exchange('pack', n); } catch (e) {}   /* máy chủ giữ bản chính: trừ vàng, cộng xanh */
    return { ok: true, blue: n, gold: cost };
  }
  function fmt(n) { return (Math.round(n * 10) / 10).toString().replace('.', ','); }


  /* ---------- lớp hiển thị: dùng chung cho Trạm, màn chào và màn hình Hộp đồ ---------- */
  function imgState(im) { return im.classList.contains('ic') ? 'ngu' : im.classList.contains('ib') ? 'nghi' : 'lai'; }
  /* đổi ảnh đĩa bay trong root sang tàu it (hoặc trả về ảnh gốc nếu it rỗng) */
  function setShip(r, it) {
    var fl = r.querySelector('.ga-fl'); if (!fl) return;
    var k = it && it.k ? it.k : '';
    r.setAttribute('data-hull', k);
    [].forEach.call(fl.children, function (im) {
      if (!im || im.tagName !== 'IMG') return;
      if (!im.hasAttribute('data-o')) im.setAttribute('data-o', im.getAttribute('src') || '');
      var src = k ? SHIP2 + k + '_' + imgState(im) + '.webp' : im.getAttribute('data-o');
      if (im.getAttribute('src') !== src) im.setAttribute('src', src);
    });
  }
  function applySkin(r, s) { setShip(r, s.hull); }
  function paintRoot(r) { applySkin(r, skin()); }
  function layers(r) {
    css();
    r.classList.add('ga-r');
    if (mounted.indexOf(r) < 0) mounted.push(r);
    paintRoot(r);
  }

  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style'); s.id = 'ga-lay';
    s.textContent =
      '.ga-r .ga-fl{position:absolute;inset:0;display:block}.ga-r .ga-fl>img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}' +
      '.ga-pvw{position:relative;display:block;margin:0 auto}' +
      '.ga-hs{display:block;width:100%;aspect-ratio:1;margin:-4px auto -6px}.ga-hs img{width:100%;height:100%;display:block}.ga-sw{width:44px;height:44px;border-radius:50%;display:block;border:2px solid rgba(255,255,255,.35);box-shadow:inset 0 2px 3px rgba(255,255,255,.35);box-sizing:border-box}.ga-sw.no{background:rgba(255,255,255,.06);border-style:dashed;box-shadow:none}' +
      '#ga .bal{cursor:pointer}#ga .bal .plus{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:#ffb020;color:#2a1200;font:800 14px/1 system-ui;margin-left:2px}' +
      '#ga-ex{position:absolute;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:rgba(10,6,30,.62);padding:18px;font-family:"Be Vietnam Pro",system-ui,sans-serif}#ga-ex.on{display:flex}' +
      '#ga-ex .ex-b{width:100%;max-width:380px;box-sizing:border-box;background:#1c1840;border:1.5px solid rgba(127,240,224,.55);border-radius:22px;padding:18px 16px 16px;color:#fff;box-shadow:0 10px 40px rgba(0,0,0,.5)}' +
      '#ga-ex h3{margin:0 0 6px;font:800 17px/1.25 "Be Vietnam Pro",system-ui,sans-serif;text-align:center;text-wrap:balance}#ga-ex .ex-r{margin:0 0 10px;font-size:12.5px;line-height:1.45;color:rgba(255,255,255,.72);text-align:center;text-wrap:balance}' +
      '#ga-ex .ex-bal{display:flex;justify-content:center;gap:18px;margin:0 0 12px;font-size:13px;color:rgba(255,255,255,.8)}#ga-ex .ex-bal b{color:#ffd35a;font-weight:800}' +
      '#ga-ex .ex-o{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}#ga-ex .ex-o button{display:flex;flex-direction:column;gap:2px;align-items:center;padding:10px 6px;border-radius:14px;border:1.5px solid rgba(127,240,224,.5);background:rgba(255,255,255,.07);color:#fff;font:inherit;cursor:pointer}' +
      '#ga-ex .ex-o button b{font-weight:800;font-size:15px;color:#9be9ff}#ga-ex .ex-o button span{font-size:11.5px;color:rgba(255,255,255,.75);text-align:center}#ga-ex .ex-o button:disabled{opacity:.38;cursor:default}' +
      '#ga-ex .ex-buy{display:block;width:100%;height:44px;margin-bottom:8px;border-radius:14px;border:1.5px solid rgba(255,211,90,.7);background:rgba(255,211,90,.12);color:#ffd35a;font:800 15px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '#ga-ex .ex-x{display:block;width:100%;height:44px;border:0;border-radius:14px;background:linear-gradient(135deg,#FFB020,#FF6A00);color:#2a1200;font:800 15px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '';
    document.head.appendChild(s);
  }

  /* ---------- màn hình Hộp đồ ---------- */
  function ui() {
    if (document.getElementById('ga-ui')) return;
    var s = document.createElement('style'); s.id = 'ga-ui';
    s.textContent =
      '#ga{position:fixed;inset:0;z-index:100500;display:none;flex-direction:column;color:#fff;font-family:"Be Vietnam Pro",system-ui,sans-serif;background:radial-gradient(120% 60% at 50% 0%,#3a2a7c 0,#1a1040 55%,#0c0724 100%);padding-top:env(safe-area-inset-top)}#ga.on{display:flex}' +
      '#ga .top{display:flex;align-items:center;gap:10px;padding:12px 14px 0}#ga .x{height:42px;padding:0 18px;border-radius:999px;border:1.5px solid rgba(160,130,255,.6);background:rgba(58,46,108,.55);color:#fff;font:800 14px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '#ga h2{flex:1;margin:0;font:800 18px/1.2 "Be Vietnam Pro",system-ui,sans-serif;text-align:center}#ga .bal{min-width:74px;height:42px;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 12px;border-radius:999px;background:rgba(255,255,255,.1);font:800 14px/1 "Be Vietnam Pro",system-ui,sans-serif}' +
      '#ga .stage{position:relative;flex:none;height:min(44vh,330px);margin:8px 14px 0;border-radius:22px;overflow:hidden;display:grid;place-items:center;border:1.5px solid rgba(160,130,255,.35);background:#0e0836 var(--ga-bg,none) center 60%/cover no-repeat;box-shadow:inset 0 0 40px rgba(10,6,40,.55)}' +
      '#ga .stage::before{content:"";position:absolute;left:50%;bottom:20%;width:56%;height:12%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.42),transparent 70%)}' +
      '#ga .pv{position:relative;width:min(72vw,38vh,270px);aspect-ratio:1;margin-top:-8%}#ga .pv .ga-fl{animation:gaBob 3.8s ease-in-out infinite;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35))}#ga .pv img{transition:opacity .2s}@keyframes gaBob{50%{transform:translateY(-3.5%)}}@media(prefers-reduced-motion:reduce){#ga .pv .ga-fl{animation:none}}' +
      '#ga .stt{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:6px}#ga .stt button{height:32px;padding:0 16px;border-radius:999px;border:1.5px solid rgba(160,130,255,.5);background:rgba(20,12,60,.62);color:#d8ccff;font:700 12.5px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}#ga .stt button.on{background:#ffd35a;border-color:#ffd35a;color:#2a1a00}' +
      '#ga .cd .ga-hs{width:min(66%,124px);margin:0 auto -2px}' +
      '#ga .grid{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:12px 14px 12px;align-content:start}' +
      '#ga .cd{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:12px 6px 10px;border-radius:16px;border:1.5px solid rgba(255,255,255,.13);background:rgba(255,255,255,.07);color:#fff;cursor:pointer;font:700 12px/1.25 "Be Vietnam Pro",system-ui,sans-serif;text-align:center;text-wrap:balance}' +
      '#ga .cd.sel{border-color:#ffd45e;box-shadow:0 0 0 1.5px #ffd45e,0 0 16px rgba(255,200,80,.4)}#ga .cd.eq::after{content:"";position:absolute;right:8px;top:8px;width:9px;height:9px;border-radius:50%;background:#58e28a;box-shadow:0 0 8px #58e28a}' +
      
      '#ga .pr{display:flex;align-items:center;gap:4px;font:800 12px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#ffd45e}#ga .pr.ow{color:#9ff0bb}' +
      '#ga .rr{font:600 11px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc4ff;margin-top:-3px}#ga .rr.h{color:#9be9ff}#ga .rr.c{color:#ffb3f0}#ga .rr.l{color:#ffd978;text-shadow:0 0 8px rgba(255,200,90,.55)}' +
      '#ga .bar{flex:none;display:flex;align-items:center;gap:12px;padding:12px 14px calc(12px + env(safe-area-inset-bottom));background:rgba(8,4,28,.7);border-top:1px solid rgba(255,255,255,.1)}' +
      '#ga .bar .nm{flex:1;min-width:0;font:800 15px/1.25 "Be Vietnam Pro",system-ui,sans-serif;text-wrap:balance}#ga .bar .nm small{display:block;margin-top:2px;font:600 12px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc4ff}' +
      '#ga .go{flex:none;min-width:132px;height:48px;border:0;border-radius:24px;padding:0 20px;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;font:800 15px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#2a1600;background:linear-gradient(90deg,#ff9a00,#ffd000);box-shadow:inset 0 2px 0 rgba(255,255,255,.45)}' +
      '#ga .go.alt{background:rgba(255,255,255,.14);color:#fff;box-shadow:none}#ga .go:disabled{opacity:.45;cursor:default}#ga .go:active{transform:scale(.97)}' +
      '#ga .tt{position:absolute;left:50%;bottom:92px;transform:translateX(-50%);max-width:86%;padding:9px 16px;border-radius:999px;background:rgba(20,10,50,.92);border:1px solid rgba(255,214,120,.5);font:700 13px/1.3 "Be Vietnam Pro",system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .25s;text-align:center}#ga .tt.on{opacity:1}' +
      /* ---- nút nổi khối (đồng bộ Tủ đồ, Cửa hàng) ---- */
      '#ga .x{background:linear-gradient(180deg,rgba(150,120,255,.55),rgba(70,50,150,.7))!important;color:#fff!important;border:1.5px solid rgba(200,180,255,.6)!important;box-shadow:0 4px 0 #1d1250,0 7px 12px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.45)!important}' +
      '#ga .bal{background:linear-gradient(180deg,rgba(255,255,255,.26),rgba(255,255,255,.1))!important;color:#fff!important;border:1.5px solid rgba(255,255,255,.4)!important;box-shadow:0 3px 0 rgba(10,5,40,.55),0 6px 10px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.5)!important;gap:7px;padding:0 8px 0 14px}' +
      '#ga .bal .plus{width:26px;height:26px;margin-left:2px;font:800 18px/1 "Be Vietnam Pro",system-ui,sans-serif;background:linear-gradient(180deg,#fff0a8 0,#ffd34d 45%,#f29a0c 100%)!important;color:#4a2600!important;border:0!important;box-shadow:0 4px 0 #a85d05,0 7px 12px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.7)!important;text-shadow:0 1px 0 rgba(255,255,255,.45);box-shadow:0 3px 0 #a85d05,inset 0 1px 0 rgba(255,255,255,.7)!important}' +
      '#ga .stt button{background:linear-gradient(180deg,rgba(255,255,255,.26),rgba(255,255,255,.1))!important;color:#fff!important;border:1.5px solid rgba(255,255,255,.4)!important;box-shadow:0 3px 0 rgba(10,5,40,.55),0 6px 10px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.5)!important;height:36px;color:#fff!important}' +
      '#ga .stt button.on{background:linear-gradient(180deg,#fff0a8 0,#ffd34d 45%,#f29a0c 100%)!important;color:#4a2600!important;border:0!important;box-shadow:0 4px 0 #a85d05,0 7px 12px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.7)!important;text-shadow:0 1px 0 rgba(255,255,255,.45)}' +
      '#ga .go{background:linear-gradient(180deg,#fff0a8 0,#ffd34d 45%,#f29a0c 100%)!important;color:#4a2600!important;border:0!important;box-shadow:0 4px 0 #a85d05,0 7px 12px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.7)!important;text-shadow:0 1px 0 rgba(255,255,255,.45);transition:transform .08s,box-shadow .08s}' +
      '#ga .go.alt{background:linear-gradient(180deg,rgba(255,255,255,.26),rgba(255,255,255,.1))!important;color:#fff!important;border:1.5px solid rgba(255,255,255,.4)!important;box-shadow:0 3px 0 rgba(10,5,40,.55),0 6px 10px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.5)!important}' +
      '#ga .go:disabled{background:rgba(10,6,40,.55)!important;color:rgba(255,255,255,.4)!important;border:1.5px solid rgba(255,255,255,.1)!important;box-shadow:inset 0 3px 6px rgba(0,0,0,.55)!important;text-shadow:none;opacity:1}' +
      '#ga .x:active,#ga .stt button:active,#ga .bal:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(10,5,40,.6),inset 0 1px 0 rgba(255,255,255,.3)!important}' +
      '#ga .go:not(:disabled):active{transform:translateY(3px);box-shadow:0 1px 0 #a85d05,inset 0 1px 0 rgba(255,255,255,.6)!important}' +
      '#ga-ex .ex-buy{background:linear-gradient(180deg,#fff0a8 0,#ffd34d 45%,#f29a0c 100%)!important;color:#4a2600!important;border:0!important;box-shadow:0 4px 0 #a85d05,0 7px 12px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.7)!important;text-shadow:0 1px 0 rgba(255,255,255,.45);border-radius:14px}' +
      '#ga-ex .ex-x{background:linear-gradient(180deg,rgba(255,255,255,.26),rgba(255,255,255,.1))!important;color:#fff!important;border:1.5px solid rgba(255,255,255,.4)!important;box-shadow:0 3px 0 rgba(10,5,40,.55),0 6px 10px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.5)!important;border-radius:14px}' +
      '#ga-ex .ex-o button{background:linear-gradient(180deg,rgba(255,255,255,.26),rgba(255,255,255,.1))!important;color:#fff!important;border:1.5px solid rgba(255,255,255,.4)!important;box-shadow:0 3px 0 rgba(10,5,40,.55),0 6px 10px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.5)!important;border-radius:14px}' +
      '#ga-ex .ex-o button:disabled{box-shadow:inset 0 2px 5px rgba(0,0,0,.5)!important;opacity:.45}' +
      '#ga-ex .ex-buy:active,#ga-ex .ex-x:active,#ga-ex .ex-o button:not(:disabled):active{transform:translateY(3px)}';
    document.head.appendChild(s);
  }
  function build() {
    if (root) return;
    ui(); css();
    root = document.createElement('div'); root.id = 'ga'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Cửa hàng phi thuyền');
    root.innerHTML = '<div class="top"><button type="button" class="x" id="ga-x">Đóng</button><h2>Phi thuyền</h2><span class="bal" id="ga-bal"></span></div>' +
      '<div class="stage" id="ga-stage"><div class="pv ga-r" id="ga-pv"><span class="ga-fl"><img id="ga-img" src="' + ART + 'ufo_on.webp" alt=""></span></div><div class="stt" id="ga-st" role="tablist">' +
      STATES.map(function (x, i) { return '<button type="button" role="tab" data-st="' + x.id + '"' + (i ? '' : ' class="on"') + '>' + x.name + '</button>'; }).join('') + '</div></div>' +
      '<div class="grid" id="ga-grid"></div>' +
      '<div class="bar"><div class="nm" id="ga-nm"></div><button type="button" class="go" id="ga-go"></button></div><div class="tt" id="ga-tt" role="status"></div>';
    document.body.appendChild(root);
    root.querySelector('#ga-x').onclick = close;
    var bl = root.querySelector('#ga-bal'); bl.setAttribute('role', 'button'); bl.setAttribute('tabindex', '0'); bl.setAttribute('aria-label', 'Đổi coin vàng sang coin xanh');
    bl.onclick = function () { openEx(0); }; bl.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEx(0); } };
    root.querySelector('#ga-grid').onclick = function (e) { var b = e.target.closest('.cd'); if (!b) return; sel = b.dataset.id || ''; sfx('tap'); render(true); };
    root.querySelector('#ga-go').onclick = act;
    root.querySelector('#ga-st').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; pvSt = b.dataset.st || 'lai';
      [].forEach.call(root.querySelectorAll('#ga-st button'), function (x) { x.classList.toggle('on', x === b); });
      preview(); sfx('tap');
    };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('on')) close(); });
  }
  function toast(t) {
    var el = document.getElementById('ga-tt'); if (!el) return; el.textContent = t; el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  function selItem() { return sel ? find(sel) : null; }
  function eqId(slot) { var s = skin()[slot]; return s ? s.id : (slot === 'hull' ? 'ga_h_goc' : ''); }
  function swatch(it) {
    if (!it) return '<i class="ga-sw no"></i>';
    return '<i class="ga-hs">' + (it.k ? '<img src="' + SHIP2 + 'th_' + it.k + '.webp" alt="">' : '<img src="' + ART + 'ufo_on.webp" alt="">') + '</i>';
  }
  function render(keepScroll) {
    var grid = document.getElementById('ga-grid'), y = grid.scrollTop;
    var e = eqId('hull'), h = '';
    ITEMS.forEach(function (it) {
      var ow = owns(it.id);
      h += '<button type="button" class="cd' + (it.id === e ? ' eq' : '') + (it.id === sel ? ' sel' : '') + '" data-id="' + it.id + '">' + swatch(it) + esc(it.name) +
        '<span class="rr' + (it.rar === 'Hiếm' ? ' h' : it.rar === 'Cao cấp' ? ' c' : it.rar === 'Huyền thoại' ? ' l' : '') + '">' + esc(it.rar) + '</span>' +
        '<span class="pr' + (ow ? ' ow' : '') + '">' + (ow ? (it.price ? 'Đã có' : 'Có sẵn') : coin() + it.price) + '</span></button>';
    });
    grid.innerHTML = h;
    if (keepScroll) grid.scrollTop = y;
    preview();
    document.getElementById('ga-bal').innerHTML = coin('1.2em') + '<span>' + fmt(bal()) + '</span><b class="plus" aria-hidden="true">+</b>';
    bar();
  }
  /* nền trong Trạm của người chơi (ảnh nền đang dùng, không có thì nền mặc định) làm nền cho tàu */
  var BG_OK = { ts_bg_dem: 1, ts_bg_cucquang: 1, ts_bg_hoanghon: 1, ts_bg_tinhvan: 1, ts_bg_daiduong: 1, ts_bg_rung: 1, ts_bg_keo: 1, ts_bg_vang: 1, ts_bg_hode: 1, ts_bg_saobang: 1, ts_bg_cyber: 1, ts_bg_trangmau: 1 };
  function bgId() { try { var d = D(), b = d && d.equipped && d.equipped.station && d.equipped.station.bg; if (typeof b === 'string' && BG_OK[b]) return b; } catch (e) {} return 'ts_bg_mac_dinh'; }
  function shipSrc(k, st) {
    if (k) return SHIP2 + k + '_' + st + '.webp';
    for (var i = 0; i < STATES.length; i++) if (STATES[i].id === st) return ART + STATES[i].old;
    return ART + 'ufo_on.webp';
  }
  /* xem thử: tàu đang chọn (chưa mua cũng xem được) ở tư thế đang chọn trên nền Trạm */
  function preview() {
    var im = document.getElementById('ga-img'), stg = document.getElementById('ga-stage'), it = selItem(), s = skin();
    var k = it ? it.k : (s.hull ? s.hull.k : '');
    var u = shipSrc(k, pvSt);
    if (im && im.getAttribute('src') !== u) im.setAttribute('src', u);
    if (stg) stg.style.setProperty('--ga-bg', 'url(' + BASE + 'assets/tram_bg/' + bgId() + '.webp)');
  }
  function preload() { var k; SHIPS.forEach(function (s) { STATES.forEach(function (x) { var i = new Image(); i.src = SHIP2 + s.k + '_' + x.id + '.webp'; }); }); }
  function bar() {
    var nm = document.getElementById('ga-nm'), go = document.getElementById('ga-go'), it = selItem(), none = sel.indexOf('none:') === 0;
    go.disabled = false; go.className = 'go';
    if (none) { var eqNow = eqId(sel.slice(5)); nm.innerHTML = esc(NONE[sel.slice(5)]) + '<small>' + (eqNow ? 'Gỡ món đang dùng' : 'Đang dùng') + '</small>'; go.textContent = eqNow ? 'Gỡ' : 'Đang dùng'; go.disabled = !eqNow; go.dataset.a = 'none'; return; }
    if (!it) { nm.innerHTML = 'Chọn một món để xem thử<small>Bấm vào thẻ bên dưới</small>'; go.textContent = 'Chọn món'; go.disabled = true; go.dataset.a = ''; return; }
    var ow = owns(it.id), on = eqId(it.slot) === it.id;
    nm.innerHTML = esc(it.name) + '<small>' + (ow ? (on ? 'Đang dùng trên tàu' : 'Đã có, chưa dùng') : 'Đang xem thử, chưa mua') + '</small>';
    if (ow) { go.textContent = on ? (it.price ? 'Gỡ' : 'Đang dùng') : 'Trang bị'; go.disabled = on && !it.price; if (on) go.classList.add('alt'); go.dataset.a = on ? 'off' : 'on'; }
    else { go.innerHTML = 'Mua ' + coin('1.1em') + it.price; go.dataset.a = 'buy'; }
  }
  function act() {
    var go = document.getElementById('ga-go'), a = go.dataset.a, it = selItem();
    if (a === 'none') { setEq(sel.slice(5), ''); sfx('tap'); render(true); return; }
    if (!it) return;
    if (a === 'on') { setEq(it.slot, it.id); sfx('coin'); toast('Đã trang bị: ' + it.name); render(true); }
    else if (a === 'off') { setEq(it.slot, ''); sfx('tap'); toast('Đã gỡ: ' + it.name); render(true); }
    else if (a === 'buy') buy(it);
  }
  /* mua một món: trừ coin xanh, thêm vào kho, trang bị luôn. Trả về { ok, why, need } để nơi gọi tự báo */
  function purchase(id) {
    var it = find(id), d = D(); if (!it || !d) return { ok: false, why: 'none' };
    if (owns(id)) return { ok: true, why: 'owned' };
    try { if (KD.isGuest && KD.isGuest()) return { ok: false, why: 'guest' }; } catch (e) {}
    var c = bal(); if (c < it.price) return { ok: false, why: 'coin', need: Math.round((it.price - c) * 10) / 10 };
    if (!spend(it.price)) return { ok: false, why: 'coin', need: it.price - c };
    d.owned_items = d.owned_items || []; if (d.owned_items.indexOf(id) < 0) d.owned_items.push(id);
    try { KD.save(); } catch (e) {}
    setEq(it.slot, id);
    /* báo máy chủ trừ coin xanh; nếu máy chủ không đồng ý thì hoàn lại trên máy */
    try { if (window.KDSync && KDSync.buyItem) KDSync.buyItem(id, function () {
      try { localStorage.setItem('kd_mg_spent', String(Math.round((num('kd_mg_spent') - it.price) * 10) / 10)); } catch (e) {}
      var dd = D(); if (dd && Array.isArray(dd.owned_items)) { var k = dd.owned_items.indexOf(id); if (k >= 0) dd.owned_items.splice(k, 1); }
      try { KD.save(); } catch (e) {}
      if (eqId(it.slot) === id) setEq(it.slot, '');
      if (root && root.classList.contains('on')) { toast('Chưa mua được, thử lại sau nhé'); render(true); }
    }); } catch (e) {}
    return { ok: true };
  }
  function buy(it) {
    var r = purchase(it.id);
    if (!r.ok) { if (r.why === 'guest') { toast('Cần tài khoản để mua đồ'); sfx('tap'); return; } sfx('tap'); openEx(Math.ceil(r.need || 0)); return; }
    sfx('coin'); toast('Đã mua và trang bị: ' + it.name); render(true);
  }
  /* bảng đổi coin vàng sang coin xanh */
  function openEx(need) {
    build(); var el = document.getElementById('ga-ex');
    if (!el) { el = document.createElement('div'); el.id = 'ga-ex'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); root.appendChild(el);
      el.onclick = function (e) {
        if (e.target.closest('[data-buy]')) { try { sfx('tap'); } catch (er) {} location.href = (/\/Test(%20| )nhanh\//i.test(location.pathname) ? '../' : '') + 'goi_thang.html?tab=coin'; return; }
        if (e.target === el) { (window.kdNudge||function(o){try{var c=o.firstElementChild;c&&c.animate&&c.animate([{translate:'0 0'},{translate:'-8px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:280,easing:'ease-out'})}catch(e){}})(el); return; }
        if (e.target.closest('[data-x]')) { el.classList.remove('on'); return; }
        var b = e.target.closest('button[data-n]'); if (!b || b.disabled) return;
        var r = exchange(+b.dataset.n);
        if (!r.ok) { toast(r.why === 'guest' ? 'Cần tài khoản để đổi coin' : 'Chưa đủ coin vàng'); sfx('tap'); return; }
        sfx('coin'); toast('Đã đổi ' + fmt(r.gold) + ' coin vàng lấy ' + fmt(r.blue) + ' coin xanh'); render(true); drawEx(el, el._need);
      }; }
    el._need = need || 0; drawEx(el, el._need); el.classList.add('on');
  }
  function drawEx(el, need) {
    var g = gold(), opts = [];
    if (need > 0) opts.push({ n: need, t: 'Đủ mua món đang chọn' });
    [10, 50, 100, 500].forEach(function (n) { if (!(need > 0 && n === need)) opts.push({ n: n, t: '' }); });
    var h = '<div class="ex-b"><h3>Đổi coin vàng sang coin xanh</h3><p class="ex-r">' + RATE + ' coin vàng = 1 coin xanh. Chỉ đổi một chiều.</p>' +
      '<div class="ex-bal"><span>Vàng <b>' + fmt(g) + '</b></span><span>Xanh <b>' + fmt(bal()) + '</b></span></div><div class="ex-o">';
    opts.forEach(function (o) {
      var c = o.n * RATE; h += '<button type="button" data-n="' + o.n + '"' + (g < c ? ' disabled' : '') + '><b>+' + fmt(o.n) + ' xanh</b><span>' + (o.t ? o.t + ' · ' : '') + fmt(c) + ' vàng</span></button>';
    });
    h += '</div>' + '<button type="button" class="ex-buy" data-buy="1">Mua coin vàng</button><button type="button" class="ex-x" data-x="1">Xong</button></div>';
    el.innerHTML = h;
  }
  function open(sec, id) { build(); sel = id && find(id) ? id : eqId('hull'); pvSt = 'lai'; [].forEach.call(root.querySelectorAll('#ga-st button'), function (x) { x.classList.toggle('on', x.dataset.st === 'lai'); }); root.classList.add('on'); render(); preload(); sfx('tap'); try { root.querySelector('#ga-x').focus(); } catch (e) {} }
  function close() { if (!root) return; root.classList.remove('on'); changed(); }

  /* dùng cho tab Phi thuyền trong Cửa hàng */
  function previewHtml(px) { return '<span class="ga-pvw ga-r" style="--s:' + px + 'px;width:' + px + 'px;height:' + px + 'px"><span class="ga-fl"><img src="' + ART + 'ufo_on.webp" alt=""></span></span>'; }
  window.KDGarage = {
    open: open, close: close, skin: skin, owns: owns, layers: layers, ITEMS: ITEMS, SECS: SECS, SHIPS: SHIPS, purchase: purchase, swatch: swatch,
    equip: function (id) { var it = find(id); if (it && owns(id)) setEq(it.slot, id); }, eqId: eqId, previewHtml: previewHtml, coinHtml: coin,
    shipSrc: function (st) { var s = skin(); return shipSrc(s.hull ? s.hull.k : '', st || 'lai'); },
    css: function () { ui(); css(); },
    onChange: function (f) { onChg.push(f); }, isOpen: function () { return !!root && root.classList.contains('on'); }
  };
})();
