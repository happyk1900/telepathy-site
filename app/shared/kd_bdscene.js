/* ===== kd_scene.js: trang Bạn đồng hành dạng "quầy kính" cho những bạn có ảnh cảnh riêng (assets/scene/<thế giới>.webp).
   Ảnh cảnh cùng khung với tiệm: biển tên ở trên, bạn đứng sau quầy kính, bong bóng lời bên phải, bảng tối phía dưới.
   Bạn nào chưa có ảnh cảnh giữ nguyên giao diện cũ. Thêm bạn mới: bỏ ảnh vào assets/scene và thêm tên vào SCENES. ===== */
(function () {
  'use strict';
  try{document.documentElement.style.setProperty('--navb',((screen.height||0)-window.innerHeight)<=40?'56px':'10px')}catch(e){}
  if (window.KDBdScene) return; window.KDBdScene = {};
  var SCENES = { kairos: 1 };   /* mọi bạn dùng chung ảnh phòng kairos.webp, đổi tông màu theo từng bạn */
  var HUE = {kairos:'hue-rotate(245deg) saturate(1.15) brightness(.62) contrast(1.2)',hero:'hue-rotate(212deg) saturate(.8)',boo:'hue-rotate(305deg) saturate(.9)',lumina:'hue-rotate(268deg) saturate(.85)',aether:'hue-rotate(168deg) saturate(.75) brightness(1.04)',cat_mecha:'hue-rotate(195deg) saturate(.85)',fox_quantum:'hue-rotate(285deg) saturate(.9)',lion_zen:'saturate(.45) brightness(1.04)',dragon_gold:'hue-rotate(42deg) saturate(1.1)',kuro:'hue-rotate(28deg) saturate(.9) brightness(.82)',hac_long:'hue-rotate(268deg) saturate(.8) brightness(.55)',tam_long:'hue-rotate(268deg) saturate(.8) brightness(.55)',thu_ho:'hue-rotate(268deg) saturate(.8) brightness(.55)',long_vuong:'hue-rotate(268deg) saturate(.8) brightness(.55)'};
  var WORLD = { pig: 'boo', tam_long: 'hac_long', thu_ho: 'hac_long', long_vuong: 'hac_long', bach_long: 'hac_long' };
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/shared\/kd_bdscene\.js.*$/, '');
  function mid() { try { return KDCompanion.current(); } catch (e) { return 'pig'; } }

  /* ===== Phòng sinh hoạt chung (ảnh dọc 1376x2981). Mọi toạ độ tính theo điểm ảnh của ảnh gốc, đổi ra màn hình bằng --u.
     Lớp dưới cùng là trời thật (KDSky) nhìn xuyên qua cửa sổ trong suốt; lớp phủ màu nhân vật chỉ phủ lên phần màu trắng (mặt nạ),
     đồ đạc có màu riêng (quả cầu, cây, robot, bảng đèn) giữ nguyên. Ly nước trên mặt bàn, ba nút chơi trong hốc. ===== */
  var TINT = { hero: '#d3dcff', boo: '#ffd0e0', kairos: '#ffd9c7', lumina: '#e4d0ff', aether: '#c6f0ea', cat_mecha: '#e9d2b8', fox_quantum: '#cdc6f2', lion_zen: '#cdeed8', dragon_gold: '#ffe2a2', kuro: '#bcc6da', hac_long: '#c9bdd9' };
  function U(n) { return 'calc(var(--u)*' + n + ')'; }
  var P = 'html:root:root body.bd-room ';
  var SKYID = 'bdr-sky';
  var CSS = '' +
    'body.bd-room{--u:calc(min(100vw,460px,100dvh*1376/2981)/1376);--ox:max(0px,calc((var(--u)*1376 - 100vw)/2));--cyt:calc(max(0px,calc(var(--u)*2981 - 100dvh))*.3);--cyb:calc(max(0px,calc(var(--u)*2981 - 100dvh))*.7);background:var(--bdr-floor,#d8d4ca)!important;overflow:hidden}@media (max-width:600px){body.bd-room{--u:calc(max(min(100vw,460px),min(100dvh*1376/2981,460px))/1376)}}html:root:root:has(body.bd-room){background:linear-gradient(rgba(16,12,34,.38),rgba(16,12,34,.38)),url(' + BASE + 'assets/scene/phong_sinh_hoat_chung.webp) center/cover no-repeat var(--bdr-floor,#d8d4ca)!important}' +
    P + '.pastel-backdrop,' + P + '#kd-wbg{display:none!important}' +
    P + '.app-shell{max-width:none;height:auto;display:block}' +
    P + '.bd-wrap{position:relative;display:block;width:' + U(1376) + ';height:' + U(2981) + ';margin:calc(var(--cyt)*-1) 0 0 calc((100vw - var(--u)*1376)/2);padding:0;gap:0;overflow:hidden}' +
    '#' + SKYID + '{position:absolute;left:0;top:0;right:0;bottom:0;z-index:0;overflow:hidden;pointer-events:none}#' + SKYID + ' .bg{position:absolute;inset:0}' +
    '.bdr-tint{position:absolute;left:0;top:0;right:0;bottom:0;z-index:1;pointer-events:none;background:var(--bdr-c,#d3dcff);mix-blend-mode:multiply;-webkit-mask:url(' + BASE + 'assets/scene/phong_sinh_hoat_chung_mask.webp) 0 0/100% 100% no-repeat;mask:url(' + BASE + 'assets/scene/phong_sinh_hoat_chung_mask.webp) 0 0/100% 100% no-repeat}' +
    P + '.bd-top{position:absolute;z-index:9;left:var(--ox);right:var(--ox);top:var(--cyt);padding:max(10px,env(safe-area-inset-top)) 16px 0}' +
    P + '.bd-stage{position:absolute!important;z-index:3;left:0;top:0;right:0;bottom:0;height:auto!important;margin:0!important;perspective:none;pointer-events:none}' +
    P + '.bd-stage::before,' + P + '.bd-stage::after,' + P + '.bd-spot,' + P + '.bd-disc{display:none!important}' +
    P + '.bd-char{position:absolute;pointer-events:auto;z-index:3;left:' + U(688) + '!important;top:' + U(560) + '!important;bottom:auto!important;width:' + U(500) + '!important;height:' + U(500) + '!important;margin-left:' + U(-250) + '!important;animation:none}' +
    P + '.bd-char .comp-avatar{border:0!important;background:none!important;box-shadow:none!important;overflow:visible}' +
    P + '.bd-char .comp-avatar svg{overflow:visible;filter:drop-shadow(0 3px 5px rgba(40,30,60,.35))}' +
    P + '.bd-coin{background:linear-gradient(180deg,#fff,#e9e2ff)!important;border:0!important;box-shadow:0 3px 0 #a99fd6,0 6px 10px rgba(40,20,80,.28),inset 0 1px 0 #fff!important;padding:7px 14px 7px 11px;transition:transform .08s,box-shadow .08s}' +
    P + '.bd-coin:active{transform:translateY(2px);box-shadow:0 1px 0 #a99fd6,inset 0 1px 0 #fff!important}' +
    P + '.bd-top .btn-text-back{background:linear-gradient(180deg,rgba(150,120,255,.6),rgba(70,50,150,.78))!important;color:#fff!important;border:1.5px solid rgba(200,180,255,.65)!important;box-shadow:0 3px 0 #1d1250,0 6px 10px rgba(30,15,70,.32),inset 0 1px 0 rgba(255,255,255,.45)!important;transition:transform .08s,box-shadow .08s}' +
    P + '.bd-top .btn-text-back:active{transform:translateY(3px);box-shadow:0 0 0 #1d1250,inset 0 1px 0 rgba(255,255,255,.3)!important}' +
    /* tên + tâm trạng */
    P + '.bd-plate{position:absolute;z-index:5;left:50%;transform:translateX(-50%);top:' + U(382) + ';width:max-content;min-width:' + U(560) + ';max-width:' + U(1030) + ';box-sizing:border-box;margin:0;padding:' + U(14) + ' ' + U(28) + ';flex-direction:row;gap:' + U(22) + ';border-radius:' + U(50) + ';border:' + U(5) + ' solid rgba(255,255,255,.3);background:rgba(64,54,74,.84);box-shadow:0 8px 20px rgba(40,20,60,.28),inset 0 1px 0 rgba(255,255,255,.3)}' +
    P + '.bd-plate h1{font:800 max(18px,' + U(84) + ')/1.05 "Be Vietnam Pro",system-ui,sans-serif;text-transform:uppercase;color:#ffd35a!important;-webkit-text-fill-color:#ffd35a!important;text-shadow:0 2px 0 rgba(150,90,10,.7),0 0 8px rgba(255,190,70,.35)!important;white-space:nowrap}' +
    P + '.bd-mood,' + P + '.bd-mood.warn{white-space:nowrap;flex:none;font-size:max(11px,' + U(34) + ');background:rgba(255,255,255,.14)!important;border:1px solid rgba(255,255,255,.3)!important;color:#fff!important}' +
    /* lời nói: màn hình kính ngay dưới bạn ấy */
    P + '.bd-say.comp-bubble{position:absolute;z-index:5;left:' + U(250) + ';top:' + U(1068) + ';width:' + U(876) + ';height:' + U(300) + ';max-width:none;box-sizing:border-box;margin:0;padding:' + U(16) + ' ' + U(34) + ';display:flex;align-items:center;justify-content:flex-start;overflow:hidden;border-radius:' + U(34) + ';background:linear-gradient(rgba(8,30,52,.78),rgba(12,22,50,.78))!important;border:1.5px solid rgba(127,240,224,.8)!important;color:#dffffb!important;text-shadow:0 0 6px rgba(0,255,230,.55);text-align:left;font:700 max(12.5px,' + U(40) + ')/1.3 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 0 14px rgba(0,240,220,.4),inset 0 0 14px rgba(0,240,220,.16)!important}' +
    P + '.bd-say.comp-bubble::before{content:"";position:absolute;inset:0;left:0;top:0;width:auto;height:auto;margin:0;border:0;border-radius:0;transform:none;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(127,240,224,.07) 0 1px,transparent 1px 3px)}' +
    'body.bd-room .bd-say.comp-bubble span::after{content:"";display:inline-block;width:' + U(18) + ';height:' + U(38) + ';margin:0 0 ' + U(-6) + ' ' + U(8) + ';background:#7ff0e0;box-shadow:0 0 6px #7ff0e0;animation:bdCaret .9s steps(2) infinite}' +
    '@keyframes bdCaret{50%{opacity:0}}@media (prefers-reduced-motion:reduce){body.bd-room .bd-say.comp-bubble span::after{animation:none}}' +
    /* hàng nút dưới cùng nằm trên sàn */
    P + '.bd-tools{position:absolute;z-index:8;left:var(--ox);right:var(--ox);top:auto;bottom:calc(max(var(--navb,56px),env(safe-area-inset-bottom,0px)) + var(--cyb));margin:0;gap:0;padding:0 14px;justify-content:space-around;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    P + '.bd-tools button{flex:0 0 auto;width:84px;flex-direction:column;gap:3px!important;min-height:0;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;font-size:11.5px;font-weight:800;color:#3a2a62!important;text-shadow:0 1px 2px rgba(255,255,255,.7)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    P + '.bd-tools button .bd3i{width:46px;height:46px;border:0;background:none!important;box-shadow:none!important;border-radius:0}' +
    P + '.bd-tools button .bd3i .bd3img{width:46px;height:46px}' +
    '@media (max-height:760px){' + P + '.bd-tools button{flex-direction:row;width:auto;gap:5px!important;font-size:11px;align-items:center}' + P + '.bd-tools button .bd3i,' + P + '.bd-tools button .bd3i .bd3img{width:30px;height:30px}}' +
    /* ba ly nước trên mặt bàn, ba nút chơi trong hốc: .bd-body phủ cả khung, từng phần đặt theo toạ độ ảnh */
    P + '.bd-body{position:absolute;z-index:6;left:0;top:0;right:0;bottom:0;margin:0;padding:0;overflow:visible;display:block;background:none!important;border:0!important;box-shadow:none!important;pointer-events:none;border-radius:0}' +
    P + '.bd-body *{pointer-events:auto}' +
    P + '.bd-sec{position:absolute;left:0;right:0;margin:0;padding:0}' +
    P + '.bd-sec:last-child{display:none}' +
    P + '.bd-sec h2{position:absolute;display:flex;align-items:center;justify-content:center;gap:10px;margin:0;padding:3px 12px;border-radius:999px;background:rgba(255,255,255,.66);border:0.5px solid rgba(255,255,255,.9);color:#2a1d45!important;font:800 max(11px,' + U(38) + ')/1.1 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}' +
    P + '.bd-sec h2 small{font:700 max(10px,' + U(32) + ')/1 "Be Vietnam Pro",system-ui,sans-serif;color:rgba(42,29,69,.75)!important;display:inline-flex;align-items:center;gap:4px}' +
    P + '.bd-dots i{width:7px;height:7px;background:rgba(42,29,69,.2)}' + P + '.bd-dots i.on{background:#f0a722;box-shadow:0 0 0 2px rgba(246,199,107,.35)}' +
    /* phần 1: đồ uống */
    P + '.bd-sec:nth-child(1){top:0;height:0}' +
    P + '.bd-sec:nth-child(1) h2{left:' + U(120) + ';top:' + U(1672) + '}' +
    P + '.bd-sec:nth-child(1) .care-cap{position:absolute;left:' + U(120) + ';right:' + U(120) + ';top:' + U(1728) + ';margin:0;text-align:center;font:800 max(13px,' + U(42) + ')/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#fff!important;text-shadow:0 1px 4px rgba(0,0,0,.55)}' +
    P + '.bd-sec:nth-child(1) .care-drinks{position:absolute;left:' + U(120) + ';right:' + U(120) + ';width:auto;top:' + U(1790) + ';display:flex;flex-wrap:nowrap;gap:10px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;margin:0;padding:4px 2px}' +
    P + '.bd-sec .care-drink{flex:0 0 auto;width:64px;height:64px;min-height:0;padding:0;display:flex;align-items:center;justify-content:center;border-radius:16px!important;overflow:hidden;background:rgba(255,255,255,.78)!important;border:0.5px solid #fff!important;color:#2a1d45!important;box-shadow:0 5px 0 rgba(120,110,100,.35),0 8px 12px rgba(60,40,90,.22)!important;clip-path:none!important}' +
    P + '.bd-sec .care-drink.on{border-color:#7c5ce0!important}' +
    P + '.bd-sec .care-drink::before{display:none}' +
    P + '.bd-sec .care-drink svg{width:50px;height:50px;flex:none;filter:none}' +
    P + '.bd-sec .quest-note{margin:0;text-align:center;color:#3a2a62!important;font:700 max(11px,' + U(34) + ')/1.3 "Be Vietnam Pro",system-ui,sans-serif}' +
    P + '.bd-sec .bd-calm{position:absolute;left:' + U(920) + ';top:' + U(1668) + ';width:' + U(340) + ';margin:0;padding:0;min-height:0;height:' + U(70) + ';font-size:max(11px,' + U(32) + ')}' +
    /* phần 2: chơi trong hốc */
    P + '.bd-sec:nth-child(2){top:0;height:0}' +
    P + '.bd-sec:nth-child(2) h2{left:50%;transform:translateX(-50%);top:' + U(2050) + ';width:' + U(1000) + ';justify-content:space-between;box-sizing:border-box;padding:3px 14px}' +
    P + '.bd-sec:nth-child(2) .bd-flow{display:none}' +
    P + '.bd-sec:nth-child(2) .bd-plays{position:absolute;left:' + U(96) + ';width:' + U(1190) + ';top:' + U(2198) + ';display:grid;grid-template-columns:repeat(3,1fr);gap:' + U(48) + ';margin:0}' +
    P + '.bd-sec:nth-child(2) .bd-foot{position:absolute;left:' + U(120) + ';right:' + U(120) + ';top:' + U(2520) + ';margin:0;text-align:center;font:700 max(10px,' + U(30) + ')/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#3a2a62!important}' +
    P + '.bd-switch.mini{font-size:max(10px,' + U(30) + ');color:rgba(42,29,69,.85)!important}' +
    P + '.bd-switch.mini .sw{width:30px;height:18px}' + P + '.bd-switch.mini .sw::after{width:12px;height:12px}' + P + '.bd-switch.mini[aria-checked="true"] .sw::after{transform:translateX(12px)}' +
    P + '.bd-play{height:' + U(282) + ';min-height:0;flex-direction:column;justify-content:center;align-items:center;gap:3px;padding:4px 3px;border-radius:14px!important;overflow:hidden;clip-path:none!important;background:rgba(255,255,255,.78)!important;border:0.5px solid #fff!important;color:#2a1d45!important;box-shadow:0 4px 0 rgba(120,100,80,.4),0 6px 10px rgba(60,40,90,.22)!important}' +
    P + '.bd-play b{font-size:max(11.5px,' + U(40) + ')}' +
    P + '.bd-play span{display:none;color:#5a4a80!important}' +
    P + '.bd-play.ask span,' + P + '.bd-play.locked span{display:block;font-size:max(9.5px,' + U(28) + ')}' +
    P + '.bd-play svg,' + P + '.bd-play .bd3a{width:max(34px,' + U(120) + ');height:max(34px,' + U(120) + ');flex:none;filter:none}' +
    P + '.bd-play.locked{background:rgba(255,255,255,.55)!important;border:1px dashed rgba(76,54,136,.35)!important;box-shadow:none!important}' +
    /* ba nút đã mở: ảnh nền ô màu, tên nằm đáy ô */
    P + '.bd-play[data-act]:not(.locked):not(.ask){position:relative;padding:0!important;justify-content:flex-end;background-color:#7a3fd0!important;background-repeat:no-repeat!important;background-size:cover!important;background-position:50% 30%!important;border:1px solid rgba(255,255,255,.55)!important;box-shadow:0 4px 0 rgba(60,30,110,.55),0 6px 10px rgba(40,20,90,.3)!important}' +
    P + '.bd-play[data-act=dance]:not(.locked):not(.ask){background-image:url(' + BASE + 'assets/art/kd_bd_nhay.webp)!important;background-color:#8a45d8!important}' +
    P + '.bd-play[data-act=sing]:not(.locked):not(.ask){background-image:url(' + BASE + 'assets/art/kd_bd_hat.webp)!important;background-color:#d3a53a!important}' +
    P + '.bd-play[data-act=dj]:not(.locked):not(.ask){background-image:url(' + BASE + 'assets/art/kd_bd_dj.webp)!important;background-color:#5a58d6!important}' +
    P + '.bd-play[data-act]:not(.locked):not(.ask) .bd3img,' + P + '.bd-play[data-act]:not(.locked):not(.ask) svg{display:none}' +
    P + '.bd-play[data-act]:not(.locked):not(.ask) b{display:block;width:100%;box-sizing:border-box;padding:12px 0 5px;background:linear-gradient(transparent,rgba(30,10,80,.55));color:#fff!important;text-shadow:0 1px 3px rgba(20,10,60,.6)}' +
    P + '.bd-play[data-act]:not(.locked):not(.ask) span{display:none}' +
    P + '.bd-play.ask{background:#fbe6b0!important;border:1.5px solid #e0a830!important;color:#4a3208!important}' +
    '.bd-play:active,.care-drink:active{transform:translateY(3px)}';

  var TINT_ON = false;   /* anh chọn giữ phòng màu trắng gốc cho mọi bạn; bật lên để đổi màu theo từng bạn (cần ảnh mặt nạ phong_sinh_hoat_chung_mask.webp) */
  var skyEl = null, skyHost = null, tintC = '#ffffff';
  function hexRgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mountSky() {
    var wrap = document.querySelector('.bd-wrap'); if (!wrap || document.getElementById(SKYID)) return;
    var host = document.createElement('div'); host.id = SKYID; wrap.insertBefore(host, wrap.firstChild); skyHost = host;
    if (TINT_ON) { var tn = document.createElement('div'); tn.className = 'bdr-tint'; wrap.insertBefore(tn, host.nextSibling); }
    var go = function () {
      if (!window.KDSky || !skyHost) return;
      var sst = document.createElement('style'); sst.id = 'bdr-sky-css'; sst.textContent = KDSky.css.replace(/#kd-scene/g, '#' + SKYID); document.head.appendChild(sst);
      skyEl = KDSky.build('', 360, 'phong_sinh_hoat_chung', true); skyEl.style.opacity = 1; skyHost.appendChild(skyEl);
      tick(true);
      setInterval(function () { if (!document.hidden) tick(false); }, 60000);
      document.addEventListener('visibilitychange', function () { skyHost.classList.toggle('paused', document.hidden); if (!document.hidden) tick(true); });
      window.addEventListener('resize', function () { tick(true); });
    };
    if (window.KDSky) go(); else { window.KD_SCENE_API_ONLY = true; var sj = document.createElement('script'); sj.src = BASE + 'shared/kd_scene.js'; sj.onload = go; document.head.appendChild(sj); }
  }
  function fitName() {
    var h = document.getElementById('care-title'); if (!h) return;
    var n = (h.textContent || '').length;
    h.style.fontSize = n > 17 ? 'max(13px,' + U(56) + ')' : n > 12 ? 'max(15px,' + U(68) + ')' : '';
  }
  function watchName() { var h = document.getElementById('care-title'); if (!h || h._bdrW) return; h._bdrW = 1; try { new MutationObserver(fitName).observe(h, { childList: true, characterData: true, subtree: true }); } catch (e) {} fitName(); }
  function tick(first) { try { if (skyEl && window.KDSky) KDSky.tick(skyEl, first, skyHost, { box: [0.05, 0.13, 0.95, 0.46], tint: .5 }); } catch (e) {} }

  function apply() {
    var w = WORLD[mid()] || mid();
    if (!document.body) return;
    var st = document.createElement('style'); st.id = 'kd-bdscene-css'; st.textContent = CSS;
    if (!document.getElementById('kd-bdscene-css')) document.head.appendChild(st);
    tintC = TINT_ON ? (TINT[w] || TINT.hero) : '#ffffff';
    var c = hexRgb(tintC), f = [216, 212, 202];   /* sàn trắng nhân màu của bạn ấy: phần ngoài khung ảnh (máy ngắn/rộng) khớp màu phòng */
    document.body.style.setProperty('--bdr-c', tintC);
    document.documentElement.style.setProperty('--bdr-floor', 'rgb(' + [216, 212, 202].map(function (v, i) { return Math.round(v * hexRgb(tintC)[i] / 255); }).join(',') + ')');
    document.body.style.setProperty('--bdr-floor', 'rgb(' + f.map(function (v, i) { return Math.round(v * c[i] / 255); }).join(',') + ')');
    document.body.classList.remove('bd-scene');
    document.body.classList.add('bd-room');
    mountSky(); watchName();
  }
  window.KDBdScene.apply = apply;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
  window.addEventListener('load', function () { setTimeout(apply, 50); });

  /* chữ đánh lên màn hình từng chữ một: ai đổi câu trong bong bóng thì câu mới được đánh lại từ đầu */
  (function () {
    var rm = false; try { rm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) {}
    function hook() {
      var bb = document.getElementById('comp-bubble'); if (!bb || bb._kdTy) return !!bb;
      bb._kdTy = 1;
      var last = '', ti = 0, mo = null;
      function put(sp, v) { sp.textContent = v; try { mo.takeRecords(); } catch (e) {} }   /* chính mình ghi thì bỏ qua, không tự kích lại */
      function go() {
        var sp = bb.querySelector('span'); if (!sp) return;
        var t = sp.textContent; if (t === last) return;
        last = t; clearInterval(ti);
        if (rm || !t) return;
        var i = 0; put(sp, '');
        ti = setInterval(function () { i++; put(sp, t.slice(0, i)); if (i >= t.length) clearInterval(ti); }, 30);
      }
      try { mo = new MutationObserver(go); mo.observe(bb, { childList: true, characterData: true, subtree: true }); } catch (e) {}
      go(); return true;
    }
    if (!hook()) { var n = 0, iv = setInterval(function () { if (hook() || ++n > 60) clearInterval(iv); }, 250); }
  })();
})();
