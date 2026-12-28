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
  var wrap = null, fr = null, tmr = null, last = '', pushed = false;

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
  function onMsg(e) {
    if (!fr || e.source !== fr.contentWindow) return;
    if (e.data && e.data.type === 'kdtcg:ready') send();
  }
  function hide() {
    window.removeEventListener('message', onMsg);
    window.removeEventListener('popstate', onPop);
    if (tmr) { clearInterval(tmr); tmr = null; }
    if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
    wrap = fr = null; pushed = false;
  }
  function onPop() { if (wrap) hide(); }
  function close() {
    if (!wrap) return;
    var h = pushed && history.state && history.state.kdtcg;
    hide();
    if (h) { try { history.back(); } catch (e) {} }
  }
  function open() {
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
      var m = document.createElement('button');
      m.type = 'button'; m.setAttribute('aria-label', 'Đấu bằng mã phòng'); m.textContent = 'Đấu mã';
      m.style.cssText = 'position:absolute;z-index:2;top:calc(env(safe-area-inset-top,0px) + 6px);right:max(6px,env(safe-area-inset-right,0px));height:34px;padding:0 12px;border-radius:17px;border:1px solid rgba(255,255,255,.35);background:rgba(8,8,22,.6);color:#fff;font:700 13px/1 system-ui,sans-serif;white-space:nowrap;cursor:pointer';
      m.onclick = function () {
        var go = function () { try { KDTcgPvp.menu(); } catch (e) {} };
        if (window.KDTcgPvp) { go(); return; }
        try { var sc = document.createElement('script'); sc.src = 'shared/kd_tcg_net.js'; sc.onload = go; document.head.appendChild(sc); } catch (e) {}
      };
      wrap.appendChild(fr); wrap.appendChild(x); wrap.appendChild(m);
      document.body.appendChild(wrap);
      window.addEventListener('message', onMsg);
      try { history.pushState({ kdtcg: 1 }, ''); pushed = true; window.addEventListener('popstate', onPop); } catch (e) {}
      tmr = setInterval(function () { if (JSON.stringify(flags()) !== last) send(); }, 15000);
      return true;
    } catch (e) { try { hide(); } catch (e2) {} return false; }
  }
  window.KDTcg = { open: open, close: close, flags: flags };
})();
