/* ===== kd_crash.js v4: màn chào K-DRIVE: đĩa ngủ gật bay vòng cung từ góc trên-phải, lao vào màn hình (chớp trắng), dính trên kính rồi rơi ngược vào quả cầu đúng tiếng bùm của nhạc =====
   Thiết kế cho máy yếu / máy lag:
   - Vị trí đĩa là HÀM CỦA ĐỒNG HỒ (giây của bài nhạc, hoặc đồng hồ máy nếu không có nhạc), tính lại mỗi khung hình. Lag thì mất khung hình chứ đĩa không bao giờ trễ.
   - Điểm đáp luôn nhắm vào vị trí quả cầu HIỆN TẠI (đọc lại liên tục), nên layout xê dịch cũng không lệch.
   - Va chạm chắc chắn xảy ra: tới giờ là nổ tại quả cầu, dù đĩa chưa kịp "vẽ" tới nơi (đĩa được kéo thẳng tới đích).
   - Ảnh tải và giải mã sẵn từ đầu, không đổ bóng/làm nhoè bằng filter (rất nặng trên máy yếu); đo độ mượt ngay lúc đĩa bay ngang, máy giật thì tự chuyển CHẾ ĐỘ NHẸ (bớt khói, tia lửa, mảnh vụn).
   Hai tiếng bùm của Pulse_of_K-Drive.mp3 ở giây 12,8 và 13,1. Chạy một lần mỗi lần mở app. Máy bật "giảm chuyển động" thì không chạy. */
(function () {
  'use strict';
  if (window.__kdCrash) return; window.__kdCrash = 1; window.__kdCrashTag = 1;   /* báo cho trang chào biết bản này có gọi kdTagGo */
  var de = document.documentElement, played = false, BOOM1 = 12.75, BOOM2 = 13.12, GHOST_AT = 1700, GHOST_MS = 1800, GHOST_FIRST = 2200;   /* GHOST_FIRST: chữ chủ đề hiện khi bức tranh đã hiện rõ */
  function ssGet() { try { return sessionStorage.getItem('kd_crash'); } catch (e) { return null; } }
  function ssSet(v) { try { sessionStorage.setItem('kd_crash', v); } catch (e) {} }
  function unlockLogin() { try { if (window.kdLoginUnlock) window.kdLoginUnlock(); } catch (e) {} }   /* nhân vật hiện rõ: mở khóa 2 nút ở màn đăng nhập */
  function tagGo() { try { if (window.kdTagGo) window.kdTagGo(); } catch (e) {} unlockLogin(); }
  function reduce() { try { return window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } }
  function el(css, parent) { var d = document.createElement('div'); d.style.cssText = css; (parent || document.body).appendChild(d); return d; }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function audio() { try { if (window.KDMusic && KDMusic.isOn() && KDMusic.kind() === 'intro' && KDMusic.state() === 'playing') return KDMusic.time(); } catch (e) {} return -1; }

  /* tải và giải mã ảnh sớm, để lúc bay không bị khựng */
  var IM = {};
  function pre(k, src) { var i = new Image(); i.alt = ''; i.decoding = 'async'; i.src = src; IM[k] = i; try { if (i.decode) i.decode().catch(function () {}); } catch (e) {} return i; }
  pre('nap', 'assets/art/ufo_nap2.webp'); pre('stuck', 'assets/art/ufo_stuck.webp');
  function okImg(i) { return i && i.complete && i.naturalWidth > 0; }

  /* ĐĨA BAY ĐÃ TRANG TRÍ: nếu người chơi đã mua và đang dùng đồ phi thuyền (kd_garage.js) thì đĩa bay ngang ở màn chào được dựng từ đúng bộ đồ đó thay cho ảnh cố định.
     Màn chào chạy trước khi đăng nhập nên đọc thẳng dữ liệu đã lưu trên máy; chưa trang trí gì thì giữ đĩa gốc. Cảnh đĩa rơi giữ ảnh riêng. */
  /* chữ z z Z bay lên trên đầu phi hành gia đang ngủ gật (dùng chung cho đĩa gốc và đĩa dựng từ đồ trang trí) */
  function nodCss() { if (document.getElementById('kd-nod-css')) return; var st = document.createElement('style'); st.id = 'kd-nod-css'; st.textContent = '.ga-r.kd-nod .gd{transform-origin:50% 100%;animation:kdNod 2.8s ease-in-out infinite}@keyframes kdNod{0%,50%{transform:none}78%{transform:rotate(3.2deg) translateY(2.5%)}86%{transform:rotate(-.8deg)}100%{transform:none}}.kdz{position:absolute;pointer-events:none;font:800 calc(var(--s)*.1)/1 "Be Vietnam Pro",system-ui,sans-serif;color:#dff6ff;text-shadow:0 0 8px rgba(130,210,255,.9);opacity:0;z-index:6;font-style:normal;left:64%;top:16%;animation:kdZ 2.8s ease-out infinite}.kdz2{left:72%;top:6%;font-size:calc(var(--s)*.13);animation-delay:.5s}@keyframes kdZ{0%{opacity:0;transform:translate(0,8px) scale(.7)}25%{opacity:1}100%{opacity:0;transform:translate(10px,-18px) scale(1.15)}}.ga-r.kd-nod[data-hull]:not([data-hull=""]) .ga-fl>img{transform-origin:50% 88%;animation:kdNod 2.8s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.ga-r.kd-nod .gd,.ga-r.kd-nod .ga-fl>img,.kdz{animation:none}.kdz{opacity:.9}}.kd-nap .kdz{left:40%;top:15%;font-size:calc(var(--s)*.095);color:#fff;text-shadow:0 0 6px rgba(255,170,230,.95),0 0 14px rgba(130,210,255,.8)}.kd-nap .kdz2{left:47%;top:8%;font-size:calc(var(--s)*.125)}.kd-nap .kdz3{left:55%;top:0%;font-size:calc(var(--s)*.16);animation-delay:1s}.kd-nap .kdz{animation-duration:3s}'; document.head.appendChild(st); }
  var GA = { el: null };
  (function () {
    try {
      if (1) return; /* màn chào luôn dùng đĩa bay mặc định, không theo đồ đã trang bị */
      var d = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'), e = d && d.equipped && d.equipped.ufo;
      if (!e || typeof e !== 'object' || !Object.keys(e).some(function (k) { return e[k]; })) return;
      var src = (document.currentScript && document.currentScript.src || '').replace(/crash\.js.*$/, 'garage.js');
      if (!src) return;
      var sc = document.createElement('script'); sc.src = src; sc.async = true;
      sc.onload = function () {
        try {
          if (!window.KDGarage) return;
          var had = 'KD' in window; if (!had) window.KD = { data: d };
          try {
            var r = document.createElement('span'), art = src.replace(/shared\/kd_garage\.js.*$/, 'assets/art/');
            /* ngồi lái nhưng gật gù: đĩa gốc (ufo_fly.png), khoang lái dùng bản nhắm mắt của tư thế lái (dome_nod), đầu gật nhẹ và có chữ z bay lên */
            r.innerHTML = '<span class="ga-fl"><img alt="" src="' + art + 'ufo_fly.png"></span><i class="kdz kdz1">z</i><i class="kdz kdz2">Z</i>';
            r.className = 'kd-nod'; KDGarage.layers(r);
            try { var ia = r.querySelector('.gd .ia'); if (ia) ia.src = art + 'ship/dome_nod.webp'; } catch (x) {}
            nodCss();
            if (r.getAttribute('data-hull') || r.getAttribute('data-ug') || r.getAttribute('data-bc') || r.getAttribute('data-tr') || r.getAttribute('data-gl')) GA.el = r;
          } finally { if (!had) delete window.KD; }
        } catch (x) {}
      };
      document.head.appendChild(sc);
    } catch (x) {}
  })();

  /* nội suy theo bảng mốc [{o, x, y, s, a, op}] */
  function kfAt(kf, p) {
    p = clamp(p, 0, 1);
    for (var i = 1; i < kf.length; i++) {
      if (p <= kf[i].o) { var A = kf[i - 1], B = kf[i], t = (p - A.o) / ((B.o - A.o) || 1); return { x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t), s: lerp(A.s, B.s, t), a: lerp(A.a, B.a, t), op: lerp(A.op, B.op, t) }; }
    }
    var L = kf[kf.length - 1]; return { x: L.x, y: L.y, s: L.s, a: L.a, op: L.op };
  }
  function put(im, S, q) { im.style.transform = 'translate3d(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px,0) scale(' + q.s.toFixed(3) + ') rotate(' + q.a.toFixed(1) + 'deg)'; im.style.opacity = q.op.toFixed(2); }


  /* ---- Cảnh mới (v4): đĩa ngủ gật bay vòng cung từ góc trên-phải, vòng nhỏ dần mà to dần (lại gần), gật gù, rồi lao thẳng vào màn hình;
     chớp trắng, đổi sang ảnh đĩa dính trên kính, tuột xuống rồi xoay rơi ngược vào quả cầu (nổ đúng tiếng bùm của nhạc nếu có nhạc). ---- */
  var DASH = 450, STUCK = 850, FALL = 2600, TAIL = DASH + STUCK + FALL;
  function easeIO(p) { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); }
  function sfx(n) { try { if (window.KDSfx) KDSfx.play(n); } catch (e) {} }

  function run(force) {
    try {
      if (played || (!force && (reduce() || ssGet() === '1'))) return;
      var ow = document.getElementById('orb-wrap'); if (!ow) return;
      var calm = IM.nap, stk = IM.stuck;
      if (!okImg(stk) || (calm !== GA.el && !okImg(calm))) { if ((!stk.complete || (calm !== GA.el && !calm.complete)) && (run._n = (run._n || 0) + 1) < 40) setTimeout(function () { run(force); }, 120); return; }   /* chưa tải xong: đợi chút; hỏng hẳn thì thôi */
      played = true; if (!force) ssSet('1'); window.__kdCrashRan = 1; setTimeout(tagGo, 32000); setTimeout(unlockLogin, 7000);   /* nút Google mở sau 7 giây, không chờ hết phim */
      var W = innerWidth, H = innerHeight, S0 = Math.min(280, W * .62), isGA = calm === GA.el, HH = isGA ? S0 : S0 * stk.naturalHeight / stk.naturalWidth;
      var box = el('position:fixed;inset:0;z-index:2147483100;pointer-events:none;overflow:hidden;contain:layout paint');
      function base(h) { return 'position:absolute;left:0;top:0;width:' + S0 + 'px;height:' + h + 'px;margin:' + (-h / 2) + 'px 0 0 ' + (-S0 / 2) + 'px;opacity:0;will-change:transform,opacity;backface-visibility:hidden;display:block'; }
      if (isGA) { nodCss(); calm.style.cssText = base(S0) + ';--s:' + S0 + 'px'; } else { calm.style.cssText = base(HH); }
      box.appendChild(calm);
      stk.style.cssText = base(HH) + ';display:none'; box.appendChild(stk);
      var flashEl = el('position:absolute;inset:0;background:#fff;opacity:0;will-change:opacity', box);
      function put2(im, x, y, sx, sy, a, op) { im.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + a.toFixed(1) + 'deg) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')'; im.style.opacity = op.toFixed(2); }

      var P = { cx: 0, cy: 0, r: 128 }, lastRead = -1e9;
      function readPlanet(t) { if (t - lastRead < 220 && P.cx) return; lastRead = t; try { var r = ow.getBoundingClientRect(); if (r.width) { P.cx = r.left + r.width / 2; P.cy = r.top + r.height / 2; P.r = r.width; } } catch (e) {} }
      readPlanet(now()); if (!P.cx) { P.cx = W / 2; P.cy = H * .38; }

      /* mốc thời gian: có nhạc thì chốt giờ chạm quả cầu = tiếng bùm đầu (BOOM1), đĩa xuất hiện đúng lúc để đủ thời gian bay; không có nhạc thì chạy 4,2 giây rồi tới đoạn đập kính */
      var t0 = now(), a0 = audio(), left = a0 >= 0 ? (BOOM1 - a0) * 1000 : -1, sync = left >= TAIL + 3500 && left <= 15000;
      var ARC = sync ? clamp(left - TAIL, 3500, 6000) : 4200, hitWall = t0 + (sync ? left : ARC + TAIL);
      var trail = null, lite = false, dts = [], lastF = 0, lastPuff = 0, puffs = 0, done = false, st = { w: 0, k: 0, f: 0 }, shakeT = 0;
      window.__kdDbg = { sync: sync, ARC: ARC, left: left };

      var Cx = W / 2, Cy = H * .40, sx0 = 1.12 * W, sy0 = -.08 * H, th0 = Math.atan2(sy0 - Cy, sx0 - Cx), rx0 = sx0 - Cx, ry0 = Cy - sy0;   /* xuất phát từ góc trên-phải */
      var sK = W * 1.18 / S0, sD = (isGA ? W * 1.0 : W * 1.25) / S0, yK = H * .44;

      function arcPose(e) {
        var u = clamp(e / ARC, 0, 1), v = clamp(u / .78, 0, 1), vo = easeIO(v) * (1 - v) + (1 - Math.pow(1 - v, 1.7)) * v,   /* ra khỏi góc chậm, nhanh dần giữa chừng, chậm lại khi gục */ rr = Math.pow(1 - v, 1.3);
        var th = th0 - 6.283 * 1.15 * vo, doze = clamp((u - .6) / .2, 0, 1);
        var x = Cx + Math.cos(th) * rx0 * rr, y = Cy + Math.sin(th) * ry0 * rr + Math.sin(e / 430) * H * .007 * doze;
        var s = lerp(.2, 1, easeIO(v)), a = Math.sin(th * 1.0) * 11 * rr + Math.sin(e / 330) * 5 * doze;
        return { x: x, y: y, s: s, a: a, op: clamp(e / 350, 0, 1) };
      }
      function fallPose(p) {
        var e = .35 * p + .65 * (p * p * (3 - 2 * p));
        var ex = Math.min(sK * .5, 1.2);
        var kf = [
          { o: 0, x: Cx, y: yK, s: sK, a: 0, op: 1 },
          { o: .22, x: Cx - W * .015, y: yK + H * .05, s: sK * .98, a: -4, op: 1 },
          { o: .5, x: lerp(Cx, P.cx, .55), y: lerp(yK + H * .05, P.cy, .55), s: sK * .36, a: -150, op: 1 },
          { o: .8, x: P.cx + W * .06, y: P.cy - P.r * .45, s: Math.max(.2, sK * .09), a: -300, op: 1 },
          { o: 1, x: P.cx, y: P.cy - P.r * .02, s: Math.max(.07, P.r * .25 / S0), a: -440, op: 1 }
        ];
        return kfAt(kf, e);
      }
      function puff(q) {
        if (lite || puffs > 14) return; puffs++;
        var sz = Math.max(8, S0 * q.s * .14), spark = Math.random() < .35;
        var p = el('position:absolute;left:' + (q.x - sz / 2).toFixed(1) + 'px;top:' + (q.y - sz / 2).toFixed(1) + 'px;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;border-radius:50%;background:' + (spark ? 'radial-gradient(circle,#e8fbff,#6fe0ff 55%,rgba(80,200,255,0) 72%)' : 'radial-gradient(circle,rgba(110,120,170,.55),rgba(70,70,120,.25) 60%,rgba(40,36,64,0) 74%)'), box);
        var a = p.animate([{ transform: 'translate(0,0) scale(.6)', opacity: .9 }, { transform: 'translate(' + ((Math.random() - .5) * 40) + 'px,' + (-8 + Math.random() * 30) + 'px) scale(' + (spark ? 1.2 : 2.6) + ')', opacity: 0 }], { duration: spark ? 520 : 950, easing: 'ease-out' });
        a.onfinish = function () { puffs--; try { p.remove(); } catch (e) {} };
      }
      function shakePage(ms, px) {
        try { var pg = document.querySelector('.page'); if (!pg || !pg.animate) return; var k = [], n = 8, i; for (i = 0; i <= n; i++) { var f = 1 - i / n; k.push({ transform: 'translate(' + ((i % 2 ? 1 : -1) * px * f).toFixed(1) + 'px,' + ((i % 3 ? 1 : -1) * px * .6 * f).toFixed(1) + 'px)' }); } k.push({ transform: 'translate(0,0)' }); pg.animate(k, { duration: ms, easing: 'linear' }); } catch (e) {}
      }
      function padShake(f) {
        try {
          var els = [document.querySelector('#lg-art .lg-pad'), document.getElementById('lg-rk')], k = [], n = 10, i, u = innerWidth * .011 * f;
          for (i = 0; i <= n; i++) { var d = 1 - i / n; k.push({ transform: 'translate3d(' + ((i % 2 ? 1 : -1) * u * d).toFixed(2) + 'px,' + ((i % 3 ? -1 : 1) * u * .55 * d).toFixed(2) + 'px,0)' }); }
          els.forEach(function (e) { if (e && e.animate) e.animate(k, { duration: 440, easing: 'linear' }); });
          if (navigator.vibrate) navigator.vibrate(f > 1 ? 70 : 45);
        } catch (e) {}
      }
      function skip() { if (done) return; done = true; try { document.removeEventListener('pointerdown', onTap, true); } catch (e) {} try { box.remove(); } catch (e) {} tagGo(); }
      function onTap() {}
      /* chạm lỡ tay không bỏ qua cảnh nữa: chỉ nút "Bỏ qua" nhỏ ở góc (hiện sau màn chào K-DRIVE) */
      (function () {
        var sb = document.createElement('button'); sb.type = 'button'; sb.textContent = 'Bỏ qua';
        sb.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 18px);z-index:2147483600;pointer-events:auto;padding:7px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(10,6,30,.55);color:#fff;font:700 12px "Be Vietnam Pro",system-ui,sans-serif;opacity:0;transition:opacity .4s;cursor:pointer';
        box.appendChild(sb); setTimeout(function () { sb.style.opacity = '1'; }, 2600); sb.onclick = skip;
      })();

      function frame(t) {
        if (done) return;
        if (!box.isConnected) { done = true; return; }
        if (lastF) dts.push(t - lastF); lastF = t;
        readPlanet(t);
        var tl = hitWall - t, au = audio(); if (sync && au >= 0) tl = Math.min(tl, (BOOM1 - au) * 1000);
        var e = ARC + TAIL - tl;
        if (e < -50 && !st.w) { requestAnimationFrame(frame); return; }   /* đang chờ tới giờ xuất hiện */
        if (tl < -1500) { skip(); return; }   /* app bị tạm dừng rất lâu: bỏ qua hiệu ứng */
        if (e < ARC) {
          st.w = 1;
          if (e > 3000 && !st.l) { st.l = 1; var slow = 0; for (var i = 0; i < dts.length; i++) if (dts[i] > 34) slow++; lite = dts.length < 40 || slow > dts.length * .4; window.__kdDbg.lite = lite; }
          var q = arcPose(Math.max(0, e)); put2(calm, q.x, q.y, q.s, q.s, q.a, q.op);
        } else if (e < ARC + DASH) {
          if (!st.k) { st.k = 1; sfx('ufo_whoosh'); }
          var p = (e - ARC) / DASH, E = Math.pow(p, 2.2), q0 = arcPose(ARC);
          put2(calm, lerp(q0.x, Cx, E), lerp(q0.y, yK, E), lerp(1, sD, E), lerp(1, sD, E), lerp(q0.a, 0, Math.min(1, p * 2.5)), 1);
        } else if (e < ARC + DASH + STUCK) {
          if (!st.s) {   /* chớp trắng, đổi sang ảnh đĩa dính trên kính */
            st.s = 1; shakeT = t; calm.style.display = 'none'; stk.style.display = 'block';
            flashEl.style.opacity = '1'; try { flashEl.animate([{ opacity: 1 }, { opacity: 1, offset: .12 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }).onfinish = function () { flashEl.style.opacity = '0'; }; } catch (x) { flashEl.style.opacity = '0'; }
            sfx('ufo_thump'); shakePage(380, 7); try { if (navigator.vibrate) navigator.vibrate(60); } catch (x) {}
          }
          var ts = t - shakeT, k = Math.max(0, 1 - ts / 260), sh = Math.sin(ts / 24) * 5 * Math.max(0, 1 - ts / 420);
          put2(stk, Cx + sh, yK, sK * (1 + .08 * k), sK * (1 - .10 * k), Math.sin(ts / 60) * 1.5 * k, 1);
        } else if (tl > 0) {
          /* đĩa dính trên kính rồi trượt chậm xuống như miếng cao su ném vào cửa kính: lúc đầu gần như đứng, rồi tụt dần, bị méo dài ra, để lại vệt mờ phía trên */
          if (!st.f) { st.f = 1; if (!trail) { trail = el('position:absolute;left:' + (Cx - W * .26).toFixed(1) + 'px;top:' + yK.toFixed(1) + 'px;width:' + (W * .52).toFixed(1) + 'px;height:100px;transform-origin:50% 0;transform:scaleY(.01);opacity:0;border-radius:40% 40% 50% 50%/10% 10% 50% 50%;background:linear-gradient(180deg,rgba(215,235,255,.0),rgba(215,235,255,.20) 20%,rgba(190,215,255,.10));will-change:transform,opacity', box); box.insertBefore(trail, stk); } }
          var pf = clamp((e - ARC - DASH - STUCK) / FALL, 0, 1), sl = Math.pow(pf, 1.9), yEnd = H + W * .62, yy = yK + (yEnd - yK) * sl;
          put2(stk, Cx + Math.sin(pf * 7) * W * .006, yy, sK * (1 - .03 * pf), sK * (1 + .07 * pf), Math.sin(pf * 5) * 1.6 * (1 - pf * .4), 1);
          if (trail) { trail.style.transform = 'scaleY(' + Math.max(.01, (yy - yK) / 100).toFixed(3) + ')'; trail.style.opacity = (Math.min(1, pf * 5) * (1 - clamp((pf - .7) / .3, 0, 1)) * .9).toFixed(2); }
        } else {
          /* tới giờ: đĩa đã trượt khỏi màn hình; quả cầu sáng lên nhẹ, mở khóa nút */
          readPlanet(1e12); done = true; try { document.removeEventListener('pointerdown', onTap, true); } catch (x) {}
          try { stk.style.display = 'none'; calm.style.display = 'none'; if (trail) trail.style.display = 'none'; } catch (x) {}
          try { ow.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.7) saturate(1.3)', offset: .3 }, { filter: 'brightness(1)' }], { duration: 1100, easing: 'ease-out' }); } catch (x) {}
          unlockLogin();
          /* hai tiếng bùm của nhạc (BOOM1, BOOM2): bệ phóng và tên lửa rung theo từng nhịp; không có nhạc thì thay bằng hai tiếng thịch tổng hợp */
          padShake(1); if (!sync) sfx('ufo_thump');
          setTimeout(function () { padShake(1.6); if (!sync) sfx('ufo_thump'); }, Math.round((BOOM2 - BOOM1) * 1000));
          setTimeout(function () { try { box.remove(); } catch (x) {} tagGo(); }, 300);
          return;
        }
        requestAnimationFrame(frame);
      }

      function impact(k) {
        var cx = P.cx, cy = P.cy, R = Math.max(P.r, 120) * k;
        var fl = el('position:absolute;left:' + (cx - R) + 'px;top:' + (cy - R) + 'px;width:' + (R * 2) + 'px;height:' + (R * 2) + 'px;border-radius:50%;background:radial-gradient(circle,#fff,rgba(255,226,150,.9) 30%,rgba(255,140,60,.4) 55%,rgba(255,140,60,0) 70%);will-change:transform,opacity', box);
        fl.animate([{ transform: 'scale(.15)', opacity: 1 }, { transform: 'scale(1.5)', opacity: .9, offset: .35 }, { transform: 'scale(2.4)', opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = function () { try { fl.remove(); } catch (e) {} };
        for (var j = 0; j < (lite ? 1 : 2); j++) {
          var rg = el('position:absolute;left:' + (cx - R) + 'px;top:' + (cy - R) + 'px;width:' + (R * 2) + 'px;height:' + (R * 2) + 'px;border-radius:50%;border:3px solid rgba(255,230,170,.9);will-change:transform,opacity', box);
          (function (rg, j) { rg.animate([{ transform: 'scale(.3)', opacity: .9 }, { transform: 'scale(2.6)', opacity: 0 }], { duration: 1100, delay: j * 180, easing: 'ease-out', fill: 'backwards' }).onfinish = function () { try { rg.remove(); } catch (e) {} }; })(rg, j);
        }
        var cols = ['#e9e7f2', '#b9b6cc', '#ffb45a', '#fff2b0', '#7ee8c2'], N = lite ? 7 : 16;
        for (var i = 0; i < N; i++) {
          var a = Math.random() * 6.283, d = 70 + Math.random() * 150, w = 5 + Math.random() * 9;
          var s = el('position:absolute;left:' + (cx - w / 2) + 'px;top:' + (cy - w / 2) + 'px;width:' + w + 'px;height:' + (w * (.5 + Math.random() * .6)) + 'px;border-radius:2px;background:' + cols[i % cols.length] + ';will-change:transform,opacity', box);
          (function (s, a, d) { s.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + (Math.cos(a) * d).toFixed(0) + 'px,' + (Math.sin(a) * d + 40).toFixed(0) + 'px) rotate(' + ((Math.random() - .5) * 720).toFixed(0) + 'deg)', opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = function () { try { s.remove(); } catch (e) {} }; })(s, a, d);
        }
        try {
          ow.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-6px,4px)' }, { transform: 'translate(6px,-4px)' }, { transform: 'translate(-4px,-3px)' }, { transform: 'translate(3px,2px)' }, { transform: 'translate(0,0)' }], { duration: 520 });
          if (!lite) ow.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(2.3) saturate(1.4)', offset: .25 }, { filter: 'brightness(1)' }], { duration: 900 });
          if (navigator.vibrate) navigator.vibrate(40);
        } catch (e) {}
      }
      requestAnimationFrame(frame);
    } catch (e) {}
  }
  window.kdCrashPlay = function () { played = false; run(true); };
  window.kdCrashLite = function () { window.__kdLite = 1; };

  /* Màn chào "K-DRIVE" (#kin) chạy ~2 giây ngay khi nhạc vang lên: đĩa bay ngang qua màn đó, hết màn chào thì đĩa hỏng rơi. Chỉ chạy khi màn chào có hiện (lần mở app đầu). */
  var tries = 0, iv = setInterval(function () {
    var K = document.getElementById('kin');
    if (!K) { clearInterval(iv); return; }
    var gate = document.getElementById('kn-gate'), ready = true;
    try { if (window.KDMusic && KDMusic.isOn()) ready = KDMusic.state() === 'playing'; } catch (e) {}
    if (!gate && ready) { clearInterval(iv); run(false); }
    else if (++tries > 1200) clearInterval(iv);
  }, 40);
})();
