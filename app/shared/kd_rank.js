/* ===== kd_rank.js: hạng và nhận xét các bài tập / việc nhà do máy chủ chấm =====
   Máy chơi và đo số (ms, lần/giây, điểm), gửi một lần lên máy chủ, nhận lại tên hạng và lời nhận xét.
   Mốc hạng KHÔNG nằm trong mã này. Cần có mạng và đã đăng nhập; chưa có thì hiện "đang chờ kết nối" và tự thử lại. */
(function () {
  'use strict';
  if (window.KDRank) return;
  var C = {}, waitTok = 0;
  function key(f, a, b, c) { return f + '|' + a + '|' + (b == null ? 0 : b) + '|' + (c == null ? 0 : c); }
  function get(f, a, b, c) { return C[key(f, a, b, c)] || null; }
  function missing(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) { var q = list[i]; if (!C[key(q[0], q[1], q[2], q[3])]) out.push(q); }
    return out;
  }
  function ask(list) {
    if (!(window.KDSync && KDSync.api)) return Promise.resolve(false);
    var body = { q: list.map(function (q) { return { f: q[0], a: q[1], b: q[2] == null ? 0 : q[2], c: q[3] == null ? 0 : q[3] }; }) };
    return KDSync.api('POST', '/v1/game/rank', body).then(function (r) {
      if (!(r && r.status === 200 && r.json && r.json.ok && Array.isArray(r.json.r))) return false;
      for (var i = 0; i < list.length; i++) { var v = r.json.r[i]; if (v) C[key(list[i][0], list[i][1], list[i][2], list[i][3])] = v; }
      return missing(list).length === 0;
    }, function () { return false; });
  }
  function css() {
    if (document.getElementById('kdrk-css')) return;
    var s = document.createElement('style'); s.id = 'kdrk-css';
    s.textContent = '#kdrk{position:fixed;left:50%;bottom:16%;transform:translateX(-50%);z-index:2147483000;max-width:84vw;background:rgba(10,14,28,.9);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:12px 16px;font:600 14px/1.45 "Be Vietnam Pro",system-ui,sans-serif;text-align:center;text-wrap:balance;box-shadow:0 8px 28px rgba(0,0,0,.45)}'
      + '#kdrk .b{display:flex;gap:8px;justify-content:center;margin-top:10px}#kdrk button{font:700 13px "Be Vietnam Pro",system-ui,sans-serif;color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);border-radius:12px;padding:8px 14px}';
    (document.head || document.documentElement).appendChild(s);
  }
  function hideBox() { var e = document.getElementById('kdrk'); if (e) e.remove(); }
  function showBox(withButtons, retry) {
    if (!document.body) return;
    css(); var e = document.getElementById('kdrk');
    if (!e) { e = document.createElement('div'); e.id = 'kdrk'; document.body.appendChild(e); }
    var st = withButtons ? '1' : '0'; if (e.getAttribute('data-b') === st) return; e.setAttribute('data-b', st);
    e.innerHTML = '<div>Đang chờ kết nối để chấm hạng</div>' + (withButtons ? '<div class="b"><button id="kdrk-r">Thử lại</button><button id="kdrk-b">Về góc phòng</button></div>' : '');
    if (withButtons) {
      document.getElementById('kdrk-r').onclick = retry;
      document.getElementById('kdrk-b').onclick = function () { location.href = 'tap_luyen.html'; };
    }
  }
  /* gate: có đủ hạng trong máy thì chạy tiếp ngay; chưa có thì hỏi máy chủ, không được thì chờ và thử lại */
  function gate(list, go) {
    list = list.map(function (q) { return [q[0], Number(q[1]) || 0, Number(q[2]) || 0, Number(q[3]) || 0]; });
    var tok = ++waitTok, t0 = Date.now(), done = false;
    function finish() { if (done || tok !== waitTok) return; done = true; hideBox(); go(); }
    function step() {
      if (done || tok !== waitTok) return;
      var need = missing(list);
      if (!need.length) { finish(); return; }
      ask(need).then(function (ok) {
        if (done || tok !== waitTok) return;
        if (ok) { finish(); return; }
        showBox(Date.now() - t0 > 12000, function () { t0 = Date.now(); showBox(false); step(); });
        setTimeout(step, 2500);
      });
    }
    step();
  }
  window.KDRank = {
    get: get, gate: gate,
    name: function (f, a, b, c) { var v = get(f, a, b, c); return (v && v.n) || '—'; },
    text: function (f, a, b, c) { var v = get(f, a, b, c); return (v && v.t) || ''; }
  };
})();
