/* ===== kd_mushin_fx.js: khoảnh khắc đạt Vô Ngã =====
   Khi người chơi làm xong việc trong ngày và quay về Trạm, trạng thái bạn đồng hành lên 'mushin'. Lần đầu mỗi ngày:
   quả cầu co lại, hạt vàng bay về, quả cầu đổi vàng kim, chữ "Vô Ngã" và lời chúc mừng, rồi ổ khóa Radar vỡ ra.
   Dài 12 giây, nhạc chạy từ đầu (màn hình tối dần trong 2 giây đầu để lộ quả cầu đang xoay, nổ ở giây 7, 5 giây cuối là chữ MUSHIN) (2 bài ngẫu nhiên mushin_nu / mushin_nam): màn hình tối đen, quả cầu xoay nhanh dần và đổi màu, nổ giây thứ 7, 3 giây cuối chữ MUSHIN. Chạm vào màn hình là bỏ qua. Không phát khi đang giờ ngủ hoặc 0h đến 5h: lúc đó chỉ đổi màu quả cầu và mở Radar, không có màn mừng.
   Sau đó cả ngày: quả cầu giữ viền vàng nhẹ (class kd-mushin). Cờ ngày lưu ở localStorage 'kd_mushin_fx_day'. */
(function () {
  'use strict';
  if (window.KDMushin) return;
  var KEY = 'kd_mushin_fx_day', playing = false, ov = null, timers = [];
  window.__kdMushinHold = false;
  function today() { try { return (window.kdDayDate ? kdDayDate() : new Date()).toDateString(); } catch (e) { return new Date().toDateString(); } }
  function played() { try { return localStorage.getItem(KEY) === today(); } catch (e) { return false; } }
  function mark() { try { localStorage.setItem(KEY, today()); } catch (e) {} }
  function quiet() {   /* chỉ 0h đến 5h: người chơi đang dùng app là đủ thức, kể cả khi giờ thức dậy đặt muộn (ví dụ 10h) */
    try { return !!(window.KDClock && KDClock.asleep()); } catch (e) { return false; }   /* theo giờ ngủ người chơi cài, không theo khung cố định */
  }
  function orb() { return document.querySelector('.orb-wrapper .sync-orb') || document.querySelector('.sync-orb'); }
  function css() {
    if (document.getElementById('kd-mushin-css')) return;
    var s = document.createElement('style'); s.id = 'kd-mushin-css';
    s.textContent =
      'html:not([data-god]) .orb-wrapper .sync-orb.kdo-scale0.kd-mushin,.sync-orb.kd-mushin{border-color:#ffd54a!important;box-shadow:0 0 0 3px rgba(255,213,74,.35),0 0 34px 6px rgba(255,200,60,.6),0 0 70px 14px rgba(255,170,40,.28),inset 0 0 26px rgba(255,230,150,.35)!important}' +
      '#kd-mushin{position:fixed;inset:0;z-index:99990;background:transparent;opacity:1;transition:opacity .7s ease;overflow:hidden;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
      '#kd-mushin.out{opacity:0}' +
      '#kd-mushin .mx-bg{position:absolute;inset:0;background:#000;opacity:0;transition:opacity 2s ease-in}' +
      '#kd-mushin.on .mx-bg{opacity:1}' +
      '#kd-mushin canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
      '#kd-mushin .mx-t{position:absolute;left:0;right:0;text-align:center;pointer-events:none;font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
      '#kd-mushin .mx-w{display:flex;justify-content:center;filter:drop-shadow(0 0 16px rgba(255,190,60,.95)) drop-shadow(0 5px 0 rgba(110,55,0,.65))}' +
      '#kd-mushin .mx-w i{font-style:normal;font-weight:800;line-height:1;letter-spacing:.03em;opacity:0;transform:scale(2.4);background:linear-gradient(180deg,#fff 0,#fff1b8 42%,#ffb52e 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}' +
      '#kd-mushin .mx-t.on .mx-w i{animation:kdMxSlam .55s cubic-bezier(.15,.9,.25,1.25) forwards}' +
      '#kd-mushin .mx-t.on .mx-w{animation:kdMxGlow 1.3s ease-in-out .7s infinite alternate}' +
      '@keyframes kdMxSlam{0%{opacity:0;transform:scale(2.4)}60%{opacity:1;transform:scale(.94)}100%{opacity:1;transform:scale(1)}}' +
      '@keyframes kdMxGlow{from{transform:scale(1)}to{transform:scale(1.035)}}' +
      '#kd-mushin .mx-s{margin:14px auto 0;max-width:280px;font-size:17px;font-weight:700;line-height:1.4;color:#fff3c4;text-shadow:0 2px 12px rgba(120,70,0,.95),0 0 22px rgba(255,200,60,.8);opacity:0;transform:translateY(10px);transition:opacity .7s ease,transform .7s ease;text-wrap:balance}' +
      '#kd-mushin .mx-s.on{opacity:1;transform:none}' +
      '#kd-mushin .mx-toast{position:absolute;left:50%;top:max(18px,env(safe-area-inset-top));transform:translate(-50%,-30px);opacity:0;padding:10px 18px;border-radius:999px;background:#fff3c4;color:#5a3a00;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.28);transition:opacity .45s ease,transform .5s cubic-bezier(.2,.9,.3,1.2);white-space:nowrap;pointer-events:none}' +
      '#kd-mushin .mx-toast.on{opacity:1;transform:translate(-50%,0)}' +
      '#kd-mushin .mx-ht{position:absolute;left:18px;right:18px;text-align:center;opacity:0;transition:opacity .9s ease;pointer-events:none;font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
      '#kd-mushin .mx-ht.on{opacity:1}#kd-mushin .mx-ht.out{opacity:0;transition:opacity .45s ease-in}' +
      '#kd-mushin .mx-hc{display:flex;justify-content:center;align-items:baseline;gap:5px;font-weight:800;line-height:1}' +
      '#kd-mushin .mx-hn{display:inline-block;min-width:.62em;font-size:68px;background:linear-gradient(180deg,#fff,#ffe9a8 45%,#ffb52e);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 16px rgba(255,181,46,.85))}' +
      '#kd-mushin .mx-hn.bump{animation:mxBump .7s cubic-bezier(.2,1.6,.4,1)}@keyframes mxBump{0%{transform:translateY(26px) scale(.6);opacity:0}60%{transform:translateY(-5px) scale(1.18);opacity:1}100%{transform:none}}' +
      '#kd-mushin .mx-hm{font-size:26px;font-weight:500;color:#a99fd8}' +
      '#kd-mushin .mx-hl{margin-top:4px;font-size:13px;font-weight:500;color:#b9b0e6}' +
      '#kd-mushin .mx-hr{position:relative;height:44px;margin:14px 0 0}' +
      '#kd-mushin .mx-hr i{position:absolute;bottom:6px;width:2px;height:10px;border-radius:2px;background:#3a3566}' +
      '#kd-mushin .mx-hr i.lit{height:22px;background:#ffc83a;box-shadow:0 0 10px #ffc83a;transition:height .5s,background .5s}' +
            '#kd-mushin .mx-hc{position:relative}#kd-mushin .mx-ring{position:absolute;left:50%;top:44%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:2px solid rgba(255,200,58,.9);opacity:0;pointer-events:none}#kd-mushin .mx-ring.go{animation:mxRing 1.5s ease-out 1}@keyframes mxRing{0%{opacity:.95;transform:scale(1)}100%{opacity:0;transform:scale(11)}}' +
      '#kd-mushin .mx-hr.wave i{animation:mxWave .9s ease-out calc(var(--i) * 9ms) 1}@keyframes mxWave{0%{background:#3a3566;height:10px}35%{background:#ffe9a8;height:30px;box-shadow:0 0 12px #ffd45a}100%{background:#3a3566;height:10px;box-shadow:none}}#kd-mushin .mx-hr.wave i.lit{animation:none}' +
      '#kd-mushin .mx-h1{margin-top:16px;font-weight:800;font-size:min(32px,8.6vw);line-height:1.15;letter-spacing:.03em;opacity:0;transform:translateY(14px) scale(.94);transition:opacity .9s ease,transform .9s cubic-bezier(.2,.9,.3,1);background:linear-gradient(100deg,#ffb52e 0%,#fff6c8 25%,#ffd45a 45%,#fff 55%,#ffb52e 75%,#ffe27a 100%);background-size:260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 14px rgba(255,190,60,.7)) drop-shadow(0 3px 0 rgba(110,55,0,.55))}#kd-mushin .mx-h1.on{opacity:1;transform:none;animation:mxShine 2.6s ease-in-out .3s 1 both}@keyframes mxShine{0%{background-position:120% 0}100%{background-position:-20% 0}}' +
      '#kd-mushin .mx-orn{display:flex;align-items:center;justify-content:center;gap:8px;margin:12px auto 0;width:78%;opacity:0;transition:opacity .6s}#kd-mushin .mx-orn.on{opacity:1}#kd-mushin .mx-orn u{flex:1;height:1.5px;background:linear-gradient(90deg,transparent,#ffc83a);transform:scaleX(0);transition:transform .9s ease}#kd-mushin .mx-orn u:last-child{background:linear-gradient(270deg,transparent,#ffc83a)}#kd-mushin .mx-orn.on u{transform:scaleX(1)}#kd-mushin .mx-orn b{width:9px;height:9px;background:#ffd45a;transform:rotate(45deg);box-shadow:0 0 12px #ffc83a}' +
      '#kd-mushin .mx-h2{margin-top:12px;font-weight:500;font-size:18px;letter-spacing:.16em;color:#ffe9b8;opacity:0;transform:translateY(8px);transition:opacity .9s,transform .9s;text-shadow:0 0 14px rgba(255,190,60,.5)}#kd-mushin .mx-h2.on{opacity:1;transform:none}' +
      'html #quest-chip.vn-open.vn-burst{animation:vnBurst 1.6s ease-out 1!important}@keyframes vnBurst{0%{filter:drop-shadow(0 0 2px rgba(255,200,58,.95))}100%{filter:drop-shadow(0 0 30px rgba(255,200,58,0))}}' +
      '@media (prefers-reduced-motion:reduce){#kd-mushin .mx-ht,#kd-mushin .mx-h1,#kd-mushin .mx-h2,#kd-mushin .mx-orn,#kd-mushin .mx-orn u{transition-duration:.01s}#kd-mushin .mx-hn.bump,#kd-mushin .mx-ring.go,#kd-mushin .mx-hr.wave i,#kd-mushin .mx-h1.on,#quest-chip.vn-burst{animation:none}}' +
      '.radar-chip.kdr-burst{z-index:99995;position:relative}';
    document.head.appendChild(s);
  }
  function T(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearT() { timers.forEach(clearTimeout); timers = []; }
  function resync() { try { if (window.KDRadarChip) KDRadarChip.syncEntry('mushin', (window.KDriveCore && KDriveCore.trustToday) ? KDriveCore.trustToday() : 'self', (window.KDriveCore && KDriveCore.modeKind) ? KDriveCore.modeKind() : 'A'); } catch (e) {} }
  /* Hành trình vô ngã mở cùng lúc với Radar, ngay lần Vô Ngã đầu tiên (cờ kd_ht_open); Trạm nghe sự kiện kd-ht-open để hiện nút */
  function htOpened() { try { return localStorage.getItem('kd_ht_open') === '1'; } catch (e) { return false; } }
  function openJourney(burst) {
    if (htOpened()) return;
    try { localStorage.setItem('kd_ht_open', '1'); } catch (e) {}
    css(); try { window.dispatchEvent(new CustomEvent('kd-ht-open', { detail: { burst: !!burst } })); } catch (e) {}
  }
  /* con rồng ôm quả cầu và nút Hành trình vô ngã chờ màn mừng: chưa hiện cho đến khi quả cầu nổ (hoặc màn mừng bị bỏ qua / kết thúc) */
  var blasted = false, waitT = 0, waitTm = 0;
  function waiting(st) {
    if (st !== 'mushin') { waitT = 0; return false; }
    if (blasted) return false;
    if (window.__kdMushinHold) return true;
    if (playing) return false;
    if (played()) return false;
    if (quiet()) return false;
    /* chưa chiếu mà màn mừng chưa được gọi (ví dụ vừa mở lại app sau khi thoát giữa chừng): chờ tối đa 6 giây rồi hiện rồng và Hành trình như thường, không ẩn mãi */
    var now = Date.now(); if (!waitT) waitT = now;
    if (now - waitT > 6000) return false;
    if (!waitTm) waitTm = setTimeout(function () { waitTm = 0; try { window.dispatchEvent(new CustomEvent('kd-mushin-reveal')); } catch (e) {} }, 6300);
    return true;
  }
  function revealed() { blasted = true; try { window.dispatchEvent(new CustomEvent('kd-mushin-reveal')); } catch (e) {} }
  /* LẦN VÔ NGÃ ĐẦU TIÊN: Hành trình mở như cũ, nhưng Radar chưa mọc. Sau màn mừng hiện một bảng "7 ngày tiếp theo", bấm OK mới chiếu phim "Bạn không đơn độc", hết phim Radar mới mọc ra (kèm tiếng tinh). Cờ kd_radar_pending giữ trạng thái này nếu thoát app giữa chừng. */
  function pendingFirst() { try { return localStorage.getItem('kd_radar_pending') === '1'; } catch (e) { return false; } }
  function filmSeenX() { try { return localStorage.getItem('kd_radarfilm_seen') === '1'; } catch (e) { return true; } }
  var afterBusy = false, afterT = 0;
  function afterFirst() {
    if (afterBusy || !pendingFirst()) return; afterBusy = true;
    function release() { try { localStorage.removeItem('kd_radar_pending'); } catch (e) {} afterBusy = false; resync(); }
    function film() {
      try { if (window.KDRadarFilm) { KDRadarFilm.play(function () { release(); }); return; } } catch (e) {}
      try { localStorage.setItem('kd_radarfilm_seen', '1'); } catch (e) {} release();
    }
    try {
      if (window.KDConfirm && KDConfirm.info) { KDConfirm.info({ title: 'Ngày tiếp theo', body: 'Duy trì thói quen mỗi ngày để AI hiểu rõ bạn hơn.', ok: 'OK', onOk: film }); return; }
    } catch (e) {}
    film();
  }
  /* chờ Trạm rảnh (không hộp nào đang mở, đang ở màn chính) rồi mới hiện bảng; thoát app giữa chừng thì lần mở sau làm tiếp */
  function resumeFirst(n) {
    if (afterBusy || !pendingFirst()) return; clearTimeout(afterT);
    var hub = document.getElementById('view-hub');
    var busy = playing || document.hidden || !hub || !hub.classList.contains('active') || document.body.classList.contains('stage-on') || document.querySelector('#sh-ov, #fd, #kdrf, .pastel-modal.active, .kdcf-ov.on, .kdp-ov.on, .kdc-ov.on, .kdr.on, .gp-ov.on');
    if (busy) { if ((n || 0) < 120) afterT = setTimeout(function () { resumeFirst((n || 0) + 1); }, 1500); return; }
    afterFirst();
  }
  function unlockRadar(noBurst) {
    window.__kdMushinHold = false; resync(); openJourney(!noBurst); revealed();
    var b = document.getElementById('radar-chip'); if (b && !noBurst) { b.classList.add('kdr-burst'); setTimeout(function () { b.classList.remove('kdr-burst'); }, 1600); }
  }

  /* ---------- Cảnh 10 giây theo nhạc: tối đen, chỉ còn quả cầu xoay nhanh dần và đổi màu đến cực hạn, nổ giây thứ 7, 3 giây cuối chữ MUSHIN ---------- */
  var TRACKS = [   /* mốc nhịp (giây) đo từ file nhạc: before = trước lúc nổ, after = sau lúc nổ */
    { f: 'assets/audio/sfx/mushin_nu.mp3', E: 7.0, before: [0.3, 0.53, 1.09, 1.51, 1.74, 2.21, 2.65, 2.81, 3.07, 3.41, 3.69, 4.06, 4.53, 5.06, 5.25, 5.41, 5.87, 6.04, 6.29, 6.69], after: [7.48] },
    { f: 'assets/audio/sfx/mushin_nam.mp3', E: 6.9, before: [0.53, 1.39, 2.0, 2.28, 2.53, 2.95, 4.11, 4.6, 5.53, 5.97, 6.87], after: [7.29, 7.73, 8.61, 8.8, 9.38, 9.66, 9.91] }
  ];
  var PRE = 0, TOTAL = 12.0, UNLOCK_AT = 10.0, st = null, au = null;
  function sfxOn() { try { return localStorage.getItem('kd_mute_all') !== '1' && localStorage.getItem('kd_sfx_on') !== '0'; } catch (e) { return true; } }
  function sfxVol() { try { var v = parseFloat(localStorage.getItem('kd_sfx_vol')); if (!(v >= 0 && v <= 1)) v = 0.5; return Math.min(1, v * 1.5); } catch (e) { return 0.75; } }
  function audioStop(fast) {
    var a = au; au = null; if (!a) return;
    try { var v0 = a.volume, n = 0, iv = setInterval(function () { n++; try { a.volume = Math.max(0, v0 * (1 - n / (fast ? 5 : 8))); } catch (e) {} if (n >= (fast ? 5 : 8)) { clearInterval(iv); try { a.pause(); } catch (e) {} } }, 40); } catch (e) { try { a.pause(); } catch (e2) {} }
  }
  /* Âm quả cầu: tiếng xoay vo vo tăng dần, rồi tiếng nổ lúc E (tổng hợp, chạy cùng nhạc) */
  function synth(E, pre) {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC || !sfxOn()) return null;
    var c, vol = sfxVol();
    try { c = new AC(); if (c.resume) c.resume(); } catch (e) { return null; }
    var t0 = c.currentTime + 0.05 + (pre || 0), m = c.createGain(); m.gain.value = vol; m.connect(c.destination);
    function noise(sec) { var n = Math.floor(c.sampleRate * sec), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s = c.createBufferSource(); s.buffer = b; return s; }
    try {
      /* ÂM NHẸ: nhỏ dần lên lớn dần tới lúc nở (E), không còn nổ, không nhiễu trắng, không trầm sâu. Chuông lấp lánh thưa rồi dày, nền ấm dâng lên, tới E là một hợp âm chuông ấm kéo dài. */
      var cr = [], K = 48; for (var q = 0; q <= K; q++) cr.push(vol * (0.06 + 0.94 * Math.pow(q / K, 1.8)));
      m.gain.setValueAtTime(cr[0], t0); try { m.gain.setValueCurveAtTime(new Float32Array(cr), t0, E); } catch (e1) { m.gain.linearRampToValueAtTime(vol, t0 + E); }
      m.gain.setValueAtTime(vol, t0 + E + 0.001);
      function bell(f, t, dur, att, dec, g, tri) {
        var o = c.createOscillator(), o2 = c.createOscillator(), gg = c.createGain(), g2 = c.createGain();
        o.type = 'sine'; o.frequency.value = f; o2.type = tri ? 'triangle' : 'sine'; o2.frequency.value = f * (tri ? 1.003 : 2);
        g2.gain.value = tri ? 0.5 : 0.22; gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(g, t + att); gg.gain.setTargetAtTime(0.0001, t + att, dec);
        o.connect(gg); o2.connect(g2); g2.connect(gg); gg.connect(m); o.start(t); o2.start(t); o.stop(t + dur); o2.stop(t + dur);
      }
      var C = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5], tt = 0.4, kk = 0, gap = 0.75;
      while (tt < E - 0.2) { bell(C[Math.min(C.length - 1, Math.floor(kk * 0.45))], t0 + tt, 1.6, 0.008, 0.28, 0.035 + 0.05 * (tt / E)); gap = Math.max(0.16, gap * 0.86); tt += gap; kk++; }
      [[130.8, 0.05], [196, 0.035], [261.6, 0.03]].forEach(function (a) {
        var o = c.createOscillator(), gg = c.createGain(); o.type = 'sine'; o.frequency.value = a[0];
        gg.gain.setValueAtTime(0.0001, t0); gg.gain.linearRampToValueAtTime(a[1], t0 + E); gg.gain.setTargetAtTime(0.0001, t0 + E, 0.9);
        o.connect(gg); gg.connect(m); o.start(t0); o.stop(t0 + E + 4);
      });
      var tb = t0 + E;
      [[261.63, 0.11], [329.63, 0.09], [392, 0.09], [523.25, 0.08]].forEach(function (a) { bell(a[0], tb, 4.2, 0.05, 1.3, a[1], true); });
      bell(1046.5, tb, 4.2, 0.05, 1.3, 0.03, false); bell(65.41, tb, 3, 0.18, 0.9, 0.14, false);
      [1568, 1318.5, 1174.7, 1046.5, 880, 783.99].forEach(function (f, k) { bell(f, tb + 0.12 + 0.2 * k, 1.6, 0.006, 0.3, 0.045); });
    } catch (e) {}
    return function () { try { m.gain.setTargetAtTime(0, c.currentTime, 0.05); setTimeout(function () { try { c.close(); } catch (e) {} }, 400); } catch (e) {} };
  }
  function hsl(h, s, l, a) { return 'hsla(' + (((h % 360) + 360) % 360).toFixed(0) + ',' + s + '%,' + l + '%,' + a + ')'; }
  /* Âm thanh đoạn giới thiệu Hành trình: tổng hợp, không cần file. rise = quét lên trước khi số 1 hiện; hit = chuông cồng khi số 1 nảy lên; shine = chuông gió khi hiện tên hành trình; glow = hợp âm trầm ấm khi chốt câu */
  function introSfx(kind) {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC || !st || !sfxOn()) return;
    try {
      if (!st.ia) { st.ia = new AC(); if (st.ia.resume) st.ia.resume(); st.im = st.ia.createGain(); st.im.gain.value = 0.9 * sfxVol(); st.im.connect(st.ia.destination); }
      var c = st.ia, m = st.im, t = c.currentTime + 0.02;
      function noiseBuf(d) { var n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (var i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; return b; }
      function tone(f, t0, dur, vol, type, f2) { var o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(m); o.start(t0); o.stop(t0 + dur + 0.05); }
      function bell(f, t0, vol, dur) { [[1, 1], [2.76, 0.5], [5.4, 0.28], [8.93, 0.14]].forEach(function (p) { tone(f * p[0], t0, dur / (0.6 + p[0] * 0.25), vol * p[1], 'sine'); }); }
      if (kind === 'rise') {
        var ns = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); ns.buffer = noiseBuf(0.9); bp.type = 'bandpass'; bp.Q.value = 3;
        bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(7000, t + 0.75);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
        ns.connect(bp); bp.connect(g); g.connect(m); ns.start(t); ns.stop(t + 0.9);
        tone(220, t, 0.78, 0.2, 'triangle', 880);
      } else if (kind === 'hit') {
        tone(120, t, 1.5, 0.95, 'sine', 42);                         /* cồng trầm */
        var n2 = c.createBufferSource(), lp = c.createBiquadFilter(), g2 = c.createGain(); n2.buffer = noiseBuf(0.5); lp.type = 'lowpass'; lp.frequency.setValueAtTime(5000, t); lp.frequency.exponentialRampToValueAtTime(250, t + 0.45);
        g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.6, t + 0.01); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); n2.connect(lp); lp.connect(g2); g2.connect(m); n2.start(t); n2.stop(t + 0.55);
        bell(523.25, t, 0.34, 2.6); bell(784, t + 0.02, 0.2, 2.2);   /* chuông ngân Đô, Sol */
        [1568, 2093, 2637].forEach(function (f, k) { tone(f, t + 0.1 + k * 0.09, 0.9, 0.09, 'sine'); });   /* lấp lánh */
      } else if (kind === 'shine') {
        [659.25, 783.99, 987.77, 1318.5].forEach(function (f, k) { bell(f, t + k * 0.12, 0.17, 1.8); });   /* chuông gió đi lên */
      } else if (kind === 'glow') {
        [130.8, 196, 261.6, 329.6].forEach(function (f, k) { var o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 - k * 0.02, t + 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4); o.connect(g); g.connect(m); o.start(t); o.stop(t + 2.5); });
      }
    } catch (e) {}
  }
  function finish(skip) {
    var demo = st && st.demo;
    clearT();
    if (st) { st.dead = true; if (st.ia) { var ia0 = st.ia; setTimeout(function () { try { ia0.close(); } catch (e) {} }, 3200); } if (st.raf) cancelAnimationFrame(st.raf); if (st.syn) { try { st.syn(); } catch (e) {} } }
    audioStop(!!skip || true);
    try { if (window.KDMusic && KDMusic.hold) KDMusic.hold(false); } catch (e) {}
    if (demo) { playing = false; st = null; resync(); }
    else { var o = orb(); if (o) o.classList.add('kd-mushin'); if (pendingFirst()) { window.__kdMushinHold = false; openJourney(true); revealed(); resync(); mark(); playing = false; st = null; setTimeout(function () { resumeFirst(0); }, 1400); } else { unlockRadar(); mark(); playing = false; st = null; } }
    if (ov) { var x = ov; ov = null; x.classList.add('out'); setTimeout(function () { if (x.parentNode) x.parentNode.removeChild(x); }, 800); }
  }
  function play(demo) {
    var o = orb(); if (!o || playing) return false;
    css(); playing = true; waitT = 0; if (!demo) { blasted = false; window.__kdMushinHold = true; try { if (!htOpened() && !filmSeenX()) { var ms1 = window.KDriveCore && KDriveCore.mushinStats && KDriveCore.mushinStats(); if (((ms1 && (ms1.shopTotal || ms1.total)) || 0) <= 1) localStorage.setItem('kd_radar_pending', '1'); } } catch (e) {} resync(); }
    var r = o.getBoundingClientRect(), W = innerWidth, H = innerHeight, cx = r.left + r.width / 2, cy = r.top + r.height / 2, R0 = Math.max(40, r.width / 2);
    var tr = TRACKS[Math.floor(Math.random() * TRACKS.length)], E = tr.E;
    var dpr = Math.min(2, window.devicePixelRatio || 1), reduce = false;
    try { reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) {}
    ov = document.createElement('div'); ov.id = 'kd-mushin'; ov.setAttribute('aria-live', 'polite');
    var fs = Math.round(Math.min(W * 0.2, 150)), letters = 'MUSHIN'.split('').map(function (c, k) { return '<i style="font-size:' + fs + 'px;animation-delay:' + (k * 0.07).toFixed(2) + 's">' + c + '</i>'; }).join('');
    ov.innerHTML = '<div class="mx-bg"></div><canvas></canvas><div class="mx-t" style="top:' + Math.round(H * 0.38) + 'px"><div class="mx-w">' + letters + '</div><div class="mx-s">Chúc mừng bạn đã đạt Vô Ngã</div></div><div class="mx-toast">Đồng đội đã mở cho bạn</div>';
    var tot = 0; try { tot = (window.KDriveCore && KDriveCore.vnDays && KDriveCore.vnDays()) || 0; } catch (e) {}
    var intro = !!demo || (!htOpened() && tot <= 1);   /* lần Vô Ngã đầu tiên (hoặc bản xem thử): chèn đoạn giới thiệu Hành trình trước khi chữ MUSHIN hiện ra */
    if (intro) {
      var HN = 99, ticks = '';
      for (var ti = 1; ti <= HN; ti++) ticks += '<i class="mx-tk" style="left:' + ((ti - 1) / (HN - 1) * 100).toFixed(2) + '%;--i:' + ti + '"></i>';
      var htTop = Math.round(Math.min(Math.max(cy + R0 * 1.7 + 8, H * 0.5), H - 292));
      ov.insertAdjacentHTML('beforeend', '<div class="mx-ht" style="top:' + htTop + 'px"><div class="mx-hc"><span class="mx-ring"></span><span class="mx-hn">0</span><span class="mx-hm">/' + HN + '</span></div><div class="mx-hl">ngày Vô Ngã</div><div class="mx-hr">' + ticks + '</div>' +
        '<div class="mx-h1">Hành trình ' + HN + ' ngày</div><div class="mx-orn"><u></u><b></b><u></u></div><div class="mx-h2">chính thức bắt đầu</div></div>');
      if (!demo) { var tt = ov.querySelector('.mx-toast'); if (tt) tt.textContent = pendingFirst() ? 'Hành trình vô ngã đã mở' : 'Đồng đội và Hành trình vô ngã đã mở'; }
    }
    document.body.appendChild(ov);
    var cv = ov.querySelector('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var g = cv.getContext('2d'), txt = ov.querySelector('.mx-t'), sub = ov.querySelector('.mx-s'), toast = ov.querySelector('.mx-toast');
    /* video Vô Ngã thật: chạm màn hình không tắt, phải xem hết rồi mới thoát; chỉ bản thử (demo) mới chạm để bỏ qua */
    ov.addEventListener('click', function () { if (playing && demo) finish(true); });
    requestAnimationFrame(function () { ov && ov.classList.add('on'); });
    try { if (window.KDMusic && KDMusic.hold) KDMusic.hold(true); } catch (e) {}
    st = { demo: !!demo, dead: false, raf: 0, t0: performance.now(), rot: 0, last: 0, inb: [], ex: [], rings: [], bursts: tr.after.slice(), kicks: tr.before.slice(), kickT: [], exploded: false, unlocked: false, shakeT: -9, txtOn: false, subOn: false };
    if (sfxOn()) {
      try {
        au = new Audio(tr.f); au.volume = sfxVol(); au.preload = 'auto';
        (function () { var base = sfxVol(), E0 = tr.E, ivr = setInterval(function () { if (!au || !st || st.dead) { clearInterval(ivr); return; } var t = au.currentTime, k = t < E0 ? 0.06 + 0.94 * Math.pow(t / E0, 1.8) : 1; try { au.volume = Math.max(0, Math.min(1, base * 0.7 * k)); } catch (e) {} }, 50); au.volume = base * 0.04; })();
        au.addEventListener('playing', function () { if (st && !st.dead) st.t0 = performance.now() - ((au ? au.currentTime : 0) + PRE) * 1000; });
        T(function () { try { var pr = au && au.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }, PRE * 1000);
      } catch (e) { au = null; }
    }
    st.syn = synth(E, PRE);
    function addBurst(x, y, n, spd, h0, hr, life) {
      for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = spd * (0.25 + Math.random() * 0.85); st.ex.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: (life || 1.6) * (0.6 + Math.random() * 0.8), age: 0, z: 1.5 + Math.random() * 3, h: h0 + Math.random() * hr, w: Math.random() < 0.35 }); }
    }
    function lines(rot, tilt, R, alpha, h, l, lw) {
      var pf = new Path2D(), pb = new Path2D(), k, j, N = 40, ct = Math.cos(tilt), sn = Math.sin(tilt);
      function pt(x0, y0, z0) { var y1 = y0 * ct - z0 * sn, z1 = y0 * sn + z0 * ct; return [cx + R * x0, cy - R * y1, z1]; }
      function seg(a, b) { var p = (a[2] + b[2]) > 0 ? pf : pb; p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]); }
      for (k = 0; k < 10; k++) { var lon = rot + k * Math.PI / 10, sl = Math.sin(lon), cl = Math.cos(lon), pv = null; for (j = 0; j <= N; j++) { var u = j / N * 6.2832, c = Math.cos(u), q = pt(c * sl, Math.sin(u), c * cl); if (pv) seg(pv, q); pv = q; } }
      [-60, -30, 0, 30, 60].forEach(function (la) { var rr = Math.cos(la * Math.PI / 180), yy = Math.sin(la * Math.PI / 180), pv = null; for (var jj = 0; jj <= 48; jj++) { var uu = jj / 48 * 6.2832 + rot, q = pt(rr * Math.sin(uu), yy, rr * Math.cos(uu)); if (pv) seg(pv, q); pv = q; } });
      g.lineWidth = lw; g.strokeStyle = hsl(h, 100, Math.min(96, l + 30), alpha * 0.24); g.stroke(pb);
      g.strokeStyle = hsl(h, 100, Math.min(98, l + 38), alpha); g.stroke(pf);
    }
    function frame() {
      if (!st || st.dead) return;
      var tel = (performance.now() - st.t0) / 1000, t = tel - PRE, dt = Math.min(0.05, Math.max(0, tel - st.last)); st.last = tel;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      var p = Math.min(1, Math.max(0, t / E)), q = Math.pow(p, 1.5), i, e;
      /* rung màn hình ngắn lúc nổ */
      if (!reduce && t > E && t < E + 0.7) { var sk = (1 - (t - E) / 0.7) * 14; g.setTransform(dpr, 0, 0, dpr, (Math.random() - .5) * sk * dpr, (Math.random() - .5) * sk * dpr); }
      /* nhịp nhạc trước lúc nổ: mỗi nhịp giật nhẹ quả cầu */
      while (st.kicks.length && st.kicks[0] <= t) st.kickT.push(st.kicks.shift());
      var kick = 0; for (i = 0; i < st.kickT.length; i++) { var d = t - st.kickT[i]; if (d < 0.5) kick += Math.exp(-d * 10) * 0.07 * (0.5 + q); }
      if (t < E) {
        var w = Math.min(24, 0.8 * Math.exp(t * 0.52)); st.rot += w * dt;
        var h = 175 + q * 540, l = 40 + q * q * 48, R = R0 * (1 + 0.42 * q + kick), sh = (!reduce && t > 4.8) ? Math.pow((t - 4.8) / (E - 4.8), 2) * 7 : 0;
        cx0 = cx + (Math.random() - .5) * sh * 2; cy0 = cy + (Math.random() - .5) * sh * 2;
        var ocx = cx, ocy = cy; cx = cx0; cy = cy0;
        /* hạt năng lượng bay vào quả cầu */
        if (t > 1.8) { var nsp = (8 + 120 * q) * dt; st.acc = (st.acc || 0) + nsp; while (st.acc >= 1) { st.acc--; var a = Math.random() * 6.283, d0 = Math.max(W, H) * (0.55 + Math.random() * 0.3); st.inb.push({ a: a, d: d0, v: 260 + 1100 * q + Math.random() * 260, h: h + Math.random() * 50 - 25 }); } }
        g.globalCompositeOperation = 'lighter';
        for (i = st.inb.length - 1; i >= 0; i--) { var pa = st.inb[i]; pa.d -= pa.v * dt; if (pa.d < R * 0.75) { st.inb.splice(i, 1); continue; } var x1 = cx + Math.cos(pa.a) * pa.d, y1 = cy + Math.sin(pa.a) * pa.d, tl = 16 + 40 * q, x2 = cx + Math.cos(pa.a) * (pa.d + tl), y2 = cy + Math.sin(pa.a) * (pa.d + tl); g.strokeStyle = hsl(pa.h, 100, 70, 0.85); g.lineWidth = 1.6 + q * 1.4; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x1, y1); g.stroke(); }
        var gl = g.createRadialGradient(cx, cy, R * 0.5, cx, cy, R * (1.5 + 1.5 * q)); gl.addColorStop(0, hsl(h, 100, 60, 0.5 * (0.3 + q))); gl.addColorStop(1, hsl(h, 100, 50, 0)); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, R * (1.5 + 1.5 * q), 0, 6.2832); g.fill();
        g.globalCompositeOperation = 'source-over';
        var sp = g.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.08, cx, cy, R); sp.addColorStop(0, hsl(h, 90, Math.min(96, l + 36), 0.97)); sp.addColorStop(0.55, hsl(h, 85, l, 0.92)); sp.addColorStop(1, hsl(h + 20, 90, Math.max(14, l - 28), 0.96));
        g.fillStyle = sp; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.fill();
        g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.clip();
        lines(st.rot, 0.4, R, 0.9, h, l, 1.5 + q * 1.2);
        if (w > 8) lines(st.rot - w * 0.014, 0.4, R, 0.45, h, l, 1.5 + q * 1.2);
        g.restore();
        g.strokeStyle = hsl(h, 100, 86, 0.95); g.lineWidth = 2 + q * 3; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.stroke();
        cx = ocx; cy = ocy;
      }
      /* NỔ */
      if (t >= E && !st.exploded) {
        st.exploded = true; st.inb = []; if (!st.demo) revealed();   /* nổ rồi mới hiện rồng và nút Hành trình vô ngã */
        addBurst(cx, cy, 240, Math.max(W, H) * 1.05, 20, 60, 2.2);
        addBurst(cx, cy, 90, Math.max(W, H) * 0.5, 300, 60, 2.6);
        [0, 0.09, 0.2].forEach(function (dl, k) { st.rings.push({ t0: E + dl, c: k === 0 ? [255, 255, 255] : k === 1 ? [255, 213, 74] : [255, 120, 220] }); });
        txt.classList.add('on'); st.txtOn = true;
      }
      g.globalCompositeOperation = 'lighter';
      if (st.exploded) {
        var te = t - E;
        /* quầng sáng vàng nền phía sau chữ */
        var ga = 0.42 * Math.max(0.35, 1 - te / 3), g2 = g.createRadialGradient(W / 2, H * 0.42, 10, W / 2, H * 0.42, Math.max(W, H) * 0.7); g2.addColorStop(0, 'rgba(255,200,70,' + ga + ')'); g2.addColorStop(1, 'rgba(255,150,30,0)'); g.fillStyle = g2; g.fillRect(0, 0, W, H);
        /* tia sáng quay */
        if (te < 2.6) { var ra = Math.max(0, 1 - te / 2.6) * 0.5; g.save(); g.translate(cx, cy); g.rotate(te * 0.5); for (i = 0; i < 20; i++) { g.rotate(6.2832 / 20); g.fillStyle = 'rgba(255,225,140,' + ra + ')'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(W, H) * 1.3, -26); g.lineTo(Math.max(W, H) * 1.3, 26); g.closePath(); g.fill(); } g.restore(); }
        for (i = st.rings.length - 1; i >= 0; i--) { var rg = st.rings[i], rr = (t - rg.t0) / 1.3; if (rr < 0) continue; if (rr > 1) { st.rings.splice(i, 1); continue; } g.strokeStyle = 'rgba(' + rg.c[0] + ',' + rg.c[1] + ',' + rg.c[2] + ',' + (1 - rr) + ')'; g.lineWidth = 10 * (1 - rr) + 1; g.beginPath(); g.arc(cx, cy, R0 + rr * Math.max(W, H) * 1.3, 0, 6.2832); g.stroke(); }
        /* các nhịp pháo sau lúc nổ */
        while (st.bursts.length && st.bursts[0] + (E - tr.E) <= t) { st.bursts.shift(); addBurst(W * (0.18 + Math.random() * 0.64), H * (0.16 + Math.random() * 0.4), 70, 380, Math.random() * 360, 50, 1.5); }
        for (i = st.ex.length - 1; i >= 0; i--) { e = st.ex[i]; e.age += dt; if (e.age > e.life) { st.ex.splice(i, 1); continue; } var fr = Math.pow(0.985, dt * 60); e.vx *= fr; e.vy = e.vy * fr + 150 * dt; e.x += e.vx * dt; e.y += e.vy * dt; var la = 1 - e.age / e.life; g.strokeStyle = e.w ? 'rgba(255,255,255,' + la + ')' : hsl(e.h, 100, 62, la); g.lineWidth = e.z * (0.5 + la); g.beginPath(); g.moveTo(e.x - e.vx * 0.035, e.y - e.vy * 0.035); g.lineTo(e.x, e.y); g.stroke(); }
        /* lóe trắng */
        if (te < 0.55) { g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(255,255,255,' + Math.pow(1 - te / 0.55, 1.4) + ')'; g.fillRect(-20, -20, W + 40, H + 40); }
      }
      g.globalCompositeOperation = 'source-over';
      if (intro) {
        var ht = ov && ov.querySelector('.mx-ht');
        if (ht) {
          if (t >= 1.0 && !st.h0) { st.h0 = 1; ht.classList.add('on'); }
          if (t >= 1.25 && !st.s0) { st.s0 = 1; introSfx('rise'); }
          if (t >= 2.0 && !st.h1) { st.h1 = 1; var n1 = demo ? 1 : Math.max(1, tot), hn = ht.querySelector('.mx-hn'); hn.textContent = String(n1); hn.classList.add('bump'); ht.querySelector('.mx-ring').classList.add('go'); var tks = ht.querySelectorAll('.mx-tk'); for (var k1 = 0; k1 < Math.min(tks.length, n1); k1++) tks[k1].classList.add('lit'); introSfx('hit'); }
          if (t >= 2.9 && !st.h2) { st.h2 = 1; ht.querySelector('.mx-h1').classList.add('on'); ht.querySelector('.mx-hr').classList.add('wave'); introSfx('shine'); }
          if (t >= 3.5 && !st.h3) { st.h3 = 1; ht.querySelector('.mx-orn').classList.add('on'); }
          if (t >= 4.0 && !st.h4) { st.h4 = 1; ht.querySelector('.mx-h2').classList.add('on'); introSfx('glow'); }
          if (t >= E - 0.2 && !st.h5) { st.h5 = 1; ht.classList.add('out'); }
        }
      }
      if (t >= E + 1.4 && !st.subOn) { st.subOn = true; sub.classList.add('on'); }
      if (t >= UNLOCK_AT && !st.unlocked) { st.unlocked = true; if (!st.demo) { toast.classList.add('on'); if (pendingFirst()) { window.__kdMushinHold = false; openJourney(true); revealed(); } else unlockRadar(); } }
      if (t >= TOTAL) { finish(); return; }
      st.raf = requestAnimationFrame(frame);
    }
    var cx0, cy0;
    st.raf = requestAnimationFrame(frame);
    T(function () { if (playing) finish(); }, (TOTAL + PRE + 2.5) * 1000);   /* chốt an toàn nếu khung hình bị đứng */
    return true;
  }
  function silent() {
    var o = orb(); if (o) o.classList.add('kd-mushin');
    css(); mark(); unlockRadar(true);
  }
  /* gọi mỗi lần Trạm vẽ lại: st là trạng thái bạn đồng hành */
  function tick(st) {
    var o = orb();
    if (pendingFirst() && !playing) resumeFirst(0);
    if (st !== 'mushin') { clearTimeout(retryT); retryN = 0; blasted = false; window.__kdMushinHold = false; if (o) o.classList.remove('kd-mushin'); return; }
    if (playing) return;
    if (played()) { css(); if (o) o.classList.add('kd-mushin'); window.__kdMushinHold = false; return; }
    if (quiet()) { try { if (!htOpened() && !localStorage.getItem('kd_mushin_fx_day')) return; } catch (e) {} silent(); return; }   /* lần Vô Ngã đầu tiên: chờ qua 5h để xem cảnh giới thiệu, không chốt âm thầm */
    var hub = document.getElementById('view-hub');
    if (!hub || !hub.classList.contains('active') || document.body.classList.contains('stage-on') || (window.KDActions && KDActions.active && KDActions.active()) || document.hidden) { retry(); return; }
    clearTimeout(retryT); retryN = 0;
    setTimeout(function () { if (!playing && !played()) play(); }, 600);
  }
  /* Trạm đang bận (đang mở hộp nhập, đang hát nhảy...) lúc đạt Vô Ngã: thử lại mỗi 1,5 giây, tối đa 2 phút, không bỏ lỡ màn mừng */
  var retryT = 0, retryN = 0;
  function retry() { clearTimeout(retryT); if (++retryN > 80) { retryN = 0; return; } retryT = setTimeout(function () { try { if (!playing && !played()) tick('mushin'); } catch (e) {} }, 1500); }
  window.KDMushin = { waiting: waiting, tick: tick, play: play, replay: function () { return play(true); }   /* chỉ xem thử: không mở Radar, không ghi cờ ngày */ };
})();
