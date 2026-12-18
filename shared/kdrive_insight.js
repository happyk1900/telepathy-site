/* ===== kdrive_insight.js: PHÂN TÍCH VÀ CẢNH BÁO (học trên máy, từ chính dữ liệu của người dùng) =====
   - "Mức quen của bạn": trung vị của các ngày ĐÃ TRỌN (không tính hôm nay) cho giấc ngủ, bước chân, nhịp tim; cần đủ 7 ngày có số cho từng chỉ số.
   - Hôm nay chỉ dùng để SO với mức quen của CHÍNH người đó, không so với người khác và không so với chuẩn y khoa.
   - Thói quen: chỉ nói khi phép thử hoán vị cho p nhỏ hơn hoặc bằng 0,01; mỗi lần hiện tối đa 2 nhận xét thói quen (p nhỏ nhất trước).
   - Mỗi nhận xét đều có phần "Mình dựa vào đâu" (số liệu và số ngày dùng để nói).
   - Chưa đủ 7 ngày thì chỉ báo tiến độ, KHÔNG đưa nhận xét. Chỉ còn hai trạng thái: mới (new) và đủ (ready). Số ngày lấy từ KDriveCore.learnDays (một cách đếm duy nhất).
   - Số bất thường (ngủ trên 14 giờ, bước trên 60.000, nhịp tim dưới 30 hoặc trên 220) bị bỏ trước khi tính.
   Quy tắc cứng: chỉ nói tương quan ("có vẻ như", "thường đi cùng"), không chẩn đoán, không khuyên ăn uống, không khẳng định nguyên nhân.
   Mọi tính toán chạy trên máy, không gửi dữ liệu đi đâu. Kết quả nặng (phép thử hoán vị) được nhớ theo dấu của lịch sử, chỉ tính lại khi có dữ liệu mới. Chữ trong file này cần luật sư và người làm sản phẩm duyệt trước khi phát hành. */
(function () {
  'use strict';
  if (window.KDInsight) return;
  var NEED_DAYS = 7, WIN = 14, MIN_N = 7, P_MAX = 0.01, MAX_PAT = 2, TL_KEY = 'kdrive_train_log', NL_KEY = 'kdrive_nudge_log';

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function jget(k, d) { try { var v = JSON.parse(ls(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { if (window.__kdFrozen) return; localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function num(x) { x = parseFloat(x); return isFinite(x) && x > 0 ? x : 0; }
  function median(a) { if (!a.length) return 0; var s = a.slice().sort(function (x, y) { return x - y; }), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function mean(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function today() { return (window.kdDayDate?kdDayDate():new Date()).toDateString(); }

  function history() {
    var h = []; try { h = (window.KDriveCore && KDriveCore.getHistory()) || []; } catch (e) { h = []; }
    var lf = 0; try { lf = parseInt(ls('kdrive_learn_from') || '0', 10) || 0; } catch (e) {}   /* "Xóa những gì AI đã học": chỉ học từ số liệu sau mốc này */
    var td = today();   /* hôm nay không vào mức quen và xu hướng */
    return h.filter(function (e) { var t = Date.parse(e && e.date); return e && e.date && e.date !== td && (!lf || (!isNaN(t) && t >= lf)); });
  }
  function clean(k, v) { try { if (window.KDriveCore && KDriveCore.okVal) return KDriveCore.okVal(k, v); } catch (e) {} return num(v); }
  /* độ hiểu là sự đều đặn: chỉ tính các ngày trong 14 ngày gần nhất; nghỉ lâu thì ngày cũ rơi ra */
  function windowed(h) {
    var d = new Date(); d.setHours(0, 0, 0, 0); var cut = d.getTime() - (WIN - 1) * 864e5;
    return h.filter(function (e) { var t = Date.parse(e.date); return !isNaN(t) && t >= cut; });
  }
  function val(e, k) { if (k === 'hr' && e && e.phys && e.phys.hr && e.phys.hr.est) return 0; return clean(k, e && e.phys && e.phys[k] && e.phys[k].val); }
  function srcOf(e, k) { var s = e && e.src && e.src[k]; return s === 'device' ? 'device' : (s ? 'manual' : (e && e.trust === 'device' ? 'device' : 'manual')); }
  function srcLine(h, k) { var d = 0, m = 0; h.forEach(function (e) { if (val(e, k) > 0) { if (srcOf(e, k) === 'device') d++; else m++; } }); return 'Trong đó ' + d + ' ngày số từ thiết bị, ' + m + ' ngày bạn tự nhập.'; }

  /* ---- mức bình thường của riêng người dùng ---- */
  function baseline(h, minN) {
    var last = h, out = {};   /* toàn bộ lịch sử (tối thiểu MIN_N ngày), không chỉ 14 ngày gần nhất */ minN = minN || MIN_N;
    [['sleep', 'giờ'], ['steps', 'bước'], ['hr', 'bpm']].forEach(function (m) {
      var a = last.map(function (e) { return val(e, m[0]); }).filter(function (x) { return x > 0; });
      if (a.length >= minN) out[m[0]] = { med: median(a), n: a.length, unit: m[1], src: srcLine(last, m[0]) };
    });
    return out;
  }

  /* ---- điểm bài luận mỗi ngày, quy về "so với mức quen của chính bài đó" để khác thang điểm không làm lệch ---- */
  function dayBrain(h) {
    var perKey = {}, days = [];
    h.forEach(function (e) {
      var b = e.brain || {}, all = {};
      ['quick', 'train'].forEach(function (g) { Object.keys(b[g] || {}).forEach(function (k) { var s = num(b[g][k]); if (s > 0) (all[k] = all[k] || []).push(s); }); });
      days.push({ e: e, all: all });
      Object.keys(all).forEach(function (k) { (perKey[k] = perKey[k] || []).push.apply(perKey[k], all[k]); });
    });
    var avg = {}; Object.keys(perKey).forEach(function (k) { if (perKey[k].length >= 3) avg[k] = mean(perKey[k]); });
    return days.map(function (d) {
      var r = []; Object.keys(d.all).forEach(function (k) { if (avg[k]) d.all[k].forEach(function (s) { r.push(s / avg[k]); }); });
      return { e: d.e, ratio: r.length ? mean(r) : 0 };
    });
  }

  /* ---- kiểm độ chắc: phép thử hoán vị (xáo trộn nhãn nhiều lần xem chênh lệch có thể do ngẫu nhiên không). Hạt giống cố định nên cùng dữ liệu luôn ra cùng kết quả. ---- */
  function rng(seed) { var x = seed >>> 0; return function () { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; }
  function shuffle(a, g) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function permDiffP(a, b) {   /* xác suất ngẫu nhiên cũng ra chênh lệch trung bình lớn như vậy giữa hai nhóm */
    if (a.length < 2 || b.length < 2) return 1;
    var obs = Math.abs(mean(a) - mean(b)), all = a.concat(b), g = rng(7919 + all.length), n = a.length, c = 0, N = 400;
    for (var i = 0; i < N; i++) { shuffle(all, g); if (Math.abs(mean(all.slice(0, n)) - mean(all.slice(n))) >= obs - 1e-12) c++; }
    return (c + 1) / (N + 1);
  }
  function corr(x, y) { var n = x.length, mx = mean(x), my = mean(y), sxy = 0, sxx = 0, syy = 0; for (var i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) * (x[i] - mx); syy += (y[i] - my) * (y[i] - my); } return (sxx > 0 && syy > 0) ? sxy / Math.sqrt(sxx * syy) : 0; }
  function permCorrP(x, y) {
    if (x.length < 8) return 1;
    var obs = Math.abs(corr(x, y)), yy = y.slice(), g = rng(104729 + x.length), c = 0, N = 400;
    for (var i = 0; i < N; i++) { shuffle(yy, g); if (Math.abs(corr(x, yy)) >= obs - 1e-12) c++; }
    return (c + 1) / (N + 1);
  }
  function permWeekdayP(rows) {   /* rows: [{g: thứ, r: tỉ lệ điểm}] ; thống kê = chênh giữa thứ cao nhất và thấp nhất (mỗi thứ ít nhất 3 ngày) */
    var spread = function (gs, rs) { var by = {}; for (var i = 0; i < gs.length; i++) (by[gs[i]] = by[gs[i]] || []).push(rs[i]); var ms = Object.keys(by).filter(function (k) { return by[k].length >= 3; }).map(function (k) { return mean(by[k]); }); return ms.length >= 4 ? Math.max.apply(null, ms) - Math.min.apply(null, ms) : 0; };
    var gs = rows.map(function (x) { return x.g; }), rs = rows.map(function (x) { return x.r; }), obs = spread(gs, rs), g = rng(1299709 + rows.length), c = 0, N = 300;
    for (var i = 0; i < N; i++) { shuffle(rs, g); if (spread(gs, rs) >= obs - 1e-12) c++; }
    return (c + 1) / (N + 1);
  }

  function bucketOf(h) { return h >= 5 && h < 11 ? 'sáng' : (h >= 11 && h < 17 ? 'chiều' : (h >= 17 && h < 23 ? 'tối' : '')); }

  /* ---- thói quen (phần nặng): chỉ tính lại khi lịch sử, nhật ký tập hoặc mốc học đổi; kết quả được nhớ ---- */
  function hashStr(t) { t = t || ''; var h = 5381, i; for (i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return h + ':' + t.length; }
  function sigHist() { return hashStr(ls('kdrive_history')) + '|' + hashStr(ls(TL_KEY)) + '|' + (ls('kdrive_learn_from') || '') + '|' + today(); }
  var pcache = null, ptimer = 0;
  function findPatterns(hAll, base) {
    var list = [], pv, tl;
    /* 2) thói quen: giấc ngủ và điểm bài luận (chỉ khi đủ 7 ngày) */
    if (base.sleep) {
      var pairs = dayBrain(hAll).filter(function (d) { return val(d.e, 'sleep') > 0 && d.ratio > 0; });
      if (pairs.length >= NEED_DAYS) {
        var hi = pairs.filter(function (d) { return val(d.e, 'sleep') >= base.sleep.med; }), lo = pairs.filter(function (d) { return val(d.e, 'sleep') < base.sleep.med; });
        if (hi.length >= 4 && lo.length >= 4) {
          var mh = mean(hi.map(function (d) { return d.ratio; })), ml = mean(lo.map(function (d) { return d.ratio; })), gap = (mh - ml) / ml;
          if (gap >= 0.1 && (pv = permDiffP(hi.map(function (d) { return d.ratio; }), lo.map(function (d) { return d.ratio; }))) <= P_MAX) list.push({ _p: pv, id: 'pat_sleep_brain', kind: 'pattern', short: 'Trong dữ liệu của bạn, ngày ngủ từ ' + r1(base.sleep.med) + ' giờ trở lên thường đi cùng điểm bài luận cao hơn khoảng ' + Math.round(gap * 100) + '%.',
            title: 'Giấc ngủ và điểm bài luận', detail: 'Ngày ngủ từ ' + r1(base.sleep.med) + ' giờ trở lên: điểm cao hơn khoảng ' + Math.round(gap * 100) + '% so với ngày ngủ ít hơn.',
            why: ['Dùng ' + pairs.length + ' ngày có cả giấc ngủ và điểm bài luận.', hi.length + ' ngày ngủ từ ' + r1(base.sleep.med) + ' giờ, ' + lo.length + ' ngày ngủ ít hơn.', 'Chỉ là thống kê.'] });
        }
      }
    }
    /* 2b) thói quen: ăn uống, nước và điểm bài luận (dùng toàn bộ ngày có ghi ăn uống trong Nhật ký) */
    {
      var bd = dayBrain(hAll).filter(function (d) { return d.ratio > 0 && d.e.care; });
      var cupsAll = bd.map(function (d) { return num(d.e.care.cups || d.e.care.water); }).filter(function (x) { return x > 0; });
      if (bd.length >= NEED_DAYS && cupsAll.length >= NEED_DAYS) {
        var cm = median(cupsAll), hiW = bd.filter(function (d) { return num(d.e.care.cups || d.e.care.water) >= cm && cm > 0; }), loW = bd.filter(function (d) { return num(d.e.care.cups || d.e.care.water) < cm; });
        if (hiW.length >= 4 && loW.length >= 4) {
          var mhw = mean(hiW.map(function (d) { return d.ratio; })), mlw = mean(loW.map(function (d) { return d.ratio; })), gw = (mhw - mlw) / mlw;
          if (gw >= 0.1 && (pv = permDiffP(hiW.map(function (d) { return d.ratio; }), loW.map(function (d) { return d.ratio; }))) <= P_MAX) list.push({ _p: pv, id: 'pat_water_brain', kind: 'pattern', short: 'Trong dữ liệu của bạn, ngày uống từ ' + Math.round(cm) + ' cốc nước trở lên thường đi cùng điểm bài luận cao hơn khoảng ' + Math.round(gw * 100) + '%.',
            title: 'Uống nước và điểm bài luận', detail: 'Ngày uống từ ' + Math.round(cm) + ' cốc trở lên: điểm cao hơn khoảng ' + Math.round(gw * 100) + '% so với ngày uống ít hơn.',
            why: ['Dùng ' + bd.length + ' ngày có cả số cốc nước và điểm bài luận trong Nhật ký.', hiW.length + ' ngày từ ' + Math.round(cm) + ' cốc, ' + loW.length + ' ngày ít hơn (' + Math.round(cm) + ' cốc là trung vị của bạn).', 'Điểm được quy về mức quen của từng bài.', 'Chỉ là thống kê.'] });
        }
      }
      var m3 = bd.filter(function (d) { var m = d.e.care.meals || {}; return ['sang', 'trua', 'toi'].some(function (k) { return m[k] && m[k] !== 'none'; }); });
      if (m3.length >= NEED_DAYS) {
        var fullM = m3.filter(function (d) { var m = d.e.care.meals; return ['sang', 'trua', 'toi'].every(function (k) { return m[k] === 'done'; }); }), notM = m3.filter(function (d) { return fullM.indexOf(d) < 0; });
        if (fullM.length >= 4 && notM.length >= 4) {
          var mf = mean(fullM.map(function (d) { return d.ratio; })), mn = mean(notM.map(function (d) { return d.ratio; })), gm = (mf - mn) / mn;
          if (gm >= 0.1 && (pv = permDiffP(fullM.map(function (d) { return d.ratio; }), notM.map(function (d) { return d.ratio; }))) <= P_MAX) list.push({ _p: pv, id: 'pat_meal_brain', kind: 'pattern', short: 'Trong dữ liệu của bạn, ngày ăn đủ ba bữa thường đi cùng điểm bài luận cao hơn khoảng ' + Math.round(gm * 100) + '%.',
            title: 'Ăn đủ bữa và điểm bài luận', detail: 'Ngày ăn đủ ba bữa: điểm cao hơn khoảng ' + Math.round(gm * 100) + '% so với ngày bỏ hoặc chưa ăn.',
            why: ['Dùng ' + m3.length + ' ngày có ghi ăn uống và điểm bài luận trong Nhật ký.', fullM.length + ' ngày ăn đủ ba bữa, ' + notM.length + ' ngày còn lại.', 'Chỉ là thống kê.'] });
        }
      }
    }
    /* 3) thói quen: giờ tập nào điểm cao hơn */
    tl = jget(TL_KEY, []);
    if (tl.length >= NEED_DAYS) {
      var sum = {}, cnt = {}; tl.forEach(function (t) { if (t && t.k && num(t.s) > 0) { sum[t.k] = (sum[t.k] || 0) + num(t.s); cnt[t.k] = (cnt[t.k] || 0) + 1; } });
      var rows = tl.filter(function (t) { return t && cnt[t.k] >= 3 && bucketOf(t.h); }).map(function (t) { return { b: bucketOf(t.h), r: num(t.s) / (sum[t.k] / cnt[t.k]) }; });
      if (rows.length >= NEED_DAYS) {
        var by = {}; rows.forEach(function (x) { (by[x.b] = by[x.b] || []).push(x.r); });
        var best = null; Object.keys(by).forEach(function (b) { if (by[b].length >= 3) { var m = mean(by[b]); if (!best || m > best.m) best = { b: b, m: m, n: by[b].length }; } });
        var others = rows.filter(function (x) { return best && x.b !== best.b; }).map(function (x) { return x.r; });
        if (best && others.length >= 3) {
          var g2 = (best.m - mean(others)) / mean(others);
          if (g2 >= 0.1 && (pv = permDiffP(by[best.b], others)) <= P_MAX) list.push({ _p: pv, id: 'pat_time', kind: 'pattern', short: 'Trong dữ liệu của bạn, có vẻ như bạn đạt điểm cao hơn khi tập vào buổi ' + best.b + ' (cao hơn khoảng ' + Math.round(g2 * 100) + '%).',
            title: 'Giờ tập hợp với bạn', detail: 'Buổi ' + best.b + ': điểm cao hơn khoảng ' + Math.round(g2 * 100) + '% so với các buổi khác.',
            why: ['Dùng ' + rows.length + ' lần tập đã ghi giờ.', best.n + ' lần ở buổi ' + best.b + ', ' + others.length + ' lần ở các buổi khác.', 'Điểm được quy về mức quen của từng bài.', 'Chỉ là thống kê.'] });
        }
      }
    }
    /* 3b) ngày điểm cao và ngày điểm thấp: so 1/3 số ngày điểm cao nhất với 1/3 số ngày điểm thấp nhất, rồi nói chỗ khác nhau rõ nhất trong nhịp sống của bạn.
           Chỉ nói "thường trùng với", không khẳng định nguyên nhân, không chẩn đoán. */
    {
      var dbA = dayBrain(hAll).filter(function (d) { return d.ratio > 0; });
      if (dbA.length >= 12) {
        var cupsOf = function (d) { return num(d.e.care && (d.e.care.cups || d.e.care.water)); };
        var fullOf = function (d) { var m = d.e.care && d.e.care.meals; return (m && ['sang', 'trua', 'toi'].every(function (k) { return m[k] === 'done'; })) ? 1 : 0; };
        var rc = function (x) { return String(r1(x)).replace('.', ','); };
        var facs = [
          { f: function (d) { return val(d.e, 'sleep'); }, ok: function (d) { return val(d.e, 'sleep') > 0; }, txt: function (lo, hi) { return 'ngủ khoảng ' + rc(lo) + ' giờ (ngày điểm cao: ' + rc(hi) + ' giờ)'; }, minGap: 0.5 },
          { f: cupsOf, ok: function (d) { return cupsOf(d) > 0; }, txt: function (lo, hi) { return 'uống khoảng ' + Math.round(lo) + ' cốc nước (ngày điểm cao: ' + Math.round(hi) + ' cốc)'; }, minGap: 1.5 },
          { f: fullOf, ok: function (d) { return !!(d.e.care && d.e.care.meals); }, txt: function (lo, hi) { return 'ăn thiếu bữa (ăn đủ ba bữa ' + Math.round(lo * 100) + '% số ngày, so với ' + Math.round(hi * 100) + '% ở ngày điểm cao)'; }, minGap: 0.3 },
          { f: function (d) { return val(d.e, 'steps'); }, ok: function (d) { return val(d.e, 'steps') > 0; }, txt: function (lo, hi) { return 'đi ít bước hơn (khoảng ' + Math.round(lo).toLocaleString('vi-VN') + ' bước, ngày điểm cao: ' + Math.round(hi).toLocaleString('vi-VN') + ')'; }, minGap: 1500 }
        ], fc = [], k3n = Math.max(3, Math.floor(dbA.length / 3));
        var srtA = dbA.slice().sort(function (a, b) { return b.ratio - a.ratio; }), topA = srtA.slice(0, k3n), botA = srtA.slice(-k3n);
        facs.forEach(function (F) {
          var pts = dbA.filter(F.ok); if (pts.length < 10) return;
          var xs = pts.map(F.f), ys = pts.map(function (d) { return d.ratio; }), r = corr(xs, ys);
          if (r < 0.25) return;   /* chỉ xét chiều "chỉ số cao thì điểm cao"; thiếu thì điểm thấp */
          var pc = permCorrP(xs, ys); if (pc > P_MAX) return;
          var tv = topA.filter(F.ok).map(F.f), bv = botA.filter(F.ok).map(F.f); if (tv.length < 2 || bv.length < 2) return;
          if (mean(tv) - mean(bv) < F.minGap) return;
          fc.push({ w: r, p: pc, t: F.txt(mean(bv), mean(tv)) });
        });
        fc.sort(function (a, b) { return b.w - a.w; }); fc = fc.slice(0, 2);
        if (fc.length) list.push({ _p: Math.max.apply(null, fc.map(function (x) { return x.p; })), id: 'pat_low_days', kind: 'pattern',
          short: 'Trong dữ liệu của bạn, ngày điểm bài luận thấp nhất có vẻ thường đi cùng việc ' + fc.map(function (x) { return x.t; }).join(' và ') + '.',
          title: 'Ngày điểm thấp thường thế nào', detail: 'Ngày điểm thấp nhất có vẻ hay đi cùng việc: ' + fc.map(function (x) { return x.t; }).join('; ') + '.',
          why: ['Dùng ' + dbA.length + ' ngày có điểm bài luận; so ' + k3n + ' ngày điểm cao nhất với ' + k3n + ' ngày điểm thấp nhất.', 'Mỗi điều đã qua kiểm tra độ chắc (p nhỏ hơn hoặc bằng 0,01).', 'Điểm được quy về mức quen của từng bài.', 'Đây chỉ là những điểm thường đi cùng nhau trong dữ liệu của bạn.', 'Chỉ là thống kê.'] });
      }
      /* thứ trong tuần: điểm cao nhất và thấp nhất vào thứ nào */
      if (dbA.length >= 21) {
        var WDN = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'], byW = {};
        dbA.forEach(function (d) { var t = Date.parse(d.e.date); if (!isNaN(t)) { var g = new Date(t).getDay(); (byW[g] = byW[g] || []).push(d.ratio); } });
        var wk = Object.keys(byW).filter(function (g) { return byW[g].length >= 3; }).map(function (g) { return { g: +g, m: mean(byW[g]) }; });
        if (wk.length >= 4) {
          wk.sort(function (a, b) { return b.m - a.m; });
          var wb = wk[0], ww = wk[wk.length - 1], gwd = (wb.m - ww.m) / ww.m;
          if (gwd >= 0.2 && (pv = permWeekdayP(dbA.map(function (d) { var t = Date.parse(d.e.date); return { g: new Date(t).getDay(), r: d.ratio }; }))) <= P_MAX) list.push({ _p: pv, id: 'pat_weekday', kind: 'pattern', short: 'Trong dữ liệu của bạn, điểm bài luận có vẻ cao nhất vào ' + WDN[wb.g].toLowerCase() + ' và thấp nhất vào ' + WDN[ww.g].toLowerCase() + '.',
            title: 'Thứ nào hợp với bạn', detail: WDN[wb.g] + ' cao hơn ' + WDN[ww.g].toLowerCase() + ' khoảng ' + Math.round(gwd * 100) + '%.',
            why: ['Dùng ' + dbA.length + ' ngày có điểm bài luận, mỗi thứ ít nhất 3 ngày.', 'Điểm được quy về mức quen của từng bài.', 'Chỉ là thống kê.'] });
        }
      }
    }
    /* 3c) buổi nào điểm thấp nhất (đi cặp với "giờ tập hợp với bạn") */
    if (tl.length >= NEED_DAYS) {
      var sum2 = {}, cnt2 = {}; tl.forEach(function (t) { if (t && t.k && num(t.s) > 0) { sum2[t.k] = (sum2[t.k] || 0) + num(t.s); cnt2[t.k] = (cnt2[t.k] || 0) + 1; } });
      var rows2 = tl.filter(function (t) { return t && cnt2[t.k] >= 3 && bucketOf(t.h); }).map(function (t) { return { b: bucketOf(t.h), r: num(t.s) / (sum2[t.k] / cnt2[t.k]) }; });
      var by2 = {}; rows2.forEach(function (x) { (by2[x.b] = by2[x.b] || []).push(x.r); });
      var worst = null; Object.keys(by2).forEach(function (b) { if (by2[b].length >= 3) { var m = mean(by2[b]); if (!worst || m < worst.m) worst = { b: b, m: m, n: by2[b].length }; } });
      var oth2 = rows2.filter(function (x) { return worst && x.b !== worst.b; }).map(function (x) { return x.r; });
      if (worst && oth2.length >= 3) {
        var gl = (mean(oth2) - worst.m) / mean(oth2);
        if (gl >= 0.1 && (pv = permDiffP(by2[worst.b], oth2)) <= P_MAX) list.push({ _p: pv, id: 'pat_time_low', kind: 'pattern', short: 'Trong dữ liệu của bạn, điểm có vẻ thấp hơn khoảng ' + Math.round(gl * 100) + '% khi tập vào buổi ' + worst.b + '.',
          title: 'Buổi điểm thấp hơn', detail: 'Buổi ' + worst.b + ': điểm thấp hơn khoảng ' + Math.round(gl * 100) + '% so với các buổi khác.',
          why: ['Dùng ' + rows2.length + ' lần tập đã ghi giờ.', worst.n + ' lần ở buổi ' + worst.b + ', ' + oth2.length + ' lần ở các buổi khác.', 'Điểm được quy về mức quen của từng bài.', 'Chỉ là thống kê.'] });
      }
    }

    /* mỗi nhận xét đã qua p nhỏ hơn hoặc bằng 0,01; giữ tối đa MAX_PAT cái có p nhỏ nhất */
    list.forEach(function (it) { if (it.why) it.why.push('Gợi ý ban đầu, chưa chắc chắn.'); });
    list.sort(function (a, b) { return a._p - b._p; });
    list = list.slice(0, MAX_PAT); list.forEach(function (it) { delete it._p; });
    return list;
  }
  function patternsFor(hAll, base, lazy) {
    var k = sigHist();
    if (pcache && pcache.k === k) return pcache.list;
    if (lazy) {   /* vẽ chip: không chạy phép thử ngay, đợi lúc rảnh */
      if (!ptimer) ptimer = setTimeout(function () {
        ptimer = 0; try { var hh = history(); pcache = { k: sigHist(), list: findPatterns(hh, baseline(hh, MIN_N)) }; window.dispatchEvent(new Event('kd-insight-ready')); } catch (e) {}
      }, 400);
      return pcache ? pcache.list : [];
    }
    pcache = { k: k, list: findPatterns(hAll, base) };
    return pcache.list;
  }

  function compute(opt) {
    var lazy = !!(opt && opt.lazy), hAll = history(), h = hAll, days = 0;
    try { days = (window.KDriveCore && KDriveCore.learnDays) ? KDriveCore.learnDays() : hAll.length; } catch (e) { days = hAll.length; }
    var ready = days >= NEED_DAYS, base = baseline(hAll, MIN_N), list = [];
    var res = { ready: ready, prelim: false, days: days, need: NEED_DAYS, base: base, list: list };
    if (!ready) return res;
    var T = { sl: 1, hi: 1.4, lo: 0.6, hr: 8 };
    var live = (window.KDriveCore && KDriveCore.getLiveMetrics) ? KDriveCore.getLiveMetrics() : {}, hour = new Date().getHours();
    var lsl = clean('sleep', live.sleep), lst = clean('steps', live.steps), lhr = clean('hr', live.hr), msrc = {};
    try { msrc = (window.KDriveCore && KDriveCore.metricSources && KDriveCore.metricSources(live)) || {}; } catch (e) {}
    function tsrc(k) { return 'Số hôm nay ' + (msrc[k] === 'device' ? 'đọc từ thiết bị.' : 'bạn tự nhập.'); }

    /* 1) hôm nay so với mức quen của bạn (mức quen KHÔNG gồm hôm nay) */
    if (base.sleep && lsl > 0) {
      var d = lsl - base.sleep.med;
      if (d <= -T.sl) list.push({ id: 'sleep_low', kind: 'today', short: 'Đêm qua ngủ ít. Làm bài nhẹ thôi.',
        title: 'Giấc ngủ ít hơn mức quen', detail: 'Đêm qua ' + r1(lsl) + ' giờ, mức quen của bạn khoảng ' + r1(base.sleep.med) + ' giờ.',
        why: ['Mức quen là trung vị giấc ngủ của ' + base.sleep.n + ' ngày trọn có số liệu: ' + r1(base.sleep.med) + ' giờ.', base.sleep.src, 'Hôm nay đọc được ' + r1(lsl) + ' giờ, thấp hơn ' + r1(-d) + ' giờ. ' + tsrc('sleep'), 'So với chính bạn.'] });
      else if (d >= T.sl) list.push({ id: 'sleep_high', kind: 'today', short: 'Đêm qua ngủ nhiều. Thử bài khó hơn.',
        title: 'Giấc ngủ nhiều hơn mức quen', detail: 'Đêm qua ' + r1(lsl) + ' giờ, mức quen của bạn khoảng ' + r1(base.sleep.med) + ' giờ.',
        why: ['Mức quen là trung vị giấc ngủ của ' + base.sleep.n + ' ngày trọn có số liệu: ' + r1(base.sleep.med) + ' giờ.', base.sleep.src, 'Hôm nay đọc được ' + r1(lsl) + ' giờ, cao hơn ' + r1(d) + ' giờ. ' + tsrc('sleep'), 'So với chính bạn.'] });
    }
    if (base.steps && lst > 0) {
      var rt = lst / base.steps.med;
      if (rt >= T.hi) list.push({ id: 'steps_high', kind: 'today', short: 'Hôm nay đi nhiều. Nhớ uống nước.',
        title: 'Vận động nhiều hơn mức quen', detail: lst + ' bước, mức quen của bạn khoảng ' + Math.round(base.steps.med) + ' bước.',
        why: ['Mức quen là trung vị bước chân của ' + base.steps.n + ' ngày trọn có số liệu: ' + Math.round(base.steps.med) + ' bước.', base.steps.src, 'Hôm nay đã ' + lst + ' bước, bằng khoảng ' + Math.round(rt * 100) + '% mức quen. ' + tsrc('steps'), 'Đây chỉ là so với chính bạn.'] });
      else if (hour >= 20 && rt <= T.lo) list.push({ id: 'steps_low', kind: 'today', short: 'Hôm nay đi ít. Đi bộ nhẹ một vòng nhé.',
        title: 'Vận động ít hơn mức quen', detail: lst + ' bước, mức quen của bạn khoảng ' + Math.round(base.steps.med) + ' bước.',
        why: ['Mức quen là trung vị bước chân của ' + base.steps.n + ' ngày trọn có số liệu: ' + Math.round(base.steps.med) + ' bước.', base.steps.src, 'Hôm nay mới ' + lst + ' bước, bằng khoảng ' + Math.round(rt * 100) + '% mức quen. ' + tsrc('steps'), 'So sánh sau 20 giờ.'] });
    }
    if (base.hr && lhr > 0 && lhr >= base.hr.med + T.hr) list.push({ id: 'hr_high', kind: 'today', short: 'Nhịp tim hôm nay cao hơn thường lệ.',
      title: 'Nhịp tim cao hơn mức quen', detail: Math.round(lhr) + ' bpm, mức quen của bạn khoảng ' + Math.round(base.hr.med) + ' bpm.',
      why: ['Mức quen là trung vị nhịp tim của ' + base.hr.n + ' ngày trọn có số liệu: ' + Math.round(base.hr.med) + ' bpm.', base.hr.src, 'Lần đo hôm nay ' + Math.round(lhr) + ' bpm, cao hơn ' + Math.round(lhr - base.hr.med) + ' bpm. ' + tsrc('hr'), 'Lo lắng thì hỏi nhân viên y tế.'] });
    list = list.slice(0, MAX_PAT); res.list = list;

    /* 2) thói quen (kiểm bằng phép thử hoán vị, được nhớ theo dấu lịch sử) */
    patternsFor(hAll, base, lazy).forEach(function (it) { list.push(it); });
    list.sort(function (a, b) { return (a.kind === 'today' ? 0 : 1) - (b.kind === 'today' ? 0 : 1); });

    /* 4) "mình đã đọc được gì": luôn có điều để nói, kể cả hôm nay không có gì khác thường */
    var facts = res.facts = [], WD = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
    var hasToday = (lsl > 0 || lst > 0 || lhr > 0) && Object.keys(base).length > 0;
    if (!list.length && hasToday) facts.push({ id: 'f_calm', orb: 'Hôm nay mọi thứ trong mức quen của bạn.', short: 'Hôm nay các chỉ số của bạn đang trong mức quen của ' + days + ' ngày gần nhất.', detail: 'Hôm nay các chỉ số đang trong mức quen của bạn.' });
    facts.push({ id: 'f_days', orb: 'Mình đã đọc ' + days + ' ngày Nhật ký của bạn.', short: 'Mình đã đọc ' + days + ' ngày trong Nhật ký của bạn' + (ready ? ' và biết nhịp sống của bạn rồi.' : ', đang làm quen dần.'), detail: 'Đã đọc ' + days + ' ngày Nhật ký.' });
    function seg(k, a, b) { var x = h.slice(a, b).map(function (e) { return val(e, k); }).filter(function (v) { return v > 0; }); return x; }
    if (base.sleep) {
      facts.push({ id: 'f_sleep', orb: 'Bạn thường ngủ khoảng ' + r1(base.sleep.med) + ' giờ.', short: 'Bạn thường ngủ khoảng ' + r1(base.sleep.med) + ' giờ mỗi đêm (mình tính trên ' + base.sleep.n + ' ngày gần nhất).', detail: 'Giấc ngủ thường: ' + r1(base.sleep.med) + ' giờ.' });
      var s1 = seg('sleep', -7), s0 = seg('sleep', -14, -7);
      if (ready && s1.length >= 4 && s0.length >= 4) { var dd = mean(s1) - mean(s0); if (Math.abs(dd) >= 0.4) facts.push({ id: 'f_sleep_tr', orb: dd > 0 ? 'Tuần này bạn ngủ nhiều hơn tuần trước.' : 'Tuần này bạn ngủ ít hơn tuần trước.', short: 'Tuần này bạn ngủ ' + (dd > 0 ? 'nhiều' : 'ít') + ' hơn tuần trước khoảng ' + r1(Math.abs(dd)) + ' giờ mỗi đêm.', detail: 'Giấc ngủ 7 ngày gần nhất ' + (dd > 0 ? 'nhiều' : 'ít') + ' hơn 7 ngày trước đó ' + r1(Math.abs(dd)) + ' giờ.' }); }
    }
    if (base.steps) {
      facts.push({ id: 'f_steps', orb: 'Bạn thường đi khoảng ' + Math.round(base.steps.med) + ' bước/ngày.', short: 'Mỗi ngày bạn thường đi khoảng ' + Math.round(base.steps.med) + ' bước.', detail: 'Bước chân thường: ' + Math.round(base.steps.med) + ' bước/ngày.' });
      var p1 = seg('steps', -7), p0 = seg('steps', -14, -7);
      if (ready && p1.length >= 4 && p0.length >= 4 && mean(p0) > 0) { var rr = mean(p1) / mean(p0); if (rr >= 1.15 || rr <= 0.85) facts.push({ id: 'f_steps_tr', orb: rr > 1 ? 'Tuần này bạn đi nhiều hơn tuần trước.' : 'Tuần này bạn đi ít hơn tuần trước.', short: 'Tuần này bạn đi ' + (rr > 1 ? 'nhiều' : 'ít') + ' hơn tuần trước khoảng ' + Math.round(Math.abs(rr - 1) * 100) + '%.', detail: 'Bước chân 7 ngày gần nhất ' + (rr > 1 ? 'nhiều' : 'ít') + ' hơn tuần trước ' + Math.round(Math.abs(rr - 1) * 100) + '%.' }); }
      if (ready) {
        var byd = {}, all = []; hAll.slice(-56).forEach(function (e) { var v = val(e, 'steps'); if (v > 0) { var g = new Date(e.date).getDay(); if (!isNaN(g)) { (byd[g] = byd[g] || []).push(v); all.push(v); } } });
        if (all.length >= 14) { var ov = mean(all), bd = null; Object.keys(byd).forEach(function (g) { if (byd[g].length >= 3) { var m = mean(byd[g]); if (!bd || m > bd.m) bd = { g: +g, m: m, n: byd[g].length }; } });
          if (bd && bd.m >= ov * 1.15) facts.push({ id: 'f_weekday', orb: 'Bạn hay đi nhiều nhất vào ' + WD[bd.g] + '.', short: 'Bạn hay đi nhiều nhất vào ' + WD[bd.g] + ' (khoảng ' + Math.round(bd.m) + ' bước, cao hơn ' + Math.round((bd.m / ov - 1) * 100) + '% so với các ngày khác).', detail: WD[bd.g] + ': khoảng ' + Math.round(bd.m) + ' bước (' + bd.n + ' ngày).' }); }
      }
    }
    var ntl = jget(TL_KEY, []); if (Array.isArray(ntl) && ntl.length >= 3) facts.push({ id: 'f_train', orb: 'Mình đã ghi ' + ntl.length + ' lượt tập luyện não của bạn.', short: 'Mình đã ghi lại ' + ntl.length + ' lượt luyện não của bạn để tìm giờ và điều kiện hợp với bạn.', detail: ntl.length + ' lượt luyện não đã ghi.' });
    return res;
  }

  /* ---- ghi nhận để về sau học: giờ tập, nhận xét nào đã hiện / đã được mở xem ---- */
  function logTrain(key, score) {
    if (!(score > 0)) return;
    var a = jget(TL_KEY, []); if (!Array.isArray(a)) a = [];
    a.push({ d: today(), h: new Date().getHours(), k: key, s: score }); if (a.length > 300) a = a.slice(-300);
    jset(TL_KEY, a);
  }
  function logNudge(id, what) {
    var a = jget(NL_KEY, []); if (!Array.isArray(a)) a = [];
    var d = today(), e = null; for (var i = a.length - 1; i >= 0 && a[i].d === d; i--) if (a[i].id === id) { e = a[i]; break; }
    if (!e) { e = { d: d, id: id, shown: 0, opened: 0 }; a.push(e); }
    if (what === 'shown') e.shown = 1; else e[what] = (e[what] || 0) + 1;   /* 'shown' chỉ tính một lần mỗi ngày cho mỗi nhận xét */
    if (a.length > 300) a = a.slice(-300);
    jset(NL_KEY, a);
  }

  window.KDInsight = { compute: compute, logTrain: logTrain, logNudge: logNudge, NEED_DAYS: NEED_DAYS, stats: { permDiffP: permDiffP, permCorrP: permCorrP } };
})();
