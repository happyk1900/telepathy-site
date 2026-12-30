/* ===== kd_tcg_net.js: NỐI APP VỚI PHÒNG ĐẤU THẺ BÀI TRÊN MÁY CHỦ =====
   App giữ WebSocket tới máy chủ (thẻ phiên nằm ở app, game không đụng tới) và đưa hai chiều cho game qua postMessage:
     game -> app : {type:'kdtcg:pvp-ready'}            game đã có màn đấu người
                   {type:'kdtcg:send', msg:{c:...}}    lệnh gửi lên phòng (xem tcg/GIAO-THUC.md ở máy chủ)
                   {type:'kdtcg:leave'}                rời phòng
     app -> game : {type:'kdtcg:net', msg:{...}}       mọi tin máy chủ gửi xuống ({t:'s'|'chat'|'err'|'ok'|'bye'})
                   {type:'kdtcg:net', status:'open'|'closed', room:'...'}
   Vào phòng:  KDTcgPvp.start({invite:ID})  (từ lời mời; kd_inbox.js gọi)
               KDTcgPvp.create()            tạo phòng mã 4 số
               KDTcgPvp.join('1234')        vào phòng mã
               KDTcgPvp.menu()              hộp "Đấu bằng mã"
   Khi game chưa có màn đấu người, bảng phòng chỉ cho thấy hai bên đã nối, rồi tự đóng phòng (không để ván chạy không có người chơi). */
(function () {
  'use strict';
  if (window.KDTcgPvp) return;
  var HOST = 'wss://kdrive-server.telepathy-vn.workers.dev';
  var QUICK_FALLBACK = ['Chào bạn!', 'Chơi vui nhé', 'Bài giỏi đấy!', 'Hay quá!', 'Tiếc quá', 'Chờ mình chút', 'Nhanh lên bạn ơi', 'Đấu lại nhé?', 'Cảm ơn bạn'];
  var ERR = {
    need_member: 'Gõ tự do chỉ dành cho hội viên', quick_only: 'Đang đánh chỉ dùng câu có sẵn', chat_banned: 'Bạn đang bị cấm chat',
    rate_limited: 'Gửi hơi nhanh', chat_blocked_words: 'Tin có từ không được gửi', chat_blocked_link: 'Không gửi link được', chat_blocked_contact: 'Không gửi số liên lạc được', chat_blocked_scam: 'Tin này bị chặn để bảo vệ bạn', chat_restricted: 'Tài khoản đang bị hạn chế chat', chat_age_gap: 'Chỉ dùng câu có sẵn với bạn này'
  };
  var R = '', code = '', sock = null, info = null, chat = [], tries = 0, leaving = false, retryT = null, gameReady = false, closeT = null, tt = null;
  var panel = null, dlg = null;

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function okSession() { return !!(window.KDSync && KDSync.api && ls('kdrive_session') === 'active' && ls('kdrive_guest') !== 'true' && ls('kdrive_guest') !== '1'); }
  function frame() { var f = document.querySelector('#kdtcg iframe'); return f && f.contentWindow ? f.contentWindow : null; }
  function target() { return (location.protocol === 'file:' || location.origin === 'null') ? '*' : location.origin; }
  function toGame(o) { var w = frame(); if (!w) return; o.type = 'kdtcg:net'; try { w.postMessage(o, target()); } catch (e) {} }

  /* ---- giao diện ---- */
  function css() {
    if (document.getElementById('kdpvp-css')) return;
    var s = document.createElement('style'); s.id = 'kdpvp-css';
    s.textContent =
      '#kdpvp,#kdpvp-d{font-family:"Be Vietnam Pro",system-ui,sans-serif;color:#fff;box-sizing:border-box}' +
      '#kdpvp{position:fixed;z-index:2147483600;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 10px);width:min(calc(100% - 16px),360px);padding:10px 12px 10px;border-radius:16px;background:rgba(20,15,51,.97);border:1px solid rgba(255,255,255,.2);box-shadow:0 14px 40px rgba(0,0,0,.55)}' +
      '#kdpvp .h{display:flex;align-items:center;gap:8px;margin-bottom:6px}' +
      '#kdpvp .h b{flex:1;font:800 15px/1.2 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#kdpvp .cd{font:800 15px/1 "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:3px;padding:5px 9px;border-radius:9px;background:linear-gradient(120deg,#ff5a36,#ffb02e 52%,#ff3d7f);color:#2b0c00}' +
      '#kdpvp .x{width:28px;height:28px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:700 13px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '#kdpvp .s{display:flex;gap:6px;margin-bottom:6px}' +
      '#kdpvp .p{flex:1;min-width:0;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.07);font:600 12.5px/1.2 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#kdpvp .p i{font-style:normal;margin-right:5px}' +
      '#kdpvp .p.on i{color:#6cf59a}#kdpvp .p.off i{color:#8a84b8}#kdpvp .p.wait{color:#a9a2d6}' +
      '#kdpvp .m{font:500 12.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#d8d2f7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:6px}' +
      '#kdpvp .l{font:500 12px/1.35 "Be Vietnam Pro",system-ui,sans-serif;color:#c9c2ee;max-height:72px;overflow:auto;margin-bottom:6px}' +
      '#kdpvp .l div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#kdpvp .l .me{color:#ffd27a}' +
      '#kdpvp .q{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;-webkit-overflow-scrolling:touch}' +
      '#kdpvp .q button{flex:0 0 auto;padding:6px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:600 12px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
      '#kdpvp .t{display:flex;gap:6px;margin-top:6px}#kdpvp .t input{flex:1;min-width:0;height:34px;padding:0 10px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:500 13px "Be Vietnam Pro",system-ui,sans-serif}' +
      '#kdpvp .t button{height:34px;padding:0 12px;border-radius:10px;border:0;background:linear-gradient(120deg,#ff5a36,#ffb02e 52%,#ff3d7f);color:#2b0c00;font:700 13px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '#kdpvp-d{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483640;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.78)}' +
      '#kdpvp-d .c{width:min(100%,320px);padding:18px 16px 14px;border-radius:18px;background:#140f33;border:1px solid rgba(255,255,255,.18);text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.55)}' +
      '#kdpvp-d h3{margin:0 0 12px;font:800 16px/1.3 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap}' +
      '#kdpvp-d .b{display:block;width:100%;min-height:42px;margin-bottom:10px;border-radius:12px;border:0;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;background:linear-gradient(120deg,#ff5a36,#ffb02e 52%,#ff3d7f);color:#2b0c00}' +
      '#kdpvp-d .b.g{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.25);margin:0}' +
      '#kdpvp-d .r{display:flex;gap:8px;margin-bottom:10px}#kdpvp-d .r input{flex:1;min-width:0;height:42px;padding:0 10px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:800 20px "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:6px;text-align:center}' +
      '#kdpvp-d .r button{width:84px;border-radius:12px;border:0;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;background:linear-gradient(120deg,#ff5a36,#ffb02e 52%,#ff3d7f);color:#2b0c00}' +
      '#kdpvp-t{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 90px);transform:translateX(-50%);z-index:2147483645;max-width:86vw;padding:9px 14px;border-radius:999px;background:rgba(20,14,52,.94);border:1px solid rgba(255,255,255,.25);color:#fff;font:600 13px/1.3 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
    document.head.appendChild(s);
  }
  function toast(t) {
    if (!document.body) return; css();
    var o = document.getElementById('kdpvp-t'); if (o) o.remove();
    var e = document.createElement('div'); e.id = 'kdpvp-t'; e.textContent = t; document.body.appendChild(e);
    clearTimeout(tt); tt = setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 2600);
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function status() {
    if (!info) return leaving ? '' : (tries ? 'Đang nối lại…' : 'Đang vào phòng…');
    var ph = info.ph;
    if (ph === 'wait') return code ? 'Đưa mã này cho bạn để vào phòng' : 'Đợi đối thủ vào phòng';
    if (ph === 'team') return gameReady ? 'Hai bên đã vào. Chọn đội của bạn' : 'Hai bên đã nối phòng thành công';
    if (ph === 'play') return 'Đang đấu';
    if (ph === 'over') return 'Hết ván';
    return '';
  }
  /* mở khung game trước khi vào phòng: không có khung thì không có màn đấu người */
  function openGame() {
    if (frame()) return;
    gameReady = false;
    var go = function () { try { KDTcg.open(true); } catch (e) {} };
    if (window.KDTcg) { go(); return; }
    try { var sc = document.createElement('script'); sc.src = 'shared/kd_tcg.js'; sc.onload = go; document.head.appendChild(sc); } catch (e) {}
  }
  function render() {
    if (!R) return;
    if (gameReady && frame()) { removePanel(); return; }   /* game tự vẽ phòng, chat, đồng hồ */
    css();
    if (!panel) { panel = el('div'); panel.id = 'kdpvp'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Phòng đấu'); document.body.appendChild(panel); }
    var keep = panel.querySelector('input'), val = keep ? keep.value : '', hadFocus = keep && document.activeElement === keep;
    panel.textContent = '';
    var h = el('div', 'h'); h.appendChild(el('b', '', 'Phòng đấu'));
    if (code) h.appendChild(el('span', 'cd', code));
    var x = el('button', 'x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Rời phòng'); x.onclick = function () { leave(); };
    h.appendChild(x); panel.appendChild(h);
    var s = el('div', 's');
    [0, 1].forEach(function (i) {
      var seat = info && info.seats ? info.seats[i] : null, mine = info && info.me === i;
      var p = el('div', 'p ' + (seat ? (seat.on ? 'on' : 'off') : 'wait'));
      if (seat) { p.appendChild(el('i', '', seat.on ? '●' : '○')); p.appendChild(document.createTextNode((seat.name || 'Người chơi') + (mine ? ' (bạn)' : ''))); }
      else p.textContent = 'Đang chờ…';
      s.appendChild(p);
    });
    panel.appendChild(s);
    panel.appendChild(el('div', 'm', status()));
    if (chat.length) {
      var l = el('div', 'l'); chat.slice(-6).forEach(function (c) { var d = el('div', c.from === 0 ? 'me' : '', (c.from === 0 ? 'Bạn: ' : (c.name || 'Bạn ấy') + ': ') + c.text); l.appendChild(d); });
      panel.appendChild(l); l.scrollTop = l.scrollHeight;
    }
    if (info && info.seats && info.seats[1 - info.me]) {
      var q = el('div', 'q'), list = (info && info.quick && info.quick.length) ? info.quick : QUICK_FALLBACK;
      list.forEach(function (t, i) { var b = el('button', '', t); b.type = 'button'; b.onclick = function () { send({ c: 'chat', q: i }); }; q.appendChild(b); });
      panel.appendChild(q);
      if (info && info.free) {
        var t = el('div', 't'), inp = el('input'); inp.type = 'text'; inp.maxLength = 120; inp.placeholder = 'Gõ tin nhắn'; inp.value = val;
        var go = el('button', '', 'Gửi'); go.type = 'button';
        var fire = function () { var v = inp.value.trim(); if (!v) return; send({ c: 'chat', text: v }); inp.value = ''; };
        go.onclick = fire; inp.onkeydown = function (e) { if (e.key === 'Enter') fire(); };
        t.appendChild(inp); t.appendChild(go); panel.appendChild(t);
        if (hadFocus) inp.focus();
      }
    }
  }
  function removePanel() { if (panel && panel.parentNode) panel.parentNode.removeChild(panel); panel = null; }

  /* ---- nhớ phòng đang ở, để lỡ thoát thì vào lại được ---- */
  var K_PHONG = 'kd_tcg_room', GIU_MS = 12 * 60 * 1000, vaoLai = false;
  function nho() { try { if (R) localStorage.setItem(K_PHONG, JSON.stringify({ r: R, c: code, t: Date.now() })); } catch (e) {} }
  function quen() { try { localStorage.removeItem(K_PHONG); } catch (e) {} }
  function phongCu() { try { var o = JSON.parse(localStorage.getItem(K_PHONG) || 'null'); if (o && o.r && Date.now() - o.t < GIU_MS) return o; } catch (e) {} return null; }
  function baoCap() { toGame({ cap: 1, lai: !R && phongCu() ? 1 : 0 }); }
  function resume() { var o = phongCu(); if (!o) { toast('Trận đã kết thúc'); baoCap(); return; } vaoLai = begin(o.r, o.c || ''); }

  /* ---- kết nối ---- */
  function send(o) { try { if (sock && sock.readyState === 1) { sock.send(JSON.stringify(o)); return true; } } catch (e) {} return false; }
  function token() {
    return KDSync.api('POST', '/v1/social/pulse', {}).then(function () { return ls('kd_srv_tok'); }, function () { return ls('kd_srv_tok'); });
  }
  function stop() { leaving = true; clearTimeout(retryT); clearTimeout(closeT); var s = sock; sock = null; if (s) { try { s.close(); } catch (e) {} } }
  function fail(msg, giu) { if (!giu) quen(); stop(); R = ''; code = ''; info = null; removePanel(); toast(msg); toGame({ status: 'closed', room: '' }); baoCap(); }
  function open() {
    clearTimeout(retryT);
    token().then(function (tok) {
      if (leaving || !R) return;
      if (!tok) { fail('Cần đăng nhập để đấu người'); return; }
      var ws, opened = false;
      try { ws = new WebSocket(HOST + '/v1/tcg/ws?room=' + encodeURIComponent(R), ['kd.' + tok]); } catch (e) { fail('Chưa vào được phòng'); return; }
      sock = ws;
      ws.onopen = function () { if (sock !== ws) return; opened = true; tries = 0; send({ c: 'xem' }); toGame({ status: 'open', room: R }); render(); };
      ws.onmessage = function (e) { if (sock !== ws) return; var m; try { m = JSON.parse(e.data); } catch (x) { return; } onMsg(m); };
      ws.onclose = function () {
        if (sock !== ws) return; sock = null;
        if (leaving || !R) return;
        toGame({ status: 'closed', room: R });
        if (!opened && tries >= 2) { fail('Không vào được phòng. Mã sai, hết hạn hoặc phòng đã đầy'); return; }
        if (tries >= 7) { fail('Mất kết nối phòng đấu', true); return; }
        tries++; render(); retryT = setTimeout(open, Math.min(1500 * tries, 6000));
      };
    });
  }
  function onMsg(m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 's') {
      info = m.room || info;
      if (vaoLai && info) { vaoLai = false; if (info.ph === 'wait' && !code) { toast('Trận đã kết thúc'); leave(); return; } }
      if (info) { if (info.ph === 'play' || info.ph === 'team' || (info.ph === 'wait' && code && !info.n)) nho(); else quen(); }
      render();
      if (info && info.ph === 'team' && !gameReady && !closeT) {   /* chưa có màn đấu người trong game: cho thấy đã nối, rồi đóng phòng */
        closeT = setTimeout(function () { closeT = null; if (R && !gameReady) { send({ c: 'leave' }); setTimeout(function () { toast('Màn đấu người sắp mở. Hai máy đã nối được'); finish(); }, 400); } }, 30000);
      }
    } else if (m.t === 'chat') {
      var other = info && info.seats && info.seats[1 - info.me]; chat.push({ from: m.from, text: String(m.text || ''), name: other && other.name }); render();
    } else if (m.t === 'err') {
      var s = ERR[m.err]; if (s) toast(s);
    } else if (m.t === 'bye') {
      toast(m.why === 'replaced' ? 'Phòng đã mở ở máy khác' : 'Phòng đã đóng'); finish(); return;
    }
    toGame({ msg: m });
  }
  function finish(giu) { if (giu !== true) quen(); stop(); R = ''; code = ''; info = null; chat = []; tries = 0; removePanel(); toGame({ status: 'closed', room: '' }); baoCap(); }
  /* đang đánh mà rời thì trận vẫn chạy trên máy chủ: giữ phòng để vào lại */
  function leave() { var giu = !!(info && info.ph === 'play'); send({ c: 'leave' }); setTimeout(function () { finish(giu); }, 120); }
  function begin(room, c) {
    if (!okSession()) { toast('Cần đăng nhập để đấu người'); return false; }
    stop(); leaving = false; R = room; code = c || ''; info = null; chat = []; tries = 0; closeT = null;
    if (!frame()) gameReady = false; closeDlg(); openGame(); render(); open(); return true;
  }

  /* ---- vào phòng ---- */
  function start(o) {
    var id = o && Number(o.invite);
    if (!id || id < 1) { toast('Chưa vào được phòng'); return; }
    begin('inv:' + id, '');
  }
  function create() {
    if (!okSession()) { toast('Cần đăng nhập để đấu người'); return; }
    KDSync.api('POST', '/v1/tcg/room', {}).then(function (r) {
      var j = (r && r.json) || {};
      if (r && r.status === 200 && j.ok && /^\d{4}$/.test(String(j.code))) begin(String(j.code), String(j.code));
      else if (r && r.status === 429) toast('Tạo phòng hơi nhanh, đợi một chút');
      else toast('Chưa tạo được phòng');
    }, function () { toast('Chưa tạo được phòng'); });
  }
  function join(c) {
    c = String(c || '').replace(/\D/g, '');
    if (c.length !== 4) { toast('Mã phòng gồm 4 số'); return; }
    begin(c, '');
  }
  function closeDlg() { if (dlg && dlg.parentNode) dlg.parentNode.removeChild(dlg); dlg = null; }
  function menu() {
    closeDlg(); css();
    dlg = el('div'); dlg.id = 'kdpvp-d'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
    var c = el('div', 'c'); c.appendChild(el('h3', '', 'Đấu bằng mã'));
    var mk = el('button', 'b', 'Tạo phòng'); mk.type = 'button'; mk.onclick = function () { closeDlg(); create(); };
    var row = el('div', 'r'), inp = el('input'); inp.type = 'text'; inp.inputMode = 'numeric'; inp.maxLength = 4; inp.placeholder = '0000'; inp.setAttribute('aria-label', 'Mã phòng 4 số');
    inp.oninput = function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 4); };
    var go = el('button', '', 'Vào'); go.type = 'button'; go.onclick = function () { join(inp.value); };
    inp.onkeydown = function (e) { if (e.key === 'Enter') join(inp.value); };
    row.appendChild(inp); row.appendChild(go);
    var no = el('button', 'b g', 'Đóng'); no.type = 'button'; no.onclick = closeDlg;
    c.appendChild(mk); c.appendChild(row); c.appendChild(no); dlg.appendChild(c); document.body.appendChild(dlg);
    dlg.onclick = function (e) { if (e.target === dlg) closeDlg(); };
  }

  /* ---- cầu nối với game (khung #kdtcg) ---- */
  window.addEventListener('message', function (e) {
    var w = frame(); if (!w || e.source !== w) return;
    var d = e.data; if (!d || typeof d.type !== 'string') return;
    if (d.type === 'kdtcg:pvp-ready') { gameReady = true; baoCap(); clearTimeout(closeT); closeT = null; render(); if (R) { toGame({ status: sock && sock.readyState === 1 ? 'open' : 'closed', room: R }); if (info) toGame({ msg: { t: 's', room: info } }); } }
    else if (d.type === 'kdtcg:send' && d.msg && typeof d.msg === 'object') send(d.msg);
    else if (d.type === 'kdtcg:leave') leave();
    else if (d.type === 'kdtcg:resume') resume();
    else if (d.type === 'kdtcg:create') create();
    else if (d.type === 'kdtcg:join') join(d.code);
  });
  /* điện thoại ngủ rồi mở lại: nối lại ngay */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && R && !leaving && (!sock || sock.readyState > 1)) { tries = 0; open(); }
  });

  window.KDTcgPvp = { resume: resume, busy: function () { return !!(R && gameReady && frame()); }, back: function () { toGame({ back: 1 }); }, start: start, create: create, join: join, menu: menu, leave: leave, state: function () { return { room: R, info: info }; } };
})();
