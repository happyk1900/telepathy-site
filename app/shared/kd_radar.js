/* ===== kd_radar.js: Radar Vũ Trụ, BẢN GIAO DIỆN THỬ NGHIỆM =====
   Chỉ để thử hiệu ứng nhìn và thao tác. Dùng dữ liệu mô phỏng ngay trên máy:
   KHÔNG đọc vị trí, KHÔNG gọi mạng, KHÔNG lưu gì. Màn hình luôn ghi rõ "Mô phỏng" để không ai hiểu nhầm là người thật.
   Muốn tắt hẳn trước khi phát hành: đặt DEMO = false (nút vào Radar sẽ chỉ hiện khi đạt Mushin, và vẫn cần có máy chủ thật).
   Cần nạp sau shared/kd_icons.js, shared/kdrive_mascots.js và shared/kd_radar_items.js (gói lời chào, khung, hiệu ứng, danh hiệu). */
(function () {
  'use strict';
  if (window.KDRadar) return;
  var DEMO = window.KD_RADAR_DEMO !== false;   /* cờ thật nằm ở shared/kd_radar_chip.js */
  /* trên web (Chrome điện thoại) 1vh tính theo màn hình đã thu thanh địa chỉ, nên thanh nút dưới bị đẩy xuống: dùng chiều cao nhìn thấy thật, --kdh = 1% chiều cao đó */
  function fitVh() { try { document.documentElement.style.setProperty('--kdh', ((window.visualViewport && visualViewport.height) || window.innerHeight) / 100 + 'px'); } catch (e) {} }
  fitVh(); window.addEventListener('resize', fitVh); window.addEventListener('orientationchange', fitVh);
  try { if (window.visualViewport) visualViewport.addEventListener('resize', fitVh); } catch (e) {}
  /* Màn thấp (Chrome điện thoại có thanh địa chỉ): nếu nội dung cao hơn khung thì dock bị cắt dưới đáy. Đo phần thừa rồi thu nhỏ vòng Radar đúng bằng phần đó. */
  function fitStage() {
    try {
      var r = document.getElementById('kdr'); if (!r || !r.classList.contains('on')) return;
      var st = r.querySelector('.kdr-stage'), dk = r.querySelector('.kdr-dock'); if (!st || !dk) return;
      r.style.removeProperty('--kds');
      var cs = getComputedStyle(r), pb = parseFloat(cs.paddingBottom) || 0;
      var over = dk.getBoundingClientRect().bottom + pb - r.getBoundingClientRect().bottom;
      if (over > 1) { var w = st.getBoundingClientRect().width; r.style.setProperty('--kds', Math.max(190, Math.floor(w - over)) + 'px'); }
    } catch (e) {}
  }
  window.addEventListener('resize', fitStage); window.addEventListener('orientationchange', fitStage);
  try { if (window.visualViewport) visualViewport.addEventListener('resize', fitStage); } catch (e) {}
  setInterval(fitStage, 1200);   /* dòng chữ và nút phía dưới đổi cao theo lúc */

  var RINGS = [
    { k: 'near', label: 'Trong 10 km', km: 10, f: 0.28 },
    { k: 'area', label: 'Trong 20 km', km: 20, f: 0.52 },
    { k: 'city', label: 'Trong 30 km', km: 30, f: 0.74 }
  ];
  var ANIMAL = { pig: 'Heo', cat_mecha: 'Mèo', fox_quantum: 'Cáo', lion_zen: 'Sư Tử', dragon_gold: 'Rồng', kuro: 'Chó', hac_long: 'Hắc Long Thần', kairos: 'Lữ Khách', lumina: 'Phi Công', aether: 'Tinh Linh' };
  var ADJ = ['Sương Mai', 'Đêm Trăng', 'Lặng Gió', 'Ánh Lam', 'Mây Bạc', 'Sao Băng', 'Lửa Nhỏ', 'Triều Êm', 'Hoàng Hôn', 'Nắng Sớm', 'Tuyết Mỏng', 'Đom Đóm'];
  var FALLBACK = ['Nhớ uống đủ nước nhé!', 'Hôm nay đi đủ bước chưa?', 'Cùng nhau tập hôm nay nhé!', 'Ngủ sớm nhé, đừng lướt nữa!'];
  var FRAMES = ['', '', 'kdf-gold', 'kdf-violet', 'kdf-neon'], TITLES = ['', 'Giữ Nhịp', 'Kiên Định', 'Kỷ Luật Thép', 'Khởi Động'];
  var SEXN = { m: 'Nam', f: 'Nữ' };
  function RI() { return window.KD_RADAR_ITEMS || null; }
  function me() { var u = (window.KD && KD.data) || {}; return { owned: u.owned_items || [], eq: u.equipped || {}, mascot: u.active_mascot || 'pig', sex: (function () { try { var v = localStorage.getItem('kdrive_core_sex'); return v === 'male' ? 'm' : (v === 'female' ? 'f' : ''); } catch (e) { return ''; } })() }; }
  /* các câu dùng được với một người: gói miễn phí + gói đã mua + gói Tri kỷ nếu đủ ngày bên nhau */
  function poolFor(p) { var r = RI(); if (!r) return FALLBACK.slice(); var out = r.pool(me().owned, p ? p.bond : 0, new Date().getHours()); return out.length ? out : FALLBACK.slice(); }
  var DAILY = 3, BOND_NEED = 7;
  var DEMO_OFF = [['Sư Tử Sao Băng', 'lion_zen', 12, 'f', 'kdf-violet', 'Kiên Định', 9], ['Mèo Đêm Trăng', 'cat_mecha', 4, 'm', '', 'Khởi Động', 3]];   /* hai đồng đội mô phỏng đang ngoài radar, để danh sách không trống */

  var root, people = [], cur = -1, hidden = false, built = false, tmrs = [], listOpen = false, showSex = false, rankOpen = false, rankScope = 'all', rankSpan = 'days', board = [], MYSTREAK = 0, MYBEST = 0, MYMODE = 'A';

  function $(id) { return document.getElementById(id); }
  /* Radar Thần Giới: người đã vào Thế Giới Thần Linh (ngày 99) chỉ thấy Thần Linh, người thường chỉ thấy người thường. Chưa có máy chủ nên người chơi khác là dữ liệu mô phỏng. */
  function realm() { if (window.KD_FILM === 'god') return true; try { return !!(window.KD && KD.data && (KD.data.god_realm === 1 || (KD.data.owned_mascots || []).indexOf('hac_long') >= 0)); } catch (e) { return false; } }   /* có Hắc Long Thần (mốc 79 ngày) là mở Radar Thần Linh */
  /* đã mở Thế Giới Thần Linh thì chọn được Radar Thần Giới hoặc Radar Vũ Trụ; chưa mở thì chỉ có Vũ Trụ */
  /* đã có Hắc Long Thần (hoặc lên Thần Giới): Radar Vũ Trụ nhìn rộng gấp đôi, thêm vành ngoài và nhiều tín hiệu hơn */
  function wide() { try { return !isGod() && !!(window.KD && KD.data && (KD.data.god_realm === 1 || (KD.data.owned_mascots || []).indexOf('hac_long') >= 0)); } catch (e) { return false; } }
  function isGod() { if (window.KD_FILM) return window.KD_FILM === 'god'; return false; /* Đấu Trường thay nút Thần Linh: chế độ Thần Giới tạm tắt, mã giữ nguyên bên dưới */ try { var v = localStorage.getItem('kd_radar_view'); return realm() && (v === 'god' || (v !== 'normal' && !!(window.KD && KD.data && KD.data.god_realm === 1))); } catch (e) { return false; } }   /* mới có Hắc Long Thần (79 ngày) thì mở đầu ở Vũ Trụ; vào Thế Giới Thần Linh (99 ngày) thì mở đầu ở Thần Linh */
  /* Thần linh mốc 99 ngày: Vua Bạch Kim Long Thần và 3 Hộ Vệ là 3 nhân vật gói thành viên (Tầm Long, Thủ Hộ, Long Vương) */
  var GF = { tam_long: { t: 't2', n: 'TẦM LONG XANH' }, thu_ho: { t: 't3', n: 'THỦ HỘ TÍM ĐỎ' }, long_vuong: { t: 't4', n: 'LONG VƯƠNG VÀNG' } };
  function avOf(p, big) { try { if (p.real && p.dot && (p.dot.hat || p.dot.sticker || p.dot.glass || p.dot.aura)) return wornMascot({ mascot: p.id, hat: p.dot.hat, sticker: p.dot.sticker, glass: p.dot.glass, aura: p.dot.aura });  if (p.god && p.form === 'bach_long' && window.KDWorldArt && KDWorldArt.bachPortrait) return KDWorldArt.bachPortrait(); if (p.god && GF[p.form] && window.KDTierArt) return KDTierArt.icon(GF[p.form].t); if (big && p.id === 'hac_long' && window.KDWorldArt && KDWorldArt.dragonPortrait) return KDWorldArt.dragonPortrait(); } catch (e) {} return mascot(p.id, p.lv); }
  function godc(p) { return (p && p.god) ? (p.form === 'bach_long' ? ' kdr-king' : ' kdr-guard gd-' + p.form) : ''; }
  function realmize(list) {
    var g = isGod(), kingDone = false, fs = ['tam_long', 'thu_ho', 'long_vuong'], myWhite = false;
    try { myWhite = window.KD && KD.data && (KD.data.god_forms || []).indexOf('bach_long') >= 0; } catch (e) {}
    function setForm(p, fm) { p.form = fm; p.pcard = fm === 'bach_long' ? 'kdp-godK' : 'kdp-godG gf-' + fm; p.title = fm === 'bach_long' ? 'PHONG THẦN HOÀNG ĐẾ' : GF[fm].n; }
    list.forEach(function (p) {
      if (g) { p.god = true; p.all = Math.max(99, p.all || 0) + Math.floor(Math.random() * 20); p.streak = Math.max(p.streak || 0, 5);
        if (!kingDone && (Math.random() < 0.18 || (list.indexOf(p) === list.length - 1 && myWhite))) { kingDone = true; setForm(p, 'bach_long'); p.cur = 99 + Math.floor(Math.random() * 10); p.mode = 'A'; } else setForm(p, fs[Math.floor(Math.random() * 3)]); }
      else { p.god = false; p.form = ''; if ((p.all || 0) > 98) p.all = 98; }
    });
    if (g) { var base = list.filter(function (p) { return !p.off; }).slice(), k, c; for (k = 0; k < 16 && base.length; k++) { c = Object.assign({}, base[k % base.length], { ang: Math.random() * 360, nick: (base[k % base.length].nick || 'Bạn') + ' ' + (k + 2), linked: false, far: true, log: [], gone: false }); setForm(c, fs[Math.floor(Math.random() * 3)]); list.push(c); } list.forEach(function (p) { if (p.off) return; p.gf = p.far ? 0.5 + Math.random() * 0.46 : 0.12 + Math.random() * 0.42; }); }
    return list;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sfx(n, arg) { try { if (window.KDSfx) KDSfx.play(n, arg); } catch (e) {} }
  function ico(n) { return window.KDIcons ? KDIcons.svg(n) : ''; }
  function mascot(id, lv, o) { try { return window.kdMascot ? kdMascot(id, lv, o) : ''; } catch (e) { return ''; } }
  /* Mã Tần Số: mã cố định của mỗi người chơi, dạng #KD-8821 (bản thử nghiệm: sinh ngẫu nhiên, không trùng nhau) */
  function newCode(used) { var c; do { c = 'KD-' + (1000 + Math.floor(Math.random() * 9000)); } while (used[c]); used[c] = 1; return c; }
  function sexSvg(s) { return s === 'f'
    ? '<svg viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="4.4" r="3"/><path d="M6 7.4v3.6M4.2 9.4h3.6"/></svg>'
    : '<svg viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="4.8" cy="7.2" r="3"/><path d="M7 5 10.2 1.8M7.4 1.8h2.8v2.8"/></svg>'; }
  /* Dấu độ tin cậy: vòng đặc xanh = "Máy đo" (số liệu từ thiết bị), vòng rỗng = "Tự ghi" (có nhập tay). Chỉ để phân biệt, ai cũng chơi Radar như nhau; chỉ "Máy đo" mới vào bảng xếp hạng. */
  var MYVER = true;
  /* Màu và chữ cái từng chế độ thiết bị: A xanh lá, B xanh dương, C hổ phách, D tím. Luôn kèm chữ để người khó phân biệt màu vẫn đọc được. */
  var MODE = { A: ['#34d399', 'Đủ đồ'], B: ['#4aa3ff', 'Chỉ có đồng hồ'], C: ['#f6ad3b', 'Chỉ có cân'], D: ['#a99bd6', 'Chưa có thiết bị'] };
  function modeOf(p) { return p && MODE[p.mode] ? p.mode : (p && p.ver === false ? 'C' : 'A'); }
  /* vương miện vàng cạnh tên thành viên có gói đang hoạt động. Bản mô phỏng: một số bạn trong Radar được gắn ngẫu nhiên theo mã nhân vật. */
  /* mốc 99: hào quang tiến hóa của Hắc Long Thần theo hạng (A = hoàng kim, B = bạch kim) */
  /* dấu ấn và giáp phần thưởng Điện: mốc 39 Dấu Ấn Vảy Lam Ngọc, mốc 79 Giáp Hư Không (chỉ trên avatar của chính mình) */
  /* món nhỏ (chồi non, sao lấp lánh...) của người khác: vẽ cạnh avatar trên chấm Radar và trong thẻ */
  /* đồ Tri kỷ đang đeo (lưng, đầu, tay, quỹ đạo) vẽ quanh khung linh vật: b = lớp sau, f = lớp trước */
  function TW(p, mode) { try { var t = p && p.real && p.dot && p.dot.tkw; return (t && window.KDTriKy && KDTriKy.wear) ? KDTriKy.wear(t, mode) : { b: '', f: '' }; } catch (e) { return { b: '', f: '' }; } }
  function miniOf(p) { try { var id = p && p.real && p.dot && p.dot.mini, r = RI(), it = id && r && r.find(id); return (it && it.cls) ? '<i class="kdr-mini ' + it.cls + '"><b></b><b></b><b></b></i>' : ''; } catch (e) { return ''; } }
  function fxOf(p, sm) { try { var id = p && p.real && p.dot && p.dot.fx, r = RI(); return (id && r && r.fxHtml) ? r.fxHtml(id, sm) : ''; } catch (e) { return ''; } }
  function perksMe() { try { var o = ((window.KD && KD.data) || {}).owned_items || [], h = ''; if (o.indexOf('ti_79') >= 0) h += '<i class="kdr-arm"></i>'; if (o.indexOf('ti_39') >= 0) h += '<i class="kdr-mark"></i>'; var e = (((window.KD && KD.data) || {}).equipped || {}).mini, r = RI(); if (e && o.indexOf(e) >= 0 && r) { var mi = r.find(e); if (mi && mi.cls) h += '<i class="kdr-mini ' + mi.cls + '"><b></b><b></b><b></b></i>'; } var ef = (((window.KD && KD.data) || {}).equipped || {}).fx; if (ef && o.indexOf(ef) >= 0 && r && r.fxHtml) h += r.fxHtml(ef, true); return h; } catch (e) { return ''; } }
  function auraMe(id) { try { if (id !== 'hac_long') return ''; var t = window.kdCharTier ? window.kdCharTier('hac_long') : ''; return t === 'quant' ? ' hlg' : t === 'gold' ? ' hlo' : t === 'plat' ? ' hlp' : ' hlb'; } catch (e) { return ''; } }
  function hl1(id) { try { return (id === 'hac_long' && window.KD && KD.data && KD.data.hl_src === 'dien') ? ' hl1' : ''; } catch (e) { return ''; } }
  function hlc(id, fr) { return (id === 'hac_long' || fr === 'kdf-void' || fr === 'kdf-myth') ? ' hlf' : ''; }
  function crownEl() { var e = document.createElement('span'); e.className = 'kdr-crown'; e.setAttribute('aria-label', 'Thành viên'); e.innerHTML = '<svg viewBox="0 0 24 24" width="11" height="11" fill="#ffd54a" stroke="#8a5a12" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>'; return e; }
  function myVip() { try { var t = window.KD && KD.tier && KD.tier(); return !!(t && t.active && t.id !== 't0'); } catch (e) { return false; } }
  function isVip(p) { if (p && p.me) return myVip(); var h = 0, k = (p && (p.nick || '')) + ''; for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return h % 4 === 0; }
  function mBadge(k) { var m = MODE[k] || MODE.A; return '<span class="kdr-vb mode" style="background:' + m[0] + '" role="img" aria-label="Chế độ ' + k + ': ' + m[1] + '">' + k + '</span>'; }
  function mTag(k) { var m = MODE[k] || MODE.A; return '<span class="kdr-vt mode" style="background:' + m[0] + '">' + k + ' · ' + m[1] + '</span>'; }
  function vBadge(v) { return '<span class="kdr-vb ' + (v ? 'dev' : 'self') + '" role="img" aria-label="' + (v ? 'Máy đo' : 'Tự ghi') + '"></span>'; }
  function vTag(v) { return '<span class="kdr-vt ' + (v ? 'dev' : 'self') + '">' + (v ? 'Máy đo' : 'Tự ghi') + '</span>'; }
  function sexBadge(s) { return s ? '<span class="kdr-sxb ' + s + '" role="img" aria-label="' + SEXN[s] + '">' + sexSvg(s) + '</span>' : ''; }
  function later(fn, ms) { var t = setTimeout(fn, ms); tmrs.push(t); return t; }
  function clearTimers() { tmrs.forEach(clearTimeout); tmrs = []; }

  var CSS = '' +
    '.kdr{position:fixed;inset:0;z-index:9000;display:none;flex-direction:column;align-items:center;color:#fff;font-family:"Be Vietnam Pro",system-ui,sans-serif;' +
    'background:radial-gradient(ellipse at 50% 38%,#2b2063 0%,#171039 55%,#0a0822 100%);overflow:hidden;' +
    'padding:max(14px,env(safe-area-inset-top)) 16px max(14px,env(safe-area-inset-bottom))}' +
    '.kdr.on{display:flex;animation:kdrIn .45s ease}' +
    '@keyframes kdrIn{from{opacity:0}to{opacity:1}}' +
    '.kdr:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.7;background-image:' +
    'radial-gradient(1.2px 1.2px at 12% 18%,#fff,transparent),radial-gradient(1px 1px at 78% 12%,#fff,transparent),radial-gradient(1.4px 1.4px at 88% 44%,#cfc2ff,transparent),' +
    'radial-gradient(1px 1px at 22% 62%,#fff,transparent),radial-gradient(1.2px 1.2px at 6% 86%,#cfc2ff,transparent),radial-gradient(1px 1px at 64% 90%,#fff,transparent),radial-gradient(1px 1px at 46% 8%,#fff,transparent)}' +
    /* ===== Radar Thần Giới: nền Obsidian #06070B, viền bạch kim #E5E9F0, sóng xung lượng tử tỏa từ tâm; Hộ Vệ chấm tím thạch anh #7B5EA7, Vua chấm trắng #FFF + hào quang kép vàng #F3E5AB ===== */
    '.kdr.god{background:radial-gradient(ellipse at 50% 40%,#10121c 0%,#06070B 62%,#030409 100%)}' +
    '.kdr.god:before{opacity:.55}' +
    '.kdr.god .kdr-title{color:#E5E9F0;letter-spacing:.04em}' +
    '.kdr.god .kdr-x,.kdr.god .kdr-team{border-color:rgba(229,233,240,.5);background:rgba(229,233,240,.08)}' +
    '.kdr.god .kdr-ring{border-color:rgba(229,233,240,.3);box-shadow:inset 0 0 22px rgba(229,233,240,.05)}' +
    '.kdr.god .kdr-ring i{color:rgba(229,233,240,.8)}' +
    '.kdr.god .kdr-stage{box-shadow:0 0 0 1.5px rgba(229,233,240,.55),0 0 38px rgba(229,233,240,.12);border-radius:50%}' +
    '.kdr.god .kdr-av{width:15px;height:15px;border-width:1px}' +
    '.kdr.god .kdr-nm,.kdr.god .kdr-sxb,.kdr.god .kdr-vb{display:none}' +
    '.kdr.god .kdr-dot-in{gap:0}' +
    '.kdr.god .kdr-king .kdr-av{width:21px;height:21px}' +
    '.kdr.god .kdr-ring{opacity:.45}' +
    '.kdr.god .kdr-stage:before{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none;background:repeating-radial-gradient(circle,transparent 0 11.5%,rgba(229,233,240,.12) 11.5% 12%);z-index:1}' +
    'html[data-kw] .kdr.god .kdr-sweep[class="kdr-sweep"]{background:none!important}' +
    '.kdr.god .kdr-avw.hlf::before,.kdr.god .kdr-avw.hlf::after{display:none}' +
    '.kdr.god .kdr-sweep{background:none;animation:none}' +
    '.kdr.god .kdr-sweep:before,.kdr.god .kdr-sweep:after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid rgba(229,233,240,.55);box-shadow:0 0 18px rgba(229,233,240,.35);opacity:0;transform:scale(.08);animation:kdrRip 4.2s cubic-bezier(.2,.6,.3,1) infinite}' +
    '.kdr.god .kdr-sweep:after{animation-delay:2.1s;border-color:rgba(243,229,171,.55);box-shadow:0 0 18px rgba(243,229,171,.3)}' +
    '@keyframes kdrRip{0%{opacity:.9;transform:scale(.08)}100%{opacity:0;transform:scale(1)}}' +
    '.kdr.god .kdr-core{background:radial-gradient(circle at 36% 30%,#fff 0%,#f6efd2 48%,#F3E5AB 100%);box-shadow:0 0 28px 6px rgba(243,229,171,.5),0 0 70px 14px rgba(229,233,240,.22)}' +
    '.kdr.god .kdr-guard .kdr-av{box-shadow:0 0 0 2px #7B5EA7,0 0 14px 3px rgba(123,94,167,.75)}' +
    '.kdr.god .kdr-king .kdr-av{box-shadow:0 0 0 2px #FFFFFF,0 0 0 5px rgba(243,229,171,.95),0 0 0 8px rgba(243,229,171,.38),0 0 22px 8px rgba(255,255,255,.7)}' +
    '.kdr.god .kdr-king:after{content:"";position:absolute;left:50%;top:50%;width:150%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(circle,rgba(255,255,255,.28),rgba(243,229,171,.12) 45%,transparent 70%);pointer-events:none;z-index:-1}' +
    '.kdr-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
    '.kdr-vs{flex:1;display:flex;justify-content:center;gap:6px;margin:0 auto;max-width:280px}' +
    '.kdr-vsb{flex:0 1 118px;min-width:0;height:39px;padding:0 6px 2px;border:0;background:url(assets/ui/radar_pill_off.webp) center/100% 100% no-repeat;color:#e4defc;font:800 13px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;white-space:nowrap;transition:transform .12s,filter .2s;-webkit-tap-highlight-color:transparent}' +
    '.kdr-vsb:active{transform:scale(.95)}' +
    '.kdr-vsb.on{background-image:url(assets/ui/radar_pill_on.webp);color:#3a2300}.kdr-vsb.lk{opacity:.5}' +
    '.kdr-vsb.kdr-arena{position:relative;flex:0 0 142px;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:0 26px 2px 8px;overflow:hidden;border-radius:999px;background:linear-gradient(120deg,#ff5a36 0%,#ffb02e 52%,#ff3d7f 100%)!important;color:#2b0c00!important;text-shadow:0 1px 0 rgba(255,255,255,.45)!important;box-shadow:0 0 0 1.5px #fff0b8,0 0 16px 3px rgba(255,150,40,.7),0 4px 10px rgba(0,0,0,.35);animation:kdrArPulse 2.2s ease-in-out infinite}' +
    '.kdr-vsb.kdr-arena:after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:34%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);transform:skewX(-18deg);animation:kdrArShine 2.8s ease-in-out infinite;pointer-events:none}' +
    '.kdr-vsb.kdr-arena .kdr-ar-ic{width:17px;height:17px;flex:none}.kdr-vsb.kdr-arena span{position:relative;white-space:nowrap}' +
    '.kdr-ar-new{position:absolute;top:3px;right:5px;padding:1px 4px;border-radius:6px;background:#2b0c00;color:#ffe48a;font:900 7.5px/1.2 "Be Vietnam Pro",system-ui,sans-serif;font-style:normal;letter-spacing:.3px;text-shadow:none}' +
    '.kdr-vs .kdr-vsb:not(.kdr-arena){flex:0 1 100px}' +
    '@keyframes kdrArPulse{0%,100%{box-shadow:0 0 0 1.5px #fff0b8,0 0 12px 2px rgba(255,150,40,.55),0 4px 10px rgba(0,0,0,.35)}50%{box-shadow:0 0 0 1.5px #fff6d6,0 0 22px 6px rgba(255,170,50,.9),0 4px 10px rgba(0,0,0,.35)}}' +
    '@keyframes kdrArShine{0%,55%{left:-40%}100%{left:130%}}' +
    '@media(prefers-reduced-motion:reduce){.kdr-vsb.kdr-arena,.kdr-vsb.kdr-arena:after{animation:none}}' +
    '.kdr.god .kdr-vsb.on{filter:grayscale(1) brightness(1.12);color:#10121c}' +
    '.kdr-top{padding-right:40px;box-sizing:border-box}' +
    '.kdr .kdr-stage{width:min(94vw,calc(var(--kdh,1vh)*58),430px,var(--kds,999px));margin:auto}.kdr .kdr-dock{margin-top:0;z-index:3}.kdr-nm{display:none}' +
    '.kdr-ping{position:absolute;left:50%;top:50%;width:100%;height:100%;border-radius:50%;border:2px solid rgba(255,225,140,.85);box-shadow:0 0 22px rgba(255,200,70,.5);transform:translate(-50%,-50%) scale(.05);opacity:0;pointer-events:none;z-index:4}' +
    '.kdr-ping.go{animation:kdrPing .9s ease-out}@keyframes kdrPing{0%{opacity:.95;transform:translate(-50%,-50%) scale(.05)}100%{opacity:0;transform:translate(-50%,-50%) scale(1)}}' +
    '.kdr-dock{position:relative;z-index:1;margin-top:auto;width:100%;max-width:400px;display:flex;justify-content:space-around;align-items:flex-end;padding:26px 6px 8px;border-radius:30px 30px 18px 18px;background:linear-gradient(180deg,rgba(40,30,100,.78),rgba(18,12,52,.92));border:1px solid rgba(190,170,255,.35);box-shadow:0 -6px 28px rgba(120,90,255,.18),inset 0 1px 0 rgba(255,255,255,.12)}' +
    '.kdr-db{position:relative;width:64px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:0;border:0;background:transparent;color:#fff;font:700 11px/1.1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;--kdi-a:#ffd54a;-webkit-tap-highlight-color:transparent}' +
    '.kdr-db .kdr-ic{width:58px;height:58px;display:block;pointer-events:none;-webkit-user-drag:none;transition:transform .12s,filter .2s}' +
    '.kdr-db:active .kdr-ic{transform:scale(.92)}' +
    '.kdr-db.main{margin-top:-36px;width:86px}.kdr-db.main .kdr-ic{width:86px;height:86px;filter:drop-shadow(0 0 14px rgba(255,200,70,.5))}' +
    '.kdr-db.main.cool{opacity:.55}.kdr-db.on .kdr-ic{filter:brightness(1.2) drop-shadow(0 0 8px rgba(255,213,74,.6))}' +
    '.kdr-lk{opacity:.5}.kdr-lk:after{content:"";position:absolute;right:3px;top:0;width:20px;height:20px;border-radius:50%;background:#2a2150 url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23ffd54a%27 stroke-width=%273%27 stroke-linecap=%27round%27%3E%3Crect x=%275%27 y=%2711%27 width=%2714%27 height=%2710%27 rx=%272%27/%3E%3Cpath d=%27M8 11V8a4 4 0 0 1 8 0v3%27/%3E%3C/svg%3E") center/10px no-repeat}.kdr-vsb.kdr-lk:after{display:none}' +
    '.kdr-db b{position:absolute;right:2px;top:-2px;min-width:18px;height:18px;padding:0 4px;border-radius:999px;background:#ffd54a;color:#2a2150;font:800 10.5px/18px "Be Vietnam Pro",system-ui,sans-serif;text-align:center;box-sizing:border-box}.kdr-db b:empty{display:none}' +
    '.kdr.god .kdr-dock{border-color:rgba(229,233,240,.4)}' +
    '.kdr-ship{display:flex;justify-content:center;gap:10px;margin:8px 0 14px}' +
    '.kdr-seat{width:38px;height:38px;border-radius:50%;border:2px dashed rgba(91,63,192,.4);background:rgba(91,63,192,.06)}.kdr-seat.on{border:2px solid #ffb82e;background:radial-gradient(circle,#fff3c4,#ffc94d);box-shadow:0 0 14px rgba(255,184,46,.7)}' +
    '.kdr-sw{flex:none;height:30px;padding:0 11px;border-radius:999px;border:1px solid rgba(229,233,240,.55);background:rgba(229,233,240,.1);color:#fff;font:700 11px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
    '.kdr.wide .kdr-stage:before{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none;background:repeating-radial-gradient(circle,transparent 0 41%,rgba(190,170,255,.14) 41% 41.6%);z-index:1}' +
    '.kdr.wide .kdr-dot.far .kdr-av,.kdr.wide .kdr-dot[data-far="1"] .kdr-av{width:26px;height:26px}' +
    '.kdr.wide .kdr-dot[data-far="1"] .kdr-nm,.kdr.wide .kdr-dot[data-far="1"] .kdr-sxb,.kdr.wide .kdr-dot[data-far="1"] .kdr-vb{display:none}' +
    '.kdr-top{position:relative;z-index:3;width:100%;max-width:420px;display:flex;align-items:center;gap:10px;min-height:44px}' +
    '.kdr-x{width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font-size:19px;display:grid;place-items:center;cursor:pointer;padding:0}' +
    '.kdr-title{font-weight:700;font-size:15px;line-height:1.15;letter-spacing:.01em;flex:1}' +
    '.kdr-team{position:relative;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font-size:21px;display:grid;place-items:center;cursor:pointer;padding:0;--kdi-a:#ffd54a}' +
    '.kdr-team b{position:absolute;right:-3px;top:-3px;min-width:18px;height:18px;padding:0 4px;border-radius:999px;background:#ffd54a;color:#2a2150;font:800 10.5px/18px "Be Vietnam Pro",system-ui,sans-serif;text-align:center;box-sizing:border-box}' +
    '.kdr-team b:empty{display:none}' +
    '.kdr-demo{font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;padding:4px 10px;border-radius:999px;background:rgba(255,213,74,.16);border:1px solid rgba(255,213,74,.6);color:#ffe6a8}' +
    '.kdr-stage{position:relative;width:min(92vw,calc(var(--kdh,1vh)*52),400px,var(--kds,999px));aspect-ratio:1;margin:10px auto 0;flex:none}' +
    '.kdw-clip{position:absolute;inset:0;border-radius:50%;overflow:hidden;pointer-events:none;z-index:3}' +
    '.kdr-ring{position:absolute;left:50%;top:50%;border-radius:50%;border:1px solid rgba(190,170,255,.32);transform:translate(-50%,-50%);box-shadow:inset 0 0 22px rgba(150,120,255,.07)}' +
    '.kdr-ring i{position:absolute;left:50%;top:0;transform:translate(-50%,-50%);font:600 9.5px/1 "Be Vietnam Pro",system-ui,sans-serif;font-style:normal;letter-spacing:.03em;color:rgba(222,212,255,.72);background:#171039;padding:2px 7px;border-radius:999px;white-space:nowrap}' +
    '.kdr-sweep{position:absolute;inset:0;border-radius:50%;pointer-events:none;' +
    'background:conic-gradient(from 0deg,rgba(170,140,255,0) 0deg,rgba(170,140,255,0) 250deg,rgba(185,160,255,.10) 310deg,rgba(214,196,255,.46) 359deg,rgba(255,255,255,.0) 360deg);animation:kdrSpin 6s linear infinite}' +
    '@keyframes kdrSpin{to{transform:rotate(360deg)}}' +
    '.kdr-core{position:absolute;left:50%;top:50%;width:19%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);' +
    'background:radial-gradient(circle at 34% 30%,#fffaf0 0%,#ffe2ae 46%,#f4a97c 100%);box-shadow:0 0 28px 6px rgba(255,214,150,.5),0 0 70px 14px rgba(190,150,255,.28);animation:kdrBreath 3.6s ease-in-out infinite}' +
    '@keyframes kdrBreath{50%{transform:translate(-50%,-50%) scale(1.07);box-shadow:0 0 36px 9px rgba(255,214,150,.6),0 0 84px 18px rgba(190,150,255,.34)}}' +
    '.kdr-dot{position:absolute;transform:translate(-50%,-50%);background:none;border:0;padding:0;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;animation:kdrPop .5s ease both}' +
    '@keyframes kdrPop{from{opacity:0;transform:translate(-50%,-50%) scale(.4)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}' +
    '.kdr-dot-in{display:flex;flex-direction:column;align-items:center;gap:2px;animation:kdrBlip 6s linear infinite;animation-delay:var(--d,0s)}' +
    '@keyframes kdrBlip{0%{opacity:1;filter:brightness(1.5) drop-shadow(0 0 10px rgba(255,230,168,.95))}12%{opacity:.96;filter:brightness(1.1) drop-shadow(0 0 6px rgba(255,230,168,.5))}100%{opacity:.66;filter:none}}' +
    '.kdr-av{width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.2);border:1.5px solid rgba(255,255,255,.7);box-shadow:0 4px 12px rgba(0,0,0,.35);overflow:hidden}' +
    '.kdr-av svg{width:100%;height:100%;display:block}' +
    '.kdr-avw.hlf{isolation:isolate}.kdr-avw.hlf::before,.kdr-avw.hlf::after{content:"";position:absolute;border-radius:50%;z-index:-1;pointer-events:none}' +
    '.kdr-avw.hlf::before{inset:-17px;background:repeating-conic-gradient(from 0deg,#A855F7 0 6deg,rgba(255,255,255,.95) 6deg 7.5deg,transparent 7.5deg 22deg);-webkit-mask:radial-gradient(circle,transparent 44%,#000 53%,rgba(0,0,0,.35) 70%,transparent 96%);mask:radial-gradient(circle,transparent 44%,#000 53%,rgba(0,0,0,.35) 70%,transparent 96%);animation:kdrFlSpin 7s linear infinite,kdrFlick .32s ease-in-out infinite alternate}' +
    '.kdr-avw.hlf::after{inset:-15px;background:repeating-conic-gradient(from 10deg,#06B6D4 0 6deg,#ffe08a 6deg 8deg,transparent 8deg 24deg);-webkit-mask:radial-gradient(circle,transparent 46%,#000 55%,rgba(0,0,0,.3) 68%,transparent 94%);mask:radial-gradient(circle,transparent 46%,#000 55%,rgba(0,0,0,.3) 68%,transparent 94%);animation:kdrFlSpin 4.5s linear infinite reverse,kdrFlick .4s ease-in-out infinite alternate-reverse}' +
    '.kdr-avw.hlf>.kdr-av{border-color:#e9d5ff;box-shadow:0 0 14px 3px #A855F7,inset 0 0 8px rgba(6,182,212,.6)}' +
    '.kdr-avw.hlg::before{background:repeating-conic-gradient(from 0deg,#f5c542 0 6deg,#fff7d1 6deg 7.5deg,transparent 7.5deg 22deg)}.kdr-avw.hlg::after{background:repeating-conic-gradient(from 10deg,#A855F7 0 6deg,#ffe08a 6deg 8deg,transparent 8deg 24deg)}' +
    '.kdr-avw.hlp::before{background:repeating-conic-gradient(from 0deg,#e8eefc 0 6deg,#fff 6deg 7.5deg,transparent 7.5deg 22deg)}.kdr-avw.hlp::after{background:repeating-conic-gradient(from 10deg,#b9c8ff 0 6deg,#fff 6deg 8deg,transparent 8deg 24deg)}' +
    '.kdr-mark{position:absolute;left:50%;top:-3px;width:9px;height:11px;transform:translateX(-50%);border-radius:50% 50% 60% 60%/40% 40% 70% 70%;background:linear-gradient(160deg,#d6fffb,#7ffaf0 45%,#1a7a9a);box-shadow:0 0 8px #7ffaf0;z-index:3;pointer-events:none}' +
    '.kdr-arm{position:absolute;inset:-5px;border-radius:50%;border:3px dashed #8f7dff;box-shadow:0 0 10px rgba(120,100,255,.8),inset 0 0 8px rgba(80,60,200,.6);animation:kdrFlSpin 22s linear infinite;pointer-events:none;z-index:2}.kdr-arm::after{content:"";position:absolute;inset:3px;border-radius:50%;border:1.5px solid rgba(207,198,255,.8)}' +
    '.kdr-aur{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:#0a0822}' +
    '.kdr-aur .a{position:absolute;inset:-3%;background:url(assets_radar/nen_cuc_quang.webp) center/cover no-repeat}' +
    '.kdr-aur .b{mix-blend-mode:screen;opacity:0;animation:kdrAurA 11s ease-in-out infinite;will-change:transform,opacity}' +
    '.kdr-aur .c{mix-blend-mode:screen;opacity:0;animation:kdrAurB 15s ease-in-out -5s infinite;will-change:transform,opacity}' +
    '@keyframes kdrAurA{0%,100%{opacity:.05;transform:translate3d(-1.2%,.6%,0) scale(1.02);filter:saturate(1.2) hue-rotate(-14deg)}50%{opacity:.5;transform:translate3d(1.4%,-.8%,0) scale(1.05);filter:saturate(1.5) hue-rotate(16deg)}}' +
    '@keyframes kdrAurB{0%,100%{opacity:.4;transform:translate3d(1%,-.5%,0) scale(1.04);filter:saturate(1.4) hue-rotate(10deg)}50%{opacity:.05;transform:translate3d(-1.3%,.9%,0) scale(1.02);filter:saturate(1.1) hue-rotate(-18deg)}}' +
    '.kdr.god .kdr-aur{display:none}.kdr:not(.god):before{display:none}' +
    '.kdr-sp{position:absolute;width:var(--s);height:var(--s);border-radius:50%;background:#fff;box-shadow:0 0 6px 1px rgba(190,225,255,.85);opacity:0;animation:kdrTw var(--d) ease-in-out var(--dl) infinite}' +
    '.kdr-sp.k{border-radius:0;box-shadow:none;background:radial-gradient(circle,#fff 0 18%,rgba(210,235,255,.9) 19%,transparent 62%);clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%)}' +
    '@keyframes kdrTw{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1)}}' +
    '.kdr-ss{position:absolute;left:0;top:0;width:120px;height:2px;border-radius:2px;background:linear-gradient(90deg,#fff,rgba(190,230,255,.55) 35%,rgba(190,230,255,0));opacity:0;pointer-events:none}' +
    '.kdr-ss:before{content:"";position:absolute;left:-2px;top:-2px;width:6px;height:6px;border-radius:50%;background:#fff;box-shadow:0 0 8px 2px rgba(200,235,255,.9)}' +
    '@media(prefers-reduced-motion:reduce){.kdr-aur .b,.kdr-aur .c,.kdr-sp{animation:none}.kdr-sp{opacity:.6}.kdr-ss{display:none}}' +
    '@media(prefers-reduced-motion:reduce){.kdr-arm{animation:none}}' +
    '.kdr-avw.hl1.hlf::after,.kdr-avw.hl1.hlf::before{display:none}.kdr-avw.hl1.hlf>.kdr-av{border-color:#8fd8ff;box-shadow:none}' +
    '.kdr-avw.hlf:not(.hl1):not(.hlg)::after{display:none}.kdr-avw.hlf:not(.hl1):not(.hlg)::before{inset:-12px}.kdr-avw.hlb:not(.hl1)::before{background:repeating-conic-gradient(from 0deg,#3fb89a 0 6deg,rgba(255,255,255,.9) 6deg 7.5deg,transparent 7.5deg 22deg)}.kdr-avw.hlb:not(.hl1)>.kdr-av{border-color:#3fb89a}.kdr-avw.hlp:not(.hl1)>.kdr-av{border-color:#dfe5f2}.kdr-avw.hlo:not(.hl1)::before{background:repeating-conic-gradient(from 0deg,#f5c542 0 6deg,#fff7d1 6deg 7.5deg,transparent 7.5deg 22deg)}.kdr-avw.hlo:not(.hl1)>.kdr-av{border-color:#f5c542}.kdr-avw.hlg:not(.hl1)>.kdr-av{border-color:#b57bff}' +
    '@keyframes kdrFlSpin{to{transform:rotate(360deg)}}@keyframes kdrFlick{from{scale:.88;opacity:.8}to{scale:1.12;opacity:1}}@keyframes kdrFlGlow{0%,100%{opacity:.7}50%{opacity:1}}@media(prefers-reduced-motion:reduce){.kdr-avw.hlf::before,.kdr-avw.hlf::after,.kdr-avw.hlf>.kdr-av{animation:none}}' +
    '.kdr-crown{display:inline-block;margin-right:3px;vertical-align:-1px;filter:drop-shadow(0 0 3px rgba(255,213,74,.9))}' +
    '.kdr-nm{font:600 9.5px/1.1 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;text-shadow:0 1px 4px rgba(0,0,0,.8);color:#f1ebff}' +
    '.kdr-dot.gone{animation:kdrGone .4s ease forwards;pointer-events:none}' +
    '@keyframes kdrGone{to{opacity:0;transform:translate(-50%,-50%) scale(.3)}}' +
    '.kdr.hid .kdr-sweep{animation-play-state:paused;opacity:.15}.kdr.hid .kdr-dot{opacity:0;pointer-events:none}.kdr.hid .kdr-core{opacity:.35;animation:none}' +
    '.kdr-status{margin:14px 0 4px;font-size:14px;font-weight:600;text-align:center;color:#fff}' +
    '.kdr-bgt{display:none;margin:auto 0 8px;min-height:34px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(20,12,52,.55);color:#fff;font:600 12.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent;text-wrap:balance}.kdr-bgt.show{display:inline-flex;align-items:center;gap:8px}.kdr-bgt i{width:8px;height:8px;border-radius:50%;background:#8a84b3}.kdr-bgt.on i{background:#4be3a0;box-shadow:0 0 8px #4be3a0}.kdr-bgt+.kdr-dock{margin-top:0}' +
    '.kdr-cty{display:none;margin:auto 0 6px;min-height:34px;max-width:92%;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(20,12,52,.55);color:#fff;font:600 12.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent;white-space:nowrap}.kdr-cty.show{display:inline-flex;align-items:center;gap:6px}.kdr-cty.on{border-color:#ffc83a;color:#ffe08a}.kdr-cty.show+.kdr-bgt{margin-top:0}' +
    '.kdr-dot[data-tag]::after{content:attr(data-tag);position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:1px;padding:1px 7px;border-radius:999px;background:rgba(20,12,52,.78);color:#ffd27a;font:700 8.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;pointer-events:none;z-index:2}' +
    '.kdr-cy{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.8);font-family:"Be Vietnam Pro",system-ui,sans-serif}.kdr-cy>div{width:min(100%,340px);max-height:86vh;display:flex;flex-direction:column;background:#140f33;border:1px solid rgba(150,255,214,.35);border-radius:22px;padding:16px 14px 12px;color:#fff;box-shadow:0 20px 60px rgba(0,0,0,.6)}' +
    '.kdr-cy h3{margin:0 0 4px;text-align:center;font:800 17px/1.3 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap}.kdr-cy p{margin:0 0 10px;text-align:center;font:500 12px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc8f5;white-space:nowrap}.kdr-cy .ls{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch}' +
    '.kdr-cy button.r{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:44px;margin:0 0 6px;padding:0 14px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;text-align:left}.kdr-cy button.r.on{border-color:#ffc83a;background:rgba(255,200,58,.16)}.kdr-cy button.r i{font:700 11px/1 "Be Vietnam Pro",system-ui,sans-serif;font-style:normal;padding:4px 8px;border-radius:999px;background:rgba(255,255,255,.12);color:#cfc8f5}.kdr-cy button.r i.dong{background:#ff7a3d;color:#2b0c00}.kdr-cy button.r i.vang{background:rgba(255,255,255,.08);color:#9c95c9}' +
    '.kdr-cy button.c{display:block;width:100%;margin-top:4px;border:0;background:none;color:#cfc8f5;font:600 13px "Be Vietnam Pro",system-ui,sans-serif;padding:10px;cursor:pointer}' +
    '.kdr-note{margin:0;max-width:340px;font-size:11.5px;line-height:1.6;text-align:center;color:rgba(224,214,255,.72)}' +
    '.kdr-hide{display:none;margin-top:auto;min-height:44px;padding:0 20px;border-radius:999px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);color:#fff;font:600 13.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +

    '.kdr-sheet{position:absolute;left:0;right:0;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 100px);z-index:2;display:flex;justify-content:center;padding:0 12px;pointer-events:none;transform:translateY(calc(100% + 150px));transition:transform .32s cubic-bezier(.2,.8,.2,1)}' +
    '.kdr-sheet.on{transform:none;pointer-events:auto}' +
    '.kdr-card{position:relative;width:100%;max-width:400px;padding:16px 16px 12px;border-radius:24px;background:#faf8ff;color:#2a2150;box-shadow:0 -10px 40px rgba(0,0,0,.4);text-align:center}' +
    '.kdr-sx{position:absolute;right:10px;top:10px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(80,60,160,.1);color:#4a3b8a;font-size:16px;cursor:pointer;padding:0}' +
    '.kdr-sh-av{width:70px;height:70px;margin:0 auto 6px;border-radius:50%;background:rgba(120,90,220,.12);border:2px solid rgba(120,90,220,.35);overflow:hidden}' +
    '.kdr-sh-av svg{width:100%;height:100%;display:block}' +
    '.kdr-sh-name{font-weight:800;font-size:17px}.kdr-sh-meta{font-size:12px;color:#6b5fa3;margin:2px 0 12px}' +
    '.kdr-code{display:inline-block;max-width:100%;margin:5px 0 12px;padding:5px 11px;border-radius:12px;background:rgba(80,60,160,.09);color:#4a3b8a;font:600 11.5px/1.5 ui-monospace,"SF Mono",Menlo,Consolas,monospace;letter-spacing:.01em}' +
    '.kdr-list-h{font-weight:800;font-size:17px;margin:0 36px 2px}.kdr-list-s{font-size:12px;color:#6b5fa3;margin:0 0 10px}' +
    '.kdr-rows{display:flex;flex-direction:column;gap:8px;max-height:min(calc(var(--kdh,1vh)*46),340px);overflow-y:auto;text-align:left;padding:2px 2px 4px}' +
    '.kdr-row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:16px;background:rgba(80,60,160,.07)}' +
    '.kdr-row .kdr-av{flex:none;width:42px;height:42px;background:rgba(120,90,220,.12);border-color:rgba(120,90,220,.35);box-shadow:none}' +
    '.kdr-row-t{flex:1;min-width:0}.kdr-row-n{font-weight:700;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.kdr-row-m{font:600 10.5px/1.5 ui-monospace,"SF Mono",Menlo,Consolas,monospace;color:#6b5fa3}.kdr-row-s{font-size:11px;color:#7a6fae;margin-top:1px}' +
    '.kdr-row .kdr-chip{flex:none;min-height:38px;padding:0 12px;white-space:nowrap}' +
    '.kdr-empty{padding:16px 10px;font-size:13px;line-height:1.6;color:#6b5fa3;text-align:center}' +
    '.kdr-av.wv{overflow:visible}' +
    '.kdr-tkc{position:absolute;z-index:1;left:14px;top:calc(max(14px,env(safe-area-inset-top)) + 54px);width:78px;height:92px;text-align:left;border:0;background:none;padding:0;cursor:pointer;color:#fff;text-align:center;-webkit-tap-highlight-color:transparent}' +
    '.kdr-tkc .cd{position:relative;display:block;width:66px;height:90px;margin:0 6px;rotate:-5deg;border-radius:15px;overflow:hidden;box-shadow:0 0 18px rgba(255,120,200,.5),0 8px 14px rgba(0,0,0,.55);transition:scale .15s}' +
    '.kdr-tkc:active .cd{scale:.94}.kdr-tkc .cd::before{content:"";position:absolute;inset:-45%;background:conic-gradient(from 0deg,#ffd75e,#ef5b86,#8a6cf0,#3b8be8,#34d399,#ffd75e);animation:kdrTkSp 7s linear infinite}' +
    '.kdr-tkc .in{position:absolute;inset:3px;border-radius:12px;background:linear-gradient(170deg,#4a2fa0,#1d1450);overflow:hidden}.kdr-tkc .in img{position:absolute;left:50%;top:6px;width:84px;translate:-50% 0;opacity:0;transition:opacity .8s;pointer-events:none}.kdr-tkc .in img.on{opacity:1}' +
    '.kdr-tkc .in::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.34) 50%,transparent 62%);background-size:260% 100%;animation:kdrTkSh 4.2s ease-in-out infinite}' +
    '.kdr-tkc .rb{position:absolute;left:0;right:0;bottom:0;height:23px;padding-top:7px;background:linear-gradient(180deg,rgba(20,12,70,0),rgba(20,12,70,.95));font:800 11px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#ffe9a8;z-index:2}' +
    '.kdr-tkc .nw{position:absolute;right:2px;top:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#ef5b86;border:2px solid #171039;font:800 10.5px/16px "Be Vietnam Pro",system-ui,sans-serif;font-style:normal;z-index:3}' +
    '.kdr-tkc .lb{position:absolute;left:92px;top:-2px;height:34px;display:flex;align-items:center;white-space:nowrap;font:800 13px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#ffe9a8;text-shadow:0 0 10px rgba(255,200,60,.55),0 1px 6px rgba(0,0,0,.6)}' +
    '@keyframes kdrTkSp{to{rotate:360deg}}@keyframes kdrTkSh{0%,55%{background-position:130% 0}100%{background-position:-130% 0}}' +
    '@media (prefers-reduced-motion:reduce){.kdr-tkc .cd::before,.kdr-tkc .in::after{animation:none}.kdr-tkc .in img{transition:none}}' +
    '.kdr-sxp{position:relative;z-index:1;align-self:flex-end;margin:8px 4px 0 0;display:inline-grid;place-items:center;width:40px;height:40px;padding:0;border-radius:50%;border:1.5px solid rgba(255,255,255,.26);background:rgba(255,255,255,.06);color:rgba(255,255,255,.42);cursor:pointer;transition:background .25s,border-color .25s,color .25s,box-shadow .25s}.kdr-sxp svg{width:26px;height:17px;display:block}.kdr-sxp.on{background:rgba(52,211,153,.2);border-color:#34d399;color:#fff;box-shadow:0 0 14px rgba(52,211,153,.7),inset 0 0 9px rgba(52,211,153,.35)}' +
    '.kdr-vnr{position:absolute;inset:-7px;border-radius:50%;border:2.5px solid #ffd54a;box-shadow:0 0 14px 3px rgba(255,200,70,.65),inset 0 0 10px rgba(255,220,120,.45);pointer-events:none;animation:kdrVn 2.4s ease-in-out infinite}' +
    '.kdr-vnb{position:absolute;left:-7px;top:-7px;width:22px;height:22px;border-radius:50%;background:linear-gradient(160deg,#ffe58a,#f0a800);border:2px solid #fff7d1;box-shadow:0 2px 6px rgba(0,0,0,.4);display:grid;place-items:center;pointer-events:none;z-index:3}.kdr-vnb svg{width:13px;height:13px}' +
    '.kdr-mb{display:inline-flex;align-items:center;gap:7px;color:#4a3a9a;font:700 11px/1.2 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;vertical-align:middle}.kdr-mbm{position:relative;flex:none;width:var(--z);height:var(--z)}.kdr-mbm img{display:block;width:100%;height:100%}.kdr-mb .kdr-mbm b{position:absolute;left:50%;top:51%;transform:translate(-50%,-50%);color:#fff!important;-webkit-text-fill-color:#fff!important;font-family:"Be Vietnam Pro",system-ui,sans-serif;font-weight:800;line-height:1;text-shadow:0 0 4px rgba(124,243,255,1),0 0 9px rgba(124,243,255,.75),0 1px 2px rgba(0,0,0,.8)}' +
    '.kdr-mbm:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 42%,rgba(255,255,255,.8) 50%,transparent 58%) 160% 0/250% 100% no-repeat;-webkit-mask:url(assets_radar/huy_hieu_thanh_vien.webp) center/contain no-repeat;mask:url(assets_radar/huy_hieu_thanh_vien.webp) center/contain no-repeat;animation:kdrMbShine 4.4s ease-in-out infinite}@keyframes kdrMbShine{0%{background-position:160% 0}55%,100%{background-position:-60% 0}}@media(prefers-reduced-motion:reduce){.kdr-mbm:after{animation:none;opacity:0}}' +
    '.kdr-vnt{display:inline-block;margin-top:6px;padding:3px 10px;border-radius:999px;background:rgba(255,213,74,.18);border:1px solid rgba(240,168,0,.7);color:#8a5a00;font:800 11.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif;text-wrap:balance}' +
    '@keyframes kdrVn{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}@media(prefers-reduced-motion:reduce){.kdr-vnr{animation:none}}' +
    '.kdr-avw{position:relative;display:block;flex:none;width:max-content}.kdr-avw>.kdr-av{display:block}' +
    '.kdr-vb{position:absolute;right:-4px;top:-4px;width:15px;height:15px;border-radius:50%;box-sizing:border-box;border:2px solid #171039;z-index:2}.kdr-vb.dev{background:#34d399}.kdr-vb.self{background:transparent;border-color:#cfc6ff}' +
    '.kdr-row .kdr-vb,.kdr-sh-avw .kdr-vb{border-color:#faf8ff}.kdr-row .kdr-vb.self,.kdr-sh-avw .kdr-vb.self{border-color:#8a7fc0}.kdr-sh-avw .kdr-vb{width:20px;height:20px;right:-2px;top:0}' +
    '.kdr-vb.mode{display:grid;place-items:center;font:800 9px/1 system-ui,sans-serif;color:#171039;width:16px;height:16px}.kdr-sh-avw .kdr-vb.mode{font-size:11px;width:21px;height:21px}.kdr-vt.mode{color:#171039}.kdr-best{display:block;font-size:10.5px;color:#cfc6ff;font-weight:600}' +
    '.kdr-vt{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.02em;vertical-align:middle}.kdr-vt.dev{background:rgba(52,211,153,.22);color:#0f7a56}.kdr-vt.self{background:transparent;border:1.5px solid #8a7fc0;color:#6b5fa3;padding:0 6px}' +
    '.kdr-mytrust{margin:6px 16px 0;font-size:11.5px;line-height:1.45;color:#d7d0ff;text-align:center}.kdr-mytrust .kdr-vt.self{color:#cfc6ff;border-color:#cfc6ff}.kdr-mytrust .kdr-vt.dev{color:#8ff0c8}' +
    '.kdr-rk{position:relative;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#ffd54a;display:grid;place-items:center;cursor:pointer;padding:0}.kdr-rk svg{width:21px;height:21px;display:block}' +
    '.kdr-card.kdp-godK{background:radial-gradient(120% 70% at 50% 0,rgba(255,255,255,.22),transparent 60%),linear-gradient(160deg,#2a2840,#14121f 70%,#0b0a14)!important;border:2px solid #F3E5AB!important;box-shadow:0 0 0 2px #0b0a14,0 0 0 4px rgba(255,255,255,.85),0 0 28px 6px rgba(243,229,171,.55),0 0 60px rgba(255,255,255,.28),inset 0 0 34px rgba(255,255,255,.18)!important;color:#fffaf0!important}' +
    '.kdr-card.kdp-godG{background:radial-gradient(120% 70% at 50% 0,rgba(123,94,167,.35),transparent 60%),linear-gradient(160deg,#1c1830,#0d0b18 70%,#07060f)!important;border:2px solid #E5E9F0!important;box-shadow:0 0 0 2px #0b0a14,0 0 0 4px rgba(123,94,167,.9),0 0 26px 5px rgba(123,94,167,.55),inset 0 0 30px rgba(123,94,167,.28)!important;color:#f3efff!important}' +
    '.kdr-card.kdp-godK .kdr-ttl{background:linear-gradient(90deg,#fff,#F3E5AB);color:#3a2a00;border:0;box-shadow:0 0 12px rgba(243,229,171,.8)}' +
    '.kdr-card.kdp-godG .kdr-ttl{background:rgba(123,94,167,.35);color:#fff;border:1px solid #E5E9F0}' +
    '.kdr-card.kdp-godK .kdr-sh-av,.kdr-card.kdp-godG .kdr-sh-av{overflow:hidden}' +
    '.kdr-card.kdp-godK .kdr-sh-meta,.kdr-card.kdp-godG .kdr-sh-meta{color:#d9d3f0}.kdr-card.kdp-godK .kdr-code,.kdr-card.kdp-godG .kdr-code{background:rgba(255,255,255,.08);color:#f3efff}' +
    '.kdr.god .kdr-guard.gd-tam_long .kdr-av,.kdr.god .gd-tam_long .kdr-av{box-shadow:0 0 0 2px #2F7BE8,0 0 14px 3px rgba(47,123,232,.8)}' +
    '.kdr.god .gd-thu_ho .kdr-av{box-shadow:0 0 0 2px #8A3FE0,0 0 14px 3px rgba(138,63,224,.8)}' +
    '.kdr.god .gd-long_vuong .kdr-av{box-shadow:0 0 0 2px #D98A0B,0 0 14px 3px rgba(217,138,11,.85)}' +
    '.kdr-card.kdp-godG.gf-tam_long{border-color:#6FA8FF!important;box-shadow:0 0 0 2px #0b0a14,0 0 0 4px rgba(47,123,232,.9),0 0 26px 5px rgba(47,123,232,.6),inset 0 0 30px rgba(47,123,232,.28)!important}' +
    '.kdr-card.kdp-godG.gf-thu_ho{border-color:#C79BFF!important;box-shadow:0 0 0 2px #0b0a14,0 0 0 4px rgba(138,63,224,.9),0 0 26px 5px rgba(180,60,200,.6),inset 0 0 30px rgba(138,63,224,.3)!important}' +
    '.kdr-card.kdp-godG.gf-long_vuong{border-color:#FFD36B!important;box-shadow:0 0 0 2px #0b0a14,0 0 0 4px rgba(217,138,11,.9),0 0 26px 5px rgba(217,138,11,.6),inset 0 0 30px rgba(217,138,11,.28)!important}' +
    '.kdr-card.kdr-hall{display:flex;flex-direction:column;max-height:calc(100dvh - 250px);overflow:hidden;padding:18px 14px 12px;border-radius:26px;background:radial-gradient(120% 60% at 50% 0,#2e2166 0,#1a1243 45%,#0f0a2b 100%);color:#f3ecff;border:1px solid rgba(245,197,66,.5);box-shadow:0 -12px 50px rgba(0,0,0,.55),inset 0 0 0 1px rgba(255,255,255,.04)}' +
    '.kdr-hall .kdr-sx{background:rgba(245,197,66,.14);color:#f5c542;border:1px solid rgba(245,197,66,.4)}' +
    '.kdr-hall-h{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 30px 2px}.kdr-hall-h h2{margin:0;font:800 23px/1.15 "Playfair Display",Georgia,serif;letter-spacing:.02em;background:linear-gradient(180deg,#fff3c4,#f5c542 55%,#c98a1e);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '.kdr-orn{color:#f5c542;font-size:13px;opacity:.9}.kdr-hall-h:before,.kdr-hall-h:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(245,197,66,.6))}.kdr-hall-h:after{transform:scaleX(-1)}' +
    '.kdr-hall-s{margin:4px 0 10px;text-align:center;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#bfb2e8}' +
    '.kdr-segs{display:flex;flex-direction:column;gap:6px;align-items:center;margin-bottom:10px}.kdr-seg{display:flex;padding:2px;border-radius:999px;border:1px solid rgba(245,197,66,.4);background:rgba(0,0,0,.25)}' +
    '.kdr-seg button{min-height:32px;padding:0 14px;border:0;border-radius:999px;background:transparent;color:#cdbf9a;font:700 12px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}.kdr-seg button.on{background:linear-gradient(180deg,#ffe08a,#e0a928);color:#2a1d05}' +
    '.kdr-hall-body{flex:1;min-height:0;overflow-y:auto;padding:2px 2px 6px}' +
    '.kdr-podium{display:flex;align-items:flex-end;justify-content:center;gap:8px;margin:2px 0 12px}.kdr-pod{flex:1;min-width:0;max-width:122px;display:flex;flex-direction:column;align-items:center;text-align:center}' +
    '.kdr-pod .kdr-av{width:58px;height:58px;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.55);box-shadow:0 6px 16px rgba(0,0,0,.45)}.kdr-pod.p1 .kdr-av{width:76px;height:76px;border-color:#f5c542}' +
    '.kdr-crown{width:30px;height:22px;margin-bottom:-4px;color:#f5c542;filter:drop-shadow(0 2px 4px rgba(245,197,66,.6))}.kdr-crown svg{width:100%;height:100%;display:block}' +
    '.kdr-pod b{display:block;max-width:100%;min-height:29px;margin-top:6px;font-size:11.5px;line-height:1.25;font-weight:800;color:#fff}.kdr-pod .kdr-pt{min-height:18px;margin-top:3px}' +
    '.kdr-pt .kdr-ttl{margin:0;background:rgba(245,197,66,.2);color:#ffe08a;border:1px solid rgba(245,197,66,.35)}' +
    '.kdr-pdays{margin-top:4px;font:800 17px/1 "Playfair Display",Georgia,serif;color:#ffe08a}.kdr-pdays small{font:600 10px "Be Vietnam Pro",system-ui,sans-serif;color:#bfb2e8;margin-left:3px}' +
    '.kdr-plinth{width:100%;margin-top:8px;border-radius:10px 10px 0 0;display:flex;align-items:flex-start;justify-content:center;padding-top:5px;font:800 22px/1 "Playfair Display",Georgia,serif;color:rgba(30,20,5,.85)}' +
    '.p1 .kdr-plinth{height:50px;background:linear-gradient(180deg,#ffe9a0,#d9a21f)}.p2 .kdr-plinth{height:38px;background:linear-gradient(180deg,#f1f4fb,#a9b3c9)}.p3 .kdr-plinth{height:30px;background:linear-gradient(180deg,#f0c7a0,#b9763c)}' +
    '.kdr-hrow{display:flex;align-items:center;gap:10px;margin-bottom:6px;padding:7px 10px 7px 8px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-left:3px solid var(--acc,rgba(245,197,66,.35));text-align:left}' +
    '.kdr-hn{flex:none;width:26px;text-align:center;font:800 16px/1 "Playfair Display",Georgia,serif;color:#f5c542}' +
    '.kdr-hall .kdr-hrow .kdr-av{width:46px;height:46px;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.5);box-shadow:none}' +
    '.kdr-ht{flex:1;min-width:0}.kdr-ht b{display:block;font-size:13px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kdr-ht span{display:block;margin-top:2px;font-size:11px;color:#bfb2e8}.kdr-ht span.kdr-ttl{display:inline-block;margin:0 6px 0 0;background:rgba(245,197,66,.2);color:#ffe08a;border:1px solid rgba(245,197,66,.35)}' +
    '.kdr-hv{flex:none;font:800 17px/1 "Playfair Display",Georgia,serif;color:#ffe08a}.kdr-hv small{font:600 10px "Be Vietnam Pro",system-ui,sans-serif;color:#bfb2e8;margin-left:3px}' +
    '.kdr-hme{margin-top:6px;border:1.5px solid #f5c542;border-left-width:1.5px;background:linear-gradient(90deg,rgba(245,197,66,.18),rgba(245,197,66,.06))}' +
    '.kdr-hall .kdr-chip{width:100%;margin-top:6px;border:1px solid rgba(245,197,66,.55);background:transparent;color:#ffe08a}' +
    '.kdr-rnote{font-size:10.5px;line-height:1.45;color:#a99dd6;margin:8px 4px 0;text-align:center}.kdr-hall .kdr-empty{color:#bfb2e8;text-align:center;margin:14px 6px}' +
    '.kdr-vb.mode{right:auto;left:-4px;top:auto;bottom:-4px}.kdr-sh-avw .kdr-vb.mode{left:-2px;right:auto;top:0;bottom:auto}.kdr-bxn{margin:8px 0 0;font-size:12px;color:#7a6fae;text-align:center}.kdr-bxn b{color:#2a2150}' +
    '.kdr-sxb{position:absolute;right:-4px;bottom:-4px;width:17px;height:17px;border-radius:50%;display:grid;place-items:center;border:1.5px solid #171039;box-shadow:0 1px 4px rgba(0,0,0,.4)}' +
    '.kdr-sxb svg{width:11px;height:11px;display:block}.kdr-sxb.m{background:#3fa9f5}.kdr-sxb.f{background:#ff7fb0}' +
    '.kdr-row .kdr-sxb,.kdr-sh-avw .kdr-sxb{border-color:#faf8ff}.kdr-sh-avw .kdr-sxb{width:24px;height:24px;right:-2px;bottom:auto;top:0}.kdr-sh-avw .kdr-sxb svg{width:15px;height:15px}' +
    '.kdr-sh-avw{position:relative;width:70px;margin:0 auto 6px}.kdr-sh-avw .kdr-sh-av{margin:0}' +
    '.kdr-ttl{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:rgba(255,213,74,.28);color:#7a5a00;font:700 10px/1.6 "Be Vietnam Pro",system-ui,sans-serif;vertical-align:1px;white-space:nowrap}' +
    '.kdr-sh-title{min-height:0;margin:-1px 0 4px}.kdr-sh-title:empty{display:none}' +
    '.kdr-row-n{display:flex;align-items:center;min-width:0}.kdr-row-n .nm{overflow:hidden;text-overflow:ellipsis}' +
    '.kdr-me{display:flex;align-items:center;gap:10px;padding:10px;margin-bottom:8px;border-radius:16px;background:linear-gradient(135deg,rgba(255,213,74,.2),rgba(122,90,224,.12));border:1px solid rgba(122,90,224,.25);text-align:left}' +
    '.kdr-me .kdr-av{width:46px;height:46px;background:rgba(120,90,220,.12);border-color:rgba(120,90,220,.35);box-shadow:none}' +
    '.kdr-me-t{flex:1;min-width:0;font-size:11.5px;color:#6b5fa3;line-height:1.5}.kdr-me-t b{display:block;font-size:13.5px;color:#2a2150}' +
    '.kdr-tg{flex:none;min-height:36px;padding:0 11px;border-radius:999px;border:1px solid rgba(91,63,192,.4);background:#fff;color:#4a3b8a;font:700 11.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
    '.kdr-tg[aria-pressed=true]{background:#5b3fc0;color:#fff}' +
    '.kdr-bondn{font-size:11.5px;line-height:1.5;color:#7a6fae;margin:8px 0 0}.kdr-bondn b{color:#5b3fc0}' +
    '.kdr-btn{width:100%;min-height:48px;border:0;border-radius:999px;background:linear-gradient(180deg,#7a5ae0,#5b3fc0);color:#fff;font:700 15px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 16px rgba(91,63,192,.35)}' +
    '.kdr-wait{display:flex;align-items:center;justify-content:center;gap:10px;min-height:48px;font-weight:600;font-size:14px;color:#5b3fc0}' +
    '.kdr-wait b{width:14px;height:14px;border-radius:50%;background:#7a5ae0;animation:kdrWave 1.1s ease-out infinite}' +
    '@keyframes kdrWave{0%{box-shadow:0 0 0 0 rgba(122,90,224,.55)}100%{box-shadow:0 0 0 14px rgba(122,90,224,0)}}' +
    '.kdr-ok{font-weight:700;font-size:13.5px;color:#2f8a5b;margin-bottom:8px}' +
    '.kdr-chips{display:flex;flex-wrap:wrap;gap:7px;justify-content:center}' +
    '.kdr-chip{min-height:40px;padding:0 13px;border-radius:999px;border:1px solid rgba(91,63,192,.35);background:rgba(122,90,224,.08);color:#4a3b8a;font:600 12.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
    '.kdr-chip:disabled{opacity:.45;cursor:default}' +
    '.kdr-log{display:flex;flex-direction:column;gap:5px;margin:8px 0 2px;font-size:12.5px;text-align:left}' +
    '.kdr-log p{margin:0;padding:6px 11px;border-radius:14px;max-width:86%}' +
    '.kdr-log .me{align-self:flex-end;background:#7a5ae0;color:#fff}.kdr-log .them{align-self:flex-start;background:rgba(80,60,160,.1)}' +
    '.kdr-left{font-size:11.5px;color:#7a6fae;margin-top:6px}' +
    '.kdr-safe{display:flex;gap:16px;justify-content:center;margin-top:10px}' +
    '.kdr-safe button{background:none;border:0;padding:6px 4px;font:600 12px "Be Vietnam Pro",system-ui,sans-serif;color:#8a7fc0;text-decoration:underline;cursor:pointer;min-height:32px}' +
    '.kdr-toast{position:absolute;left:50%;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 150px);transform:translateX(-50%);z-index:5;max-width:86%;padding:9px 16px;border-radius:999px;background:rgba(20,14,50,.92);border:1px solid rgba(255,255,255,.3);color:#fff;font-size:12.5px;opacity:0;pointer-events:none;transition:opacity .25s;text-align:center}' +
    '.kdr-toast.on{opacity:1}' +
    '@media (max-height:700px){.kdr-note{display:none}.kdr-status{margin-top:8px}}' +
    '.kdr-gal{position:absolute;left:50%;top:50%;width:79%;height:79%;transform:translate(-50%,-50%);border-radius:50%;background:#0b0828 url(assets_radar/nen_vu_tru.webp) center/cover no-repeat;pointer-events:none;box-shadow:0 0 36px rgba(110,140,255,.16)}' +
    '.kdr-gal:after{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(rgba(160,190,255,.2),rgba(160,190,255,.2)) center/1px 100% no-repeat,linear-gradient(rgba(160,190,255,.2),rgba(160,190,255,.2)) center/100% 1px no-repeat}' +
    '.kdr-cmp{position:absolute;left:-6%;top:-6%;width:112%;height:112%;pointer-events:none;overflow:visible}' +
    '.kdr-sk{pointer-events:auto;cursor:pointer}' +
    '.kdr:not(.god) .kdr-av{background:radial-gradient(circle at 50% 38%,#4a3f94 0%,#241b57 62%,#140f38 100%)}' +
    '.kdr-fact{display:flex;align-items:center;gap:12px;margin:34px auto 0;width:min(88vw,380px);box-sizing:border-box;padding:8px 14px;border-radius:0;background:none;border:0;color:#eef3ff;text-shadow:0 1px 3px rgba(8,6,30,.95),0 0 12px rgba(8,6,30,.9);font:600 13.5px/1.45 "Be Vietnam Pro",system-ui,sans-serif;text-wrap:pretty;flex:none;min-height:92px;justify-content:center;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .9s ease}' +
    '.kdr-fact svg{flex:none;width:30px;height:30px}.kdr-fact span{flex:0 1 auto;text-align:center;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-wrap:balance}.kdr-fact.out{opacity:0}.kdr-fact:empty{display:none}.kdr.god .kdr-fact{display:none}' +
    '.kdr-cmp .cd{font-family:"Be Vietnam Pro",system-ui,sans-serif;font-weight:600;font-size:30px;fill:#a9c3ee;fill-opacity:.9;letter-spacing:1px}' +
    '.kdr-cmp .cc{font-family:"Be Vietnam Pro",system-ui,sans-serif;font-weight:800;font-size:58px;filter:drop-shadow(0 0 8px rgba(120,160,255,.55))}' +
    '.kdr:not(.god) .kdr-sweep{inset:10.5%}' +
    '.kdr:not(.god) .kdr-core{width:13%}' +
    '.kdr.god .kdr-gal,.kdr.god .kdr-cmp,.kdr.god .kdr-ring i,.kdr.wide .kdr-ring i{display:none}' +
    '.kdr-ring i{background:rgba(14,10,46,.78);color:rgba(190,215,255,.9)}' +
    /* ===== Giao diện Rada trời pastel (mặc định). Bỏ qua khi đang dùng giao diện Hắc Long (data-kw=hac_long), Thần Giới (.god) và phim giới thiệu (.kd-film) ===== */
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god){background:#b9a6e6 url(assets_radar/nen_pastel.webp) center/cover no-repeat!important}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-aur{background:#b9a6e6 url(assets_radar/nen_pastel.webp) center/cover no-repeat}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-aur .a{background-image:none}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-aur .b,html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-aur .c{display:none}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-gal{background:radial-gradient(circle at 50% 42%,rgba(255,255,255,.34),rgba(255,236,246,.14) 66%,rgba(214,196,255,.2));box-shadow:inset 0 0 44px rgba(255,255,255,.34),0 0 40px rgba(255,206,232,.3);border:1.5px solid rgba(255,255,255,.5);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-gal:after{background:linear-gradient(rgba(255,255,255,.42),rgba(255,255,255,.42)) center/1px 100% no-repeat,linear-gradient(rgba(255,255,255,.42),rgba(255,255,255,.42)) center/100% 1px no-repeat}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-ring{border:1.5px solid rgba(255,226,208,.85);box-shadow:inset 0 0 18px rgba(255,255,255,.2)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-ring i{background:rgba(255,255,255,.46);color:#665596;border:1px solid rgba(255,255,255,.6);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-sweep{background:conic-gradient(from 0deg,rgba(255,255,255,0) 0deg,rgba(255,255,255,0) 250deg,rgba(255,240,250,.16) 310deg,rgba(255,246,252,.6) 359deg,rgba(255,255,255,0) 360deg)!important}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-core{width:15%;background:none!important;box-shadow:none!important;animation:kdrBeat 2.4s ease-in-out infinite;filter:drop-shadow(0 0 9px rgba(255,170,205,.95)) drop-shadow(0 0 26px rgba(255,205,225,.7))}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-core:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 36% 26%,#fffaf4 0%,#ffd9cc 34%,#ffadc2 72%,#f48fb4 100%);-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 29%27%3E%3Cpath d=%27M16 28.5C16 28.5 1.5 19.5 1.5 10C1.5 4.8 5.4 1.5 9.6 1.5C12.6 1.5 14.9 3.2 16 5.6C17.1 3.2 19.4 1.5 22.4 1.5C26.6 1.5 30.5 4.8 30.5 10C30.5 19.5 16 28.5 16 28.5Z%27/%3E%3C/svg%3E") center/100% 100% no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 29%27%3E%3Cpath d=%27M16 28.5C16 28.5 1.5 19.5 1.5 10C1.5 4.8 5.4 1.5 9.6 1.5C12.6 1.5 14.9 3.2 16 5.6C17.1 3.2 19.4 1.5 22.4 1.5C26.6 1.5 30.5 4.8 30.5 10C30.5 19.5 16 28.5 16 28.5Z%27/%3E%3C/svg%3E") center/100% 100% no-repeat}' +
    '@keyframes kdrBeat{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.09)}}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr.hid:not(.god) .kdr-core{animation:none}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-av{background:radial-gradient(circle at 50% 36%,#fff 0%,#f4e8ff 70%,#e3d3f7 100%);border-color:rgba(255,255,255,.95);box-shadow:0 4px 12px rgba(120,84,170,.38)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-cmp line[stroke="#a9c3ee"]{stroke:#fff1e4}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-cmp circle[stroke="#a9c3ee"]{stroke:#fff1e4}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-cmp circle[stroke="#6f9bff"]{stroke:#ffd0e2}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-cmp circle[stroke="url(#kdrRim)"]{stroke:#ffe2cf}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-cmp .cc{fill:#f9cba6;filter:drop-shadow(0 1px 5px rgba(140,88,150,.5))}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-cmp .cd{fill:#fff2e6}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-x,html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-team{border:1px solid rgba(255,255,255,.6);background:rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 2px 10px rgba(120,84,170,.2)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-vs{background:rgba(255,255,255,.22);border:1px solid rgba(255,255,255,.5);border-radius:999px;padding:3px;gap:3px;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-vsb{background:none;border-radius:999px;color:#fff;text-shadow:0 1px 4px rgba(110,80,170,.55)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-vsb.on{background:linear-gradient(180deg,#ffe9cf,#ffc995);color:#6a3f10;text-shadow:none;box-shadow:0 2px 8px rgba(255,170,110,.5),inset 0 1px 0 rgba(255,255,255,.7)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-tkc .lb{color:#fff;text-shadow:0 1px 6px rgba(110,70,160,.75)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-tkc .cd{box-shadow:0 0 16px rgba(255,150,210,.5),0 6px 12px rgba(110,70,160,.35)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-fact{color:#4f3f86;text-shadow:0 1px 2px rgba(255,255,255,.75),0 0 10px rgba(255,255,255,.6)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-sxp{border-color:rgba(255,255,255,.65);background:rgba(255,255,255,.3);color:#fff;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-bgt{background:rgba(255,255,255,.42);border:1px solid rgba(255,255,255,.65);color:#55438a;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-bgt i{background:#b7aee0}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-cty{background:rgba(255,255,255,.42);border:1px solid rgba(255,255,255,.65);color:#55438a;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-cty.on{color:#8a4b00;border-color:#d99100}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-dock{background:linear-gradient(180deg,rgba(128,112,200,.6),rgba(82,68,154,.76));border:1px solid rgba(255,255,255,.42);box-shadow:0 -6px 26px rgba(150,120,220,.28),inset 0 1px 0 rgba(255,255,255,.35);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-tkc .in{background:linear-gradient(170deg,#ad9af0,#7762d2)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-tkc .rb{background:linear-gradient(180deg,rgba(84,62,168,0),rgba(84,62,168,.88));color:#fff3d0}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-ring{border-color:rgba(255,205,190,.9)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-ring[style*=\"width:74\"]{border:1.8px solid rgba(158,238,226,.95);box-shadow:0 0 12px rgba(150,235,225,.5),inset 0 0 20px rgba(170,240,230,.28)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-sxp{width:68px;height:38px;border-radius:999px;border:1.5px solid rgba(255,255,255,.7);background:rgba(255,255,255,.26);color:inherit}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-sxp svg{width:44px;height:28px;overflow:visible}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-sxp svg circle:nth-of-type(1),html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-sxp svg path:nth-of-type(1){stroke:#ffb4da;filter:drop-shadow(0 0 3px rgba(255,120,190,.9))}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-sxp svg circle:nth-of-type(2),html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-sxp svg path:nth-of-type(2){stroke:#86dcff;filter:drop-shadow(0 0 3px rgba(80,190,255,.9))}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-sxp:not(.on) svg{opacity:.55;filter:saturate(.45)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-sxp.on{background:rgba(255,255,255,.34);border-color:#fff;box-shadow:0 0 14px rgba(190,170,255,.55),inset 0 0 10px rgba(255,255,255,.4)}' +
    'html:not([data-kw=\"hac_long\"]):not(.kd-film) .kdr:not(.god) .kdr-note{color:rgba(80,62,130,.8)}' +
    '@media (prefers-reduced-motion:reduce){.kdr-sweep,.kdr-core,.kdr-dot-in{animation:none}.kdr-dot-in{opacity:.95}}';


  /* ===== Nền cực quang: ảnh toàn màn hình, hai lớp ánh sáng chuyển động chậm, hạt lấp lánh, sao băng thỉnh thoảng ===== */
  function auroraHtml() {
    var h = '<div class="kdr-aur" aria-hidden="true"><div class="a"></div><div class="a b"></div><div class="a c"></div>', i, k, s, x, y, d, dl, kk;
    for (i = 0; i < 30; i++) {
      kk = i % 5 === 0; s = kk ? 9 + Math.random() * 6 : 1.6 + Math.random() * 2.2;
      x = Math.random() * 98 + 1; y = Math.random() * 96 + 1; d = 2.6 + Math.random() * 3.4; dl = -Math.random() * 6;
      h += '<i class="kdr-sp' + (kk ? ' k' : '') + '" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;--s:' + s.toFixed(1) + 'px;--d:' + d.toFixed(1) + 's;--dl:' + dl.toFixed(1) + 's"></i>';
    }
    return h + '<i class="kdr-ss" id="kdr-ss"></i></div>';
  }
  var ssT = 0;
  function ssNext() {
    clearTimeout(ssT);
    ssT = setTimeout(function () {
      if (!root || !root.classList.contains('on')) return;
      var el = $('kdr-ss');
      if (el && !document.hidden && !root.classList.contains('god') && el.animate) {
        var W = root.clientWidth || 400, H = root.clientHeight || 800, x = W * (.35 + Math.random() * .6), y = H * (.04 + Math.random() * .34), dx = -(W * .5 + Math.random() * 60), dy = -dx * .58;
        el.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) rotate(-30deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: .9, offset: .6 }, { transform: 'translate(' + (x + dx) + 'px,' + (y + dy) + 'px) rotate(-30deg)', opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'ease-in' });
      }
      ssNext();
    }, 7000 + Math.random() * 9000);
  }
  function ssStop() { clearTimeout(ssT); ssT = 0; }

  /* Huy hiệu thành viên: khung huy hiệu, số cố định do máy chủ cấp (1, 2, 3...) nằm giữa. Không có số thì không hiện gì. */
  function memberBadge(n, z) {
    n = Math.floor(Number(n)); if (!(n > 0)) return ''; z = z || 34;
    var d = String(n).length, f = Math.round(z * (d <= 2 ? .36 : d === 3 ? .29 : d === 4 ? .23 : .19) * 10) / 10;
    return '<span class="kdr-mb" title="Thành viên số ' + n + '"><span class="kdr-mbm" style="--z:' + z + 'px"><img src="assets_radar/huy_hieu_thanh_vien.webp" alt="" draggable="false" decoding="async"><b style="font-size:' + f + 'px">' + n + '</b></span><span>Thành viên</span></span>';
  }
  window.KDMemberBadge = memberBadge;
  function build() {
    if (built) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.className = 'kdr' + (isGod() ? ' god' : ''); root.id = 'kdr'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Đồng đội Vũ Trụ');
    root.innerHTML =
      auroraHtml() + '<div class="kdr-top"><button type="button" class="kdr-x" id="kdr-x" aria-label="Đóng đồng đội">✕</button><div class="kdr-vs" role="group" aria-label="Chế độ đồng đội"><button type="button" id="kdr-vn" class="kdr-vsb">Vũ Trụ</button><button type="button" id="kdr-vg" class="kdr-vsb kdr-arena" aria-label="Đấu Trường thẻ bài"><svg class="kdr-ar-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l10 10M20 4L10 14"/><path d="M3 15l4 4M21 15l-4 4M7 19l-3 2M17 19l3 2"/></svg><span>Đấu Trường</span><i class="kdr-ar-new" aria-hidden="true">MỚI</i></button></div><span class="kdr-sr" id="kdr-ttl"></span></div>' +
      '<button type="button" class="kdr-sxp" id="kdr-sxp" aria-pressed="false"></button>' +
      '<button type="button" class="kdr-tkc" id="kdr-tkc" aria-label="Mở Tín vật Tri kỷ"></button>' +
      '<div class="kdr-stage" id="kdr-stage">' +
      '<div class="kdr-gal" aria-hidden="true"></div>' + cmpSvg() +
      RINGS.map(function (r) { return '<div class="kdr-ring" style="width:' + (r.f * 100) + '%;height:' + (r.f * 100) + '%"><i>' + r.km + ' km</i></div>'; }).join('') +
      '<div class="kdr-sweep" id="kdr-sweep"></div><div class="kdr-core"></div><div id="kdr-dots"></div><i class="kdr-ping" id="kdr-ping"></i></div>' +
      '<div class="kdr-fact" id="kdr-fact" role="note"></div>' +
      '<p class="kdr-sr" id="kdr-status" role="status"></p><p class="kdr-sr" id="kdr-mytrust"></p>' +
      '<button type="button" class="kdr-cty" id="kdr-cty" aria-label="Chọn nơi quét"><span id="kdr-cty-t"></span></button>' +
      '<button type="button" class="kdr-bgt" id="kdr-bgt" aria-pressed="false"><i></i><span id="kdr-bgt-t"></span></button>' +
      '<div class="kdr-dock" id="kdr-dock">' +
      '<button type="button" class="kdr-db" id="kdr-team" aria-label="Bạn bè">' + '<img class="kdr-ic" src="assets/ui/radar_dock_team.webp" alt="" draggable="false">' + '<b id="kdr-team-n"></b><span>Bạn bè</span></button>' +
      '<button type="button" class="kdr-db" id="kdr-grp" aria-label="Trạm của bạn"><img class="kdr-ic" src="assets/ui/radar_dock_grp.webp" alt="" draggable="false"><span>Trạm</span></button>' +
      '<button type="button" class="kdr-db main" id="kdr-scan" aria-label="Quét">' + '<img class="kdr-ic" src="assets/ui/radar_dock_scan.webp" alt="" draggable="false">' + '<span>Quét</span></button>' +
      '<button type="button" class="kdr-db" id="kdr-rk" aria-label="Bảng xếp hạng"><img class="kdr-ic" src="assets/ui/radar_dock_rk.webp" alt="" draggable="false"><span>Hạng</span></button>' +
      '<button type="button" class="kdr-db" id="kdr-hide" aria-label="Ẩn khỏi đồng đội">' + '<img class="kdr-ic" src="assets/ui/radar_dock_hide.webp" alt="" draggable="false">' + '<span id="kdr-hide-t">Ẩn</span></button></div>' +
      '<div class="kdr-sheet" id="kdr-sheet" aria-hidden="true"><div class="kdr-card"><button type="button" class="kdr-sx" id="kdr-sx" aria-label="Đóng">✕</button>' +
      '<div class="kdr-sh-avw"><div class="kdr-sh-av" id="kdr-sh-av"></div><span id="kdr-sh-sx"></span><span id="kdr-sh-vb"></span></div><div class="kdr-sh-name" id="kdr-sh-name"></div><div class="kdr-sh-title" id="kdr-sh-title"></div><div class="kdr-sh-meta" id="kdr-sh-meta"></div>' +
      '<div id="kdr-sh-body"></div>' +
      '<div class="kdr-safe"><button type="button" id="kdr-block">Chặn</button><button type="button" id="kdr-report">Báo cáo</button></div></div></div>' +
      '<div class="kdr-sheet" id="kdr-rank" aria-hidden="true"><div class="kdr-card kdr-hall"><button type="button" class="kdr-sx" id="kdr-rx" aria-label="Đóng">✕</button>' +
      '<div class="kdr-hall-h"><span class="kdr-orn">✦</span><h2>Bảng Vinh Danh</h2><span class="kdr-orn">✦</span></div>' +
      '<p class="kdr-hall-s">Chỉ tính chế độ A (đủ đồng hồ và cân) · Mô phỏng</p>' +
      '<div class="kdr-segs"><div class="kdr-seg" id="kdr-rspan"></div><div class="kdr-seg" id="kdr-rscope"></div></div>' +
      '<div class="kdr-hall-body" id="kdr-rbody"></div><div id="kdr-rme"></div><p class="kdr-rnote" id="kdr-rnote"></p></div></div>' +
      '<div class="kdr-sheet" id="kdr-list" aria-hidden="true"><div class="kdr-card"><button type="button" class="kdr-sx" id="kdr-lx" aria-label="Đóng">✕</button>' +
      '<p class="kdr-list-h">Tri kỷ</p><p class="kdr-list-s">Cùng đạt Vô Ngã mỗi ngày. Đủ 7 ngày chung là có quà.</p><div class="kdr-rows" id="kdr-rows"></div></div></div>' +
      '<div class="kdr-sheet" id="kdr-gsheet" aria-hidden="true"><div class="kdr-card"><button type="button" class="kdr-sx" id="kdr-gx" aria-label="Đóng">✕</button>' +
      '<p class="kdr-list-h">Phi đội</p><div class="kdr-ship" id="kdr-ship"></div><button type="button" class="kdr-btn" id="kdr-ginv">Mời bạn vào phi đội</button></div></div>' +
      '<div class="kdr-toast" id="kdr-toast" role="status"></div>';
    document.body.appendChild(root);
    $('kdr-x').onclick = close;
    $('kdr-sx').onclick = closeSheet;
    $('kdr-lx').onclick = closeList;
    $('kdr-rx').onclick = closeRank;
    /* Tinh gọn: radar chỉ mở Quét và Bạn bè. Các nút còn lại tạm khóa, chạm vào hiện hộp báo sẽ mở theo mốc phát triển của ứng dụng. Đặt LOCK_MORE = false để mở lại. */
    var LOCK_MORE = true;
    function lockedTap(name) { return function () { sfx('tap'); try { if (window.KDConfirm && KDConfirm.info) { KDConfirm.info({ title: name + ' tạm khóa', body: 'Sắp mở.', ok: 'Đã hiểu' }); return; } } catch (e) {} toast(name + ' tạm khóa, sẽ mở theo mốc phát triển'); }; }
    function lockBtn(id, name) { var b = $(id); if (!b) return; b.classList.add('kdr-lk'); b.onclick = lockedTap(name); }
    $('kdr-rk').onclick = function () { sfx('tap'); if (rankOpen) closeRank(); else openRank(); };
    $('kdr-team').onclick = function () { sfx('tap'); if (listOpen) closeList(); else openList(); };
    $('kdr-hide').onclick = toggleHide;
    $('kdr-bgt').onclick = toggleBg;
    $('kdr-cty').onclick = openCity;
    $('kdr-sxp').onclick = sxpClick;
    $('kdr-tkc').onclick = function () { sfx('tap'); try { if (window.KDTriKy) KDTriKy.openCloset(); } catch (e) {} };
    $('kdr-grp').onclick = function () { sfx('tap'); try { if (window.KDTramShop) KDTramShop.open(); else toast('Trạm chưa sẵn sàng'); } catch (e) {} };
    $('kdr-gx').onclick = closeGrp;
    $('kdr-ginv').onclick = function () { toast('Mời bạn bè sẽ mở khi đồng đội ra mắt thật'); };
    $('kdr-scan').onclick = scan;
    $('kdr-vn').onclick = function () { setView('normal'); };
    $('kdr-vg').onclick = openArena;
    $('kdr-block').onclick = function () { if (cur < 0) return; var i = cur; closeSheet(); var d = document.querySelector('.kdr-dot[data-i="' + i + '"]'); if (d) d.classList.add('gone'); people[i].gone = true; later(function () { if (d && d.parentNode) d.parentNode.removeChild(d); status(); }, 420); toast('Đã chặn tín hiệu này (mô phỏng)'); };
    $('kdr-report').onclick = function () { toast('Đã ghi nhận báo cáo (mô phỏng)'); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('on')) { if (grpOpen) closeGrp(); else if (rankOpen) closeRank(); else if (listOpen) closeList(); else if ($('kdr-sheet').classList.contains('on')) closeSheet(); else close(); } });
    if (LOCK_MORE) { lockBtn('kdr-rk', 'Bảng xếp hạng'); }
    built = true; viewSync();
  }


  /* ===== RADAR THẬT (đăng nhập tài khoản): hỏi đồng ý -> lấy vị trí gần đúng -> hỏi máy chủ ai ở quanh. Khách chơi thử vẫn dùng bản mô phỏng. ===== */
  function real() { try { if (window.KD_LOCK) return false; var g = localStorage.getItem('kdrive_guest'); if (g === 'true' || g === '1') return false; return !!(window.KDSync && KDSync.enabled && KDSync.enabled() && KDSync.api && localStorage.getItem('kdrive_session') === 'active'); } catch (e) { return false; } }
  var K_LOC = 'kd_radar_loc_ok', K_BG = 'kd_radar_bg_ok';   /* K_BG: đồng ý hiện trên Radar cả khi đang ở Trạm (kd_presence.js) */
  function locOk() { try { return localStorage.getItem(K_LOC) === '1'; } catch (e) { return false; } }
  /* ---- CHỌN NƠI QUÉT: Quanh đây (vị trí thật) hoặc một thành phố trong danh sách do máy chủ giữ (app chỉ gửi mã, không gửi tọa độ). Chọn từ xa sống 30 phút. ---- */
  var K_CITY = 'kd_radar_city', cityLapsed = false;
  function cityGet() {
    try {
      var o = JSON.parse(localStorage.getItem(K_CITY) || 'null');
      if (o && typeof o.c === 'string' && o.c && o.c !== 'all' && o.until > Date.now()) return o;   /* 'all' (Toàn quốc, bản cũ) không còn: bảng chọn giờ hiện số người từng thành phố */
      if (o) { localStorage.removeItem(K_CITY); cityLapsed = true; }
    } catch (e) {}
    return null;
  }
  function citySet(c, n) { try { if (c) localStorage.setItem(K_CITY, JSON.stringify({ c: c, n: n || '', until: Date.now() + 30 * 60 * 1000 })); else localStorage.removeItem(K_CITY); } catch (e) {} }
  function cityName(cg) { return cg ? (cg.c === 'all' ? 'Toàn quốc' : (cg.n || 'thành phố')) : 'Quanh đây'; }
  function ctyPaint() {
    var b = $('kdr-cty'); if (!b) return;
    var cg = cityGet(), show = real() && !hidden;
    b.classList.toggle('show', show); b.classList.toggle('on', !!cg);
    $('kdr-cty-t').textContent = 'Quét: ' + cityName(cg) + ' ▾';
  }
  function closeCity() { var o = $('kdr-cy'); if (o) o.remove(); }
  function pickCity(c, n) {
    sfx('tap'); closeCity();
    if (c !== 'near' && !locOk()) { askLoc(function () { pickCity(c, n); }, function () { toast('Cần bật vị trí để quét'); }); return; }
    if (c === 'near') { citySet(null); } else citySet(c, n);
    people = []; paint(); scanning = false; lastPulse = null;
    if (c === 'near') { toast('Quét quanh đây'); startReal(); } else { toast(c === 'all' ? 'Xem cả nước' : 'Bạn đang ghé thăm ' + n + ' trong 30 phút'); realScan(); }
  }
  function openCity() {
    if (!real()) return; sfx('tap'); closeCity();
    var ov = document.createElement('div'); ov.id = 'kdr-cy'; ov.className = 'kdr-cy'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Chọn nơi quét');
    var box = document.createElement('div'), h = document.createElement('h3'), sub = document.createElement('p'), ls = document.createElement('div'), x = document.createElement('button');
    h.textContent = 'Chọn nơi quét'; sub.textContent = 'Ở xa vẫn quét được, bạn hiện là khách 30 phút.'; ls.className = 'ls';
    x.type = 'button'; x.className = 'c'; x.textContent = 'Đóng'; x.onclick = function () { sfx('tap'); closeCity(); };
    var cur = cityGet();
    function row(c, n, st, label, kk) {
      var r = document.createElement('button'); r.type = 'button'; r.className = 'r' + ((cur ? cur.c : 'near') === c ? ' on' : '');
      var t = document.createElement('span'); t.textContent = label || n; r.appendChild(t);
      if (typeof kk === 'number') { var i = document.createElement('i'); i.className = kk > 0 ? st : 'vang'; i.textContent = kk > 0 ? kk + ' người' : 'Vắng'; r.appendChild(i); }
      r.onclick = function () { pickCity(c, n); }; return r;
    }
    ls.appendChild(row('near', 'Quanh đây', '', 'Quanh đây'));
    var wait = document.createElement('p'); wait.textContent = 'Đang tải danh sách…'; ls.appendChild(wait);
    box.appendChild(h); box.appendChild(sub); box.appendChild(ls); box.appendChild(x); ov.appendChild(box); root.appendChild(ov);
    ov.onclick = function (e) { if (e.target === ov) closeCity(); };
    KDSync.api('POST', '/v1/radar/cities', {}).then(function (r) {
      if (!$('kdr-cy')) return; wait.remove();
      var L = r && r.status === 200 && r.json && Array.isArray(r.json.cities) ? r.json.cities : null;
      if (!L) { var e2 = document.createElement('p'); e2.textContent = 'Chưa tải được danh sách. Thử lại sau.'; ls.appendChild(e2); return; }
      var tot = 0, home = r.json && typeof r.json.home === 'string' ? r.json.home : '', A = L.filter(function (c) { return c && typeof c.c === 'string' && typeof c.n === 'string'; }).map(function (c, ix) { return { c: c, ix: ix, k: typeof c.k === 'number' ? c.k : 0 }; });
      A.sort(function (a, b) { return b.k - a.k || a.ix - b.ix; });   /* nơi đang có người lên đầu */
      A.forEach(function (a) { tot += a.k; if (home && a.c.c === home) return;   /* người đang ở thành phố này chỉ quét Quanh đây */
        ls.appendChild(row(a.c.c, a.c.n, a.c.s === 'dong' ? 'dong' : '', '', a.k)); });
      var tp = document.createElement('p'); tp.textContent = 'Cả nước đang có ' + tot + ' người'; tp.style.margin = '6px 0 2px'; ls.appendChild(tp);
    }, function () { if (!$('kdr-cy')) return; wait.textContent = 'Chưa tải được danh sách. Thử lại sau.'; });
  }
  function hashDeg(str) { var h = 0, i; str = String(str || ''); for (i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h % 360; }
  function ringOf(km) { return km <= 10 ? 0 : km <= 20 ? 1 : 2; }
  function askLoc(onYes, onNo) {
    var old = $('kdr-loc'); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = 'kdr-loc'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Chia sẻ vị trí');
    ov.style.cssText = 'position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.8);font-family:"Be Vietnam Pro",system-ui,sans-serif';
    ov.innerHTML = '<div style="width:min(100%,360px);max-height:92vh;overflow-y:auto;background:#140f33;border:1px solid rgba(150,255,214,.35);border-radius:22px;padding:18px 16px 14px;color:#fff;box-shadow:0 20px 60px rgba(0,0,0,.6)">' +
      '<div style="text-align:center;font-size:18px;font-weight:800;line-height:1.3;text-wrap:balance">Chia sẻ vị trí?</div>' +
      '<div style="margin:10px 0 14px;font-size:13px;line-height:1.55;color:#d7d0ff;text-wrap:pretty">Vị trí được làm tròn ~2km, tự xóa sau 15 phút. Người khác chỉ thấy biệt danh, linh vật và khoảng cách. Tắt lúc nào cũng được.</div>' +
      '<button type="button" id="kdr-loc-y" style="display:block;width:100%;border:0;border-radius:14px;background:#FFC83A;color:#3a2200;font:800 15px \'Be Vietnam Pro\',system-ui,sans-serif;padding:12px;cursor:pointer">Đồng ý chia sẻ</button>' +
      '<button type="button" id="kdr-loc-n" style="display:block;width:100%;margin-top:6px;border:0;background:none;color:#cfc8f5;font:600 13px \'Be Vietnam Pro\',system-ui,sans-serif;padding:10px;cursor:pointer">Để sau</button></div>';
    root.appendChild(ov);
    $('kdr-loc-y').onclick = function () { sfx('tap'); try { localStorage.setItem(K_LOC, '1'); localStorage.setItem(K_BG, '1'); } catch (e) {} ov.remove(); onYes(); };
    $('kdr-loc-n').onclick = function () { sfx('tap'); ov.remove(); onNo(); };
  }
  function askBg(done) {
    var old = $('kdr-bg'); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = 'kdr-bg'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Hiện trên Radar khi ở Trạm');
    ov.style.cssText = 'position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.8);font-family:"Be Vietnam Pro",system-ui,sans-serif';
    ov.innerHTML = '<div style="width:min(100%,360px);max-height:92vh;overflow-y:auto;background:#140f33;border:1px solid rgba(150,255,214,.35);border-radius:22px;padding:18px 16px 14px;color:#fff;box-shadow:0 20px 60px rgba(0,0,0,.6)">' +
      '<div style="text-align:center;font-size:18px;font-weight:800;line-height:1.3;text-wrap:balance">Hiện trên Radar khi bạn ở Trạm?</div>' +
      '<div style="margin:10px 0 14px;font-size:13px;line-height:1.55;color:#d7d0ff;text-wrap:pretty">Bạn có muốn chấm của mình sáng trên Radar cả khi bạn chỉ đang ở Trạm, không cần mở Radar? Bạn thoát app thì chấm biến mất. Máy chủ làm tròn vị trí khoảng 2 km và tự xóa sau tối đa 15 phút. Nút Ẩn để dừng bất cứ lúc nào.</div>' +
      '<button type="button" id="kdr-bg-y" style="display:block;width:100%;border:0;border-radius:14px;background:#FFC83A;color:#3a2200;font:800 15px \'Be Vietnam Pro\',system-ui,sans-serif;padding:12px;cursor:pointer">Đồng ý</button>' +
      '<button type="button" id="kdr-bg-n" style="display:block;width:100%;margin-top:6px;border:0;background:none;color:#cfc8f5;font:600 13px \'Be Vietnam Pro\',system-ui,sans-serif;padding:10px;cursor:pointer">Chỉ khi tôi mở Radar</button></div>';
    root.appendChild(ov);
    $('kdr-bg-y').onclick = function () { sfx('tap'); try { localStorage.setItem(K_BG, '1'); } catch (e) {} ov.remove(); done(); };
    $('kdr-bg-n').onclick = function () { sfx('tap'); try { localStorage.setItem(K_BG, '0'); } catch (e) {} ov.remove(); done(); };
  }
  function getPos(cb) {
    try {
      if (!navigator.geolocation) { cb(null); return; }
      navigator.geolocation.getCurrentPosition(function (p) { try { localStorage.setItem('kd_sky_pos', JSON.stringify({ lat: p.coords.latitude, lng: p.coords.longitude })); } catch (e) {} cb({ lat: p.coords.latitude, lng: p.coords.longitude }); }, function () { cb(null); }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 120000 });
    } catch (e) { cb(null); }
  }
  /* Quét kiểu thành phố vẫn phải có vị trí thật: báo chấm Ở NHÀ của mình (10 phút một lần) để người ở quê mình vẫn thấy mình khi mình đi ghé thăm nơi khác */
  var K_HP = 'kd_radar_hp';
  function homePing(p, done) {
    var last = 0; try { last = +localStorage.getItem(K_HP) || 0; } catch (e) {}
    if (Date.now() - last < 10 * 60 * 1000) { done(); return; }
    try { localStorage.setItem(K_HP, String(Date.now())); } catch (e) {}
    var m = me(), fin = function () { done(); };
    try { KDSync.api('POST', '/v1/radar/ping', { lat: p.lat, lng: p.lng, radius_km: 30, mascot: m.mascot, look: myLoadout() }).then(fin, fin); } catch (e) { done(); }
  }
  var scanning = false, dbg = 'Đồng đội v3 · chờ quét';   /* dbg: dòng chẩn đoán, chỉ hiện khi KD_RADAR_DEMO = true */
  function realScan(quiet) {
    var cg = cityGet();
    if (cityLapsed) { cityLapsed = false; if (quiet !== true) toast('Đã về quét quanh đây'); }
    if (scanning || hidden || !locOk()) return; scanning = true; if (quiet !== true) { lastPulse = null; notifyNew(); }
    if (quiet !== true) $('kdr-status').textContent = 'Đang lắng nghe…';
    (cg ? function (cb) { getPos(function (p) { if (!p) { cb(null); return; } homePing(p, function () { cb({ city: cg.c }); }); }); } : getPos)(function (pos) {
      if (!pos) { scanning = false; dbg = 'không lấy được vị trí · ' + new Date().toTimeString().slice(0, 8); if (quiet === true) { status(); return; } people = []; paint(); $('kdr-status').textContent = 'Chưa lấy được vị trí. Hãy bật vị trí và cho phép ứng dụng, rồi bấm Quét.'; toast('Chưa lấy được vị trí'); return; }
      var m = me(), t0 = new Date(), lk = myLoadout();
      try { localStorage.setItem('kd_radar_look', JSON.stringify(lk)); } catch (e) {}   /* Trạm dùng bản này khi báo vị trí (kd_presence.js) */
      KDSync.api('POST', '/v1/radar/ping', pos.city ? { city: pos.city, mascot: m.mascot, look: lk } : { lat: pos.lat, lng: pos.lng, radius_km: 30, mascot: m.mascot, look: lk }).then(function (r) {
        scanning = false; if (!root || !root.classList.contains('on')) return;
        dbg = 'ping ' + r.status + (r.json && r.json.error ? ' ' + r.json.error : '') + ' · ' + (r.json && r.json.radar_code ? r.json.radar_code : '-') + ' · thấy ' + ((r.json && r.json.nearby) ? r.json.nearby.length : '-') + ' · ' + (pos.city ? pos.city : pos.lat.toFixed(3) + ',' + pos.lng.toFixed(3)) + ' · ' + t0.toTimeString().slice(0, 8);
        if (r.status === 200 && r.json && r.json.radar_code) { try { localStorage.setItem('kd_radar_code', r.json.radar_code); } catch (e) {} }   /* lưu mã để hiện trong Hồ sơ của Trạm mình */
        if (r.status !== 200 || !r.json) { if (quiet === true) { status(); return; } people = []; paint(); $('kdr-status').textContent = r.status === 0 ? 'Chưa có mạng. Thử lại sau nhé.' : 'Máy chủ đang bận. Thử lại sau nhé.'; return; }
        people = (r.json.nearby || []).map(function (n) {
          var cm = n.distance_km == null, km = cm ? 0 : Math.max(2, Number(n.distance_km) || 2);   /* không có km (khách ghé thăm / quét theo thành phố): xếp vòng giữa, không hiện số */
          var tag = n.visit === 1 ? (n.city ? n.city + ' · Ghé thăm' : (n.from_n ? 'Ghé thăm từ ' + n.from_n : 'Ghé thăm')) : (n.city || '');
          var dt = (n.dot && typeof n.dot === 'object') ? n.dot : null, fr0 = dt && dt.frame ? lookIt(dt.frame) : null;
          return { real: true, dot: dt, mode: (dt && MODE[dt.md]) ? dt.md : '', sex: (dt && (dt.sx === 'm' || dt.sx === 'f')) ? dt.sx : '', frame: (fr0 && fr0.cls) || '', id: (n.mascot && window.KD_MASCOTS && KD_MASCOTS[n.mascot]) ? n.mascot : 'pig', lv: 3, ring: cm ? 1 : ringOf(km), ang: hashDeg(n.radar_code), nick: n.nick || 'Người bạn chưa biết tên', mn: (dt && Number(dt.mn) > 0) ? Math.floor(Number(dt.mn)) : 0, km: km, tag: tag, code: n.radar_code, vn: n.vn === 1, linked: false, sent: 0, log: [], gone: false, streak: 0, bond: 0 };
        });
        paint();
        if (quiet !== true) { toast(people.length ? people.length + ' tín hiệu' : (cg ? 'Chưa có ai ở ' + cityName(cg) + ' lúc này' : 'Chưa có ai quanh bạn lúc này')); scanSound(people.length); }
      }, function () { scanning = false; });
    });
  }
  /* Radar mở thì tự quét lại mỗi 90 giây để thấy người mới vào và giữ chấm của mình trên radar (máy chủ chỉ giữ vị trí 5 phút) */
  var autoT = null;
  function autoStop() { if (autoT) { clearInterval(autoT); autoT = null; } if (pulseT) { clearInterval(pulseT); pulseT = null; } }
  var seenU = -1, seenI = -1;
  /* nhịp nhẹ: hỏi máy chủ vài con số (1 lệnh). Chỉ tải lại cả danh sách khi số đổi, hoặc đang mở danh sách, hoặc máy chủ cũ chưa có nhịp nhẹ */
  var lastPulse = null;
  function socPulse(cb) {
    if (!real()) { if (cb) cb(); return; }
    api('pulse', {}).then(function (r) {
      if (r && r.status === 200 && r.json && typeof r.json.unread === 'number') {
        var p = r.json, q = lastPulse, same = q && ['unread', 'friends', 'incoming', 'outgoing', 'fb_in', 'fb_ok'].every(function (k) { return q[k] === p[k]; });
        lastPulse = p;
        if (same && !listOpen) { if (cb) cb(); return; }
      }
      socLoad(cb);
    }, function () { if (cb) cb(); });
  }
  function notifyNew(done) {
    var u0 = SOC.unread, i0 = SOC.incoming.length;
    socPulse(function () {
      if (done) { try { done(); } catch (e) {} }
      if (seenU >= 0 && (SOC.unread > seenU || SOC.incoming.length > seenI)) { sfx('sparkle', 'a'); toast(SOC.incoming.length > seenI ? 'Có lời mời kết bạn mới' : 'Bạn nhận được một lời chào'); }
      seenU = SOC.unread; seenI = SOC.incoming.length;
      if (listOpen) renderRealList();
    });
  }
  function autoStart() {
    autoStop();
    autoT = setInterval(function () {
      if (!real() || hidden || !locOk() || !root || !root.classList.contains('on') || (document.visibilityState && document.visibilityState !== 'visible')) return;
      realScan(true);
    }, 90000);
    /* tin mới (lời mời, tin nhắn): hỏi nhẹ mỗi 15 giây khi Radar đang mở và bạn còn chạm vào màn hình (quá 3 phút không chạm thì nghỉ, chạm lại là hỏi tiếp) */
    if (pulseT) clearInterval(pulseT);
    pulseT = setInterval(function () {
      if (!real() || !root || !root.classList.contains('on') || (document.visibilityState && document.visibilityState !== 'visible') || pulsing) return;
      if (performance.now() - lastTouch > 180000) return;
      pulsing = true; notifyNew(function () { pulsing = false; });
    }, 15000);
  }
  var pulseT = null, pulsing = false, lastTouch = performance.now();
  try {
    document.addEventListener('pointerdown', function () { var idle = performance.now() - lastTouch > 180000; lastTouch = performance.now(); if (idle && root && root.classList.contains('on') && real() && !pulsing) { pulsing = true; notifyNew(function () { pulsing = false; }); } }, true);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && root && root.classList.contains('on') && real() && !pulsing) { pulsing = true; notifyNew(function () { pulsing = false; }); } });
  } catch (e) {}
  function startReal() { autoStart(); if (cityGet() && locOk()) { realScan(); return; } if (locOk()) { var bg = null; try { bg = localStorage.getItem(K_BG); } catch (e) {} if (bg === null) askBg(realScan); else realScan(); } else askLoc(realScan, function () { close(); }); }


  /* ===== BẠN BÈ THẬT: kết bạn, lời chào soạn sẵn (chỉ gửi mã câu), chặn, báo cáo, hộp thư ===== */
  var SOC = { friends: [], incoming: [], outgoing: [], left: {}, limit: 3, inbox: [], unread: 0, fbIn: [], fbOk: [] };
  function api(path, body) { return KDSync.api('POST', '/v1/social/' + path, body || {}); }
  function socLoad(cb) {
    if (!real()) { if (cb) cb(); return; }
    api('list').then(function (r) {
      if (r.status === 200 && r.json) { SOC.friends = r.json.friends || []; SOC.incoming = r.json.incoming || []; SOC.outgoing = r.json.outgoing || []; SOC.left = r.json.left || {}; SOC.limit = r.json.daily_limit || 3; SOC.cw = r.json.claim_week || null; SOC.myMd = r.json.my_md || ''; }
      return api('inbox', {});
    }).then(function (r) {
      if (r && r.status === 200 && r.json) { SOC.inbox = r.json.messages || []; SOC.unread = r.json.unread || 0; }
      return api('fb_list', {});
    }).then(function (r) {
      if (r && r.status === 200 && r.json) { SOC.fbIn = r.json.fb_in || []; SOC.fbOk = r.json.fb_ok || []; }
      teamBadge(); if (cb) cb(); try { fbPrompt(); } catch (e) {}
    }, function () { if (cb) cb(); });
  }
  function relOf(code) {
    var i; for (i = 0; i < SOC.friends.length; i++) if (SOC.friends[i].code === code) return 'friend';
    for (i = 0; i < SOC.incoming.length; i++) if (SOC.incoming[i].code === code) return 'got';
    for (i = 0; i < SOC.outgoing.length; i++) if (SOC.outgoing[i].code === code) return 'sent';
    return 'none';
  }
  function GR() { try { return (window.KD_RADAR_ITEMS && KD_RADAR_ITEMS.data && KD_RADAR_ITEMS.data.greet) || []; } catch (e) { return []; } }
  /* các câu chào mình được dùng, kèm mã câu "gói:số thứ tự" để gửi lên máy chủ thay cho chữ */
  function poolKeys() {
    var out = [], owned = me().owned, night = false, h = new Date().getHours();
    try { night = KD_RADAR_ITEMS.isNight(h); } catch (e) {}
    GR().forEach(function (g) {
      if (!(g.price === 0 || owned.indexOf(g.id) >= 0)) return;
      (g.lines || []).forEach(function (l, i) { if (typeof l === 'string') out.push({ k: g.id + ':' + i, t: l }); else if (!l.r && (!l.night || night)) out.push({ k: g.id + ':' + i, t: l.t }); });
    });
    if (!out.length) FALLBACK.forEach(function (t, i) { out.push({ k: 'fb:' + i, t: t }); });
    return out;
  }
  function keyText(k) {
    var a = String(k || '').split(':'), i = parseInt(a[1], 10), g;
    if (a[0] === 'fb') return FALLBACK[i] || 'Một lời chào từ bạn bè';
    g = GR().filter(function (x) { return x.id === a[0]; })[0];
    if (g && g.lines && g.lines[i] != null) return typeof g.lines[i] === 'string' ? g.lines[i] : g.lines[i].t;
    return 'Một lời chào từ bạn bè';
  }
  function sendPreset(code, k, after) {
    api('send', { code: code, preset: k }).then(function (r) {
      if (r.status === 200 && r.json) { SOC.left[code] = r.json.left; toast('Đã gửi lời chào'); }
      else if (r.status === 429) { SOC.left[code] = 0; toast('Hôm nay bạn đã gửi đủ lượt cho người này'); }
      else if (r.status === 403) { toast('Hai bạn chưa là bạn bè'); socLoad(); }
      else toast(r.status === 0 ? 'Chưa có mạng' : 'Chưa gửi được, thử lại sau');
      if (after) after();
    });
  }
  /* bảng chọn lời chào: liệt kê các câu theo gói, gói chưa mua hiện mờ có khóa */
  /* câu trả lời nhanh (gói Cơ bản, cờ r) */
  function replyKeys() { var out = []; GR().forEach(function (g) { if (g.price !== 0) return; (g.lines || []).forEach(function (l, i) { if (typeof l !== 'string' && l.r) out.push({ k: g.id + ':' + i, t: l.t }); }); }); return out; }
  function packLines(g) {
    var night = false; try { night = KD_RADAR_ITEMS.isNight(new Date().getHours()); } catch (e) {}
    var out = [];
    (g.lines || []).forEach(function (l, i) { var t = typeof l === 'string' ? l : l.t, nightOnly = typeof l !== 'string' && l.night; if (typeof l !== 'string' && l.r) return; if (!nightOnly || night) out.push({ k: g.id + ':' + i, t: t }); });
    return out;
  }
  /* tên hiển thị của một người: tên bạn tự đặt (kd_alias, dùng chung với bảng Tri kỷ) > 'Bạn NN' nếu đã là bạn > tên công khai */
  function friendNo(code) { try { for (var i = 0; i < SOC.friends.length; i++) { var f = SOC.friends[i]; if (f.code === code && f.n) return 'Bạn ' + (f.n < 10 ? '0' + f.n : f.n); } } catch (e) {} return ''; }
  function dispName(p) { return aliasOf(p.code) || friendNo(p.code) || (p.nick && p.nick !== 'Người bạn chưa biết tên' ? p.nick : '') || 'Người bạn chưa biết tên'; }
  function aliasOf(code) { try { var v = JSON.parse(localStorage.getItem('kd_alias') || '{}')[code]; return typeof v === 'string' ? v : ''; } catch (e) { return ''; } }   /* tên bạn tự đặt cho người bạn, chỉ trên máy này */
  function openPicker(code, nick, left, after) {
    nick = aliasOf(code) || nick;
    if (!noticeSeen() && FREE_NOW) { freeNotice(function () { openPicker(code, nick, left, after); }); return; }
    var old = $('kdr-pk'); if (old) old.remove();
    var owned = me().owned, ov = document.createElement('div'); ov.id = 'kdr-pk'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.style.cssText = 'position:absolute;inset:0;z-index:40;display:flex;align-items:flex-end;justify-content:center;background:rgba(6,4,20,.7);font-family:"Be Vietnam Pro",system-ui,sans-serif';
    var card = document.createElement('div');
    card.style.cssText = 'width:100%;max-width:440px;max-height:78%;display:flex;flex-direction:column;background:#140f33;border:1px solid rgba(150,255,214,.3);border-radius:22px 22px 0 0;padding:14px 14px 10px;color:#fff';
    var hd = document.createElement('div'); hd.style.cssText = 'font-weight:800;font-size:16px;text-align:center;text-wrap:balance';
    hd.textContent = 'Chọn lời gửi ' + (nick || 'bạn ấy');
    var sb = document.createElement('div'); sb.style.cssText = 'font-size:12px;color:#cfc8f5;text-align:center;margin:3px 0 8px'; sb.textContent = 'Còn ' + left + ' lượt hôm nay';
    var list = document.createElement('div'); list.style.cssText = 'overflow-y:auto;flex:1;padding-bottom:6px';
    var gs = GR().slice(), any = false;
    if (!gs.length) gs = [{ id: 'fb', title: 'Cơ bản', price: 0, lines: FALLBACK }];
    function mkPack(g, open) {
      var title = g.name || g.title || g.id;
      var h = document.createElement('div'); h.style.cssText = 'font-weight:800;font-size:12px;letter-spacing:.3px;color:' + (open ? '#ffe08a' : '#8c84bf') + ';margin:10px 2px 5px';
      h.textContent = title + (open ? '' : '  ·  chưa mở'); list.appendChild(h);
      if (!open) return;
      packLines(g).forEach(function (o) {
        any = true;
        var b = document.createElement('button'); b.type = 'button'; b.textContent = o.t; b.disabled = left <= 0;
        b.style.cssText = 'display:block;width:100%;text-align:left;margin:0 0 6px;padding:11px 13px;border-radius:14px;border:1px solid rgba(150,255,214,.25);background:rgba(122,90,224,.18);color:#fff;font:600 13.5px/1.4 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;text-wrap:pretty;opacity:' + (left <= 0 ? '.45' : '1');
        b.onclick = function () { if (b.disabled) return; sfx('tap'); ov.remove(); sendPreset(code, o.k, after); };
        list.appendChild(b);
      });
    }
    gs.forEach(function (g) { if (g.price === 0 || owned.indexOf(g.id) >= 0 || g.id === 'fb') mkPack(g, true); });
    gs.forEach(function (g) { if (!(g.price === 0 || owned.indexOf(g.id) >= 0 || g.id === 'fb')) mkPack(g, false); });
    var cl = document.createElement('button'); cl.type = 'button'; cl.textContent = 'Đóng';
    cl.style.cssText = 'margin-top:4px;border:0;background:none;color:#cfc8f5;font:600 13px "Be Vietnam Pro",system-ui,sans-serif;padding:10px;cursor:pointer';
    cl.onclick = function () { sfx('tap'); ov.remove(); };
    ov.onclick = function (e) { if (e.target === ov) (window.kdNudge||function(o){try{var c=o.firstElementChild;c&&c.animate&&c.animate([{translate:'0 0'},{translate:'-8px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:280,easing:'ease-out'})}catch(e){}})(ov); };
    card.appendChild(hd); card.appendChild(sb); card.appendChild(list); card.appendChild(cl); ov.appendChild(card); root.appendChild(ov);
  }
  /* đồ đang đeo của mình (chỉ mã món đã sở hữu) gửi kèm ping để bạn bè xem hồ sơ trạm điều phối */
  var LOOK_SLOTS = ['frame', 'sweep', 'core', 'wave', 'pcard', 'mini', 'fx', 'orb', 'title'], ACC_SLOTS = ['aura', 'glass', 'hat', 'sticker', 'bg', 'world'];
  var LOOK_LABEL = { mascot: 'Linh vật', title: 'Danh hiệu', frame: 'Khung ảnh', orb: 'Quả cầu', sweep: 'Tia quét', core: 'Lõi đồng đội', wave: 'Sóng kết nối', pcard: 'Thẻ hồ sơ', mini: 'Món nhỏ', fx: 'Hiệu ứng nhân vật', aura: 'Hào quang', glass: 'Kính', hat: 'Mũ, băng đầu', sticker: 'Biểu tượng' };
  function myLoadout() {
    var m = me(), out = {};
    LOOK_SLOTS.forEach(function (k) { var id = m.eq[k]; if (id && m.owned.indexOf(id) >= 0) out[k] = id; });
    ACC_SLOTS.forEach(function (k) { var id = m.eq[k]; if (id) out[k] = id; });   /* đồ đeo trên linh vật: băng đầu, kính, sao… */
    try { var u = m.eq.ufo; if (u && typeof u === 'object') { var uo = {}; ['hull', 'ug', 'bc', 'tr', 'gl'].forEach(function (k) { if (typeof u[k] === 'string' && /^ga_[a-z0-9_]{1,24}$/.test(u[k])) uo[k] = u[k]; }); if (Object.keys(uo).length) out.ufo = uo; } } catch (e) {}   /* bộ đồ đĩa bay */
    try { var tkw = window.KDTriKy && KDTriKy.getW ? KDTriKy.getW() : null; if (tkw && Object.keys(tkw).length) out.tkw = tkw; } catch (e) {}   /* đồ Tri kỷ đang đeo: máy chủ tự kiểm tra có trong kho */
    try { var sx = me().sex; if (sx && sexOn() && window.KDTramShop && KDTramShop.isMinor && !KDTramShop.isMinor()) out.sx = sx; } catch (e) {}   /* giới tính hiện trên chấm Radar: chỉ gửi khi người chơi tự bật nút chia sẻ và đủ 18 tuổi */
    try { readMe(); if (MODE[MYMODE]) out.md = MYMODE; } catch (e) {}   /* chữ chế độ chơi A/B/C/D hiện trên chấm (chỉ để hiển thị; hộp quà do máy chủ tự tra) */
    try { if (window.KDTramShop) { var ts = KDTramShop.mine(); if (!KDTramShop.empty(ts)) out.station = ts; } } catch (e) {}
    try { if (window.KDTramShop && KDTramShop.sharedNow) { var sn = KDTramShop.sharedNow(); if (sn.train) out.train = sn.train; if (sn.profile) out.profile = sn.profile; } } catch (e) {}   /* mức tập, AI, cách ghi, số ngày liên tục: chỉ bạn bè xem được (máy chủ lọc) */   /* nền + đồ trang trí trạm ghé thăm */
    return out;
  }
  function lookRow(label, name, id) {
    var m = me(), owned = id ? m.owned.indexOf(id) >= 0 : true, it = id && RI() ? RI().find(id) : null, st = '';
    if (id) st = owned ? 'Bạn đã có' : (it && it.price > 0 ? 'Giá ' + it.price + ' Coin' : 'Mở bằng thành tích');
    return '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:rgba(80,60,160,.08);margin-bottom:6px;text-align:left"><div style="flex:1;min-width:0"><div style="font-size:11px;color:#6b5fa3;font-weight:700">' + label + '</div><div class="kdr-lk-n" style="font-size:13.5px;font-weight:800;color:#2b1f66"></div></div>' +
      (st ? '<span style="flex:none;font-size:11px;font-weight:700;padding:4px 9px;border-radius:999px;' + (owned ? 'background:rgba(60,160,120,.14);color:#1f7a55' : 'background:rgba(245,190,60,.22);color:#8a5a00') + '">' + st + '</span>' : '') + '</div>';
  }
  function lookIt(id) { var R = RI(), it = id && R ? R.find(id) : null; if (!it && id) { try { it = window.kdItem ? kdItem(id) : null; } catch (e) {} } return it; }
  /* linh vật đeo đồ của người kia: mũ, kính, hào quang + biểu tượng góc (sao, tia sét…) */
  function wornMascot(lk, big) {
    var mid = (lk.mascot && window.KD_MASCOTS && KD_MASCOTS[lk.mascot]) ? lk.mascot : 'pig', w = {}, corner = '';
    try { w = window.kdWornAcc ? kdWornAcc({ aura: lk.aura, glass: lk.glass, hat: lk.hat, sticker: lk.sticker }) : {}; } catch (e) {}
    try { var st = lk.sticker ? lookIt(lk.sticker) : null; if (st && st.anchor === 'corner' && st.svg) corner = '<span style="position:absolute;top:-6px;right:-6px;width:36%;height:36%;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))"><svg viewBox="0 0 48 48" style="width:100%;height:100%">' + st.svg + '</svg></span>'; } catch (e) {}
    return mascot(mid, 3, w.acc ? { acc: w.acc, noCrown: !!w.noCrown } : undefined) + corner;
  }
  /* đeo đồ của bạn lên chính hình nhân vật trong thẻ: khung, món nhỏ, danh hiệu, nền thẻ */
  function applyLookToSheet(lk, nick) {
    var av = $('kdr-sh-av'), fi = lookIt(lk.frame); if (av) av.className = 'kdr-sh-av ' + (fi && fi.cls ? fi.cls : '');
    var avw = document.querySelector('.kdr-sh-avw'); if (avw) { var o = avw.querySelector('.kdr-mini'); if (o) o.remove(); var ox = avw.querySelector('.kdx'); if (ox) ox.remove(); var fxi = lookIt(lk.fx); if (fxi && fxi.cls && RI() && RI().fxHtml) avw.insertAdjacentHTML('beforeend', RI().fxHtml(fxi.id)); var mi = lookIt(lk.mini); if (mi && mi.cls) avw.insertAdjacentHTML('beforeend', '<i class="kdr-mini ' + mi.cls + '"><b></b><b></b><b></b></i>'); }
    var ti = lookIt(lk.title), tt = $('kdr-sh-title'); if (tt) { tt.innerHTML = ti ? '<span class="kdr-ttl" style="margin-left:0"></span>' : ''; if (ti) tt.firstChild.textContent = ti.name; }
    var shc = $('kdr-sheet') && $('kdr-sheet').querySelector('.kdr-card'); if (shc) { var pc = lookIt(lk.pcard); shc.className = 'kdr-card' + (pc && pc.cls ? ' ' + pc.cls : ''); }
    if (av && (lk.hat || lk.glass || lk.aura || lk.sticker)) { av.style.overflow = 'visible'; av.innerHTML = wornMascot(lk); }
    if (nick) { var ne = $('kdr-sh-name'); if (ne && !ne.querySelector('#kdr-sh-rn')) ne.textContent = nick; }   /* bạn bè: giữ tên mình đặt + nút bút, không đè bằng tên công khai */
  }
  /* Chế độ đi thăm: dựng đúng trang Trạm thật nhưng bằng dữ liệu trang trí của bạn, chỉ xem.
     Mã chèn vào trang (trong khung riêng): thay dữ liệu máy bằng dữ liệu của bạn, chặn mọi ghi và gọi mạng, tắt cảm ứng, ẩn phần riêng tư (lịch làm, số check-in, thời tiết). */
  function visitShimCode(look) {
    var eq = {}, ids = []; Object.keys(look).forEach(function (k) { if (k === 'mascot' || k === 'station' || !look[k]) return; eq[k] = look[k]; if (typeof look[k] === 'object') Object.keys(look[k]).forEach(function (j) { ids.push(look[k][j]); }); else ids.push(look[k]); });
    var mid = (look.mascot && window.KD_MASCOTS && KD_MASCOTS[look.mascot]) ? look.mascot : 'pig';
    var raw = JSON.stringify({ coins: 0, owned_items: ids, owned_mascots: [mid], active_mascot: mid, equipped: eq, streak_days: 0 });
    function shim(RAW, MID) {
      try {
        var P = Storage.prototype, g = P.getItem;
        P.getItem = function (k) { if (k === 'kdrive_user_data') return RAW; if (/lang|gfx|graphic|quality|kdrive_night_wake|kdrive_bedtime|kdrive_wake/i.test(String(k))) return g.call(this, k);   /* giờ ngủ và lần đánh thức lấy thật, để Trạm xem trước ngủ/thức cùng bên ngoài */ if (/snd_chosen|sound_seen|guide_off|guide_end|guide_skip|onboard|welcome|intro_seen|tutorial|flow_init|companion_chosen|setup_welcome/i.test(String(k))) return '1'; var F = { kdrive_flow: 'done', kdrive_core_initialized: 'true', kdrive_core_year: '1990', kdrive_core_height: '170', kdrive_core_weight_init: '60', kdrive_core_weight: '60', kdrive_core_sex: 'female', kdrive_companion: MID }; return F.hasOwnProperty(k) ? F[k] : null; };
        P.setItem = P.removeItem = P.clear = function () {};
        var f = window.fetch; if (f) window.fetch = function (u) { var s = String((u && u.url) || u); if (/^https?:\/\//i.test(s) && s.indexOf(window.origin) !== 0) return Promise.reject(new Error('visit')); return f.apply(this, arguments); };
        try { navigator.sendBeacon = function () { return false; }; navigator.vibrate = function () { return false; }; } catch (e) {}
        try { Object.defineProperty(window, 'Capacitor', { get: function () { return undefined; }, set: function () {}, configurable: true }); } catch (e) {}
        try { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; } catch (e) {}
        window.KD_VISIT = true;
        /* quả cầu trong Trạm: lớp hoa văn mạch điện CHẠY NGANG liên tục + bóng cầu, để thấy rõ nó đang xoay (không dựa vào hoạt ảnh SMIL của ảnh nền) */
        var tex = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g fill="none" stroke="#c8fff6" stroke-opacity=".62" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 52H40V30H78V64H112"/><path d="M96 118H132V92H170V126H192"/><path d="M14 150H52V172H92V146H124"/><path d="M130 40H160V18H190"/><path d="M150 168H178V150"/></g><g fill="#c8fff6" fill-opacity=".75"><circle cx="40" cy="30" r="3"/><circle cx="112" cy="64" r="3"/><circle cx="170" cy="92" r="3"/><circle cx="92" cy="172" r="3"/><circle cx="160" cy="18" r="2.4"/><circle cx="52" cy="150" r="2.4"/></g><g fill="#c8fff6" fill-opacity=".16"><ellipse cx="70" cy="100" rx="30" ry="18"/><ellipse cx="160" cy="62" rx="22" ry="14"/><ellipse cx="30" cy="112" rx="16" ry="11"/></g></svg>';
        var orbSpin = '.sync-orb .kds-spin{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;pointer-events:none;z-index:2;background-image:url("data:image/svg+xml,' + encodeURIComponent(tex) + '");background-repeat:repeat-x;background-size:170px 100%;opacity:.95;-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 0 46%,transparent 71%);mask-image:radial-gradient(circle at 50% 50%,#000 0 46%,transparent 71%);animation:kdsOrbSpin 15s linear infinite}@keyframes kdsOrbSpin{from{background-position:0 0}to{background-position:170px 0}}' +
          '.sync-orb{position:relative}.sync-orb:not(.urgent){animation:kdsOrbBreath 5s ease-in-out infinite}@keyframes kdsOrbBreath{0%,100%{filter:brightness(1)}50%{filter:brightness(1.14)}}';
        document.addEventListener('DOMContentLoaded', function () { setInterval(function () { try { var o = document.querySelector('.sync-orb'); if (!o || o.querySelector('.kds-spin')) return; var sp = document.createElement('span'); sp.className = 'kds-spin'; sp.setAttribute('aria-hidden', 'true'); o.appendChild(sp); } catch (e) {} }, 400); });
        var css = 'html,body{pointer-events:none!important}#kd-snd-choice,#kd-sound-check,.kd-guide,#kdg-root,.kdg-ov,.kdl-ov,.pastel-modal{display:none!important}' +
          '#quest-chip,.orb-notify-badge,#ins-chip,.orb-goal,.orb-txt,#orb-notify-badge,#co-empty,#hub-top-mid,#wx-cap,#view-hub .icon-circle-btn,#hub-menu-btn,.wc-nav,#kdm,#wp-wrap,#kds-wrap,#comp-tab,.sat,#companion,.companion,.hub-lower-station,#wcar,#wc-dots,.system-footer,.orb-dragon,#mg-btn .bd,#mg-btn .sw,.hub-top-bar{display:none!important}html,body,.app-shell,.view-screen{background:transparent!important}.pastel-backdrop,#kd-scene,#kd-wx{display:none!important}#view-hub{padding-top:0!important}' + orbSpin;
        document.addEventListener('DOMContentLoaded', function () { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); setInterval(function () { var bs = document.querySelectorAll('button'); for (var i = 0; i < bs.length; i++) if (/^(Reset test|Mở 9 bạn|Thử Vô Ngã)$/.test(bs[i].textContent.trim())) bs[i].remove(); var bd = document.querySelectorAll('#sat-watch *,#sat-scale *,#comp-avatar *'); for (var j = 0; j < bd.length; j++) if (!bd[j].children.length && bd[j].textContent.trim() === '!') bd[j].remove();
          var all = document.body.querySelectorAll('*'); for (var q = 0; q < all.length; q++) { var e = all[q]; if (e.children.length || !/^\d{1,3}$/.test(e.textContent.trim())) continue; var r = e.getBoundingClientRect(); if (r.width > 40 || r.width < 8) continue; var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(getComputedStyle(e).backgroundColor || ''); if (m && +m[1] > 170 && +m[2] < 100 && +m[3] < 100) e.remove(); } }, 400); });
      } catch (e) {}
    }
    return '(' + shim.toString() + ')(' + JSON.stringify(raw) + ',' + JSON.stringify(mid) + ');';
  }
  function openStation(nick, lk, code, since, fb, gifts) {
    nick = (code && aliasOf(code)) || nick;
    var old = $('kdr-st'); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = 'kdr-st'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.style.cssText = 'position:absolute;inset:0;z-index:45;display:flex;flex-direction:column;background:radial-gradient(120% 60% at 50% 0%,#3a2a7c 0,#1a1040 55%,#0c0724 100%);color:#fff;font-family:"Be Vietnam Pro",system-ui,sans-serif;padding:max(10px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom))';
    var fi = lookIt(lk.frame), ti = lookIt(lk.title);
    ov.innerHTML =
      '<div style="flex:none;display:flex;align-items:center;gap:10px;padding:2px 0 10px">' +
        '<div class="kdr-sh-av ' + (fi && fi.cls ? fi.cls : '') + '" style="margin:0;flex:none;width:40px;height:40px;border-width:2px"></div>' +
        '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:15px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Trạm của <span id="kdr-st-n"></span></div><div id="kdr-st-t" style="font-size:11.5px;color:#cfc8f5;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div></div>' +
        '<button type="button" id="kdr-st-x" aria-label="Đóng" style="flex:none;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;font-size:18px;cursor:pointer">✕</button>' +
      '</div>' +
      '<div id="kdr-st-box" style="flex:1;min-height:0;position:relative"></div>' +
      '<div style="flex:none;display:flex;align-items:center;gap:10px;margin-top:10px"><div id="kdr-st-hi" style="flex:1;min-width:0;font-size:12.5px;line-height:1.35;color:#d7d0ff;text-wrap:balance">Ghé thăm trạm của bạn ấy</div><button type="button" id="kdr-st-sig" style="flex:none;min-width:130px;height:44px;border:0;border-radius:22px;padding:0 18px;cursor:pointer;font:800 14.5px/1 \'Be Vietnam Pro\',system-ui,sans-serif;color:#2a1600;background:linear-gradient(90deg,#ff9a00,#ffd000)">Gửi tín hiệu</button></div>';
    ov.querySelector('#kdr-st-n').textContent = (!nick || nick === 'Người bạn chưa biết tên') ? 'bạn ấy' : nick;
    ov.querySelector('.kdr-sh-av').innerHTML = wornMascot(lk);
    var sd = since && /^\d{4}-\d{2}-\d{2}$/.test(since) ? 'Bạn bè từ ' + since.slice(8, 10) + '/' + since.slice(5, 7) + '/' + since.slice(0, 4) : '';
    ov.querySelector('#kdr-st-t').textContent = sd ? sd + (ti ? ' · ' + ti.name : '') : (ti ? ti.name : '');
    ov.querySelector('#kdr-st-x').onclick = function () { sfx('tap'); ov.remove(); };
    var sg = ov.querySelector('#kdr-st-sig');
    if (!code) sg.style.display = 'none';
    else sg.onclick = function () { sfx('tap'); var left = SOC.left[code] != null ? SOC.left[code] : SOC.limit; if (!canGreet(code)) { memberGate(); return; } if (left <= 0) { toast('Hôm nay bạn đã gửi đủ lượt cho người này'); return; } openPicker(code, nick, left, null); };
    var bx = ov.querySelector('#kdr-st-box'); try { if (window.KDTramShop) KDTramShop.paint(bx, lk.station, { gd: window.KDGifts ? KDGifts.deskOf(gifts) : [], train: lk.train || null, profile: lk.profile || null, fbx: fb ? { s: fb.s, link: fb.link || '', ask: function (cb) { api('fb_ask', { code: code }).then(function (r) { if (r.status === 200 && r.json) { cb(r.json.s || 'pending', r.json.link); toast(r.json.s === 'ok' ? 'Bạn đã được xem' : 'Đã gửi lời xin'); } else if (r.status === 403 && r.json && r.json.error === 'need_member') { memberGate(); cb(fb.s); } else if (r.status === 429) { toast('Bạn ấy đã từ chối, thử lại sau ít ngày'); cb('wait'); } else if (r.status === 404) { toast('Bạn ấy đã ngừng chia sẻ Facebook'); cb('off'); } else { toast('Chưa gửi được, thử lại sau'); cb(fb.s); } }); } } : null, worn: (function () { var w = window.kdWornAcc ? kdWornAcc({ aura: lk.aura, glass: lk.glass, hat: lk.hat, sticker: lk.sticker }) : null; w = w || {}; w.mini = lk.mini || ''; w.fx = lk.fx || ''; return w; })() });   /* nhân vật giữa trạm bạn bè đeo đúng đồ của bạn ấy */ } catch (e) {}
    try { if (window.KDGifts && code) { KDGifts.mount(bx, gifts || [], { own: false }); KDGifts.addButtons(sg.parentNode, code, nick); sg.parentNode.style.display = 'none'; } } catch (e) {}
    root.appendChild(ov);
    var wn = window.KDTramShop ? KDTramShop.winOf(bx) : bx; if (wn) { wn.innerHTML = '<div class="kdr-st-ld" style="position:absolute;inset:0;display:grid;place-items:center;color:#cfc8f5;font-size:12.5px">Đang mở trạm…</div>'; mountStation(wn, lk); }
  }
  /* đĩa bay và quả cầu thật: dựng bằng chính trang Trạm trong một khung chỉ để xem, đã giấu hết phần còn lại. lk rỗng = của chính mình */
  function mountStation(box, lk) {
    if (!box) return;
    if (!lk) { lk = myLoadout(); try { lk.mascot = me().mascot; } catch (e) {} }
    var shim = visitShimCode(lk), base = new URL('./', location.href).href;
    fetch('tram_dieu_phoi.html', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('x'); return r.text(); }).then(function (htm) {
      if (!box.isConnected) return;
      var inj = '<base href="' + base + '"><script>' + shim.replace(/<\/script/gi, '<\\/script') + '<\/script>';
      htm = /<head[^>]*>/i.test(htm) ? htm.replace(/<head[^>]*>/i, function (m) { return m + inj; }) : inj + htm;
      var fr = document.createElement('iframe'); fr.className = 'kdts-frame'; fr.setAttribute('title', 'Đĩa bay và quả cầu'); fr.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;border:0;background:transparent;z-index:1';
      fr.setAttribute('sandbox', 'allow-scripts allow-same-origin'); fr.setAttribute('allowtransparency', 'true'); fr.srcdoc = htm;
      var ld = box.querySelector('.kdr-st-ld'); if (ld) ld.remove(); var o = box.querySelector('.kdts-frame'); if (o) o.remove(); box.appendChild(fr);
    }).catch(function () { var ld = box.querySelector('.kdr-st-ld'); if (ld) ld.textContent = 'Chưa mở được trạm. Thử lại sau nhé.'; });
  }
  /* gửi lời chào và vào Trạm bạn bè cần là hội viên; người chưa có gói vẫn trả lời được người đã chào mình */
  /* Giai đoạn đầu (thanh toán đang đóng): kết bạn và nhắn tin mở cho mọi người, có một thông báo một lần cho biết sau này chỉ dành cho hội viên.
     Khi mở thanh toán, đặt FREE_NOW = false để quay lại luật hội viên cũ (canGreet và memberGate). */
  var FREE_NOW = true;
  function noticeSeen() { try { return localStorage.getItem('kd_free_notice') === '1'; } catch (e) { return true; } }
  function freeNotice(fn) {
    fn(); return;   /* chào và kết bạn miễn phí lâu dài, không còn thông báo 'dùng thử' */
    if (!FREE_NOW || noticeSeen()) { fn(); return; }
    confirmDo('Đang mở cho mọi người dùng thử', 'Kết bạn và nhắn tin hiện miễn phí cho tất cả. Sau này hai tính năng này sẽ chỉ dành cho hội viên.', 'Đã hiểu', function () { try { localStorage.setItem('kd_free_notice', '1'); } catch (e) {} fn(); });
    var n = $('kdr-cf-n'); if (n) n.style.display = 'none';
  }
  function canGreet(code) { return true; }   /* gửi lời chào miễn phí; giới hạn 20 tin mỗi ngày cho mỗi người do máy chủ giữ */
  function minPrice() { try { var t = window.KD && KD.tiers && KD.tiers[1]; var v = t && t.vnd ? t.vnd : 29000; return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; } catch (e) { return '29.000đ'; } }
  function age16() { try { var y = parseInt(localStorage.getItem('kdrive_core_year') || '0', 10); return y > 0 && (new Date().getFullYear() - y) >= 16; } catch (e) { return false; } }
  function memberGate(kind, onOk, again) {
    /* gói vừa được duyệt mà trang chưa biết: hỏi máy chủ một lần trước khi đòi mua */
    if (!again && window.KDSync && KDSync.bootstrap) {
      var fin = function () { if (myVip()) { if (onOk) onOk(); else toast('Gói đã mở. Bấm lại nhé.'); } else memberGate(kind, onOk, true); };
      try { KDSync.bootstrap().then(fin, function () { memberGate(kind, onOk, true); }); } catch (e) { memberGate(kind, onOk, true); }
      return;
    }
    if (kind === 'chat') { confirmDo('Cần là hội viên', 'Nhắn tin tự do dành cho hội viên. Gói thấp nhất ' + minPrice() + ' một tháng.', 'Mua gói ' + minPrice(), function () { location.href = 'goi_thang.html?buy=1'; }, 'Để sau'); return; }
    confirmDo('Cần là hội viên', 'Vào Trạm của bạn bè dành cho hội viên. Gói thấp nhất ' + minPrice() + ' một tháng.', 'Mua gói ' + minPrice(), function () { location.href = 'goi_thang.html?buy=1'; }, 'Để sau');
  }
  var LOCKSVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:5px"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  /* lời xin Facebook gửi tới mình: hỏi từng người, không đóng khi chạm ra ngoài */
  var FBSEEN = {};
  function fbPrompt() {
    if (!SOC.fbIn || !SOC.fbIn.length || $('kdr-fbq') || $('kdr-cf')) return;
    var it = null, i; for (i = 0; i < SOC.fbIn.length; i++) if (!FBSEEN[SOC.fbIn[i].code]) { it = SOC.fbIn[i]; break; }
    if (!it) return; FBSEEN[it.code] = 1;
    var no = 0; for (i = 0; i < SOC.friends.length; i++) if (SOC.friends[i].code === it.code) no = SOC.friends[i].n || 0;
    var who = aliasOf(it.code) || (no ? 'Bạn ' + (no < 10 ? '0' + no : no) : (it.nick || 'Một người bạn'));
    var ov = document.createElement('div'); ov.id = 'kdr-fbq'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.style.cssText = 'position:absolute;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.8);font-family:"Be Vietnam Pro",system-ui,sans-serif';
    ov.innerHTML = '<div style="width:min(100%,340px);background:#140f33;border:1px solid rgba(150,255,214,.35);border-radius:22px;padding:18px 16px 14px;color:#fff;text-align:center"><div class="t" style="font-size:17px;font-weight:800;line-height:1.3;text-wrap:balance"></div><p style="margin:8px 0 14px;font-size:13.5px;line-height:1.5;color:#d7d0ff;text-wrap:pretty">Nếu đồng ý, chỉ người này thấy link Facebook của bạn. Bạn thu hồi được trong Thông tin chia sẻ ở Trạm.</p><div style="display:flex;gap:8px"><button type="button" class="n" style="flex:1;min-height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:700 14px \'Be Vietnam Pro\',system-ui,sans-serif;cursor:pointer">Không</button><button type="button" class="y" style="flex:1;min-height:46px;border-radius:14px;border:0;background:#FFC83A;color:#3a2200;font:800 14px \'Be Vietnam Pro\',system-ui,sans-serif;cursor:pointer">Đồng ý</button></div></div>';
    ov.querySelector('.t').textContent = who + ' muốn xem Facebook của bạn';
    root.appendChild(ov);
    function ans(yes) { sfx('tap'); ov.remove(); api('fb_answer', { code: it.code, accept: yes }).then(function (r) { if (r.status === 200) { toast(yes ? 'Đã đồng ý' : 'Đã từ chối'); SOC.fbIn = SOC.fbIn.filter(function (x) { return x.code !== it.code; }); setTimeout(fbPrompt, 350); } else toast('Chưa gửi được, thử lại sau'); }); }
    ov.querySelector('.y').onclick = function () { ans(true); }; ov.querySelector('.n').onclick = function () { ans(false); };
  }
  function profileInto(box, code, rel, nick0) {
    box.innerHTML = '<div style="font-size:12px;color:#6b5fa3;padding:6px 0">Đang mở trạm điều phối…</div>';
    api('profile', { code: code }).then(function (r) {
      if (!box.isConnected) return;
      if (r.status !== 200 || !r.json) { box.innerHTML = '<div style="font-size:12px;color:#8a5a00;padding:6px">Chưa tải được hồ sơ (mã ' + r.status + '). Thử lại sau nhé.</div>'; return; }
      var lk = r.json.look || {}, full = r.json.level === 'full', nick = r.json.nick || nick0 || '';
      applyLookToSheet(lk, nick);
      if (r.json.need_member) {
        box.innerHTML = '<button type="button" class="kdr-btn" id="kdr-st-go" style="opacity:.7">' + LOCKSVG + 'Vào trạm của bạn ấy</button><div style="font-size:12px;color:#6b5fa3;padding:4px 6px 0">Cần là hội viên để vào Trạm.</div>';
        $('kdr-st-go').onclick = function () { sfx('tap'); memberGate(); };
        return;
      }
      if (!full) { box.innerHTML = '<div style="font-size:12.5px;color:#6b5fa3;text-wrap:balance;padding:6px 6px 2px">Kết bạn với người này để xem trạm điều phối và đồ họ đang dùng.</div>'; return; }
      box.innerHTML = '<button type="button" class="kdr-btn" id="kdr-st-go">Vào trạm của bạn ấy</button>';
      $('kdr-st-go').onclick = function () { sfx('tap'); openStation(nick, lk, code, r.json.since, r.json.fb, r.json.gifts); };
    }, function () { box.innerHTML = ''; });
  }
  function confirmDo(title, body, ok, fn, noText) {
    var old = $('kdr-cf'); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = 'kdr-cf'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.style.cssText = 'position:absolute;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.8);font-family:"Be Vietnam Pro",system-ui,sans-serif';
    ov.innerHTML = '<div style="width:min(100%,340px);background:#140f33;border:1px solid rgba(150,255,214,.35);border-radius:22px;padding:18px 16px 12px;color:#fff;text-align:center"><div style="font-size:17px;font-weight:800;line-height:1.3;text-wrap:balance"></div><div style="margin:10px 0 14px;font-size:13px;line-height:1.55;color:#d7d0ff;text-wrap:pretty"></div>' +
      '<button type="button" id="kdr-cf-y" style="display:block;width:100%;border:0;border-radius:14px;background:#FFC83A;color:#3a2200;font:800 15px \'Be Vietnam Pro\',system-ui,sans-serif;padding:12px;cursor:pointer"></button>' +
      '<button type="button" id="kdr-cf-n" style="display:block;width:100%;margin-top:6px;border:0;background:none;color:#cfc8f5;font:600 13px \'Be Vietnam Pro\',system-ui,sans-serif;padding:10px;cursor:pointer">Thôi</button></div>';
    ov.firstChild.firstChild.textContent = title; ov.firstChild.children[1].textContent = body;
    root.appendChild(ov); $('kdr-cf-y').textContent = ok; if (noText) $('kdr-cf-n').textContent = noText;
    $('kdr-cf-y').onclick = function () { sfx('tap'); ov.remove(); fn(); };
    $('kdr-cf-n').onclick = function () { sfx('tap'); ov.remove(); };
  }
  function blockReal(p) {
    confirmDo('Chặn người này?', 'Hai bên sẽ không thấy nhau trên Đồng đội và không gửi được lời chào. Bạn bè (nếu có) sẽ bị gỡ.', 'Chặn', function () {
      api('block', { code: p.code }).then(function (r) {
        if (r.status === 200) { p.gone = true; closeSheet(); paint(); socLoad(); toast('Đã chặn'); } else toast('Chưa chặn được, thử lại sau');
      });
    });
  }
  function reportReal(p) {
    confirmDo('Báo cáo người này?', 'Báo cáo được gửi cho người quản trị xem xét. Bạn cũng nên chặn nếu không muốn thấy họ nữa.', 'Báo cáo', function () {
      api('report', { code: p.code, reason: 'abuse' }).then(function (r) { toast(r.status === 200 ? 'Đã gửi báo cáo' : (r.status === 429 ? 'Hôm nay bạn đã báo cáo đủ lượt' : 'Chưa gửi được, thử lại sau')); });
    });
  }
  function bodyReal(p) {
    var h = $('kdr-sh-body'), rel = relOf(p.code), kids = '';
    function btn(id, cls, t) { return '<button type="button" class="' + cls + '" id="' + id + '">' + t + '</button>'; }
    if (rel === 'none') { h.innerHTML = btn('kdr-rq', 'kdr-btn', 'Gửi sóng kết nối') + '<div id="kdr-prof"></div>'; profileInto($('kdr-prof'), p.code, rel, p.nick); }
    else if (rel === 'sent') h.innerHTML = '<div class="kdr-wait"><b></b>Đã gửi sóng, đang chờ bạn ấy chấp nhận…</div>';
    else if (rel === 'got') h.innerHTML = '<div class="kdr-ok">Bạn ấy muốn kết nối với bạn</div>' + btn('kdr-ac', 'kdr-btn', 'Chấp nhận') + btn('kdr-dc', 'kdr-chip', 'Từ chối');
    else {
      var left = SOC.left[p.code] != null ? SOC.left[p.code] : SOC.limit;
      var fr = null; for (var fi = 0; fi < SOC.friends.length; fi++) if (SOC.friends[fi].code === p.code) fr = SOC.friends[fi];
      h.innerHTML = '<div class="kdr-ok">Đã kết nối</div>' + (fr && window.KDTriKy && KDTriKy.openChat ? '<button type="button" class="kdr-btn" id="kdr-chat" style="margin:0 0 8px">Gửi lời chào</button>' : '') + (fr && window.KDInbox ? '<button type="button" class="kdr-btn" id="kdr-duel" style="margin:0 0 8px">Mời đấu bài</button>' : '') + '<div id="kdr-prof"></div>';
      if ($('kdr-chat')) $('kdr-chat').onclick = function () { sfx('tap'); KDTriKy.openChat(fr); };
      if ($('kdr-duel')) $('kdr-duel').onclick = function () { sfx('tap'); KDInbox.invite(fr.code, aliasOf(fr.code) || fr.nick); };   /* mở thẳng khung nhắn tin, không cần vào mục Bạn bè */
      profileInto($('kdr-prof'), p.code, rel, p.nick);
      try {   /* đổi tên ngay trong thẻ: cùng một kho tên với bảng Tri kỷ, đổi một nơi là đổi mọi nơi */
        var nmEl = $('kdr-sh-name');
        if (nmEl && fr && window.KDTriKy && KDTriKy.alias && KDTriKy.alias.edit) {
          nmEl.textContent = dispName(p);
          var rb = document.createElement('button'); rb.type = 'button'; rb.id = 'kdr-sh-rn'; rb.setAttribute('aria-label', 'Đổi tên'); rb.textContent = '✎';
          rb.style.cssText = 'margin-left:8px;width:28px;height:28px;border-radius:50%;border:0;background:rgba(120,90,220,.14);color:#4a3a9a;font-size:14px;line-height:1;cursor:pointer;vertical-align:middle';
          rb.onclick = function () { sfx('tap'); KDTriKy.alias.edit(fr, function () { var n2 = $('kdr-sh-name'); if (n2) { n2.textContent = dispName(p); bodyReal(p); } try { renderRealList(); } catch (e) {} }); };
          nmEl.appendChild(rb);
        }
      } catch (e) {}
    }
    try { if (p.mode && window.KDTriKy && KDTriKy.boxOf) { readMe(); var bx0 = KDTriKy.boxOf(MYMODE, p.mode); h.insertAdjacentHTML('beforeend', '<p class="kdr-bxn">Bạn ' + MYMODE + ', bạn ấy ' + p.mode + ': hai bạn sẽ mở <b>Hộp ' + bx0 + '</b></p>'); } } catch (e) {}
    h.insertAdjacentHTML('beforeend', '<div class="kdr-safe"><button type="button" id="kdr-rb">Chặn</button><button type="button" id="kdr-rr">Báo cáo</button></div>');
    $('kdr-rb').onclick = function () { blockReal(p); }; $('kdr-rr').onclick = function () { reportReal(p); };
    function after() { socLoad(function () { if (cur >= 0 && people[cur] === p) bodyReal(p); }); }
    if ($('kdr-rq')) $('kdr-rq').onclick = function () { sfx('tap'); freeNotice(function () { playWave(); api('request', { code: p.code }).then(function (r) { toast(r.status === 200 ? (r.json && r.json.status === 'friend' ? 'Đã trở thành bạn bè' : 'Đã gửi sóng kết nối') : (r.status === 429 ? 'Bạn đang chờ quá nhiều lời mời' : 'Chưa gửi được, thử lại sau')); after(); }); }); };
    if ($('kdr-ac')) $('kdr-ac').onclick = function () { sfx('tap'); freeNotice(function () { api('respond', { code: p.code, accept: true }).then(function () { toast('Đã kết bạn'); after(); }); }); };
    if ($('kdr-dc')) $('kdr-dc').onclick = function () { sfx('tap'); api('respond', { code: p.code, accept: false }).then(function () { after(); }); };
  }
  function renderRealList() {
    var box = $('kdr-rows'); box.innerHTML = '';
    if (window.KDTriKy && window.KDRadarCtx) { KDTriKy.list(box); return; }   /* bảng Tri kỷ mới (shared/kd_tri_ky.js); không nạp được thì dùng bảng cũ bên dưới */
    function row(code, nick, sub, btns, mn) {
      var r = document.createElement('div'); r.className = 'kdr-row';
      r.innerHTML = '<div class="kdr-row-t"><div class="kdr-row-n"><span class="nm"></span></div><div class="kdr-row-s"></div></div>';
      r.querySelector('.nm').textContent = aliasOf(code) || nick || 'Người bạn chưa biết tên'; r.querySelector('.kdr-row-s').textContent = sub; if (mn) r.querySelector('.kdr-row-n').insertAdjacentHTML('beforeend', ' ' + memberBadge(mn));
      btns.forEach(function (b) { r.appendChild(b); }); box.appendChild(r);
    }
    function mk(t, fn, dis) { var b = document.createElement('button'); b.type = 'button'; b.className = 'kdr-chip'; b.textContent = t; b.disabled = !!dis; b.onclick = fn; return b; }
    function again() { socLoad(renderRealList); }
    if (SOC.incoming.length) { var h1 = document.createElement('p'); h1.className = 'kdr-bondn'; h1.textContent = 'Lời mời kết bạn'; box.appendChild(h1); }
    SOC.incoming.forEach(function (f) {
      row(f.code, f.nick, 'Muốn kết nối với bạn', [mk('Chấp nhận', function () { api('respond', { code: f.code, accept: true }).then(again); }), mk('Từ chối', function () { api('respond', { code: f.code, accept: false }).then(again); })]);
    });
    if (SOC.inbox.length) { var h2 = document.createElement('p'); h2.className = 'kdr-bondn'; h2.textContent = 'Lời chào nhận được'; box.appendChild(h2); }
    SOC.inbox.slice(0, 8).forEach(function (m) { row(m.code, m.nick, m.text || keyText(m.preset), []); });
    var h3 = document.createElement('p'); h3.className = 'kdr-bondn'; h3.textContent = 'Bạn bè'; box.appendChild(h3);
    if (!SOC.friends.length) { var e = document.createElement('p'); e.className = 'kdr-empty'; e.textContent = 'Chưa có bạn bè. Chạm một chấm trên Đồng đội để gửi sóng kết nối.'; box.appendChild(e); }
    SOC.friends.forEach(function (f) {
      var left = SOC.left[f.code] != null ? SOC.left[f.code] : SOC.limit;
      var col = document.createElement('div'); col.style.cssText = 'display:flex;flex-direction:column;gap:4px;align-items:stretch;flex:none';
      col.appendChild(mk(left > 0 ? 'Chào' : 'Đủ lượt', function () { sfx('tap'); if (!canGreet(f.code)) { memberGate(); return; } openPicker(f.code, f.nick, left, renderRealList); }, left <= 0));
      var un = mk('Hủy kết bạn', function () {
        confirmDo('Hủy kết bạn?', 'Bạn chắc chắn muốn hủy kết bạn với ' + (aliasOf(f.code) || f.nick || 'người này') + '? Hai bên sẽ không còn thấy nhau trong danh sách bạn bè.', 'Hủy kết bạn', function () {
          api('remove', { code: f.code }).then(function (r) { if (r.status === 200) { toast('Đã hủy kết bạn'); } else toast('Chưa hủy được, thử lại sau'); socLoad(renderRealList); });
        });
      }); un.style.cssText = 'min-height:28px;border:0;background:none;color:#a23b5c;font:600 11.5px "Be Vietnam Pro",system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:0 4px';
      col.appendChild(un);
      row(f.code, f.nick, 'Còn ' + left + ' lượt hôm nay', [col], f.mn);
    });
    if (SOC.unread) api('inbox', { mark_read: true }).then(function () { SOC.unread = 0; teamBadge(); });
  }
  function gen() {
    if (real()) { people = []; return; }
    var ids = (window.KD_MASCOTS ? Object.keys(KD_MASCOTS) : ['pig']);
    var plan = [0, 0, 1, 1, 1, 2, 2, 2];
    var ang = { 0: [rnd(0, 360)], 1: [], 2: [] }, base1 = rnd(0, 360), base2 = rnd(0, 360);
    var adjs = shuffle(ADJ.slice()), mids = shuffle(ids.slice()), codes = {};
    var a0 = rnd(0, 360), used = { 0: 0, 1: 0, 2: 0 };
    people = plan.map(function (ring, i) {
      var n = ring === 0 ? 2 : 3, k = used[ring]++;
      var a = ring === 0 ? (a0 + k * 180 + rnd(-30, 30)) : ((ring === 1 ? base1 : base2 + 60) + k * 120 + rnd(-16, 16));
      a = ((a % 360) + 360) % 360;
      var id = mids[i % mids.length];
      return { id: id, lv: 3 + Math.floor(Math.random() * 3), ring: ring, ang: a, nick: (ANIMAL[id] || 'Bạn') + ' ' + adjs[i], linked: false, sent: 0, log: [], gone: false, pcard: ['', '', 'kdp-obsidian', 'kdp-dragon'][Math.floor(Math.random() * 4)], code: newCode(codes), streak: 2 + Math.floor(Math.random() * 28), sex: Math.random() < 0.5 ? 'm' : 'f', frame: FRAMES[Math.floor(Math.random() * FRAMES.length)], title: TITLES[Math.floor(Math.random() * TITLES.length)], bond: Math.floor(Math.random() * 4), mode: (function () { var r = Math.random(); return r < 0.5 ? 'A' : r < 0.7 ? 'B' : r < 0.9 ? 'C' : 'D'; })() };
      people[people.length - 1].ver = people[people.length - 1].mode === 'A'; people[people.length - 1].all = people[people.length - 1].streak + Math.floor(Math.random() * 40); people[people.length - 1].best = people[people.length - 1].streak + Math.floor(Math.random() * 12);
    });
    DEMO_OFF.forEach(function (d) {
      people.push({ id: d[1], lv: 4, ring: 2, ang: 0, nick: d[0], linked: true, off: true, sent: 0, log: [], gone: false, code: newCode(codes), streak: d[2], sex: d[3], frame: d[4], title: d[5], bond: d[6], ver: true, mode: 'A', all: d[2] + 20, best: d[2] + 5 });
    });
    realmize(people);
    if (wide()) { var bs = people.filter(function (p) { return !p.off; }).slice(), j, c; for (j = 0; j < 8 && bs.length; j++) { c = Object.assign({}, bs[j % bs.length], { ang: Math.random() * 360, nick: (bs[j % bs.length].nick || 'Bạn') + ' ' + (j + 2), linked: false, far: true, log: [], gone: false, gf: 0.8 + Math.random() * 0.17 }); people.push(c); } }
  }

  /* Người đã đạt Vô Ngã hôm nay: viền vàng nhịp thở quanh chấm và huy hiệu hoa sen vàng (SVG, không dùng emoji) */
  var VNMARK = '<i class="kdr-vnr" aria-hidden="true"></i><i class="kdr-vnb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="#7a4a00"><path d="M12 4c1.6 2.3 2.4 4.4 2.4 6.2 0 1.2-.5 2.4-2.4 3.6-1.9-1.2-2.4-2.4-2.4-3.6C9.6 8.4 10.4 6.3 12 4z"/><path d="M5 9c2 .2 3.8 1 4.9 2.5-.2 1.6-1.2 2.7-3 3.2C4.6 13.8 4 11.8 5 9zM19 9c1 2.8.4 4.8-1.9 5.7-1.8-.5-2.8-1.6-3-3.2C15.2 10 17 9.2 19 9z"/><path d="M4 16c3.5 0 6.2 1.6 8 4 1.8-2.4 4.5-4 8-4-1.2 3-4.5 5-8 5s-6.8-2-8-5z" opacity=".85"/></svg></i>';
  function paint() {
    var box = $('kdr-dots'); box.innerHTML = '';
    people.forEach(function (p, i) {
      if (p.off) return;
      var f = p.gf ? p.gf : RINGS[p.ring].f, rad = p.ang * Math.PI / 180;
      var x = 50 + f * 50 * Math.sin(rad), y = 50 - f * 50 * Math.cos(rad);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'kdr-dot' + (p.vn ? ' vn' : ''); b.dataset.i = i; if (p.tag) b.dataset.tag = p.tag; if (p.far && !isGod()) b.dataset.far = '1';
      b.style.left = x + '%'; b.style.top = y + '%'; b.style.animationDelay = (i * 0.12) + 's';
      b.setAttribute('aria-label', 'Tín hiệu ' + p.nick + (p.sex ? ', ' + SEXN[p.sex] : '') + ', ' + (p.real ? (p.km ? 'khoảng ' + p.km + ' km' : (p.tag || 'trong thành phố')) : RINGS[p.ring].label));
      b.innerHTML = '<span class="kdr-dot-in" style="--d:' + (p.ang / 60 - 6).toFixed(2) + 's"><span class="kdr-avw' + hlc(p.id) + godc(p) + '">' + TW(p, 'dot').b + '<span class="kdr-av ' + (p.frame || '') + ((p.real && p.dot && (p.dot.hat || p.dot.sticker || p.dot.mini)) ? ' wv' : '') + '">' + avOf(p) + '</span>' + miniOf(p) + fxOf(p, true) + TW(p, 'dot').f + sexBadge(p.sex) + (p.real ? (p.mode ? mBadge(p.mode) : '') : mBadge(modeOf(p))) + (p.vn ? VNMARK : '') + '</span><span class="kdr-nm"></span></span>';
      b.querySelector('.kdr-nm').textContent = p.nick; if (!p.real && isVip(p)) b.querySelector('.kdr-nm').insertBefore(crownEl(), b.querySelector('.kdr-nm').firstChild);
      b.onclick = function () { sfx('tap'); openSheet(i); };
      box.appendChild(b);
    });
    status(); teamBadge();
  }
  function dbgShow() {
    if (!root || !DEMO) return; var d = $('kdr-dbg');
    if (!d) { d = document.createElement('div'); d.id = 'kdr-dbg'; d.style.cssText = 'position:absolute;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 70px);z-index:25;font:600 10px/1.35 monospace;color:#bfffe6;text-align:center;pointer-events:none;text-shadow:0 1px 2px #000'; root.appendChild(d); }
    d.textContent = (DEMO && real()) ? dbg : '';
  }
  /* Công tắc "Hiện ở Trạm": chấm của mình có sáng trên Radar cả khi chỉ đứng ở Trạm hay không (kd_presence.js đọc cùng cờ K_BG) */
  function bgOn() { try { return localStorage.getItem(K_BG) === '1'; } catch (e) { return false; } }
  function bgPaint() {
    var b = $('kdr-bgt'); if (!b) return;
    var show = real() && locOk() && !hidden && !cityGet();   /* đang ghé thăm thành phố khác thì không báo "Hiện ở Trạm" */
    ctyPaint();
    b.classList.toggle('show', show);
    var on = bgOn(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    $('kdr-bgt-t').textContent = on ? 'Hiện ở Trạm: Bật' : 'Hiện ở Trạm: Tắt';
  }
  function toggleBg() {
    sfx('tap'); var on = !bgOn();
    try { localStorage.setItem(K_BG, on ? '1' : '0'); } catch (e) {}
    bgPaint(); toast(on ? 'Chấm của bạn sẽ hiện cả khi bạn ở Trạm' : 'Chấm của bạn chỉ hiện khi bạn mở Radar');
  }
  function status() {
    bgPaint();
    dbgShow();
    var n = people.filter(function (p) { return !p.gone && !p.off; }).length;
    var cg0 = real() && !hidden ? cityGet() : null;
    if (cg0) { $('kdr-status').textContent = n ? 'Có ' + n + (cg0.c === 'all' ? ' người trên toàn quốc' : ' người ở ' + cityName(cg0)) : 'Chưa có ai ở ' + cityName(cg0) + ' lúc này.'; return; }
    if (real() && !hidden) { $('kdr-status').textContent = (n ? 'Có ' + n + ' người quanh bạn (trong 30 km)' : (locOk() ? 'Chưa có ai quanh bạn lúc này.' : 'Đồng đội đang chờ bạn đồng ý chia sẻ vị trí.')) + (DEMO && dbg ? '  [' + dbg + ']' : ''); return; }
    $('kdr-status').textContent = hidden ? 'Bạn đang ẩn.' : (n && !real() ? 'Mô phỏng (chưa đăng nhập): ' + n + ' tín hiệu giả, không phải người thật.' : n ? (isGod() ? 'Tầm nhìn Thần Giới: ' + n + ' tín hiệu. Chạm một chấm để kết bạn.' : wide() ? 'Tầm nhìn mở rộng gấp đôi: ' + n + ' tín hiệu quanh bạn' : 'Quả cầu đang lắng nghe: ' + n + ' tín hiệu quanh bạn') : 'Chưa có tín hiệu.');
  }
  function toast(t) { var el = $('kdr-toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, 2400); }

  function body(p) {
    var h = $('kdr-sh-body');
    if (p.real) { bodyReal(p); return; }
    if (!p.linked && !p.waiting) {
      h.innerHTML = '<button type="button" class="kdr-btn" id="kdr-send">Gửi sóng kết nối</button>';
      $('kdr-send').onclick = function () { sfx('tap'); playWave(); p.waiting = true; body(p); var me = p; later(function () { me.waiting = false; me.linked = true; teamBadge(); sfx('companion', me.id); if (cur >= 0 && people[cur] === me) body(me); }, 1700); };
    } else if (p.waiting) {
      h.innerHTML = '<div class="kdr-wait"><b></b>Đã gửi sóng, đang chờ phản hồi…</div>';
    } else {
      var left = DAILY - p.sent;
      var pool = poolFor(p), bn = BOND_NEED - p.bond;
      h.innerHTML = '<div class="kdr-ok">Đã kết nối! Chọn một lời chào:</div><div class="kdr-chips" id="kdr-chips"></div><div class="kdr-log" id="kdr-log"></div><div class="kdr-left">Còn ' + left + ' lượt gửi hôm nay với bạn này</div>' +
        '<p class="kdr-bondn">' + (bn > 0 ? 'Tri kỷ: <b>' + p.bond + '/' + BOND_NEED + '</b> ngày cùng giữ Mushin. Đủ ' + BOND_NEED + ' ngày sẽ mở Gói Tri kỷ Vô Ngã với bạn này.' : 'Đã mở <b>Gói Tri kỷ Vô Ngã</b> với bạn này.') + '</p>';
      var c = $('kdr-chips');
      shuffle(pool.slice()).slice(0, 4).forEach(function (t) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'kdr-chip'; b.textContent = t; b.disabled = left <= 0;
        b.onclick = function () {
          if (p.sent >= DAILY) return; sfx('tap'); p.sent++; p.log.push(['me', t]);
          var fp = RI() ? RI().pool([], 0, new Date().getHours()) : FALLBACK, rep = fp[Math.floor(Math.random() * fp.length)]; var me = p;
          later(function () { me.log.push(['them', rep]); if (cur >= 0 && people[cur] === me) body(me); }, 1300);
          body(p);
        };
        c.appendChild(b);
      });
      var lg = $('kdr-log');
      p.log.forEach(function (m) { var e = document.createElement('p'); e.className = m[0]; e.textContent = (m[0] === 'them' ? p.nick + ': ' : '') + m[1]; lg.appendChild(e); });
    }
  }
  function openSheet(i) {
    var p = people[i]; if (!p || p.gone) return; cur = i; var om0 = document.querySelector('.kdr-sh-avw .kdr-mini'); if (om0) om0.remove(); var ox0 = document.querySelector('.kdr-sh-avw .kdx'); if (ox0) ox0.remove();
    var shc = $('kdr-sheet') && $('kdr-sheet').querySelector('.kdr-card'); if (shc) shc.className = 'kdr-card' + (p.pcard ? ' ' + p.pcard : '');
    var av = $('kdr-sh-av'); av.className = 'kdr-sh-av ' + (p.frame || ''); av.innerHTML = avOf(p, true); var mnx = miniOf(p) + fxOf(p); if (mnx) { var avw0 = document.querySelector('.kdr-sh-avw'); if (avw0) avw0.insertAdjacentHTML('beforeend', mnx); } try { var avw1 = document.querySelector('.kdr-sh-avw'); if (avw1) { Array.prototype.forEach.call(avw1.querySelectorAll('.tkw'), function (x) { x.remove(); }); var tws = TW(p, 'sheet'); if (tws.b) avw1.insertAdjacentHTML('afterbegin', tws.b); if (tws.f) avw1.insertAdjacentHTML('beforeend', tws.f); } } catch (e) {} $('kdr-sh-sx').innerHTML = sexBadge(p.sex); $('kdr-sh-vb').innerHTML = mBadge(modeOf(p)); $('kdr-sh-name').textContent = dispName(p);
    var tt = $('kdr-sh-title'); tt.innerHTML = p.title ? '<span class="kdr-ttl" style="margin-left:0"></span>' : ''; if (p.title) tt.firstChild.textContent = p.title;
    if (p.real) { $('kdr-sh-sx').innerHTML = sexBadge(p.sex); $('kdr-sh-vb').innerHTML = p.mode ? mBadge(p.mode) : ''; $('kdr-sh-meta').innerHTML = '<span class="kdr-code"></span>' + (p.vn ? '<br><span class="kdr-vnt">Đã đạt Vô Ngã hôm nay</span>' : ''); $('kdr-sh-meta').firstChild.textContent = p.km ? 'Cách bạn khoảng ' + p.km + ' km' : (p.tag || 'Cùng thành phố'); if (p.mode) $('kdr-sh-meta').insertAdjacentHTML('beforeend', '<div style="margin-top:6px">' + mTag(p.mode) + '</div>'); if (p.mn) $('kdr-sh-meta').insertAdjacentHTML('beforeend', '<div style="margin-top:8px">' + memberBadge(p.mn, 52) + '</div>'); var sf = document.querySelector('.kdr-safe'); if (sf) sf.style.display = 'none'; closeList(); body(p); var s0 = $('kdr-sheet'); s0.classList.add('on'); s0.setAttribute('aria-hidden', 'false'); return; }
    var sf2 = document.querySelector('.kdr-safe'); if (sf2) sf2.style.display = '';
    $('kdr-sh-meta').innerHTML = '<span class="kdr-code"></span>'; $('kdr-sh-meta').firstChild.textContent = 'Mã tần số: #' + p.code + ' • ' + (p.sex ? SEXN[p.sex] + ' • ' : '') + RINGS[p.ring].label + ' • Chuỗi ' + p.streak + ' ngày Mushin';
    $('kdr-sh-meta').insertAdjacentHTML('beforeend', mTag(modeOf(p)));
    closeList(); body(p); var s = $('kdr-sheet'); s.classList.add('on'); s.setAttribute('aria-hidden', 'false');
  }
  function closeSheet() { cur = -1; var s = $('kdr-sheet'); s.classList.remove('on'); s.setAttribute('aria-hidden', 'true'); }
  function friends() { return people.filter(function (p) { return p.linked && !p.gone; }); }
  function unreadFromFriends() { var set = {}, n = 0; (SOC.friends || []).forEach(function (f) { set[f.code] = 1; }); (SOC.inbox || []).forEach(function (m) { if (!m.read && set[m.code]) n++; }); return n; }   /* chỉ đếm lời chào chưa đọc của người còn là bạn: tin của người đã hủy kết bạn hay không còn trong danh sách không mở ra đọc được nên không được kẹt lại thành số */
  function teamBadge() { var n = real() ? SOC.incoming.length + unreadFromFriends() : friends().length, b = $('kdr-team-n'); if (b) b.textContent = n ? n : ''; }
  function sendCheer(p) {
    if (p.sent >= DAILY) { toast('Hôm nay bạn đã gửi đủ ' + DAILY + ' lời cho ' + p.nick); return; }
    var pl = poolFor(p), t = pl[Math.floor(Math.random() * pl.length)]; sfx('tap'); p.sent++; p.log.push(['me', t]);
    toast('Đã gửi tới ' + p.nick + ': “' + t + '” (mô phỏng)'); renderList();
  }
  function renderList() {
    if (real()) { renderRealList(); return; }
    var box = $('kdr-rows'), fr = friends(); box.innerHTML = '';
    var m = me(), fi = RI() && m.eq.frame && m.owned.indexOf(m.eq.frame) >= 0 ? RI().find(m.eq.frame) : null, ti = RI() && m.eq.title && m.owned.indexOf(m.eq.title) >= 0 ? RI().find(m.eq.title) : null;
    var mr = document.createElement('div'); mr.className = 'kdr-me';
    mr.innerHTML = '<span class="kdr-avw' + hl1(m.mascot) + hlc(m.mascot) + auraMe(m.mascot) + '"><span class="kdr-av ' + (fi ? fi.cls : '') + '">' + mascot(m.mascot, 3) + '</span>' + perksMe() + (showSex ? sexBadge(m.sex) : '') + '</span><div class="kdr-me-t"><b>Hồ sơ Đồng đội của bạn' + mTag(MYMODE) + '</b><span class="me-d"></span></div>' + (m.sex ? '<button type="button" class="kdr-tg" id="kdr-tg" aria-pressed="' + showSex + '">Hiện giới tính: ' + (showSex ? 'Bật' : 'Tắt') + '</button>' : '');
    if (myVip()) { var mb = mr.querySelector('.kdr-me-t b'); if (mb) mb.insertBefore(crownEl(), mb.firstChild); }
    mr.querySelector('.me-d').textContent = (ti ? ti.name : 'Chưa chọn danh hiệu') + ' · khung và danh hiệu chọn trong Cửa hàng, tab Đồng đội';
    box.appendChild(mr);
    if (m.sex) mr.querySelector('#kdr-tg').onclick = function () { sfx('tap'); showSex = !showSex; toast(showSex ? 'Người khác sẽ thấy giới tính của bạn (mô phỏng)' : 'Giới tính của bạn đang được ẩn (mô phỏng)'); renderList(); };
    if (!fr.length) { var e = document.createElement('p'); e.className = 'kdr-empty'; e.textContent = 'Chưa có đồng đội.'; box.appendChild(e); return; }
    fr.forEach(function (p) {
      var left = DAILY - p.sent, r = document.createElement('div'); r.className = 'kdr-row';
      r.innerHTML = '<span class="kdr-avw' + hlc(p.id) + godc(p) + '">' + TW(p, 'dot').b + '<span class="kdr-av ' + (p.frame || '') + '">' + avOf(p) + '</span>' + miniOf(p) + fxOf(p, true) + TW(p, 'dot').f + sexBadge(p.sex) + mBadge(modeOf(p)) + '</span><div class="kdr-row-t"><div class="kdr-row-n"><span class="nm"></span></div><div class="kdr-row-m"></div><div class="kdr-row-s"></div></div>';
      r.querySelector('.kdr-row-n .nm').textContent = p.nick;
      if (p.title) { var tg = document.createElement('span'); tg.className = 'kdr-ttl'; tg.textContent = p.title; r.querySelector('.kdr-row-n').appendChild(tg); }
      r.querySelector('.kdr-row-m').textContent = '#' + p.code + ' • Chuỗi ' + p.streak + ' ngày Mushin' + (p.bond >= BOND_NEED ? ' • Tri kỷ' : '');
      r.querySelector('.kdr-row-s').textContent = (p.off ? 'Ngoài đồng đội' : 'Trên đồng đội') + ' · còn ' + left + ' lượt hôm nay';
      r.querySelector('.kdr-row-m').insertAdjacentHTML('beforeend', mTag(modeOf(p)));
      var b = document.createElement('button'); b.type = 'button'; b.className = 'kdr-chip'; b.textContent = left > 0 ? 'Cổ vũ' : 'Đủ lượt'; b.disabled = left <= 0;
      b.setAttribute('aria-label', 'Gửi lời cổ vũ cho ' + p.nick); b.onclick = function () { sendCheer(p); };
      r.appendChild(b); box.appendChild(r);
    });
  }

  /* ===== BẢNG XẾP HẠNG (MÔ PHỎNG) =====
     Chưa có máy chủ nên danh sách người chơi dưới đây là dữ liệu giả sinh ra mỗi lần mở. Bản thật sẽ lấy từ máy chủ.
     Chỉ người có ngày "Máy đo" mới có hạng. Xếp theo chuỗi ngày Vô Ngã (tuần này: tối đa 7 ngày), không xếp theo cân nặng hay chỉ số cơ thể. */
  /* phụ kiện đội đầu của người chơi mô phỏng (hiện chỉ có đồ cho Baby Boo) */
  function pickAcc(id) {
    try { if (id !== 'pig' || !window.KD_SHOP) return null; var l = KD_SHOP.items.filter(function (x) { return x.anchor === 'pig' && x.acc; }); if (!l.length || Math.random() < 0.4) return null; return l[Math.floor(Math.random() * l.length)]; } catch (e) { return null; }
  }
  function myLook() {
    var m = me(), out = { frame: '', title: '', acc: null };
    try {
      if (RI() && m.eq.frame && m.owned.indexOf(m.eq.frame) >= 0) { var f = RI().find(m.eq.frame); out.frame = f ? f.cls : ''; }
      if (RI() && m.eq.title && m.owned.indexOf(m.eq.title) >= 0) { var t = RI().find(m.eq.title); out.title = t ? t.name : ''; var tr = (window.kdCharTier ? window.kdCharTier('hac_long') : ''); if (out.title && tr === 'quant') out.title += ' ✦'; else if (out.title && tr === 'gold') out.title += ' ✧'; else if (out.title && tr === 'plat') out.title += ' ◈'; }
      var w = window.kdWornAcc ? kdWornAcc(m.eq) : {}; if (w.acc && m.mascot === 'pig') out.acc = w;
    } catch (e) {}
    return out;
  }
  function genBoard() {
    var ids = (window.KD_MASCOTS ? Object.keys(KD_MASCOTS) : ['pig']), adjs = shuffle(ADJ.slice()), out = [], i, id, a, codes = {};
    for (i = 0; i < 36; i++) {
      id = ids[i % ids.length]; a = adjs[i % adjs.length];
      out.push({ nick: (ANIMAL[id] || 'Bạn') + ' ' + a + (i >= adjs.length ? ' ' + (Math.floor(i / adjs.length) + 1) : ''), id: id, lv: 3 + Math.floor(Math.random() * 3), all: 2 + Math.floor(Math.random() * Math.random() * 90), cur: 0, best: 0, title: TITLES[Math.floor(Math.random() * TITLES.length)], frame: FRAMES[Math.floor(Math.random() * FRAMES.length)], acc: pickAcc(id) });
    }
    out.forEach(function (p) { p.cur = Math.floor(Math.random() * Math.random() * Math.min(p.all, 40)); p.best = Math.min(p.all, p.cur + Math.floor(Math.random() * 10)); p.mode = 'A'; });   /* bảng chỉ chứa người chơi chế độ A có máy đo thật */
    realmize(out);
    out.sort(function (a, b) { return b.all - a.all; });
    board = out;
  }
  /* Số ngày Vô Ngã (cả đời) và chuỗi hiện tại: đọc từ sổ Vô Ngã của máy (KDriveCore.mushinStats). Chỉ ngày chế độ A có máy đo thật mới được tính. */
  function myStats() { try { return ((window.KDProfile && KDProfile.mushin()) || (window.KDriveCore && KDriveCore.mushinStats())) || { total: 0, current: 0, best: 0 }; } catch (e) { return { total: 0, current: 0, best: 0 }; } }
  function rankVal(p) { return rankSpan === 'streak' ? (p.cur != null ? p.cur : p.streak) : (p.all != null ? p.all : p.streak); }   /* 'days' = tổng số ngày Vô Ngã, 'streak' = chuỗi hiện tại */
  function paintTitle(el, t) { el.innerHTML = ''; if (!t) return; var c = document.createElement('span'); c.className = 'kdr-ttl'; c.style.marginLeft = '0'; c.textContent = t; el.appendChild(c); }
  var ACC = { 'kdf-gold': '#ffd54a', 'kdf-violet': '#b794ff', 'kdf-neon': '#5bf0ff', 'kdf-silver': '#dfe5f2', 'kdf-emerald': '#34d399', 'kdf-ruby': '#fb7185', 'kdf-platinum': '#f1f5ff', 'kdf-diamond': '#7de3ff', 'kdf-royal': '#f5c542', 'kdf-legend': '#ff9ad5' };
  var CROWN = '<svg viewBox="0 0 30 22" fill="currentColor" aria-hidden="true"><path d="M2 8l6 5 7-10 7 10 6-5-3 13H5z"/></svg>';
  var TOP_FRAMES = ['kdf-legend', 'kdf-royal', 'kdf-diamond', 'kdf-platinum', 'kdf-ruby', 'kdf-emerald', 'kdf-silver'];
  function accOf(f) { return ACC[f] || ''; }
  function avHtml(o, extra) { return '<span class="kdr-av ' + (o.frame || '') + '">' + mascot(o.id, o.lv, o.acc ? { acc: o.acc.acc, noCrown: !!o.acc.noCrown } : undefined) + '</span>'; }
  function seg(box, defs) {
    box.innerHTML = '';
    defs.forEach(function (d) { var b = document.createElement('button'); b.type = 'button'; b.className = d.on ? 'on' : ''; b.textContent = d.t; b.setAttribute('aria-pressed', d.on ? 'true' : 'false'); b.onclick = function () { sfx('tap'); d.fn(); renderRank(); }; box.appendChild(b); });
  }
  function renderRank() {
    var body = $('kdr-rbody'), meBox = $('kdr-rme'), note = $('kdr-rnote'); if (!body) return;
    seg($('kdr-rspan'), [{ t: 'Số ngày Vô Ngã', on: rankSpan === 'days', fn: function () { rankSpan = 'days'; } }, { t: 'Chuỗi Vô Ngã', on: rankSpan === 'streak', fn: function () { rankSpan = 'streak'; } }]);
    seg($('kdr-rscope'), [{ t: 'Toàn hệ thống', on: rankScope === 'all', fn: function () { rankScope = 'all'; } }, { t: 'Đồng đội', on: rankScope === 'team', fn: function () { rankScope = 'team'; } }]);
    var pool = rankScope === 'team'
      ? friends().filter(function (p) { return p.ver !== false; }).map(function (p) { return { nick: p.nick, id: p.id, lv: p.lv, title: p.title, frame: p.frame, v: rankVal(p), t: p.all != null ? p.all : p.streak, best: p.best != null ? p.best : p.streak }; })
      : board.map(function (p) { return { nick: p.nick, id: p.id, lv: p.lv, title: p.title, frame: p.frame, acc: p.acc, v: rankVal(p), t: p.all, best: p.best }; });
    var ms = myStats(), mv = rankSpan === 'streak' ? ms.current : ms.total, ranked = MYMODE === 'A' && mv > 0;
    pool.sort(function (a, b) { return (b.v - a.v) || ((b.t || 0) - (a.t || 0)); });   /* bằng nhau thì ai có tổng số ngày nhiều hơn xếp trên */
    if (rankScope === 'all') pool.forEach(function (p, i) { if (i < TOP_FRAMES.length) p.frame = TOP_FRAMES[i]; });   /* bản mô phỏng: người đứng đầu có khung đắt tiền, gợi động lực cho người xem */
    var myRank = 1 + pool.filter(function (p) { return p.v > mv; }).length;
    body.innerHTML = '';
    if (!pool.length) { var e = document.createElement('p'); e.className = 'kdr-empty'; e.textContent = 'Chưa có đồng đội. Kết nối ở Đồng đội nhé.'; body.appendChild(e); }
    var top = pool.slice(0, 10), list = top;
    if (top.length >= 3) {
      var pd = document.createElement('div'); pd.className = 'kdr-podium';
      [1, 0, 2].forEach(function (k) {
        var p = top[k], c = document.createElement('div'); c.className = 'kdr-pod p' + (k + 1);
        c.innerHTML = (k === 0 ? '<span class="kdr-crown">' + CROWN + '</span>' : '') + avHtml(p) + '<b></b><span class="kdr-pt"></span><div class="kdr-pdays">' + p.v + '<small>ngày</small></div><div class="kdr-plinth">' + (k + 1) + '</div>';
        c.querySelector('b').textContent = p.nick; paintTitle(c.querySelector('.kdr-pt'), p.title); if (rankSpan === 'streak') c.querySelector('.kdr-pt').insertAdjacentHTML('afterend', '<span class="kdr-best">Kỷ lục ' + (p.best || p.v) + '</span>');
        pd.appendChild(c);
      });
      body.appendChild(pd); list = top.slice(3);
    }
    list.forEach(function (p, i) {
      var n = (top.length >= 3 ? 4 : 1) + i, r = document.createElement('div'); r.className = 'kdr-hrow';
      if (accOf(p.frame)) r.style.setProperty('--acc', accOf(p.frame));
      r.innerHTML = '<span class="kdr-hn">' + n + '</span>' + avHtml(p) + '<div class="kdr-ht"><b></b><span></span></div><div class="kdr-hv">' + p.v + '<small>ngày</small></div>';
      r.querySelector('b').textContent = p.nick; paintTitle(r.querySelector('.kdr-ht span'), p.title); if (rankSpan === 'streak') r.querySelector('.kdr-ht').insertAdjacentHTML('beforeend', '<span class="kdr-best">Kỷ lục ' + (p.best || p.v) + ' ngày</span>');
      body.appendChild(r);
    });
    function RANKMSG() { return MYMODE !== 'A' ? 'Chưa có hạng: bảng chỉ dành cho chế độ A (đủ đồng hồ và cân)' : 'Chưa có hạng: cần ít nhất 1 ngày Vô Ngã với số liệu thiết bị'; }
    var m = me(), lk = myLook(), mr = document.createElement('div'); mr.className = 'kdr-hrow kdr-hme';
    mr.innerHTML = '<span class="kdr-hn">' + (ranked ? myRank : '–') + '</span>' + avHtml({ id: m.mascot, lv: 3, frame: lk.frame, acc: lk.acc }) + '<div class="kdr-ht"><b>Bạn</b><span></span></div><div class="kdr-hv">' + mv + '<small>ngày</small></div>';
    if (rankSpan === 'streak') mr.querySelector('.kdr-ht').insertAdjacentHTML('beforeend', '<span class="kdr-best">Kỷ lục ' + ms.best + ' ngày</span>');
    var sp = mr.querySelector('.kdr-ht span');
    if (lk.title) paintTitle(sp, lk.title); else sp.textContent = ranked ? 'Hạng của bạn' : RANKMSG();
    if (lk.title) { var st = document.createElement('span'); st.textContent = ranked ? 'Hạng của bạn' : RANKMSG(); sp.parentNode.appendChild(st); }
    if (accOf(lk.frame)) mr.style.setProperty('--acc', accOf(lk.frame));
    meBox.innerHTML = ''; meBox.appendChild(mr);
    var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'kdr-chip'; cb.textContent = 'Trang hoàng hồ sơ: khung, danh hiệu, phụ kiện';
    cb.onclick = function () { sfx('tap'); window.location.href = 'ban_dong_hanh.html?open=closet&tab=radar&back=radar'; };
    meBox.appendChild(cb);
    note.textContent = (rankSpan === 'streak' ? 'Chuỗi Vô Ngã: số ngày liên tiếp hiện tại, kỷ lục nhỏ bên dưới. Hôm qua đạt, hôm nay chưa đạt thì chuỗi vẫn giữ cho tới hết hôm nay. Mỗi tháng có một lần miễn trừ khi quên đeo đồng hồ.' : 'Số ngày Vô Ngã: tổng số ngày bạn đã đạt, tính cả đời.') + ' Chỉ ngày dùng chế độ A (đủ đồng hồ và cân) với số liệu thiết bị mới được xếp hạng. Số của bạn tính từ sổ trên máy này; bản chính thức sẽ lấy từ máy chủ.';
  }
  function openRank() { closeGrp(); closeSheet(); closeList(); genBoard(); renderRank(); rankOpen = true; var s = $('kdr-rank'); s.classList.add('on'); s.setAttribute('aria-hidden', 'false'); }
  function closeRank() { if (!root) return; rankOpen = false; var s = $('kdr-rank'); if (s) { s.classList.remove('on'); s.setAttribute('aria-hidden', 'true'); } }

  function openList() { closeGrp(); closeRank(); closeSheet(); renderList(); if (real()) socLoad(renderRealList); listOpen = true; var s = $('kdr-list'); s.classList.add('on'); s.setAttribute('aria-hidden', 'false'); }
  function closeList() { if (!root) return; listOpen = false; var s = $('kdr-list'); s.classList.remove('on'); s.setAttribute('aria-hidden', 'true'); }
  function toggleHide() {
    hidden = !hidden; if (real()) { if (hidden) { try { localStorage.setItem(K_LOC, '0'); } catch (e) {} try { KDSync.api('POST', '/v1/radar/leave', {}); } catch (e) {} people = []; paint(); } else { later(startReal, 50); } }
    root.classList.toggle('hid', hidden); if (hidden) closeList(); $('kdr-hide').classList.toggle('on', hidden); $('kdr-hide-t').textContent = hidden ? 'Hiện' : 'Ẩn'; if (hidden) closeSheet(); status();
  }

  function applyCore() {
    var el = root && root.querySelector('.kdr-core'); if (!el) return; var m = me(), r = RI(), id = m.eq.core, it = r && id ? r.find(id) : null;
    var ok = it && (m.owned.indexOf(id) >= 0 || (it.alt && m.owned.indexOf(it.alt) >= 0));
    el.className = 'kdr-core' + (ok && it.cls ? ' ' + it.cls : '');
  }
  /* vòng sóng lan ra từ đúng lõi radar và bị cắt theo đĩa radar, không tràn ra chữ bên dưới */
  function waveHost() {
    var st = root && root.querySelector('#kdr-stage'); if (!st) return root;
    var c = st.querySelector('.kdw-clip'); if (!c) { c = document.createElement('div'); c.className = 'kdw-clip'; st.appendChild(c); }
    return c;
  }
  function playWave() {
    var m = me(), r = RI(), id = m.eq.wave, it = r && id ? r.find(id) : null, ok = it && m.owned.indexOf(id) >= 0, cls = ok && it.cls ? it.cls : 'kdw-normal';
    var host = waveHost(); if (!host) return;
    var fx = document.createElement('div'); fx.className = 'kdw-fx ' + cls; fx.innerHTML = '<i></i><i></i><i></i>'; host.appendChild(fx);
    if (cls === 'kdw-dragon') { var fl = document.createElement('div'); fl.className = 'kdw-flash'; host.appendChild(fl); setTimeout(function () { fl.remove(); }, 700); try { navigator.vibrate && navigator.vibrate([40, 30, 90]); } catch (e) {} }
    if (cls === 'kdw-cyan') { var shk = root.querySelector('#kdr-stage') || host; shk.classList.add('kdw-shake'); setTimeout(function () { shk.classList.remove('kdw-shake'); }, 1100); try { navigator.vibrate && navigator.vibrate(30); } catch (e) {} }
    setTimeout(function () { fx.remove(); }, 2300);
  }
  function applySweep() {
    var el = $('kdr-sweep'); if (!el) return; var m = me(), it = RI() && m.eq.sweep && m.owned.indexOf(m.eq.sweep) >= 0 ? RI().find(m.eq.sweep) : null;
    el.className = 'kdr-sweep' + (it ? ' ' + it.cls : '');
  }
  /* Radar là trang riêng (radar.html): tự đọc chế độ thiết bị và dấu Máy đo/Tự ghi của hôm nay từ lõi, không cần Trạm truyền sang. */
  function readMe() { try { MYMODE = MODE[KDriveCore.modeKind()] ? KDriveCore.modeKind() : 'A'; MYVER = KDriveCore.trustToday() !== 'self'; } catch (e) { MYMODE = 'A'; MYVER = true; } }
  var hapT = null;
  function hapStart() { try { var u = (window.KD && KD.data) || {}; if (!u.perk_haptic || !navigator.vibrate || hapT) return; hapT = setInterval(function () { if (!document.hidden) navigator.vibrate([55, 90, 40]); }, 1000); } catch (e) {} }
  /* Đồng Chấn Lượng Tử (mốc 79): vòng sóng lam ngọc lan ra từ lõi Radar mỗi 6 giây */
  var resT = null;
  function resStart() { try { var o = ((window.KD && KD.data) || {}).owned_items || []; if (o.indexOf('ti_79') < 0 || resT) return; resT = setInterval(function () { if (document.hidden || !root) return; var host = waveHost(), fx = document.createElement('div'); fx.className = 'kdw-fx kdw-cyan'; fx.innerHTML = '<i></i><i></i>'; host.appendChild(fx); setTimeout(function () { fx.remove(); }, 2400); }, 6000); } catch (e) {} }
  function resStop() { if (resT) { clearInterval(resT); resT = null; } }   /* nhịp rồng ngâm 60 BPM: chỉ người nhận hạng Thần Thoại (chế độ A, mốc 79) */
  function hapStop() { if (hapT) { clearInterval(hapT); hapT = null; } try { navigator.vibrate && navigator.vibrate(0); } catch (e) {} }
  function viewSync() { try { root.classList.toggle('god', isGod()); root.classList.toggle('wide', wide()); $('kdr-ttl').textContent = isGod() ? 'Đồng đội Thần Giới' : 'Đồng đội Vũ Trụ'; var n = $('kdr-vn'), g = $('kdr-vg'); n.classList.toggle('on', !isGod()); g.classList.toggle('on', isGod()); n.setAttribute('aria-pressed', String(!isGod()));  } catch (e) {} }
  /* Đấu Trường thẻ bài (thay nút Thần Linh). Có tcg/index.html thì vào thẳng; chưa có thì báo sắp khai màn. */
  function openArena() {
    sfx('tap');
    var soon = function () { try { if (window.KDConfirm && KDConfirm.info) { KDConfirm.info({ title: 'Đấu Trường', body: 'Giải đấu thẻ bài toàn vũ trụ sắp khai màn.', ok: 'Đã hiểu' }); return; } } catch (e) {} toast('Giải đấu thẻ bài sắp khai màn'); };
    try { fetch('tcg/index.html', { method: 'HEAD', cache: 'no-store' }).then(function (r) { if (r && r.ok) enterArena(); else soon(); }, soon); } catch (e) { soon(); }
  }
  /* Vào game trong khung phủ màn hình (shared/kd_tcg.js, tải khi cần) để app gửi dữ liệu nội tại; lỗi thì mở thẳng trang game */
  function enterArena() {
    var direct = function () { location.href = 'tcg/index.html'; };
    var run = function () { try { if (window.KDTcg && KDTcg.open()) return; } catch (e) {} direct(); };
    if (window.KDTcg) { run(); return; }
    try { var s = document.createElement('script'); s.src = 'shared/kd_tcg.js'; s.onload = run; s.onerror = direct; document.head.appendChild(s); } catch (e) { direct(); }
  }
  function setView(v) {
    if (v === 'god' && !realm()) { sfx('tap'); toast('Đồng đội Thần Linh mở khi bạn nhận Hắc Long Thần (' + ((window.KDriveCore && KDriveCore.LV_HL) || 79) + ' ngày Vô Ngã)'); return; }
    if ((v === 'god') === isGod()) return;
    try { localStorage.setItem('kd_radar_view', v === 'god' ? 'god' : 'normal'); } catch (e) {} sfx('tap'); closeSheet(); closeGrp(); viewSync(); gen(); paint();
  }
  /* Quét: một xung sóng lan ra, tín hiệu mới hiện lên; nghỉ 6 giây giữa hai lần quét */
  var scanCool = false;
  /* Âm thanh khi quét: tia quét vút lên lúc bấm, rồi mỗi tín hiệu tìm được là một nốt chuông đi lên (tối đa 5 nốt), cuối cùng hợp âm xong. Không ai thì chỉ một tiếng tách nhẹ. Ban đêm (0h đến 5h) im lặng. */
  function scanSound(n) {
    try { if (window.quietNow && quietNow()) return; } catch (e) {}
    if (!n) { sfx('scan_tick', 3); return; }
    var k = Math.min(n, 5), i;
    for (i = 0; i < k; i++) (function (j) { later(function () { sfx('scan_node', j); }, 140 * j); })(i);
    later(function () { sfx('scan_done'); }, 140 * k + 90);
  }
  function scan() {
    if (scanCool || hidden) return; scanCool = true; sfx('scan_sweep'); closeSheet(); closeGrp();
    var pg = $('kdr-ping'), bt = $('kdr-scan'); if (pg) { pg.classList.remove('go'); void pg.offsetWidth; pg.classList.add('go'); } if (bt) bt.classList.add('cool');
    if (real()) { later(function () { if (locOk()) realScan(); else startReal(); }, 650); }
    else later(function () { gen(); paint(); var n = people.filter(function (p) { return !p.gone && !p.off; }).length; toast(n + ' tín hiệu'); scanSound(n); }, 650);
    later(function () { scanCool = false; if (bt) bt.classList.remove('cool'); }, 10000);
  }
  /* Phi đội: bản giao diện thử (3 trên 5 ghế sáng) */
  var grpOpen = false;
  function openGrp() { closeRank(); closeList(); closeSheet(); var sh = $('kdr-ship'), h = ''; for (var k = 0; k < 5; k++) h += '<i class="kdr-seat' + (k < 3 ? ' on' : '') + '"></i>'; sh.innerHTML = h; grpOpen = true; var s = $('kdr-gsheet'); s.classList.add('on'); s.setAttribute('aria-hidden', 'false'); }
  function closeGrp() { if (!root) return; grpOpen = false; var s = $('kdr-gsheet'); if (s) { s.classList.remove('on'); s.setAttribute('aria-hidden', 'true'); } }
  /* LA BÀN THẬT: vòng la bàn xoay theo hướng điện thoại (cảm biến từ trường). Mũi tên N luôn chỉ Bắc thật. Máy không có cảm biến thì vòng đứng yên. */
  var CMP_R = 400, cmp = { s: 0, t: 0, raf: 0, on: false, got: false, L: null, tmo: 0, warned: false, skyT: 0, facts: null, ord: null, last: null, factT: 0, factR: 0 };
  function cmpPt(r, a) { var q = a * Math.PI / 180; return [r * Math.sin(q), -r * Math.cos(q)]; }
  function cmpSvg() {
    var o = [], a, p, q, mj, md, x, y, rt, c, tri, i, en = /^en/i.test(document.documentElement.lang || ''), C = [[0, en ? 'N' : 'B', '#ffb84a'], [90, en ? 'E' : 'Đ', '#8fb4f2'], [180, en ? 'S' : 'N', '#8fb4f2'], [270, en ? 'W' : 'T', '#8fb4f2']];
    function f1(n) { return n.toFixed(1); }
    for (a = 0; a < 360; a += 5) {
      if (a % 30 === 0) continue;
      mj = a % 10 === 0; md = false; p = cmpPt(CMP_R - 4, a); q = cmpPt(CMP_R - (mj ? 26 : md ? 19 : 12), a);
      o.push('<line x1="' + f1(p[0]) + '" y1="' + f1(p[1]) + '" x2="' + f1(q[0]) + '" y2="' + f1(q[1]) + '" stroke="#a9c3ee" stroke-opacity="' + (mj ? .95 : md ? .7 : .45) + '" stroke-width="' + (mj ? 3.2 : md ? 2 : 1.2) + '" stroke-linecap="round"/>');
    }
    for (a = 0; a < 360; a += 30) {
      p = cmpPt(CMP_R - 4, a); q = cmpPt(CMP_R - 38, a);
      o.push('<line x1="' + f1(p[0]) + '" y1="' + f1(p[1]) + '" x2="' + f1(q[0]) + '" y2="' + f1(q[1]) + '" stroke="url(#kdrGold)" stroke-width="6" stroke-linecap="round" filter="url(#kdrGl)"/>');
    }
    for (i = 0; i < 4; i++) {
      a = C[i][0]; p = cmpPt(CMP_R + 38, a); q = cmpPt(CMP_R - 6, a + 6.2); c = cmpPt(CMP_R - 6, a - 6.2);
      if (i === 0) o.push('<polygon points="' + f1(p[0]) + ',' + f1(p[1]) + ' ' + f1(q[0]) + ',' + f1(q[1]) + ' ' + f1(c[0]) + ',' + f1(c[1]) + '" fill="url(#kdrGold)" stroke="#fff3c9" stroke-opacity=".7" stroke-width="1.5" filter="url(#kdrGl)"/>');
      x = cmpPt(CMP_R + 82, a);
      o.push('<text class="cc kdr-cl" x="' + f1(x[0]) + '" y="' + f1(x[1]) + '" text-anchor="middle" dominant-baseline="central" fill="' + C[i][2] + '">' + C[i][1] + '</text>');
    }
    return '<svg class="kdr-cmp" viewBox="-560 -560 1120 1120" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="kdrGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset="1" stop-color="#e49a2c"/></linearGradient>' +
      '<linearGradient id="kdrRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe2ff"/><stop offset=".5" stop-color="#6f8fd0"/><stop offset="1" stop-color="#bcd3ff"/></linearGradient>' +
      '<filter id="kdrGl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="kdrGl2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter></defs>' +
      '<g id="kdr-cmp-g"><circle r="' + CMP_R + '" fill="none" stroke="#6f9bff" stroke-opacity=".5" stroke-width="10" filter="url(#kdrGl2)"/>' +
      '<circle r="' + CMP_R + '" fill="none" stroke="url(#kdrRim)" stroke-width="3.5"/>' +
      '<circle r="' + (CMP_R + 14) + '" fill="none" stroke="#a9c3ee" stroke-opacity=".28" stroke-width="2"/>' +
      '<circle r="' + (CMP_R - 44) + '" fill="none" stroke="#a9c3ee" stroke-opacity=".35" stroke-width="1.5"/>' + o.join('') + '<g id="kdr-sky"></g></g></svg>';
  }
  /* BẦU TRỜI THẬT: vị trí Mặt Trời, Mặt Trăng và 12 chòm sao hoàng đạo tính trên máy theo giờ và vị trí (công thức thiên văn rút gọn, sai số dưới 1 độ). Hình chòm sao là bản vẽ đơn giản từ các sao sáng nhất. */
  var SKY_C = [{"n":"Bạch Dương","e":"Aries","ra":2.18,"de":22.8,"p":[[17.0,10.9],[16.2,6.9],[8.4,0.0],[-17.0,-10.9]],"l":[[0,1],[1,2],[2,3]]},{"n":"Kim Ngưu","e":"Taurus","ra":4.654,"de":18.53,"p":[[4.3,6.4],[6.8,2.5],[10.0,7.6],[6.8,7.3],[17.0,12.0],[-17.0,-1.2],[-12.2,-12.0],[8.8,4.9]],"l":[[2,3],[3,0],[2,7],[7,1],[0,5],[1,6],[4,2]]},{"n":"Song Tử","e":"Gemini","ra":6.954,"de":23.82,"p":[[-12.6,-13.1],[-17.0,-6.9],[5.7,-1.3],[13.8,2.7],[17.0,2.5],[-8.0,3.8],[-1.9,6.2],[8.5,13.1]],"l":[[0,1],[0,2],[2,3],[3,4],[1,5],[5,6],[6,7]]},{"n":"Cự Giải","e":"Cancer","ra":8.696,"de":17.91,"p":[[-9.0,12.4],[9.0,17.0],[-3.1,1.5],[-2.5,-4.2],[-3.8,-17.0]],"l":[[1,2],[2,0],[2,3],[3,4]]},{"n":"Sư Tử","e":"Leo","ra":10.541,"de":19.42,"p":[[11.5,8.1],[11.6,2.6],[8.1,-0.8],[8.9,-4.8],[15.0,-8.1],[17.0,-5.7],[-6.4,-1.9],[-6.8,4.0],[-17.0,4.3]],"l":[[0,1],[1,2],[2,3],[3,4],[4,5],[2,6],[6,8],[8,7],[7,0],[6,7]]},{"n":"Xử Nữ","e":"Virgo","ra":13.199,"de":-1.08,"p":[[-1.4,8.4],[6.8,1.0],[2.9,-8.4],[17.0,-1.5],[-3.2,0.4],[4.1,-2.6],[11.0,0.5],[-17.0,4.6],[-11.3,4.6]],"l":[[3,6],[6,1],[1,5],[5,2],[1,4],[4,0],[4,8],[8,7]]},{"n":"Thiên Bình","e":"Libra","ra":15.201,"de":-16.41,"p":[[11.5,-2.7],[-2.0,-17.0],[-11.5,-5.3],[4.5,17.0]],"l":[[0,1],[1,2],[2,3],[3,0]]},{"n":"Thiên Yết","e":"Scorpius","ra":16.856,"de":-33.91,"p":[[15.2,-17.0],[16.5,-12.6],[16.3,-7.3],[6.2,-7.6],[9.0,-8.7],[4.0,-5.1],[-0.5,3.6],[-1.0,9.0],[-1.7,15.2],[-6.4,16.7],[-13.1,17.0],[-16.5,13.2],[-15.3,11.4],[-13.0,8.3],[-12.2,8.5]],"l":[[0,1],[1,2],[1,4],[4,3],[3,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14]]},{"n":"Nhân Mã","e":"Sagittarius","ra":18.648,"de":-28.96,"p":[[6.6,11.4],[8.7,-0.1],[5.1,-11.4],[-10.5,-9.1],[-14.3,0.2],[-17.0,-5.3],[-5.0,-7.5],[17.0,1.9]],"l":[[7,1],[1,0],[0,4],[4,5],[5,3],[3,6],[6,2],[2,1],[4,3]]},{"n":"Ma Kết","e":"Capricornus","ra":21.071,"de":-18.91,"p":[[17.0,-11.0],[15.5,-7.5],[5.5,8.5],[3.5,11.0],[-1.5,-4.1],[-7.5,-4.7],[-9.0,4.1],[-14.3,-4.7],[-17.0,-5.4]],"l":[[0,2],[2,3],[3,6],[6,8],[8,7],[7,5],[5,4],[4,1],[1,0]]},{"n":"Bảo Bình","e":"Aquarius","ra":22.231,"de":-4.38,"p":[[4.7,-1.8],[-4.3,-7.4],[-8.5,-6.3],[-10.3,-7.7],[-12.1,-7.6],[-9.4,-9.2],[-17.0,9.2],[-16.6,0.3],[17.0,2.9]],"l":[[8,0],[0,1],[1,2],[2,3],[3,4],[3,5],[4,7],[7,6]]},{"n":"Song Ngư","e":"Pisces","ra":0.376,"de":6.31,"p":[[-17.0,4.1],[-10.3,-5.4],[-13.2,-0.8],[-5.1,0.5],[-2.5,0.8],[6.4,1.3],[10.0,2.2],[12.2,1.5],[14.4,3.8],[12.5,5.4],[9.6,5.0],[17.0,3.4],[-6.8,0.7]],"l":[[8,7],[7,6],[6,10],[10,9],[9,8],[11,8],[6,5],[5,4],[4,3],[3,12],[12,0],[0,2],[2,1]]}];
  var DR = Math.PI / 180, SKY_HN = { lat: 21.03, lng: 105.85 };
  function skyPos() { try { var v = JSON.parse(localStorage.getItem('kd_sky_pos') || 'null'); if (v && isFinite(v.lat) && isFinite(v.lng)) return v; } catch (e) {} return SKY_HN; }
  function skyDays(dt) { return dt.valueOf() / 86400000 - 10957.5; }   /* số ngày kể từ J2000 */
  function skyEcl() { return 23.4397 * DR; }
  function skySun(d) {
    var M = DR * (357.5291 + .98560028 * d), C = DR * (1.9148 * Math.sin(M) + .02 * Math.sin(2 * M) + .0003 * Math.sin(3 * M)), L = M + C + DR * (102.9372 + .00004707 * d) + Math.PI, e = skyEcl();
    return { ra: Math.atan2(Math.sin(L) * Math.cos(e), Math.cos(L)), dec: Math.asin(Math.sin(e) * Math.sin(L)) };
  }
  function skyMoon(d) {
    var L = DR * (218.316 + 13.176396 * d), M = DR * (134.963 + 13.064993 * d), F = DR * (93.272 + 13.229350 * d), l = L + DR * 6.289 * Math.sin(M), b = DR * 5.128 * Math.sin(F), e = skyEcl();
    return { ra: Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)), dec: Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)), dist: 385001 - 20905 * Math.cos(M) };
  }
  function skyPhase(d) {   /* 0 trăng non, .25 thượng huyền, .5 trăng tròn, .75 hạ huyền */
    var s = skySun(d), m = skyMoon(d), sd = 149598000, phi = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra)), inc = Math.atan2(sd * Math.sin(phi), m.dist - sd * Math.cos(phi)),
      ang = Math.atan2(Math.cos(s.dec) * Math.sin(s.ra - m.ra), Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra));
    return { f: (1 + Math.cos(inc)) / 2, p: .5 + .5 * inc * (ang < 0 ? -1 : 1) / Math.PI };
  }
  function skyHor(d, lat, lng, ra, dec) {   /* hướng (độ, 0 = Bắc, theo chiều kim đồng hồ) và độ cao so với chân trời */
    var phi = lat * DR, H = DR * (280.16 + 360.9856235 * d) + lng * DR - ra;
    var az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)), alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
    return { az: ((az / DR + 180) % 360 + 360) % 360, alt: alt / DR };
  }
  function skyIcon(k, o) {   /* biểu tượng nhỏ (gốc ở tâm) */
    var s = '', i, a, c;
    if (k === 'sun') {
      s = '<circle r="12" fill="#ffd15a"/><circle r="12" fill="none" stroke="#fff3c4" stroke-opacity=".7" stroke-width="1.5"/>';
      for (i = 0; i < 8; i++) { a = i * 45 * DR; s += '<line x1="' + (16 * Math.sin(a)).toFixed(1) + '" y1="' + (-16 * Math.cos(a)).toFixed(1) + '" x2="' + (22 * Math.sin(a)).toFixed(1) + '" y2="' + (-22 * Math.cos(a)).toFixed(1) + '" stroke="#ffd15a" stroke-width="3" stroke-linecap="round"/>'; }
      return s;
    }
    if (k === 'moon') {
      var p = o.p, cc = Math.cos(2 * Math.PI * p), rx = Math.abs(cc) * 13, wax = p < .5, sw2 = wax ? (cc > 0 ? 0 : 1) : (cc > 0 ? 1 : 0);
      s = '<circle r="13" fill="#cfd8f5" fill-opacity=".22" stroke="#cfd8f5" stroke-opacity=".5" stroke-width="1.2"/>';
      if (o.f > .02) s += '<path d="M0,-13 A13,13 0 0 ' + (wax ? 1 : 0) + ' 0,13 A' + rx.toFixed(1) + ',13 0 0 ' + sw2 + ' 0,-13 Z" fill="#f6f1d8"' + (o.south ? ' transform="scale(-1 1)"' : '') + '/>';
      return s;
    }
    c = o.c; s = ''; var K = 2.1, dg = c.p.map(function () { return 0; });
    c.l.forEach(function (l) { dg[l[0]]++; dg[l[1]]++; });
    c.l.forEach(function (l) { s += '<line x1="' + (c.p[l[0]][0] * K).toFixed(1) + '" y1="' + (c.p[l[0]][1] * K).toFixed(1) + '" x2="' + (c.p[l[1]][0] * K).toFixed(1) + '" y2="' + (c.p[l[1]][1] * K).toFixed(1) + '" stroke="#b4cdff" stroke-opacity=".8" stroke-width="1.7" stroke-linecap="round"/>'; });
    c.p.forEach(function (q, i) { var r = 2.3 + Math.min(dg[i], 3) * .75 + ((i * 7) % 3) * .35, x = (q[0] * K).toFixed(1), y = (q[1] * K).toFixed(1); s += '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 2.9).toFixed(1) + '" fill="#9fc0ff" fill-opacity=".17"/><circle cx="' + x + '" cy="' + y + '" r="' + r.toFixed(1) + '" fill="#fff"/>'; });
    return s;
  }
  function skyDraw() {
    var g = $('kdr-sky'); if (!g) return;
    var P = skyPos(), d = skyDays(new Date()), o = '', items = [], sc = skySun(d), sh = skyHor(d, P.lat, P.lng, sc.ra, sc.dec), mc = skyMoon(d), mh = skyHor(d, P.lat, P.lng, mc.ra, mc.dec), ph = skyPhase(d);
    if (sh.alt > -4) items.push({ k: 'sun', h: sh, op: sh.alt > 0 ? 1 : .45, t: sh.alt > 0 ? 'Mặt Trời, cao ' + Math.round(sh.alt) + '° so với đường chân trời' : 'Mặt Trời vừa khuất sau đường chân trời' });
    if (mh.alt > -3) items.push({ k: 'moon', h: mh, op: mh.alt > 0 ? 1 : .45, f: ph.f, p: ph.p, south: P.lat < 0, t: 'Mặt Trăng, sáng ' + Math.round(ph.f * 100) + '%, cao ' + Math.max(0, Math.round(mh.alt)) + '° so với đường chân trời' });
    if (sh.alt < -9) SKY_C.forEach(function (c) { var h = skyHor(d, P.lat, P.lng, c.ra * 15 * DR, c.de * DR); if (h.alt > 12) items.push({ k: 'c', c: c, h: h, op: .95, t: 'Chòm sao ' + c.n + ', cao ' + Math.round(h.alt) + '° so với đường chân trời' }); });
    items.forEach(function (it) {
      var q = cmpPt(CMP_R + 40, it.h.az), x = q[0].toFixed(1), y = q[1].toFixed(1);
      o += '<g class="kdr-cl kdr-sk" x="' + x + '" y="' + y + '" data-k="' + (it.k === 'c' ? 'star' : it.k) + '" data-t="' + it.t + '" opacity="' + it.op + '"><g transform="translate(' + x + ' ' + y + ')"><circle r="44" fill="#000" fill-opacity="0"/>' + skyIcon(it.k, it) + '</g></g>';
    });
    g.innerHTML = o; cmp.L = null; cmpDraw();
  }
  /* THÔNG TIN THIÊN VĂN: các dòng ngắn tính từ bầu trời thật (giờ và vị trí của người chơi), chạy luân phiên dưới radar. Chỉ nêu điều tính được, không đoán. */
  function skyHM(dt) { var h = dt.getHours(), m = dt.getMinutes(); return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  function skyNextPhase(d0, target) {   /* số ngày tới lúc pha mặt trăng đạt target (0 = non, .5 = tròn) */
    var i, a = skyPhase(d0).p, b, st = .25;
    for (i = 1; i <= 128; i++) { b = skyPhase(d0 + i * st).p; if (target === .5 ? (a < .5 && b >= .5) : (b < a - .5)) return i * st - st / 2; a = b; }
    return -1;
  }
  function skyFacts() {
    var P = skyPos(), hn = (P === SKY_HN), pre = hn ? 'Tại Hà Nội: ' : '', now = new Date(), d = skyDays(now), out = [], i, ph = skyPhase(d), p = ph.p, nm, hh, prev, cur, rise = null, set = null, mx = -90, mxT = null, d0, dt, base, c, best = null, sc = skySun(d);
    /* pha mặt trăng */
    nm = ph.f < .03 ? 'trăng non' : ph.f > .97 ? 'trăng tròn' : (p > .22 && p < .28) ? 'thượng huyền (bán nguyệt đầu tháng)' : (p > .72 && p < .78) ? 'hạ huyền (bán nguyệt cuối tháng)' : p < .25 ? 'trăng lưỡi liềm đầu tháng' : p < .5 ? 'trăng khuyết, đang tròn dần' : p < .75 ? 'trăng khuyết, đang vơi dần' : 'trăng lưỡi liềm cuối tháng';
    out.push({ ic: 'moon', t: 'Mặt Trăng đang ở pha ' + nm + ', sáng khoảng ' + Math.round(ph.f * 100) + '%.' });
    var hf = skyNextPhase(d, .5), hnn = skyNextPhase(d, 0), sf = hf < 0 ? '' : hf < 1 ? 'trăng tròn trong hôm nay hoặc ngày mai' : 'trăng tròn sau khoảng ' + Math.round(hf) + ' ngày', sn = hnn < 0 ? '' : hnn < 1 ? 'trăng non trong hôm nay hoặc ngày mai' : 'trăng non sau khoảng ' + Math.round(hnn) + ' ngày';
    if (sf || sn) out.push({ ic: 'moon', t: 'Kế tiếp: ' + (sf && sn ? (hf < hnn ? sf + ', ' + sn : sn + ', ' + sf) : sf || sn) + '.' });
    /* Mặt Trời mọc, lặn, cao nhất trong hôm nay */
    base = new Date(now.getFullYear(), now.getMonth(), now.getDate()); prev = null;
    for (i = 0; i <= 288; i++) {
      dt = new Date(base.getTime() + i * 300000); d0 = skyDays(dt); var s2 = skySun(d0), h2 = skyHor(d0, P.lat, P.lng, s2.ra, s2.dec); cur = h2.alt;
      if (cur > mx) { mx = cur; mxT = dt; }
      if (prev !== null) { if (prev < -.833 && cur >= -.833 && !rise) rise = new Date(dt.getTime() - 300000 * (cur + .833) / (cur - prev)); if (prev >= -.833 && cur < -.833 && !set) set = new Date(dt.getTime() - 300000 * (cur + .833) / (cur - prev)); }
      prev = cur;
    }
    if (rise && set) { var len = Math.round((set - rise) / 60000); if (len < 0) len += 1440; out.push({ ic: 'sun', t: pre + 'Hôm nay Mặt Trời mọc lúc ' + skyHM(rise) + ', lặn lúc ' + skyHM(set) + '. Ngày dài ' + Math.floor(len / 60) + ' giờ ' + (len % 60) + ' phút.' }); }
    if (mxT && mx > 0) out.push({ ic: 'sun', t: pre + 'Mặt Trời lên cao nhất lúc ' + skyHM(mxT) + ', cách đường chân trời khoảng ' + Math.round(mx) + '°.' });
    /* mùa: còn bao lâu tới điểm phân, điểm chí kế tiếp (tính theo kinh độ hoàng đạo của Mặt Trời) */
    var lam = (Math.atan2(Math.sin(sc.ra) * Math.cos(skyEcl()) + Math.tan(sc.dec) * Math.sin(skyEcl()), Math.cos(sc.ra)) / DR + 360) % 360, nx = (Math.floor(lam / 90) + 1) * 90, dd = Math.round((nx - lam) / .9856), NM = { 0: 'xuân phân', 90: 'hạ chí (ngày dài nhất ở Bắc bán cầu)', 180: 'thu phân', 270: 'đông chí (ngày ngắn nhất ở Bắc bán cầu)' };
    if (dd > 0) out.push({ ic: 'star', t: 'Còn khoảng ' + dd + ' ngày nữa đến ' + NM[nx % 360] + '.' });
    /* chòm sao cao nhất khi trời tối */
    if (skyHor(d, P.lat, P.lng, sc.ra, sc.dec).alt < -9) { SKY_C.forEach(function (c2) { var h = skyHor(d, P.lat, P.lng, c2.ra * 15 * DR, c2.de * DR); if (h.alt > 12 && (!best || h.alt > best.a)) best = { a: h.alt, n: c2.n, e: c2.e }; }); if (best) out.push({ ic: 'star', t: 'Trong 12 chòm sao hoàng đạo, chòm ' + best.n + ' (' + best.e + ') đang ở cao nhất trên trời.' }); }
    return out;
  }
  function factIcon(k) {
    var v = '-24 -24 48 48', s;
    if (k === 'star') s = '<path d="M0,-18 L4,-4 L18,0 L4,4 L0,18 L-4,4 L-18,0 L-4,-4 Z" fill="#ffe9a6" stroke="#fff3c4" stroke-width="1.5" stroke-linejoin="round"/>';
    else s = skyIcon(k, k === 'moon' ? (function () { var f = skyPhase(skyDays(new Date())); f.south = skyPos().lat < 0; return f; })() : {});
    return '<svg viewBox="' + v + '" aria-hidden="true" focusable="false">' + s + '</svg>';
  }
  function factShow(hold) {
    var el = $('kdr-fact'); if (!el || !cmp.facts || !cmp.facts.length) return;
    if (!cmp.ord || !cmp.ord.length) { cmp.ord = cmp.facts.map(function (f, k) { return k; }); for (var q = cmp.ord.length - 1; q > 0; q--) { var r = Math.floor(Math.random() * (q + 1)), tmp = cmp.ord[q]; cmp.ord[q] = cmp.ord[r]; cmp.ord[r] = tmp; } if (cmp.last != null && cmp.ord[cmp.ord.length - 1] === cmp.last && cmp.ord.length > 1) cmp.ord.unshift(cmp.ord.pop()); }
    var f = cmp.facts[cmp.ord.pop() % cmp.facts.length]; cmp.last = cmp.facts.indexOf(f); factSay(f.ic, f.t);
  }
  function factSay(ic, text, hold) {
    var el = $('kdr-fact'); if (!el) return; var wait = (el.innerHTML && !el.classList.contains('out')) ? 900 : 0; clearTimeout(cmp.factH); el.classList.add('out');
    setTimeout(function () { el.innerHTML = factIcon(ic) + '<span></span>'; el.lastChild.textContent = text; el.classList.remove('out'); clearTimeout(cmp.factH); cmp.factH = setTimeout(function () { el.classList.add('out'); }, hold || 8000); }, wait);
  }
  function factTimer(ms) { clearInterval(cmp.factT); cmp.factT = setInterval(factShow, ms || 12000); }
  function factStart() {
    cmp.facts = skyFacts(); cmp.ord = null; cmp.last = null; factShow(); factTimer();
    clearInterval(cmp.factR); cmp.factR = setInterval(function () { cmp.facts = skyFacts(); }, 300000);
    var el = $('kdr-fact'); if (el && !el._tap) { el._tap = 1; el.addEventListener('click', function () { factShow(); factTimer(); }); }
  }
  function skyTap(e) { var n = e.target && e.target.closest ? e.target.closest('.kdr-sk') : null; if (n) { factSay(n.getAttribute('data-k') || 'star', n.getAttribute('data-t'), 13000); factTimer(20000); } }
  function cmpDraw() {
    var g = $('kdr-cmp-g'), i, t; if (!g) return;
    g.setAttribute('transform', 'rotate(' + (-cmp.s).toFixed(1) + ')');
    if (!cmp.L) cmp.L = g.querySelectorAll('.kdr-cl');
    for (i = 0; i < cmp.L.length; i++) { t = cmp.L[i]; t.setAttribute('transform', 'rotate(' + cmp.s.toFixed(1) + ' ' + t.getAttribute('x') + ' ' + t.getAttribute('y') + ')'); }   /* chữ N E S W luôn đứng thẳng */
  }
  function cmpTick() {
    cmp.raf = 0; var d = ((cmp.t - cmp.s + 540) % 360) - 180;
    if (Math.abs(d) < .15) cmp.s = cmp.t; else { cmp.s = (cmp.s + d * .2 + 360) % 360; cmp.raf = requestAnimationFrame(cmpTick); }
    cmpDraw();
  }
  function cmpHeading(al, be, ga) {   /* hướng Bắc thật từ góc nghiêng của máy (công thức chuẩn W3C) */
    var r = Math.PI / 180, cA = Math.cos(al * r), sA = Math.sin(al * r), sB = Math.sin(be * r), cB = Math.cos(be * r), sG = Math.sin(ga * r), cG = Math.cos(ga * r);
    var h;
    if (cB * cG > .5) h = Math.atan2(-sA * cB, cA * cB) / r;   /* máy nằm gần ngang: lấy hướng đầu máy */
    else h = Math.atan2(-cA * sG - sA * sB * cG, -sA * sG + cA * sB * cG) / r;   /* máy dựng đứng: lấy hướng mặt sau (camera) */
    return (h + 360) % 360;
  }
  function cmpOnOri(e) {
    var h;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if ((e.absolute || e.type === 'deviceorientationabsolute') && e.alpha != null && e.beta != null && e.gamma != null) h = cmpHeading(e.alpha, e.beta, e.gamma);
    else return;
    if (isNaN(h)) return;
    cmp.got = true; cmp.t = h; if (!cmp.raf) cmp.raf = requestAnimationFrame(cmpTick);
  }
  function cmpNeedAsk() { return typeof window.DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function'; }
  function cmpAsk() {
    if (!cmpNeedAsk() || cmp.got) return;
    try { DeviceOrientationEvent.requestPermission().then(function (r) { if (r !== 'granted') toast('Bạn chưa cho phép la bàn. Vòng sẽ đứng yên.'); }, function () {}); } catch (e) {}
  }
  function cmpStart() {
    if (cmp.on) return; cmp.on = true; cmp.got = false; cmp.L = null;
    window.addEventListener('deviceorientationabsolute', cmpOnOri, true);
    window.addEventListener('deviceorientation', cmpOnOri, true);
    var st = $('kdr-stage'); if (st && !st._cmpAsk) { st._cmpAsk = 1; st.addEventListener('click', function (e) { cmpAsk(); skyTap(e); }); }
    skyDraw(); clearInterval(cmp.skyT); cmp.skyT = setInterval(skyDraw, 30000); factStart();
    try { if (locOk() && navigator.geolocation) navigator.geolocation.getCurrentPosition(function (p) { try { localStorage.setItem('kd_sky_pos', JSON.stringify({ lat: p.coords.latitude, lng: p.coords.longitude })); } catch (e) {} if (cmp.on) { skyDraw(); cmp.facts = skyFacts(); cmp.ord = null; } }, function () {}, { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }); } catch (e) {}
    clearTimeout(cmp.tmo);
    cmp.tmo = setTimeout(function () { if (cmp.got || cmp.warned || !root || !root.classList.contains('on')) return; cmp.warned = true; toast(cmpNeedAsk() ? 'Chạm vào vòng la bàn để bật la bàn' : 'Máy không có cảm biến la bàn, vòng la bàn đứng yên'); }, 2500);
  }
  function cmpStop() {
    if (!cmp.on) return; cmp.on = false; clearTimeout(cmp.tmo); clearInterval(cmp.skyT); clearInterval(cmp.factT); clearInterval(cmp.factR); clearTimeout(cmp.factH);
    window.removeEventListener('deviceorientationabsolute', cmpOnOri, true);
    window.removeEventListener('deviceorientation', cmpOnOri, true);
    if (cmp.raf) { cancelAnimationFrame(cmp.raf); cmp.raf = 0; }
  }
  function open() {
    readMe(); build(); applySweep(); applyCore(); hapStart(); resStart(); if (RI()) RI().injectCss(); showSex = false; clearTimers(); hidden = false; root.classList.remove('hid'); $('kdr-hide').classList.remove('on'); $('kdr-hide-t').textContent = 'Ẩn'; scanCool = false; { var sb = $('kdr-scan'); if (sb) sb.classList.remove('cool'); }
    var mt = $('kdr-mytrust'); if (mt) mt.innerHTML = 'Chế độ của bạn: ' + mTag(MYMODE) + (MYMODE === 'A' && MYVER ? ' Số liệu từ thiết bị, được tính vào bảng xếp hạng.' : ' Bạn vẫn chơi Đồng đội bình thường, nhưng bảng xếp hạng chỉ dành cho chế độ A (đủ đồng hồ và cân) với số liệu từ thiết bị.');
    viewSync(); gen(); paint(); paintSxp(); paintTkc(); closeSheet(); closeList(); root.classList.remove('on'); void root.offsetWidth; root.classList.add('on'); fitStage(); setTimeout(fitStage, 350); if (!window.KD_FILM) { cmpStart(); ssNext(); } if (real()) startReal();
    var cid = 'pig'; try { if (window.KDCompanion) cid = KDCompanion.current(); } catch (e) {}
    sfx('companion', cid);
    if (window.KD_LOCK) lockOn();
    try { if (sessionStorage.getItem('kd_arena_go')) { sessionStorage.removeItem('kd_arena_go'); if (!window.KD_LOCK && !window.KD_FILM) later(openArena, 700); } } catch (e) {}
    try { if (sessionStorage.getItem('kd_inbox_go') === 'mail') { sessionStorage.removeItem('kd_inbox_go'); if (!window.KD_LOCK && !window.KD_FILM) later(function () { var t = $('kdr-team'); if (t && !listOpen) t.click(); }, 700); } } catch (e) {}
  }
  /* Radar khóa (chưa đạt Vô Ngã hôm nay): nền vẫn là Radar thật, quét và có vài người mô phỏng; một bảng hologram chặn phía trên, chạm đâu cũng chỉ rung bảng, chỉ nút ✕ thoát được */
  function lockOn() {
    if (!document.getElementById('kdr-lock-css')) {
      var st = document.createElement('style'); st.id = 'kdr-lock-css';
      st.textContent = 'html.kd-lock .kdr-dock,html.kd-lock .kdr-vs,html.kd-lock .kdr-sxp,html.kd-lock #kdr-tkc,html.kd-lock .kdr-mytrust,html.kd-lock #kdr-dbg{pointer-events:none!important}' +
        'html.kd-lock .kdr-sxp,html.kd-lock #kdr-tkc,html.kd-lock .kdr-mytrust,html.kd-lock #kdr-dbg{display:none!important}' +
        'html.kd-lock .kdr-top{z-index:80!important}html.kd-lock .kdr-x{pointer-events:auto!important}' +
        '.kdr-lock{position:absolute;inset:0;z-index:70;display:flex;justify-content:center;align-items:flex-start;padding-top:max(84px,10%);-webkit-tap-highlight-color:transparent}' +
        '.kdr-lock img{width:min(80vw,350px);height:auto;display:block;pointer-events:none;filter:drop-shadow(0 12px 30px rgba(0,0,0,.45));animation:kdrLockIn .7s cubic-bezier(.2,.8,.25,1) both,kdrLockFloat 5s ease-in-out .7s infinite}' +
        '.kdr-lock.shake img{animation:kdrLockShake .36s ease}' +
        '@keyframes kdrLockIn{from{opacity:0;transform:translateY(14px) scale(.94)}to{opacity:1;transform:none}}' +
        '@keyframes kdrLockFloat{50%{transform:translateY(-5px)}}' +
        '@keyframes kdrLockShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-9px)}45%{transform:translateX(8px)}70%{transform:translateX(-4px)}}' +
        '@media (prefers-reduced-motion:reduce){.kdr-lock img{animation:none}}';
      document.head.appendChild(st);
    }
    if (root.querySelector('.kdr-lock')) return;
    var ov = document.createElement('div'); ov.className = 'kdr-lock'; ov.setAttribute('role', 'alert');
    ov.innerHTML = '<img alt="Tín hiệu bị chặn. Xong nhiệm vụ, nội tại kích hoạt, Radar tự mở." src="assets/ui/radar_block.webp" draggable="false">';
    ov.addEventListener('click', function () { sfx('tap'); ov.classList.remove('shake'); void ov.offsetWidth; ov.classList.add('shake'); });
    root.appendChild(ov);
  }
  function close() { if (!root) return; cmpStop(); ssStop(); autoStop(); hapStop(); resStop(); clearTimers(); closeSheet(); closeList(); closeRank(); closeGrp(); root.classList.remove('on'); sfx('tap'); if (window.KD_RADAR_PAGE) setTimeout(function () { window.location.href = 'tram_dieu_phoi.html'; }, 120); }

  /* gửi ngay hồ sơ chia sẻ mới lên máy chủ (một lần quét lặng, chỉ khi Radar đang mở) */
  /* nút con nhộng "Giới tính": mặc định TẮT. Bật thì hỏi đồng ý, rồi giới tính (nam/nữ) đi cùng vị trí làm tròn lên máy chủ, người quanh bạn thấy cạnh avatar; máy chủ chỉ giữ tối đa 5 phút. Dưới 18 tuổi hoặc chưa có giới tính thì không bật được. */
  var K_SX = 'kd_share_sex';
  function sexOn() { try { return localStorage.getItem(K_SX) === '1'; } catch (e) { return false; } }
  function paintSxp() {
    var b = $('kdr-sxp'); if (!b) return; var on = sexOn();
    b.className = 'kdr-sxp' + (on ? ' on' : ''); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? 'Chia sẻ giới tính, đang bật' : 'Chia sẻ giới tính, đang tắt');
    b.innerHTML = '<svg viewBox="0 0 34 22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="5"/><path d="M9 13v7M6 17h6"/><circle cx="24" cy="14" r="5"/><path d="M27.6 10.4L31 7M26 7h5v5"/></svg>';
  }
  /* nút "Tủ Tri kỷ" ngoài Radar: thẻ nghiêng ánh ngũ sắc, 6 nhân vật hiếm đổi ngẫu nhiên, chấm hồng = số quà đang chờ nhận */
  var tkcT = 0;
  function paintTkc() {
    var b = $('kdr-tkc'); if (!b) return;
    var ch = (window.KDTriKy && KDTriKy.chars) || [];
    if (!ch.length) { b.style.display = 'none'; return; }
    b.style.display = '';
    var have = 0, rd = 0;
    try { ((window.KD && KD.data && KD.data.owned_items) || []).forEach(function (x) { if (/^tk_(0[1-9]|[12][0-9]|3[0-6])$/.test(x)) have++; }); } catch (e) {}
    try { ((SOC && SOC.friends) || []).forEach(function (f) { if (f.ready > 0) rd++; }); } catch (e) {}
    var cur = Math.floor(Math.random() * ch.length);
    function src(c) { return 'assets/tk/c_' + c.key + '_o.webp'; }
    b.innerHTML = '<span class="cd"><span class="in"><img class="on" alt="" draggable="false" src="' + src(ch[cur]) + '"><img alt="" draggable="false"><span class="rb">' + have + '/36</span></span></span>' + (rd ? '<i class="nw">' + rd + '</i>' : '') + '<span class="lb">Tín vật Tri kỷ</span>';
    var im = b.querySelectorAll('.in img'), f = 0;
    clearInterval(tkcT);
    tkcT = setInterval(function () {
      if (!root || !root.classList.contains('on') || document.hidden) return;
      var n; do { n = Math.floor(Math.random() * ch.length); } while (n === cur && ch.length > 1);
      cur = n; im[1 - f].src = src(ch[n]); im[1 - f].classList.add('on'); im[f].classList.remove('on'); f = 1 - f;
    }, 5000);
  }
  function setSex(on) { try { if (on) localStorage.setItem(K_SX, '1'); else localStorage.removeItem(K_SX); } catch (e) {} paintSxp(); pushLook(); }
  function sxpClick() {
    sfx('tap');
    var turnOff = sexOn();
    if (!turnOff) {
      var okAge = false; try { okAge = !!(window.KDTramShop && KDTramShop.isMinor && !KDTramShop.isMinor()); } catch (e) {}
      if (!okAge) { toast('Chỉ bạn đủ 18 tuổi mới chia sẻ được giới tính'); return; }
      if (!me().sex) { toast('Hồ sơ của bạn chưa có giới tính'); return; }
    }
    var ov = document.createElement('div'); ov.className = 'kdr-ask'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Chia sẻ giới tính');
    ov.style.cssText = 'position:absolute;inset:0;z-index:60;background:rgba(5,4,20,.78);display:grid;place-items:center;padding:20px;font-family:"Be Vietnam Pro",system-ui,sans-serif';
    var ttl = turnOff ? 'Tắt chia sẻ giới tính?' : 'Chia sẻ giới tính?';
    var txt = turnOff ? 'Người quanh bạn sẽ không còn thấy giới tính của bạn. Bật lại bất cứ lúc nào.' : 'Người quanh bạn thấy giới tính cạnh avatar. Tự xóa sau 5 phút không hoạt động. Tắt bất cứ lúc nào.';
    ov.innerHTML = '<div style="width:100%;max-width:340px;background:#1a1450;color:#fff;border:1px solid rgba(150,240,255,.5);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px"><b style="font-size:16px;font-weight:800">' + ttl + '</b>' +
      '<p style="margin:0;font-size:13.5px;line-height:1.5;color:#d7d0ff">' + txt + '</p>' +
      '<div style="display:flex;gap:8px"><button type="button" class="no" style="flex:1;min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:700 14px \'Be Vietnam Pro\',system-ui,sans-serif;cursor:pointer">' + (turnOff ? 'Giữ nguyên' : 'Không') + '</button><button type="button" class="ok" style="flex:1;min-height:44px;border-radius:12px;border:0;background:linear-gradient(90deg,#ff9a00,#ffd000);color:#2a1600;font:800 14px \'Be Vietnam Pro\',system-ui,sans-serif;cursor:pointer">' + (turnOff ? 'Tắt' : 'Đồng ý') + '</button></div></div>';
    root.appendChild(ov);
    ov.querySelector('.no').onclick = function () { sfx('tap'); ov.remove(); };
    ov.querySelector('.ok').onclick = function () { sfx('tap'); ov.remove(); setSex(!turnOff); toast(turnOff ? 'Đã tắt chia sẻ giới tính' : 'Đã bật chia sẻ giới tính'); };
  }
  function pushLook() { try { if (root && root.classList.contains('on') && real()) { scanning = false; realScan(true); } } catch (e) {} }
  window.KDRadar = { open: open, close: close, demo: DEMO, mountStation: mountStation, pushLook: pushLook };
  window.KDRadarCtx = { root: function () { return root; }, isMember: myVip, ageOk: age16, freeNotice: freeNotice, canGreet: canGreet, memberGate: memberGate, api: api, toast: toast, sfx: sfx, socLoad: socLoad, SOC: SOC, GR: GR, packLines: packLines, replyKeys: replyKeys, keyText: keyText, me: me, teamBadge: teamBadge };
})();
