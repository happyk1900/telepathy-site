/* ===== kd_bd3d.js: trang Bạn đồng hành, icon khối 3D vẽ bằng SVG + nền thế giới + kính tối =====
   - Đồ uống của MỌI bạn dùng chung một bộ lọc "3D hoá" (bevel + bóng đổ) nên không phải thay từng ảnh.
   - Tủ đồ, Cửa hàng, Đổi bạn, Nhảy, Hát, Chơi DJ có icon vẽ riêng.
   Chỉ đổi diện mạo; không đụng logic. */
(function () {
  'use strict';
  if (window.KDBd3d) return;

  var G = function (id, a, b, x2, y2) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 || 0) + '" y2="' + (y2 || 1) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; };
  var HI = function (d) { return '<path d="' + d + '" fill="#fff" opacity=".5"/>'; };

  /* ---------- icon nút công cụ (viewBox 32) ---------- */
  var TOOL = {
    closet: '<svg viewBox="0 0 32 32" aria-hidden="true"><defs>' + G('bdA', '#e4f3ff', '#7db4ec') + G('bdB', '#ffd9e6', '#ff8fb4') + '</defs>' +
      '<ellipse cx="16" cy="29.5" rx="9" ry="1.8" fill="#000" opacity=".25"/>' +
      '<rect x="6.5" y="2.5" width="19" height="26" rx="5" fill="url(#bdA)" stroke="#5b8fc9" stroke-width="1"/>' +
      '<path d="M7 12.2h18" stroke="#5b8fc9" stroke-width="1.2"/>' +
      '<rect x="9.5" y="6" width="2" height="4" rx="1" fill="#46709f"/><rect x="9.5" y="15.5" width="2" height="6.5" rx="1" fill="#46709f"/>' +
      '<rect x="15" y="16" width="6.5" height="6" rx="2" fill="url(#bdB)"/><circle cx="19.2" cy="7.4" r="2" fill="#ffd35a"/>' +
      HI('M9 4.6q3-1.4 6.2-1v2q-3.2-.2-6.2 1z') + '</svg>',
    bag: '<svg viewBox="0 0 32 32" aria-hidden="true"><defs>' + G('bdC', '#d9a3ff', '#8a4dff') + G('bdD', '#ffe27a', '#ff9d2e') + '</defs>' +
      '<ellipse cx="16" cy="29.5" rx="10" ry="1.8" fill="#000" opacity=".25"/>' +
      '<path d="M11 11V9a5 5 0 0 1 10 0v2" fill="none" stroke="#c9b6ff" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M5.5 11h21l-1.6 15.4a3 3 0 0 1-3 2.6H10.1a3 3 0 0 1-3-2.6z" fill="url(#bdC)" stroke="#6a35d6" stroke-width="1"/>' +
      '<path d="M16 24.6c-3.6-2.5-5-4.2-5-6.1a2.7 2.7 0 0 1 5-1.2 2.7 2.7 0 0 1 5 1.2c0 1.9-1.4 3.6-5 6.1z" fill="url(#bdD)" stroke="#d9771a" stroke-width=".7"/>' +
      HI('M8 12.6h6.5l-.6 3H7.7z') + '</svg>',
    swap: '<svg viewBox="0 0 32 32" aria-hidden="true"><defs>' + G('bdE', '#8cf3ff', '#2f8cff') + G('bdF', '#ffe27a', '#ff9d2e') + '</defs>' +
      '<path d="M5 11.5h15V7.2l7.2 7.3L20 21.7v-4.3H5z" transform="translate(0 -3.2)" fill="url(#bdE)" stroke="#1f63c9" stroke-width=".9" stroke-linejoin="round"/>' +
      '<path d="M27 20.5H12v-4.3L4.8 23.5 12 30.8v-4.3h15z" transform="translate(0 -3.6)" fill="url(#bdF)" stroke="#c9741a" stroke-width=".9" stroke-linejoin="round"/>' +
      '<path d="M6.5 6.4h12" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".6"/></svg>'
  };

  /* ---------- icon hành động (viewBox 64) ---------- */
  var ACT = {
    dance: '<svg class="bd3a" viewBox="0 0 64 64" aria-hidden="true"><defs>' + G('bdS', '#ffe0c4', '#f3b48a') + G('bdT', '#6cc4ff', '#2f7fe0') + G('bdU', '#ffe27a', '#ff9d2e') + '</defs>' +
      '<ellipse cx="32" cy="60" rx="15" ry="2.6" fill="#000" opacity=".28"/>' +
      '<path d="M22 36 11 24M42 36 53 22" stroke="#2f7fe0" stroke-width="6.5" stroke-linecap="round"/><path d="M22 36 11 24M42 36 53 22" stroke="#6cc4ff" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M26 47 22 58M38 47 44 57" stroke="#274a9a" stroke-width="6" stroke-linecap="round"/>' +
      '<rect x="20.5" y="31" width="23" height="19" rx="8" fill="url(#bdT)" stroke="#2467c9" stroke-width="1"/>' +
      '<circle cx="32" cy="21" r="12.5" fill="url(#bdS)" stroke="#d98f60" stroke-width="1"/>' +
      '<path d="M19.2 18.5C20 9 44 9 44.8 18.5 41 15.8 23 15.8 19.2 18.5z" fill="url(#bdT)" stroke="#2467c9" stroke-width="1"/><path d="M43 17.6l7 1.6" stroke="#2467c9" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="27" cy="23" r="1.9" fill="#3a2540"/><circle cx="37" cy="23" r="1.9" fill="#3a2540"/><path d="M28.6 27.6q3.4 3 6.8 0" stroke="#7a3b3b" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="23.6" cy="26.6" r="2.6" fill="#ff8fa8" opacity=".75"/><circle cx="40.4" cy="26.6" r="2.6" fill="#ff8fa8" opacity=".75"/>' +
      '<path d="M7 12v-7l6-1.4v7" stroke="url(#bdU)" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="5.4" cy="12.4" r="2.4" fill="url(#bdU)"/><circle cx="11.6" cy="10.8" r="2.4" fill="url(#bdU)"/>' +
      '<path d="M55 36v-6l5-1.2v6" stroke="#ff7ad0" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="53.6" cy="36.4" r="2.1" fill="#ff7ad0"/><circle cx="58.6" cy="35.2" r="2.1" fill="#ff7ad0"/>' +
      '<path d="M15 41l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="#fff" opacity=".9"/></svg>',
    sing: '<svg class="bd3a" viewBox="0 0 64 64" aria-hidden="true"><defs>' + G('bdM', '#fff0b0', '#d9901f', 1, 1) + G('bdN', '#ffd35a', '#a8650f', 1, 0) + '</defs>' +
      '<g stroke="#ffc65a" stroke-width="2.6" stroke-linecap="round" opacity=".85"><path d="M5 32v0M10 28v8M15 24v16M20 27v10"/><path d="M59 32v0M54 28v8M49 24v16M44 27v10"/></g>' +
      '<ellipse cx="32" cy="61" rx="9" ry="2.2" fill="#000" opacity=".28"/>' +
      '<path d="M27 38 22 58a2 2 0 0 0 2 2.4h16a2 2 0 0 0 2-2.4L37 38z" fill="url(#bdN)" stroke="#7a4a0a" stroke-width="1"/>' +
      '<circle cx="32" cy="22" r="14" fill="url(#bdM)" stroke="#9a5f12" stroke-width="1.2"/>' +
      '<g stroke="#9a5f12" stroke-width="1.1" fill="none" opacity=".7"><path d="M20 22h24M22 15h20M22 29h20M32 8v28M26 9.5q-6 12.5 0 25M38 9.5q6 12.5 0 25"/></g>' +
      '<rect x="24" y="36" width="16" height="4.6" rx="2.3" fill="#b87a1b" stroke="#7a4a0a" stroke-width=".8"/>' +
      '<path d="M24 14q3-5 8-5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".75"/>' +
      '<path d="M54 10l1.2 3 3 1.2-3 1.2L54 18.4l-1.2-3-3-1.2 3-1.2z" fill="#fff"/><path d="M9 12l1 2.4 2.4 1-2.4 1L9 19l-1-2.6-2.4-1 2.4-1z" fill="#ffe27a"/></svg>',
    dj: '<svg class="bd3a" viewBox="0 0 64 64" aria-hidden="true"><defs>' + G('bdH', '#d8b6ff', '#7a46e0') + G('bdV', '#5a4aa8', '#2a1f62') + '<radialGradient id="bdW" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd35a"/><stop offset=".3" stop-color="#ff8fd0"/><stop offset=".34" stop-color="#2b2260"/><stop offset="1" stop-color="#171235"/></radialGradient></defs>' +
      '<ellipse cx="32" cy="61" rx="24" ry="2.6" fill="#000" opacity=".3"/>' +
      '<rect x="4" y="38" width="56" height="22" rx="7" fill="url(#bdV)" stroke="#7d6bd6" stroke-width="1"/>' +
      '<circle cx="18" cy="49" r="8.2" fill="url(#bdW)" stroke="#7d6bd6" stroke-width=".8"/><circle cx="46" cy="49" r="8.2" fill="url(#bdW)" stroke="#7d6bd6" stroke-width=".8"/>' +
      '<circle cx="32" cy="45" r="1.8" fill="#27f0e0"/><circle cx="32" cy="51" r="1.8" fill="#ff7ad0"/>' +
      '<path d="M12 33V27a20 20 0 0 1 40 0v6" fill="none" stroke="url(#bdH)" stroke-width="5.2" stroke-linecap="round"/>' +
      '<path d="M12 33V27a20 20 0 0 1 40 0" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".5" transform="translate(0 -1.4)"/>' +
      '<rect x="6.5" y="26" width="10" height="16" rx="5" fill="url(#bdH)" stroke="#5a2eb8" stroke-width="1"/><rect x="47.5" y="26" width="10" height="16" rx="5" fill="url(#bdH)" stroke="#5a2eb8" stroke-width="1"/>' +
      '<rect x="9" y="30" width="2.6" height="8" rx="1.3" fill="#27f0e0"/><rect x="52.4" y="30" width="2.6" height="8" rx="1.3" fill="#ff7ad0"/>' +
      '<path d="M4 14v-6l5-1.2v6" stroke="#ffd35a" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="2.8" cy="14.2" r="2.1" fill="#ffd35a"/><circle cx="8" cy="13" r="2.1" fill="#ffd35a"/></svg>'
  };

  /* ---------- bộ lọc 3D hoá chung cho đồ uống ---------- */
  var FILTER = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<filter id="kd3d" x="-14%" y="-14%" width="128%" height="136%" color-interpolation-filters="sRGB">' +
    '<feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="b"/>' +
    '<feDiffuseLighting in="b" surfaceScale="2.6" diffuseConstant="1.15" lighting-color="#ffffff" result="df"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>' +
    '<feComposite in="df" in2="SourceAlpha" operator="in" result="dfc"/>' +
    '<feBlend in="SourceGraphic" in2="dfc" mode="multiply" result="mul"/>' +
    '<feComponentTransfer in="mul" result="mb"><feFuncR type="linear" slope="1.18"/><feFuncG type="linear" slope="1.18"/><feFuncB type="linear" slope="1.18"/></feComponentTransfer>' +
    '<feSpecularLighting in="b" surfaceScale="3.2" specularConstant=".85" specularExponent="26" lighting-color="#ffffff" result="sp"><fePointLight x="-8" y="-14" z="46"/></feSpecularLighting>' +
    '<feComposite in="sp" in2="SourceAlpha" operator="in" result="spc"/>' +
    '<feComposite in="mb" in2="spc" operator="arithmetic" k1="0" k2="1" k3=".9" k4="0"/>' +
    '</filter></svg>';

  var R = 'html:root:root ';   /* đủ mạnh để thắng giao diện màu riêng của từng thế giới (kd_theme.js) */
  var CSS = '' +
    /* nền thế giới: bỏ đám mây phẳng và chùm sáng cũ */
    'html[data-kd-world] .pastel-backdrop,html[data-kd-world] .bd-spot{display:none!important}' +
    /* bố cục gọn: bỏ khoảng trống trên đầu, nhân vật to hơn, cảnh thành phố nằm sau tên và lời thoại */
    '.bd-stage{height:clamp(150px,21vh,188px)!important}' +
    '.bd-char{bottom:4px!important;width:140px!important;height:140px!important;margin-left:-70px!important}' +
    R + '.bd-plate{margin:0 auto 10px!important}' +
    'html:root[data-kd-world]{background:#16122c!important}' +
    'html[data-kd-world] #kd-wbg{bottom:auto!important;height:62vh!important;background-position:center bottom!important}' +
    'html[data-kd-world] #kd-wbg::after{content:"";position:absolute;left:0;right:0;bottom:0;height:60px;background:linear-gradient(180deg,rgba(22,18,44,0),#16122c)}' +
    /* mọi bạn dùng chung bảng chăm sóc kính tối như Tiểu Long */
    R + '.bd-body{background:#16122c!important;border-top:1px solid rgba(255,255,255,.1)!important;box-shadow:0 -12px 34px rgba(10,5,30,.35)!important}' +
    R + '.bd-body .bd-sec h2,' + R + '.bd-body .bd-sec h2 span{color:#fff!important}' + R + '.bd-body .bd-sec h2 small{color:rgba(255,255,255,.72)!important}' +
    R + '.bd-body .bd-foot,' + R + '.bd-body .quest-note,' + R + '.bd-body .bd-flow{color:rgba(255,255,255,.7)!important}' +
    R + '.bd-body .bd-switch{background:transparent!important;border-color:transparent!important;color:rgba(255,255,255,.78)!important;box-shadow:none!important}' +
    /* nút Trang chủ dạng kính */
    R + '.bd-top .btn-text-back{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;color:#fff!important;font-weight:800;text-decoration:none;border:2px solid rgba(160,130,255,.7)!important;background:rgba(58,46,108,.58)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(30,16,70,.28)}' +
    /* 3 nút công cụ: kính tối, viền cyan sang vàng */
    R + '.bd-tools button{border:2px solid transparent!important;color:#fff!important;background:linear-gradient(rgba(26,28,52,.74),rgba(26,28,52,.74)) padding-box,linear-gradient(135deg,#27f0e0,#ffd35a) border-box!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-radius:16px!important;clip-path:none!important;box-shadow:0 6px 16px rgba(20,12,50,.3),inset 0 1px 0 rgba(255,255,255,.18)!important;gap:8px!important}' +
    '.bd-tools button .bd3i{display:inline-flex;width:28px;height:28px;flex:none}.bd-tools button .bd3i svg{width:28px;height:28px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}' +
    /* đồ uống: kính tối, icon lớn, 3D hoá */
    R + '.bd-sec .care-drink{background:linear-gradient(180deg,rgba(60,50,120,.5),rgba(28,22,64,.72))!important;border:1px solid rgba(255,255,255,.13)!important;border-radius:16px!important;clip-path:none!important;color:#fff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 6px 14px rgba(8,4,28,.3)!important;padding:12px 4px 10px;position:relative;overflow:hidden}' +
    R + '.bd-sec .care-drink::before{content:"";position:absolute;left:50%;top:6px;width:76px;height:76px;margin-left:-38px;border-radius:50%;background:radial-gradient(circle,rgba(255,210,120,.32),rgba(255,210,120,0) 68%);pointer-events:none}' +
    R + '.bd-sec .care-drink svg{width:54px;height:54px;position:relative;filter:url(#kd3d) drop-shadow(0 4px 5px rgba(0,0,0,.45))}' +
    '.bd3img{display:block;object-fit:contain;-webkit-user-drag:none;user-select:none;filter:drop-shadow(0 3px 5px rgba(20,10,50,.4))}.bd-tools button .bd3i{width:34px;height:34px}.bd-tools button .bd3i .bd3img{width:100%;height:100%}' +
    '.bd-play .bd3img.bd3a{width:60px;height:60px;border-radius:0}' +
    /* hộp tên: hạ màu, viền mảnh như bản thiết kế mới */
    "html:root:root body.bd-scene .bd-plate{border:calc(var(--u)*5) solid rgba(255,255,255,.3)!important;background:rgba(64,54,74,.84)!important;box-shadow:0 8px 20px rgba(40,20,60,.28),inset 0 1px 0 rgba(255,255,255,.3)!important;padding:calc(var(--u)*22) 0!important}" +
    "html:root:root body.bd-scene .bd-plate h1{font-size:calc(var(--u)*100)!important;text-shadow:0 2px 0 rgba(150,90,10,.7),0 0 8px rgba(255,190,70,.35)!important}" +
    "html:root:root body.bd-scene .bd-mood,html:root:root body.bd-scene .bd-mood.warn{font-size:calc(var(--u)*36)!important;background:rgba(255,255,255,.14)!important;border:1px solid rgba(255,255,255,.3)!important}" +
    /* hàng Tủ đồ, Cửa hàng, Đổi bạn: nền trắng mờ phía sau, nút tròn nhỏ */
    "html:root:root body.bd-scene .bd-tools{left:0!important;right:0!important;bottom:0!important;padding:10px 14px max(56px,calc(env(safe-area-inset-bottom) + 22px))!important;background:rgba(255,255,255,.58)!important;border-radius:26px 26px 0 0!important;border-top:1px solid rgba(255,255,255,.8)!important;-webkit-backdrop-filter:blur(14px)!important;backdrop-filter:blur(14px)!important;box-shadow:0 -6px 18px rgba(60,30,100,.12)!important}" +
    "html:root:root body.bd-scene .bd-tools button{color:#3a2a62!important;text-shadow:none!important;gap:3px!important}" +
    "html:root:root body.bd-scene .bd-tools button .bd3i{width:46px!important;height:46px!important;border-radius:50%!important;background:rgba(255,255,255,.92)!important;border:1px solid #fff!important;box-shadow:0 3px 8px rgba(70,40,120,.18)!important}" +
    "html:root:root body.bd-scene .bd-tools button .bd3i .bd3img{width:32px!important;height:32px!important;border-radius:9px;filter:none}" +
    /* Nhảy, Hát, Chơi DJ: ô màu, tên nằm trong ô */
    "html:root:root body.bd-scene .bd-play[data-act]:not(.locked):not(.ask){position:relative;overflow:hidden;min-height:100px;padding:0!important;justify-content:flex-end;background-color:#7a3fd0!important;background-repeat:no-repeat!important;background-size:100% auto!important;background-position:50% 0!important;border:1px solid rgba(255,255,255,.4)!important;box-shadow:0 5px 12px rgba(40,20,90,.25)!important}" +
    "html:root:root body.bd-scene .bd-play[data-act=dance]:not(.locked):not(.ask){background-image:url(assets/art/kd_bd_nhay.webp)!important;background-color:#8a45d8!important}" +
    "html:root:root body.bd-scene .bd-play[data-act=sing]:not(.locked):not(.ask){background-image:url(assets/art/kd_bd_hat.webp)!important;background-color:#d3a53a!important}" +
    "html:root:root body.bd-scene .bd-play[data-act=dj]:not(.locked):not(.ask){background-image:url(assets/art/kd_bd_dj.webp)!important;background-color:#5a58d6!important}" +
    "html:root:root body.bd-scene .bd-play[data-act]:not(.locked):not(.ask) .bd3img{display:none}" +
    "html:root:root body.bd-scene .bd-play[data-act]:not(.locked):not(.ask) b{display:block;width:100%;box-sizing:border-box;padding:14px 0 7px;background:linear-gradient(transparent,rgba(30,10,80,.5));color:#fff!important;font-size:13.5px;text-shadow:0 1px 3px rgba(20,10,60,.6)}" +
    "html:root:root body.bd-scene .bd-play[data-act]:not(.locked):not(.ask) span{display:none}" +
    'html:root:root body.bd-scene .bd-tools button .bd3i{width:54px;height:54px;border:0;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;border-radius:0}html:root:root body.bd-scene .bd-tools button:active .bd3i{background:none;transform:scale(.94)}html:root:root body.bd-scene .bd-tools button .bd3i .bd3img{width:54px;height:54px}' +
    'html:root:root body.bd-scene .bd-play .bd3img.bd3a{width:52px;height:52px;filter:drop-shadow(0 3px 5px rgba(20,10,50,.4))}' +
    /* 3 hành động */
    '.bd-play .bd3a{width:52px;height:52px;color:inherit;filter:drop-shadow(0 4px 5px rgba(0,0,0,.4))}' +
    R + '.bd-play,' + R + '.bd-play:not(.locked):not(.ask),' + R + '.bd-play.locked{border:1px solid rgba(255,255,255,.12)!important;border-radius:18px!important;clip-path:none!important;background:linear-gradient(180deg,rgba(54,44,112,.62),rgba(26,20,60,.8))!important;color:#fff!important;box-shadow:none!important}' +
    R + '.bd-play span,' + R + '.bd-play:not(.locked):not(.ask) span{color:rgba(255,255,255,.7)!important;opacity:1}' +
    R + '.bd-play.hot:not(.ask){background:linear-gradient(160deg,#7b3fe0,#4a1d96)!important;border-color:rgba(190,150,255,.7)!important;box-shadow:0 0 0 2px rgba(150,110,255,.35),0 8px 18px rgba(60,20,140,.45)!important}' +
    R + '.bd-play.hot:not(.ask) span{color:#ffd35a!important;font-weight:800}' +
    R + '.bd-play.ask{background:#fbe6b0!important;border:1.5px solid #e0a830!important;color:#4a3208!important}' + R + '.bd-play.ask span{color:#7a5412!important}';

  /* icon mới (ảnh 3D do anh gửi): 3 hành động + 3 công cụ */
  function IMG(n, c) { return '<img class="' + c + '" src="assets/art/kd_bd_' + n + '.webp" alt="" draggable="false">'; }
  TOOL.closet = IMG('tudo', 'bd3img'); TOOL.bag = IMG('cuahang', 'bd3img'); TOOL.swap = IMG('doiban', 'bd3img');
  ACT.dance = IMG('nhay', 'bd3a bd3img'); ACT.sing = IMG('hat', 'bd3a bd3img'); ACT.dj = IMG('dj', 'bd3a bd3img');
  function paintTools() {
    document.querySelectorAll('.bd-tools button').forEach(function (b, i) {
      if (b.getAttribute('data-bd3')) return;
      var k = ['closet', 'bag', 'swap'][i]; if (!k) return;
      var old = b.querySelector('i,svg'); var s = document.createElement('i'); s.className = 'bd3i'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = TOOL[k];
      if (old) b.replaceChild(s, old); else b.insertBefore(s, b.firstChild);
      b.setAttribute('data-bd3', '1');
    });
  }
  function mount() {
    if (document.getElementById('kd-bd3d-css')) return;
    var st = document.createElement('style'); st.id = 'kd-bd3d-css'; st.textContent = CSS; document.head.appendChild(st);
    document.body.insertAdjacentHTML('afterbegin', FILTER);
    paintTools(); setTimeout(paintTools, 300); setTimeout(paintTools, 1200);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.KDBd3d = { act: function (id) { return ACT[id] || ''; }, tool: function (k) { return TOOL[k] || ''; }, paintTools: paintTools };
})();
