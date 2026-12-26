/* K-DRIVE · Level và việc nhỏ hằng ngày (chấm đỏ trên quả cầu)
   - 9 Level theo số ngày Vô Ngã (không tự chọn). Level quyết định số liệu của từng việc (ví dụ vận động 5 đến 20 phút). Bảng số nằm ở KDriveCore (LV_*, STEP_TABLE, HR_PCT).
   - Level của ngày chốt từ số ngày TRƯỚC hôm nay và lưu trong kdrive_daily.lv, nên đạt Vô Ngã giữa ngày không làm mục tiêu hôm đó tăng.
   - Việc xếp từ dễ đến khó, mỗi việc chỉ có "Làm ngay", không có nút bỏ qua: phải làm xong mới tính, thiếu việc thì chưa đạt Vô Ngã.
   - Mỗi ngày đặt lại từ đầu (đổi theo ngày của máy). Không hứa kết quả cơ thể, chỉ nói việc và thời lượng. */
(function () {
  'use strict';
  if (window.KDDaily) return;
  var K_LV = 'kdrive_level', K_ST = 'kdrive_daily';
  var LV = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return { id: n, name: 'Level ' + n }; });
  /* Phần thưởng nhân vật theo Level: lấy từ bảng duy nhất ở kdrive_brain.js (LV_CHAR) và tên trong kdrive_mascots.js; không giữ bảng riêng.
     Baby Boo, Kairos, Kuro được tặng thẳng bởi kd_charsync.js ("gặp"); các bạn còn lại mở khóa ở cửa hàng khi đủ ngày ("mở khóa"). */
  function rwId(n) { try { for (var m = n | 0; m >= 1 && m <= 9; m++) { var c = KDriveCore.lvChar(m); if (c) return c; } } catch (e) {} return ''; }
  function rwName(n) { var id = rwId(n), m = id && window.KD_MASCOTS && KD_MASCOTS[id]; return m ? m.name : ''; }
  function rwAuto(n) { var id = rwId(n), m = id && window.KD_MASCOTS && KD_MASCOTS[id]; return !!(m && m.auto); }
  function rwVerb(n) { return 'gặp'; }   /* mọi nhân vật đều "gặp" (bạn tặng thẳng hay bạn mua ở cửa hàng khi đủ ngày) */
  var HL_NAME = 'Hắc Long Thần';
  function tb(id) { try { return KDriveCore.fixedGoals(id); } catch (e) { return { water: 4, breath: 1, move: 5, steps: 2000, hr: 110 }; } }

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function today() { var d = (window.kdDayDate?kdDayDate():new Date()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function hasLevel() { var v = ls(K_LV); return /^[1-9]$/.test(v || '') || v === 'easy' || v === 'mid' || v === 'hard'; }   /* mức cũ (easy, mid, hard) vẫn tính là đã qua bước chọn; Level thật tính lại từ số ngày */
  function dayLv() { try { return KDriveCore.lvFromDays(KDriveCore.vnDaysBefore()); } catch (e) { return 1; } }
  function level() {
    if (!hasLevel()) return dayLv();
    var n = state().lv, cur = ls(K_LV);
    if (cur !== String(n)) { lset(K_LV, String(n)); if (/^[1-9]$/.test(cur || '')) setTimeout(function () { try { window.dispatchEvent(new Event('kd-level')); } catch (e) {} }, 0); }
    return n;
  }
  function levelName(id) { return 'Level ' + (id || level()); }
  /* bắt đầu hành trình: ghi Level hiện tại (không còn bước chọn mức) */
  function setLevel() { lset(K_LV, String(dayLv())); stop(); var s = state(); s.t = null; save(s); try { window.dispatchEvent(new Event('kd-level')); } catch (e) {} }

  function state() {
    var o = null; try { o = JSON.parse(ls(K_ST) || 'null'); } catch (e) { o = null; }
    if (!o || o.d !== today()) o = { d: today(), done: [], skip: [], t: null, dm: {}, lv: dayLv() };
    if (!(o.lv >= 1 && o.lv <= 9)) o.lv = dayLv();
    if (!o.dm) { o.dm = {}; legacyFix(o); }
    return o;
  }
  /* Việc "Vận động" chỉ tính đúng chế độ đã làm nó: bấm giờ xong lúc có đồng hồ ('w') không được tính khi chuyển sang nhập tay ('m') và ngược lại.
     Bản cũ không ghi chế độ: dấu "Vận động xong" cũ coi như không hợp lệ, và gỡ luôn phần check-in đi bộ/tập mà app đã tự ghi theo nó. */
  function legacyFix(o) {
    try {
      if (o.done.indexOf('move') >= 0 || o.skip.indexOf('move') >= 0) {
        var hadDone = o.done.indexOf('move') >= 0;
        o.done = o.done.filter(function (x) { return x !== 'move'; }); o.skip = o.skip.filter(function (x) { return x !== 'move'; });
        if (hadDone) {
          var c = JSON.parse(ls('kdrive_ci2') || 'null');
          if (c && c.walk >= 2 && c.ex === 2 && c.d === (window.kdDayDate ? kdDayDate() : new Date()).toDateString()) {
            delete c.walk; delete c.ex; lset('kdrive_ci2', JSON.stringify(c));
            if (ls('kdrive_hr_from_ex') === '1') { lset('kdrive_live_hr', '0'); try { localStorage.removeItem('kdrive_src_hr'); localStorage.removeItem('kdrive_hr_from_ex'); localStorage.removeItem('kdrive_live_hr_at'); } catch (e) {} }
          }
        }
      }
      lset(K_ST, JSON.stringify(o));
    } catch (e) {}
  }
  function modeTag() { return watchOn() ? 'w' : 'm'; }
  function save(s) { s.n = watchOn() ? 5 : undefined; lset(K_ST, JSON.stringify(s)); }   /* n=5: ngày có đồng hồ (Đi bộ + Nhịp tim thay cho Vận động) */
  function watchOn() { try { return !!(window.KDriveCore && KDriveCore.getDevices && KDriveCore.getDevices().watch === true); } catch (e) { return false; } }

  function goals(id) { try { return window.KDriveCore && KDriveCore.levelGoals ? KDriveCore.levelGoals(id) : null; } catch (e) { return null; } }
  function nf(n) { return Number(n).toLocaleString('vi-VN'); }
  function web() { return !!window.KD_WEB; }   /* bản web: không đếm được bước chân */
  function sample(id) {
    var g = web() ? null : goals(id);
    if (g && watchOn()) return 'Đi bộ ' + nf(g.steps) + ' bước • Nhịp tim trên ' + g.hr + ' • Uống ' + tb(id).water + ' ly nước (1 ngày) • Thở sâu ' + tb(id).breath + ' phút';
    if (g) return 'Tập ' + tb(id).move + ' phút • Đi bộ ' + nf(g.steps) + ' bước • Uống ' + tb(id).water + ' ly nước (1 ngày) • Thở sâu ' + tb(id).breath + ' phút';
    return 'Tập ' + tb(id).move + ' phút • Uống ' + tb(id).water + ' ly nước (1 ngày) • Thở sâu ' + tb(id).breath + ' phút';
  }

  function mi(n) { return window.KDIco ? KDIco.html(n, 13) : ''; }
  function sampleShort(id) {   /* HTML: icon loại 1 thay emoji màu. Luồng có đồng hồ (B, A): bước chân và nhịp tim thay cho số phút tập */
    var g = web() ? null : goals(id);
    if (g && !watchOn()) return mi('clock') + ' ' + tb(id).move + 'p &bull; ' + mi('shoe') + ' ' + nf(g.steps) + ' &bull; ' + mi('drop') + ' ' + tb(id).water + ' ly &bull; ' + mi('wind') + ' Thở ' + tb(id).breath + 'p';
    if (g) return mi('shoe') + ' ' + nf(g.steps) + ' &bull; ' + mi('heart') + ' ' + g.hr + ' &bull; ' + mi('drop') + ' ' + tb(id).water + ' ly &bull; ' + mi('wind') + ' Thở ' + tb(id).breath + 'p';
    return mi('clock') + ' ' + tb(id).move + 'p &bull; ' + mi('drop') + ' ' + tb(id).water + ' ly (1 ngày) &bull; ' + mi('wind') + ' Thở ' + tb(id).breath + 'p';
  }

  /* Danh sách việc theo mức, xếp từ dễ đến khó */
  function tasks(id) {
    id = id || level();
    var mv = watchOn()
      ? [{ id: 'steps', t: 'Bước chân', d: 'Đồng hồ tự ghi bước chân', kind: 'auto', go: '' },
         { id: 'hr', t: 'Vận động', d: 'Đồng hồ tự đo nhịp tim', kind: 'auto', go: '' }]
      : [{ id: 'move', t: 'Vận động', d: tb(id).move + ' phút, đi bộ hoặc giãn người', kind: 'timer', min: tb(id).move, go: 'Làm ngay' },
         { id: 'steps', t: 'Bước chân', d: 'Điện thoại tự đếm bước', kind: 'phone', go: 'Bật đếm bước' }];   /* không đồng hồ: bước chân là việc riêng, do điện thoại đếm, không tự khai */
    return [
      { id: 'water', t: 'Uống nước', d: tb(id).water + ' ly nước (1 ngày)', kind: 'count', n: tb(id).water, go: 'Đã uống' },
      { id: 'breath', t: 'Thở sâu', d: tb(id).breath + ' phút, thở chậm', kind: 'timer', min: tb(id).breath, go: 'Làm ngay' },
      { id: 'log', t: 'Ghi chỉ số hôm nay', d: 'Giấc ngủ và cân nặng', kind: 'log', go: 'Làm ngay' }
    ].concat(mv);
  }

  /* auto(id) trả true nếu việc đó đã làm xong ở chỗ khác (ví dụ đã ghi đủ chỉ số hôm nay) */
  function list(auto) {
    if (!hasLevel()) return [];
    var s = state(), now = Date.now();
    if (s.t && s.t.end <= now) { if (s.done.indexOf(s.t.id) < 0) s.done.push(s.t.id); s.dm[s.t.id] = s.t.w || modeTag(); s.t = null; save(s); }
    return tasks().map(function (k) {
      var okMode = k.id !== 'move' || s.dm.move === modeTag();   /* Vận động xong ở chế độ khác thì không tính */
      var st = okMode && s.done.indexOf(k.id) >= 0 ? 'done' : 'todo';   /* không còn "bỏ qua": dấu bỏ qua cũ trong máy được coi như chưa làm */
      k.byAuto = false;
      if (st === 'done' && k.id === 'log' && auto) { try { if (!auto(k.id, k)) st = 'todo'; } catch (e) {} }   /* Ghi chỉ số: dấu xong cũ chỉ đúng khi giấc ngủ và cân nặng thật sự đã nhập; lưu cân nặng xong mà còn thiếu giấc ngủ thì vẫn là chưa xong */
      if (st === 'todo' && auto) { try { if (auto(k.id, k)) { st = 'done'; k.byAuto = true; } } catch (e) {} }
      k.st = k.info ? 'info' : st; k.run = (s.t && s.t.id === k.id) ? s.t.end : 0;
      return k;
    }).filter(function (k) { return !k.hide && !(web() && k.id === 'steps'); });   /* việc tự ẩn (vd luồng đủ thiết bị khi máy đã gửi đủ): không hiện, không tính vào tổng */
  }
  function left(auto) { return list(auto).filter(function (k) { return k.st === 'todo'; }).length; }

  /* tiến độ hôm nay: tổng số việc, số việc đã xong (bỏ qua không tính là xong) */
  function stats(auto) { var l = list(auto).filter(function (k) { return k.st !== 'info'; }), d = l.filter(function (k) { return k.st === 'done'; }).length; return { total: l.length, done: d, all: l.length > 0 && d === l.length }; }
  function allDone(auto) { return stats(auto).all; }

  function mark(id, how) {
    var s = state(); s.done = s.done.filter(function (x) { return x !== id; }); s.skip = s.skip.filter(function (x) { return x !== id; });
    if (how === 'done') s.done.push(id); else if (how === 'skip') s.skip.push(id);
    s.dm[id] = modeTag();
    if (s.t && s.t.id === id) s.t = null;
    save(s);
    try { window.dispatchEvent(new Event('kd-daily')); } catch (e) {}
  }
  function startTimer(id, min) { var s = state(), n = Date.now(); s.t = { id: id, end: n + min * 60000, w: modeTag(), st: n, m: min * 60000 }; save(s); try { window.dispatchEvent(new Event('kd-timer')); } catch (e) {} return s.t.end; }   /* hộp đếm ngược (kd_cdbox.js) nghe kd-timer */

  /* ---------- giao diện ---------- */
  var CSS =
    '.kdd{margin:0 0 14px;padding:14px 14px 12px;border-radius:22px;background:linear-gradient(180deg,#241c52,#16122c);border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 26px rgba(20,10,60,.28);color:#fff;font-family:"Be Vietnam Pro",system-ui,sans-serif;text-align:left}' +
    '.kdd-wel{margin:0 0 12px;padding:12px 12px 12px;border-radius:18px;background:rgba(255,201,60,.1);border:1px solid rgba(255,201,60,.32)}' +
    '.kdd-wel{animation:kddWelIn .6s ease .9s both,kddWelGlow 1.7s ease-in-out 1.5s 6}@keyframes kddWelIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}@keyframes kddWelGlow{0%,100%{border-color:rgba(255,201,60,.32);box-shadow:0 0 0 0 rgba(255,201,60,0)}50%{border-color:rgba(255,224,130,.95);box-shadow:0 0 0 3px rgba(255,201,60,.28),0 0 18px rgba(255,201,60,.45)}}@media (prefers-reduced-motion:reduce){.kdd-wel{animation:none}}' +
    '.kdd-wel b{display:block;font:800 16px/1.25 "Be Vietnam Pro",system-ui,sans-serif;color:#FFE082;text-wrap:balance}' +
    '.kdd-wel p{margin:5px 0 0;font:500 13px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#DDD6F7;text-wrap:pretty}' +
    '.kdd-wel i{display:inline-block;margin-top:8px;padding:5px 12px;border-radius:99px;background:linear-gradient(90deg,#FF9900,#FFD000);color:#2A1400;font:800 13px/1 "Be Vietnam Pro",system-ui,sans-serif;font-style:normal}' +
    '.kdd-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}' +
    '.kdd-hd h4{margin:0;font:800 16px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#fff}' +
    '.kdd-lv{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:99px;border:1px solid rgba(255,201,60,.5);background:rgba(255,201,60,.12);color:#FFE082;font:800 12.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
    '.kdd-cnt{font:700 14px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#fff}' +
    '.kdd-row{display:flex;align-items:center;gap:10px;padding:11px 10px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);margin-top:8px}' +
    '.kdd-row .n{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.1);font:800 13px "Be Vietnam Pro",system-ui,sans-serif;color:#FFE4A8}' +
    '.kdd-row .tx{flex:1;min-width:0}.kdd-row .tx b{display:block;font:700 14.5px/1.25 "Be Vietnam Pro",system-ui,sans-serif;color:#fff}' +
    '.kdd-row .tx small{display:block;margin-top:2px;font:500 12px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#B0AEC7;text-wrap:pretty}' +
    '.kdd-ac{flex:none;display:flex;flex-direction:column;gap:4px;align-items:stretch}' +
    '.kdd-go{height:34px;padding:0 12px;border-radius:99px;border:0;background:linear-gradient(180deg,#FFE677 0%,#FFC21F 50%,#FF9A00 100%);box-shadow:inset 0 2px 0 rgba(255,255,255,.7),inset 0 -2px 0 rgba(160,70,0,.28),0 3px 0 #B4620A,0 6px 10px rgba(255,140,0,.28);transition:transform .08s,box-shadow .08s;color:#2A1400;font:800 13px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
    '.kdd-go:active{transform:translateY(2px);box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 1px 0 #B4620A}' +
    '.kdd-go.run{background:rgba(255,255,255,.12);box-shadow:none;color:#FFE082;cursor:default;font-variant-numeric:tabular-nums}' +
    '.kdd-sk{height:26px;border:0;background:transparent;color:#B0AEC7;font:600 12px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;text-decoration:underline;text-underline-offset:3px}' +
    '.kdd-row.done{border-color:rgba(74,222,128,.4);background:rgba(74,222,128,.08)}.kdd-row.done .n{background:#2f9e5f;color:#fff}' +
    '.kdd-row.skip{opacity:.5}.kdd-st{flex:none;font:700 12px "Be Vietnam Pro",system-ui,sans-serif;color:#86EFAC}.kdd-row.skip .kdd-st{color:#B0AEC7}.kdd-st.kdd-wa{color:#FFC93C}' +
    '.kdd-note{display:flex;align-items:center;gap:10px;margin:12px 0 0;padding:11px 14px;border-radius:14px;background:linear-gradient(135deg,rgba(255,224,130,.16),rgba(255,224,130,.05));border:1px solid rgba(255,224,130,.34);font:700 13.5px/1.35 "Be Vietnam Pro",system-ui,sans-serif;color:#FFE082;text-wrap:balance}.kdd-note i{flex:none;width:8px;height:8px;border-radius:50%;background:#FFE082;box-shadow:0 0 10px rgba(255,224,130,.8)}.kdd-note.bad{background:linear-gradient(135deg,rgba(255,92,120,.2),rgba(255,92,120,.06));border-color:rgba(255,92,120,.5);color:#FF9DB0}.kdd-note.bad i{background:#FF5C78;box-shadow:0 0 10px rgba(255,92,120,.85)}.kdd-note.ok{background:linear-gradient(135deg,rgba(76,217,130,.2),rgba(76,217,130,.06));border-color:rgba(76,217,130,.4);color:#7CF0A8}.kdd-note.ok i{background:#7CF0A8;box-shadow:0 0 10px rgba(124,240,168,.8)}' +
    '.kd2{position:relative;display:flex;flex-direction:column;margin:0;padding:16px 16px 14px;border-radius:26px;color:#fff;overflow:hidden;background:radial-gradient(120% 70% at 85% 0%,rgba(120,80,170,.45),transparent 60%),radial-gradient(1.2px 1.2px at 12% 18%,rgba(255,255,255,.7),transparent 60%),radial-gradient(1px 1px at 78% 30%,rgba(255,255,255,.55),transparent 60%),radial-gradient(1.4px 1.4px at 30% 62%,rgba(255,255,255,.5),transparent 60%),radial-gradient(1px 1px at 90% 74%,rgba(255,255,255,.5),transparent 60%),linear-gradient(180deg,#0e0b2e,#1b1252 70%,#1c1250);border:1px solid rgba(255,255,255,.12)}' +
    '.kd2 *{box-sizing:border-box}' +
    '.kd2-tip{display:flex;align-items:center;justify-content:center;gap:6px;margin:0 0 6px;padding:0 36px;text-align:center;font:600 12.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#FFE082;text-wrap:balance}.kd2-tip svg{flex:none}' +
    '.kd2-h{margin:0;padding:0 36px;text-align:center;font:800 26px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#fff;text-wrap:balance}' +
    '.kd2-sub{margin:4px 6px 0;text-align:center;font:500 14px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#C9C3EE;text-wrap:balance}' +
    '.kd2-x{position:absolute;top:calc(max(env(safe-area-inset-top,0px),26px) + 4px);right:12px;width:34px;height:34px;display:grid;place-items:center;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;cursor:pointer;padding:0}' +
    '.kd2-ring{display:block;height:clamp(150px,26vh,200px);width:auto;max-width:100%;margin:0 auto;overflow:visible}' +
    '.kd2-ring .sil{filter:brightness(0) drop-shadow(0 0 1.2px #7a67e0) drop-shadow(0 0 6px rgba(122,103,224,.55))}.kd2-ring .sil.on{filter:drop-shadow(0 0 8px rgba(255,190,70,.6))}' +
    '.kd2-ring text{font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
    '.kd2-lvb{position:absolute;z-index:3;left:6px;top:calc(max(env(safe-area-inset-top,0px),26px) + 2px);height:28px;width:auto;transform:rotate(-12deg);transform-origin:left center;pointer-events:none;filter:drop-shadow(0 3px 8px rgba(0,0,0,.5))}.kdd-sr{display:inline-block;width:0;height:0;overflow:hidden;vertical-align:top;white-space:nowrap}.kd2 .kdd-lv{display:block;position:relative;width:100%;margin:6px 0 0;padding:0 8px;border:0;background:transparent;color:#FFD36B;font:700 15px/1.35 "Be Vietnam Pro",system-ui,sans-serif;text-align:center;text-wrap:balance}' +
    '.kd2-dots{display:flex;justify-content:center;align-items:center;gap:8px;margin:8px 0 0}.kd2-dots i{width:9px;height:9px;border-radius:50%;background:rgba(120,100,220,.42)}.kd2-dots i.p{background:#FF9F1A}.kd2-dots i.c{width:24px;border-radius:99px;background:#FFD000}' +
    '.kd2-cnt{margin:0 6px 10px;text-wrap:balance;text-align:center;font:500 14px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#C9C3EE}' +
    '.kd2-grid{flex:1 1 auto;min-height:0;margin-top:10px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(var(--rows,3),minmax(0,1fr));gap:9px}' +
    '.kd2-card{position:relative;display:block;width:100%;min-width:0;margin:0;padding:9px 12px 10px;border-radius:18px;background:rgba(30,24,86,.72);border:1.5px solid var(--c);text-align:left;color:#fff;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.kd2-card:last-child:nth-child(odd){grid-column:1/-1}' +
    '.kd2-top{display:flex;align-items:center;gap:7px;min-height:22px}.kd2-top i{flex:none;width:11px;height:11px;border-radius:50%;background:var(--c)}' +
    '.kd2-top b{min-width:0;white-space:nowrap;font:500 14px/1.25 "Be Vietnam Pro",system-ui,sans-serif;color:#EFEBFF;overflow:hidden;text-overflow:ellipsis}' +
    '.kd2-num{display:block;margin:2px 0 0;font:800 32px/1.1 "Be Vietnam Pro",system-ui,sans-serif;color:var(--c);font-variant-numeric:tabular-nums;white-space:nowrap}.kd2-num small{margin-left:5px;font:800 15px/1 "Be Vietnam Pro",system-ui,sans-serif;color:var(--c);opacity:.85}' +
    '.kd2-num.w{font-size:26px;line-height:1.25}' +
    '.kd2-ok{flex:none;width:16px;height:16px;display:grid;place-items:center;color:#7BE0A4}.kd2-ok svg{width:16px;height:16px}' +
    '.kd2-card .kd2-tm{margin-left:auto;font:700 12px "Be Vietnam Pro",system-ui,sans-serif;color:#FFE082;background:none;border:0;height:auto;padding:0;box-shadow:none}' +
    '.kd2-card.done{background:rgba(30,24,86,.5)}.kd2-card.done .kd2-num{opacity:.75}.kd2-card.done .kd2-top i{display:none}' +
    '.kd2-card.info{opacity:.75;border-style:dashed}' +
    '.kd2 .kd2-card{background:rgba(27,21,74,.56);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.11);box-shadow:0 10px 24px -8px rgba(4,2,18,.65),inset 0 1px 0 rgba(255,255,255,.12);overflow:hidden;padding:4px 14px;display:flex;flex-direction:column;justify-content:center;transition:transform .2s ease}' +
    '.kd2 .kd2-card::before{content:"";position:absolute;inset:0;border-radius:inherit;opacity:.14;pointer-events:none;background:radial-gradient(circle at 100% 100%,var(--c),transparent 75%)}' +
    '.kd2 .kd2-card.todo{border:1.5px solid var(--c);box-shadow:0 0 20px -4px var(--g),inset 0 0 18px -6px var(--g)}.kd2 .kd2-card.todo::before{background:radial-gradient(circle at 0 0,var(--c),transparent 70%)}' +
    '.kd2 .kd2-card:active{transform:scale(.98)}' +
    '.kd2-chev{margin-left:auto;font-style:normal;font-size:15px;line-height:1;color:rgba(255,255,255,.4)}' +
    '.kd2-live{position:relative;flex:none;width:9px;height:9px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c)}.kd2-live::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:1.5px solid var(--c);opacity:.6;animation:kd2ping 1.8s cubic-bezier(0,0,.2,1) infinite}' +
    '@keyframes kd2ping{0%{transform:scale(.8);opacity:.8}100%{transform:scale(1.9);opacity:0}}' +
    '@keyframes kd2spin{to{transform:rotate(360deg)}}.kd2-spin{transform-box:fill-box;transform-origin:center;animation:kd2spin 40s linear infinite}' +
    '.kd2-pulse{transform-box:fill-box;transform-origin:center;animation:kd2ping 2.2s ease-out infinite}' +
    '.kd2-ok{filter:drop-shadow(0 0 5px rgba(110,231,183,.5))}' +
    '.kd2 .kdd-lv{text-shadow:0 0 18px rgba(255,212,71,.35)}.kd2-dots i.p{box-shadow:0 0 8px rgba(245,158,11,.6)}.kd2-dots i.c{box-shadow:0 0 12px rgba(255,212,71,.7);background:linear-gradient(90deg,#ffd447,#f59e0b)}' +
    '.kd2-next{position:relative;overflow:hidden;box-shadow:0 10px 28px -4px rgba(255,179,0,.5),inset 0 2px 2px rgba(255,255,255,.5)}.kd2-next::after{content:"";position:absolute;top:-50%;left:-60%;width:45%;height:200%;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.5),rgba(255,255,255,0));transform:rotate(24deg);animation:kd2shim 3.2s infinite}.kd2-next.quiet::after{display:none}' +
    '@keyframes kd2shim{0%{left:-60%}65%,100%{left:135%}}' +
    '@media (prefers-reduced-motion:reduce){.kd2-spin,.kd2-pulse,.kd2-live::after,.kd2-next::after{animation:none}}' +
    '.kd2 .kd2-sh{text-align:left;background:linear-gradient(180deg,rgba(31,24,84,.97),rgba(16,12,50,.99));border:1px solid rgba(255,255,255,.16);border-bottom:0;box-shadow:0 -10px 40px rgba(0,0,0,.75)}' +
    '.kd2-hd{width:38px;height:4px;margin:0 auto 12px;border-radius:99px;background:rgba(255,255,255,.22)}' +
    '.kd2-shtop{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}.kd2-shtop h5{margin:8px 0 0;font:800 21px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#fff}' +
    '.kd2-sx{flex:none;width:32px;height:32px;display:grid;place-items:center;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:rgba(255,255,255,.8);cursor:pointer}' +
    '.kd2-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:99px;font:700 12px "Be Vietnam Pro",system-ui,sans-serif;background:rgba(255,255,255,.08);color:#C9C3EE;border:1px solid rgba(255,255,255,.14)}.kd2-pill.ok{background:rgba(52,211,153,.15);color:#6ee7b7;border-color:rgba(52,211,153,.3)}.kd2-pill.go{background:rgba(251,191,36,.15);color:#fcd34d;border-color:rgba(251,191,36,.3)}' +
    '.kd2-box{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}.kd2-box small{display:block;font:500 12px "Be Vietnam Pro",system-ui,sans-serif;color:#94a3b8}.kd2-box .r{text-align:right}.kd2-box .r b{display:block;margin-top:6px;font:700 14px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#E2E8F0}.kd2-box .kd2-num{margin:2px 0 0;font-size:30px}.kd2-box .kd2-num small{display:inline;font:800 15px "Be Vietnam Pro",system-ui,sans-serif;color:var(--c)}' +
    '.kd2-msg{flex:none;margin:8px 2px 0;padding:7px 12px;border-radius:14px;background:rgba(255,201,60,.1);border:1px solid rgba(255,201,60,.32);text-align:center;font:600 13px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#FFE9B0;text-wrap:balance}' +
    '.kd2-foot{margin:10px 6px 0;text-align:center;font:500 12.5px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#B7B1DA;text-wrap:balance}' +
    '.kd2-rw{position:relative;flex:none;margin-top:6px;display:flex;align-items:center;justify-content:center;min-height:98px}' +
    '.kd2-rb{position:absolute;top:0;width:44px;height:44px;display:grid;place-items:center;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.09);color:#E7E2FF;cursor:pointer;-webkit-tap-highlight-color:transparent}.kd2-rb.g{left:0;top:52px;overflow:hidden;background:rgba(255,255,255,.12)}.kd2-rb.g svg{width:38px;height:38px;display:block}.kd2-rb.l{left:0}.kd2-rb.r{right:0;font:800 20px "Be Vietnam Pro",system-ui,sans-serif}' +
    '.kd2-pbk{position:fixed;inset:0;z-index:24;background:transparent}' +
    '.kd2-pop{position:absolute;z-index:25;right:0;top:50px;width:min(310px,calc(100% - 4px));padding:14px 16px;border-radius:18px;background:linear-gradient(180deg,rgba(40,31,102,.98),rgba(20,15,62,.99));border:1px solid rgba(255,255,255,.2);box-shadow:0 14px 40px rgba(0,0,0,.6);text-align:left}' +
    '.kd2-pop b.t{display:block;font:800 13px "Be Vietnam Pro",system-ui,sans-serif;color:#FFC93C}.kd2-pop p{margin:7px 0 0;font:500 13px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#E2DEFA;text-wrap:pretty}.kd2-pop p.s{font-size:12px;color:#B7B1DA}' +
    '.kd2-pop .lk{display:block;margin:10px 0 0;padding:6px 0;border:0;background:none;color:#FFD36B;font:700 13px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
    '.kd2-mini{display:block;margin-top:1px;font:500 11.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#B7B1DA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.kd2-ai{flex:none;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;width:100%;margin:8px 0 0;padding:0 6px;border:0;background:none;color:#C9C3EE;font:500 12.5px/1.4 "Be Vietnam Pro",system-ui,sans-serif;text-align:center;cursor:pointer}' +
    '.kd2-rows{margin-top:12px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);overflow:hidden}.kd2-rows div{display:flex;justify-content:space-between;gap:12px;padding:10px 14px;font:500 13.5px/1.35 "Be Vietnam Pro",system-ui,sans-serif;color:#C9C3EE}.kd2-rows div+div{border-top:1px solid rgba(255,255,255,.08)}.kd2-rows b{font-weight:700;color:#fff;text-align:right}' +
    '.kd2-sh .kd2-sec{display:block;width:100%;height:46px;margin:10px 0 0;border-radius:99px;border:1.5px solid rgba(255,255,255,.28);background:transparent;color:#fff;font:700 14.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
    '.kd2-sh .kd2-wait{display:block;margin-top:14px;font:600 13px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#B7B1DA}' +
    '.kd2[data-fit="1"] .kd2-ring{height:122px}.kd2[data-fit="1"] .kd2-num{font-size:26px}.kd2[data-fit="1"] .kd2-dots{margin-top:5px}' +
    '.kd2[data-fit="2"] .kd2-ring{height:96px}.kd2[data-fit="2"] .kd2-mini{display:none}.kd2[data-fit="2"] .kd2-num{font-size:22px}.kd2[data-fit="2"] .kd2-num small{font-size:12px}.kd2[data-fit="2"] .kd2-top b{font-size:13px}.kd2[data-fit="2"] .kd2-dots{margin-top:4px}.kd2[data-fit="2"] .kdd-lv{font-size:14px;margin-top:2px}.kd2[data-fit="2"] .kd2-lvb{height:26px}.kd2[data-fit="2"] .kd2-grid{gap:6px;margin-top:6px}.kd2[data-fit="2"] .kd2-next{height:48px;margin-top:8px}' +
    '.kd2[data-fit="3"] .kd2-ring{height:72px}.kd2[data-fit="3"] .kd2-mini,.kd2[data-fit="3"] .kd2-dots,.kd2[data-fit="3"] .kd2-ai{display:none}.kd2[data-fit="3"] .kd2-num{font-size:19px}.kd2[data-fit="3"] .kd2-top{min-height:16px}.kd2[data-fit="3"] .kd2-top b{font-size:12.5px}.kd2[data-fit="3"] .kd2-h{font-size:21px}.kd2[data-fit="3"] .kd2-msg{padding:5px 10px;margin-top:6px}.kd2[data-fit="3"] .kd2-next{height:44px;font-size:15px}' +
    '.kd2[data-fit="4"] .kd2-ring{height:56px}.kd2[data-fit="4"] .kd2-mini,.kd2[data-fit="4"] .kd2-dots,.kd2[data-fit="4"] .kd2-ai,.kd2[data-fit="4"] .kd2-msg{display:none}.kd2[data-fit="4"] .kd2-num{font-size:17px}.kd2[data-fit="4"] .kd2-top{min-height:14px}.kd2[data-fit="4"] .kd2-top b{font-size:12px}.kd2[data-fit="4"] .kd2-num small{display:none}.kd2[data-fit="4"] .kd2-next{height:42px;font-size:14.5px}' +
    '.kd2-next{display:block;width:100%;height:54px;flex:none;margin:10px 0 0;border:0;border-radius:99px;background:linear-gradient(180deg,#FFE677 0%,#FFC21F 50%,#FF9A00 100%);color:#2A1400;font:800 17px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;box-shadow:inset 0 2px 0 rgba(255,255,255,.75),inset 0 -3px 0 rgba(160,70,0,.28),0 4px 0 #B4620A,0 10px 18px rgba(255,140,0,.32);transition:transform .08s,box-shadow .08s}.kd2-next:active{transform:translateY(3px);box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 1px 0 #B4620A,0 4px 8px rgba(255,140,0,.28)}.kd2-next.quiet{background:linear-gradient(180deg,#5b4da8,#43357f);color:#fff;box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -3px 0 rgba(10,5,40,.35),0 4px 0 #1c1250,0 8px 14px rgba(10,5,40,.4)}.kd2-next.quiet:active{box-shadow:inset 0 2px 0 rgba(255,255,255,.2),0 1px 0 #1c1250}' +
    '.kd2-rb,.kd2-x{border:1px solid rgba(255,255,255,.3);background:linear-gradient(180deg,rgba(124,108,214,.55),rgba(67,53,127,.75));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -2px 0 rgba(10,5,40,.35),0 3px 0 #1c1250,0 6px 10px rgba(10,5,40,.4);transition:transform .08s,box-shadow .08s}.kd2-rb:active,.kd2-x:active{transform:translateY(2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 1px 0 #1c1250}' +
    '.kd2-sheet{position:fixed;inset:0;z-index:30;display:flex;align-items:flex-end;background:rgba(6,4,24,.62)}' +
    '.kd2-sh{width:100%;max-height:80vh;overflow:auto;padding:20px 20px calc(18px + env(safe-area-inset-bottom,0px));border-radius:28px 28px 0 0}' +
        '.kd2-sh p{margin:8px 0 0;font:500 14px/1.5 "Be Vietnam Pro",system-ui,sans-serif;color:#C9C3EE;text-wrap:pretty}.kd2-sh p.lv{font-weight:700;color:#FFE082}' +
    '.kd2-sh .kdd-go{display:block;width:100%;height:50px;margin:16px 0 0;font-size:16px}' +
    '.kd2-sh .kdd-st{display:block;margin-top:14px;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;color:#FFC93C}' +
    '.kd2-sh .kd2-okline{margin-top:14px;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;color:#7BE0A4}' +
    '.kd2-sh .kd2-cl{display:block;width:100%;height:42px;margin:8px 0 0;border:0;background:transparent;color:#B7B1DA;font:600 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
    '.kd2-sh .kdd-wel{margin:0;background:none;border:0;padding:0;text-align:center;color:#fff}.kd2-sh .kdd-wel b{font-size:18px}' +
    '#modal-tasks.kd2-full{padding:0!important;align-items:stretch!important;background:linear-gradient(180deg,#0e0b2e,#1b1252 70%,#1c1250)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
    '#modal-tasks.kd2-full .modal-card{max-width:none;max-height:none;height:100%;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;overflow:hidden;display:flex;flex-direction:column}' +
    '#modal-tasks.kd2-full .modal-header,#modal-tasks.kd2-full #tasks-sub,#modal-tasks.kd2-full .btn-secondary-pill{display:none}' +
    '#modal-tasks.kd2-full #daily-box{flex:1;min-height:0;display:flex;flex-direction:column}' +
    '#modal-tasks.kd2-full .kd2{flex:1;min-height:0;border:0;border-radius:0;padding:calc(max(env(safe-area-inset-top,0px),26px) + 6px) 16px calc(12px + env(safe-area-inset-bottom,0px));overflow:hidden;background:transparent}' +
    '#modal-tasks.kd2-full #task-list-container{display:none}' +
    '#modal-tasks.kd2-full.kd2-showlist #task-list-container{display:block;position:fixed;left:50%;top:50%;right:auto;bottom:auto;transform:translate(-50%,-50%);width:min(calc(100vw - 40px),380px);box-sizing:border-box;z-index:40;max-height:76vh;overflow:auto;padding:20px 18px 18px;background:#fbfaff;border-radius:26px;box-shadow:0 0 0 200vmax rgba(8,5,30,.62),0 22px 60px rgba(0,0,0,.55);animation:kdTlPop .24s ease}' +
    '@keyframes kdTlPop{from{opacity:0;transform:translate(-50%,-46%) scale(.96)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}@media (prefers-reduced-motion:reduce){#modal-tasks.kd2-full.kd2-showlist #task-list-container{animation:none}}' +
    '#modal-tasks.kd2-full.kd2-showlist .btn-secondary-pill{display:none}' +
    '#task-list-container .task-item-desc{text-wrap:pretty}#task-list-container .task-close-in{display:block;width:100%;height:46px;margin:12px 0 0;border-radius:999px;border:2px solid rgba(160,130,255,.5);background:#fff;color:#4c3688;font:800 15px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
    '.kdl.kdl2{padding:16px 16px 16px;background:radial-gradient(120% 60% at 85% 0%,rgba(120,80,170,.45),transparent 60%),radial-gradient(1.2px 1.2px at 12% 14%,rgba(255,255,255,.7),transparent 60%),radial-gradient(1px 1px at 82% 40%,rgba(255,255,255,.5),transparent 60%),linear-gradient(180deg,#0e0b2e,#1b1252 70%,#1c1250);border:1px solid rgba(255,255,255,.14);box-shadow:0 22px 50px rgba(0,0,0,.55);max-height:94vh;overflow-y:auto}' +
    '.kdl-lvi{display:block;height:54px;width:auto;margin:6px auto 4px;filter:drop-shadow(0 3px 10px rgba(0,0,0,.5))}.kdl.kdl2 .kdl-eb{margin:2px 0 0;font:800 14px/1 "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:.14em;color:#FFC93C}' +
    '.kdl.kdl2 h3{margin:0;font:800 44px/1.05 "Be Vietnam Pro",system-ui,sans-serif;color:#fff}' +
    '.kdl2 .kd2-ring{height:min(26vh,230px);margin:4px auto 0}' +
    '.kdl2 .kdl-go{margin:2px 8px 0;font:600 15px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#DCD6FA;text-wrap:balance}' +
    '.kdl2 .kdl-dots{display:flex;justify-content:center;align-items:center;gap:8px;margin:10px 0 2px}.kdl2 .kdl-dots i{width:10px;height:10px;border-radius:50%;background:rgba(120,100,220,.4)}.kdl2 .kdl-dots i.p{background:#FF9F1A}.kdl2 .kdl-dots i.c{width:26px;border-radius:99px;background:#FFD000}' +
    '.kdl2 .kdl-h{margin:10px 0 8px;font:700 14px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#C9C3EE}' +
    '.kdl2 .kd2-grid{text-align:left}.kdl2 .kd2-card{cursor:default}' +
    '.kdl2 .kdl-rule{margin:12px 6px 0;font:500 12.5px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#B7B1DA;text-wrap:balance}' +
    '.kdl-ov{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(10,6,28,.72);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);animation:kdlIn .3s ease both}' +
    '@keyframes kdlIn{from{opacity:0}to{opacity:1}}' +
    '.kdl{position:relative;width:min(100%,380px);padding:22px 16px 16px;border-radius:28px;background:rgba(20,24,40,.9);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(0,240,255,.25);box-shadow:0 22px 50px rgba(0,0,0,.55),0 0 26px rgba(0,240,255,.1),inset 0 1px 0 rgba(255,255,255,.1);color:#fff;font-family:"Be Vietnam Pro",system-ui,sans-serif;text-align:center}' +
    '.kdl h3{margin:0 8px 6px;text-shadow:0 2px 10px rgba(0,0,0,.5);font:800 21px/1.3 "Be Vietnam Pro",system-ui,sans-serif;text-wrap:balance}' +
    '.kdl .sub{margin:0 10px 14px;font:500 13px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#B0AEC7;text-wrap:pretty}' +
    '.kdl-o{display:flex;align-items:center;gap:10px;width:100%;padding:7px 10px 7px 7px;margin-top:9px;border-radius:18px;background:rgba(255,255,255,.05);border:1.5px solid rgba(255,255,255,.1);color:#fff;text-align:left;cursor:pointer;font-family:inherit;transition:border-color .2s,background .2s}' +
    '.kdl-o .ic{flex:none;width:52px;height:52px;display:grid;place-items:center;border-radius:14px;background:#0b1019;border:1px solid var(--bd);box-shadow:0 0 12px var(--bg)}.kdl-o .ic svg{width:32px;height:32px;filter:drop-shadow(0 0 3px var(--bd))}.kdl-o .ic img{width:44px;height:44px;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}' +
    '.kdl-o[data-id="easy"]{--bd:rgba(52,211,153,.45);--bg:rgba(52,211,153,.15)}.kdl-o[data-id="mid"]{--bd:rgba(0,242,254,.45);--bg:rgba(0,242,254,.15)}.kdl-o[data-id="hard"]{--bd:rgba(255,120,0,.45);--bg:rgba(255,120,0,.15)}' +
    '.kdl-o .tx{flex:1;min-width:0}.kdl-o .tx b{display:block;font:800 16.5px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#FFE4A8}' +
    '.kdl-o .tx small{display:block;margin-top:3px;white-space:nowrap;font:500 11px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#B0AEC7;text-wrap:pretty}' +
    '.kdl-o .ck{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid rgba(255,255,255,.3);display:grid;place-items:center}' +
    '.kdl-o.on{border-color:#FFC93C;background:rgba(255,201,60,.1)}.kdl-o.on .ck{border-color:#FFC93C;background:#FFC93C}' +
    '.kdl-o .ck svg{opacity:0}.kdl-o.on .ck svg{opacity:1}' +
    '.kdl-ok{display:block;width:100%;height:50px;margin-top:16px;border:0;border-radius:99px;background:linear-gradient(90deg,#FF9900,#FFD000);color:#2A1400;font:800 16px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 20px rgba(255,153,0,.3)}' +
    '.kdl-x{position:absolute;right:10px;top:10px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#E5E3F2;cursor:pointer;display:grid;place-items:center}' +
    '.kdl-bar{height:10px;margin:2px 10px 0;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}.kdl-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#FF9900,#FFD000)}' +
    '.kdl-pg{margin:6px 10px 10px;font:700 12.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#FFE082}' +
    '.kdl-r{margin:8px 0 0;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}.kdl-r b{display:block;font:800 13.5px/1.25 "Be Vietnam Pro",system-ui,sans-serif;color:#FFE4A8}.kdl-r small{display:block;margin-top:4px;font:500 12.5px/1.5 "Be Vietnam Pro",system-ui,sans-serif;color:#D5D2E8;text-wrap:pretty}.kdl-r small svg{vertical-align:-3px}' +
    '.kdl-fine{margin:10px 6px 0;font:500 11.5px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#9B98B8}';
  /* Da giao diện mới (Bên B, 2026-12): nền trời đêm, vòng kính, nút và thẻ có hình. Chỉ đổi giao diện. */
  function CSS2() {
    var U = UI2, F = '"Be Vietnam Pro",system-ui,sans-serif';
    return [
      '#modal-tasks.kd2-full{background:#150f33 url(' + U + 'nen_troi_dem.webp) center/cover no-repeat!important}',
      '.kd2 .kd2-star{position:absolute;z-index:1;pointer-events:none;height:auto;animation:kd2tw 3.8s ease-in-out infinite}',
      '@keyframes kd2tw{0%,100%{transform:scale(1) rotate(0);opacity:.95}50%{transform:scale(.78) rotate(10deg);opacity:.5}}',
      'html.kd-hid .kd2-star,html.kd-hid .kd2-spin{animation-play-state:paused}',
      '@media (prefers-reduced-motion:reduce){.kd2 .kd2-star,.kd2-spin{animation:none}}',
      '.kd2-h{font:800 25px/1.1 ' + F + ';background:linear-gradient(180deg,#fff 32%,#ffe69e);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 3px 10px rgba(255,204,92,.35))}',
      '.kd2 .kdd-lv{font:800 13px/1.35 ' + F + ';color:#f9d16b;text-shadow:none;margin-top:2px}',
      '.kd2-dots{gap:8px;margin:10px 0 0}.kd2-dots i{width:9px;height:9px;background:rgba(148,136,204,.38);box-shadow:none}',
      '.kd2-dots i.p{background:#f59c24;box-shadow:none}.kd2-dots i.c{width:26px;height:10px;border-radius:99px;background:linear-gradient(180deg,#ffe896,#f59c24);box-shadow:0 0 14px rgba(255,195,68,.85)}',
      /* vòng việc */
      '.kd2 .kd2-rw{flex:1 1 0;min-height:150px;margin-top:0;display:flex;align-items:center;justify-content:center}',
      '.kd2 .kd2-rw .kd2-ring{height:100%;max-height:214px;width:auto;max-width:none;margin:0}',
      '.kd2 .kd2-grid{flex:none;margin-top:6px;gap:10px;grid-template-rows:none;grid-auto-rows:auto}',
      '.kd2-ring .kd2-node{transition:transform .16s}.kd2-ring .kd2-node:active{transform:scale(.92)}',
      /* nút tròn có hình: refresh, ?, avatar */
      '.kd2 .kd2-rb,.kd2 .kd2-x{width:44px;height:44px;border:0;border-radius:0;background:url(' + U + 'nut_tim.webp) center/100% 100% no-repeat;box-shadow:none;color:#f1ebff;transition:transform .12s}',
      '.kd2 .kd2-rb:active,.kd2 .kd2-x:active{transform:scale(.92);box-shadow:none}',
      '.kd2 .kd2-rb.r{font:800 20px ' + F + '}',
      '.kd2 .kd2-rb.l svg{width:20px;height:20px}',
      '.kd2 .kd2-rw{padding-top:26px;box-sizing:border-box}.kd2 .kd2-rw .kd2-lvb{left:50%;top:8px;height:32px;transform:translateX(-50%);transform-origin:center}.kd2 .kd2-rw .kd2-x{position:absolute;top:0;right:0;width:48px;height:48px;z-index:3}.kd2 .kd2-rw .kd2-rb.l{width:48px;height:48px}.kd2 .kd2-rw .kd2-rb.r{top:54px;width:48px;height:48px}.kd2 .kd2-pop{top:108px}',
      '.kd2 .kd2-rb.g{width:48px;height:48px;top:54px;left:0;right:auto;overflow:visible;background:none;border-radius:0}.kd2 .kd2-rb.g svg{position:absolute;left:8px;top:8px;width:32px;height:32px;border-radius:50%;background:radial-gradient(circle at 50% 30%,#6852a8,#2b2054);overflow:hidden}',
      '.kd2 .kd2-rb.g::after{content:"";position:absolute;inset:0;background:url(' + U + 'khung_avatar.webp) center/100% 100% no-repeat;pointer-events:none}',
      /* bộ nút mềm 3D: đồng bộ, đóng, ?, và bông hoa chứa avatar (hình đã có sẵn dấu, nên ẩn glyph cũ) */
      '.kd2 .kd2-rb.l{background:url(' + U + 'nut_dong_bo.webp) center/100% 100% no-repeat}',
      '.kd2 .kd2-x{background:url(' + U + 'nut_dong.webp) center/100% 100% no-repeat}',
      '.kd2 .kd2-rb.r{background:url(' + U + 'nut_hoi.webp) center/100% 100% no-repeat;font-size:0;color:transparent}',
      '.kd2 .kd2-rb.l svg,.kd2 .kd2-x svg{display:none}',
      '.kd2 .kd2-rw .kd2-rb.g{width:62px;height:62px;top:54px;left:-4px;background:url(' + U + 'nut_hoa.webp) center/100% 100% no-repeat}',
      '.kd2 .kd2-rb.g::after{display:none}',
      '.kd2 .kd2-rb.g svg{left:15px;top:15px;width:32px;height:32px;box-shadow:0 0 0 2px rgba(255,255,255,.75),0 1px 4px rgba(60,20,90,.35)}',
      /* thẻ việc */
      '.kd2-grid{gap:12px}',
      '.kd2 .kd2-c2{padding:9px 12px 10px;border-radius:20px;border:1px solid rgba(255,255,255,.18);-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:0 10px 24px rgba(10,7,29,.45),inset 0 1px 1.5px rgba(255,255,255,.34),inset 0 -10px 22px rgba(0,0,0,.26);text-align:center;overflow:visible}',
      '.kd2 .kd2-c2::before{display:none}',
      '.kd2 .kd2-c2.c-cy{background:linear-gradient(155deg,rgba(46,94,146,.82),rgba(28,38,78,.9));border-color:rgba(86,204,255,.36)}',
      '.kd2 .kd2-c2.c-pu{background:linear-gradient(155deg,rgba(96,64,152,.82),rgba(38,27,74,.9));border-color:rgba(181,137,255,.36)}',
      '.kd2 .kd2-c2.c-go{background:linear-gradient(155deg,rgba(112,92,118,.8),rgba(42,34,68,.9));border-color:rgba(255,207,86,.34)}',
      '.kd2 .kd2-c2.c-gr{background:linear-gradient(155deg,rgba(150,92,40,.8),rgba(46,30,62,.9));border-color:rgba(255,160,70,.36)}',
      '.kd2 .kd2-c2.c-st{background:linear-gradient(180deg,rgba(176,74,88,.72),rgba(44,29,72,.92));border:1.5px solid #ff7d77;box-shadow:0 0 22px rgba(255,110,104,.3),inset 0 1px 2px rgba(255,215,210,.5)}',
      '.kd2 .kd2-c2.todo{box-shadow:0 10px 24px rgba(10,7,29,.45),inset 0 1px 1.5px rgba(255,255,255,.34),inset 0 -10px 22px rgba(0,0,0,.26)}',
      '.kd2 .kd2-c2.c-st.todo{box-shadow:0 0 22px rgba(255,110,104,.3),inset 0 1px 2px rgba(255,215,210,.5)}',
      '.kd2 .kd2-c2.done{opacity:.96}.kd2 .kd2-c2.done .kd2-num{opacity:1}',
      '.kd2 .kd2-c2.info{opacity:.85;border-style:dashed}',
      '.kd2-c2 .kd2-top{gap:6px;justify-content:center;min-height:34px}',
      '.kd2-c2 .kd2-ci{flex:none;width:34px;height:34px;object-fit:contain;filter:drop-shadow(0 3px 5px rgba(0,0,0,.45))}',
      '.kd2-c2 .kd2-top b{font:800 14px/1.2 ' + F + ';color:#fff;white-space:normal;text-wrap:balance;overflow:visible;text-align:center;flex:0 1 auto}',
      '.kd2-c2.c-st .kd2-top{justify-content:center}.kd2-c2.c-st .kd2-top b{flex:0 1 auto}',
      '.kd2-c2 .kd2-chev{display:inline;margin-left:-2px;color:rgba(255,255,255,.55)}',
      '.kd2-c2 .kd2-num{text-align:center;margin:3px 0 0;font:800 28px/1 ' + F + '}.kd2-c2 .kd2-num small{font-size:14px;font-weight:800;margin-left:4px}',
      '.kd2-c2 .kd2-num.w{font-size:22px;line-height:1.15}',
      '.kd2-c2.c-st .kd2-num{font-size:30px}',
      '.kd2-c2 .kd2-mini,.kd2-c2 .kd2-cap{display:block;text-align:center;margin-top:3px;font:600 11.5px/1.3 ' + F + ';color:#c7c0e0;text-wrap:pretty}',
      '.kd2-c2 .kd2-cap{font-weight:800;color:#dcd4f0;white-space:nowrap}',
      '.kd2-c2 .kd2-bars{align-self:stretch;width:100%;display:flex;align-items:center;gap:8px;margin-top:5px}.kd2-c2 .kd2-bars .kd2-mini{margin:0;flex:none}.kd2-c2 .kd2-bars i{flex:1;height:8px;border-radius:99px;background:rgba(255,255,255,.15);overflow:hidden}.kd2-c2 .kd2-bars u{display:block;height:100%;border-radius:99px;background:#ff7e78;transition:width .3s}',
      '.kd2-c2 .kd2-ok{position:absolute;right:-6px;top:-6px;z-index:3;width:20px;height:20px;display:block;filter:none}.kd2-c2 .kd2-ok img{display:block;width:100%;height:100%}',
      '.kd2-c2 .kd2-tm{margin-left:auto}',
      /* dấu trạng thái: chưa xong = chấm đỏ nhấp nháy (cùng chỗ tick), chỉ để nhìn */
      '.kd2-c2 .kd2-ok,.kd2-c2 .kd2-rd{pointer-events:none}',
      '.kd2-rd{position:absolute;right:-5px;top:-5px;z-index:3;width:18px;height:18px;box-sizing:border-box;border-radius:50%;display:block}',
      '.kd2-rd i{position:absolute;inset:0;border-radius:50%;background:#FF4D5A;border:2px solid #fff;box-sizing:border-box;box-shadow:0 0 6px rgba(255,77,90,.55);animation:kd2Rd 1.6s ease-in-out infinite}',
      '.kd2-rd::after{content:"";position:absolute;inset:0;border-radius:50%;border:1px solid rgba(255,77,90,.65);animation:kd2Rw 1.6s ease-out infinite}',
      '@keyframes kd2Rd{0%,100%{opacity:.72;transform:scale(.94)}50%{opacity:1;transform:scale(1.08)}}',
      '@keyframes kd2Rw{0%{transform:scale(1);opacity:.7}100%{transform:scale(2.3);opacity:0}}',
      '.kd2-ok.pop,.kd2-popn{animation:kd2Pop .45s cubic-bezier(.3,1.6,.5,1) both}.kd2-popn{transform-box:fill-box;transform-origin:center}',
      '@keyframes kd2Pop{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}',
      '.kd2-rdc{fill:#FF4D5A;stroke:#fff;stroke-width:2;transform-box:fill-box;transform-origin:center;animation:kd2Rd 1.6s ease-in-out infinite}',
      '.kd2-rdw{fill:none;stroke:rgba(255,77,90,.65);stroke-width:1;transform-box:fill-box;transform-origin:center;animation:kd2Rw 1.6s ease-out infinite}',
      '@media (prefers-reduced-motion:reduce){.kd2-rd i,.kd2-rd::after,.kd2-rdc,.kd2-rdw,.kd2-ok.pop,.kd2-popn{animation:none!important}.kd2-rd::after,.kd2-rdw{display:none}}',
      '.kd2-card:last-child:nth-child(odd).kd2-c2{grid-column:1/-1}',
      /* nút dưới cùng: khung nút dài vàng */
      '.kd2 .kd2-next,.kd2 .kd2-next.quiet{height:52px;padding:0;border:0;border-style:solid;border-width:0 42px;border-image:url(' + U + 'nut_dai_vang.webp) 0 35% fill/0 42px/0 stretch;border-radius:0;background:none;box-shadow:none;color:#3a1e00;font:800 18px ' + F + ';letter-spacing:.3px;text-shadow:0 1px 0 rgba(255,255,255,.4);white-space:nowrap;overflow:visible}',
      '.kd2 .kd2-next::after{display:none}.kd2 .kd2-next:active,.kd2 .kd2-next.quiet:active{transform:scale(.97);box-shadow:none}',
      /* thẻ việc kiểu "Mục tiêu tương lai": chấm màu + tên, số to, đơn vị; không icon */
      '.kd2 .kd2-c2{text-align:left;align-items:stretch;padding:13px 14px 13px 16px;border-radius:24px;background:rgba(30,24,82,.9);border-width:1.5px;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}',
      '.kd2 .kd2-c2.c-cy{background:linear-gradient(160deg,rgba(40,86,140,.62),rgba(26,28,74,.94))}',
      '.kd2 .kd2-c2.c-pu{background:linear-gradient(160deg,rgba(92,62,150,.62),rgba(30,24,74,.94))}',
      '.kd2 .kd2-c2.c-go{background:linear-gradient(160deg,rgba(130,104,40,.55),rgba(36,28,66,.94))}',
      '.kd2 .kd2-c2.c-gr{background:linear-gradient(160deg,rgba(150,84,36,.58),rgba(38,26,62,.94))}',
      '.kd2 .kd2-c2.c-st{background:linear-gradient(160deg,rgba(170,70,86,.58),rgba(38,26,66,.94))}',
      '.kd2-c2 .kd2-ci{display:none!important}',
      '.kd2-c2 .kd2-top{justify-content:flex-start;gap:9px;min-height:0}',
      '.kd2-c2 .kd2-top::before{content:"";flex:none;width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c)}',
      '.kd2-c2.c-st .kd2-top{justify-content:flex-start}',
      '.kd2-c2 .kd2-top b{font:700 16px/1.2 ' + F + ';text-align:left;color:#F1EDFF}',
      '.kd2-c2 .kd2-chev{display:none}',
      '.kd2-c2 .kd2-num{text-align:left;margin:7px 0 0;font:800 34px/1.05 ' + F + '}',
      '.kd2-c2 .kd2-num small{display:inline!important;font-size:16px;font-weight:800;margin-left:6px;color:#C9C3EE}',
      '.kd2-c2 .kd2-num.w{font-size:28px;line-height:1.15}',
      '.kd2-c2.c-st .kd2-num{font-size:34px}',
      '.kd2-c2 .kd2-ok,.kd2-c2 .kd2-rd{right:10px;top:10px}',
      '.kd2 .kd2-msg{background:rgba(30,22,72,.8);border-color:rgba(255,212,102,.34);color:#ffe9a8}'
    ].join('\n');
  }
  var styled = false;
  function css() { if (styled) return; styled = true; var st = document.createElement('style'); st.textContent = CSS + CSS2(); document.head.appendChild(st); try { document.addEventListener('visibilitychange', function () { document.documentElement.classList.toggle('kd-hid', document.hidden); }); } catch (e) {} }

  function UI_BASE_2() { try { var u = document.currentScript && document.currentScript.src; if (u && /shared\/[^\/]*$/.test(u)) return u.replace(/shared\/[^\/]*$/, 'assets/ui2/'); } catch (e) {} return 'assets/ui2/'; }
  var UI_BASE = (function () { try { var u = document.currentScript && document.currentScript.src; if (u && /shared\/[^\/]*$/.test(u)) return u.replace(/shared\/[^\/]*$/, 'assets/ui/'); } catch (e) {} return 'assets/ui/'; })();
  var CHECK = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#2A1400" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  /* Thẻ Level HIỆN TẠI (không nhắc Level sau). Nhiệm vụ, phần thưởng, quy tắc. opts: {cancelable, start, onPick, tap}
     start = true: lần đầu vào game, nút "Bắt đầu" ghi Level rồi gọi onPick. */
  function lvLine(info) {
    var rw = rwName(info.n), days = info.need;
    if (info.hl) return info.hlLeft > 0 ? 'Bạn đã hoàn thành Level ' + info.n + '. Còn ' + info.hlLeft + ' ngày để gặp ' + HL_NAME + '.' : HL_NAME + ' đã đến. Các ngày sau tiếp tục cộng dồn ở Level 9.';
    if (info.fin) return 'Bạn đã hoàn thành Level ' + info.n + '.' + (rw ? ' ' + rw + ' đã đến.' : '');
    return 'Bạn đang ở Level ' + info.n + '. Hoàn thành nhiệm vụ ' + days + ' ngày' + (rw ? ' để ' + rwVerb(info.n) + ' ' + rw : '') + '.';
  }
  /* Level chưa có bạn (ví dụ Level 1) gộp với Level sau thành một chặng tới ngày gặp bạn kế tiếp: vòng đếm 0 trên 7 ngày, không đếm lại ở giữa chặng */
  function grpInfo(info, n) {
    try {
      if (!info || info.hl) return info;
      var cum = KDriveCore.LV_CUM, s = n | 0, e = n | 0; if (!cum || !cum.length) return info;
      while (s > 1 && !KDriveCore.lvChar(s - 1)) s--;
      while (e < 9 && !KDriveCore.lvChar(e)) e++;
      if (s === n && e === n) return info;
      var from = s > 1 ? cum[s - 2] : 0, end = cum[e - 1], need = end - from, done = Math.max(0, Math.min(need, info.days - from)), o = {};
      for (var k in info) o[k] = info[k];
      o.from = from; o.need = need; o.done = done; o.left = need - done; o.fin = info.days >= end; o.char = KDriveCore.lvChar(e);
      return o;
    } catch (x) { return info; }
  }
  function lvInfo(n) { try { return grpInfo(KDriveCore.lvInfo(n), n); } catch (e) { return { n: n || 1, days: 0, from: 0, need: 3, done: 0, left: 3, fin: false, cap: false, hl: false, hlLeft: 0 }; } }
  function openLevel(opts) {
    opts = opts || {}; css();
    var old = document.getElementById('kdl'); if (old) old.remove();
    var n = level(), info = lvInfo(n), rw = rwName(n), rwv = rwVerb(n);
    var ov = document.createElement('div'); ov.className = 'kdl-ov'; ov.id = 'kdl';
    var card = document.createElement('div'); card.className = 'kdl'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'kdl-t');
    var hlTot = info.hl ? (KDriveCore.LV_HL - info.from - info.need) : 0, pct = info.hl ? Math.min(100, Math.round(100 * (info.days - info.from - info.need) / hlTot)) : (info.fin ? 100 : Math.round(100 * info.done / info.need));
    var segT = info.hl ? hlTot : info.need, segD = info.hl ? Math.max(0, info.days - info.from - info.need) : (info.fin ? info.need : info.done);
    var ids = ['water', 'breath', 'log', watchOn() ? 'hr' : 'move', 'steps'].filter(function (x) { return !(web() && x === 'steps'); });
    var goLine = info.hl ? (info.hlLeft > 0 ? 'Còn ' + info.hlLeft + ' ngày để gặp ' + HL_NAME : HL_NAME + ' đã đến') : (rw ? 'Xong ' + info.need + ' ngày để gặp ' + esc(rw) : 'Xong ' + info.need + ' ngày');
    var dots = ''; for (var d = 1; d <= 9; d++) dots += '<i class="' + (info.hl ? 'p' : (d < n ? 'p' : (d === n ? 'c' : ''))) + '"></i>';
    card.classList.add('kdl2');
    card.setAttribute('aria-label', 'Bạn đang ở Level ' + n + '. ' + goLine + '.');
    card.innerHTML =
      (opts.start ? '' : '<button type="button" class="kdl-x" aria-label="Đóng"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>') +
      '<img class="kdl-lvi" src="' + UI_BASE + 'lv_' + n + '.webp" alt="" aria-hidden="true" onerror="this.style.display=\'none\';this.nextSibling.style.cssText=\'position:static;width:auto;height:auto;clip:auto\'"><h3 id="kdl-t" class="kdd-sr">Level ' + n + '</h3>' +
      miniRing(segT, segD, info.hl ? 'hac_long' : rwId(n), info.hl ? info.hlLeft <= 0 : info.fin) +
      '<p class="kdl-go">' + goLine + '</p><div class="kdl-dots" aria-hidden="true">' + dots + '</div>' +
      '<p class="kdl-h">Mỗi ngày làm</p><div class="kd2-grid">' +
      ids.map(function (id) { var t = cardText({ id: id, st: 'todo', d: '' }, n); return '<div class="kd2-card" style="--c:' + COL[id] + '"><span class="kd2-top"><i></i><b>' + (id === 'hr' ? 'Vận động' : id === 'steps' ? 'Bước chân' : id === 'log' ? 'Ghi chỉ số' : id === 'water' ? 'Uống nước' : id === 'breath' ? 'Thở sâu' : 'Vận động') + '</b></span><span class="kd2-num' + (t.w ? ' w' : '') + '">' + esc(t.big) + (t.unit ? '<small>' + esc(t.unit) + '</small>' : '') + '</span></div>'; }).join('') + '</div>' +
      '<p class="kdl-rule">Không bị trừ gì. Lỡ ngày thì hôm sau làm tiếp, các ngày được cộng dồn.</p>' +
      '<button type="button" class="kdl-ok" id="kdl-ok">' + (opts.start ? 'Bắt đầu' : 'Đóng') + '</button>';
    card.addEventListener('click', function (e) {
      var x = e.target.closest('.kdl-x'), ok = e.target.closest('#kdl-ok');
      if (x) { ov.remove(); return; }
      if (ok) { try { opts.tap && opts.tap(840); } catch (e2) {} if (opts.start) setLevel(); ov.remove(); try { opts.start && opts.onPick && opts.onPick(n); } catch (e3) {} }
    });
    if (!opts.start) ov.addEventListener('click', function (e) { if (e.target === ov) (window.kdNudge||function(o){try{var c=o.firstElementChild;c&&c.animate&&c.animate([{translate:'0 0'},{translate:'-8px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:280,easing:'ease-out'})}catch(e){}})(ov); });
    ov.appendChild(card); document.body.appendChild(ov);
  }

  /* Bảng việc hôm nay. opts: {welcome:{coin,guest,name}, onChange, tap, auto, water(n), log(), changeLevel()} */
  var timer = 0;
  function stop() { if (timer) { clearInterval(timer); timer = 0; } }
  function fmt(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); s = s % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }

  /* ----- Việc hôm nay: bố cục mới (vòng việc, vòng ngày của Level, bóng nhân vật, thẻ viền màu) ----- */
  var ORDER = { water: 0, breath: 1, log: 2, move: 3, hr: 3, steps: 4 };
  var NODEG = { water: ['#7dd3fc', '#0ea5e9'], breath: ['#e9d5ff', '#a855f7'], log: ['#fde68a', '#f59e0b'], move: ['#86efac', '#22c55e'], steps: ['#fecdd3', '#f43f5e'] };
  var GLOW = { water: 'rgba(56,210,255,.34)', breath: 'rgba(181,137,255,.34)', log: 'rgba(255,207,86,.30)', move: 'rgba(255,154,60,.34)', hr: 'rgba(255,154,60,.34)', steps: 'rgba(255,110,104,.38)' };
  var COL = { water: '#38d2ff', breath: '#b589ff', log: '#ffcf56', move: '#ff9a3c', hr: '#ff9a3c', steps: '#ff6e68' };
  var UI2 = UI_BASE_2();
  var ICO2 = { water: 'ly_nuoc', breath: 'may_gio', log: 'trang_goi', move: 'dong_ho_bam', hr: 'tim_nhip', steps: 'giay_do' };   /* D, C (không đồng hồ): đồng hồ bấm giờ; B, A (có đồng hồ): nhịp tim */
  var CLS2 = { water: 'c-cy', breath: 'c-pu', log: 'c-go', move: 'c-gr', hr: 'c-gr', steps: 'c-st' };
  function icoOf(k) { return k.id === 'steps' && k.st === 'info' ? 'giay_het_cb' : (ICO2[k.id] || 'trang_goi'); }
  var ICO = {
    water: '<path d="M12 3.5c3.2 4 5.5 6.8 5.5 10a5.5 5.5 0 0 1-11 0c0-3.2 2.3-6 5.5-10z"/>',
    breath: '<path d="M3 9h10a2.6 2.6 0 1 0-2.6-2.6M3 13h14a2.6 2.6 0 1 1-2.6 2.6M3 17h7"/>',
    log: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    move: '<circle cx="14.5" cy="5" r="1.8"/><path d="M12 9l-3 3 2.5 2-1.5 5M12 9l3.5 1.5 2 3M11.5 14l3 2.5 .5 3.5M9 12l-3-1"/>',
    steps: '<circle cx="12.5" cy="4.5" r="1.8"/><path d="M12 8.5l-1 5 3 2 .5 4.5M11 13.5l-3 2.5M12 8.5l3 2.5 2.5 .5M9.5 9.5l2.5-1"/>'
  };
  function ic(id, col, sz) { var k = id === 'hr' ? 'move' : id; return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICO[k] || '') + '</svg>'; }
  function polar(cx, cy, r, deg) { var a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function arc(cx, cy, r, d0, d1) { var p0 = polar(cx, cy, r, d0), p1 = polar(cx, cy, r, d1); return 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + ((d1 - d0) > 180 ? 1 : 0) + ' 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1); }
  /* Bước chân: số phút còn lại tính thật từ số bước còn thiếu. Nhịp mặc định 100 bước/phút; nếu app có nhịp đi bộ thật của người dùng (KDriveCore.getStepPace) thì dùng, kẹp 80 đến 130. */
  function stepPace() { var p = 100; try { if (window.KDriveCore && typeof KDriveCore.getStepPace === 'function') { var v = +KDriveCore.getStepPace(); if (v > 0) p = v; } } catch (e) {} return Math.max(80, Math.min(130, p)); }
  function stepLeftTxt(goal, cur) {
    if (!(goal > 0)) return '';
    var left = Math.round(goal - (cur > 0 ? cur : 0));
    if (left <= 0) return 'Đã đủ bước';
    var m = Math.max(1, Math.ceil(left / stepPace()));
    return 'Còn ' + nf(left) + ' bước, khoảng ' + (m >= 60 ? Math.floor(m / 60) + ' giờ' + (m % 60 ? ' ' + (m % 60) + ' phút' : '') : m + ' phút');
  }
  function stepMin(id) { var g = goals(id); return g ? Math.max(5, Math.round((g.steps - 1000) / 100)) : 10; }   /* đi thêm khoảng N phút: (mục tiêu bước trừ 1.000) chia 100; việc thường ngày đã có vài trăm bước */
  /* nội dung từng thẻ: { big, unit, d, live } */
  function cardText(k, n) {
    var g = goals(n) || {}, live = '', m = /Hôm nay:.*?(?=\.\s|$)/.exec(k.d || ''); if (m) live = m[0];
    if (k.id === 'water') return { big: nf(tb(n).water), unit: 'ly', d: 'Trong cả ngày, uống rải rác', live: '' };
    if (k.id === 'breath') return { big: nf(tb(n).breath), unit: 'phút', d: 'Thở chậm, đều', live: '' };
    if (k.id === 'log') {
      if (k.st === 'info') return { big: k.tg || '--', unit: 'giờ', d: k.d || '', live: '' };   /* giấc ngủ từ máy ngắn hơn mục tiêu: thẻ chỉ để xem */
      var d = k.d || '', waitHint = k.kind === 'auto' && k.st === 'todo';
      if (!d || d === 'Giấc ngủ và cân nặng' || d === 'Giấc ngủ, cân nặng 7 ngày một lần') d = 'Và cân nặng, 7 ngày một lần';
      return { big: 'Giấc ngủ', unit: '', d: waitHint ? 'Đeo đồng hồ khi ngủ, giấc ngủ tự gửi về' : d, live: '', w: true };
    }
    if (k.id === 'move') return { big: nf(tb(n).move), unit: 'phút', d: 'Squat, hít đất hoặc giãn người', live: '' };
    if (k.id === 'hr') return { big: nf(g.hr || 0), unit: 'bpm', d: 'Đeo đồng hồ, vận động nhẹ cho nhịp tim lên mức này', live: live };
    if (k.id === 'steps') {
      var lv2 = live; if (!lv2 && k.kind === 'phone' && k.st === 'todo' && k.d && k.d !== 'Điện thoại tự đếm bước') lv2 = k.d;
      if (k.st === 'info') return { big: nf(g.steps || 0), unit: 'bước', d: k.d || 'Điện thoại chưa đếm được bước', live: '' };
      return { big: nf(g.steps || 0), unit: 'bước', d: stepLeftTxt(g.steps || 0, lm().steps) || ('Đi thêm khoảng ' + stepMin(n) + ' phút'), live: lv2 };
    }
    return { big: '', unit: '', d: k.d || '', live: '' };
  }
  function miniRing(seg, done, silId, silOn) {
    seg = Math.max(1, seg); done = Math.min(seg, done);
    var h = '<svg class="kd2-ring" viewBox="0 0 300 300" role="img" aria-label="' + done + ' trên ' + seg + ' ngày"><circle cx="150" cy="150" r="100" fill="#120d3c" stroke="rgba(120,100,220,.35)" stroke-width="1.5"/>';
    var sg = 360 / seg, sp = seg > 1 ? Math.min(7, sg * .35) : 0;
    for (var i = 0; i < seg; i++) { var b0 = i * sg + sp / 2, b1 = (i + 1) * sg - sp / 2; if (seg === 1) { b0 = 0; b1 = 359.9; } h += '<path d="' + arc(150, 150, 124, b0, b1) + '" fill="none" stroke="' + (i < done ? '#FF9F1A' : 'rgba(120,100,220,.38)') + '" stroke-width="12" stroke-linecap="round"/>'; }
    var sv = ''; try { sv = window.kdMascot && silId ? kdMascot(silId, 3) : ''; } catch (e) { sv = ''; }
    if (sv) h += '<foreignObject x="105" y="92" width="90" height="90"><div xmlns="http://www.w3.org/1999/xhtml" class="sil' + ((silOn || silId !== 'hac_long') ? ' on' : '') + '" style="width:90px;height:90px;display:grid;place-items:center">' + sv.replace(/<svg /, '<svg style="width:84px;height:84px" ') + '</div></foreignObject>';
    else h += '<text x="150" y="150" text-anchor="middle" dominant-baseline="central" font-size="40" font-weight="800" fill="#6D5BD0">?</text>';
    return h + '<text x="150" y="205" text-anchor="middle" font-size="14" font-weight="600" fill="#DCD6FA">' + done + ' trên ' + seg + ' ngày</text></svg>';
  }
  function ringSvg(items, info, adjDone, allOk, silId, silOn, popN, quiet0) {
    var N = items.length, C0 = 118, RN = 89, RA = 76, h = '';
    var seg = Math.max(1, info.hl ? (info.hlTot || 4) : info.need), done = Math.min(seg, adjDone);
    var nDone = items.filter(function (k) { return k.st === 'done'; }).length;
    h += '<svg class="kd2-ring" viewBox="0 0 236 236" role="img" aria-label="Xong ' + nDone + ' trên ' + N + ' việc. ' + done + ' trên ' + seg + ' ngày">';
    h += '<defs><radialGradient id="kd2w" cx="50%" cy="50%" r="50%"><stop offset=".54" stop-color="#181336" stop-opacity=".88"/><stop offset=".72" stop-color="#6052a4" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></radialGradient><radialGradient id="kd2d" cx="50%" cy="35%" r="76%"><stop offset="0" stop-color="#3a2f75"/><stop offset=".76" stop-color="#1b153c"/></radialGradient></defs>';
    /* vòng quỹ đạo to quay quanh đã bỏ: chỉ giữ hai vòng tròn và tiến độ */
    h += '<circle cx="' + C0 + '" cy="' + C0 + '" r="88" fill="url(#kd2w)" stroke="rgba(255,255,255,.18)" stroke-width="1.5"/>';
    /* cung màu cho từng việc: sáng khi xong, mờ khi chưa */
    var span = 360 / Math.max(1, N);
    items.forEach(function (k, i) {
      var c = COL[k.id] || '#fff', on = k.st === 'done', a0 = i * span + 7, a1 = (i + 1) * span - 3.5;
      if (N === 1) { a0 = 0; a1 = 359.9; }
      h += '<path d="' + arc(C0, C0, RA, a0, a1) + '" fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round" style="opacity:' + (on ? 1 : .22) + ';filter:drop-shadow(0 0 4px ' + c + ')"/>';
    });
    /* vòng trong: một đoạn cho mỗi ngày của Level, ngày xong thì sáng màu cam */
    var sg = 360 / seg, sp = seg > 1 ? Math.min(7, sg * .35) : 0;
    for (var i = 0; i < seg; i++) {
      var on2 = i < done, b0 = i * sg + sp / 2, b1 = (i + 1) * sg - sp / 2; if (seg === 1) { b0 = 0; b1 = 359.9; }
      h += '<path d="' + arc(C0, C0, 60, b0, b1) + '" fill="none" stroke="' + (on2 ? '#FF9F1A' : 'rgba(120,100,220,.38)') + '" stroke-width="10" stroke-linecap="round"/>';
    }
    /* đĩa giữa: bóng nhân vật sắp gặp (tối, chưa lộ mặt); đã gặp thì hiện rõ */
    h += '<circle cx="' + C0 + '" cy="' + C0 + '" r="52" fill="url(#kd2d)" stroke="rgba(132,186,255,.38)" stroke-width="1.5"/>';
    var sv = ''; try { sv = window.kdMascot && silId ? kdMascot(silId, 3) : ''; } catch (e) { sv = ''; }
    if (sv) h += '<foreignObject x="82" y="76" width="72" height="72"><div xmlns="http://www.w3.org/1999/xhtml" class="sil' + ((silOn || silId !== 'hac_long') ? ' on' : '') + '" style="width:72px;height:72px;display:grid;place-items:center">' + sv.replace(/<svg /, '<svg style="width:68px;height:68px" ') + '</div></foreignObject>';
    else h += '<text x="118" y="112" text-anchor="middle" dominant-baseline="central" font-size="34" font-weight="800" fill="#6D5BD0">?</text>';
    var pt = info.hl && info.hlLeft === 0 ? 'Đã cộng dồn ' + info.days + ' ngày' : done + ' trên ' + seg + ' ngày', pw = Math.max(78, pt.length * 6.6 + 22);
    h += '<rect x="' + (118 - pw / 2).toFixed(1) + '" y="161" width="' + pw.toFixed(1) + '" height="19" rx="9.5" fill="#231c47" stroke="rgba(255,255,255,.28)"/><text x="118" y="171" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="800" fill="#e8e2ff">' + esc(pt) + '</text>';
    /* các nút icon quanh vòng đã bỏ: từng việc xem ở các ô bên dưới */
    return h + '</svg>';
  }
  /* ban đêm (0h đến 5h, hoặc giờ ngủ người chơi cài, trừ lúc đã đánh thức): không chấm đỏ, không nhấp nháy */
  function quiet() {
    try { if (typeof window.quietNow === 'function') return !!window.quietNow(); } catch (e) {}
    try { if (window.KDClock) return !!KDClock.asleep(); } catch (e) {}
    var h = new Date().getHours(); return h >= 0 && h < 5;
  }
  /* số đo thật hôm nay (chỉ khi có dữ liệu): dùng cho dòng nhỏ trên ô và màn chi tiết */
  function lm() { try { return KDriveCore.getLiveMetrics() || {}; } catch (e) { return {}; } }
  function dec1(x) { return String(Math.round(x * 10) / 10).replace('.', ','); }
  function sleepTxt(v) {
    if (v.sleep > 0) return dec1(v.sleep) + ' giờ';
    try { var c2 = KDriveCore.getCI2(); if (c2.sleepB != null && c2.sleepB > 0 && KDriveCore.SLEEP_BANDS[c2.sleepB]) return KDriveCore.SLEEP_BANDS[c2.sleepB].l; } catch (e) {}
    return '';
  }
  function meas(k, n) {
    var v = lm(), g = goals(n) || {}, o = { mini: '', today: '', rows: [] };
    if (k.id === 'steps' && v.steps > 0) { o.mini = nf(v.steps) + ' / ' + nf(g.steps || 0) + ' bước'; o.today = nf(v.steps) + ' bước'; }
    else if (k.id === 'hr' && v.hr > 0) {
      /* có đồng hồ: số "Hôm nay" là nhịp tim GIỮ ĐƯỢC vài phút, đúng số dùng để chấm việc (không phải đỉnh một lúc, nên không hiện 100 khi chưa đạt) */
      var hv = v.hr, wt = false; try { wt = KDriveCore.getDevices().watch === true; } catch (e) {}
      if (wt) { try { var su = localStorage.getItem('kdrive_live_hr_sus'); if (su != null) hv = Math.min(v.hr, parseInt(su, 10) || 0); } catch (e) {} }
      o.mini = (wt ? '' : 'Cao nhất ') + nf(hv) + ' bpm'; o.today = nf(hv) + ' bpm';
    }
    else if (k.id === 'log') {
      var sl = sleepTxt(v), src = {}, fat = false, teen = false;
      try { src = KDriveCore.getSources(); } catch (e) {}
      try { fat = localStorage.getItem('kdrive_live_fat_src') === 'measured'; teen = KDriveCore.isTeen(); } catch (e) {}
      var wt = v.weight > 0 ? dec1(v.weight) + ' kg' : '';
      o.mini = [sl ? 'Ngủ ' + sl : '', wt].filter(Boolean).join(' · ');
      o.rows.push(['Giấc ngủ', sl || 'Chưa có']); o.rows.push(['Cân nặng', wt ? wt + (src.weight === 'manual' ? ' (nhập tay)' : '') : 'Chưa có']);
      if (fat && !teen) { if (v.fat > 0) o.rows.push(['Tỷ lệ mỡ', dec1(v.fat) + ' %']); if (v.water > 0) o.rows.push(['Nước ước tính', dec1(v.water) + ' %']); }
    }
    return o;
  }
  function fit(box) {
    var el = box.querySelector && box.querySelector('.kd2'); if (!el || !el.clientHeight) return;
    var lvl = 0; el.setAttribute('data-fit', '0');
    function over() {
      if (el.scrollHeight > el.clientHeight + 1) return true;
      var cs = el.querySelectorAll('.kd2-card'); for (var i = 0; i < cs.length; i++) if (cs[i].scrollHeight > cs[i].clientHeight + 1 || cs[i].scrollWidth > cs[i].clientWidth + 1) return true;
      var lv = el.querySelector('.kdd-lv'); if (lv && lv.scrollWidth > lv.clientWidth + 1) return true;
      return false;
    }
    while (lvl < 4 && over()) { lvl++; el.setAttribute('data-fit', String(lvl)); }
  }
  function render(box, opts) {
    opts = opts || {}; css(); stop();
    if (!hasLevel()) { box.innerHTML = ''; try { var m0 = box.closest('.pastel-modal'); if (m0) m0.classList.remove('kd2-full'); } catch (e) {} return; }
    var all = list(opts.auto), items = all.filter(function (k) { return k.st !== 'info'; }).sort(function (a, b) { return (ORDER[a.id] == null ? 9 : ORDER[a.id]) - (ORDER[b.id] == null ? 9 : ORDER[b.id]); });
    var cards = all.slice().sort(function (a, b) { return (ORDER[a.id] == null ? 9 : ORDER[a.id]) - (ORDER[b.id] == null ? 9 : ORDER[b.id]); });
    var todo = items.filter(function (k) { return k.st === 'todo'; }).length, running = all.some(function (k) { return k.run; });
    var wl = opts.workLeft | 0, pl = opts.partLeft | 0, nDone = items.length - todo, allOk = items.length > 0 && todo === 0;
    var n = level(), info = lvInfo(n), nm = info.hl ? HL_NAME : rwName(n);
    var counted = 0; try { counted = KDriveCore.vnDays() - KDriveCore.vnDaysBefore(); } catch (e) {}
    var rest = wl + pl, full = allOk && rest === 0;   /* ngày chỉ tính khi xong cả việc chính, việc thêm */
    var adj = (full && counted < 1) ? 1 : 0;   /* làm đủ việc nhưng sổ chưa kịp ghi ngày hôm nay: vẫn tính ngày này trên vòng */
    var segTot = info.hl ? (KDriveCore.LV_HL - info.from - info.need) : info.need;
    var base = info.hl ? Math.max(0, info.days - info.from - info.need) : info.done;
    info.hlTot = segTot;
    var doneSeg = Math.min(segTot, base + adj), leftD = Math.max(0, segTot - doneSeg);
    var fin = info.hl ? info.hlLeft - adj <= 0 : (info.fin || doneSeg >= segTot);
    var w = opts.welcome, wel = '';
    if (w) {
      wel = '<div class="kdd-wel"><b>Hoàn tất nhập môn</b><p>' + 'Duy trì nhịp sinh hoạt mỗi ngày để bạn đồng hành đồng điệu và tiến hóa cùng bạn.</p>' +
        (w.coin ? '<i>+' + w.coin + ' Coin chào mừng</i>' : (w.guest ? '<p>Chế độ chơi thử không nhận Coin.</p>' : '')) + '</div>';
    }
    var silId = info.hl ? 'hac_long' : rwId(n);
    var lvRest = info.hl ? (fin ? HL_NAME + ' đã đến' : 'Còn ' + leftD + ' ngày để gặp ' + HL_NAME) : (fin ? 'hoàn thành' + (nm ? ' · ' + nm + ' đã đến' : '') : 'Xong ' + info.need + ' ngày' + (nm ? ' để gặp ' + nm : ''));
    var lvSep = (!info.hl && fin) ? '' : ' ·', lvTxt = 'Level ' + n + lvSep + ' ' + lvRest;
    var msg = '';
    if (full) msg = fin ? 'Xong rồi, được 1 ngày. ' + (info.hl ? HL_NAME : 'Level ' + n + ' hoàn thành') + (nm && !info.hl ? ', ' + nm + ' đã đến.' : ' đã đến.') : 'Xong rồi, được 1 ngày. ' + (nm || 'Bạn đồng hành') + ' gần thêm một chút. Còn ' + leftD + ' ngày nữa.';
    else if (opts.missed && nDone === 0) msg = 'Không sao, hôm nay làm tiếp.';
    else if (allOk && rest > 0) msg = 'Còn ' + rest + ' việc chính hoặc việc thêm để được 1 ngày.';
    var isReady = function (k) { return k.st === 'todo' && k.kind !== 'auto' && !(k.kind === 'phone' && k.wait) && !k.run; };
    var nextCard = cards.filter(isReady)[0];
    var bottom = (!full && (nextCard || rest > 0)) ? '<button type="button" class="kd2-next" data-a="next">Làm việc tiếp theo</button>'
      : (opts.close ? '<button type="button" class="kd2-next quiet" data-a="close">Đóng</button>' : '');
    var dotsH = ''; for (var dd = 1; dd <= 9; dd++) dotsH += '<i class="' + (info.hl ? 'p' : (dd < n ? 'p' : (dd === n ? 'c' : ''))) + '"></i>';
    var qt = quiet(), prevSt = box._kdSt || null, curSt = {};
    all.forEach(function (k) { curSt[k.id] = k.st; });
    box._kdSt = curSt;
    function popCls(k) { return prevSt && prevSt[k.id] && prevSt[k.id] !== 'done' && k.st === 'done' ? ' pop' : ''; }
    function tickOf(k) { return '<span class="kd2-ok' + popCls(k) + '" role="img" aria-label="Đã xong"><img src="' + UI2 + 'xong.webp" alt=""></span>'; }
    /* thẻ chưa xong: chấm đỏ nhấp nháy cùng chỗ với tick; ban đêm (quietNow) không có chấm, chỉ chữ cho trình đọc màn hình */
    function dotOf(k) { return qt ? '<span class="kdd-sr">Chưa xong</span>' : '<span class="kd2-rd" role="img" aria-label="Chưa xong"><i></i></span>'; }
    function markOf(k) { return k.st === 'done' ? tickOf(k) : ((k.st === 'info' && k.id === 'log') ? '' : dotOf(k)); }
    function cname(k) { return k.id === 'hr' ? 'Vận động' : (k.id === 'steps' ? 'Bước chân' : (k.id === 'log' ? (k.st === 'info' ? 'Giấc ngủ' : 'Ghi chỉ số') : k.t)); }
    function num(t) { return '<span class="kd2-num' + (t.w ? ' w' : '') + '">' + esc(t.big) + (t.unit ? '<small>' + esc(t.unit) + '</small>' : '') + '</span>'; }
    /* ô chỉ có tên và số; mô tả và nút làm nằm trong màn chi tiết khi chạm vào ô */
    var rv = null; try { rv = (KDriveCore.aiReview && KDriveCore.aiReview()) || null; } catch (e) { rv = null; }
    var aiH = rv ? '<button type="button" class="kd2-ai" data-a="ai">' + esc(rv.tip) + '</button>' : '';
    var sheet = '', open = box._kd2 || '';
    if (w && box._kdwSeen !== w) {
      sheet = '<div class="kd2-sheet" data-sh="1"><div class="kd2-sh" style="--c:#FF9F1A">' + wel + '<button type="button" class="kdd-go" data-a="shw">Bắt đầu</button></div></div>';
    } else if (open === '__ai' && rv) {
      sheet = '<div class="kd2-sheet" data-sh="1"><div class="kd2-sh" style="--c:#A78BFA"><div class="kd2-hd"></div><div class="kd2-shtop"><div><h5>AI nhận xét ' + rv.n + ' ngày gần đây</h5></div><button type="button" class="kd2-sx" data-a="shx" aria-label="Đóng"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
        '<p class="lv">' + esc(rv.tip) + '</p><p>' + esc((rv.lines || []).join(' ') + ' ' + (rv.next || '')) + '</p><button type="button" class="kd2-cl" data-a="shx">Đóng</button></div></div>';
    } else if (open) {
      var ko = cards.filter(function (k) { return k.id === open; })[0];
      if (ko) {
        var to = cardText(ko, n), ms = meas(ko, n), co = COL[ko.id] || '#A78BFA', act = '';
        if (ko.kind === 'log') {
          var dv = {}, pit = [], src2 = {}, v2 = lm(); try { dv = KDriveCore.getDevices(); pit = KDriveCore.checkinPlan().items; src2 = KDriveCore.getSources(); } catch (e) {}
          var slp = pit.filter(function (x) { return x.key === 'sleep'; })[0], locked = !!(slp && slp.open === false && !slp.done);
          var cls = ko.st === 'done' ? 'kd2-sec' : 'kdd-go', b1 = '';
          act = ko.st === 'done' ? '<div class="kd2-okline">Đã xong hôm nay</div>' : '';
          var miss = false; try { miss = dv.watch === true && KDInput.sleepMiss() && !(slp && (slp.auto || slp.done)); } catch (e) {}
          if (miss) act += '<span class="kd2-wait">Không tìm thấy giấc ngủ đêm qua trong đồng hồ. Bạn nhập tay nhé.</span>';
          if (dv.watch !== true || miss) { if (locked) act += '<span class="kd2-wait">Nhập giấc ngủ được sau 5 giờ sáng.</span>'; else { act += '<button type="button" class="' + cls + '" data-a="man" data-k="sleep">Nhập giấc ngủ</button>'; cls = 'kd2-sec'; } }
          else if (ko.st === 'todo' && !(slp && (slp.auto || slp.done))) act += '<span class="kdd-st kdd-wa">Giấc ngủ chờ đồng hồ gửi về</span>';
          var freshW = false; try { freshW = !!(KDriveCore.getManualWeight(6) && v2.weight > 0); } catch (e) {}   /* cân nặng đã có trong 7 ngày: không hiện nút nhập lại */
          if (dv.scale !== true && !freshW && !(src2.weight === 'device' && v2.weight > 0)) act += '<button type="button" class="' + cls + '" data-a="man" data-k="weight">Nhập cân nặng</button>';
        } else if (ko.st === 'done') act = '<div class="kd2-okline">Đã xong hôm nay</div>';
        else if (ko.st === 'info' && ko.id === 'steps') act = '<button type="button" class="kdd-go" data-a="man" data-k="steps">Nhập số bước</button>';
        else if (ko.st === 'todo') {
          if (ko.id === 'hr' && lm().hr > 0) act = '<span class="kdd-st">Đã nhận nhịp tim từ đồng hồ</span>';   /* đã có nhịp tim: không "chờ đồng hồ", chỉ việc vận động cho nhịp tim lên */
          else if (ko.id === 'steps' && lm().steps > 0 && (watchOn() || (KDriveCore.phoneStepsOn && KDriveCore.phoneStepsOn()))) act = '';   /* đã có bước chân: không "chờ đồng hồ", không cần kiểm tra gì thêm */
          else if (ko.kind === 'auto' || (ko.kind === 'phone' && ko.wait)) act = '<span class="kdd-st kdd-wa">' + esc(ko.wait || 'Chờ đồng hồ') + '</span>';
          else if (ko.run) act = '<button type="button" class="kdd-go run" data-t="' + ko.run + '" disabled>' + fmt(ko.run - Date.now()) + '</button>';
          else act = '<button type="button" class="kdd-go" data-a="go" data-id="' + ko.id + '">' + esc(ko.go || 'Làm ngay') + '</button>';
        }
        if (ko.id === 'steps' && ko.st !== 'done' && !(lm().steps > 0 && (watchOn() || (KDriveCore.phoneStepsOn && KDriveCore.phoneStepsOn())))) act += (box._kdChk ? '<span class="kd2-wait">' + esc(box._kdChk) + '</span>' : '') + (box._kdOffer ? '<button type="button" class="kdd-go" data-a="swm" data-m="' + box._kdOffer + '">' + (box._kdOffer === 'watch' ? 'Chuyển sang chế độ đồng hồ' : 'Chuyển sang chế độ không đồng hồ') + '</button>' : '') + '<button type="button" class="kd2-sec" data-a="chk">Kiểm tra kết nối</button>';
        var pill = ko.st === 'done' ? '<span class="kd2-pill ok">Đã xong hôm nay</span>' : (ko.st === 'info' ? '<span class="kd2-pill">' + (ko.id === 'log' ? 'Chỉ để xem' : 'Chưa đo được') + '</span>' : '<span class="kd2-pill go">Đang thực hiện</span>');
        var today = (ko.st === 'info' && ko.id === 'log') ? (String(ko.sv || '--').replace('.', ',') + ' giờ') : ms.today || (ko.st === 'done' ? 'Xong' : (to.live ? to.live.replace(/^Hôm nay:\s*/, '') : 'Chưa xong'));
        sheet = '<div class="kd2-sheet" data-sh="1"><div class="kd2-sh" style="--c:' + co + '"><div class="kd2-hd"></div><div class="kd2-shtop"><div>' + pill + '<h5>' + esc(cname(ko)) + '</h5></div><button type="button" class="kd2-sx" data-a="shx" aria-label="Đóng"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
          '<div class="kd2-box"><div><small>Mục tiêu ngày</small>' + num(to) + '</div><div class="r"><small>Hôm nay</small><b>' + esc(today) + '</b></div></div>' +
          (ms.rows.length ? '<div class="kd2-rows">' + ms.rows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>' : '') + '<p>' + esc(to.d) + '</p>' + act + '</div></div>';
      }
    }
    var mod = box.closest ? box.closest('.pastel-modal') : null; if (mod) mod.classList.add('kd2-full');
    var qOpen = !!box._kdq && !sheet, pk = '';
    try { pk = KDriveCore.inLearning && KDriveCore.inLearning() ? '<p>Sau ' + KDriveCore.LEARN_DAYS + ' ngày AI hiểu nhịp sống của bạn.</p>' : ''; } catch (e) { pk = ''; }
    var pop = qOpen ? '<div class="kd2-pbk" data-a="qx"></div><div class="kd2-pop" role="dialog" aria-label="Giải thích"><b class="t">Địa Luân · Thể chất</b><p>Làm đủ ' + items.length + ' việc là được 1 ngày.</p><p>Chạm từng ô để xem chi tiết.</p><p>Lỡ một ngày cũng không sao, không bị trừ gì, các ngày được cộng dồn.</p><p class="s">Các mốc chỉ mang tính tham khảo, không phải chẩn đoán hay tư vấn y khoa.</p>' + pk + '' + '</div>' : '';
    var rows = Math.max(1, Math.ceil(cards.length / 2)), cmp = '';
    try { var cid = (window.KDCompanion && KDCompanion.current && KDCompanion.current()) || 'pig'; cmp = window.kdMascot ? kdMascot(cid, 3, { noCrown: true }) : ''; } catch (e) { cmp = ''; }   /* nút Mục tiêu: nhân vật người chơi đang dùng */
    box.innerHTML = '<div class="kdd kd2" data-fit="0">' +
      (opts.tip ? '<p class="kd2-tip"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 3.2 22 20.5H2z" fill="#ffc42e" stroke="#e39a00" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 9.5v5" stroke="#5a3a00" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.2" fill="#5a3a00"/></svg><span>' + esc(opts.tip) + '</span></p>' : '') +
      '<h4 class="kd2-h">Việc hôm nay</h4>' +
      '<p class="kdd-lv" aria-label="' + esc(lvTxt) + '"><span class="kdd-sr">Level ' + n + lvSep + '</span> <span>' + esc(lvRest) + '</span></p><div class="kd2-dots" aria-hidden="true">' + dotsH + '</div>' +
      '<div class="kd2-rw">' + '<img class="kd2-lvb" src="' + UI_BASE + 'lv_' + n + '.webp" alt="" aria-hidden="true" onerror="this.style.display=\'none\'">' + (opts.close ? '<button type="button" class="kd2-x" data-a="close" aria-label="Đóng"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' : '') + (opts.sync ? '<button type="button" class="kd2-rb l" id="kd2-sync" data-a="sync" aria-label="Đồng bộ lại"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.6L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14.3 4.6L20 15.5M20 20v-4.5h-4.5"/></svg></button>' : '') +
      (opts.goals ? '<button type="button" class="kd2-rb g" id="kd2-goals" data-a="goals" aria-label="Mục tiêu của bạn">' + cmp + '</button>' : '') +
      '<button type="button" class="kd2-rb r" id="kd2-q" data-a="q" aria-label="Giải thích" aria-expanded="' + (qOpen ? 'true' : 'false') + '">?</button>' +
      ringSvg(items, info, base + adj, allOk, silId, fin, (function () { var o = {}; items.forEach(function (k) { if (popCls(k)) o[k.id] = 1; }); return o; })(), qt) + pop + '</div>' +
      '<div class="kd2-grid" style="--rows:' + rows + '">' +
      cards.map(function (k) {
        var t = cardText(k, n), c = COL[k.id] || '#A78BFA', ms = meas(k, n);
        var tm = k.run && k.st === 'todo' ? '<span class="kd2-tm kdd-go run" data-t="' + k.run + '">' + fmt(k.run - Date.now()) + '</span>' : '<em class="kd2-chev" aria-hidden="true">&rsaquo;</em>';
        var bars = '';
        if (k.id === 'steps' && k.st !== 'info') {
          var gs = (goals(n) || {}).steps || 0, cur = (lm().steps || 0), pr = gs > 0 ? Math.min(1, cur / gs) : 0;
          bars = '<span class="kd2-bars"><i aria-hidden="true"><u style="width:' + Math.round(Math.min(1, pr * 2) * 100) + '%"></u></i><span class="kd2-mini kd2-cap">' + esc(ms.mini || (nf(cur) + ' / ' + nf(gs) + ' bước')) + '</span><i aria-hidden="true"><u style="width:' + Math.round(Math.max(0, Math.min(1, pr * 2 - 1)) * 100) + '%"></u></i></span>';
        }
        return '<button type="button" class="kdd-row kd2-card kd2-c2 ' + (CLS2[k.id] || 'c-cy') + ' ' + k.st + '" data-a="card" data-id="' + k.id + '" style="--c:' + c + ';--g:' + (GLOW[k.id] || 'rgba(167,139,250,.3)') + '"><span class="kd2-top"><img class="kd2-ci" src="' + UI2 + icoOf(k) + '.webp" alt="" aria-hidden="true"><b>' + esc(cname(k)) + '</b>' + tm + '</span>' + num(t) + (bars ? bars : (ms.mini ? '<span class="kd2-mini">' + esc(ms.mini) + '</span>' : '')) + markOf(k) + '</button>';
      }).join('') + '</div>' +
      (msg ? '<p class="kd2-msg">' + esc(msg) + '</p>' : '') + aiH +
      bottom + sheet + '</div>';
    try { if (box._kdro) box._kdro.disconnect(); if (window.ResizeObserver) { box._kdro = new ResizeObserver(function () { fit(box); }); box._kdro.observe(box.querySelector('.kd2')); } } catch (e) {}
    fit(box);
    box.onclick = function (e) {
      var tg = e.target;
      if (tg.getAttribute && tg.getAttribute('data-sh')) { box._kd2 = ''; if (w) box._kdwSeen = w; render(box, opts); return; }   /* chạm nền ngoài màn chi tiết thì đóng */
      if (tg.getAttribute && tg.getAttribute('data-a') === 'qx') { box._kdq = false; render(box, opts); return; }
      var nd = tg.closest && tg.closest('[data-nid]'); if (nd) { try { opts.tap && opts.tap(800); } catch (x) {} box._kd2 = nd.getAttribute('data-nid'); render(box, opts); return; }
      var b = tg.closest('button[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a'), id = b.getAttribute('data-id');
      try { opts.tap && opts.tap(800); } catch (x) {}
      if (a === 'q') { box._kdq = !box._kdq; render(box, opts); return; }
      if (a === 'qx') { box._kdq = false; render(box, opts); return; }
      if (a === 'goals') { box._kdq = false; try { opts.goals && opts.goals(); } catch (x) {} return; }
      if (a === 'swm') { var md = b.getAttribute('data-m'); box._kdChk = 'Đang chuyển...'; box._kdOffer = ''; render(box, opts); try { opts.swm && opts.swm(md, function (m) { box._kdChk = m || ''; render(box, opts); }); } catch (x) { box._kdChk = 'Chưa đổi được. Thử lại.'; render(box, opts); } return; }
      if (a === 'chk') { box._kdChk = 'Đang kiểm tra...'; box._kdOffer = ''; render(box, opts); try { opts.check && opts.check(function (m, off) { box._kdChk = m || ''; box._kdOffer = off || ''; render(box, opts); }); } catch (x) { box._kdChk = 'Chưa kiểm tra được. Thử lại.'; render(box, opts); } return; }
      if (a === 'sync') { try { opts.sync && opts.sync(); } catch (x) {} return; }
      if (a === 'ai') { box._kd2 = '__ai'; render(box, opts); return; }
      if (a === 'man') { box._kd2 = ''; try { opts.manual && opts.manual(b.getAttribute('data-k')); } catch (x) {} return; }
      if (a === 'lv') { try { opts.changeLevel && opts.changeLevel(); } catch (x) {} return; }
      if (a === 'close') { try { opts.close && opts.close(); } catch (x) {} return; }
      if (a === 'shx') { box._kd2 = ''; box._kdChk = ''; box._kdOffer = ''; render(box, opts); return; }
      if (a === 'shw') { box._kdwSeen = w; render(box, opts); return; }
      if (a === 'card') { box._kdChk = ''; box._kdOffer = ''; box._kd2 = id; render(box, opts); return; }
      if (a === 'next') {
        if (nextCard) { box._kd2 = nextCard.id; render(box, opts); }
        else { try { opts.work && opts.work(); } catch (x) {} }
        return;
      }
      box._kd2 = '';
      var k = tasks().filter(function (t) { return t.id === id; })[0]; if (!k) { render(box, opts); return; }
      if (k.kind === 'timer') { startTimer(id, k.min); }
      else if (k.kind === 'count') { mark(id, 'done'); try { opts.water && opts.water(k.n); } catch (x) {} }
      else if (k.kind === 'log') { try { opts.log && opts.log(); } catch (x) {} render(box, opts); return; }
      else if (k.kind === 'phone') { try { opts.phone && opts.phone(function () { render(box, opts); }); } catch (x) {} render(box, opts); return; }
      try { opts.onChange && opts.onChange(); } catch (x) {}
      render(box, opts);
    };
    if (running) {
      timer = setInterval(function () {
        if (!box.isConnected || !box.offsetParent) { stop(); return; }
        var live = box.querySelectorAll('.kdd-go.run'), over = false;
        for (var i = 0; i < live.length; i++) { var end = +live[i].getAttribute('data-t'); if (end <= Date.now()) over = true; else live[i].textContent = fmt(end - Date.now()); }
        if (over) { try { opts.onChange && opts.onChange(); } catch (x) {} render(box, opts); }
      }, 1000);
    }
  }

    function aiOn() { try { return !!(window.KDriveCore && KDriveCore.aiOn && KDriveCore.aiOn()); } catch (e) { return false; } }
  function setAi(on) { try { KDriveCore.setAiOn(on); } catch (e) {} }
  function levelNote() { return watchOn() ? 'Bước chân và nhịp tim theo Level, đồng hồ tự đo.' : 'Việc thể lực mỗi ngày: vận động bấm giờ và bước chân do điện thoại đếm.'; }
  window.KDDaily = { aiOn: aiOn, setAi: setAi, levelNote: levelNote, LV: LV, hasLevel: hasLevel, level: level, levelName: levelName, setLevel: setLevel, rwName: rwName, lvLine: lvLine, lvInfo: lvInfo, sample: sample, list: list, left: left, stats: stats, allDone: allDone, mark: mark, openLevel: openLevel, render: render };
})();
