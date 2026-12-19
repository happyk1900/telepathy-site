/* ===== kd_karaoke.js: LỜI CHẠY KIỂU KARAOKE cho mọi bài nhạc có lời =====
   Dữ liệu lời: assets/lyrics/lyrics.js  (window.KD_LYRICS), khóa là tên file nhạc, ví dụ:
     KD_LYRICS['morning.mp3'] = [[12.4, 'Dòng lời thứ nhất'], [17.9, 'Dòng lời thứ hai'], ...];   // [giây bắt đầu, lời]
   Dòng cuối cùng nên là [giây kết thúc, ''] để thanh lời tắt đúng lúc.
   Bài không có trong KD_LYRICS (nhạc không lời, tiếng mưa, tiếng ếch...) thì không hiện gì.
   Tự bám theo nhạc nền (KDMusic). Hát cùng bạn đồng hành thì kd_actions gọi KDKaraoke.follow(tên_file, audio).
   Người dùng bật/tắt "Hiện lời bài hát" ở bảng âm lượng (nút loa). Lưu trong localStorage: kd_lyr_on. */
(function () {
  'use strict';
  if (window.KDKaraoke) return;
  var sc = document.currentScript;
  var BASE = sc && sc.src ? sc.src.replace(/shared\/kd_karaoke\.js.*$/, '') : '';
  var wantOn = true; try { wantOn = localStorage.getItem('kd_lyr_on') !== '0'; } catch (e) {}
  var lang = function () { try { return localStorage.getItem('kdrive_lang') === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } };
  var box = null, elCur = null, elNext = null, src = null, lines = null, key = '', idx = -2, raf = 0, poll = 0, manual = null, loaded = false, loading = false;

  function loadData(cb) {
    if (window.KD_LYRICS) { loaded = true; cb && cb(); return; }
    if (loading) { return; } loading = true;
    var s = document.createElement('script'); s.src = BASE + 'assets/lyrics/lyrics.js';
    s.onload = s.onerror = function () { window.KD_LYRICS = window.KD_LYRICS || {}; loaded = true; loading = false; cb && cb(); };
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('kd-kar-css')) return;
    var st = document.createElement('style'); st.id = 'kd-kar-css';
    st.textContent =
      '#kd-kar{position:fixed;left:50%;bottom:calc(86px + env(safe-area-inset-bottom,0px));transform:translate(-50%,12px);z-index:2147482000;width:min(92vw,420px);box-sizing:border-box;padding:10px 16px 11px;border-radius:18px;text-align:center;' +
      'background:rgba(24,16,62,.74);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.18);box-shadow:0 8px 24px rgba(10,6,40,.35);opacity:0;pointer-events:none;transition:opacity .35s,transform .35s;font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
      '#kd-kar.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}' +
      '#kd-kar .k-cur{display:block;font:800 17px/1.35 "Be Vietnam Pro",system-ui,sans-serif;min-height:23px;color:rgba(255,255,255,.55);background:linear-gradient(90deg,#ffd54a 0,#ffd54a var(--p,0%),rgba(255,255,255,.55) var(--p,0%));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;word-break:break-word}' +
      '#kd-kar .k-next{display:block;margin-top:3px;font:600 12px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:rgba(255,255,255,.5);min-height:16px;word-break:break-word}' +
      '@media (prefers-reduced-motion:reduce){#kd-kar{transition:none}}';
    document.head.appendChild(st);
  }
  function build() {
    if (box) return; css();
    box = document.createElement('div'); box.id = 'kd-kar'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'off');
    box.innerHTML = '<span class="k-cur"></span><span class="k-next"></span>';
    elCur = box.firstChild; elNext = box.lastChild;
    box.addEventListener('click', function () { api.setOn(false); });
    document.body.appendChild(box);
  }
  function pick(name) {
    var d = window.KD_LYRICS || {}, n = String(name || '').split('/').pop();
    var l = d[name] || d[n] || null;
    if (l && !Array.isArray(l)) l = l[lang()] || l.vi || null;       /* bản dịch lời: { vi:[...], en:[...] } */
    return l && l.length ? l : null;
  }
  function frame() {
    raf = 0;
    if (!src || !lines || !wantOn) { hideBox(); return; }
    var t = 0; try { t = src(); } catch (e) {}
    var i = -1, n = lines.length;
    while (i + 1 < n && lines[i + 1][0] <= t) i++;
    var cur = i >= 0 ? lines[i] : null, nxt = lines[i + 1] || null;
    if (i !== idx) {
      idx = i;
      var txt = cur ? cur[1] : '';
      if (!txt && nxt && nxt[0] - t < 6) { elCur.textContent = ''; }
      elCur.textContent = txt;
      var nx = nxt && nxt[1] ? nxt[1] : (i < 0 && nxt ? nxt[1] : '');
      elNext.textContent = nx;
      if (i < 0 && nxt && nxt[1]) { elCur.textContent = '♪'; }
    }
    var show = !!(cur && cur[1]) || (i < 0 && nxt && nxt[0] - t < 8);
    if (cur && cur[1]) {
      var end = nxt ? nxt[0] : cur[0] + 5, dur = Math.max(.8, Math.min(end - cur[0], 9));
      var p = Math.max(0, Math.min(1, (t - cur[0]) / (dur * .92)));
      elCur.style.setProperty('--p', (p * 100).toFixed(1) + '%');
    } else elCur.style.setProperty('--p', '0%');
    box.classList.toggle('on', show);
    raf = requestAnimationFrame(frame);
  }
  function hideBox() { if (box) box.classList.remove('on'); }
  function run() { if (!raf) raf = requestAnimationFrame(frame); }
  function stopRun() { if (raf) cancelAnimationFrame(raf); raf = 0; hideBox(); }
  function setTrack(name, timeFn) {
    var l = pick(name);
    if (!l) { src = null; lines = null; key = ''; stopRun(); return; }
    build(); key = name; lines = l; src = timeFn; idx = -2; if (wantOn) run();
  }
  /* bám nhạc nền */
  function syncBgm() {
    if (manual) return;
    var M = window.KDMusic; if (!M) return;
    var name = ''; try { name = M.isOn() && M.kind() === 'lyric' ? M.track() : ''; } catch (e) {}
    /* danh sách nhạc cũng có thể có lời: khóa theo cả tên file trong danh sách, ví dụ "playlist/01_breezy_bamboo.mp3" */
    try { if (M.isOn() && (M.kind() === 'list')) name = M.track(); } catch (e) {}
    if (!loaded) { loadData(syncBgm); return; }
    if (name !== key) setTrack(name, function () { return M.time(); });
    else if (!name && key) setTrack('', null);
  }
  var api = {
    /* hát cùng bạn đồng hành: kd_actions gọi khi bắt đầu và dừng */
    follow: function (name, audio) {
      manual = { n: name };
      loadData(function () { if (manual && manual.n === name) setTrack(name, function () { return audio.currentTime || 0; }); });
    },
    unfollow: function () { manual = null; key = ''; src = null; lines = null; stopRun(); setTimeout(syncBgm, 50); },
    isOn: function () { return wantOn; },
    setOn: function (v) {
      wantOn = !!v; try { localStorage.setItem('kd_lyr_on', wantOn ? '1' : '0'); } catch (e) {}
      if (wantOn) { if (lines) { build(); idx = -2; run(); } } else stopRun();
      (api._ls || []).forEach(function (f) { try { f(); } catch (e) {} });
    },
    /* có bài nào đang có lời không (để bảng âm lượng biết có nên hiện nút "Lời") */
    has: function () { return !!lines; },
    hasAny: function () { var d = window.KD_LYRICS; if (!d) return false; for (var k in d) if (d[k] && d[k].length) return true; return false; },
    onChange: function (f) { (api._ls = api._ls || []).push(f); },
    _pick: pick
  };
  window.KDKaraoke = api;
  function start() { loadData(function () { syncBgm(); }); poll = setInterval(syncBgm, 600); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
