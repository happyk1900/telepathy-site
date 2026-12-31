/* K-DRIVE · Cấp bạn đồng hành theo ngày Vô Ngã và hiện viền hạng trên avatar.
   Chạy ở mọi trang có avatar (Trạm, Phòng riêng...): lúc mở app, mỗi 20 giây và khi quay lại màn hình, nên bài vừa xong là bạn mới tới ngay.
   Hạng viền chốt theo chế độ của dòng sổ đạt mốc (A vàng, B bạc, C/D/nhập tay ngọc bích) và không đổi về sau.
   Cần nạp trước: kdrive_core.js, kdrive_brain.js, kdrive_mascots.js. */
(function () {
  'use strict';
  /* Mốc tặng nhân vật đọc từ MỘT bảng duy nhất ở kdrive_brain.js (LV_CHAR, LV_CUM, LV_HL), không giữ bảng riêng.
     Hắc Long Thần đến ở LV_HL ngày (sau Level 9), cùng cách ghi với mốc Danh Dự ngày 79 ở cửa hàng (bản "dien", ánh sáng nhẹ hơn bản qua Cửu Giới). Tắt bằng false. */
  var LV9_HL = true;
  function gate() { var K = window.KDriveCore; return (K && K.LV_CHAR) ? K.LV_CHAR.map(function (id, i) { return [id, K.LV_CUM[i]]; }).filter(function (g) { return !!g[0]; }) : []; }
  var FRAME = { gold: 'fr_dn_gold', plat: 'fr_dn_plat', basic: 'fr_dn_jade' };
  var CLS = { gold: 'border-gold', plat: 'border-silver', basic: 'border-jade' };
  var NAME = { gold: 'Viền Vàng (chế độ A)', plat: 'Viền Bạc (chế độ B/C)', basic: 'Viền Ngọc Bích (chế độ D/nhập tay)' };
  function D() { return (window.KD && KD.data) || null; }
  function days() { try { return KDriveCore.vnDays(); } catch (e) { return 0; } }   /* nguồn đếm duy nhất */
  function guest() { try { return KD.guest(); } catch (e) { return false; } }
  /* Khóa lại bạn đồng hành chưa đủ ngày Vô Ngã. Mua hay nhận đều đòi đủ ngày, nên bạn nào có trong danh sách mà số ngày chưa tới mốc
     là do bản thử mở sẵn (hoặc dữ liệu cũ): gỡ ra, đủ ngày thì tự mở lại. Bản thử bấm "Mở 9 bạn" thì cờ kd_test_unlock_all tạm tắt bước này. */
  function reconcile(d, n) {
    try { if (localStorage.getItem('kd_test_unlock_all') === '1') return false; } catch (e) {}
    if (!Array.isArray(d.owned_mascots)) return false;
    var removed = [];
    /* Không gỡ bạn mà người chơi đã NHẬN hợp lệ (có char_tier) dù mốc ngày về sau dời đi; chỉ gỡ bạn do bản thử mở sẵn (không có char_tier). */
    gate().forEach(function (g) {
      var id = g[0], i = d.owned_mascots.indexOf(id);
      if (i < 0 || n >= g[1] || (d.char_tier && d.char_tier[id])) return;
      d.owned_mascots.splice(i, 1); removed.push(id);
      if (d.char_tier) delete d.char_tier[id];
    });
    if (!removed.length) return false;
    if (removed.indexOf(d.active_mascot) >= 0) d.active_mascot = 'pig';
    if (d.equipped && removed.indexOf(d.equipped.mascot) >= 0) d.equipped.mascot = 'pig';
    try { ['kdrive_companion', 'kdrive_companion_pick'].forEach(function (k) { if (removed.indexOf(localStorage.getItem(k)) >= 0) localStorage.setItem(k, 'pig'); }); } catch (e) {}
    try { KD.save(); } catch (e) {}
    try { window.dispatchEvent(new Event('kd:roster')); } catch (e) {}
    return true;
  }
  function run() {
    var d = D(); if (!d || guest() || !window.KDriveCore || !window.KD_MASCOTS) return false;
    var n = days(), ch = false, got = [];
    var okDays = false; try { okDays = !!KDriveCore.mushinStats(); } catch (e) {}
    if (okDays && reconcile(d, n)) ch = true;
    if (!d.char_tier) d.char_tier = {}; if (!Array.isArray(d.owned_items)) d.owned_items = []; if (!Array.isArray(d.owned_mascots)) d.owned_mascots = [];
    gate().forEach(function (g) {
      var id = g[0]; if (n < g[1] || d.char_tier[id]) return;
      var tr = 'basic'; try { tr = KDriveCore.dienTier(KDriveCore.mushinNth(g[1])); } catch (e) {}
      d.char_tier[id] = tr; ch = true; try { window.kdAchChar && kdAchChar(id, g[1]); } catch (e) {}
      var m = KD_MASCOTS[id];
      if (m && m.auto && d.owned_mascots.indexOf(id) < 0) {
        d.owned_mascots.push(id); if (id === 'kuro') { try { setTimeout(function () { window.kdKuroPopup && kdKuroPopup(); }, 600); } catch (e) {} } else { got.push(m.name); try { if (window.KDSfx) KDSfx.play('unlock', id); } catch (e) {} }
      }
    });
    if (LV9_HL && n >= KDriveCore.LV_HL && d.owned_items.indexOf('hac_long') < 0) {
      d.owned_items.push('hac_long'); d.hl_src = 'dien';
      if (d.owned_mascots.indexOf('hac_long') < 0) d.owned_mascots.push('hac_long');
      if (d.owned_items.indexOf('ti_hl') < 0) d.owned_items.push('ti_hl');
      ch = true; got.push('Hắc Long Thần');
      try { window.kdAchPush && kdAchPush('hac_long_honor', 'HẮC LONG THẦN THỨC TỈNH', 'Bạn đã đi qua chặng vượt cấp: Hắc Long Thần đã đồng hành cùng bạn. Vào "Đổi nhân vật" để chọn bạn ấy.', 'core'); } catch (e) {}
    }
    if (ch) { try { KD.save(); } catch (e) {}  }
    return ch;
  }
  function toast(list) {
    try {
      var t = document.createElement('div'); t.className = 'kdcs-toast'; t.textContent = 'Bạn mới mở: ' + list.join(' · ');
      document.body.appendChild(t); setTimeout(function () { t.classList.add('out'); }, 3800); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 4400);
    } catch (e) {}
  }
  /* Một số chỗ vẽ avatar bằng đường khác (KDLook, hoạt cảnh): quét lại để svg của bạn đang hiện luôn mang viền hạng của đúng bạn đó */
  function active() { try { if (window.KDCompanion && KDCompanion.current) return KDCompanion.current(); } catch (e) {} var d = D(); return (d && d.active_mascot) || ''; }
  function paint() {
    try { var _r = document.documentElement, _ht = window.kdCharTier ? window.kdCharTier('hac_long') : ''; if (_ht) { if (_r.getAttribute('data-hla') !== _ht) _r.setAttribute('data-hla', _ht); } else _r.removeAttribute('data-hla'); } catch (e) {}
    var d = D(), tr = (window.kdCharTier ? window.kdCharTier(active()) : ''), want = (tr === 'quant' || tr === 'gold' || tr === 'plat' || tr === 'basic') ? 'kd-ct kd-ct-' + tr : '';
    var els = document.querySelectorAll('.comp-avatar > svg, .kdc-av > svg, .comp-avatar > .comp-face > svg'), i;
    for (i = 0; i < els.length; i++) {
      var cur = els[i].getAttribute('class') || '', base = cur.replace(/\bkd-ct(-gold|-plat|-basic|-quant)?\b/g, '').replace(/\s+/g, ' ').trim(), nx = (base + ' ' + want).trim();
      if (nx !== cur) els[i].setAttribute('class', nx);
    }
  }
  var pq = 0; function schedulePaint() { if (pq) return; pq = setTimeout(function () { pq = 0; try { paint(); } catch (e) {} }, 60); }
  function tick() { try { run(); } catch (e) {} paint(); }
  document.addEventListener('DOMContentLoaded', function () { try { new MutationObserver(schedulePaint).observe(document.body, { childList: true, subtree: true }); } catch (e) {} });
  var css = document.createElement('style');
  css.textContent = '.kdcs-toast{position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99999;max-width:88vw;padding:10px 16px;border-radius:16px;background:rgba(30,18,70,.94);color:#fff;font:700 13px/1.4 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4);border:1.5px solid #ffd54a;transition:opacity .6s}.kdcs-toast.out{opacity:0}';
  document.head.appendChild(css);
  window.KDCharSync = { run: run, paint: paint, tick: tick };
  document.addEventListener('DOMContentLoaded', function () { setTimeout(tick, 900); });
  window.addEventListener('load', function () { setTimeout(tick, 1600); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
  setInterval(tick, 20000);
})();
