/* K-DRIVE · BẢN WEB. Dùng máy chủ thật, tài khoản thật. Khác app Android ở chỗ: không đọc được cảm biến bước chân, không kết nối đồng hồ, cân hay thiết bị thông minh. */
(function () {
  if (window.KD_WEB) return; window.KD_WEB = true;
  var P = (location.pathname.split('/').pop() || 'index.html');
  function $(i) { return document.getElementById(i); }
  function setT(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  /* Trang thiết bị tự thêm class "hide" (display:none!important) cho nút phụ mỗi lần vẽ lại, và màn này chỉ hiện sau phim giới thiệu (có thể hơn 16 giây).
     Quy tắc có id đè được class .hide, nên nút Tiếp tục luôn hiện, bất kể trang vẽ lúc nào. */
  if (P === 'gioi_thieu_thiet_bi.html') {
    var css = document.createElement('style');
    css.textContent = '#conn,#again{display:none!important}#s2 #nodev{display:block!important}';
    (document.head || document.documentElement).appendChild(css);
  }
  function tune() {
    if (P !== 'gioi_thieu_thiet_bi.html') return;
    /* khóa các nút kết nối thiết bị, chỉ còn nút Tiếp tục (tự ghi số đo) */
    var d = $('dvs'); if (d && !d.getAttribute('aria-disabled')) { d.style.pointerEvents = 'none'; d.style.opacity = '.7'; d.setAttribute('aria-disabled', 'true'); }
    var n = $('nodev');
    if (n) {
      if (!n.classList.contains('btn')) { n.classList.remove('lnk'); n.classList.add('btn'); }
      setT(n, 'Tiếp tục');
      if (!n.getAttribute('data-kdw')) {
        n.setAttribute('data-kdw', '1');
        var c = $('conn');
        if (c) { var cs = getComputedStyle(c); n.style.background = cs.backgroundImage !== 'none' ? cs.backgroundImage : cs.backgroundColor; n.style.color = cs.color; n.style.boxShadow = cs.boxShadow; }
      }
    }
    var nl = $('n2'); if (nl && nl.lastElementChild) setT(nl.lastElementChild, 'Bản web: chưa kết nối đồng hồ hay cân. Bạn tự ghi số đo.');
  }
  /* chạy lại mỗi khi trang đổi bước hoặc đổi class, không dừng sau vài giây */
  var tm = null;
  function sched() { if (tm) return; tm = setTimeout(function () { tm = null; tune(); }, 60); }
  function boot() {
    tune();
    try { new MutationObserver(sched).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] }); } catch (e) { setInterval(tune, 500); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* Chống lưu ảnh và video bằng chạm giữ (hoặc nhấp phải, kéo thả). Chỉ cản thao tác thông thường: không ngăn được chụp màn hình hay người rành kỹ thuật. */
(function () {
  if (window.__kdNoSave) return; window.__kdNoSave = true;
  function media(t) { try { return t && t.closest && t.closest('img,video,picture,canvas'); } catch (e) { return null; } }
  try {
    var st = document.createElement('style');
    st.textContent = 'img,video,picture,canvas{-webkit-user-drag:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
  ['contextmenu', 'dragstart'].forEach(function (n) {
    document.addEventListener(n, function (e) { if (media(e.target)) e.preventDefault(); }, true);
  });
  function vids() {
    var l = document.querySelectorAll('video'), i;
    for (i = 0; i < l.length; i++) { l[i].setAttribute('controlsList', 'nodownload noremoteplayback'); l[i].setAttribute('disablePictureInPicture', ''); }
  }
  function boot() { vids(); try { new MutationObserver(vids).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* Mỗi lúc chỉ một tab chơi được trên bản web: tab mở sau sẽ hỏi "Dùng tab này", tab cũ tự khóa lại. (Đổi trang trong cùng một tab thì không bị hỏi.) */
(function () {
  if (window.__kdTabLock) return; window.__kdTabLock = true;
  try { if (window.top !== window) return; } catch (e) { return; }
  var K = 'kd_tab_owner', me = Math.random().toString(36).slice(2) + Date.now().toString(36), hb = 0, ov = null, ending = false;
  function rd() { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  function wr() { try { localStorage.setItem(K, JSON.stringify({ i: me, t: Date.now() })); } catch (e) {} }
  function other(o) { return !!(o && o.i !== me && Date.now() - o.t < 5000); }
  function stopMedia() { try { var m = document.querySelectorAll('audio,video'), i; for (i = 0; i < m.length; i++) m[i].pause(); } catch (e) {} }
  function show() {
    if (ov) return; stopMedia();
    ov = document.createElement('div');
    ov.setAttribute('role', 'alertdialog');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:#140c34;color:#fff;font-family:"Be Vietnam Pro",system-ui,sans-serif;text-align:center';
    ov.innerHTML = '<div style="font-size:19px;font-weight:800;white-space:nowrap">K-DRIVE đang mở ở tab khác</div>' +
      '<div style="font-size:14px;opacity:.75;white-space:nowrap">Mỗi lúc chỉ chơi được một tab.</div>' +
      '<button type="button" style="margin-top:8px;min-height:48px;padding:0 28px;border:0;border-radius:999px;font:800 16px \'Be Vietnam Pro\',system-ui,sans-serif;color:#2a1700;background:linear-gradient(180deg,#ffd35a,#f5a623);box-shadow:0 6px 0 #a8741a">Dùng tab này</button>';
    ov.querySelector('button').onclick = function () { wr(); location.reload(); };
    (document.body || document.documentElement).appendChild(ov);
  }
  function check() {
    var o = rd();
    if (other(o)) { show(); return; }
    if (ov) return;   /* đã bị khóa thì chờ bấm nút */
    wr();
  }
  function go() {
    hb = setInterval(check, 1500);
    window.addEventListener('storage', function (e) { if (e.key === K) { var o3 = rd(); if (other(o3)) show(); } });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
    window.addEventListener('pagehide', function () { var o4 = rd(); if (o4 && o4.i === me) { try { localStorage.removeItem(K); } catch (e) {} } });
  }
  function start() {
    var o = rd();
    if (other(o)) {
      /* có thể là trang cũ của chính tab này vừa đóng (đổi trang): chờ một nhịp, nếu nó vẫn còn đập thì là tab khác */
      var t0 = o.t, i0 = o.i;
      setTimeout(function () { var o2 = rd(); if (other(o2) && (o2.t !== t0 || o2.i !== i0)) show(); else wr(); go(); }, 2300);
    } else { wr(); go(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
