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
