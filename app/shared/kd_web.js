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
