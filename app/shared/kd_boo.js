/* ===== kd_boo.js: nhân vật Chrono Boo, mua bằng chuyển khoản (anh chủ duyệt tay) =====
   Máy chủ quyết định giá (tăng dần theo số người đã mua), số bản còn lại (tổng 100) và giữ thông tin nhận tiền.
   App chỉ: hiện nút nhỏ bên phải Trạm, khóa tới khi xong hết việc của đĩa bay, mở bảng thông tin chuyển khoản, gửi "Tôi đã chuyển".
   Không hiện chấm đỏ, không nhắc, không tự bật gì. Hết bản hoặc đã sở hữu thì không thấy nút. */
(function () {
  'use strict';
  if (window.KDBoo) return;
  var KEY_OK = 'kd_boo_ok2';   /* khóa mới: bỏ qua cờ cũ đã bị mở nhầm */
  var ST = null, reserving = false, loading = false, lastAt = 0, btn = null, ov = null, ticking = false;
  var BANKS = { '970416': 'ACB' };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function vnd(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; }
  function unlocked() { return lsGet(KEY_OK) === '1'; }   /* chỉ mở khi đã xong hết việc đĩa bay, đơn cũ không tự mở khóa */

  function css() {
    if (document.getElementById('boo-css')) return;
    var s = document.createElement('style'); s.id = 'boo-css';
    s.textContent =
      '#boo-btn{position:fixed;right:10px;top:96px;z-index:6;width:76px;height:76px;overflow:hidden;border:0;padding:0;border-radius:50%;cursor:pointer;background:radial-gradient(circle at 50% 38%,#3a2a86,#150e3a 75%);box-shadow:0 4px 12px rgba(20,10,60,.45),inset 0 0 0 2px rgba(142,230,240,.7);-webkit-tap-highlight-color:transparent;transition:transform .15s}' +
      '#boo-btn:active{transform:scale(.92)}#boo-btn img{position:absolute;left:50%;top:48%;width:92px;height:92px;transform:translate(-50%,-50%);object-fit:contain;pointer-events:none;-webkit-user-drag:none}' +
      '#boo-btn.lk img{filter:grayscale(1) brightness(.7)}#boo-btn.lk{box-shadow:0 4px 12px rgba(20,10,60,.45),inset 0 0 0 2px rgba(255,255,255,.28)}' +
      '#boo-btn .lkb{position:absolute;right:4px;bottom:4px;width:28px;height:28px;border-radius:50%;background:#2b1a5e;border:2px solid #fff;display:none;align-items:center;justify-content:center}#boo-btn.lk .lkb{display:flex}' +
      '.boo-zzz{position:absolute;pointer-events:none}.boo-zzz i{position:absolute;left:0;bottom:0;font-style:normal;opacity:0;color:#cfc4ff;text-shadow:0 0 8px rgba(160,140,255,.8)}' +
      '#boo-btn .boo-zzz{right:2px;top:2px;width:26px;height:34px}#boo-btn .boo-zzz i{font:800 10px/1 "Be Vietnam Pro",system-ui,sans-serif}#boo-btn .boo-zzz i:nth-child(2){font-size:12px;left:7px}#boo-btn .boo-zzz i:nth-child(3){font-size:14px;left:13px}' +
      '@keyframes booZzzUp{0%{opacity:0;transform:translateY(0)}15%{opacity:1}70%{opacity:.85}100%{opacity:0;transform:translateY(-20px)}}' +
      '@keyframes booBreathBtn{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.035)}}' +
      '@keyframes booBreathPlain{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}' +
      'body.night-sleep #boo-btn img{animation:booBreathBtn 4.8s ease-in-out infinite;filter:brightness(.78) saturate(.75)}' +
      'body.night-sleep #boo-btn .boo-zzz i,body.night-sleep .boo-top .boo-zzz i{animation:booZzzUp 3.6s ease-in infinite}' +
      'body.night-sleep .boo-top img{animation:booBreathPlain 4.8s ease-in-out infinite;filter:brightness(.8) saturate(.75)}' +
      '@media (prefers-reduced-motion: reduce){body.night-sleep #boo-btn img,body.night-sleep .boo-top img{animation:none!important}body.night-sleep .boo-zzz i{animation:none!important;opacity:.8}}' +
      '#boo-ov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:99990;background:rgba(6,4,24,.72);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}#boo-ov[hidden]{display:none}' +
      '.boo-card{width:100%;max-width:380px;max-height:100%;overflow:auto;border-radius:24px;padding:18px 18px 16px;box-sizing:border-box;color:#fff;font-family:"Be Vietnam Pro",system-ui,sans-serif;background:linear-gradient(180deg,#2a1f70,#120c33);box-shadow:0 12px 40px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(142,230,240,.45)}' +
      '.boo-top{display:flex;align-items:center;gap:12px}.boo-top .av{position:relative;flex:none}.boo-top img{width:84px;height:84px;object-fit:contain;display:block}' +
      '.boo-top .boo-zzz{right:-6px;top:-8px;width:28px;height:36px}.boo-top .boo-zzz i{font:800 10px/1 "Be Vietnam Pro",system-ui,sans-serif}.boo-top .boo-zzz i:nth-child(2){font-size:12px;left:7px}.boo-top .boo-zzz i:nth-child(3){font-size:14px;left:14px}' +
      '.boo-zzz i:nth-child(2){animation-delay:1.2s}.boo-zzz i:nth-child(3){animation-delay:2.4s}' +
      '.boo-n{font:800 24px/1.1 "Be Vietnam Pro",system-ui,sans-serif;margin:0}.boo-p{font:800 22px/1.1 "Be Vietnam Pro",system-ui,sans-serif;color:#f5c76b;margin:6px 0 0}' +
      '.boo-rise{display:inline-block;margin-left:8px;font:800 12px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#2b1a5e;background:#8ee6f0;border-radius:99px;padding:5px 9px;vertical-align:middle}' +
      '.boo-scarce{margin:14px 0 0}.boo-scarce .top{display:flex;justify-content:space-between;align-items:baseline;font:700 13px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc6ff;margin-bottom:6px}.boo-scarce .top b{color:#fff;font-size:14px}' +
      '.boo-scarce .bar{height:8px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}.boo-scarce .bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#f5c76b,#ff9f6b);font-style:normal}' +
      '.boo-note{font:500 13px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#e8e2ff;margin:12px 0 0;text-wrap:pretty}' +
      '.boo-rows{margin:12px 0 0;border-radius:16px;background:rgba(255,255,255,.07);overflow:hidden}' +
      '.boo-r{display:flex;align-items:center;gap:8px;padding:10px 12px;border-top:1px solid rgba(255,255,255,.08)}.boo-r:first-child{border-top:0}' +
      '.boo-r .k{flex:none;width:92px;font:500 12px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc6ff}.boo-r .v{flex:1;min-width:0;font:700 14px/1.3 "Be Vietnam Pro",system-ui,sans-serif;word-break:break-all}' +
      '.boo-cp{flex:none;border:0;border-radius:99px;padding:6px 12px;background:rgba(142,230,240,.18);color:#8ee6f0;font:700 12px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}.boo-cp:active{transform:scale(.94)}' +
      '.boo-btn{display:block;width:100%;margin-top:14px;border:0;border-radius:99px;padding:14px;background:#f5c76b;color:#2b1a5e;font:800 16px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}.boo-btn:disabled{opacity:.6}' +
      '.boo-btn.sec{background:rgba(255,255,255,.12);color:#fff;margin-top:8px;font-weight:700;font-size:14px;padding:11px}' +
      '.boo-qr{width:198px;height:198px;margin:16px auto 0;padding:8px;box-sizing:border-box;border-radius:18px;background:#fff}.boo-qr svg{display:block;width:100%;height:100%}.boo-qrn{font:600 14px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc6ff;margin:10px 0 0;text-align:center;text-wrap:balance}' +
      '.boo-warn{font:600 12.5px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#ffd9a0;margin:10px 0 0;text-wrap:pretty}';
    document.head.appendChild(s);
  }

  function fetchStatus(force) {
    if (loading || !window.KDSync || !KDSync.api) return Promise.resolve();
    if (!force && Date.now() - lastAt < 60000) return Promise.resolve();
    loading = true;
    return KDSync.api('GET', '/v1/boo/status').then(function (r) {
      if (r && r.status === 200 && r.json) { ST = r.json; lastAt = Date.now(); }
    }).catch(function () {}).then(function () { loading = false; paint(); paintNews(); });
  }

  function hubActive() { var v = document.getElementById('view-hub'); return !!(v && v.classList.contains('active')); }
  function sleeping() { try { return !!(document.body && document.body.classList.contains('night-sleep')); } catch (e) { return false; } }   /* đêm: Chrono Boo cũng nhắm mắt ngủ như các bạn đồng hành khác */

  function paint() {
    css();
    var show = !!(ST && ST.eligible && !ST.owned) && hubActive();
    if (show) { try { if (window.kdSetupOn && kdSetupOn()) show = false; } catch (e) {} }
    if (!show) { if (btn) btn.style.display = 'none'; return; }
    if (!btn) {
      btn = document.createElement('button'); btn.type = 'button'; btn.id = 'boo-btn';
      btn.setAttribute('aria-label', 'Chrono Boo, nhân vật mới');
      btn.innerHTML = '<img src="assets/mascots/chrono_boo_open.webp" alt="" draggable="false"><img class="bl" src="assets/mascots/chrono_boo_blink.webp" alt="" draggable="false" style="opacity:0"><span class="boo-zzz" aria-hidden="true"><i>z</i><i>Z</i><i>z</i></span><span class="lkb"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>';
      btn.addEventListener('click', onTap);
      document.body.appendChild(btn);
    }
    btn.style.display = '';
    btn.classList.toggle('lk', !unlocked());
    if (sleeping()) { var bl2 = btn.querySelector('img.bl'); if (bl2) bl2.style.opacity = '1'; }   /* ngủ: luôn nhắm mắt, bỏ qua nhịp chớp mắt ngẫu nhiên bên dưới */
  }

  function onTap() {
    if (!ST) return;
    if (!unlocked()) {
      if (window.KDConfirm && KDConfirm.ask) KDConfirm.ask({ title: 'Chrono Boo', body: 'Làm hết nhiệm vụ trên đĩa bay để mở quyền mua.', hideNo: true, ok: 'Đã hiểu' });
      return;
    }
    openSheet();
  }

  function copyText(t, b) {
    var done = function () { if (!b) return; var o = b.textContent; b.textContent = 'Đã chép'; setTimeout(function () { b.textContent = o; }, 1400); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done, function () { fallback(); }); return; } } catch (e) {}
    fallback();
    function fallback() {
      try { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); done(); } catch (e) {}
    }
  }

  function row(k, v, copy) {
    return '<div class="boo-r"><span class="k">' + esc(k) + '</span><span class="v">' + esc(v) + '</span>' + (copy ? '<button type="button" class="boo-cp" data-cp="' + esc(copy) + '">Sao chép</button>' : '') + '</div>';
  }

  function openSheet() {
    css();
    if (!ov) { ov = document.createElement('div'); ov.id = 'boo-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov); ov.addEventListener('click', function (e) { if (e.target === ov) closeSheet(); }); }
    reserving = true; render(); ov.hidden = false;
    var done = function () { reserving = false; if (ov && !ov.hidden) render(); paint(); };
    KDSync.api('POST', '/v1/boo/reserve').then(function (r) {
      if (r && r.status === 200 && r.json) { ST = r.json; lastAt = Date.now(); done(); return; }
      var er = r && r.json && r.json.error;
      if (er === 'sold_out' || er === 'already_owned' || er === 'payment_not_configured') { reserving = false; return fetchStatus(true).then(function () { reserving = false; if (ov && !ov.hidden) render(); }); }
      reserving = false;
      if (ov) { ov.innerHTML = '<div class="boo-card"><p class="boo-note">' + (er === 'rate_limited' ? 'Bạn bấm nhiều quá, đợi một lúc rồi thử lại.' : 'Chưa kết nối được. Kiểm tra mạng rồi thử lại.') + '</p><button type="button" class="boo-btn" data-x="1">Đóng</button></div>'; var x = ov.querySelector('[data-x]'); if (x) x.addEventListener('click', closeSheet); }
    }).catch(function () { reserving = false; if (ov && !ov.hidden) { ov.innerHTML = '<div class="boo-card"><p class="boo-note">Chưa kết nối được. Kiểm tra mạng rồi thử lại.</p><button type="button" class="boo-btn" data-x="1">Đóng</button></div>'; var x = ov.querySelector('[data-x]'); if (x) x.addEventListener('click', closeSheet); } });
  }
  function closeSheet() { if (ov) ov.hidden = true; }

  function render() {
    if (!ov || !ST) return;
    var sl = sleeping();
    var booImg = 'assets/mascots/chrono_boo_' + (sl ? 'blink' : 'open') + '.webp';
    var zzz = '<span class="boo-zzz" aria-hidden="true"><i>z</i><i>Z</i><i>z</i></span>';
    var head = '<div class="boo-top"><div class="av"><img src="' + booImg + '" alt="">' + zzz + '</div><div><h2 class="boo-n">Chrono Boo</h2><p class="boo-p">' + (ST.price_vnd ? vnd(ST.price_vnd) : '') + ' <span class="boo-rise">Giá tăng dần</span></p></div></div>';
    var max = ST.max || 100;
    var scarce = typeof ST.left === 'number' ? '<div class="boo-scarce"><div class="top"><span>Suất giá này</span><b>Còn ' + ST.left + '/' + max + '</b></div><div class="bar"><i style="width:' + Math.max(4, Math.round(ST.left / max * 100)) + '%"></i></div></div>' : '';
    var body = '';
    var o = ST.order;
    if (reserving) {
      body = '<p class="boo-note">Đang chuẩn bị thông tin chuyển khoản...</p>';
    } else if (ST.owned) {
      body = '<p class="boo-note">Chrono Boo đã ở trong kho nhân vật của bạn.</p><button type="button" class="boo-btn" data-x="1">Đóng</button>';
    } else if (o && o.status === 'claimed') {
      body = '<p class="boo-note">Đơn của bạn đang chờ xác nhận. Khi tiền về tài khoản, Chrono Boo sẽ mở trong kho nhân vật. Bạn không cần làm gì thêm.</p>' +
        (ST.pay ? '<div class="boo-rows">' + row('Nội dung', ST.pay.content, ST.pay.content) + '</div>' : '') +
        '<button type="button" class="boo-btn" data-x="1">Đóng</button>';
    } else if (!ST.eligible && ST.left <= 0) {
      body = '<p class="boo-note">Đã hết suất. Cảm ơn bạn đã quan tâm.</p><button type="button" class="boo-btn" data-x="1">Đóng</button>';
    } else if (!ST.pay || !(o && o.status === 'pending' && o.live)) {
      body = '<p class="boo-note">Chưa mở bán lúc này. Bạn quay lại sau nhé.</p><button type="button" class="boo-btn" data-x="1">Đóng</button>';
    } else {
      var p = ST.pay, bank = BANKS[p.bin] || ('Mã ngân hàng ' + p.bin);
      var qr = ''; try { if (window.KDQR) qr = KDQR.svg(KDQR.vietqr(p)); } catch (e) {}
      body = (qr ? '<div class="boo-qr">' + qr + '</div><p class="boo-qrn">Quét QR bằng app ngân hàng, giữ giá trong ' + (ST.hold_min || 30) + ' phút</p>' : '') +
        '<div class="boo-rows">' + row('Tài khoản', bank + ' · ' + p.acc, p.acc) + row('Số tiền', vnd(p.amount), String(p.amount)) + row('Nội dung', p.content, p.content) + '</div>' +
        '<button type="button" class="boo-btn" data-go="1">Tôi đã chuyển</button><button type="button" class="boo-btn sec" data-x="1">Để sau</button>';
    }
    ov.innerHTML = '<div class="boo-card">' + head + scarce + body + '</div>';
    var cps = ov.querySelectorAll('[data-cp]');
    for (var i = 0; i < cps.length; i++) (function (b) { b.addEventListener('click', function () { copyText(b.getAttribute('data-cp'), b); }); })(cps[i]);
    var xs = ov.querySelectorAll('[data-x]');
    for (var j = 0; j < xs.length; j++) xs[j].addEventListener('click', closeSheet);
    var go = ov.querySelector('[data-go]');
    if (go) go.addEventListener('click', function () {
      go.disabled = true; go.textContent = 'Đang gửi...';
      KDSync.api('POST', '/v1/boo/order').then(function (r) {
        if (r && r.status === 200 && r.json) { ST = r.json; lastAt = Date.now(); render(); paint(); }
        else { go.disabled = false; go.textContent = 'Tôi đã chuyển'; var w = document.createElement('p'); w.className = 'boo-warn'; var er2 = r && r.json && r.json.error; w.textContent = er2 === 'rate_limited' ? 'Bạn bấm nhiều quá, đợi một lúc rồi thử lại.' : er2 === 'sold_out' ? 'Đã hết suất. Nếu bạn đã chuyển tiền, hãy liên hệ telepathy.vn@gmail.com để được hỗ trợ.' : er2 === 'no_reservation' ? 'Phiên giữ chỗ không còn. Đóng bảng này rồi mở lại.' : 'Chưa gửi được. Kiểm tra mạng rồi thử lại.'; go.parentNode.insertBefore(w, go); }
      }).catch(function () { go.disabled = false; go.textContent = 'Tôi đã chuyển'; });
    });
  }

  /* Trạm gọi mỗi lần vẽ lại đĩa bay: done = true khi hết việc hôm nay và đã cài đặt xong. Mở khóa một lần, không khóa lại. */
  function tick(done) {
    try {
      if (done && lsGet(KEY_OK) !== '1') {
        var night = false; try { night = !!(window.quietNow && quietNow()); } catch (e) {}
        if (!night) lsSet(KEY_OK, '1');   /* đêm 0h đến 5h không tính, tránh mở khóa nhầm khi chưa có việc */
      }
      loadHas(); if (done) claimCard();
      if (!ticking) { ticking = true; setTimeout(function () { ticking = false; }, 0); }
      if (!ST) fetchStatus(false); else { paint(); if (Date.now() - lastAt > 60000) fetchStatus(false); }
      paintNews();
    } catch (e) {}
  }

  /* nút chỉ hiện ở Trạm: sang màn khác (Mục tiêu, Tủ đồ...) thì ẩn ngay, không chờ nhịp vẽ kế tiếp */
  setInterval(function () { try { if (ST) paint(); } catch (e) {} }, 500);
  /* chớp mắt: kể cả khi nút đang khóa. Đêm (sleeping): mắt nhắm luôn, không chớp nữa */
  (function blinkLoop() {
    setTimeout(function () {
      try {
        if (!sleeping()) {
          var bl = btn && btn.querySelector('img.bl');
          if (bl && btn.style.display !== 'none') { bl.style.opacity = '1'; setTimeout(function () { if (!sleeping()) bl.style.opacity = '0'; }, 160); }
        }
      } catch (e) {}
      blinkLoop();
    }, 2600 + Math.random() * 2600);
  })();
  /* ===== Thẻ Baby Boo đầu tiên: nhân vật dùng ngay, THẺ chỉ mở khi xong hết việc đĩa bay =====
     Dòng chữ chạy nằm trong khoảng trống GIỮA đĩa bay (trái) và nút Chrono Boo (phải), cắt gọn trong khung nên không đè lên hai nút. */
  var HAS = null, hasLoading = false, claiming = false, claimAt = 0, news = null;
  var NEWS_TXT = 'Xong hết nhiệm vụ đĩa bay để tạo nhân vật độc quyền đầu tiên';
  function loadHas() {
    if (HAS !== null || hasLoading || !window.KDSync || !KDSync.api) return;
    hasLoading = true;
    KDSync.api('GET', '/v1/cards/mine').then(function (r) {
      if (r && r.status === 200 && r.json && r.json.cards) HAS = r.json.cards.some(function (c) { return c && c.char_id === 'pig'; });
    }).catch(function () {}).then(function () { hasLoading = false; paintNews(); });
  }
  function claimCard() {
    if (claiming || HAS !== false || Date.now() - claimAt < 30000 || !window.KDSync || !KDSync.api) return;
    claiming = true; claimAt = Date.now();
    KDSync.api('POST', '/v1/card/first', {}).then(function (r) {
      if (r && r.status === 200 && r.json && r.json.ok) {
        HAS = true;
        try { if (window.KDSfx) KDSfx.play('unlock'); } catch (e) {}
        try { if (typeof toast === 'function') toast('Thẻ Baby Boo đầu tiên đã mở'); } catch (e) {}
      }
    }).catch(function () {}).then(function () { claiming = false; paintNews(); });
  }
  function paintNews() {
    try {
      var u = document.getElementById('mg-btn');
      var show = HAS === false && hubActive() && u && u.style.display !== 'none';
      if (show) { try { if (window.kdSetupOn && kdSetupOn()) show = false; } catch (e) {} }
      if (!show) { if (news) news.style.display = 'none'; return; }
      css();
      if (!document.getElementById('boo-news-css')) {
        var st = document.createElement('style'); st.id = 'boo-news-css';
        st.textContent = '#boo-news{position:fixed;z-index:6;height:28px;overflow:hidden;border-radius:14px;box-sizing:border-box;background:rgba(20,12,56,.62);border:1px solid rgba(245,199,107,.45);color:#f5c76b;font:700 12px/26px "Be Vietnam Pro",system-ui,sans-serif;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}' +
          '#boo-news span{display:inline-block;white-space:nowrap;padding-left:100%;animation:booNews 14s linear infinite}' +
          '@keyframes booNews{from{transform:translateX(0)}to{transform:translateX(-100%)}}' +
          '@media (prefers-reduced-motion: reduce){#boo-news span{animation:none;padding-left:10px}}';
        document.head.appendChild(st);
      }
      if (!news) { news = document.createElement('div'); news.id = 'boo-news'; news.setAttribute('role', 'status'); news.innerHTML = '<span></span>'; news.firstChild.textContent = NEWS_TXT; document.body.appendChild(news); }
      var a = u.getBoundingClientRect(), W = window.innerWidth || document.documentElement.clientWidth;
      var left = Math.round(a.right + 8), right = W - 12;
      if (btn && btn.style.display !== 'none') { var b2 = btn.getBoundingClientRect(); if (b2.width > 0) right = Math.round(b2.left - 8); }
      var w = right - left;
      if (w < 70) { news.style.display = 'none'; return; }   /* hết chỗ thì thôi, không đè lên nút nào */
      news.style.cssText = 'display:block;left:' + left + 'px;width:' + w + 'px;top:' + Math.round(a.top + (a.height - 28) / 2) + 'px';
    } catch (e) {}
  }
  try { window.addEventListener('resize', function () { paintNews(); }); } catch (e) {}

  window.KDBoo = { tick: tick, refresh: function () { return fetchStatus(true); }, open: openSheet };
})();
