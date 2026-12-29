/* K-DRIVE: nhạc nền dùng chung cho TẤT CẢ các trang (đăng nhập, trạm điều phối, tập luyện, nhật ký, Test nhanh).

   QUY TẮC PHÁT
   1. Năm bài có lời đi theo khung giờ: 5h-11h morning, 11h-15h noon, 15h-19h sunset, 19h-23h evening_party, 23h-5h midnight_zen.
   2. Mỗi giờ chẵn, bài của khung giờ đó phát ĐÚNG MỘT LẦN (không lặp). Khoảng 20 giây trước giờ chẵn, nhạc đang phát nhỏ dần.
   3. Mở app (hoặc trang) không đúng giờ chẵn: nếu bài có lời của khung giờ này chưa phát trong 45 phút gần nhất thì phát luôn một lần.
      Cùng một bài không phát lại trong vòng 45 phút, nên một giờ chỉ có một lần phát.
   4. Phát xong bài có lời thì chuyển sang DANH SÁCH nhạc, phát NGẪU NHIÊN kiểu xáo bài: phát hết lượt mới xáo lại, không trùng bài liền nhau.
      Ban ngày (5h-23h) dùng danh sách PLAYLIST_DAY. Ban đêm (23h-5h) dùng PLAYLIST_NIGHT (tiếng mưa, ếch, gió... khi anh có);
      chưa có file ban đêm thì tạm dùng danh sách ban ngày. Chưa có file nào thì bài có lời lặp lại, app không bị im.
      Hết bài (hoặc đổi bài) nhạc mờ ra rồi bài kế mờ vào, không ngắt cụt.
   5. ÂM LƯỢNG: một mức duy nhất cho cả app, mặc định 20%, ngày và đêm như nhau, người dùng chỉnh bằng nút loa. Không có hệ số riêng từng trang,
      không tự hạ nhạc khi vào màn chơi hay khi có tiếng xu/chiến thắng.
   6. Chuyển trang vẫn phát tiếp đúng bài, đúng giây đang nghe (nhớ trong sessionStorage).

   THÊM NHẠC VÀO DANH SÁCH: chép file mp3 vào  assets/audio/playlist/  (ban ngày) hoặc  assets/audio/playlist_dem/  (ban đêm),
   rồi thêm tên file vào mảng PLAYLIST_DAY / PLAYLIST_NIGHT ngay dưới đây. Thứ tự trong mảng không quan trọng vì nhạc phát ngẫu nhiên.
   Cách gắn:  <script src="shared/kd_music.js" data-ui="1"></script>
     data-ui="1": tự thêm nút loa nổi (data-pos="bottom": đặt ở góc phải dưới).
     data-intro="K_Drive_Online.mp3": trang đăng nhập, phát bài mở màn đúng MỘT lần (không lặp), không theo giờ.
     Trang đã có sẵn nút loa riêng thì gọi KDMusic.attachButton(nút). */
(function () {
  'use strict';
  /* ===== ĐỒNG HỒ ĐÊM CHUNG (nhạc, bạn đồng hành buồn ngủ, lời chào) =====
     Mặc định tự động: đêm thường bắt đầu 23 giờ; đêm thứ Sáu và thứ Bảy (sang sáng thứ Bảy, Chủ Nhật) bắt đầu 1 giờ sáng.
     Người dùng chọn giờ ngủ (21 giờ đến 10 giờ sáng, kể cả ngủ ban ngày) và giờ thức dậy (4 đến 18 giờ), riêng ngày thường và cuối tuần, lúc nhập thông tin hoặc ở nút cài đặt ngoài Trạm.
     localStorage: kdrive_bedtime, kdrive_bedtime_we, kdrive_wake, kdrive_wake_we. Tự động: đêm kết thúc lúc 5 giờ sáng. Đây chỉ là giờ đổi nhạc và biểu cảm, không phải lời khuyên về giấc ngủ. */
  /* ===== LỊCH CA LÀM VIỆC (KDShift): nguồn giờ chung cho giờ mở việc chính, thẻ Nơi làm việc và Phòng ngủ =====
     MỘT PHOM CHO MỌI NGƯỜI: chốt sổ luôn 24:00; giờ ngủ, giờ dậy do người chơi chọn (KDClock), nhân vật và nhạc đi theo; ca làm chỉ đổi giờ mở việc chính.
       ca ngày 05:00-17:00 (một số việc ra ca 19:00), ca tối 15:00-23:00 (Bán trà sữa, Livestream), ca đêm trong app 19:00-24:00 (Khu chế xuất, Bảo vệ).
     7 ngày đầu chỉ có ca ngày. Ca tối, ca đêm, Kairos, việc thêm mở khi đủ 7 ngày Vô Ngã (KDShift.unlocked).
     Kế hoạch tuần lưu theo ngày: kdrive_shift_plan = { 'yyyy-m-d': 'eve' | 'night' }, ngày không ghi là ca ngày. */
  if (!window.KDShift) (function () {
    var K_CFG = 'kdrive_shift_cfg', K_PLAN = 'kdrive_shift_plan', K_ASK = 'kdrive_shift_asked', K_START = 'kdrive_shift_start';
    var DEF = { day: [300, 900], eve: [900, 1380], night: [1140, 1440] };   /* phút từ 00:00; ca đêm trong app rút thành 19:00 đến 24:00, không vắt qua 0:00 (chốt sổ luôn 24:00) */
    var ALLOW = { tea: 'eve', livestream: 'eve', security: 'eve', driver: 'eve' };   /* bốn việc có ca tối (ca sáng 05:00-15:00, ca tối 15:00-23:00); không có ca đêm */
    function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
    function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function day0(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
    function addD(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
    function ds(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
    function at(D, min) { return new Date(D.getFullYear(), D.getMonth(), D.getDate(), 0, min, 0, 0).getTime(); }
    function okm(v) { return typeof v === 'number' && v >= 0 && v < 1440; }
    /* giờ ra ca của ca ngày theo từng việc (giờ vào luôn 05:00): văn phòng, bất động sản, vận chuyển, công trường 17:00; bảo vệ, khu chế xuất 19:00; trà sữa, livestream 15:00 */
    var DAYEND = { school: 1080, uni: 1020, office: 1020, realestate: 1020, driver: 900, construction: 1020, homemaker: 1020, community: 1020, security: 900, factory: 1020 };
    function curJob() { try { if ((window.KD_LANE === 'part' || sessionStorage.getItem('kd_lane') === 'part') && localStorage.getItem('p2_kdrive_workplace')) return localStorage.getItem('p2_kdrive_workplace'); return localStorage.getItem('kd_job_pending') || localStorage.getItem('kdrive_workplace') || 'office'; } catch (e) { return 'office'; } }
    function cfg() { var o = {}, k; for (k in DEF) o[k] = [DEF[k][0], DEF[k][1]]; var e = DAYEND[curJob()]; if (e) o.day = [300, e]; if (window.KD_LANE === 'part') o.day = [1080, 1380]; return o; }   /* giờ làm khóa cứng theo hệ thống, người chơi không sửa */
    function setCfg(kind, s, e) { return false; if (!DEF[kind] || !okm(s) || !okm(e) || s === e) return false; var c = jget(K_CFG, {}); c[kind] = [s, e]; jset(K_CFG, c); return true; }
    /* ca tối, ca đêm và việc thêm chỉ mở sau 7 ngày Vô Ngã (cộng dồn). Trạm điều phối gắn window.kdShiftUnlocked (cùng cách đếm với Kairos); trang khác đếm trực tiếp sổ Vô Ngã. */
    var ulBusy = false, ulAt = 0, ulVal = false;
    function unlocked() {
      if (ulBusy) return ulVal;   /* chống gọi vòng (đếm Vô Ngã có thể hỏi lại ngày hiện tại) */
      if (Date.now() - ulAt < 3000) return ulVal;
      ulBusy = true;
      try { ulVal = unlockedRaw(); } catch (e) { ulVal = false; }
      ulBusy = false; ulAt = Date.now(); return ulVal;
    }
    function unlockedRaw() {
      try { if (typeof window.kdShiftUnlocked === 'function') return !!window.kdShiftUnlocked(); } catch (e) {}
      try { var a = JSON.parse(localStorage.getItem('kdrive_mushin_log') || '[]'), m = {}, n = 0, i; if (Array.isArray(a)) for (i = 0; i < a.length; i++) if (a[i] && a[i].d && !m[a[i].d]) { m[a[i].d] = 1; n++; } return n >= 7; } catch (e2) { return false; }
    }
    function rawKind(D) { if (window.KD_LANE === 'part' || ALLOW[curJob()] !== 'eve') return 'day'; var k = (jget(K_PLAN, {}) || {})[ds(D)]; return k === 'eve' ? 'eve' : 'day'; }   /* ca tối mở từ ngày 1, chỉ cho việc có ca tối; ca đêm đã bỏ */
    /* Ngày hồi sức: ngày kế sau một ngày ca đêm mà không làm tiếp ca đêm. Không đi làm, ngủ theo giờ thường; vẫn tính Vô Ngã (chỉ cần nhập chỉ số và thể chất). */
    function recovery(D) { return false; }   /* bỏ ngày hồi sức: ca đêm không còn vắt qua 0:00 */
    function kindOn(D) { var k = rawKind(D); return (k !== 'night' && recovery(D)) ? 'day' : k; }
    function setDay(D, kind) {
      var p = jget(K_PLAN, {}) || {}; if (kind === 'eve') p[ds(D)] = kind; else delete p[ds(D)];
      var lim = at(addD(day0(new Date()), -14), 0), q = {}, k; for (k in p) { var a = k.split('-'); if (new Date(+a[0], +a[1] - 1, +a[2]).getTime() >= lim) q[k] = p[k]; }
      jset(K_PLAN, q);
    }
    function workMin(D) { var c = cfg()[kindOn(D)], s = c[0], e = c[1]; if (e <= s) e += 1440; return [s, e]; }
    function homeMin(D) { var w = workMin(D); return [w[1], Math.max(w[1], kindOn(D) === 'day' ? 1380 : 1440)]; }   /* sau giờ ra ca đến hết ngày */
    /* các khoảng ngủ (mili giây) của ca bắt đầu ngày D; null = ca ngày thường, để KDClock dùng giờ ngủ người chơi đã chọn */
    function sleepMs(D) { return null; }   /* mọi ca dùng giờ ngủ, giờ dậy người chơi chọn (KDClock) */
    function quiet(now) {
      var t = (now || new Date()).getTime(), n = day0(now || new Date()), i, j, w;
      for (i = -2; i <= 0; i++) { w = sleepMs(addD(n, i)); if (w) for (j = 0; j < w.length; j++) if (t >= w[j][0] && t < w[j][1]) return true; }
      return false;
    }
    /* ca nào đang "thuộc về" thời điểm này: ca đêm/ca tối bắt đầu hôm qua vẫn còn tính đến hết khung việc nhà và ngủ sau ca */
    function ctx(now) {
      now = now || new Date(); var t = now.getTime(), D = day0(now), kind = kindOn(D);
      return { D: D, kind: kind, m: Math.floor((t - at(D, 0)) / 60000), work: workMin(D), home: homeMin(D) };
    }
    /* mốc bắt đầu của "ngày người chơi" (ms): ngày thường là 0:00; sau ca tối/ca đêm là lúc ngày cũ khép (đúng chỗ ctx đổi ngày) */
    function dayStart(now) { return at(ctx(now || new Date()).D, 0); }
    function musicHour(d) { return (d || new Date()).getHours(); }   /* nhạc luôn theo giờ thật, không dời theo ca */
    function fmt(m) { if (m === 1440) return '24:00'; m = ((m % 1440) + 1440) % 1440; return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
    function weekKey(d) { d = d || new Date(); var x = day0(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return ds(x); }
    window.KDShift = {
      defaults: DEF, allow: function (job) { return ALLOW[job] || ''; },
      /* giờ làm của một việc: { day: [phút vào, phút ra], eve: [..] | null } để hiện dưới tên việc */
      hoursFor: function (job) { var d = DAYEND[job] || 900; return { day: [300, d], eve: ALLOW[job] ? DEF.eve : null }; }, cfg: cfg, setCfg: setCfg, kindOn: kindOn, setDay: setDay,
      recovery: recovery, dayStart: dayStart, workMin: workMin, homeMin: homeMin, sleepMs: sleepMs, quiet: quiet, ctx: ctx, musicHour: musicHour, fmt: fmt, weekKey: weekKey,
      /* lịch chốt cho 7 ngày liên tiếp, ngày đầu là ngày người chơi chốt (không theo tuần T2 đến CN) */
      start: function () { try { var v = localStorage.getItem(K_START); if (!v) return null; var a = v.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); } catch (e) { return null; } },
      asked: function () { var st = this.start(); if (!st) return false; var n = Math.round((day0(new Date()) - st) / 864e5); return n >= 0 && n < 7; },
      markAsked: function () { try { if (!this.asked()) localStorage.setItem(K_START, ds(day0(new Date()))); } catch (e) {} },
      daysLeft: function () { var st = this.start(); if (!st) return 0; return Math.max(0, 7 - Math.round((day0(new Date()) - st) / 864e5)); },
      /* mốc chốt của ngày người chơi đang chạy (ms): ca ngày 24:00, ca tối hết khung việc nhà, ca đêm hết giấc ngủ sau ca; trùng đúng chỗ ctx() đổi ngày */
      closeAt: function (now) { return at(addD(ctx(now || new Date()).D, 1), 0); },   /* chốt sổ luôn 24:00, mọi ca */
      unlocked: unlocked,
      weekDays: function () { var st = this.asked() ? this.start() : day0(new Date()), a = [], i; for (i = 0; i < 7; i++) a.push(addD(st, i)); return a; }
    };
  })();
  /* "Ngày" của người chơi: mọi ca đều chốt 24:00 nên trùng ngày lịch. */
  window.kdDayDate = function () { return new Date(); };   /* sổ ngày luôn chốt 24:00: ngày của người chơi = ngày lịch */
  if (!window.KDClock) (function () {
    function pickV(k, re) { try { var v = localStorage.getItem(k); return re.test(v) ? v : 'auto'; } catch (e) { return 'auto'; } }
    var RE_BED = /^(21|22|23|[0-9]|10)$/, RE_WAKE = /^([4-9]|1[0-8])$/;   /* người chơi tự chọn, kể cả ngủ ban ngày */
    function get() { return pickV('kdrive_bedtime', RE_BED); }          /* giờ ngủ ngày thường */
    function isWe(eveDay) { return eveDay === 5 || eveDay === 6; }      /* "cuối tuần" = đêm thứ Sáu và đêm thứ Bảy */
    function bedRaw(we) { return we ? pickV('kdrive_bedtime_we', RE_BED) : get(); }
    function wakeRaw(we) { return we ? pickV('kdrive_wake_we', RE_WAKE) : pickV('kdrive_wake', RE_WAKE); }
    function startFor(eveDay) { var we = isWe(eveDay), v = bedRaw(we); if (v !== 'auto') return parseInt(v, 10); return we ? 1 : 23; }
    function wakeFor(eveDay) { var v = wakeRaw(isWe(eveDay)); return v === 'auto' ? 5 : parseInt(v, 10); }
    /* cửa sổ ngủ của đêm bắt đầu ngày D: ca tối/ca đêm lấy từ KDShift, còn lại theo giờ ngủ giờ dậy người chơi chọn */
    function winsFor(D) {
      var k = window.KDShift && KDShift.sleepMs(D); if (k) return k;
      var s0 = startFor(D.getDay()), w0 = wakeFor(D.getDay()), st = new Date(D.getFullYear(), D.getMonth(), D.getDate() + (s0 < 12 ? 1 : 0), s0, 0, 0, 0),
          en = new Date(st.getFullYear(), st.getMonth(), st.getDate(), w0, 0, 0, 0);
      if (en.getTime() <= st.getTime()) en = new Date(st.getFullYear(), st.getMonth(), st.getDate() + 1, w0, 0, 0, 0);   /* giờ dậy là lần gần nhất sau giờ ngủ */
      if (en.getTime() - st.getTime() > 14 * 3600e3) en = new Date(st.getTime() + 14 * 3600e3);
      return [[st.getTime(), en.getTime()]];
    }
    /* các trang khác (Bạn đồng hành, Tủ đồ...) không có hàm này của Trạm điều phối: dùng bản dự phòng đọc cùng bước cài đặt, để mọi trang cùng một trạng thái thức/ngủ */
    if (!window.kdSetupOn) window.kdSetupOn = function () { try { return ['ins', 'goals', 'input', 'comp', 'end', 'level', 'dot', 'job', 'work'].indexOf(localStorage.getItem('kdrive_flow') || '') >= 0; } catch (e) { return false; } };
    function isNight(x) {
      try { if (window.kdSetupOn && window.kdSetupOn()) return false; } catch (e) {}   /* đang cài đặt lần đầu: chưa áp giờ ngủ */
      var d = x instanceof Date ? x : new Date();
      if (typeof x === 'number') { d = new Date(); d.setHours(x, 0, 0, 0); }
      var t = d.getTime(), n = new Date(d.getFullYear(), d.getMonth(), d.getDate()), i, j, w;
      for (i = -2; i <= 0; i++) { w = winsFor(new Date(n.getFullYear(), n.getMonth(), n.getDate() + i)); for (j = 0; j < w.length; j++) if (t >= w[j][0] && t < w[j][1]) return true; }
      return false;
    }
    /* mili giây kể từ lúc người chơi dậy (hết khoảng ngủ gần nhất); -1 nếu đang ngủ hoặc chưa có mốc dậy trong 2 ngày */
    function sinceWake(x) {
      var d = x instanceof Date ? x : new Date(), t = d.getTime(), n = new Date(d.getFullYear(), d.getMonth(), d.getDate()), i, j, w, best = -1;
      for (i = -2; i <= 0; i++) { w = winsFor(new Date(n.getFullYear(), n.getMonth(), n.getDate() + i)); for (j = 0; j < w.length; j++) { if (t >= w[j][0] && t < w[j][1]) return -1; if (w[j][1] <= t && w[j][1] > best) best = w[j][1]; } }
      return best < 0 ? -1 : t - best;
    }
    /* "Thức thêm": đêm đến giờ ngủ, người dùng giữ 2 giây vào bạn đồng hành để xin thức thêm 30 phút. Không chặn, không phạt, chỉ để nhạc và lời nhắc êm đi. */
    var WK = 'kdrive_night_wake', WIN = 30 * 60 * 1000;
    function nightId() { var x = new Date(Date.now() - 5 * 3600e3); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); }
    function wk() { try { return JSON.parse(localStorage.getItem(WK) || 'null') || {}; } catch (e) { return {}; } }
    function awakeLeft() { var w = wk(); return (w.until && w.until > Date.now()) ? w.until - Date.now() : 0; }
    function wakeCount() { var w = wk(); return w.id === nightId() ? (w.n || 0) : 0; }
    var MAXW = 9999;   /* không giới hạn số lần thức thêm; mỗi lần 30 phút */
    function wake() { var w = wk(), n0 = (w.id === nightId() ? (w.n || 0) : 0); if (n0 >= MAXW) return 0; var n = n0 + 1; try { localStorage.setItem(WK, JSON.stringify({ id: nightId(), n: n, at: Date.now(), until: Date.now() + WIN })); } catch (e) {} return n; }
    function wokeAt() { return wk().at || 0; }
    /* đang đến giờ ngủ và chưa xin thức thêm (hoặc đã hết 30 phút) */
    function asleep(x) { return isNight(x) && !awakeLeft(); }
    /* Giờ đi ngủ kế tiếp (mốc thời gian), để báo trước 30 phút. Không phải lời khuyên, chỉ là lời nhắc giờ nghỉ của bạn đồng hành. */
    function nextBed(now) {
      var best = null, k, j, w, n = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      for (k = -1; k <= 2; k++) {
        w = winsFor(new Date(n.getFullYear(), n.getMonth(), n.getDate() + k));
        for (j = 0; j < w.length; j++) if (w[j][0] > now.getTime() && (best === null || w[j][0] < best)) best = w[j][0];
      }
      return best === null ? null : new Date(best);
    }
    /* số phút còn lại tới giờ ngủ nếu đang trong 30 phút cuối, ngược lại 0 */
    function bedIn(x) {
      var now = x instanceof Date ? x : new Date();
      if (isNight(now)) return 0;
      var b = nextBed(now); if (!b) return 0;
      var m = Math.ceil((b.getTime() - now.getTime()) / 60000);
      return (m >= 1 && m <= 30) ? m : 0;
    }
    window.KDClock = { isNight: isNight, sinceWake: sinceWake, asleep: asleep, bedIn: bedIn, bedAt: function () { var b = nextBed(new Date()); return b ? b.getTime() : 0; }, awakeLeft: awakeLeft, wakeCount: wakeCount, wakeMax: MAXW, wake: wake, wokeAt: wokeAt, bedtime: get, setBedtime: function (v) { try { localStorage.setItem('kdrive_bedtime', String(v)); } catch (e) {} },
      bedFor: startFor, wakeFor: wakeFor,
      /* key: bed | bedWe | wake | wakeWe ; giá trị 'auto' hoặc số giờ */
      getSleep: function (key) { return key === 'bed' ? bedRaw(false) : key === 'bedWe' ? bedRaw(true) : key === 'wake' ? wakeRaw(false) : wakeRaw(true); },
      setSleep: function (key, v) { var k = { bed: 'kdrive_bedtime', bedWe: 'kdrive_bedtime_we', wake: 'kdrive_wake', wakeWe: 'kdrive_wake_we' }[key]; if (!k) return; try { if (v === 'auto' || v === '' || v == null) localStorage.removeItem(k); else localStorage.setItem(k, String(v)); } catch (e) {} } };
  })();
  /* Hết 30 phút thức thêm (hoặc tới giờ ngủ) lúc người chơi đang ở trang khác hay bảng khác (Radar, tủ đồ, cửa hàng...): đưa về Trạm điều phối, vì đó là chỗ duy nhất đánh thức lại được. Chỉ chạy khi trạng thái đổi từ thức sang ngủ ngay trên trang này. */
  (function () {
    if (window.self !== window.top || window.__kdSleepWatch) return; window.__kdSleepWatch = 1;
    function sl() { try { return !!(window.KDClock && KDClock.asleep(new Date())); } catch (e) { return false; } }
    var was = sl(), hub = false;
    function ovOpen() { try { return !!document.querySelector('#sh-ov,.pastel-modal.active,.kdcf-ov.on,.kdp-ov.on,.kdc-ov.on,.kdr.on,.gp-ov.on,.kdg.on,#kdts,#mg-ov:not([hidden]),#fd'); } catch (e) { return false; } }
    setInterval(function () {
      var now = sl(); if (now && !was) {
        hub = !!document.getElementById('view-hub');
        try { if (localStorage.getItem('kdrive_session') !== 'active') { was = now; return; } } catch (e) {}
        var f = location.pathname.split('/').pop() || 'index.html';
        if (f === 'index.html') { was = now; return; }
        if (!hub) { was = now; try { location.replace('tram_dieu_phoi.html'); } catch (e) { location.href = 'tram_dieu_phoi.html'; } return; }
        if (ovOpen()) { was = now; try { location.reload(); } catch (e) {} return; }
      }
      was = now;
    }, 4000);
  })();
  /* nạp ảnh 3D cho đồ uống/cốc trên mọi trang (xem kd_art3d.js): nạp ngay khi trang đang tải để đổi hình trước lần vẽ đầu */
  try { if (!window.KDArt3D && document.currentScript && document.currentScript.src) { var a3u = document.currentScript.src.replace(/kd_music\.js.*$/, 'kd_art3d.js'); if (document.readyState === 'loading') document.write('<script src="' + a3u + '"><\/script>'); else { var a3 = document.createElement('script'); a3.src = a3u; document.head.appendChild(a3); } } } catch (e) {}
  if (window.KDMusic) return;
  /* Trang nằm trong khung (iframe) của trang khác cùng app (ví dụ Hành trình/cửa hàng trong Trạm): dùng chung bộ phát của trang cha,
     KHÔNG tạo bộ phát thứ hai (bản cũ phát đôi, chỉnh âm lượng ở ngoài không tới được, không tắt được). */
  try { if (window.parent && window.parent !== window && window.parent.KDMusic) { window.KDMusic = window.parent.KDMusic; return; } } catch (e) {}
  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/shared\/kd_music\.js.*$/, '') : '';
  var DIR = base + 'assets/audio/';

  /* ---------- CẤU HÌNH ---------- */
  var SLOTS = [[5, 11, 'morning.mp3'], [11, 15, 'noon.mp3'], [15, 19, 'sunset.mp3'], [19, 23, 'evening_party.mp3']], NIGHT = 'midnight_zen.mp3';
  /* Tên file có cả số thứ tự và tên bài để sau này dễ tìm, dễ bỏ, dễ thay.
     Bỏ một bài: xoá đúng một dòng dưới đây rồi xoá file mp3 tương ứng. Không cần đánh số lại, số chỉ để sắp xếp cho dễ nhìn. */
  var PLAYLIST_DAY = window.KD_PLAYLIST_DAY || [
    'playlist/01_breezy_bamboo.mp3',
    'playlist/02_deep_focus.mp3',
    'playlist/04_golden_hour_warmth.mp3',
    'playlist/05_morning_light.mp3',
    'playlist/07_sunset_warmth.mp3',
    'playlist/08_untitled.mp3'
  ];
  var PLAYLIST_NIGHT = window.KD_PLAYLIST_NIGHT || [
    'playlist_dem/01_bamboo_breathing.mp3',
    'playlist_dem/02_embers_in_the_night.mp3',
    'playlist_dem/03_gentle_rain_distant_waves.mp3',
    'playlist_dem/04_midnight_contemplation.mp3'
  ];
  var END_FADE = 2.2;                  /* số giây nhạc mờ ra ở cuối bài */
  var LYRICS_ON = false;               /* false = tắt 4 bài có lời (sáng, trưa, chiều, tối); bài đêm midnight_zen không lời nên vẫn phát 23h-5h; đổi true để bật lại */
  var COOLDOWN = 45 * 60 * 1000;       /* cùng một bài có lời không phát lại trong 45 phút */
  var PREFADE = 20;                    /* số giây nhạc nhỏ dần trước giờ chẵn */
  /* ===== BẢNG KIỂM TRA ÂM THANH (Sound Check Modal) =====
     ALWAYS_SHOW_SOUND_MODAL = true: mỗi lần mở app hoặc tải lại màn đăng nhập đều hiện bảng (chế độ thử).
     Chốt chính thức: đổi thành false, khi đó bảng chỉ hiện đúng một lần đầu (nhớ bằng localStorage 'kd_sound_seen'),
     và nút loa ở màn đăng nhập vẫn mở lại bảng bất cứ lúc nào. */
  const ALWAYS_SHOW_SOUND_MODAL = true;
  var DEF_VOL = 0.2;                   /* âm lượng mặc định: 20%, dùng chung cho nhạc, tiếng động và bài hát của bạn đồng hành */
  /* Ban đêm KHÔNG tự hạ âm lượng nữa: ngày hay đêm đều đúng mức người dùng đã chọn.
     Ngoại lệ duy nhất trong toàn app: giọng đọc cốt truyện ở trang đăng nhập luôn phát 100% (xem index.html). */

  var INTRO = (script && script.getAttribute('data-intro')) || '';
  var wantUI = !!(script && script.getAttribute('data-ui') === '1');
  var posBottom = !!(script && script.getAttribute('data-pos') === 'bottom');

  function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsw(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  function ss(k, d) { try { var v = sessionStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function ssw(k, v) { try { sessionStorage.setItem(k, String(v)); } catch (e) {} }

  /* một lần duy nhất khi nâng cấp: đặt lại về "bật, 20%" (bỏ các mức thử trước đây).
     Đổi DEF_VOL thì nhớ tăng số phiên bản dưới đây, nếu không máy đang thử vẫn giữ mức cũ. */
  if (ls('kd_audio_v', '') !== '3') { lsw('kd_bgm_on', '1'); lsw('kd_bgm_vol', DEF_VOL); lsw('kd_audio_v', '3'); }

  var master = parseFloat(ls('kd_bgm_vol', DEF_VOL)); if (!(master >= 0 && master <= 1)) master = DEF_VOL;
  var prefOn = ls('kd_bgm_on', '1') !== '0', muteAll = ls('kd_mute_all', '0') === '1';
  var on = prefOn && !muteAll;   /* on = nhạc đang thật sự được phép phát; prefOn = lựa chọn của người dùng (giữ nguyên khi Tắt tất cả) */
  var endFading = false, au = null, cur = '', curKind = '', state = 'idle', lyricPending = false, restoring = false, bad = {}, prefadedFor = '', lastHK = '';
  var btn = null, btnIcons = null, listeners = [], pan = null, panAnchor = null, panTimer = 0;

  /* ---------- chọn bài ---------- */
  function slotTrack(h, d) {   /* giờ ngủ và giờ thức người chơi cài (KDClock.isNight) quyết định trước; chưa tới giờ ngủ thì mới theo khung giờ */
    if (isNight(d || new Date())) return NIGHT;
    try { var sw = KDClock.sinceWake(d || new Date()); if (sw >= 0 && sw < 4 * 3600e3) return SLOTS[0][2]; } catch (e) {}   /* 4 tiếng đầu sau giờ dậy người chơi chọn: bài sáng (ai dậy chiều cũng được mở đầu ngày bằng bài sáng) */
    for (var i = 0; i < SLOTS.length; i++) if (h >= SLOTS[i][0] && h < SLOTS[i][1]) return SLOTS[i][2];
    return h < 5 ? NIGHT : 'evening_party.mp3';   /* 0h-5h luôn là nhạc đêm, kể cả khi giờ ngủ người chơi đặt muộn (1h, 2h) hoặc cuối tuần: không bao giờ phát bài chào buổi sáng lúc nửa đêm */
  }
  var lastNight = null;
  function nat() { try { return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.KDWidget; } catch (e) { return null; } }
  function bgOK() { return false; }   /* nhạc chỉ phát khi đang ở trong app: thoát ra màn hình là tạm dừng, vào lại là phát tiếp (không còn dịch vụ nền) */
  function hourKey(d) { return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate() + '-' + d.getHours(); }
  function lastLyric() { try { return JSON.parse(ls('kd_bgm_lyric', '')) || null; } catch (e) { return null; } }
  function lyricAllowed(t) { if (!LYRICS_ON && t !== NIGHT) return false; var l = lastLyric(), d = l ? Date.now() - l.at : -1; return !(l && l.track === t && d >= 0 && d < COOLDOWN); }
  function recordLyric() { if (curKind === 'lyric') lsw('kd_bgm_lyric', JSON.stringify({ track: cur, at: Date.now() })); }
  function isNight(d) {
    d = d || new Date();
    if (window.KDClock.isNight(d)) return true;
    /* đang cài đặt lần đầu thì KDClock chưa áp giờ ngủ (luôn trả false): nhạc vẫn phải theo giờ thật, 23h-5h là nhạc đêm */
    try { if (window.kdSetupOn && window.kdSetupOn()) { var h = d.getHours(); return h >= 23 || h < 5; } } catch (e) {}
    return false;
  }
  function usable(l) { var b = 0, i; if (!l.length) return false; for (i = 0; i < l.length; i++) if (bad[l[i]]) b++; return b < l.length; }
  function curList() {            /* danh sách đang dùng theo giờ: ban đêm ưu tiên tiếng đêm, chưa có thì dùng danh sách ban ngày */
    var night = isNight(new Date());
    return night && usable(PLAYLIST_NIGHT) ? PLAYLIST_NIGHT : PLAYLIST_DAY;
  }
  function listUsable() { return usable(curList()); }
  function inAnyList(t) { return PLAYLIST_DAY.indexOf(t) >= 0 || PLAYLIST_NIGHT.indexOf(t) >= 0; }
  /* hàng đợi xáo bài: nhớ trong phiên để chuyển trang không bị đổi thứ tự */
  function shuffleQ(l, avoid) {
    var o = l.filter(function (x) { return !bad[x]; }), i, j, t;
    for (i = o.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = o[i]; o[i] = o[j]; o[j] = t; }
    if (o.length > 1 && o[0] === avoid) { t = o[0]; o[0] = o[o.length - 1]; o[o.length - 1] = t; }
    return o;
  }
  function nextTrack() {
    var l = curList(), key = l === PLAYLIST_NIGHT ? 'night' : 'day', q = null;
    try { q = JSON.parse(ss('kd_bgm_q', '')); } catch (e) {}
    if (!q || q.k !== key || !q.o || q.i >= q.o.length || bad[q.o[q.i]]) q = { k: key, o: shuffleQ(l, q && q.last), i: 0 };
    var t = q.o[q.i++]; q.last = t; ssw('kd_bgm_q', JSON.stringify(q)); return t;
  }

  /* ---------- phát ---------- */
  function eff() { return Math.max(0, Math.min(1, master)); }   /* ngày và đêm như nhau */
  function fade(to, ms) {
    if (!au) return; var from = au.volume, t0 = performance.now();
    (function s(now) { var p = Math.min(1, (now - t0) / Math.max(1, ms)); try { au.volume = Math.max(0, Math.min(1, from + (to - from) * p)); } catch (e) {} if (p < 1) requestAnimationFrame(s); })(t0);
  }
  function load(kind, name) {
    curKind = kind; cur = name; state = 'idle';
    au.loop = (kind === 'lyric' && !listUsable());   /* chưa có danh sách: bài có lời lặp lại cho đỡ im */
    endFading = false; au.src = DIR + name;
  }
  function selectList() {
    if (!listUsable()) { if (!LYRICS_ON) { state = 'missing'; notify(); return; } load('lyric', slotTrack(new Date().getHours(), new Date())); return; }
    load('list', nextTrack());
  }
  function startList() { selectList(); play(); }
  function startLyric(t) { lyricPending = true; load('lyric', t); play(); }
  function switchLyric(t) {
    if (!au) return;
    if (!au.paused && au.volume > 0.02) { fade(0, 300); setTimeout(function () { startLyric(t); }, 320); }
    else startLyric(t);
  }
  var choiceOn = false;   /* màn chọn âm thanh đang mở: nhạc nền im cho tới khi người dùng chọn xong (trailer đóng/mở không được thả nhạc ra sớm) */
  var held = false;   /* tạm dừng nhạc nền khi bạn đồng hành hát hoặc chơi DJ (không đổi cài đặt bật/tắt của người dùng) */
  function play() {
    if (!au || !on || state === 'missing' || held || choiceOn) return;
    if (curKind === 'intro' && state === 'ended') return;   /* đã phát đủ một lần */
    var p = au.play();
    if (p && p.then) p.then(function () {
      state = 'playing'; au.volume = 0; fade(eff(), 1200);
      if (lyricPending) { lyricPending = false; recordLyric(); }
      notify();
    }).catch(function () { armGesture(); });
  }
  var armed = false, GEST = ['pointerup', 'touchend', 'click', 'keydown'];
  function armGesture() {
    if (armed) return; armed = true;
    var go = function (ev) {
      if (ev && ev.target && ev.target.closest && (ev.target.closest('[data-kd-music-ui]') || ev.target.closest('#kd-volp'))) return;   /* chạm vào nút loa thì để nút tự xử lý */
      armed = false; GEST.forEach(function (e) { window.removeEventListener(e, go, true); }); play();
    };
    GEST.forEach(function (e) { window.addEventListener(e, go, true); });
  }

  /* ---------- nhớ vị trí khi chuyển trang ---------- */
  function readSession() { try { return JSON.parse(ss('kd_bgm', '')); } catch (e) { return null; } }
  function save() { if (window.__kdFrozen) return; if (au && cur && au.currentTime > 0 && state !== 'missing') ssw('kd_bgm', JSON.stringify({ t: au.currentTime, at: Date.now(), p: !au.paused, track: cur, kind: curKind })); }
  function restorePos() {
    if (!restoring) return;
    var s = readSession();
    if (!s || s.track !== cur || s.kind !== curKind || !au.duration || !isFinite(au.duration)) return;
    restoring = false;
    var pos = s.t + (s.p ? (Date.now() - s.at) / 1000 : 0);
    if (au.loop) { au.currentTime = pos % au.duration; return; }
    if (pos >= au.duration - 0.5) { if (curKind === 'intro') { state = 'ended'; try { au.pause(); } catch (e) {} return; } startList(); return; }   /* bài mở màn đã hát xong: im lặng, không sang danh sách */   /* bài đã hết trong lúc chuyển trang: sang bài kế */
    au.currentTime = pos;
  }

  /* ---------- giao giờ ---------- */
  function willPlayLyric(t) {
    if (!on || document.hidden || !au || au.paused || state === 'missing') return false;
    if (!lyricAllowed(t)) return false;
    if (!listUsable() && curKind === 'lyric' && cur === t) return false;   /* đang lặp đúng bài này sẵn rồi */
    return true;
  }
  function tick() {
    if (!au || INTRO || document.hidden || held || choiceOn) return;
    var now = new Date(), hk = hourKey(now), left = 3600 - (now.getMinutes() * 60 + now.getSeconds());
    if (left <= PREFADE && left > 0 && prefadedFor !== hk && willPlayLyric(slotTrack((now.getHours() + 1) % 24, new Date(now.getTime() + 3600000)))) {
      prefadedFor = hk; fade(0, left * 1000);                              /* sắp giao giờ: nhạc nhỏ dần */
    }
    var nn = isNight(now);
    if (hk !== lastHK || nn !== lastNight) {
      lastNight = nn;
      var wasPre = prefadedFor !== '' && prefadedFor !== hk;
      lastHK = hk;
      var t = slotTrack(now.getHours(), now);
      if (willPlayLyric(t)) switchLyric(t);
      else if (!wasPre && au && !au.paused && !endFading) fade(eff(), 1500);   /* sang giờ mới: trả nhạc về đúng mức chung (không còn mức riêng cho ban đêm) */
      else if (wasPre && au && !au.paused) fade(eff(), 600);               /* đã hạ nhạc nhưng hóa ra không phát bài có lời: trả âm lượng */
    }
  }

  /* ---------- giao diện ---------- */
  var ICO_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var ICO_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>';
  function icon(live) {
    if (btnIcons) return live ? btnIcons.on : btnIcons.off;
    if (window.KDIcons) return KDIcons.svg(live ? 'speaker' : 'speakeroff');
    return live ? ICO_ON : ICO_OFF;
  }
  function pushWidget() { try { var P = nat(); if (P && P.musicState && window.KDMusic) P.musicState({ on: KDMusic.isOn() }); } catch (e) {} }
  function notify() { pushWidget(); paint(); paintPanel(); for (var i = 0; i < listeners.length; i++) try { listeners[i](api); } catch (e) {} }
  function paint() {
    if (!btn) return;
    var musicLive = on && state !== 'missing' && master > 0, live = musicLive || (!muteAll && ls('kd_sfx_on', '1') !== '0');   /* chỉ hiệu ứng vẫn là loa bật; loa gạch chéo = tắt hết */
    btn.innerHTML = icon(live);
    btn.style.opacity = (live && !musicLive) ? '.72' : '';
    btn.classList.toggle('off', !live); btn.classList.toggle('miss', state === 'missing');
    btn.title = state === 'missing' ? 'Chưa có file nhạc nền' : 'Chỉnh âm lượng nhạc nền';
    btn.setAttribute('aria-label', btn.title);
    if (btn.id === 'kd-mu') btn.style.opacity = state === 'missing' ? '.55' : '1';
  }
  var panCss = false;
  function ensurePanel() {
    if (pan) return pan;
    if (!panCss) {
      panCss = true;
      var st = document.createElement('style');
      st.textContent = '#kd-volp{position:fixed;z-index:2147483000;display:none;align-items:center;flex-wrap:wrap;gap:6px 10px;padding:7px 16px 7px 7px;border-radius:24px;max-width:calc(100vw - 16px);background:rgba(36,26,90,.96);border:1px solid rgba(255,255,255,.28);box-shadow:0 10px 26px rgba(20,12,60,.4);color:#fff;font:700 12px "Be Vietnam Pro",system-ui,sans-serif}' +
        '#kd-volp.on{display:flex}#kd-volp button{width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#ffd54a;display:grid;place-items:center;padding:0;cursor:pointer}' +
        '#kd-volp button svg{width:20px;height:20px}#kd-volp input[type=range]{width:96px;height:28px;margin:0;accent-color:#ffd54a;touch-action:none}' +
        '#kd-volp output{min-width:36px;text-align:right;font-variant-numeric:tabular-nums}#kd-volp small{display:none;flex:0 0 100%;width:0;min-width:100%;margin:-2px 0 1px 4px;font:600 11px "Be Vietnam Pro",system-ui,sans-serif;color:rgba(255,255,255,.78)}#kd-volp.night small{display:block}';
      st.textContent += '#kd-volp .vp2{display:flex;flex:0 0 100%;align-items:center;gap:8px;margin:2px 0 0 4px;color:#fff;font:600 12.5px "Be Vietnam Pro",system-ui,sans-serif}#kd-volp .vp2 span{min-width:62px}#kd-volp .vp2 input{flex:1;width:auto}' +
        '#kd-volp button.all{width:auto!important;height:auto!important;flex:0 0 100%;border-radius:14px!important;padding:9px 12px!important;margin-top:4px;font:700 12.5px "Be Vietnam Pro",system-ui,sans-serif;color:#fff!important;background:rgba(255,255,255,.14)}#kd-volp button.all.is{background:#9B2C2C}#kd-volp.mut input[type=range]{opacity:.4}';
      document.head.appendChild(st);
    }
    pan = document.createElement('div'); pan.id = 'kd-volp'; pan.setAttribute('role', 'group'); pan.setAttribute('aria-label', 'Âm lượng nhạc nền');
    pan.innerHTML = '<button type="button" id="kd-volp-m" aria-label="Tắt hoặc bật nhạc nền"></button><span style="color:#fff;font:600 12.5px system-ui,sans-serif;min-width:48px">Nhạc nền</span><input type="range" id="kd-volp-r" min="0" max="100" step="5" aria-label="Âm lượng"><output id="kd-volp-o"></output><div class="vp2"><span>Hiệu ứng</span><input type="range" id="kd-volp-s" min="0" max="100" step="5" aria-label="Âm lượng hiệu ứng"><output id="kd-volp-so" style="min-width:36px;text-align:right"></output></div><label id="kd-volp-l" style="display:none;flex:0 0 100%;align-items:center;gap:8px;margin:0 0 0 4px;cursor:pointer"><input type="checkbox" id="kd-volp-lc" style="width:18px;height:18px;accent-color:#ffd54a"><span id="kd-volp-lt">Hiện lời bài hát</span></label><button type="button" class="all" id="kd-volp-all"></button><small></small>';
    document.body.appendChild(pan);
    pan.querySelector('#kd-volp-m').onclick = function () { api.toggleMute(); poke(); };
    var r = pan.querySelector('#kd-volp-r');
    r.oninput = function () { api.setVolume(r.value / 100); poke(); };
    var rs = pan.querySelector('#kd-volp-s');
    rs.oninput = function () { api.setSfxVolume(rs.value / 100); poke(); }; rs.onchange = function () { try { if (window.KDSfx) KDSfx.play('tap'); } catch (e) {} };
    pan.querySelector('#kd-volp-all').onclick = function () { api.setMuteAll(!muteAll); poke(); };
    pan.querySelector('#kd-volp-lc').onchange = function () { if (window.KDKaraoke) KDKaraoke.setOn(this.checked); poke(); };
    return pan;
  }
  function paintPanel() {
    if (!pan) return;
    var live = on && state !== 'missing' && master > 0, r = pan.querySelector('#kd-volp-r'), o = pan.querySelector('#kd-volp-o');
    pan.classList.toggle('night', isNight(new Date()));
    pan.querySelector('#kd-volp-m').innerHTML = live ? ICO_ON : ICO_OFF;
    if (document.activeElement !== r) r.value = on ? Math.round(master * 100) : 0;
    o.textContent = (on ? Math.round(master * 100) : 0) + '%';
    var rs2 = pan.querySelector('#kd-volp-s'), so = pan.querySelector('#kd-volp-so'), al = pan.querySelector('#kd-volp-all'), sv = api.sfxOn() ? Math.round(api.sfxVolume() * 100) : 0;
    if (rs2 && document.activeElement !== rs2) rs2.value = sv; if (so) so.textContent = sv + '%';
    pan.classList.toggle('mut', muteAll); if (al) { al.textContent = muteAll ? 'Bật lại âm thanh' : 'Tắt tất cả âm thanh'; al.classList.toggle('is', muteAll); }
    var lw = pan.querySelector('#kd-volp-l'); if (lw) { var K = window.KDKaraoke; lw.style.display = (K && K.hasAny()) ? 'flex' : 'none'; if (K) pan.querySelector('#kd-volp-lc').checked = K.isOn(); }
  }
  function outside(e) { if (pan && !pan.contains(e.target) && !(panAnchor && panAnchor.contains(e.target))) closePanel(); }
  function poke() { clearTimeout(panTimer); panTimer = setTimeout(closePanel, 4000); }
  function closePanel() { clearTimeout(panTimer); if (pan) pan.classList.remove('on'); document.removeEventListener('pointerdown', outside, true); }
  function openPanel(anchor) {
    ensurePanel(); panAnchor = anchor; paintPanel(); pan.classList.add('on');
    var r = anchor.getBoundingClientRect(), w = pan.offsetWidth, h = pan.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var left = Math.max(8, Math.min(vw - w - 8, r.right - w)), top = r.bottom + 8;
    if (top + h > vh - 8) top = Math.max(8, r.top - h - 8);
    pan.style.left = left + 'px'; pan.style.top = top + 'px';
    document.addEventListener('pointerdown', outside, true); poke();
  }
  function togglePanel(anchor) {
    if (on && au && au.paused && state !== 'missing') play();            /* chưa được phép tự phát: lần chạm này mở khóa phát */
    if (pan && pan.classList.contains('on')) closePanel(); else openPanel(anchor);
  }
  function attachButton(el, icons) {
    if (!el) return; btn = el; btnIcons = icons || null; el.setAttribute('data-kd-music-ui', '1');
    el.onclick = function (e) { if (e && e.stopPropagation) e.stopPropagation(); togglePanel(el); };
    if (!au) init(); paint();
  }
  function buildBtn() {
    var b = document.createElement('button'); b.type = 'button'; b.id = 'kd-mu';
    b.style.cssText = 'position:fixed;z-index:120;' + (posBottom ? 'bottom:calc(14px + env(safe-area-inset-bottom,0px));' : 'top:calc(10px + env(safe-area-inset-top,0px));') + 'right:calc(10px + env(safe-area-inset-right,0px));width:38px;height:38px;border-radius:50%;border:1.5px solid rgba(255,255,255,.85);background:rgba(255,255,255,.82);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-size:17px;line-height:1;cursor:pointer;box-shadow:0 4px 12px rgba(76,54,136,.2);padding:0;color:#4c3688';
    document.body.appendChild(b); attachButton(b);
  }

  /* ---------- khởi động ---------- */
  function init() {
    if (au) return;
    try {
      au = new Audio(); au.preload = 'auto'; au.volume = 0;
      /* app Android: nhạc chạy nền được nhờ dịch vụ nhỏ có thông báo; thoát hẳn app thì dịch vụ dừng, nhạc dừng */
      var svcT = 0;
      au.addEventListener('play', function () { clearTimeout(svcT); });
      au.addEventListener('pause', function () { clearTimeout(svcT); svcT = setTimeout(function () { var P = nat(); if (au && au.paused && P && P.musicStop) { try { P.musicStop(); } catch (e) {} } }, 2500); });
      au.addEventListener('error', function () {
        if (curKind === 'list') { bad[cur] = 1; startList(); return; }   /* bài trong danh sách hỏng hoặc thiếu: bỏ qua, sang bài kế */
        if (curKind === 'lyric' && listUsable()) { startList(); return; }
        state = 'missing'; notify();
      });
      au.addEventListener('ended', function () { if (curKind === 'intro') { state = 'ended'; notify(); return; } if (curKind === 'lyric' || curKind === 'list') startList(); });   /* bài mở màn: hát xong là im, không lặp */
      au.addEventListener('timeupdate', function () {      /* cuối bài: mờ ra để bài kế mờ vào, không ngắt cụt */
        if (endFading || au.loop || !(curKind === 'lyric' || curKind === 'list') || !au.duration || !isFinite(au.duration)) return;
        var left = au.duration - au.currentTime;
        if (left <= END_FADE && left > 0.2 && !au.paused) { endFading = true; fade(0, left * 1000); }
      });
      au.addEventListener('loadedmetadata', restorePos);
      var s = readSession(), now = new Date();
      if (INTRO) {
        var introDone = false; try { introDone = sessionStorage.getItem('kd_kin') === '1'; } catch (e) {}
        if (!introDone && s && s.kind === 'intro' && s.track === INTRO && Date.now() - s.at < 600000) restoring = true;
        load('intro', INTRO);
        if (introDone) state = 'ended';   /* nhạc mở màn chỉ phát MỘT lần khi mở app: đăng xuất hay thoát video cốt truyện quay lại màn đăng nhập thì không phát lại */
      } else if (s && s.track && s.kind && s.kind !== 'intro' && (LYRICS_ON || s.kind !== 'lyric' || s.track === NIGHT) && Date.now() - s.at < 600000 && (s.kind !== 'list' || inAnyList(s.track))) {
        restoring = true; load(s.kind, s.track);   /* trang trước vừa phát dưới 10 phút: phát tiếp đúng bài, đúng giây */
      } else {
        var t = slotTrack(now.getHours(), now);
        if (lyricAllowed(t)) { lyricPending = true; load('lyric', t); } else selectList();
      }
      lastHK = hourKey(now); lastNight = isNight(now);
      setInterval(save, 1000); window.addEventListener('pagehide', save);
      if (!INTRO) setInterval(tick, 1000);
      document.addEventListener('visibilitychange', function () { if (document.hidden) { save(); if (au && !bgOK()) au.pause(); } else { if (on) play(); tick(); } });
      if (wantUI) buildBtn();
      if (on) play();
    } catch (e) { state = 'missing'; }
  }


  /* ---------- Bảng kiểm tra âm thanh ---------- */
  var scEl = null, scLang = 'vi', SC_TXT = {
    vi: { title: 'Âm Lượng K-Drive', story: '', boom: 'Bùng nổ (100%)', mid: 'Vừa vặn (50%)', def: 'Mặc định', quiet: 'Yên tĩnh (Tắt âm)', go: 'Bắt đầu hành trình', vol: 'Âm lượng', close: 'Đóng', lang: 'Ngôn ngữ' },
    en: { title: 'K-Drive Volume', story: 'Pick the volume that feels right for your journey.', boom: 'Blast (100%)', mid: 'Just right (50%)', def: 'Default', quiet: 'Quiet (Mute)', go: 'Begin the journey', vol: 'Volume', close: 'Close', lang: 'Language' }
  };
  function scPct() { return on ? Math.round(master * 100) : 0; }
  function scCss() {
    if (document.getElementById('kd-sc-css')) return;
    var st = document.createElement('style'); st.id = 'kd-sc-css';
    st.textContent =
      '#kd-sc{position:fixed;inset:0;z-index:2147483200;display:none;align-items:center;justify-content:center;padding:16px;background:radial-gradient(ellipse at 50% 30%,rgba(60,30,130,.55),rgba(4,4,24,.9));-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +
      '#kd-sc.on{display:flex}' +
      '#kd-sc .sc-box{position:relative;width:min(92vw,360px);max-height:calc(100vh - 24px);overflow:auto;padding:22px 20px 20px;border-radius:26px;color:#eaf6ff;text-align:center;font-family:"Be Vietnam Pro",system-ui,sans-serif;' +
        'background:linear-gradient(160deg,rgba(26,22,74,.78),rgba(10,16,48,.82));-webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3);' +
        'border:1.5px solid rgba(140,130,255,.65);box-shadow:0 0 0 1px rgba(63,230,255,.25),0 0 28px rgba(150,90,255,.4),0 0 60px rgba(63,230,255,.16),inset 0 1px 0 rgba(255,255,255,.18)}' +
      '#kd-sc .sc-box:focus{outline:none}#kd-sc input[type=range]:focus{outline:none}#kd-sc input[type=range]:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 4px rgba(143,243,255,.5)}#kd-sc .sc-x{position:absolute;right:12px;top:12px;width:32px;height:32px;border-radius:50%;border:1px solid rgba(160,150,255,.5);background:rgba(255,255,255,.08);color:#cfe9ff;font:700 16px/1 system-ui;cursor:pointer;padding:0}' +
      '#kd-sc .sc-ic{width:190px;max-width:80%;height:auto;display:block;margin:30px auto 4px;filter:drop-shadow(0 0 10px rgba(110,200,255,.55)) drop-shadow(0 0 16px rgba(190,110,255,.4))}' +
      '#kd-sc .sc-vin{transform-box:fill-box;transform-origin:50% 50%;animation:kdScSpin 7s linear infinite}' +
      '#kd-sc .sc-bar{transform-box:fill-box;transform-origin:50% 50%;animation:kdScBar 1.1s ease-in-out infinite alternate}' +
      '@keyframes kdScSpin{to{transform:rotate(360deg)}}@keyframes kdScBar{from{transform:scaleY(.35);opacity:.6}to{transform:scaleY(1);opacity:1}}' +
      '#kd-sc h2{margin:6px 0 8px;font:800 19px/1.25 "Be Vietnam Pro",system-ui,sans-serif;background:linear-gradient(90deg,#8ff3ff,#c9a5ff 55%,#ff9ee0);-webkit-background-clip:text;background-clip:text;color:transparent}' +
      '#kd-sc p{margin:0 auto 16px;max-width:290px;font-size:12.5px;line-height:1.55;text-align:center;text-wrap:balance;overflow-wrap:break-word;color:#d6e2ff;-webkit-font-smoothing:antialiased}' +
      '#kd-sc .sc-row{display:flex;align-items:center;gap:10px;margin:0 2px 14px}' +
      '#kd-sc input[type=range]{flex:1;height:30px;margin:0;-webkit-appearance:none;appearance:none;background:transparent;touch-action:none}' +
      '#kd-sc input[type=range]::-webkit-slider-runnable-track{height:8px;border-radius:8px;background:linear-gradient(90deg,#8ff3ff,#b58bff) 0/var(--p,50%) 100% no-repeat,rgba(255,255,255,.14)}' +
      '#kd-sc input[type=range]::-moz-range-track{height:8px;border-radius:8px;background:rgba(255,255,255,.14)}#kd-sc input[type=range]::-moz-range-progress{height:8px;border-radius:8px;background:linear-gradient(90deg,#8ff3ff,#b58bff)}' +
      '#kd-sc input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-8px;border-radius:50%;background:#fff;border:3px solid #9a7bff;box-shadow:0 0 12px rgba(120,220,255,.9)}' +
      '#kd-sc input[type=range]::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:#fff;border:3px solid #9a7bff;box-shadow:0 0 12px rgba(120,220,255,.9)}' +
      '#kd-sc output{min-width:46px;text-align:right;font:800 15px "Be Vietnam Pro",system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#8ff3ff}' +
      '#kd-sc .sc-q{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:16px}' +
      '#kd-sc .sc-q button{position:relative;min-height:54px;padding:6px 4px;border-radius:14px;border:1.5px solid rgba(150,140,255,.45);background:rgba(255,255,255,.07);color:#e8eeff;font:700 12px/1.25 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '#kd-sc .sc-q button small{display:block;margin-top:2px;font:600 10px "Be Vietnam Pro",system-ui,sans-serif;color:#8ff3ff}' +
      '#kd-sc .sc-q button.on{border-color:#8ff3ff;background:linear-gradient(160deg,rgba(143,243,255,.25),rgba(160,110,255,.3));box-shadow:0 0 14px rgba(120,220,255,.55)}' +
      '#kd-sc .sc-lg{position:absolute;right:52px;top:12px;display:flex;justify-content:center;gap:0;margin:0;padding:2px;width:max-content;border-radius:999px;border:1.5px solid rgba(150,140,255,.5);background:rgba(255,255,255,.07)}' +
      '#kd-sc .sc-lg button{min-width:44px;min-height:28px;padding:0 10px;border:0;border-radius:999px;background:transparent;color:#cfe0ff;font:800 12px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '#kd-sc .sc-lg button.on{color:#fff;background:linear-gradient(100deg,#8a5cff,#2fd3e6);box-shadow:0 0 14px rgba(120,220,255,.5)}' +
      '#kd-sc .sc-go{width:100%;min-height:50px;border:0;border-radius:16px;color:#fff;cursor:pointer;font:800 16px "Be Vietnam Pro",system-ui,sans-serif;background:linear-gradient(100deg,#8a5cff,#2fd3e6);box-shadow:0 8px 22px rgba(80,120,255,.45),0 0 20px rgba(63,230,255,.35)}' +
      '#kd-sc .sc-go:active{transform:scale(.98)}' +
      '@media (prefers-reduced-motion:reduce){#kd-sc .sc-vin,#kd-sc .sc-bar{animation:none}}';
    document.head.appendChild(st);
  }
  function scIcon() {
    var bars = '', i, hs = [10, 22, 36, 18, 28, 12, 20];
    for (i = 0; i < hs.length; i++) bars += '<rect class="sc-bar" x="' + (8 + i * 8) + '" y="' + (62 - hs[i] / 2) + '" width="3" height="' + hs[i] + '" rx="1.5" fill="url(#kdscg)" style="animation-delay:' + (i * 0.13).toFixed(2) + 's"/>';
    var barsR = '';
    for (i = 0; i < hs.length; i++) barsR += '<rect class="sc-bar" x="' + (176 + i * 8) + '" y="' + (62 - hs[hs.length - 1 - i] / 2) + '" width="3" height="' + hs[hs.length - 1 - i] + '" rx="1.5" fill="url(#kdscg)" style="animation-delay:' + (i * 0.11 + 0.2).toFixed(2) + 's"/>';
    return '<svg class="sc-ic" viewBox="0 0 240 124" aria-hidden="true"><defs><linearGradient id="kdscg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ff3ff"/><stop offset="1" stop-color="#c77dff"/></linearGradient></defs>' +
      bars + barsR +
      '<path d="M72 74C72 22 168 22 168 74" fill="none" stroke="url(#kdscg)" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="60" y="60" width="18" height="36" rx="8" fill="rgba(20,16,60,.7)" stroke="url(#kdscg)" stroke-width="3"/><rect x="162" y="60" width="18" height="36" rx="8" fill="rgba(20,16,60,.7)" stroke="url(#kdscg)" stroke-width="3"/>' +
      '<g class="sc-vin"><circle cx="120" cy="70" r="34" fill="rgba(14,12,48,.85)" stroke="url(#kdscg)" stroke-width="3"/><circle cx="120" cy="70" r="26" fill="none" stroke="rgba(160,200,255,.55)" stroke-width="1.5" stroke-dasharray="46 14 20 10"/><circle cx="120" cy="70" r="19" fill="none" stroke="rgba(190,150,255,.55)" stroke-width="1.5" stroke-dasharray="30 12"/><circle cx="120" cy="70" r="9" fill="none" stroke="url(#kdscg)" stroke-width="2.5"/><circle cx="120" cy="70" r="2.5" fill="#fff"/></g>' +
      '</svg>';
  }
  function scSync(v) {
    if (!scEl) return;
    var r = scEl.querySelector('input'), o = scEl.querySelector('output'), q = scEl.querySelectorAll('.sc-q button');
    r.value = v; r.style.setProperty('--p', v + '%'); o.textContent = v + '%';
    q[0].classList.toggle('on', v === 100); q[1].classList.toggle('on', v === 50); q[2].classList.toggle('on', v === 0);
  }
  /* Bài nghe thử trong bảng (Pulse of K-Drive, ~20 giây, phát một lần) tách riêng khỏi nhạc mở màn:
     bảng mở thì nhạc mở màn tạm dừng, bấm Bắt đầu hành trình thì bài Pulse tắt và nhạc chào mừng cũ phát từ đầu. */
  var SC_TRACK = 'K_Drive_Online.mp3', pv = null, tp = null;
  function pvVol() { return on ? master : 0; }
  function pvStart() {
    try {
      if (!pv) { pv = new Audio(DIR + SC_TRACK); pv.preload = 'auto'; }
      pv.volume = pvVol(); pv.currentTime = 0;
      var pr = pv.play();
      if (pr && pr.catch) pr.catch(function () {          /* trình duyệt chặn tự phát: phát ngay lần chạm đầu tiên trong bảng */
        var once = function () { scEl && scEl.removeEventListener('pointerdown', once, true); if (scEl && scEl.classList.contains('on') && pv && pv.paused && pvVol() > 0) { try { pv.play(); } catch (e) {} } };
        if (scEl) scEl.addEventListener('pointerdown', once, true);
      });
    } catch (e) {}
  }
  function pvStop() { try { if (pv) { pv.pause(); pv.currentTime = 0; } } catch (e) {} }
  function scApply(v) {            /* một mức chung cho cả app: nhạc nền và tiếng động (kd_sfx đọc cùng kd_bgm_vol) nên áp dụng ngay cho cả hai */
    v = Math.max(0, Math.min(100, Math.round(v))); scSync(v); api.setVolume(v / 100);
    try { if (pv) pv.volume = v / 100; } catch (e) {}
  }
  function scClose(startMusic) {
    var wasOpen = !!(scEl && scEl.classList.contains('on'));
    if (scEl) scEl.classList.remove('on');
    if (wasOpen) { pvStop(); held = false; if (window.__kinPlayed) { if (startMusic === true && pvVol() > 0) setTimeout(pvStart, 200); } else setTimeout(function () { try { api.replayIntro(); } catch (e) {} }, 250); }   /* đã nghe nhạc hiệu cùng chữ nhảy rồi thì không phát lại */   /* đóng bảng (Bắt đầu hành trình, ✕, chạm ngoài, Esc): nhạc chào mừng phát từ đầu; đang tắt âm thì im */
 try { lsw('kd_sound_seen', '1'); } catch (e) {} document.removeEventListener('keydown', scKey, true); }
  function scKey(e) { if (e.key === 'Escape') scClose(); }
  function scFill() {
    var T = SC_TXT[scLang]; if (!scEl) return;
    scEl.setAttribute('aria-label', T.title.replace(/^\S+\s/, ''));
    scEl.querySelector('h2').textContent = T.title; scEl.querySelector('p').textContent = T.story;
    var q = scEl.querySelectorAll('.sc-q button'); q[0].textContent = T.boom;
    q[1].innerHTML = ''; q[1].appendChild(document.createTextNode(T.mid)); var sm = document.createElement('small'); sm.textContent = T.def; q[1].appendChild(sm);
    q[2].textContent = T.quiet; scEl.querySelector('.sc-go').textContent = T.go;
    scEl.querySelector('.sc-x').setAttribute('aria-label', T.close); scEl.querySelector('input').setAttribute('aria-label', T.vol);
    var lb = scEl.querySelectorAll('.sc-lg button'), i; for (i = 0; i < lb.length; i++) lb[i].classList.toggle('on', lb[i].getAttribute('data-l') === scLang);
    scEl.querySelector('.sc-lg').setAttribute('aria-label', T.lang);
  }
  function openSoundCheck(opts) {
    opts = opts || {}; scLang = (opts.lang === 'en') ? 'en' : 'vi'; var T = SC_TXT[scLang];
    scCss();
    if (scEl) scEl.remove();
    scEl = document.createElement('div'); scEl.id = 'kd-sc'; scEl.setAttribute('role', 'dialog'); scEl.setAttribute('aria-modal', 'true'); scEl.setAttribute('aria-label', T.title.replace(/^\S+\s/, ''));
    scEl.innerHTML = '<div class="sc-box" tabindex="-1"><button type="button" class="sc-x" aria-label="' + T.close + '">✕</button>' + scIcon() +
      '<div class="sc-lg" role="group" aria-label="Language"><button type="button" data-l="vi">Tiếng Việt</button><button type="button" data-l="en">English</button></div>' +
      '<h2></h2><p></p>' +
      '<div class="sc-row"><input type="range" min="0" max="100" step="1" aria-label="' + T.vol + '"><output aria-live="polite"></output></div>' +
      '<div class="sc-q"><button type="button"></button><button type="button"></button><button type="button"></button></div>' +
      '<button type="button" class="sc-go"></button></div>';
    scFill();
    document.body.appendChild(scEl);
    var q = scEl.querySelectorAll('.sc-q button'), lbs = scEl.querySelectorAll('.sc-lg button');
    for (var li = 0; li < lbs.length; li++) lbs[li].onclick = function () { scLang = this.getAttribute('data-l'); scFill(); try { if (opts.onLang) opts.onLang(scLang); } catch (e) {} };
    var r = scEl.querySelector('input');
    function scHear() { try { if (pvVol() <= 0) return; if (!tp) { tp = new Audio(DIR + 'sfx/sfx_companion.mp3'); tp.preload = 'auto'; } tp.volume = pvVol(); tp.currentTime = 0; var pr = tp.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }   /* chạm mức âm lượng: chỉ phát một tiếng chuông ngắn để nghe thử, không phát nhạc */
    r.oninput = function () { scApply(parseInt(r.value, 10)); }; r.onchange = scHear;
    q[0].onclick = function () { scApply(100); scHear(); }; q[1].onclick = function () { scApply(50); scHear(); }; q[2].onclick = function () { scApply(0); };
    scEl.querySelector('.sc-go').onclick = function () { var v = parseInt(r.value, 10); scApply(v); scClose(true); };   /* bấm Bắt đầu hành trình: nhạc hiệu phát lại từ đầu một lần (giống lúc thoát video cốt truyện); đang tắt âm thì im */
    scEl.querySelector('.sc-x').onclick = function () { scClose(); };
    if (!opts.auto) scEl.addEventListener('pointerdown', function (e) { if (e.target === scEl) (window.kdNudge||function(o){try{var c=o.firstElementChild;c&&c.animate&&c.animate([{translate:'0 0'},{translate:'-8px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:280,easing:'ease-out'})}catch(e){}})(scEl); });
    /* lần đầu chưa từng chọn: gợi ý 50% (Vừa vặn); đã chọn rồi thì hiện đúng mức đang dùng */
    var seen = ''; try { seen = ls('kd_sound_seen', ''); } catch (e) {}
    var start = seen === '1' ? scPct() : 50;
    scSync(start); if (seen !== '1' && start !== scPct()) scApply(start);
    scEl.classList.add('on'); document.addEventListener('keydown', scKey, true);
    if (window.__kinPlayed) { pvStop(); }   /* vừa nghe xong nhạc mở màn: bảng im lặng, bài K_Drive_Online chỉ phát khi bấm Bắt đầu hành trình */
    else {
      held = true; if (au && !au.paused) { try { au.pause(); } catch (e) {} }   /* nhạc mở màn nhường chỗ cho bài nghe thử */
      pvStop(); if (pvVol() > 0) pvStart();
    }
    try { scEl.querySelector('.sc-box').focus({ preventScroll: true }); } catch (e) {}
  }
  function autoSoundCheck(opts) {
    var seen = ''; try { seen = ls('kd_sound_seen', ''); } catch (e) {}
    if (ALWAYS_SHOW_SOUND_MODAL || seen !== '1') { opts = opts || {}; opts.auto = true; openSoundCheck(opts); }
  }

  /* ===== Màn chọn âm thanh sau khi đăng nhập ===== */
  function ico(n, z) { try { return window.KDIco ? KDIco.html(n, z) : ''; } catch (e) { return ''; } }

  /* ===== Trailer: khung tranh nhỏ treo trên màn chọn âm thanh; chạm vào thì to ra và tự phát (có tiếng). Không chạm thì thôi.
     File: assets/video/trailer.mp4 (dọc 9:16), ảnh bìa tùy chọn assets/video/trailer_poster.jpg. Chưa có file thì khung không hiện. Mỗi lần vào màn này đều có. ===== */
  var TRAILER_SRC = 'assets/video/trailer.mp4', TRAILER_POSTER = 'assets/video/trailer_poster.jpg';
  function trailerFrame(host) {
    var st = document.createElement('style');
    st.textContent =
      '.kdtv{position:fixed;inset:0;z-index:2147483300;pointer-events:none;font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
      '.kdtv .bd{position:absolute;inset:0;background:rgba(3,2,14,.84);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .3s}' +
      '.kdtv .fr{position:absolute;left:50%;top:calc(max(14px,env(safe-area-inset-top)) + 74px);width:96px;aspect-ratio:9/16;transform:translate(-50%,0);border-radius:14px;padding:3px;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent;' +
      'background:linear-gradient(160deg,#ffe596,#c084fc 55%,#7ce3ff);box-shadow:0 10px 28px rgba(0,0,0,.55),0 0 22px rgba(192,132,252,.45);opacity:0;transition:width .38s cubic-bezier(.2,.8,.2,1),top .38s cubic-bezier(.2,.8,.2,1),border-radius .38s,opacity .35s;animation:kdtvF 4.2s ease-in-out infinite}' +
      '@keyframes kdtvF{0%,100%{transform:translate(-50%,0) rotate(-1.2deg)}50%{transform:translate(-50%,-6px) rotate(1.2deg)}}' +
      '.kdtv.rd .fr{opacity:1}' +
      '.kdtv .in{position:relative;width:100%;height:100%;border-radius:11px;overflow:hidden;background:#0a0620}' +
      '.kdtv video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#0a0620}' +
      '.kdtv .in::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,3,20,0) 45%,rgba(5,3,20,.78));pointer-events:none;transition:opacity .3s}' +
      '.kdtv .pl{position:absolute;left:50%;top:44%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(255,255,255,.92);display:grid;place-items:center;z-index:2;box-shadow:0 0 0 5px rgba(255,255,255,.22);transition:opacity .2s}' +
      '.kdtv .pl svg{margin-left:2px}' +
      '.kdtv .lb{position:absolute;left:0;right:0;bottom:7px;text-align:center;color:#fff;font-weight:700;font-size:11px;z-index:2;text-shadow:0 1px 6px #000;transition:opacity .2s}' +
      '.kdtv .x,.kdtv .bar{display:none}' +
      '.kdtv.open{pointer-events:auto}.kdtv.open .bd{opacity:1}' +
      '.kdtv.open .fr{top:50%;width:min(78vw,calc((100dvh - 150px) * 9 / 16));border-radius:22px;animation:none;transform:translate(-50%,-50%);box-shadow:0 20px 60px rgba(0,0,0,.7),0 0 40px rgba(192,132,252,.4)}' +
      '.kdtv.open .in{border-radius:19px}.kdtv.open .lb{opacity:0}.kdtv.open .pl{opacity:0}.kdtv.open.pa .pl{opacity:1}' +
      '.kdtv.open .x{display:grid;position:absolute;right:-6px;top:-6px;width:38px;height:38px;border-radius:50%;background:#1b1340;border:2px solid #c9b6ff;color:#fff;place-items:center;z-index:4;cursor:pointer;padding:0}' +
      '.kdtv.open .bar{display:flex;position:absolute;left:14px;right:14px;bottom:12px;z-index:3;align-items:center;gap:10px;color:#fff;font-size:12px;font-weight:600}' +
      '.kdtv .bar .tr{flex:1;height:4px;border-radius:4px;background:rgba(255,255,255,.28);overflow:hidden}.kdtv .bar .tr i{display:block;width:0;height:100%;background:#ffd54a}' +
      '.kdtv .hint{position:absolute;left:0;right:0;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 8px);text-align:center;color:rgba(255,255,255,.7);font-size:13px;opacity:0;transition:opacity .3s}.kdtv.open .hint{opacity:1}' +
      '@media (prefers-reduced-motion:reduce){.kdtv .fr{animation:none;transition:opacity .2s}.kdtv .bd{transition:none}}';
    var box = document.createElement('div'); box.className = 'kdtv';
    box.innerHTML = '<div class="bd"></div><div class="fr" role="button" tabindex="0" aria-label="Xem trailer"><div class="in"><video playsinline webkit-playsinline preload="metadata" poster="' + TRAILER_POSTER + '"></video>' +
      '<div class="pl"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1l11 6-11 6z" fill="#2a1a5e"/></svg></div><div class="lb">Trailer</div>' +
      '<button type="button" class="x" aria-label="Đóng"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<div class="bar"><span class="tm">0:00</span><span class="tr"><i></i></span><span class="du">0:00</span></div></div></div><div class="hint">Chạm ra ngoài để đóng</div>';
    var v = box.querySelector('video'), fr = box.querySelector('.fr'), held = false, gone = false;
    function mmss(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
    function hold(h) { if (held === h) return; held = h; try { api.hold(h); } catch (e) {} }
    function close() { try { v.pause(); } catch (e) {} v.muted = true; try { if (v.ended) v.load(); } catch (e) {} hold(false); box.classList.remove('open', 'pa'); }
    function open() {
      if (box.classList.contains('open')) return;
      box.classList.add('open'); box.classList.remove('pa');
      try { if (v.ended) v.currentTime = 0; } catch (e) {}
      v.muted = false; hold(true);
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () { box.classList.add('pa'); });
    }
    function stop(final) { if (gone) return; close(); if (final) { gone = true; box.style.transition = 'opacity .4s'; box.style.opacity = '0'; setTimeout(function () { try { box.remove(); st.remove(); } catch (e) {} }, 700); } }
    fr.addEventListener('click', function (e) {
      if (!box.classList.contains('open')) { open(); return; }
      if (e.target.closest('.x')) { close(); return; }
      if (v.paused) { box.classList.remove('pa'); try { if (v.ended) v.currentTime = 0; } catch (e2) {} var p2 = v.play(); if (p2 && p2.catch) p2.catch(function () {}); } else { v.pause(); }
    });
    fr.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !box.classList.contains('open')) { e.preventDefault(); open(); } });
    box.querySelector('.bd').addEventListener('click', close);
    box.querySelector('.hint').addEventListener('click', close);
    v.addEventListener('pause', function () { if (box.classList.contains('open')) box.classList.add('pa'); });
    v.addEventListener('play', function () { box.classList.remove('pa'); });
    v.addEventListener('ended', function () { box.classList.add('pa'); });
    v.addEventListener('timeupdate', function () { var d = v.duration || 0; box.querySelector('.tr i').style.width = d ? (100 * v.currentTime / d).toFixed(1) + '%' : '0'; box.querySelector('.tm').textContent = mmss(v.currentTime); });
    v.addEventListener('loadedmetadata', function () { box.querySelector('.du').textContent = mmss(v.duration); });
    /* chưa có file trailer thì không hiện khung */
    v.addEventListener('error', function () { try { box.remove(); st.remove(); } catch (e) {} hold(false); });
    v.addEventListener('loadedmetadata', function () { box.classList.add('rd'); });
    document.head.appendChild(st); host.appendChild(box); v.muted = true; v.src = TRAILER_SRC;
    return stop;
  }

  function openChoice(done) {
    if (document.getElementById('kd-snd-choice')) return;
    choiceOn = true; try { if (au && !au.paused) au.pause(); } catch (eP) {}
    var css = document.createElement('style');
    css.textContent = '#kd-snd-choice{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--kd-space,radial-gradient(90% 70% at 50% 40%,#1a1048 0%,#05060f 72%));background-color:#070521;font-family:"Be Vietnam Pro",system-ui,sans-serif;color:#fff;overflow:hidden}' +
      '#kd-snd-choice canvas{position:absolute;left:0;right:0;bottom:0;width:100%;height:46%;opacity:.55;pointer-events:none}' +
      '#kd-snd-choice .b{position:relative;width:min(92vw,380px);text-align:center;padding:20px 16px 14px;border-radius:24px;background:var(--kd-card,rgba(22,17,44,.84));-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(140,200,255,.3);box-shadow:0 0 28px rgba(124,92,255,.28)}' +
      '#kd-snd-choice .ic{line-height:0;filter:drop-shadow(0 0 12px #8a5cff)}' +
      '#kd-snd-choice h2{margin:8px 0 16px;font-size:20px;text-shadow:0 0 14px rgba(159,232,255,.5)}#kd-snd-choice p{margin:0 0 10px;font-size:13px;line-height:1.55;color:rgba(255,255,255,.8)}#kd-snd-choice p.qn{font-weight:500;color:rgba(255,255,255,.88);margin-bottom:14px;font-size:12.5px;text-wrap:balance}' +
      '#kd-snd-choice button.o{display:flex;gap:12px;align-items:center;width:100%;margin:0 0 10px;padding:13px 14px;border-radius:16px;border:1.5px solid rgba(159,232,255,.3);background:rgba(255,255,255,.06);color:#fff;font-weight:700;font-size:14.5px;font-family:inherit;text-align:left;cursor:pointer}' +
      '#kd-snd-choice button.o i{font-style:normal;flex:none;line-height:0}#kd-snd-choice button.q{display:flex;align-items:center;justify-content:center;gap:8px}#kd-snd-choice button.o span{display:block}' +
      '#kd-snd-choice button.o small{display:block;margin-top:3px;font-weight:500;font-size:12px;line-height:1.45;font-family:inherit;color:rgba(255,255,255,.68)}#kd-snd-choice button.o.m{border-color:#ffd54a;background:rgba(255,213,74,.12);box-shadow:0 0 16px rgba(255,213,74,.35)}' +
      '#kd-snd-choice button.q{display:block;width:100%;margin-top:2px;padding:8px;border:0;background:none;color:rgba(255,255,255,.62);font-weight:500;font-size:12.5px;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(255,255,255,.3);font-family:inherit;cursor:pointer}#kd-snd-choice button.q .qe{font-size:15px;line-height:1;margin-right:2px}#kd-snd-choice button.q small{display:block;margin-top:2px;font-weight:400;font-size:11px;line-height:1.4;font-family:inherit;color:rgba(255,255,255,.5)}';
    document.head.appendChild(css); try{if(!document.getElementById('kd-space-css')){var l=document.createElement('link');l.id='kd-space-css';l.rel='stylesheet';l.href='shared/kd_space.css';document.head.appendChild(l);}}catch(e){}
    var el = document.createElement('div'); el.id = 'kd-snd-choice'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.classList.add('kd-space'); el.innerHTML = '<canvas id="kd-snd-wave"></canvas><div class="b"><div class="ic">' + ico('head', 44) + '</div><h2>Âm thanh</h2>' +
      '<button type="button" class="o m" data-m="both"><i>' + ico('note', 30) + '</i><span>Nhạc nền &amp; Hiệu ứng</span></button>' +
      '<button type="button" class="o" data-m="sfx"><i>' + ico('sfx', 30) + '</i><span>Hiệu ứng</span></button>' +
      '<button type="button" class="q" data-m="none">' + '<span class="qe" aria-hidden="true">' + ico('mute', 16) + '</span>Tắt tiếng</button></div>';
    document.body.appendChild(el);
    var tvStop = function () {};   /* đã bỏ khung Trailer (trailerFrame) theo yêu cầu */
    var wave = null;
    try {
      var cv = el.querySelector('canvas'), cx = cv.getContext('2d'), t0 = 0, raf = 0;
      var draw = function (t) {
        if (!document.body.contains(el)) return;
        var w = cv.clientWidth, h = cv.clientHeight, r = window.devicePixelRatio || 1;
        if (cv.width !== w * r) { cv.width = w * r; cv.height = h * r; }
        cx.setTransform(r, 0, 0, r, 0, 0); cx.clearRect(0, 0, w, h);
        for (var k = 0; k < 3; k++) {
          cx.beginPath(); cx.lineWidth = 2; cx.strokeStyle = ['#8a5cff', '#46d8ff', '#ff6fa3'][k];
          for (var x = 0; x <= w; x += 4) { var y = h * (.45 + k * .14) + Math.sin(x / 38 + t / 600 + k * 1.7) * (14 + k * 6) * Math.sin(x / 90 + t / 1400); x ? cx.lineTo(x, y) : cx.moveTo(x, y); }
          cx.stroke();
        }
        raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);
    } catch (e0) {}
    el.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-m]') : null; if (!b) return;
      var m = b.getAttribute('data-m');
      choiceOn = false;
      lsw('kd_snd_chosen', '1'); lsw('kd_sfx_on', m === 'none' ? '1' : '1'); if (ls('kd_sfx_vol', '') === '') lsw('kd_sfx_vol', '0.5');
      if (m === 'none') { api.setMuteAll(true); }
      else {
        muteAll = false; lsw('kd_mute_all', '0');
        if (m === 'both') { if (master < 0.03) { master = DEF_VOL; lsw('kd_bgm_vol', master); } prefOn = true; lsw('kd_bgm_on', '1'); on = true; if (!au) init(); if (au && au.paused && state !== 'missing') play(); }
        else { prefOn = false; lsw('kd_bgm_on', '0'); on = false; if (au) { try { au.pause(); } catch (e2) {} } }
        notify();
      }
      try { tvStop(true); } catch (e6) {}
      try { if (window.KDSfx && m !== 'none') KDSfx.play('tap'); } catch (e3) {}
      /* tối dần: nội dung mờ đi, nền thành đen đặc, rồi mới bàn giao cho cảnh sau (không để lộ màn phía sau) */
      try { el.style.pointerEvents = 'none'; var bb = el.querySelector('.b'), cc = el.querySelector('canvas'); if (bb) { bb.style.transition = 'opacity .55s'; bb.style.opacity = '0'; } if (cc) { cc.style.transition = 'opacity .55s'; cc.style.opacity = '0'; } el.style.transition = 'background .6s'; el.style.background = '#04030c'; } catch (e4a) {}
      setTimeout(function () {
        if (done) try { done(m); } catch (e5) {}
        setTimeout(function () { el.remove(); try { css.remove(); } catch (e4) {} }, 120);
      }, 650);
    });
  }

  var api = {
    /* chạm nút loa: mở thanh chỉnh âm lượng (bản cũ chỉ bật/tắt) */
    toggle: function () { if (btn) togglePanel(btn); else api.toggleMute(); },
    toggleMute: function () {
      if (on) api.setOn(false);
      else { if (master < 0.03) { master = DEF_VOL; lsw('kd_bgm_vol', master); } api.setOn(true); }
    },
    setOn: function (v) {
      prefOn = !!v; lsw('kd_bgm_on', prefOn ? '1' : '0'); on = prefOn && !muteAll;
      if (!au) init();
      if (on) { if (state !== 'missing') { if (au.paused) play(); else fade(eff(), 300); } }
      else if (au) { save(); fade(0, 250); setTimeout(function () { if (!on) au.pause(); }, 270); }
      notify();
    },
    /* 0 = tắt hẳn; lớn hơn 0 = bật và đặt mức. Một mức chung cho cả app. */
    setVolume: function (v) {
      v = parseFloat(v); if (!(v >= 0 && v <= 1)) return;
      master = v; lsw('kd_bgm_vol', v);
      if (v <= 0) { if (on) api.setOn(false); else notify(); return; }
      if (!on) { api.setOn(true); return; }
      if (au && !au.paused) try { au.volume = eff(); } catch (e) {}
      notify();
    },
    volume: function () { return master; },
    /* ===== Hiệu ứng (tiếng phím, Coin, tiếng các bạn) có công tắc và thanh riêng; "Tắt tất cả" làm im cả nhạc lẫn hiệu ứng nhưng giữ nguyên mức đã chọn ===== */
    isMuteAll: function () { return muteAll; },
    setMuteAll: function (v) {
      muteAll = !!v; lsw('kd_mute_all', muteAll ? '1' : '0'); on = prefOn && !muteAll;
      if (!au) init();
      if (on) { if (state !== 'missing') { if (au.paused) play(); else fade(eff(), 300); } }
      else if (au) { save(); fade(0, 250); setTimeout(function () { if (!on) au.pause(); }, 270); }
      try { pvStop(); } catch (e) {}
      notify();
    },
    sfxOn: function () { return ls('kd_sfx_on', '1') !== '0'; },
    setSfxOn: function (v) { lsw('kd_sfx_on', v ? '1' : '0'); notify(); },
    sfxVolume: function () { var v = parseFloat(ls('kd_sfx_vol', '0.5')); return (v >= 0 && v <= 1) ? v : 0.5; },
    setSfxVolume: function (v) { v = parseFloat(v); if (!(v >= 0 && v <= 1)) return; if (v > 0) { lsw('kd_sfx_vol', v); lsw('kd_sfx_on', '1'); } else lsw('kd_sfx_on', '0'); notify(); },   /* kéo về 0 = tắt hiệu ứng (nhớ mức cũ để bật lại) */
    chosen: function () { return ls('kd_snd_chosen', '') === '1'; },
    /* Màn chọn âm thanh (hiện một lần mỗi lần đăng nhập; đăng xuất thì xóa cờ nên lần sau hỏi lại) */
    chooseMode: function (done) { openChoice(done); },
    /* Đã bỏ màn hỏi chọn âm thanh (và khung Trailer đi kèm): mặc định luôn bật Nhạc nền & Hiệu ứng ngay,
       không hỏi người chơi nữa. Người đã tự chọn từ trước (kd_snd_chosen=1, kể cả Tắt tiếng) thì giữ nguyên lựa chọn đó. */
    ensureChoice: function (done) {
      if (api.chosen()) { if (done) done(false); return false; }
      lsw('kd_snd_chosen', '1'); lsw('kd_sfx_on', '1'); if (ls('kd_sfx_vol', '') === '') lsw('kd_sfx_vol', '0.5');
      muteAll = false; lsw('kd_mute_all', '0');
      if (master < 0.03) { master = DEF_VOL; lsw('kd_bgm_vol', master); }
      prefOn = true; lsw('kd_bgm_on', '1');
      api.setOn(true);
      if (done) done('both');
      return false;
    },
    soundCheck: openSoundCheck,          /* mở bảng kiểm tra âm thanh (nút loa ở màn đăng nhập gọi hàm này) */
    autoSoundCheck: autoSoundCheck,      /* tự mở khi vào màn khởi động: theo cờ ALWAYS_SHOW_SOUND_MODAL */
    hold: function (v) {
      held = !!v;
      if (held) { if (au && !au.paused) { fade(0, 250); setTimeout(function () { if (held && au) au.pause(); }, 270); } }
      else if (on && au && au.paused && state !== 'missing') play();
    },
    /* phát lại bài mở màn từ đầu (dùng khi đóng video cốt truyện ở trang đăng nhập). Chỉ có tác dụng khi đang là bài mở màn và người dùng chưa tắt nhạc. */
    replayIntro: function (force) {
      if (force !== true) return;   /* chỉ nút Play của màn mở đầu mới được phát lại; các nơi khác (thoát cốt truyện, đóng bảng, đăng xuất) không phát lại */
      if (!au || curKind !== 'intro' || !on || state === 'missing') return;
      held = false; state = 'idle'; endFading = false;
      try { au.currentTime = 0; } catch (e) {}
      play();
    },
    duck: function () {},          /* không còn tự hạ nhạc nền; giữ lại để mã cũ gọi vào không lỗi */
    attachButton: attachButton,
    time: function () { return au ? (au.currentTime || 0) : 0; },
    isOn: function () { return on && state !== 'missing'; },
    state: function () { return state; },
    track: function () { return cur; },
    kind: function () { return curKind; },
    onChange: function (fn) { listeners.push(fn); },
    debug: function () { return { track: cur, kind: curKind, state: state, paused: au ? au.paused : null, volume: au ? au.volume : null, t: au ? au.currentTime : null, loop: au ? au.loop : null, list: curList() === PLAYLIST_NIGHT ? 'night' : 'day', lyric: lastLyric(), src: au ? au.src : '' }; }
  };
  api.slotTrack = slotTrack;   /* để kiểm tra bài theo giờ */
  window.KDMusic = api;
  if (!window.KDKaraoke && base) { var ks = document.createElement('script'); ks.src = base + 'shared/kd_karaoke.js'; (document.head || document.documentElement).appendChild(ks); }
  if (!script || script.getAttribute('data-auto') !== '0') {
    if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
  }
})();
