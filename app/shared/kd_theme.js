/* K-DRIVE: bảng màu giao diện theo THẾ GIỚI của bạn đồng hành đang dùng (Trạm điều phối).
   Mỗi thế giới có một bộ màu riêng cho: Quả cầu AI, hai thẻ não bộ (hologram), chip nhiệm vụ, vòng avatar, thanh thành viên,
   các nút tròn, và đổi sắc cho biểu tượng đá (đồng hồ, cân, radar, thẻ). Nhân Giới (mặc định) giữ nguyên giao diện gốc.
   Cách hoạt động: đọc thuộc tính data-world trên <html> (kd_scene.js đặt), gắn data-kw và các biến --kw-*; CSS dưới đây chỉ dùng biến.
   Muốn đổi màu một thế giới: sửa đúng một dòng trong PAL. a = màu chính, b = màu đậm, hue = độ xoay màu cho biểu tượng đá. */
(function () {
  var PAL = {
    boo:         { a: '#E8559A', b: '#7A1F57', hue: 70, shape: 'glass' },
    kairos:      { a: '#2F8FE0', b: '#12336B', hue: -70, shape: 'chamfer' },
    lumina:      { a: '#B04FD8', b: '#3E1A6E', hue: 25, shape: 'cloud' },
    aether:      { a: '#2FB5B0', b: '#0F3F5E', hue: -115, shape: 'cloud' },
    cat_mecha:   { a: '#FF4FA0', b: '#1B2766', hue: 95, shape: 'chamfer' },
    fox_quantum: { a: '#6C7CFF', b: '#25217A', hue: -35, shape: 'glass' },
    lion_zen:    { a: '#3F9D78', b: '#17463A', hue: -150, shape: 'cloud' },
    dragon_gold: { a: '#E0A21A', b: '#7A1C1C', hue: 150, shape: 'frame' },
    kuro:        { a: '#D69E2E', b: '#1A202C', hue: 150, shape: 'frame' },
    hac_long: { a: '#FFD36B', b: '#0A1030', hue: 200, shape: 'glass' }
  };
  /* ảnh phông thế giới dùng làm đầu thẻ Cửa hàng và Tủ đồ */
  var BASE = (function () { try { var sc = document.currentScript && document.currentScript.src; if (sc) return sc.replace(/shared\/kd_theme\.js.*$/, 'assets/bg/'); } catch (e) {} return 'assets/bg/'; })();
  function period() { var d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h >= 5 && h < 10 ? 'sang' : h >= 10 && h < 15 ? 'trua' : h >= 15 && h < 18.5 ? 'chieu' : 'toi'; }
  var root = document.documentElement, st = root.style, saved = null, shown = '';
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mix(c, f) { return c.map(function (v) { return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f); }); }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  var VARS = ['--kw-acc', '--kw-accd', '--kw-chipv', '--kw-linev', '--kw-ovl', '--kw-ovd', '--kw-sceneimg', '--kw-on', '--kw-bgimg', '--kw-t1', '--kw-t2', '--kw-ink', '--kw-orbimg', '--kw-r1', '--kw-r2', '--kw-r3', '--kw-sw', '--kw-c1', '--kw-c2', '--kw-c3', '--kw-cg', '--kw-f1', '--kw-f2', '--kw-soft', '--kw-line', '--kw-chip', '--kw-ring', '--kw-sh', '--kw-hue', '--s0a', '--s0b', '--s0c', '--s0d', '--s0t', '--s0g'];
  function clear() {
    root.removeAttribute('data-kw'); root.removeAttribute('data-kwshape');
    VARS.forEach(function (v) { st.removeProperty(v); });
    if (saved) Object.keys(saved).forEach(function (k) { if (saved[k]) st.setProperty(k, saved[k]); });
  }
  /* trang không có cảnh thế giới (Radar): lấy từ bạn đồng hành đang dùng, theo cùng quy tắc với kd_scene */
  var M2W = { pig: 'boo', kairos: 'kairos', lumina: 'lumina', aether: 'aether', cat_mecha: 'cat_mecha', fox_quantum: 'fox_quantum', lion_zen: 'lion_zen', dragon_gold: 'dragon_gold', kuro: 'kuro', hac_long: 'hac_long', tam_long: 'hac_long', thu_ho: 'hac_long', long_vuong: 'hac_long', bach_long: 'hac_long' };
function godForm() { try { var d = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'), m = localStorage.getItem('kdrive_companion_pick') || localStorage.getItem('kdrive_companion') || (d && d.active_mascot); return /^(tam_long|thu_ho|long_vuong|bach_long)$/.test(m) ? m : ''; } catch (e) { return ''; } }
  function dragonPick() { return godForm() !== ''; }
  function godFile(sc, pr) { var f = godForm(); return f && f !== 'bach_long' ? 'than_' + f + '_' + (sc || 'phong') + '_' + (pr || 'toi') + '.svg' : 'than_linh_main.svg'; }
  function godFixed() { var f = godForm(); return f !== '' && f !== 'bach_long'; }
  var GC = { tam_long: '#4aa3ff', thu_ho: '#d05cff', long_vuong: '#ffd54a' };
  function fromUser() {
    try { var d = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'); if (d && dragonPick() && !(d.equipped && d.equipped.wd_off === 1)) return 'hac_long'; if (d && !(d.equipped && d.equipped.wd_off === 1)) { var am = localStorage.getItem('kdrive_companion_pick') || localStorage.getItem('kdrive_companion') || d.active_mascot; return M2W[am] || 'boo'; } } catch (e) {}
    return 'boo';
  }
  function apply() {
    var w = root.getAttribute('data-world') || root.getAttribute('data-kd-world') || fromUser();
    var gk = ''; try { var _gk = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'); if (_gk && dragonPick() && !(_gk.equipped && _gk.equipped.wd_off === 1)) gk = '|' + godForm(); } catch (e) {}
    if ((w + gk) === shown) return; shown = w + gk;
    if (!saved) { saved = {}; ['--s0a', '--s0b', '--s0c', '--s0d', '--s0t', '--s0g'].forEach(function (k) { saved[k] = st.getPropertyValue(k); }); }
    try { var _gd = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'); if (_gd && dragonPick() && !(_gd.equipped && _gd.equipped.wd_off === 1)) { root.setAttribute('data-god', '1'); root.setAttribute('data-gform', godForm()); st.setProperty('--gc', GC[godForm()] || '#F3E5AB'); } else { root.removeAttribute('data-god'); root.removeAttribute('data-gform'); } } catch (e) {}
    var p = PAL[w]; var _gp = { tam_long: { a: '#6FB6FF', b: '#0A2A55', hue: 210, shape: 'glass' }, thu_ho: { a: '#d05cff', b: '#2A1450', hue: 285, shape: 'glass' }, long_vuong: { a: '#FFD36B', b: '#3b1d0b', hue: 42, shape: 'glass' } }[godForm()]; if (_gp) p = _gp;
    clear();
    if (!p) return;
    var A = rgb(p.a), B = rgb(p.b);
    st.setProperty('--kw-f1', rgba(mix(B, .18), .84));
    st.setProperty('--kw-f2', rgba(B, .8));
    st.setProperty('--kw-soft', rgba(mix(A, .82), .6));
    st.setProperty('--kw-line', rgba(mix(A, .35), .85));
    st.setProperty('--kw-chip', rgba(B, .66));
    st.setProperty('--kw-ring', rgba(mix(A, .4), 1));
    st.setProperty('--kw-sh', rgba(B, .36));
    st.setProperty('--kw-hue', p.hue + 'deg');
    /* Quả cầu mặc định (Vảy Mặc Định) lấy màu của thế giới thay vì màu nhân vật */
    st.setProperty('--s0a', rgba(mix(A, .82), 1)); st.setProperty('--s0b', rgba(mix(A, .5), 1));
    st.setProperty('--s0c', rgba(mix(A, .1), 1)); st.setProperty('--s0d', rgba(mix(A, -.42), 1));
    st.setProperty('--s0t', rgba(mix(A, -.78), 1)); st.setProperty('--s0g', rgba(A, .55));
    if (w === 'hac_long') { st.setProperty('--s0a', '#2b0f4f'); st.setProperty('--s0b', '#12062a'); st.setProperty('--s0c', '#050010'); st.setProperty('--s0d', '#000000'); st.setProperty('--s0t', '#f3e8ff'); st.setProperty('--s0g', 'rgba(168,85,247,.75)'); }
    st.setProperty('--kw-r1', rgba(mix(B, .12), 1)); st.setProperty('--kw-r2', rgba(mix(B, -.25), 1)); st.setProperty('--kw-r3', rgba(mix(B, -.78), 1));
    st.setProperty('--kw-sw', 'conic-gradient(from 0deg,' + rgba(A, 0) + ' 0deg,' + rgba(A, 0) + ' 250deg,' + rgba(A, .14) + ' 310deg,' + rgba(mix(A, .4), .5) + ' 359deg,rgba(255,255,255,0) 360deg)');
    st.setProperty('--kw-c1', rgba(mix(A, .9), 1)); st.setProperty('--kw-c2', rgba(mix(A, .4), 1)); st.setProperty('--kw-c3', rgba(A, 1)); st.setProperty('--kw-cg', rgba(A, .55));
    try { var oi = window.KDWorldArt && KDWorldArt.orb(_gp ? godForm() : w); if (oi) st.setProperty('--kw-orbimg', 'url("data:image/svg+xml;utf8,' + encodeURIComponent(oi) + '")'); } catch (e) {}
    st.setProperty('--kw-t1', rgba(mix(A, .93), 1)); st.setProperty('--kw-t2', rgba(mix(A, .84), 1)); st.setProperty('--kw-ink', rgba(mix(B, -.35), 1));
    st.setProperty('--kw-on', (0.299 * A[0] + 0.587 * A[1] + 0.114 * A[2]) > 170 ? '#2a1d05' : '#fff');
    st.setProperty('--kw-acc', rgba(A, 1)); st.setProperty('--kw-accd', rgba(mix(A, -.28), 1)); st.setProperty('--kw-chipv', rgba(A, .16)); st.setProperty('--kw-linev', rgba(A, .34));
    st.setProperty('--kw-ovl', 'linear-gradient(' + rgba(mix(A, .92), .5) + ',' + rgba(mix(A, .86), .72) + ')'); st.setProperty('--kw-ovd', 'linear-gradient(rgba(10,8,30,.5),rgba(10,8,30,.7))');
    try { st.setProperty('--kw-sceneimg', 'url("' + BASE + (/Test(%20| )nhanh/i.test(location.pathname) ? 'park_' : 'room_') + w + '_' + period() + '.svg")'); } catch (e) {}
    try { var _g = false; try { var _d = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'); _g = !!(_d && dragonPick() && !(_d.equipped && _d.equipped.wd_off === 1)); } catch (e) {} st.setProperty('--kw-bgimg', 'url("' + BASE + (_g ? godFile('phong', period()).replace('.svg', '') : 'world_' + w + '_' + period()) + '.svg")'); if (_g) st.setProperty('--kw-sceneimg', 'url("' + BASE + godFile('tram', period()) + '")'); } catch (e) {}
    try { var _h = JSON.parse(localStorage.getItem('kdrive_user_data') || '{}'); if (_h.hl_src === 'dien') root.setAttribute('data-hlsrc', 'dien'); else root.removeAttribute('data-hlsrc'); } catch (e) {}
    try { var _t = (window.kdCharTier ? window.kdCharTier('hac_long') : ''); if (_t === 'quant' || _t === 'gold' || _t === 'plat' || _t === 'basic') root.setAttribute('data-hla', _t); else root.removeAttribute('data-hla'); } catch (e) {}   /* hạng theo chế độ đang chơi (không chốt) */
    root.setAttribute('data-kw', w); root.setAttribute('data-kwshape', p.shape || 'glass');
  }

  var SHOPCSS =
    /* nền mờ phía sau cửa sổ: phông thế giới phủ màu đậm */
    'html[data-kw] #kdrive-shop-modal,html[data-kw] .kdc-ov{background:linear-gradient(rgba(10,8,30,.3),rgba(10,8,30,.62)),var(--kw-bgimg) center/cover no-repeat!important}' +
    /* thẻ chính: đầu thẻ là ảnh thế giới, mờ dần về màu nền pastel của thế giới */
    'html[data-kw] .shop,html[data-kw] .kdc-box{background:linear-gradient(180deg,rgba(255,255,255,0) 0,rgba(255,255,255,0) 90px,var(--kw-t1) 330px),var(--kw-bgimg) center top/100% 360px no-repeat,var(--kw-t1)!important;color:var(--kw-ink)!important;border:2px solid var(--kw-line)!important;box-shadow:0 18px 50px var(--kw-sh),inset 0 1px 0 rgba(255,255,255,.7)!important}' +
    'html[data-kw] .shop-h,html[data-kw] .kdc-h{background:linear-gradient(90deg,var(--kw-f1),var(--kw-f2));color:#fff!important;border-radius:16px;padding:8px 12px;text-shadow:0 1px 6px rgba(0,0,0,.45);box-shadow:0 6px 16px var(--kw-sh)}' +
    'html[data-kw] .kdc-h{margin:0 40px 6px 0}' +
    'html[data-kw] .shop-t{color:#fff}' +
    'html[data-kw] .shop-chips .coin.vn{background:rgba(255,255,255,.78);border-color:var(--kw-ring);color:var(--kw-ink)}' +
    'html[data-kw] .shop-note,html[data-kw] .kdc-say{background:rgba(255,255,255,.82)!important;border:1.5px solid var(--kw-line)!important;color:var(--kw-ink)!important}' +
    'html[data-kw] .stab,html[data-kw] .kdc-tab{background:rgba(255,255,255,.7);color:var(--kw-ink);border:1.5px solid var(--kw-line)}' +
    'html[data-kw] .stab.on,html[data-kw] .kdc-tab.on{background:var(--kw-c3)!important;color:var(--kw-on)!important;border-color:var(--kw-c3);box-shadow:0 4px 12px var(--kw-sh)}' +
    'html[data-kw] .shop-item,html[data-kw] .kdc-row{background:rgba(255,255,255,.78)!important;border:1.5px solid var(--kw-line)!important;box-shadow:0 4px 12px var(--kw-sh)}' +
    'html[data-kw] .shop-item.using,html[data-kw] .kdc-row.using{border-color:var(--kw-c3)!important;background:linear-gradient(90deg,var(--kw-t2),rgba(255,255,255,.85))!important}' +
    'html[data-kw] .shop-sec,html[data-kw] .kdc-sec{color:var(--kw-ink);opacity:.85}' +
    'html[data-kw] .buy:not(.price):not(.owned){background:var(--kw-c3);color:var(--kw-on)}' +
    'html[data-kw] .btn.pri{background:linear-gradient(90deg,var(--kw-f1),var(--kw-c3))!important;color:var(--kw-on)!important;border:0!important;box-shadow:0 6px 16px var(--kw-sh)}' +
    'html[data-kw] .btn.sec{background:rgba(255,255,255,.8)!important;border:2px solid var(--kw-ring)!important;color:var(--kw-ink)!important}' +
    'html[data-kw] .buy.owned{border-color:var(--kw-ring);color:var(--kw-ink)}' +
    'html[data-kw] .pv-bg,html[data-kw] .pv-pig,html[data-kw] .pv-ic,html[data-kw] .kdc-pv{background:var(--kw-t2)!important;border:1.5px solid var(--kw-line)}' +
    'html[data-kw] .kdc-b:not(.alt):not([disabled]){background:var(--kw-c3);color:var(--kw-on)}' +
    'html[data-kw] .kdc-b.alt,html[data-kw] .kdc-b[disabled]{background:rgba(255,255,255,.75);color:var(--kw-ink);border:1.5px solid var(--kw-line)}' +
    'html[data-kw] .kdc-note{background:rgba(255,255,255,.78);border:1.5px solid var(--kw-line);border-radius:14px;padding:8px 10px;color:var(--kw-ink)}' +
    'html[data-kw] .kdc-x{background:rgba(255,255,255,.75);color:var(--kw-ink)}' +
    /* khu nhân vật trong Tủ đồ: đứng giữa cảnh thế giới */
    'html[data-kw] .kdc-stage{background:linear-gradient(rgba(255,255,255,0),rgba(0,0,0,.18)),var(--kw-bgimg) center 78%/cover no-repeat;border-radius:20px;padding:12px 10px;border:2px solid var(--kw-line);box-shadow:inset 0 0 30px rgba(0,0,0,.25)}' +
    'html[data-kw] .kdc-av{border-color:var(--kw-ring);background:var(--kw-soft)}' +
    'html[data-kw] .dr-hero,html[data-kw] .dr-box{border:1.5px solid var(--kw-ring)}' +
    /* hình dạng thẻ theo thế giới */
    'html[data-kwshape="chamfer"] .shop-item,html[data-kwshape="chamfer"] .kdc-row{border-radius:4px!important;clip-path:polygon(0 10px,10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%)}' +
    'html[data-kwshape="chamfer"] .shop,html[data-kwshape="chamfer"] .kdc-box{border-radius:10px!important}' +
    'html[data-kwshape="cloud"] .shop-item,html[data-kwshape="cloud"] .kdc-row{border-radius:28px!important}' +
    'html[data-kwshape="frame"] .shop-item,html[data-kwshape="frame"] .kdc-row{border-radius:6px!important;border:3px double var(--kw-line)!important}' +
    'html[data-kwshape="frame"] .shop,html[data-kwshape="frame"] .kdc-box{border:4px double var(--kw-ring)!important}' +
    'html[data-kwshape="glass"] .shop-item,html[data-kwshape="glass"] .kdc-row{background:rgba(255,255,255,.55)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}';

  /* màn Test nhanh: dùng chung biến màu theo buổi (data-tod) của các trang đo; đổi họ màu nhấn sang màu thế giới và để cảnh thế giới lộ sau lớp phủ */
  var TESTCSS =
    'html[data-kw][data-tod]{--accent:var(--kw-acc);--accent-d:var(--kw-accd);--accent-ink:var(--kw-on);--chip:var(--kw-chipv);--line:var(--kw-linev)}' +
    'html[data-kw][data-tod] #countdown-overlay{background:var(--kw-ovl),var(--kw-sceneimg) center bottom/cover no-repeat!important}' +
    'html[data-kw][data-tod="toi"] #countdown-overlay{background:var(--kw-ovd),var(--kw-sceneimg) center bottom/cover no-repeat!important}' +
    'html[data-kw] .tutorial-card,html[data-kw] .summary-card,html[data-kw] .burst-panel-card,html[data-kw] .notice-card,html[data-kw] .limit-card{border:2px solid var(--kw-ring)!important;box-shadow:0 12px 30px var(--kw-sh)!important}' +
    'html[data-kw="hac_long"][data-tod] #countdown-overlay{background:var(--kw-ovd),var(--kw-sceneimg) center bottom/cover no-repeat!important}' +
    'html[data-kw="hac_long"] .countdown-header-lbl{color:#fff!important}' +
    'html[data-kw] header.head,html[data-kw] .retest-head{background:rgba(255,255,255,.72);border:1.5px solid var(--kw-line);border-radius:18px;padding:8px 12px!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:var(--kw-ink)!important}' +
    'html[data-kw] header.head h1,html[data-kw] header.head p{color:var(--kw-ink)!important;text-shadow:none!important}' +
    'html[data-kw] .countdown-progress{stroke:var(--kw-acc)!important}' +
    'html[data-kw] .countdown-header-lbl{color:var(--kw-ink)!important}' +
    'html[data-kw][data-tod="toi"] .countdown-header-lbl{color:#fff!important}' +
    'html[data-kwshape="chamfer"] .tutorial-card,html[data-kwshape="chamfer"] .summary-card,html[data-kwshape="chamfer"] .burst-panel-card{border-radius:8px!important;clip-path:polygon(0 16px,16px 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%)}' +
    'html[data-kwshape="frame"] .tutorial-card,html[data-kwshape="frame"] .summary-card,html[data-kwshape="frame"] .burst-panel-card{border:4px double var(--kw-ring)!important;border-radius:8px!important}' +
    'html[data-kwshape="cloud"] .tutorial-card,html[data-kwshape="cloud"] .summary-card,html[data-kwshape="cloud"] .burst-panel-card{border-radius:40px!important}' +
    'html[data-kwshape="glass"] .tutorial-card,html[data-kwshape="glass"] .summary-card,html[data-kwshape="glass"] .burst-panel-card{background:rgba(255,255,255,.6)!important;-webkit-backdrop-filter:blur(10px)!important;backdrop-filter:blur(10px)!important}';

  /* Trang Bạn đồng hành: tấm bảng chăm sóc, nút công cụ, bong bóng, nút chơi, ô đồ uống theo màu thế giới */
  var BDCSS =
    'html[data-kw] .bd-plate{background:rgba(255,255,255,.74);border:1.5px solid var(--kw-line);border-radius:18px;padding:6px 16px;width:fit-content;max-width:100%;margin:0 auto 6px;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +
    'html[data-kw] .bd-plate h1{color:var(--kw-ink)!important}' +
    'html[data-kw] .bd-mood{background:var(--kw-chipv);color:var(--kw-ink)}' +
    'html[data-kw] .bd-top .btn-text-back{background:rgba(255,255,255,.74);border:1.5px solid var(--kw-line);border-radius:999px;padding:7px 14px;color:var(--kw-ink)}' +
    'html[data-kw] .bd-coin{background:rgba(255,255,255,.8);border:1.5px solid var(--kw-line);color:var(--kw-ink)}' +
    'html[data-kw] .bd-say.comp-bubble{background:rgba(255,255,255,.88)!important;border:1.5px solid var(--kw-line)!important;color:var(--kw-ink)!important}' +
    'html[data-kw] .bd-tools button{background:rgba(255,255,255,.78);border:1.5px solid var(--kw-ring);color:var(--kw-ink);box-shadow:0 4px 12px var(--kw-sh)}' +
    'html[data-kw] .bd-body{background:linear-gradient(180deg,var(--kw-t2),var(--kw-t1) 140px)!important;border-top:2px solid var(--kw-ring);box-shadow:0 -12px 34px var(--kw-sh)!important}' +
    'html[data-kw] .bd-sec h2{color:var(--kw-ink)!important}' +
    'html[data-kw] .bd-sec h2 small{color:var(--kw-ink)}' +
    'html[data-kw] .bd-play:not(.locked):not(.ask){background:linear-gradient(160deg,var(--kw-c3),var(--kw-accd))!important;color:var(--kw-on)!important;box-shadow:0 8px 18px var(--kw-sh)}' +
    'html[data-kw] .bd-play:not(.locked):not(.ask) svg{color:var(--kw-on)!important}' +
    'html[data-kw] .bd-play:not(.locked):not(.ask) span{color:var(--kw-on)!important;opacity:.85}' +
    'html[data-kw] .bd-play.locked{background:rgba(255,255,255,.6)!important;border:1.5px dashed var(--kw-ring)!important;color:var(--kw-ink)!important}' +
    'html[data-kw] .bd-play.locked svg{color:var(--kw-acc)!important}' +
    'html[data-kw] .care-drink{background:rgba(255,255,255,.82)!important;border:1.5px solid var(--kw-line)!important;color:var(--kw-ink)!important;box-shadow:0 4px 12px var(--kw-sh)}' +
    'html[data-kw] .bd-switch{background:rgba(255,255,255,.82);border-color:var(--kw-line);color:var(--kw-ink)}' +
    'html[data-kw] .bd-foot,html[data-kw] .bd-flow{color:var(--kw-ink)!important}' +
    'html[data-kwshape="chamfer"] .bd-tools button,html[data-kwshape="chamfer"] .bd-play,html[data-kwshape="chamfer"] .care-drink{border-radius:4px!important;clip-path:polygon(0 10px,10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%)}' +
    'html[data-kwshape="cloud"] .bd-tools button,html[data-kwshape="cloud"] .bd-play,html[data-kwshape="cloud"] .care-drink{border-radius:26px!important}' +
    'html[data-kwshape="frame"] .bd-tools button,html[data-kwshape="frame"] .bd-play,html[data-kwshape="frame"] .care-drink{border-radius:6px!important}' +
    'html[data-kwshape="glass"] .care-drink,html[data-kwshape="glass"] .bd-tools button{-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}';

  /* Hắc Long Thần: quả cầu Hố Đen Hư Không (Trạm) và tâm Hố Đen Lượng Tử (Radar) */
  var HLCSS =
    '@property --hla{syntax:"<angle>";inherits:false;initial-value:0deg}@keyframes hlSpinB{to{--hla:360deg}}@keyframes hlBorderGlow{0%,100%{filter:drop-shadow(0 0 5px rgba(168,85,247,.7))}50%{filter:drop-shadow(0 0 13px rgba(6,182,212,.95))}}'+
'html[data-kw="hac_long"][data-kw] .hub-lower-station{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border:2.5px solid transparent!important;border-radius:30px!important;background:linear-gradient(160deg,rgba(18,7,40,.82),rgba(4,1,12,.88)) padding-box,conic-gradient(from var(--hla),#A855F7,#06B6D4,#ffd36b,#06B6D4,#A855F7,#7c3aed,#A855F7) border-box!important;box-shadow:0 0 26px rgba(168,85,247,.5),0 0 60px rgba(6,182,212,.18),inset 0 0 24px rgba(124,58,237,.3)!important;}'+
'html[data-kw="hac_long"][data-kw] .hub-lower-station::before{left:30px;right:30px;background:linear-gradient(90deg,transparent,#e9d5ff,#06B6D4,#e9d5ff,transparent)!important;height:2px;filter:blur(.4px)}'+
'html[data-kw="hac_long"][data-kw] .module-card:not(.zz){backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border:2px solid transparent!important;border-radius:20px!important;position:relative;background:linear-gradient(135deg,rgba(40,16,78,.85),rgba(10,4,26,.92)) padding-box,conic-gradient(from var(--hla),#7c3aed,#06B6D4,#A855F7,#ffd36b,#A855F7,#7c3aed) border-box!important;background-origin:border-box!important;box-shadow:0 0 16px rgba(168,85,247,.45),inset 0 0 16px rgba(124,58,237,.28)!important}'+
'html[data-kw="hac_long"][data-kw] .module-card:not(.zz).featured{background:linear-gradient(135deg,rgba(76,29,149,.9),rgba(14,6,36,.94) 70%) padding-box,conic-gradient(from var(--hla),#ffd36b,#A855F7,#06B6D4,#fff,#06B6D4,#A855F7,#ffd36b) border-box!important;background-origin:border-box!important;box-shadow:0 0 24px rgba(168,85,247,.7),0 0 46px rgba(6,182,212,.3),inset 0 0 20px rgba(168,85,247,.4)!important}'+
'html[data-kw="hac_long"][data-kw] .module-card:not(.zz) .mod-title{color:#f6edff!important;text-shadow:0 0 10px rgba(168,85,247,.8)}html[data-kw="hac_long"][data-kw] .module-card .mod-sub{color:#cdbcf0!important}html[data-kw="hac_long"][data-kw] .module-card .mod-chevron{color:#06B6D4!important;text-shadow:0 0 8px #06B6D4}'+
'@media(prefers-reduced-motion:reduce){html[data-kw="hac_long"] .hub-lower-station,html[data-kw="hac_long"] .module-card{animation:none!important}}'+
   
    'html[data-hla="quant"][data-kw="hac_long"] .comp-avatar::before{background:repeating-conic-gradient(from 0deg,#f5c542 0 6deg,#fff7d1 6deg 7.5deg,transparent 7.5deg 22deg)!important}html[data-hla="quant"][data-kw="hac_long"] .comp-avatar::after{background:repeating-conic-gradient(from 10deg,#A855F7 0 6deg,#ffe08a 6deg 8deg,transparent 8deg 24deg)!important}'+'html[data-hla="plat"][data-kw="hac_long"] .comp-avatar::before{background:repeating-conic-gradient(from 0deg,#e8eefc 0 6deg,#fff 6deg 7.5deg,transparent 7.5deg 22deg)!important}html[data-hla="plat"][data-kw="hac_long"] .comp-avatar::after{background:repeating-conic-gradient(from 10deg,#b9c8ff 0 6deg,#fff 6deg 8deg,transparent 8deg 24deg)!important}'+
    'html[data-kw="hac_long"] .comp-side{position:relative}'+'html[data-kw="hac_long"] .comp-avatar{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;will-change:transform;overflow:visible!important;isolation:isolate;border-color:#e9d5ff!important}'+'html[data-kw="hac_long"] .comp-avatar::before,html[data-kw="hac_long"] .comp-avatar::after{content:"";position:absolute;border-radius:50%;z-index:-1;pointer-events:none}'+'html[data-kw="hac_long"] .comp-avatar::before{inset:-30px;background:repeating-conic-gradient(from 0deg,#A855F7 0 6deg,rgba(255,255,255,.95) 6deg 7.5deg,transparent 7.5deg 22deg);-webkit-mask:radial-gradient(circle,transparent 44%,#000 53%,rgba(0,0,0,.35) 70%,transparent 96%);mask:radial-gradient(circle,transparent 44%,#000 53%,rgba(0,0,0,.35) 70%,transparent 96%);animation:kdrFlSpin 7s linear infinite,kdrFlick .32s ease-in-out infinite alternate}'+'html[data-kw="hac_long"] .comp-avatar::after{inset:-26px;background:repeating-conic-gradient(from 10deg,#06B6D4 0 6deg,#ffe08a 6deg 8deg,transparent 8deg 24deg);-webkit-mask:radial-gradient(circle,transparent 46%,#000 55%,rgba(0,0,0,.3) 68%,transparent 94%);mask:radial-gradient(circle,transparent 46%,#000 55%,rgba(0,0,0,.3) 68%,transparent 94%);animation:kdrFlSpin 4.5s linear infinite reverse,kdrFlick .4s ease-in-out infinite alternate-reverse}'+'html[data-kw="hac_long"] .comp-avatar.poke{animation:hlDash .7s cubic-bezier(.3,1.4,.5,1)}'+'@keyframes hlFly{0%,100%{transform:translate(0,0) rotate(-2deg)}25%{transform:translate(5px,-9px) rotate(2deg)}50%{transform:translate(0,-14px) rotate(-1deg)}75%{transform:translate(-5px,-7px) rotate(2deg)}}@keyframes hlDash{0%{transform:translate(0,0)}35%{transform:translate(-26px,-30px) rotate(-14deg) scale(1.12)}100%{transform:translate(0,0)}}@keyframes kdrFlSpin{to{transform:rotate(360deg)}}@keyframes kdrFlick{from{scale:.88;opacity:.8}to{scale:1.12;opacity:1}}@keyframes kdrFlGlow{0%,100%{opacity:.6}50%{opacity:1}}@media(prefers-reduced-motion:reduce){html[data-kw="hac_long"] .comp-avatar,html[data-kw="hac_long"] .comp-avatar::before,html[data-kw="hac_long"] .comp-avatar::after{animation:none!important}}'+
   
    'html[data-kw="hac_long"] .sync-orb:not(.kdo),html[data-kw="hac_long"] .sync-orb.kdo-scale0{background:var(--kw-orbimg,none) center/cover no-repeat,#000!important;border-color:#A855F7!important;box-shadow:0 0 34px 5px rgba(168,85,247,.7),0 0 84px 16px rgba(6,182,212,.22),inset 0 0 34px rgba(168,85,247,.55)!important}' +
    'html[data-kw="hac_long"] .sync-orb.connected:not(.kdo){border-color:#06B6D4!important}' +
    'html[data-kw="hac_long"] .sync-orb:not(.kdo) .orb-title,html[data-kw="hac_long"] .sync-orb.kdo-scale0 .orb-title{color:#f3e8ff!important;text-shadow:0 0 10px rgba(168,85,247,.9)}' +
    'html[data-kw="hac_long"] .sync-orb:not(.kdo) .orb-sub,html[data-kw="hac_long"] .sync-orb.kdo-scale0 .orb-sub{color:#d8b4fe!important}' +
    /* mọi bạn đồng hành (kể cả Hắc Long Thần và thần linh) dùng chung một nhịp nhấp nhô: satFloat ở .comp-side (Trạm), bdBob ở .bd-char (Phòng riêng) */
    /* ===== Thế Giới Thần Linh: giữ cấu trúc Hắc Long Thần, đổi tông trắng bạch kim, vàng kim ===== */
    'html[data-god][data-kw] .sync-orb:not(.kdo),html[data-god][data-kw] .sync-orb.kdo-scale0{background:radial-gradient(circle at 36% 30%,#fff 0%,#ece8fa 42%,#b9aedd 100%)!important;border-color:var(--gc,#F3E5AB)!important;box-shadow:0 0 36px 8px rgba(255,255,255,.6),0 0 90px 18px var(--gc,#F3E5AB),inset 0 0 30px rgba(255,255,255,.7)!important}' +
    'html[data-god][data-kw] .sync-orb.connected:not(.kdo){border-color:#fff!important}' +
    'html[data-god][data-kw] .sync-orb:not(.kdo) .orb-title,html[data-god][data-kw] .sync-orb.kdo-scale0 .orb-title{color:#2a1f4d!important;text-shadow:0 0 8px rgba(255,255,255,.9)}' +
    'html[data-god][data-kw] .sync-orb:not(.kdo) .orb-sub,html[data-god][data-kw] .sync-orb.kdo-scale0 .orb-sub{color:#4b3f78!important}' +
    'html[data-god][data-kw] .kdv{filter:grayscale(.75) brightness(1.7) saturate(.8)}' +
    'html[data-god][data-kw] .kdr.god .kdr-core{background:radial-gradient(circle at 36% 30%,#fff 0,#fbf6e0 46%,#F3E5AB 100%)!important;box-shadow:0 0 30px 8px rgba(255,255,255,.75),0 0 84px 18px rgba(243,229,171,.42)!important;animation:kdrBreath 3.6s ease-in-out infinite!important}' +
    'html[data-god][data-kw] .kdr.god .kdr-core::before{content:"";position:absolute;inset:-34%;border-radius:50%;background:conic-gradient(from 0deg,#fff,#F3E5AB 18%,rgba(255,255,255,0) 38%,#fff 62%,rgba(255,255,255,0) 82%,#fff);-webkit-mask:radial-gradient(circle,transparent 36%,#000 40%,#000 58%,transparent 66%);mask:radial-gradient(circle,transparent 36%,#000 40%,#000 58%,transparent 66%);animation:kdrHole 6s linear infinite;opacity:.8}' +
    'html[data-god][data-kw] .kdr.god .kdr-core::after{border-color:rgba(243,229,171,.8)!important}' +
    /* 4 bản Hắc Long Thần. (1) Bản thường (Danh Dự ngày 79): chỉ có nhân vật, không có vòng hiệu ứng nào. (2) Bản Cửu Giới hạng D, B, C: một vòng Lượng Tử nhỏ, khác nhau chỉ ở màu khung (Ngọc Bích, Bạc). (3) Bản Cửu Giới hạng A: hai vòng Lượng Tử như bản thử, viền Vàng. */
    'html[data-hlsrc="dien"][data-kw="hac_long"] .comp-avatar::after,html[data-hlsrc="dien"][data-kw="hac_long"] .comp-avatar::before{display:none!important}' +
    'html[data-hlsrc="dien"][data-kw="hac_long"] .comp-avatar{border-color:#8fd8ff!important;box-shadow:none!important}' +
    'html:not([data-hlsrc="dien"]):not([data-hla="quant"])[data-kw="hac_long"] .comp-avatar::after{display:none!important}' +
    'html:not([data-hlsrc="dien"]):not([data-hla="quant"])[data-kw="hac_long"] .comp-avatar::before{inset:-20px!important;background:repeating-conic-gradient(from 0deg,#3fb89a 0 6deg,rgba(255,255,255,.9) 6deg 7.5deg,transparent 7.5deg 22deg)!important}' +
    'html:not([data-hlsrc="dien"])[data-hla="plat"][data-kw="hac_long"] .comp-avatar::before{background:repeating-conic-gradient(from 0deg,#dfe5f2 0 6deg,rgba(255,255,255,.95) 6deg 7.5deg,transparent 7.5deg 22deg)!important}' +
    'html:not([data-hlsrc="dien"]):not([data-hla="quant"])[data-kw="hac_long"] .comp-avatar{border-color:#3fb89a!important}html:not([data-hlsrc="dien"])[data-hla="plat"][data-kw="hac_long"] .comp-avatar{border-color:#dfe5f2!important}' +
    'html:not([data-hlsrc="dien"])[data-hla="gold"][data-kw="hac_long"] .comp-avatar{border-color:#f5c542!important}html:not([data-hlsrc="dien"])[data-hla="quant"][data-kw="hac_long"] .comp-avatar{border-color:#b57bff!important}html:not([data-hlsrc="dien"])[data-hla="gold"][data-kw="hac_long"] .comp-avatar::before{background:repeating-conic-gradient(from 0deg,#f5c542 0 6deg,rgba(255,255,255,.95) 6deg 7.5deg,transparent 7.5deg 22deg)!important}' +
    'html[data-kw="hac_long"] .kdr-core{background:radial-gradient(circle,#000 0,#000 40%,#0d0226 60%,rgba(168,85,247,.55) 78%,rgba(168,85,247,0) 100%)!important;box-shadow:0 0 30px 6px rgba(168,85,247,.55),0 0 80px 16px rgba(6,182,212,.18)!important;animation:kdrBreath 3.6s ease-in-out infinite,kdrShock 3.2s ease-out infinite!important}' +
    'html[data-kw="hac_long"] .kdr-core::before{content:"";position:absolute;inset:-34%;border-radius:50%;background:conic-gradient(from 0deg,#A855F7,#06B6D4 18%,rgba(0,0,0,0) 38%,#A855F7 62%,rgba(0,0,0,0) 82%,#A855F7);-webkit-mask:radial-gradient(circle,transparent 36%,#000 40%,#000 58%,transparent 66%);mask:radial-gradient(circle,transparent 36%,#000 40%,#000 58%,transparent 66%);animation:kdrHole 4.5s linear infinite;opacity:.85}' +
    'html[data-kw="hac_long"] .kdr-core::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid rgba(168,85,247,.7);animation:kdrWave 3.2s ease-out infinite}' +
    '@keyframes kdrHole{to{transform:rotate(360deg)}}' +
    '@keyframes kdrWave{0%{transform:scale(1);opacity:.85}100%{transform:scale(6.4);opacity:0}}' +
    '@keyframes kdrShock{0%{filter:drop-shadow(0 0 0 rgba(168,85,247,.9))}100%{filter:drop-shadow(0 0 22px rgba(168,85,247,0))}}';
  var CSS =
    'html[data-kw] .module-card.featured{background:linear-gradient(135deg,var(--kw-f1),var(--kw-f2))!important;box-shadow:0 8px 22px var(--kw-sh),inset 0 1px 0 rgba(255,255,255,.28)!important;border-color:var(--kw-line)!important}' +
    'html[data-kw] .module-card:not(.featured){background:var(--kw-soft)!important;border-color:var(--kw-line)!important}' +
    'html[data-kw] .hub-lower-station{border-color:var(--kw-line)!important;box-shadow:0 16px 38px var(--kw-sh),inset 0 1.5px 0 rgba(255,255,255,.7)!important}' +
    'html[data-kw] .quest-chip{background:var(--kw-chip)!important;border-color:var(--kw-line)!important}' +
    'html[data-kw] .comp-avatar{border-color:var(--comp-ring,var(--kw-ring))!important;background:var(--kw-soft)!important;box-shadow:0 0 0 3px var(--kw-soft),0 10px 22px var(--kw-sh)!important}' +
    'html[data-kw] .hub-top-mid .kdm{--c:var(--kw-ring)}' +
    'html[data-kw] .icon-circle-btn{border-color:var(--kw-line)!important}' +
    'html[data-kw] .sat .sat-ico,html[data-kw] .radar-chip,html[data-kw] .mod-icon.jewel{filter:hue-rotate(var(--kw-hue))}' +
    'html[data-kw] .sync-orb.kdo-scale0{border-color:var(--kw-ring)!important;background:var(--kw-orbimg,none) center/cover no-repeat,radial-gradient(circle at 34% 26%,var(--s0a) 0,var(--s0b) 34%,var(--s0c) 68%,var(--s0d) 100%)!important}' +
    'html[data-kw] .sync-orb.kdo-scale0::before{display:none!important}' +
    'html[data-kwshape="chamfer"] .module-card{border-radius:6px!important;clip-path:polygon(0 13px,13px 0,calc(100% - 13px) 0,100% 13px,100% calc(100% - 13px),calc(100% - 13px) 100%,13px 100%,0 calc(100% - 13px))}' +
    'html[data-kwshape="cloud"] .module-card{border-radius:30px 14px 30px 14px!important}' +
    'html[data-kwshape="frame"] .module-card{border-radius:6px!important;border:3px double var(--kw-line)!important}' +
    'html[data-kwshape="glass"] .module-card{border-radius:24px!important;backdrop-filter:blur(16px) saturate(1.4);-webkit-backdrop-filter:blur(16px) saturate(1.4)}' +
    /* Thế Giới Thần Linh: các biểu tượng và khung trang trí đứng yên, không bay lơ lửng */
    '' +
    'html[data-kw] .kdr{background:radial-gradient(ellipse at 50% 38%,var(--kw-r1) 0%,var(--kw-r2) 55%,var(--kw-r3) 100%)!important}' +
    'html[data-kw] .kdr-sweep[class="kdr-sweep"]{background:var(--kw-sw)!important}' +
    'html[data-kw] .kdr-core{background:radial-gradient(circle at 34% 30%,var(--kw-c1) 0%,var(--kw-c2) 46%,var(--kw-c3) 100%)!important;box-shadow:0 0 28px 6px var(--kw-cg),0 0 70px 14px var(--kw-cg)!important}' + SHOPCSS + TESTCSS + BDCSS + HLCSS;
  var s = document.createElement('style'); s.id = 'kd-theme-css'; s.textContent = CSS; (document.head || root).appendChild(s);
  apply();
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['data-world', 'data-kd-world'] });
  document.addEventListener('DOMContentLoaded', apply);
})();
