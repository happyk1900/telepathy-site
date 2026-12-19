/* Giờ ngủ: phủ mờ khu thẻ chức năng, giữa là chiếc giường. Giữ 2 giây vào giường = thức thêm 30 phút, tối đa 3 lần mỗi đêm. Không phạt. */
(function () {
  if (window.KDWake) return;
  var HOLD = 2000, el, bt, cap, tm = 0, last = '';
  var K = function () { return window.KDClock; };
  /* nút đánh thức: vòng đếm giữ 2 giây + trăng khuyết (icon loại 1 của app), không còn giường vẽ tay */
  function bedHTML() { return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="kw-ring" cx="50" cy="50" r="46" pathLength="100"/></svg><span class="kw-ic">' + (window.KDIco ? KDIco.html('moon', 54) : '') + '</span>'; }
  function css() {
    var s = document.createElement('style');
    s.textContent = '#kd-wake{position:fixed;z-index:40;display:none;box-sizing:border-box;border-radius:22px;background:linear-gradient(165deg,rgba(255,244,214,.88),rgba(255,214,236,.84) 55%,rgba(214,206,255,.86));-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1.5px solid rgba(255,255,255,.85);box-shadow:0 10px 30px rgba(150,70,170,.3);align-items:center;justify-content:center;flex-direction:column;gap:6px;text-align:center;color:#4a2478;font-family:inherit}' +
      '#kd-wake.on{display:flex}#kd-wake .kw-b{position:relative;width:96px;height:96px;padding:0;border:0;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,214,150,.55) 72%);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}' +
      '#kd-wake .kw-b svg{width:100%;height:100%;display:block;overflow:visible}#kd-wake .kw-ring{fill:none;stroke:#ff8f0a;stroke-width:3;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100;transform:rotate(-90deg);transform-origin:50% 50%;opacity:.95}' +
      '#kd-wake .kw-b.hold .kw-ring{stroke-dashoffset:0;transition:stroke-dashoffset ' + HOLD + 'ms linear}#kd-wake .kw-b.hold{transform:scale(.96)}' +
      '#kd-wake.full .kw-b{opacity:.45;pointer-events:none}#kd-wake .kw-c{font-size:12px;line-height:1.4;color:#7a52a6;text-wrap:balance;padding:0 14px}#kd-wake .kw-c b{display:block;color:#4a2478;font-size:13px}' +
      '#kd-wake.nudge .kw-b{animation:kwN .5s ease}@keyframes kwN{30%{transform:scale(1.08)}60%{transform:scale(.97)}}';
    s.textContent += '#kd-wake{background:#140c32!important;border:1px solid rgba(190,170,255,.4)!important;box-shadow:0 10px 30px rgba(8,4,28,.55)!important}' +
      '#kd-wake .kw-b{background:rgba(255,255,255,.07)!important;border:1px solid rgba(255,255,255,.18)!important}#kd-wake .kw-b>svg{position:absolute;inset:0}#kd-wake .kw-ic{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}#kd-wake .kw-ic svg{width:54px;height:54px}' +
      '#kd-wake .kw-ring{stroke:#ffc93c!important}#kd-wake .kw-c{color:#cfc6ee!important;font-size:12.5px!important}#kd-wake .kw-c b{color:#fff!important;font-size:14.5px!important;margin-bottom:2px}';
    /* bảng đánh thức là một khung ảnh: rồng và sao ngủ trên trăng. Cả khung là nút giữ 2 giây, thanh sáng chạy dưới đáy khi giữ. */
    s.textContent += '#kd-wake{padding:0!important;overflow:hidden;background:#140c32 url(assets/ui2/wake_sleep.webp) center 46%/cover no-repeat!important}' +
      '#kd-wake::after{content:"";position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(180deg,rgba(12,8,40,0),rgba(12,8,40,.82));pointer-events:none}' +
      '#kd-wake .kw-b{position:absolute!important;inset:0;width:100%!important;height:100%!important;border:0!important;border-radius:22px!important;background:transparent!important}' +
      '#kd-wake .kw-b>svg,#kd-wake .kw-ic{display:none!important}' +
      '#kd-wake .kw-b::after{content:"";position:absolute;left:0;bottom:0;height:4px;width:0;background:#ffc93c;border-radius:0 2px 2px 0}' +
      '#kd-wake .kw-b.hold::after{width:100%;transition:width ' + HOLD + 'ms linear}' +
      '#kd-wake .kw-c{position:absolute;left:0;right:0;bottom:14px;z-index:2;pointer-events:none;text-align:center}' +
      '#kd-wake{border:1px solid #ffd45a!important;box-shadow:0 0 9px rgba(255,205,70,.6),0 0 2px rgba(255,225,130,.9),0 10px 30px rgba(8,4,28,.55)!important}' +
      '#kd-wake.full .kw-b{opacity:1!important}';
    document.head.appendChild(s);
  }
  function build() {
    if (el) return; css();
    el = document.createElement('div'); el.id = 'kd-wake'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Bạn đồng hành đang ngủ');
    el.innerHTML = '<button type="button" class="kw-b" aria-label="Giữ 2 giây để đánh thức">' + bedHTML() + '</button><div class="kw-c"></div>';
    document.body.appendChild(el); bt = el.querySelector('.kw-b'); cap = el.querySelector('.kw-c');
    function clr() { clearTimeout(tm); tm = 0; bt.classList.remove('hold'); }
    function go() {
      if (tm || el.classList.contains('full')) return; bt.classList.add('hold');
      tm = setTimeout(function () { clr(); var n = 0; try { n = K().wake(); } catch (e) {} try { navigator.vibrate && navigator.vibrate(30); } catch (e) {} paint(); if (n) { try { window.dispatchEvent(new Event('kd-wake')); } catch (e) {} } }, HOLD);
    }
    bt.addEventListener('pointerdown', go);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (v) { bt.addEventListener(v, clr); });
    bt.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    bt.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) go(); });
    bt.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') clr(); });
    window.addEventListener('resize', place); window.addEventListener('scroll', place, true);
  }
  function place() {
    if (!el) return; var w = document.getElementById('wcar'), hub = document.getElementById('view-hub');
    if (!w || (hub && !hub.classList.contains('active'))) { el.style.display = 'none'; return; }
    var r;
    if (w.offsetParent) r = w.getBoundingClientRect();   /* thẻ chức năng đang hiện: phủ lên nó */
    else { var W = window.innerWidth, H = window.innerHeight, ww = Math.min(W - 24, 340); r = { left: (W - ww) / 2, top: H - 300, width: ww, height: 170 }; }   /* người mới chưa có thẻ (chưa chọn việc): đặt chiếc giường ở dưới để vẫn đánh thức được */
    /* phủ luôn cả biển Baby Boo nằm ngay trên thẻ */
    try { var qc = document.getElementById('quest-chip'); if (qc && qc.offsetParent) { var qr = qc.getBoundingClientRect(); if (qr.height > 0 && qr.top < r.top && qr.bottom > r.top - 80) { var nt = qr.top - 6; r = { left: r.left, top: nt, width: r.width, height: r.top + r.height - nt }; } } } catch (e) {}
    el.style.display = '';
    el.style.left = r.left + 'px'; el.style.top = r.top + 'px'; el.style.width = r.width + 'px'; el.style.height = r.height + 'px';
  }
  function paint() {
    if (window.KD_VISIT || window.self !== window.top) { if (el) el.classList.remove('on'); return; }   /* khung xem trước Trạm: không có bảng đánh thức riêng */
    var k = K(); if (!k || !document.getElementById('wcar')) { if (el) el.classList.remove('on'); return; } build();
    var night = k.isNight(new Date()), left = k.awakeLeft(), rest = Math.max(0, k.wakeMax - k.wakeCount()), st = !night || left > 0 ? 'off' : (rest > 0 ? 'sleep' : 'full');
    el.classList.toggle('on', st !== 'off'); el.classList.toggle('full', st === 'full');
    if (st === 'off') { last = ''; return; }
    var sig = st + '|' + rest; if (sig !== last) { last = sig; cap.innerHTML = st === 'sleep' ? '<b>Giữ 2 giây để đánh thức</b>Thức thêm 30 phút' : '<b>Bạn ấy đang ngủ say</b>Hẹn bạn buổi sáng'; }
    place();
  }
  window.KDWake = { paint: paint, nudge: function () { if (!el) return; el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); } };
  function boot() { paint(); setInterval(paint, 1000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* Chữ Z khi ngủ: nhân vật to nhất (có sẵn), alien (phi thuyền #mg-btn) nhỏ hơn, vệ tinh sao (#ins-chip) nhỏ nhất. Theo giờ ngủ của người chơi (KDClock.asleep). */
(function () {
  if (window.__kdZzz) return; window.__kdZzz = 1;
  var S = [['mg-btn', 'kz-a', [9, 11, 13]], ['ins-chip', 'kz-p', [7, 8, 10]]];
  function css() {
    if (document.getElementById('kz-css')) return;
    var s = document.createElement('style'); s.id = 'kz-css';
    s.textContent = '.kz{position:absolute;right:2px;top:0;width:26px;height:34px;pointer-events:none;z-index:5}.kz i{position:absolute;left:0;bottom:0;font:800 9px/1 "Be Vietnam Pro",sans-serif;font-style:normal;color:#cfc4ff;opacity:0;text-shadow:0 0 6px rgba(160,140,255,.8);animation:zzzUp 3.6s ease-in infinite}.kz i:nth-child(2){animation-delay:1.2s}.kz i:nth-child(3){animation-delay:2.4s}' +
      '.kz-p{right:-2px;top:-4px;width:20px;height:26px}@media (prefers-reduced-motion:reduce){.kz i{animation:none;opacity:.8}.kz i:nth-child(2){left:6px;bottom:8px}.kz i:nth-child(3){left:13px;bottom:17px}}';
    document.head.appendChild(s);
  }
  function asleep() { try { return !!(window.KDClock && KDClock.asleep()); } catch (e) { return false; } }
  function tick() {
    var sl = asleep();
    S.forEach(function (d) {
      var h = document.getElementById(d[0]); if (!h) return; var z = h.querySelector(':scope > .kz');
      if (!sl) { if (z) z.remove(); return; }
      if (z) return; css();
      if (getComputedStyle(h).position === 'static') h.style.position = 'relative';
      z = document.createElement('span'); z.className = 'kz ' + d[1]; z.setAttribute('aria-hidden', 'true');
      z.innerHTML = '<i style="font-size:' + d[2][0] + 'px">z</i><i style="font-size:' + d[2][1] + 'px">Z</i><i style="font-size:' + d[2][2] + 'px">z</i>';
      h.appendChild(z);
    });
  }
  setInterval(tick, 4000); window.addEventListener('kd-wake', tick); document.addEventListener('DOMContentLoaded', function () { setTimeout(tick, 600); });
})();
