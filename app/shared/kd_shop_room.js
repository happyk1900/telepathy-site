/* ===== kd_shop_room.js: Cửa hàng trong "phòng tiệm trắng" dùng chung =====
   Lớp giao diện phủ lên kd_shop3d: nền tiệm chung cho mọi người, avatar nhỏ ở trên, hộp LED như Tủ đồ,
   món xếp lưới ô vuông, chạm một món thì hiện thẻ trên bàn có Thử / Mua. Không đụng logic mua bán:
   nút trên thẻ chỉ bấm hộ nút gốc của món. Bảng đặc biệt (Điện Danh Dự, Đại, Du lịch) giữ giao diện riêng. */
(function () {
  'use strict';
  try{document.documentElement.style.setProperty('--navb',((screen.height||0)-window.innerHeight)<=40?'56px':'10px')}catch(e){}
  if (window.KDShopRoom) return; window.KDShopRoom = 1;
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/shared\/kd_shop_room\.js.*$/, '');
  var S = '#kdrive-shop-modal:not(.sp-dien):not(.sp-dai):not(.sp-dien-old):not(.sp-trip)';
  var P = 'html:root:root ' + S + '.ksr.ksh-boo.ksh-lt';
  var F = '"Be Vietnam Pro",system-ui,sans-serif';
  var GLASS = 'background:linear-gradient(180deg,rgba(255,255,255,.96),rgba(236,226,255,.92))!important;border:1px solid #fff!important;color:#3a2a62!important;font-weight:800!important;box-shadow:0 4px 0 rgba(90,60,160,.55),0 8px 14px rgba(40,20,90,.25),inset 0 1px 0 #fff!important;transition:transform .08s,box-shadow .08s;text-shadow:none!important;filter:none!important';
  var GLASS_A = 'transform:translateY(3px);box-shadow:0 1px 0 rgba(90,60,160,.55),inset 0 1px 0 #fff!important';
  var CSS = '.ksr-card{display:none}' +
    P + '{align-items:flex-start!important;justify-content:center!important;background:#dbd4c9!important;overflow:hidden!important}' +
    P + ' .shop{--u:calc(min(100vw,460px,100dvh*1376/2981)/1376)!important;--cyt:calc(max(0px,calc(var(--u)*2981 - 100dvh))*.3);--cyb:calc(max(0px,calc(var(--u)*2981 - 100dvh))*.7);--dy:calc(var(--u)*110);position:relative!important;flex:none!important;width:calc(var(--u)*1376)!important;max-width:none!important;height:calc(var(--u)*2981)!important;max-height:none!important;margin:calc(var(--cyt)*-1) 0 0!important;padding:0!important;border-radius:0!important;border:0!important;overflow:hidden!important;background:#dbd4c9 url("' + BASE + 'assets/scene/phong_cua_hang.webp") 0 0/100% 100% no-repeat!important}' +
    P + ' .shop::before,' + P + ' .shop::after,' + P + ' .shop-stage::before,' + P + ' .shop-stage::after{display:none!important}' +
    P + ' .shop-stage{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:calc(var(--u)*600)!important;padding:0!important;margin:0!important;background:none!important;overflow:visible!important;display:block!important;z-index:2}' +
    P + ' .shop-stage .stg-w,' + P + ' .shop-stage .stg-tags,' + P + ' .ksh-say,' + P + ' .shop-note,' + P + ' .shop-cart,' + P + ' .shop-list>#shop-earn,' + P + ' .shop-h{display:none!important}' +
    P + ' .shop-stage .stg-av{position:absolute!important;left:calc(var(--u)*688)!important;top:calc(var(--u)*190 + var(--dy))!important;margin:0!important;transform-origin:50% 0!important;transform:translateX(-50%) scale(var(--ksr-s,2))!important}' +
    P + ' .shop-stage .stg-x{position:absolute!important;left:calc(var(--u)*930)!important;right:auto!important;top:calc(var(--u)*330 + var(--dy))!important;bottom:auto!important;min-height:30px!important;padding:0 12px!important;font:800 11px ' + F + '!important;z-index:6;border-radius:999px!important;' + GLASS + '}' +
    P + ' .ksh-back{left:12px!important;top:calc(max(env(safe-area-inset-top,0px),30px) + 8px + var(--cyt))!important}' +
    P + ' .shop-chips{top:calc(max(env(safe-area-inset-top,0px),30px) + 8px + var(--cyt))!important;right:12px!important}' +
    '@media (max-width:600px){' + P + ' .shop{--u:calc(max(min(100vw,460px),min(100dvh*1376/2981,460px))/1376)!important}}' +
    /* hộp LED: ::before = nền, ::after = vạch quét */
    P + ' .ksh-panel{position:absolute!important;left:0!important;right:0!important;top:0!important;bottom:0!important;padding:0!important;margin:0!important;display:block!important;background:none!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;pointer-events:none;z-index:5;overflow:visible!important}' +
    P + ' .ksh-panel>*{pointer-events:auto}' +
    P + ' .ksh-panel::before{content:"";position:absolute;left:calc(var(--u)*110);width:calc(var(--u)*1156);top:calc(var(--u)*610 + var(--dy));bottom:calc(max(var(--navb,56px),env(safe-area-inset-bottom,0px)) + var(--cyb) + 62px);height:auto;box-sizing:border-box;border-radius:20px;background:linear-gradient(rgba(8,30,52,.88),rgba(12,22,50,.88));border:1.5px solid rgba(127,240,224,.85);box-shadow:0 0 14px rgba(0,240,220,.4),inset 0 0 14px rgba(0,240,220,.16);pointer-events:none}' +
    P + ' .ksh-panel::after{content:"";position:absolute;left:calc(var(--u)*110);width:calc(var(--u)*1156);top:calc(var(--u)*610 + var(--dy));bottom:calc(max(var(--navb,56px),env(safe-area-inset-bottom,0px)) + var(--cyb) + 62px);height:auto;border-radius:20px;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(127,240,224,.06) 0 1px,transparent 1px 3px)}' +
    P + ' .ksh-sign{position:absolute!important;left:calc(var(--u)*156)!important;top:calc(var(--u)*642 + var(--dy))!important;transform:none!important;width:auto!important;max-width:calc(var(--u)*1000)!important;padding:0!important;margin:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;display:block!important;z-index:7;font:800 12px/1.2 ' + F + '!important;letter-spacing:.04em;text-transform:uppercase;color:#7ff0e0!important;text-shadow:0 0 6px rgba(0,255,230,.55)!important;white-space:nowrap}' +
    P + ' .ksh-sign br{display:none}' +
    P + ' .ksh-sign::after{content:"";display:inline-block;width:6px;height:12px;margin-left:5px;background:#7ff0e0;box-shadow:0 0 6px #7ff0e0;vertical-align:-1px}' +
    P + ' .stabs{position:absolute!important;left:calc(var(--u)*156);width:calc(var(--u)*1064);top:calc(var(--u)*700 + var(--dy));display:flex!important;gap:6px;margin:0!important;padding:0!important;overflow:visible!important}' +
    P + ' .stabs .stab{flex:1 1 0!important;min-width:0;height:32px;display:flex;align-items:center;justify-content:center;padding:0 4px!important;border-radius:10px!important;border:1px solid rgba(127,240,224,.6)!important;font:700 12px ' + F + '!important;color:#dffffb!important;background:rgba(127,240,224,.06)!important;box-shadow:none!important;text-shadow:0 0 6px rgba(0,255,230,.4);overflow:hidden;white-space:nowrap}' +
    P + ' .stabs .stab::before{display:none!important}' +
    P + ' .stabs .stab.on{background:rgba(127,240,224,.28)!important;box-shadow:0 0 10px rgba(127,240,224,.7),inset 0 0 8px rgba(127,240,224,.3)!important;color:#fff!important}' +
    /* lưới món */
    P + ' .shop-list{position:absolute!important;left:calc(var(--u)*156);width:calc(var(--u)*1064);top:calc(var(--u)*850 + var(--dy));bottom:calc(max(var(--navb,56px),env(safe-area-inset-bottom,0px)) + var(--cyb) + 76px);height:auto;margin:0!important;padding:0 0 4px!important;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-auto-rows:min-content;gap:8px!important;align-content:start;overflow-y:auto!important;overflow-x:hidden!important;background:none!important;border:0!important;box-shadow:none!important;max-height:none!important;flex:none!important;scrollbar-width:none}' +
    P + ' .shop-list::-webkit-scrollbar{display:none}' +
    P + ' .shop-list>:not(.shop-item){grid-column:1/-1!important;color:#dffffb}' +
    P + ' .shop-list>.rbox-bar{display:flex!important;gap:3px!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;position:sticky;top:0;z-index:3;min-height:0!important;padding:2px 0 5px!important;margin:0!important;background:rgba(10,27,51,.97);scrollbar-width:none}' +
    P + ' .shop-list>.rbox-bar::-webkit-scrollbar{display:none}' +
    P + ' .shop-list>.rbox-bar .rbox{flex:none!important;height:26px!important;min-height:0!important;padding:0 5px!important;border-radius:999px!important;border:1px solid rgba(127,240,224,.5)!important;font:700 9px ' + F + '!important;background:rgba(127,240,224,.06)!important;color:#dffffb!important;box-shadow:none!important;white-space:nowrap;display:flex;align-items:center}' +
    P + ' .shop-list>.rbox-bar .rbox.on{background:rgba(255,211,90,.22)!important;border-color:#ffd35a!important;color:#fff!important;box-shadow:0 0 8px rgba(255,211,90,.6)!important}' +
    P + ' .shop-list>.shop-sec{font:700 10.5px ' + F + '!important;letter-spacing:0!important;text-transform:none!important;color:rgba(223,255,251,.72)!important;border:0!important;padding:4px 0 0!important;margin:0!important}' +
    P + ' .shop-list>.shop-item{position:relative;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;gap:3px!important;grid-column:auto!important;height:128px!important;min-height:0!important;padding:6px 4px 5px!important;margin:0!important;border-radius:12px!important;border:1px solid rgba(127,240,224,.45)!important;background:rgba(127,240,224,.07)!important;box-shadow:none!important;color:#dffffb!important;text-align:center;cursor:pointer;overflow:hidden;box-sizing:border-box}' +
    P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-ic,' + P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-pig,' + P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-bg,' + P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-w,' + P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-t,' + P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-q,' + P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-fx{position:relative;width:64px!important;height:64px!important;min-width:0!important;flex:none!important;display:grid!important;place-items:center;box-sizing:border-box;padding:4px!important;margin:0!important;overflow:hidden!important;border-radius:16px!important;border:1px solid rgba(127,240,224,.4)!important;background:radial-gradient(circle at 50% 35%,rgba(127,240,224,.22),rgba(127,240,224,.06) 70%)!important;box-shadow:0 2px 6px rgba(0,0,0,.28)!important;filter:none}' +
    P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-pig,' + P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-fx:has(.pv-circ,.pv-mw){border-radius:50%!important;padding:0!important}' +
    P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-q{background:#fff!important;color:#2a1d45!important;font:700 8px/1.2 ' + F + '!important;padding:5px 4px!important;text-wrap:balance;display:flex!important;align-items:center;justify-content:center;text-align:center}' +
    P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-t>svg{width:84%!important;max-width:none!important;height:auto;margin:auto}' +
    P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-fx .pv-circ,' + P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-fx .pv-mw{width:100%!important;height:100%!important;margin:0!important}' +
    P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-fx .kdr-card{width:52px!important;height:34px!important}' +
    P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-ic>svg,' + P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-ic>img,' + P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-bg>svg,' + P + ' .shop-list.shop-list>.shop-item.shop-item.shop-item>.pv-bg>img{max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain}' +
    P + ' .shop-list>.shop-item .pv-ic svg,' + P + ' .shop-list>.shop-item .pv-pig svg,' + P + ' .shop-list>.shop-item .pv-ic img{max-width:100%;max-height:100%;width:100%;height:100%}' +
    P + ' .shop-list>.shop-item .si-t{flex:none!important;width:100%!important;min-width:0!important;margin:0!important;padding:0!important}' +
    P + ' .shop-list>.shop-item .si-t>*:not(b){display:none!important}' +
    P + ' .shop-list>.shop-item .si-t b{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:800 12px/1.2 ' + F + '!important;color:#fff!important;min-height:2.4em;text-align:center;text-wrap:balance;text-shadow:none}' +
    P + ' .shop-list>.shop-item .ibtn,' + P + ' .shop-list>.shop-item .buy.try,' + P + ' .shop-list>.shop-item .hl-badge{display:none!important}' +
    P + ' .shop-list>.shop-item .sh2-btns{display:flex!important;flex-direction:column;width:100%!important;margin:0!important;padding:0!important;gap:0}' +
    P + ' .shop-list>.shop-item .buy{pointer-events:none;width:100%!important;min-width:0!important;min-height:0!important;height:18px!important;max-width:100%!important;padding:0!important;margin:0!important;border:0!important;background:none!important;box-shadow:none!important;font:800 12px/18px ' + F + '!important;color:#ffe27a!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis;display:block!important;text-align:center!important;text-indent:0!important}' +
    P + ' .shop-list>.shop-item .buy::before,' + P + ' .shop-list>.shop-item .buy::after{display:none!important;content:none!important}' +
    P + ' .shop-list>.shop-item .buy.owned,' + P + ' .shop-list>.shop-item .buy:disabled{color:#7ff0e0!important;opacity:1!important}' +
    P + ' .shop-list>.shop-item.using{border-color:#7ff0e0!important;box-shadow:0 0 8px rgba(127,240,224,.6)!important}' +
    P + ' .shop-list>.shop-item.trying{border-style:dashed!important;border-color:#ffd35a!important}' +
    P + ' .shop-list>.shop-item.ksr-sel{border-color:#ffd35a!important;background:rgba(255,211,90,.18)!important;box-shadow:0 0 10px rgba(255,211,90,.6)!important}' +
    P + ' .shop-list>.shop-item.soon{opacity:.6}' +
    /* thẻ trên bàn */
    P + ' .ksr-card.on{display:flex;position:fixed;z-index:60;left:0;right:0;top:0;bottom:0;box-sizing:border-box;align-items:center;justify-content:center;padding:20px;background:rgba(6,10,24,.66)}' +
    P + ' .ksr-card .bx{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;width:min(100%,300px);box-sizing:border-box;padding:22px 18px 16px;border-radius:22px;background:linear-gradient(180deg,rgba(10,34,58,.97),rgba(14,24,56,.98));border:1.5px solid rgba(127,240,224,.85);box-shadow:0 0 26px rgba(127,240,224,.4),0 18px 40px rgba(0,0,0,.5);color:#dffffb;text-align:center}' +
    P + ' .ksr-card .cl{position:absolute;right:10px;top:10px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(127,240,224,.16);color:#dffffb;font-size:16px;cursor:pointer}' +
    P + ' .ksr-card .ic{width:60px;height:60px;flex:none;overflow:hidden}.ksr-card .ic svg,.ksr-card .ic img{width:100%;height:100%}' +
    P + ' .ksr-card b{font:800 16px/1.25 ' + F + ';color:#fff}' +
    P + ' .ksr-card small{font:600 12.5px/1.4 ' + F + ';color:rgba(223,255,251,.85);display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;text-wrap:balance}' +
    P + ' .ksr-card .row{display:flex;gap:10px;width:100%;margin-top:10px}' +
    P + ' .ksr-card .row button,' + P + ' .shop-foot .btn{flex:1 1 0;min-width:0;height:40px;min-height:0!important;padding:0 10px!important;border-radius:999px!important;font:800 14px ' + F + '!important;display:flex;align-items:center;justify-content:center;cursor:pointer;' + GLASS + '}' +
    P + ' .ksr-card .row button:active,' + P + ' .shop-foot .btn:active{' + GLASS_A + '}' +
    P + ' .ksr-card .row button:disabled{opacity:.7;cursor:default}' +
    P + ' .ksr-card .row button:disabled:active{transform:none;box-shadow:0 4px 0 rgba(90,60,160,.55),0 8px 14px rgba(40,20,90,.25),inset 0 1px 0 #fff!important}' +
    P + ' .shop-foot{position:absolute!important;left:calc(var(--u)*96);width:calc(var(--u)*1190);top:auto;bottom:calc(max(var(--navb,56px),env(safe-area-inset-bottom,0px)) + var(--cyb));margin:0!important;padding:0!important;display:flex!important;gap:16px!important;background:none!important;border:0!important;box-shadow:none!important;z-index:9}' +
    P + ' .shop-foot .btn::before,' + P + ' .shop-foot .btn::after{display:none!important}' +
    '@media (prefers-reduced-motion:reduce){.ksr-fly{display:none!important}}';

  var sel = '', proxying = false, card = null;
  function $(i) { return document.getElementById(i); }
  function modal() { return $('kdrive-shop-modal'); }
  function embed() { return document.documentElement.classList.contains('kd-embed'); }
  function inRoom(m) { return m && m.classList.contains('ksr') && !/\bsp-(dien|dai|dien-old|trip)\b/.test(m.className); }
  function fit() {
    var m = modal(), sh = m && m.querySelector('.shop'), av = m && m.querySelector('.stg-av');
    if (!sh || !av) return;
    var w = sh.getBoundingClientRect().width, b = av.offsetWidth;
    if (w && b) sh.style.setProperty('--ksr-s', (380 * w / 1376 / b).toFixed(3));
  }
  function keyOf(t) { var b = t.querySelector('.si-t b'); return b ? b.textContent.trim() : ''; }
  function tiles() { var l = $('shop-list'); return l ? [].slice.call(l.querySelectorAll(':scope>.shop-item')) : []; }
  function find(k) { var a = tiles(); for (var i = 0; i < a.length; i++) if (keyOf(a[i]) === k) return a[i]; return null; }
  function hide() { if (card) { card.classList.remove('on'); card.innerHTML = ''; } }
  function press(el) { if (!el || el.disabled) return; proxying = true; try { el.click(); } catch (x) {} proxying = false; }
  function buyLabel(btn) {
    if (!btn) return '';
    var t = btn.textContent.replace(/\s+/g, ' ').trim();
    if (!btn.disabled && !btn.classList.contains('owned') && /^[\d.,\s]+$/.test(t)) return 'Mua ' + t + ' Coin';
    return t;
  }
  function render(t) {
    var m = modal(); if (!m || !card) return;
    var b = t.querySelector('.si-t b'); if (!b) { hide(); return; }
    var sp = [].slice.call(t.querySelectorAll('.si-t span')).filter(function (s) { return !s.className; })[0];
    var pv = t.querySelector('.pv-ic,.pv-pig,.pv-bg,.pv-w');
    var tryB = t.querySelector('.buy.try'), buy = t.querySelector('.buy:not(.try)');
    card.innerHTML = '<div class="bx"><button type="button" class="cl" aria-label="Đóng">✕</button><div class="ic"></div><b></b><small></small><div class="row"></div></div>';
    card.querySelector('.cl').onclick = function () { sel = ''; mark(); };
    if (pv) card.querySelector('.ic').innerHTML = pv.innerHTML;
    card.querySelector('b').textContent = b.textContent;
    card.querySelector('small').textContent = sp ? sp.textContent : '';
    var row = card.querySelector('.row');
    function mk(label, fn, dis) { var x = document.createElement('button'); x.type = 'button'; x.textContent = label; if (dis) x.disabled = true; else x.onclick = fn; row.appendChild(x); return x; }
    if (tryB) mk(tryB.textContent.trim(), function () { press(tryB); });
    else mk('Chi tiết', function () { press(t); });
    if (buy) mk(buyLabel(buy), function () { press(buy); }, buy.disabled);
    card.classList.add('on');
  }
  function fly(from) {
    try {
      if (!from || !card || !card.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) return;
      var ic = card.querySelector('.ic'), pv = from.querySelector('.pv-ic,.pv-pig,.pv-bg,.pv-w'); if (!ic || !pv) return;
      var a = pv.getBoundingClientRect(), z = ic.getBoundingClientRect(); if (!a.width || !z.width) return;
      var g = document.createElement('div'); g.className = 'ksr-fly'; g.innerHTML = pv.innerHTML;
      g.style.cssText = 'position:fixed;z-index:400;pointer-events:none;left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px';
      document.body.appendChild(g); ic.style.visibility = 'hidden';
      var an = g.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + (z.left - a.left) + 'px,' + (z.top - a.top) + 'px) scale(' + (z.width / a.width) + ')', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.3,.7,.3,1)' });
      an.onfinish = an.oncancel = function () { g.remove(); ic.style.visibility = ''; };
    } catch (x) {}
  }
  function mark() {
    var a = tiles(); a.forEach(function (t) { t.classList.toggle('ksr-sel', !!sel && keyOf(t) === sel); });
    var m = modal();
    if (!inRoom(m)) { hide(); return; }
    var t = sel && find(sel); if (t) render(t); else { sel = ''; hide(); }
  }
  function onClick(e) {
    if (proxying) return;
    var m = modal(); if (!inRoom(m)) return;
    var t = e.target.closest && e.target.closest('.shop-item'); if (!t || t.parentNode !== $('shop-list') || t.classList.contains('soon')) return;
    e.preventDefault(); e.stopPropagation();
    var k = keyOf(t); if (!k) return;
    sel = k; mark();
  }
  function setup() {
    var m = modal(), sh = m && m.querySelector('.shop'); if (!sh) return false;
    if (sh.getAttribute('data-ksr')) return true;
    sh.setAttribute('data-ksr', '1');
    card = document.createElement('div'); card.className = 'ksr-card'; card.setAttribute('aria-live', 'polite');
    sh.appendChild(card);
    var l = $('shop-list');
    if (l) {
      l.addEventListener('click', onClick, true);
      try { new MutationObserver(function () { mark(); }).observe(l, { childList: true }); } catch (x) {}
    }
    var st = $('shop-stage');
    if (st) try { new MutationObserver(fit).observe(st, { childList: true }); } catch (x) {}
    var tb = $('shop-tabs');
    if (tb) tb.addEventListener('click', function () { sel = ''; hide(); }, true);
    try { new MutationObserver(function () { if (!m.classList.contains('active')) { sel = ''; hide(); } else fit(); mark(); }).observe(m, { attributes: true, attributeFilter: ['class'] }); } catch (x) {}
    window.addEventListener('resize', fit);
    return true;
  }
  function mount() {
    if (document.getElementById('kd-shop-room-css')) return;
    var st = document.createElement('style'); st.id = 'kd-shop-room-css'; st.textContent = CSS; document.head.appendChild(st);
    var m = modal(); if (!m) return;
    if (!embed()) m.classList.add('ksr');
    setup();
    setTimeout(fit, 50); setTimeout(fit, 400);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
