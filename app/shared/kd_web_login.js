/* K-DRIVE · BẢN WEB: đăng nhập Google bằng Google Identity Services (nút chính thức của Google).
   Trả về cùng dạng dữ liệu với plugin GoogleAuth của app (email, name, idToken) để luồng đăng nhập cũ chạy nguyên.
   Chỉ nạp ở trang đăng nhập của bản web. Cần https://telepathy.id.vn trong "Nguồn gốc JavaScript được ủy quyền" của client Web. */
(function () {
  if (!window.KD_WEB) return;
  var CID = '159440914562-t22urib5q48l2orf9pg5fla7npqjj6mt.apps.googleusercontent.com';
  var cred = null, ready = false;
  function dec(t) {
    var p = String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    while (p.length % 4) p += '=';
    return JSON.parse(decodeURIComponent(escape(atob(p))));
  }
  var plugin = {
    signIn: function () {
      return new Promise(function (res, rej) {
        if (!cred) { rej(new Error('no_credential')); return; }
        var p = dec(cred);
        res({ email: p.email, name: p.name || p.given_name, givenName: p.given_name, authentication: { idToken: cred }, idToken: cred });
      });
    },
    signOut: function () { try { window.google.accounts.id.disableAutoSelect(); } catch (e) {} return Promise.resolve(); }
  };
  function say(t, c) { try { if (typeof setStatus === 'function') setStatus(t, c || ''); } catch (e) {} }
  function mount() {
    var host = document.getElementById('kdw-g'); if (host) return host;
    var btn = document.getElementById('g-btn'); if (!btn || !btn.parentNode) return null;
    btn.style.display = 'none';
    host = document.createElement('div'); host.id = 'kdw-g';
    host.style.cssText = 'display:flex;justify-content:center;min-height:44px;margin:6px 0';
    btn.parentNode.insertBefore(host, btn.nextSibling);
    return host;
  }
  function init() {
    if (ready || !window.google || !google.accounts || !google.accounts.id) return;
    var host = mount(); if (!host) return;
    ready = true;
    google.accounts.id.initialize({
      client_id: CID, ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true,
      callback: function (r) {
        if (!r || !r.credential) { say('Đăng nhập chưa thành công, bạn thử lại nhé.', 'err'); return; }
        cred = r.credential;
        if (typeof startLogin === 'function') startLogin();
      }
    });
    google.accounts.id.renderButton(host, { type: 'standard', theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: 'vi', width: Math.min(320, Math.max(220, (host.parentNode.clientWidth || 300) - 16)) });
  }
  function load() {
    var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
    s.onload = init; s.onerror = function () { say('Không tải được đăng nhập Google. Kiểm tra mạng rồi tải lại trang.', 'err'); };
    document.head.appendChild(s);
    setTimeout(function () { if (!ready) say('Chưa mở được đăng nhập Google. Kiểm tra mạng rồi tải lại trang.', 'err'); }, 9000);
  }
  window.KDWebLogin = { plugin: plugin };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
