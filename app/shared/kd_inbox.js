/* ===== kd_inbox.js: ICON THƯ VÀ LỜI MỜI ĐẤU BÀI Ở MỌI TRANG =====
   Hai icon nhỏ sát mép phải, ngay dưới nút Radar: bức thư (lời mời kết bạn + tin chưa đọc) và thẻ bài (lời mời đấu TCG).
   Chỉ hiện khi có việc, kèm số nhỏ. Đây là chỗ DUY NHẤT hỏi máy chủ /v1/social/pulse (kd_presence.js không hỏi nữa).
   Nhịp hỏi: 30 giây (app đang mở); 8 giây ở trang Radar; 5 giây khi mình vừa gửi lời mời. Trang không có KDSync chỉ hiện số đã lưu.
   Lời mời đấu chỉ gửi được cho bạn bè, sống 90 giây. Nhận lời xong thì vào phòng đấu trên máy chủ (shared/kd_tcg_net.js). */
(function () {
  'use strict';
  if (window.KDInbox) return;
  var K_STATE = 'kd_inbox_state', K_TOP = 'kdi_top';
  var SLOW = 30000, RADAR = 8000, FAST = 5000;
  var st = { unread: 0, incoming: 0, duel: 0, t: 0 }, root = null, bMail = null, bDuel = null, timer = null, mine = null, dlg = null, tt = null, placeQ = 0, wKey = '';

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function real() {
    try {
      if (window.KD_LOCK) return false;
      var g = ls('kdrive_guest'); if (g === 'true' || g === '1') return false;
      return !!(window.KDSync && KDSync.enabled && KDSync.enabled() && KDSync.api && ls('kdrive_session') === 'active');
    } catch (e) { return false; }
  }
  function visible() { return !document.visibilityState || document.visibilityState === 'visible'; }
  function api(p, b) { return KDSync.api('POST', '/v1/social/' + p, b || {}); }
  function onRadar() { return /radar\.html/.test(location.pathname); }

  /* ---- hiển thị ---- */
  function css() {
    if (document.getElementById('kdinbox-css')) return;
    var s = document.createElement('style'); s.id = 'kdinbox-css';
    s.textContent =
      '#kdi{position:fixed;z-index:9600;right:max(6px,env(safe-area-inset-right,0px));display:none;flex-direction:column;gap:8px;align-items:center;pointer-events:none}' +
      '#kdi.on{display:flex}' +
      '#kdi .kdi-b{pointer-events:auto;position:relative;width:32px;height:32px;padding:0;border-radius:50%;border:1.5px solid rgba(255,255,255,.6);background:rgba(20,14,52,.8);box-shadow:0 3px 10px rgba(10,6,40,.5);display:none;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '#kdi .kdi-b.on{display:flex}' +
      '#kdi .kdi-b.duel{border-color:#ffd27a;background:linear-gradient(135deg,#ff5a36,#ff3d7f)}' +
      '#kdi .kdi-b svg{width:17px;height:17px;display:block}' +
      '#kdi .kdi-b.pop{animation:kdiPop .7s ease 2}' +
      '@keyframes kdiPop{0%,100%{transform:scale(1)}40%{transform:scale(1.22)}}' +
      '#kdi .kdi-n{position:absolute;top:-6px;right:-6px;min-width:17px;height:17px;padding:0 4px;box-sizing:border-box;border-radius:999px;background:#ff4d6d;color:#fff;border:1.5px solid #fff;font:800 10px/14px "Be Vietnam Pro",system-ui,sans-serif;font-style:normal;text-align:center}' +
      '#kdi .duel .kdi-n{background:#2b0c00;border-color:#ffd27a}' +
      '#kdi-d{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9990;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.78);font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
      '#kdi-d .c{width:min(100%,340px);box-sizing:border-box;padding:20px 18px 18px;border-radius:24px;background:radial-gradient(120% 70% at 50% -10%,#8f2547,rgba(143,37,71,0) 70%),linear-gradient(180deg,#3d1834,#1b1f4a);border:2px solid #ffb02e;color:#fff;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.6);animation:kdiIn .28s cubic-bezier(.2,1.3,.4,1)}' +
      '@keyframes kdiIn{0%{transform:scale(.86);opacity:0}}' +
      '#kdi-d .ic{position:relative;width:96px;height:74px;margin:0 auto 12px}#kdi-d .ic i{position:absolute;top:4px;width:46px;height:64px;border-radius:8px;border:3px solid #f7efe2;background:linear-gradient(160deg,#ff8a66,#8f2547);box-shadow:0 6px 14px rgba(0,0,0,.45)}#kdi-d .ic i:first-child{left:8px;transform:rotate(-14deg)}#kdi-d .ic i:last-child{right:8px;transform:rotate(14deg);background:linear-gradient(160deg,#5fb0ff,#26306a)}#kdi-d .ic.w i{animation:kdiW 1.4s ease-in-out infinite alternate}#kdi-d .ic.w i:last-child{animation-name:kdiV}@keyframes kdiW{to{transform:rotate(-22deg) translateY(-4px)}}@keyframes kdiV{to{transform:rotate(22deg) translateY(-4px)}}' +
      '#kdi-d .bar{height:6px;margin:0 0 16px;border-radius:9px;background:rgba(255,255,255,.16);overflow:hidden}#kdi-d .bar i{display:block;height:100%;background:#ffd76a;transform-origin:0 50%;animation:kdiB linear forwards}@keyframes kdiB{to{transform:scaleX(0)}}' +
      '#kdi-d h3{margin:0 0 6px;font:800 21px/1.25 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#kdi-d p{margin:0 0 16px;font:500 15px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#f0dfe6;text-wrap:balance}' +
      '#kdi-d .r{display:flex;gap:8px}' +
      '#kdi-d button{flex:1;min-height:50px;border-radius:15px;border:0;font:800 17px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;white-space:nowrap;box-shadow:inset 0 0 0 1px rgba(255,255,255,.3),0 3px 0 rgba(0,0,0,.35)}' +
      '#kdi-d .y{background:linear-gradient(180deg,#ff8a66,#ee5b3b 58%,#d94a2c);color:#fff}' +
      '#kdi-d .n{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.25)}' +
      '#kdi-l{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 96px);z-index:9700;min-height:52px;padding:0 24px;border:2px solid #ffd76a;border-radius:26px;background:linear-gradient(180deg,#ff8a66,#ee5b3b 58%,#d94a2c);color:#fff;font:800 17px/1 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.45);cursor:pointer;animation:kdiL 1.2s ease-in-out infinite alternate}@keyframes kdiL{to{box-shadow:0 8px 30px rgba(255,120,70,.85)}}' +
      '#kdi-t{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 90px);transform:translateX(-50%);z-index:9995;max-width:86vw;padding:9px 14px;border-radius:999px;background:rgba(20,14,52,.94);border:1px solid rgba(255,255,255,.25);color:#fff;font:600 12.5px "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
    document.head.appendChild(s);
  }
  function badge(btn, n) {
    var b = btn.querySelector('.kdi-n');
    if (!n) { btn.classList.remove('on'); if (b) b.remove(); return; }
    if (!b) { b = document.createElement('i'); b.className = 'kdi-n'; b.setAttribute('aria-hidden', 'true'); btn.appendChild(b); }
    b.textContent = n > 9 ? '9+' : String(n); btn.classList.add('on');
  }
  function build() {
    if (root || !document.body) return;
    css();
    root = document.createElement('div'); root.id = 'kdi';
    bMail = document.createElement('button'); bMail.type = 'button'; bMail.className = 'kdi-b mail'; bMail.setAttribute('aria-label', 'Thư và lời mời kết bạn');
    bMail.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>';
    bDuel = document.createElement('button'); bDuel.type = 'button'; bDuel.className = 'kdi-b duel'; bDuel.setAttribute('aria-label', 'Lời mời đấu bài');
    bDuel.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3.5" width="10" height="14" rx="2" transform="rotate(-10 9 10.5)"/><rect x="10" y="6.5" width="10" height="14" rx="2" transform="rotate(8 15 13.5)"/></svg>';
    bMail.onclick = openMail; bDuel.onclick = openDuel;
    root.appendChild(bMail); root.appendChild(bDuel); document.body.appendChild(root);
    paint(); place();
  }
  function paint() {
    if (!root) return;
    var mail = (st.unread || 0) + (st.incoming || 0), duel = st.duel || 0;
    badge(bMail, mail); badge(bDuel, duel);
    var hide = !(mail || duel) || (document.body && document.body.classList.contains('night-quiet'))   /* 0:00 đến 5:00 app tắt mọi thông báo đỏ; giờ ngủ thường vẫn hiện */;
    root.classList.toggle('on', !hide);
    if (!hide) place();
  }
  /* đặt ngay dưới nút Radar ở Trạm; trang khác dùng vị trí Trạm đã lưu */
  function place() {
    if (!root) return;
    var top = null;
    try {
      var c = document.querySelector('.radar-chip.show') || (document.querySelector('.radar-chip') && document.querySelector('.radar-chip').offsetParent ? document.querySelector('.radar-chip') : null);
      if (c) { var r = c.getBoundingClientRect(); if (r.width > 0 && r.bottom > 40 && r.bottom < innerHeight - 140) { top = Math.round(r.bottom + 8); ls(K_TOP, String(top)); } }
    } catch (e) {}
    if (top == null) { top = parseInt(ls(K_TOP) || '0', 10) || 0; }
    if (top < 60 || top > innerHeight - 140) top = Math.round(innerHeight * 0.3);
    root.style.top = top + 'px';
  }
  function placeSoon() { if (placeQ) return; placeQ = requestAnimationFrame(function () { placeQ = 0; place(); }); }

  /* tiếng báo: thư mới = sfx_mail, lời thách đấu = sfx_duel (thách đấu ưu tiên) */
  function ding(name) {
    /* kêu 3 lần, cách nhau 1,6 giây (tiếng dài khoảng 1,4 giây) */
    var go = function () { for (var i = 0; i < 1; i++) setTimeout(function () { try { window.KDSfx && KDSfx.play(name); } catch (e) {} }, i * 1600); };
    if (window.KDSfx) { go(); return; }
    try { var sc = document.createElement('script'); sc.src = 'shared/kd_sfx.js'; sc.onload = go; document.head.appendChild(sc); } catch (e) {}
  }

  function setState(s) {
    var more = (s.duel || 0) > (st.duel || 0), moreM = ((s.unread || 0) + (s.incoming || 0)) > ((st.unread || 0) + (st.incoming || 0));
    st = { unread: s.unread || 0, incoming: s.incoming || 0, duel: s.duel || 0, t: Date.now() };
    ls(K_STATE, JSON.stringify(st)); paint();
    /* widget Android (mức A: cập nhật mỗi lần app hỏi máy chủ, app đang mở) */
    try { var key = (st.unread + st.incoming) + ':' + st.duel; if (key !== wKey) { wKey = key; var w = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.KDWidget; if (w && w.inboxState) w.inboxState({ mail: st.unread + st.incoming, duel: st.duel }); } } catch (e) {}
    var b = more ? bDuel : (moreM ? bMail : null);
    if (b) ding(more ? 'duel' : 'mail');
    if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  }

  /* ---- hỏi máy chủ ---- */
  function pulse() {
    if (!real() || !visible()) return Promise.resolve();
    return api('pulse').then(function (r) {
      if (r && r.status === 200 && r.json && typeof r.json.unread === 'number') setState({ unread: r.json.unread, incoming: r.json.incoming, duel: r.json.duel });
    }, function () {});
  }
  /* đang chờ trả lời mà chuyển trang thì vẫn nhớ, không thì bạn ấy vào phòng một mình */
  function keepMine() { try { if (mine) sessionStorage.setItem('kd_duel_mine', JSON.stringify(mine)); else sessionStorage.removeItem('kd_duel_mine'); } catch (e) {} }
  function watchMine() {
    if (!mine || !real()) return Promise.resolve();
    if (Date.now() > mine.until + 6000) { mine = null; keepMine(); return Promise.resolve(); }
    return api('duel_box').then(function (r) {
      var m = r && r.status === 200 && r.json && r.json.mine;
      if (!m || !mine || m.id !== mine.id || m.status === 'pending') return;
      var nm = (mine && aliasOf(mine.code)) || m.name || 'Bạn ấy', id = mine.id; mine = null; keepMine();
      if (m.status === 'accepted') { vaoNhan(id, nm); info(nm + ' đã nhận lời', 'Đấu người sắp mở.', id, 'host'); }
      else if (m.status === 'declined') dialog('Lời mời đấu bài', nm + ' chưa muốn đấu lúc này.', 'Đã hiểu');
      else if (m.status === 'expired') dialog('Lời mời đấu bài', nm + ' chưa trả lời.', 'Đã hiểu');
    }, function () {});
  }
  /* ---- PUSH (Android): báo thư / lời thách đấu khi đóng app, widget tự đổi số ----
     Đưa thẻ phiên xuống phần Android (dự phòng hỏi nền 15 phút/lần) và đăng ký mã FCM với máy chủ. */
  var pushAt = 0;
  function pushInit() {
    try {
      if (Date.now() - pushAt < 20 * 60000) return; pushAt = Date.now();
      var w = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.KDWidget;
      if (!w || !w.pushAuth || !real()) return;
      var K = window.KDSync || {};
      w.pushAuth({ token: ls('kd_srv_tok') || '', api: K.apiUrl || '', ver: typeof K.appVer === 'number' ? K.appVer : 2 });
      var first = !ls('kd_push_asked'); if (first) ls('kd_push_asked', '1');
      if (w.pushPerm) w.pushPerm({ ask: first });
      if (!w.pushToken) return;
      w.pushToken().then(function (r) {
        var t = r && r.token; if (!t) return;
        var d = new Date(), key = t + '@' + d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
        if (ls('kd_push_reg') === key) return;
        KDSync.api('POST', '/v1/push/register', { token: t }).then(function (x) { if (x && x.status === 200) ls('kd_push_reg', key); }, function () {});
      }, function () {});
    } catch (e) {}
  }
  function tick() {
    timer = null;
    if (!visible()) return;
    pushInit();
    pulse().then(watchMine).then(function () { loop(); });
  }
  function loop() {
    if (timer) clearTimeout(timer);
    var ms = mine ? FAST : (onRadar() ? RADAR : SLOW);
    timer = setTimeout(tick, ms);
  }

  /* ---- bấm vào icon ---- */
  function openMail() {
    try {
      var l = document.getElementById('kdr-list'), t = document.getElementById('kdr-team');
      if (t && t.offsetParent !== null) { if (!(l && l.classList.contains('on'))) t.click(); return; }
      sessionStorage.setItem('kd_inbox_go', 'mail');
    } catch (e) {}
    if (window.KDRadarChip && KDRadarChip.open) KDRadarChip.open(); else location.href = 'radar.html';
  }
  function closeDlg() { if (dlg && dlg.parentNode) dlg.parentNode.removeChild(dlg); dlg = null; }
  function dialog(title, body, yes, no, onYes, onNo, sec) {   /* sec: còn chờ bao nhiêu giây, có thì hiện thanh chạy */
    closeDlg();
    dlg = document.createElement('div'); dlg.id = 'kdi-d'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
    var c = document.createElement('div'); c.className = 'c';
    var h = document.createElement('h3'); h.textContent = title; var p = document.createElement('p'); p.textContent = body;
    var r = document.createElement('div'); r.className = 'r';
    if (no) { var bn = document.createElement('button'); bn.type = 'button'; bn.className = 'n'; bn.textContent = no; bn.onclick = function () { closeDlg(); if (onNo) onNo(); }; r.appendChild(bn); }
    var by = document.createElement('button'); by.type = 'button'; by.className = 'y'; by.textContent = yes; by.onclick = function () { closeDlg(); if (onYes) onYes(); }; r.appendChild(by);
    var ic = document.createElement('div'); ic.className = 'ic' + (sec || no ? ' w' : ''); ic.setAttribute('aria-hidden', 'true'); ic.innerHTML = '<i></i><i></i>'; c.appendChild(ic);
    c.appendChild(h); c.appendChild(p);
    if (sec) { var bar = document.createElement('div'); bar.className = 'bar'; bar.innerHTML = '<i style="animation-duration:' + Number(sec) + 's"></i>'; c.appendChild(bar); }
    c.appendChild(r); dlg.appendChild(c); document.body.appendChild(dlg);
  }
  function toast(t) {
    if (!document.body) return;
    var o = document.getElementById('kdi-t'); if (o) o.remove();
    css(); var e = document.createElement('div'); e.id = 'kdi-t'; e.textContent = t; document.body.appendChild(e);
    clearTimeout(tt); tt = setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 2600);
  }
  /* vào phòng đấu thật: shared/kd_tcg_net.js (tải khi cần) gắn window.KDTcgPvp; lỗi tải thì báo "sắp mở" */
  function info(title, body, inv, role) {
    var fallback = function () { dialog(title, body, 'Đã hiểu'); };
    var go = function () { closeDlg(); try { KDTcgPvp.start({ invite: inv, role: role }); } catch (e) { fallback(); } };
    if (window.KDTcgPvp && KDTcgPvp.start) { go(); return; }
    try { var sc = document.createElement('script'); sc.src = 'shared/kd_tcg_net.js'; sc.onload = function () { if (window.KDTcgPvp) go(); else fallback(); }; sc.onerror = fallback; document.head.appendChild(sc); } catch (e) { fallback(); }
  }
  /* ---- lỡ thoát giữa trận: nút vào lại, hiện ở mọi trang ---- */
  var bLai = null;
  function conTran() {
    if (document.getElementById('kdtcg')) return false;
    try { if (window.KDTcgPvp && KDTcgPvp.state().room) return false; } catch (e) {}
    try { var o = JSON.parse(ls('kd_tcg_room') || 'null'); return !!(o && o.r && Date.now() - o.t < 12 * 60000); } catch (e) { return false; }
  }
  function veLai() {
    var co = conTran();
    if (!co) { if (bLai) { bLai.remove(); bLai = null; } return; }
    if (bLai || !document.body) return;
    css(); bLai = document.createElement('button'); bLai.type = 'button'; bLai.id = 'kdi-l'; bLai.textContent = 'Vào lại trận đang đấu'; bLai.onclick = vaoLai; document.body.appendChild(bLai);
  }
  function vaoLai() {
    if (bLai) { bLai.remove(); bLai = null; }
    if (!real()) { try { sessionStorage.setItem('kd_inbox_go', 'lai'); } catch (e) {} location.href = 'radar.html'; return; }
    var go = function () { try { KDTcgPvp.resume(); } catch (e) { toast('Chưa vào lại được'); } };
    if (window.KDTcgPvp && KDTcgPvp.resume) { go(); return; }
    var sc = document.createElement('script'); sc.src = 'shared/kd_tcg_net.js'; sc.onload = go; sc.onerror = function () { toast('Chưa vào lại được'); }; document.head.appendChild(sc);
  }
  function openDuel() {
    if (!real()) {   /* trang này không có kết nối máy chủ: sang Radar rồi mở hộp lời mời */
      try { sessionStorage.setItem('kd_inbox_go', 'duel'); } catch (e) {}
      location.href = 'radar.html'; return;
    }
    api('duel_box').then(function (r) {
      var inc = (r && r.status === 200 && r.json && r.json.incoming) || [];
      if (!inc.length) { toast('Lời mời đã hết hạn'); pulse(); return; }
      var d = inc[0], nm = aliasOf(d.code) || d.name || 'Một người bạn';
      dialog(nm + ' mời đấu bài', 'Giao hữu, mỗi lượt 30 giây', 'Nhận lời', 'Để sau', function () { answer(d, true); }, function () { answer(d, false); });
    }, function () { toast('Chưa tải được lời mời'); });
  }
  /* lời mời được nhận: ghi cho đường vào lại (tcg/vao_lai.js) ở cả hai máy, trước khi mở game */
  function vaoNhan(id, ten) { try { if (window.KDTcgVao) KDTcgVao.nhan(id, ten); } catch (e) {} }
  function answer(d, ok) {
    var nm = aliasOf(d.code) || d.name || 'bạn ấy';
    api('duel_respond', { id: d.id, accept: ok }).then(function (r) {
      if (r && r.status === 200) {
        if (ok) { vaoNhan(d.id, nm); info('Đã nhận lời ' + nm, 'Đấu người sắp mở.', d.id, 'guest'); }
        else toast('Đã từ chối');
      } else if (r && r.status === 410) toast('Lời mời đã hết hạn');
      else toast('Chưa trả lời được, thử lại sau');
      pulse();
    }, function () { toast('Chưa trả lời được, thử lại sau'); });
  }
  /* gửi lời mời (gọi từ Radar và bảng Tri kỷ) */
  /* tên bạn tự đặt (kho chung 'kd_alias' với bảng Tri kỷ và thẻ người trong Radar) */
  function aliasOf(code) { try { var v = JSON.parse(localStorage.getItem('kd_alias') || '{}')[code]; return typeof v === 'string' ? v : ''; } catch (e) { return ''; } }
  function invite(code, nick) {
    var nm = aliasOf(code) || nick || 'Bạn ấy', ok = function (t, b) { dialog(t, b, 'Đã hiểu'); };
    if (!real()) { ok('Chưa mời được', 'Cần đăng nhập để mời bạn bè.'); return; }
    api('duel_invite', { code: code }).then(function (r) {
      var j = (r && r.json) || {}, c = r ? r.status : 0;
      if (c === 200 && j.ok) {
        mine = { id: j.id, code: code, until: Date.now() + (j.ttl || 90) * 1000 }; keepMine();
        dialog('Đang chờ ' + nm, 'Nhận lời là vào phòng luôn', 'Ẩn đi', null, null, null, j.ttl || 90); loop();
      } else if (c === 429 && j.error === 'cooldown') ok('Chưa mời được', nm + ' vừa từ chối, thử lại sau ít phút.');
      else if (c === 429) ok('Mời hơi nhanh', 'Đợi một chút rồi mời lại.');
      else if (c === 403 && j.error === 'not_friends') ok('Chưa mời được', 'Chỉ mời được bạn bè.');
      else if (c === 403 && j.error === 'chat_banned') ok('Chưa mời được', 'Tài khoản đang bị hạn chế.');
      else if (c === 404) ok('Chưa mời được', 'Không tìm thấy ' + nm.toLowerCase() + '.');
      else ok('Chưa gửi được', 'Lỗi ' + c + (j.error ? ' · ' + j.error : '') + '. Thử lại sau.');
    }, function () { ok('Chưa gửi được', 'Không nối được máy chủ.'); });
  }

  function start() {
    try { var o = JSON.parse(ls(K_STATE) || 'null'); if (o && Date.now() - o.t < 10 * 60000) st = o; else st = { unread: 0, incoming: 0, duel: 0, t: 0 }; } catch (e) {}
    try { var o2 = JSON.parse(sessionStorage.getItem('kd_duel_mine') || 'null'); if (o2 && o2.id && Date.now() < o2.until + 6000) mine = o2; } catch (e) {}
    build(); paint();
    /* thử nhanh không cần dữ liệu thật: thêm ?inbox=demo sau địa chỉ trang (chỉ trên web) -> hiện thư 2, đấu bài 1, không hỏi máy chủ */
    if (/[?&]inbox=demo/.test(location.search)) { setState({ unread: 2, incoming: 0, duel: 1 }); return; }
    var tries = 0;   /* KDSync có thể nạp muộn: thử lại vài lần */
    (function wait() {
      if (real()) { tick(); try { if (sessionStorage.getItem('kd_inbox_go') === 'duel') { sessionStorage.removeItem('kd_inbox_go'); setTimeout(openDuel, 500); } else if (sessionStorage.getItem('kd_inbox_go') === 'lai') { sessionStorage.removeItem('kd_inbox_go'); setTimeout(vaoLai, 300); } } catch (e) {} return; }
      if (++tries < 8) setTimeout(wait, 1500);
    })();
  }
  document.addEventListener('visibilitychange', function () { if (visible()) { place(); if (real()) tick(); } else if (timer) { clearTimeout(timer); timer = null; } });
  window.addEventListener('resize', placeSoon);
  window.addEventListener('scroll', placeSoon, true);
  setInterval(function () { if (visible()) { paint(); veLai(); } }, 2000);   /* giữ đúng chỗ dưới nút Radar */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 400);
  window.KDInbox = { refresh: function () { return pulse(); }, invite: invite, state: function () { return st; } };
})();
