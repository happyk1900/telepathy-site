/* K-DRIVE · Hiệu ứng sống cho phi thuyền Sao nhỏ (Bên B, mục 4b + 4c), chép từ mau_bay_dau_index.html
   KDPodFx.wrap(host, hourFn) -> phần tử để KDPod.mount vào. Dựng: quầng + vòng sóng + đốm quanh thân + hạt rơi (dưới), thân bồng bềnh, tia lấp lánh, đèn pin (trên).
   Khung mẫu 80 px, nút trong app 56 px nên cả khối thu 0,7. Đèn bật 18h-23h; 0h-5h ngủ: tắt đèn, màu xanh tím chậm. */
(function (g) {
  'use strict';
  var CSS = '' +
    '.kdpx-sc{position:absolute;left:0;top:0;width:80px;height:80px;transform:scale(.7);transform-origin:0 0;pointer-events:none}' +
    '.kdpx-in{position:absolute;left:0;top:0;right:0;bottom:0;animation:kdpx-bob 3.4s ease-in-out infinite}' +
    '@keyframes kdpx-bob{0%,100%{transform:translateY(1px) rotate(-1.4deg)}50%{transform:translateY(-4.5px) rotate(1.4deg)}}' +
    '.kdpx-aura{--c:255,214,110}' +
    '.kdpx-aura .glow{position:absolute;left:-22px;top:-22px;width:124px;height:124px;border-radius:50%;background:radial-gradient(circle,rgba(var(--c),.55) 0,rgba(var(--c),.22) 38%,rgba(var(--c),0) 68%);mix-blend-mode:screen;animation:kdpx-gl 3.2s ease-in-out infinite}' +
    '@keyframes kdpx-gl{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.08)}}' +
    '.kdpx-aura .ring{position:absolute;left:14px;top:14px;width:52px;height:52px;border-radius:50%;border:1.4px solid rgba(var(--c),.85);box-shadow:0 0 6px rgba(var(--c),.6);opacity:0;animation:kdpx-rg 3.6s ease-out infinite}' +
    '.kdpx-aura .ring.r2{animation-delay:1.8s}' +
    '@keyframes kdpx-rg{0%{opacity:.75;transform:scale(.8)}100%{opacity:0;transform:scale(1.9)}}' +
    '.kdpx-aura .orb{position:absolute;left:40px;top:40px;width:0;height:0;animation:kdpx-sp var(--t,6s) linear infinite}' +
    '.kdpx-aura .orb i{position:absolute;left:var(--r);top:-2px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:#fff6c8;box-shadow:0 0 5px 1.5px rgba(var(--c),.95);animation:kdpx-tw 1.6s ease-in-out infinite}' +
    '.kdpx-aura .tilt{position:absolute;left:0;top:0;width:80px;height:80px;transform:rotate(-18deg) scaleY(.55)}' +
    '@keyframes kdpx-sp{to{transform:rotate(360deg)}}' +
    '@keyframes kdpx-tw{0%,100%{opacity:.45;transform:scale(.7)}50%{opacity:1;transform:scale(1.2)}}' +
    '.kdpx-aura .mote{position:absolute;left:25px;top:66px;width:3px;height:3px;border-radius:50%;background:#ffe9a8;box-shadow:0 0 4px 1px rgba(var(--c),.9);opacity:0;animation:kdpx-mt 1.9s ease-in infinite}' +
    '@keyframes kdpx-mt{0%{opacity:0;transform:translate(0,0)}15%{opacity:.95}100%{opacity:0;transform:translate(var(--dx,0px),22px) scale(.4)}}' +
    '.kdpx-h.q .kdpx-aura{--c:150,170,255}.kdpx-h.q .kdpx-aura .glow,.kdpx-h.q .kdpx-aura .orb,.kdpx-h.q .kdpx-aura .mote{opacity:.35}' +
    '.kdpx-h.q .kdpx-aura .glow{animation-duration:6s}.kdpx-h.q .kdpx-aura .ring{display:none}.kdpx-h.q .kdpx-in{animation-duration:6.5s}' +
    '.kdpx-g4{position:absolute;width:11px;height:11px;margin:-5.5px 0 0 -5.5px;pointer-events:none;opacity:0;animation:kdpx-g4 4.4s ease-in-out infinite;z-index:3;background:radial-gradient(circle,#fff 0,rgba(255,240,180,.9) 18%,rgba(255,226,140,0) 60%);clip-path:polygon(50% 0,59% 41%,100% 50%,59% 59%,50% 100%,41% 59%,0 50%,41% 41%);filter:drop-shadow(0 0 2px #fff3b8)}' +
    '@keyframes kdpx-g4{0%,62%,100%{opacity:0;transform:scale(.3) rotate(0)}74%{opacity:1;transform:scale(var(--s,1)) rotate(25deg)}88%{opacity:0;transform:scale(.4) rotate(60deg)}}' +
    '.kdpx-h.q .kdpx-g4{display:none}' +
    '.kdpx-lamp{position:absolute;left:0;top:0;width:80px;height:80px;pointer-events:none;opacity:0;transition:opacity .8s}.kdpx-lamp.on{opacity:1}' +
    '.kdpx-lamp .beam{position:absolute;left:36px;top:-74px;width:90px;height:84px;transform-origin:4px 84px;transform:rotate(38deg);background:linear-gradient(to top,rgba(255,244,190,.85),rgba(255,236,160,.38) 45%,rgba(255,230,150,0));clip-path:polygon(4% 100%,0% 100%,52% 0,100% 0);filter:blur(1.2px);mix-blend-mode:screen;animation:kdpx-sway 4.6s ease-in-out infinite}' +
    '.kdpx-lamp .bulb{position:absolute;left:34px;top:6px;width:9px;height:7px;border-radius:5px 5px 3px 3px;background:radial-gradient(circle at 50% 70%,#fff,#ffe9a0 60%,#d9a93c);box-shadow:0 0 6px 2px rgba(255,236,150,.9)}' +
    '@keyframes kdpx-sway{0%,100%{transform:rotate(32deg)}50%{transform:rotate(44deg)}}' +
    /* máy yếu / tiết kiệm pin: giữ bồng bềnh và quầng sáng, bỏ vòng sóng, đốm bay, hạt rơi, tia lấp lánh */
    '.kdpx-h.lite .kdpx-aura .ring,.kdpx-h.lite .kdpx-aura .tilt,.kdpx-h.lite .kdpx-aura .mote,.kdpx-h.lite .kdpx-g4{display:none}' +
    /* màn hình chính đang bị bảng khác phủ: dừng hoạt ảnh */
    '.kdpx-h.hold *{animation-play-state:paused!important}' +
    '@media(prefers-reduced-motion:reduce){.kdpx-in,.kdpx-aura .glow,.kdpx-aura .ring,.kdpx-aura .orb,.kdpx-aura .orb i,.kdpx-aura .mote,.kdpx-lamp .beam{animation:none}.kdpx-aura .ring,.kdpx-aura .mote,.kdpx-g4{display:none}}';

  function el(c, p, t) { var e = document.createElement(t || 'div'); if (c) e.className = c; if (p) p.appendChild(e); return e; }
  function css() { if (document.getElementById('kdpx-css')) return; var s = document.createElement('style'); s.id = 'kdpx-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* máy yếu hoặc tiết kiệm pin (dùng chung cho mọi phi thuyền) */
  var lowBat = false, lowDev = false;
  try { lowDev = (navigator.deviceMemory && navigator.deviceMemory <= 2) || !!(navigator.connection && navigator.connection.saveData); } catch (e) {}
  try { if (navigator.getBattery) navigator.getBattery().then(function (b) { function u() { lowBat = !b.charging && b.level <= 0.2; } u(); b.addEventListener('levelchange', u); b.addEventListener('chargingchange', u); }); } catch (e) {}

  function blocked() { return document.hidden || !!document.querySelector('.kdp-ov.on, .pastel-modal.active, .kdcf-ov.on'); }

  function wrap(host, hourFn) {
    css(); host.classList.add('kdpx-h');
    var sc1 = el('kdpx-sc', host), au = el('kdpx-aura', sc1);
    el('glow', au); el('ring', au); el('ring r2', au);
    var tl = el('tilt', au);
    [['36px', '6.4s', ''], ['31px', '4.6s', '-1.8s', '-.5s'], ['40px', '8.2s', '-4s', '-1s']].forEach(function (o) {
      var ob = el('orb', tl); ob.style.setProperty('--r', o[0]); ob.style.setProperty('--t', o[1]); if (o[2]) ob.style.animationDelay = o[2]; var i = el('', ob, 'i'); if (o[3]) i.style.animationDelay = o[3];
    });
    [[-4, 0, 25], [3, .6, 28], [-1, 1.2, 26]].forEach(function (m) { var d = el('mote', au); d.style.setProperty('--dx', m[0] + 'px'); d.style.animationDelay = m[1] + 's'; d.style.left = m[2] + 'px'; });
    var inn = el('kdpx-in', host);                 /* nơi KDPod.mount vào */
    var sc2 = el('kdpx-sc', inn);                  /* tia lấp lánh ở đầu hai tai và hai cánh (toạ độ khung 80 px) */
    [[13.4, 5, 0, 1.1], [66.8, 6.4, 1.1, 1], [4.4, 44, 2.2, .8], [76, 54, 3.3, .8]].forEach(function (p) { var d = el('kdpx-g4', sc2); d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px'; d.style.animationDelay = p[2] + 's'; d.style.setProperty('--s', p[3]); });
    var sc3 = el('kdpx-sc', host), lamp = el('kdpx-lamp', sc3); el('beam', lamp); el('bulb', lamp);
    function H() { try { return hourFn ? hourFn() : new Date().getHours(); } catch (e) { return new Date().getHours(); } }
    function upd() {
      var h = H(); host.classList.toggle('q', h < 5); lamp.classList.toggle('on', h >= 18 && h < 23);
      host.classList.toggle('lite', lowDev || lowBat); host.classList.toggle('hold', blocked());
    }
    upd();
    var iv = setInterval(function () { if (!host.isConnected) { clearInterval(iv); return; } upd(); }, 2000);
    document.addEventListener('visibilitychange', upd);
    host.__fx = { upd: upd, face: function (left) { lamp.style.transform = left ? 'scaleX(-1)' : 'none'; } };
    return inn;
  }
  g.KDPodFx = { wrap: wrap };
})(window);
