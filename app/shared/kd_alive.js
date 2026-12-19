/* K-DRIVE · bạn đồng hành "sống": chạm thì phản ứng, lâu lâu tự quay đầu, lắc đầu, gật đầu, nhún.
   Dùng chung cho avatar ở Trạm (#comp-avatar) và Tủ đồ / Cửa hàng (.kdc-av). Trang Bạn đồng hành có bản riêng (bodyMove). */
(function () {
  'use strict';
  if (window.KDAlive) return;
  var SEL = '#comp-avatar, .kdc-av';
  var P = 'perspective(520px) ';
  function K(kind, w) {
    var h = Math.max(6, Math.round(w * .11)), s = Math.max(4, Math.round(w * .08));
    /* chỉ hai kiểu, rất nhẹ: chạm thì phồng to rồi thu lại; lúc rảnh thì nghiêng trái, nghiêng phải. Không lắc, không đẩy, không nhảy. */
    var T = {
      pulse: [{ transform: 'scale(1)' }, { transform: 'scale(1.06)', offset: .45 }, { transform: 'scale(1)' }],
      sway: [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-2.5deg)', offset: .3 }, { transform: 'rotate(2.5deg)', offset: .7 }, { transform: 'rotate(0deg)' }]
    };
    return T[kind] || T.sway;
  }
  var DUR = { pulse: 900, sway: 3200 };
  function visible(el) { if (!el || !el.isConnected) return false; var r = el.getBoundingClientRect(); return r.width > 20 && r.height > 20 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(el).visibility !== 'hidden'; }
  function blocked() {
    try {
      if (document.hidden) return true;
      if (document.body.classList.contains('stage-on') || document.body.classList.contains('night-sleep')) return true;
      if (window.KDActions && KDActions.active && KDActions.active()) return true;
      if (window.KDClock && KDClock.asleep && KDClock.asleep(new Date())) return true;
    } catch (e) {}
    return false;
  }
  function quiet() {
    try { if (typeof quietNow === 'function') return !!quietNow(); } catch (e) {}
    return false;   /* không còn khung giờ cố định; việc ngủ được chặn riêng bằng asleep() */
  }
  function move(el, kind) {
    if (!el || !el.animate) return;
    var w = el.getBoundingClientRect().width || 80;
    var ch = el.firstElementChild, tg = (ch && ch.tagName.toLowerCase() === 'svg') ? ch : el;   /* chỉ nhân vật động, vòng tròn đứng yên */
    try { if (tg._kdm) tg._kdm.cancel(); } catch (e) {}
    tg.style.transformOrigin = '50% 85%';
    tg._kdm = tg.animate(K(kind, w), { duration: DUR[kind] || 700, easing: 'ease-in-out' });
    el._kdmAt = Date.now();
  }
  var TOUCH = ['pulse'], IDLE = ['sway'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function targets() {
    var list = [].slice.call(document.querySelectorAll(SEL)).filter(visible);
    if (window.bodyMove) list = list.filter(function (e) { return e.id !== 'comp-avatar'; });   /* trang Bạn đồng hành tự lo */
    return list;
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest && ev.target.closest(SEL);
    if (!t || window.bodyMove && t.id === 'comp-avatar') return;
    if (blocked()) return;
    move(t, pick(TOUCH));
  }, true);
  function tick() {
    var wait = 6000 + Math.random() * 7000;
    try {
      if (!blocked() && !quiet()) {
        var l = targets(), e = l[0];
        if (e && Date.now() - (e._kdmAt || 0) > 5000) move(e, pick(IDLE));
      }
    } catch (e) {}
    setTimeout(tick, wait);
  }
  setTimeout(tick, 2500);
  window.KDAlive = { move: move };
})();
