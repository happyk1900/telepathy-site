/* ===== kd_confirm.js: HỘP XÁC NHẬN DÙNG CHUNG =====
   Mọi chỗ chạm vào là "vào luôn" (bài đo, bài tập, mua đồ...) đều hỏi lại trước, để người chơi chủ động và không bấm nhầm.
   API:
     KDConfirm.ask({ title, body, ok, cancel, onOk, onCancel })   hai nút: đồng ý / để sau
     KDConfirm.info({ title, body, ok, onOk })                      một nút: đã hiểu
   body là HTML do chính app viết (không đưa chữ người dùng nhập vào đây). */
(function () {
  'use strict';
  if (window.KDConfirm) return;
  var ov = null, cur = null, lockT = 0, hideT = 0;
  var CSS = '.kdcf-ov{position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(14,8,40,.66);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);font-family:"Be Vietnam Pro",system-ui,sans-serif}.kdcf-ov.on{display:flex}' +
    '.kdcf-card{position:relative;width:100%;max-width:340px;border-radius:24px;padding:20px 16px 16px;color:#fff;text-align:center;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.04)),#1a1442;border:1px solid rgba(255,255,255,.15);box-shadow:0 18px 50px rgba(0,0,0,.55);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);animation:kdcfIn .22s cubic-bezier(.2,.8,.2,1)}' +
    '.kdcf-card.hero{padding-top:0}.kdcf-hero{width:78px;height:78px;border-radius:50%;margin:-28px auto 10px;display:flex;align-items:center;justify-content:center;border:3px solid rgba(255,255,255,.4);background:radial-gradient(circle at 35% 26%,#ffe9a0,#f6c637 62%,#e29a12);color:#3d2400;box-shadow:0 0 26px rgba(246,198,55,.5),inset 0 3px 6px rgba(255,255,255,.55),inset 0 -6px 10px rgba(120,60,0,.3)}.kdcf-hero svg{width:46px;height:46px}.kdcf-hero.blue{background:radial-gradient(circle at 35% 26%,#a5dcff,#4a9dff 60%,#2563eb);color:#fff;box-shadow:0 0 28px rgba(80,160,255,.65),inset 0 3px 6px rgba(255,255,255,.55),inset 0 -6px 10px rgba(0,40,120,.35)}.kdcf-hero.violet{background:radial-gradient(circle at 35% 26%,#c9b8ff,#8b6cff 60%,#5b3fd1);color:#fff;box-shadow:0 0 28px rgba(139,108,255,.6),inset 0 3px 6px rgba(255,255,255,.5),inset 0 -6px 10px rgba(40,10,110,.35)}' +
    '.kdcf-card.art{padding-top:0}.kdcf-art{height:56px;margin:0 auto 6px;position:relative}.kdcf-art svg{position:absolute;left:50%;bottom:-8px;width:150px;height:112px;margin-left:-75px;display:block;overflow:visible}@media(prefers-reduced-motion:no-preference){.kdcf-art svg{animation:kdcfFl 3.4s ease-in-out infinite}.kdcf-art .tw{animation:kdcfTw 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.kdcf-art .tw:nth-of-type(2n){animation-delay:.7s}}@keyframes kdcfFl{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes kdcfTw{0%,100%{opacity:.35;transform:scale(.7)}50%{opacity:1;transform:scale(1.1)}}' +
    '.kdcf-x{position:absolute;z-index:5;right:12px;top:12px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#d4d2e6;display:none;align-items:center;justify-content:center;cursor:pointer;padding:0}.kdcf-card.hero .kdcf-x{display:flex}.kdcf-sub{font:500 13px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#b4b0cc;margin:-4px 0 0;text-wrap:balance}.kdcf-fine{font:500 11px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:rgba(255,255,255,.45);margin-top:10px;text-wrap:balance}' +
    '@keyframes kdcfIn{from{transform:translateY(14px) scale(.96);opacity:0}to{transform:none;opacity:1}}@media (prefers-reduced-motion:reduce){.kdcf-card{animation:none}}' +
    '.kdcf-card h3{margin:0 0 8px;font:800 20px/1.25 "Playfair Display","Be Vietnam Pro",system-ui,serif;color:#fff;text-wrap:balance}' +
    '.kdcf-b{text-wrap:balance;font:500 13.5px/1.6 "Be Vietnam Pro",system-ui,sans-serif;color:rgba(255,255,255,.88)}.kdcf-b b{color:#ffe6a8}.kdcf-b p{margin:0 0 6px}.kdcf-b small{display:block;color:rgba(255,255,255,.65);font-size:12px;margin-top:4px}' +
    '.kdcf-row{display:flex;gap:10px;margin-top:16px}.kdcf-row button{flex:1;min-height:46px;border-radius:999px;font:800 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.kdcf-no{background:linear-gradient(180deg,#5b4da8,#43357f);color:#fff;border:1px solid rgba(255,255,255,.35);box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -3px 0 rgba(10,5,40,.35),0 4px 0 #1c1250,0 8px 14px rgba(10,5,40,.4)}.kdcf-yes{border:0;color:#2A1400;background:linear-gradient(180deg,#FFE677 0%,#FFC21F 50%,#FF9A00 100%);box-shadow:inset 0 2px 0 rgba(255,255,255,.75),inset 0 -3px 0 rgba(160,70,0,.28),0 4px 0 #B4620A,0 10px 18px rgba(255,140,0,.32)}.kdcf-row button{transition:transform .08s,box-shadow .08s}.kdcf-row button:active{transform:translateY(3px)}.kdcf-no:active{box-shadow:inset 0 2px 0 rgba(255,255,255,.2),0 1px 0 #1c1250}.kdcf-yes:active{box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 1px 0 #B4620A}.kdcf-yes:disabled{opacity:.55}';
  var CSS2 = '.kdcf-card.glow{background:linear-gradient(165deg,#4636d6,#2d1fa6 52%,#25168a);border-color:rgba(196,176,255,.5);box-shadow:0 18px 44px rgba(10,4,50,.6),inset 0 1px 0 rgba(255,255,255,.28)}' +
    '.kdcf-card.glow .kdcf-art{height:62px}.kdcf-card.glow .kdcf-art svg{width:190px;height:142px;margin-left:-95px;bottom:-26px}' +
    '.kdcf-card.glow h3{position:relative;display:inline-block;padding:0 24px;margin-top:20px;text-shadow:0 2px 10px rgba(20,8,90,.5)}' +
    '.kdcf-card.glow h3::before,.kdcf-card.glow h3::after{content:"";position:absolute;top:-4px;width:15px;height:15px;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M12 1Q13.5 10.5 23 12Q13.5 13.5 12 23Q10.5 13.5 1 12Q10.5 10.5 12 1Z%27 fill=%27%23fff%27/%3E%3C/svg%3E") center/contain no-repeat}' +
    '.kdcf-card.glow h3::before{left:2px}.kdcf-card.glow h3::after{right:0;top:-8px;width:11px;height:11px;opacity:.85}' +
    '.kdcf-card.glow .kdcf-yes{position:relative;overflow:hidden;background:linear-gradient(180deg,#ffb83d,#ff8f0a 55%,#ff7d00);color:#3a1a00;box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -3px 0 rgba(150,60,0,.3),0 7px 18px rgba(255,130,0,.45)}' +
    '.kdcf-card.glow .kdcf-yes::after{content:"";position:absolute;left:10%;right:10%;top:3px;height:42%;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0));pointer-events:none}' +
    '@media(prefers-reduced-motion:no-preference){.kdcf-ov.on .kdsp-ring{transform-origin:80px 74px;animation:kdspPop .7s cubic-bezier(.2,.9,.3,1.2) both}.kdcf-ov.on .kdsp-r{animation:kdspFade .9s ease-out both}}' +
    '@media(prefers-reduced-motion:no-preference){.kdcf-ov.on .kdsp-star{transform-origin:80px 74px;animation:kdspSpin 7s linear infinite}}@media(prefers-reduced-motion:no-preference){.kdcf-ov.on .kdc-p{animation:kdcBurst 2.4s ease-out infinite}}.kdc-p{opacity:.85}@keyframes kdcBurst{0%{transform:translate(0,0) scale(.4);opacity:0}20%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1);opacity:0}}@media(prefers-reduced-motion:no-preference){.kdcf-ov.on .kdca{animation:kdcaBob 3.2s ease-in-out infinite}}@keyframes kdcaBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes kdspSpin{to{transform:rotate(360deg)}}@keyframes kdspPop{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}@keyframes kdspFade{from{opacity:0}to{opacity:1}}';
  /* Tông tươi sáng: hộp thoại kem – hồng nhạt, chữ tím đậm; bản nhấn (glow) là tím – hồng rực. */
  var CSS3 = '.kdcf-ov{background:rgba(10,10,20,.75);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +
    '.kdcf-card.hero{padding-top:26px}.kdcf-hero{margin:0 auto 12px}.kdcf-card.art{padding-top:24px}' +
    '.kdcf-art{height:100px;margin:0 auto 8px}.kdcf-art svg{width:134px;height:100px;margin-left:-67px;bottom:0}' +
    '.kdcf-card.glow .kdcf-art{height:104px}.kdcf-card.glow .kdcf-art svg{width:139px;height:104px;margin-left:-69.5px;bottom:0}.kdcf-card.glow h3{margin-top:6px}' +
    '.kdcf-card .kdt-c{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}' +
    '.kdcf-card{background:linear-gradient(165deg,rgba(104,70,196,.88),rgba(54,32,124,.88));border:1.5px solid rgba(255,255,255,.4);border-radius:26px;box-shadow:0 14px 40px rgba(40,20,110,.5),inset 0 1px 0 rgba(255,255,255,.35);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}' +
    '.kdcf-card h3{color:#fff}.kdcf-b{color:rgba(255,255,255,.92)}.kdcf-sub{color:#e4dcff}.kdcf-fine{color:rgba(255,255,255,.6)}.kdcf-x{background:rgba(255,255,255,.16);color:#fff}' +
    '.kdcf-no{background:linear-gradient(180deg,#5b4da8,#43357f);color:#fff;border:1px solid rgba(255,255,255,.35);box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -3px 0 rgba(10,5,40,.35),0 4px 0 #1c1250,0 8px 14px rgba(10,5,40,.4)}' +
    '.kdcf-card.glow{background:rgba(20,24,40,.88);border:1px solid rgba(0,240,255,.25);box-shadow:0 16px 44px rgba(0,0,0,.55),0 0 26px rgba(0,240,255,.12),inset 0 1px 0 rgba(255,255,255,.12);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}' +
    '.kdcf-card.glow h3{color:#fff;font-weight:800;padding:0;text-shadow:0 2px 10px rgba(0,0,0,.5)}.kdcf-card.glow h3::before,.kdcf-card.glow h3::after{display:none}' +
    '.kdcf-card.glow .kdcf-b{color:rgba(255,255,255,.88)}.kdcf-card.glow .kdcf-x{background:rgba(255,255,255,.1);color:#fff}' +
    '.kdcf-card.glow .kdcf-yes{border-radius:15px;background:linear-gradient(135deg,#FF9900,#FF5500);color:#2A1000;box-shadow:0 6px 20px rgba(255,110,0,.45),inset 0 1px 0 rgba(255,255,255,.35)}.kdcf-card.glow .kdcf-yes::after{display:none}';
  /* Tranh lớn nổi trên đầu hộp (o.art): cặp vàng khối 3D trong vòm kính, có vòng sáng và sao lấp lánh. Tự vẽ bằng SVG. */
  function star(x, y, r, c) { var q = r * .3; return '<path class="tw" d="M' + x + ' ' + (y - r) + 'Q' + (x + q) + ' ' + (y - q) + ' ' + (x + r) + ' ' + y + 'Q' + (x + q) + ' ' + (y + q) + ' ' + x + ' ' + (y + r) + 'Q' + (x - q) + ' ' + (y + q) + ' ' + (x - r) + ' ' + y + 'Q' + (x - q) + ' ' + (y - q) + ' ' + x + ' ' + (y - r) + 'Z" fill="' + c + '"/>'; }
  var KD_UI_BASE = (function () { try { var u = document.currentScript && document.currentScript.src; if (u && /shared\/[^\/]*$/.test(u)) return u.replace(/shared\/[^\/]*$/, 'assets/ui/'); } catch (e) {} return 'assets/ui/'; })();
  var ARTS = {
    briefcase: '<svg viewBox="0 0 160 120" aria-hidden="true" focusable="false"><g class="kdca"><image href="' + KD_UI_BASE + 'ca_lam.webp" xlink:href="' + KD_UI_BASE + 'ca_lam.webp" x="11" y="-9" width="138" height="128" preserveAspectRatio="xMidYMid meet"/></g></svg>'
  };

  /* đĩa bay Alien (nút "Việc tiếp theo") làm tranh đầu hộp: quầng sáng, vòng điện xoay, tia điện nhấp nháy và tia lửa bay phía sau */
  (function () {
    var ART_B = KD_UI_BASE.replace(/assets\/ui\/$/, 'assets/art/');
    /* tàu đang dùng (cửa hàng phi thuyền): đọc thẳng dữ liệu đã lưu; chưa có thì dùng đĩa gốc */
    function shipUrl() {
      try {
        var d = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'), h = d && d.equipped && d.equipped.ufo && d.equipped.ufo.hull;
        if (typeof h === 'string' && /^ga_s_(duck|codien|keo|may|hoanggia|tinhvan|rong|banhkem|thienha)$/.test(h) && Array.isArray(d.owned_items) && d.owned_items.indexOf(h) >= 0) return ART_B + 'ship2/' + h.slice(5) + '_lai.webp';
      } catch (e) {}
      return ART_B + 'ufo_on.webp';
    }
    var cx = 80, cy = 60, bolts = '', sparks = '', i, k;
    var ang = [18, 78, 138, 198, 258, 318], jit = [4, -5, 3, -4, 5, -3, 4];
    for (i = 0; i < ang.length; i++) {
      var a = ang[i] * Math.PI / 180, d = '', n = 7;
      for (k = 0; k <= n; k++) {
        var r = 44 + k * 3.4, off = k === 0 || k === n ? 0 : jit[(k + i) % jit.length];
        var x = cx + Math.cos(a) * r - Math.sin(a) * off, y = cy + Math.sin(a) * r + Math.cos(a) * off;
        d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      bolts += '<path class="kdz" d="' + d + '" style="animation-delay:' + (i * 0.37).toFixed(2) + 's"/>';
    }
    var cols = ['#7ff3ff', '#d9b8ff', '#fff3cf', '#00f0ff'];
    for (i = 0; i < 10; i++) {
      var b = (i * 36 + 10) * Math.PI / 180, rr = 30 + (i % 3) * 5;
      sparks += '<circle class="kdc-p" cx="' + (cx + Math.cos(b) * rr).toFixed(1) + '" cy="' + (cy + Math.sin(b) * rr).toFixed(1) + '" r="' + (i % 2 ? 2.4 : 1.7) + '" fill="' + cols[i % 4] + '" style="--dx:' + (Math.cos(b) * 26).toFixed(1) + 'px;--dy:' + (Math.sin(b) * 26).toFixed(1) + 'px;animation-delay:' + (i * 0.23).toFixed(2) + 's"/>';
    }
    function buildUfo() { var u = shipUrl(); return '<svg viewBox="0 0 160 120" aria-hidden="true" focusable="false"><defs>' +
      '<radialGradient id="kdul" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7ff3ff" stop-opacity=".5"/><stop offset=".55" stop-color="#9b6bff" stop-opacity=".2"/><stop offset="1" stop-color="#9b6bff" stop-opacity="0"/></radialGradient>' +
      '<filter id="kdub" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.4"/></filter></defs>' +
      '<circle class="kdu-gl" cx="' + cx + '" cy="' + cy + '" r="64" fill="url(#kdul)"/>' +
      '<g class="kdu-r1"><circle cx="' + cx + '" cy="' + cy + '" r="52" fill="none" stroke="#00f0ff" stroke-width="2" stroke-dasharray="26 12" stroke-linecap="round" opacity=".85"/></g>' +
      '<g class="kdu-r2"><circle cx="' + cx + '" cy="' + cy + '" r="45" fill="none" stroke="#c9a6ff" stroke-width="1.2" stroke-dasharray="4 9" stroke-linecap="round" opacity=".7"/></g>' +
      '<g filter="url(#kdub)" fill="none" stroke="#d8fbff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + bolts + '</g>' + sparks +
      '<g class="kdca"><image href="' + u + '" xlink:href="' + u + '" x="22" y="0" width="116" height="116" preserveAspectRatio="xMidYMid meet"/></g></svg>'; }
    try { Object.defineProperty(ARTS, 'ufo', { get: buildUfo, enumerable: true, configurable: true }); } catch (e) { ARTS.ufo = buildUfo(); }
  })();
  /* ảnh "Hết tiền!" của đĩa bay (hộp thu phí đi tàu). Muốn đổi ảnh: chép đè assets/art/ufo_broke.png */
  ARTS.broke = '<svg viewBox="0 0 160 160" aria-hidden="true" focusable="false"><image href="' + KD_UI_BASE.replace(/assets\/ui\/$/, 'assets/art/') + 'ufo_broke.png" xlink:href="' + KD_UI_BASE.replace(/assets\/ui\/$/, 'assets/art/') + 'ufo_broke.png" x="0" y="0" width="160" height="160" preserveAspectRatio="xMidYMid meet"/></svg>';
  /* ảnh hộp thu phí đi tàu (alien vẫy tay, gấu bán vé). Muốn đổi ảnh: chép đè assets/art/ufo_fee.png */
  ARTS.fee = ARTS.broke.replace(/ufo_broke\.png/g, 'ufo_fee.png');
 var STAR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'%3E%3Cpath d='M5 .6l1.3 2.9 3.1.3-2.3 2.1.7 3.1L5 7.4 2.2 9l.7-3.1L.6 3.8l3.1-.3z' fill='%23f6d27a'/%3E%3C/svg%3E\")";
  var CSSG = '.kdcf-card.fee .kdcf-x{display:flex;width:34px;height:34px;right:14px;top:14px;background:linear-gradient(180deg,#8a77d8,#52419b);border:1px solid rgba(255,255,255,.4);color:#fff;box-shadow:0 5px 12px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -3px 0 rgba(20,10,70,.35)}' +
    '.kdcf-card.fee .kdcf-x:active{transform:translateY(2px);box-shadow:0 2px 6px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.4)}' +
    '.kdcf-card.fee{box-shadow:0 16px 44px rgba(10,4,50,.6),-10px 0 28px -6px rgba(0,220,255,.22),10px 0 28px -6px rgba(170,120,255,.3),0 12px 26px -8px rgba(60,170,255,.45),inset 0 1px 0 rgba(255,255,255,.3)}' +
    '.kdcf-card.fee .kdcf-row button{border-radius:16px;min-height:46px;font-size:16px}' +
    '.kdcf-card.fee .kdcf-no{background:linear-gradient(180deg,rgba(255,255,255,.2),rgba(255,255,255,.08));border:1px solid rgba(255,255,255,.3);box-shadow:0 4px 10px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.35),inset 0 -3px 0 rgba(20,10,70,.25)}' +
    '.kdcf-card.fee .kdcf-yes{position:relative;overflow:hidden;background:linear-gradient(180deg,#ffe9a0,#f6b845 55%,#e8962a);box-shadow:0 7px 18px rgba(240,169,60,.45),inset 0 2px 0 rgba(255,255,255,.7),inset 0 -4px 0 rgba(160,90,10,.4)}' +
    '.kdcf-card.fee .kdcf-yes::after{content:"";position:absolute;left:8%;right:8%;top:3px;height:42%;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,0));pointer-events:none}';
  var CSSI = '.kdcf-card.fee{background:linear-gradient(160deg,rgba(92,68,176,.66),rgba(38,26,98,.78));-webkit-backdrop-filter:blur(16px) saturate(1.2);backdrop-filter:blur(16px) saturate(1.2);border-color:transparent}' +
    '.kdcf-card.fee::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;background:linear-gradient(135deg,rgba(110,235,255,.9),rgba(176,130,255,.85) 45%,rgba(255,206,120,.9));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none;z-index:1}' +
    '.kdcf-card:has(#mg-board){margin-top:140px}#mg-board{bottom:calc(100% + 30px)!important;padding:11px 12px 10px!important;border-radius:20px!important}' +
    '#mg-board .v{font-size:24px!important}#mg-board .l{font-size:12.5px!important;margin-top:3px!important;display:flex;align-items:center;justify-content:center;gap:4px}#mg-board .l img{margin:0!important}' +
    '#mg-board .c+.c{border-left:1px solid rgba(255,255,255,.16)}';
 var CSSH = '.kdcf-card:has(#mg-board) #mg-board{background:linear-gradient(180deg,rgba(60,48,130,.92),rgba(24,18,66,.95));box-shadow:0 10px 26px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.18),inset 0 0 22px rgba(120,100,255,.18);border-radius:22px}' +
    '#mg-board::before{inset:-6px!important;border:2px solid rgba(238,196,100,.75)!important;border-radius:26px!important;filter:drop-shadow(0 0 5px rgba(255,200,80,.6))!important;opacity:1!important}' +
    '#mg-board::after{content:"";position:absolute;inset:-14px;pointer-events:none;background-image:' + STAR + ',' + STAR + ',' + STAR + ',' + STAR + ';background-repeat:repeat-x,repeat-x,repeat-y,repeat-y;background-position:12px 0,12px 100%,0 12px,100% 12px;background-size:16px 8px,16px 8px,8px 16px,8px 16px;opacity:.9;-webkit-mask:linear-gradient(#000,#000);filter:drop-shadow(0 0 3px rgba(255,200,80,.7))}';
 var CSSF = '.kdcf-card.fee{background:linear-gradient(180deg,#3d2c82,#2a1f63 70%,#241a56);border:1.5px solid rgba(190,170,255,.5);box-shadow:0 16px 44px rgba(10,4,50,.6),0 0 40px rgba(120,90,255,.18),inset 0 1px 0 rgba(255,255,255,.3)}' +
    '.kdcf-card.fee h3{font:800 21px/1.25 "Be Vietnam Pro",system-ui,sans-serif;margin:6px 0 10px}.kdcf-card.fee h3 em{font-style:normal;color:#ffd978;text-shadow:0 0 14px rgba(255,190,70,.45)}' +
    '.kdcf-card.fee .kdcf-b p{margin:6px 0}.kdcf-card.fee .kdcf-b .sl{display:inline-block;background:linear-gradient(180deg,#ff4a3c,#d81e14);color:#fff;border-radius:999px;padding:2px 13px;font:800 15px/1.2 "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:.02em;box-shadow:0 0 16px rgba(255,60,40,.5),inset 0 1px 0 rgba(255,255,255,.4)}' +
    '.kdcf-card.fee .kdcf-b s{opacity:.8;font-weight:700;margin-left:6px}.kdcf-card.fee .kdcf-b p:last-child{font-size:16px}' +
    '.kdcf-card.fee .kdcf-no{background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.07));border:1px solid rgba(255,255,255,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}' +
    '.kdcf-card.fee .kdcf-yes{background:linear-gradient(180deg,#ffe596,#f0a93c);color:#4a2a05;box-shadow:inset 0 2px 0 rgba(255,255,255,.55),0 8px 22px rgba(240,169,60,.4)}';
  var CSS4 = '.kdcf-card:has(#mg-board){margin-top:135px}.kdcf-card:has(#mg-board) .kdcf-art.big{height:min(326px,34vh)}.kdcf-card:has(#mg-board) .kdcf-art.big svg{width:min(326px,34vh);height:min(326px,34vh);margin-left:calc(min(326px,34vh)/-2)}.kdcf-art.big{height:min(326px,43vh);margin-top:10px}.kdcf-art.big svg{width:min(326px,43vh);height:min(326px,43vh);margin-left:calc(min(326px,43vh)/-2);bottom:0}' +
    '.kdu-r1,.kdu-r2{transform-box:view-box;transform-origin:80px 60px}.kdz{opacity:0}' +
    '@media(prefers-reduced-motion:no-preference){.kdcf-ov.on .kdu-r1{animation:kduSpin 6s linear infinite}.kdcf-ov.on .kdu-r2{animation:kduSpin 9s linear infinite reverse}.kdcf-ov.on .kdu-gl{animation:kduPulse 2.6s ease-in-out infinite}.kdcf-ov.on .kdz{animation:kduZap 2.2s linear infinite}}' +
    '@keyframes kduSpin{to{transform:rotate(360deg)}}@keyframes kduPulse{0%,100%{opacity:.7}50%{opacity:1}}' +
    '@keyframes kduZap{0%,52%,100%{opacity:0}56%{opacity:1}60%{opacity:.15}64%{opacity:1}72%{opacity:0}}';

  ARTS.school = '<svg viewBox="0 0 160 120" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="kdsg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".45" stop-color="#ffc93e"/><stop offset="1" stop-color="#d98107"/></linearGradient>' +
    '<linearGradient id="kdsg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c97a05"/><stop offset="1" stop-color="#7d4202"/></linearGradient>' +
    '<radialGradient id="kdsgl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf5a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="kdsgd" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity=".02"/></radialGradient></defs>' +
    '<ellipse cx="80" cy="62" rx="76" ry="56" fill="url(#kdsgl)"/>' +
    '<circle cx="80" cy="62" r="52" fill="url(#kdsgd)" stroke="rgba(255,255,255,.28)" stroke-width="1.2"/><path d="M44 36a46 46 0 0 1 30-18" stroke="rgba(255,255,255,.55)" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
    '<ellipse cx="80" cy="100" rx="60" ry="13" fill="none" stroke="rgba(255,214,120,.35)" stroke-width="1.4"/><ellipse cx="80" cy="100" rx="50" ry="10" fill="none" stroke="rgba(255,222,140,.8)" stroke-width="2"/>' +
    '<path d="M80 36V22" stroke="#8a4a02" stroke-width="2.4" stroke-linecap="round"/><path d="M80 22l13 4.5L80 31Z" fill="#ff7a6b"/>' +
    '<rect x="42" y="88" width="76" height="8" rx="2.5" fill="url(#kdsg2)"/><rect x="48" y="62" width="64" height="26" rx="2" fill="url(#kdsg2)" transform="translate(4 3)"/>' +
    '<rect x="48" y="62" width="64" height="26" rx="2" fill="url(#kdsg1)"/>' +
    '<path d="M40 63L80 36l40 27Z" fill="url(#kdsg1)" stroke="#a85f04" stroke-width="2.2" stroke-linejoin="round"/><circle cx="80" cy="53" r="5.5" fill="#fff6d0" stroke="#8a4a02" stroke-width="2"/><path d="M80 49.5V53l2.6 1.6" stroke="#8a4a02" stroke-width="1.6" stroke-linecap="round" fill="none"/>' +
    '<g fill="#8a4a02" opacity=".7"><rect x="54" y="68" width="8" height="9" rx="1.5"/><rect x="66" y="68" width="8" height="9" rx="1.5"/><rect x="86" y="68" width="8" height="9" rx="1.5"/><rect x="98" y="68" width="8" height="9" rx="1.5"/></g>' +
    '<rect x="75" y="73" width="10" height="15" rx="2.5" fill="#7d4202"/>' +
    star(22, 38, 8, '#ffe9a0') + star(140, 30, 6, '#fff') + star(132, 92, 7, '#ffd25e') + star(28, 90, 5, '#fff') + '</svg>';
  ARTS.spark = '<svg viewBox="0 0 160 120" aria-hidden="true" focusable="false"><defs>' +
    '<radialGradient id="kdspl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb43a" stop-opacity=".55"/><stop offset=".6" stop-color="#ff8a00" stop-opacity=".16"/><stop offset="1" stop-color="#ff8a00" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="kdspo" cx=".4" cy=".32" r=".85"><stop offset="0" stop-color="#34436b"/><stop offset=".6" stop-color="#151c33"/><stop offset="1" stop-color="#0a0f1f"/></radialGradient>' +
    '<linearGradient id="kdspg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d6"/><stop offset=".5" stop-color="#ffc247"/><stop offset="1" stop-color="#ff8a00"/></linearGradient>' +
    '<linearGradient id="kdspr" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb43a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb43a" stop-opacity="0"/></linearGradient>' +
    '<filter id="kdspb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5"/></filter></defs>' +
    '<g class="kdsp-r"><path d="M80 40V-8" stroke="url(#kdspr)" stroke-width="2.6" stroke-linecap="round"/><path d="M55 48L26 8" stroke="url(#kdspr)" stroke-width="2" stroke-linecap="round"/><path d="M105 48L134 8" stroke="url(#kdspr)" stroke-width="2" stroke-linecap="round"/><path d="M42 66L-2 52" stroke="url(#kdspr)" stroke-width="1.6" stroke-linecap="round"/><path d="M118 66L162 52" stroke="url(#kdspr)" stroke-width="1.6" stroke-linecap="round"/></g>' +
    '<circle cx="80" cy="74" r="58" fill="url(#kdspl)"/>' +
    '<g class="kdsp-ring"><circle cx="80" cy="74" r="40" fill="none" stroke="#00f0ff" stroke-width="2.4" stroke-dasharray="34 12" stroke-linecap="round" opacity=".85"/><circle cx="80" cy="74" r="35" fill="none" stroke="#00f0ff" stroke-width="1" opacity=".35"/><path d="M80 30v6M80 112v6M36 74h6M118 74h6" stroke="#ffb43a" stroke-width="2" stroke-linecap="round" opacity=".9" transform="translate(0 0)"/></g>' +
    '<circle cx="80" cy="74" r="27" fill="#ff9900" opacity=".55" filter="url(#kdspb)"/>' +
    '<circle cx="80" cy="74" r="27" fill="url(#kdspo)" stroke="#ffb43a" stroke-width="2"/><ellipse cx="80" cy="74" rx="27" ry="9" fill="none" stroke="#00f0ff" stroke-width=".9" opacity=".45"/><ellipse cx="80" cy="74" rx="10" ry="27" fill="none" stroke="#00f0ff" stroke-width=".9" opacity=".45"/>' +
    '<g class="kdsp-star"><g id="kdspbl"><path d="M80 74C70.5 66 72 54 82 46.5C88.5 57 88.5 66.5 80 74Z" fill="url(#kdspg)" stroke="#fff3cf" stroke-width="1" stroke-linejoin="round"/></g><use href="#kdspbl" transform="rotate(120 80 74)"/><use href="#kdspbl" transform="rotate(240 80 74)"/><circle cx="80" cy="74" r="5" fill="#fff3cf" stroke="#ff9900" stroke-width="1.6"/></g>' +
    '<path d="M100 40l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#00f0ff"/><path d="M56 96l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6Z" fill="#ffb43a"/></svg>';
  ARTS.core = '<svg viewBox="0 0 160 120" aria-hidden="true" focusable="false"><defs>' +
    '<radialGradient id="kdcl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf4a" stop-opacity=".75"/><stop offset=".6" stop-color="#ff9900" stop-opacity=".2"/><stop offset="1" stop-color="#ff9900" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="kdco" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffc83a"/><stop offset="1" stop-color="#ff8a00"/></radialGradient>' +
    '<filter id="kdcb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>' +
    '<circle cx="80" cy="74" r="60" fill="url(#kdcl)"/>' +
    '<circle cx="80" cy="74" r="42" fill="none" stroke="#00f0ff" stroke-width="2.2" stroke-dasharray="30 10" stroke-linecap="round" opacity=".85"/><circle cx="80" cy="74" r="36" fill="none" stroke="#00f0ff" stroke-width="1" opacity=".35"/>' +
    '<circle cx="80" cy="74" r="27" fill="#ffae1a" opacity=".7" filter="url(#kdcb)"/>' +
    '<circle cx="80" cy="74" r="27" fill="url(#kdco)" stroke="#fff3cf" stroke-width="2"/><ellipse cx="72" cy="63" rx="13" ry="7" fill="#fff" opacity=".4" transform="rotate(-24 72 63)"/>' +
    '<path d="M67 75l9 9 17-19" fill="none" stroke="#3a1a00" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle class="kdc-p" cx="80" cy="74" r="2.2" fill="#ffd25e" style="--dx:34.0px;--dy:0.0px;animation-delay:0.0s"/><circle class="kdc-p" cx="80" cy="74" r="3.2" fill="#00f0ff" style="--dx:29.7px;--dy:29.7px;animation-delay:0.18s"/><circle class="kdc-p" cx="80" cy="74" r="2.2" fill="#fff3cf" style="--dx:25.0px;--dy:43.3px;animation-delay:0.36s"/><circle class="kdc-p" cx="80" cy="74" r="3.2" fill="#ffd25e" style="--dx:-8.8px;--dy:32.8px;animation-delay:0.54s"/><circle class="kdc-p" cx="80" cy="74" r="2.2" fill="#00f0ff" style="--dx:-21.0px;--dy:36.4px;animation-delay:0.72s"/><circle class="kdc-p" cx="80" cy="74" r="3.2" fill="#fff3cf" style="--dx:-48.3px;--dy:12.9px;animation-delay:0.9s"/><circle class="kdc-p" cx="80" cy="74" r="2.2" fill="#ffd25e" style="--dx:-34.0px;--dy:0.0px;animation-delay:1.08s"/><circle class="kdc-p" cx="80" cy="74" r="3.2" fill="#00f0ff" style="--dx:-29.7px;--dy:-29.7px;animation-delay:1.26s"/><circle class="kdc-p" cx="80" cy="74" r="2.2" fill="#fff3cf" style="--dx:-25.0px;--dy:-43.3px;animation-delay:1.44s"/><circle class="kdc-p" cx="80" cy="74" r="3.2" fill="#ffd25e" style="--dx:8.8px;--dy:-32.8px;animation-delay:1.62s"/><circle class="kdc-p" cx="80" cy="74" r="2.2" fill="#00f0ff" style="--dx:21.0px;--dy:-36.4px;animation-delay:1.8s"/><circle class="kdc-p" cx="80" cy="74" r="3.2" fill="#fff3cf" style="--dx:48.3px;--dy:-12.9px;animation-delay:1.98s"/></svg>';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* hai bảng chào mừng (Sẵn sàng chưa? và Khởi tạo thành công!) dùng chung một nhạc hiệu */
  function jingle() { try { if (window.KDSfx && KDSfx.play && KDSfx.play('unlock')) return; } catch (e) {} tap(); }
  function tap() { try { if (window.KDSfx && KDSfx.play) KDSfx.play('tap'); } catch (e) {} }
  function ensure() {
    if (ov) return;
    var st = document.createElement('style'); st.textContent = CSS + CSS2 + CSS3 + CSS4 + CSSF + CSSG + CSSH + CSSI + '@keyframes kdcfOvIn{from{opacity:0}to{opacity:1}}.kdcf-ov.on{animation:kdcfOvIn .32s ease both}.kdcf-ov.on.out{animation:none;opacity:0;transition:opacity .24s ease;pointer-events:none}@media(prefers-reduced-motion:reduce){.kdcf-ov.on{animation:none}.kdcf-ov.on.out{transition:none}}'; document.head.appendChild(st);
    ov = document.createElement('div'); ov.className = 'kdcf-ov'; ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="kdcf-card" id="kdcf-card"><button type="button" class="kdcf-x" id="kdcf-x" aria-label="Đóng"></button><div id="kdcf-h"></div><h3 id="kdcf-t"></h3><div class="kdcf-b" id="kdcf-b"></div><div class="kdcf-row"><button type="button" class="kdcf-no" id="kdcf-no"></button><button type="button" class="kdcf-yes" id="kdcf-yes"></button></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target !== ov || !cur) return; if (cur.outside) { if (!cur.single) done(false); return; } nudge(ov.querySelector('#kdcf-card')); });   /* hộp cần quyết định: bấm ra ngoài không đóng, chỉ rung nhẹ nhắc chọn một nút (muốn cho đóng thì truyền outside:true) */
    ov.querySelector('#kdcf-no').addEventListener('click', function () { done(false); });
    ov.querySelector('#kdcf-x').addEventListener('click', function () { done(false); });
    ov.querySelector('#kdcf-yes').addEventListener('click', function () { done(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) done(false); });
  }
  function nudge(c) { try { if (!c || !c.animate) return; c.animate([{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '7px 0' }, { translate: '-4px 0' }, { translate: '0 0' }], { duration: 280, easing: 'ease-out' }); } catch (e) {} }
  function done(yes) {
    var c = cur; if (!c) return; cur = null; clearTimeout(lockT); tap();
    /* chuyển cảnh êm: bảng mờ dần (0,24 giây), nghỉ một nhịp (0,26 giây) rồi mới chạy việc kế tiếp, để bảng sau không nhảy bụp vào mặt */
    ov.classList.add('out'); clearTimeout(hideT);
    hideT = setTimeout(function () { if (!cur) { ov.classList.remove('on'); ov.classList.remove('out'); } }, 250);
    setTimeout(function () { try { if (yes) { if (c.onOk) c.onOk(); } else if (c.onCancel) c.onCancel(); } catch (e) {} }, 510);
  }
  function show(o, single) {
    ensure(); clearTimeout(hideT); ov.classList.remove('out'); cur = { onOk: o.onOk, onCancel: o.onCancel, single: single, outside: !!o.outside };
    var T = window.KDTiles, card = ov.querySelector('#kdcf-card');
    var A = ARTS[o.art || (o.icon === 'briefcase' ? 'briefcase' : '')];
    card.classList.toggle('hero', !!(A || (o.icon && T))); card.classList.toggle('art', !!A); card.classList.toggle('glow', o.art === 'spark' || o.art === 'core' || o.art === 'ufo');
    ov.querySelector('#kdcf-h').innerHTML = A ? '<div class="kdcf-art' + (o.art === 'broke' || o.art === 'fee' ? ' big' : '') + '">' + A + '</div>' : (o.icon && T) ? '<div class="kdcf-hero ' + (o.tone || '') + '">' + T.ico(o.icon, 50) + '</div>' : '';
    ov.querySelector('#kdcf-x').innerHTML = T ? T.ico('x', 16) : '';
    if (o.titleHtml) ov.querySelector('#kdcf-t').innerHTML = o.titleHtml; else ov.querySelector('#kdcf-t').textContent = o.title || '';
    card.classList.toggle('fee', o.cls === 'fee');
    ov.querySelector('#kdcf-b').innerHTML = (o.sub ? '<p class="kdcf-sub">' + esc(o.sub) + '</p>' : '') + (o.tiles && T ? T.grid(o.tiles, o.cols || 2).replace('class="kdt-g"', 'class="kdt-g' + ((o.cols === 3) ? ' three' : '') + '"') : '') + (o.body || (o.text ? '<p>' + esc(o.text) + '</p>' : '')) + (o.fine ? '<div class="kdcf-fine">' + esc(o.fine) + '</div>' : '');
    var no = ov.querySelector('#kdcf-no'), yes = ov.querySelector('#kdcf-yes');
    no.style.display = (single || o.hideNo) ? 'none' : ''; no.textContent = o.cancel || 'Để sau'; yes.textContent = o.ok || (single ? 'Đã hiểu' : 'Đồng ý');
    if (o.hideNo) ov.querySelector('.kdcf-row').style.marginTop = '14px'; yes.disabled = true; clearTimeout(lockT); lockT = setTimeout(function () { yes.disabled = false; }, 280);   /* tránh chạm đúp lọt vào nút đồng ý */
    ov.classList.add('on'); if (o.art === 'spark' || o.art === 'core' || o.art === 'ufo') jingle(); else tap();
  }
  window.KDConfirm = {
    ask: function (o) { show(o || {}, false); },
    info: function (o) { show(o || {}, true); },
    isOpen: function () { return !!cur; },
    art: function (n) { return ARTS[n] || ''; }   /* cho trang khác dùng lại tranh (vd. thẻ "Bạn chưa có việc chính") */
  };
})();
