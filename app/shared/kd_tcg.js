/* ===== kd_tcg.js: MỞ ĐẤU TRƯỜNG THẺ BÀI TRONG APP =====
   Game ở tcg/index.html, chạy hoàn toàn trong máy. App mở nó trong khung phủ cả màn hình,
   rồi gửi gói {type:'kdrive', day, steps, sleep, voNga, music} khi game báo 'kdtcg:ready'.
   Chỉ gửi đủ/chưa, KHÔNG gửi số bước hay số giờ ngủ. Tiến độ game ở localStorage 'kdtcg1';
   nút "Xóa tất cả" của app dùng localStorage.clear() nên xóa luôn khóa này.
   Nút Back của máy: đóng khung, không thoát app. */
(function () {
  'use strict';
  if (window.KDTcg) return;
  var SRC = 'tcg/index.html';
  var SLEEP_OK_H = 6;   /* ngủ đủ giấc = từ 6 giờ trở lên (app chưa có mốc riêng). Nhập tay "6 đến 7 giờ" trở lên cũng tính. */
  var wrap = null, fr = null, xb = null, tmr = null, last = '', pushed = false, cur = null, curT = null;

  function today() { var d = new Date(), p = function (n) { return ('0' + n).slice(-2); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function flags() {
    var f = { steps: false, sleep: false, voNga: false, music: false };
    try {
      var c = window.KDriveCore;
      if (c) {
        var live = c.getLiveMetrics(), goal = c.stepGoal();
        f.steps = goal > 0 && live.steps >= goal;
        f.sleep = live.sleep >= SLEEP_OK_H;
        var dk = c.dayKey();
        f.voNga = c.getMushinLog().some(function (e) { return e && e.d === dk; });
      }
    } catch (e) {}
    try { f.music = !!(window.KDMusic && KDMusic.isOn && KDMusic.isOn()); } catch (e) {}
    return { type: 'kdrive', day: today(), steps: f.steps, sleep: f.sleep, voNga: f.voNga, music: f.music };
  }
  function target() { return (location.protocol === 'file:' || location.origin === 'null') ? '*' : location.origin; }
  function send() {
    if (!fr || !fr.contentWindow) return;
    var p = flags(); last = JSON.stringify(p);
    try { fr.contentWindow.postMessage(p, target()); } catch (e) {}
  }
  /* thanh giờ, pin ở trên và thanh điều hướng ở dưới cao bao nhiêu: khung con không tự đo được nên app đo giúp */
  function vien() {
    if (!fr || !fr.contentWindow) return;
    var p = document.createElement('div');
    p.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)';
    document.body.appendChild(p); var c = getComputedStyle(p), sa = { t: parseFloat(c.paddingTop) || 0, b: parseFloat(c.paddingBottom) || 0 }; p.remove();
    try { fr.contentWindow.postMessage({ type: 'kdtcg:net', sa: sa }, target()); } catch (e) {}
  }
  function onMsg(e) {
    if (!fr || e.source !== fr.contentWindow) return;
    if (e.data && e.data.type === 'kdtcg:ready') { send(); vien(); }
    if (e.data && e.data.type === 'kdtcg:man' && e.data.at !== 'home') tanMan();   /* đã tới phòng/bàn đấu: kéo màn che */
    if (e.data && e.data.type === 'kdtcg:man' && xb) xb.style.display = e.data.at === 'home' ? 'flex' : 'none';   /* nút thoát chỉ hiện ở sảnh, không đè lên bàn đấu */
    if (e.data && e.data.type === 'kdtcg:exit') close();
  }
  /* màn che lúc vào phòng đấu: game dựng sảnh trước rồi mới nhảy vào phòng, che đi cho khỏi thấy cảnh lướt qua */
  function tanMan() { clearTimeout(curT); curT = null; if (cur) { var c = cur; cur = null; c.style.opacity = '0'; setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 260); } }
  function hide() {
    tanMan();
    window.removeEventListener('message', onMsg); window.removeEventListener('resize', vien);
    window.removeEventListener('popstate', onPop);
    if (tmr) { clearInterval(tmr); tmr = null; }
    if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
    wrap = fr = xb = null; pushed = false;
  }
  function inRoom() { return !!(window.KDTcgPvp && KDTcgPvp.busy && KDTcgPvp.busy()); }
  /* đang ở phòng đấu: Back hỏi game trước, không đóng ngang */
  function onPop() { if (!wrap) return; if (inRoom()) { try { history.pushState({ kdtcg: 1 }, ''); } catch (e) {} KDTcgPvp.back(); return; } hide(); }
  function close() {
    if (!wrap) return;
    if (inRoom()) { KDTcgPvp.back(); return; }
    var h = pushed && history.state && history.state.kdtcg;
    hide();
    if (h) { try { history.back(); } catch (e) {} }
  }
  function open(cho) {
    if (wrap) return true;
    try {
      wrap = document.createElement('div');
      wrap.id = 'kdtcg';
      wrap.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:#05060f';
      fr = document.createElement('iframe');
      fr.src = SRC; fr.setAttribute('allow', 'autoplay'); fr.title = 'Đấu Trường';
      fr.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;border:0;background:#05060f';
      var x = document.createElement('button');
      x.type = 'button'; x.setAttribute('aria-label', 'Thoát Đấu Trường');
      x.style.cssText = 'position:absolute;z-index:2;top:calc(env(safe-area-inset-top,0px) + 6px);left:max(6px,env(safe-area-inset-left,0px));width:34px;height:34px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(8,8,22,.6);display:flex;align-items:center;justify-content:center;cursor:pointer';
      x.innerHTML = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
      x.onclick = close;
      xb = x;
      if (!window.KDTcgPvp) { try { var sc = document.createElement('script'); sc.src = 'shared/kd_tcg_net.js'; document.head.appendChild(sc); } catch (e) {} }   /* nút "Đấu với bạn" nằm trong sảnh game */
      wrap.appendChild(fr); wrap.appendChild(x);
      if (cho === true) {
        cur = document.createElement('div');
        cur.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;z-index:3;background:#05060f;display:flex;align-items:center;justify-content:center;color:#fff;font:600 16px/1.2 system-ui,sans-serif;white-space:nowrap;transition:opacity .25s';
        cur.textContent = 'Đang vào phòng đấu…';
        wrap.appendChild(cur);
        curT = setTimeout(tanMan, 9000);
      }
      document.body.appendChild(wrap);
      window.addEventListener('message', onMsg); window.addEventListener('resize', vien);
      try { history.pushState({ kdtcg: 1 }, ''); pushed = true; window.addEventListener('popstate', onPop); } catch (e) {}
      tmr = setInterval(function () { if (JSON.stringify(flags()) !== last) send(); }, 15000);
      return true;
    } catch (e) { try { hide(); } catch (e2) {} return false; }
  }
  window.KDTcg = { open: open, close: close, flags: flags };
})();
