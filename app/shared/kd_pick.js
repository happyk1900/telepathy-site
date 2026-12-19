/* K-DRIVE · Ô chọn gọn thay cho danh sách vuốt dài (năm sinh, chiều cao, cân nặng, giới tính)
   - Giữ nguyên thẻ <select> gốc (ẩn đi) để mã cũ đọc/ghi .value như trước; ô hiển thị chỉ là nút mở bảng chọn nhỏ.
   - year: chọn thập niên rồi chạm năm (hai chạm, không phải vuốt hàng chục dòng).
   - num: số lớn + thanh kéo + nút − / + (chạm Xong để chốt). Chưa chọn thì gợi ý sẵn số phổ biến theo giới tính.
   - seg: giới tính thành hai nút Nam / Nữ.
   Dùng: KDPick.year('id'), KDPick.num('id', {min,max,unit,title,def:{male,female,any},sexId}), KDPick.seg('id'). Gọi lại nhiều lần vẫn an toàn. */
(function () {
  'use strict';
  if (window.KDPick) return;
  var DESC = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  var CP = ['background', 'border', 'borderRadius', 'color', 'font', 'padding', 'minHeight', 'boxShadow', 'width', 'letterSpacing'];

  function css() {
    if (document.getElementById('kp-css')) return;
    var s = document.createElement('style'); s.id = 'kp-css';
    s.textContent =
      '.kp-f{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;box-sizing:border-box;text-align:left;cursor:pointer;-webkit-appearance:none;appearance:none;font-family:inherit}' +
      '.kp-f .v{font-weight:700}.kp-f .v.ph{font-weight:500;opacity:.65}.kp-f svg{flex:none;width:16px;height:16px;opacity:.7}' +
      '.kp-hide{position:absolute!important;left:0;width:1px!important;height:1px!important;min-height:0!important;opacity:0!important;pointer-events:none!important;overflow:hidden;border:0!important;padding:0!important}' +
      '.kp-seg{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}.kp-seg button{height:48px;border-radius:14px;border:1.5px solid rgba(128,128,150,.4);background:transparent;color:inherit;font:700 15px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '.kp-seg button.on{background:linear-gradient(90deg,#FF9900,#FFD000);color:#2A1400;border-color:transparent}' +
      '#kp-ov{position:fixed;inset:0;z-index:2147483300;display:flex;align-items:flex-end;justify-content:center;background:rgba(5,4,20,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;transition:opacity .2s ease;font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
      '#kp-ov.on{opacity:1}#kp-ov .sh{width:100%;max-width:480px;box-sizing:border-box;padding:16px 18px calc(env(safe-area-inset-bottom,0px) + 18px);border-radius:26px 26px 0 0;background:linear-gradient(180deg,#2a2060,#16122c);border:1px solid rgba(255,255,255,.14);border-bottom:0;color:#fff;transform:translateY(24px);transition:transform .25s cubic-bezier(.2,.8,.2,1)}#kp-ov.on .sh{transform:none}' +
      '#kp-ov .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}#kp-ov .hd b{font:800 17px/1.2 "Be Vietnam Pro",system-ui,sans-serif}' +
      '#kp-ov .x{width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font:700 16px system-ui;cursor:pointer}' +
      '#kp-ov .dec{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}' +
      '#kp-ov .dec button,#kp-ov .yr button{height:44px;border-radius:13px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;font:700 15px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '#kp-ov .dec button.on{background:rgba(255,201,60,.22);border-color:rgba(255,201,60,.75);color:#FFE082}' +
      '#kp-ov .yr{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;min-height:96px;align-content:start}#kp-ov .yr button.on{background:linear-gradient(90deg,#FF9900,#FFD000);color:#2A1400;border-color:transparent}' +
      '#kp-ov .big{display:flex;align-items:baseline;justify-content:center;gap:6px;margin:6px 0 4px}#kp-ov .big b{font:800 60px/1 "Be Vietnam Pro",system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#FFE082;text-shadow:0 0 22px rgba(255,200,80,.35)}#kp-ov .big span{font:700 18px "Be Vietnam Pro",system-ui,sans-serif;color:#cfc9f0}' +
      '#kp-ov .big.ph b{opacity:.55}#kp-ov .row{display:flex;align-items:center;gap:12px;margin:10px 0 6px}' +
      '#kp-ov .pm{flex:none;width:52px;height:52px;border-radius:50%;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;font:700 26px/1 system-ui;cursor:pointer}' +
      '#kp-ov input[type=range]{flex:1;min-width:0;height:40px;accent-color:#FFC93C;background:transparent}' +
      '#kp-ov .rg{display:flex;justify-content:space-between;margin:0 64px 14px;font:500 12px "Be Vietnam Pro",system-ui,sans-serif;color:#a8a3c8}' +
      '#kp-ov .ok{width:100%;height:52px;border:0;border-radius:99px;background:linear-gradient(90deg,#FF9900,#FFD000);color:#2A1400;font:800 16.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '@media (prefers-reduced-motion:reduce){#kp-ov,#kp-ov .sh{transition:none}}';
    document.head.appendChild(s);
  }

  function setVal(sel, v) {   /* ghi vào select gốc và báo cho mã cũ */
    v = String(v);
    if (!Array.prototype.some.call(sel.options, function (o) { return o.value === v; })) { var o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); }
    DESC.set.call(sel, v);
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    if (sel._kp) sel._kp.refresh();
  }
  function wire(sel, paint) {   /* gán .value từ mã khác hoặc đổi danh sách option thì ô hiển thị tự cập nhật */
    try { Object.defineProperty(sel, 'value', { get: function () { return DESC.get.call(this); }, set: function (v) { DESC.set.call(this, v); try { paint(); } catch (e) {} }, configurable: true }); } catch (e) {}
    try { new MutationObserver(function () { paint(); }).observe(sel, { childList: true }); } catch (e) {}
  }
  function skin(btn, sel) {   /* mượn kiểu dáng của select gốc để ô mới hòa vào từng trang */
    function copy() { try { var cs = getComputedStyle(sel); CP.forEach(function (p) { btn.style[p] = cs[p]; }); btn.style.backgroundImage = 'none'; btn.style.height = 'auto'; btn.style.minHeight = cs.minHeight && cs.minHeight !== '0px' ? cs.minHeight : '48px'; btn.style.width = '100%'; } catch (e) {} }
    copy();
    try { var io = new IntersectionObserver(function (es) { if (es[0] && es[0].isIntersecting) { copy(); io.disconnect(); } }); io.observe(btn); } catch (e) {}
  }
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  function build(sel, kind, txt, open) {
    if (sel._kp) return sel._kp;
    css();
    var b = document.createElement('button'); b.type = 'button'; b.className = 'kp-f';
    var lab = sel.id && document.querySelector('label[for="' + sel.id + '"]');
    if (lab) b.setAttribute('aria-label', lab.textContent.trim());
    sel.parentNode.insertBefore(b, sel); sel.classList.add('kp-hide'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    function refresh() { var v = DESC.get.call(sel), t = v ? txt(v) : ''; b.innerHTML = '<span class="v' + (t ? '' : ' ph') + '">' + (t || 'Chọn…') + '</span>' + CHEV; }
    b.addEventListener('click', function () { open(); });
    if (lab) lab.addEventListener('click', function (e) { e.preventDefault(); open(); });
    skin(b, sel); wire(sel, refresh); refresh();
    sel._kp = { refresh: refresh, btn: b }; return sel._kp;
  }

  function sheet(title, body) {   /* khung bảng chọn dưới đáy */
    var old = document.getElementById('kp-ov'); if (old) old.remove();
    var o = document.createElement('div'); o.id = 'kp-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = '<div class="sh"><div class="hd"><b>' + title + '</b><button type="button" class="x" aria-label="Đóng">&times;</button></div><div class="bd"></div></div>';
    document.body.appendChild(o);
    function close() { o.classList.remove('on'); setTimeout(function () { try { o.remove(); } catch (e) {} }, 220); }
    o.addEventListener('click', function (e) { if (e.target === o || (e.target.closest && e.target.closest('.x'))) close(); });
    var bd = o.querySelector('.bd'); body(bd, close);
    void o.offsetWidth; o.classList.add('on'); return o;
  }
  function tapSfx() { try { if (window.KDSfx) KDSfx.play('tap'); } catch (e) {} }

  /* ---- năm sinh ---- */
  function year(id) {
    var sel = document.getElementById(id); if (!sel) return;
    function range() { var v = Array.prototype.map.call(sel.options, function (o) { return parseInt(o.value, 10); }).filter(function (n) { return n > 1800; }); return v.length ? [Math.min.apply(null, v), Math.max.apply(null, v)] : [1940, new Date().getFullYear() - 13]; }
    build(sel, 'year', function (v) { return v; }, function () {
      var r = range(), cur = parseInt(DESC.get.call(sel), 10) || 0, dec = cur ? Math.floor(cur / 10) * 10 : 1990;
      dec = Math.max(Math.floor(r[0] / 10) * 10, Math.min(dec, Math.floor(r[1] / 10) * 10));
      sheet('Năm sinh của bạn', function (bd, close) {
        function paint() {
          var h = '<div class="dec">', d;
          for (d = Math.floor(r[1] / 10) * 10; d >= Math.floor(r[0] / 10) * 10; d -= 10) h += '<button type="button" data-d="' + d + '"' + (d === dec ? ' class="on"' : '') + '>' + d + 's</button>';
          h += '</div><div class="yr">';
          for (var y = dec; y < dec + 10; y++) if (y >= r[0] && y <= r[1]) h += '<button type="button" data-y="' + y + '"' + (y === cur ? ' class="on"' : '') + '>' + y + '</button>';
          bd.innerHTML = h + '</div>';
        }
        paint();
        bd.addEventListener('click', function (e) {
          var b = e.target.closest && e.target.closest('button'); if (!b) return;
          if (b.dataset.d) { dec = +b.dataset.d; tapSfx(); paint(); }
          else if (b.dataset.y) { tapSfx(); setVal(sel, b.dataset.y); close(); }
        });
      });
    });
  }

  /* ---- số (chiều cao, cân nặng) ---- */
  function num(id, o) {
    var sel = document.getElementById(id); if (!sel) return; o = o || {};
    build(sel, 'num', function (v) { return v + ' ' + (o.unit || ''); }, function () {
      var min = o.min, max = o.max, st = o.step || 1, cur = parseFloat(DESC.get.call(sel)) || 0, sx = '';
      try { sx = o.sexId ? document.getElementById(o.sexId).value : ''; } catch (e) {}
      var d = o.def || {}, start = cur || d[sx] || d.any || Math.round((min + max) / 2), val = start, touched = !!cur;
      sheet(o.title || 'Chọn', function (bd, close) {
        bd.innerHTML = '<div class="big' + (touched ? '' : ' ph') + '"><b>' + val + '</b><span>' + (o.unit || '') + '</span></div>' +
          '<div class="row"><button type="button" class="pm" data-s="-1" aria-label="Giảm">&minus;</button><input type="range" min="' + min + '" max="' + max + '" step="' + st + '" value="' + val + '"><button type="button" class="pm" data-s="1" aria-label="Tăng">+</button></div>' +
          '<div class="rg"><span>' + min + '</span><span>' + max + '</span></div><button type="button" class="ok">Xong</button>';
        var big = bd.querySelector('.big'), bb = bd.querySelector('.big b'), rg = bd.querySelector('input');
        function set(v) { val = Math.max(min, Math.min(max, Math.round(v / st) * st)); rg.value = val; bb.textContent = val; touched = true; big.classList.remove('ph'); }
        rg.addEventListener('input', function () { set(parseFloat(rg.value)); });
        /* giữ nút −/+ thì chạy nhanh dần */
        bd.querySelectorAll('.pm').forEach(function (b) {
          var t0 = 0, iv = 0, to = 0, held = false, dir = +b.dataset.s;
          function stop() { clearTimeout(to); clearInterval(iv); }
          b.addEventListener('pointerdown', function () { held = false; t0 = Date.now(); stop(); to = setTimeout(function () { held = true; iv = setInterval(function () { var el = Date.now() - t0; set(val + dir * st * (el > 2200 ? 5 : el > 1200 ? 2 : 1)); }, 90); }, 420); });
          ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, stop); });
          b.addEventListener('click', function () { if (held) { held = false; return; } tapSfx(); set(val + dir * st); });
        });
        bd.querySelector('.ok').addEventListener('click', function () { tapSfx(); setVal(sel, val); close(); });
      });
    });
  }

  /* ---- giới tính: hai nút ---- */
  function seg(id) {
    var sel = document.getElementById(id); if (!sel || sel._kpSeg) return; css();
    var d = document.createElement('div'); d.className = 'kp-seg'; d.setAttribute('role', 'radiogroup');
    var lab = document.querySelector('label[for="' + id + '"]');
    Array.prototype.forEach.call(sel.options, function (op) { if (!op.value) return; var b = document.createElement('button'); b.type = 'button'; b.dataset.v = op.value; b.textContent = op.textContent; b.setAttribute('role', 'radio'); d.appendChild(b); });
    sel.parentNode.insertBefore(d, sel); sel.classList.add('kp-hide'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    function paint() { var v = DESC.get.call(sel); Array.prototype.forEach.call(d.children, function (b) { var on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); }
    d.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'); if (!b) return; tapSfx(); DESC.set.call(sel, b.dataset.v); sel.dispatchEvent(new Event('change', { bubbles: true })); paint(); });
    if (lab) lab.addEventListener('click', function (e) { e.preventDefault(); });
    wire(sel, paint); paint(); sel._kpSeg = true;
  }

  window.KDPick = { year: year, num: num, seg: seg, set: function (id, v) { var e = document.getElementById(id); if (e) setVal(e, v); }, open: function (id) { var e = document.getElementById(id); if (e && e._kp) e._kp.btn.click(); }, body: function (ids) {
    ids = ids || {}; var yr = new Date().getFullYear();
    seg(ids.sex); year(ids.year);
    num(ids.h, { min: 120, max: 220, unit: 'cm', title: 'Chiều cao của bạn', def: { male: 170, female: 158, any: 165 }, sexId: ids.sex });
    num(ids.w, { min: 30, max: 200, unit: 'kg', title: 'Cân nặng của bạn', def: { male: 65, female: 52, any: 60 }, sexId: ids.sex });
  } };
})();
