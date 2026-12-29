/* Dải chữ chạy quảng cáo Đấu Trường thẻ bài, nằm ngay trên thẻ việc ở nửa dưới Trạm. Chạm vào: mở Radar, tự hiện Đấu Trường.
   Tắt cả dải: đặt SHOW = false (hoặc xóa thẻ script trong tram_dieu_phoi.html). */
(function () {
  'use strict';
  if (window.KDArena) return;
  var SHOW = true;
  var TEXT = 'Đấu Trường đã mở tại Radar. Giải đấu thẻ bài toàn vũ trụ sắp diễn ra.';
  function css() {
    if (document.getElementById('kda-css')) return;
    var st = document.createElement('style'); st.id = 'kda-css';
    st.textContent =
      '.kda{position:fixed;z-index:3;left:18px;right:18px;bottom:225px;display:flex;align-items:center;gap:8px;height:30px;margin:0;padding:0 12px 0 8px;border:0;border-radius:999px;box-sizing:border-box;cursor:pointer;overflow:hidden;' +
      'background:linear-gradient(100deg,#2a1450 0%,#4a1d6e 55%,#6b2250 100%);box-shadow:0 0 0 1.5px rgba(255,200,90,.85),0 0 14px 1px rgba(255,150,40,.5),0 3px 8px rgba(30,10,60,.35);color:#fff3cf;-webkit-tap-highlight-color:transparent;font:700 12.5px/1 "Be Vietnam Pro",system-ui,sans-serif;pointer-events:auto}' +
      '.kda:active{transform:scale(.98)}' +
      '.kda-ic{flex:none;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#ff7a2f,#ffb12e);color:#2b0c00;box-shadow:0 0 8px rgba(255,170,50,.8)}' +
      '.kda-ic svg{width:13px;height:13px}' +
      '.kda-win{position:relative;flex:1;min-width:0;height:100%;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}' +
      '.kda-trk{position:absolute;left:0;top:0;height:100%;display:flex;align-items:center;white-space:nowrap;will-change:transform;animation:kdaRun var(--kda-d,16s) linear infinite}' +
      '.kda-trk span{padding-right:44px}.kda-trk span:after{content:"\\2726";margin-left:44px;color:#ffb12e}' +
      '@keyframes kdaRun{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
      'body.night-sleep .kda,.kda.off{display:none}' +
      '@media(prefers-reduced-motion:reduce){.kda-trk{animation:none}}';
    document.head.appendChild(st);
  }
  function go() {
    try { if (window.KDSfx) KDSfx.play('tap'); } catch (e) {}
    try { sessionStorage.setItem('kd_arena_go', '1'); } catch (e) {}
    try { if (window.KDRadarChip && KDRadarChip.open) { KDRadarChip.open(); return; } } catch (e) {}
    location.href = 'radar.html';
  }
  /* Đặt dải ngay trên thẻ việc ở nửa dưới Trạm (Xưởng Đồng Hồ Chrono...): đo thẻ đang hiện rồi đặt dải cách mép trên thẻ 14px. Không ở màn Trạm thì ẩn. */
  function place() {
    var b = document.getElementById('kda'); if (!b) return;
    var hub = document.getElementById('view-hub');
    if (!hub || !hub.classList.contains('active')) { b.classList.add('off'); return; }
    b.classList.remove('off');
    /* Chỉ lấy độ cao (top) từ thẻ đang nằm trong màn hình. Hai bên trái phải đặt cố định: trước đây lấy theo mép thẻ nên dải bị kéo qua lại khi vuốt hoặc bấm nút trái phải của thẻ việc. */
    var top = Infinity, SIDE = 20, w = window.innerWidth;
    try {
      [].slice.call(document.querySelectorAll('#wcar .pc, #wcar .module-card, #wcar .pc-card')).forEach(function (e) {
        var q = e.getBoundingClientRect(); if (q.height < 40 || q.width < 100) return;
        if (q.right <= 0 || q.left >= w) return;
        if (q.top < top) top = q.top;
      });
    } catch (e) {}
    if (top === Infinity) { b.style.bottom = '225px'; b.style.top = 'auto'; return; }
    b.style.left = SIDE + 'px'; b.style.right = SIDE + 'px';
    b.style.top = Math.max(60, Math.round(top - 30 - 14)) + 'px'; b.style.bottom = 'auto';
  }
  function mount() {
    if (!SHOW || document.getElementById('kda')) return true;
    if (!document.getElementById('view-hub') || !document.body) return false;
    css();
    var b = document.createElement('button'); b.type = 'button'; b.id = 'kda'; b.className = 'kda off'; b.setAttribute('aria-label', TEXT + ' Chạm để mở Radar.');
    var item = '<span>' + TEXT + '</span>';
    b.innerHTML = '<i class="kda-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l10 10M20 4L10 14"/><path d="M3 15l4 4M21 15l-4 4M7 19l-3 2M17 19l3 2"/></svg></i>' +
      '<div class="kda-win" aria-hidden="true"><div class="kda-trk">' + item + item + item + item + '</div></div>';
    b.onclick = go;
    document.body.appendChild(b);
    /* tốc độ chạy cố định (khoảng 38 px/giây) theo chiều dài một đoạn chữ */
    try { var t = b.querySelector('.kda-trk'), w = t.scrollWidth / 4; if (w > 0) t.style.setProperty('--kda-d', Math.max(10, Math.round(w * 2 / 38)) + 's'); } catch (e) {}
    place(); setInterval(function () { if (!document.hidden) place(); }, 700); window.addEventListener('resize', place);
    return true;
  }
  function boot() { if (!mount()) setTimeout(boot, 400); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.KDArena = { mount: mount };
})();
