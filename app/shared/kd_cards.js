/* ===== kd_cards.js: KHO THẺ — lấy số thứ tự phát hành + mã radar + mã tài khoản thật từ máy chủ =====
   Chỉ đọc (GET /v1/cards/mine). Lưu cache vào localStorage để mở lại ngay, làm mới ngầm khi có thể.
   Nhẹ, không cần nạp kd_sync.js: dùng thẳng thẻ phiên đã có sẵn trong máy (trang nào có KDSync thì ưu tiên dùng KDSync,
   trang nào không có (Trạm, Bạn đồng hành) thì tự gọi thẳng máy chủ bằng thẻ phiên đang lưu trong máy). */
(function () {
  'use strict';
  if (window.KDCards) return;
  var API_URL = 'https://kdrive-server.telepathy-vn.workers.dev';
  var CACHE_KEY = 'kd_cards_cache';
  var cache = null;
  var listeners = [];

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function loggedIn() { return ls('kd_test_mode') !== '1' && ls('kdrive_session') === 'active' && ls('kdrive_guest') !== 'true' && ls('kdrive_guest') !== '1'; }

  function readCache() {
    if (ls('kd_test_mode') === '1') { cache = null; return null; }   /* test: không có thẻ nào cho tới khi tự nhận */
    if (cache) return cache;
    try { cache = JSON.parse(ls(CACHE_KEY) || 'null'); } catch (e) { cache = null; }
    return cache;
  }
  function writeCache(v) {
    cache = v;
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(v)); } catch (e) {}
  }
  function fire() { listeners.forEach(function (f) { try { f(cache); } catch (e) {} }); }

  /* Gọi thẳng máy chủ bằng thẻ phiên đang có trong máy (không đăng nhập lại ở đây — việc đó do kd_sync.js lo). */
  function rawFetch(path) {
    var tok = ls('kd_srv_tok');
    if (!tok) return Promise.resolve({ status: 0, json: null });
    return fetch(API_URL + path, { method: 'GET', headers: { Authorization: 'Bearer ' + tok } })
      .then(function (r) { return r.text().then(function (tx) { var j = null; try { j = JSON.parse(tx); } catch (e) {} return { status: r.status, json: j }; }); })
      .catch(function () { return { status: 0, json: null }; });
  }

  var pending = null;
  /* Gọi máy chủ lấy dữ liệu mới nhất. cb(data) luôn được gọi: dữ liệu mới nếu lấy được, không thì dữ liệu cũ đã lưu. */
  function refresh(cb) {
    if (!loggedIn()) { cb && cb(readCache()); return; }
    if (pending) { pending.then(function () { cb && cb(readCache()); }); return; }
    var call = (window.KDSync && KDSync.enabled()) ? KDSync.api('GET', '/v1/cards/mine') : rawFetch('/v1/cards/mine');
    pending = call.then(function (r) {
      pending = null;
      if (r.status === 200 && r.json && r.json.ok) { writeCache(r.json); fire(); }
      cb && cb(readCache());
    });
  }

  /* {char_id: {char_id, edition_no, created_at}} để tra nhanh */
  function byChar() {
    var d = readCache(), out = {};
    if (d && Array.isArray(d.cards)) d.cards.forEach(function (c) { out[c.char_id] = c; });
    return out;
  }

  window.KDCards = {
    cached: readCache,
    refresh: refresh,
    byChar: byChar,
    onChange: function (f) { listeners.push(f); },
    /* số thẻ đã sưu tập / radar+tài khoản hiện tại, tiện cho UI */
    mine: function () { var d = readCache(); return { radar_code: d && d.radar_code || null, player_id_last6: d && d.player_id_last6 || null, member_no: d && d.member_no || null, count: d && Array.isArray(d.cards) ? d.cards.length : 0 }; }
  };
})();
