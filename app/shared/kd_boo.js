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
      '#boo-btn:active{transform:scale(.92)}#boo-btn img{position:absolute;left:50%;bottom:-8px;width:84px;height:84px;transform:translateX(-50%);object-fit:contain;pointer-events:none;-webkit-user-drag:none}' +
      '#boo-btn.lk img{filter:grayscale(1) brightness(.7)}#boo-btn.lk{box-shadow:0 4px 12px rgba(20,10,60,.45),inset 0 0 0 2px rgba(255,255,255,.28)}' +
      '#boo-btn .lkb{position:absolute;right:4px;bottom:4px;width:28px;height:28px;border-radius:50%;background:#2b1a5e;border:2px solid #fff;display:none;align-items:center;justify-content:center}#boo-btn.lk .lkb{display:flex}' +
      '#boo-ov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:99990;background:rgba(6,4,24,.72);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}#boo-ov[hidden]{display:none}' +
      '.boo-card{width:100%;max-width:380px;max-height:100%;overflow:auto;border-radius:24px;padding:18px 18px 16px;box-sizing:border-box;color:#fff;font-family:"Be Vietnam Pro",system-ui,sans-serif;background:linear-gradient(180deg,#2a1f70,#120c33);box-shadow:0 12px 40px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(142,230,240,.45)}' +
      '.boo-top{display:flex;align-items:center;gap:12px}.boo-top img{width:84px;height:84px;object-fit:contain;flex:none}' +
      '.boo-n{font:800 24px/1.1 "Be Vietnam Pro",system-ui,sans-serif;margin:0}.boo-s{font:600 13px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#8ee6f0;margin:4px 0 0;text-wrap:balance}.boo-p{font:800 22px/1.1 "Be Vietnam Pro",system-ui,sans-serif;color:#f5c76b;margin:6px 0 0}' +
      '.boo-was{font:500 14px/1 "Be Vietnam Pro",system-ui,sans-serif;color:rgba(255,255,255,.5);text-decoration:line-through;margin-left:4px}' +
      '.boo-note{font:500 13px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#e8e2ff;margin:12px 0 0;text-wrap:pretty}' +
      '.boo-rows{margin:12px 0 0;border-radius:16px;background:rgba(255,255,255,.07);overflow:hidden}' +
      '.boo-r{display:flex;align-items:center;gap:8px;padding:10px 12px;border-top:1px solid rgba(255,255,255,.08)}.boo-r:first-child{border-top:0}' +
      '.boo-r .k{flex:none;width:92px;font:500 12px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc6ff}.boo-r .v{flex:1;min-width:0;font:700 14px/1.3 "Be Vietnam Pro",system-ui,sans-serif;word-break:break-all}' +
      '.boo-cp{flex:none;border:0;border-radius:99px;padding:6px 12px;background:rgba(142,230,240,.18);color:#8ee6f0;font:700 12px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}.boo-cp:active{transform:scale(.94)}' +
      '.boo-btn{display:block;width:100%;margin-top:14px;border:0;border-radius:99px;padding:14px;background:#f5c76b;color:#2b1a5e;font:800 16px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}.boo-btn:disabled{opacity:.6}' +
      '.boo-btn.sec{background:rgba(255,255,255,.12);color:#fff;margin-top:8px;font-weight:700;font-size:14px;padding:11px}' +
      '.boo-qr{width:168px;height:168px;margin:10px auto 0;padding:6px;box-sizing:border-box;border-radius:16px;background:#fff}.boo-qr svg{display:block;width:100%;height:100%}.boo-qrn{font:500 12px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc6ff;margin:8px 0 0;text-align:center;text-wrap:balance}' +
      '.boo-warn{font:600 12.5px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#ffd9a0;margin:10px 0 0;text-wrap:pretty}';
    document.head.appendChild(s);
  }

  function fetchStatus(force) {
    if (loading || !window.KDSync || !KDSync.api) return Promise.resolve();
    if (!force && Date.now() - lastAt < 60000) return Promise.resolve();
    loading = true;
    return KDSync.api('GET', '/v1/boo/status').then(function (r) {
      if (r && r.status === 200 && r.json) { ST = r.json; lastAt = Date.now(); }
    }).catch(function () {}).then(function () { loading = false; paint(); });
  }

  function hubActive() { var v = document.getElementById('view-hub'); return !!(v && v.classList.contains('active')); }

  function paint() {
    css();
    var show = !!(ST && ST.eligible && !ST.owned) && hubActive();
    if (show) { try { if (window.kdSetupOn && kdSetupOn()) show = false; } catch (e) {} }
    if (!show) { if (btn) btn.style.display = 'none'; return; }
    if (!btn) {
      btn = document.createElement('button'); btn.type = 'button'; btn.id = 'boo-btn';
      btn.setAttribute('aria-label', 'Chrono Boo, nhân vật mới');
      btn.innerHTML = '<img src="assets/mascots/chrono_boo_open.webp" alt="" draggable="false"><img class="bl" src="assets/mascots/chrono_boo_blink.webp" alt="" draggable="false" style="opacity:0"><span class="lkb"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>';
      btn.addEventListener('click', onTap);
      document.body.appendChild(btn);
    }
    btn.style.display = '';
    btn.classList.toggle('lk', !unlocked());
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
    var head = '<div class="boo-top"><img src="assets/mascots/chrono_boo_open.webp" alt=""><div><h2 class="boo-n">Chrono Boo</h2><p class="boo-s">Tinh Linh Cát · thế giới Chrono Loft</p><p class="boo-p">' + (ST.price_vnd ? vnd(ST.price_vnd) : '') + (ST.list_price && ST.price_vnd && ST.list_price > ST.price_vnd ? ' <span class="boo-was">' + vnd(ST.list_price) + '</span>' : '') + '</p>' + (typeof ST.left === 'number' ? '<p class="boo-s">Còn ' + ST.left + '/' + (ST.max || 100) + ' suất</p>' : '') + '</div></div>';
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
      body = '<p class="boo-note">Giá này được giữ cho bạn trong ' + (ST.hold_min || 30) + ' phút. Chuyển khoản đúng số tiền và đúng nội dung, rồi bấm "Tôi đã chuyển".</p>' +
        (qr ? '<div class="boo-qr">' + qr + '</div><p class="boo-qrn">Quét bằng app ngân hàng trên điện thoại khác. Dùng chính điện thoại này thì sao chép thông tin bên dưới.</p>' : '') +
        '<div class="boo-rows">' + row('Ngân hàng', bank) + row('Chủ tài khoản', p.name) + row('Số tài khoản', p.acc, p.acc) + row('Số tiền', vnd(p.amount), String(p.amount)) + row('Nội dung', p.content, p.content) + '</div>' +
        '<p class="boo-warn">Nội dung chuyển khoản dùng để biết khoản này của ai. Ghi sai thì phải chờ lâu hơn.</p>' +
        '<button type="button" class="boo-btn" data-go="1">Tôi đã chuyển</button><button type="button" class="boo-btn sec" data-x="1">Để sau</button>';
    }
    ov.innerHTML = '<div class="boo-card">' + head + body + '</div>';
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
      if (!ticking) { ticking = true; setTimeout(function () { ticking = false; }, 0); }
      if (!ST) fetchStatus(false); else { paint(); if (Date.now() - lastAt > 60000) fetchStatus(false); }
    } catch (e) {}
  }

  /* nút chỉ hiện ở Trạm: sang màn khác (Mục tiêu, Tủ đồ...) thì ẩn ngay, không chờ nhịp vẽ kế tiếp */
  setInterval(function () { try { if (ST) paint(); } catch (e) {} }, 500);
  /* chớp mắt: kể cả khi nút đang khóa */
  (function blinkLoop() {
    setTimeout(function () {
      try { var bl = btn && btn.querySelector('img.bl'); if (bl && btn.style.display !== 'none') { bl.style.opacity = '1'; setTimeout(function () { bl.style.opacity = '0'; }, 160); } } catch (e) {}
      blinkLoop();
    }, 2600 + Math.random() * 2600);
  })();
  window.KDBoo = { tick: tick, refresh: function () { return fetchStatus(true); }, open: openSheet };
})();
