/* ===== NGĂN LƯU TRỮ RIÊNG CHO CHẾ ĐỘ TEST =====
   Khi sessionStorage.kd_ns === 't' (đang test), mọi localStorage.getItem/setItem/removeItem/key/length/clear đều tự gắn tiền tố "T:".
   Dữ liệu thật của người chơi nằm ở khóa không có tiền tố nên KHÔNG BAO GIỜ bị đọc, ghi hay xóa trong lúc test.
   Phải là file nạp đầu tiên ở mọi trang. Thoát app thì sessionStorage mất, lần mở sau tự về dữ liệu thật. ===== */
(function(){try{
  var P=Storage.prototype,LS=window.localStorage,NS='T:';
  var og=P.getItem,os=P.setItem,orm=P.removeItem,ok=P.key,oc=P.clear;
  var lenD=Object.getOwnPropertyDescriptor(P,'length');
  function olen(){return lenD&&lenD.get?lenD.get.call(LS):0}
  window.__kdRaw={get:function(k){return og.call(LS,k)},set:function(k,v){os.call(LS,k,v)},rem:function(k){orm.call(LS,k)},key:function(i){return ok.call(LS,i)},len:olen};
  var on=false;try{on=sessionStorage.getItem('kd_ns')==='t'}catch(e){}
  if(!on)return;
  function tkeys(){var a=[],n=olen(),i,k;for(i=0;i<n;i++){k=ok.call(LS,i);if(k&&k.indexOf(NS)===0)a.push(k.slice(NS.length))}return a}
  P.getItem=function(k){return this===LS?og.call(this,NS+k):og.call(this,k)};
  P.setItem=function(k,v){return this===LS?os.call(this,NS+k,v):os.call(this,k,v)};
  P.removeItem=function(k){return this===LS?orm.call(this,NS+k):orm.call(this,k)};
  P.key=function(i){if(this!==LS)return ok.call(this,i);var a=tkeys();return a[i]===undefined?null:a[i]};
  P.clear=function(){if(this===LS){tkeys().forEach(function(k){orm.call(LS,NS+k)})}else oc.call(this)};
  if(lenD&&lenD.get)Object.defineProperty(P,'length',{configurable:true,get:function(){return this===LS?tkeys().length:lenD.get.call(this)}});
  window.__kdNS=true;
}catch(e){}})();
/* ===== LÀM MỚI HOÀN TOÀN (bản test): lần mở đầu tiên sau bản này xóa sạch dữ liệu cũ (điểm, coin, lịch sử, nhân vật, đăng nhập) như người mới.
   Chỉ chạy MỘT LẦN trên mỗi máy nhờ cờ 'kd_fresh_2611'. Giữ ngôn ngữ đã chọn và cờ 'kd_boss_seed' để tài khoản thử không tự nhận lại 1.000.000 Coin + 99 ngày ảo.
   TRƯỚC KHI PHÁT HÀNH: xóa khối này. ===== */
/* ===== HỘP ĐEN (bản thử): ghi lại 40 sự kiện gần nhất khi dữ liệu bị xóa hoặc quay về bản cũ, để biết vì sao app thỉnh thoảng nhảy về luồng người mới.
   Mỗi dòng: giờ, sự kiện, trang. Xem bằng nút "Nhật ký" ở Trạm điều phối. Thêm một dấu hiệu 'kd_alive' trong cookie: nếu lần mở sau cookie còn mà dữ liệu mất thì hệ thống (không phải app) đã xóa bộ nhớ.
   TRƯỚC KHI PHÁT HÀNH: có thể giữ lại (nhẹ) hoặc xóa cùng nút "Nhật ký". ===== */
(function(){try{var L=localStorage;
  function bb(ev){try{var a=JSON.parse(L.getItem('kd_blackbox')||'[]');var d=new Date();a.push(d.getDate()+'/'+(d.getMonth()+1)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+':'+String(d.getSeconds()).padStart(2,'0')+'  '+ev+'  ['+(location.pathname.split('/').pop()||'index')+']');L.setItem('kd_blackbox',JSON.stringify(a.slice(-40)))}catch(e){}}
  window.kdBB=bb;
  var alive=/(?:^|;\s*)kd_alive=1/.test(document.cookie||''),has=!!L.getItem('kdrive_user_data'),flag=L.getItem('kd_fresh_2611')==='1';
  if(alive&&!has)bb('MẤT DỮ LIỆU: cookie còn nhưng bộ nhớ rỗng (cờ làm mới='+(flag?'còn':'mất')+') => hệ thống hoặc WebView đã xóa, không phải nút trong app');
  if(has)document.cookie='kd_alive=1; max-age=31536000; path=/';
}catch(e){}})();
(function(){try{if(localStorage.getItem('kd_fresh_2611')==='1')return;var lang=localStorage.getItem('kdrive_lang'),box=localStorage.getItem('kd_blackbox');localStorage.clear();try{sessionStorage.clear()}catch(e){}if(lang)localStorage.setItem('kdrive_lang',lang);if(box)localStorage.setItem('kd_blackbox',box);localStorage.setItem('kd_boss_seed','1');localStorage.setItem('kd_fresh_2611','1');window.kdBB&&kdBB('XÓA SẠCH do cờ kd_fresh_2611 thiếu (kd_lang.js)')}catch(e){}})();
/* ===== kd_lang.js: ĐỔI NGÔN NGỮ (VI / EN) CHO TOÀN APP =====
   Người dùng chọn VI/EN ở trang đăng nhập; lựa chọn lưu ở localStorage 'kdrive_lang' và áp dụng cho mọi trang.
   Cách hoạt động: khi là 'en', nạp assets/i18n/en.js (từ điển Việt -> Anh) rồi dịch chữ trên màn hình (cả chữ do JS tạo ra sau này).
   Thêm/sửa câu dịch: sửa assets/i18n/en.js. Câu chưa có trong từ điển vẫn hiện tiếng Việt.
   Chữ không muốn dịch: đặt class "notranslate" hoặc thuộc tính data-notr. */
(function () {
  'use strict';
  if (window.KDLang) return;
  var lang = 'vi'; try { lang = localStorage.getItem('kdrive_lang') === 'en' ? 'en' : 'vi'; } catch (e) {}
  var sc = document.currentScript, base = sc && sc.src ? sc.src.replace(/shared\/kd_lang\.js.*$/, '') : '';
  var api = window.KDLang = {
    lang: function () { return lang; },
    set: function (l) { try { localStorage.setItem('kdrive_lang', l === 'en' ? 'en' : 'vi'); } catch (e) {} },
    /* dịch một chuỗi lúc chạy (dùng cho chữ vẽ trên canvas...) */
    t: function (s) { return lang === 'en' ? tr(String(s)) : s; },
    _tr: function (s) { return tr(String(s)); }
  };
  if (lang !== 'en') return;
  try { document.documentElement.lang = 'en'; } catch (e) {}
  if (!window.KD_EN) { try { document.write('<script src="' + base + 'assets/i18n/en.js"><\/script><script src="' + base + 'assets/i18n/en2.js"><\/script>'); } catch (e) {} }   /* en2.js: bản bổ sung (câu thiếu + mẫu câu có số), gộp vào KD_EN */

  var VN = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;
  var D = null, RX = null, cache = {};
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function prep() {
    if (D) return true; if (!window.KD_EN) return false; D = window.KD_EN;
    var ks = Object.keys(D).filter(function (k) { return k.length >= 5 && /\s|:|…|\.|^[,;()]/.test(k); }).sort(function (a, b) { return b.length - a.length; });
    /* ranh giới từ chỉ áp khi đầu/cuối cụm là chữ hoặc số (cụm bắt đầu bằng dấu câu như ", phí" vẫn khớp được sau một con số) */
    try { RX = new RegExp(ks.map(function (k) { return (/^[\p{L}\p{N}]/u.test(k) ? '(?<![\\p{L}\\p{N}])' : '') + esc(k) + (/[\p{L}\p{N}]$/u.test(k) ? '(?![\\p{L}])' : ''); }).join('|'), 'gu'); } catch (e) { RX = null; }
    return true;
  }
  var W = { 'Cấp': 'Level', 'cấp': 'level', 'Môn': 'Subject', 'ngày': 'days', 'giờ': 'hours', 'bước': 'steps', 'điểm': 'points', 'lần': 'times', 'Bạn': 'You', 'bạn': 'you', 'Còn': 'Only', 'Cần': 'Needs', 'Đã': 'Done', 'trên': 'of', 'chế độ': 'mode', 'Môn': 'Subject', 'phút': 'min', 'giây': 'sec' };
  var WRX = new RegExp('(?<![\\p{L}])(?:' + Object.keys(W).join('|') + ')(?![\\p{L}])', 'gu');
  function tr(s) {
    if (!prep()) return s;
    var m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2];
    if (!core) return s;
    if (cache[core] !== undefined) return m[1] + cache[core] + m[3];
    var out = D[core];
    /* mẫu câu có số/tên động: window.KD_EN_PAT = [[regex, 'thay thế $1'], ...] (xem assets/i18n/en2.js) */
    if (out === undefined && window.KD_EN_PAT) { for (var pi = 0; pi < window.KD_EN_PAT.length; pi++) { var pm = window.KD_EN_PAT[pi]; if (pm[0].test(core)) { out = core.replace(pm[0], pm[1]); break; } } }
    if (out === undefined && VN.test(core) && RX) out = core.replace(RX, function (k) { return D[k] !== undefined ? D[k] : k; });
    /* dọn nốt các từ lẻ còn sót trong câu ghép (window.KD_EN_SUB = [[regex, thay thế], ...], xem assets/i18n/en2.js) */
    if (out !== undefined && window.KD_EN_SUB && VN.test(out)) { for (var si = 0; si < window.KD_EN_SUB.length; si++) out = out.replace(window.KD_EN_SUB[si][0], window.KD_EN_SUB[si][1]); }
    /* chữ ngắn có số (nhãn động) mà vẫn còn tiếng Việt: dịch các từ thông dụng */
    if (out !== undefined && out.length < 40 && /\d/.test(out) && VN.test(out)) out = out.replace(WRX, function (w) { return W[w]; });
    if (out === undefined) out = core;
    if (Object.keys(cache).length < 6000) cache[core] = out;
    return m[1] + out + m[3];
  }
  var ATTR = ['title', 'aria-label', 'placeholder', 'alt', 'data-lbl'];
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, NOSCRIPT: 1 };
  var mine = typeof WeakMap === 'function' ? new WeakMap() : null;
  function skipEl(el) { while (el && el.nodeType === 1) { if (SKIP[el.tagName] || el.hasAttribute('data-notr') || (el.classList && el.classList.contains('notranslate'))) return true; el = el.parentNode; } return false; }
  function doText(n) {
    var v = n.nodeValue; if (!v || !v.trim()) return;
    if (mine && mine.get(n) === v) return;
    if (skipEl(n.parentNode)) return;
    var o = tr(v); if (o !== v) { n.nodeValue = o; if (mine) mine.set(n, o); }
  }
  function doAttrs(el) {
    if (el.nodeType !== 1 || skipEl(el)) return;
    for (var i = 0; i < ATTR.length; i++) { var a = ATTR[i]; if (el.hasAttribute(a)) { var v = el.getAttribute(a), o = tr(v); if (o !== v) el.setAttribute(a, o); } }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (SKIP[root.tagName]) return; doAttrs(root); }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else if (!SKIP[n.tagName]) doAttrs(n); }
  }
  function title() { if (document.title) { var o = tr(document.title); if (o !== document.title) document.title = o; } }
  var pend = [], raf = 0;
  function stillEn() { try { return localStorage.getItem('kdrive_lang') === 'en'; } catch (e) { return true; } }
  function flush() { raf = 0; if (!stillEn()) { pend = []; return; } var l = pend; pend = []; for (var i = 0; i < l.length; i++) { var m = l[i]; if (m.type === 'characterData') doText(m.target); else if (m.type === 'attributes') doAttrs(m.target); else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]); } }
  function start() {
    prep(); walk(document.body || document.documentElement); title();
    try {
      new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) pend.push(ms[i]); if (!raf) raf = requestAnimationFrame(flush); })
        .observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ===== CHẾ ĐỘ TEST (người mới tinh, ngăn lưu trữ riêng, không gọi máy chủ) =====
   Vào: bấm 7 lần vào vùng tiêu đề ở màn đăng nhập, nhập mã. Từ đó localStorage chuyển sang ngăn "T:" (xem đầu file); dữ liệu thật không bị đụng tới, không cần cất hay chép trả.
   Mỗi lần vào là xóa ngăn T: rồi dựng lại từ đầu. Thoát: nút nhỏ "TEST" góc trên trái, hoặc tắt hẳn app. Không có thẻ phiên nên không gọi được máy chủ. ===== */
(function () {
  'use strict';
  if (window.kdTestEnter) return;
  var NS = 'T:';
  function isTest() { try { return window.__kdNS === true && localStorage.getItem('kd_test_mode') === '1'; } catch (e) { return false; } }
  function wipeT() {
    var R = window.__kdRaw; if (!R) return;
    var del = [], n = R.len(), i, k;
    for (i = 0; i < n; i++) { k = R.key(i); if (k && k.indexOf(NS) === 0) del.push(k); }
    del.forEach(function (x) { R.rem(x); });
  }
  window.kdTestEnter = async function () {
    try {
      var R = window.__kdRaw; if (!R) return false;
      var lang = R.get('kdrive_lang');   /* luôn đọc khóa thật, kể cả khi đã ở ngăn T: */
      wipeT();
      if (lang) R.set(NS + 'kdrive_lang', lang);
      R.set(NS + 'kd_boss_seed', '1'); R.set(NS + 'kd_fresh_2611', '1');
      R.set(NS + 'kd_test_mode', '1'); R.set(NS + 'kdrive_guest', '1'); R.set(NS + 'kdrive_session', 'active');
      R.set(NS + 'kdrive_terms_agreed', 'true'); R.set(NS + 'kdrive_logged_in_user', 'TEST'); R.set(NS + 'kdrive_user_email', 'test');
      sessionStorage.setItem('kd_ns', 't');
      return true;
    } catch (e) { return false; }
  };
  window.kdTestExit = async function () {
    try { wipeT(); sessionStorage.removeItem('kd_ns'); } catch (e) {}
    location.href = 'index.html';
  };
  window.kdIsTest = isTest;

  function pill() {
    if (!isTest() || document.getElementById('kd-test-pill')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'kd-test-pill'; b.textContent = 'TEST · Thoát';
    b.style.cssText = 'position:fixed;left:6px;top:calc(env(safe-area-inset-top,0px) + 4px);z-index:2147483000;height:22px;padding:0 9px;border:0;border-radius:11px;background:rgba(220,40,60,.88);color:#fff;font:800 10.5px/22px system-ui,sans-serif;letter-spacing:.3px;opacity:.9;-webkit-tap-highlight-color:transparent';
    b.onclick = function () {
      if (document.getElementById('kd-test-ask')) return;
      var ov = document.createElement('div'); ov.id = 'kd-test-ask';
      ov.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.8);font-family:system-ui,sans-serif';
      ov.innerHTML = '<div style="width:min(100%,320px);background:#140f33;border:1px solid rgba(255,120,140,.5);border-radius:20px;padding:18px 16px 14px;color:#fff;text-align:center"><div style="font-size:16px;font-weight:800">Thoát chế độ test?</div><div style="margin:8px 0 14px;font-size:13px;line-height:1.5;opacity:.85">Dữ liệu thật của bạn sẽ được trả lại.</div><div style="display:flex;gap:8px"><button data-n style="flex:1;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:none;color:#fff;font:700 14px system-ui">Ở lại</button><button data-y style="flex:1;height:42px;border-radius:12px;border:0;background:#e0364b;color:#fff;font:800 14px system-ui">Thoát</button></div></div>';
      ov.querySelector('[data-n]').onclick = function () { ov.remove(); };
      ov.querySelector('[data-y]').onclick = function () { ov.querySelector('[data-y]').disabled = true; window.kdTestExit(); };
      document.body.appendChild(ov);
    };
    document.body.appendChild(b);
  }
  if (isTest()) { if (document.body) pill(); else document.addEventListener('DOMContentLoaded', pill); }
})();
