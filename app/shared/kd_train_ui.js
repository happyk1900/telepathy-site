/* ===== kd_train_ui.js: lệnh ngắn trong lúc chơi + giao diện chấm điểm cho Thủy / Hỏa / Phong Luân =====
   Lệnh (Ghi nhớ, Nhập lại, Bấm, Né, Dí theo...) nằm trong khung kính tối, chữ trắng có viền sáng, nên đọc rõ trên mọi nền và mọi màu thế giới.
   Dùng: KDTrainUI.init('thuy'|'hoa'|'phong');  KDTrainUI.cmd('Ghi nhớ');  KDTrainUI.hide(); */
(function () {
  'use strict';
  var ACC = { thuy: ['#5CC8FF', '#2A8FD0'], hoa: ['#FFB347', '#E8742A'], phong: ['#8FE3C2', '#3FB58E'] };
  var cur = 'thuy', box = null, hideT = 0;
  var SRC = document.currentScript && document.currentScript.src;
  var CMD_ONLY = false;
  function css() {
    if (document.getElementById('kdt-ui-css')) return;
    try { if (!document.querySelector('link[href*="kd_train_soft.css"]')) { var l2 = document.createElement('link'); l2.rel = 'stylesheet'; l2.href = new URL('kd_train_soft.css', SRC).href; document.head.appendChild(l2); } } catch (e) {}
    try { if (!document.querySelector('link[href*="kd_fonts.css"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('kd_fonts.css', SRC).href; document.head.appendChild(l); } } catch (e) {}
    var s = document.createElement('style'); s.id = 'kdt-ui-css';
    s.textContent =
      '.kdt-cmd{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 146px);transform:translate(-50%,-6px);z-index:120;pointer-events:none;width:max-content;opacity:0;transition:opacity .22s,transform .22s;max-width:90vw;display:flex;align-items:center;gap:9px;padding:8px 18px;border-radius:999px;background:rgba(8,12,22,.84);border:1.5px solid var(--kdt-a);box-shadow:0 8px 26px rgba(0,0,0,.45),0 0 18px color-mix(in srgb,var(--kdt-a) 45%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}' +
      '.kdt-cmd.on{opacity:1;transform:translate(-50%,0)}' +
      '.kdt-cmd{padding:10px 26px!important;border-radius:20px!important;background:linear-gradient(180deg,color-mix(in srgb,var(--kdt-a) 88%,#fff) 0,var(--kdt-a) 46%,var(--kdt-b) 100%)!important;border:2.5px solid rgba(255,255,255,.92)!important;box-shadow:0 6px 0 color-mix(in srgb,var(--kdt-b) 70%,#000),0 12px 22px rgba(0,0,0,.4),inset 0 2px 0 rgba(255,255,255,.55)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
      '.kdt-cmd i{display:none!important}.kdt-cmd b{font:800 19px/1.2 "Be Vietnam Pro",system-ui,sans-serif!important;color:#fff!important;letter-spacing:0!important;text-shadow:0 2px 0 color-mix(in srgb,var(--kdt-b) 80%,#000),0 0 8px rgba(0,0,0,.25)!important}' +
      (CMD_ONLY ? '' : '#briefing-panel,.briefing-panel,#start-prompt-overlay .briefing-title,#start-prompt-overlay .briefing-target{display:none!important}') +
      '.kdt-cmd i{width:10px;height:10px;border-radius:50%;background:var(--kdt-a);box-shadow:0 0 10px var(--kdt-a);flex:none;animation:kdtDot 1.1s ease-in-out infinite}' +
      '.kdt-cmd b{font:800 17px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;letter-spacing:.3px;text-shadow:0 1px 3px rgba(0,0,0,.9),0 0 10px rgba(0,0,0,.6);white-space:normal;text-align:center}' +
      '@keyframes kdtDot{0%,100%{transform:scale(1)}50%{transform:scale(1.35)}}' +
      '.kdt-cmd.pop{animation:kdtPop .32s cubic-bezier(.2,1.4,.4,1)}@keyframes kdtPop{0%{transform:translate(-50%,0) scale(.86)}100%{transform:translate(-50%,0) scale(1)}}' +
      /* màn mở đầu: gọn, chữ sáng trên kính tối */
      '#start-prompt-overlay .briefing-panel{background:rgba(8,12,22,.86)!important;border:1.5px solid var(--kdt-a)!important;box-shadow:0 18px 44px rgba(0,0,0,.5),0 0 22px color-mix(in srgb,var(--kdt-a) 30%,transparent)!important}' +
      '#start-prompt-overlay .briefing-title{color:#fff!important;border-bottom:1px solid color-mix(in srgb,var(--kdt-a) 55%,transparent)!important;text-shadow:0 0 12px var(--kdt-a)}' +
      '#start-prompt-overlay .briefing-target{color:#fff!important;text-shadow:0 1px 2px rgba(0,0,0,.8)}#start-prompt-overlay .briefing-target b{color:var(--kdt-a)!important}' +
      '#start-prompt-overlay .start-action-box{background:linear-gradient(135deg,var(--kdt-a),var(--kdt-b))!important;color:#0b1220!important;border:none!important;font-weight:800!important;font-size:18px!important;letter-spacing:.5px;box-shadow:0 10px 26px rgba(0,0,0,.4),0 0 20px color-mix(in srgb,var(--kdt-a) 55%,transparent)!important}' +
      /* chấm điểm: bố cục lưới cân đối, chữ Be Vietnam Pro, phân cấp rõ (nhãn nhỏ · số lớn) */
      '#result-overlay,#final-summary-overlay{font-family:"Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '#result-overlay .stage-badge-header,#final-summary-overlay .final-header{font:700 13px/1 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;letter-spacing:2.6px!important;text-transform:uppercase;color:#0b1220!important;background:linear-gradient(135deg,var(--kdt-a),var(--kdt-b));padding:10px 22px;border-radius:999px;text-shadow:none!important;box-shadow:0 6px 20px rgba(0,0,0,.35),0 0 18px color-mix(in srgb,var(--kdt-a) 50%,transparent)}' +
      '#result-overlay .prestige-panel,#final-summary-overlay .stat-box{position:relative;overflow:hidden;display:grid!important;grid-template-columns:1fr 1fr;gap:0!important;padding:24px 14px 18px!important;border-radius:22px!important;background:linear-gradient(165deg,rgba(18,26,46,.94),rgba(7,10,20,.96))!important;border:1px solid color-mix(in srgb,var(--kdt-a) 60%,transparent)!important;box-shadow:0 22px 50px rgba(0,0,0,.55),0 0 30px color-mix(in srgb,var(--kdt-a) 28%,transparent)!important}' +
      '#result-overlay .prestige-panel:before{content:"";position:absolute;inset:-50% -20% auto -20%;height:90%;background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--kdt-a) 34%,transparent),transparent 70%);pointer-events:none}' +
      '#result-overlay .prestige-total-box{grid-column:1/-1;order:-1;display:flex!important;flex-direction:column!important;align-items:center;gap:8px!important;padding:0 0 18px!important;margin:0 0 16px!important;border:0!important;border-bottom:1px solid rgba(255,255,255,.1)!important;position:relative;width:100%}' +
      '#result-overlay .prestige-total-label{flex:none!important;text-align:center!important;font:600 11.5px/1 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;letter-spacing:2.6px!important;text-transform:uppercase;color:rgba(255,255,255,.62)!important}' +
      '#result-overlay .prestige-total-num{font:800 64px/1 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;color:#fff!important;text-align:center!important;min-width:0!important;text-shadow:0 0 26px var(--kdt-a),0 2px 4px rgba(0,0,0,.5)!important;font-variant-numeric:tabular-nums;letter-spacing:-1px}' +
      '#result-overlay .prestige-row{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start;gap:6px;margin:0!important;padding:0 8px;text-align:center;position:relative;width:auto!important}' +
      '#result-overlay .prestige-row+.prestige-row{border-left:1px solid rgba(255,255,255,.1)}' +
      '#result-overlay .prestige-row span:first-child{font:600 11px/1.3 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;letter-spacing:1.4px;text-transform:uppercase;color:rgba(255,255,255,.62)!important;text-shadow:none!important}' +
      '#result-overlay .prestige-row span:last-child{font:800 22px/1.1 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;color:#fff!important;text-shadow:0 0 12px color-mix(in srgb,var(--kdt-a) 70%,transparent)!important;font-variant-numeric:tabular-nums}' +
      '.bio-metrics-box{width:92%!important;max-width:340px;display:flex!important;flex-direction:column!important;gap:10px!important;padding:14px!important;border-radius:22px!important;background:rgba(10,14,26,.9)!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:0 18px 40px rgba(0,0,0,.45)!important}' +
      '.bio-metrics-box .metric-card-row{display:flex!important;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px!important;margin:0!important;padding:13px 14px!important;border:1px solid rgba(255,255,255,.08)!important;border-radius:16px;background:rgba(255,255,255,.05)}' +
      '.bio-metrics-box .metric-top-line{display:flex!important;justify-content:space-between;align-items:center;width:100%;gap:12px}' +
      '.bio-metrics-box .metric-bot-line{display:flex!important;width:100%;justify-content:flex-start;font-size:12px!important;text-shadow:none!important}' +
      '.bio-metrics-box .metric-label,.bio-metrics-box .metric-top-line span:first-child{flex:1;text-align:left;font:500 13px/1.35 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;color:rgba(255,255,255,.72)!important;text-transform:none!important;letter-spacing:0!important}' +
      '.bio-metrics-box .metric-val,.bio-metrics-box .metric-top-line span:last-child{font:800 17px/1.1 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;color:#fff!important;text-align:right;background:none!important;border:0!important;padding:0!important;text-shadow:none!important;min-width:0!important;font-variant-numeric:tabular-nums}' +
      '.bio-metrics-box .metric-val:has(.rank-pill){flex-basis:100%;text-align:left}' +
      '.bio-metrics-box span:not(.rank-pill):not(.rank-pill *),.bio-metrics-box small,.bio-metrics-box p,.bio-metrics-box div{font-family:"Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important}' +
      '.bio-metrics-box .metric-card-row>small,.bio-metrics-box .metric-card-row>p,.bio-metrics-box .metric-note{flex-basis:100%;font:500 12px/1.4 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;color:rgba(255,255,255,.55)!important}' +
      '.bio-metrics-box .rank-pill,#final-summary-overlay .rank-pill{display:inline-flex;align-items:center;gap:8px;font:700 13.5px/1 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;color:#fff!important;padding:8px 14px!important;border-radius:999px;background:linear-gradient(135deg,color-mix(in srgb,var(--kdt-a) 30%,transparent),color-mix(in srgb,var(--kdt-b) 24%,transparent))!important;border:1px solid color-mix(in srgb,var(--kdt-a) 65%,transparent);text-shadow:none!important}' +
      '.bio-metrics-box .rank-pill i,#final-summary-overlay .rank-pill i{color:#"Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serifD65A!important;letter-spacing:2px;text-shadow:0 0 8px rgba(255,214,90,.55)}' +
      '#result-overlay .prestige-panel:not(:has(.prestige-row)) .prestige-total-box{border-bottom:0!important;margin-bottom:0!important;padding-bottom:6px!important}' +
      '.bio-metrics-box .metric-bot-line,.bio-metrics-box .metric-bot-line *:not(.rank-pill):not(.rank-pill *){color:rgba(255,255,255,.6)!important;font:500 12px/1.4 "Be Vietnam Pro",system-ui,sans-serif!important}' +
      '.bio-metrics-box .rank-pill{white-space:nowrap;font-size:13px!important}' +
      '#btn-replay.result-action-btn,#result-overlay #btn-replay{background:rgba(12,18,32,.86)!important;color:#fff!important;border:1px solid rgba(255,255,255,.26)!important}' +
      '#result-overlay #btn-next.result-action-btn{background:linear-gradient(135deg,var(--kdt-a),var(--kdt-b))!important;color:#0b1220!important}' +
      '.result-btn-row{width:92%!important;max-width:340px;display:flex!important;gap:10px!important}' +
      '.result-action-btn{-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);flex:1;font:700 15px/1 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;text-transform:none!important;letter-spacing:0!important;border-radius:16px!important;padding:17px 10px!important;color:#fff!important;background:rgba(12,18,32,.86)!important;border:1px solid rgba(255,255,255,.3)!important;box-shadow:none!important}' +
      '.result-action-btn#btn-next,.result-action-btn:last-child{background:linear-gradient(135deg,var(--kdt-a),var(--kdt-b))!important;color:#0b1220!important;border:0!important;font-weight:800!important;box-shadow:0 10px 26px rgba(0,0,0,.4),0 0 20px color-mix(in srgb,var(--kdt-a) 45%,transparent)!important}' +
      '#final-summary-overlay .stat-box{display:flex!important;flex-direction:column;gap:0!important;padding:22px 20px!important;width:92%;max-width:340px}' +
      '#final-summary-overlay .stat-line{display:flex;justify-content:space-between;align-items:center;margin:0!important;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.08)}' +
      '#final-summary-overlay .stat-line span:first-child{font:500 14px/1.2 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;color:rgba(255,255,255,.75)!important}' +
      '#final-summary-overlay .stat-line .stat-val{font:800 20px/1 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;color:#fff!important;text-shadow:none!important;min-width:0!important;font-variant-numeric:tabular-nums}' +
      '#final-summary-overlay .stat-line:last-child{border:0;padding:16px 0 0;margin-top:4px!important}' +
      '#final-summary-overlay .stat-line:last-child span:first-child{font:700 12px/1 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;letter-spacing:2.4px;text-transform:uppercase;color:rgba(255,255,255,.7)!important}' +
      '#final-summary-overlay #sum-score-total{font:800 44px/1 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;text-shadow:0 0 24px var(--kdt-a)!important;letter-spacing:-1px}';
    if (CMD_ONLY) { var k = s.textContent.indexOf('#start-prompt-overlay .briefing-panel'); if (k > 0) s.textContent = s.textContent.slice(0, k); }
    document.head.appendChild(s);
  }
  function ensure() {
    if (box) return box;
    box = document.createElement('div'); box.className = 'kdt-cmd'; box.setAttribute('aria-live', 'polite'); box.innerHTML = '<i></i><b></b>';
    document.body.appendChild(box); return box;
  }
  var last = '';
  function again() { if (last) cmd(last); }
  function cmd(text, ms) {
    try { last = text;
      var b = ensure(); b.querySelector('b').textContent = text;
      b.classList.remove('pop'); void b.offsetWidth; b.classList.add('on', 'pop');
      clearTimeout(hideT); if (ms > 0) hideT = setTimeout(hide, ms);
    } catch (e) {}
  }
  function hide() { try { clearTimeout(hideT); if (box) box.classList.remove('on'); } catch (e) {} }
  /* số điểm chạy từ 0 lên khi bảng kết quả hiện */
  function countUp(el) {
    var busy = false, mine = null, tok = 0;
    function put(v) { mine = String(v); el.textContent = mine; }
    new MutationObserver(function () {
      var txt = el.textContent.trim();
      if (mine !== null && txt === mine) return;          /* thay đổi do chính mình ghi (khung hình đếm, số chốt) thì bỏ qua, tránh đếm lại từ 0 */
      var n = parseInt(txt.replace(/[^\d]/g, ''), 10);
      if (!(n > 0) || !/^[\d.,\s]+$/.test(txt)) { mine = null; return; }
      var my = ++tok, t0 = null, dur = 1100, delay = 650;
      put(0);
      function step(ts) {
        if (my !== tok) return;                             /* có số mới ghi đè giữa chừng: dừng vòng đếm cũ */
        if (t0 === null) t0 = ts;
        var k = Math.max(0, Math.min(1, (ts - t0 - delay) / dur)), e = 1 - Math.pow(1 - k, 3);
        put(Math.round(n * e));
        if (k < 1) requestAnimationFrame(step); else put(n);   /* chốt đúng điểm cuối */
      }
      requestAnimationFrame(step);
    }).observe(el, { childList: true, characterData: true, subtree: true });
  }
  function init(luan, opts) {
    cur = luan; CMD_ONLY = !!(opts && opts.cmdOnly); var c = ACC[luan] || ACC.thuy; css();
    var r = document.documentElement; r.setAttribute('data-kdt', CMD_ONLY ? 'light' : 'dark'); r.style.setProperty('--kdt-a', c[0]); r.style.setProperty('--kdt-b', c[1]);
    function go() { ensure(); if (CMD_ONLY) return; ['final-score-display', 'sum-score-total'].forEach(function (id) { var el = document.getElementById(id); if (el) countUp(el); }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
  window.KDTrainUI = { init: init, cmd: cmd, hide: hide, again: again };
})();
