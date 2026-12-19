/* K-DRIVE · Báo thành tựu ở Trạm điều phối bằng bảng hologram (KDConfirm kiểu "Khởi tạo thành công!").
   Mọi trang đẩy thành tựu vào hàng đợi bằng kdAchPush (kdrive_core.js); Trạm lấy ra hiện từng bảng một, mỗi thành tựu đúng một lần.
   Không hiện khi đang ngủ, khi đang có bảng khác, hay khi người mới chưa xong phần giới thiệu.
   Việc cấp vảy, danh hiệu, thần long chạy trong trang Báo cáo; Trạm mở một khung ẩn của trang đó để chúng được cấp dù người chơi không mở Báo cáo.
   Cần nạp sau: kdrive_core.js, kd_confirm.js. */
(function () {
  'use strict';
  var busy = false, timer = 0;
  function q() { try { return JSON.parse(localStorage.getItem('kd_ach_q') || '[]'); } catch (e) { return []; } }
  function setQ(a) { try { localStorage.setItem('kd_ach_q', JSON.stringify(a)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function blocked() {
    try { if (!localStorage.getItem('kdrive_intro_done')) return true; } catch (e) {}
    try { if (window.KDClock && KDClock.asleep(new Date())) return true; } catch (e) {}
    try { var su = localStorage.getItem('kd_setup_step'); if (su && su !== 'done') return true; } catch (e) {}   /* người mới đang trong luồng khởi tạo: chưa báo */
    if (document.hidden) return true;
    if (document.querySelector('.kdcf-ov.on')) return true;
    return false;
  }
  /* Trạm đang bận (màn mừng Vô Ngã, phim Radar, hộp khác, chưa ở màn chính): chưa nạp lại, chưa hiện bảng */
  var BUSY = '#sh-ov, #fd, #kdrf, .pastel-modal.active, .kdcf-ov.on, .kdp-ov.on, .kdc-ov.on, .kdr.on, .gp-ov.on, #mg-ov:not([hidden])';
  /* sau màn mừng Vô Ngã hoặc phim Radar: nghỉ 70 giây, không hiện bảng nhỏ nào và không nạp lại Trạm, để người chơi tự bấm Radar xem */
  var flowAt = 0;
  ['kd:radarchip', 'kd-mushin-reveal', 'kd-ht-open'].forEach(function (n) { window.addEventListener(n, function () { flowAt = Date.now(); }); });
  function idle() {
    try {
      if (blocked()) return false;
      if (flowAt && Date.now() - flowAt < 70000) return false;
      if (window.__kdMushinHold) return false;
      if (localStorage.getItem('kd_radar_pending') === '1') return false;
      var hub = document.getElementById('view-hub');
      if (!hub || !hub.classList.contains('active') || document.body.classList.contains('stage-on')) return false;
      if (document.querySelector(BUSY)) return false;
    } catch (e) {}
    return true;
  }
  var busyAt = 0;
  function next() {
    if (busy && Date.now() - busyAt > 4000 && !document.querySelector('.kdcf-ov.on')) busy = false;   /* bảng bị bảng khác đè mất: thả khóa, thành tựu còn trong hàng đợi nên sẽ hiện lại */
    if (busy || !window.KDConfirm || !idle()) return;
    var a = q(); if (!a.length) return;
    var x = a[0]; busy = true; busyAt = Date.now();
    var ids = a.slice(0, 6).map(function (y) { return y.id; });
    if (a.length > 1) {   /* nhiều thành tựu cùng chờ: gộp một bảng, khỏi nháy hết bảng này đến bảng khác */
      x = { id: x.id, t: 'Thành tựu mới', b: a.slice(0, 6).map(function (y) { return y.t; }).join(' · '), a: x.a };
    } else ids = [x.id];
    var done = function () { setQ(q().filter(function (y) { return ids.indexOf(y.id) < 0; })); busy = false; setTimeout(next, 4000); };
    try {
      KDConfirm.info({ title: x.t, body: '<p>' + esc(x.b) + '</p>', ok: 'Tuyệt vời', art: x.a === 'spark' ? 'spark' : 'core', onOk: done, onCancel: done });
    } catch (e) { busy = false; }
  }
  function start() { if (timer) return; timer = setInterval(next, 3000); setTimeout(next, 4500); document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(next, 600); }); }

  function sig() {
    var k = '';
    try { var d = new Date(); k += d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); } catch (e) {}
    try { k += '|' + ((window.KDriveCore && KDriveCore.mushinStats && KDriveCore.mushinStats().total) || 0); } catch (e) {}
    try { k += '|' + ((window.KD && KD.data && KD.data.owned_mascots || []).length); } catch (e) {}
    try { var el = (window.KD && KD.data && KD.data.earn_log) || {}; k += '|' + Object.keys(el).length + '|' + ((window.KD && KD.data && KD.data.earned_today) || 0); } catch (e) {}   /* làm việc xong thì có thể sáng thêm vảy */
    return k;
  }
  /* chỉ nạp lại Trạm khi không có màn nào đang chạy; bận thì thử lại mỗi 3 giây (tối đa 5 phút) */
  var lastTap = -99999;
  document.addEventListener('pointerdown', function () { lastTap = performance.now(); }, true);
  function reloadWhenIdle(n) {
    if (idle() && performance.now() - lastTap > 12000) {   /* vừa chạm xong thì chưa nạp lại: tránh cắt ngang lệnh người chơi vừa bấm (ví dụ "Vào phòng") */ try { sessionStorage.setItem('kd_ach_resig', '1'); } catch (e) {} location.reload(); return; }
    if (n < 100) setTimeout(function () { reloadWhenIdle(n + 1); }, 3000); else location.reload();
  }

  /* khung ẩn chạy việc cấp thành tựu của trang Báo cáo; có thay đổi thì nạp lại Trạm một lần để dữ liệu mới nhất */
  function syncFrame() {
    try {
      if (localStorage.getItem('kdrive_session') !== 'active') return;
      var t = Date.now(), last = +sessionStorage.getItem('kd_ach_sync') || 0, sg = sig();
      /* chữ ký = ngày + số ngày Vô Ngã + số bạn + việc đã làm hôm nay: không đổi thì không cần tải trang Báo cáo; đổi thì kiểm lại, nhưng không quá 1 lần mỗi 2 phút */
      if (sg === localStorage.getItem('kd_ach_sig') || t - last < 120000) return;
      sessionStorage.setItem('kd_ach_sync', String(t)); try { localStorage.setItem('kd_ach_sig', sg); } catch (x) {}
      var f = document.createElement('iframe'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
      f.style.cssText = 'position:fixed;left:-9999px;top:0;width:360px;height:640px;border:0;opacity:0;pointer-events:none';
      f.src = 'Test nhanh/bao_cao_tong_hop.html?embed=1&sync=1';
      window.addEventListener('message', function (e) {
        if (!e.data || !e.data.kdSyncDone || e.source !== f.contentWindow) return;
        setTimeout(function () { try { f.remove(); } catch (x) {} }, 200);
        if (e.data.changed) {
          var n = +sessionStorage.getItem('kd_ach_rl') || 0;
          sessionStorage.setItem('kd_ach_resig', '1');
          window.__kdFrozen = true;   /* khóa ghi: Trạm còn giữ dữ liệu cũ trong bộ nhớ, không được ghi đè phần vừa cấp trong khung ẩn; nạp lại là hết khóa */
          if (n < 2) { sessionStorage.setItem('kd_ach_rl', String(n + 1)); reloadWhenIdle(0); }
        } else sessionStorage.setItem('kd_ach_rl', '0');
      });
      document.body.appendChild(f);
      setTimeout(function () { try { f.remove(); } catch (x) {} }, 20000);
    } catch (e) {}
  }
  window.KDAchieve = { next: next, sync: syncFrame, queue: q, sig: sig, idle: idle };
  window.addEventListener('load', function () {
    start();
    setTimeout(function () {
      try { if (sessionStorage.getItem('kd_ach_resig') === '1') { sessionStorage.removeItem('kd_ach_resig'); localStorage.setItem('kd_ach_sig', sig()); } } catch (e) {}   /* vừa nạp lại sau khi cấp: ghi chữ ký mới, khỏi kiểm lần nữa */
      syncFrame();
    }, 3500);
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(syncFrame, 1500); });
})();
