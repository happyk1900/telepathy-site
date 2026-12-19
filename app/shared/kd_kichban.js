/* ===== kd_kichban.js: KỊCH BẢN THIẾT BỊ A / B / C / D (một nơi duy nhất quyết định) =====
   Nguyên tắc: các trang không tự đoán "người này có đồng hồ không". Chỉ hỏi KDScenario.
   Dữ liệu gốc vẫn là KDriveCore.getDevices() (watch, scale: true | false), nên không cần đổi dữ liệu cũ.

     A  Đủ đồ        đồng hồ + cân thông minh     mọi chỉ số tự động, nhãn "Máy đo", có xếp hạng và đèn xanh Radar
     B  Chỉ đồng hồ  giấc ngủ, nhịp tim tự động   cân nặng gõ một số mỗi tuần
     C  Chỉ cân      cân nặng tự động             giấc ngủ chọn trạng thái, nhịp tim gõ (hoặc bỏ trống)
     D  Không có gì  (cân cơ)                     giấc ngủ chọn trạng thái, cân nặng gõ mỗi tuần
   Bước chân: luôn tự đồng bộ từ điện thoại; nút tự nhập chỉ là dự phòng khi điện thoại không đếm.
   Cả bốn kịch bản: lên Vô Ngã, tính chuỗi ngày và nhận Coin như nhau. Chỉ A có xếp hạng và đèn xanh Radar.

   Đã khai báo thiết bị thì giữ nguyên trong phiên. Muốn đổi: đăng xuất (KDScenario.logout) rồi đăng nhập lại, trang
   giới thiệu thiết bị hiện lại với lựa chọn lần trước được chọn sẵn. Đăng xuất KHÔNG xóa Coin, chuỗi, nhật ký, đồ.
*/
(function () {
  'use strict';
  var DONE = 'kdrive_intro_done', SESSION = 'kdrive_session', GUEST = 'kdrive_guest';
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }

  var TABLE = {
    A: { id: 'A', name: 'Đủ đồ',          watch: true,  scale: true,  sleep: 'auto',  hr: 'auto',  weight: 'auto',   ranking: true,  greenDot: true  },
    B: { id: 'B', name: 'Chỉ có đồng hồ', watch: true,  scale: false, sleep: 'auto',  hr: 'auto',  weight: 'weekly', ranking: false, greenDot: false },
    C: { id: 'C', name: 'Chỉ có cân',     watch: false, scale: true,  sleep: 'state', hr: 'typed', weight: 'auto',   ranking: false, greenDot: false },
    D: { id: 'D', name: 'Chưa có thiết bị', watch: false, scale: false, sleep: 'state', hr: 'typed', weight: 'weekly', ranking: false, greenDot: false }
  };
  function kindOf(watch, scale) {
    if (watch !== true && watch !== false) return null;
    if (scale !== true && scale !== false) return null;
    return watch ? (scale ? 'A' : 'B') : (scale ? 'C' : 'D');
  }
  function devices() { try { return window.KDriveCore ? window.KDriveCore.getDevices() : { watch: null, scale: null }; } catch (e) { return { watch: null, scale: null }; } }
  function get() { var d = devices(); return kindOf(d.watch, d.scale); }
  function caps(kind) {
    var c = TABLE[kind || get()] || null;
    if (!c) return null;
    var o = {}; for (var k in c) o[k] = c[k];
    o.steps = 'auto'; o.stepsFallback = true;      /* nút nhập tay bước chân chỉ khi điện thoại không đếm */
    return o;
  }
  function loggedIn() { return ls(SESSION) === 'active'; }
  function isGuest() { return ls(GUEST) === '1'; }
  /* Cần qua trang giới thiệu khi: đang đăng nhập, chưa xác nhận lần nào trong phiên này.
     Người dùng cũ (đã có kdrive_devices nhưng chưa từng thấy trang này) cũng đi qua một lần, lựa chọn cũ được chọn sẵn. */
  function needIntro() { return loggedIn() && !isGuest() && ls(DONE) !== '1'; }
  function markDone() { set(DONE, '1'); }
  /* Đổi kịch bản bằng đăng xuất: xóa phiên + xác nhận thiết bị; giữ nguyên mọi dữ liệu và lựa chọn thiết bị cũ (để chọn sẵn lần sau). */
  function logout() { del(SESSION); del(DONE); del('kdrive_guest'); }

  /* Khóa tài khoản theo máy: một máy dùng một tài khoản Google. Lưu dấu băm SHA-256 của email (không lưu email gốc). */
  var BOUND = 'kdrive_bound_acct';
  function djb(s) { var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return 'x' + (h >>> 0).toString(16); }
  function hashEmail(email) {
    var s = String(email || '').trim().toLowerCase();
    try {
      if (window.crypto && crypto.subtle && window.TextEncoder) {
        return crypto.subtle.digest('SHA-256', new TextEncoder().encode('kdrive|' + s)).then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        });
      }
    } catch (e) {}
    return Promise.resolve(djb('kdrive|' + s));
  }
  /* trả về Promise<{ok:true}> hoặc {ok:false, reason:'other_account'} */
  function bindAccount(email) {
    return hashEmail(email).then(function (h) {
      var cur = ls(BOUND);
      if (!cur) { set(BOUND, h); return { ok: true, first: true }; }
      return cur === h ? { ok: true } : { ok: false, reason: 'other_account' };
    });
  }

  /* Màu nhận diện từng chế độ (Radar, nút đổi chế độ). Luôn kèm chữ A, B, C, D để người khó phân biệt màu vẫn đọc được. */
  var LOOK = {
    A: { color: '#34d399', soft: 'rgba(52,211,153,.55)', label: 'Đủ đồ' },
    B: { color: '#4aa3ff', soft: 'rgba(74,163,255,.55)', label: 'Chỉ có đồng hồ' },
    C: { color: '#f6ad3b', soft: 'rgba(246,173,59,.55)', label: 'Chỉ có cân' },
    D: { color: '#a99bd6', soft: 'rgba(169,155,214,.55)', label: 'Chưa có thiết bị' }
  };
  /* Đổi chế độ ngay trong ứng dụng, không đăng xuất, giữ nguyên Coin, chuỗi, nhật ký, đồ. Xóa công tắc "không đeo đồng hồ" của hôm nay. */
  function setMode(kind) {
    var t = TABLE[kind]; if (!t || !window.KDriveCore) return false;
    try { KDriveCore.setDayNoWatch(false); KDriveCore.setDayNoScale(false); KDriveCore.setDevices(t.watch, t.scale); set(DONE, '1'); } catch (e) { return false; }
    return true;
  }

  window.KDScenario = {
    TABLE: TABLE, LOOK: LOOK, setMode: setMode, kindOf: kindOf, get: get, caps: caps,
    needIntro: needIntro, markDone: markDone, logout: logout, loggedIn: loggedIn,
    bindAccount: bindAccount
  };
})();
