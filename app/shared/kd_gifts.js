/* K-DRIVE · Quà tặng và Lời yêu thương trong Trạm.
   - Vào Trạm của bạn bè: nút Tặng quà / Lời yêu thương (openSend, openLove). Trừ Coin vàng ngay trên máy chủ.
   - Trạm của mình: nút Quà (openInbox) xem ai tặng quà, ai gửi lời; bày quà vào chỗ nào cũng được (kéo thả, tối đa 12), gắn 1 món lên linh vật, gửi lời cảm ơn.
   - mount(card, gifts, opts): vẽ lớp quà đã bày lên khung Trạm (của mình kéo được, của bạn chỉ xem).
   Quà: danh mục lấy từ KDTriKy.gifts (id gf_*). Lời yêu thương: lv_01..lv_12, chỉ gửi lời có sẵn, không có ô gõ chữ.
   Cần: KDSync.api, KD (coin), KDTriKy (danh mục + gắn lên linh vật). */
(function () {
  'use strict';
  if (window.KDGifts) return;
  var API = '/v1/social/';
  var PLACE_CAP = 12, DAY_CAP = 5;
  var Z = 100600;

  /* ---------- lời yêu thương ---------- */
  var LOVES = [
    { id: 'lv_01', t: 'Chúc bạn một ngày nhẹ nhàng', p: 19, i: 'sun' }, { id: 'lv_02', t: 'Cảm ơn vì luôn có bạn', p: 19, i: 'heart' },
    { id: 'lv_03', t: 'Ngủ ngon nhé', p: 19, i: 'moon' }, { id: 'lv_04', t: 'Nhớ nghỉ ngơi nhé', p: 29, i: 'cup' },
    { id: 'lv_05', t: 'Cố lên, mình ở đây', p: 29, i: 'cloud' }, { id: 'lv_06', t: 'Chúc may mắn', p: 29, i: 'clover' },
    { id: 'lv_07', t: 'Hôm nay bạn làm tốt lắm', p: 29, i: 'trophy' }, { id: 'lv_08', t: 'Chúc mừng sinh nhật', p: 39, i: 'cake' },
    { id: 'lv_09', t: 'Tự hào về bạn', p: 39, i: 'spark' }, { id: 'lv_10', t: 'Mình rất quý bạn', p: 49, i: 'flower' },
    { id: 'lv_11', t: 'Mãi là bạn nhé', p: 49, i: 'comet' }, { id: 'lv_12', t: 'Gửi bạn một vì sao', p: 59, i: 'star' }
  ];
  var LBY = {}; LOVES.forEach(function (l) { LBY[l.id] = l; });
  var IC = {
    heart: ['#ff5d8f', '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/>'],
    star: ['#ffd24a', '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>'],
    moon: ['#b8a4ff', '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" fill="currentColor"/>'],
    sun: ['#ffb14a', '<circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>'],
    cake: ['#ff8fb8', '<path d="M4 20v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7z" fill="currentColor"/><path d="M12 10.5V7" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M12 2.8c1.1 1 1.3 1.9 0 3-1.300-1.100-1.100-2 0-3z" fill="#ffd24a"/><path d="M4 16c2 1.500 4 1.500 6 0s4-1.500 6 0 3 1 4 0" stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"/>'],
    clover: ['#4fd48a', '<circle cx="9" cy="9" r="3.6" fill="currentColor"/><circle cx="15" cy="9" r="3.6" fill="currentColor"/><circle cx="9" cy="14.5" r="3.6" fill="currentColor"/><circle cx="15" cy="14.5" r="3.6" fill="currentColor"/><path d="M12 13l3 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
    trophy: ['#ffc83d', '<path d="M7 3.5h10v5.500a5 5 0 0 1-10 0z" fill="currentColor"/><path d="M7 5.500H4v1.500a3.200 3.200 0 0 0 3.200 3.200M17 5.500h3v1.500a3.200 3.200 0 0 1-3.200 3.200" stroke="currentColor" stroke-width="1.800" fill="none"/><path d="M12 14v4M8 21h8" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'],
    flower: ['#ff7ad0', '<circle cx="12" cy="6" r="3.6" fill="currentColor"/><circle cx="18" cy="10.500" r="3.6" fill="currentColor"/><circle cx="15.800" cy="17.500" r="3.6" fill="currentColor"/><circle cx="8.200" cy="17.500" r="3.6" fill="currentColor"/><circle cx="6" cy="10.500" r="3.6" fill="currentColor"/><circle cx="12" cy="12.500" r="3" fill="#ffd24a"/>'],
    spark: ['#7fd6ff', '<path d="M12 2l2.200 7.800L22 12l-7.800 2.200L12 22l-2.200-7.800L2 12l7.800-2.200z" fill="currentColor"/>'],
    comet: ['#9db7ff', '<circle cx="16.500" cy="7.500" r="4.600" fill="currentColor"/><path d="M13 11L3 21M10.500 8L3 15M16 14l-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".7"/>'],
    cup: ['#ffb27a', '<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" fill="currentColor"/><path d="M16 9.500h1.500a2.500 2.500 0 0 1 0 5H16" stroke="currentColor" stroke-width="2" fill="none"/><path d="M9 3.500c-1 1.200 1 2 0 3.300M12.500 3.500c-1 1.200 1 2 0 3.300" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" fill="none" opacity=".7"/>'],
    cloud: ['#bcd0ff', '<path d="M7 18a4.500 4.500 0 0 1-.6-8.960A6 6 0 0 1 18 10.500 3.800 3.800 0 0 1 17.500 18z" fill="currentColor"/>']
  };
  function icon(k, s) { var d = IC[k] || IC.heart; return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" style="color:' + d[0] + '" aria-hidden="true">' + d[1] + '</svg>'; }
  var COIN = '<svg width="13" height="13" viewBox="0 0 10 10" aria-hidden="true" style="flex:none"><circle cx="5" cy="5" r="4.2" fill="#f5c542" stroke="#d99800"/></svg>';
  var RC = { c: '#7f93b8', r: '#3b8be8', e: '#8a4fe0', l: '#f0a800' };

  /* ---------- tiện ích ---------- */
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function coins() { try { return Math.max(0, Math.floor(KD.coins())); } catch (e) { return 0; } }
  function sfx(n) { try { if (window.KDRadarCtx) KDRadarCtx.sfx(n); else if (window.KDSfx) KDSfx.play(n); } catch (e) {} }
  function api(path, body) { return (window.KDSync && KDSync.api) ? KDSync.api('POST', API + path, body || {}) : Promise.resolve({ status: 0, json: null }); }
  function isMember() { try { var t = window.KD && KD.tier && KD.tier(); return !!(t && t.active && t.id !== 't0'); } catch (e) { return false; } }
  function gifts() { return (window.KDTriKy && KDTriKy.gifts) || []; }
  function gOf(id) { var g = gifts(); for (var i = 0; i < g.length; i++) if (g[i].id === id) return g[i]; return null; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function nickOf(n) { n = String(n || '').trim(); return n && n !== 'Người bạn chưa biết tên' ? n : 'Một người bạn'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  /* tên người gửi: bạn số mấy trong danh sách bạn bè của mình (Bạn 01, Bạn 02…), không có thì lấy biệt danh */
  function whoOf(code, nick) {
    try { var al = JSON.parse(localStorage.getItem('kd_alias') || '{}')[code]; if (typeof al === 'string' && al) return al; } catch (e) {}   /* tên bạn tự đặt */
    try { var al = JSON.parse(localStorage.getItem('kd_alias') || '{}')[code]; if (typeof al === 'string' && al) return al; } catch (e) {}   /* tên bạn tự đặt (chỉ trên máy này) */
    try { var f = window.KDRadarCtx && KDRadarCtx.SOC && KDRadarCtx.SOC.friends || []; for (var i = 0; i < f.length; i++) if (f[i].code === code && f[i].n) return 'Bạn ' + pad2(f[i].n); } catch (e) {}
    return nickOf(nick);
  }
  function dmy(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? m[3] + '/' + m[2] : ''; }
  var toastT = 0;
  function toast(t) {
    var e = document.getElementById('kdg-tt'); if (!e) { e = el('div', 'kdg-tt'); e.id = 'kdg-tt'; e.setAttribute('role', 'status'); document.body.appendChild(e); }
    e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('on'); }, 2600);
  }
  function member() { try { if (window.KDRadarCtx && KDRadarCtx.memberGate) { KDRadarCtx.memberGate(); return; } } catch (e) {} toast('Cần là hội viên để tặng quà'); }

  var cssOn = false;
  function css() {
    if (cssOn) return; cssOn = true;
    var s = document.createElement('style'); s.id = 'kdg-css';
    s.textContent =
      '.kdg-ov{position:fixed;inset:0;z-index:' + Z + ';display:flex;align-items:flex-end;justify-content:center;background:rgba(6,4,20,.74);font-family:"Be Vietnam Pro",system-ui,sans-serif;color:#fff}.kdg-ov.mid{align-items:center;padding:18px;z-index:' + (Z + 2) + '}' +
      '.kdg-ov *{box-sizing:border-box}.kdg-sh{width:min(100%,460px);height:min(86vh,720px);display:flex;flex-direction:column;background:linear-gradient(180deg,#241a5a,#140f33 40%);border:1px solid rgba(160,130,255,.4);border-bottom:0;border-radius:24px 24px 0 0;padding:14px 14px calc(12px + env(safe-area-inset-bottom))}' +
      '.kdg-h{flex:none;display:flex;align-items:center;gap:10px}.kdg-h h2{flex:1;min-width:0;margin:0;font-size:17px;font-weight:800;line-height:1.25;text-wrap:balance}' +
      '.kdg-bal{flex:none;display:flex;align-items:center;gap:5px;height:34px;padding:0 12px;border-radius:17px;background:rgba(255,255,255,.1);font-weight:800;font-size:13.5px}' +
      '.kdg-x{flex:none;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;font-size:17px;cursor:pointer}' +
      '.kdg-tabs{flex:none;display:flex;gap:8px;margin:12px 0 10px}.kdg-tab{flex:1;height:38px;border-radius:19px;border:1.5px solid rgba(160,130,255,.45);background:rgba(255,255,255,.06);color:#d7d0ff;font:800 13.5px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}.kdg-tab.on{background:linear-gradient(180deg,#ffd75e,#f0a800);border-color:#ffe08a;color:#4a3300}' +
      '.kdg-b{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:2px 1px 6px}.kdg-note{margin:8px 2px 0;font-size:12px;line-height:1.45;color:#bfb6ee;text-wrap:pretty}' +
      '.kdg-g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.kdg-c{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px 7px;border-radius:16px;border:1.5px solid var(--rc,#7f93b8);background:rgba(255,255,255,.07);color:#fff;cursor:pointer;font:700 11px/1.2 "Be Vietnam Pro",system-ui,sans-serif}' +
      '.kdg-c img{width:66px;height:66px;object-fit:contain;filter:drop-shadow(0 4px 5px rgba(0,0,0,.4))}.kdg-c span.n{display:block;min-height:2.4em;text-align:center;text-wrap:balance}.kdg-pr{display:flex;align-items:center;gap:4px;font-weight:800;font-size:12px;color:#ffd45e}.kdg-c.no{opacity:.5}' +
      '.kdg-ls{display:flex;flex-direction:column;gap:8px}.kdg-l{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;border:1.5px solid rgba(160,130,255,.4);background:rgba(255,255,255,.07);color:#fff;text-align:left;cursor:pointer;font:700 14px/1.3 "Be Vietnam Pro",system-ui,sans-serif}.kdg-l .t{flex:1;min-width:0;text-wrap:balance}.kdg-l.no{opacity:.5}' +
      '.kdg-dlg{width:min(100%,340px);background:#140f33;border:1px solid rgba(255,214,120,.45);border-radius:22px;padding:18px 16px 14px;text-align:center}.kdg-dlg img.big{width:132px;height:132px;object-fit:contain;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}.kdg-dlg h3{margin:6px 0 2px;font-size:17px;font-weight:800;text-wrap:balance}' +
      '.kdg-dlg p{margin:8px 0 12px;font-size:13px;line-height:1.5;color:#d7d0ff;text-wrap:balance}.kdg-pill{display:inline-block;padding:3px 12px;border-radius:12px;font-weight:800;font-size:11.5px;color:#fff;background:var(--rc,#7f93b8)}.kdg-bub{margin:6px 0 4px;padding:14px 12px;border-radius:18px;background:rgba(255,255,255,.1);font-weight:800;font-size:15px;line-height:1.35;text-wrap:balance}' +
      '.kdg-acts{display:flex;gap:8px}.kdg-btn{flex:1;height:46px;border:0;border-radius:23px;font:800 14.5px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;color:#4a3300;background:linear-gradient(180deg,#ffd75e,#f0a800);box-shadow:0 3px 0 #b57c00}.kdg-btn.g{background:rgba(255,255,255,.14);color:#fff;box-shadow:none}.kdg-btn:disabled{opacity:.45;box-shadow:none;cursor:default}.kdg-btn.s{flex:none;height:36px;padding:0 14px;font-size:12.5px}' +
      '.kdg-r{display:flex;align-items:center;gap:10px;padding:10px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);margin-bottom:8px}.kdg-r img{flex:none;width:54px;height:54px;object-fit:contain}.kdg-r .ic{flex:none;width:54px;height:54px;display:grid;place-items:center;border-radius:14px;background:rgba(255,255,255,.08)}' +
      '.kdg-r .tx{flex:1;min-width:0;font-size:13px;line-height:1.35;text-wrap:balance}.kdg-r .tx b{font-weight:800}.kdg-r .tx small{display:block;margin-top:2px;color:#bfb6ee;font-size:11.5px}.kdg-r.new{border-color:#ffd45e;box-shadow:0 0 0 1px rgba(255,212,94,.5)}.kdg-ra{flex:none;display:flex;flex-direction:column;gap:5px;align-items:stretch}' +
      '.kdg-empty{padding:34px 18px;text-align:center;font-size:13.5px;line-height:1.5;color:#cfc8f5;text-wrap:balance}' +
      '.kdg-tt{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:' + (Z + 5) + ';max-width:84%;padding:9px 16px;border-radius:999px;background:rgba(20,10,50,.95);border:1px solid rgba(255,214,120,.5);color:#fff;font:700 13px/1.3 "Be Vietnam Pro",system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .25s;text-align:center;text-wrap:balance}.kdg-tt.on{opacity:1}' +
      '.kdts-gl{position:absolute;left:3%;right:3%;top:10px;bottom:27%;z-index:2;pointer-events:none}.kdg-pl{position:absolute;width:16%;aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:auto;touch-action:none;cursor:pointer;-webkit-tap-highlight-color:transparent}.kdg-pl.own{cursor:grab}' +
      '.kdg-pl img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;filter:drop-shadow(0 4px 5px rgba(0,0,0,.5));animation:kdgBob 3.6s ease-in-out infinite alternate;animation-delay:var(--d,0s)}.kdg-pl.mv img{animation:none;scale:1.12}@keyframes kdgBob{to{transform:translateY(-5%)}}' +
      '@media (prefers-reduced-motion:reduce){.kdg-pl img{animation:none}}' +
      '.kdg-gb{flex:1;min-width:0;height:42px;border-radius:21px;border:1.5px solid rgba(255,211,90,.85);background:rgba(20,10,50,.82);color:#ffd35a;font:800 14px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}';
    document.head.appendChild(s);
  }

  /* ---------- khung bottom sheet ---------- */
  function sheet(title, withBal) {
    css();
    var ov = el('div', 'kdg-ov'), sh = el('div', 'kdg-sh'); ov.appendChild(sh); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title);
    sh.innerHTML = '<div class="kdg-h"><h2></h2>' + (withBal ? '<span class="kdg-bal">' + COIN + '<span class="bv"></span></span>' : '') + '<button type="button" class="kdg-x" aria-label="Đóng">✕</button></div><div class="kdg-tabs" hidden></div><div class="kdg-b"></div>';
    sh.querySelector('h2').textContent = title;
    function bal() { var b = sh.querySelector('.bv'); if (b) b.textContent = fmt(coins()); }
    bal();
    sh.querySelector('.kdg-x').onclick = function () { sfx('tap'); ov.remove(); };
    document.body.appendChild(ov);
    return { ov: ov, sh: sh, body: sh.querySelector('.kdg-b'), tabs: sh.querySelector('.kdg-tabs'), bal: bal, close: function () { ov.remove(); } };
  }
  function dialog(html) {
    css(); var ov = el('div', 'kdg-ov mid'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="kdg-dlg">' + html + '</div>'; document.body.appendChild(ov); return ov;
  }

  /* ---------- gửi: dùng chung cho quà và lời ---------- */
  function errText(r) {
    var e = r && r.json && r.json.error;
    if (e === 'day_cap') return 'Hôm nay bạn đã gửi đủ ' + DAY_CAP + ' lần cho người này';
    if (e === 'not_friends') return 'Chỉ gửi được cho bạn bè';
    if (e === 'unavailable') return 'Tính năng đang bảo trì, thử lại sau nhé';
    if (e === 'no_coin') return 'Số Coin trên máy chủ chưa khớp, thử lại sau nhé';
    return 'Chưa gửi được, thử lại sau nhé';
  }
  function doSend(code, nick, itemId, price, label, sh, done) {
    var c = coins(); if (c < price) return;
    try { KD.setCoins(c - price); KD.save(); } catch (e) {}
    if (sh && sh.bal) sh.bal();
    api('gift_send', { code: code, item: itemId }).then(function (r) {
      if (r.status === 200 && r.json && r.json.ok) { sfx('ok'); if (sh && sh.bal) sh.bal(); done(true, r.json); return; }
      try { KD.setCoins(KD.coins() + price); KD.save(); } catch (e) {}
      if (sh && sh.bal) sh.bal();
      if (r.json && r.json.error === 'need_member') { done(false, r.json); member(); return; }
      toast(errText(r)); done(false, r.json);
    }, function () { try { KD.setCoins(KD.coins() + price); KD.save(); } catch (e) {} if (sh && sh.bal) sh.bal(); toast('Chưa gửi được, thử lại sau nhé'); done(false); });
  }
  function confirmSend(o, sh) {
    /* o: { code, nick, id, price, name, img, icon, rar, body, kind } */
    var ov = dialog(
      (o.img ? '<img class="big" src="' + esc(o.img) + '" alt="" draggable="false">' : '<div style="display:grid;place-items:center;height:84px">' + icon(o.icon, 64) + '</div>') +
      '<h3></h3>' + (o.rar ? '<span class="kdg-pill" style="--rc:' + (RC[o.rar] || '#7f93b8') + '">' + esc(o.rarName) + '</span>' : '') +
      '<p></p><div class="kdg-acts"><button type="button" class="kdg-btn g" id="kdg-no">Để sau</button><button type="button" class="kdg-btn" id="kdg-ok" style="display:flex;align-items:center;justify-content:center;gap:6px">' + COIN + fmt(o.price) + ' · Gửi</button></div>');
    ov.querySelector('h3').textContent = o.name;
    ov.querySelector('p').textContent = o.body;
    var ok = ov.querySelector('#kdg-ok'), no = ov.querySelector('#kdg-no');
    if (coins() < o.price) ok.disabled = true;
    no.onclick = function () { sfx('tap'); ov.remove(); };
    ok.onclick = function () {
      if (ok.disabled) return; ok.disabled = true; no.disabled = true; sfx('tap');
      doSend(o.code, o.nick, o.id, o.price, o.name, sh, function (good, j) {
        ov.remove();
        if (good) { toast(o.kind === 'love' ? 'Đã gửi lời yêu thương cho ' + o.who + (j && j.left != null ? '. Còn ' + j.left + ' lượt hôm nay' : '') : 'Đã tặng ' + o.name + ' cho ' + o.who + (j && j.left != null ? '. Còn ' + j.left + ' lượt hôm nay' : '')); }
      });
    };
  }

  /* ---------- kho quà để tặng ---------- */
  function openSend(code, nick) {
    if (!isMember()) { member(); return; }
    var who = whoOf(code, nick), S = sheet('Tặng quà cho ' + who, true), tab = 'f';
    var TABS = [['f', 'Quà nữ'], ['m', 'Quà nam'], ['x', 'Đặc biệt']];
    S.tabs.hidden = false;
    function paint() {
      S.tabs.innerHTML = '';
      TABS.forEach(function (t) { var b = el('button', 'kdg-tab' + (tab === t[0] ? ' on' : ''), t[1]); b.type = 'button'; b.onclick = function () { tab = t[0]; sfx('tap'); paint(); }; S.tabs.appendChild(b); });
      var list = gifts().filter(function (g) { return g.id.charAt(3) === tab; }).sort(function (a, b) { return a.price - b.price; });
      var h = '<div class="kdg-g">';
      list.forEach(function (g) {
        h += '<button type="button" class="kdg-c' + (coins() < g.price ? ' no' : '') + '" data-id="' + g.id + '" style="--rc:' + (RC[g.r] || '#7f93b8') + '"><img src="' + esc(g.img) + '" alt="" draggable="false"><span class="n">' + esc(g.name) + '</span><span class="kdg-pr">' + COIN + fmt(g.price) + '</span></button>';
      });
      S.body.innerHTML = h + '</div><p class="kdg-note">Quà nằm trong hộp quà của bạn ấy. Bạn ấy có thể bày trong Trạm hoặc gắn lên linh vật, tên bạn hiện trên món quà. Mỗi người nhận tối đa ' + DAY_CAP + ' lần quà hoặc lời mỗi ngày.</p>';
      S.body.querySelectorAll('.kdg-c').forEach(function (b) {
        b.onclick = function () {
          var g = gOf(b.getAttribute('data-id')); if (!g) return; sfx('tap');
          confirmSend({ code: code, nick: nick, id: g.id, price: g.price, name: g.name, img: g.img, rar: g.r, rarName: g.rn, kind: 'gift', body: 'Tặng ' + g.name + ' cho ' + who + '. Quà nằm trong hộp quà của bạn ấy và hiện tên bạn.', who: who }, S);
        };
      });
    }
    paint();
  }

  /* ---------- lời yêu thương ---------- */
  function openLove(code, nick) {
    if (!isMember()) { member(); return; }
    var who = whoOf(code, nick), S = sheet('Lời yêu thương cho ' + who, true);
    var h = '<div class="kdg-ls">';
    LOVES.forEach(function (l) {
      h += '<button type="button" class="kdg-l' + (coins() < l.p ? ' no' : '') + '" data-id="' + l.id + '">' + icon(l.i, 34) + '<span class="t">' + esc(l.t) + '</span><span class="kdg-pr">' + COIN + fmt(l.p) + '</span></button>';
    });
    S.body.innerHTML = h + '</div><p class="kdg-note">Bạn ấy nhận lời trong hộp quà của Trạm và có thể gửi lại lời cảm ơn. Mỗi người nhận tối đa ' + DAY_CAP + ' lần quà hoặc lời mỗi ngày.</p>';
    S.body.querySelectorAll('.kdg-l').forEach(function (b) {
      b.onclick = function () {
        var l = LBY[b.getAttribute('data-id')]; if (!l) return; sfx('tap');
        confirmSend({ code: code, nick: nick, id: l.id, price: l.p, name: l.t, icon: l.i, kind: 'love', body: 'Gửi lời này cho ' + who + '. Bạn ấy sẽ thấy lời và tên bạn.', who: who }, S);
      };
    });
  }

  /* ---------- hộp quà của mình ---------- */
  var INBOX = { items: [], unread: 0, off: false };
  function loadInbox(mark, cb) {
    api('gift_inbox', mark ? { mark_seen: true } : {}).then(function (r) {
      if (r.status === 200 && r.json) { INBOX = { items: r.json.items || [], unread: r.json.unread || 0, off: !!r.json.off }; ensureOwned(); }
      if (cb) cb(r.status === 200);
    }, function () { if (cb) cb(false); });
  }
  /* quà nhận được đã nằm trong kho trên máy chủ; ghi vào máy ngay để gắn được không cần chờ đồng bộ */
  function ensureOwned() {
    try { var d = KD.data; if (!Array.isArray(d.owned_items)) d.owned_items = []; var ch = false; INBOX.items.forEach(function (it) { if (it.kind === 'gift' && d.owned_items.indexOf(it.item) < 0) { d.owned_items.push(it.item); ch = true; } }); if (ch) KD.save(); } catch (e) {}
  }
  function pushLook() { try { if (window.KDRadar && KDRadar.pushLook) KDRadar.pushLook(); } catch (e) {} }
  function openInbox(opts) {
    opts = opts || {};
    var S = sheet('Quà và lời yêu thương', false);
    S.body.innerHTML = '<div class="kdg-empty">Đang tải…</div>';
    function row(it) {
      var r = el('div', 'kdg-r' + (it.seen ? '' : ' new')), who = whoOf(it.code, it.nick), g = it.kind === 'love' ? null : gOf(it.item), l = LBY[it.item];
      if (it.kind === 'gift') {
        var worn = window.KDTriKy && KDTriKy.isWorn && KDTriKy.isWorn(it.item);
        r.innerHTML = '<img src="' + esc(g ? g.img : '') + '" alt="" draggable="false"><div class="tx"><b></b> tặng bạn <b class="gn"></b><small>' + esc(dmy(it.at)) + (it.placed === 2 ? ' · đang trên bàn' : it.placed === 1 ? ' · đang bày trong Trạm' : '') + (worn ? ' · đang gắn trên linh vật' : '') + '</small></div><div class="kdg-ra">' + (it.placed ? '<button type="button" class="kdg-btn s" data-a="pl">Cất đi</button>' : '<button type="button" class="kdg-btn s" data-a="dk">Bày xuống bàn</button><button type="button" class="kdg-btn s g" data-a="pl">Bày vào Trạm</button>') + '<button type="button" class="kdg-btn s g" data-a="wr">' + (worn ? 'Tháo ra' : 'Gắn lên người') + '</button>' + (it.thanked ? '' : '<button type="button" class="kdg-btn s g" data-a="th">Cảm ơn</button>') + '</div>';
        r.querySelector('b').textContent = who; r.querySelector('.gn').textContent = g ? g.name : 'một món quà';
      } else if (it.kind === 'love') {
        r.innerHTML = '<div class="ic">' + icon(l ? l.i : 'heart', 34) + '</div><div class="tx"><b></b> gửi bạn: <b class="gn"></b><small>' + esc(dmy(it.at)) + '</small></div><div class="kdg-ra">' + (it.thanked ? '' : '<button type="button" class="kdg-btn s g" data-a="th">Cảm ơn</button>') + '</div>';
        r.querySelector('b').textContent = who; r.querySelector('.gn').textContent = l ? l.t : 'một lời yêu thương';
      } else {
        var what = g ? g.name : (l ? l.t : 'món này');
        r.innerHTML = '<div class="ic">' + icon('heart', 30) + '</div><div class="tx"><b></b> cảm ơn bạn vì <b class="gn"></b><small>' + esc(dmy(it.at)) + '</small></div>';
        r.querySelector('b').textContent = who; r.querySelector('.gn').textContent = what;
      }
      r.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { act(it, b.getAttribute('data-a'), b); }; });
      return r;
    }
    function paint() {
      S.body.innerHTML = '';
      if (INBOX.off) { S.body.innerHTML = '<div class="kdg-empty">Tính năng quà tặng đang được chuẩn bị.</div>'; return; }
      if (!INBOX.items.length) { S.body.innerHTML = '<div class="kdg-empty">Chưa có quà hay lời yêu thương nào. Khi bạn bè tặng, quà sẽ hiện ở đây để bạn bày vào Trạm hoặc gắn lên linh vật.</div>'; return; }
      var placed = INBOX.items.filter(function (x) { return x.kind === 'gift' && x.placed; }).length;
      INBOX.items.forEach(function (it) { S.body.appendChild(row(it)); });
      S.body.insertAdjacentHTML('beforeend', '<p class="kdg-note">Đang bày ' + placed + '/' + PLACE_CAP + ' món trong Trạm. Món bày tự do kéo để đổi chỗ, món trên bàn chạm để đổi hoặc cất.</p>');
    }
    function act(it, a, btn) {
      sfx('tap');
      if (a === 'pl') {
        if (it.placed) { api('gift_place', { id: it.id, placed: false }).then(function (r) { if (r.status === 200) { it.placed = 0; paint(); changed(); } else toast('Chưa cất được, thử lại sau nhé'); }); return; }
        var x = 22 + Math.random() * 56, y = 38 + Math.random() * 30;
        api('gift_place', { id: it.id, x: x, y: y }).then(function (r) {
          if (r.status === 200 && r.json && r.json.ok) { it.placed = 1; it.x = r.json.x; it.y = r.json.y; S.close(); changed(); toast('Đã bày vào Trạm. Kéo để đổi chỗ.'); }
          else if (r.json && r.json.error === 'place_cap') toast('Trạm đã bày đủ ' + PLACE_CAP + ' món. Cất bớt một món rồi bày tiếp nhé');
          else toast('Chưa bày được, thử lại sau nhé');
        });
      } else if (a === 'dk') {
        var sl = freeSlot(); if (sl < 0) { toast('Bàn đã đủ ' + DESK + ' chỗ. Cất bớt một món rồi bày tiếp nhé'); return; }
        putDesk(it, sl, function () { S.close(); changed(); toast('Đã bày xuống bàn'); });
      } else if (a === 'wr') {
        if (!window.KDTriKy || !KDTriKy.toggleWear) return;
        var on = KDTriKy.toggleWear(it.item), g = gOf(it.item); pushLook(); toast(on ? 'Đã gắn ' + (g ? g.name : 'quà') + ' lên linh vật' : 'Đã tháo quà ra'); paint(); changed();
      } else if (a === 'th') {
        btn.disabled = true;
        api('gift_thanks', { id: it.id }).then(function (r) { if (r.status === 200) { it.thanked = true; toast('Đã gửi lời cảm ơn'); paint(); } else { btn.disabled = false; toast('Chưa gửi được, thử lại sau nhé'); } });
      }
    }
    function changed() { try { opts.onChange && opts.onChange(); } catch (e) {} }
    loadInbox(true, function (ok) {
      if (!S.ov.isConnected) return;
      if (!ok) { S.body.innerHTML = '<div class="kdg-empty">Chưa tải được. Thử lại sau nhé.</div>'; return; }
      paint(); changed();
    });
  }

  /* ---------- quà to trên bàn: 4 chỗ (0..3) ---------- */
  var DESK = 4;
  function freeSlot() { var u = {}; INBOX.items.forEach(function (x) { if (x.kind === 'gift' && x.placed === 2) u[x.slot] = 1; }); for (var i = 0; i < DESK; i++) if (!u[i]) return i; return -1; }
  function putDesk(it, slot, done) {
    api('gift_place', { id: it.id, slot: slot }).then(function (r) {
      if (r.status === 200 && r.json && r.json.ok) {
        INBOX.items.forEach(function (x) { if (x.kind === 'gift' && x.placed === 2 && x.slot === slot && x.id !== it.id) { x.placed = 0; x.slot = null; } });
        it.placed = 2; it.slot = slot; it.x = it.y = null; if (done) done();
      } else if (r.json && r.json.error === 'place_cap') toast('Trạm đã bày đủ ' + PLACE_CAP + ' món. Cất bớt một món rồi bày tiếp nhé');
      else toast('Chưa bày được, thử lại sau nhé');
    });
  }
  /* dấu + trên bàn: chọn một món quà trong hộp để đặt vào chỗ đó */
  function pickDesk(slot, done) {
    var list = INBOX.items.filter(function (x) { return x.kind === 'gift' && x.placed !== 2; });
    if (!list.length) { toast('Chưa có quà để bày. Quà bạn bè tặng nằm ở nút Quà.'); return; }
    var S = sheet('Chọn quà đặt lên bàn', false), h = '<div class="kdg-g">';
    list.forEach(function (it, i) { var g = gOf(it.item); if (!g) return; h += '<button type="button" class="kdg-c" data-i="' + i + '" style="--rc:' + (RC[g.r] || '#7f93b8') + '"><img src="' + esc(g.img) + '" alt="" draggable="false"><span class="n">' + esc(g.name) + '</span><span class="kdg-pr" style="color:#cfc8f5">' + esc(whoOf(it.code, it.nick)) + '</span></button>'; });
    S.body.innerHTML = h + '</div>';
    S.body.querySelectorAll('.kdg-c').forEach(function (b) { b.onclick = function () { sfx('tap'); var it = list[+b.getAttribute('data-i')]; putDesk(it, slot, function () { S.close(); toast('Đã bày xuống bàn'); if (done) done(); }); }; });
  }
  /* chạm quà trên bàn: của mình thì đổi hoặc cất, của bạn thì xem người tặng */
  function deskTap(g, own, done) {
    var gg = gOf(g.item); if (!gg) return;
    if (!own) { sfx('tap'); toast(nickOf(g.nick) + ' tặng ' + gg.name); return; }
    info({ id: g.id, nick: g.nick, who: g.who }, gg, { onChange: done }, true);
  }
  function deskOf(list) {
    var out = []; (list || []).forEach(function (x) { if (x && x.slot != null && x.item) out.push({ id: x.id, item: x.item, slot: x.slot, nick: x.nick || '', who: x.who || '' }); });
    return out;
  }

  /* ---------- lớp quà đã bày trên khung Trạm ---------- */
  function mount(card, list, opts) {
    if (!card) return; css(); opts = opts || {};
    var old = card.querySelector(':scope>.kdts-gl'); if (old) old.remove();
    var gl = el('div', 'kdts-gl'); card.appendChild(gl);
    (list || []).slice(0, PLACE_CAP).forEach(function (it, i) {
      var g = gOf(it.item); if (!g || it.slot != null || it.x == null || it.y == null) return;
      var d = el('div', 'kdg-pl' + (opts.own ? ' own' : ''), '<img src="' + esc(g.img) + '" alt="" draggable="false">');
      d.style.left = it.x + '%'; d.style.top = it.y + '%'; d.style.setProperty('--d', (-(i % 5) * 0.7) + 's');
      d.setAttribute('role', 'button'); d.setAttribute('aria-label', g.name + ', quà của ' + (it.who || nickOf(it.nick)));
      if (opts.own) drag(d, gl, it, g, opts); else d.onclick = function () { sfx('tap'); toast((it.who || nickOf(it.nick)) + ' tặng ' + g.name); };
      gl.appendChild(d);
    });
  }
  function drag(d, gl, it, g, opts) {
    var sx = 0, sy = 0, moved = false, rect = null, id = null;
    d.addEventListener('pointerdown', function (e) { id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false; rect = gl.getBoundingClientRect(); try { d.setPointerCapture(id); } catch (x) {} });
    d.addEventListener('pointermove', function (e) {
      if (id !== e.pointerId || !rect || !rect.width) return;
      if (!moved && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) < 7) return;
      moved = true; d.classList.add('mv');
      var x = Math.min(94, Math.max(6, (e.clientX - rect.left) / rect.width * 100)), y = Math.min(94, Math.max(6, (e.clientY - rect.top) / rect.height * 100));
      d.style.left = x + '%'; d.style.top = y + '%'; it.x = x; it.y = y;
    });
    function end(e) {
      if (id !== e.pointerId) return; id = null; d.classList.remove('mv'); try { d.releasePointerCapture(e.pointerId); } catch (x) {}
      if (moved) { api('gift_place', { id: it.id, x: it.x, y: it.y }).then(function (r) { if (r.status !== 200) toast('Chưa lưu được chỗ mới, thử lại sau nhé'); }); return; }
      info(it, g, opts);
    }
    d.addEventListener('pointerup', end); d.addEventListener('pointercancel', function (e) { if (id === e.pointerId) { id = null; d.classList.remove('mv'); } });
  }
  function info(it, g, opts, desk) {
    sfx('tap');
    var ov = dialog('<img class="big" src="' + esc(g.img) + '" alt="" draggable="false"><h3></h3><span class="kdg-pill" style="--rc:' + (RC[g.r] || '#7f93b8') + '">' + esc(g.rn) + '</span><p></p><div class="kdg-acts"><button type="button" class="kdg-btn g" id="kdg-pu">Cất đi</button><button type="button" class="kdg-btn" id="kdg-cl">Đóng</button></div>');
    ov.querySelector('h3').textContent = g.name; ov.querySelector('p').textContent = (it.who || nickOf(it.nick)) + ' tặng bạn món này.';
    ov.querySelector('#kdg-cl').onclick = function () { sfx('tap'); ov.remove(); };
    ov.querySelector('#kdg-pu').onclick = function () { sfx('tap'); api('gift_place', { id: it.id, placed: false }).then(function (r) { ov.remove(); if (r.status === 200) { toast('Đã cất ' + g.name + ' vào hộp quà'); if (opts && opts.onChange) opts.onChange(); } else toast('Chưa cất được, thử lại sau nhé'); }); };
  }

  /* Trạm của mình: nạp quà đã bày và số quà chưa xem */
  function refreshOwn(card, badge, onDesk) {
    loadInbox(false, function (ok) {
      if (!ok || !card || !card.isConnected) { if (badge) badge(0); return; }
      var all = INBOX.items.filter(function (x) { return x.kind === 'gift' && x.placed; }).map(function (x) { return { id: x.id, item: x.item, nick: x.nick, who: whoOf(x.code, x.nick), x: x.x, y: x.y, slot: x.placed === 2 ? x.slot : null }; });
      mount(card, all.filter(function (x) { return x.slot == null; }), { own: true, onChange: function () { refreshOwn(card, badge, onDesk); } });
      if (onDesk) onDesk(deskOf(all));
      if (badge) badge(INBOX.unread);
    });
  }
  /* Trạm bạn bè: thêm hai nút dưới khung, trước hàng "Gửi tín hiệu" */
  function addButtons(beforeEl, code, nick) {
    css(); if (!beforeEl || !beforeEl.parentNode || !code) return;
    var row = el('div', null, '<button type="button" class="kdg-gb" id="kdg-bg">Tặng quà</button><button type="button" class="kdg-gb" id="kdg-bl">Lời yêu thương</button>');
    row.style.cssText = 'flex:none;display:flex;gap:8px;margin-top:10px';
    beforeEl.parentNode.insertBefore(row, beforeEl);
    row.querySelector('#kdg-bg').onclick = function () { sfx('tap'); openSend(code, nick); };
    row.querySelector('#kdg-bl').onclick = function () { sfx('tap'); openLove(code, nick); };
  }

  window.KDGifts = { pickDesk: pickDesk, deskTap: deskTap, deskOf: deskOf, openSend: openSend, openLove: openLove, openInbox: openInbox, mount: mount, refreshOwn: refreshOwn, addButtons: addButtons, loves: LOVES, toast: toast, unread: function () { return INBOX.unread; } };
})();
