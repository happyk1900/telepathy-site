/* ===== kd_envoy.js: SỨ GIẢ ĐỊA NGỤC (bạn đồng hành mua bằng coin đỏ trong Tủ đồ) =====
   Mua 99 coin đỏ (KD.data.coins_red), thêm 'su_gia' vào KD.data.owned_mascots, bấm "Đồng hành ngay" để đổi bạn đồng hành.
   Hình: assets/mascots/su_gia_open.webp + su_gia_eyes.webp (chớp mắt); nền: assets/bg/world_su_gia_<buổi>.svg.
   Cần nạp trước: kdrive_core.js, kdrive_mascots.js. API: KDEnvoy.open() | close() | owns() | price
   Giá và tên đổi ở đầu file. */
(function () {
  'use strict';
  if (window.KDEnvoy) return;
  var ID = 'su_gia', PRICE = 99, NAME = 'Sứ Giả Địa Ngục';
  var BASE = (function () { try { var s = document.currentScript && document.currentScript.src; if (s) return s.replace(/shared\/[^\/]*$/, ''); } catch (e) {} return ''; })();
  var root = null, blinkT = null, toastT = null;
  function D() { return (window.KD && KD.data) || null; }
  function owns() { var d = D(); return !!(d && Array.isArray(d.owned_mascots) && d.owned_mascots.indexOf(ID) >= 0); }
  function active() { try { return (localStorage.getItem('kdrive_companion') || (D() && D().active_mascot)) === ID; } catch (e) { return false; } }
  function red() { var d = D(); return d ? (d.coins_red || 0) : 0; }
  function ico(sz) { try { return KD.coinIco('r', sz || '1.1em'); } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sfx(n) { try { if (window.KDSfx) KDSfx.play(n); } catch (e) {} }
  function period() { var h = new Date().getHours() + new Date().getMinutes() / 60; return h >= 5 && h < 10 ? 'sang' : h >= 10 && h < 15 ? 'trua' : h >= 15 && h < 18.5 ? 'chieu' : 'toi'; }
  function toast(t) { var e = root && root.querySelector('#sg-tt'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('on'); }, 2400); }

  function css() {
    if (document.getElementById('sg-css')) return;
    var s = document.createElement('style'); s.id = 'sg-css';
    s.textContent =
      '#sg{position:fixed;inset:0;z-index:100500;display:none;flex-direction:column;color:#fff;font-family:"Be Vietnam Pro",system-ui,sans-serif;background:#12081f;padding-top:env(safe-area-inset-top)}#sg.on{display:flex}' +
      '#sg .bg{position:absolute;inset:0;background:#12081f center bottom/cover no-repeat}#sg .bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,6,28,.55),rgba(10,6,28,.05) 38%,rgba(10,6,28,.2) 62%,rgba(10,6,28,.88))}' +
      '#sg .top{position:relative;display:flex;align-items:center;gap:10px;padding:12px 14px 0}#sg .x{height:42px;padding:0 18px;border-radius:999px;border:1.5px solid rgba(255,160,160,.6);background:rgba(40,16,40,.6);color:#fff;font:800 14px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '#sg h2{flex:1;margin:0;font:800 18px/1.2 "Be Vietnam Pro",system-ui,sans-serif;text-align:center;text-shadow:0 1px 8px rgba(0,0,0,.6)}#sg .bal{min-width:74px;height:42px;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 12px;border-radius:999px;background:rgba(0,0,0,.35);font:800 14px/1 "Be Vietnam Pro",system-ui,sans-serif}' +
      '#sg .stage{position:relative;flex:1;min-height:0;display:grid;place-items:center}#sg .av{width:min(74vw,44vh,300px);aspect-ratio:1;filter:drop-shadow(0 14px 18px rgba(0,0,0,.55));animation:sgBob 3.8s ease-in-out infinite}#sg .av svg{width:100%;height:100%;display:block;box-shadow:none!important;background:none!important;border-radius:0!important}@keyframes sgBob{50%{transform:translateY(-2.5%)}}@media(prefers-reduced-motion:reduce){#sg .av{animation:none}}' +
      '#sg .info{position:relative;padding:0 18px 12px;text-align:center}#sg .info b{display:block;font:800 20px/1.2 "Be Vietnam Pro",system-ui,sans-serif;text-wrap:balance}#sg .info p{margin:6px auto 0;max-width:34em;font:500 13.5px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#eadcff;text-wrap:pretty}' +
      '#sg .bar{position:relative;display:flex;align-items:center;gap:12px;padding:12px 14px calc(12px + env(safe-area-inset-bottom));background:rgba(14,6,30,.92);border-top:1px solid rgba(255,255,255,.12)}' +
      '#sg .nm{flex:1;min-width:0;font:800 14px/1.25 "Be Vietnam Pro",system-ui,sans-serif}#sg .nm small{display:block;margin-top:2px;font:600 12px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#ffb9b9}' +
      '#sg .go{flex:none;min-width:140px;height:48px;padding:0 20px;border:0;border-radius:999px;background:linear-gradient(180deg,#ff6a5a,#d9344a);color:#fff;font:800 15px/1 "Be Vietnam Pro",system-ui,sans-serif;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;box-shadow:0 4px 14px rgba(217,52,74,.45)}#sg .go:disabled{opacity:.5;cursor:default}#sg .go:active{transform:scale(.97)}' +
      '#sg .tt{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);max-width:86%;padding:9px 16px;border-radius:999px;background:rgba(20,10,50,.94);border:1px solid rgba(255,160,160,.5);font:700 13px/1.3 "Be Vietnam Pro",system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .25s;text-align:center}#sg .tt.on{opacity:1}';
    document.head.appendChild(s);
  }
  function build() {
    if (root) return; css();
    root = document.createElement('div'); root.id = 'sg'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', NAME);
    root.innerHTML = '<div class="bg" id="sg-bg"></div><div class="top"><button type="button" class="x" id="sg-x">Đóng</button><h2>' + esc(NAME) + '</h2><span class="bal" id="sg-bal"></span></div>' +
      '<div class="stage"><div class="av" id="sg-av"></div></div><div class="info"><b>' + esc(NAME) + '</b><p>' + esc((window.KD_MASCOTS && KD_MASCOTS[ID] && KD_MASCOTS[ID].desc) || '') + '</p></div>' +
      '<div class="bar"><div class="nm" id="sg-nm"></div><button type="button" class="go" id="sg-go"></button></div><div class="tt" id="sg-tt" role="status"></div>';
    document.body.appendChild(root);
    root.querySelector('#sg-x').onclick = close;
    root.querySelector('#sg-go').onclick = act;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('on')) close(); });
  }
  function render() {
    var bg = root.querySelector('#sg-bg'); bg.style.backgroundImage = 'url(' + BASE + 'assets/bg/world_su_gia_' + period() + '.svg)';
    root.querySelector('#sg-av').innerHTML = (window.kdMascot ? kdMascot(ID, 3) : '');
    root.querySelector('#sg-bal').innerHTML = ico('1.2em') + '<span>' + red() + '</span>';
    var nm = root.querySelector('#sg-nm'), go = root.querySelector('#sg-go');
    go.disabled = false;
    if (!owns()) { nm.innerHTML = 'Chưa mở khóa<small>Mua bằng coin đỏ, dùng mãi</small>'; go.innerHTML = 'Mua ' + ico('1.1em') + PRICE; go.dataset.a = 'buy'; }
    else if (active()) { nm.innerHTML = 'Đang đồng hành<small>Nền Trạm đã đổi theo bạn này</small>'; go.textContent = 'Đang đồng hành'; go.disabled = true; go.dataset.a = ''; }
    else { nm.innerHTML = 'Đã có<small>Bấm để đổi bạn đồng hành</small>'; go.textContent = 'Đồng hành ngay'; go.dataset.a = 'use'; }
  }
  function purchase() {
    var d = D(); if (!d) return { ok: false, why: 'none' };
    if (owns()) return { ok: true, why: 'owned' };
    try { if (KD.isGuest && KD.isGuest()) return { ok: false, why: 'guest' }; } catch (e) {}
    var r = red(); if (r < PRICE) return { ok: false, why: 'coin', need: PRICE - r };
    d.coins_red = r - PRICE; if (!Array.isArray(d.owned_mascots)) d.owned_mascots = []; d.owned_mascots.push(ID);
    try { KD.save(); } catch (e) {}
    if (window.KDSync && KDSync.buyItem) KDSync.buyItem(ID, function () {   /* máy chủ không xác nhận: hoàn lại */
      try { var i = d.owned_mascots.indexOf(ID); if (i >= 0) d.owned_mascots.splice(i, 1); d.coins_red = (d.coins_red || 0) + PRICE; KD.save(); var el = document.getElementById('kd-red-n'); if (el) el.textContent = String(d.coins_red); } catch (e) {}
    });
    try { var el = document.getElementById('kd-red-n'); if (el) el.textContent = String(d.coins_red); } catch (e) {}
    return { ok: true };
  }
  function use() {
    var d = D(); if (!d || !owns()) return;
    try { localStorage.setItem('kdrive_companion', ID); localStorage.setItem('kdrive_companion_pick', ID); localStorage.setItem('kdrive_companion_chosen', '1'); } catch (e) {}
    d.active_mascot = ID; try { KD.save(); } catch (e) {}
    try { if (window.KDScene) KDScene.refresh(); } catch (e) {}
    var live = typeof window.refreshCompanion === 'function';
    try { if (live) { refreshCompanion(); if (typeof applyWorkLock === 'function') applyWorkLock(); if (typeof applyBedLock === 'function') applyBedLock(); } } catch (e) { live = false; }
    sfx('companion'); render();
    if (!live) { toast('Đang đổi bạn đồng hành…'); setTimeout(function () { try { location.reload(); } catch (e) {} }, 700); }
    else toast('Đã đổi bạn đồng hành: ' + NAME);
  }
  function act() {
    var go = root.querySelector('#sg-go'), a = go.dataset.a;
    if (a === 'buy') {
      var r = purchase();
      if (!r.ok) { toast(r.why === 'guest' ? 'Cần tài khoản để mua' : r.why === 'coin' ? 'Chưa đủ coin đỏ, còn thiếu ' + r.need : 'Chưa mua được'); sfx('tap'); return; }
      sfx('coin'); toast('Đã mở khóa ' + NAME); render();
    } else if (a === 'use') use();
  }
  function open() {
    build(); render(); root.classList.add('on'); sfx('tap');
    clearInterval(blinkT); blinkT = setInterval(function () { try { var s = root.querySelector('#sg-av svg'); if (s && window.kdBlinkEyes) kdBlinkEyes(s, 160); } catch (e) {} }, 3400);
    try { root.querySelector('#sg-x').focus(); } catch (e) {}
  }
  function close() { if (!root) return; root.classList.remove('on'); clearInterval(blinkT); }
  window.KDEnvoy = { open: open, close: close, owns: owns, price: PRICE, purchase: purchase };
})();
