/* K-DRIVE · Hộp đếm ngược (Vận động, Thở sâu): đồng hồ đếm ngược DUY NHẤT trong app.
   Đọc việc đang đếm từ kdrive_daily.t = {id, end, w, st, m} (do KDDaily.startTimer ghi). Gắn ở mọi màn hình chính của app (Trạm, Tủ đồ, Radar, Nhật ký, Cửa hàng...):
   hiện nửa trên màn hình, dưới hàng nút trên cùng, người chơi đi đâu cũng thấy. Chạm vào hộp = mở "Việc hôm nay". Hết giờ: tự tính xong việc, hộp hiện "Xong" rồi tắt.
   Nằm trên Tủ đồ và các màn phủ (z-index 9600) nhưng tự ẩn khi có bảng cần quyết định. Nhân vật đang ngủ (0h-5h) thì ẩn. Chỉ có 1 hộp, 1 vòng lặp 1 giây và chỉ chạy khi đang đếm. */
(function () {
  'use strict';
  if (window.KDCdBox) return;
  var K = 'kdrive_daily', box = null, iv = 0, doneT = 0, shown = '';
  var ICON = {
    move: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#7ff5ea" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="14.5" cy="4.5" r="2"/><path d="M12 8.5l-3 3.2 3 2.3-1.2 5.5M9 11.7L6 12.5M12 8.5l3.5 2.5 3 .5M12 14l3.2 2 .8 3.5"/></svg>',
    breath: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#7ff5ea" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h10a3 3 0 1 0-3-3"/><path d="M3 14h15a3 3 0 1 1-3 3"/><path d="M3 19h6"/></svg>',
    ok: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#7ff5ea" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  var NAME = { move: 'Vận động', breath: 'Thở sâu' };
  var C = 2 * Math.PI * 21;
  var CSS = '#kdcd{position:fixed;left:50%;top:max(66px,calc(env(safe-area-inset-top,0px) + 62px));transform:translateX(-50%);width:calc(100% - 24px);max-width:460px;z-index:9600;box-sizing:border-box;border-radius:20px;padding:10px 14px 10px 10px;display:flex;align-items:center;gap:12px;font-family:"Be Vietnam Pro",system-ui,sans-serif;color:#d9fffb;background:linear-gradient(180deg,rgba(14,46,66,.88),rgba(10,32,52,.92));border:1.5px solid rgba(120,240,230,.6);box-shadow:0 0 0 1px rgba(10,40,60,.6),0 0 18px rgba(80,230,220,.38),0 10px 24px rgba(0,0,20,.45),inset 0 0 22px rgba(80,230,220,.12);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;animation:kdcdIn .35s ease-out}' +
    '@keyframes kdcdIn{from{opacity:0;transform:translateX(-50%) translateY(-10px)}to{opacity:1;transform:translateX(-50%)}}' +
    '#kdcd[hidden]{display:none}body:has(.pastel-modal.active,.kdcf-ov.on,.kdp-ov.on,.kdg.on) #kdcd{display:none}' +   /* có bảng cần quyết định (Việc hôm nay, hỏi xác nhận, Phân tích, chỉ dẫn) thì hộp nhường chỗ */
    
    '#kdcd .sc{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(150,255,245,.05) 0 1px,transparent 1px 4px);pointer-events:none}' +
    '#kdcd .tp{position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,transparent,rgba(127,245,234,.9),transparent)}' +
    '#kdcd .ic{position:relative;width:52px;height:52px;flex:none}#kdcd .ic svg.r{position:absolute;inset:0;transform:rotate(-90deg)}#kdcd .ic .g{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}' +
    '#kdcd .ar{stroke:#7ff5ea;filter:drop-shadow(0 0 4px #4de8dc);transition:stroke-dashoffset .9s linear}' +
    '#kdcd .tx{position:relative;flex:1;min-width:0}#kdcd .tt{font-size:12px;font-weight:800;letter-spacing:1.4px;color:#7ff5ea;text-transform:uppercase;line-height:1.2;white-space:nowrap}#kdcd .sb{font-size:12px;font-weight:600;color:#a9e8e4;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;gap:5px}#kdcd .sb svg{flex:none}#kdcd .sb.nt{color:#ffe9a6}' +
    '#kdcd .tm{position:relative;font-size:34px;font-weight:800;letter-spacing:1px;color:#fff;font-variant-numeric:tabular-nums;text-shadow:0 0 12px rgba(127,245,234,.7);line-height:1;white-space:nowrap}' +
    '#kdcd .ch{position:relative;flex:none}' +
    '#kdcd .c1,#kdcd .c2{position:absolute;width:9px;height:9px;opacity:.8;pointer-events:none}#kdcd .c1{left:5px;top:5px;border-left:2px solid #7ff5ea;border-top:2px solid #7ff5ea;border-radius:5px 0 0 0}#kdcd .c2{right:5px;bottom:5px;border-right:2px solid #7ff5ea;border-bottom:2px solid #7ff5ea;border-radius:0 0 5px 0}' +
    '#kdcd.fin{border-color:rgba(160,255,200,.85)}#kdcd.fin .tm{font-size:26px}' +
    '@media (max-width:340px){#kdcd .tm{font-size:28px}}' +
    '@media (prefers-reduced-motion:reduce){#kdcd{animation:none}#kdcd .ar{transition:none}}';

  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function read() { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  function asleep() { try { if (window.KDClock && KDClock.asleep) return !!KDClock.asleep(); } catch (e) {} return new Date().getHours() < 5; }
  function fmt(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); s = s % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function css() { if (document.getElementById('kdcd-css')) return; var s = document.createElement('style'); s.id = 'kdcd-css'; s.textContent = CSS; document.head.appendChild(s); }

  function build() {
    css(); box = document.createElement('div'); box.id = 'kdcd'; box.setAttribute('role', 'timer'); box.hidden = true;
    box.innerHTML = '<div class="sc"></div><div class="tp"></div><i class="c1"></i><i class="c2"></i>' +
      '<div class="ic"><svg class="r" width="52" height="52" viewBox="0 0 52 52"><circle cx="26" cy="26" r="21" fill="rgba(8,30,48,.8)" stroke="rgba(127,245,234,.22)" stroke-width="3.5"/><circle class="ar" cx="26" cy="26" r="21" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="0"/></svg><div class="g"></div></div>' +
      '<div class="tx"><div class="tt"></div><div class="sb">Còn lại</div></div><div class="tm">00:00</div>' +
      '<svg class="ch" width="12" height="18" viewBox="0 0 12 18" fill="none" stroke="#7ff5ea" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l6 6-6 6"/></svg>';
    box.addEventListener('click', open);
    (document.body || document.documentElement).appendChild(box);
  }
  function open(ev) {
    try { if (ev) ev.stopPropagation(); } catch (e) {}
    try { if (typeof window.openTasksPopup === 'function' && document.getElementById('modal-tasks')) { window.openTasksPopup(); return; } } catch (e) {}
    location.href = (/\/Test nhanh\//i.test(decodeURIComponent(location.pathname)) ? '../' : '') + 'tram_dieu_phoi.html?tasks=1';
  }
  function hide() { if (box) box.hidden = true; shown = ''; clearInterval(iv); iv = 0; }

  /* hết giờ: tính xong việc (dùng KDDaily nếu có, không thì ghi thẳng cùng khuôn) rồi báo cho các màn hình khác */
  function finish(t) {
    try {
      if (window.KDDaily && KDDaily.list) KDDaily.list();
      else { var s = read(); if (s && s.d === today() && s.t && s.t.end <= Date.now()) { if (s.done.indexOf(s.t.id) < 0) s.done.push(s.t.id); s.dm = s.dm || {}; s.dm[s.t.id] = s.t.w || 'm'; s.t = null; localStorage.setItem(K, JSON.stringify(s)); } }
    } catch (e) {}
    try { window.dispatchEvent(new Event('kd-daily')); } catch (e) {}
    if (!box) return;
    box.classList.add('fin'); box.hidden = false;
    box.querySelector('.tt').textContent = NAME[t.id] || 'Việc';
    box.querySelector('.sb').textContent = 'Đã xong';
    box.querySelector('.tm').textContent = 'Xong';
    box.querySelector('.g').innerHTML = ICON.ok;
    box.querySelector('.ar').style.strokeDashoffset = '0';
    clearInterval(iv); iv = 0; clearTimeout(doneT); doneT = setTimeout(function () { box.classList.remove('fin'); hide(); }, 3500);
  }

  /* Đẩy đồng hồ ra WIDGET màn hình chính (plugin native KDWidget.setTimer). end tính bằng mili giây, rỗng/0 = tắt. Chỉ gửi khi đổi, máy chưa có hàm thì bỏ qua. */
  /* Mở cửa tự do, giờ nào cũng làm được; chỉ 23h đến 5h, cố định, không theo giờ ngủ hay ca nào thì đổi dòng nhỏ thành cảnh báo an toàn kèm dấu chấm than */
  var WARN = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M12 3.2 22 20.5H2z" fill="#ffc42e" stroke="#e39a00" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 9.5v5" stroke="#5a3a00" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.2" fill="#5a3a00"/></svg>';
  function subTx() { var h = new Date().getHours(); return (h >= 23 || h < 5) ? 'Chú ý an toàn' : 'Còn lại'; }
  var wSig = '';
  function wpush(t) {
    try {
      var P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.KDWidget; if (!P || !P.setTimer) return;
      var sig = t ? t.id + '|' + t.end + '|' + subTx() : '0'; if (sig === wSig) return; wSig = sig;
      P.setTimer(t ? { id: t.id, label: NAME[t.id] || 'Việc', sub: subTx(), end: String(t.end), total: String(t.m > 0 ? t.m : (t.st > 0 ? t.end - t.st : 0)) } : { id: '', label: '', sub: '', end: '0', total: '0' });
    } catch (e) {}
  }
  function tick() {
    if (document.hidden) { clearInterval(iv); iv = 0; return; }
    var s = read(), t = s && s.t;
    if (!t || !t.id || !(t.end > 0) || s.d !== today() || t.end <= Date.now()) wpush(null); else wpush(t);
    if (!t || !t.id || !(t.end > 0) || s.d !== today()) {   /* đồng hồ của ngày hôm qua: bỏ */ if (!(box && box.classList.contains('fin'))) hide(); return; }
    var left = t.end - Date.now();
    if (left <= 0) { if (box && box.classList.contains('fin')) return; finish(t); return; }
    if (!box) build();
    clearTimeout(doneT); doneT = 0; box.classList.remove('fin');
    if (shown !== t.id) { shown = t.id; box.querySelector('.tt').textContent = NAME[t.id] || 'Việc'; box.querySelector('.sb').setAttribute('data-s', ''); box.querySelector('.g').innerHTML = ICON[t.id] || ICON.move; box.setAttribute('aria-label', (NAME[t.id] || 'Việc') + ', còn lại'); }
    var total = t.m > 0 ? t.m : (t.st > 0 ? t.end - t.st : Math.max(left, Math.ceil(left / 60000) * 60000)), f = Math.max(0, Math.min(1, left / total));
    var sbx = subTx(), sbe = box.querySelector('.sb'); if (sbe.getAttribute('data-s') !== sbx) { sbe.setAttribute('data-s', sbx); if (sbx === 'Còn lại') { sbe.className = 'sb'; sbe.textContent = sbx; } else { sbe.className = 'sb nt'; sbe.innerHTML = WARN + '<span>' + sbx + '</span>'; } }
    box.hidden = false; box.querySelector('.tm').textContent = fmt(left); box.querySelector('.ar').style.strokeDashoffset = (C * (1 - f)).toFixed(1);
    if (!iv) iv = setInterval(tick, 1000);
  }
  function kick() { setTimeout(tick, 30); }
  window.KDCdBox = { refresh: tick };
  ['kd-timer', 'kd-daily', 'kd-level', 'storage', 'focus', 'pageshow'].forEach(function (n) { window.addEventListener(n, kick); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) kick(); else { clearInterval(iv); iv = 0; } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
})();
