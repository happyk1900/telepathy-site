/* ===== kd_sandbox.js: CHẾ ĐỘ THỬ NHƯ NGƯỜI CHƠI MỚI (chỉ dành cho người làm app) =====
   Mục đích: anh muốn đi lại hành trình từ đầu của một khách mới (đăng nhập, hồ sơ, chọn bạn đồng hành,
   Coin 300 ban đầu...) mà không mất Coin, đồ, chuỗi ngày, điểm số đã có.
   Cách hoạt động:
     1) Chạm 7 lần liên tiếp vào chữ K-DRIVE ở màn đăng nhập (nút ẩn, không có nút nhìn thấy; Trạm điều phối không còn cách kích hoạt).
     2) Chọn "Bắt đầu thử": toàn bộ dữ liệu hiện tại được cất nguyên vẹn vào một khóa riêng (kd_sandbox_backup),
        rồi app trở về trạng thái máy mới tinh.
     3) Thử xong, bấm nút nhỏ "Quay về dữ liệu của tôi" ở góc dưới bên trái (hiện trên mọi trang khi đang thử):
        dữ liệu thật được trả về đúng như cũ, dữ liệu thử bị bỏ.
   An toàn: nếu không cất được (hết chỗ lưu) thì KHÔNG xóa gì. Đang thử mà chọn "Làm lại từ đầu" thì bản cất vẫn giữ nguyên.
   Đóng app giữa chừng cũng không mất: lần mở sau nút "Quay về" vẫn còn.
   TRƯỚC KHI PHÁT HÀNH: đặt TESTER_MODE = false. Khi đó không còn cách kích hoạt; nút "Quay về" chỉ hiện nếu máy đang kẹt trong chế độ thử. */
(function () {
  'use strict';
  var TESTER_MODE = false;   /* ĐÃ TẮT cho bản phát hành: chạm 7 lần vào chữ K-DRIVE không còn tác dụng */

  var BK = 'kd_sandbox_backup', script = document.currentScript, ROOT = '';
  try { ROOT = new URL('../', script.src).href; } catch (e) { ROOT = ''; }

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function active() { return lsGet(BK) !== null; }
  if (!TESTER_MODE && !active()) return;

  /* ---------- lõi: cất, xóa, trả ---------- */
  function keysExceptBackup() {
    var out = [], i, k;
    try { for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (k !== BK) out.push(k); } } catch (e) {}
    return out;
  }
  function freeze() { window.__kdFrozen = true; }          /* chặn ví và nhạc tự ghi lại dữ liệu cũ trong lúc chuyển trang */
  function wipe() {
    keysExceptBackup().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    try { sessionStorage.clear(); } catch (e) {}
  }
  function go(page) { try { location.replace(ROOT + page); } catch (e) { location.href = page; } }

  function start() {
    if (!active()) {
      var data = {}, keys = keysExceptBackup();
      keys.forEach(function (k) { data[k] = lsGet(k); });
      var payload = JSON.stringify({ v: 1, ts: Date.now(), n: keys.length, data: data });
      try {
        localStorage.setItem(BK, payload);
        if (localStorage.getItem(BK) !== payload) throw new Error('verify');
      } catch (e) {
        try { localStorage.removeItem(BK); } catch (e2) {}
        return { ok: false, msg: 'Chưa cất được dữ liệu (máy hết chỗ lưu). Không có gì bị xóa.' };
      }
    }
    try { window.kdBB && kdBB('Chế độ thử như người mới: BẮT ĐẦU (xóa dữ liệu, đã cất bản sao)'); } catch (e) {}
    freeze(); wipe(); go('index.html');
    return { ok: true };
  }
  /* Chỉ khi đang ở chế độ thử: nạp 14 ngày dữ liệu mẫu (giấc ngủ, bước chân, nhịp tim, điểm bài luận, giờ tập) để xem Quả cầu hiểu bạn hoạt động.
     Dữ liệu thật đã được cất an toàn, bấm "Quay về" là trả lại và bỏ dữ liệu mẫu. */
  function seedDemo() {
    if (!active()) return { ok: false, msg: 'Chỉ dùng được khi đang thử như người mới.' };
    var K = window.KDriveCore; if (!K) return { ok: false, msg: 'Hãy mở trang chủ rồi thử lại.' };
    var DAY = 864e5, now = Date.now(), SL = [6.0, 6.2, 7.4, 7.6, 7.8, 6.1, 7.5], HT = [7, 8, 9, 14, 15, 20, 21], hist = [], tl = [], i, d, sl, hi;
    for (i = 14; i >= 1; i--) {
      d = new Date(now - i * DAY).toDateString(); sl = SL[i % 7]; hi = sl >= 7;
      hist.push({ date: d, score: 60, trust: 'device', phys: { sleep: { val: sl }, steps: { val: 6500 + ((i * 397) % 2500) }, hr: { val: 64 + (i % 6) }, weight: { val: 65 } }, brain: { quick: { thuy_luan: 60 + (hi ? 15 : 0) + (i % 4), hoa_luan: 50 + (hi ? 10 : 0) + (i % 3) }, train: {} } });
    }
    for (i = 0; i < 16; i++) tl.push({ d: new Date(now - (i % 14) * DAY).toDateString(), h: HT[i % 7], k: 'thuy_luan', s: 70 + (HT[i % 7] < 11 ? 12 : 0) + (i % 5) });
    try {
      if (K.saveProfile) K.saveProfile(1990, 170, 65, 'male');
      if (K.setDevices) K.setDevices(true, true);
      var kv = { kdrive_history: JSON.stringify(hist), kdrive_train_log: JSON.stringify(tl), kdrive_live_sleep: '5.2', kdrive_live_steps: '12000', kdrive_live_hr: '80', kdrive_live_weight: '65', kdrive_ai_connected: 'true', kdrive_src_watch: 'device', kdrive_src_weight: 'device', kdrive_companion_chosen: '1', kdrive_companion: 'lumina', kdrive_companion_pick: 'lumina', kdrive_last_sync_date: new Date().toDateString() };
      Object.keys(kv).forEach(function (k) { localStorage.setItem(k, kv[k]); });
    } catch (e) { return { ok: false, msg: 'Không nạp được dữ liệu mẫu.' }; }
    go('tram_dieu_phoi.html');
    return { ok: true };
  }
  function restore() {
    var o = null;
    try { o = JSON.parse(lsGet(BK)); } catch (e) { o = null; }
    if (!o || !o.data) return { ok: false, msg: 'Không đọc được bản cất. Dữ liệu thử vẫn còn nguyên, chưa xóa gì.' };
    freeze(); wipe();
    var failed = 0;
    Object.keys(o.data).forEach(function (k) { try { localStorage.setItem(k, o.data[k]); } catch (e) { failed++; } });
    if (failed) return { ok: false, msg: 'Trả dữ liệu bị lỗi ' + failed + ' mục. Bản cất vẫn còn, hãy thử lại.' };
    try { localStorage.removeItem(BK); } catch (e) {}
    go('tram_dieu_phoi.html');
    return { ok: true };
  }

  /* ---------- giao diện ---------- */
  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var st = document.createElement('style');
    st.textContent =
      '#kd-sbx-pill{position:fixed;left:calc(8px + env(safe-area-inset-left,0px));bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:2147483600;padding:6px 11px;border-radius:999px;border:1.5px solid #F6C76B;background:rgba(40,24,60,.92);color:#FFE9A8;font:700 11px/1.2 system-ui,"Be Vietnam Pro",sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)}' +
      '#kd-sbx-back{position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483640;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,6,24,.6)}' +
      '#kd-sbx-box{width:100%;max-width:340px;border-radius:22px;background:#fff;color:#2c2250;padding:20px 18px;font:500 14px/1.5 system-ui,"Be Vietnam Pro",sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.45)}' +
      '#kd-sbx-box h3{margin:0 0 8px;font-size:18px;font-weight:800}' +
      '#kd-sbx-box p{margin:0 0 10px}' +
      '#kd-sbx-box .err{color:#b91c1c;font-weight:700}' +
      '#kd-sbx-box button{display:block;width:100%;margin-top:8px;padding:12px;border-radius:999px;border:1.5px solid rgba(76,54,136,.35);background:#fff;color:#4c3688;font:700 14px system-ui,"Be Vietnam Pro",sans-serif;cursor:pointer}' +
      '#kd-sbx-box button.main{background:#4c3688;color:#fff;border-color:#4c3688}';
    document.head.appendChild(st);
  }
  function close() { var d = document.getElementById('kd-sbx-back'); if (d && d.parentNode) d.parentNode.removeChild(d); }
  function dialog() {
    css(); close();
    var on = active(), n = 0;
    try { n = (JSON.parse(lsGet(BK)) || {}).n || 0; } catch (e) {}
    var d = document.createElement('div'); d.id = 'kd-sbx-back';
    d.innerHTML = '<div id="kd-sbx-box" role="dialog" aria-modal="true"><h3></h3><p class="m"></p><p class="err" id="kd-sbx-err"></p></div>';
    var box = d.firstChild;
    box.querySelector('h3').textContent = on ? 'Đang thử như người mới' : 'Thử như người chơi mới';
    box.querySelector('.m').textContent = on
      ? 'Dữ liệu thật của anh (' + n + ' mục) đang được cất an toàn. Bấm "Quay về" để trả lại đúng như cũ, dữ liệu thử sẽ bị bỏ.'
      : 'Toàn bộ dữ liệu hiện tại (Coin, đồ, chuỗi ngày, điểm số...) sẽ được cất nguyên vẹn, rồi app trở về như máy mới tinh để anh đi lại hành trình từ đầu. Thử xong bấm nút "Quay về dữ liệu của tôi" ở góc dưới bên trái.';
    function btn(label, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (cls) b.className = cls; b.onclick = fn; box.appendChild(b); }
    function run(fn) { var r = fn(); if (r && !r.ok) box.querySelector('#kd-sbx-err').textContent = r.msg; }
    if (on) {
      btn('Quay về dữ liệu của tôi', 'main', function () { run(restore); });
      btn('Nạp 14 ngày dữ liệu mẫu (xem Quả cầu hiểu bạn)', '', function () { run(seedDemo); });
      btn('Làm lại từ đầu (người mới khác)', '', function () { run(start); });
    } else {
      btn('Bắt đầu thử', 'main', function () { run(start); });
    }
    btn('Đóng', '', close);
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    document.body.appendChild(d);
  }
  function pill() {
    if (!active() || document.getElementById('kd-sbx-pill')) return;
    css();
    var b = document.createElement('button'); b.id = 'kd-sbx-pill'; b.type = 'button'; b.textContent = 'Đang thử người mới · Quay về';
    b.onclick = dialog; document.body.appendChild(b);
  }

  /* ---------- kích hoạt: nút ẩn, chạm 7 lần vào chữ K-DRIVE ở màn đăng nhập (chỉ khi TESTER_MODE = true) ----------
     Trong Trạm điều phối không còn cách kích hoạt. Khi đang thử, nút "Đang thử người mới · Quay về" hiện trên mọi trang. */
  function onLoginPage() { var p = location.pathname; return /(^|\/)(index\.html)?$/.test(p); }
  /* nút ẩn: chạm 7 lần liên tiếp (mỗi lần cách nhau dưới 1,5 giây) vào chữ K-DRIVE thì mở bảng thử */
  function loginLink() {
    if (!TESTER_MODE || !onLoginPage() || window.__kdSbxTap) return;
    var h = document.querySelector('.brand h1'); if (!h) return;
    window.__kdSbxTap = true;
    var n = 0, t = 0;
    h.addEventListener('click', function () {
      var now = Date.now();
      n = (now - t < 1500) ? n + 1 : 1; t = now;
      if (n >= 7) { n = 0; try { dialog(); } catch (err) {} }
    });
  }
  function init() { pill(); loginLink(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.KDSandbox = { open: dialog, active: active, start: start, restore: restore, seed: seedDemo };
})();
