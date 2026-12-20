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
        '<a id="kd-update-go" href="' + url + '" style="display:block;padding:14px 10px;border-radius:14px;background:linear-gradient(90deg,#FF9900,#FFD000);color:#1d1000;font-weight:800;font-size:15px;text-decoration:none">Tải bản mới</a></div>';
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
  /* Luật vảy Hư Không 1, 3, 4 đổi sang cửa sổ 9 ngày (vảy 4 phải đủ 9 ngày đạt nhịp tim, bản cũ chỉ cần 1). Một lần trên mỗi máy: gỡ mảnh 4 đã sáng theo luật cũ,
     nếu đủ 7 ngày thật thì trang báo cáo tự sáng lại; ghi nhớ để máy chủ cũng bỏ mảnh 4 cũ. */
  function fixVayRule() {
    try {
      if (ls(K_RULE) === '4') return false;
      var D = kdData(); if (!D) return false;
      ls(K_RULE, '4');
      /* Luôn báo máy chủ bỏ mảnh 1, 3, 4 cũ và không nạp lại chúng từ máy chủ: mảnh cũ sáng theo luật cũ có thể còn nằm trên máy chủ dù máy này không có.
         Máy nào thật sự đủ 9 ngày thì trang báo cáo tự sáng lại từ lịch sử và gửi lên ở lần gửi sau. */
      var cur = dropList(), add = ['vay_1', 'vay_3', 'vay_4'].filter(function (x) { return cur.indexOf(x) < 0; });
      ls(K_DROP, cur.concat(add).join(','));
      var ch = true;
      if (Array.isArray(D.owned_items)) ['vay_1', 'vay_3', 'vay_4'].forEach(function (id) { var i = D.owned_items.indexOf(id); if (i >= 0) D.owned_items.splice(i, 1); });
      try { KD.save(); } catch (e) {}
      return ch;
    } catch (e) { return false; }
  }
  try {
    setInterval(function () { if (!document.visibilityState || document.visibilityState === 'visible') pushProgress(); }, 60000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') pushProgress(); });
  } catch (e) {}

  /* GÓI THÁNG do máy chủ giữ (thanh toán đang đóng, gói chỉ đến từ quà ra mắt). App chỉ đọc lại: không có gói hợp lệ thì xóa gói cũ ở máy. */
  var TIER_MAP = { lu_khach: 't0', hanh_gia: 't1', tam_long: 't2', thu_ho: 't3', long_vuong: 't4' };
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
      if (ch) { try { KD.save(); } catch (e) {} try { if (KD.refreshSub) KD.refreshSub(); } catch (e) {} }
      return ch;
    } catch (e) { return false; }
  }
  /* QUÀ RA MẮT (1000 người đầu): máy chủ báo đúng một lần. Lưu lại, hiện ở Trạm điều phối khi người chơi vào tới đó. */
  var K_GIFT = 'kd_gift_pending';
  function noteGift(g) {
    try { if (g && g.gold && g.tier && g.end) ls(K_GIFT, JSON.stringify({ gold: g.gold, tier: g.tier, end: g.end })); } catch (e) {}
    showGift();
  }
  var giftWait = 0;
  function showGift() {
    try {
      var raw = ls(K_GIFT); if (!raw) return;
      if (!/tram_dieu_phoi\.html/.test(location.pathname) || document.getElementById('kd-gift')) return;
      /* một việc một lúc: màn chọn âm thanh hoặc cảnh mở màn đang chạy thì chờ chúng xong rồi mới hiện quà */
      if (document.getElementById('kd-snd-choice') || document.getElementById('kd-open')) { if ((giftWait = (giftWait || 0) + 1) < 900) setTimeout(showGift, 800); return; }
      var g = jparse(raw); if (!g) { ls(K_GIFT, null); return; }
      var en = !!(window.KDLang && KDLang.lang && KDLang.lang() === 'en');
      var end = String(g.end || '').split('-').reverse().join('/');
      var nm = { tam_long: en ? 'Dragon Seeker' : 'Tầm Long' }[g.tier] || g.tier;
      var o = document.createElement('div'); o.id = 'kd-gift'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'kd-gift-t');
      o.style.cssText = 'position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:24px 20px;overflow-y:auto;background:radial-gradient(ellipse at 50% 30%,rgba(60,44,120,.55),rgba(8,6,22,.9) 70%);font-family:"Be Vietnam Pro",system-ui,sans-serif';
      var G = function (v, e) { return en ? e : v; };
      var F = '\'Be Vietnam Pro\',system-ui,sans-serif';
      var row = function (ic, t, sub) { return '<div style="display:flex;align-items:center;gap:12px;padding:8px 12px 8px 8px;border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.05));border:1px solid rgba(170,150,255,.32);box-shadow:inset 0 1px 0 rgba(255,255,255,.08)"><img src="assets/gift/' + ic + '.webp" alt="" width="42" height="42" style="flex:none;width:42px;height:42px;object-fit:contain"><span style="min-width:0"><b style="display:block;font:800 15px/1.25 ' + F + '">' + t + '</b><span style="display:block;margin-top:2px;font:500 12.5px/1.35 ' + F + ';color:#e7c98a">' + sub + '</span></span></div>'; };
      o.innerHTML = '<div style="max-width:310px;width:100%;box-sizing:border-box;text-align:center;color:#fff">'
        + '<img src="assets/gift/box.webp" alt="" width="150" style="display:block;width:min(150px,44vw);height:auto;margin:0 auto -46px;position:relative;z-index:1;pointer-events:none;filter:drop-shadow(0 10px 24px rgba(255,190,70,.25))">'
        + '<div style="padding:54px 16px 16px;border-radius:24px;background:linear-gradient(180deg,#2d2459,#171233 78%);border:1.5px solid rgba(255,215,120,.5);box-shadow:0 0 0 1px rgba(255,215,120,.12),0 20px 60px rgba(0,0,0,.6),0 0 46px rgba(255,190,70,.12)">'
        + '<h2 id="kd-gift-t" style="margin:0 0 10px;font:800 21px/1.25 ' + F + ';color:#f4cf7a;text-shadow:0 2px 14px rgba(255,190,70,.35);text-wrap:balance">' + G('Quà dành cho 1000 người đầu tiên', 'A gift for the first 1,000 players') + '</h2>'
        + '<p style="margin:0 0 14px;font:500 13.5px/1.5 ' + F + ';color:#f2eeff;text-wrap:pretty">' + G('Bạn là một trong những người đầu tiên bước vào K-DRIVE. Cảm ơn bạn đã đồng hành từ những ngày đầu.', 'You are one of the very first people to walk into K-DRIVE. Thank you for being here from day one.') + '</p>'
        + '<div style="display:grid;gap:8px;margin:0 0 14px;text-align:left">'
        + row('qt_tamlong', G('Gói ', 'Pack: ') + nm, G('Dùng đến hết ngày ' + end, 'Active until ' + end))
        + row('qt_coin', '+' + g.gold + ' Coin', G('Đã vào ví của bạn', 'Already in your wallet')) + '</div>'
        + '<button type="button" id="kd-gift-ok" style="width:100%;min-height:46px;border:0;border-radius:999px;background:linear-gradient(180deg,#ffe596,#f0a93c);color:#2c1c4a;font:800 16px ' + F + ';cursor:pointer;box-shadow:inset 0 2px 0 rgba(255,255,255,.55),0 8px 24px rgba(240,169,60,.35)">' + G('Bắt đầu thôi', 'Let\'s go') + '</button></div></div>';
      document.body.appendChild(o);
      var b = document.getElementById('kd-gift-ok');
      b.onclick = function () { ls(K_GIFT, null); try { o.parentNode.removeChild(o); } catch (e) {} };
      try { b.focus(); } catch (e) {}
    } catch (e) {}
  }
  try { setTimeout(showGift, 1600); } catch (e) {}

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
  function bootstrap() {
    return api('POST', '/v1/bootstrap', {}).then(function (r) {
      if (r.status === 200 && r.json) {
        ls(K_STATE, JSON.stringify(r.json));
        if (r.json.radar_code) ls('kd_radar_code', r.json.radar_code);
        { var mno = Math.floor(Number(r.json.member_no)); if (mno > 0) ls('kd_member_no', String(mno)); }   /* số thành viên cố định: nhớ trên máy để trang đăng nhập hiện lại */
        if (r.json.subscription && r.json.subscription.tier) ls('kd_plan_tier', r.json.subscription.tier);
        applySub(r.json.subscription);
        if (r.json.launch_gift) noteGift(r.json.launch_gift);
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
      return null;
    });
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
      if (D.active_mascot === id) D.active_mascot = 'hero';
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
      if (st === 'exempt') o.exempt_device = 'watch';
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
  window.KDSync = { fixVayRule: fixVayRule, pushProgress: pushProgress, sync: sync, login: login, loginEx: loginEx, release: release, deviceId: deviceId, bootstrap: bootstrap, state: state, claim: claim, buyItem: buyItem, exchange: exchange, flush: flush, syncDays: syncDays, api: api, remove: remove, enabled: function () { return !!API_URL; } };
  /* không còn gọi định kỳ 6 giờ một lần. Chỉ gửi bù việc đang chờ (nếu có) sau khi mở app. */
  if (API_URL) { setTimeout(function () { if (!loggedIn()) return; flush().then(function () { return bootstrap(); }).then(syncDays); }, document.readyState === 'complete' ? 1500 : 4000); document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(function () { flush().then(syncDays); }, 1500); }); }
})();
