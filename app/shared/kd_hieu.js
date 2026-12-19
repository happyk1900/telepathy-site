/* ===== kd_hieu.js: BỘ TÍNH TOÁN "PHÂN TÍCH VÀ CẢNH BÁO" (4 ô + các mối nối giữa chúng) =====
   Chạy hoàn toàn trên máy: đọc nhật ký của chính người dùng (KDriveCore.getHistory), không gửi đi đâu.
   4 ô: Thể lực (bước chân, nhịp tim) · Giấc ngủ · Thể trạng (cân nặng, mỡ, nước) · Trí não (điểm 3 bài luận); cộng "nhịp sinh hoạt" chạy ngầm (không có ô riêng).
   Mỗi ô: đếm số NGÀY ĐÃ TRỌN có số liệu của riêng chỉ số đó (không tính hôm nay), cần 7 ngày để "hiểu". Chỉ còn hai trạng thái: mới (new) và đủ (ready); chưa đủ thì chưa nhận xét.
   Hôm nay không vào mức quen và xu hướng. Số bất thường (ngủ trên 14 giờ, bước trên 60.000, nhịp tim dưới 30 hoặc trên 220, cân đổi quá 3 kg trong 1 ngày) bị bỏ trước khi tính.
   "Nối": so hai mảng với nhau (ngủ ↔ điểm trí não, đi nhiều ↔ ngủ đêm sau, ngủ ít ↔ nhịp tim, giờ tập ↔ điểm). Mỗi mối nối phải qua phép thử hoán vị p nhỏ hơn hoặc bằng 0,01
   (dùng KDInsight.stats); mỗi lần hiện tối đa 2 mối nối, p nhỏ nhất trước. Kết quả nặng được nhớ theo dấu lịch sử, chỉ tính lại khi có dữ liệu mới.
   Quy tắc cứng (giống kdrive_insight.js): chỉ nói tương quan ("có vẻ như", "thường đi cùng"), không chẩn đoán, không khuyên ăn uống/thuốc, không khẳng định nguyên nhân.
   Chữ trong file này cần người làm sản phẩm và luật sư duyệt trước khi phát hành.
   API: compute(opt) -> { cells, links, readyCount, total } | logRhythm(kind) | NEED */
(function () {
  'use strict';
  if (window.KDHieu) return;
  var NEED = 7, WIN = 36500, MAX_LINK = 2, P_MAX = 0.01, K_RL = 'kdrive_rhythm_log', K_TL = 'kdrive_train_log';

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function jget(k, d) { try { var v = JSON.parse(ls(k)); return v == null ? d : v; } catch (e) { return d; } }
  function num(x) { x = parseFloat(x); return isFinite(x) && x > 0 ? x : 0; }
  function mean(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
  function median(a) { if (!a.length) return 0; var s = a.slice().sort(function (x, y) { return x - y; }), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function sd(a) { if (a.length < 2) return 0; var m = mean(a); return Math.sqrt(mean(a.map(function (x) { return (x - m) * (x - m); }))); }
  function r1(x) { return String(Math.round(x * 10) / 10).replace('.', ','); }
  function nf(x) { return Math.round(x).toLocaleString('vi-VN'); }
  function dayStart(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function ymd(d) { d = d || (window.kdDayDate?kdDayDate():new Date()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function bucket(h) { return h >= 5 && h < 11 ? 'sáng' : (h >= 11 && h < 17 ? 'chiều' : (h >= 17 && h < 23 ? 'tối' : '')); }

  /* ---------- nhật ký nhịp sinh hoạt (ăn, uống nước, đi ngủ): ghi khi người chơi tích ô trong bong bóng bạn đồng hành ---------- */
  function logRhythm(kind) {
    try {
      if (window.__kdFrozen) return;
      var a = jget(K_RL, []); if (!Array.isArray(a)) a = [];
      a.push({ d: ymd(), h: new Date().getHours() + new Date().getMinutes() / 60, k: kind });
      if (a.length > 600) a = a.slice(-600);
      localStorage.setItem(K_RL, JSON.stringify(a));
    } catch (e) {}
  }

  /* ---------- đọc dữ liệu ---------- */
  function learnFrom() { var v = parseInt(ls('kdrive_learn_from') || '0', 10); return isFinite(v) && v > 0 ? v : 0; }
  function hist() {
    var h = []; try { h = (window.KDriveCore && KDriveCore.getHistory()) || []; } catch (e) { h = []; }
    var lf = learnFrom(), cut = dayStart(Date.now()) - (WIN - 1) * 864e5, td = todayStr();
    return h.filter(function (e) { var t = e && Date.parse(e.date); return e && e.date && e.date !== td && !isNaN(t) && t >= cut && t >= lf; });   /* hôm nay không vào mức quen */
  }
  function todayStr() { return (window.kdDayDate ? kdDayDate() : new Date()).toDateString(); }
  function pv(e, k) {
    if (k === 'hr' && e && e.phys && e.phys.hr && e.phys.hr.est) return 0;   /* nhịp tim ước từ "đã tập xong" không phải số đo thật */
    var v = e && e.phys && e.phys[k] && e.phys[k].val;
    try { if (window.KDriveCore && KDriveCore.okVal) return KDriveCore.okVal(k, v); } catch (x) {}
    return num(v);
  }
  function srcOf(d, k) { var s = d.src && d.src[k]; return s === 'device' ? 'device' : (s ? 'manual' : (d.trust === 'device' ? 'device' : 'manual')); }
  function srcLine(ds, k) { var a = 0, b = 0; ds.forEach(function (d) { if (d[k] > 0) { if (srcOf(d, k) === 'device') a++; else b++; } }); return 'Trong đó ' + a + ' ngày số từ thiết bị, ' + b + ' ngày bạn tự nhập.'; }
  function brainOf(e) { var r = []; var b = (e && e.brain) || {}; ['quick', 'train'].forEach(function (g) { Object.keys(b[g] || {}).forEach(function (k) { var s = num(b[g][k]); if (s > 0) r.push({ k: k, s: s }); }); }); return r; }

  /* mỗi ngày TRỌN một dòng: { date, t (mốc ngày), sleep, steps, hr, weight, fat, water, brain: [..], src, trust } (không có hôm nay) */
  function days() {
    var out = hist().map(function (e) {
      return { date: e.date, t: Date.parse(e.date), sleep: pv(e, 'sleep'), steps: pv(e, 'steps'), hr: pv(e, 'hr'), weight: pv(e, 'weight'), fat: pv(e, 'fat'), water: pv(e, 'water'), brain: brainOf(e), bed: e.t && e.t.bed, src: e.src, trust: e.trust, ex: !!(e.daily && e.daily.st && (e.daily.st.move === 'done' || e.daily.st.hr === 'done')) };
    });
    out.sort(function (a, b) { return a.t - b.t; });
    var pw = 0, pt = 0;   /* cân đổi quá 3 kg trong 1 ngày: coi là nhập nhầm, bỏ số đó */
    out.forEach(function (d) { if (d.weight > 0) { if (pw > 0 && d.t - pt <= 1.5 * 864e5 && Math.abs(d.weight - pw) > 3) d.weight = 0; else { pw = d.weight; pt = d.t; } } });
    return out;
  }
  /* điểm bài luận quy về "so với mức quen của chính bài đó" để khác thang điểm không làm lệch */
  function brainRatios(ds) {
    var per = {}, avg = {};
    ds.forEach(function (d) { d.brain.forEach(function (b) { (per[b.k] = per[b.k] || []).push(b.s); }); });
    Object.keys(per).forEach(function (k) { if (per[k].length >= 3) avg[k] = mean(per[k]); });
    ds.forEach(function (d) { var r = d.brain.filter(function (b) { return avg[b.k]; }).map(function (b) { return b.s / avg[b.k]; }); d.bratio = r.length ? mean(r) : 0; });
  }

  /* hai nhóm: x cao so với x thấp (theo trung vị của x); trả về chênh lệch tương đối của y, hoặc null nếu chưa đủ cặp */
  function split(pairs) {
    if (pairs.length < NEED) return null;
    var m = median(pairs.map(function (p) { return p.x; })), hi = [], lo = [];
    pairs.forEach(function (p) { (p.x >= m ? hi : lo).push(p.y); });
    if (hi.length < 4 || lo.length < 4) return null;
    return { hi: mean(hi), lo: mean(lo), hiA: hi, loA: lo, nh: hi.length, nl: lo.length, n: pairs.length, med: m };
  }

  /* ---------- 5 mảng ---------- */
  var DEF = [
    { id: 'fit', name: 'Thể lực', ic: 'pulse', desc: window.KD_WEB ? 'Nhịp tim & vận động' : 'Bước chân & nhịp tim', of: window.KD_WEB ? 'có nhịp tim hoặc làm xong bài Vận động' : 'có số bước chân, nhịp tim hoặc làm xong bài Vận động', learns: window.KD_WEB ? ['Nhịp tim lần đo quen thuộc của bạn', 'Bạn làm bài Vận động đều đến đâu'] : ['Bạn thường đi bao nhiêu bước mỗi ngày', 'Nhịp tim lần đo quen thuộc của bạn', 'Bạn làm bài Vận động đều đến đâu'], has: function (d) { return d.steps > 0 || d.hr > 0 || d.ex; } },   /* làm xong bài Vận động trong ngày cũng tính là một ngày có số thể lực */
    { id: 'sleep', name: 'Giấc ngủ', ic: 'moon', desc: 'Thời lượng ngủ', of: 'có số giờ ngủ', learns: ['Bạn thường ngủ bao nhiêu giờ', 'Giấc ngủ của bạn đều hay lệch giữa các đêm'], has: function (d) { return d.sleep > 0; } },
    { id: 'body', name: 'Thể trạng', ic: 'scale', desc: 'Cân nặng & tỷ lệ mỡ, nước', of: 'có số cân, mỡ hoặc nước', learns: ['Xu hướng thay đổi cân nặng của bạn', 'Tỷ lệ mỡ so với mục tiêu'], has: function (d) { return d.weight > 0 || d.fat > 0 || d.water > 0; } },
    { id: 'brain', name: 'Trí não', ic: 'brain', desc: 'Phản xạ, trí nhớ & phán đoán', of: 'có điểm bài rèn luyện', learns: ['Điểm 3 bài rèn luyện của bạn đang đi lên hay xuống'], has: function (d) { return d.brain.length > 0; } },
    { id: 'rhythm', name: 'Nhịp sinh hoạt', ic: 'clock', desc: 'Ăn uống, số cốc nước, ra ngoài và giờ tập', of: 'có ghi ăn uống, nước hoặc giờ tập', learns: ['Bạn hay tập vào buổi nào', 'Số cốc nước và số bữa ăn đủ của bạn'], has: null }
  ];

  /* mỗi ngày một dòng ăn uống, nước, ra ngoài, giờ ngủ: lấy từ Nhật ký (kdrive_history .care) cộng thêm ngày hôm nay đang ghi */
  function careHas(c) { return !!c && (Object.keys(c.meals || {}).some(function (k) { return c.meals[k] !== 'none'; }) || (c.cups || c.water) > 0 || c.bed || c.out); }
  function careDays() {
    var r = [];
    hist().forEach(function (e) { if (e.care && careHas(e.care)) r.push({ t: dayStart(Date.parse(e.date)), c: e.care }); });   /* chỉ ngày đã trọn */
    return r;
  }
  function rhythmDays() {
    var cut = dayStart(Date.now()) - (WIN - 1) * 864e5, lf = learnFrom(), set = {}, a = jget(K_RL, []), tl = jget(K_TL, []);
    careDays().forEach(function (x) { set[x.t] = 1; });
    var tdY = ymd(), tdS = todayStr();
    function add(dstr) { if (dstr === tdY || dstr === tdS) return; var p = String(dstr).split('-'); var t = p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]).getTime() : Date.parse(dstr); if (!isNaN(t) && t >= cut && t >= lf) set[dayStart(t)] = 1; }
    (Array.isArray(a) ? a : []).forEach(function (x) { if (x && x.d) add(x.d); });
    (Array.isArray(tl) ? tl : []).forEach(function (x) { if (x && x.d && x.d !== tdS) { var t = Date.parse(x.d); if (!isNaN(t) && t >= cut && t >= lf) set[dayStart(t)] = 1; } });
    return Object.keys(set).length;
  }

  function stateOf(n) { return n >= NEED ? 'ready' : 'new'; }   /* chỉ còn hai trạng thái */

  function fitFind(ds, ready) {
    var f = [], st = ds.map(function (d) { return d.steps; }).filter(function (x) { return x > 0; }), hr = ds.map(function (d) { return d.hr; }).filter(function (x) { return x > 0; });
    if (st.length >= 4) f.push({ t: 'Bạn thường đi khoảng ' + nf(median(st)) + ' bước mỗi ngày.', why: ['Trung vị của ' + st.length + ' ngày trọn có số bước.', srcLine(ds, 'steps')] });
    var last = ds.slice(-7).map(function (d) { return d.steps; }).filter(function (x) { return x > 0; }), prev = ds.slice(0, -7).map(function (d) { return d.steps; }).filter(function (x) { return x > 0; });
    if (ready && last.length >= 4 && prev.length >= 4 && mean(prev) > 0) { var rr = mean(last) / mean(prev); if (rr >= 1.15 || rr <= 0.85) f.push({ t: rr > 1 ? 'Tuần này bạn đi nhiều hơn tuần trước.' : 'Tuần này bạn đi ít hơn tuần trước.', why: ['Trung bình 7 ngày gần nhất là ' + nf(mean(last)) + ' bước, 7 ngày trước đó là ' + nf(mean(prev)) + ' bước.'] }); }
    if (hr.length >= 4) f.push({ t: 'Nhịp tim lần đo của bạn thường quanh ' + Math.round(median(hr)) + ' nhịp/phút.', why: ['Trung vị của ' + hr.length + ' lần đo (nhịp tim ước từ "đã tập xong" không tính). So với chính bạn.', srcLine(ds, 'hr')] });
    var exN = ds.filter(function (d) { return d.ex; }).length;
    if (exN >= 4) f.push({ t: 'Bạn đã làm xong bài Vận động ' + exN + ' ngày gần đây.', why: ['Đếm các ngày trọn có bài Vận động hoàn thành.'] });
    return f;
  }
  function sleepFind(ds, ready) {
    var f = [], s = ds.map(function (d) { return d.sleep; }).filter(function (x) { return x > 0; });
    if (s.length >= 4) {
      f.push({ t: 'Bạn thường ngủ khoảng ' + r1(median(s)) + ' giờ mỗi đêm.', why: ['Trung vị của ' + s.length + ' đêm trọn có số liệu.', srcLine(ds, 'sleep')] });
      if (ready) { var v = sd(s); f.push({ t: v <= 0.8 ? 'Giấc ngủ của bạn khá đều.' : 'Giấc ngủ của bạn lệch nhiều giữa các đêm.', why: ['Độ chênh giữa các đêm khoảng ' + r1(v) + ' giờ (độ lệch chuẩn của ' + s.length + ' đêm).'] }); }
    }
    return f;
  }
  function isTeen() { try { return !!(window.KDriveCore && KDriveCore.isTeen && KDriveCore.isTeen()); } catch (e) { return false; } }
  function bodyFind(ds, tgt) {
    var f = [];
    if (isTeen()) return f;   /* nhóm 13-17: không nhận xét về cân nặng, mỡ, nước */
    var w = ds.filter(function (d) { return d.weight > 0; });
    if (w.length >= 3) { var dw = w[w.length - 1].weight - w[0].weight; f.push({ t: Math.abs(dw) < 0.3 ? 'Cân nặng của bạn đang giữ ổn định.' : 'Cân nặng của bạn ' + (dw > 0 ? 'tăng ' : 'giảm ') + r1(Math.abs(dw)) + ' kg trong ' + w.length + ' lần cân gần đây.', why: ['Từ ' + r1(w[0].weight) + ' kg lên/xuống ' + r1(w[w.length - 1].weight) + ' kg, tính trên các lần cân trong toàn bộ dữ liệu.'] }); }
    if (w.length && tgt && tgt.weight) { var gap = w[w.length - 1].weight - tgt.weight; f.push({ t: Math.abs(gap) < 1 ? 'Cân nặng của bạn đang sát mục tiêu.' : 'Còn cách cân nặng mục tiêu khoảng ' + r1(Math.abs(gap)) + ' kg.', why: ['Lần cân gần nhất ' + r1(w[w.length - 1].weight) + ' kg, mục tiêu ' + r1(tgt.weight) + ' kg.'] }); }
    var ft = ds.filter(function (d) { return d.fat > 0; });
    if (ft.length && tgt && tgt.fat) { var g2 = ft[ft.length - 1].fat - tgt.fat; f.push({ t: 'Mỡ cơ thể lần đo gần nhất ' + r1(ft[ft.length - 1].fat) + '%, ' + (Math.abs(g2) < 1 ? 'sát mục tiêu.' : (g2 > 0 ? 'cao hơn mục tiêu ' + r1(g2) + ' điểm.' : 'thấp hơn mục tiêu ' + r1(-g2) + ' điểm.')), why: ['Mục tiêu tham khảo ' + r1(tgt.fat) + '%, không phải chuẩn y khoa.'] }); }
    return f;
  }
  function brainFind(ds, ready) {
    var f = [], b = ds.filter(function (d) { return d.bratio > 0; });
    if (b.length >= 4) {
      var last = b.slice(-Math.ceil(b.length / 2)), first = b.slice(0, Math.floor(b.length / 2));
      if (ready && first.length >= 3) { var g = (mean(last.map(function (d) { return d.bratio; })) - mean(first.map(function (d) { return d.bratio; }))) / mean(first.map(function (d) { return d.bratio; })); if (Math.abs(g) >= 0.05) f.push({ t: g > 0 ? 'Điểm các bài rèn luyện của bạn đang đi lên.' : 'Điểm các bài rèn luyện của bạn đang chững lại.', why: ['So nửa sau với nửa đầu của ' + b.length + ' ngày có điểm, đã quy về mức quen của từng bài.'] }); }
      var per = {}; ds.forEach(function (d) { d.brain.forEach(function (x) { (per[x.k] = per[x.k] || []).push(x.s); }); });
      var tot = 0;
      Object.keys(per).forEach(function (k) { tot += per[k].length; });
      if (Object.keys(per).length >= 2) f.push({ t: 'Bạn đã làm ' + tot + ' lượt bài rèn luyện trong toàn bộ dữ liệu.', why: ['Đếm các bài Test nhanh và Tập luyện có điểm.'] });
    }
    return f;
  }
  function rhythmFind(ready) {
    var f = [], tl = jget(K_TL, []), rl = jget(K_RL, []), cut = dayStart(Date.now()) - (WIN - 1) * 864e5;
    var tdS = todayStr(), tr = (Array.isArray(tl) ? tl : []).filter(function (x) { var t = x && Date.parse(x.d); return x && x.d !== tdS && !isNaN(t) && t >= cut; });
    if (tr.length >= 4) { var c = {}; tr.forEach(function (x) { var b = bucket(x.h); if (b) c[b] = (c[b] || 0) + 1; }); var top = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; })[0]; if (top) f.push({ t: 'Bạn hay tập vào buổi ' + top + '.', why: [c[top] + ' trên ' + tr.length + ' lượt tập gần đây diễn ra buổi ' + top + '.'] }); }
    var cd = careDays();
    var MN = { sang: 'sáng', trua: 'trưa', toi: 'tối' };
    var mealDays = cd.filter(function (x) { return Object.keys(x.c.meals || {}).some(function (k) { return x.c.meals[k] !== 'none'; }); });
    if (mealDays.length >= 4) {
      var full = mealDays.filter(function (x) { return ['sang', 'trua', 'toi'].every(function (k) { return x.c.meals[k] === 'done'; }); }).length;
      f.push({ t: 'Bạn ăn đủ cả ba bữa trong ' + full + ' trên ' + mealDays.length + ' ngày có ghi.', why: ['Tính từ các ngày bạn trả lời câu hỏi ăn uống trong Nhật ký.'] });
      var sk = {}; mealDays.forEach(function (x) { ['sang', 'trua', 'toi'].forEach(function (k) { if (x.c.meals[k] === 'skip' || x.c.meals[k] === 'later') sk[k] = (sk[k] || 0) + 1; }); });
      var worst = Object.keys(sk).sort(function (p, q) { return sk[q] - sk[p]; })[0];
      if (worst && sk[worst] >= 3) f.push({ t: 'Bữa ' + MN[worst] + ' là bữa bạn hay bỏ hoặc chưa ăn nhất.', why: [sk[worst] + ' trên ' + mealDays.length + ' ngày có ghi.'] });
    }
    var cups = cd.map(function (x) { return x.c.cups || x.c.water || 0; }).filter(function (n) { return n > 0; });
    if (cups.length >= 4) f.push({ t: 'Bạn thường uống khoảng ' + nf(median(cups)) + ' cốc nước mỗi ngày.', why: ['Trung vị số cốc của ' + cups.length + ' ngày bạn ghi.'] });
    var outs = cd.filter(function (x) { return x.c.out && x.c.out.a; });
    if (outs.length >= 4) f.push({ t: 'Bạn ra ngoài ' + outs.filter(function (x) { return x.c.out.a === 'out'; }).length + ' trên ' + outs.length + ' ngày có ghi.', why: ['Tính từ câu hỏi "Bạn có ra ngoài không?" đầu ngày.'] });
    return f;
  }

  /* ---------- các mối nối giữa mảng với nhau (mỗi mối phải qua phép thử hoán vị p <= 0,01) ---------- */
  function permP(a, b) { try { return (window.KDInsight && KDInsight.stats) ? KDInsight.stats.permDiffP(a, b) : 1; } catch (e) { return 1; } }   /* không có bộ kiểm thì không nói */
  var OKW = 'Gợi ý ban đầu, chưa chắc chắn.';
  function links(ds) {
    var L = [], tpl = function (p, id, a, b, ic, text, why) { why.push(OKW); L.push({ _p: p, id: id, a: a, b: b, ic: ic, t: text, why: why }); }, pp;
    /* ngủ <-> điểm trí não (cùng ngày) */
    var s1 = split(ds.filter(function (d) { return d.sleep > 0 && d.bratio > 0; }).map(function (d) { return { x: d.sleep, y: d.bratio }; }));
    if (s1 && s1.lo > 0) { var g = (s1.hi - s1.lo) / s1.lo; if (g >= 0.1 && (pp = permP(s1.hiA, s1.loA)) <= P_MAX) tpl(pp, 'sleep_brain', 'sleep', 'brain', 'moon', 'Trong dữ liệu của bạn, ngày ngủ từ ' + r1(s1.med) + ' giờ trở lên thường đi cùng điểm bài rèn luyện cao hơn khoảng ' + Math.round(g * 100) + '%.', ['Dùng ' + s1.n + ' ngày có cả giấc ngủ và điểm bài luận: ' + s1.nh + ' ngày ngủ dài, ' + s1.nl + ' ngày ngủ ngắn.', 'Chỉ là thống kê.']); }
    /* đi nhiều hôm trước <-> ngủ đêm sau */
    var p2 = []; for (var i = 1; i < ds.length; i++) if (ds[i - 1].steps > 0 && ds[i].sleep > 0 && (ds[i].t - ds[i - 1].t) <= 864e5 * 1.5) p2.push({ x: ds[i - 1].steps, y: ds[i].sleep });
    var s2 = split(p2);
    if (s2) { var d2 = s2.hi - s2.lo; if (Math.abs(d2) >= 0.4 && (pp = permP(s2.hiA, s2.loA)) <= P_MAX) tpl(pp, 'steps_sleep', 'fit', 'sleep', 'feet', 'Trong dữ liệu của bạn, hôm sau những ngày đi nhiều (từ ' + nf(s2.med) + ' bước) có vẻ bạn ngủ ' + (d2 > 0 ? 'dài hơn' : 'ngắn hơn') + ' khoảng ' + r1(Math.abs(d2)) + ' giờ.', ['Dùng ' + s2.n + ' cặp (bước chân hôm trước, giờ ngủ đêm sau).', 'Chỉ là thống kê.']); }
    /* ngủ <-> nhịp tim cùng ngày */
    var s3 = split(ds.filter(function (d) { return d.sleep > 0 && d.hr > 0; }).map(function (d) { return { x: d.sleep, y: d.hr }; }));
    if (s3) { var d3 = s3.lo - s3.hi; if (d3 >= 3 && (pp = permP(s3.hiA, s3.loA)) <= P_MAX) tpl(pp, 'sleep_hr', 'sleep', 'fit', 'pulse', 'Trong dữ liệu của bạn, ngày ngủ ít hơn ' + r1(s3.med) + ' giờ thường đi cùng nhịp tim lần đo cao hơn khoảng ' + Math.round(d3) + ' nhịp/phút.', ['Dùng ' + s3.n + ' ngày có cả giấc ngủ và nhịp tim.', 'Chỉ là thống kê.']); }
    /* giờ tập <-> điểm */
    var tl = jget(K_TL, []), sum = {}, cnt = {}, tdS = todayStr();
    tl = (Array.isArray(tl) ? tl : []).filter(function (t) { return t && t.d !== tdS; });
    tl.forEach(function (t) { if (t && t.k && num(t.s) > 0) { sum[t.k] = (sum[t.k] || 0) + num(t.s); cnt[t.k] = (cnt[t.k] || 0) + 1; } });
    var rows = tl.filter(function (t) { return t && cnt[t.k] >= 3 && bucket(t.h); }).map(function (t) { return { b: bucket(t.h), r: num(t.s) / (sum[t.k] / cnt[t.k]) }; });
    if (rows.length >= NEED) {
      var by = {}; rows.forEach(function (x) { (by[x.b] = by[x.b] || []).push(x.r); });
      var best = null; Object.keys(by).forEach(function (b) { if (by[b].length >= 3) { var m = mean(by[b]); if (!best || m > best.m) best = { b: b, m: m, n: by[b].length }; } });
      var others = rows.filter(function (x) { return best && x.b !== best.b; }).map(function (x) { return x.r; });
      if (best && others.length >= 3) { var g4 = (best.m - mean(others)) / mean(others); if (g4 >= 0.1 && (pp = permP(by[best.b], others)) <= P_MAX) tpl(pp, 'time_brain', 'rhythm', 'brain', 'clock', 'Trong dữ liệu của bạn, có vẻ như bạn đạt điểm cao hơn khoảng ' + Math.round(g4 * 100) + '% khi tập vào buổi ' + best.b + '.', ['Dùng ' + rows.length + ' lượt tập đã ghi giờ: ' + best.n + ' lượt buổi ' + best.b + ', ' + others.length + ' lượt buổi khác.', 'Điểm quy về mức quen của từng bài.']); }
    }
    L.sort(function (a, b) { return a._p - b._p; });
    L = L.slice(0, MAX_LINK); L.forEach(function (x) { delete x._p; });
    return L;
  }

  /* phần nặng (phép thử hoán vị) được nhớ theo dấu lịch sử: chỉ tính lại khi nhật ký, nhật ký tập, nhật ký nhịp sinh hoạt hoặc mốc học đổi */
  function hashStr(t) { t = t || ''; var h = 5381, i; for (i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return h + ':' + t.length; }
  function sigAll() { return hashStr(ls('kdrive_history')) + '|' + hashStr(ls(K_TL)) + '|' + hashStr(ls(K_RL)) + '|' + (ls('kdrive_learn_from') || '') + '|' + todayStr(); }
  var lcache = null, ltimer = 0;
  function linksFor(ds, lazy) {
    var k = sigAll();
    if (lcache && lcache.k === k) return lcache.list;
    if (lazy) {   /* vẽ chip: không chạy phép thử ngay, đợi lúc rảnh */
      if (!ltimer) ltimer = setTimeout(function () { ltimer = 0; try { var d2 = days(); brainRatios(d2); lcache = { k: sigAll(), list: links(d2) }; window.dispatchEvent(new Event('kd-insight-ready')); } catch (e) {} }, 500);
      return lcache ? lcache.list : [];
    }
    lcache = { k: k, list: links(ds) };
    return lcache.list;
  }

  function compute(opt) {
    var lazy = !!(opt && opt.lazy), ds = days(), tgt = null; brainRatios(ds);
    try { tgt = window.KDriveCore && KDriveCore.getTargets(); } catch (e) { tgt = null; }
    var nw = false; try { nw = window.KDriveCore && KDriveCore.getDevices().watch === false; } catch (e) {}
    var cells = DEF.filter(function (D) { return !(D.id === 'body' && isTeen()); }).map(function (D) {
      var n = D.has ? ds.filter(D.has).length : rhythmDays(), state = stateOf(n), ready = state === 'ready', f = [];
      if (ready) {
        if (D.id === 'fit') f = fitFind(ds, ready); else if (D.id === 'sleep') f = sleepFind(ds, ready);
        else if (D.id === 'body') f = bodyFind(ds, tgt); else if (D.id === 'brain') f = brainFind(ds, ready); else f = rhythmFind(ready);
      }
      var dd = D.desc, ll = D.learns, of = D.of;
      if (nw && D.id === 'fit') { dd = window.KD_WEB ? 'Vận động' : 'Bước chân & vận động'; ll = window.KD_WEB ? ['Số phút đi bộ và tập mà bạn tự khai'] : ['Bạn thường đi bao nhiêu bước mỗi ngày', 'Số phút đi bộ và tập mà bạn tự khai']; of = window.KD_WEB ? 'làm xong bài Vận động' : 'có số bước chân hoặc làm xong bài Vận động'; }
      return { id: D.id, name: D.name, ic: D.ic, desc: dd, learns: ll, of: of, days: Math.min(n, NEED), rawDays: n, need: NEED, state: state, ready: ready, finds: f, links: [] };
    });
    var all = ds.length ? linksFor(ds, lazy) : [], by = {}; cells.forEach(function (c) { by[c.id] = c; });
    var okc = function (id) { return id === 'rhythm' || (by[id] && by[id].ready); };   /* 'nhịp sinh hoạt' chạy ngầm, không có ô riêng */
    all.forEach(function (l) { if (okc(l.a) && okc(l.b)) { if (by[l.a]) by[l.a].links.push(l); if (l.b !== l.a && by[l.b]) by[l.b].links.push(l); } });
    return { cells: cells, links: all, readyCount: cells.filter(function (c) { return c.ready; }).length, total: cells.length };
  }

  window.KDHieu = { compute: compute, logRhythm: logRhythm, NEED: NEED };
})();
