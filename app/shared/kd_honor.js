/* K-DRIVE: TỦ VINH DANH (Bộ Đỏ Kỷ Luật + Cai Ngục số 13)
   Chỉ đổi bằng Công Sức (KD.data.sweat), không có đường nạp tiền. Mốc mở món = số ngày hoạt động (KD.data.act_days).
   13 món, món k mở từ ngày 7k, giá 100 + 10(k-1). Đủ 13 món: xiềng xích vỡ, Cai Ngục thức tỉnh (KD.data.warden = 1).
   API: KDHonor.open() | close() | items | dev()
   TRƯỚC KHI PHÁT HÀNH: đặt HONOR_DEV = false (tắt công tắc thử nghiệm: nhấn giữ 3 lần vào tiêu đề Tủ Vinh Danh).
   Hình Cai Ngục đầy đủ: bỏ file assets/art/hell_warden.webp, tự thay bóng đen. Âm chạm: assets/audio/sfx/sfx_warden_touch.mp3 */
(function () {
  if (window.KDHonor) return;
  var HONOR_DEV = false;   /* ĐÃ TẮT cho bản phát hành */
  var VIP_SPEND = 27000000, DAY_STEP = 7, PRICE0 = 100, PRICE_STEP = 10;
  var NAMES = ['Vòng Sáng Đỏ', 'Khăn Trán Đỏ', 'Dây Cổ Tay Đỏ', 'Găng Tay Đỏ', 'Khăn Choàng Đỏ', 'Giày Đỏ', 'Huy Hiệu Bàn Làm Việc',
    'Áo Khoác Phòng Ngủ', 'Tai Nghe Đỏ', 'Vai Giáp Đỏ', 'Xích Đỏ', 'Khí Đỏ', 'Ấn Số 13'];
  var FOR = ['Ngủ đúng giờ', 'Việc chính', 'Đo chỉ số', 'Phòng ngủ', 'Bước chân', 'Bước chân', 'Việc chính', 'Phòng ngủ', 'Giải trí', 'Tập luyện', 'Gợi ý Cai Ngục', 'Giấc ngủ sâu', 'Làm vỡ xiềng xích'];
  var ITEMS = NAMES.map(function (n, i) { return { id: 'hv' + (i + 1), n: i + 1, name: n, tag: FOR[i], day: DAY_STEP * (i + 1), price: PRICE0 + PRICE_STEP * i }; });
  var LINES = { vi: 'Hừm... Chào mừng đến Địa Ngục! Ta nể cái độ lì của ngươi rồi đấy!', en: "Hell Warden awake. You're one tough soul!" };
  var root = null, openedAt = 0, press = [], bubbleT = null, audio = null;

  function D() { return (window.KD && KD.data) || null; }
  function save() { try { KD.save(); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(i) { return document.getElementById(i); }
  function sfx(n) { try { if (window.KDSfx) KDSfx.play(n); } catch (e) {} }
  function isEn() { try { return localStorage.getItem('kdrive_lang') === 'en'; } catch (e) { return false; } }
  function base() { return /\/Test%20nhanh\/|\/Test nhanh\//.test(location.pathname) ? '../' : ''; }
  function owned(id) { var d = D(); return !!d && (d.honor || []).indexOf(id) >= 0; }
  function worn(id) { var d = D(); return !!d && (d.honor_eq || []).indexOf(id) >= 0; }
  function money(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; }
  function nOwned() { var d = D(); return d ? (d.honor || []).length : 0; }
  function item(id) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i]; return null; }

  /* ---------- trạng thái từng món ---------- */
  function state(it) {
    var d = D(); if (!d) return { k: 'off' };
    if (owned(it.id)) return { k: worn(it.id) ? 'worn' : 'own' };
    var days = d.act_days || 0, sw = d.sweat || 0;
    if (days < it.day) return { k: 'lockday', need: it.day - days };
    if (sw < it.price) return { k: 'lockpay', need: it.price - sw };
    return { k: 'ready' };
  }
  function buy(id) {
    var it = item(id), d = D(); if (!it || !d) return { ok: false };
    var st = state(it); if (st.k !== 'ready') return { ok: false, why: st.k };
    d.sweat = (d.sweat || 0) - it.price;
    d.honor = (d.honor || []).concat([id]); d.honor_eq = (d.honor_eq || []).concat([id]);
    var all = d.honor.length >= ITEMS.length && !d.warden;
    if (all) d.warden = 1;
    save(); try { if (window.KDSync && KDSync.pushProgress) setTimeout(KDSync.pushProgress, 300); } catch (e) {}
    return { ok: true, awaken: all };
  }
  function toggle(id) {
    var d = D(); if (!d || !owned(id)) return;
    var eq = d.honor_eq || [], i = eq.indexOf(id);
    if (i >= 0) eq.splice(i, 1); else eq.push(id);
    d.honor_eq = eq; save();
  }

  /* ---------- hình vẽ ---------- */
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="hvGA" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff2d4a" stop-opacity=".8"/><stop offset="1" stop-color="#ff2d4a" stop-opacity="0"/></linearGradient>' +
    '<filter id="hvGl" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '<g id="hvAv"><rect x="30" y="176" width="18" height="60" rx="9" fill="#1d1c34" stroke="#5b5a8a" stroke-width="2"/><rect x="152" y="176" width="18" height="60" rx="9" fill="#1d1c34" stroke="#5b5a8a" stroke-width="2"/>' +
    '<circle cx="39" cy="240" r="10" fill="#2b2a47" stroke="#5b5a8a" stroke-width="2"/><circle cx="161" cy="240" r="10" fill="#2b2a47" stroke="#5b5a8a" stroke-width="2"/>' +
    '<path d="M44 260C44 176 156 176 156 260Z" fill="#1d1c34" stroke="#5b5a8a" stroke-width="2"/>' +
    '<ellipse cx="74" cy="254" rx="22" ry="8" fill="#2b2a47"/><ellipse cx="126" cy="254" rx="22" ry="8" fill="#2b2a47"/>' +
    '<circle cx="100" cy="100" r="42" fill="#2b2a47" stroke="#5b5a8a" stroke-width="2"/><rect x="76" y="112" width="18" height="5" rx="2.5" fill="#7df9ff"/><rect x="106" y="112" width="18" height="5" rx="2.5" fill="#7df9ff"/></g>' +
    '<g id="hv12" fill="url(#hvGA)" class="hv-rise"><path d="M10 260C-2 210 36 192 30 140C62 172 58 210 78 260Z"/><path d="M122 260C142 214 138 172 170 140C164 192 202 210 190 260Z"/><path d="M52 260C46 232 62 222 58 192C76 212 76 238 86 260Z"/><path d="M114 260C124 238 124 212 142 192C138 222 154 232 148 260Z"/></g>' +
    '<g id="hv5b"><path d="M56 162Q24 212 28 260L74 260L74 174Z" fill="#7f1230" stroke="#f5c451" stroke-width="2"/><path transform="translate(200 0) scale(-1 1)" d="M56 162Q24 212 28 260L74 260L74 174Z" fill="#7f1230" stroke="#f5c451" stroke-width="2"/></g>' +
    '<g id="hv5"><path d="M68 148Q100 170 132 148L136 166Q100 190 64 166Z" fill="#be123c" stroke="#f5c451" stroke-width="2"/><path d="M118 172L142 218L120 210L110 188Z" fill="#9f1239" stroke="#f5c451" stroke-width="2"/></g>' +
    '<g id="hv2"><path d="M58 98C40 94 24 108 6 102C22 118 38 124 58 106Z" fill="#be123c"/><path d="M58 102C44 112 34 134 12 140C34 142 54 130 62 108Z" fill="#9f1239"/><path d="M58 92Q100 78 142 92L142 106Q100 92 58 106Z" fill="#e11d48"/><path d="M58 92Q100 78 142 92" fill="none" stroke="#ff8fa3" stroke-width="2"/></g>' +
    '<ellipse id="hv1" cx="100" cy="40" rx="44" ry="11" fill="none" stroke="#ff3355" stroke-width="5" filter="url(#hvGl)" class="hv-pulse"/>' +
    '<g id="hv3"><rect x="29" y="218" width="20" height="9" rx="3" fill="#e11d48" stroke="#f5c451" stroke-width="1.5"/><rect x="151" y="218" width="20" height="9" rx="3" fill="#e11d48" stroke="#f5c451" stroke-width="1.5"/></g>' +
    '<g id="hv4"><circle cx="39" cy="240" r="12" fill="#e11d48" stroke="#9f1239" stroke-width="2"/><circle cx="161" cy="240" r="12" fill="#e11d48" stroke="#9f1239" stroke-width="2"/></g>' +
    '<g id="hv6"><ellipse cx="74" cy="252" rx="26" ry="11" fill="#e11d48" stroke="#9f1239" stroke-width="2"/><ellipse cx="126" cy="252" rx="26" ry="11" fill="#e11d48" stroke="#9f1239" stroke-width="2"/></g>' +
    '<g id="hv7"><path d="M108 190h24v15c0 9-12 13-12 13s-12-4-12-13z" fill="#e11d48" stroke="#f5c451" stroke-width="2"/><rect x="114" y="198" width="12" height="3" rx="1.5" fill="#fff4"/></g>' +
    '<g id="hv8"><path d="M50 180Q100 168 150 180L154 240L122 240L120 198L100 202L80 198L78 240L46 240Z" fill="#be123c" fill-opacity=".92" stroke="#f5c451" stroke-width="2"/></g>' +
    '<g id="hv9"><path d="M60 100A40 40 0 0 1 140 100" fill="none" stroke="#e11d48" stroke-width="8"/><rect x="52" y="92" width="16" height="28" rx="7" fill="#e11d48" stroke="#9f1239" stroke-width="2"/><rect x="132" y="92" width="16" height="28" rx="7" fill="#e11d48" stroke="#9f1239" stroke-width="2"/></g>' +
    '<g id="hv10"><ellipse cx="54" cy="184" rx="24" ry="13" fill="#9f1239" stroke="#f5c451" stroke-width="2"/><ellipse cx="146" cy="184" rx="24" ry="13" fill="#9f1239" stroke="#f5c451" stroke-width="2"/><path d="M38 178l-6-16 18 8zM162 178l6-16-18 8z" fill="#e11d48"/></g>' +
    '<g id="hv11" fill="none" stroke="#cfd3e6" stroke-width="3"><ellipse cx="66" cy="190" rx="7" ry="4" transform="rotate(35 66 190)"/><ellipse cx="80" cy="201" rx="7" ry="4" transform="rotate(35 80 201)"/><ellipse cx="94" cy="212" rx="7" ry="4" transform="rotate(35 94 212)"/><ellipse cx="108" cy="223" rx="7" ry="4" transform="rotate(35 108 223)"/><ellipse cx="122" cy="234" rx="7" ry="4" transform="rotate(35 122 234)"/></g>' +
    '<g id="hv13"><circle cx="100" cy="216" r="16" fill="#1d0a14" stroke="#ff3355" stroke-width="3" filter="url(#hvGl)"/><text x="100" y="222" text-anchor="middle" font-size="16" font-weight="800" fill="#ff7a90" font-family="system-ui,sans-serif">13</text></g>' +
    '</defs></svg>';
  var BACK = ['hv12', 'hv5b'], FRONT = ['hv6', 'hv8', 'hv10', 'hv11', 'hv7', 'hv5', 'hv3', 'hv4', 'hv13', 'hv9', 'hv2', 'hv1'];
  function onSet(ids) { var m = {}; ids.forEach(function (x) { m[x] = 1; }); return m; }
  function avatar(ids, w, h, label) {
    var m = onSet(ids), s = '';
    if (m.hv12) s += '<use href="#hv12"/>'; if (m.hv5) s += '<use href="#hv5b"/>';
    s += '<use href="#hvAv"/>';
    FRONT.forEach(function (x) { if (m[x]) s += '<use href="#' + x + '"/>'; });
    return '<svg viewBox="-20 0 240 260" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(label || 'Nhân vật') + '">' + s + '</svg>';
  }
  function chainLinks(x0, y0, x1, y1, n, cls) {
    var s = '<g class="' + cls + '" fill="none" stroke="#9aa0bd" stroke-width="3.2">';
    for (var i = 0; i < n; i++) {
      var t = (i + .5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI + (i % 2 ? 90 : 0);
      s += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="9" ry="5" transform="rotate(' + a.toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
    }
    return s + '</g>';
  }
  function warden(awake, broke) {
    var eye = awake ? '#ff4d6a' : '#c21a33';
    var s = '<svg viewBox="0 0 240 260" width="220" height="238" role="img" aria-label="' + (awake ? 'Cai Ngục đã thức tỉnh' : 'Bóng đen bị xiềng xích, đôi mắt đỏ') + '" class="' + (broke ? 'hv-broke' : '') + '" id="hv-warden">' +
      '<g fill="#06050d" stroke="#3a2a5e" stroke-width="2.5">' +
      '<path d="M40 260C40 194 70 170 120 170C170 170 200 194 200 260Z"/>' +
      '<path d="M76 92C42 84 22 54 34 18C48 46 70 58 90 72Z"/><path transform="translate(240 0) scale(-1 1)" d="M76 92C42 84 22 54 34 18C48 46 70 58 90 72Z"/>' +
      '<ellipse cx="70" cy="96" rx="14" ry="10" transform="rotate(-25 70 96)"/><ellipse cx="170" cy="96" rx="14" ry="10" transform="rotate(25 170 96)"/>' +
      '<ellipse cx="120" cy="112" rx="54" ry="46"/><ellipse cx="120" cy="134" rx="27" ry="19"/></g>' +
      '<circle cx="120" cy="143" r="8" fill="none" stroke="#9aa0bd" stroke-width="3"/>' +
      '<ellipse cx="102" cy="108" rx="10" ry="5.5" fill="' + eye + '" filter="url(#hvGl)" class="hv-pulse"/><ellipse cx="138" cy="108" rx="10" ry="5.5" fill="' + eye + '" filter="url(#hvGl)" class="hv-pulse"/>' +
      '<circle cx="114" cy="132" r="2.5" fill="#1a1530"/><circle cx="126" cy="132" r="2.5" fill="#1a1530"/>';
    if (!awake || broke) {
      s += chainLinks(52, 188, 120, 224, 5, 'hv-ch hv-chl') + chainLinks(122, 226, 190, 192, 5, 'hv-ch hv-chr') +
        chainLinks(190, 186, 122, 222, 5, 'hv-ch hv-chr2') + chainLinks(118, 224, 54, 190, 5, 'hv-ch hv-chl2');
    }
    return s + '</svg>';
  }

  /* ---------- giao diện ---------- */
  var CSS = '.hv-ov{position:fixed;inset:0;z-index:99990;display:none;align-items:flex-end;justify-content:center;background:rgba(3,2,10,.72);padding:0}' +
    '.hv-ov.on{display:flex}.hv-box{position:relative;width:100%;max-width:520px;max-height:94vh;overflow:auto;box-sizing:border-box;background:radial-gradient(ellipse at 30% 0%,#1a1242,#0c0a22 55%,#04030c);color:#f3eeff;border-radius:22px 22px 0 0;padding:18px 16px 28px;font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;border:1px solid #3a2a5e}' +
    '.hv-x{position:absolute;right:12px;top:12px;width:44px;height:44px;border-radius:50%;border:1px solid #3a2a5e;background:#120e2c;color:#f3eeff;font-size:18px}' +
    '.hv-h{margin:0 54px 2px 0;font-size:22px;font-weight:800;touch-action:manipulation;-webkit-user-select:none;user-select:none}.hv-sub{margin:0 0 12px;color:#cdc4ee;font-size:14px}' +
    '.hv-stats{display:flex;gap:8px;margin-bottom:12px}.hv-stat{flex:1;border:1px solid #3a2a5e;border-radius:14px;background:#0f0c24;padding:8px 10px;font-size:13px;color:#cdc4ee}.hv-stat b{display:block;font-size:19px;color:#ff7a90}' +
    '.hv-stage{display:flex;justify-content:center;border:1px solid #3a2a5e;border-radius:18px;background:#0b091e;padding:10px;margin-bottom:12px}' +
    '.hv-w{border:1px solid #3a2a5e;border-radius:18px;background:#0b091e;padding:12px;margin-bottom:14px;text-align:center}.hv-w svg{max-width:100%;height:auto}' +
    '.hv-w p{margin:4px 0 0;color:#cdc4ee;font-size:14px}.hv-w .hv-q{color:#ff9aab;font-weight:700;min-height:44px}' +
    '.hv-wbtn{display:inline-block;margin-top:6px;border:1px solid #ff3355;background:#2a0f1a;color:#ffd7de;border-radius:14px;padding:12px 18px;min-height:44px;font:700 15px system-ui}' +
    '.hv-row{display:flex;align-items:center;gap:10px;border:1px solid #3a2a5e;border-radius:16px;background:#0f0c24;padding:10px 12px;margin-bottom:8px}.hv-row.own{border-color:#ff3355}' +
    '.hv-n{flex:none;width:30px;height:30px;border-radius:50%;background:#1d1640;color:#ff7a90;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:14px}' +
    '.hv-t{flex:1;min-width:0}.hv-t b{display:block;font-size:16px}.hv-t span{font-size:13px;color:#b9b0d9}' +
    '.hv-b{flex:none;border:1px solid #5b4aa8;background:#1a1440;color:#f3eeff;border-radius:12px;padding:10px 12px;min-height:44px;font:700 13px system-ui;max-width:132px}' +
    '.hv-b.go{background:#e11d48;border-color:#ff7a90;color:#fff}.hv-b:disabled{opacity:1;color:#b9b0d9;border-color:#2e2556;background:#120e2c}' +
    '.hv-prog{margin-top:10px;text-align:left}.hv-pg{margin-top:8px}.hv-pl{font-size:13px;color:#cdc4ee;margin-bottom:4px}.hv-pb{height:10px;border-radius:99px;background:#1d1640;overflow:hidden}.hv-pb i{display:block;height:100%;background:linear-gradient(90deg,#e11d48,#ff7a90);border-radius:99px}' +
    '.hv-note{margin:6px 0 12px;font-size:13px;color:#ff9aab;text-align:center}' +
    '.hv-dev{position:fixed;left:12px;right:12px;bottom:12px;z-index:99995;background:#1a0a12;border:1px solid #ff3355;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:8px;color:#ffd7de;font:14px system-ui}.hv-dev button{min-height:44px;border-radius:12px;border:1px solid #ff3355;background:#2a0f1a;color:#fff;font:700 14px system-ui}' +
    '.hv-pulse{animation:hvP 2.6s ease-in-out infinite}.hv-rise{animation:hvR 3.2s ease-in-out infinite}@keyframes hvP{0%,100%{opacity:.55}50%{opacity:1}}@keyframes hvR{0%,100%{opacity:.5}50%{opacity:.95}}' +
    '.hv-ch{transition:transform 1.1s cubic-bezier(.5,0,.9,.5),opacity 1.1s}.hv-broke .hv-chl,.hv-broke .hv-chl2{transform:translate(-60px,90px) rotate(-30deg);opacity:0}.hv-broke .hv-chr,.hv-broke .hv-chr2{transform:translate(60px,90px) rotate(30deg);opacity:0}' +
    '@media (prefers-reduced-motion:reduce){.hv-pulse,.hv-rise{animation:none}.hv-ch{transition:none}}';
  function injectCss() {
    if (document.getElementById('hv-css')) return;
    var st = document.createElement('style'); st.id = 'hv-css'; st.textContent = CSS; document.head.appendChild(st);
    var w = document.createElement('div'); w.innerHTML = DEFS; document.body.appendChild(w.firstChild);
  }
  function ensure() {
    if (root) return;
    injectCss();
    root = document.createElement('div'); root.className = 'hv-ov'; root.id = 'hv';
    root.innerHTML = '<div class="hv-box" role="dialog" aria-modal="true" aria-labelledby="hv-h"><button type="button" class="hv-x" aria-label="Đóng">✕</button>' +
      '<h2 class="hv-h" id="hv-h">Tủ Vinh Danh</h2><p class="hv-sub">Các món Bộ Đỏ chỉ đổi bằng công sức của bạn. Cai Ngục còn một lối tri ân dành cho người đồng hành lâu dài.</p><div id="hv-body"></div></div>';
    document.body.appendChild(root);
    root.addEventListener('click', function (e) { if (e.target === root) (window.kdNudge||function(o){try{var c=o.firstElementChild;c&&c.animate&&c.animate([{translate:'0 0'},{translate:'-8px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:280,easing:'ease-out'})}catch(e){}})(root); });
    root.querySelector('.hv-x').onclick = close;
    root.querySelector('#hv-body').addEventListener('click', onClick);
    var h = root.querySelector('#hv-h');
    var t0 = 0;
    function dn() { t0 = Date.now(); }
    function up() {
      if (!HONOR_DEV || !t0) return;
      var held = Date.now() - t0; t0 = 0; var now = Date.now();
      if (held < 500) { press = []; return; }
      press = press.filter(function (x) { return now - x < 6000; }); press.push(now);
      if (press.length >= 3) { press = []; devPanel(); }
    }
    h.addEventListener('pointerdown', dn); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', function () { t0 = 0; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('on')) close(); });
  }
  function bar(pct, label) { return '<div class="hv-pg"><div class="hv-pl">' + label + '</div><div class="hv-pb" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><i style="width:' + Math.max(2, Math.min(100, pct)) + '%"></i></div></div>'; }
  function prog(d) {
    var n = nOwned(), sp = d.spent || 0;
    return '<div class="hv-prog">' + bar(n / ITEMS.length * 100, 'Hành trình kỷ luật: ' + n + '/13 Món') + bar(sp / VIP_SPEND * 100, 'Đặc quyền tri ân: Đã nạp ' + money(Math.min(sp, VIP_SPEND)) + '/' + money(VIP_SPEND) + ' (Đạt mức này nhận ngay quà tặng vinh danh)') + '</div>';
  }
  function render(broke) {
    var d = D(), body = $('hv-body'); if (!body || !d) return;
    var eq = d.honor_eq || [];
    var h = '<div class="hv-stats"><div class="hv-stat"><b>' + (d.sweat || 0) + '</b>Công Sức</div><div class="hv-stat"><b>' + (d.act_days || 0) + '/' + (DAY_STEP * ITEMS.length) + '</b>Ngày hoạt động</div><div class="hv-stat"><b>' + nOwned() + '/13</b>Phong ấn</div></div>';
    h += '<div class="hv-stage">' + avatar(eq, 190, 206, 'Nhân vật mẫu đang mang ' + eq.length + ' món đỏ') + '</div>';
    h += '<div class="hv-w" id="hv-wbox">' + warden(!!d.warden, broke) + (d.warden
      ? '<p class="hv-q" id="hv-q" role="status" aria-live="polite"></p><button type="button" class="hv-wbtn" data-act="touch">Chạm vào Cai Ngục</button><p>Ngưu Ma Chiêu Hồn · Cai Ngục số 13</p>' + (d.warden_vip ? '<p><b>Danh hiệu: Người Đồng Hành Tri Ân</b></p>' : '')
      : '<p>Cai Ngục đang bị xiềng. Phá xích bằng một trong hai lối dưới đây.</p>') + prog(d) + '</div>';
    ITEMS.forEach(function (it) {
      var st = state(it), act = '';
      if (st.k === 'worn') act = '<button type="button" class="hv-b" data-act="tg" data-id="' + it.id + '">Bỏ đeo</button>';
      else if (st.k === 'own') act = '<button type="button" class="hv-b" data-act="tg" data-id="' + it.id + '">Đeo</button>';
      else if (st.k === 'ready') act = '<button type="button" class="hv-b go" data-act="buy" data-id="' + it.id + '">Đổi ' + it.price + '</button>';
      else if (st.k === 'lockday') act = '<button type="button" class="hv-b" disabled>Còn ' + st.need + ' ngày</button>';
      else act = '<button type="button" class="hv-b" disabled>Thiếu ' + st.need + '</button>';
      h += '<div class="hv-row' + (owned(it.id) ? ' own' : '') + '"><div class="hv-n">' + it.n + '</div><div class="hv-t"><b>' + esc(it.name) + '</b><span>Ngày ' + it.day + ' · ' + it.price + ' Công Sức · ' + esc(it.tag) + '</span></div>' + act + '</div>';
    });
    body.innerHTML = h;
  }
  function onClick(e) {
    var b = e.target.closest ? e.target.closest('button') : null; if (!b || !b.dataset.act) return;
    var a = b.dataset.act;
    if (a === 'tg') { toggle(b.dataset.id); sfx('tap'); render(false); }
    else if (a === 'buy') {
      var r = buy(b.dataset.id); if (!r.ok) return;
      sfx('keng');
      if (r.awaken) { render(false); setTimeout(function () { var w = $('hv-warden'); if (w) w.classList.add('hv-broke'); sfx('keng'); }, 80); setTimeout(function () { render(true); }, 1600); }
      else render(false);
    } else if (a === 'touch') touchWarden();
  }
  function touchWarden() {
    var q = $('hv-q'); if (q) { q.textContent = isEn() ? LINES.en : LINES.vi; }
    try {
      if (!audio) { audio = new Audio(base() + 'assets/audio/sfx/sfx_warden_touch.mp3'); audio.onerror = function () {}; }
      audio.currentTime = 0; var p = audio.play(); if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  function open() {
    var d = D(); if (!d) return;
    ensure(); try { if (window.KDCloset) KDCloset.close(); } catch (e) {}
    var pend = !!d.warden_pend;
    if (pend) { d.warden = 0; render(false); d.warden = 1; d.warden_pend = 0; save(); setTimeout(function () { var w = $('hv-warden'); if (w) w.classList.add('hv-broke'); sfx('keng'); }, 500); setTimeout(function () { render(true); }, 2000); }
    else render(false);
    root.classList.add('on'); sfx('tap');
    try { root.querySelector('.hv-x').focus(); } catch (e) {}
    /* nếu có file hình đầy đủ của Cai Ngục thì thay bóng đen */
    if (d.warden) { var im = new Image(); im.onload = function () { var w = $('hv-warden'); if (w && w.parentNode) { var n = document.createElement('img'); n.src = im.src; n.alt = 'Cai Ngục số 13'; n.style.cssText = 'width:220px;max-width:100%;height:auto'; w.parentNode.replaceChild(n, w); } }; im.src = base() + 'assets/art/hell_warden.webp'; }
  }
  function close() { if (root) root.classList.remove('on'); var dv = $('hv-dev'); if (dv) dv.remove(); }

  /* ---------- công tắc thử nghiệm ---------- */
  function devPanel() {
    if (!HONOR_DEV || $('hv-dev')) return;
    var p = document.createElement('div'); p.className = 'hv-dev'; p.id = 'hv-dev'; p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'Công tắc thử nghiệm Tủ Vinh Danh');
    p.innerHTML = '<b>THỬ NGHIỆM, sẽ tắt trước khi phát hành</b><button type="button" data-d="all">Mở đủ 13 món và triệu hồi Cai Ngục</button><button type="button" data-d="pay">Cộng 3000 Công Sức, 91 ngày</button><button type="button" data-d="vip">Giả lập đã nạp đủ 27 triệu</button><button type="button" data-d="reset">Đặt lại Tủ Vinh Danh</button><button type="button" data-d="x">Đóng</button>';
    p.onclick = function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return; var d = D(), k = b.dataset.d; if (!d) return;
      if (k === 'all') { d.honor = ITEMS.map(function (x) { return x.id; }); d.honor_eq = d.honor.slice(); d.act_days = Math.max(d.act_days || 0, 91); d.warden = 1; save(); render(false); }
      else if (k === 'pay') { d.sweat = (d.sweat || 0) + 3000; d.act_days = Math.max(d.act_days || 0, 91); save(); render(false); }
      else if (k === 'vip') { d.warden = 0; d.warden_vip = 0; d.spent = VIP_SPEND - 1000; save(); try { KD.__addSpent(1000); } catch (e) {} open(); }
      else if (k === 'reset') { d.spent = 0; d.warden_vip = 0; d.warden_pend = 0; d.honor = []; d.honor_eq = []; d.warden = 0; d.sweat = 0; d.act_days = 0; save(); render(false); }
      if (k === 'x' || k === 'all') p.remove();
    };
    document.body.appendChild(p);
  }

  window.KDHonor = { open: open, close: close, items: ITEMS, state: function (id) { var it = item(id); return it ? state(it) : null; }, buy: buy, dev: devPanel, isOpen: function () { return !!root && root.classList.contains('on'); } };
})();
