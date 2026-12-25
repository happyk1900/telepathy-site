/* ===== kd_closet.js: TỦ ĐỒ của bạn đồng hành (dùng chung mọi trang) =====
   Cửa hàng = nơi MUA. Tủ đồ = nơi CẤT đồ đã có, mặc/đeo/dùng. Không có dữ liệu mới: chỉ là một cách xem
   lọc từ KD.data (owned_items, equipped, streak_days) và danh mục KD_SHOP, nên mua ở Cửa hàng là Tủ đồ có ngay.
   Cần nạp trước: kd_icons.js (không bắt buộc), kdrive_mascots.js, kdrive_core.js, kd_radar_items.js, Test nhanh/assets_shop_items.js.
   - Đồ uống (slot prop): bấm "Uống" thì bạn đồng hành uống, đổi biểu cảm, nói một câu vui. Mua một lần, dùng mãi,
     mỗi món nghỉ COOLDOWN giữa hai lần. Câu thoại chỉ vui, KHÔNG nói về tác dụng sức khỏe. "Gắn lên thẻ" = hành vi cũ (hiện trên thẻ kết quả).
   - Đồ đeo (sticker), Thẻ & nền (bg, quote, stamp), Radar (khung, tia quét, danh hiệu, gói lời chào).
   API: KDCloset.open(tab) | close() | drinks() | use(id) | sip(avatarEl, id, redraw) | onChange(fn) | onUse(fn) | cooldownLeft(id) */
(function () {
  'use strict';
  try{document.documentElement.style.setProperty('--navb',((screen.height||0)-window.innerHeight)<=40?'56px':'10px')}catch(e){}
  try { document.documentElement.setAttribute('data-ks3', '1'); } catch (e) {}
  if (window.KDCloset) return;
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/shared\/kd_closet\.js.*$/, '');
  var COOLDOWN = 3 * 60 * 1000;          // mỗi món đồ uống nghỉ 3 phút giữa hai lần
  var CD_KEY = 'kd_closet_use';          // {id: thời điểm dùng gần nhất}
  var SIP_MS = 4200;                      // thời gian hiện hoạt cảnh uống

  /* câu thoại khi uống: chỉ chuyện vui, không nói tác dụng sức khỏe */
  var LINES = {
    prop_water: ['Ực ực… nước mát ghê!', 'Một ngụm nước, xong, tiếp tục nào!', 'Lách tách, đá kêu nghe vui tai ghê.'],
    prop_coffee: ['Thơm quá, ly cà phê nóng hổi!', 'Hít một hơi mùi cà phê trước đã.', 'Khói bay nghi ngút, nhìn thôi đã thích.'],
    prop_boba: ['Trân châu dai dai, ngon ghê!', 'Hút được ba viên trân châu liền nè!', 'Ngọt ngào, tớ mê món này.'],
    prop_phin: ['Giọt cà phê phin rơi chậm mà thơm ghê.', 'Khói bay thành hình trái tim kìa!', 'Ngồi nhâm nhi, thư thả một chút nhé.'],
    prop_cocktail: ['Hai tầng màu lấp lánh, nhìn mà vui mắt!', 'Ly pha lê này đẹp lắm, cảm ơn nhé!', 'Lát chanh xinh ghê.'],
    prop_gourd: ['Hồ lô sáng lên rồi, nhìn cưng ghê!', 'Hoa văn vàng lấp lánh, tớ thích lắm.', 'Cầm bình này thấy mình thành đạo sĩ luôn.']
  };
  var FALLBACK_LINES = ['Ngon quá, cảm ơn bạn nhé!', 'Tớ nhâm nhi một chút nha.', 'Vui ghê, uống cùng tớ nhé!'];
  var IDLE_LINE = 'Chạm một mục để mở danh sách.';

  var TABS = [
    { id: 'char', name: 'Đồ cá nhân', slots: ['glass', 'hat', 'aura', 'sticker', 'mini', 'fx'] },
    { id: 'the', name: 'Kho thẻ', slots: ['_cards'], cards: true },
    { id: 'ufo', name: 'Phi thuyền', slots: [] },
    { id: 'radar', name: 'Radar', slots: ['frame', 'sweep', 'core', 'wave', 'greet', 'pcard', 'title'] }
  ];
  /* Kho thẻ: thẻ đã sưu tập, số phát hành lấy thật từ máy chủ qua KDCards */
  function cardTile(c, m) {
    var art = m && m.draw ? m.draw(2, {}) : '';
    return '<button type="button" class="kdc-tl" data-card="' + c.char_id + '"><div class="kdc-pv" style="border-radius:50%">' + art + '</div><span>' + esc(m ? m.name : c.char_id) + '</span><em>No. ' + String(c.edition_no).padStart(6, '0') + '</em></button>';
  }
  function renderCardsTab() {
    var cached = window.KDCards ? KDCards.cached() : null;
    var cards = (cached && cached.cards) || [];
    if (!cards.length) return '<div class="kdc-empty">Chưa có thẻ nào. Mở khóa hoặc mua nhân vật để nhận thẻ sưu tập nhé.</div>';
    return '<div class="kdc-sec">Đã sưu tập ' + cards.length + ' thẻ</div><div class="kdc-grid">' +
      cards.map(function (c) { return cardTile(c, window.KD_MASCOTS && KD_MASCOTS[c.char_id]); }).join('') + '</div>';
  }
  var SEC = { prop: 'Đồ uống', glass: 'Kính', hat: 'Mũ và băng đô', aura: 'Hào quang', sticker: 'Sticker', bg: 'Phông nền', quote: 'Lời nói của bạn ấy', stamp: 'Con dấu', greet: 'Gói tin nhắn', frame: 'Khung quanh avatar', mini: 'Hiệu ứng mini', fx: 'Hiệu ứng nhân vật', sweep: 'Tia quét', orb: 'Quả cầu', title: 'Danh hiệu', core: 'Tọa độ trung tâm (Tâm Radar)', wave: 'Hiệu ứng khi gửi sóng kết nối', pcard: 'Thẻ hồ sơ' };
  var REMOVABLE = { prop: 1, sticker: 1, glass: 1, hat: 1, aura: 1, frame: 1, mini: 1, fx: 1, sweep: 1, orb: 1, title: 1 };
  var SHOP_TAB = { char: 'sticker', radar: 'radar' };

  var tab = null, sel = '', selIt = null, timer = null, sipTimer = null, onChg = [], onUse = [];

  /* ---------- dữ liệu ---------- */
  function D() { return (window.KD && KD.data) || null; }
  function save() { try { KD.save(); } catch (e) {} }
  var M2W = { hero: 'boo', chrono_boo: 'chrono_boo', pig: 'boo', kairos: 'kairos', lumina: 'lumina', aether: 'aether', cat_mecha: 'cat_mecha', fox_quantum: 'fox_quantum', lion_zen: 'lion_zen', dragon_gold: 'dragon_gold', kuro: 'kuro', hac_long: 'hac_long', tam_long: 'tam_long', thu_ho: 'thu_ho', long_vuong: 'long_vuong', bach_long: 'hac_long' };
  function curWorld() { try { return M2W[mascotId()] || 'boo'; } catch (e) { return 'boo'; } }
  /* đồ uống riêng (only) chỉ hiện với đúng bạn; 3 món mặc định cũ nhường chỗ cho đồ uống riêng của thế giới */
  function items(slot) { var w = curWorld(), hasWd = !!(window.KDWorldArt && KD_SHOP && KD_SHOP.__wdr); return (window.KD_SHOP ? KD_SHOP.items : []).filter(function (x) { return x.slot === slot && (!x.only || x.only === w) && !(hasWd && x.oldDefault) && !(x.notGod && /^(tam_long|thu_ho|long_vuong)$/.test(w)); }); }
  function item(id) { return window.kdItem ? kdItem(id) : null; }
  function owns(it) {
    var d = D(); if (!d) return it.price === 0;
    if (it.price === 0) return true;
    if ((d.owned_items || []).indexOf(it.id) >= 0) return true;
    if (it.need && (d.streak_days || 0) >= it.need) return true;
    return false;
  }
  function eqOf(slot) {
    var d = D(), e = (d && d.equipped) || {};
    if (slot in e) return e[slot];
    return { bg: 'bg_auto', quote: 'q_default', stamp: 'stamp_none', orb: 'ob_default' }[slot] || '';
  }
  function ownedIn(slot) { return items(slot).filter(owns); }
  function mascotId() {
    try { if (window.KDCompanion && KDCompanion.current) return KDCompanion.current(); } catch (e) {}
    var d = D(); return (d && d.active_mascot) || 'pig';
  }
  function mascotName() { try { return KD_MASCOTS[mascotId()].name; } catch (e) { return 'bạn đồng hành'; } }
  function wornAcc() {
    return window.kdWornAcc ? kdWornAcc() : {};
  }
  /* đồ đeo kiểu biểu tượng (sao, tia sét, trái tim, sách) hiện ở góc avatar */
  function cornerHtml() {
    var it = item(eqOf('sticker'));
    return (it && it.anchor === 'corner' && it.svg) ? '<span class="kdc-corner">' + box('0 0 48 48', it.svg) + '</span>' : '';
  }
  /* hiệu ứng mini (chồi non, vòng halo...) trên avatar trong Tủ đồ: vẽ theo cỡ avatar như ngoài Trạm (khung 62px phóng theo avatar/46). Chỉ dùng trong Tủ đồ, KHÔNG gộp vào cornerHtml vì Trạm đã tự vẽ hiệu ứng này */
  function miniHtml(av) {
    var mi = item(eqOf('mini')); if (!mi || !mi.cls) return '';
    var w = (av && av.offsetWidth) || 112, k = Math.max(.6, Math.min(4, w / 46));
    return '<span class="kdc-mini" aria-hidden="true" style="position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px 0 0 -31px;pointer-events:none;z-index:3;transform:translateY(' + (k * 9.5).toFixed(1) + 'px) scale(' + k.toFixed(2) + ')"><i class="kdr-mini ' + mi.cls + '"><b></b><b></b><b></b></i></span>';
  }
  /* hiệu ứng nhân vật trên avatar trong Tủ đồ: khung 46px đúng bằng avatar, hiệu ứng tự tràn ra quanh */
  function fxHtmlC(av) {
    var fi = item(eqOf('fx')); if (!fi || !fi.cls || !window.KD_RADAR_ITEMS || !KD_RADAR_ITEMS.fxHtml) return '';
    var w = (av && av.offsetWidth) || 112, k = Math.max(.6, Math.min(4, w / 46));
    return '<span class="kdc-fx" aria-hidden="true" style="position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;pointer-events:none;z-index:3;transform:translateY(' + (k * 6).toFixed(1) + 'px) scale(' + (k * 0.62).toFixed(2) + ')">' + KD_RADAR_ITEMS.fxHtml(fi.id) + '</span>';
  }


  /* phông nền đã chọn (mục Thẻ & nền): hiện sau lưng bạn đồng hành ở trang chăm sóc và vòng tròn ở Trạm.
     Chưa chọn hoặc chọn "Theo giờ" thì trả null: giữ giao diện cũ. */
  function bgBack() {
    var id = eqOf('bg'); if (!id || id === 'bg_auto') return null;
    var it = item(id); if (!it || !owns(it)) return null;
    var img = '';
    if (it.css && it.css !== 'auto') img = it.css;
    else if (it.svg) img = 'url("data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 324" preserveAspectRatio="xMidYMid slice">' + it.svg + '</svg>') + '")';
    return img ? { image: img, name: it.name, dark: !!it.dark } : null;
  }
  function avatar(level) { try { return kdMascot(mascotId(), level || 3, wornAcc()); } catch (e) { return ''; } }
  function sfx(n) { try { if (window.KDSfx) KDSfx.play(n); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function box(vb, inner) { return '<svg viewBox="' + vb + '" aria-hidden="true">' + inner + '</svg>'; }
  function fire(list, a, b) { list.forEach(function (f) { try { f(a, b); } catch (e) {} }); }

  /* ---------- đồ uống: dùng và thời gian nghỉ ---------- */
  function readCd() { try { return JSON.parse(localStorage.getItem(CD_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function cooldownLeft(id) { var t = readCd()[id] || 0, l = COOLDOWN - (Date.now() - t); return l > 0 ? l : 0; }
  function drinks() { return ownedIn('prop'); }
  function use(id) {
    var it = item(id); if (!it || it.slot !== 'prop' || !owns(it)) return { ok: false, why: 'locked' };
    try { if (window.KDClock && KDClock.asleep(new Date())) return { ok: false, why: 'night' }; } catch (e) {}   /* bạn đồng hành đang ngủ: không uống, không tính ly nước */
    var w = cooldownLeft(id); if (w > 0) return { ok: false, why: 'wait', wait: w };
    var c = readCd(); c[id] = Date.now(); try { localStorage.setItem(CD_KEY, JSON.stringify(c)); } catch (e) {}
    var pool = LINES[id] || it.lines || FALLBACK_LINES, line = pool[Math.floor(Math.random() * pool.length)];
    sfx('tap');
    var r = { ok: true, item: it, line: line };
    fire(onUse, r); return r;
  }
  /* hoạt cảnh uống trên một khung avatar bất kỳ (trạm điều phối dùng chung): ly hiện lên, đổi biểu cảm, rồi trả lại */
  function sip(el, id, redraw) {
    var it = item(id); if (!el || !it) return;
    var d = el.querySelector('.kdc-drink'); if (d) d.remove();
    d = document.createElement('span'); d.className = 'kdc-drink'; d.innerHTML = box('0 0 48 48', it.svg);
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.appendChild(d);
    setTimeout(function () { try { d.remove(); } catch (e) {} }, SIP_MS);
    if (redraw) setTimeout(redraw, SIP_MS + 8000);   /* câu bạn ấy nói sau khi uống được giữ thêm ~8 giây cho người ta đọc kịp */
  }

  /* ---------- xem trước ---------- */
  var ACCBB = {'st_vr': '25.6 64.6 148.8 65.8', 'st_headband': '21.8 33.8 188.5 88.5', 'st_crown_ice': '17.6 -6.4 166.9 92.7', 'st_aura': '-21.5 36.5 243.0 111.0'};
  function accBox(it) {   /* khung nhìn vừa khít món đồ đeo, để vẽ RIÊNG món (không kèm nhân vật) */
    if (ACCBB[it.id]) return ACCBB[it.id]; var vb = '0 0 200 200';
    try { var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 200 200'); sv.style.cssText = 'position:absolute;left:-9999px;top:0;width:200px;height:200px;opacity:0;pointer-events:none'; sv.innerHTML = it.acc; document.body.appendChild(sv); var b = sv.getBBox(); document.body.removeChild(sv); if (b.width > 0 && b.height > 0) { var m = Math.max(b.width, b.height) * .12; vb = (b.x - m) + ' ' + (b.y - m) + ' ' + (b.width + 2 * m) + ' ' + (b.height + 2 * m); } } catch (e) {}
    return ACCBB[it.id] = vb;
  }
  function preview(it) {
    var s = it.slot;
    if (s === 'bg') {
      var css = it.css === 'auto' ? 'linear-gradient(180deg,#8FD3F4,#FFE9C9)' : it.css;
      return css ? '<div class="kdc-pbg" style="background:' + css + '"></div>' : '<div class="kdc-pbg"><svg viewBox="0 0 300 324" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + it.svg + '</svg></div>';
    }
    if (s === 'quote') return '<div class="kdc-pq">“' + esc(window.kdQuoteLine ? kdQuoteLine(it, 4, 0) : it.name) + '”</div>';
    if (s === 'greet') return '<div class="kdc-pt" style="background:#e3dcff;color:#4c3688">' + it.lines.length + ' câu</div>';
    if (s === 'mini' || s === 'fx') return '<div class="kdc-pi">' + (window.KD_RADAR_ITEMS && KD_RADAR_ITEMS.glyph ? KD_RADAR_ITEMS.glyph(it.id) : '') + '</div>';
    if (s === 'frame') return '<div class="kdc-pc ' + it.cls + '">' + (function () { try { return kdMascot(mascotId(), 3); } catch (e) { return ''; } })() + '</div>';
    if (s === 'core') return '<div class="kdc-psw" style="position:relative"><div class="kdr-core ' + (it.cls || '') + '" style="position:absolute;left:50%;top:50%;width:22px;height:22px;border-radius:50%;transform:translate(-50%,-50%)' + (it.cls ? '' : ';background:radial-gradient(circle,#fffaf0,#ffe2ae 46%,#f0a94a)') + '"></div></div>';
    if (s === 'wave') return '<div class="kdc-psw pv-wv" style="position:relative"><div class="kdw-fx ' + (it.cls || '') + '" style="position:relative;left:auto;top:auto;transform:none;width:22px;margin:11px auto"><i style="animation-iteration-count:infinite"></i><i style="animation-iteration-count:infinite"></i><i style="animation-iteration-count:infinite"></i></div></div>';
    if (s === 'pcard') return '<div class="kdr-card ' + (it.cls || '') + '" style="position:relative;width:50px;height:34px;border-radius:9px;border:1px solid rgba(180,160,255,.4);padding:0;display:flex;align-items:center;justify-content:center;font:700 9px system-ui">Thẻ</div>';
    if (s === 'sweep') return '<div class="kdc-psw"><i class="' + it.cls + '"></i></div>';
    if (s === 'orb') return '<div class="kdc-po kdo ' + it.cls + (it.face === 'radiant' ? ' kdo-on' : '') + '">' + (it.face && window.KDOrbFace ? KDOrbFace.html(it.face === 'radiant' ? 'happy' : it.face, true) : '') + '</div>';
    if (s === 'title') return (window.KD_RADAR_ITEMS && KD_RADAR_ITEMS.titleBadge) ? '<div style="width:100%">' + KD_RADAR_ITEMS.titleBadge(it) + '</div>' : '<div class="kdc-pt">' + esc(it.name) + '</div>';
    if (it.anchor === 'pig' && it.acc) return '<div class="kdc-pi">' + box(accBox(it), it.acc) + '</div>';
    if (it.svg) return '<div class="kdc-pi">' + box('0 0 48 48', it.svg) + '</div>';
    return '<div class="kdc-pi"></div>';
  }
  function fmt(ms) { var s = Math.ceil(ms / 1000), m = Math.floor(s / 60); s = s % 60; return m + ':' + (s < 10 ? '0' : '') + s; }

  /* ---------- hành động ---------- */
  function equip(slot, id) {
    var d = D(); if (!d) return;
    d.equipped = d.equipped || {};
    d.equipped[slot] = id;
    if (slot === 'quote') d.equipped.quote_line = 0;
    save(); sfx('tap'); fire(onChg, slot, id); paintStage(); renderList(); try { var av = $('kdc-av'); if (av && av.animate) av.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' }); } catch (e) {}
  }

  /* ---------- giao diện ---------- */
  var CSS = '' +
    '.kdc-ov{position:fixed;inset:0;z-index:9500;background:rgba(32,22,72,.55);display:none;align-items:flex-end;justify-content:center;font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
    '.kdc-ov.on{display:flex;animation:kdcIn .18s ease-out}@keyframes kdcIn{from{opacity:0}to{opacity:1}}' +
    '.kdc-box{position:relative;width:100%;max-width:460px;height:88vh;height:88dvh;max-height:760px;display:flex;flex-direction:column;background:#faf8ff;color:#2a2150;border-radius:26px 26px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 40px rgba(20,10,60,.4)}' +
    '.kdc-x{position:absolute;top:10px;right:10px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(122,90,224,.14);color:#4c3688;font-size:17px;cursor:pointer;z-index:2}' +
    '.kdc-h{font-weight:800;font-size:17px;text-align:center;padding:2px 44px 6px}' +
    '.kdc-stage{display:flex;align-items:center;gap:10px;padding:6px 4px 10px}' +
    '.kdc-av{position:relative;flex:none;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#fff,#ece4ff);border:2px solid rgba(122,90,224,.3);overflow:visible}' +
    '.kdc-av>svg{width:100%;height:100%;display:block;border-radius:50%}' +
    '.kdc-say{flex:1;min-width:0;background:#fff;border:1.5px solid rgba(122,90,224,.22);border-radius:16px;padding:10px 12px;font-size:13.5px;line-height:1.5;font-weight:600;min-height:58px;display:flex;align-items:center}' +
    '.kdc-drink{position:absolute;right:-14px;bottom:-4px;width:46px;height:46px;pointer-events:none;filter:drop-shadow(0 3px 5px rgba(0,0,0,.25));animation:kdcSip 1.4s ease-in-out infinite}' +
    '.kdc-drink svg{width:100%;height:100%;display:block}@keyframes kdcSip{0%,100%{transform:translate(0,0) rotate(0)}50%{transform:translate(-9px,-16px) rotate(-18deg)}}' +
    '.kdc-tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}.kdc-tabs::-webkit-scrollbar{display:none}' +
    '.kdc-tab{flex:none;border:0;border-radius:999px;padding:9px 15px;font:700 13px/1 "Be Vietnam Pro",system-ui,sans-serif;background:rgba(122,90,224,.12);color:#4c3688;cursor:pointer}' +
    '.kdc-tab.on{background:#7a5ae0;color:#fff}' +
    '.kdc-list{flex:1;min-height:120px;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:8px;padding:2px 0}' +
    '.kdc-sec{font-size:11.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#7b6ca8;margin:8px 2px 0}' +
    '.kdc-row{display:flex;align-items:center;gap:10px;padding:9px;border-radius:16px;background:#fff;border:1.5px solid rgba(122,90,224,.14)}' +
    '.kdc-row.using{border-color:#7a5ae0;background:#f3eeff}' +
    '.kdc-pv{flex:none;width:56px;height:56px;border-radius:12px;background:#f1ecff;display:grid;place-items:center;overflow:hidden}' +
    '.kdc-pi,.kdc-pm{width:100%;height:100%;padding:4px;box-sizing:border-box}.kdc-pi svg,.kdc-pm svg,.kdc-pbg svg{width:100%;height:100%;display:block}' +
    '.kdc-pbg{width:100%;height:100%}.kdc-pq{font-size:9px;line-height:1.3;padding:5px;color:#4c3688;font-weight:700;overflow:hidden;max-height:56px}' +
    '.kdc-pc{width:42px;height:42px;border-radius:50%;border:3px solid #fff;background:#ece4ff;overflow:hidden}.kdc-pc svg{width:100%;height:100%;display:block}' +
    '.kdc-psw{width:44px;height:44px;border-radius:50%;background:#171039;overflow:hidden}.kdc-psw i{display:block;width:100%;height:100%;border-radius:50%}' +
    '.kdc-po{width:40px;height:40px}' +
    '.kdc-pt{font-size:10px;font-weight:800;color:#7a4a00;background:#ffe9a8;border-radius:999px;padding:4px 6px;text-align:center;line-height:1.2}' +
    '.kdc-t{flex:1;min-width:0}.kdc-t b{display:block;font-size:14px;line-height:1.3}.kdc-t span{display:block;font-size:12px;line-height:1.4;color:#6b5fa3;margin-top:2px}' +
    '.kdc-btns{flex:none;display:flex;flex-direction:column;gap:5px;align-items:stretch}' +
    '.kdc-b{border:0;border-radius:999px;padding:9px 13px;font:800 12.5px/1 "Be Vietnam Pro",system-ui,sans-serif;background:#7a5ae0;color:#fff;cursor:pointer;white-space:nowrap}' +
    '.kdc-b:active{transform:scale(.96)}.kdc-b[disabled]{background:rgba(122,90,224,.14);color:#6b5fa3;cursor:default;transform:none}' +
    '.kdc-b.alt{background:rgba(122,90,224,.14);color:#4c3688}.kdc-b.alt[disabled]{background:#e9ffe9;color:#2a7a3a}' +
    '.kdc-note{font-size:12.5px;line-height:1.5;color:#6b5fa3;padding:2px 4px 6px}' +
    '.kdc-corner{position:absolute;top:-8px;right:-8px;width:36%;height:36%;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))}.kdc-corner svg{width:100%;height:100%;display:block}' +
    '.kdc-empty{padding:18px 10px;text-align:center;font-size:13px;line-height:1.6;color:#6b5fa3}' +
    '.kdc-foot{padding-top:10px}.kdc-shop{width:100%;border:1.5px solid rgba(122,90,224,.3);background:#fff;color:#4c3688;border-radius:999px;padding:12px;font:800 13.5px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
    '.kdc-trayb{display:inline-flex;align-items:center;gap:6px;border:1.5px solid rgba(76,54,136,.18);background:rgba(139,111,224,.12);color:#4c3688;border-radius:999px;padding:5px 11px;font:800 11.5px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
    '.kdc-trayb svg.kdi{width:14px;height:14px}' +
    '.kdc-chip{flex:none;width:34px;height:34px;border-radius:50%;border:1.5px solid rgba(76,54,136,.18);background:#fff;padding:3px;cursor:pointer}.kdc-chip svg{width:100%;height:100%;display:block}.kdc-chip[disabled]{opacity:.4;cursor:default}' +
    '@media (prefers-reduced-motion:reduce){.kdc-drink{animation:none}.kdc-ov.on{animation:none}}';

  /* ===== Giao diện mới: toàn màn hình, nền thế giới của bạn ấy, biển neon, thẻ viền neon, nút cam ===== */
  var CSS2 = '' +
    '#kdc.kdc-ov{align-items:stretch;justify-content:center;background:#16122c}' +
    '#kdc.kdc-ov::before{content:"";position:absolute;left:0;right:0;top:0;height:68%;pointer-events:none;background-image:linear-gradient(180deg,rgba(12,10,28,.3),rgba(12,10,28,0) 30%),var(--kdc-bg,none);background-position:0 0,center bottom;background-size:100% 100%,cover;background-repeat:no-repeat}' +
    '#kdc .kdc-box{z-index:1;max-width:460px;height:100%;max-height:none;background:none;border-radius:0;padding:0;box-shadow:none;color:#fff}' +
    '#kdc .kdc-x{top:max(14px,env(safe-area-inset-top));left:14px;right:auto;width:auto;height:44px;padding:0 18px;border-radius:999px;border:2px solid rgba(160,130,255,.7);background:rgba(58,46,108,.58);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:800 15px/1 "Be Vietnam Pro",system-ui,sans-serif}' +
    '#kdc .kdc-h{flex:none;align-self:center;max-width:86%;margin:max(66px,calc(env(safe-area-inset-top) + 56px)) 0 0;padding:10px 22px;border-radius:22px;background:rgba(22,18,44,.92);border:3px solid #7ff0e0;box-shadow:0 0 18px rgba(0,240,220,.55),inset 0 0 14px rgba(0,240,220,.18);color:#ffd35a;text-transform:uppercase;font:800 22px/1.15 "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:.01em;text-shadow:0 0 10px rgba(255,170,40,.65),0 2px 0 #b86a10}' +
    '#kdc .kdc-stage{flex:1 1 auto;min-height:150px;padding:14px 18px 12px;gap:12px;align-items:flex-end;justify-content:center}' +
    '#kdc .kdc-av{width:136px;height:136px;border:3px solid rgba(127,240,224,.85);background:radial-gradient(circle at 50% 40%,rgba(255,255,255,.92),rgba(236,228,255,.6));box-shadow:0 0 22px rgba(127,240,224,.45)}' +
    '#kdc .kdc-say{background:rgba(255,255,255,.95);border:0;color:#2a2150;border-radius:20px;font-size:14px;padding:12px 14px;box-shadow:0 6px 16px rgba(10,5,30,.25)}' +
    '#kdc .kdc-panel{flex:0 1 auto;max-height:60%;min-height:0;display:flex;flex-direction:column;background:#16122c;border-top:1px solid rgba(255,255,255,.1);border-radius:26px 26px 0 0;padding:16px 14px calc(14px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 34px rgba(10,5,30,.4)}' +
    '#kdc .kdc-tab{background:rgba(255,255,255,.08);color:#fff;border:1.5px solid rgba(255,255,255,.12)}' +
    '#kdc .kdc-tab.on{background:linear-gradient(135deg,#FF9900,#FF5500);border-color:transparent;color:#2a1200;box-shadow:0 4px 12px rgba(255,120,0,.4)}' +
    '#kdc .kdc-list{flex:0 1 auto;min-height:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-content:start;padding:2px 2px 8px}' +
    '#kdc .kdc-note,#kdc .kdc-sec,#kdc .kdc-empty{grid-column:1/-1}' +
    '#kdc .kdc-note,#kdc .kdc-empty{color:rgba(255,255,255,.7)}#kdc .kdc-sec{color:#9be9ff;margin-top:6px}' +
    '#kdc .kdc-row{flex-direction:column;align-items:center;text-align:center;gap:6px;padding:10px 6px 9px;border-radius:18px;border:2px solid transparent;color:#fff;background:linear-gradient(rgba(26,28,52,.86),rgba(26,28,52,.86)) padding-box,linear-gradient(135deg,#27f0e0,#ffd35a) border-box;box-shadow:0 6px 16px rgba(8,4,28,.35)}' +
    '#kdc .kdc-row.using{background:linear-gradient(rgba(44,38,70,.92),rgba(44,38,70,.92)) padding-box,linear-gradient(135deg,#27f0e0,#ffd35a) border-box;box-shadow:0 0 0 2px rgba(255,211,90,.5),0 0 18px rgba(255,211,90,.35)}' +
    '#kdc .kdc-pv{width:72px;height:72px;border-radius:16px;background:radial-gradient(circle,rgba(255,210,120,.3),rgba(255,210,120,0) 70%)}' +
    '#kdc .kdc-pi svg{filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}' +
    '#kdc .kdc-t{flex:none;width:100%}#kdc .kdc-t b{color:#fff;font-size:12.5px;line-height:1.25}#kdc .kdc-t span{display:none}' +
    '#kdc .kdc-btns{width:100%}' +
    '#kdc .kdc-b{background:linear-gradient(135deg,#FFB020,#FF6A00);color:#2a1200;border-radius:12px;padding:10px 6px;box-shadow:0 3px 0 #b83c00,0 6px 12px rgba(255,100,0,.3)}' +
    '#kdc .kdc-b[disabled]{background:rgba(255,255,255,.1);color:rgba(255,255,255,.6);box-shadow:none}' +
    '#kdc .kdc-b.alt{background:transparent;border:1.5px solid rgba(127,240,224,.6);color:#9be9ff;box-shadow:none;padding:8px 6px}' +
    '#kdc .kdc-b.alt[disabled]{background:rgba(120,255,160,.12);color:#8cf0a8;border-color:rgba(120,255,160,.4)}' +
    '#kdc .kdc-foot{display:flex;gap:10px;padding-top:12px}' +
    '#kdc .kdc-shop{flex:1;margin:0!important;border:2px solid transparent;color:#fff;border-radius:16px;padding:14px 8px;background:linear-gradient(rgba(26,28,52,.92),rgba(26,28,52,.92)) padding-box,linear-gradient(135deg,#27f0e0,#ffd35a) border-box}';
  var CSS3 = '' +
    'html #kdc .kdc-tabs{gap:18px!important;border-bottom:1px solid rgba(255,255,255,.12);padding:0 2px!important;margin-bottom:10px}' +
    'html #kdc .kdc-tab{background:none!important;border:0!important;border-bottom:2px solid transparent!important;border-radius:0!important;box-shadow:none!important;padding:9px 0!important;color:rgba(255,255,255,.62)!important;font-weight:700}' +
    'html #kdc .kdc-tab.on{color:#5be0d0!important;border-bottom-color:#5be0d0!important}' +
    'html #kdc .kdc-note{background:none!important;border:0!important;box-shadow:none!important;padding:0 2px 2px!important;font-size:12px!important;line-height:1.4;color:rgba(255,255,255,.58)!important}' +
    'html #kdc .kdc-row{background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.14)!important;border-radius:16px!important;clip-path:none!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    'html #kdc .kdc-row.using{background:rgba(91,224,208,.1)!important;border-color:#5be0d0!important;box-shadow:none!important}' +
    'html #kdc .kdc-row.lock{border-style:dashed!important;background:rgba(255,255,255,.03)!important}' +
    'html #kdc .kdc-pv{background:none!important;border:0!important}' +
    'html #kdc .kdc-t b{font-weight:600}' +
    'html #kdc .kdc-b{background:#ffc247!important;color:#3a2300!important;border-radius:999px!important;box-shadow:none!important;padding:9px 6px!important;font-weight:700}' +
    'html #kdc .kdc-b[disabled]{background:rgba(255,255,255,.1)!important;color:rgba(255,255,255,.6)!important}' +
    'html #kdc .kdc-b.alt{background:transparent!important;border:1px solid rgba(255,255,255,.28)!important;color:rgba(255,255,255,.85)!important}' +
    'html #kdc .kdc-b[data-slot="prop"]{display:none!important}' +
    'html #kdc .kdc-b.buy{background:transparent!important;border:1px solid #ffc247!important;color:#ffc247!important}' +
    'html #kdc .kdc-shop{background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.18)!important;border-radius:999px!important;font-weight:600;padding:11px!important}' +
    'html #kdc .kdc-h{margin-top:max(62px,calc(env(safe-area-inset-top) + 54px))!important;padding:7px 18px!important;border-width:2px!important;border-radius:16px!important;font-size:15px!important;letter-spacing:.02em}' +
    'html #kdc .kdc-stage{flex:1 1 auto!important;min-height:0!important;background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:0 16px 10px!important;gap:10px;align-items:flex-end!important}' +
    'html #kdc .kdc-av{width:112px!important;height:112px!important;border:0!important;background:none!important;box-shadow:none!important}' +
    'html #kdc .kdc-av>svg{overflow:visible;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}' +
    'html #kdc .kdc-say{font-size:12.5px!important;padding:9px 12px!important;min-height:0!important;max-width:60%;margin-bottom:18px}' +
    'html #kdc .kdc-panel{max-height:66%!important;padding:6px 14px calc(10px + env(safe-area-inset-bottom,0px))!important}' +
    'html #kdc .kdc-tabs{margin-bottom:6px;flex:none!important}' +
    'html #kdc .kdc-list{gap:8px!important;padding:0 0 6px!important}' +
    'html #kdc .kdc-row{padding:8px 4px 7px!important;gap:3px!important;border-radius:14px!important}' +
    'html #kdc .kdc-pv{width:48px!important;height:48px!important}' +
    'html #kdc .kdc-pi,html #kdc .kdc-pm{padding:2px!important}' +
    'html #kdc .kdc-t b{font-size:11.5px!important;line-height:1.25!important}' +
    'html #kdc .kdc-b{padding:7px 4px!important;font-size:12px!important}' +
    'html #kdc .kdc-sec{margin-top:4px!important;font-size:11px!important}' +
    'html:has(#kdc.on) #kd-wallet #kd-red,html:has(#kdc.on) #kd-wallet #kd-snd{display:none!important}';
  function css4() {
    return 'html #kdc.kdc-ov{--W:min(100vw,460px);--u:calc(var(--W)/1408)}' +
      'html #kdc.kdc-ov::before{left:0;right:0;top:0;bottom:0;width:auto;height:auto;transform:none;background:var(--kdc-bg) center top/cover no-repeat;filter:none}' +
      'html #kdc .kdc-box{position:relative}' +
      'html #kdc .kdc-h{display:none!important}' +
      'html #kdc .kdc-stage{position:absolute;left:0;top:0;width:100%;height:330px;padding:0!important;pointer-events:none;flex:none!important}' +
      'html #kdc .kdc-av{position:absolute;pointer-events:auto;left:16px;top:190px;width:128px!important;height:128px!important;margin:0}' +
      'html #kdc .kdc-say{display:block!important;position:absolute;left:156px;right:14px;top:222px;max-width:none!important;margin:0!important;pointer-events:none;font-size:13px!important}' +
      'html #kdc .kdc-panel{position:absolute;left:10px;right:10px;top:330px;bottom:max(12px,env(safe-area-inset-bottom,0px));max-height:none!important;z-index:2}' +
      'html #kdc.kdc-ov::after{display:none}' +
      'html #kdc.kdc-ov.kdc-new::before{display:none}' +
      'html #kdc .kdc-panel{left:10px;right:10px;bottom:max(12px,env(safe-area-inset-bottom,0px));border-radius:22px!important;border:0.5px solid rgba(255,255,255,.28)!important;background:rgba(255,255,255,.12)!important;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:none!important;padding:8px 10px 10px!important}' +
      'html #kdc.kdc-lt .kdc-panel{background:rgba(255,255,255,.62)!important;border-color:rgba(255,255,255,.85)!important}' +
      'html #kdc.kdc-lt .kdc-tab{color:rgba(42,29,69,.6)!important}html #kdc.kdc-lt .kdc-tab.on{color:#0f7d73!important;border-bottom-color:#0f7d73!important}html #kdc.kdc-lt .kdc-tabs{border-bottom-color:rgba(42,29,69,.14)!important}' +
      'html #kdc.kdc-lt .kdc-note,html #kdc.kdc-lt .kdc-empty{color:rgba(42,29,69,.65)!important}html #kdc.kdc-lt .kdc-sec{color:#4b3a8c!important}' +
      'html #kdc.kdc-lt .kdc-row{background:rgba(255,255,255,.75)!important;border:0.5px solid rgba(255,255,255,.85)!important}html #kdc.kdc-lt .kdc-row.using{background:rgba(255,255,255,.8)!important;border-color:#0f7d73!important}html #kdc.kdc-lt .kdc-row.lock{background:rgba(255,255,255,.3)!important;border-color:rgba(42,29,69,.25)!important}' +
      'html #kdc.kdc-lt .kdc-t b{color:#2a1d45!important}html #kdc.kdc-lt .kdc-b.alt{border-color:rgba(42,29,69,.3)!important;color:#2a1d45!important}html #kdc.kdc-lt .kdc-b.alt[disabled]{color:#2f7d4a!important;background:rgba(60,170,100,.15)!important}' +
      'html #kdc.kdc-lt .kdc-b[disabled]{background:rgba(42,29,69,.1)!important;color:rgba(42,29,69,.5)!important}html #kdc.kdc-lt .kdc-b.buy{border-color:#b97a00!important;color:#8a5a00!important}' +
      'html #kdc.kdc-lt .kdc-shop{background:rgba(255,255,255,.6)!important;border-color:rgba(255,255,255,.85)!important;color:#2a1d45!important}' +
      'html #kdc .kdc-list{overflow-y:auto;scrollbar-width:none}html #kdc .kdc-list::-webkit-scrollbar{display:none}' +
      'html #kdc.kdc-lt .kdc-row{background:rgba(255,255,255,.88)!important;box-shadow:0 2px 8px rgba(60,40,120,.14)!important}' +
      'html #kdc.kdc-lt .kdc-pv{background:#fff!important;border:1.5px solid rgba(160,130,255,.55)!important;border-radius:14px!important;box-shadow:0 1px 4px rgba(60,40,120,.14)}' +
      'html #kdc .kdc-x{z-index:5}' +
      /* nút nổi khối: Dùng, Đeo, Uống, Cửa hàng, Trở về */
      'html #kdc .kdc-b:not([disabled]):not(.alt){position:relative;overflow:hidden;background:linear-gradient(180deg,#fff0a8 0%,#ffd34d 46%,#f29a0c 100%)!important;color:#4a2a00!important;font-weight:800!important;border:1px solid #ffe9a0!important;border-radius:999px!important;box-shadow:0 4px 0 #a85d05,0 7px 12px rgba(80,40,0,.3),inset 0 1px 0 rgba(255,255,255,.75)!important;text-shadow:0 1px 0 rgba(255,255,255,.45);transition:transform .08s,box-shadow .08s}' +
      'html #kdc .kdc-b:not([disabled]):not(.alt)::before{content:"";position:absolute;left:8%;right:8%;top:2px;height:42%;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.7),rgba(255,255,255,0));pointer-events:none}' +
      'html #kdc .kdc-b:not([disabled]):not(.alt):active{transform:translateY(3px)!important;box-shadow:0 1px 0 #a85d05,0 3px 6px rgba(80,40,0,.3),inset 0 1px 0 rgba(255,255,255,.6)!important}' +
      'html #kdc .kdc-b.alt:not([disabled]),html #kdc .kdc-b.buy:not([disabled]){border-radius:999px!important;background:linear-gradient(180deg,rgba(255,255,255,.2),rgba(255,255,255,.06))!important;box-shadow:0 3px 0 rgba(20,10,60,.45),inset 0 1px 0 rgba(255,255,255,.35)!important}' +
      'html #kdc .kdc-b.alt:not([disabled]):active{transform:translateY(2px)!important;box-shadow:0 1px 0 rgba(20,10,60,.45)!important}' +
      'html #kdc .kdc-b[disabled]{box-shadow:inset 0 2px 5px rgba(0,0,0,.25)!important}' +
      'html #kdc .kdc-x{background:linear-gradient(180deg,rgba(104,86,170,.78),rgba(54,42,110,.82))!important;border:2px solid rgba(190,165,255,.85)!important;box-shadow:0 4px 0 rgba(26,16,70,.65),0 8px 14px rgba(20,10,60,.3),inset 0 1px 0 rgba(255,255,255,.3)!important;color:#fff!important;font-weight:800;transition:transform .08s,box-shadow .08s}' +
      'html #kdc .kdc-x:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(26,16,70,.65)!important}' +
      'html #kdc .kdc-shop{background:linear-gradient(180deg,rgba(255,255,255,.96),rgba(236,226,255,.92))!important;border:1px solid #fff!important;color:#3a2a62!important;font-weight:800!important;box-shadow:0 4px 0 rgba(90,60,160,.55),0 8px 14px rgba(40,20,90,.25),inset 0 1px 0 #fff!important;transition:transform .08s,box-shadow .08s}' +
      'html #kdc .kdc-shop:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(90,60,160,.55)!important}';
  }
  /* ===== Tủ đồ phòng kho trắng: hộp LED, danh sách chạy ra, món bay về bàn (đơn vị u = 1/1376 bề rộng ảnh nền) ===== */
  function css5() {
    var R = 'html #kdc.kdc-room.kdc-ov', F = '"Be Vietnam Pro",system-ui,sans-serif', LED = 'text-shadow:0 0 6px rgba(0,255,230,.55)';
    return R + '{--u:calc(min(100vw,460px,100dvh*1376/2981)/1376);--cyt:calc(max(0px,calc(var(--u)*2981 - 100dvh))*.3);--cyb:calc(max(0px,calc(var(--u)*2981 - 100dvh))*.7);align-items:flex-start!important;justify-content:center!important;background:#dbd4c9!important}' +
      '@media (max-width:600px){'+R+'{--u:calc(max(min(100vw,460px),min(100dvh*1376/2981,460px))/1376)}}' +
      R + '::before,' + R + '::after{display:none!important}' +
      R + ' .kdc-box{position:relative!important;flex:none!important;width:calc(var(--u)*1376)!important;max-width:none!important;height:calc(var(--u)*2981)!important;max-height:none!important;margin:calc(var(--cyt)*-1) 0 0!important;padding:0!important;border-radius:0!important;border:0!important;box-shadow:none!important;overflow:hidden!important;background:#dbd4c9 url("' + BASE + 'assets/scene/phong_kho_tu_do.webp") 0 0/100% 100% no-repeat!important}' +
      R + ' .kdc-stage{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:0!important;padding:0!important;overflow:visible!important;background:none!important;border:0!important}' +
      R + ' .kdc-av{left:calc(var(--u)*518)!important;top:calc(var(--u)*190)!important;width:calc(var(--u)*340)!important;height:calc(var(--u)*340)!important;border:0!important;border-radius:0!important;outline:0!important;background:none!important;box-shadow:none!important}' +
      R + ' .kdc-av>svg{box-shadow:none!important;border-radius:0!important;overflow:visible}' +
      R + ' .kdc-av::before,' + R + ' .kdc-av::after{display:none!important}' +
      R + ' .kdc-panel{position:absolute!important;left:calc(var(--u)*110)!important;right:auto!important;width:calc(var(--u)*1156)!important;top:calc(var(--u)*610)!important;bottom:calc(max(var(--navb,56px),env(safe-area-inset-bottom,0px)) + 62px + var(--cyb))!important;height:auto!important;max-height:none!important;box-sizing:border-box;display:flex!important;flex-direction:column;padding:12px!important;border-radius:20px!important;border:1.5px solid rgba(127,240,224,.85)!important;background:linear-gradient(rgba(8,30,52,.86),rgba(12,22,50,.86))!important;box-shadow:0 0 14px rgba(0,240,220,.4),inset 0 0 14px rgba(0,240,220,.16)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;color:#dffffb;' + LED + ';overflow:hidden;z-index:3}' +
      R + ' .kdc-panel::before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(127,240,224,.07) 0 1px,transparent 1px 3px)}' +
      R + ' .kdc-h{display:block!important;position:relative;align-self:auto;max-width:none!important;width:auto!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;text-align:left;background:none!important;border-radius:0!important;font:800 12px/1.2 ' + F + '!important;letter-spacing:.04em;color:#7ff0e0!important;text-transform:uppercase;' + LED + '}' +
      R + ' .kdc-h::after{content:"";display:inline-block;width:6px;height:12px;margin-left:4px;background:#7ff0e0;box-shadow:0 0 6px #7ff0e0;vertical-align:-1px;animation:kdcBlink 1s steps(2) infinite}@keyframes kdcBlink{50%{opacity:0}}' +
      R + ' .kdc-tabs{position:relative;display:flex!important;gap:6px!important;margin:9px 0 0!important;padding:0!important;border:0!important;overflow:visible!important}' +
      R + ' .kdc-tab{flex:1!important;height:34px;padding:0 4px!important;display:flex;align-items:center;justify-content:center;border-radius:10px!important;border:1px solid rgba(127,240,224,.6)!important;background:rgba(127,240,224,.06)!important;color:#dffffb!important;font:700 12px/1 ' + F + '!important;box-shadow:none!important;' + LED + '}' +
      R + ' .kdc-tab.on{background:rgba(127,240,224,.28)!important;box-shadow:0 0 10px rgba(127,240,224,.7),inset 0 0 8px rgba(127,240,224,.3)!important;color:#fff!important}' +
      R + ' .kdc-list{position:relative;display:none!important;margin-top:4px;flex:1 1 auto;min-height:0;max-height:none;overflow-y:auto;padding:0!important;gap:0!important}' +
      R + ' .kdc-list.open{display:block!important}' +
      R + ' .kdc-list.run{animation:kdcRun .3s ease-out}@keyframes kdcRun{from{opacity:0;clip-path:inset(0 0 100% 0)}to{opacity:1;clip-path:inset(0)}}' +
      R + ' .kdc-sec{margin:9px 0 0!important;font:700 10.5px/1.2 ' + F + '!important;text-transform:none!important;letter-spacing:0!important;color:rgba(223,255,251,.72)!important;opacity:1!important}' +
      R + ' .kdc-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:5px}' +
      R + ' .kdc-tl{height:128px;min-width:0;padding:6px 4px 5px;border-radius:12px;border:1px solid rgba(127,240,224,.45);background:rgba(127,240,224,.07);color:#dffffb;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;font:800 12px/1.2 ' + F + ';cursor:pointer;overflow:hidden;-webkit-tap-highlight-color:transparent}' +
      R + ' .kdc-tl .kdc-pv{flex:none;width:64px!important;height:64px!important;box-sizing:border-box;display:grid!important;place-items:center;overflow:hidden;padding:4px;border-radius:16px!important;border:1px solid rgba(127,240,224,.55)!important;background:radial-gradient(circle at 50% 40%,rgba(127,240,224,.22),rgba(127,240,224,.06) 70%)!important;box-shadow:0 2px 6px rgba(0,0,0,.28)!important}' +
      R + ' .kdc-tl .kdc-pv:has(.kdc-pc,.kdc-pm){border-radius:50%!important;padding:0}' +
      R + ' .kdc-tl .kdc-pv>*{max-width:100%;max-height:100%;width:100%;height:100%;display:grid;place-items:center;overflow:hidden;box-sizing:border-box}' +
      R + ' .kdc-tl .kdc-pv:has(.kdc-pc,.kdc-pm)>*{border-radius:50%}' +
      R + ' .kdc-tl .kdc-pi,' + R + ' .kdc-tl .kdc-pm{padding:0!important}' +
      R + ' .kdc-tl .kdc-pv svg,' + R + ' .kdc-tl .kdc-pv img{max-width:100%;max-height:100%}' +
      R + ' .kdc-tl .kdc-pi svg{width:100%;height:100%;object-fit:contain}' +
      R + ' .kdc-tl .kdc-pv .kdr-card{width:52px;height:34px}' +
      R + ' .kdc-tl .kdc-pv .kdc-pt{font:800 8px/1.15 ' + F + ';text-align:center;text-wrap:balance}' +
      R + ' .kdc-tl>span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;max-width:100%;min-height:2.4em;text-align:center;text-wrap:balance;word-break:break-word;font:800 12px/1.2 ' + F + '}' +
      R + ' .kdc-tl>em{flex:none;height:18px;line-height:18px;font:800 11px/18px ' + F + ';font-style:normal;color:rgba(223,255,251,.78);white-space:nowrap}' +
      R + ' .kdc-tl.using>em{color:#7ff0e0}' +
      R + ' .kdc-tl.using{border-color:#7ff0e0;background:rgba(127,240,224,.2)}' +
      R + ' .kdc-tl.sel{border-color:#ffd35a;background:rgba(255,211,90,.18);box-shadow:0 0 10px rgba(255,211,90,.6)}' +
      R + ' .kdc-empty{position:relative;color:rgba(223,255,251,.8)!important;padding:14px 6px!important;font-size:12px!important}' +
      R + ' .kdc-say{display:block!important;position:relative!important;left:auto!important;right:auto!important;top:auto!important;max-width:none!important;margin:8px 0 0!important;padding:0!important;min-height:0!important;background:none!important;border:0!important;border-radius:0!important;font:600 11px/1.35 ' + F + '!important;color:rgba(223,255,251,.88)!important;text-align:center;pointer-events:none}' +
      R + ' .kdc-table{position:absolute;left:calc(var(--u)*150);width:calc(var(--u)*1060);top:calc(var(--u)*1740);height:calc(var(--u)*450);display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:2}' +
      R + ' .kdc-table:has(.kdc-tcard){position:fixed;left:0;top:0;right:0;bottom:0;width:auto;height:auto;padding:20px;background:rgba(6,10,24,.66);pointer-events:auto;z-index:60}' +
      R + ' .kdc-table:has(.kdc-tcard) .kdc-pad{display:none}' +
      R + ' .kdc-pad{position:absolute;bottom:calc(var(--u)*50);width:130px;height:46px;border-radius:50%;background:radial-gradient(ellipse,rgba(127,240,224,.55),rgba(127,240,224,0) 70%)}' +
      R + ' .kdc-tcard{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;width:min(100%,300px);box-sizing:border-box;padding:22px 18px 16px;border-radius:22px;background:linear-gradient(180deg,#fff,#ece4ff);border:1px solid #fff;box-shadow:0 18px 40px rgba(0,0,0,.45);text-align:center;pointer-events:auto}' +
      R + ' .kdc-cl{position:absolute;right:10px;top:10px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(122,90,224,.14);color:#4c3688;font-size:16px;cursor:pointer}' +
      R + ' .kdc-tcard.hid{visibility:hidden}.kdc-tcard.pop{animation:kdcPop .32s ease-out}@keyframes kdcPop{0%{transform:scale(.8)}60%{transform:scale(1.08)}100%{transform:scale(1)}}' +
      R + ' .kdc-tpv{width:60px;height:60px;display:grid;place-items:center;filter:drop-shadow(0 0 10px rgba(127,240,224,.9))}' +
      R + ' .kdc-tpv .kdc-pi,' + R + ' .kdc-tpv .kdc-pm{width:100%;height:100%;padding:0}' +
      R + ' .kdc-tn{font:800 16px/1.25 ' + F + ';color:#3a2a62}' +
      R + ' .kdc-td{font:600 12.5px/1.4 ' + F + ';color:#6b5fa3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical}' +
      R + ' .kdc-tb{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:2px}' +
      R + ' .kdc-table .kdc-b{height:40px;padding:0 20px!important;font-size:14px!important;display:inline-flex;align-items:center;justify-content:center}' +
      R + ' .kdc-table .kdc-b.alt:not([disabled]),' + R + ' .kdc-table .kdc-b.buy:not([disabled]){background:linear-gradient(180deg,#fff,#e9e2ff)!important;color:#3a2a62!important;border:0!important;box-shadow:0 3px 0 #a99fd6,inset 0 1px 0 #fff!important}' +
      R + ' .kdc-foot{position:absolute;left:calc(var(--u)*96);width:calc(var(--u)*1190);top:auto;bottom:calc(max(var(--navb,56px),env(safe-area-inset-bottom,0px)) + var(--cyb));height:auto;padding:0!important;display:flex;align-items:center;justify-content:center;gap:16px;z-index:2}' +
      R + ' .kdc-foot .kdc-shop{flex:none!important;width:auto!important;height:36px;margin:0!important;padding:0 20px!important;border-radius:999px!important;font-size:13px!important}' +
      R + ' .kdc-x{position:absolute!important;z-index:5;top:calc(max(14px,env(safe-area-inset-top)) + var(--cyt))}' +
      '.kdc-fly{position:fixed;z-index:9700;pointer-events:none;display:grid;place-items:center;filter:drop-shadow(0 0 8px #ffd35a)}.kdc-fly .kdc-pi,.kdc-fly .kdc-pm{width:100%;height:100%}.kdc-fly svg{width:100%;height:100%}' +
      '@media (prefers-reduced-motion:reduce){' + R + ' .kdc-list.run,' + R + ' .kdc-tcard.pop,' + R + ' .kdc-h::after{animation:none}}';
  }
  var FILTER3D = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><filter id="kd3d" x="-14%" y="-14%" width="128%" height="136%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="b"/><feDiffuseLighting in="b" surfaceScale="2.6" diffuseConstant="1.15" lighting-color="#ffffff" result="df"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting><feComposite in="df" in2="SourceAlpha" operator="in" result="dfc"/><feBlend in="SourceGraphic" in2="dfc" mode="multiply" result="mul"/><feComponentTransfer in="mul" result="mb"><feFuncR type="linear" slope="1.18"/><feFuncG type="linear" slope="1.18"/><feFuncB type="linear" slope="1.18"/></feComponentTransfer><feSpecularLighting in="b" surfaceScale="3.2" specularConstant=".85" specularExponent="26" lighting-color="#ffffff" result="sp"><fePointLight x="-8" y="-14" z="46"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="spc"/><feComposite in="mb" in2="spc" operator="arithmetic" k1="0" k2="1" k3=".9" k4="0"/></filter></defs></svg>';

  var root = null;
  function injectCss() {
    if (document.getElementById('kdc-css')) return;
    var st = document.createElement('style'); st.id = 'kdc-css'; st.textContent = CSS + CSS2 + CSS3 + css4() + css5(); (document.head || document.documentElement).appendChild(st);
    try { if (window.KD_RADAR_ITEMS) KD_RADAR_ITEMS.injectCss(); } catch (e) {}
  }
  if (document.head) injectCss(); else document.addEventListener('DOMContentLoaded', injectCss);
  function ensure() {
    if (root) return;
    injectCss();
    root = document.createElement('div'); root.className = 'kdc-ov'; root.id = 'kdc'; root.setAttribute('data-kdbuild','hi103'); (function () { var bt = document.createElement('div'); bt.textContent = 'hi103'; bt.style.cssText = 'position:absolute;right:8px;top:2px;z-index:9;font:600 9px sans-serif;color:rgba(255,255,255,.4);pointer-events:none'; setTimeout(function () { root.appendChild(bt); }, 0); })();
    root.classList.add('kdc-room');
    root.innerHTML = '<div class="kdc-box" role="dialog" aria-modal="true" aria-labelledby="kdc-h"><button type="button" class="kdc-x" aria-label="Đóng">‹ Trở về</button>' +
      '<div class="kdc-stage"><div class="kdc-av" id="kdc-av"></div></div>' +
      '<div class="kdc-panel"><div class="kdc-h" id="kdc-h"></div><div class="kdc-tabs" id="kdc-tabs" role="tablist"></div><div class="kdc-list" id="kdc-list"></div><div class="kdc-say" id="kdc-say"></div></div>' +
      '<div class="kdc-table" id="kdc-table"></div>' +
      '<div class="kdc-foot"><button type="button" class="kdc-shop" id="kdc-shop">Cửa hàng</button><button type="button" class="kdc-shop kdc-swap" id="kdc-swap" style="display:none">Đổi bạn</button></div></div>';
    if (!document.getElementById('kd3d')) document.body.insertAdjacentHTML('afterbegin', FILTER3D);
    document.body.appendChild(root);
    root.addEventListener('click', function (e) { if (e.target === root) (window.kdNudge||function(o){try{var c=o.firstElementChild;c&&c.animate&&c.animate([{translate:'0 0'},{translate:'-8px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:280,easing:'ease-out'})}catch(e){}})(root); });
    root.querySelector('.kdc-x').onclick = close;
    root.querySelector('#kdc-shop').onclick = goShop;
    root.querySelector('#kdc-swap').onclick = function () { close(); try { window.openCompanionPicker(false); } catch (e) {} };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('on')) close(); });
  }
  function goShop() {
    var base = /\/Test%20nhanh\/|\/Test nhanh\//.test(location.pathname) ? '' : 'Test nhanh/';
    location.href = base + 'bao_cao_tong_hop.html?shop=1&tab=' + (SHOP_TAB[tab] || 'bg');
  }
  function $(i) { return document.getElementById(i); }
  function say(t) { var s = $('kdc-say'); if (s) s.textContent = t; }
  function paintStage() { var a = $('kdc-av'); if (!a || sipTimer) return; a.innerHTML = avatar(3) + cornerHtml(); a.insertAdjacentHTML('beforeend', miniHtml(a) + fxHtmlC(a)); $('kdc-h').textContent = 'Tủ đồ của ' + mascotName(); }

  /* nút hành động của một món (hiện trên bàn trưng bày) */
  function actions(it) {
    if (it.slot === 'greet' && !owns(it)) return '<button type="button" class="kdc-b buy" data-act="buy">Mua ' + it.price + ' Coin</button>';
    var s = it.slot, using = eqOf(s) === it.id, b = '';
    if (s === 'prop') {
      var w = cooldownLeft(it.id);
      b = '<button type="button" class="kdc-b" data-act="drink" data-id="' + it.id + '"' + (w ? ' disabled data-cd="' + it.id + '"' : '') + '>' + (w ? 'Nghỉ ' + fmt(w) : 'Uống') + '</button>' +
        '<button type="button" class="kdc-b alt" data-act="eq" data-slot="prop" data-id="' + it.id + '"' + (using ? ' disabled' : '') + '>' + (using ? 'Đang gắn trên thẻ' : 'Gắn lên thẻ') + '</button>' +
        (using ? '<button type="button" class="kdc-b alt" data-act="un" data-slot="prop">Bỏ khỏi thẻ</button>' : '');
    } else if (s === 'greet') {
      b = '<button type="button" class="kdc-b" disabled>Dùng ở Radar</button>';
    } else if (using) {
      b = '<button type="button" class="kdc-b" disabled>Đang dùng</button>' + (REMOVABLE[s] && it.id !== 'ob_default' ? '<button type="button" class="kdc-b alt" data-act="un" data-slot="' + s + '">' + (s === 'sticker' ? 'Cởi ra' : 'Bỏ') + '</button>' : '');
    } else {
      b = '<button type="button" class="kdc-b" data-act="eq" data-slot="' + s + '" data-id="' + it.id + '">' + (({ sticker: 1, glass: 1, hat: 1, aura: 1 })[s] ? 'Đeo' : 'Dùng') + '</button>';
    }
    return b;
  }
  function tile(it) {
    var using = it.slot !== 'greet' && owns(it) && eqOf(it.slot) === it.id;
    return '<button type="button" class="kdc-tl' + (using ? ' using' : '') + (sel === it.id ? ' sel' : '') + '" data-sel="' + it.id + '"><div class="kdc-pv">' + preview(it) + '</div><span>' + esc(it.name) + '</span><em>' + (using ? 'Đang dùng' : (owns(it) ? 'Đã có' : (typeof it.price === 'number' && it.price > 0 ? it.price + ' Coin' : ''))) + '</em></button>';
  }
  function curItem() {
    if (!sel || !tab) return null;
    return (selIt && selIt.id === sel) ? selIt : item(sel);
  }
  function renderTable(hidden) {
    var T = $('kdc-table'); if (!T) return;
    var it = curItem();
    if (!it) { sel = ''; T.innerHTML = '<div class="kdc-pad"></div>'; return; }
    T.innerHTML = '<div class="kdc-pad"></div><div class="kdc-tcard' + (hidden ? ' hid' : '') + '" id="kdc-tcard"><button type="button" class="kdc-cl" data-act="close" aria-label="Đóng">✕</button><div class="kdc-tpv">' + preview(it) + '</div><div class="kdc-tn">' + esc(it.name) + '</div><div class="kdc-td">' + esc(it.desc || '') + '</div><div class="kdc-tb">' + actions(it) + '</div></div>';
  }
  function renderList() {
    var L = $('kdc-list'); if (!L) return;
    var t = TABS.filter(function (x) { return x.id === tab; })[0], h = '', n = 0, st = L.scrollTop;
    $('kdc-tabs').innerHTML = TABS.map(function (x) { return '<button type="button" class="kdc-tab' + (x.id === tab ? ' on' : '') + '" role="tab" aria-selected="' + (x.id === tab) + '" data-tab="' + x.id + '">' + x.name + '</button>'; }).join('');
    if (!t) { L.className = 'kdc-list'; L.innerHTML = ''; renderTable(); return; }
    if (t.cards) {
      L.className = 'kdc-list open'; L.innerHTML = renderCardsTab(); L.scrollTop = st;
      if (window.KDCards) KDCards.refresh(function () { if (tab === 'the') { var L2 = $('kdc-list'); if (L2) { var st2 = L2.scrollTop; L2.innerHTML = renderCardsTab(); L2.scrollTop = st2; } } });
      return;
    }
    t.slots.forEach(function (slot) {
      var list = ownedIn(slot).filter(function (x) { return !(slot === 'stamp' && x.id === 'stamp_none'); });
      if (slot === 'greet') items('greet').forEach(function (x) { if (list.indexOf(x) < 0 && typeof x.price === 'number' && x.price > 0) list.push(x); });
      if (!list.length) return;
      h += '<div class="kdc-sec">' + SEC[slot] + '</div><div class="kdc-grid">';
      list.forEach(function (it) { n++; h += tile(it); });
      h += '</div>';
    });
    if (!n) h = '<div class="kdc-empty">Chưa có món nào ở mục này.<br>Ghé Cửa hàng để chọn thêm nhé.</div>';
    L.className = 'kdc-list open'; L.innerHTML = h; L.scrollTop = st;
    renderTable();
  }
  /* món được chọn bay từ danh sách về bàn trưng bày */
  function fly(it) {
    var tile = document.querySelector('#kdc-list .kdc-tl.sel .kdc-pv'), card = $('kdc-tcard'), tpv = card && card.querySelector('.kdc-tpv');
    var done = function () { var c = $('kdc-tcard'); if (c) { c.classList.remove('hid'); c.classList.add('pop'); } };
    try {
      if (!tile || !tpv || !tile.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) return done();
      var r1 = tile.getBoundingClientRect(), r2 = tpv.getBoundingClientRect();
      var g = document.createElement('div'); g.className = 'kdc-fly'; g.innerHTML = tile.innerHTML;
      g.style.cssText = 'left:' + r1.left + 'px;top:' + r1.top + 'px;width:' + r1.width + 'px;height:' + r1.height + 'px';
      document.body.appendChild(g);
      var dx = r2.left + r2.width / 2 - (r1.left + r1.width / 2), dy = r2.top + r2.height / 2 - (r1.top + r1.height / 2), k = Math.min(1.6, r2.height / Math.max(10, r1.height));
      var an = g.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: 'translate(' + (dx * .4) + 'px,' + (dy * .4 - 50) + 'px) scale(1.35)', opacity: 1, offset: .45 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')', opacity: 1 }
      ], { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)' });
      an.onfinish = an.oncancel = function () { try { g.remove(); } catch (e) {} done(); };
      setTimeout(function () { try { g.remove(); } catch (e) {} done(); }, 900);
    } catch (e) { done(); }
  }
  function select(id) {
    sel = id; selIt = item(id); sfx('tap'); renderList(); var it = curItem(); if (!it) return;
    renderTable(false); { var c0 = $('kdc-tcard'); if (c0) c0.classList.add('pop'); }
  }
  function tick() {
    var b = document.querySelectorAll('#kdc [data-cd]'), redo = false;
    for (var i = 0; i < b.length; i++) {
      var w = cooldownLeft(b[i].getAttribute('data-cd'));
      if (w) b[i].textContent = 'Nghỉ ' + fmt(w); else redo = true;
    }
    if (redo) renderList();
  }
  function onList(e) {
    var t = e.target.closest ? e.target.closest('button') : null; if (!t) return;
    if (t.dataset.card) { if (window.KDCardView) KDCardView.open(t.dataset.card); return; }
    if (t.dataset.sel) { select(t.dataset.sel); return; }
    if (t.dataset.tab) {
      if (t.dataset.tab === 'honor') { if (window.KDHonor) KDHonor.open(); return; } if (t.dataset.tab === 'ufo') { if (window.KDGarage) KDGarage.open(); return; }
      var same = tab === t.dataset.tab; tab = same ? null : t.dataset.tab; sel = ''; sfx('tap'); say(tab ? ' ' : IDLE_LINE); renderList();
      var L = $('kdc-list'); if (L && tab) { L.classList.remove('run'); void L.offsetWidth; L.classList.add('run'); }
      return;
    }
    var act = t.dataset.act; if (!act) return;
    if (act === 'close') { sel = ''; sfx('tap'); renderList(); return; }
    if (act === 'eq') equip(t.dataset.slot, t.dataset.id);
    else if (act === 'un') equip(t.dataset.slot, '');
    else if (act === 'drink') drink(t.dataset.id);
    else if (act === 'buy') goShop();
  }
  function drink(id) {
    var r = use(id); if (!r.ok) return;
    var av = $('kdc-av'); av.innerHTML = avatar(5) + cornerHtml(); av.insertAdjacentHTML('beforeend', miniHtml(av) + fxHtmlC(av)); sip(av, id, null);
    say(r.line); clearTimeout(sipTimer);
    sipTimer = setTimeout(function () { sipTimer = null; paintStage(); say(IDLE_LINE); }, SIP_MS);
    renderList();
  }

  /* Nền tủ đồ = phòng kho trắng (assets/scene/phong_kho_tu_do.webp), giống nhau cho mọi bạn. */
  function open(t) {
    ensure();
    if (t === 'ufo') { t = undefined; setTimeout(function () { if (window.KDGarage) KDGarage.open(); }, 60); }
    if (t === 'drink' || t === 'wear') t = 'char'; else if (t === 'card' || t === 'talk' || t === 'msg' || t === 'radar2' || t === 'honor') t = 'radar';
    tab = (t && TABS.some(function (x) { return x.id === t && x.slots.length; })) ? t : null; sel = '';
    try { var d = D(); if (d && window.KD_RADAR_ITEMS) KD_RADAR_ITEMS.data.title.forEach(function (x) { if (x.need && (d.streak_days || 0) >= x.need && d.owned_items.indexOf(x.id) < 0) d.owned_items.push(x.id); }); } catch (e) {}
    $('kdc-shop').style.display = document.querySelector('#kdrive-shop-modal.active') ? 'none' : '';
    $('kdc-swap').style.display = (typeof window.openCompanionPicker === 'function') ? '' : 'none';
    try { var hh = new Date().getHours() + new Date().getMinutes() / 60, wd = curWorld(); root.classList.toggle('kdc-lt', true); } catch (e) {}
    sipTimer = null; paintStage(); say(tab ? ' ' : IDLE_LINE); renderList();
    $('kdc-tabs').onclick = onList; $('kdc-list').onclick = onList; $('kdc-table').onclick = onList;
    root.classList.add('on'); sfx('tap');
    clearInterval(timer); timer = setInterval(tick, 1000);
    try { $('kdc').querySelector('.kdc-x').focus(); } catch (e) {}
  }
  function close() {
    if (!root) return;
    root.classList.remove('on'); clearInterval(timer); timer = null; clearTimeout(sipTimer); sipTimer = null;
    fire(onChg, null, null);
  }

  window.KDCloset = {
    open: open, close: close, drinks: drinks, use: use, sip: sip, cooldownLeft: cooldownLeft, owns: function (id) { var it = item(id); return !!it && owns(it); },
    badge: cornerHtml, backdrop: bgBack,
    onChange: function (f) { onChg.push(f); }, onUse: function (f) { onUse.push(f); },
    isOpen: function () { return !!root && root.classList.contains('on'); }, COOLDOWN: COOLDOWN
  };
})();
