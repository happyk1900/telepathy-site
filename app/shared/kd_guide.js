/* ===== kd_guide.js: HƯỚNG DẪN TRONG NGÀY (ngón tay chỉ việc nên làm tiếp) =====
   Bật khi người chơi chọn "Chơi theo hướng dẫn" ở cuối phần giới thiệu (kdrive_guide = '1'); "Tự chơi" thì không hiện gì.
   Mỗi ngày vào đều chạy: màn tối lại, chừa một lỗ sáng quanh nút cần chạm, ngón tay chỉ vào đó.
   Người chơi chạm thật vào nút và làm việc ở đó; làm xong thì ngón tay tự chuyển sang việc kế tiếp.
   Ba ngày đầu có câu giải thích; từ ngày thứ tư chỉ còn ngón tay và một dòng ngắn.
   Trang gọi KDGuide.init({ steps, canShow, toast }):
     steps():   [{ id, done, target: () => element, title, long, short, quiet }]   (quiet: chỉ hiện ngón tay) theo đúng thứ tự cần làm
     canShow(): false khi đang có bảng/hộp thoại mở hoặc không ở màn hình chính
   Việc nào đã xong hoặc đã "Bỏ qua" hôm nay thì không hiện lại. "Tắt hôm nay" ẩn hướng dẫn tới 0:00.
   API: init(cfg) | isOn() | setOn(v) | tick() | offToday() | dayNo() */
(function () {
  'use strict';
  if (window.KDGuide) return;
  var K_ON = 'kdrive_guide', K_DAYS = 'kdrive_guide_days', K_SKIP = 'kdrive_guide_skip', K_OFF = 'kdrive_guide_off', K_END = 'kdrive_guide_end';
  /* TẠM TẮT: hướng dẫn bằng ngón tay, vòng sáng và màn tối hay làm kẹt. Bật lại khi có cách hướng dẫn mới: đổi thành false. */
  var DISABLED = true;
  var LONG_DAYS = 3, cfg = null, root, dim, ring, hand, tip, skipAll, timer = null, curId = '', scrolled = '', scrolledEl = null, scrollUntil = 0, curLock = false, curEl = null;

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function today() { var d = (window.kdDayDate?kdDayDate():new Date()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function isOn() { return !DISABLED && ls(K_ON) === '1'; }
  function offToday() { return ls(K_OFF) === today(); }
  function days() { try { return JSON.parse(ls(K_DAYS) || '[]') || []; } catch (e) { return []; } }
  /* thứ tự ngày dùng hướng dẫn (1, 2, 3...): ghi nhận lần đầu hướng dẫn hiện trong ngày */
  function dayNo() {
    var a = days(), t = today(), i = a.indexOf(t);
    if (i < 0) { a.push(t); lset(K_DAYS, JSON.stringify(a.slice(-90))); i = a.length - 1; }
    return i + 1;
  }
  function skips() { try { var o = JSON.parse(ls(K_SKIP) || '{}') || {}; return o.d === today() ? o.ids || [] : []; } catch (e) { return []; } }
  function addSkip(id) { var a = skips(); if (a.indexOf(id) < 0) a.push(id); lset(K_SKIP, JSON.stringify({ d: today(), ids: a })); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var CSS = '' +
    '.kdg{position:fixed;inset:0;z-index:9800;display:none;pointer-events:none;font-family:"Be Vietnam Pro",system-ui,sans-serif}.kdg.on{display:block}' +
    '.kdg-dim{position:absolute;inset:0;background:rgba(14,8,40,.74);pointer-events:auto}' +
    '.kdg-ring{position:absolute;border-radius:22px;border:3px solid #ffe6a8;box-shadow:0 0 0 4px rgba(255,230,168,.25),0 0 26px 6px rgba(255,230,168,.5);pointer-events:none;animation:kdgPulse 1.8s ease-in-out infinite}' +
    '@keyframes kdgPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.7;transform:scale(1.03)}}' +
    '.kdg-hand{position:absolute;width:52px;height:52px;pointer-events:none;color:#fff;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5));--kdi-a:#ffd54a}.kdg-hand svg{width:100%;height:100%;display:block}' +
    '.kdg-hand i{display:block;width:100%;height:100%;animation:kdgTap 1.3s ease-in-out infinite}.kdg-hand.up i{transform-origin:50% 50%}' +
    '@keyframes kdgTap{0%,100%{transform:translate(0,0)}50%{transform:translate(-4px,-10px)}}' +
    '.kdg-tip{position:absolute;background:linear-gradient(180deg,#2c2070,#1a1242);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:22px;padding:14px 16px 8px;box-shadow:0 14px 34px rgba(0,0,0,.5);pointer-events:auto}' +
    '.kdg-tip b{display:block;font:800 17px/1.25 "Playfair Display","Be Vietnam Pro",system-ui,serif;text-wrap:balance}.kdg-tip p{margin:4px 0 0;font:500 13.5px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#d3c9f3;text-wrap:balance}' +
    '.kdg-row{display:flex;justify-content:space-between;gap:8px;margin-top:6px;border-top:1px solid rgba(255,255,255,.12);padding-top:2px}' +
    '.kdg-row button{border:0;background:transparent;padding:9px 4px;font:600 12.5px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#b9aee6;cursor:pointer}' +
    '.kdg-skipall{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);display:none;pointer-events:auto;border:0;background:rgba(20,12,52,.72);color:#cfc6ee;padding:10px 18px;border-radius:99px;font:600 12.5px "Be Vietnam Pro",system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;z-index:2}.kdg-skipall.on{display:block}' +
    '@media (prefers-reduced-motion:reduce){.kdg-ring,.kdg-hand i{animation:none}}';

  function build() {
    if (root) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.className = 'kdg'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Hướng dẫn');
    dim = document.createElement('div'); dim.className = 'kdg-dim';
    ring = document.createElement('div'); ring.className = 'kdg-ring';
    hand = document.createElement('div'); hand.className = 'kdg-hand'; hand.innerHTML = '<i>' + ((window.KDIcons && KDIcons.svg) ? KDIcons.svg('hand') : '') + '</i>';
    tip = document.createElement('div'); tip.className = 'kdg-tip'; tip.setAttribute('aria-live', 'polite');
    skipAll = document.createElement('button'); skipAll.type = 'button'; skipAll.className = 'kdg-skipall'; skipAll.textContent = 'Bỏ qua hướng dẫn';
    root.appendChild(dim); root.appendChild(ring); root.appendChild(hand); root.appendChild(tip); root.appendChild(skipAll);
    skipAll.addEventListener('click', function (e) { e.stopPropagation(); try { if (cfg.setupOn && cfg.setupOn()) return; } catch (x) {} curLock = false; skipAll.classList.remove('on'); try { if (cfg.onSkipAll) cfg.onSkipAll(); } catch (x) {} hide(); setTimeout(tick, 60); });
    document.body.appendChild(root);
    tip.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      if (b.getAttribute('data-act') === 'skip') { if (curId) { addSkip(curId); try { if (cfg.onSkip) cfg.onSkip(curId); } catch (x) {} } curId = ''; tick(); }
      else if (b.getAttribute('data-act') === 'off') { lset(K_OFF, today()); hide(); }
    });
  }
  function hide() { if (root) root.classList.remove('on'); if (skipAll) skipAll.classList.remove('on'); curId = ''; curLock = false; curEl = null; }
  function vis(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false;
    var cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05;
  }

  function place(el) {
    var r = el.getBoundingClientRect(), pad = 7, W = window.innerWidth, H = window.innerHeight;
    var L = Math.max(0, r.left - pad), T = Math.max(0, r.top - pad), R = Math.min(W, r.right + pad), B = Math.min(H, r.bottom + pad);
    var br = getComputedStyle(el).borderTopLeftRadius || '', rad = br.indexOf('%') > 0 ? Math.min(r.width, r.height) / 2 : (parseFloat(br) || 14);
    rad = Math.max(10, Math.min(rad + pad, (R - L) / 2, (B - T) / 2));
    var hole = 'M' + (L + rad) + ' ' + T + 'H' + (R - rad) + 'A' + rad + ' ' + rad + ' 0 0 1 ' + R + ' ' + (T + rad) + 'V' + (B - rad) + 'A' + rad + ' ' + rad + ' 0 0 1 ' + (R - rad) + ' ' + B + 'H' + (L + rad) + 'A' + rad + ' ' + rad + ' 0 0 1 ' + L + ' ' + (B - rad) + 'V' + (T + rad) + 'A' + rad + ' ' + rad + ' 0 0 1 ' + (L + rad) + ' ' + T + 'Z';
    dim.style.clipPath = "path(evenodd,'M0 0H" + W + 'V' + H + 'H0Z ' + hole + "')";
    dim.style.webkitClipPath = dim.style.clipPath;
    ring.style.cssText = 'left:' + L + 'px;top:' + T + 'px;width:' + (R - L) + 'px;height:' + (B - T) + 'px;border-radius:' + rad + 'px';
    var tw = Math.min(320, W - 24), th = tip.offsetHeight || 120;
    var below = B + 64 + th + 10 <= H, handBelow = B + 56 <= H;
    var tx = Math.min(Math.max(12, (L + R) / 2 - tw / 2), W - 12 - tw);
    tip.style.width = tw + 'px'; tip.style.left = tx + 'px';
    tip.style.top = (below ? B + 62 : Math.max(10, T - 14 - th)) + 'px';
    var hx = Math.min(Math.max(4, (L + R) / 2 - 10), W - 56);
    if (handBelow) { hand.style.left = hx + 'px'; hand.style.top = (B - 4) + 'px'; hand.style.transform = 'rotate(-12deg)'; }
    else { hand.style.left = hx + 'px'; hand.style.top = Math.max(4, T - 50) + 'px'; hand.style.transform = 'rotate(168deg) scaleX(-1)'; }
  }

  function show(s, el) {
    build();
    root.classList.add('on');
    var n = dayNo(), long = n <= LONG_DAYS, q = true;   /* luôn chỉ ngón tay, không hộp chữ: nút và chỗ chỉ đã tự nói rõ */
    curLock = !!s.lock; curEl = el; var setup = false; try { setup = !!(cfg.setupOn && cfg.setupOn()); } catch (e) {}   /* cài đặt lần đầu chưa xong: không có nút bỏ qua, bỏ giữa chừng thì Radar và bảng công việc không hiện */
    if (skipAll) skipAll.classList.toggle('on', curLock && !s.must && !setup);   /* must: bước bắt buộc, không có nút Bỏ qua nào, người chơi phải chạm đúng chỗ ngón tay chỉ */
    dim.style.display = ''; dim.style.pointerEvents = curLock ? 'auto' : 'none'; tip.style.display = 'none';   /* luôn tối màn quanh chỗ chỉ, không hộp chữ */   /* quiet: chỉ ngón tay, không tối màn, không hộp chữ */
    if (curId !== s.id) {
      curId = s.id;
      tip.innerHTML = '<b>' + esc(s.title) + '</b><p>' + esc(long ? (s.long || s.short || '') : (s.short || '')) + '</p>' +
        ((s.must || setup) ? '' : s.ok ? '<div class="kdg-row"><button type="button" data-act="skip" style="margin:0 auto;font-weight:800;font-size:14px;color:#ffd45a">' + esc(s.ok) + '</button></div>' : '<div class="kdg-row"><button type="button" data-act="skip">Bỏ qua</button><button type="button" data-act="off">Tắt hôm nay</button></div>');
    }
    tip.style.paddingBottom = s.must ? '14px' : '';
    /* cuộn tới mục tiêu: tính theo từng phần tử (cùng một bước có thể đổi mục tiêu, ví dụ quả cầu rồi nút trong bảng); thử lại trong 4 giây vì bảng còn đang trượt lên */
    if (scrolledEl !== el) { scrolledEl = el; scrollUntil = Date.now() + 4000; }
    if (Date.now() < scrollUntil) { try { var r = el.getBoundingClientRect(); if (r.top < 60 || r.bottom > window.innerHeight - 20) el.scrollIntoView({ block: 'center' }); } catch (e) {} }
    place(el);
  }

  function pick() {
    var list = cfg.steps() || [], sk = skips();
    for (var i = 0; i < list.length; i++) {
      var s = list[i]; if (s.done || sk.indexOf(s.id) >= 0) continue;
      var el = s.target(); if (!vis(el)) continue;
      return { s: s, el: el };
    }
    return null;
  }

  function tick() {
    if (DISABLED) { try { hide(); } catch (e) {} return; }
    if (!cfg) return;
    if (!isOn() || offToday() || !cfg.canShow()) { hide(); return; }
    var p; try { p = pick(); } catch (e) { p = null; }
    if (!p) {
      hide();
      if (days().indexOf(today()) >= 0 && ls(K_END) !== today()) { lset(K_END, today()); try { if (cfg.toast) cfg.toast('Hôm nay xong rồi. Mai gặp lại nhé!'); } catch (e) {} }
      return;
    }
    show(p.s, p.el);
  }

  /* Bước có lock: người chơi chỉ chạm được đúng chỗ ngón tay chỉ. Chạm chỗ khác bị chặn (vòng sáng nháy nhẹ). Bấm "Bỏ qua hướng dẫn" mới được tự do. */
  function blockTap(e) {
    if (!curLock || !curEl || !root || !root.classList.contains('on')) return;
    var t = e.target;
    if (t && t.closest && (t.closest('.kdg-skipall') || t.closest('.kdg-tip') || t.closest('#fd, .pastel-modal, .kdp-ov, .comp-ask, .comp-bubble, #comp-bubble, .kd-confirm, .kdc-ov, [aria-modal=true], [role=dialog]:not(.kdg), [role=alertdialog]'))) return;
    if (curEl.contains(t) || (t.contains && t.contains(curEl) && t !== document.body && t !== document.documentElement && !t.matches('main,section,.view-screen,.view-hub,#view-hub'))) return;
    e.stopPropagation(); e.preventDefault();
    if (e.type === 'click' && ring && ring.animate) { try { ring.animate([{ opacity: .35, transform: 'scale(1.08)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 260 }); } catch (x) {} }
  }
  ['click', 'pointerdown', 'mousedown', 'touchstart'].forEach(function (n) { window.addEventListener(n, blockTap, { capture: true, passive: false }); });

  function init(c) {
    if (DISABLED) return;
    cfg = c; build();
    clearInterval(timer); timer = setInterval(tick, 500);
    window.addEventListener('resize', tick);
    document.addEventListener('visibilitychange', tick);
    tick();
  }
  function setOn(v) { if (DISABLED) return; lset(K_ON, v ? '1' : '0'); if (v) { lset(K_OFF, ''); lset(K_SKIP, ''); } tick(); }

  window.KDGuide = { disabled: DISABLED, init: init, isOn: isOn, setOn: setOn, tick: tick, offToday: offToday, dayNo: dayNo, today: today, daysUsed: function () { return days().length; } };
})();
