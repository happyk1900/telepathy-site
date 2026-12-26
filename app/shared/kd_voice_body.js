/* K-DRIVE · "Nói một câu về bạn": nhập giới tính, năm sinh, chiều cao, cân nặng bằng giọng nói
   Người chơi chạm micro và nói một câu, ví dụ: "Tôi nam, sinh năm 1990, cao 1 mét 72, nặng 68 ký".
   Mỗi mục nghe ra được sẽ sáng lên và điền vào ô chọn gốc (select) ngay khi đang nói. Mục thiếu thì chạm ô để chọn tay (thanh kéo của kd_pick.js).
   Hiểu cả chữ số lẫn số đọc bằng chữ tiếng Việt ("một mét bảy hai", "sáu mươi tám ký", "tôi ba lăm tuổi").
   Nhận giọng: plugin Capacitor SpeechRecognition (như Nhật ký), thiếu thì dùng Web Speech của trình duyệt.
   Dùng: KDVoiceBody.mount({ sex, year, h, w }) với id của các select; KDVoiceBody.parse(text) trả { sex, year, h, w } phần nghe ra được. */
(function () {
  'use strict';
  if (window.KDVoiceBody) return;

  /* ---------------- đọc câu nói ---------------- */
  var D = { 'không': 0, 'linh': 0, 'lẻ': 0, 'một': 1, 'mốt': 1, 'hai': 2, 'ba': 3, 'bốn': 4, 'tư': 4, 'năm': 5, 'lăm': 5, 'sáu': 6, 'bảy': 7, 'bẩy': 7, 'tám': 8, 'chín': 9 };
  var M = { 'mươi': 1, 'mười': 1, 'trăm': 1, 'nghìn': 1, 'ngàn': 1 };

  function wordsToNum(ts) {
    var allDigit = ts.every(function (t) { return D[t] !== undefined; });
    if (allDigit) return +ts.map(function (t) { return D[t]; }).join('');   /* "một chín chín không" = 1990 */
    var total = 0, acc = 0, d = null;
    ts.forEach(function (t) {
      if (D[t] !== undefined) d = D[t];
      else if (t === 'mươi') { acc += (d == null ? 1 : d) * 10; d = null; }
      else if (t === 'mười') { acc += 10; d = null; }
      else if (t === 'trăm') { acc += (d == null ? 1 : d) * 100; d = null; }
      else if (t === 'nghìn' || t === 'ngàn') { total += (acc + (d || 0) || 1) * 1000; acc = 0; d = null; }
    });
    return total + acc + (d || 0);
  }

  function norm(s) {
    s = String(s || '').toLowerCase().replace(/\s+/g, ' ');
    s = s.replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2');                                    /* 1.990 -> 1990 */
    s = s.replace(/(\d)[.,](\d{1,2})\s*(m|mét|met)\b/g, function (_, a, b) { return a + ' met ' + (b.length === 1 ? b + '0' : b); });
    s = s.replace(/(\d)\s*(m|mét)\s*(\d{1,2})\b/g, '$1 met $3').replace(/(\d)\s*(m|mét)\b/g, '$1 met');
    s = s.replace(/(\d)\s*(kg|ký|kí|kilo|cm)\b/g, '$1 $2');
    s = s.replace(/sinh (vào )?năm/g, ' sinhnam ').replace(/năm sinh/g, ' sinhnam ');
    s = s.replace(/cân nặng|nặng/g, ' nang ').replace(/chiều cao|cao/g, ' cao ');
    s = s.replace(/ki lô gam|ki lô|kilogram|kilô|kg|ký|kí|kilo/g, ' kg ');
    s = s.replace(/xăng ti mét|xăng-ti-mét|xentimet|centimet|phân|cm/g, ' cm ');
    s = s.replace(/\bmét\b/g, ' met ').replace(/tuổi/g, ' tuoi ');
    return s.replace(/[,;!?:"“”]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  /* chuỗi từ -> mảng mục: { n: số } hoặc { w: chữ } */
  function items(s) {
    var ts = s.split(' '), out = [], i = 0;
    function isNumTok(t) { return /^\d+(\.\d+)?$/.test(t) || D[t] !== undefined || M[t] !== undefined; }
    while (i < ts.length) {
      var t = ts[i];
      if (isNumTok(t)) {
        var j = i, run = [];
        while (j < ts.length && isNumTok(ts[j])) { run.push(ts[j]); j++; }
        var dig = run.filter(function (x) { return /^\d/.test(x); });
        if (dig.length) { for (var k = 0; k < run.length; k++) if (/^\d/.test(run[k])) out.push({ n: parseFloat(run[k]) }); }
        else out.push({ n: wordsToNum(run) });
        i = j;
      } else { out.push({ w: t }); i++; }
    }
    return out;
  }

  function parse(text) {
    var it = items(norm(text)), r = {}, used = {}, cy = new Date().getFullYear();
    function isN(x) { return x && x.n !== undefined; }
    function next(i, max) { for (var k = i + 1; k <= i + (max || 3) && k < it.length; k++) if (isN(it[k])) return k; return -1; }
    function w(x) { return x && x.w; }

    /* năm sinh */
    for (var i = 0; i < it.length; i++) {
      if (w(it[i]) === 'sinhnam') {
        var k = next(i, 2);
        if (k >= 0) {
          var n = it[k].n, y = 0;
          if (n >= 1940 && n <= cy - 16) y = n; else if (n >= 0 && n <= cy - 2016) y = 2000 + n; else if (n >= 40 && n <= 99) y = 1900 + n;
          if (y) { r.year = y; used[k] = 1; }
        }
      }
      if (w(it[i]) === 'tuoi' && !r.year && i > 0 && isN(it[i - 1])) { var a = it[i - 1].n; if (a >= 16 && a <= 85) { r.year = cy - a; used[i - 1] = 1; } }
    }
    /* chiều cao */
    for (i = 0; i < it.length; i++) {
      if (w(it[i]) === 'met' && i > 0 && isN(it[i - 1]) && it[i - 1].n >= 1 && it[i - 1].n <= 2 && !used[i - 1]) {
        var m = it[i - 1].n, h = m * 100;
        if (w(it[i + 1]) === 'rưỡi') h += 50;
        else if (isN(it[i + 1]) && !used[i + 1]) { var b = it[i + 1].n; if (w(it[i + 2]) !== 'kg') { h += b < 10 ? b * 10 : b; used[i + 1] = 1; } }
        if (h >= 120 && h <= 220) { r.h = h; used[i - 1] = 1; }
      } else if (w(it[i]) === 'met' && !(i > 0 && isN(it[i - 1])) && isN(it[i + 1]) && !used[i + 1]) {   /* "mét tám" = 180, "mét sáu lăm" = 165 */
        var b2 = it[i + 1].n, h2 = b2 < 10 ? 100 + b2 * 10 : 100 + b2; if (h2 >= 120 && h2 <= 220 && w(it[i + 2]) !== 'kg') { r.h = h2; used[i + 1] = 1; }
      } else if (w(it[i]) === 'cm' && i > 0 && isN(it[i - 1]) && it[i - 1].n >= 100 && it[i - 1].n <= 230) { r.h = Math.round(it[i - 1].n); used[i - 1] = 1; }
      else if (w(it[i]) === 'cao' && !r.h) { var k2 = next(i, 2); if (k2 >= 0 && it[k2].n >= 120 && it[k2].n <= 220 && !used[k2]) { r.h = Math.round(it[k2].n); used[k2] = 1; } }
    }
    /* cân nặng */
    for (i = 0; i < it.length; i++) {
      if (w(it[i]) === 'kg' && i > 0 && isN(it[i - 1]) && !used[i - 1] && it[i - 1].n >= 30 && it[i - 1].n <= 200) { r.w = Math.round(it[i - 1].n); used[i - 1] = 1; }
      else if (w(it[i]) === 'nang' && !r.w) { var k3 = next(i, 2); if (k3 >= 0 && !used[k3] && it[k3].n >= 30 && it[k3].n <= 200) { r.w = Math.round(it[k3].n); used[k3] = 1; } }
    }
    /* năm sinh nói trần ("1990") */
    if (!r.year) for (i = 0; i < it.length; i++) if (isN(it[i]) && !used[i] && it[i].n >= 1940 && it[i].n <= cy - 16) { r.year = it[i].n; used[i] = 1; break; }
    /* giới tính */
    var flat = ' ' + it.map(function (x) { return x.w || ''; }).join(' ') + ' ';
    if (/ (nữ|phụ nữ|con gái|gái|chị|cô) /.test(flat)) r.sex = 'female';
    else if (/ (nam|đàn ông|con trai|trai|anh|chú) /.test(flat)) r.sex = 'male';
    return r;
  }

  /* ---------------- giao diện ---------------- */
  var ICO = {
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/></svg>',
    sex: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9.5" cy="14.5" r="4.5"/><path d="M13 11l6-6M14.5 5H19v4.5"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/></svg>',
    h: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M8.5 6.5 12 3l3.5 3.5M8.5 17.5 12 21l3.5-3.5"/></svg>',
    w: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l2 12H4z"/><circle cx="12" cy="5" r="2"/></svg>'
  };
  function css() {
    if (document.getElementById('kvb-css')) return;
    var s = document.createElement('style'); s.id = 'kvb-css';
    s.textContent =
      '.kvb-off{display:none!important}' +
      '.kvb{width:100%;margin-top:clamp(10px,2.2dvh,24px);display:flex;flex-direction:column;align-items:center;font-family:"Be Vietnam Pro",system-ui,sans-serif;color:#fff}' +
      '.kvb-mic{position:relative;width:clamp(96px,14dvh,124px);height:clamp(96px,14dvh,124px);border-radius:50%;border:0;cursor:pointer;color:#fff;background:radial-gradient(circle at 50% 38%,rgba(255,226,150,.55),rgba(110,200,255,.28) 60%,rgba(120,110,255,.18));border:2px solid rgba(255,235,180,.7);box-shadow:0 0 26px rgba(255,200,110,.5),0 8px 24px rgba(120,80,220,.4);display:grid;place-items:center;-webkit-tap-highlight-color:transparent}' +
      '.kvb-mic svg.mi{width:20px;height:20px}.kvb-mic .av{display:block;width:100%;height:100%;border-radius:50%;overflow:hidden;display:grid;place-items:center}.kvb-mic .av svg{width:86%;height:86%;display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,.3))}.kvb-badge{position:absolute;right:-2px;bottom:-2px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#FF9900,#FFD000);color:#2A1400;box-shadow:0 3px 10px rgba(255,153,0,.55);border:2px solid #1b1240}.kvb-mic::before,.kvb-mic::after{content:"";position:absolute;inset:-8px;border-radius:50%;border:2px solid rgba(139,233,255,.5);opacity:0;pointer-events:none}' +
      '.kvb-mic.on::before{animation:kvbRing 1.6s ease-out infinite}.kvb-mic.on::after{animation:kvbRing 1.6s ease-out .8s infinite}' +
      '@keyframes kvbRing{0%{transform:scale(.9);opacity:.9}100%{transform:scale(1.55);opacity:0}}' +
      '.kvb-mic.idle{animation:kvbBreath 2.8s ease-in-out infinite}@keyframes kvbBreath{50%{transform:scale(1.05);box-shadow:0 12px 36px rgba(110,120,255,.65),inset 0 2px 6px rgba(255,255,255,.4)}}' +
      '.kvb-eq{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);display:none;align-items:center;justify-content:center;gap:3px;height:26px;padding:0 12px;border-radius:13px;background:rgba(40,30,110,.92);border:1px solid rgba(255,225,160,.5)}.kvb-mic.on .kvb-eq{display:flex}.kvb-mic.on .kvb-badge{display:none}' +
      '.kvb-eq i{display:block;width:4px;height:10px;border-radius:3px;background:#fff;animation:kvbEq .9s ease-in-out infinite}.kvb-eq i:nth-child(2){animation-delay:.15s}.kvb-eq i:nth-child(3){animation-delay:.3s}.kvb-eq i:nth-child(4){animation-delay:.45s}.kvb-eq i:nth-child(5){animation-delay:.6s}' +
      '@keyframes kvbEq{0%,100%{height:5px}50%{height:17px}}' +
      '.kvb-t{margin:clamp(12px,1.8dvh,20px) 0 2px;font:800 17px/1.25 "Be Vietnam Pro",system-ui,sans-serif;text-align:center;text-wrap:balance}' +
      '.kvb-s{margin:0;padding:0 8px;font:500 12.5px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#cdc8ee;text-align:center;text-wrap:balance;min-height:34px}.kvb-s em{font-style:normal;color:#ffe08a;font-weight:600}' +
      '.kvb-caps{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:clamp(8px,1.2dvh,12px);margin-top:clamp(8px,1.6dvh,18px)}' +
      '.kvb-c{position:relative;display:flex;align-items:center;gap:10px;padding:7px 11px;border-radius:15px;border:1.5px dashed rgba(255,255,255,.28);background:rgba(255,255,255,.05);color:#fff;text-align:left;cursor:pointer;font-family:inherit;min-height:clamp(52px,7.4dvh,66px);transition:background .3s,border-color .3s}' +
      '.kvb-c svg{flex:none;width:22px;height:22px;opacity:.6}.kvb-c .l{display:block;font:600 11.5px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#b9b4dc}.kvb-c .v{display:block;margin-top:2px;font:800 15px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:rgba(255,255,255,.45)}' +
      '.kvb-c.ok{border-style:solid;border-color:rgba(255,201,60,.7);background:rgba(255,201,60,.13)}.kvb-c.ok .v{color:#FFE082}.kvb-c.ok svg{opacity:1;color:#FFD36A}' +
      '.kvb-c.pop{animation:kvbPop .55s cubic-bezier(.2,1.4,.3,1)}@keyframes kvbPop{0%{transform:scale(.88)}60%{transform:scale(1.07)}100%{transform:scale(1)}}' +
      '.kvb-ty{display:none;width:100%;margin-top:8px}.kvb-ty.show{display:block}.kvb-ty input{width:100%;box-sizing:border-box;min-height:44px;border-radius:999px;border:1.5px solid rgba(255,225,160,.45);background:rgba(255,255,255,.1);color:#fff;padding:0 16px;font:600 14px "Be Vietnam Pro",system-ui,sans-serif;outline:none}.kvb-ty input::placeholder{color:rgba(255,255,255,.5);font-weight:500}.kvb-ty input:focus{border-color:#ffd45a;box-shadow:0 0 0 3px rgba(255,212,90,.22)}' +
      '.kvb-hand{position:absolute;left:36%;top:82%;width:54px;height:54px;pointer-events:none;z-index:3;color:#fff;--kdi-a:#ffd54a;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5));transform:rotate(-12deg);transition:opacity .25s}.kvb-hand i{display:block;width:100%;height:100%;animation:kvbTap 1.3s ease-in-out infinite}.kvb-hand svg{width:100%;height:100%;display:block}.kvb-mic.on .kvb-hand,.kvb-mic.used .kvb-hand{opacity:0}@keyframes kvbTap{0%,100%{transform:translate(0,0)}50%{transform:translate(-4px,-10px)}}' +
      '@media (prefers-reduced-motion:reduce){.kvb-hand i{animation:none}.kvb-mic.idle,.kvb-mic.on::before,.kvb-mic.on::after,.kvb-eq i,.kvb-c.pop{animation:none}}';
    document.head.appendChild(s);
  }
  function tapSfx() { try { if (window.KDSfx) KDSfx.play('tap'); } catch (e) {} }
  function popSfx() { try { if (window.KDSfx) KDSfx.play('coin'); } catch (e) {} }

  function mount(ids) {
    var sex = document.getElementById(ids.sex), yr = document.getElementById(ids.year), hh = document.getElementById(ids.h), ww = document.getElementById(ids.w);
    if (!sex || !yr || !hh || !ww) return;
    var host = sex.closest ? sex.closest('.bf') : null; if (!host || host.previousElementSibling && host.previousElementSibling.classList.contains('kvb')) return;
    css();
    var root = document.createElement('div'); root.className = 'kvb';
    root.innerHTML =
      '<button type="button" class="kvb-mic idle" aria-label="Chạm vào Aether rồi nói về bạn"><span class="av"></span><span class="kvb-badge"><svg class="mi" viewBox="0 0 24 24"></svg></span><span class="kvb-eq"><i></i><i></i><i></i><i></i><i></i></span></button>' +
      '<p class="kvb-t">Nói một câu về bạn</p>' +
      '<p class="kvb-s">Ví dụ: <em>“Tôi nam, sinh 1990, cao 1m72, nặng 68kg”</em></p>' +
      '<div class="kvb-ty"><input type="text" inputmode="text" autocomplete="off" enterkeyhint="done" placeholder="Gõ hoặc bấm micro trên bàn phím rồi nói" aria-label="Nói hoặc gõ một câu về bạn"></div>' +
      '<div class="kvb-caps"></div>';
    root.querySelector('.mi').outerHTML = ICO.mic.replace('<svg ', '<svg class="mi" ');
    var av0 = document.getElementById('s6b'); if (av0 && av0.innerHTML) { root.querySelector('.av').innerHTML = av0.innerHTML; av0.style.display = 'none'; }
    var caps = root.querySelector('.kvb-caps');
    var F = [['sex', 'Giới tính', ICO.sex], ['year', 'Năm sinh', ICO.cal], ['h', 'Chiều cao', ICO.h], ['w', 'Cân nặng', ICO.w]], tiles = {};
    F.forEach(function (f) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'kvb-c';
      b.innerHTML = f[2] + '<span><span class="l">' + f[1] + '</span><span class="v">Chưa có</span></span>';
      b.addEventListener('click', function () {
        tapSfx();
        if (f[0] === 'sex') { var cur = sex.value; var seg = sex.parentNode.querySelector('.kp-seg [data-v="' + (cur === 'male' ? 'female' : 'male') + '"]'); if (seg) seg.click(); else { sex.value = cur === 'male' ? 'female' : 'male'; sex.dispatchEvent(new Event('change', { bubbles: true })); } }
        else if (window.KDPick) KDPick.open(ids[f[0]]);
        paint(false);
      });
      caps.appendChild(b); tiles[f[0]] = b;
    });
    host.parentNode.insertBefore(root, host); host.classList.add('kvb-off');
    var sub = root.querySelector('.kvb-s'), mic = root.querySelector('.kvb-mic'), SUB0 = sub.innerHTML;
    try { var hi = root.querySelector('.kvb-hand i'); if (hi && window.KDIcons && KDIcons.svg) hi.innerHTML = KDIcons.svg('hand'); } catch (e) {}

    var shown = {};
    function val(k) { return k === 'sex' ? sex.value : k === 'year' ? yr.value : k === 'h' ? hh.value : ww.value; }
    function txt(k, v) { return k === 'sex' ? (v === 'male' ? 'Nam' : 'Nữ') : k === 'h' ? v + ' cm' : k === 'w' ? v + ' kg' : v; }
    function paint(anim) {
      F.forEach(function (f) {
        var k = f[0], v = val(k), t = tiles[k], vs = t.querySelector('.v');
        if (v) { vs.textContent = txt(k, v); t.classList.add('ok'); if (anim && shown[k] !== v) { t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); popSfx(); } shown[k] = v; }
        else { vs.textContent = 'Chưa có'; t.classList.remove('ok'); shown[k] = ''; }
      });
    }
    [sex, yr, hh, ww].forEach(function (e) { e.addEventListener('change', function () { paint(false); }); });
    function missing() { return F.filter(function (f) { return !val(f[0]); }).map(function (f) { return f[1].toLowerCase(); }); }
    function apply(r) {
      var any = false;
      if (r.sex && sex.value !== r.sex) { KDPick.set(ids.sex, r.sex); any = true; }
      if (r.year && String(r.year) !== yr.value) { KDPick.set(ids.year, r.year); any = true; }
      if (r.h && String(r.h) !== hh.value) { KDPick.set(ids.h, r.h); any = true; }
      if (r.w && String(r.w) !== ww.value) { KDPick.set(ids.w, r.w); any = true; }
      if (any) paint(true);
      return any;
    }
    function finish() {
      mic.classList.remove('on'); mic.classList.add('idle');
      var m = missing();
      sub.innerHTML = m.length ? 'Còn thiếu <em>' + m.join(', ') + '</em>.' : '<em>Đủ rồi!</em> Sai thì chạm ô để sửa.';
    }

    /* ---- nghe ---- */
    var P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.SpeechRecognition, SR = window.SpeechRecognition || window.webkitSpeechRecognition, stopFn = null, heard = '';
    var ty = root.querySelector('.kvb-ty'), tin = ty.querySelector('input'), tt = 0;
    function listening() { return mic.classList.contains('on'); }
    function onText(t) { heard = t; sub.innerHTML = '“' + String(t).replace(/</g, '&lt;') + '”'; apply(parse(t)); }
    function idle() { mic.classList.remove('on'); mic.classList.add('idle'); }
    /* Đường dự phòng: ô gõ. Bàn phím điện thoại có micro riêng, người chơi bấm vào đó đọc cũng được. */
    function typed(why) {
      idle(); stopFn = null; ty.classList.add('show');
      sub.innerHTML = why + '<br>Gõ hoặc bấm micro.';
      setTimeout(function () { try { tin.focus(); } catch (e) {} }, 60);
    }
    tin.addEventListener('input', function () {
      clearTimeout(tt);
      tt = setTimeout(function () { var v = tin.value.trim(); if (!v) return; heard = v; apply(parse(v)); var m = missing(); sub.innerHTML = m.length ? 'Còn thiếu <em>' + m.join(', ') + '</em>. Bạn nói tiếp hoặc chạm ô để chọn tay.' : '<em>Đủ rồi!</em> Kiểm tra lại các ô rồi bấm Tiếp tục.'; }, 450);
    });
    function start() {
      heard = ''; sub.innerHTML = 'Đang nghe, bạn cứ nói…'; mic.classList.remove('idle'); mic.classList.add('on'); mic.classList.add('used');
      P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.SpeechRecognition || P;
      if (P && P.start) {
        var go = function () {
          return P.requestPermissions().then(function (r) {
            if (r && r.speechRecognition && r.speechRecognition !== 'granted') { typed('Chưa có quyền micro.'); return; }
            try { P.removeAllListeners(); } catch (e) {}
            stopFn = function () { try { P.stop(); } catch (e) {} };
            P.addListener('partialResults', function (d) { var m = d && d.matches && d.matches[0]; if (m) onText(m); });
            P.addListener('listeningState', function (d) { if (d && d.status === 'stopped') { stopFn = null; finish(); } });
            return P.start({ language: 'vi-VN', maxResults: 1, partialResults: true, popup: false });
          });
        };
        (P.available ? P.available().then(function (a) { if (a && a.available === false) { typed('Máy này chưa có dịch vụ nhận giọng nói.'); return; } return go(); }) : go())
          .catch(function (e) { typed('Micro chưa mở được' + (e && e.message ? ' (' + String(e.message).slice(0, 40) + ')' : '') + '.'); });
        return;
      }
      /* Trong app Android, Web Speech của WebView thường không chạy, nên chỉ thử khi chạy bằng trình duyệt thường. */
      var native = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform();
      if (SR && !native) {
        var rec = new SR(), bad = false; rec.lang = 'vi-VN'; rec.interimResults = true; rec.continuous = false;
        rec.onresult = function (e) { var s = ''; for (var i = 0; i < e.results.length; i++) s += e.results[i][0].transcript; onText(s); };
        rec.onend = function () { stopFn = null; if (!bad) finish(); };
        rec.onerror = function (e) { bad = true; typed('Micro chưa nghe được' + (e && e.error ? ' (' + e.error + ')' : '') + '.'); };
        stopFn = function () { try { rec.stop(); } catch (e) {} };
        try { rec.start(); } catch (e) { typed('Micro chưa mở được.'); }
        return;
      }
      typed(native ? 'Bản app này chưa có thành phần nhận giọng nói.' : 'Trình duyệt này chưa có nhận giọng nói.');
    }
    mic.addEventListener('click', function () { tapSfx(); if (listening()) { if (stopFn) stopFn(); else finish(); } else start(); });
    paint(false);
    return { feed: onText, finish: finish, paint: paint };
  }

  window.KDVoiceBody = { parse: parse, mount: mount };
})();
