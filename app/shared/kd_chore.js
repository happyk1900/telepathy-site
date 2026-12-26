/* Việc nhà buổi tối (Phòng ngủ): chạm vào việc là vào làm ngay, xong một việc hiện bảng điểm gọn, cộng Coin theo từng việc.
   Dùng chung cho thuyluan.html / hoaluan.html / phongluan.html. Chỉ chạy khi địa chỉ có ?c=1..6 (đi từ danh sách việc nhà).
   Việc 1-2: Thủy Luân bài 1-2 · 3-4: Hỏa Luân bài 1-2 · 5-6: Phong Luân bài 1-2. */
(function () {
  'use strict';
  var m = /[?&]c=([1-6])(&|$)/.exec(location.search);
  if (!m) return;
  var N = parseInt(m[1], 10), PAGES = ['thuyluan.html', 'thuyluan.html', 'hoaluan.html', 'hoaluan.html', 'phongluan.html', 'phongluan.html'];
  var KEYS = ['thuy_luan', 'thuy_luan', 'hoa_luan', 'hoa_luan', 'phong_luan', 'phong_luan'];
  var BAI = (N % 2 === 1) ? 1 : 2, KEY = KEYS[N - 1];
  window.__chore = { n: N, bai: BAI, key: KEY };
  /* điểm đúng của lượt này: lấy ngay lúc bài lưu điểm. Số trên màn kết quả bị bộ đếm (kd_train_ui) đưa về 0 rồi đếm lên, đọc ở đó sẽ ra 0 và báo "chưa xong" dù đã đạt. */
  var lastBai = null;
  try { if (window.TrainStore && TrainStore.setBai) { var _sb = TrainStore.setBai; TrainStore.setBai = function (luan, n, score) { try { if (luan === KEY && String(n) === String(BAI)) lastBai = Math.round(score) || 0; } catch (e) {} return _sb.apply(this, arguments); }; } } catch (e) {}
  /* đủ 3 lượt hôm nay: quay về danh sách việc nhà (chống cày Coin) */
  try { if (window.TrainStore && TrainStore.choreTries && TrainStore.choreTries(KEY, BAI) >= TrainStore.choreMax) { try { sessionStorage.setItem('kd_chore_limit', '1'); } catch (e) {} location.replace('tap_luyen.html'); return; } } catch (e) {}
  var PRAISE = ['Đã gọn gàng rồi!', 'Xong một việc, nhẹ cả người!', 'Làm gọn ghê, tiếp nào!', 'Thế là xong, thở nhẹ một cái nhé.'];
  var NAME = ''; try { NAME = decodeURIComponent((/[?&]t=([^&]*)/.exec(location.search) || [])[1] || ''); } catch (e) {}
  function urlOf(i) { return PAGES[i - 1] + '?c=' + i + (i % 2 === 0 ? '&bai=2' : '') + '&t=' + encodeURIComponent(nameOf(i)); }
  function nameOf(i) { try { var L = JSON.parse(sessionStorage.getItem('kd_chore_names') || '[]'); return L[i - 1] || ''; } catch (e) { return ''; } }
  if (!NAME) NAME = nameOf(N);
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* vào làm ngay: ẩn màn "Bắt đầu làm" và tự bắt đầu */
  var st = document.createElement('style');
  st.textContent = '#start-prompt-overlay{display:none!important}.data-score{display:none!important}'   /* việc nhà: không hiện điểm */
    + ''
    + '#kdch{position:absolute;inset:0;z-index:300;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:16px;font-family:inherit;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.55)}'
    + 'body:has(#kdch) .kdt-cmd{display:none!important}'
    /* điểm đã ẩn nên chừa một khoảng trống trên cùng: đồng hồ "Còn m:ss" và lệnh (Dí theo, Bấm, Nhập lại...) dời lên, nằm ngay dưới hàng sinh lực, không nằm giữa khoảng trống */
    + '#kd-tcap{top:calc(max(20px,env(safe-area-inset-top,0px)) + 44px)!important}'
    + '.kdt-cmd{top:calc(env(safe-area-inset-top,0px) + 100px)!important}'
    + '#result-overlay.kdch-on>*:not(#kdch){display:none!important}'   /* bảng cũ có display:grid!important nên display:none thường không ẩn được */
    + '#kdch .h{text-align:center;font-weight:800;letter-spacing:.06em;font-size:20px}#kdch .n{text-align:center;font-size:15px;opacity:.9;margin-top:-6px}'
    + '#kdch .box{background:rgba(30,36,70,.96);border:1.5px solid rgba(255,255,255,.18);border-radius:20px;padding:6px 16px}'
    + '#kdch .r{display:flex;justify-content:space-between;align-items:center;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.12);font-size:15px}#kdch .r:last-child{border:0}'
    + '#kdch .r b{font-size:19px}#kdch .cn{color:#ffd45e;animation:kdchpop .7s cubic-bezier(.2,1.6,.4,1) both}'
    + '#kdch .r>span{white-space:nowrap;flex:none}'
    + '@keyframes kdchpop{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}'
    + '#kdch .stars{text-align:center;color:#ffd45e;font-size:26px;letter-spacing:4px;margin:-2px 0 2px}#kdch .stars small{display:block;color:#fff;font-size:12px;letter-spacing:0;opacity:.85}#kdch .bn{text-align:center;color:#ffd45e;font-size:13px;margin-top:6px}'
    + '#kdch .say{text-align:center;font-size:16px;font-weight:700;padding:4px 8px}'
    + '#kdch .vg{text-align:center;margin:0 0 2px;padding:10px 14px;border-radius:16px;background:linear-gradient(180deg,rgba(255,216,74,.22),rgba(255,216,74,.06));border:1px solid rgba(255,216,74,.55);color:#ffe9a8;font-size:14px;font-weight:700;animation:kdchpop .7s cubic-bezier(.2,1.6,.4,1) both}'
    + '#kdch .vg b{display:block;color:#ffd84a;font-size:17px;margin-top:2px;text-shadow:0 0 10px rgba(255,210,60,.7)}'
    + '#kdch button{border:0;border-radius:999px;padding:15px;font-size:16px;font-weight:800;font-family:inherit;cursor:pointer}'
    + '#kdch .p{background:linear-gradient(#ffe29a,#f2b840);color:#2a1c00}#kdch .s{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.4)!important}'
    /* bảng điểm + nút kẹo (nổi khối, có vệt bóng, gờ dày, vầng sáng) */
    + '#kdch .box{position:relative;padding:12px;border:0;background:linear-gradient(180deg,rgba(92,74,190,.86),rgba(30,22,98,.95));border-radius:26px;box-shadow:0 0 0 1.5px rgba(205,190,255,.75) inset,0 0 0 3px rgba(20,12,70,.55),0 7px 0 #160d52,0 20px 32px rgba(8,4,40,.55)}'
    + '#kdch .box::before{content:"";position:absolute;left:10px;right:10px;top:6px;height:34px;border-radius:20px 20px 60% 60%/20px 20px 100% 100%;background:linear-gradient(180deg,rgba(255,255,255,.26),rgba(255,255,255,0));pointer-events:none}'
    + '#kdch .r{position:relative;height:46px;padding:0 14px;margin-top:8px;border:0;border-radius:15px;background:linear-gradient(180deg,rgba(8,5,40,.7),rgba(20,12,70,.55));box-shadow:inset 0 3px 7px rgba(0,0,0,.55),inset 0 -1px 0 rgba(255,255,255,.18);color:#e4dcff;font-weight:700}#kdch .r:first-child{margin-top:0;height:54px}'
    + '#kdch .r b{color:#fff;text-shadow:0 0 12px rgba(180,150,255,.9)}#kdch .r.rw b{font-size:22px;color:#ffe27a;text-shadow:0 0 14px rgba(255,200,60,.85),0 2px 0 #8a4a00}'
    + '#kdch .stars{font-size:32px;color:#ffd84a;text-shadow:0 3px 0 #a86300,0 0 14px rgba(255,210,60,.8);letter-spacing:6px}#kdch .stars small{text-shadow:0 1px 4px rgba(0,0,0,.6)}'
    + '#kdch button{position:relative;overflow:hidden;min-height:54px;letter-spacing:.01em;transition:transform .08s,box-shadow .08s}'
    + '#kdch button::before{content:"";position:absolute;left:5%;right:5%;top:3px;height:46%;border-radius:999px 999px 60% 60%/999px 999px 100% 100%;background:linear-gradient(180deg,rgba(255,255,255,.85),rgba(255,255,255,.1));pointer-events:none}'
    + '#kdch .p{border:0;color:#5a2800;text-shadow:0 1px 0 rgba(255,255,255,.65);text-shadow:0 1px 0 rgba(255,255,255,.65);background:linear-gradient(180deg,#fff7bf 0%,#ffd940 30%,#ffae12 70%,#ff8a00 100%);box-shadow:0 0 0 2px #fff1a0 inset,0 6px 0 #c4570a,0 7px 0 #7a3000,0 14px 26px rgba(255,160,20,.6)}'
    + '#kdch .p::after{content:"";position:absolute;top:-20%;bottom:-20%;width:24%;left:-40%;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.65),transparent);animation:kdchsw 3.6s ease-in-out infinite;pointer-events:none}@keyframes kdchsw{0%,58%{left:-40%}88%,100%{left:130%}}'
    + '#kdch .s{color:#fff;text-shadow:0 1px 3px rgba(20,10,60,.6);border:0!important;background:linear-gradient(180deg,rgba(255,255,255,.42),rgba(255,255,255,.12) 50%,rgba(255,255,255,.2));box-shadow:0 0 0 1.5px rgba(255,255,255,.7) inset,0 5px 0 rgba(30,15,80,.55),0 12px 20px rgba(10,5,40,.35)}#kdch .s::before{opacity:.45}'
    + '#kdch .p:active{transform:translateY(5px);box-shadow:0 0 0 2px #fff1a0 inset,0 1px 0 #c4570a,0 2px 0 #7a3000,0 4px 8px rgba(255,160,20,.4)}#kdch .s:active{transform:translateY(4px);box-shadow:0 0 0 1.5px rgba(255,255,255,.6) inset,0 1px 0 rgba(30,15,80,.55)}'
    /* nền phía sau để nét, không mờ: chữ nằm trong khung tối như màn Kết quả */
    + '#kdch .h,#kdch .n,#kdch .stars,#kdch .say{align-self:center;max-width:100%;box-sizing:border-box;background:linear-gradient(180deg,rgba(92,74,190,.92),rgba(30,22,98,.96));border-radius:24px;box-shadow:0 0 0 1.5px rgba(205,190,255,.75) inset,0 5px 0 #160d52,0 12px 22px rgba(10,6,40,.45);text-wrap:balance}'
    + '#kdch .h{padding:12px 22px;font-size:18px;margin-bottom:2px}#kdch .n{padding:8px 20px;font-size:17px;opacity:1;margin-top:0}'
    + '#kdch .stars{padding:8px 22px 10px;margin:0}#kdch .stars small{font-size:16px;opacity:1}#kdch .say{padding:10px 20px;font-size:17px}#kdch .bn{font-size:16px}#kdch .r{font-size:16px}'
    /* thanh nút dưới (lùi, tiến, âm thanh, tạm dừng): bỏ lớp mờ nền che phía sau nút */
    + 'html:root:root .game-bottom-bar{background:none!important;border:0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important}'
    + '@media (prefers-reduced-motion:reduce){#kdch .p::after{display:none}}';
  document.head.appendChild(st);
  var t0 = 0;
  function hint() {
    try {
      var tx = (document.getElementById('briefing-target') || {}).textContent || ''; tx = tx.replace(/\s+/g, ' ').trim(); if (!tx) return;
      var h = document.createElement('div'); h.style.cssText = 'position:fixed;left:14px;right:14px;bottom:calc(110px + env(safe-area-inset-bottom,0px));z-index:10002;text-align:center;padding:10px 14px;border-radius:14px;background:rgba(20,14,40,.72);color:#fff;font-size:14px;line-height:1.35;transition:opacity .6s';
      h.textContent = tx; document.body.appendChild(h); setTimeout(function () { h.style.opacity = '0'; }, 4200); setTimeout(function () { h.remove(); }, 4900);
    } catch (e) {}
  }
  function begin() {
    try { if (typeof window.triggerStartGame === 'function') { var f = window.triggerStartGame; window.triggerStartGame = function () { t0 = Date.now(); return f.apply(this, arguments); }; window.triggerStartGame(); } } catch (e) {}
  }
  window.addEventListener('load', function () { setTimeout(begin, 700); });

  function go(u) { try { KDSfx.play('tap'); } catch (e) {} setTimeout(function () { location.href = u; }, 120); }
  /* nút › ở thanh dưới: trong việc nhà thì sang việc kế tiếp (nút gốc chỉ đổi bài trong trang nên điểm không khớp việc trên địa chỉ). Việc 6 không có việc tiếp: ẩn nút. */
  function wireNext() {
    var b = document.getElementById('btn-skip-stage'); if (!b) return;
    if (N >= 6) { b.style.visibility = 'hidden'; b.style.pointerEvents = 'none'; return; }
    b.setAttribute('title', 'Sang việc tiếp theo'); b.setAttribute('aria-label', 'Việc tiếp theo');
    b.onclick = function (e) { try { e.preventDefault(); e.stopPropagation(); } catch (x) {} go(urlOf(N + 1)); };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireNext); else wireNext();
  function show(ov) {
    if (document.getElementById('kdch')) return;
    var sc = 0;
    try { sc = /phongluan/.test(location.pathname) ? (cGame === '1' ? sessionScoreG1 : sessionScoreG2) : Math.round(aScore); } catch (e) {}   /* điểm lần này (số trên màn cũ còn đang đếm lên từ 0) */
    sc = Math.round(sc) || 0; if (lastBai !== null) sc = lastBai; else if (!sc) sc = parseInt((document.getElementById('final-score-display') || {}).textContent, 10) || 0;
    var sec = t0 ? Math.max(1, Math.round((Date.now() - t0) / 1000)) : 0;
    var ok = sc > 0, why = '', r = null, stars = 1;
    /* sao = trung bình các chỉ số của bài (làm tròn xuống), không lấy chỉ số tốt nhất. Hỏa Luân có 2 chỉ số: thiếu hạng phản xạ (chưa đủ chính xác) tính 1 sao. */
    try {
      var pills = ov.querySelectorAll('.rank-pill i'), arr = [];
      for (var k = 0; k < pills.length; k++) arr.push(Math.max(1, (pills[k].textContent.match(/★/g) || []).length));
      var need = KEY === 'hoa_luan' ? 2 : 1; while (arr.length < need) arr.push(1);
      if (arr.length) stars = Math.floor(arr.reduce(function (a, b) { return a + b; }, 0) / arr.length);
    } catch (e) {}
    stars = Math.max(1, Math.min(5, stars));
    /* việc nhà không tính theo điểm: mỗi bài tự khai báo hoàn thành chưa, hạng và chỉ số đo được (window.__choreInfo) */
    var info = null; try { if (window.__choreInfo) info = window.__choreInfo(); } catch (e) { info = null; }
    if (info) { if (typeof info.ok === 'boolean') ok = info.ok; if (info.stars) stars = Math.max(1, Math.min(5, info.stars)); }
    var vayNew = [];   /* mảnh Vảy Rồng vừa sáng lần đầu ở việc này, để chúc mừng ngay tại màn kết quả */
    try {
      if (ok && stars >= 4 && localStorage.getItem('kd_chore4_' + KEY) !== '1') { localStorage.setItem('kd_chore4_' + KEY, '1'); vayNew.push(KEY); }   /* mảnh Hư Không 5/6/7 = Thủy/Hỏa/Phong Luân: 1 việc nhà của Luân đó đạt 4 sao (trang báo cáo đọc cờ này) */
    } catch (e) {}
    var tn = 0;
    if (ok) {
      try { if (window.TrainStore && TrainStore.choreTry) tn = TrainStore.choreTry(KEY, BAI); } catch (e) {}
      try { if (window.KD && KD.earn) { var dk = (window.TrainStore && TrainStore.dayKD) ? TrainStore.dayKD() : undefined; r = KD.earn('chore', KEY + '_' + BAI, true, dk, stars); if (!r && KD.noCoinMsg) why = KD.noCoinMsg() || ''; } } catch (e) {}
    }
    try { if (ok && info && info.list && window.TrainStore) { var mk = 'chore_' + KEY + '_' + BAI + '_m'; TrainStore.set(mk, info.list); TrainStore.set(mk + '_d', TrainStore.day()); } } catch (e) {}
    /* nhật ký: ghi chỉ số đo được theo từng ngày (kdrive_chore_log = {ngày: {luận: {bài: chỉ số}}}), giữ 90 ngày gần nhất */
    try {
      if (ok && info && info.list) {
        var lk = 'kdrive_chore_log', lg = JSON.parse(localStorage.getItem(lk) || '{}'); if (!lg || typeof lg !== 'object' || Array.isArray(lg)) lg = {};
        var dkey = (window.TrainStore && TrainStore.dayKD) ? TrainStore.dayKD() : ''; if (dkey) {
          lg[dkey] = lg[dkey] || {}; lg[dkey][KEY] = lg[dkey][KEY] || {}; lg[dkey][KEY][String(BAI)] = String(info.list);
          var ks = Object.keys(lg).sort(); while (ks.length > 90) delete lg[ks.shift()];
          localStorage.setItem(lk, JSON.stringify(lg));
        }
      }
    } catch (e) {}
    var redB = r ? (r.redBase || 0) : 0, goldB = r ? (r.goldBase || 0) : 0;
    var ico = function (k) { try { return KD.coinIco(k); } catch (e) { return k === 'r' ? ' đỏ' : ' vàng'; } };
    var coinTxt = r ? ('<span style="color:#ff6b6b">+' + redB + '</span>' + ico('r') + (goldB > 0 ? ' <span style="color:#ffd45e">+' + goldB + '</span>' + ico('g') : '')) : '<span style="color:#cbb">' + esc(why || 'Đã nhận mức sao này hôm nay') + '</span>';
    var extras = '';
    if (r && r.extra > 0) extras += '<div class="bn">+' + r.extra + ico('g') + ' thưởng ' + (r.all3 ? 'xong cả 6 việc' : 'nhiệm vụ ngày') + '</div>';
    if (r && r.bonus > 0) extras += '<div class="bn">+' + r.bonus + ico('g') + ' thưởng chuỗi ngày</div>';
    var starTxt = ''; for (var q = 0; q < 5; q++) starTxt += q < stars ? '★' : '☆';
    var vayHTML = '';   /* không báo mảnh Vảy Rồng ở màn kết quả: màn chính sẽ báo (cờ kd_chore3 / kd_chore4_* vẫn ghi ở trên) */
    ov.classList.add('kdch-on');
    for (var i = 0; i < ov.children.length; i++) ov.children[i].style.display = 'none';
    var last = N >= 6, w = document.createElement('div'); w.id = 'kdch';
    w.innerHTML = '<div class="h">' + (ok ? 'ĐÃ HOÀN THÀNH VIỆC ' : 'CHƯA XONG VIỆC ') + N + '/6</div>'
      + (NAME ? '<div class="n">' + esc(NAME) + '</div>' : '')
      + (ok ? vayHTML + '<div class="stars">' + starTxt + '<small>Mức ' + stars + '/5 sao</small></div><div class="box">' + (r ? '<div class="r rw"><span>Thưởng việc này</span><b class="cn">' + coinTxt + '</b></div>' : '')
        + ((info && info.rows) ? info.rows.map(function (q) { return '<div class="r"><span>' + esc(q[0]) + '</span><b>' + esc(q[1]) + '</b></div>'; }).join('') : '')
        + '<div class="r"><span>Thời gian</span><b>' + sec + 's</b></div>' + (tn ? '<div class="r"><span>Lượt hôm nay</span><b>' + tn + '/' + ((window.TrainStore && TrainStore.choreMax) || 3) + '</b></div>' : '') + '</div>' + extras
        + '<div class="say">' + PRAISE[Math.floor(Math.random() * PRAISE.length)] + '</div>'
        : '<div class="say">' + ((info && info.fail) || 'Chưa đủ để tính xong việc này. Thử lại nhé!') + '</div>')
      + (ok ? (last ? '<button class="p" id="kdch-next">Tắt đèn · Đi ngủ</button>' : '<button class="p" id="kdch-next">Làm việc tiếp theo (' + (N + 1) + '/6)</button>')
        : '<button class="p" id="kdch-next">Làm lại việc này</button>')
      + '<button class="s" id="kdch-back">Quay lại góc phòng</button>';
    ov.appendChild(w);
    document.getElementById('kdch-next').onclick = function () {
      if (!ok) { go(location.href); return; }
      if (last) { try { var d = new Date(); localStorage.setItem('kd_bed_closed', d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')); } catch (e) {} go('tram_dieu_phoi.html'); }
      else go(urlOf(N + 1));
    };
    document.getElementById('kdch-back').onclick = function () { go('tap_luyen.html'); };
  }
  function hook() {
    var ov = document.getElementById('result-overlay'); if (!ov) return;
    new MutationObserver(function () {
      if (ov.classList.contains('active')) show(ov); else { var w = document.getElementById('kdch'); if (w) w.remove(); ov.classList.remove('kdch-on'); }
    }).observe(ov, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
