/* ===== kd_nhaplieu.js: BẢNG "CHECK-IN HÔM NAY" (tách khỏi Trạm điều phối) =====
   Check-in theo mục, cả ngày: làm xong việc nào thì chạm check-in việc đó; chạm là lưu ngay. Hết lượt lúc 0:00.
   Mục hiện theo thiết bị của người dùng (shared/kd_kichban.js, kdrive_brain.js: checkinPlan):
     - Giấc ngủ:     "Đêm qua bạn ngủ mấy tiếng?" 5 mức. A, B lấy tự động từ đồng hồ; chỉ hỏi khi đồng hồ chưa gửi (từ 5:00 sáng, không có mốc giờ nào khác).
     - Đi bộ:        "Hôm nay bạn đã đi bộ bao lâu?" Chưa đi, 10, 20, 30 phút trở lên. Đạt từ 20 phút. Chỉ C, D (hoặc ngày không đeo đồng hồ).
     - Tập thể dục:  "Chưa tập / Tập nhẹ / Đã tập xong". "Đã tập xong" chính là nhịp tim đạt. Chỉ C, D (hoặc ngày không đeo đồng hồ).
     - Cân nặng:     B, D gõ một số mỗi 7 ngày. A, C: ẩn khi cân đã gửi số hôm nay.
     - Bước chân:    điện thoại tự đồng bộ; nút "Điện thoại không đếm bước?" chỉ là dự phòng.
   Cảm giác trong người KHÔNG ở đây: nằm ở ngăn Bản thân của modal Chăm sóc bạn đồng hành (không bắt buộc, không tính Vô Ngã).
   Số từ thiết bị hôm nay luôn thắng số nhập tay. Mọi số nhập tay được gắn nhãn "Tự nhập" kèm giờ.
   Trạm điều phối gọi KDInput.init({ showModal, closeModal, tap, onSaved }) một lần rồi KDInput.open().
*/
(function () {
  'use strict';
  var H = { showModal: null, closeModal: null, tap: function () {}, onSaved: function () {}, onOpen: function () {}, onEmpty: null };
  var stepsOpen = false, focus = '';   /* focus: mở riêng một mục (sleep, walk, ex, weight, steps) thì chỉ hiện đúng mục đó */

  var HTML =
    '<div class="modal-card">' +
      '<div class="modal-header"><div class="modal-title">Check-in hôm nay</div><button type="button" class="btn-close-x" id="man-x">✕</button></div>' +
      '<p class="quest-note" id="man-left" style="margin:0 0 8px"></p>' +
      '<div class="glass-card" style="padding: 4px 12px; margin-bottom: 10px;">' +
        '<div class="ci-q" id="man-q-sleep"><b>Đêm qua bạn ngủ mấy tiếng?</b><div class="chip-row" data-q="sleep"></div></div>' +
        '<div class="ci-q" id="man-q-walk"><b>Hôm nay bạn đã đi bộ bao lâu?</b><div class="chip-row" data-q="walk"></div></div>' +
        '<div class="ci-q" id="man-q-ex"><b>Hôm nay bạn đã tập thể dục chưa?</b><div class="chip-row" data-q="ex"></div></div>' +
        '<div class="input-row" id="man-weight-row">' +
          '<label class="input-label" for="man-weight">Cân nặng (kg)<span class="input-hint" id="man-weight-hint">Một tuần nhập một lần là đủ</span></label>' +
          '<div class="stepper"><button type="button" id="man-w-minus" aria-label="Giảm 0,1 kg">−</button>' +
          '<input type="number" id="man-weight" class="pastel-input" placeholder="60.0" step="0.1" min="30" max="250" inputmode="decimal">' +
          '<button type="button" id="man-w-plus" aria-label="Tăng 0,1 kg">+</button></div>' +
        '</div>' +
        '<div class="input-row" id="man-steps-row" style="display:none">' +
          '<label class="input-label" for="man-steps">Bước chân hôm nay<span class="input-hint">Chỉ dùng khi điện thoại không đếm bước</span></label>' +
          '<div class="stepper"><input type="number" id="man-steps" class="pastel-input" placeholder="--" step="1" min="0" max="100000" inputmode="numeric"></div>' +
        '</div>' +
      '</div>' +
      '<div class="man-err" id="man-err" role="alert"></div>' +
      '<button type="button" class="btn-primary-pill" id="man-save">Lưu cân nặng / số bước</button>' +
      '<button type="button" class="btn-secondary-pill" id="man-cancel">Xong</button>' +
    '</div>';

  function $(id) { return document.getElementById(id); }
  function K() { return window.KDriveCore; }
  function root() { return $('modal-manual-input'); }

  var OPTS = {
    sleep: function () { return [0, 1, 2, 3, 4, 5].map(function (v) { return [v, K().SLEEP_BANDS[v].l]; }); },
    walk: function () { return [0, 1, 2, 3].map(function (v) { return [v, K().WALK_LABEL[v]]; }); },
    ex: function () { return [0, 1, 2].map(function (v) { return [v, K().EX_LABEL[v]]; }); }
  };
  function fillChips() {
    ['sleep', 'walk', 'ex'].forEach(function (q) {
      var row = root().querySelector('.chip-row[data-q="' + q + '"]');
      if (row) row.innerHTML = OPTS[q]().map(function (o) { return '<button type="button" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('');
    });
  }
  window.addEventListener('kd-level', function () { try { if (root()) { fillChips(); paint(); } } catch (e) {} });
  function build() {
    if (root()) return;
    var d = document.createElement('div');
    d.className = 'pastel-modal'; d.id = 'modal-manual-input'; d.innerHTML = HTML;
    document.body.appendChild(d);
    fillChips();
    d.addEventListener('click', function (e) {
      if (e.target === d) { auto = false; close(); }
      var b = e.target.closest ? e.target.closest('.chip-row button') : null;
      if (b) {
        var q = b.parentElement.dataset.q, res = K().setCheckinItem(q, parseInt(b.dataset.v, 10));
        if (!res.ok) { $('man-err').textContent = 'Lựa chọn không hợp lệ.'; return; }
        $('man-err').textContent = ''; asked[q] = true; H.tap(760); paint(); H.onSaved(res); setTimeout(advance, 250);
      }
    });
    $('man-x').onclick = function () { auto = false; close(); }; $('man-cancel').onclick = function () { auto = false; close(); }; $('man-save').onclick = submit;
    holdStep($('man-w-minus'), -1); holdStep($('man-w-plus'), 1);
  }
  /* chạm = đổi 0,1 kg; giữ ngón tay = chạy nhanh dần (0,1 → 0,5 → 1 kg mỗi nhịp) để không phải chạm hàng chục lần */
  function holdStep(btn, dir) {
    var t0 = 0, iv = 0, to = 0, held = false;
    function stop() { clearTimeout(to); clearInterval(iv); }
    btn.onpointerdown = function () {
      held = false; t0 = Date.now(); stop();
      to = setTimeout(function () { held = true; iv = setInterval(function () { var el = Date.now() - t0; stepWeight(dir * (el > 2600 ? 1 : el > 1400 ? 0.5 : 0.1)); }, 110); }, 450);
    };
    btn.onpointerup = btn.onpointerleave = btn.onpointercancel = stop;
    btn.onclick = function () { if (held) { held = false; return; } stepWeight(dir * 0.1); };
  }
  function paintChips(r, val) { r.querySelectorAll('button').forEach(function (b) { b.classList.toggle('sel', val != null && String(val) === b.dataset.v); }); }
  function paintSteps() { var live = K().getLiveMetrics(), dev = localStorage.getItem('kdrive_src_steps') === 'device' && live.steps > 0; $('man-steps-row').style.display = (!stepsOpen || dev) ? 'none' : ''; }
  function close() { if (H.closeModal) H.closeModal('modal-manual-input'); }
  /* mở tự động thì xong mục này sẽ trượt sang mục thiếu kế tiếp NGAY TRONG hộp đang mở (không đóng rồi mở lại, nên không nháy hộp hướng dẫn phía sau). Hết mục thì mới đóng. */
  function advance() {
    if (!auto) { close(); return; }
    var nx = firstMissing(); if (!nx) { auto = false; close(); if (H.onDone) setTimeout(H.onDone, 350); return; }
    var card = root().querySelector('.modal-card');
    if (card && card.animate) {
      card.animate([{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(-22px)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' }).onfinish = function () {
        open(nx, true); try { card.getAnimations().forEach(function (a) { a.cancel(); }); } catch (e) {}
        card.animate([{ opacity: 0, transform: 'translateX(22px)' }, { opacity: 1, transform: 'translateX(0)' }], { duration: 220, easing: 'ease-out' });
      };
    } else open(nx, true);
  }

  function stepWeight(d) {
    var w = $('man-weight'); if (w.disabled) return;
    var prof = K().getProfile();
    var cur = parseFloat(String(w.value).replace(',', '.'));
    var base = cur || K().getLiveMetrics().weight || (K().getManualWeight(3650) || {}).kg || (prof ? prof.weight : 60);
    /* ô còn trống: chạm đầu tiên chỉ điền số tham chiếu (người đó xác nhận chính số đó), từ chạm thứ hai mới cộng/trừ */
    w.value = Math.max(30, Math.min(250, Math.round((cur ? base + d : base) * 10) / 10)).toFixed(1);
    w.dispatchEvent(new Event('input'));
    H.tap(d > 0 ? 800 : 700);
  }

  /* quyết định mục nào hiện */
  function plan() {
    var live = K().getLiveMetrics(), src = K().getSources(), dvc = K().getDevices(), cp = K().checkinPlan();
    var kind = window.KDScenario ? KDScenario.get() : null, c = window.KDScenario ? KDScenario.caps(kind) : null;
    var weightDev = src.weight === 'device' && live.weight > 0;
    var has = function (k) { return cp.items.some(function (i) { return i.key === k; }); };
    var sleepItem = cp.items.filter(function (i) { return i.key === 'sleep'; })[0];
    return {
      live: live, weightDev: weightDev, cp: cp,
      showSleep: (dvc.watch !== true || sleepMiss()) && !!sleepItem && !sleepItem.auto && (dvc.watch === false || sleepItem.open || K().getCI2().sleepB != null),   /* có đồng hồ: giấc ngủ do máy gửi, không tự nhập */
      showWalk: has('walk') && !cp.items.filter(function (i) { return i.key === 'walk'; })[0].phone, showEx: has('ex'),
      showWeight: dvc.scale === true ? false : (c ? (c.weight === 'weekly' || !weightDev) : true)   /* có cân: cân tự ghi, không tự nhập */
    };
  }

  function paint() {
    var P = plan(), ci = K().getCI2();
    $('man-q-sleep').style.display = focus ? (focus === 'sleep' ? '' : 'none') : (P.showSleep ? '' : 'none');
    $('man-q-walk').style.display = focus ? (focus === 'walk' ? '' : 'none') : (P.showWalk ? '' : 'none');
    $('man-q-ex').style.display = focus ? (focus === 'ex' ? '' : 'none') : (P.showEx ? '' : 'none');
    paintChips(root().querySelector('.chip-row[data-q="sleep"]'), ci.sleepB);
    paintChips(root().querySelector('.chip-row[data-q="walk"]'), ci.walk);
    paintChips(root().querySelector('.chip-row[data-q="ex"]'), ci.ex);
    var n = P.cp.remaining, left = $('man-left');
    left.innerHTML = n > 0 ? '<b>Còn ' + n + ' mục chưa check-in.</b>' : (P.cp.missing > 0 ? 'Chưa tới giờ cho các mục còn lại.' : '<b>Đã check-in đủ.</b>');
  }

  /* mục đầu tiên còn thiếu hôm nay (đã tới giờ, chưa xong, không phải số từ thiết bị) */
  function firstMissing() {
    try {
      var items = K().checkinPlan().items, order = ['sleep', 'weight'];   /* chuỗi tự hỏi chỉ còn giấc ngủ và cân nặng; đi bộ và tập thể dục nằm trong bảng Việc hôm nay, chạm vào mới hỏi */
      /* vừa trả lời trong vòng 20 phút (ví dụ ngay sau khi bấm "Hôm nay không dùng đồng hồ") thì không hỏi lại cùng câu ở lượt tự động kế tiếp */
      var ci = K().getCI2() || {}, fresh = !!ci.at && (Date.now() - Date.parse(ci.at) < 20 * 60000), ans = { sleep: ci.sleepB != null, walk: ci.walk != null, ex: ci.ex != null };
      for (var i = 0; i < order.length; i++) { var it = items.filter(function (x) { return x.key === order[i]; })[0]; if (it && it.open && !it.done && !it.auto && !(auto && asked[order[i]]) && !(auto && fresh && ans[order[i]])) return order[i]; }
    } catch (e) {}
    return '';
  }
  var auto = false, asked = {};   /* mục đã hỏi trong lượt tự động này: trả lời "Chưa đi" hay "10 phút" rồi thì sang mục khác, không hỏi lại */
  function open(only, keepAuto) {
    if (typeof only === 'string' && only) {
      /* chưa tới 5 giờ sáng: mục check-in của hôm nay chưa mở, không cho nhập (đã có số rồi thì vẫn cho sửa) */
      try { var pit = K().checkinPlan().items.filter(function (x) { return x.key === only; })[0]; if (only === 'sleep' && pit && pit.open === false && !pit.done) { try { window.KD && KD.toast && KD.toast('Nhập được sau 5 giờ sáng nhé.'); } catch (e) {} return; } } catch (e) {}
      focus = only; if (!keepAuto) auto = false;
    }
    else { asked = {}; auto = true; var nx = firstMissing(); if (!nx) { auto = false; if (H.onEmpty) H.onEmpty(); return; } focus = nx; }
    build(); fillChips();
    var P = plan(), live = P.live, mw = K().getManualWeight(14);
    var w = $('man-weight'), pw = 0; try { var pf = K().getProfile(); pw = pf && pf.weight > 0 ? +pf.weight : 0; } catch (e) {}
    var refKg = live.weight > 0 ? live.weight : (mw ? mw.kg : pw);
    $('man-weight-row').style.display = P.showWeight ? '' : 'none';
    w.value = P.weightDev ? live.weight : '';          // không điền sẵn: chỉ lưu khi chính bạn nhập, tránh bấm Lưu nhầm thành số tự nhập
    w.placeholder = refKg ? refKg.toFixed(1) : '60.0';
    w.disabled = P.weightDev; $('man-w-minus').disabled = P.weightDev; $('man-w-plus').disabled = P.weightDev;
    $('man-weight-hint').textContent = P.weightDev ? 'Hôm nay đang lấy từ cân của bạn'
      : (refKg ? 'Gần nhất ' + refKg.toFixed(1) + ' kg. Chạm + để dùng số này' : 'Một tuần nhập một lần là đủ');
    stepsOpen = false; $('man-steps').value = ''; paintSteps();
    $('man-err').textContent = ''; paint(); H.onOpen();
    applyFocus();
    H.showModal('modal-manual-input');
  }

  /* mở riêng một mục: ẩn mọi thứ khác, nút Lưu chỉ cho đúng mục đó */
  var TITLES = { sleep: 'Giấc ngủ đêm qua', walk: 'Đi bộ hôm nay', ex: 'Tập thể dục hôm nay', weight: 'Cân nặng', steps: 'Bước chân hôm nay' };
  function applyFocus() {
    var t = root().querySelector('.modal-title'), q = function (id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; };
    var save = $('man-save'), note = $('man-note');
    if (!focus) { t.textContent = 'Check-in hôm nay'; save.textContent = 'Lưu cân nặng / số bước'; save.style.display = ''; q('man-left', true); q('man-day-switch', true); if (note) note.style.display = ''; return; }
    t.textContent = TITLES[focus] || 'Check-in';
    q('man-left', false); q('man-day-switch', false); q('man-steps-link', false); if (note) note.style.display = 'none';
    q('man-weight-row', focus === 'weight');
    if (focus === 'steps') { $('man-steps-row').style.display = ''; $('man-steps').focus && setTimeout(function () { $('man-steps').focus(); }, 80); } else $('man-steps-row').style.display = 'none';
    if (focus === 'weight') { var w = $('man-weight'); w.disabled = false; $('man-w-minus').disabled = false; $('man-w-plus').disabled = false; }
    save.style.display = (focus === 'weight' || focus === 'steps') ? '' : 'none';
    save.textContent = focus === 'weight' ? 'Lưu cân nặng' : 'Lưu số bước';
  }

  function submit() {
    var P = plan(), err = $('man-err');
    var wv = (focus ? focus !== 'weight' : (!P.showWeight || $('man-weight').disabled)) ? '' : $('man-weight').value;
    var stv = (focus ? focus !== 'steps' : $('man-steps-row').style.display === 'none') ? '' : $('man-steps').value;
    /* ô cân nặng để trống mà đang hiện số gần nhất: bấm Lưu = dùng đúng số đó, khỏi phải chạm + rồi lưu lại */
    if (String(wv).trim() === '' && String(stv).trim() === '' && (focus === 'weight' || (!focus && P.showWeight && !$('man-weight').disabled))) {
      var ph = parseFloat($('man-weight').placeholder); if (ph >= 30 && ph <= 250 && (K().getManualWeight(14) || (K().getLiveMetrics().weight > 0))) wv = ph.toFixed(1);
    }
    if (String(wv).trim() === '' && String(stv).trim() === '') { err.textContent = focus === 'weight' ? 'Hãy nhập cân nặng trước khi lưu.' : (focus === 'steps' ? 'Hãy nhập số bước trước khi lưu.' : 'Nhập cân nặng hoặc số bước trước khi lưu.'); return; }
    var res = K().saveManualInput({ weight: wv, hr: '', steps: stv });
    if (!res.ok) {
      err.textContent = res.error === 'WEIGHT_RANGE' ? 'Cân nặng cần nằm trong khoảng 30 đến 250 kg.'
        : res.error === 'STEPS_RANGE' ? 'Số bước cần nằm trong khoảng 0 đến 100.000.' : 'Chưa lưu được, bạn thử lại nhé.';
      return;
    }
    try { localStorage.setItem('kdrive_ai_connected', 'true'); if (String(wv).trim() !== '') localStorage.setItem('kdrive_wt_list_once', '1'); } catch (e) {}   /* lưu cân nặng ở đâu cũng tính là đã hỏi lần đầu, không hỏi lại mãi */
    if (focus) asked[focus] = true; H.tap(920); paint(); H.onSaved(res); advance();
  }


  /* ===== HỎI NGAY TRONG BẢNG "VIỆC HÔM NAY" (không bật hộp thoại phía trước) =====
     Giấc ngủ: 6 nút chọn. Cân nặng: lần đầu LUÔN hỏi lại một lần trong bảng này (dù đã khai ở hồ sơ), sau đó theo luật tuần như cũ. Đi bộ, tập thể dục không nằm ở đây. */
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var editT = 0;   /* bấm "Nhập lại" ở việc Ghi chỉ số: mở lại các câu đã trả lời để sửa, tối đa 10 phút */
  function ed() { return Date.now() < editT; }
  /* có đồng hồ nhưng lần đọc gần nhất (sau 5 giờ sáng) không thấy giấc ngủ đêm qua, thường vì không đeo đồng hồ khi ngủ: cho nhập tay ngay, không chờ vô ích */
  function sleepMiss() { try { var d = new Date(), ds = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); return K().getDevices().watch === true && ls('kdrive_sleep_miss') === ds; } catch (e) { return false; } }
  function slNeeded(P) { if (K().getDevices().watch === true && !sleepMiss()) return false; var it = P.cp.items.filter(function (i) { return i.key === 'sleep'; })[0]; return !!it && it.open && !it.auto && (ed() || !it.done); }
  function wtNeeded(P) {
    if (!P.showWeight || P.weightDev) return false;
    if (ed()) return true;
    if (K().getManualWeight(6)) return false;   /* cân nặng đã khai (lúc đầu hoặc trong bảng này) trong 7 ngày gần đây: không hỏi lại. Quá 7 ngày mới hỏi lần kế */
    var it = P.cp.items.filter(function (i) { return i.key === 'weight'; })[0];
    return !!(it && it.open && !it.done);
  }
  /* đi bộ (hỏi số phút) chỉ khi điện thoại không đếm bước; tập thể dục cho người không đeo đồng hồ. "Chưa đi / Chưa tập" cũng là một câu trả lời. */
  function wkNeeded(P) { var it = P.cp.items.filter(function (i) { return i.key === 'walk'; })[0]; return !!it && !it.phone && it.open && (ed() || K().getCI2().walk == null); }
  function exNeeded(P, edit) { var it = P.cp.items.filter(function (i) { return i.key === 'ex'; })[0]; return !!it && it.open && ((edit && ed()) || K().getCI2().ex == null); }
  /* điện thoại đếm bước: Đi bộ là việc riêng (máy tự ghi), câu hỏi tập thể dục nằm ở việc Vận động, không lẫn vào Ghi chỉ số */
  function phoneMode(P) { P = P || plan(); return P.cp.items.some(function (i) { return i.key === 'walk' && i.phone; }); }
  function inlinePending(scope) { var P = plan(); if (scope === 'move') return phoneMode(P) && exNeeded(P) ? 1 : 0; var pm = phoneMode(P); return (slNeeded(P) ? 1 : 0) + (wtNeeded(P) ? 1 : 0) + (wkNeeded(P) ? 1 : 0) + (!pm && exNeeded(P, true) ? 1 : 0); }
  /* 4 luồng cho việc "Ghi chỉ số hôm nay": D không thiết bị, B đồng hồ, C cân, A đủ cả hai. wait = đồng hồ chưa gửi giấc ngủ (không có nút tự nhập). */
  function logFlow() {
    var d = K().getDevices(), P = plan(), sl = P.cp.items.filter(function (i) { return i.key === 'sleep'; })[0];
    var watch = d.watch === true, scale = d.scale === true;
    return { k: watch ? (scale ? 'A' : 'B') : (scale ? 'C' : 'D'), watch: watch, scale: scale, waitSleep: watch && !(sl && (sl.auto || sl.done)) && !sleepMiss(), miss: sleepMiss() && !(sl && (sl.auto || sl.done)), ask: inlinePending('log') };
  }
  function chips(q, ci, cur, cols) { return '<div class="kdd-ch' + (cols === 2 ? ' c2' : '') + '">' + OPTS[q]().map(function (o) { return '<button type="button" data-a="ci" data-q="' + q + '" data-v="' + o[0] + '"' + (cur === o[0] ? ' class="sel"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>'; }
  function inlineHtml(scope) {
    var P = plan(), ci = K().getCI2(), h = '', pm = phoneMode(P);
    if (scope === 'move') return pm && exNeeded(P) ? '<div class="kdd-q"><b>Hôm nay bạn đã tập thể dục chưa?</b>' + chips('ex', ci, ci.ex, 3) + '</div>' : '';
    if (slNeeded(P)) {
      h += '<div class="kdd-q"><b>Đêm qua bạn ngủ mấy tiếng?</b><div class="kdd-ch">' + OPTS.sleep().map(function (o) { return '<button type="button" data-a="ci" data-q="sleep" data-v="' + o[0] + '"' + (ci.sleepB === o[0] ? ' class="sel"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div>';
    }
    if (wtNeeded(P)) {
      var mw = K().getManualWeight(3650), pf = null, pw = 0; try { pf = K().getProfile(); pw = pf && pf.weight > 0 ? +pf.weight : 0; } catch (e) {}
      var ref = K().getLiveMetrics().weight > 0 ? K().getLiveMetrics().weight : (mw ? mw.kg : pw);
      h += '<div class="kdd-q"><b>Cân nặng hôm nay (kg)</b><div class="kdd-w"><button type="button" data-a="wm" aria-label="Giảm 0,1 kg">&minus;</button><input type="number" id="kdd-w" step="0.1" min="30" max="250" inputmode="decimal" placeholder="' + (ref ? (+ref).toFixed(1) : '60.0') + '"><button type="button" data-a="wp" aria-label="Tăng 0,1 kg">+</button><button type="button" class="kdd-ws" data-a="ws">Lưu</button></div>' +
        '<small class="kdd-hint">' + (ref ? 'Gần nhất ' + (+ref).toFixed(1) + ' kg. Chạm + để dùng số này.' : 'Nhập cân nặng của bạn hôm nay.') + '</small></div>';
    }
    if (wkNeeded(P)) h += '<div class="kdd-q"><b>Hôm nay bạn đã đi bộ bao lâu?</b>' + chips('walk', ci, ci.walk, 2) + '</div>';
    if (!pm && exNeeded(P, true)) h += '<div class="kdd-q"><b>Hôm nay bạn đã tập thể dục chưa?</b>' + chips('ex', ci, ci.ex, 3) + '</div>';
    if (h && ed()) h += '<button type="button" class="kdd-ws kdd-rd" data-a="relogdone">Xong, giữ các số này</button>';
    return h;
  }
  /* trả về { keep: true } nếu chỉ chỉnh ô nhập (không cần vẽ lại bảng) */
  function inlineAct(a, b, box) {
    var inp = box && box.querySelector('#kdd-w');
    if (a === 'relogdone') { editT = 0; H.tap(900); return {}; }
    if (a === 'ci') {
      var res = K().setCheckinItem(b.getAttribute('data-q'), parseInt(b.getAttribute('data-v'), 10)); H.tap(760);
      try { localStorage.setItem('kdrive_ai_connected', 'true'); } catch (e) {}
      return res && res.ok ? res : null;
    }
    if (a === 'wm' || a === 'wp') {
      if (!inp) return { keep: true };
      var cur = parseFloat(String(inp.value).replace(',', '.')), base = cur || parseFloat(inp.placeholder) || 60, d = a === 'wp' ? 0.1 : -0.1;
      inp.value = Math.max(30, Math.min(250, Math.round((cur ? base + d : base) * 10) / 10)).toFixed(1); H.tap(d > 0 ? 800 : 700);
      return { keep: true };
    }
    if (a === 'ws') {
      var v = inp ? String(inp.value).trim() : ''; if (v === '' && inp) v = inp.placeholder;
      var r = K().saveManualInput({ weight: v, hr: '', steps: '' });
      if (!r.ok) { if (inp) { inp.style.borderColor = '#ff6b6b'; } try { window.KD && KD.toast && KD.toast('Cân nặng cần nằm trong khoảng 30 đến 250 kg.'); } catch (e) {} return { keep: true }; }
      try { localStorage.setItem('kdrive_wt_list_once', '1'); localStorage.setItem('kdrive_ai_connected', 'true'); } catch (e) {}
      H.tap(920); return r;
    }
    return null;
  }

  window.KDInput = {
    inlineHtml: inlineHtml, logFlow: logFlow, relog: function () { editT = Date.now() + 600000; },  inlineAct: inlineAct, inlinePending: inlinePending, sleepMiss: sleepMiss, phoneMode: phoneMode,
    init: function (o) { for (var k in o) H[k] = o[k]; build(); },
    open: open, plan: plan, step: stepWeight
  };
})();
