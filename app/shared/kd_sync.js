/* ===== kd_sync.js: nối app với máy chủ K-DRIVE (Cloudflare Workers + D1), bản V10 =====
   Nguyên tắc: máy chủ giữ bản chính của coin, đồ, gói, dấu vết sử dụng. App chỉ báo "vừa xong việc X",
   không bao giờ gửi số coin. Dữ liệu sức khỏe ở lại trên máy. App gửi thẻ đăng nhập Google để máy chủ tự xác minh.
   Giữ nguyên 3 hàm cũ app đang gọi: KDSync.sync(idToken), KDSync.remove(), KDSync.enabled().
   API_URL để trống = tắt hẳn, app không gọi mạng. */
(function () {
  'use strict';
  if (window.KDSync) return;
  var API_URL = 'https://kdrive-server.telepathy-vn.workers.dev';   /* không có dấu / ở cuối */
  var K_TOK = 'kd_srv_tok', K_EXP = 'kd_srv_exp', K_STATE = 'kd_srv_state', K_Q = 'kd_srv_q', K_XQ = 'kd_srv_xq';
  var NET_MS = 12000;
  /* Mã phiên bản gửi lên máy chủ. Bản Android: PHẢI bằng versionCode trong android/app/build.gradle (tăng cùng lúc). Bản web: 'web' (luôn mới, không bị chặn). */
  var APP_VER = 'web';

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function plugin() { try { return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.GoogleAuth; } catch (e) { return null; } }
  function loggedIn() { return ls('kdrive_session') === 'active' && ls('kdrive_guest') !== 'true' && ls('kdrive_guest') !== '1'; }
  function timeout(ms, val) { return new Promise(function (r) { setTimeout(function () { r(val === undefined ? null : val); }, ms); }); }
  function jparse(s) { try { return JSON.parse(s); } catch (e) { return null; } }

  /* thẻ đăng nhập Google còn hạn: làm mới im lặng, không hiện màn hình nào */
  function freshIdToken() {
    var g = plugin(); if (!g || !g.refresh) return Promise.resolve(null);
    return Promise.race([g.refresh().then(function (a) { return (a && (a.idToken || (a.authentication && a.authentication.idToken))) || null; }).catch(function () { return null; }), timeout(5000)]);
  }

  /* gọi mạng: trả {status, json}. status 0 = không có mạng hoặc quá hạn. */
  function http(method, path, body, token) {
    var h = { 'Content-Type': 'application/json' };
    if (token) h['Authorization'] = 'Bearer ' + token;
    h['X-KD-Ver'] = String(APP_VER);
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { try { ctl.abort(); } catch (e) {} }, NET_MS) : null;
    return fetch(API_URL + path, { method: method, headers: h, body: body === undefined ? undefined : JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (t) clearTimeout(t); return r.text().then(function (tx) { return { status: r.status, json: jparse(tx) }; }); })
      .catch(function () { if (t) clearTimeout(t); return { status: 0, json: null }; });
  }

  /* đăng nhập 1 lần: đổi thẻ Google lấy thẻ phiên của máy chủ (sống 24 giờ) */
  function deviceId() {
    var d = ls('kd_device_id');
    if (!d || !/^[A-Za-z0-9_-]{8,64}$/.test(d)) {
      var a = new Uint8Array(16); try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < 16; i++) a[i] = Math.floor(Math.random() * 256); }
      d = Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); ls('kd_device_id', d);
    }
    return d;
  }
  var lastLogin = null;   /* {idToken, at, result} để gọi login hai lần liền không đổi phiên hai lần */
  function loginEx(idToken) {
    if (!API_URL || !idToken) return Promise.resolve({ token: null, error: 'no_api' });
    if (lastLogin && lastLogin.idToken === idToken && Date.now() - lastLogin.at < 20000 && lastLogin.result.token && ls(K_TOK) === lastLogin.result.token) return Promise.resolve(lastLogin.result);
    return http('POST', '/v1/auth', { id_token: idToken, device_id: deviceId() }).then(function (r) {
      var res;
      if (r.status === 200 && r.json && r.json.session_token) {
        ls(K_TOK, r.json.session_token); ls(K_EXP, String(r.json.expires_at || 0)); ls('kd_srv_replaced', null);
        res = { token: r.json.session_token };
      } else if (r.status === 409 && r.json && r.json.error === 'account_in_use') res = { token: null, error: 'account_in_use', retry: r.json.retry_after_sec || 300 };
      else res = { token: null, error: r.status === 0 ? 'offline' : 'failed' };
      lastLogin = { idToken: idToken, at: Date.now(), result: res };
      return res;
    });
  }
  function login(idToken) { return loginEx(idToken).then(function (r) { return r.token || null; }); }

  /* thẻ phiên còn dùng được (còn trên 2 phút), hết hạn thì tự đăng nhập lại im lặng */
  function sessionToken(force) {
    if (!force && ls('kd_srv_replaced') === '1') return Promise.resolve(null);   /* máy khác đã đăng nhập tài khoản này: chờ người chơi bấm Dùng ở máy này */
    var tok = ls(K_TOK), exp = Number(ls(K_EXP) || 0);
    if (!force && tok && exp * 1000 > Date.now() + 120000) return Promise.resolve(tok);
    if (!loggedIn()) return Promise.resolve(null);
    return freshIdToken().then(function (idt) { return idt ? login(idt) : null; });
  }

  /* một tài khoản chỉ dùng một máy: máy đăng nhập sau giữ phiên, máy cũ bị đăng xuất (hiện thông báo, bấm một nút để về màn đăng nhập).
     Giữ nguyên dữ liệu trong máy. Không gửi lệnh nhả tài khoản vì phiên bây giờ thuộc về máy kia. */
  function kickOut() {
    ['kdrive_session', 'kdrive_intro_done', 'kdrive_guest', 'kd_snd_chosen', 'kd_srv_replaced', 'kd_eq_had'].forEach(function (k) { ls(k, null); });
    ls(K_TOK, null); ls(K_EXP, null);
    try { var kin = sessionStorage.getItem('kd_kin'); sessionStorage.clear(); if (kin) sessionStorage.setItem('kd_kin', kin); } catch (e) {}
    try { var g = plugin(); if (g && g.signOut) g.signOut(); } catch (e) {}
    try { document.documentElement.style.background = '#04030c'; document.body.style.transition = 'opacity .4s'; document.body.style.opacity = '0'; } catch (e) {}
    setTimeout(function () { window.location.href = 'index.html'; }, 450);
  }
  function replaced() {
    ls('kd_srv_replaced', '1'); ls(K_TOK, null); ls(K_EXP, null);
    try {
      if (document.getElementById('kd-replaced')) return;
      var ov = document.createElement('div'); ov.id = 'kd-replaced'; ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-modal', 'true');
      ov.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.92);font-family:"Be Vietnam Pro",system-ui,sans-serif';
      ov.innerHTML = '<div style="width:min(100%,340px);background:#140f33;border:1px solid rgba(150,255,214,.35);border-radius:22px;padding:18px 16px 14px;color:#fff;text-align:center">' +
        '<div style="font-size:17px;font-weight:800;line-height:1.3;text-wrap:balance">Tài khoản đã đăng nhập ở máy khác</div>' +
        '<div style="margin:10px 0 14px;font-size:13px;line-height:1.55;color:#d7d0ff;text-wrap:pretty">Mỗi tài khoản chỉ dùng được trên một máy tại một lúc. Máy này sẽ đăng xuất. Dữ liệu của bạn vẫn được giữ.</div>' +
        '<button type="button" id="kd-rp-y" style="display:block;width:100%;border:0;border-radius:14px;background:#FFC83A;color:#3a2200;font:800 15px \'Be Vietnam Pro\',system-ui,sans-serif;padding:12px;cursor:pointer">Về màn đăng nhập</button></div>';
      document.body.appendChild(ov);
      document.getElementById('kd-rp-y').onclick = kickOut;
    } catch (e) { kickOut(); }
  }
  /* mở app lên mà máy khác đã chiếm phiên từ trước (cờ còn lưu): đăng xuất ngay */
  function checkReplacedAtStart() { if (ls('kd_srv_replaced') === '1' && loggedIn()) { if (document.body) replaced(); else document.addEventListener('DOMContentLoaded', replaced); } }

  /* Cổng phiên bản: máy chủ đòi bản mới hơn thì hiện màn "Cần cập nhật" che toàn app, bấm nút để tải bản mới. */
  function needUpdate(j) {
    try {
      if (!document.body) { document.addEventListener('DOMContentLoaded', function () { needUpdate(j); }); return; }
      if (document.getElementById('kd-update')) return;
      var url = (j && typeof j.url === 'string' && /^https:\/\//.test(j.url)) ? j.url : 'https://telepathy.id.vn/tai-app.html';
      var ov = document.createElement('div'); ov.id = 'kd-update'; ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-modal', 'true');
      ov.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.94);font-family:"Be Vietnam Pro",system-ui,sans-serif';
      ov.innerHTML = '<div style="width:min(100%,340px);background:#140f33;border:1px solid rgba(255,201,51,.45);border-radius:22px;padding:20px 16px 16px;color:#fff;text-align:center">' +
        '<div style="font-size:18px;font-weight:800;line-height:1.3;text-wrap:balance">Vui lòng cập nhật K-DRIVE</div>' +
        '<div style="margin:10px 0 16px;font-size:14px;line-height:1.55;color:#d7d0ff;text-wrap:pretty">Bản này đã cũ nên không còn kết nối được với máy chủ. Hãy tải bản mới để tiếp tục.</div>' +
        '<a id="kd-update-go" href="' + String(url).replace(/[^A-Za-z0-9:\/?&=._~%#+-]/g, '') + '" style="display:block;padding:14px 10px;border-radius:14px;background:linear-gradient(90deg,#FF9900,#FFD000);color:#1d1000;font-weight:800;font-size:15px;text-decoration:none">Tải bản mới</a></div>';
      document.body.appendChild(ov);
    } catch (e) {}
  }
  /* khởi động: hỏi máy chủ bản tối thiểu; không có mạng hoặc lỗi thì cứ cho dùng (không khóa oan) */
  function checkVersionAtStart() {
    if (!API_URL || typeof APP_VER !== 'number') return;
    http('GET', '/v1/app/config', undefined, null).then(function (r) {
      var m = r && r.status === 200 && r.json && Number(r.json.min_version) || 0;
      if (m > 0 && APP_VER < m) needUpdate(r.json);
    });
  }

  /* gọi API có thẻ phiên; thẻ hỏng hoặc hết hạn thì đăng nhập lại đúng một lần */
  function api(method, path, body) {
    if (!API_URL) return Promise.resolve({ status: 0, json: null });
    return sessionToken(false).then(function (tok) {
      if (!tok) return { status: 0, json: null };
      return http(method, path, body, tok).then(function (r) {
        if (r.status === 426) { needUpdate(r.json); return r; }
        if (r.status === 401 && r.json && r.json.error === 'session_replaced') { replaced(); return r; }
        if (r.status === 401) return sessionToken(true).then(function (t2) { return t2 ? http(method, path, body, t2) : r; });
        return r;
      });
    });
  }

  /* Đổi máy: máy chủ giữ sổ ngày Vô Ngã (chỉ ngày, chế độ, loại kết quả). Máy mới chép các ngày còn thiếu vào sổ trong máy,
     không bao giờ xóa hay sửa ngày đã có. Bạn đồng hành và việc thêm mở theo số ngày nên tự mở lại. */
  function restoreDays(v) {
    try {
      if (!v || !Array.isArray(v.days) || !v.days.length) return 0;
      var log = jparse(ls('kdrive_mushin_log') || '[]'); if (!Array.isArray(log)) log = [];
      var have = {}; log.forEach(function (e) { if (e && e.d) have[e.d] = 1; });
      var add = 0;
      v.days.forEach(function (r) {
        if (!r || !/^\d{4}-\d\d-\d\d$/.test(r.d) || have[r.d]) return;
        if (r.s !== 'real' && r.s !== 'unranked' && r.s !== 'exempt') return;
        var e = { d: r.d, m: /^[ABCD]$/.test(r.m) ? r.m : 'D', v: r.s === 'real', x: r.s === 'exempt' ? 1 : 0 };
        if (r.sc) { e.s = 1; e.t = 1; }
        e.rs = 1;   /* khôi phục từ máy chủ */
        log.push(e); have[r.d] = 1; add++;
      });
      var ex = v.exempt || {};
      ['watch', 'scale'].forEach(function (k) {
        var mth = ex[k + '_month'];
        if (typeof mth === 'string' && /^\d{4}-\d\d$/.test(mth)) { var cur = ls('kdrive_exempt_' + k); if (!cur || cur < mth) ls('kdrive_exempt_' + k, mth); }
      });
      if (add) { log.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); ls('kdrive_mushin_log', JSON.stringify(log)); }
      return add;
    } catch (e) { return 0; }
  }
  /* ----- Đổi máy: tiến trình giao diện (mảnh vảy đã thu, bạn đồng hành, đồ đang mặc) ----- */
  var K_PH = 'kd_prog_h', K_DROP = 'kd_vay_drop', K_RULE = 'kd_vay_rule', progReady = false, progPushing = false, PID = /^[A-Za-z0-9_-]{1,40}$/;
  function kdData() { try { return window.KD && KD.data ? KD.data : null; } catch (e) { return null; } }
  /* Ô đồ (mũ, hiệu ứng, trạm, đĩa bay...) mà máy này đã từng mặc. Mặc rồi mà giờ trống nghĩa là người chơi đã cởi: lần kéo từ máy chủ KHÔNG được mặc lại. Chỉ máy mới (chưa từng mặc ô đó) mới nạp đồ từ tài khoản. */
  var K_EQH = 'kd_eq_had';
  function eqHad() { try { var a = JSON.parse(ls(K_EQH) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function eqHadMark(D) {
    try {
      var e = D && D.equipped; if (!e || typeof e !== 'object') return; var h = eqHad(), ch = false;
      Object.keys(e).forEach(function (k) {
        var v = e[k], on = (typeof v === 'string' && v) || (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length);
        if (k !== 'mascot' && on && h.indexOf(k) < 0 && h.length < 60) { h.push(k); ch = true; }
      });
      if (ch) ls(K_EQH, JSON.stringify(h));
    } catch (er) {}
  }
  function collectProgress() {
    var D = kdData(); if (!D) return null;
    eqHadMark(D);
    var vay = (Array.isArray(D.owned_items) ? D.owned_items : []).filter(function (x) { return /^vay_[1-9]$/.test(x); });
    var eq = {}, e = (D.equipped && typeof D.equipped === 'object') ? D.equipped : {};
    Object.keys(e).slice(0, 24).forEach(function (k) { if (PID.test(k) && typeof e[k] === 'string' && PID.test(e[k])) eq[k] = e[k]; });
    var m = (typeof D.active_mascot === 'string' && PID.test(D.active_mascot)) ? D.active_mascot : null;
    var out = { vay: vay, mascot: m, equipped: eq, game: collectGame(D) }, dr = dropList();
    var lo = {}; if (e.station && typeof e.station === 'object' && !Array.isArray(e.station)) lo.station = e.station; if (e.ufo && typeof e.ufo === 'object' && !Array.isArray(e.ufo)) lo.ufo = e.ufo;
    if (Object.keys(lo).length) out.loadout = lo;
    if (dr.length) out.drop = dr;
    return out;
  }
  /* Gói người chơi: trạng thái game không nằm ở bảng riêng trên máy chủ. Chỉ gửi đúng các khóa này, không có dữ liệu sức khỏe. */
  var GAME_K = ['kdrive_hero', 'kdrive_level', 'kdrive_workplace', 'kdrive_parttime', 'kd_job_since', 'kd_part_since', 'kd_trial_start', 'kd_trial_done', 'kdrive_graduated',
    'kdrive_companion', 'kdrive_companion_chosen', 'kdrive_setup_welcome', 'kdrive_terms_agreed', 'kd_chore_tries', 'kd_film_tries', 'kd_mg_day', 'kd_mg_paid', 'kd_mg_paid_home', 'kd_mg_paid_home2'];
  var GAME_D = ['sweat', 'honor', 'honor_eq', 'warden', 'warden_vip', 'warden_pend', 'once', 'offer', 'extra', 'god_realm', 'god_form', 'god_chose', 'god_forms', 'dragon_border', 'dien_tier'];
  var K_GRS = 'kd_game_rs';
  function collectGame(D) {
    var d = {}, k = {};
    GAME_D.forEach(function (key) {
      var v = D[key];
      if (v === undefined || v === null || v === 0 || v === '' || v === false) return;
      if (Array.isArray(v) && !v.length) return;
      if (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length) return;
      d[key] = v;
    });
    GAME_K.forEach(function (key) {
      var v = ls(key);
      if (key === 'kd_chore_tries' && v) {   /* chỉ ngày mới nhất có tác dụng: gửi riêng ngày đó cho gọn */
        try { var o = JSON.parse(v), ds = Object.keys(o || {}).sort(), last = ds[ds.length - 1], one = {}; if (!last) return; one[last] = o[last]; v = JSON.stringify(one); } catch (e) { return; }
      }
      if (typeof v === 'string' && v !== '' && v.length <= 1500) k[key] = v;
    });
    return { d: d, k: k };
  }
  /* các khóa trên máy (hồ sơ, việc làm, lượt chơi trong ngày) không cần KD nên nạp được ngay lúc đăng nhập, trước khi app bắt chọn lại nhân vật hay cấp độ */
  function restoreGameKeys(g) {
    try {
      if (!g || !g.k || typeof g.k !== 'object') return false;
      var ch = false;
      GAME_K.forEach(function (key) { if (typeof g.k[key] === 'string' && !ls(key)) { ls(key, g.k[key]); ch = true; } });
      return ch;
    } catch (e) { return false; }
  }
  function uniqMerge(a, b) { var o = Array.isArray(a) ? a.slice() : []; (Array.isArray(b) ? b : []).forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  /* nạp một lần trên mỗi máy và mỗi tài khoản: số lấy lớn hơn, danh sách gộp, khóa còn trống thì điền. Không bao giờ xóa hay đè cái đang có. */
  function restoreGame(g, D) {
    try {
      if (ls(K_GRS) === '1') return false;
      ls(K_GRS, '1');
      if (!g || typeof g !== 'object') return false;
      var ch = false, d = g.d || {}, k = g.k || {};
      ['sweat'].forEach(function (key) { var n = Math.max(0, Math.round(Number(d[key]) || 0)); if (n > (parseInt(D[key], 10) || 0)) { D[key] = n; ch = true; } });
      ['warden', 'warden_vip', 'warden_pend', 'god_realm', 'god_chose'].forEach(function (key) { if (d[key] === 1 && D[key] !== 1) { D[key] = 1; ch = true; } });
      ['honor', 'honor_eq', 'god_forms'].forEach(function (key) {
        if (!Array.isArray(d[key])) return;
        var m = uniqMerge(D[key], d[key]); if (m.length !== (Array.isArray(D[key]) ? D[key].length : 0)) { D[key] = m; ch = true; }
      });
      ['god_form', 'dragon_border'].forEach(function (key) { if (typeof d[key] === 'string' && d[key] && !D[key]) { D[key] = d[key]; ch = true; } });
      if (d.offer === true && D.offer !== true) { D.offer = true; ch = true; }
      ['once', 'dien_tier'].forEach(function (key) {
        if (!d[key] || typeof d[key] !== 'object') return;
        if (!D[key] || typeof D[key] !== 'object') D[key] = {};
        Object.keys(d[key]).forEach(function (x) { if (D[key][x] === undefined) { D[key][x] = d[key][x]; ch = true; } });
      });
      if (d.extra && typeof d.extra === 'object' && !D.extra) { D.extra = d.extra; ch = true; }
      GAME_K.forEach(function (key) { if (typeof k[key] === 'string' && !ls(key)) { ls(key, k[key]); ch = true; } });
      return ch;
    } catch (e) { return false; }
  }
  function dropList() { return String(ls(K_DROP) || '').split(',').filter(function (x) { return /^vay_[1-9]$/.test(x); }); }
  function strHash(t) { var h = 5381, i; for (i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return String(h >>> 0); }
  /* gửi khi có thay đổi (so dấu băm lần gửi trước). Chỉ gửi sau khi đã nạp tiến trình từ máy chủ, để máy mới còn trống không ghi đè bản cũ. */
  function pushProgress() {
    if (!API_URL || !loggedIn() || !progReady || progPushing || ls('kd_srv_replaced') === '1' || !ls(K_TOK)) return Promise.resolve(false);
    var p = collectProgress(); if (!p) return Promise.resolve(false);
    var h = strHash(JSON.stringify(p)); if (ls(K_PH) === h) return Promise.resolve(false);
    progPushing = true;
    return api('POST', '/v1/profile/progress', { progress: p }).then(function (r) { progPushing = false; if (r.status === 200) { ls(K_PH, h); if (p.drop) ls(K_DROP, null); return true; } return false; }, function () { progPushing = false; return false; });
  }
  /* nạp từ máy chủ: chỉ thêm cái còn thiếu, không bao giờ xóa hay đè lựa chọn đang có trên máy */
  function restoreProgress(json) {
    try {
      var D = kdData(); if (!D || !json) return false;
      var ch = false;
      if (fixVayRule()) ch = true;   /* trước khi nạp từ máy chủ: chỉ xét mảnh có sẵn trên máy */
      if (!Array.isArray(D.owned_items)) D.owned_items = [];
      if (!Array.isArray(D.owned_mascots)) D.owned_mascots = [];
      /* bạn đồng hành đã mua (máy chủ ghi trong kho đồ) và Sứ Giả: nạp vào danh sách bạn của máy */
      (json.inventory || []).forEach(function (x) {
        if (!x || typeof x.item_id !== 'string') return;
        var id = x.item_id, isM = x.category === 'character' || x.slot === 'mascot';
        if (isM && ((window.KD_MASCOTS && KD_MASCOTS[id])) && D.owned_mascots.indexOf(id) < 0) { D.owned_mascots.push(id); ch = true; }
      });
      var p = json.progress;
      if (restoreGame(p && p.game, D)) ch = true;
      if (p && typeof p === 'object') {
        var dropped = dropList();
        (Array.isArray(p.vay) ? p.vay : []).forEach(function (v) { if (/^vay_[1-9]$/.test(v) && dropped.indexOf(v) < 0 && D.owned_items.indexOf(v) < 0) { D.owned_items.push(v); ch = true; } });
        if (p.equipped && typeof p.equipped === 'object') {
          if (!D.equipped || typeof D.equipped !== 'object') D.equipped = {};
          Object.keys(p.equipped).forEach(function (k) {
            if (k === 'mascot' || !PID.test(k) || typeof p.equipped[k] !== 'string' || !PID.test(p.equipped[k])) return;
            if (eqHad().indexOf(k) < 0 && (D.equipped[k] === undefined || D.equipped[k] === null || D.equipped[k] === '')) { D.equipped[k] = p.equipped[k]; ch = true; }
          });
        }
        if (p.loadout && typeof p.loadout === 'object') {
          if (!D.equipped || typeof D.equipped !== 'object') D.equipped = {};
          ['station', 'ufo'].forEach(function (k) {
            var cur = D.equipped[k], has = cur && typeof cur === 'object' && Object.keys(cur).length;
            if (!has && eqHad().indexOf(k) < 0 && p.loadout[k] && typeof p.loadout[k] === 'object') { D.equipped[k] = p.loadout[k]; ch = true; }
          });
        }
        /* máy đã từng gửi tiến trình (hoặc đang chờ áp bạn mới chọn): lựa chọn trên máy là bản đúng, kể cả khi anh chọn lại Tiểu Long. Chỉ máy mới/cài lại (chưa gửi lần nào) mới nạp bạn từ máy chủ. */
        var m = p.mascot, M = window.KD_MASCOTS && KD_MASCOTS[m];
        if (typeof m === 'string' && PID.test(m) && (!D.active_mascot || (D.active_mascot === 'hero' && !ls(K_PH) && !ls('kdrive_companion_pick'))) && m !== 'hero' &&
            (D.owned_mascots.indexOf(m) >= 0 || (M && M.price === 0 && M.auto))) {
          D.active_mascot = m; if (!D.equipped || typeof D.equipped !== 'object') D.equipped = {}; D.equipped.mascot = m; ch = true;
        }
      }
      eqHadMark(D);
      if (ch) { try { KD.save(); } catch (e) {} }
      return ch;
    } catch (e) { return false; }
  }
  /* Luật vảy Hư Không: 1, 3, 4 đổi sang cửa sổ 9 ngày (rule 4); 5, 6, 7 đổi thành Thủy/Hỏa/Phong Luân đạt 4 sao (rule 5). Một lần trên mỗi máy: gỡ mảnh đã sáng theo luật cũ
     (trang báo cáo tự sáng lại mảnh nào đủ điều kiện mới); ghi nhớ để máy chủ cũng bỏ mảnh cũ và không nạp lại từ máy chủ. */
  function fixVayRule() {
    try {
      var rule = ls(K_RULE);
      if (rule === '5') return false;
      var D = kdData(); if (!D) return false;
      ls(K_RULE, '5');
      var ids = rule === '4' ? ['vay_5', 'vay_6', 'vay_7'] : ['vay_1', 'vay_3', 'vay_4', 'vay_5', 'vay_6', 'vay_7'];
      var cur = dropList(), add = ids.filter(function (x) { return cur.indexOf(x) < 0; });
      ls(K_DROP, cur.concat(add).join(','));
      if (Array.isArray(D.owned_items)) ids.forEach(function (id) { var i = D.owned_items.indexOf(id); if (i >= 0) D.owned_items.splice(i, 1); });
      try { KD.save(); } catch (e) {}
      return true;
    } catch (e) { return false; }
  }
  try {
    setInterval(function () { if (!document.visibilityState || document.visibilityState === 'visible') pushProgress(); }, 60000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') pushProgress(); });
  } catch (e) {}

  /* GÓI THÁNG do máy chủ giữ (thanh toán đang đóng, gói chỉ đến từ quà ra mắt). App chỉ đọc lại: không có gói hợp lệ thì xóa gói cũ ở máy. */
  var TIER_MAP = { lu_khach: 't0', ket_noi: 't5', hanh_gia: 't1', tam_long: 't2', thu_ho: 't3', long_vuong: 't4' };
  function applySub(sub) {
    try {
      var D = kdData(); if (!D) return false;
      var id = sub && TIER_MAP[sub.tier], ch = false;
      if (id && id !== 't0' && /^\d{4}-\d\d-\d\d$/.test(sub.start || '') && /^\d{4}-\d\d-\d\d$/.test(sub.end || '')) {
        var c = D.sub;
        if (!c || c.tier !== id || c.start !== sub.start || c.end !== sub.end || c.auto !== false) {
          D.sub = { tier: id, start: sub.start, end: sub.end, auto: false, renewed: 0 }; ch = true;
        }
      } else if (D.sub) { delete D.sub; ch = true; }
      if (ch) { try { KD.save(); } catch (e) {} try { if (KD.refreshSub) KD.refreshSub(); } catch (e) {} try { window.dispatchEvent(new Event('kd-sub')); } catch (e) {} }
      return ch;
    } catch (e) { return false; }
  }
  /* QUÀ RA MẮT (1000 người đầu): máy chủ báo đúng một lần. Lưu lại, hiện ở Trạm điều phối khi người chơi vào tới đó. */
  var K_GIFT = 'kd_gift_pending';
  function gateOpen() { try { if (window.kdGateOpen) kdGateOpen(); } catch (e) {} }
  function gateCheck() { try { if (!ls(K_GIFT)) gateOpen(); } catch (e) {} }   /* không có quà chờ: mở Trạm */
  function gateOn() { try { return document.documentElement.classList.contains('kd-gate'); } catch (e) { return false; } }
  function noteGift(g) {
    try { if (g && (g.gold || g.bonus)) ls(K_GIFT, JSON.stringify({ gold: g.gold || 0, items: g.items || [], bonus: g.bonus || null, odds: g.odds || null, tier: g.tier || '', end: g.end || '', bonusOnly: g.bonusOnly ? 1 : 0 })); } catch (e) {}
    showGift();
  }
  var giftWait = 0;
  /* Màn mở hộp quà kiểu băng chuyền: chạm hộp Tri kỷ, hộp mở, dải món đồ lướt nhanh rồi chậm dần và dừng đúng món máy chủ đã bốc. */
  var GIFT_META = {
    ga_s_duck: { vn: 'Đĩa Vịt Vàng', en: 'Golden Duck Saucer', img: 'duck' },
    prop_phin: { vn: 'Cà Phê Phin Khói Bay Trái Tim', en: 'Phin Coffee, Heart Steam', t3d: 1 },
    prop_cocktail: { vn: 'Ly Cocktail Cyberpunk Tầng Sắc', en: 'Cyberpunk Layered Cocktail', t3d: 1 },
    mn_rainbow: { vn: 'Hiệu ứng Sao Thất Sắc', en: 'Rainbow Stars effect', rg: 1 }
  };
  var GIFT_SVG = {
    glass: '<path d="M5 17h32a3 3 0 013 3v6a5 5 0 01-5 5h-6a5 5 0 01-4-2l-1-1.5a2 2 0 00-3 0L20 31a5 5 0 01-4 2h-6a5 5 0 01-5-5v-6a3 3 0 013-3z" fill="#7be0ff"/><path d="M9 21h8M25 21h8" stroke="#0b2b4a" stroke-width="2.4" stroke-linecap="round"/>',
    cup: '<path d="M10 16h20v10a8 8 0 01-8 8h-4a8 8 0 01-8-8z" fill="#f4cf7a"/><path d="M30 19h3a4 4 0 010 8h-3" fill="none" stroke="#f4cf7a" stroke-width="3"/><path d="M16 12c-2-2 2-4 0-6M23 12c-2-2 2-4 0-6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>'
  };
  /* Tủ Tri kỷ: tk_01..tk_36 (hạng c r e l theo số) và 6 nhân vật hiếm tk_37..tk_42. Phải khớp shared/kd_tri_ky.js và máy chủ. */
  var TK_NAMES = ['Gấu Bông Nâu', 'Tai Nghe DJ Neon', 'Micro Vàng Ngôi Sao', 'Gấu Bông Phi Hành Gia', 'Thỏ Bông Sao', 'Cánh Hoa Bay Quanh', 'Cáo Bông Lửa', 'Rồng Xanh Bông', 'Vệ Tinh Mini', 'Hành Tinh Nhỏ', 'Sao Băng Nhỏ', 'Trái Tim Bay Quanh', 'Đom Đóm Ánh Sáng', 'Bướm Thiên Đàng', 'Tàn Lửa Địa Ngục', 'Nốt Nhạc Bay Quanh', 'Áo Choàng Huyết Tộc', 'Kiếm Gỗ Sao',
    'Vòng Song Nguyệt', 'Quả Cầu Disco', 'Vòng Nguyệt Quế Vàng', 'Thánh Giá Ánh Sáng', 'Cánh Bướm Pha Lê', 'Vương Miện Hoa Hồng', 'Cánh Dơi Đỏ', 'Bó Hoa Cầu Vồng', 'Hạt Lượng Tử', 'Vòng Hào Quang Thiên Đàng',
    'Gấu Bông Thiên Thần', 'Kiếm Quang', 'Kiếm Bóng Tối', 'Cung Tên Tình Yêu', 'Súng Laser Điện Tử', 'Tia Sét Lượng Tử', 'Đôi Cánh Thiên Thần Ánh Sáng', 'Đôi Cánh Huyết Tộc'];
  var TK_CH = [['anhsang', 'Thiên Thần Ánh Sáng'], ['bongtoi', 'Thiên Thần Bóng Tối'], ['huyettoc', 'Bá Tước Huyết Tộc'], ['luongtu', 'Phi Hành Gia Lượng Tử'], ['dj', 'DJ Neon Thiên Hà'], ['tinhyeu', 'Thần Tình Yêu']];
  var GIFT_RAR = {
    c: { vn: 'Thường', en: 'Common', c: '#8da3cf' },
    r: { vn: 'Hiếm', en: 'Rare', c: '#3b8be8' },
    e: { vn: 'Cực hiếm', en: 'Epic', c: '#9b5cf0' },
    l: { vn: 'Huyền thoại', en: 'Legendary', c: '#f0a800' },
    x: { vn: 'Nhân vật hiếm', en: 'Rare character', c: '#ee4d87' }
  };
  function tkInfo(id) {
    var m = /^tk_(\d\d)$/.exec(id || ''); if (!m) return null; var n = +m[1], p = m[1];
    if (n >= 37 && n <= 42) { var ch = TK_CH[n - 37]; return { id: id, name: ch[1], img: 'assets/tk/c_' + ch[0] + '_o.webp', r: 'x', ch: true }; }
    if (n < 1 || n > 36) return null;
    return { id: id, name: TK_NAMES[n - 1], img: 'assets/tk/i' + p + '.webp', r: n <= 18 ? 'c' : n <= 28 ? 'r' : n <= 34 ? 'e' : 'l' };
  }
  var TK_BY_R = { c: [], r: [], e: [], l: [], x: [] };
  (function () { for (var n = 1; n <= 42; n++) { var t = tkInfo('tk_' + (n < 10 ? '0' : '') + n); if (t) TK_BY_R[t.r].push(t); } })();
  function giftIcon(id, sz) { sz = sz || 46; return '<span style="flex:none;width:' + Math.round(sz * 1.35) + 'px;display:flex;justify-content:center">' + giftIcon0(id, sz) + '</span>'; }
  function giftIcon0(id, sz) {
    sz = sz || 46; var m = GIFT_META[id] || {};
    /* đồ uống trong cửa hàng: ảnh 3D thật ở assets/tram_items/<mã>.webp (cùng ảnh Cửa hàng và Tủ đồ đang dùng) */
    /* hiệu ứng mini: vẽ đúng hiệu ứng động của app (lớp .kdr-mini quanh một viên avatar nhỏ), không dùng hình vẽ tạm */
    if (m.rg) { try { var ri = window.KD_RADAR_ITEMS && KD_RADAR_ITEMS.find(id); if (ri && ri.cls) { KD_RADAR_ITEMS.injectCss(); return '<span style="position:relative;flex:none;display:block;width:' + sz + 'px;height:' + sz + 'px"><span style="position:absolute;inset:6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#b8b0f0,#4a3d95)"></span><i class="kdr-mini ' + ri.cls + '"><b></b><b></b><b></b></i></span>'; } } catch (e) {} }
    if (m.t3d) return '<img src="assets/tram_items/' + id + '.webp" alt="" width="' + sz + '" height="' + sz + '" style="flex:none;width:' + sz + 'px;height:' + sz + 'px;object-fit:contain">';
    if (m.img) return '<img src="assets/art/ship2/th_' + m.img + '.webp" alt="" width="' + sz + '" height="' + sz + '" style="flex:none;width:' + sz + 'px;height:' + sz + 'px;object-fit:contain">';
    return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 42 42" aria-hidden="true" style="flex:none">' + (GIFT_SVG[m.ic] || GIFT_SVG.glass) + '</svg>';
  }
  function gsfx(n, a) { try { if (window.KDSfx && KDSfx.play) KDSfx.play(n, a); } catch (e) {} }
  function showGift() {
    try {
      var raw = ls(K_GIFT); if (!raw) return;
      if (!/tram_dieu_phoi\.html/.test(location.pathname) || document.getElementById('kd-gift')) return;
      /* một việc một lúc: màn chọn âm thanh hoặc cảnh mở màn đang chạy thì chờ chúng xong rồi mới hiện quà */
      if (document.getElementById('kd-snd-choice') || document.getElementById('kd-open')) { if ((giftWait = (giftWait || 0) + 1) < 900) setTimeout(showGift, 800); return; }
      var g = jparse(raw); if (!g) { ls(K_GIFT, null); return; }
      var en = !!(window.KDLang && KDLang.lang && KDLang.lang() === 'en');
      var G = function (v, e) { return en ? e : v; };
      var F = '\'Be Vietnam Pro\',system-ui,sans-serif';
      var calm = false; try { calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
      var win = g.bonus && tkInfo(g.bonus.id);
      var fixed = (Array.isArray(g.items) ? g.items : []).filter(function (x) { return GIFT_META[x]; });
      var end = String(g.end || '').split('-').reverse().join('/');
      var od = g.odds || { c: 70, r: 22, e: 6.5, l: 1, x: 0.5 };
      var pc = function (v) { var t = String(Math.round(v * 10) / 10); return (en ? t : t.replace('.', ',')) + '%'; };
      var oddsTxt = G('Tỉ lệ: ', 'Odds: ') + ['c', 'r', 'e', 'l', 'x'].map(function (k) { return (en ? GIFT_RAR[k].en : GIFT_RAR[k].vn) + ' ' + pc(od[k] || 0); }).join(', ');
      var RN = function (k) { var r = GIFT_RAR[k] || GIFT_RAR.c; return en ? r.en : r.vn; };

      if (!document.getElementById('kd-gift-css')) {
        var st = document.createElement('style'); st.id = 'kd-gift-css';
        st.textContent = '@keyframes kdgFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}'
          + '@keyframes kdgShake{0%,100%{transform:rotate(0)}15%{transform:rotate(-8deg) scale(1.04)}30%{transform:rotate(7deg) scale(1.07)}45%{transform:rotate(-6deg) scale(1.1)}60%{transform:rotate(5deg) scale(1.12)}80%{transform:rotate(-3deg) scale(1.14)}}'
          + '@keyframes kdgBurst{0%{transform:translate(0,0) scale(.3);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1);opacity:0}}'
          + '@keyframes kdgPop{0%{transform:translateY(14px) scale(.94);opacity:0}100%{transform:none;opacity:1}}'
          + '@keyframes kdgGlow{0%,100%{box-shadow:0 0 0 1px var(--rc),0 0 20px var(--rc)}50%{box-shadow:0 0 0 2px var(--rc),0 0 44px var(--rc)}}'
          + '#kd-gift .kdg-card{display:flex;align-items:center;gap:12px;padding:8px 12px 8px 8px;border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.05));border:1px solid rgba(170,150,255,.32);text-align:left;animation:kdgPop .45s both}'
          + '#kd-gift .kdg-card b{display:block;font:800 14px/1.25 ' + F + ';text-wrap:balance}'
          + '#kd-gift .kdg-card span.s{display:block;margin-top:2px;font:600 13px/1.35 ' + F + ';color:#f0d596;text-wrap:pretty}'
          + '#kd-gift .kdg-view{position:relative;width:100vw;margin-left:calc(50% - 50vw);height:128px;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);background:rgba(255,255,255,.04);border-top:1px solid rgba(255,255,255,.12);border-bottom:1px solid rgba(255,255,255,.12)}'
          + '#kd-gift .kdg-strip{position:absolute;left:0;top:10px;display:flex;gap:8px;will-change:transform}'
          + '#kd-gift .kdg-t{flex:none;width:92px;height:108px;border-radius:12px;display:flex;align-items:center;justify-content:center;border-bottom:5px solid var(--rc);background:linear-gradient(180deg,rgba(255,255,255,.04),var(--rb));transition:opacity .5s,transform .5s,box-shadow .5s}'
          + '#kd-gift .kdg-t img{width:74px;height:74px;object-fit:contain;pointer-events:none}'
          + '#kd-gift .kdg-t.dim{opacity:.3}'
          + '#kd-gift .kdg-t.win{transform:scale(1.1);box-shadow:0 0 0 2px var(--rc),0 0 34px var(--rc);z-index:2}'
          + '#kd-gift .kdg-mark{position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;background:#ffe596;box-shadow:0 0 12px #ffcf5a;z-index:3}'
          + '#kd-gift .kdg-mark:before,#kd-gift .kdg-mark:after{content:"";position:absolute;left:-6px;border:7.5px solid transparent}'
          + '#kd-gift .kdg-mark:before{top:0;border-top-color:#ffe596;border-bottom:0}'
          + '#kd-gift .kdg-mark:after{bottom:0;border-bottom-color:#ffe596;border-top:0}'
          + '#kd-gift.kdg-tight .kdg-view{height:96px}#kd-gift.kdg-tight .kdg-strip{top:8px}#kd-gift.kdg-tight .kdg-t{height:80px}#kd-gift.kdg-tight .kdg-t img{width:58px;height:58px}'
          + '#kd-gift.kdg-tight .kdg-card{padding:5px 10px 5px 6px;gap:10px}#kd-gift.kdg-tight .kdg-card b{font-size:13px}#kd-gift.kdg-tight .kdg-card span.s{font-size:12px;margin-top:1px;line-height:1.25}'
          + '#kd-gift.kdg-tight .kdg-odds{display:none}#kd-gift.kdg-tight .kdg-h{margin:8px 0 4px!important}#kd-gift.kdg-tight .kdg-grid{gap:4px!important}#kd-gift.kdg-tight .kdg-ok{margin-top:8px!important;min-height:44px!important}#kd-gift.kdg-tight #kd-gift-res{margin-top:8px!important}'
          + '#kd-gift.kdg-tiny .kdg-view{height:84px}#kd-gift.kdg-tiny .kdg-t{height:68px}#kd-gift.kdg-tiny .kdg-t img{width:48px;height:48px}#kd-gift.kdg-tiny .kdg-card span.s{display:none}'
          + '@media (prefers-reduced-motion:reduce){#kd-gift *{animation:none!important;transition:none!important}}';
        document.head.appendChild(st);
      }

      var o = document.createElement('div'); o.id = 'kd-gift'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'kd-gift-t');
      o.style.cssText = 'position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:max(14px,env(safe-area-inset-top)) 20px max(14px,env(safe-area-inset-bottom));overflow-y:auto;background:radial-gradient(ellipse at 50% 30%,#2a2062,#0c0824 78%);font-family:' + F + ';color:#fff';
      var wrap = document.createElement('div'); wrap.style.cssText = 'max-width:330px;width:100%;box-sizing:border-box;text-align:center;position:relative;margin:auto';
      o.appendChild(wrap);
      /* co giãn theo chiều cao màn thật: web có thanh địa chỉ thấp hơn app, nên không cài chết kích cỡ */
      var fitGift = function () { var h = window.innerHeight || 800; o.classList.toggle('kdg-tight', h < 780); o.classList.toggle('kdg-tiny', h < 600); };
      fitGift(); window.addEventListener('resize', fitGift);
      /* khóa màn hình: chưa nhận quà xong thì không thoát được (nút Back, vuốt kéo, chạm ra ngoài đều vô hiệu) */
      var locked = true;
      function backTrap() { if (locked) { try { history.pushState({ kdg: 1 }, '', location.href); } catch (e) {} } }
      try { history.pushState({ kdg: 1 }, '', location.href); } catch (e) {}
      window.addEventListener('popstate', backTrap);
      document.addEventListener('backbutton', function (ev) { if (locked) { try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {} } }, true);
      o.addEventListener('touchmove', function (ev) { if (locked && !ev.target.closest('#kd-gift-res')) ev.preventDefault(); }, { passive: false });
      o.addEventListener('click', function (ev) { if (ev.target === o) ev.stopPropagation(); });
      function unlock() { locked = false; window.removeEventListener('popstate', backTrap); }

      /* ---- bước 1: hộp Tri kỷ, chạm để mở ---- */
      var s1 = document.createElement('div');
      s1.innerHTML = '<h2 id="kd-gift-t" style="margin:0 0 6px;font:800 22px/1.25 ' + F + ';color:#f4cf7a;text-shadow:0 2px 14px rgba(255,190,70,.35);text-wrap:balance">' + G('Quà dành cho 1000 người đầu tiên', 'A gift for the first 1,000 players') + '</h2>'
        + '<p style="margin:0 0 6px;font:500 13.5px/1.5 ' + F + ';color:#f2eeff;text-wrap:pretty">' + G('Cảm ơn bạn đã đồng hành từ những ngày đầu. Trong hộp có một món bí ẩn từ Tủ Tri kỷ.', 'Thank you for being here from day one. There is a mystery item from the Soulmate closet inside.') + '</p>'
        + '<button type="button" id="kd-gift-box" aria-label="' + G('Mở hộp quà', 'Open the gift box') + '" style="position:relative;display:block;margin:0 auto;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent;width:min(250px,66vw)">'
        + '<img id="kd-gift-boximg" src="assets/tk/rg_A.webp" alt="" width="250" style="display:block;width:100%;height:auto;filter:drop-shadow(0 14px 30px rgba(255,190,70,.35));animation:kdgFloat 2.6s ease-in-out infinite">'
        + '<img id="kd-gift-boxopen" src="assets/tk/rg_A_mo.webp" alt="" width="250" style="position:absolute;left:0;top:0;width:100%;height:auto;opacity:0;filter:drop-shadow(0 14px 30px rgba(255,190,70,.5));pointer-events:none"></button>'
        + '<p style="margin:6px 0 0;font:700 14px ' + F + ';color:#ffe596">' + G('Chạm vào hộp để mở', 'Tap the box to open it') + '</p>';
      wrap.appendChild(s1);
      document.body.appendChild(o);
      gateOpen();   /* màn quà đã phủ kín: bây giờ mới được lộ Trạm phía sau */

      var burstAt = function (el, n, col) {
        var r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        for (var i = 0; i < n; i++) {
          var p = document.createElement('i'); var a = Math.random() * 6.283, d = 70 + Math.random() * 160, sz = 7 + Math.random() * 10;
          p.style.cssText = 'position:fixed;left:' + cx + 'px;top:' + cy + 'px;width:' + sz + 'px;height:' + sz + 'px;margin:-' + sz / 2 + 'px;pointer-events:none;z-index:2147482100;background:' + (col || ['#ffe596', '#ff9bd0', '#8fe3ff', '#c9a8ff'][i % 4]) + ';clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);--x:' + Math.cos(a) * d + 'px;--y:' + Math.sin(a) * d + 'px;animation:kdgBurst ' + (0.9 + Math.random() * 0.6) + 's ease-out forwards';
          document.body.appendChild(p); (function (q) { setTimeout(function () { try { q.parentNode.removeChild(q); } catch (e) {} }, 1700); })(p);
        }
      };

      var done = false;
      var openBox = function () {
        if (done) return; done = true;
        var img = document.getElementById('kd-gift-boximg'), op = document.getElementById('kd-gift-boxopen');
        gsfx('tap');
        if (img && !calm) img.style.animation = 'kdgShake .5s ease-in-out';
        setTimeout(function () {
          if (op) { op.style.transition = 'opacity .15s'; op.style.opacity = '1'; } if (img) img.style.opacity = '0';
          gsfx('sparkle'); if (!calm) burstAt(op, 26);
          setTimeout(function () {
            s1.style.transition = 'opacity .3s'; s1.style.opacity = '0';
            setTimeout(function () { try { wrap.removeChild(s1); } catch (e) {} spin(); }, calm ? 0 : 240);
          }, calm ? 0 : 300);
        }, calm ? 0 : 320);
      };
      document.getElementById('kd-gift-box').onclick = openBox;

      /* ---- bước 2: dải món đồ lướt qua, dừng ở món đã bốc ---- */
      var spin = function () {
        o.style.alignItems = 'flex-start'; wrap.style.margin = '0 auto';
        var s2 = document.createElement('div');
        s2.innerHTML = '<h2 style="margin:0 0 12px;font:800 20px/1.25 ' + F + ';color:#f4cf7a;text-wrap:balance">' + G('Đang quay món bí ẩn', 'Spinning your mystery item') + '</h2>'
          + '<div class="kdg-view" id="kd-gift-view"><div class="kdg-mark"></div><div class="kdg-strip" id="kd-gift-strip"></div></div>'
          + '<p class="kdg-odds" style="margin:8px 0 0;font:600 14px/1.4 ' + F + ';color:#d8d0f5;text-wrap:balance">' + oddsTxt + '</p>'
          + '<div id="kd-gift-res" style="margin-top:14px"></div>';
        wrap.appendChild(s2);
        var strip = document.getElementById('kd-gift-strip'), view = document.getElementById('kd-gift-view');
        var wt = [['c', 52], ['r', 28], ['e', 13], ['l', 5], ['x', 2]];
        var rnd = function (n) { return Math.floor(Math.random() * n); };
        var pickFill = function () { var t = Math.random() * 100.5, k = 'c'; for (var i = 0; i < wt.length; i++) { if (t < wt[i][1]) { k = wt[i][0]; break; } t -= wt[i][1]; } var a = TK_BY_R[k]; return a[rnd(a.length)]; };
        var WIN_I = 100, N = 112, tiles = [];
        for (var i = 0; i < N; i++) tiles.push(i === WIN_I && win ? win : pickFill());
        var html = '';
        tiles.forEach(function (t, i) { var R = GIFT_RAR[t.r]; html += '<div class="kdg-t" data-i="' + i + '" style="--rc:' + R.c + ';--rb:' + R.c + '33"><img src="' + t.img + '" alt="" draggable="false"></div>'; });
        strip.innerHTML = html;
        var vw = view.clientWidth, STEP = 100, jitter = (Math.random() - 0.5) * 56;
        var finalX = vw / 2 - (WIN_I * STEP + 46 + jitter);
        strip.style.transform = 'translateX(' + (vw / 2 - 46) + 'px)';
        var showResult = function () {
          var wtile = strip.querySelector('[data-i="' + WIN_I + '"]');
          if (win) {
            var R = GIFT_RAR[win.r];
            Array.prototype.forEach.call(strip.children, function (c) { if (c !== wtile) c.classList.add('dim'); });
            if (wtile) { wtile.style.setProperty('--rc', R.c); wtile.classList.add('win'); if (!calm) burstAt(wtile, win.r === 'x' ? 64 : win.r === 'l' ? 46 : win.r === 'e' ? 32 : win.r === 'r' ? 22 : 10, win.r === 'c' ? null : R.c); }
            document.querySelector('#kd-gift .kdg-view').previousSibling.textContent = G('Bạn nhận được', 'You received');
          }
          if (win) { if (win.r === 'x' || win.r === 'l') { gsfx('victory'); setTimeout(function () { gsfx('unlock'); }, 350); } else if (win.r === 'e' || win.r === 'r') gsfx('unlock'); else gsfx('coin'); } else gsfx('coin');
          var res = document.getElementById('kd-gift-res'), h = '';
          var cardHtml = function (ic, ttl, sub, st2) { if (ic.indexOf('<img') === 0) ic = '<span style="flex:none;width:49px;display:flex;justify-content:center">' + ic + '</span>'; return '<div class="kdg-card" style="' + (st2 || '') + '">' + ic + '<span style="min-width:0"><b>' + ttl + '</b><span class="s">' + sub + '</span></span></div>'; };
          if (win) { var R2 = GIFT_RAR[win.r]; h += '<div class="kdg-card" style="--rc:' + R2.c + ';border:1.5px solid ' + R2.c + ';background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.05));animation:kdgPop .45s both,kdgGlow 1.8s ease-in-out infinite .45s"><img src="' + win.img + '" alt="" width="64" height="64" style="flex:none;width:64px;height:64px;object-fit:contain"><span style="min-width:0"><span style="display:inline-block;margin-bottom:3px;padding:1px 9px;border-radius:99px;background:' + R2.c + ';color:#fff;font:800 11.5px ' + F + '">' + RN(win.r) + '</span><b style="font-size:15.5px">' + win.name + '</b><span class="s">' + G('Đã vào Tủ Tri kỷ của bạn', 'Added to your Soulmate closet') + '</span></span></div>'; }
          if (g.bonusOnly) {
            h += '<button type="button" id="kd-gift-ok" class="kdg-ok" style="position:sticky;bottom:10px;z-index:2;margin-top:14px;width:100%;min-height:46px;border:0;border-radius:999px;background:linear-gradient(180deg,#ffe596,#f0a93c);color:#2c1c4a;font:800 16px ' + F + ';cursor:pointer;box-shadow:inset 0 2px 0 rgba(255,255,255,.55),0 8px 24px rgba(240,169,60,.35)">' + G('Xong', 'Done') + '</button>';
          } else {
          h += '<p class="kdg-h" style="margin:12px 0 6px;font:700 12.5px ' + F + ';color:#ffe596;text-align:left">' + G('Bạn cũng nhận được', 'You also get') + '</p><div class="kdg-grid" style="display:grid;gap:6px">';
          if (g.tier) h += cardHtml('<img src="assets/gift/qt_tamlong.webp" alt="" width="36" height="36" style="flex:none;width:36px;height:36px;object-fit:contain">', G('Gói ', 'Pack: ') + (en ? 'Dragon Seeker' : 'Tầm Long'), G('Gói hội viên, trị giá 79.000đ. Dùng đến hết ngày ' + end, 'Membership pack, worth 79,000 VND. Active until ' + end), 'padding:5px 10px 5px 6px');
          fixed.forEach(function (id) { var m = GIFT_META[id]; h += cardHtml(giftIcon(id, 36), en ? m.en : m.vn, m.img ? G('Phi thuyền, sẽ gắn sẵn cho bạn', 'A ship, set up for you') : m.rg ? G('Hiệu ứng quanh avatar, sẽ gắn sẵn cho bạn', 'Effect around your avatar, set up for you') : G('Uống trong Tủ đồ', 'Drink it from the Closet'), 'padding:5px 10px 5px 6px'); });
          h += cardHtml('<img src="assets/gift/qt_coin.webp" alt="" width="36" height="36" style="flex:none;width:36px;height:36px;object-fit:contain">', '+' + g.gold + ' Coin', G('Đã vào ví của bạn', 'Already in your wallet'), 'padding:5px 10px 5px 6px') + '</div>';
          h += '<button type="button" id="kd-gift-ok" class="kdg-ok" style="position:sticky;bottom:10px;z-index:2;margin-top:14px;width:100%;min-height:46px;border:0;border-radius:999px;background:linear-gradient(180deg,#ffe596,#f0a93c);color:#2c1c4a;font:800 16px ' + F + ';cursor:pointer;box-shadow:inset 0 2px 0 rgba(255,255,255,.55),0 8px 24px rgba(240,169,60,.35)">' + G('Gắn hết và bắt đầu', 'Set up all and start') + '</button>';
          }
          res.innerHTML = h;
          var ok = document.getElementById('kd-gift-ok');
          var closeGift = function () { unlock(); ls(K_GIFT, null); try { o.parentNode.removeChild(o); } catch (e) {} };
          /* Gắn hết: phi thuyền vào chỗ phi thuyền, hiệu ứng mini vào chỗ hiệu ứng. Ly nước không "gắn", người chơi uống trong Tủ đồ. */
          var equipping = false;
          ok.onclick = function () {
            if (equipping) return;
            if (g.bonusOnly) { closeGift(); return; }
            equipping = true; ok.disabled = true; ok.style.opacity = '.85'; ok.textContent = G('Đang gắn…', 'Setting up…');
            var saved = false;
            var applyTo = function (dd) {
              dd.owned_items = Array.isArray(dd.owned_items) ? dd.owned_items : [];
              dd.equipped = dd.equipped || {};
              fixed.forEach(function (id) { if (dd.owned_items.indexOf(id) < 0) dd.owned_items.push(id); });
              if (fixed.indexOf('ga_s_duck') >= 0) { var u = {}, old = dd.equipped.ufo || {}; Object.keys(old).forEach(function (k) { u[k] = old[k]; }); u.hull = 'ga_s_duck'; dd.equipped.ufo = u; }
              if (fixed.indexOf('mn_rainbow') >= 0) dd.equipped.mini = 'mn_rainbow';
              dd.gift_seen = Array.isArray(dd.gift_seen) ? dd.gift_seen : []; fixed.forEach(function (id) { if (dd.gift_seen.indexOf(id) < 0) dd.gift_seen.push(id); });
            };
            try {
              var dd = window.KD && KD.data;
              if (dd && !window.__kdFrozen) { applyTo(dd); KD.save(); saved = true; }
              else if (window.KD && KD.guard && KD.guard.KEYS) {
                /* Trạm đang bị khóa ghi (khung ẩn vừa cấp dữ liệu, chờ nạp lại): KD.save() sẽ lặng lẽ bỏ qua, nên ghi thẳng vào bản đã lưu rồi nạp lại */
                var K = KD.guard.KEYS, d2 = JSON.parse(localStorage.getItem(K.data) || 'null');
                if (d2 && typeof d2 === 'object') {
                  applyTo(d2); var raw2 = JSON.stringify(d2), sg2 = KD.guard.sign(raw2);
                  localStorage.setItem(K.data, raw2); localStorage.setItem(K.sig, sg2); localStorage.setItem(K.backup, JSON.stringify({ raw: raw2, sig: sg2 }));
                  saved = true;
                }
              }
            } catch (e) {}
            /* gắn xong thật rồi mới đi tiếp: lưu máy, đẩy lên máy chủ, rồi nạp lại Trạm để phi thuyền/hiệu ứng hiện đúng ngay */
            var finish = function () {
              ok.textContent = G('Đã gắn ✓', 'Done ✓');
              setTimeout(function () { closeGift(); if (saved) { try { location.reload(); } catch (e) {} } }, calm ? 0 : 450);
            };
            var fin = false, once = function () { if (fin) return; fin = true; finish(); };
            setTimeout(once, 2500);   /* mạng chậm thì vẫn đi tiếp, dữ liệu đã nằm trong máy và sẽ đồng bộ sau */
            try { flush().then(once, once); } catch (e) { once(); }
          };
          try { ok.focus(); } catch (e) {}
        };
        if (calm || !win) { strip.style.transform = 'translateX(' + finalX + 'px)'; showResult(); return; }
        /* quay 15 giây: đầu rất nhanh, càng về cuối càng chậm; khoảng 4 món cuối trôi qua từng món một trong ~6 giây rồi mới dừng hẳn */
        var T0 = 3000, K0 = 3, from = vw / 2 - 46, dist = from - finalX, tStart = 0, lastTi = -9, lastTick = 0;
        var frame = function (now) {
          if (!tStart) tStart = now;
          var u = Math.min(1, (now - tStart) / T0);
          var cx = from - dist * (1 - Math.pow(1 - u, K0));
          strip.style.transform = 'translateX(' + cx + 'px)';
          var ti = Math.floor((vw / 2 - cx) / STEP);   /* mỗi lần một ô đi qua vạch vàng: một tiếng tích (tối đa ~14 tiếng mỗi giây) */
          if (ti !== lastTi) { lastTi = ti; if (now - lastTick > 70) { lastTick = now; gsfx('tap'); } }
          if (u < 1) requestAnimationFrame(frame); else showResult();
        };
        setTimeout(function () { requestAnimationFrame(frame); }, 300);
      };
    } catch (e) {}
  }
  try { if (gateOn()) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showGift); else showGift(); } setTimeout(showGift, 1600); } catch (e) {}

  /* Tài khoản đã chơi (máy chủ có ngày hoạt động hoặc mốc Vô Ngã) đăng nhập trên máy chưa từng chạy hướng dẫn người mới (đổi máy, cài lại app):
     đánh dấu xong phần hướng dẫn để app không dẫn lại từng bước như người mới. Hồ sơ cơ thể và thiết bị vẫn nằm trong máy nên chỉ hỏi lại hai màn đó. */
  function markReturning(j) {
    try {
      if (!j || ls('kdrive_flow') || ls('kdrive_flow_init') === '1') return;
      var days = j.vonga && Array.isArray(j.vonga.days) ? j.vonga.days.length : 0;
      if (!(Number(j.act_days) >= 1 || days >= 1)) return;
      ls('kdrive_flow', 'done'); ls('kdrive_flow_init', '1'); ls('kdrive_setup_welcome', '1'); ls('kdrive_goals_intro', '1'); ls('kd_orb_seen', '1');
      ls('kd_restored_acct', '1');
    } catch (e) {}
  }
  /* tải trạng thái chính thức từ máy chủ: coin, đồ, gói, chuỗi ngày, mốc Vô Ngã */
  var giftTried = false;
  /* QUAY BÙ HỘP TRI KỶ: tài khoản đã nhận quà bản cũ (chưa có hộp) được bốc 1 món, máy chủ chỉ cho đúng một lần mỗi tài khoản. */
  var bonusTried = false;
  function tryBonus(mno) {
    try {
      var key = 'kd_lgb_' + (mno > 0 ? mno : 'x');
      if (bonusTried || ls(key) === '1') return false;
      bonusTried = true;
      api('POST', '/v1/gift/bonus', {}).then(function (g) {
        if (!g || g.status !== 200 || !g.json) return;
        ls(key, '1');
        if (g.json.bonus) { noteGift({ gold: 0, items: [], bonus: g.json.bonus, odds: g.json.odds || null, tier: '', end: '', bonusOnly: 1 }); try { bootstrap(); } catch (e) {} }
      }).catch(function () {}).then(gateCheck);
      return true;
    } catch (e) { return false; }
  }
  /* ĐỢT RESET: máy chủ gửi kèm "mã đợt" (epoch). Máy chủ vừa reset mà máy này còn dữ liệu cũ của lần chơi trước
     (tài khoản trên máy chủ còn trống, máy lại có tiến trình) thì xóa sạch dữ liệu cũ trên máy rồi nạp lại từ đầu,
     để không đẩy đồ cũ lên máy chủ mới. Tài khoản đã chơi trên máy chủ mới thì không bao giờ bị xóa. */
  var K_EPOCH = 'kd_epoch';
  function epochCheck(j) {
    try {
      var e = j && typeof j.epoch === 'string' ? j.epoch : '';
      if (!e || ls(K_EPOCH) === e) return false;
      var nd = j.vonga && Array.isArray(j.vonga.days) ? j.vonga.days.length : 0;
      var srvFresh = !(Number(j.act_days) >= 1 || nd >= 1);
      var D = kdData();
      var hasLocal = ls('kdrive_flow') === 'done' || !!(D && Number(D.act_days) >= 1);
      if (!(srvFresh && hasLocal)) { ls(K_EPOCH, e); return false; }
      var dev = ls('kd_device_id');
      try { localStorage.clear(); } catch (x) {}
      try { sessionStorage.clear(); } catch (x) {}
      if (dev) ls('kd_device_id', dev);
      ls(K_EPOCH, e);
      try { location.reload(); } catch (x) {}
      return true;
    } catch (x) { return false; }
  }
  function bootstrap() {
    return api('POST', '/v1/bootstrap', {}).then(function (r) {
      if (r.status === 200 && r.json) {
        if (epochCheck(r.json)) return null;   /* máy chủ vừa reset: đã xóa dữ liệu cũ trên máy, trang đang nạp lại */
        ls(K_STATE, JSON.stringify(r.json));
        if (r.json.radar_code) ls('kd_radar_code', r.json.radar_code);
        { var mno = Math.floor(Number(r.json.member_no)); if (mno > 0) ls('kd_member_no', String(mno)); }   /* số thành viên cố định: nhớ trên máy để trang đăng nhập hiện lại */
        if (r.json.subscription && r.json.subscription.tier) ls('kd_plan_tier', r.json.subscription.tier);
        applySub(r.json.subscription);
        var gotGift = !!r.json.launch_gift, willWelcome = r.json.welcome_gift_claimed === false && !giftTried;
        if (gotGift) noteGift(r.json.launch_gift);
        var bonusGo = gotGift ? false : tryBonus(Math.floor(Number(r.json.member_no)));
        if (!willWelcome) { ls('kd_gift_checked', ls('kdrive_user_email') || '1'); if (!gotGift && !bonusGo) gateCheck(); }   /* đã biết chắc có quà hay không: quà hiện thì tự mở cổng, không có thì mở Trạm */
        mirror(r.json.coins, invItems(r.json));
        restoreDays(r.json.vonga);
        if (ls(K_GRS) !== '1') restoreGameKeys(r.json.progress && r.json.progress.game);
        markReturning(r.json);
        try { var D0 = kdData(), ad = Math.round(Number(r.json.act_days)); if (D0 && ad > (parseInt(D0.act_days, 10) || 0)) { D0.act_days = ad; KD.save(); } } catch (e) {}   /* ngày hoạt động: máy chủ đếm từ ngày có nhận thưởng, máy chỉ nâng lên */
        if (kdData()) { restoreProgress(r.json); progReady = true; setTimeout(pushProgress, 4000); }
        /* chưa nhận quà chào mừng thì xin một lần (máy chủ tự chặn nhận trùng) */
        if (r.json.welcome_gift_claimed === false && !giftTried) {
          giftTried = true;
          return api('POST', '/v1/gift/welcome', {}).then(function (g) { return (g.status === 200 || g.status === 409) ? bootstrap() : r.json; });
        }
        return r.json;
      }
      gateCheck(); return null;
    }, function () { gateCheck(); return null; });
  }
  /* chép Coin và đồ của máy chủ về máy. Chỉ chép khi không còn việc nào đang chờ gửi, để không làm số Coin nhảy lùi. */
  var pending = 0;
  function mirror(coins, items) { try { if (pending > 0 || queue().length || xq().length) return; if (window.KD && KD.srvMirror) KD.srvMirror(coins, items); } catch (e) {} }
  function invItems(s) { var a = []; try { (s.inventory || []).forEach(function (x) { if (x && (x.category === 'item' || x.category === 'ufo')) a.push(x.item_id); }); } catch (e) {} return a; }
  function state() { return jparse(ls(K_STATE) || ''); }

  /* gọi ngay sau đăng nhập, truyền idToken lấy từ GoogleAuth.signIn(). Đăng nhập rồi tải trạng thái. */
  function sync(idToken) {
    if (!API_URL || !idToken) return Promise.resolve(null);
    return login(idToken).then(function (tok) { return tok ? bootstrap().then(function (s) { flush().then(syncDays); return s; }) : null; });
  }

  /* ----- hàng đợi báo việc đã xong: mất mạng thì giữ lại, có mạng gửi bù. Mỗi việc có mã riêng nên gửi lại không bị cộng đôi. ----- */
  function queue() { var q = jparse(ls(K_Q) || '[]'); return Array.isArray(q) ? q : []; }
  function saveQ(q) { ls(K_Q, q.length ? JSON.stringify(q.slice(-200)) : null); }
  var flushing = false;
  function flush() { return retryBuys().then(flushMain, flushMain); }
  function flushMain() {
    if (!API_URL || flushing || !loggedIn()) return Promise.resolve(0);
    var q = queue(); if (!q.length) return flushX();
    flushing = true;
    var left = [], sent = 0;
    return q.reduce(function (p, item) {
      return p.then(function () {
        return api('POST', '/v1/action/claim', item).then(function (r) {
          if (r.status === 200 || r.status === 409 || (r.status >= 400 && r.status < 500 && r.status !== 401 && r.status !== 429)) sent++;   /* đã xử lý xong, bỏ khỏi hàng đợi */
          else left.push(item);
        });
      });
    }, Promise.resolve()).then(function () { saveQ(left); flushing = false; return flushX().then(function () { return sent; }); }, function () { flushing = false; return 0; });
  }

  /* báo "vừa xong việc X". source: measure, ring_water/fire/wind, record_*, evening_chore, quick_test, side_job, self_care, onboarding, care_companion.
     opts: sub_key, level, stars, is_probation, started_before_midnight, day_vn, done_at, id (mã riêng nếu muốn). Trả về phản hồi máy chủ (có coins) hoặc null nếu đang chờ gửi bù. */
  function claim(source, opts) {
    if (!API_URL || !loggedIn()) return Promise.resolve(null);
    opts = opts || {};
    var body = {};
    for (var k in opts) if (Object.prototype.hasOwnProperty.call(opts, k) && k !== 'id') body[k] = opts[k];
    body.source = source;
    body.claim_id = opts.id || [opts.day_vn || '', source, opts.sub_key || '', opts.stars || opts.level || ''].join(':');
    pending++;
    return api('POST', '/v1/action/claim', body).then(function (r) {
      pending--;
      if (r.status === 200 && r.json) { if (r.json.coins) mirror(r.json.coins); return r.json; }
      if (r.status === 0 || r.status >= 500 || r.status === 429) { var q = queue(); q.push(body); saveQ(q); }
      return null;
    }, function (e) { pending--; throw e; });
  }

  /* mua một món qua máy chủ. App đã trừ Coin trên máy trước cho nhanh; nếu máy chủ không đồng ý thì gọi rollback(lý do) để hoàn lại.
     Trả về promise true/false. Không có mạng thì không mua được (rollback 'net'). */
  /* Mua đồ: mỗi lần mua có mã giao dịch riêng, ghi vào hàng đợi trên máy TRƯỚC khi gọi máy chủ. Tắt app giữa chừng thì lần mở sau gửi lại đúng mã đó
     (máy chủ chống trùng theo mã nên không trừ hai lần). rb = máy đã hoàn tạm vì rớt mạng, nếu máy chủ thật ra đã ghi thì cấp lại đồ. */
  var K_BQ = 'kd_srv_bq', retrying = false;
  function bq() { var a = jparse(ls(K_BQ) || '[]'); return Array.isArray(a) ? a : []; }
  function saveBq(a) { ls(K_BQ, a.length ? JSON.stringify(a.slice(-30)) : null); }
  function bqDrop(tx) { saveBq(bq().filter(function (e) { return e && e.tx !== tx; })); }
  function bqMark(tx) { saveBq(bq().map(function (e) { if (e && e.tx === tx) e.rb = 1; return e; })); }
  function grantLocal(id) {
    try {
      var D = kdData(); if (!D) return false;
      var isM = !!(window.KD_MASCOTS && KD_MASCOTS[id]), key = isM ? 'owned_mascots' : 'owned_items';
      if (!Array.isArray(D[key])) D[key] = [];
      if (D[key].indexOf(id) < 0) { D[key].push(id); KD.save(); }
      return true;
    } catch (e) { return false; }
  }
  function revokeLocal(id) {
    try {
      var D = kdData(); if (!D) return false;
      ['owned_items', 'owned_mascots'].forEach(function (key) { if (Array.isArray(D[key])) { var i = D[key].indexOf(id); if (i >= 0) D[key].splice(i, 1); } });
      if (D.equipped && typeof D.equipped === 'object') Object.keys(D.equipped).forEach(function (k) { if (D.equipped[k] === id) D.equipped[k] = ''; });
      if (D.active_mascot === id) D.active_mascot = 'pig';
      KD.save();
      return true;
    } catch (e) { return false; }
  }
  function retryBuys() {
    var q = bq();
    if (!API_URL || retrying || !loggedIn() || !q.length || !kdData()) return Promise.resolve(0);
    retrying = true;
    var done = 0;
    return q.reduce(function (p, e) {
      return p.then(function (stop) {
        if (stop) return true;
        if (!e || !e.id || !e.tx || Date.now() - (e.t || 0) > 7 * 86400000) { if (e && e.tx) bqDrop(e.tx); return false; }
        pending++;
        return api('POST', '/v1/shop/buy', { item_id: e.id, tx_id: e.tx }).then(function (r) {
          pending--;
          if (r.status === 200 || r.status === 409) { bqDrop(e.tx); grantLocal(e.id); if (r.json && r.json.coins) mirror(r.json.coins); done++; return false; }
          if (r.status === 0 || r.status >= 500 || r.status === 401 || r.status === 429) return true;   /* chưa có mạng: để lần sau */
          bqDrop(e.tx); if (!e.rb) revokeLocal(e.id); done++;   /* máy chủ từ chối hẳn: gỡ đồ khỏi máy, số Coin thật về lại ở lần tải trạng thái sau */
          return false;
        }, function () { pending--; return true; });
      });
    }, Promise.resolve(false)).then(function () { retrying = false; if (done) bootstrap(); return done; }, function () { retrying = false; return 0; });
  }
  function buyItem(id, rollback) {
    if (!API_URL || !loggedIn()) return Promise.resolve(true);
    var tx = 'tx_' + id + '_' + Date.now() + '_' + Math.floor(Math.random() * 1e6);
    var q = bq(); q.push({ id: id, tx: tx, t: Date.now() }); saveBq(q);
    pending++;
    return api('POST', '/v1/shop/buy', { item_id: id, tx_id: tx }).then(function (r) {
      pending--;
      if (r.status === 200 && r.json) { bqDrop(tx); mirror(r.json.coins); return true; }
      if (r.status === 409) { bqDrop(tx); mirror(null, [id]); return true; }   /* máy chủ đã ghi món này rồi */
      var net = r.status === 0 || r.status >= 500;
      if (net) bqMark(tx); else bqDrop(tx);
      try { rollback && rollback(net ? 'net' : ((r.json && r.json.error) || 'refused')); } catch (e) {}
      return false;
    }, function (e) { pending--; throw e; });
  }

  /* đổi vàng sang xanh khi trả phí tàu: ship_main (3 vàng), ship_return, ship_return_side (0,5 vàng). 1 vàng = 1 xanh, máy chủ tính.
     Mã giao dịch theo ngày + loại nên gửi lại bao nhiêu lần cũng chỉ tính một lần. Không có mạng thì để dành, gửi bù sau. */
  function xq() { var a = jparse(ls(K_XQ) || '[]'); return Array.isArray(a) ? a : []; }
  function exchange(action, n) {
    if (!API_URL || !loggedIn()) return Promise.resolve(true);
    var now = window.kdDayDate ? window.kdDayDate() : new Date();
    var item = { action: action, tx_id: 'ex:' + dstr(now) + ':' + action };
    if (action === 'pack') { item.n = Math.floor(n); item.tx_id = 'ex:pack:' + Date.now() + ':' + item.n + ':' + Math.floor(Math.random() * 1e6); }   /* nút đổi trong Hộp đồ: n coin xanh = n x 10 vàng, đổi nhiều lần được */
    pending++;
    return api('POST', '/v1/coin/exchange', item).then(function (r) {
      pending--;
      if (r.status === 200 && r.json) { mirror(r.json.coins); return true; }
      if (r.status === 0 || r.status >= 500 || r.status === 429) { var q = xq(); if (!q.some(function (x) { return x.tx_id === item.tx_id; })) { q.push(item); ls(K_XQ, JSON.stringify(q)); } return true; }
      bootstrap(); return false;   /* máy chủ từ chối (vd đã đổi hôm nay, không đủ vàng): lấy số thật về */
    });
  }
  function flushX() {
    var q = xq(); if (!q.length || !API_URL || !loggedIn()) return Promise.resolve(0);
    ls(K_XQ, null);
    var left = [];
    return q.reduce(function (p, item) {
      return p.then(function () {
        return api('POST', '/v1/coin/exchange', item).then(function (r) { if (r.status === 0 || r.status >= 500 || r.status === 429 || r.status === 401) left.push(item); });
      });
    }, Promise.resolve()).then(function () { if (left.length) ls(K_XQ, JSON.stringify(left)); return q.length - left.length; });
  }

  /* ----- chốt ngày: gửi sổ ngày Vô Ngã (chỉ ngày, chế độ, loại kết quả; không gửi số đo sức khỏe). Bù được tối đa 14 ngày gần nhất. ----- */
  var K_DS = 'kd_srv_dsent', syncingDays = false;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dstr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function syncDays() {
    if (!API_URL || syncingDays || !loggedIn()) return Promise.resolve(0);
    var log = jparse(ls('kdrive_mushin_log') || '[]'); if (!Array.isArray(log)) return Promise.resolve(0);
    var sent = jparse(ls(K_DS) || '{}') || {};
    var now = window.kdDayDate ? window.kdDayDate() : new Date(), min = new Date(now.getTime() - 14 * 86400000), minS = dstr(min), todayS = dstr(now);
    var days = [], keys = [];
    log.forEach(function (e) {
      if (!e || !/^\d{4}-\d\d-\d\d$/.test(e.d) || e.d < minS || e.d > todayS) return;
      if (e.s === 1 && e.t === 0) return;   /* mới xong phần Thân, chưa đủ 3 bài: chưa tính Vô Ngã */
      var mode = /^[ABCD]$/.test(e.m) ? e.m : 'D', st = e.x ? 'exempt' : ((e.m === 'A' && e.v === true) ? 'real' : 'unranked'), key = e.d + ':' + mode + ':' + st + ':' + (e.s === 1 ? 1 : 0);
      if (sent[e.d] === key) return;
      var o = { date_vn: e.d, mode: mode, vonga_status: st, is_self_checkin: e.s === 1 };
      if (st === 'exempt') o.exempt_device = (e.xd === 'scale') ? 'scale' : 'watch';   /* chỉ quên cân thì trừ quota cân; quên cả hai hoặc dòng cũ (không có xd) giữ như trước: trừ quota đồng hồ */
      days.push(o); keys.push(key);
    });
    if (!days.length) return Promise.resolve(0);
    days = days.slice(0, 15); keys = keys.slice(0, 15);
    syncingDays = true;
    return flush().then(function () { return api('POST', '/v1/daily/sync', { days: days }); }).then(function (r) {
      syncingDays = false;
      if (r.status === 200) { days.forEach(function (d, i) { sent[d.date_vn] = keys[i]; }); ls(K_DS, JSON.stringify(sent)); bootstrap(); return days.length; }
      return 0;
    }, function () { syncingDays = false; return 0; });
  }

  /* xóa dòng của người này trên máy chủ (gọi khi người dùng chọn Xóa tất cả). Luôn trả về, không treo quá 8 giây. Trả true nếu đã xóa xong. */
  function remove() {
    if (!API_URL) return Promise.resolve(true);
    return Promise.race([
      api('DELETE', '/v1/account').then(function (r) {
        if (r.status === 200) { ls(K_TOK, null); ls(K_EXP, null); ls(K_STATE, null); ls(K_Q, null); ls(K_XQ, null); ls(K_DS, null); return true; }
        return r.status === 404;   /* không còn dòng nào trên máy chủ cũng tính là xong */
      }),
      timeout(8000, false)
    ]);
  }

  /* nhịp tim: máy đang mở app báo "còn online" mỗi 4 phút để máy khác không đăng nhập chen vào */
  function beat() { if (!API_URL || !loggedIn() || ls('kd_srv_replaced') === '1' || (document.visibilityState && document.visibilityState !== 'visible')) return; if (!ls(K_TOK)) return; api('POST', '/v1/session/ping', {}); }
  try { setInterval(beat, 240000); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') beat(); }); } catch (e) {}
  /* đăng xuất: báo máy chủ giải phóng tài khoản ngay để máy khác vào được (chờ tối đa 3 giây) */
  function release() {
    if (!API_URL || !ls(K_TOK)) return Promise.resolve(true);
    /* xong (hoặc quá 3 giây) thì bỏ thẻ phiên trên máy này: không còn lệnh nào gọi máy chủ nữa, tránh việc máy vừa đăng xuất lại tự báo "còn online" */
    var done = function () { ls(K_TOK, null); ls(K_EXP, null); return true; };
    return Promise.race([api('POST', '/v1/session/release', {}).then(done, done), timeout(3000, true).then(done)]);
  }

  try { checkReplacedAtStart(); } catch (e) {}
  try { checkVersionAtStart(); } catch (e) {}
  window.KDSync = { appVer: APP_VER, apiUrl: API_URL, fixVayRule: fixVayRule, pushProgress: pushProgress, sync: sync, login: login, loginEx: loginEx, release: release, deviceId: deviceId, bootstrap: bootstrap, state: state, claim: claim, buyItem: buyItem, exchange: exchange, flush: flush, syncDays: syncDays, api: api, remove: remove, enabled: function () { return !!API_URL; } };
  /* không còn gọi định kỳ 6 giờ một lần. Chỉ gửi bù việc đang chờ (nếu có) sau khi mở app. */
  if (API_URL) { setTimeout(function () { if (!loggedIn()) { gateOpen(); return; } (gateOn() ? bootstrap().then(function () { return flush(); }) : flush().then(function () { return bootstrap(); })).then(syncDays); }, gateOn() ? 0 : (document.readyState === 'complete' ? 1500 : 4000)); document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(function () { flush().then(syncDays); }, 1500); }); }
})();
