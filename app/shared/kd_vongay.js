/* K-DRIVE · Cảnh phim "Một ngày Vô Ngã" (hiện một lần, ngay sau khi chọn nơi làm việc lần đầu).
   Kể: ba việc trong ngày -> hợp thành quả cầu Vô Ngã -> Radar Vũ Trụ mở ngay khi đạt Vô Ngã -> 3 ngày Vô Ngã gặp Baby Boo.
   Cùng ngôn ngữ hình ảnh với cảnh "AI đọc 7 ngày": nền tối, hạt sáng, quả cầu, chạm để đi tiếp, có Bỏ qua.
   Dùng: KDDayScene.play(onDone). Không phụ thuộc thư viện; chỉ dùng kdMascot('pig') nếu có.
   Không emoji màu, chỉ phông Be Vietnam Pro đã đóng gói. */
(function () {
  'use strict';
  if (window.KDDayScene) return;
  var F = '"Be Vietnam Pro",system-ui,sans-serif';
  var CSS =
    '#kdv{position:fixed;inset:0;z-index:9700;overflow:hidden;background:radial-gradient(120% 90% at 50% 38%,#1d1448 0%,#0b0724 55%,#04030c 100%);color:#fff;font-family:' + F + ';opacity:0;transition:opacity .7s ease;-webkit-tap-highlight-color:transparent;user-select:none}' +
    '#kdv.on{opacity:1}#kdv.out{opacity:0;transition:opacity .5s ease}' +
    '#kdv canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '#kdv .kv-stage{position:absolute;left:50%;top:15%;width:min(340px,92vw);height:min(340px,92vw);transform:translateX(-50%)}' +
    '#kdv svg{overflow:visible}' +
    '#kdv .kv-ring{opacity:0;transform-box:fill-box;transform-origin:center;transition:opacity .8s ease,transform 1.1s cubic-bezier(.5,.05,.2,1)}' +
    '#kdv .kv-ring.on{opacity:1}' +
    '#kdv .kv-arc{stroke-dasharray:331;stroke-dashoffset:331;transition:stroke-dashoffset 1.3s cubic-bezier(.4,.1,.2,1)}' +
    '#kdv .kv-ring.on .kv-arc{stroke-dashoffset:0}' +
    '#kdv .kv-num{font:800 13px/1 ' + F + ';fill:#ffe082;letter-spacing:.08em}' +
    '#kdv .kv-orb{position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;opacity:0;transform:scale(.2);transition:opacity .9s ease,transform 1.2s cubic-bezier(.3,.1,.2,1);' +
      'background:radial-gradient(circle at 38% 32%,#fff7d6 0%,#ffd76a 22%,#ff9f43 52%,rgba(120,50,200,.0) 74%);box-shadow:0 0 60px 18px rgba(255,190,80,.42),0 0 140px 50px rgba(150,90,255,.28)}' +
    '#kdv .kv-orb.on{opacity:1;transform:scale(1);animation:kvbreath 3.4s ease-in-out 1.2s infinite}' +
    '@keyframes kvbreath{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}' +
    '#kdv .kv-rad{position:absolute;left:50%;top:50%;width:0;height:0;opacity:0}' +
    '#kdv .kv-rad i{position:absolute;left:0;top:0;border-radius:50%;border:1.5px solid rgba(150,255,214,.55);transform:translate(-50%,-50%) scale(.05);opacity:0}' +
    '#kdv .kv-rad.on{opacity:1}#kdv .kv-rad.on i{animation:kvping 3.2s ease-out infinite}' +
    '#kdv .kv-rad.on i:nth-child(2){animation-delay:1.05s}#kdv .kv-rad.on i:nth-child(3){animation-delay:2.1s}' +
    '@keyframes kvping{0%{transform:translate(-50%,-50%) scale(.05);opacity:.9}100%{transform:translate(-50%,-50%) scale(1);opacity:0}}' +
    '#kdv .kv-blip{position:absolute;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:#9dffd8;box-shadow:0 0 12px 3px rgba(150,255,214,.7);opacity:0;transition:opacity .7s ease}' +
    '#kdv .kv-blip.on{opacity:1;animation:kvblip 2.2s ease-in-out infinite}' +
    '@keyframes kvblip{0%,100%{opacity:.35}50%{opacity:1}}' +
    '#kdv .kv-boo{position:absolute;left:50%;top:50%;width:168px;height:168px;margin:-84px 0 0 -84px;opacity:0;transform:translateY(14px) scale(.9);transition:opacity .9s ease,transform 1s ease,filter 1.4s ease .5s;filter:brightness(0) opacity(.55) drop-shadow(0 0 16px rgba(255,210,120,.6))}' +
    '#kdv .kv-boo.on{opacity:1;transform:none}#kdv .kv-boo.lit{filter:brightness(1) opacity(1) drop-shadow(0 0 22px rgba(255,210,120,.55))}' +
    '#kdv .kv-boo svg{width:100%;height:100%;display:block}' +
    '#kdv .kv-tx{position:absolute;left:0;right:0;bottom:15%;padding:0 26px;text-align:center}' +
    '#kdv .kv-t{margin:0;font:800 23px/1.25 ' + F + ';color:#fff;text-wrap:balance;opacity:0;transform:translateY(8px);transition:opacity .6s ease,transform .6s ease}' +
    '#kdv .kv-s{margin:10px auto 0;max-width:320px;font:500 15px/1.55 ' + F + ';color:#d9d0f7;text-wrap:pretty;opacity:0;transform:translateY(8px);transition:opacity .6s ease .12s,transform .6s ease .12s}' +
    '#kdv .kv-t.on,#kdv .kv-s.on{opacity:1;transform:none}' +
    '#kdv .kv-tap{position:absolute;left:0;right:0;bottom:6%;text-align:center;font:600 13px/1 ' + F + ';letter-spacing:.04em;color:#ffe082;opacity:0;transition:opacity .6s ease}' +
    '#kdv .kv-tap.on{opacity:.9;animation:kvtap 2s ease-in-out infinite}' +
    '@keyframes kvtap{0%,100%{opacity:.45}50%{opacity:1}}' +
    '#kdv .kv-skip{position:absolute;top:max(14px,env(safe-area-inset-top));right:14px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;border-radius:99px;padding:8px 14px;font:600 12px/1 ' + F + ';cursor:pointer}' +
    '#kdv .kv-dots{position:absolute;left:0;right:0;top:max(22px,env(safe-area-inset-top));display:flex;justify-content:center;gap:6px}' +
    '#kdv .kv-dots i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.25);transition:background .4s,transform .4s}' +
    '#kdv .kv-dots i.on{background:#ffd76a;transform:scale(1.25)}' +
    '@media (prefers-reduced-motion:reduce){#kdv *{animation:none!important}#kdv .kv-arc{transition:none}}';

  /* ba việc: biểu tượng vẽ bằng nét (không emoji) */
  var ICON = {
    log: '<path d="M-17 2h8l4.5-11 7 22 4.5-11h10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    body: '<path d="M-16 -8v16M-9 -12v24M9 -12v24M16 -8v16M-9 0h18" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    work: '<rect x="-17" y="-8" width="34" height="23" rx="5" fill="none" stroke="#fff" stroke-width="3"/><path d="M-7 -8v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4M-17 2h34" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'
  };
  var COL = { log: '#6fe3ff', body: '#9dffa8', work: '#ffc86b' };
  var POS = { log: [170, 66], body: [92, 196], work: [248, 196] };   /* trong khung 340 x 300 */

  var BEATS = [
    { t: 'Mỗi ngày bạn có ba việc', s: 'Chúng nối với nhau thành một vòng.', show: [] },
    { t: 'Một: Nhập chỉ số', s: 'Ghi vài chỉ số cơ thể của hôm nay.', show: ['log'] },
    { t: 'Hai: Tập thể lực', s: 'Làm những việc nhỏ trong ngày, từ dễ đến khó.', show: ['log', 'body'] },
    { t: 'Ba: Việc chính', s: 'Hoàn thành ca ở nơi bạn vừa chọn.', show: ['log', 'body', 'work'] },
    { t: 'Xong hết nhiệm vụ là một ngày Vô Ngã', s: 'Hết chấm đỏ là đạt Vô Ngã.', merge: true },
    { t: 'Đồng đội Vũ Trụ mở ra', s: 'Đạt Vô Ngã là mở Đồng đội.', radar: true },
    { t: 'Đủ 3 ngày Vô Ngã, bạn gặp Baby Boo', s: 'Cô nàng tinh nghịch, kéo bạn dậy mỗi khi lười.', boo: true }
  ];

  function play(done) {
    if (document.getElementById('kdv')) return;
    var reduce = false; try { reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (!document.getElementById('kdv-css')) { var st = document.createElement('style'); st.id = 'kdv-css'; st.textContent = CSS; document.head.appendChild(st); }
    var el = document.createElement('div'); el.id = 'kdv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Một ngày Vô Ngã');
    var rings = Object.keys(POS).map(function (k, i) {
      var p = POS[k], n = ['1', '2', '3'][i];
      return '<g class="kv-ring" data-k="' + k + '" style="transform-origin:' + p[0] + 'px ' + p[1] + 'px"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="52" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.14)" stroke-width="2"/>' +
        '<circle class="kv-arc" cx="' + p[0] + '" cy="' + p[1] + '" r="52" fill="none" stroke="' + COL[k] + '" stroke-width="4" stroke-linecap="round" transform="rotate(-90 ' + p[0] + ' ' + p[1] + ')" style="filter:drop-shadow(0 0 8px ' + COL[k] + ')"/>' +
        '<g transform="translate(' + p[0] + ' ' + p[1] + ')">' + ICON[k] + '</g><text class="kv-num" x="' + p[0] + '" y="' + (p[1] + 40) + '" text-anchor="middle">' + n + '</text></g>';
    }).join('');
    var blips = [[-96, -70], [110, -50], [-120, 40], [84, 96], [-30, 128], [134, 30]].map(function (b) { return '<span class="kv-blip" style="left:' + b[0] + 'px;top:' + b[1] + 'px"></span>'; }).join('');
    var boo = ''; try { if (typeof kdMascot === 'function') boo = kdMascot('pig', 3); } catch (e) {}
    el.innerHTML = '<canvas></canvas><div class="kv-dots">' + BEATS.map(function () { return '<i></i>'; }).join('') + '</div><button type="button" class="kv-skip">Bỏ qua</button>' +
      '<div class="kv-stage"><svg viewBox="0 0 340 300" width="100%" height="100%" aria-hidden="true">' + rings + '</svg>' +
      '<div class="kv-orb"></div><div class="kv-rad" style="width:520px;height:520px"><i style="width:100%;height:100%"></i><i style="width:100%;height:100%"></i><i style="width:100%;height:100%"></i>' + blips + '</div><div class="kv-boo">' + boo + '</div></div>' +
      '<div class="kv-tx"><h2 class="kv-t"></h2><p class="kv-s"></p></div><div class="kv-tap">Chạm để tiếp tục</div>';
    document.body.appendChild(el);
    void el.offsetWidth; el.classList.add('on');

    /* hạt sáng nền */
    var cvs = el.querySelector('canvas'), ctx = cvs.getContext('2d'), W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), P = [], raf = 0, pull = 0, dead = false;
    function size() { W = el.clientWidth; H = el.clientHeight; cvs.width = W * dpr; cvs.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size();
    for (var i = 0; i < 70; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() * 1.6, v: .06 + Math.random() * .22, a: .2 + Math.random() * .6, p: Math.random() * 6.28 });
    function tick(now) {
      if (dead) return; ctx.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H * .15 + Math.min(340, W * .92) / 2;
      for (var k = 0; k < P.length; k++) {
        var q = P[k]; q.y -= q.v; if (q.y < -4) { q.y = H + 4; q.x = Math.random() * W; }
        if (pull > 0) { q.x += (cx - q.x) * .012 * pull; q.y += (cy - q.y) * .012 * pull; }
        ctx.globalAlpha = q.a * (.55 + .45 * Math.sin(now / 700 + q.p)); ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.28); ctx.fill();
      }
      ctx.globalAlpha = 1; if (!reduce) raf = requestAnimationFrame(tick);
    }
    if (reduce) tick(0); else raf = requestAnimationFrame(tick);

    var tEl = el.querySelector('.kv-t'), sEl = el.querySelector('.kv-s'), tap = el.querySelector('.kv-tap'), dots = el.querySelectorAll('.kv-dots i'), orb = el.querySelector('.kv-orb'), rad = el.querySelector('.kv-rad'), booEl = el.querySelector('.kv-boo'), blipEls = el.querySelectorAll('.kv-blip');
    var ringEls = {}; [].forEach.call(el.querySelectorAll('.kv-ring'), function (g) { ringEls[g.getAttribute('data-k')] = g; });
    var i0 = -1, busy = false, timers = [], ready = false;
    function at(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function setText(b) {
      tEl.classList.remove('on'); sEl.classList.remove('on'); tap.classList.remove('on');
      at(function () { tEl.textContent = b.t; sEl.textContent = b.s; void tEl.offsetWidth; tEl.classList.add('on'); sEl.classList.add('on'); }, 260);
    }
    function beat(n) {
      if (n >= BEATS.length) { finish(); return; }
      busy = true; ready = false; i0 = n; var b = BEATS[n];
      [].forEach.call(dots, function (d, k) { d.classList.toggle('on', k <= n); });
      setText(b);
      if (b.show) { ['log', 'body', 'work'].forEach(function (k) { var g = ringEls[k]; if (b.show.indexOf(k) >= 0) { setTimeout(function () { g.classList.add('on'); }, 300); } else g.classList.remove('on'); }); }
      if (b.merge) {
        pull = 1;
        ['log', 'body', 'work'].forEach(function (k) {
          var g = ringEls[k], p = POS[k]; g.style.transform = 'translate(' + (170 - p[0]) + 'px,' + (150 - p[1]) + 'px) scale(.2)'; g.style.opacity = '0';
        });
        at(function () { orb.classList.add('on'); }, 700);
      }
      if (b.radar) { rad.classList.add('on'); [].forEach.call(blipEls, function (bl, k) { at(function () { bl.classList.add('on'); }, 900 + k * 380); }); orb.style.transition = 'opacity .9s ease, transform 1.2s ease'; }
      if (b.boo) {
        rad.classList.remove('on'); [].forEach.call(blipEls, function (bl) { bl.classList.remove('on'); }); pull = 0;
        orb.classList.remove('on'); orb.style.opacity = '0'; orb.style.animation = 'none'; orb.style.transform = 'scale(.2)';
        at(function () { booEl.classList.add('on'); }, 500); at(function () { booEl.classList.add('lit'); }, 1500);
      }
      at(function () { busy = false; ready = true; tap.textContent = n === BEATS.length - 1 ? 'Chạm để bắt đầu' : 'Chạm để tiếp tục'; tap.classList.add('on'); }, b.merge || b.boo ? 2300 : 1700);
    }
    function finish() {
      if (dead) return; dead = true; timers.forEach(clearTimeout); cancelAnimationFrame(raf);
      el.classList.add('out'); setTimeout(function () { el.remove(); try { localStorage.setItem('kd_cycle_note', '1'); } catch (e) {} try { if (done) done(); } catch (e) {} }, 520);
    }
    el.addEventListener('click', function (e) {
      if (e.target.closest('.kv-skip')) { finish(); return; }
      if (ready && !busy) beat(i0 + 1);
    });
    window.addEventListener('resize', size);
    at(function () { beat(0); }, 700);
  }
  window.KDDayScene = { play: play };
})();
