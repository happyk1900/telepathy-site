/* K-DRIVE: phong cảnh theo buổi (sáng / trưa / chiều / tối) + mây, chim, đom đóm, sao băng.
   Dùng chung cho index.html và tram_dieu_phoi.html.
   Thử xem từng buổi: thêm ?scene=sang | trua | chieu | toi vào cuối địa chỉ trang. */
(function () {
  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/shared\/kd_scene\.js.*$/, '') : '';
  function period(h) {
    if (h >= 5 && h < 10) return 'sang';
    if (h >= 10 && h < 15) return 'trua';
    if (h >= 15 && h < 18.5) return 'chieu';
    return 'toi';
  }
  function current() {
    if (window.KD_SCENE_FORCE && KD_SCENE_FORCE.period) return KD_SCENE_FORCE.period;
    var m = /[?&]scene=(sang|trua|chieu|toi)/.exec(location.search);
    if (m) return m[1];
    var d = new Date();
    return period(d.getHours() + d.getMinutes() / 60);
  }
  /* Nền thế giới riêng của từng bạn (mua ở Cửa hàng > Thế giới). Baby Boo và Kairos miễn phí. Thử nhanh: thêm ?world=boo|kairos|lumina|aether|cat_mecha|fox_quantum|lion_zen|dragon_gold */
  var WORLDS = { wd_auto: 'hero', wd_hero: 'hero', wd_pig: 'boo', wd_kairos: 'kairos', wd_lumina: 'lumina', wd_aether: 'aether', wd_cat_mecha: 'cat_mecha', wd_fox_quantum: 'fox_quantum', wd_lion_zen: 'lion_zen', wd_dragon_gold: 'dragon_gold', wd_kuro: 'kuro', wd_hac_long: 'hac_long', tam_long: 'hac_long', thu_ho: 'hac_long', long_vuong: 'hac_long', bach_long: 'hac_long' };
  /* Mỗi thế giới có đủ 4 ảnh world_<bạn>_<sang|trua|chieu|toi>.svg. Ảnh nào tối thì chữ nằm trực tiếp trên nền là chữ sáng (tính từ độ sáng thật của ảnh). */
  var DARK = {world_kuro_chieu:1,world_kuro_toi:1,world_aether_toi:1,world_boo_toi:1,world_cat_mecha_chieu:1,world_cat_mecha_toi:1,world_dragon_gold_chieu:1,world_dragon_gold_toi:1,world_fox_quantum_toi:1,world_hero_chieu:1,world_hero_toi:1,world_kairos_chieu:1,world_kairos_toi:1,world_lion_zen_toi:1,world_lumina_chieu:1,world_lumina_sang:1,world_lumina_toi:1,world_lumina_trua:1};
  /* Đăng ký cấu hình thế giới (không gian 3 tầng x 4 buổi). Ảnh nền: world_<bạn>_<buổi>.svg (Trạm), park_ (Luân Xa, cổng tam quan), room_ (Phòng riêng). */
  window.KD_WORLD_CONFIG = window.KD_WORLD_CONFIG || {};
  window.KD_WORLD_CONFIG.world_kuro_fortune = { worldId: 'world_kuro_fortune', worldName: 'Kim Bảo Cổ Điện', characterId: 'kuro', key: 'kuro', colors: { primary: '#9B2C2C', accent: '#D69E2E', background: '#1A202C' }, layers: { tram: 'world_kuro_', luanxa: 'park_kuro_', phongrieng: 'room_kuro_' }, periods: ['sang', 'trua', 'chieu', 'toi'] };
  var DAYFX = { hero: 1, boo: 1, kairos: 1, lion_zen: 1, dragon_gold: 1 };   /* thế giới có bầu trời mở: ban ngày có mây, chim, phấn hoa */
  var FIREFLY = { kuro: 1, hero: 1, boo: 1, lion_zen: 1, fox_quantum: 1, aether: 1 };   /* ban đêm có đom đóm */
  function world() {
    if (window.KD_SCENE_FORCE && KD_SCENE_FORCE.world) return KD_SCENE_FORCE.world;
    var m = /[?&]world=([a-z_]+)/.exec(location.search);
    if (m) return m[1] === 'auto' ? '' : m[1];
    try {
      var d = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'), id = d && d.equipped && d.equipped.world;
      /* Nền ngoài Trạm theo bạn đồng hành đang dùng (mua bạn là có nền). Công tắc "Dùng nền của bạn này" tắt (equipped.wd_off = 1) thì dùng nền đã chọn riêng. */
      /* bạn đồng hành vừa chọn nhưng lõi ví chưa kịp áp dụng (kdrive_companion_pick) hoặc bản sao hiển thị (kdrive_companion): ưu tiên để nền đổi ngay, không phải vào lại */
      function pickedMascot(d) { var ok = function (x) { return x === 'hero' || x === 'pig' || x === 'kairos' || ((d && d.owned_mascots) || []).indexOf(x) >= 0; }, A = { heo: 'pig', meo_mecha: 'cat_mecha', cao_luong_tu: 'fox_quantum' }, k, v; for (k of ['kdrive_companion_pick', 'kdrive_companion']) { v = localStorage.getItem(k); v = A[v] || v; if (v && ok(v)) return v; } return (d && d.active_mascot) || 'hero'; }
      var M2W = { hero: 'hero', chrono_boo: 'chrono_boo', pig: 'boo', kairos: 'kairos', lumina: 'lumina', aether: 'aether', cat_mecha: 'cat_mecha', fox_quantum: 'fox_quantum', lion_zen: 'lion_zen', dragon_gold: 'dragon_gold', kuro: 'kuro', hac_long: 'hac_long', tam_long: 'hac_long', thu_ho: 'hac_long', long_vuong: 'hac_long', bach_long: 'hac_long' };
      if (d && dragonPick() && !(d.equipped && d.equipped.wd_off === 1)) return 'hac_long';   /* Thế Giới Thần Linh (ngày 99): tông Hắc Long Thần, nền riêng */
      if (d && !(d.equipped && d.equipped.wd_off === 1)) { var am0 = pickedMascot(d); return M2W[am0] || 'hero'; }
      if (!id || !WORLDS[id]) return 'hero';
      if (id === 'wd_hac_long') return (d.owned_items || []).indexOf('hac_long') >= 0 ? 'hac_long' : 'hero';   /* nền Hư Không: quà sau khi Hắc Long Thần thức tỉnh */
      if (id === 'wd_auto' || id === 'wd_pig' || id === 'wd_kairos' || (d.owned_items || []).indexOf(id) >= 0 || (d.owned_mascots || []).indexOf(WORLDS[id]) >= 0) return WORLDS[id];   /* wd_auto, Baby Boo và Kairos miễn phí nên không cần nằm trong owned_items */
    } catch (e) {}
    return 'hero';   /* chưa chọn thế giới nào: thế giới của chính người chơi (Nhân Giới) */
  }
  var CLOUD = '<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><g fill="currentColor">' +
    '<ellipse cx="100" cy="60" rx="92" ry="17"/><circle cx="62" cy="46" r="23"/><circle cx="100" cy="33" r="30"/><circle cx="140" cy="46" r="22"/></g></svg>';
  var BIRD = '<svg viewBox="0 0 30 14" xmlns="http://www.w3.org/2000/svg"><path d="M1,9 Q8,0 15,8 Q22,0 29,9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var css = '' +
    '#kd-scene{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;background:#e7d6f5}' +
    '#kd-scene .bg{position:absolute;inset:0;background-size:cover;background-position:center bottom;background-repeat:no-repeat;transition:opacity 1.2s ease}' +
    '#kd-scene .fx{position:absolute;inset:0;transition:opacity 1.2s ease}' +
    '#kd-scene .cloud{position:absolute;left:0;will-change:transform;animation:kdDrift linear infinite}' +
    '#kd-scene .cloud svg{display:block;width:100%;height:auto;animation:kdBob ease-in-out infinite alternate}' +
    '@keyframes kdDrift{from{transform:translateX(-55vw)}to{transform:translateX(125vw)}}' +
    '@keyframes kdBob{from{transform:translateY(-4px)}to{transform:translateY(5px)}}' +
    '#kd-scene .bird{position:absolute;left:0;width:26px;will-change:transform;animation:kdFly linear infinite}' +
    '#kd-scene .bird svg{display:block;width:100%;animation:kdFlap .7s ease-in-out infinite alternate;transform-origin:50% 100%}' +
    '@keyframes kdFly{from{transform:translate(-12vw,0)}50%{transform:translate(55vw,-26px)}to{transform:translate(112vw,6px)}}' +
    '@keyframes kdFlap{from{transform:scaleY(1)}to{transform:scaleY(.45)}}' +
    '#kd-scene .star{position:absolute;border-radius:50%;background:#fff;animation:kdTw ease-in-out infinite alternate}' +
    '@keyframes kdTw{from{opacity:.15;transform:scale(.7)}to{opacity:1;transform:scale(1.25)}}' +
    '#kd-scene .ff{position:absolute;width:5px;height:5px;border-radius:50%;background:#ffe9a0;box-shadow:0 0 9px 3px rgba(255,226,140,.7);animation:kdFf ease-in-out infinite alternate}' +
    '@keyframes kdFf{0%{opacity:.1;transform:translate(0,0)}35%{opacity:1}100%{opacity:.25;transform:translate(var(--dx),var(--dy))}}' +
    '#kd-scene .shoot{position:absolute;top:9%;left:70%;width:90px;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(255,255,255,0),#fff);opacity:0;transform:rotate(-28deg);animation:kdShoot 13s ease-in infinite}' +
    '@keyframes kdShoot{0%,90%{opacity:0;transform:translate(0,0) rotate(-28deg)}91%{opacity:1}100%{opacity:0;transform:translate(-260px,150px) rotate(-28deg)}}' +
    '#kd-scene .pollen{position:absolute;bottom:-10px;border-radius:50%;background:rgba(255,255,255,.85);animation:kdUp linear infinite}' +
    '@keyframes kdUp{0%{opacity:0;transform:translate(0,0)}15%{opacity:.9}100%{opacity:0;transform:translate(var(--dx),-70vh)}}' +
    '#kd-scene[data-p=sang] .cloud{color:rgba(255,240,248,.82)}' +
    '#kd-scene[data-p=trua] .cloud{color:rgba(255,255,255,.92)}' +
    '#kd-scene[data-p=chieu] .cloud{color:rgba(255,206,170,.62)}' +
    '#kd-scene[data-p=toi] .cloud{color:rgba(160,150,225,.22)}' +
    '#kd-scene[data-p=sang] .bird{color:#7b5a9e}#kd-scene[data-p=trua] .bird{color:#46688f}#kd-scene[data-p=chieu] .bird{color:#3e2757}' +
    '@media (prefers-reduced-motion:reduce){#kd-scene *{animation:none!important}}' +
    /* chữ nằm trực tiếp trên nền: nền tối thì chữ sáng, nền sáng thì chữ đậm (html[data-ondark] do apply() đặt theo từng ảnh) */
    'html[data-ondark="1"] .kd-ondark{color:#fff!important;text-shadow:0 1px 3px rgba(40,15,70,.65),0 2px 14px rgba(30,20,70,.5)}' +
    'html[data-ondark="0"] .kd-ondark{color:var(--ink)!important;text-shadow:0 1px 8px rgba(255,255,255,.7)}';

  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function build(p, w) {
    var fx = '', night = p === 'toi', sky = !!DAYFX[w];
    var i, n;
    // mây
    var clouds = !sky || night ? [] : [[28, 6, 120, 95], [18, 17, 160, 140], [34, 30, 100, 80], [22, 4, 190, 170], [30, 41, 130, 110], [16, 22, 90, 125]];
    for (i = 0; i < clouds.length; i++) {
      var c = clouds[i];
      fx += '<div class="cloud" style="top:' + c[1] + '%;width:' + c[2] + 'px;opacity:' + (c[0] > 25 ? .95 : .7) +
        ';animation-duration:' + c[3] + 's;animation-delay:-' + (i * c[3] / clouds.length + 5).toFixed(0) + 's">' +
        CLOUD.replace('<svg', '<svg style="animation-duration:' + (5 + i * 1.7) + 's"') + '</div>';
    }
    if (night) {
      for (i = 0; i < (night ? 34 : 0); i++) fx += '<span class="star" style="left:' + rnd(2, 98).toFixed(1) + '%;top:' + rnd(2, 40).toFixed(1) + '%;width:' + rnd(1.5, 3).toFixed(1) + 'px;height:' + rnd(1.5, 3).toFixed(1) + 'px;animation-duration:' + rnd(1.6, 4.2).toFixed(1) + 's;animation-delay:-' + rnd(0, 4).toFixed(1) + 's"></span>';
      fx += '<span class="shoot"></span>';
      for (i = 0; i < (FIREFLY[w] ? 16 : 0); i++) fx += '<span class="ff" style="left:' + rnd(2, 96).toFixed(1) + '%;top:' + rnd(52, 90).toFixed(1) + '%;--dx:' + rnd(-40, 40).toFixed(0) + 'px;--dy:' + rnd(-50, 30).toFixed(0) + 'px;animation-duration:' + rnd(4, 9).toFixed(1) + 's;animation-delay:-' + rnd(0, 6).toFixed(1) + 's"></span>';
    } else if (sky) {
      var birds = [[12, 44, 0], [15, 52, 2.2], [10, 40, 4.4], [24, 60, 30], [27, 52, 32]];
      for (i = 0; i < birds.length; i++) {
        var b = birds[i];
        fx += '<div class="bird" style="top:' + b[0] + '%;animation-duration:' + b[1] + 's;animation-delay:-' + (b[2] + 6) + 's">' + BIRD + '</div>';
      }
      for (i = 0; i < 12; i++) fx += '<span class="pollen" style="left:' + rnd(2, 98).toFixed(1) + '%;width:' + rnd(2, 4.5).toFixed(1) + 'px;height:' + rnd(2, 4.5).toFixed(1) + 'px;--dx:' + rnd(-30, 30).toFixed(0) + 'px;animation-duration:' + rnd(14, 28).toFixed(0) + 's;animation-delay:-' + rnd(0, 20).toFixed(0) + 's"></span>';
    }
    return fx;
  }

  function godForm() { try { var d = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'), m = localStorage.getItem('kdrive_companion_pick') || localStorage.getItem('kdrive_companion') || (d && d.active_mascot); return /^(tam_long|thu_ho|long_vuong|bach_long)$/.test(m) ? m : ''; } catch (e) { return ''; } }
  function dragonPick() { return godForm() !== ''; }
  function godFile(sc, pr) { var f = godForm(); return f && f !== 'bach_long' ? 'than_' + f + '_' + (sc || 'phong') + '_' + (pr || 'toi') + '.svg' : 'than_linh_main.svg'; }
  function godFixed() { var f = godForm(); return f !== '' && f !== 'bach_long'; }
  function godOn() { try { var d = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'); return !!(d && dragonPick() && !(d.equipped && d.equipped.wd_off === 1)); } catch (e) { return false; } }
  var THAN_F = { sang: 'brightness(1.2) saturate(1.1) hue-rotate(-10deg)', trua: 'brightness(1.32) contrast(1.06) saturate(1.05)', chieu: 'sepia(.28) saturate(1.2) hue-rotate(-24deg) brightness(1.08)', toi: 'brightness(.78) hue-rotate(14deg) saturate(1.1)' };   /* một cảnh Thần Giới duy nhất, 4 buổi bằng bộ lọc màu */
  /* ===== NỀN TRẠM THEO GIỜ THẬT: trời + mặt trời, mặt trăng, sao + mây + lớp công trình (WebP trong suốt) =====
     Từ dưới lên: .sk-sky (gradient nội suy từng phút) < .sk-ce (mặt trời, mặt trăng, sao) < .sk-cl (mây) < .sk-ci (công trình) < .sk-ct (lớp nhuộm màu theo giờ, mask theo chính ảnh) < .sk-cn (đèn ấm).
     Nhẹ: chỉ animate transform và opacity, màu cập nhật mỗi 60 giây, tạm dừng khi app ẩn, kdrive_fx_low = 1 thì mây đứng yên và sao không nhấp nháy.
     Ảnh: assets/scene/tram_<thế giới>.webp (+ tram_<thế giới>_l.webp là lớp đèn ấm nếu có). Thử giờ: thêm ?time=21:30 vào địa chỉ trang. */
  var SKYW = { chrono_boo: 1, hero: 1, boo: 1, kairos: 1, cat_mecha: 1, lumina: 1, kuro: 1, hac_long: 1, fox_quantum: 1, aether: 1, lion_zen: 1, dragon_gold: 1, tam_long: 1, thu_ho: 1, long_vuong: 1, luongtu: 1, huyettoc: 1, dj: 1, bongtoi: 1, anhsang: 1, tinhyeu: 1 };
  var HAS_L = { hero: 1, boo: 1, kairos: 1, kuro: 1, hac_long: 1, tam_long: 1, dragon_gold: 1, lumina: 1, lion_zen: 1, long_vuong: 1, fox_quantum: 1, thu_ho: 1, cat_mecha: 1, dj: 1, bongtoi: 1, huyettoc: 1, anhsang: 1, tinhyeu: 1, luongtu: 1 };
  /* mốc theo phút trong ngày: [phút, trời trên, trời giữa, chân trời, lớp nhuộm r,g,b,a, màu mây r,g,b,a] */
  var SK = [
    [0,    [7,10,42],    [13,18,69],   [23,32,90],   [10,14,60,.40],  [110,120,190,.30]],
    [300,  [27,22,80],   [58,47,122],  [106,79,154], [30,26,90,.34],  [140,130,200,.40]],
    [390,  [91,90,168],  [217,138,166],[255,178,122],[255,160,130,.14],[255,196,196,.90]],
    [540,  [127,184,234],[169,211,242],[214,236,250],[255,255,255,0], [255,255,255,.95]],
    [720,  [63,155,232], [111,184,242],[181,224,251],[255,255,255,0], [255,255,255,.97]],
    [990,  [120,176,230],[243,226,168],[255,239,192],[255,230,170,.06],[255,250,235,.95]],
    [1065, [106,111,192],[240,154,126],[255,194,122],[255,140,110,.18],[255,180,150,.92]],
    [1140, [42,31,110],  [90,58,138],  [164,90,138], [60,30,110,.32], [190,140,190,.60]],
    [1230, [15,22,80],   [27,42,107],  [45,61,128],  [14,20,70,.42],  [130,140,205,.34]],
    [1440, [7,10,42],    [13,18,69],   [23,32,90],   [10,14,60,.40],  [110,120,190,.30]]
  ];
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mixv(A, B, t) { var o = [], i; for (i = 0; i < A.length; i++) o.push(lerp(A[i], B[i], t)); return o; }
  function skyAt(m) {
    var i = 0; while (i < SK.length - 2 && m >= SK[i + 1][0]) i++;
    var A = SK[i], B = SK[i + 1], t = (m - A[0]) / (B[0] - A[0]); t = t < 0 ? 0 : t > 1 ? 1 : t;
    return { top: mixv(A[1], B[1], t), mid: mixv(A[2], B[2], t), hor: mixv(A[3], B[3], t), tint: mixv(A[4], B[4], t), cloud: mixv(A[5], B[5], t) };
  }
  function rgb(c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }
  function rgba(c) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (+c[3].toFixed(3)) + ')'; }
  function hex(c) { return '#' + [0, 1, 2].map(function (i) { var h = Math.round(c[i]).toString(16); return h.length < 2 ? '0' + h : h; }).join(''); }
  function ramp(m, a, b) { return m <= a ? 0 : m >= b ? 1 : (m - a) / (b - a); }
  function nowMin() {
    if (window.KD_SCENE_FORCE && KD_SCENE_FORCE.minute != null) return KD_SCENE_FORCE.minute;
    var f = /[?&]time=(\d{1,2})[:h](\d{2})/.exec(location.search); if (f) return (+f[1]) * 60 + (+f[2]);
    var d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
  }
  /* Nguồn giờ chung cho mặt trời, mặt trăng và quả cầu Trái Đất (cùng nhận thử giờ ?time=HH:MM hoặc KD_SCENE_FORCE.minute) */
  function nowDate() {
    var forced = window.KD_SCENE_FORCE && KD_SCENE_FORCE.minute != null || /[?&]time=(\d{1,2})[:h](\d{2})/.test(location.search);
    var d = new Date(); if (!forced) return d;
    var m = nowMin(); d.setHours(0, 0, 0, 0); d.setMinutes(Math.floor(m), Math.round((m % 1) * 60)); return d;
  }
  function fxLow() { try { return localStorage.getItem('kdrive_fx_low') === '1'; } catch (e) { return false; } }
  var skyCss = '' +
    '#kd-scene .sk>div{position:absolute;inset:0;pointer-events:none}' +
    '#kd-scene .sk-ce i,#kd-scene .sk-st i{position:absolute;display:block}' +
    '#kd-scene .sk-sun,#kd-scene .sk-moon{left:0;top:0;border-radius:50%;will-change:transform,opacity;opacity:0}' +
    '#kd-scene .sk-sun{width:190px;height:190px;margin:-95px 0 0 -95px;background:radial-gradient(circle,var(--sc1) 0,var(--sc1) 15%,var(--sc2) 19%,var(--sc3) 36%,transparent 66%)}' +
    '#kd-scene .sk-moon{width:150px;height:150px;margin:-75px 0 0 -75px;background:radial-gradient(circle,rgba(235,240,255,.55) 0,rgba(200,215,255,.28) 40%,transparent 68%)}' +
    '#kd-scene .sk-sun b,#kd-scene .sk-moon b{position:absolute;left:50%;top:50%;display:block;background:center/100% 100% no-repeat}' +
    '#kd-scene .sk-sun b{width:84px;height:84px;margin:-42px 0 0 -42px;background-image:var(--sp)}' +
    '#kd-scene .sk-moon b{width:66px;height:66px;margin:-33px 0 0 -33px;background-image:var(--sp)}' +
    '#kd-scene .sk-st{opacity:0;will-change:opacity}' +
    '#kd-scene .sk-st i{border-radius:50%;background:#fff;animation:skTw ease-in-out infinite alternate}' +
    '@keyframes skTw{from{opacity:.25}to{opacity:1}}' +
    '#kd-scene .sk-cl{overflow:hidden}' +
    '#kd-scene .sk-cl i{position:absolute;left:0;display:block;background:var(--cm) center/100% 100% no-repeat;will-change:transform;animation:skDrift linear infinite}' +
    '#kd-scene .sk-cl i:after{content:"";position:absolute;inset:0;background:var(--cc);opacity:.62;-webkit-mask:var(--cm) center/100% 100% no-repeat;mask:var(--cm) center/100% 100% no-repeat}' +
    '@keyframes skDrift{from{transform:translate3d(-70vw,0,0)}to{transform:translate3d(115vw,0,0)}}' +
    '#kd-scene .sk-ci,#kd-scene .sk-cn{background-size:cover;background-position:center bottom;background-repeat:no-repeat}' +
    '#kd-scene .sk-ct{-webkit-mask-size:cover;mask-size:cover;-webkit-mask-position:center bottom;mask-position:center bottom;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}' +
    '#kd-scene .sk-cn{opacity:0;will-change:opacity}' +
    '#kd-scene .sk-sun,#kd-scene .sk-moon,#kd-scene .sk-st,#kd-scene .sk-cn{transition:opacity 4s linear}' +
    '#kd-scene .sk-go .sk-sun,#kd-scene .sk-go .sk-moon{transition:transform 60s linear,opacity 4s linear}' +
    '#kd-scene.low .sk-st i,#kd-scene.low .sk-cl i{animation:none}' +
    '#kd-scene.low .sk-st i{opacity:.85}' +
    '#kd-scene.low .sk-cl i{transform:translate3d(var(--lx,10vw),0,0)}' +
    '#kd-scene.paused *{animation-play-state:paused!important}';
  var skyEl = null;
  function skyBuild(key, w, pfx, noL) {
    pfx = pfx || 'tram_';   /* tram_ = Trạm điều phối; room_ = phòng riêng (việc nhà) */
    var el = document.createElement('div'); el.className = 'bg sk'; el.setAttribute('data-k', key);
    var img = 'url(' + base + 'assets/scene/' + pfx + key + '.webp)', i, h = '';
    var clouds = [[8, 46, 'cloud1', 343 / 245, 230], [15, 52, 'cloud2b', 416 / 298, 170], [22, 56, 'cloud3', 420 / 239, 290], [11, 50, 'cloud4', 420 / 238, 200], [27, 40, 'cloud1b', 343 / 245, 250]];
    var cl = '';
    for (i = 0; i < clouds.length; i++) {
      var c = clouds[i];
      cl += '<i style="top:' + c[0] + '%;width:' + c[1] + 'vw;aspect-ratio:' + c[3].toFixed(3) + ';--cm:url(' + base + 'assets/sky/' + c[2] + '.webp);--lx:' + (i * 23 - 20) + 'vw;animation-duration:' + c[4] + 's;animation-delay:-' + Math.round(c[4] * (i * 0.21 + 0.07)) + 's;opacity:' + (0.82 + c[1] / 400).toFixed(2) + '"></i>';
    }
    var st = '';
    for (i = 0; i < 46; i++) {
      var sz = rnd(1.4, 3.1).toFixed(1);
      st += '<i style="left:' + rnd(2, 98).toFixed(1) + '%;top:' + rnd(2, 40).toFixed(1) + '%;width:' + sz + 'px;height:' + sz + 'px;animation-duration:' + rnd(1.8, 4.6).toFixed(1) + 's;animation-delay:-' + rnd(0, 4).toFixed(1) + 's"></i>';
    }
    el.innerHTML = '<div class="sk-sky"></div><div class="sk-ce"><i class="sk-sun"><b style="--sp:url('+base+'assets/sky/sun.webp)"></b></i><i class="sk-moon"><b style="--sp:url('+base+'assets/sky/moon.webp)"></b></i></div><div class="sk-st">' + st + '</div><div class="sk-cl">' + cl + '</div>' +
      '<div class="sk-ci" style="background-image:' + img + '"></div><div class="sk-ct" style="-webkit-mask-image:' + img + ';mask-image:' + img + '"></div>' +
      (HAS_L[key] && !noL ? '<div class="sk-cn" style="background-image:url(' + base + 'assets/scene/' + pfx + key + '_l.webp)"></div>' : '');
    return el;
  }
  /* mặt trời: 6:00 trái sát chân trời, đỉnh 12:00, 18:00 phải; mặt trăng cùng cung 18:00 đến 6:00. Chân trời cao khoảng 46% màn hình. */
  function arc(t, W, H) { var x = W * (0.10 + 0.80 * t), y = H * (0.46 - 0.34 * Math.sin(Math.PI * t)); return 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; }
  function skyTick(el, first, hostEl, o) {
    if (!el) return;
    var hh = hostEl || host, box = o && o.box, tk = o && o.tint != null ? o.tint : 1;
    var m = nowMin(), S = skyAt(m), W = hh.clientWidth || innerWidth, H = hh.clientHeight || innerHeight, q = function (c) { return el.querySelector(c); };
    q('.sk-sky').style.background = 'linear-gradient(180deg,' + rgb(S.top) + ' 0%,' + rgb(S.mid) + ' 26%,' + rgb(S.hor) + ' 46%,' + rgb(S.hor) + ' 100%)';
    var sun = q('.sk-sun'), moon = q('.sk-moon'), noon = 1 - Math.abs(m - 720) / 360;   /* 1 lúc trưa, 0 lúc 6 giờ / 18 giờ */
    noon = noon < 0 ? 0 : noon;
    sun.style.setProperty('--sc1', rgb(mixv([255, 150, 70], [255, 248, 205], noon)));
    sun.style.setProperty('--sc2', rgba(mixv([255, 140, 60, .85], [255, 232, 120, .95], noon)));
    sun.style.setProperty('--sc3', rgba(mixv([255, 130, 70, .30], [255, 226, 110, .38], noon)));
    var ts = (m - 360) / 720, tm = ((m - 1080 + 1440) % 1440) / 720;
    var sunVis = ramp(m, 320, 380) * (1 - ramp(m, 1060, 1120)), moonVis = (m >= 1020 ? ramp(m, 1020, 1090) : 1 - ramp(m, 340, 400));
    if (first) el.classList.remove('sk-go');
    function arcB(t) { if (!box) return arc(t, W, H); var L = box[0] * W, T = box[1] * H, R = box[2] * W, B = box[3] * H, yh = T + (B - T) * 0.9, yp = T + (B - T) * 0.2; return 'translate3d(' + (L + (R - L) * (0.12 + 0.76 * t)).toFixed(1) + 'px,' + (yh - (yh - yp) * Math.sin(Math.PI * t)).toFixed(1) + 'px,0)'; }
    sun.style.transform = arcB(Math.max(0, Math.min(1, ts))); sun.style.opacity = sunVis.toFixed(2);
    moon.style.transform = arcB(Math.max(0, Math.min(1, tm))); moon.style.opacity = moonVis.toFixed(2);
    var starVis = m >= 1170 ? ramp(m, 1170, 1200) : 1 - ramp(m, 300, 330);
    q('.sk-st').style.opacity = starVis.toFixed(2);
    var cl = q('.sk-cl'); cl.style.setProperty('--cc', rgba(S.cloud));
    q('.sk-ct').style.background = rgba([S.tint[0], S.tint[1], S.tint[2], S.tint[3] * tk]);
    var cn = q('.sk-cn'); if (cn) cn.style.opacity = (m >= 1050 ? ramp(m, 1050, 1080) : 1 - ramp(m, 360, 390)).toFixed(2);
    var luma = (0.3 * (S.top[0] + S.mid[0]) + 0.59 * (S.top[1] + S.mid[1]) + 0.11 * (S.top[2] + S.mid[2])) / 2;
    document.documentElement.setAttribute('data-ondark', luma < 105 ? '1' : '0');
    var meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.setAttribute('content', hex(S.top));
    hh.classList.toggle('low', fxLow());
    if (first) { void el.offsetWidth; el.classList.add('sk-go'); }
  }
  var host, shown = '';
  function apply(p) {
    var w = world() || 'hero', gf = godOn() ? godForm() : '', skyKey = gf ? (gf === 'bach_long' ? '' : gf) : (SKYW[w] ? w : ''), own = !!skyKey, bach = gf === 'bach_long';
    var key = (own ? 'sky|' + skyKey : p) + '|' + w + (godOn() ? '|god' : '');   /* nền có trời riêng không dựng lại theo buổi: trời tự nội suy từng phút */
    document.documentElement.setAttribute('data-period', p);
    if (key === shown) return;
    shown = key;
    var bg = document.createElement('div'); bg.className = 'bg';
    bg.style.backgroundImage = godOn() ? 'url(' + base + 'assets/bg/' + godFile('tram', p) + ')' : 'url(' + base + 'assets/bg/world_' + w + '_' + p + '.svg)';
    /* Trạm có trời riêng theo giờ thật (SKYW). Bạch Long chưa có ảnh mới nên còn dùng một ảnh đất sét cũ; Sứ Giả chưa có ảnh mới nên còn dùng ảnh theo buổi cũ. */
    if (own) { bg = skyBuild(skyKey, w); }
    else if (bach) { bg.style.backgroundImage = 'url(' + base + 'assets/scene/tram_bach_long.webp)'; bg.style.backgroundPosition = 'center top'; bg.style.filter = ''; }
    else if (godOn() && !godFixed()) bg.style.filter = THAN_F[p] || '';   /* 3 cõi Hộ Vệ có 3 cảnh cố định (Trạm đêm, Test trưa, Phòng tối), không đổi theo buổi */
    bg.style.opacity = host.querySelector('.bg') ? 0 : 1;
    var fx = document.createElement('div'); fx.className = 'fx'; fx.innerHTML = (own || bach) ? '' : build(p, w);
    host.setAttribute('data-p', p); host.setAttribute('data-w', w); host.setAttribute('data-t', 'world');   /* data-t: tầng của cảnh, kd_weather dùng để biết cảnh trong nhà hay ngoài trời */
    document.documentElement.setAttribute('data-world', w);
    if (!own) document.documentElement.setAttribute('data-ondark', (DARK['world_' + w + '_' + p] || bach) ? '1' : '0');
    var oldBg = host.querySelector('.bg'), oldFx = host.querySelector('.fx');
    host.appendChild(bg); host.appendChild(fx);
    skyEl = own ? bg : null; if (own) skyTick(bg, true);
    if (oldBg) {
      requestAnimationFrame(function () { requestAnimationFrame(function () { bg.style.opacity = 1; }); });
      setTimeout(function () { oldBg.remove(); if (oldFx) oldFx.remove(); }, 1400);
    }
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta && !own) meta.setAttribute('content', { sang: '#ffd6d6', trua: '#9fd6f6', chieu: '#c479a8', toi: '#2a2a6e' }[p]);
  }
  /* Phòng riêng (việc nhà) dùng lại đúng lớp trời của Trạm: kd_worldbg.js nạp file này ở chế độ chỉ lấy hàm (KD_SCENE_API_ONLY), không dựng nền Trạm. */
  window.KDSky = { css: skyCss, build: skyBuild, tick: skyTick, low: fxLow };
  if (window.KD_SCENE_API_ONLY) return;
  function init() {
    var sst = document.createElement('style'); sst.id = 'kd-sky-css'; sst.textContent = skyCss; document.head.appendChild(sst);
    host = document.createElement('div'); host.id = 'kd-scene';
    document.body.insertBefore(host, document.body.firstChild);
    document.documentElement.classList.add('kd-has-scene');
    apply(current());
    setInterval(function () { if (document.hidden) return; apply(current()); if (skyEl && skyEl.parentNode) skyTick(skyEl, false); }, 60000);
    /* app ẩn: dừng mọi chuyển động; hiện lại: cập nhật trời ngay */
    document.addEventListener('visibilitychange', function () { host.classList.toggle('paused', document.hidden); if (!document.hidden) { apply(current()); if (skyEl && skyEl.parentNode) skyTick(skyEl, true); } });
    window.addEventListener('resize', function () { if (skyEl && skyEl.parentNode) skyTick(skyEl, true); });
  }
  window.addEventListener('pageshow', function () { if (host) { shown = ''; apply(current()); } });   /* quay lại từ trang khác (kể cả từ bộ nhớ đệm): dựng lại nền theo bạn đang dùng */
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
  window.KDScene = { period: current, now: nowDate, refresh: function () { if (host) { shown = ''; apply(current()); } } };
})();
