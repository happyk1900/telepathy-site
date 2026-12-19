/* ===== kd_mini.js: hiệu ứng Tiệm Tạp Hóa Mini quanh bạn đồng hành (Trạm điều phối, trang Bạn đồng hành, ...) =====
   Đọc món đang dùng (equipped.mini) và món đã sở hữu từ dữ liệu người dùng, gắn lớp hiệu ứng lên avatar #comp-avatar.
   Cần nạp sau shared/kd_radar_items.js (nơi có CSS và danh sách món). Tự cập nhật khi quay lại từ cửa hàng. */
(function () {
  var ID = 'kdm-host', last = '';
  function cls() {
    try {
      var u = JSON.parse(localStorage.getItem('kdrive_user_data') || '{}') || {}, id = (u.equipped || {}).mini, RI = window.KD_RADAR_ITEMS;
      if (!id || !RI || (u.owned_items || []).indexOf(id) < 0) return '';
      var it = RI.find(id); return it && it.cls ? it.cls : '';
    } catch (e) { return ''; }
  }
  /* khung avatar (Hào quang Avatar mua ở cửa hàng) vẽ thành một vòng phủ lên avatar để dùng được ở mọi nơi, không đụng viền chủ đề của bạn đồng hành */
  function fcls() {
    try {
      var u = JSON.parse(localStorage.getItem('kdrive_user_data') || '{}') || {}, id = (u.equipped || {}).frame, RI = window.KD_RADAR_ITEMS;
      if (!id || !RI || (u.owned_items || []).indexOf(id) < 0) return '';
      var it = RI.find(id); return it && it.cls ? it.cls : '';
    } catch (e) { return ''; }
  }
  /* hiệu ứng nhân vật (equipped.fx): một lớp lớn bao cả bạn đồng hành, đặt sau món nhỏ */
  function fxcls() {
    try {
      var u = JSON.parse(localStorage.getItem('kdrive_user_data') || '{}') || {}, id = (u.equipped || {}).fx, RI = window.KD_RADAR_ITEMS;
      if (!id || !RI || !RI.fxHtml || (u.owned_items || []).indexOf(id) < 0) return '';
      return id;
    } catch (e) { return ''; }
  }
  var lastFx = '';
  function syncFx(av) {
    var id = fxcls(), h = document.getElementById('kdx-host');
    if (!av || !av.parentElement || !id) { if (h) h.remove(); lastFx = ''; return; }
    var w = av.offsetWidth, ht = av.offsetHeight; if (!w || !ht) return;
    css();
    if (!h || lastFx !== id) {
      if (h) h.remove();
      h = document.createElement('span'); h.id = 'kdx-host'; h.className = 'kdm-host'; h.setAttribute('aria-hidden', 'true'); h.style.width = '46px'; h.style.height = '46px';
      h.innerHTML = window.KD_RADAR_ITEMS.fxHtml(id);
      av.parentElement.appendChild(h); lastFx = id;
    }
    var k = Math.max(0.6, Math.min(4, Math.min(w, ht) / 46));
    h.style.left = (av.offsetLeft + w / 2 - 23) + 'px'; h.style.top = (av.offsetTop + ht / 2 - 23) + 'px'; h.style.transform = 'scale(' + k.toFixed(2) + ')';
  }
  function syncFrame(av) {
    var f = fcls(), r = document.getElementById('kdm-frame');
    if (av) av.classList.toggle('kdm-hasf', !!f);   /* có khung vảy: thân nhân vật và hiệu ứng gắn trên cơ thể (tia sét...) nằm TRÊN khung, không bị khung đè; bỏ quầng phát sáng ngoài để khung không bị mờ */
    if (!av || !av.parentElement || !f) { if (r) r.remove(); return; }
    var w = av.offsetWidth, ht = av.offsetHeight; if (!w || !ht) return;
    css();
    if (!r) { r = document.createElement('span'); r.id = 'kdm-frame'; r.setAttribute('aria-hidden', 'true'); av.parentElement.appendChild(r); }
    r.className = 'kdm-ring ' + f;
    r.style.left = (av.offsetLeft - 3) + 'px'; r.style.top = (av.offsetTop - 3) + 'px'; r.style.width = (w + 6) + 'px'; r.style.height = (ht + 6) + 'px';
  }
  function css() {
    if (document.getElementById('kdm-css')) return;
    var s = document.createElement('style'); s.id = 'kdm-css';
    s.textContent = '.kdm-ring{position:absolute;box-sizing:border-box;border:3px solid transparent;border-radius:50%;pointer-events:none;z-index:1}.comp-avatar.kdm-hasf{z-index:2;box-shadow:none!important}.comp-avatar.kdm-hasf>svg.kd-ct{box-shadow:inset 0 0 0 var(--rw,2px) var(--cr),inset 0 0 calc(var(--rw,2px)*3) rgba(255,255,255,.45)}.kdm-host{position:absolute;width:62px;height:62px;pointer-events:none;z-index:3;transform-origin:50% 50%}.kdm-host .kdr-mini{inset:0}';
    (document.head || document.documentElement).appendChild(s);
  }
  function sync() {
    var av = document.getElementById('comp-avatar'), c = cls(), h = document.getElementById(ID);
    syncFrame(av); syncFx(av);
    if (!av || !av.parentElement || !c) { if (h) h.remove(); last = ''; return; }
    var w = av.offsetWidth, ht = av.offsetHeight; if (!w || !ht) return;
    css();
    if (!h || last !== c) {
      if (h) h.remove();
      h = document.createElement('span'); h.id = ID; h.className = 'kdm-host'; h.setAttribute('aria-hidden', 'true');
      h.innerHTML = '<i class="kdr-mini ' + c + '"><b></b><b></b><b></b></i>';
      av.parentElement.appendChild(h); last = c;
    }
    var k = Math.max(0.6, Math.min(4, Math.min(w, ht) / 46));
    h.style.left = (av.offsetLeft + w / 2 - 31) + 'px'; h.style.top = (av.offsetTop + ht / 2 - 31) + 'px'; h.style.transform = 'scale(' + k.toFixed(2) + ')';
  }
  window.KDMini = { sync: sync };
  function go() { sync(); setTimeout(sync, 600); setTimeout(sync, 2000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  ['focus', 'resize', 'storage', 'pageshow', 'orientationchange'].forEach(function (e) { window.addEventListener(e, sync); });
  document.addEventListener('visibilitychange', sync);
  setInterval(sync, 3000);
})();
