/* ===== kd_shop3d.js: giao diện mới cho CỬA HÀNG (Test nhanh/bao_cao_tong_hop.html?shop=1) =====
   Toàn màn hình: bạn đồng hành đứng trong thế giới của mình, biển neon "TIỆM CỦA ...", bảng tối bo cong phía dưới,
   thẻ vật phẩm viền neon cyan sang vàng, icon 3D, nút Mua cam. Chỉ là lớp giao diện phủ lên: không đụng logic mua bán.
   Các bảng đặc biệt (Điện Danh Dự, Đại, Du lịch) giữ giao diện riêng. */
(function () {
  'use strict';
  try { document.documentElement.setAttribute('data-ks3', '1'); } catch (e) {}
  if (window.KDShop3d) return; window.KDShop3d = 1;
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/shared\/kd_shop3d\.js.*$/, '');
  var S = '#kdrive-shop-modal:not(.sp-dien):not(.sp-dai):not(.sp-dien-old):not(.sp-trip)';
  var FONT = '"Be Vietnam Pro",system-ui,sans-serif';
  var NEON = 'linear-gradient(rgba(26,28,52,.88),rgba(26,28,52,.88)) padding-box,linear-gradient(135deg,#27f0e0,#ffd35a) border-box';
  var ORANGE = 'linear-gradient(135deg,#FFB020,#FF6A00)';
  var CSS = '' +
    S + '{align-items:stretch;justify-content:center;background:#16122c;padding:0}' +
    S + ' .shop{position:relative;width:100%;max-width:460px;height:100%;max-height:none;margin:0 auto;padding:0;gap:0;background:none;border-radius:0;color:#fff;overflow:hidden}' +
    S + ' .shop-h{display:none!important}' +
    S + ' .shop-chips{position:absolute;top:max(56px,calc(env(safe-area-inset-top) + 46px));right:14px;z-index:5;margin:0}' +
    S + ' .shop-chips .coin{background:rgba(255,255,255,.9);color:#2a2150;font-size:13px;padding:10px 14px;border-radius:999px;box-shadow:0 4px 12px rgba(10,5,30,.25)}' +
    S + ' .ksh-back{position:absolute;top:max(54px,calc(env(safe-area-inset-top) + 44px));left:14px;z-index:5;height:44px;padding:0 18px;border-radius:999px;border:2px solid rgba(160,130,255,.7);background:rgba(58,46,108,.58);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:800 15px/1 ' + FONT + ';cursor:pointer}' +
    S + ' .ksh-sign{position:absolute;z-index:4;left:50%;transform:translateX(-50%);top:max(112px,calc(env(safe-area-inset-top) + 102px));max-width:86%;width:max-content;text-align:center;padding:10px 22px;border-radius:22px;background:rgba(22,18,44,.92);border:3px solid #7ff0e0;box-shadow:0 0 18px rgba(0,240,220,.55),inset 0 0 14px rgba(0,240,220,.18);color:#ffd35a;text-transform:uppercase;font:800 22px/1.15 ' + FONT + ';text-shadow:0 0 10px rgba(255,170,40,.65),0 2px 0 #b86a10;pointer-events:none}' +
    /* sân khấu: bạn đồng hành đứng trong thế giới của mình */
    S + ' .shop-stage{position:relative;flex:none;height:clamp(340px,44vh,400px)!important;margin:0;border:0;border-radius:0;padding:168px 0 78px;box-sizing:border-box;align-items:flex-end;background-color:#2a2150;background-image:var(--ksh-bg,none)!important;background-size:cover!important;background-position:center bottom!important}' +
    S + ' .shop-stage::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(12,10,28,.3),rgba(12,10,28,0) 34%)}' +
    S + ' .shop-stage .stg-av{margin-top:0}' +
    S + ' .shop-stage .stg-w{display:none}' +
    S + ' .shop-stage .stg-x{top:auto;bottom:46px;right:14px;border:2px solid rgba(127,240,224,.7);background:rgba(22,18,44,.78)}' +
    S + ' .shop-stage .stg-tags{left:14px;right:auto;bottom:46px;max-width:52%;text-align:left;background:rgba(22,18,44,.78);border-radius:12px;padding:6px 10px}' +
    /* bảng tối phía dưới */
    S + ' .ksh-panel{position:relative;z-index:2;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:8px;margin-top:-28px;background:#16122c;border-top:1px solid rgba(255,255,255,.1);border-radius:26px 26px 0 0;box-shadow:0 -12px 34px rgba(10,5,30,.4);padding:14px 14px calc(12px + env(safe-area-inset-bottom,0px))}' +
    S + ' .shop:has(.shop-stage[style*="display: none"]) .ksh-sign{display:none}' +
    S + ' .shop:has(.shop-stage[style*="display: none"]) .ksh-panel{margin-top:0;padding-top:70px}' +
    S + ' .shop-list{flex:1 1 auto;min-height:0;max-height:none;gap:10px;padding:2px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.3) transparent}' +
    S + ' .shop-list::-webkit-scrollbar{width:5px}' + S + ' .shop-list::-webkit-scrollbar-thumb{background:rgba(255,255,255,.3);border-radius:3px}' + S + ' .shop-list::-webkit-scrollbar-track{background:transparent}' +
    S + ' .stab{background:rgba(255,255,255,.08);color:#fff;border:1.5px solid rgba(255,255,255,.12)}' +
    S + ' .stab.on{background:' + ORANGE + ';border-color:transparent;color:#2a1200;box-shadow:0 4px 12px rgba(255,120,0,.4)}' +
    S + ' .shop-sec{color:#9be9ff}' +
    S + ' .shop-item:not(.hl-vip){padding:10px 12px;border-radius:18px;border:2px solid transparent!important;color:#fff;background:' + NEON + '!important;box-shadow:0 6px 16px rgba(8,4,28,.35)}' +
    S + ' .shop-item.using:not(.hl-vip),' + S + ' .shop-item.trying:not(.hl-vip){box-shadow:0 0 0 2px rgba(255,211,90,.55),0 0 16px rgba(255,211,90,.3)!important}' +
    S + ' .si-t b{color:#fff}' + S + ' .si-t span{color:rgba(255,255,255,.68)}' +
    S + ' .pv-ic,' + S + ' .pv-pig{background:radial-gradient(circle,rgba(255,210,120,.28),rgba(255,210,120,0) 72%)}' +
    S + ' .pv-ic svg{filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}' +
    S + ' .buy{background:' + ORANGE + ';color:#2a1200;border-radius:12px;box-shadow:0 3px 0 #b83c00,0 6px 12px rgba(255,100,0,.3)}' +
    S + ' .buy.owned{background:transparent;border:1.5px solid rgba(127,240,224,.6);color:#9be9ff;box-shadow:none}' +
    S + ' .buy.try{background:transparent!important;border:1.5px solid rgba(127,240,224,.6)!important;color:#9be9ff!important;box-shadow:none!important}' + S + ' .buy.try.on{background:' + ORANGE + '!important;color:#2a1200!important;border-color:transparent!important}' + S + ' .ibtn{background:rgba(255,255,255,.9);color:#2a2150;border-color:transparent}' +
    S + ' .buy:disabled,' + S + ' .buy[disabled]{opacity:1;background:rgba(255,255,255,.1);color:rgba(255,255,255,.62);border:1.5px solid rgba(255,255,255,.14);box-shadow:none}' +
    S + ' .dsub-bar,' + S + ' .stabs{scrollbar-width:none}' + S + ' .dsub-bar::-webkit-scrollbar{display:none}' +
    S + ' .shop-foot{gap:10px;flex:none}' +
    S + ' .shop-foot .btn{flex:1;border-radius:16px;font-weight:800}' +
    'html:root:root ' + S + ' .shop-foot .btn.sec{border:2px solid transparent!important;color:#fff!important;background:' + NEON + '!important;box-shadow:none!important}' +
    'html:root:root ' + S + ' .shop-foot .btn.pri{background:' + ORANGE + '!important;color:#2a1200!important;border:0!important;box-shadow:0 3px 0 #b83c00!important}' +
    /* nút nổi khối */
    'html:root:root ' + S + ' .buy:not(.owned):not(.try):not(:disabled):not([disabled]),html:root:root ' + S + ' .buy.try.on,html:root:root ' + S + ' .shop-foot .btn.pri,html:root:root ' + S + ' .stab.on{position:relative;overflow:hidden;background:linear-gradient(180deg,#fff0a8 0%,#ffd34d 46%,#f29a0c 100%)!important;color:#4a2a00!important;border:1px solid #ffe9a0!important;font-weight:800!important;text-shadow:0 1px 0 rgba(255,255,255,.45);box-shadow:0 4px 0 #a85d05,0 7px 12px rgba(80,40,0,.3),inset 0 1px 0 rgba(255,255,255,.75)!important;transition:transform .08s,box-shadow .08s}' +
    'html:root:root ' + S + ' .buy:not(.owned):not(.try):not(:disabled):not([disabled])::before,html:root:root ' + S + ' .buy.try.on::before,html:root:root ' + S + ' .shop-foot .btn.pri::before,html:root:root ' + S + ' .stab.on::before{content:"";position:absolute;left:8%;right:8%;top:2px;height:42%;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.65),rgba(255,255,255,0));pointer-events:none}' +
    'html:root:root ' + S + ' .buy:not(.owned):not(.try):not(:disabled):not([disabled]):active,html:root:root ' + S + ' .buy.try.on:active,html:root:root ' + S + ' .shop-foot .btn.pri:active,html:root:root ' + S + ' .stab.on:active{transform:translateY(3px);box-shadow:0 1px 0 #a85d05,0 3px 6px rgba(80,40,0,.3),inset 0 1px 0 rgba(255,255,255,.6)!important}' +
    'html:root:root ' + S + ' .buy.owned,html:root:root ' + S + ' .buy.try:not(.on){background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.05))!important;box-shadow:0 3px 0 rgba(10,6,40,.6),inset 0 1px 0 rgba(255,255,255,.3)!important;transition:transform .08s,box-shadow .08s}' +
    'html:root:root ' + S + ' .buy.owned:active,html:root:root ' + S + ' .buy.try:not(.on):active{transform:translateY(2px);box-shadow:0 1px 0 rgba(10,6,40,.6)!important}' +
    'html:root:root ' + S + ' .buy:disabled,html:root:root ' + S + ' .buy[disabled]{box-shadow:inset 0 2px 5px rgba(0,0,0,.3)!important}' +
    'html:root:root ' + S + ' .stab:not(.on){background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.05));box-shadow:0 3px 0 rgba(10,6,40,.55),inset 0 1px 0 rgba(255,255,255,.25);transition:transform .08s,box-shadow .08s}' +
    'html:root:root ' + S + ' .stab:not(.on):active{transform:translateY(2px);box-shadow:0 1px 0 rgba(10,6,40,.55)}' +
    'html:root:root ' + S + ' .shop-foot .btn.sec{background:linear-gradient(rgba(60,48,120,.9),rgba(30,24,70,.92)) padding-box,linear-gradient(135deg,#27f0e0,#ffd35a) border-box!important;box-shadow:0 4px 0 rgba(10,6,40,.7),0 8px 14px rgba(10,5,30,.3),inset 0 1px 0 rgba(255,255,255,.2)!important;transition:transform .08s,box-shadow .08s}' +
    'html:root:root ' + S + ' .shop-foot .btn.sec:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(10,6,40,.7)!important}' +
    'html:root:root ' + S + ' .shop-foot .btn.pri{box-shadow:0 4px 0 #a85d05,0 7px 12px rgba(80,40,0,.3),inset 0 1px 0 rgba(255,255,255,.75)!important}' +
    'html:root:root ' + S + ' .ksh-back{background:linear-gradient(180deg,rgba(104,86,170,.78),rgba(54,42,110,.82));border-color:rgba(190,165,255,.85);box-shadow:0 4px 0 rgba(26,16,70,.65),0 8px 14px rgba(20,10,60,.3),inset 0 1px 0 rgba(255,255,255,.3);transition:transform .08s,box-shadow .08s}' +
    'html:root:root ' + S + ' .ksh-back:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(26,16,70,.65)}';


  /* ===== Tiệm của Baby Boo: ảnh khung tiệm (quầy kính, kệ) + ô cửa sổ giữa hiện thế giới của bạn, vật phẩm xếp lưới 3 cột ===== */
  var B = S + '.ksh-boo';
  var FR = 'url(' + BASE + 'assets/shop/boo_frame.webp)';
  var CSSB = '' +
    S + ' .ksh-say{display:none}' +
    B + ' .shop{--W:min(100vw,460px);--u:calc(var(--W)/1408);background:#16122c}' +
    B + ' .shop::before{content:"";position:absolute;z-index:0;left:calc(var(--u)*190);top:calc(var(--u)*390);width:calc(var(--u)*1025);height:calc(var(--u)*965);background:var(--ksh-bg) center 64%/cover no-repeat}' +
    B + ' .shop::after{content:"";position:absolute;z-index:0;left:0;right:0;top:calc(var(--u)*1850);bottom:0;background:linear-gradient(#3a2848,#16122c 60%)}' +
    B + ' .shop-stage{position:absolute!important;z-index:1;left:0;top:0;width:100%;height:calc(var(--u)*1900)!important;margin:0!important;padding:0 0 calc(var(--u)*390)!important;background:none!important;overflow:visible!important;justify-content:center}' +
    B + ' .shop-stage::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:' + FR + ' 0 0/100% 100% no-repeat}' +
    B + ' .shop-stage::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;background:' + FR + ' 0 0/100% 100% no-repeat;clip-path:inset(70.5% 18.7% 20% 12.1%);opacity:.5}' +
    B + ' .shop-stage .stg-av{position:relative;z-index:2;transform:scale(3.9)!important;transform-origin:50% 100%;margin:0 calc(var(--u)*94) 0 0}' +
    B + ' .shop-stage .stg-av .pv-circ{width:46px;height:46px;border:0!important;border-radius:0;background:none!important;box-shadow:none!important;overflow:visible}' +
    B + ' .shop-stage .stg-av .pv-circ svg{overflow:visible;filter:drop-shadow(0 3px 5px rgba(60,20,60,.35))}' +
    B + ' .shop-stage .stg-tags{z-index:4;left:3%;right:auto;top:calc(var(--u)*800);bottom:auto;max-width:36%}' +
    B + ' .shop-stage .stg-x{z-index:4;left:3%;right:auto;top:calc(var(--u)*1000);bottom:auto}' +
    B + ' .ksh-sign{top:calc(var(--u)*425);width:calc(var(--u)*850);max-width:none;box-sizing:border-box;padding:calc(var(--u)*30) 0;border-radius:calc(var(--u)*56);border-width:calc(var(--u)*9);font-size:calc(var(--u)*112);line-height:1.06;letter-spacing:-.01em}' +
    B + ' .ksh-sign.long{font-size:calc(var(--u)*84)}' +
    B + ' .ksh-say{display:block;position:absolute;z-index:4;left:calc(var(--u)*830);top:calc(var(--u)*850);width:calc(var(--u)*520);box-sizing:border-box;padding:calc(var(--u)*30) calc(var(--u)*36);border-radius:calc(var(--u)*52);background:#fff3ee;color:#2a1d3a;font:700 calc(var(--u)*46)/1.25 ' + FONT + ';box-shadow:0 6px 16px rgba(60,20,60,.25);pointer-events:none}' +
    B + ' .ksh-say::after{content:"";position:absolute;left:calc(var(--u)*50);bottom:calc(var(--u)*-34);border:calc(var(--u)*22) solid transparent;border-top:calc(var(--u)*36) solid #fff3ee;border-bottom:0}' +
    B + ' .ksh-panel{position:absolute;left:0;right:0;bottom:0;top:calc(var(--u)*1705);margin:0;z-index:5}' +
    B + ' .shop-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-content:start}' +
    B + ' .shop-list>:not(.shop-item),' + B + ' .shop-list>.shop-item.sh2,' + B + ' .shop-list>.shop-item[style*="display:block"],' + B + ' .shop-list>.shop-item:has(.pv-q){grid-column:1/-1}' +
    B + ' .shop-list>.shop-item:not(.sh2):not(.hl-vip):not(:has(.pv-q)){position:relative;flex-direction:column;align-items:center;text-align:center;gap:5px;padding:10px 6px 8px;border-radius:18px}' +
    B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .si-t{flex:none;width:100%}' +
    B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .si-t b{font-size:12.5px;line-height:1.25;min-height:2.5em;display:flex;align-items:center;justify-content:center}' +
    B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .si-t span{display:none}' +
    B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .pv-ic,' + B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .pv-bg,' + B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .pv-w{width:64px;height:64px}' +
    B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .buy{width:100%;min-height:36px;padding:0 4px;font-size:13px}' +
    B + ' .shop-list>.shop-item .ibtn{position:absolute;top:5px;right:5px}';
  CSS += CSSB;
  /* Trang nhúng trong Hành trình (embed=1) không phải tiệm: ẩn nút Trở về ma, biển hiệu, lời chào (bấm nhầm sẽ nạp lại cả Trạm điều phối trong khung) */
  CSS += 'html.kd-embed .ksh-back,html.kd-embed .ksh-sign,html.kd-embed .ksh-say{display:none!important}';
  try { if (/[?&]embed=1(&|$)/.test(location.search)) document.documentElement.classList.add('kd-embed'); } catch (x) {}
  /* bạn có ảnh cảnh riêng (assets/scene): dùng nguyên ảnh làm khung tiệm, không đục cửa sổ thế giới */
  var SC = 'url(' + BASE + 'assets/scene/kairos.webp)';
  var HUE = {kairos:'hue-rotate(245deg) saturate(1.15) brightness(.62) contrast(1.2)',hero:'hue-rotate(212deg) saturate(.8)',boo:'hue-rotate(305deg) saturate(.9)',lumina:'hue-rotate(268deg) saturate(.85)',aether:'hue-rotate(168deg) saturate(.75) brightness(1.04)',cat_mecha:'hue-rotate(195deg) saturate(.85)',fox_quantum:'hue-rotate(285deg) saturate(.9)',lion_zen:'saturate(.45) brightness(1.04)',dragon_gold:'hue-rotate(42deg) saturate(1.1)',kuro:'hue-rotate(28deg) saturate(.9) brightness(.82)',hac_long:'hue-rotate(268deg) saturate(.8) brightness(.55)',tam_long:'hue-rotate(268deg) saturate(.8) brightness(.55)',thu_ho:'hue-rotate(268deg) saturate(.8) brightness(.55)',long_vuong:'hue-rotate(268deg) saturate(.8) brightness(.55)'};
  var KR2, KR = S + '.ksh-boo .shop::before{content:"";display:block;position:absolute;z-index:0;left:0;top:0;width:100%;height:100%;background:var(--ksh-bg) center bottom/cover no-repeat;filter:none}' +
    S + '.ksh-boo .shop-stage::before,' + S + '.ksh-boo .shop-stage::after{display:none}';
  CSS += KR;
  /* khung kính mờ thay khối đen; phần dưới ảnh nối liền bằng dải màu cùng tông */
  KR2 = S + '.ksh-boo .shop::after{display:none}';
  var T = B + '.ksh-lt ';
  KR2 += B + ' .ksh-panel{left:10px!important;right:10px!important;bottom:max(12px,env(safe-area-inset-bottom,0px))!important;top:calc(var(--u)*1230)!important;border-radius:22px!important;border:0.5px solid rgba(255,255,255,.28)!important;background:rgba(255,255,255,.12)!important;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:none!important;padding:8px 10px 10px!important}' +
    B + ' .shop-list>.shop-item,' + B + ' .shop-list>.shop-item.sh2{background:rgba(255,255,255,.1)!important;border:0.5px solid rgba(255,255,255,.28)!important;box-shadow:none!important}' +
    B + ' .stab:not(.on),' + B + ' .rbox:not(.on),' + B + ' .dsub:not(.on){background:rgba(255,255,255,.14)!important;border:0.5px solid rgba(255,255,255,.3)!important;color:#fff!important}' +
    'html ' + B + ' .shop-foot .btn:not(.btn-primary):not(.xong){background:rgba(255,255,255,.14)!important;border:0.5px solid rgba(255,255,255,.3)!important;color:#fff!important}' +
    T + '.ksh-panel{background:rgba(255,255,255,.62)!important;border-color:rgba(255,255,255,.85)!important}' +
    T + '.shop-list>.shop-item{background:rgba(255,255,255,.75)!important;border:0.5px solid rgba(255,255,255,.85)!important;color:#2a1d45!important}' +
    T + '.shop-list .si-t b{color:#2a1d45!important}' + T + '.shop-list .si-t span{color:#5a4a80!important}' +
    T + '.buy.owned,' + T + '.buy[disabled]{background:rgba(42,29,69,.1)!important;color:rgba(42,29,69,.6)!important;box-shadow:none!important}' +
    T + '.ksh-panel>*:not(.shop-list):not(.stabs):not(.shop-foot){color:rgba(42,29,69,.72)!important}' +
    T + '.buy.try{color:#0f7d73!important;border-color:#2bb5a5!important;background:rgba(255,255,255,.7)!important}' +
    T + '.buy.try.on{background:#2bb5a5!important;color:#fff!important}' +
    T + '.pv-ic,' + T + '.pv-bg{background:#fff!important}' +
    T + '.shop-sec{color:#4b3a8c!important}' + T + '.shop-list>*{color:#2a1d45}' +
    T + '.stab:not(.on),' + T + '.rbox:not(.on),' + T + '.dsub:not(.on){background:rgba(255,255,255,.55)!important;border-color:rgba(255,255,255,.85)!important;color:#2a1d45!important}' +
    'html ' + T + '.shop-foot .btn:not(.btn-primary):not(.xong){background:rgba(255,255,255,.6)!important;border-color:rgba(255,255,255,.85)!important;color:#2a1d45!important}' +
    B + ' .shop-list,' + B + ' .ksh-panel{scrollbar-width:none}' + B + ' .shop-list::-webkit-scrollbar{display:none}';
  KR2 += 'html ' + B + ' .ksh-sign{display:none!important}' +
    'html ' + B + ' .shop-stage{padding:0!important;display:block!important}' +
    'html ' + B + ' .shop-stage .stg-av{position:absolute!important;left:16px;top:190px;transform:scale(2.8)!important;transform-origin:0 0;margin:0!important}' +
    'html ' + B + ' .ksh-say{display:block!important;position:absolute;z-index:4;left:156px;right:14px;top:222px;width:auto;max-width:none;padding:9px 12px;border-radius:18px;font-size:13px;line-height:1.3;background:#fff3ee;color:#2a1d3a;font-weight:700;box-shadow:0 4px 12px rgba(60,20,60,.22)}' +
    'html ' + B + ' .ksh-say::after{display:none}' +
    'html ' + B + ' .ksh-panel{top:330px!important}';
  CSS += KR2;
  /* ===== gọn lại: một ảnh, một nhân vật, thẻ món nhỏ ===== */
  var CSSC = '' +
    S + ' .ksh-say,' + S + ' .shop-stage .stg-tags{display:none!important}' +
    S + ' .ksh-back{top:max(10px,calc(env(safe-area-inset-top) + 6px))!important;height:40px!important;padding:0 16px!important;font-size:14px!important}' +
    S + ' .shop-chips{top:max(10px,calc(env(safe-area-inset-top) + 6px))!important;right:14px!important;display:flex!important}' +
    S + ' .shop-chips .coin{font-size:13px!important;padding:0 14px!important;height:40px;display:inline-flex;align-items:center}' +
    S + ' .shop-chips .coin{background:linear-gradient(180deg,#fff,#e9e2ff)!important;color:#2a2150!important;border:0!important;box-shadow:0 3px 0 #a99fd6,0 6px 10px rgba(10,5,30,.3),inset 0 1px 0 #fff!important;font-weight:800}' +
    S + ' .shop-chips .coin:active{transform:translateY(2px);box-shadow:0 1px 0 #a99fd6,inset 0 1px 0 #fff!important}' +
    'html:has(#kdrive-shop-modal.active) #kd-wallet{display:none!important}' +
    B + ' .ksh-sign{top:calc(var(--u)*300)!important;width:calc(var(--u)*560)!important;padding:calc(var(--u)*16) 0!important;border-width:calc(var(--u)*6)!important;border-radius:calc(var(--u)*44)!important;font-size:calc(var(--u)*66)!important}' +
    B + ' .ksh-sign.long{font-size:calc(var(--u)*50)!important}' +
    B + ' .shop-stage{padding-bottom:calc(var(--u)*660)!important}' +
    B + ' .shop-stage .stg-av{transform:scale(3.3)!important}' +
    B + ' .shop-stage .stg-x{left:auto!important;right:3%!important;top:calc(var(--u)*760)!important}' +
    B + ' .ksh-panel{top:calc(var(--u)*1230)!important;padding-top:10px!important;gap:6px!important}' +
    B + ' .stabs{gap:6px}' + B + ' .stab{padding:8px 16px!important;font-size:13px!important}' +
    B + ' .rbox{padding:6px 12px!important;font-size:12px!important}' +
    B + ' .shop-list{gap:8px!important}' +
    B + ' .shop-list>.shop-item:not(.sh2):not(.hl-vip):not(:has(.pv-q)){padding:8px 4px 7px!important;gap:3px!important;border-radius:14px!important}' +
    B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .pv-ic,' + B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .pv-bg,' + B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .pv-w{width:46px!important;height:46px!important}' +
    B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .si-t b{font-size:11.5px!important;min-height:2.3em!important}' +
    B + ' .shop-list>.shop-item:not(.sh2):not(:has(.pv-q)) .buy{min-height:30px!important;font-size:12px!important}' +
    B + ' .shop-list>.shop-item.sh2{padding:8px 10px!important;border-radius:14px!important;gap:10px!important}' +
    B + ' .shop-list>.shop-item.sh2 .pv-ic,' + B + ' .shop-list>.shop-item.sh2 .pv-pig,' + B + ' .shop-list>.shop-item.sh2 .pv-bg{width:50px!important;height:50px!important;flex:none}' +
    B + ' .shop-list>.shop-item.sh2 .si-t b{font-size:13px!important}' +
    B + ' .shop-list>.shop-item.sh2 .si-t span{font-size:11px!important;line-height:1.3;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    B + ' .shop-list>.shop-item.sh2 .si-t span+span+span{display:none!important}' +
    B + ' .shop-list>.shop-item.sh2 .buy{min-height:32px!important;font-size:12px!important;padding:0 12px!important}' +
    B + ' .shop-foot .btn{min-height:44px!important;padding:8px!important;font-size:14px!important}' +
    B + ' .shop-list>.dsub-bar{min-height:38px!important;flex:none!important;align-items:center;overflow-y:hidden!important}' +
    B + ' .shop-list>.shop-item.sh2{position:relative;display:flex!important;flex-direction:row!important;align-items:center!important;flex-wrap:nowrap!important}' +
    B + ' .shop-list>.shop-item.sh2 .si-t{flex:1 1 auto!important;min-width:0}' +
    B + ' .shop-list>.shop-item.sh2 .sh2-btns{display:flex!important;flex-direction:column!important;flex:none;width:86px;gap:4px;align-items:stretch;margin-top:12px}' +
    B + ' .shop-list>.shop-item.sh2 .sh2-btns .buy{width:100%;min-height:28px!important;padding:0 6px!important;font-size:11.5px!important}' +
    B + ' .shop-list{overflow-x:hidden!important}' +
    B + ' .shop-list>.rbox-bar:not(.dsub-bar){display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;overflow-y:hidden;gap:6px;min-height:38px;flex:none;scrollbar-width:none}' +
    B + ' .shop-list>.rbox-bar:not(.dsub-bar)::-webkit-scrollbar{display:none}' +
    B + ' .shop-list>.rbox-bar .rbox{flex:none!important;white-space:nowrap;padding:7px 13px!important;min-height:34px}' +
    B + ' .shop-list>.shop-item.sh2 .sh2-btns{width:96px!important}' +
    B + ' .shop-list>.shop-item.sh2 .sh2-btns .buy{white-space:normal!important;line-height:1.15!important;min-height:30px!important}' +
    B + ' .shop-list>.shop-item.sh2 .ibtn{position:absolute!important;top:5px;right:6px;width:22px!important;height:22px!important;min-height:0!important;font-size:12px!important;padding:0!important}' +
    B + ' .shop-list>.shop-item.sh2 .si-t span+span{display:none!important}' +
    B + ' .shop-note{display:none!important}';
  CSS += CSSC;

  var WORLD = { pig: 'boo', tam_long: 'hac_long', thu_ho: 'hac_long', long_vuong: 'hac_long', bach_long: 'hac_long' };
  function mid() { try { if (window.getEq) { var e = getEq('mascot'); if (e) return e; } } catch (x) {} try { return KDCompanion.current(); } catch (x) {} return 'hero'; }
  function nm() { try { return KD_MASCOTS[mid()].name; } catch (x) { return ''; } }
  function worldUrl() {
    var h = new Date().getHours() + new Date().getMinutes() / 60, pr = h >= 5 && h < 10 ? 'sang' : h >= 10 && h < 15 ? 'trua' : h >= 15 && h < 18.5 ? 'chieu' : 'toi', id = mid();
    return 'url(' + BASE + 'assets/bg/world_' + (WORLD[id] || id) + '_' + pr + '.svg)';
  }
  var FILTER3D = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><filter id="kd3d" x="-14%" y="-14%" width="128%" height="136%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="b"/><feDiffuseLighting in="b" surfaceScale="2.6" diffuseConstant="1.15" lighting-color="#ffffff" result="df"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting><feComposite in="df" in2="SourceAlpha" operator="in" result="dfc"/><feBlend in="SourceGraphic" in2="dfc" mode="multiply" result="mul"/><feComponentTransfer in="mul" result="mb"><feFuncR type="linear" slope="1.18"/><feFuncG type="linear" slope="1.18"/><feFuncB type="linear" slope="1.18"/></feComponentTransfer><feSpecularLighting in="b" surfaceScale="3.2" specularConstant=".85" specularExponent="26" lighting-color="#ffffff" result="sp"><fePointLight x="-8" y="-14" z="46"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="spc"/><feComposite in="mb" in2="spc" operator="arithmetic" k1="0" k2="1" k3=".9" k4="0"/></filter></defs></svg>';

  function paint() {
    var m = document.getElementById('kdrive-shop-modal'); if (!m) return;
    try { m.style.setProperty('--ksh-bg', worldUrl()); } catch (x) {}
    var id0 = mid(), isBoo = id0 === 'pig', wk = WORLD[id0] || id0;
    if (!m.classList.contains('ksh-boo')) m.classList.add('ksh-boo');
    if (m.getAttribute('data-kshw') !== wk) m.setAttribute('data-kshw', wk);
    try { var hh = new Date().getHours() + new Date().getMinutes() / 60; m.classList.toggle('ksh-lt', true); } catch (x) {}
    var s = document.getElementById('ksh-sign');
    if (s) {
      var h = nm() ? 'Tiệm của <br>' + nm() : 'Cửa hàng K-DRIVE';
      if (s.getAttribute('data-h') !== h) { s.setAttribute('data-h', h); s.innerHTML = h; s.classList.toggle('long', nm().length > 11); }
    }
    var sy = m.querySelector('.ksh-say'), t = isBoo ? 'Chào mừng bạn đến với tiệm của tớ! Hôm nay muốn sắm gì nào?' : 'Chào mừng bạn đến tiệm! Hôm nay muốn sắm gì nào?';
    if (sy && sy.textContent !== t) sy.textContent = t;
  }
  function build() {
    var m = document.getElementById('kdrive-shop-modal'), shop = m && m.querySelector('.shop');
    if (!shop || shop.getAttribute('data-ksh')) return;
    shop.setAttribute('data-ksh', '1');
    var st = shop.querySelector('#shop-stage'), panel = document.createElement('div'); panel.className = 'ksh-panel';
    var n = st ? st.nextSibling : null, mv = [];
    while (n) { mv.push(n); n = n.nextSibling; }
    mv.forEach(function (x) { panel.appendChild(x); });
    shop.appendChild(panel);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ksh-back'; b.textContent = '‹ Trở về'; b.onclick = function () { try { closeShopModal(); } catch (x) {} };
    var sg = document.createElement('div'); sg.className = 'ksh-sign'; sg.id = 'ksh-sign';
    var say = document.createElement('div'); say.className = 'ksh-say'; say.textContent = 'Chào mừng bạn đến với tiệm của tớ! Hôm nay muốn sắm gì nào?';
    if (!document.documentElement.classList.contains('kd-embed')) {   /* trong khung Hành trình thì không dựng chrome của tiệm */
      shop.appendChild(b); shop.appendChild(sg); shop.appendChild(say);
      var bt = document.createElement('div'); bt.textContent = 'hi103'; bt.style.cssText = 'position:absolute;right:8px;top:2px;z-index:9;font:600 9px sans-serif;color:rgba(255,255,255,.4);pointer-events:none'; shop.appendChild(bt);
    }
    var tb = panel.querySelector('.shop-foot .btn.sec'); if (tb && tb.textContent.trim() === 'Tủ đồ') tb.textContent = 'Tủ đồ';
    paint();
    try { new MutationObserver(paint).observe(m, { attributes: true, attributeFilter: ['class'] }); } catch (x) {}
  }
  function mount() {
    if (document.getElementById('kd-shop3d-css')) return;
    var st = document.createElement('style'); st.id = 'kd-shop3d-css'; st.textContent = CSS; document.head.appendChild(st);
    if (!document.getElementById('kd3d')) document.body.insertAdjacentHTML('afterbegin', FILTER3D);
    build();
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
