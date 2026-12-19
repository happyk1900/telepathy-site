/* ===== kd_actions.js: hành động cùng bạn đồng hành (Nhảy, Hát, Chơi DJ) =====
   - Nhảy: miễn phí, không cần file âm thanh.
   - Hát, Chơi DJ: mua một lần bằng Coin kiếm được, mỗi bạn dùng bài riêng của mình:
       assets/audio/actions/kdrive_<mã bạn>_song.mp3   (bài hát, 60 đến 90 giây)
       assets/audio/actions/kdrive_<mã bạn>_dj.mp3     (bản mix DJ, 60 đến 90 giây, ghép liền để lặp)
   Thay file nhạc: chỉ cần chép đè file cùng tên. File thiếu thì hành động tự dừng, app không lỗi.
   Khi hát hoặc chơi DJ, nhạc nền tạm dừng (KDMusic.hold) rồi tự bật lại, không đổi cài đặt âm thanh của người dùng. */
(function () {
  'use strict';
  if (window.KDActions) return;
  var sc = document.currentScript;
  var BASE = sc && sc.src ? sc.src.replace(/shared\/kd_actions\.js.*$/, '') : '';
  var DIR = BASE + 'assets/audio/actions/';
  var MAX_MS = 90000, DANCE_MS = 12000;
  var PM = window.KD_ACT_MUL || (window.KD_ACT_MUL = 0.5);
  var LIST = [
    { id: 'dance', name: 'Nhảy', price: 0, sub: 'Nhún nhảy vui vẻ' },
    { id: 'sing', name: 'Hát', price: 499, own: 'act_sing', file: 'song', sub: 'Bạn ấy hát bài riêng của mình' },
    { id: 'dj', name: 'Chơi DJ', price: 799, own: 'act_dj', file: 'dj', sub: 'Bản mix DJ riêng của bạn ấy' }
  ];
  /* nhịp (BPM) mỗi bạn: [bài hát, bản DJ]; dùng để nhún theo nhịp. Baby Boo và Kairos: đo từ file nhạc thật (23/11/2026); Kairos hát đo ra 94, gấp đôi là 188. 6 bạn còn lại là số tạm cho bài giữ chỗ */
  LIST.forEach(function (a) { if (a.price > 0) a.price = Math.round(a.price * PM); });
  var BPM = { hero: [74, 138], pig: [124, 140], kairos: [94, 146], lumina: [108, 122], aether: [78, 100], cat_mecha: [128, 130], fox_quantum: [132, 128], lion_zen: [80, 110], dragon_gold: [96, 140], kuro: [84, 118], hac_long: [90, 128] };
  ['tam_long', 'thu_ho', 'long_vuong', 'bach_long'].forEach(function (k) { if (BPM.hac_long) BPM[k] = BPM.hac_long; else if (BPM.dragon_gold) BPM[k] = BPM.dragon_gold; });
  /* Hai bạn chơi thử: Hát và Chơi DJ mở sẵn, không cần mua. Các bạn khác dùng sau khi mở khóa một lần (áp dụng cho mọi bạn) */
  /* Mỗi bạn biết làm gì là cố định, không mua được: 1 = đã mở khóa, 0 = khóa (bạn ấy chưa biết).
     Người Chơi: chỉ Hát. Baby Boo: cả ba. Kairos: chỉ DJ. Bạn nào chưa có tên ở đây thì giữ cách cũ: Nhảy miễn phí, Hát và DJ mở bằng Coin. */
  var ABILITY = { hero: { dance: 0, sing: 1, dj: 0 }, pig: { dance: 1, sing: 1, dj: 1 }, kairos: { dance: 0, sing: 0, dj: 1 } };
  var cur = null;

  function find(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return null; }
  function data() { try { return window.KD && KD.data; } catch (e) { return null; } }
  function fixed(char) { return !!ABILITY[char]; }
  function freeFor(char, id) { var l = ABILITY[char]; return !!l && (!id || l[id] === 1); }
  function owns(id, char) {
    var a = find(id); if (!a) return false;
    if (char && ABILITY[char]) return ABILITY[char][id] === 1;   /* bạn có quy định riêng: mở hay khóa theo đúng quy định, không dùng Coin */
    if (!a.price) return true;
    var d = data(); return !!(d && Array.isArray(d.owned_items) && d.owned_items.indexOf(a.own) >= 0);
  }
  function bpmOf(char, id) { var b = BPM[char] || BPM.pig; return id === 'dj' ? b[1] : b[0]; }
  function buy(id) {
    var a = find(id), d = data();
    if (!a || !d) return { ok: false, why: 'none' };
    if (owns(id)) return { ok: false, why: 'owned' };   /* mua là mua cho cả tài khoản, nên không xét riêng bạn nào */
    try { if (KD.isGuest && KD.isGuest()) return { ok: false, why: 'guest' }; } catch (e) {}
    var c = KD.coins();
    if (c < a.price) return { ok: false, why: 'coin', need: a.price - c };
    d.owned_items = d.owned_items || []; d.owned_items.push(a.own);
    KD.setCoins(c - a.price); KD.save();
    if (window.KDSync && KDSync.buyItem) KDSync.buyItem(a.own, function () {   /* máy chủ không xác nhận: hoàn lại */
      try { var o = d.owned_items, i = o.indexOf(a.own); if (i >= 0) o.splice(i, 1); KD.setCoins(KD.coins() + a.price); KD.save(); } catch (e) {}
    });
    return { ok: true };
  }
  function stop(why) {
    if (!cur) return;
    var c = cur; cur = null;
    clearInterval(c.beat); clearTimeout(c.cap);
    if (window.KDKaraoke) { try { KDKaraoke.unfollow(); } catch (e) {} }
    if (c.au) { try { c.au.pause(); c.au.removeAttribute('src'); c.au.load(); } catch (e) {} }
    if (c.hold) { try { KDMusic.hold(false); } catch (e) {} }
    try { c.hooks.onStop && c.hooks.onStop(why || 'done'); } catch (e) {}
  }
  function start(id, char, hooks) {
    var a = find(id); hooks = hooks || {};
    if (!a) return { ok: false, why: 'none' };
    /* đang ngủ (đến giờ ngủ mà chưa được đánh thức): chưa chơi được. Đánh thức rồi (30 phút) thì chơi bình thường nhưng nhỏ tiếng và sân khấu dịu hơn. */
    if (window.KDClock && KDClock.asleep(new Date())) return { ok: false, why: 'night' };
    if (!owns(id, char)) return { ok: false, why: 'locked' };
    stop('replace');
    var bpm = bpmOf(char, id), c = cur = { id: id, char: char, bpm: bpm, hooks: hooks, i: 0, hold: false, au: null };
    function begin() {
      if (cur !== c) return;
      try { hooks.onStart && hooks.onStart(bpm); } catch (e) {}
      c.beat = setInterval(function () { try { hooks.onBeat && hooks.onBeat(c.i++, bpm); } catch (e) {} }, Math.round(60000 / bpm / (id === 'sing' ? 1 : 1)));
      c.cap = setTimeout(function () { stop('done'); }, a.file ? MAX_MS : DANCE_MS);
    }
    if (!a.file) { begin(); return { ok: true, bpm: bpm }; }
    var au = c.au = new Audio();
    /* bài hát và bản DJ đi theo thanh âm lượng chung, ngày và đêm như nhau */
    au.preload = 'auto'; try { au.volume = (window.KDMusic && KDMusic.isMuteAll && KDMusic.isMuteAll()) ? 0 : (window.KDMusic && KDMusic.volume) ? Math.max(0, Math.min(1, KDMusic.volume())) : 0.2; } catch (e) { au.volume = 0.2; } au.src = DIR + 'kdrive_' + char + '_' + a.file + '.mp3'; au.loop = (id === 'dj');
    au.onerror = function () { if (cur === c) { var h = hooks; stop('missing'); } };
    au.onended = function () { if (cur === c) stop('done'); };
    try { KDMusic.hold(true); c.hold = true; } catch (e) {}
    if (a.file === 'song' && window.KDKaraoke) { try { KDKaraoke.follow('kdrive_' + char + '_song.mp3', au); } catch (e) {} }
    var p = au.play();
    if (p && p.then) p.then(begin, function () { if (cur === c) stop('missing'); }); else begin();
    return { ok: true, bpm: bpm };
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop('hidden'); });
  window.addEventListener('pagehide', function () { stop('hidden'); });
  window.KDActions = { fixed: fixed, freeFor: freeFor, list: LIST, find: find, owns: owns, buy: buy, start: start, stop: stop, active: function () { return cur ? { id: cur.id, char: cur.char, bpm: cur.bpm } : null; }, bpm: bpmOf };
})();
