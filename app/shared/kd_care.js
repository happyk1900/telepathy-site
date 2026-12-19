/* ===== kd_care.js: LOGIC CHĂM SÓC BẠN ĐỒNG HÀNH (dùng chung Trạm điều phối và trang Bạn đồng hành) =====
   Chỉ chứa dữ liệu và luật: ghi nhận ghé thăm, nhớ bạn, số ly nước, ba bữa ăn, giờ đi ngủ, câu hỏi chăm sóc bản thân trong bong bóng (careAskNow / careAskDone), Coin chăm sóc bản thân.
   Giao diện: bong bóng ở Trạm (tram_dieu_phoi.html), chăm sóc bạn đồng hành ở ban_dong_hanh.html, cài đặt giờ ở nút cài đặt ngoài Trạm.
   Cần có sẵn ở trang nạp file này: getCompanion(), hubToast(msg). Nạp SAU kd_companion.js, kd_closet.js, kdrive_core.js. */
/* ===== CHĂM SÓC BẠN ĐỒNG HÀNH =====
   - Dấu chấm than đỏ trên đầu bạn ấy: nhớ bạn (lâu không ghé thăm), hoặc đang có câu hỏi chờ trả lời.
   - 1-2 ngày không ghé: bạn ấy nhớ. Từ 3 ngày: bạn ấy dỗi và chỉ nói câu làm lành cho tới khi bạn vỗ về hoặc cho uống.
   - Không trừ Coin, không mất chuỗi, không mất gì cả: chỉ là cảm xúc của nhân vật, chạm một cái là hết. */
const CARE_KEY = 'kdrive_care', DRINK_GOAL = 3, DRINK_GAP = 3 * 3600 * 1000;
function dayStr() { const x = (window.kdDayDate?kdDayDate():new Date()); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }   /* sổ ngày chốt đúng 0:00 */
function careGet() { try { return JSON.parse(localStorage.getItem(CARE_KEY) || '{}') || {}; } catch (e) { return {}; } }
function careSet(c) { try { if (window.__kdFrozen) return; localStorage.setItem(CARE_KEY, JSON.stringify(c)); } catch (e) {} }
function careTouch() {            // ghi nhận lần ghé thăm; "nhớ bạn" tính theo giờ thực: từ 30 giờ không ghé (một ngày vắng thật), không phải cứ sang ngày lịch mới
    const c = careGet(), t = dayStr(), now = Date.now(); let ch = false;
    if (c.last !== t) {
        let n = 0;
        if (c.ts) { const hrs = (now - c.ts) / 3.6e6; n = hrs >= 30 ? Math.floor((hrs - 6) / 24) : 0; }   // 30h=1 ngày, 54h=2, 78h=3 (dỗi); dữ liệu cũ chưa có mốc giờ thì không kết luận vắng
        c.away = { d: t, n }; c.last = t; ch = true;
    }
    if (!c.ts || now - c.ts > 60000) { c.ts = now; ch = true; }
    if (ch) careSet(c);
}
function careDrinksToday() { const c = careGet(), t = dayStr(); return (c.drinks && c.drinks.d === t) ? c.drinks : { d: t, n: 0, t: 0 }; }
/* Ngày đầu của người mới: bạn đồng hành không hỏi, không nhắc gì (cờ kd_quiet_day = ngày đó, đặt lúc bắt đầu cài đặt lần đầu) */
function careQuietDay() { try { return localStorage.getItem('kd_quiet_day') === dayStr(); } catch (e) { return false; } }
function careNeed() {
    if (careQuietDay()) return null;
    if (window.KDClock && KDClock.isNight(new Date())) return null;          // ban đêm không thúc giục gì (nhớ bạn, dỗi, khát nước đều để sáng hôm sau)
    const c = careGet(), t = dayStr(), away = (c.away && c.away.d === t) ? c.away.n : 0, calmed = c.calmed === t;
    if (away >= 3 && !calmed) return { kind: 'sulk', n: away };
    if (away >= 1 && !calmed) return { kind: 'miss', n: away };
    return null;   // khát nước không còn là chấm đỏ: nước của bạn chỉ tính theo số ly, hỏi 2 lần trong ngày (careAskNow)
}
/* câu chăm sóc theo giọng riêng của từng nhân vật (kd_companion.js: care_*) */
function careSay(kind, vars, idx) { const id = getCompanion(); try { return idx == null ? KDCompanion.pick('care_' + kind, id, vars) : KDCompanion.pickAt('care_' + kind, id, idx, vars); } catch (e) { return ''; } }
function careLine(nd) {
    if (!nd) return '';
    if (nd.kind === 'thirst') return careSay('thirst', null, new Date().getDate());
    if (nd.kind === 'miss') return careSay(nd.n >= 2 ? 'miss2' : 'miss1');
    return careSay('sulk', { n: nd.n });
}
function careDrank() {            // mỗi lần cho uống (ở đâu cũng tính): cộng ly, đồng thời cũng là làm lành
    const c = careGet(), t = dayStr(), dr = (c.drinks && c.drinks.d === t) ? c.drinks : { d: t, n: 0, t: 0 };
    dr.n++; dr.t = Date.now(); c.drinks = dr; c.calmed = t; careSet(c);
    if (dr.n === DRINK_GOAL && window.KD && KD.earn) setTimeout(() => { const r = KD.earn('care'); if (!(r && (r.gain || r.bonus))) { const m = KD.noCoinMsg && KD.noCoinMsg(); if (m && (!KD.whyNot || KD.whyNot() !== 'done')) hubToast(m); } }, 1800);   // đủ 3 ly: thưởng một lần mỗi ngày
}
/* bạn tự ghi hôm nay: số ly nước đã uống, đã ăn sáng chưa. Chỉ để bạn đồng hành biết quan tâm, không phải lời khuyên y tế */
function careMe() {
    const c = careGet(), t = dayStr(); let m = (c.me && c.me.d === t) ? c.me : { d: t, water: 0, bf: false };
    if (!m.meals) m.meals = {};
    return m;
}
function careMeSet(m) {
    const c = careGet();
    if (c.me && c.me.d && c.me.d !== m.d) {   // sang ngày mới: chép ngày cũ vào sổ lưu để Nhật ký đọc được (giữ 14 ngày)
        c.arch = c.arch || {}; c.arch[c.me.d] = c.me;
        const ks = Object.keys(c.arch).sort(); if (ks.length > 14) ks.slice(0, ks.length - 14).forEach(k => { delete c.arch[k]; });
    }
    c.me = m; careSet(c);
}
function careEv(m, ev) { ev.at = new Date().toISOString(); (m.log = m.log || []).push(ev); }   // sổ sự kiện trong ngày: loại, đáp án, giờ
function selfCoin(src, arg) {   // Coin chăm sóc bản thân: im lặng khi hôm nay đã nhận hoặc hết mức, chỉ báo khi là chế độ chơi thử
    let r = null; try { r = window.KD && KD.earn ? KD.earn(src, arg) : null; } catch (e) { r = null; }
    if (!(r && r.gain) && window.KD && KD.isGuest && KD.isGuest()) hubToast('Chơi thử: không nhận Coin.');
    return r;
}
/* ba bữa: Sáng, Trưa, Tối. Chạm "Đã ăn" trong khung ±30 phút quanh giờ ăn bạn đặt thì +1 Coin. "Bỏ bữa" không Coin, không phạt */
const MEALS = [['sang', 'Sáng', '7:00'], ['trua', 'Trưa', '12:00'], ['toi', 'Tối', '19:00']];
function mealTimes() { let o = {}; try { o = JSON.parse(localStorage.getItem('kdrive_meal_times') || '{}') || {}; } catch (e) { o = {}; } const r = {}; MEALS.forEach(x => { r[x[0]] = /^\d{1,2}:[03]0$/.test(o[x[0]]) ? o[x[0]] : x[2]; }); return r; }
function mealMin(k) { const p = mealTimes()[k].split(':'); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); }
function nowMin() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
function inMealWin(k) { return Math.abs(nowMin() - mealMin(k)) <= 30; }
/* giờ đi ngủ theo đồng hồ chung KDClock (ngày thường và cuối tuần riêng); eveDay = thứ của buổi tối bắt đầu đêm đó */
function bedHourFor(eveDay) { try { return KDClock.bedFor(eveDay); } catch (e) { return (eveDay === 5 || eveDay === 6) ? 1 : 23; } }
function bedDiffs(now) {          // khoảng cách (ms, có dấu) từ bây giờ tới các mốc giờ ngủ quanh hôm nay
    const out = [];
    for (let k = -1; k <= 1; k++) { const t = new Date(now.getTime()); t.setDate(t.getDate() + k); t.setHours(bedHourFor(t.getDay()), 0, 0, 0); out.push(t - now); }
    return out;
}
function bedWinOk() { return bedDiffs(new Date()).some(d => Math.abs(d) <= 30 * 60000); }
function bedInMs() { let b = 1e12; bedDiffs(new Date()).forEach(d => { if (d > 0 && d < b) b = d; }); return b; }
function rmOn(k) { try { return localStorage.getItem('kdrive_rm_' + k) !== '0'; } catch (e) { return true; } }

/* ===== CÂU HỎI CHĂM SÓC BẢN THÂN TRONG BONG BÓNG (thay cho tab "Bản thân") =====
   Bạn đồng hành hỏi đúng lúc: bữa ăn, uống nước, giờ ngủ. Người chơi chỉ chạm ô tích (hoặc "Để sau") là câu hỏi tắt.
   Coin giữ như cũ (kdrive_core SELF: nước đủ mức +3, mỗi bữa +1, ngủ đúng giờ +2; tối đa 8 mỗi ngày). Bỏ qua không mất gì. */
const WATER_GOAL = 5;   // nước tính theo SỐ LY trong ngày (m.water, m.cups giống nhau); đủ 5 ly thì được Coin nước một lần
const CUP_CHIPS = [[0, 'Chưa'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7'], [8, '8+']];
/* ===== LỊCH HỎI TRONG NGÀY (mỗi lúc chỉ một lời, mỗi lời chỉ hỏi một lần, quá khung giờ thì bỏ, không dồn lại) =====
   6h đến 8h  1) ra ngoài hay ở nhà (kèm thời tiết)         [Chuẩn bị đi] [Ở nhà]
   9h          2) ăn sáng   12h  3) ăn trưa   18h30  6) ăn tối   [Ăn rồi] [Chưa ăn] [Bỏ bữa]; "Chưa ăn" thì 30 phút sau hỏi lại đúng một lần [Ăn rồi] [Bỏ bữa]
   14h         4) từ sáng tới giờ uống mấy cốc nước
   14h đến 18h  5) thời tiết lúc đi về (chỉ khi sáng không chọn Ở nhà; trời êm thì im lặng)
   21h (sớm hơn nếu giờ ngủ sớm)  7) hôm nay uống tất cả mấy cốc nước
   30 phút trước giờ ngủ  8) sắp tới giờ ngủ [Chuẩn bị rồi] [Chưa]
   0h đến 5h: im lặng. Câu trả lời ghi vào kdrive_care.me (m.out, m.meals, m.water, m.log) rồi sang Nhật ký lúc chốt ngày. */
const MEAL_ASK = { sang: [9 * 60, 11 * 60, 'ăn sáng'], trua: [12 * 60, 14 * 60, 'ăn trưa'], toi: [18 * 60 + 30, 21 * 60, 'ăn tối'] };   // [giờ bắt đầu hỏi, hết hạn, tên bữa]
const OUT_ASK = [6 * 60, 8 * 60];   /* thời tiết buổi sáng chỉ từ 6h đến 8h */
function careWxLine(w, when) {      // câu thời tiết ngắn; when: 'sang' | 'chieu'
    if (!w) return '';
    const t = w.t != null ? ', ' + w.t + '°' : '';
    if (when === 'chieu') return ({ thunder: 'Chiều nay có giông.', rain: 'Chiều nay có mưa' + t + '.', hot: 'Chiều nay nắng nóng' + (w.t != null ? ' ' + w.t + '°' : '') + '.', cold: 'Chiều nay lạnh' + (w.t != null ? ' ' + w.t + '°' : '') + '.' })[w.k] || '';
    return ({ thunder: 'Hôm nay có giông' + t + '.', rain: 'Hôm nay có mưa' + t + '.', hot: 'Hôm nay nắng nóng' + (w.t != null ? ' ' + w.t + '°' : '') + '.', cold: 'Hôm nay lạnh' + (w.t != null ? ' ' + w.t + '°' : '') + '.', fog: 'Hôm nay có sương mù.', ok: 'Hôm nay trời dễ chịu' + t + '.' })[w.k] || '';
}
const CARE_REMIND = { thunder: 'Có giông, đi cẩn thận nhé.', rain: 'Nhớ mang áo mưa nhé.', hot: 'Nắng nóng, nhớ mang mũ, áo chống nắng và nước nhé.', cold: 'Nhớ mặc ấm nhé.', fog: 'Đi đường cẩn thận nhé.' };
const CARE_REMIND_EVE = { thunder: 'Đi về cẩn thận nhé.', rain: 'Đi về nhớ mang áo mưa nhé.', hot: 'Đi về nhớ mang mũ, áo chống nắng và nước nhé.', cold: 'Nhớ mặc ấm khi đi về nhé.' };
function careEveStart() {          // giờ hỏi tổng số cốc nước: 21h, sớm lại nếu giờ ngủ sớm (từ 18h đến 22h thì hỏi trước giờ ngủ 90 phút)
    let bh = 23; try { bh = bedHourFor(new Date().getDay()); } catch (e) {}
    return (bh >= 18 && bh <= 22) ? bh * 60 - 90 : 21 * 60;
}
/* câu "ra ngoài" hỏi ngay khi bắt đầu ngày mới: ngày thường 6h đến 8h; ngày kế sau ca tối/ca đêm thì tính từ lúc ngủ dậy (mốc dayStart của KDShift), 2 tiếng đầu */
function careOutDue(n) {
    try {
        if (window.KDShift) {
            const now = new Date(), c = KDShift.ctx(now), y = new Date(c.D.getFullYear(), c.D.getMonth(), c.D.getDate() - 1);
            if (KDShift.kindOn(y) !== 'day') { const s = (now.getTime() - KDShift.dayStart(now)) / 60000; return s >= 0 && s < 120; }
        }
    } catch (e) {}
    return n >= OUT_ASK[0] && n < OUT_ASK[1];
}
/* lúc chưa đến câu hỏi nào, widget không còn giữ câu trạng thái cũ (Vô Ngã...): hiện thời tiết hôm nay và giờ hỏi kế tiếp */
function careNextHint() {
    try {
        if (!rmOn('meal')) return '';
        const m = careMe(), n = nowMin();
        for (const id of ['sang', 'trua', 'toi']) {
            const W = MEAL_ASK[id], st = m.meals[id];
            if (st === 1 || st === 2) continue;
            if (n < W[0]) { const h = Math.floor(W[0] / 60), mi = W[0] % 60; return h + ' giờ' + (mi ? ' ' + mi : '') + ' mình hỏi bạn ' + W[2] + ' nhé.'; }
        }
    } catch (e) {}
    return '';
}
/* Lời của bạn đồng hành lúc chưa có câu hỏi nào. Theo giờ trong ngày:
   6h đến 8h: thời tiết hôm nay | 14h đến 18h: thời tiết lúc đi về | từ 20h: nhắc vào Nhật ký, nhập đủ bữa ăn, chỉnh số liệu
   Còn lại: một câu động viên làm nhiệm vụ thể lực theo mức chơi (Khởi động 5 phút...). 7 ngày đầu nhắc suốt ngày; sau đó chỉ buổi chiều tối.
   Các câu hỏi ăn uống, nước, giờ ngủ vẫn đứng trước (careAskNow). */
function physUndone() {
    try {
        if (!window.KDDaily || !KDDaily.hasLevel()) return false;
        return KDDaily.list().some(k => (k.id === 'move' || k.id === 'steps' || k.id === 'hr') && k.st === 'todo');
    } catch (e) { return false; }
}
function careIdleLine() {
    const now = new Date(), hr = now.getHours(), n = hr * 60 + now.getMinutes();
    if (hr < 5) return 'Chúc bạn nghỉ ngơi thật tốt.';
    const rot = Math.floor(Date.now() / (20 * 60000));
    if (n >= 20 * 60) {
        let miss = false; try { const m = careMe(); miss = ['sang', 'trua', 'toi'].some(id => !(m.meals[id] === 1 || m.meals[id] === 2)); } catch (e) {}
        return miss ? 'Cuối ngày, vào Nhật ký nhập nốt nhé.' : 'Cuối ngày, vào Nhật ký xem lại nhé.';
    }
    if (hr >= 6 && hr < 8) { let w = ''; try { w = careWxLine(careWx(), 'sang'); } catch (e) {} if (w) return w; }
    if (hr >= 14 && hr < 18) {
        let w = null; try { w = window.KDWeather ? KDWeather.evening() : null; } catch (e) {}
        if (w) return careWxLine(w, 'chieu') ? careWxLine(w, 'chieu') + ' ' + (CARE_REMIND_EVE[w.k] || '') : 'Chiều nay thời tiết ổn, đi về nhẹ nhàng nhé.';
    }
    let learn = true; try { learn = KDriveCore.inLearning(); } catch (e) {}
    if (physUndone() && (learn || (hr >= 14 && hr < 20))) {
        let mn = 5, watch = false; try { mn = KDriveCore.levelMin(); watch = KDriveCore.getDevices().watch === true; } catch (e) {}
        const L = watch
            ? ['Cố đạt bước chân và nhịp tim nhé.', 'Đi bộ một chút cho đủ bước nhé.', 'Vận động nhẹ một lát nhé.']
            : ['Bạn ơi, cố gắng hoàn thành nhiệm vụ thể lực nhé. Chỉ ' + mn + ' phút thôi, đừng trì hoãn nữa.', 'Nhiệm vụ thể lực hôm nay chỉ ' + mn + ' phút thôi. Làm ngay cho nhẹ người nhé.', 'Còn nhiệm vụ thể lực chưa xong. ' + mn + ' phút thôi, bạn làm được mà.'];
        return L[rot % L.length];
    }
    return hr >= 10 && !physUndone() ? 'Xong thể lực, giữ nhịp tốt.' : 'Mình ở đây cùng bạn.';
}
function careAskNow() {
    if (careQuietDay()) return null;
    try { if (typeof window.kdSetupOn === 'function' && window.kdSetupOn()) return null; } catch (e) {}   /* đang trong luồng cài đặt lần đầu: bạn đồng hành chưa hỏi gì */
    if (window.KDClock && KDClock.isNight(new Date())) return null;
    const m = careMe(), n = nowMin(), lt = m.later || {};
    const bed = careBedAsk(); if (bed) return bed;
    if (rmOn('meal')) {
        for (const id of ['sang', 'trua', 'toi']) {
            const W = MEAL_ASK[id], st = m.meals[id];
            if (st === 1 || st === 2) continue;
            if (st === 3) {   // đã trả lời "Chưa ăn": 30 phút sau hỏi lại một lần rồi thôi
                if (lt[id] && !(m.again || {})[id] && Date.now() - lt[id] >= 30 * 60000 && n < W[1] + 60)
                    return { k: 'meal_' + id, t: 'Bây giờ bạn ' + W[2] + ' chưa?', btns: [[1, 'Ăn rồi'], [2, 'Bỏ bữa']], yes: 'Ăn rồi', no: 'Bỏ bữa' };
                continue;
            }
            if (n >= W[0] && n < W[1])
                return { k: 'meal_' + id, t: 'Bạn ' + W[2] + ' chưa?', btns: [[1, 'Ăn rồi'], [3, 'Chưa ăn'], [2, 'Bỏ bữa']], yes: 'Ăn rồi', no: 'Chưa ăn' };
        }
    }
    if (rmOn('water')) {
        const cq = m.cq || {}, es = careEveStart();
        if (cq['21'] == null && n >= es && n < es + 90) return { k: 'cups_21', t: 'Hôm nay bạn uống tất cả mấy cốc nước?', chips: CUP_CHIPS };
        if (cq['14'] == null && n >= 14 * 60 && n < 16 * 60) return { k: 'cups_14', t: 'Từ sáng tới giờ bạn uống mấy cốc nước rồi?', chips: CUP_CHIPS };
    }
    if (!m.out && careOutDue(n)) {
        const w = careWx(), ln = careWxLine(w, 'sang');
        return { k: 'out', t: ln ? ln + ' Bạn có ra ngoài không?' : 'Hôm nay bạn có ra ngoài không?', btns: [[1, 'Chuẩn bị đi'], [0, 'Ở nhà']], yes: 'Chuẩn bị đi', no: 'Ở nhà' };
    }
    /* máy có số liệu mà anh đã khai không có thiết bị: hỏi lại một lần, không tự đổi luồng */
    if (n >= 9 * 60 && n < 20 * 60) {
        let ds = {}; try { ds = KDriveCore.devSeen(); } catch (e) {}
        if (ds.watch) return { k: 'dev_watch', t: 'Máy có số nhịp tim hoặc giấc ngủ. Bạn có đeo đồng hồ không?', btns: [[1, 'Có đeo'], [0, 'Không']], yes: 'Có đeo', no: 'Không' };
        if (ds.scale) return { k: 'dev_scale', t: 'Máy có số cân nặng. Bạn có cân tự ghi không?', btns: [[1, 'Có cân'], [0, 'Không']], yes: 'Có cân', no: 'Không' };
    }
    /* có khai báo đồng hồ mà 3 ngày liền không nhận được số liệu từ máy: hỏi một lần mỗi ngày cho tới khi trả lời */
    if (n >= 9 * 60 && n < 20 * 60) {
        let gone = 0; try { gone = KDriveCore.watchGoneDays(); } catch (e) {}
        if (gone >= 3) return { k: 'watch_gone', t: 'Bạn còn đeo đồng hồ không?', btns: [[1, 'Còn đeo'], [0, 'Không đeo nữa']], yes: 'Còn đeo', no: 'Không đeo nữa' };
    }
    return null;
}
function careWx() { try { return window.KDWeather ? KDWeather.today() : null; } catch (e) { return null; } }
/* lời báo không có ô trả lời (thời tiết lúc đi về): hiện một lần trong khung 14h đến 18h, trời êm hoặc sáng chọn Ở nhà thì im lặng */
function careNotice() {
    if (careQuietDay()) return null;
    try { if (typeof window.kdSetupOn === 'function' && window.kdSetupOn()) return null; } catch (e) {}
    if (window.KDClock && KDClock.isNight(new Date())) return null;
    const m = careMe(), n = nowMin();
    /* cảnh báo của AI (chạy trên máy, chỉ nói về thói quen): tối đa một lần mỗi ngày, ban ngày */
    if (n >= 9 * 60 && n < 20 * 60 && !(m.seen && m.seen.ai_warn)) { let w = null; try { w = KDriveCore.aiWarn(); } catch (e) {} if (w) return { k: 'ai_warn', t: w }; }
    if (m.out === 'home' || (m.seen && m.seen.wx_eve) || n < 14 * 60 || n >= 18 * 60) return null;
    let w = null; try { w = window.KDWeather ? KDWeather.evening() : null; } catch (e) {}
    const ln = careWxLine(w, 'chieu'); if (!ln) return null;
    return { k: 'wx_eve', t: ln + ' ' + CARE_REMIND_EVE[w.k] };
}
function careSeen(k) { const m = careMe(); m.seen = m.seen || {}; if (m.seen[k]) return; m.seen[k] = 1; careEv(m, { k: 'notice', id: k, a: 'seen' }); careMeSet(m); }
function careBedAsk() {
    if (careQuietDay()) return null;
    if (!rmOn('meal')) return null;
    const m = careMe(), sk = m.skip || {};
    if (m.bed || sk.bed) return null;
    if (bedInMs() <= 30 * 60000) return { k: 'bed', t: 'Sắp tới giờ ngủ rồi, bạn chuẩn bị đi ngủ nhé.', yes: 'Chuẩn bị rồi', no: 'Chưa' };
    return null;
}
/* NƠI DUY NHẤT ghi số ly nước hôm nay. src: '14' | '21' (câu hỏi bong bóng) | 'task' (việc nhỏ "Đã uống") */
function careCups(n, src) {
    const m = careMe(), prev = m.water || 0; m.cq = m.cq || {};
    if (src === '14' || src === '21') m.cq[src] = n;
    m.water = n; m.cups = n;
    careEv(m, { k: 'water', id: String(src), a: 'done', n }); careMeSet(m);
    if (prev < WATER_GOAL && n >= WATER_GOAL) selfCoin('self_water');
}
/* trả lời: ăn v = 1 rồi, 3 chưa ăn, 2 bỏ bữa (v = 0 từ widget: lần đầu là chưa ăn, lần hỏi lại là bỏ bữa); ra ngoài v = 1 đi, 0 ở nhà; số ly v là số ly; giờ ngủ v = 1 chuẩn bị rồi, 0 chưa */
function careAskDone(k, v) {
    const m = careMe(); m.skip = m.skip || {};
    if (k.indexOf('meal_') === 0) {
        const id = k.slice(5), again = m.meals[id] === 3;
        if (v === 0) v = again ? 2 : 3;
        if (v === 1) { m.meals[id] = 1; if (id === 'sang') m.bf = true; careEv(m, { k: 'meal', id, a: 'done' }); careMeSet(m); selfCoin('self_meal', id); }
        else if (v === 3 && !again) { m.meals[id] = 3; (m.later = m.later || {})[id] = Date.now(); careEv(m, { k: 'meal', id, a: 'later' }); careMeSet(m); }
        else { m.meals[id] = 2; m.skip[k] = 1; if (again) (m.again = m.again || {})[id] = 1; careEv(m, { k: 'meal', id, a: 'skip' }); careMeSet(m); }
    } else if (k.indexOf('cups_') === 0) {
        careCups(Math.max(0, parseInt(v, 10) || 0), k.slice(5));   // v ở đây là SỐ LY, không phải có/không
    } else if (k === 'out') {
        const w = careWx(); m.out = v ? 'out' : 'home'; if (w) m.wx = { k: w.k, t: w.t };
        careEv(m, { k: 'out', a: m.out, wx: w ? w.k : undefined, t: w && w.t != null ? w.t : undefined }); careMeSet(m);
        if (v && w && CARE_REMIND[w.k]) hubToast(CARE_REMIND[w.k]);
    } else if (k === 'dev_watch' || k === 'dev_scale') {
        careEv(m, { k: k, a: v ? 'yes' : 'no' }); careMeSet(m);
        try { KDriveCore.devSeenAnswer(k === 'dev_watch' ? 'watch' : 'scale', !!v); hubToast(v ? 'Đã chuyển sang ' + (k === 'dev_watch' ? 'luồng có đồng hồ.' : 'luồng có cân.') : 'Giữ nhập tay.'); } catch (e) {}
    } else if (k === 'watch_gone') {
        careEv(m, { k: 'watch_gone', a: v ? 'still' : 'gone' }); careMeSet(m);
        try {
            if (v) { KDriveCore.watchStillOn(); hubToast('Đồng hồ cần đồng bộ sang Health Connect nhé.'); }
            else { KDriveCore.setDevices(false, undefined); hubToast('Đã chuyển sang nhập tay.'); }
        } catch (e) {}
    } else if (k === 'bed') {
        if (v) { m.bed = 1; careEv(m, { k: 'bed', a: 'done' }); careMeSet(m); if (bedWinOk()) selfCoin('self_sleep'); else hubToast('Đã ghi.'); }
        else { m.skip.bed = 1; careEv(m, { k: 'bed', a: 'skip' }); careMeSet(m); }
    }
}
/* các ô chọn giờ dùng chung cho màn nhập thông tin và cài đặt: kind = 'bed' | 'wake' */
function sleepOpts(kind, cur, we) {
    const o = kind === 'bed'
        ? [['auto', we ? 'Tự động (1h sáng)' : 'Tự động (23h)'], ['21', '21 giờ'], ['22', '22 giờ'], ['23', '23 giờ'], ['0', '0 giờ (nửa đêm)']].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(h => [String(h), h + ' giờ sáng']))
        : [['auto', 'Tự động (5h sáng)']].concat([4, 5, 6, 7, 8, 9, 10].map(h => [String(h), h + ' giờ sáng']), [11, 12, 13, 14, 15, 16, 17, 18].map(h => [String(h), h + ' giờ' + (h === 12 ? ' (trưa)' : h < 12 ? ' sáng' : ' chiều')]));
    return o.map(x => `<option value="${x[0]}"${x[0] === cur ? ' selected' : ''}>${x[1]}</option>`).join('');
}
try { if (window.KDCloset && KDCloset.onUse) KDCloset.onUse(function () { careDrank(); }); } catch (e) {}
