/* K-DRIVE · BẢN WEB. Dùng máy chủ thật, tài khoản thật. Khác app Android ở chỗ: không đọc được cảm biến bước chân, không kết nối đồng hồ, cân hay thiết bị thông minh. */
(function () {
  if (window.KD_WEB) return; window.KD_WEB = true;
  var P = (location.pathname.split('/').pop() || 'index.html');
  function $(i) { return document.getElementById(i); }
  function setT(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  function tune() {
    if (P !== 'gioi_thieu_thiet_bi.html') return;
    /* khóa các nút kết nối thiết bị, chỉ còn nút Tiếp tục (tự ghi số đo) */
    var d = $('dvs'); if (d) { d.style.pointerEvents = 'none'; d.style.opacity = '.7'; d.setAttribute('aria-disabled', 'true'); }
    var c = $('conn'); if (c) c.style.display = 'none';
    var a = $('again'); if (a) a.style.display = 'none';
    var n = $('nodev');
    if (n) {
      n.className = 'btn'; setT(n, 'Tiếp tục'); n.style.display = 'block';
      if (c) { var cs = getComputedStyle(c); n.style.background = cs.backgroundImage !== 'none' ? cs.backgroundImage : cs.backgroundColor; n.style.color = cs.color; n.style.boxShadow = cs.boxShadow; }
    }
    var nl = $('n2'); if (nl && nl.lastElementChild) setT(nl.lastElementChild, 'Bản web: chưa kết nối đồng hồ hay cân. Bạn tự ghi số đo.');
  }
  function boot() { tune(); var n = 0, iv = setInterval(function () { tune(); if (++n > 40) clearInterval(iv); }, 400); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
