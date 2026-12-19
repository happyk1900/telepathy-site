/* ===== kd_neon.js: bảng hiệu neon cho tên NƠI LÀM VIỆC CHÍNH (thẻ Trạm điều phối) và tên PHÒNG VIỆC NHÀ (trang Tập luyện) =====
   Dùng: KDNeon.sign(phầnTử, 'Xưởng Tái Chế Mecha', 'work' | 'home', idBạnĐồngHành)
   - 'work' : bảng chữ nhật, đèn viền kép, màu riêng của từng bạn.
   - 'home' : bảng bầu dục có hình ngôi nhà, chung một màu vàng cam.
   Chữ luôn nằm trên MỘT dòng: tự thu nhỏ cho vừa bảng, bảng không bao giờ cao thêm.
   Chữ dùng họ 'Playfair Display' (thực chất là TH Akami, xem assets/fonts/kd_fonts.css), cùng phông với mọi tiêu đề khác của app.
   Không có KDNeon (thiếu file này) thì trang vẫn hiện tên bằng chữ thường. */
(function () {
  if (window.KDNeon) return;
  var COL = { hero: '#ff5fa2', pig: '#ff8ac2', kairos: '#4cc9ff', lumina: '#b58cff', aether: '#7fe9ff', cat_mecha: '#3dff9a', kuro: '#ffc233', fox_quantum: '#c07bff', lion_zen: '#ffd27a', dragon_gold: '#ffb020', tam_long: '#5fe6c8', thu_ho: '#9a7bff', long_vuong: '#4aa8ff', bach_long: '#fff0b0', hac_long: '#b36bff' };
  var AL = { ha_vy: 'hero', player: 'hero', 'default': 'hero', baby_boo: 'pig', heo: 'pig', meo_mecha: 'cat_mecha', cao_luong_tu: 'fox_quantum', su_tu_hoa_sen: 'lion_zen', hoang_kim: 'dragon_gold', bach_kim: 'bach_long' };
  var HOME = '#ffb347', BASE = { work: 22, home: 20 }, MIN = 11;
  var HOUSE = '<svg class="kdn-ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5V20H3z"/><path d="M9.5 20v-6h5v6"/></svg>';
  var CSS = '' +
    '.kdn{--c:#3dff9a;position:relative;box-sizing:border-box;width:100%;height:40px;margin:0 0 6px;padding:0 14px;border-radius:11px;display:flex;align-items:center;justify-content:center;gap:8px;background:#0d0a18;border:2px solid var(--c);box-shadow:0 0 6px var(--c),0 0 18px var(--c);overflow:visible;text-align:center}' +
    '.kdn{background:radial-gradient(ellipse at 50% 140%,color-mix(in srgb,var(--c) 28%,transparent),transparent 70%),#0d0a18;box-shadow:0 0 5px var(--c),0 0 14px color-mix(in srgb,var(--c) 70%,transparent),0 0 32px color-mix(in srgb,var(--c) 38%,transparent),inset 0 0 12px color-mix(in srgb,var(--c) 42%,transparent)}' +
    '.kdn::after{content:"";position:absolute;left:4px;right:4px;top:4px;bottom:4px;border:1.5px solid var(--c);opacity:.5;border-radius:7px;pointer-events:none}' +
    '.kdn-home{height:38px;border-radius:999px}.kdn-home::after{display:none}' +
    '.wc .kdn{width:calc(100% - 40px);margin:0 auto 6px;padding:0 10px}' +
    '.wc .kdn-home{padding:0 8px;gap:6px}.wc .kdn-home .kdn-ic{width:17px;height:17px}' +   /* chừa chỗ cho hai nút lật thẻ ‹ › hai bên */
    '.kdn .kdn-t{position:relative;z-index:1;display:inline-block;white-space:nowrap;font-family:"Playfair Display","Be Vietnam Pro",serif;font-weight:800;line-height:1;letter-spacing:.01em;color:#fff;text-shadow:0 0 2px #fff,0 0 7px var(--c),0 0 16px var(--c),0 0 30px var(--c)}' +
    '.kdn .kdn-t{color:color-mix(in srgb,var(--c) 16%,#fff)}' +
    '.kdn .kdn-ic{flex:none;position:relative;z-index:1;color:#fff;filter:drop-shadow(0 0 3px var(--c)) drop-shadow(0 0 9px var(--c))}' +
    '.kdn .kdn-ic{color:color-mix(in srgb,var(--c) 18%,#fff)}' +
    '@keyframes kdnIgn{0%{opacity:.25}6%{opacity:1}9%{opacity:.35}13%{opacity:1}17%{opacity:.6}22%,100%{opacity:1}}' +
    '.kdn-ign .kdn-t,.kdn-ign .kdn-ic{animation:kdnIgn 1.6s ease-out 1}' +
    '@media (prefers-reduced-motion:reduce){.kdn-ign .kdn-t,.kdn-ign .kdn-ic{animation:none}}';

  function css() {
    if (document.getElementById('kdn-css')) return;
    var s = document.createElement('style'); s.id = 'kdn-css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function colorOf(id, kind) {
    if (kind === 'home') return HOME;
    var k = String(id || 'hero'); k = AL[k] || k;
    return COL[k] || COL.hero;
  }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* thu nhỏ chữ cho vừa MỘT dòng trong bảng (không bao giờ xuống dòng) */
  function fit(el) {
    var t = el && el.querySelector && el.querySelector('.kdn-t'); if (!t) return;
    var kind = el.getAttribute('data-kdn') || 'work', size = BASE[kind] || 20;
    var w = el.clientWidth; if (!w) return false;
    var ic = el.querySelector('.kdn-ic'), cs = window.getComputedStyle(el);
    var avail = w - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0) - 4 - (ic ? ic.getBoundingClientRect().width + 8 : 0);
    t.style.fontSize = size + 'px';
    while (size > MIN && t.getBoundingClientRect().width > avail) { size -= 0.5; t.style.fontSize = size + 'px'; }
    return true;
  }
  function sign(el, text, kind, comp, noIcon) {
    if (!el) return;
    text = String(text == null ? '' : text); kind = kind === 'home' ? 'home' : 'work';
    try {
      css();
      var c = colorOf(comp, kind), key = kind + '|' + c + '|' + text + (noIcon ? '|n' : '');
      if (el.__kdn !== key) {
        el.__kdn = key;
        el.classList.add('kdn'); el.classList.toggle('kdn-home', kind === 'home');
        el.setAttribute('data-kdn', kind); el.style.setProperty('--c', c);
        el.setAttribute('aria-label', text);
        el.innerHTML = (kind === 'home' && !noIcon ? HOUSE : '') + '<span class="kdn-t">' + esc(text) + '</span>';
        if (!el.__kdnSeen) { el.__kdnSeen = 1; el.classList.add('kdn-ign'); setTimeout(function () { el.classList.remove('kdn-ign'); }, 1800); }
      }
      if (fit(el) === false) { var n = 0; (function again() { if (n++ < 20 && fit(el) === false) setTimeout(again, 250); })(); }
      if (!el.__kdnWatch) {
        el.__kdnWatch = 1;
        if (window.ResizeObserver) { try { new ResizeObserver(function () { fit(el); }).observe(el); } catch (e) {} }
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(el); });
      }
    } catch (e) { el.textContent = text; }
  }
  window.KDNeon = { sign: sign, colorOf: colorOf, fit: fit };
})();
