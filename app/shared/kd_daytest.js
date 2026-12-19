/* ===== kd_daytest.js: công cụ ẨN để anh thử "nhiều ngày" (nhân bản một ngày hoàn chỉnh ra các ngày trước, có biến động nhỏ).
   Mở: nút "Chuyển ngày" ở cột nút test bên trái (hoặc chạm nhanh 5 lần vào góc trên bên trái). Mọi ngày tạo ra mang cờ _test, xóa sạch bằng một nút.
   TRƯỚC KHI PHÁT HÀNH: đặt KD_DAYTEST = false hoặc bỏ thẻ script này khỏi tram_dieu_phoi.html. ===== */
(function () {
  var KD_DAYTEST = false;   /* ĐÃ TẮT: không còn nút Chuyển ngày và không còn chạm 5 lần góc trái */
  if (!KD_DAYTEST || document.getElementById('kd-dt')) return;
  function K() { return window.KDriveCore; }
  function rr(i, s) { var x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); }
  function jit(v, pct, i, s) { return v * (1 + (rr(i, s) - 0.5) * 2 * pct); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function clone(n) {
    var Kc = K(), base = Kc.buildDayEntry(new Date().toDateString()), keep = Kc.getHistory().filter(function (e) { return !e._test; }), have = {}, out = [], i;
    keep.forEach(function (e) { have[e.date] = 1; });
    for (i = n; i >= 1; i--) {
      var d = new Date(); d.setDate(d.getDate() - i); var ds = d.toDateString(); if (have[ds]) continue;
      var e = JSON.parse(JSON.stringify(base)); e.date = ds; e._test = 1;
      var p = e.phys || (e.phys = {});
      if (p.hr && p.hr.val > 0 && !p.hr.est) p.hr.val = Math.round(jit(p.hr.val, 0.04, i, 1));
      if (p.steps && p.steps.val > 0) p.steps.val = Math.round(jit(p.steps.val, 0.18, i, 2));
      if (p.sleep && p.sleep.val > 0) p.sleep.val = r1(Math.max(4, Math.min(9.5, jit(p.sleep.val, 0.1, i, 3))));
      if (p.weight && p.weight.val > 0) p.weight.val = r1(p.weight.val + ((i % 3) - 1) * 0.2);
      if (p.water && p.water.val > 0) p.water.val = Math.round(jit(p.water.val, 0.1, i, 4));
      if (e.score) e.score = Math.round(jit(e.score, 0.08, i, 5) * 10) / 10;
      ['quick', 'train'].forEach(function (g) { var b = e.brain && e.brain[g]; if (b) Object.keys(b).forEach(function (k) { if (b[k] > 0) b[k] = Math.round(jit(b[k], 0.12, i, 6 + k.length)); }); });
      if (e.checkin && e.checkin.sleepB != null) { e.checkin.sleepB = Math.max(1, Math.min(5, e.checkin.sleepB + (i % 4 === 0 ? -1 : 0))); }
      if (e.care) {
        if (e.care.water) e.care.water = Math.max(1, Math.round(jit(e.care.water, 0.2, i, 7)));
        if (e.care.cups) e.care.cups = Math.max(1, Math.round(jit(e.care.cups, 0.2, i, 7)));
        if (i % 4 === 0 && e.care.meals) e.care.meals.toi = 'skip';
      }
      if (e.daily && e.daily.st && i % 3 === 0) { var ks = Object.keys(e.daily.st); if (ks.length) e.daily.st[ks[i % ks.length]] = 'todo'; }
      out.push(e);
    }
    var all = keep.concat(out).sort(function (a, b) { return Date.parse(a.date) - Date.parse(b.date); });
    localStorage.setItem('kdrive_history', JSON.stringify(all));
    localStorage.removeItem('kd_ai_ready_seen');
    if (all.length) localStorage.setItem('kdrive_learn_from', String(Date.parse(all[0].date)));
    try { Kc.runEmpatheticAIAnalysis(); Kc.recalculateScore(); } catch (e) {}
    return out.length;
  }
  function clear() {
    var Kc = K(), keep = Kc.getHistory().filter(function (e) { return !e._test; });
    localStorage.setItem('kdrive_history', JSON.stringify(keep)); localStorage.removeItem('kd_ai_ready_seen');
    try { Kc.runEmpatheticAIAnalysis(); } catch (e) {}
  }
  function report() {
    var Kc = K(), t = Kc.getTargets(), h = Kc.getHistory(), s = [];
    s.push('Số ngày đã ghi: ' + h.length + ' (ngày thử: ' + h.filter(function (e) { return e._test; }).length + ')');
    s.push('Ngày có số liệu (AI đếm): ' + Kc.learnDays() + '/' + Kc.LEARN_DAYS + (Kc.inLearning() ? ' (còn đang làm quen)' : ' (đã đủ)'));
    s.push('Mục tiêu AI: ' + t.steps + ' bước, ' + Math.round(t.hr) + ' bpm, ngủ ' + t.sleep + ' giờ, cân ' + t.weight + ' kg');
    try { var rv = Kc.aiReview(); if (rv) s.push('AI nhận xét: ' + rv.tip + ' | ' + rv.lines.join(' ') + ' | ' + rv.next); } catch (e) {}
    try { var ins = KDInsight.compute(); s.push('Nhận xét: ' + (ins.list.length ? ins.list.map(function (x) { return x.title; }).join('; ') : 'chưa có')); } catch (e) {}
    try { var a = JSON.parse(localStorage.getItem('kdrive_daily_ai') || '{}'); s.push('Gợi ý từ AI: ' + (a.on ? 'đang bật' : 'tắt') + (a.note ? '. ' + a.note : '')); } catch (e) {}
    return s.join('\n');
  }
  function mk() {
    var z = document.createElement('div'); z.id = 'kd-dt';
    z.style.cssText = 'position:fixed;left:0;top:0;width:44px;height:44px;z-index:2147483000;background:transparent';
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:8px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:2147483001;width:min(300px,86vw);background:#111;color:#fff;border:1px solid #666;border-radius:12px;padding:10px;font:600 12.5px/1.4 "Be Vietnam Pro",system-ui;display:none';
    var btn = function (a, t) { return '<button data-a="' + a + '" style="display:block;width:100%;margin:0 0 6px;padding:9px;border-radius:9px;border:1px solid #888;background:#222;color:#fff;font:700 12.5px system-ui;text-align:left">' + t + '</button>'; };
    box.innerHTML = '<div style="margin:0 0 8px;color:#FFE08A">Thử nhiều ngày (ẩn)</div>' + btn('c7', 'Nhân bản hôm nay ra 7 ngày trước') + btn('c14', 'Nhân bản hôm nay ra 14 ngày trước') + btn('rp', 'Xem AI đang học gì') + btn('hint', 'Cho hiện lại thông báo ngày thứ 8') + btn('clr', 'Xóa hết ngày thử') + btn('x', 'Đóng') + '<pre id="kd-dt-o" style="white-space:pre-wrap;margin:6px 0 0;color:#9fe;font:500 12px/1.4 system-ui"></pre>';
    document.body.appendChild(z); document.body.appendChild(box);
    var vb = document.createElement('button'); vb.textContent = 'Chuyển ngày';   /* cùng cột với các nút Reset test, Mở 9 bạn, Nhật ký */
    vb.style.cssText = 'position:fixed;left:8px;top:340px;z-index:99998;font:700 11px sans-serif;padding:6px 10px;border-radius:10px;border:0;background:#8a3d2a;color:#fff;opacity:.85';
    vb.onclick = function () { box.style.display = box.style.display === 'none' ? 'block' : 'none'; };
    document.body.appendChild(vb);
    /* Gom vào hộp nút test (#kd-testbox) để ẩn/hiện cùng các nút Reset test, Mở 9 bạn... Mặc định ẩn nên chụp ảnh không bị dính. */
    (function put(n){ var bx = document.getElementById('kd-testbox'); if (bx) { vb.style.pointerEvents = 'auto'; vb.style.opacity = '.9'; bx.appendChild(vb); } else if (n < 20) setTimeout(function () { put(n + 1); }, 250); })(0);
    var taps = [];
    z.addEventListener('click', function () { var n = Date.now(); taps.push(n); taps = taps.filter(function (x) { return n - x < 2500; }); if (taps.length >= 5) { taps = []; box.style.display = box.style.display === 'none' ? 'block' : 'none'; } });
    box.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'), o = box.querySelector('#kd-dt-o'); if (!a) return;
      try {
        if (a === 'x') box.style.display = 'none';
        else if (a === 'c7' || a === 'c14') { var n = clone(a === 'c7' ? 7 : 14); o.textContent = 'Đã tạo ' + n + ' ngày thử.\n' + report() + '\n(Tải lại trang để các màn cập nhật.)'; }
        else if (a === 'clr') { clear(); o.textContent = 'Đã xóa ngày thử.\n' + report(); }
        else if (a === 'rp') o.textContent = report();
        else if (a === 'hint') { localStorage.removeItem('kd_ai_ready_seen'); o.textContent = 'Đã reset. Thông báo sẽ hiện sau vài giây nếu đủ 7 ngày.'; }
      } catch (er) { o.textContent = 'Lỗi: ' + er.message; }
    });
  }
  if (document.body) mk(); else document.addEventListener('DOMContentLoaded', mk);
})();
