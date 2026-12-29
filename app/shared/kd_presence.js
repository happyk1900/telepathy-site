/* ===== kd_presence.js: HIỆN TRÊN RADAR KHI ĐANG Ở TRẠM + BÁO THÔNG BÁO BẠN BÈ NGAY Ở TRẠM =====
   Chỉ chạy khi: đã đăng nhập thật, người dùng đã đồng ý chia sẻ vị trí cho Radar (kd_radar_loc_ok = 1) VÀ đã đồng ý hiện cả khi ở Trạm (kd_radar_bg_ok = 1).
   Rất ít lệnh gọi: báo vị trí 1 lần khi vào, 10 phút báo lại 1 lần khi app còn mở, báo "đã đi" khi thoát/khóa màn hình.
   Máy chủ tự xóa chấm sau 15 phút nếu không nghe thấy gì (tắt app đột ngột, hết pin, mất mạng).
   Thông báo: hỏi nhẹ (1 lệnh) mỗi 60 giây khi Trạm đang mở, hiện số lời mời và tin chưa đọc trên nút Radar. */
(function () {
  'use strict';
  if (window.KDPresence) return;
  var K_LOC = 'kd_radar_loc_ok', K_BG = 'kd_radar_bg_ok', K_LOOK = 'kd_radar_look';
  var PING_MS = 10 * 60 * 1000, PULSE_MS = 60 * 1000, MIN_GAP = 2 * 60 * 1000;
  var pingT = null, pulseT = null, lastPing = 0, here = false, busy = false;

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function real() {
    try {
      if (window.KD_LOCK) return false;
      var g = ls('kdrive_guest'); if (g === 'true' || g === '1') return false;
      return !!(window.KDSync && KDSync.enabled && KDSync.enabled() && KDSync.api && ls('kdrive_session') === 'active');
    } catch (e) { return false; }
  }
  /* đang ghé thăm một thành phố khác (kd_radar.js, 30 phút): Trạm không báo vị trí thật, để chấm không nhảy về chỗ bạn đang ở */
  function cityOn() { try { var o = JSON.parse(ls('kd_radar_city') || 'null'); return !!(o && o.c && o.until > Date.now()); } catch (e) { return false; } }
  function allowed() { return real() && ls(K_LOC) === '1' && ls(K_BG) === '1' && !cityOn(); }
  function visible() { return !document.visibilityState || document.visibilityState === 'visible'; }
  function mascot() { try { var u = (window.KD && KD.data) || {}; return u.active_mascot || 'pig'; } catch (e) { return 'pig'; } }
  function look() { try { var o = JSON.parse(ls(K_LOOK) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; } }
  function getPos(cb) {
    try {
      if (!navigator.geolocation) { cb(null); return; }
      navigator.geolocation.getCurrentPosition(function (p) { cb({ lat: p.coords.latitude, lng: p.coords.longitude }); }, function () { cb(null); }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 10 * 60 * 1000 });
    } catch (e) { cb(null); }
  }

  /* báo "mình đang ở đây" */
  function ping(force) {
    if (!allowed() || !visible() || busy) return;
    if (!force && Date.now() - lastPing < MIN_GAP) return;
    busy = true;
    getPos(function (pos) {
      if (!pos) { busy = false; return; }
      try {
        KDSync.api('POST', '/v1/radar/ping', { lat: pos.lat, lng: pos.lng, radius_km: 10, mascot: mascot(), look: look() }).then(function (r) {
          busy = false; if (r && r.status === 200) { lastPing = Date.now(); here = true; if (r.json && r.json.radar_code) { try { localStorage.setItem('kd_radar_code', r.json.radar_code); } catch (e) {} } }
        }, function () { busy = false; });
      } catch (e) { busy = false; }
    });
  }
  /* báo "mình đã đi" */
  function leave() {
    if (!here || !real()) return; here = false; lastPing = 0;
    try { KDSync.api('POST', '/v1/radar/leave', {}); } catch (e) {}
  }

  /* số thông báo trên nút Radar ở Trạm */
  function setBadge(n) {
    var c = document.querySelector('.radar-chip'); if (!c) return;
    var b = c.querySelector('.kdp-n');
    if (!n) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('i'); b.className = 'kdp-n'; b.setAttribute('aria-hidden', 'true'); c.appendChild(b); }
    b.textContent = n > 9 ? '9+' : String(n);
    c.setAttribute('aria-label', 'Radar, có ' + n + ' thông báo');
  }
  function pulse() {
    if (window.KDInbox) return;   /* kd_inbox.js lo việc hỏi thông báo và vẽ icon */
    if (!real() || !visible()) return;
    try {
      KDSync.api('POST', '/v1/social/pulse', {}).then(function (r) {
        if (r && r.status === 200 && r.json && typeof r.json.unread === 'number') setBadge((r.json.unread || 0) + (r.json.incoming || 0));
      }, function () {});
    } catch (e) {}
  }

  function css() {
    if (document.getElementById('kdp-css')) return;
    var s = document.createElement('style'); s.id = 'kdp-css';
    s.textContent = '.radar-chip{position:relative}.radar-chip .kdp-n{position:absolute;z-index:5;top:2px;right:4px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:#ff4d6d;color:#fff;border:2px solid #fff;box-shadow:0 2px 8px rgba(20,12,60,.45);font:800 11px/16px "Be Vietnam Pro",system-ui,sans-serif;font-style:normal;text-align:center;pointer-events:none}';
    document.head.appendChild(s);
  }

  function start() {
    css();
    stop();
    if (real()) { pulse(); pulseT = setInterval(pulse, PULSE_MS); }
    if (allowed()) { ping(true); pingT = setInterval(function () { ping(true); }, PING_MS); }
  }
  function stop() { if (pingT) { clearInterval(pingT); pingT = null; } if (pulseT) { clearInterval(pulseT); pulseT = null; } }

  document.addEventListener('visibilitychange', function () {
    if (!visible()) { stop(); } else { start(); }   /* chấm radar ở lại tới 0 giờ, thoát app không xóa */
  });
  window.addEventListener('pagehide', function () { stop(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 600);
  window.KDPresence = { start: start, stop: stop, ping: ping, leave: leave, pulse: pulse };
})();
