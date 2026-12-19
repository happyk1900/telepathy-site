/* ===== kd_train_sfx.js: âm thanh nhẹ cho phần Tập luyện (Thủy / Hỏa / Phong), mỗi luân một bộ =====
   File (tùy chọn) trong assets/audio/train/ , mp3 hoặc wav:
     train_<luan>_<sự kiện>.mp3   ví dụ train_thuy_hit.mp3, train_hoa_miss.mp3, train_phong_win.mp3
     train_<sự kiện>.mp3          dùng chung nếu luân đó chưa có file riêng
   luân: thuy | hoa | phong
   sự kiện: tap (bấm nút) · hit (bấm trúng) · miss (bấm sai) · start (vào bài) · cue (báo hiệu) · level (lên cấp) · win (xong bài) · end (hết giờ) · burst (hỏa: bùng nổ)
   Thiếu file nào thì phát tiếng tổng hợp rất nhẹ (sin/tam giác, 0,1 đến 0,35 giây). Bấm trúng liên tiếp: cao độ nhích lên dần.
   Tôn trọng "Tắt tất cả", công tắc và thanh âm lượng hiệu ứng chung (kd_mute_all, kd_sfx_on, kd_sfx_vol).
   Dùng: KDTrainSfx.play('thuy', 'hit', pitch) */
(function () {
  'use strict';
  var script = document.currentScript, BASE = '';
  try { BASE = new URL('../assets/audio/train/', script.src).href; } catch (e) { BASE = 'assets/audio/train/'; }
  var EXT = ['.mp3', '.wav'], files = {}, MISS = 'kd_train_missing';
  function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function enabled() { return ls('kd_mute_all', '0') !== '1' && ls('kd_sfx_on', '1') !== '0'; }
  function scale() { var v = parseFloat(ls('kd_sfx_vol', '0.5')); return (v >= 0 && v <= 1) ? v : 0.5; }
  function miss() { try { return JSON.parse(sessionStorage.getItem(MISS) || '{}'); } catch (e) { return {}; } }
  function mark(n) { try { var m = miss(); m[n] = 1; sessionStorage.setItem(MISS, JSON.stringify(m)); } catch (e) {} }
  function load(name) {
    if (files[name]) return files[name];
    var st = files[name] = { state: 'loading', audio: null };
    if (miss()[name]) { st.state = 'missing'; return st; }
    var i = 0;
    (function next() {
      if (i >= EXT.length) { st.state = 'missing'; mark(name); return; }
      var a = new Audio(); a.preload = 'auto';
      a.addEventListener('canplaythrough', function () { if (st.state === 'loading') { st.state = 'ok'; st.audio = a; } }, { once: true });
      a.addEventListener('error', function () { if (st.state === 'loading') { i++; next(); } }, { once: true });
      a.src = BASE + name + EXT[i]; try { a.load(); } catch (e) {}
    })();
    return st;
  }
  var ctx = null, master = null;
  function ac() {
    if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination); }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  /* một nốt mềm: sin hoặc tam giác, vào nhanh, tắt dần, đỉnh nhỏ */
  function note(type, f0, f1, t0, dur, vol) {
    var c = ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  /* mỗi luân một "chất giọng": thủy = giọt nước tròn, hỏa = tách nhỏ vui, phong = gió thoảng cao */
  var VOICE = { thuy: { t: 'sine', base: 660 }, hoa: { t: 'triangle', base: 520 }, phong: { t: 'sine', base: 780 } };
  var SYN = {
    tap: function (v, p) { note(v.t, v.base * 1.2 * p, v.base * 1.2 * p, 0, 0.07, 0.07); },
    hit: function (v, p) {
      if (v === VOICE.thuy) { note('sine', v.base * 1.3 * p, v.base * 0.8 * p, 0, 0.16, 0.12); note('sine', v.base * 2.6 * p, v.base * 2 * p, 0.03, 0.08, 0.04); }
      else if (v === VOICE.hoa) { note('triangle', v.base * 1.6 * p, v.base * 2.2 * p, 0, 0.09, 0.11); note('sine', v.base * 3.2 * p, v.base * 3.2 * p, 0.02, 0.07, 0.04); }
      else { note('sine', v.base * 0.9 * p, v.base * 1.5 * p, 0, 0.14, 0.1); }
    },
    miss: function (v) { note('sine', v.base * 0.45, v.base * 0.3, 0, 0.18, 0.1); },
    start: function (v, p) { note(v.t, v.base, v.base * 1.5, 0, 0.12, 0.09); note(v.t, v.base * 1.5, v.base * 2, 0.1, 0.16, 0.09); },
    cue: function (v) { note('sine', v.base * 1.5, v.base * 1.5, 0, 0.1, 0.09); note('sine', v.base * 2, v.base * 2, 0.11, 0.14, 0.08); },
    level: function (v) { note(v.t, v.base, v.base, 0, 0.1, 0.09); note(v.t, v.base * 1.25, v.base * 1.25, 0.09, 0.1, 0.09); note(v.t, v.base * 1.5, v.base * 1.5, 0.18, 0.18, 0.09); },
    win: function (v) { note(v.t, v.base, v.base, 0, 0.12, 0.09); note(v.t, v.base * 1.25, v.base * 1.25, 0.11, 0.12, 0.09); note(v.t, v.base * 1.5, v.base * 1.5, 0.22, 0.12, 0.09); note(v.t, v.base * 2, v.base * 2, 0.33, 0.3, 0.09); },
    end: function (v) { note('sine', v.base * 0.9, v.base * 0.6, 0, 0.3, 0.08); },
    burst: function (v) { note('triangle', v.base, v.base * 3, 0, 0.25, 0.1); note('sine', v.base * 2, v.base * 4, 0.08, 0.22, 0.05); }
  };
  var CFG_VOL = { tap: 0.6, hit: 0.85, miss: 0.7, start: 0.8, cue: 0.8, level: 0.85, win: 0.9, end: 0.7, burst: 0.9 };
  function play(luan, ev, pitch) {
    try {
      if (!enabled()) return;
      var sc = scale(); if (sc <= 0) return;
      var p = pitch > 0 ? pitch : 1; p = Math.max(0.5, Math.min(2.2, p));
      var st = load('train_' + luan + '_' + ev);
      if (st.state !== 'ok') st = (st.state === 'missing') ? load('train_' + ev) : st;
      if (st.state === 'ok') {
        var a = st.audio.cloneNode(); a.volume = Math.max(0, Math.min(1, (CFG_VOL[ev] || 0.8) * sc * 1.2));
        try { a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false; a.playbackRate = Math.max(0.5, Math.min(2, p)); } catch (e) {}
        var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); return;
      }
      if (st.state === 'loading') { /* file đang tải: bỏ qua lần này, khỏi chen tiếng tổng hợp */ if (files['train_' + luan + '_' + ev] && files['train_' + luan + '_' + ev].state === 'loading') return; }
      if (!ac()) return;
      master.gain.value = 0.8 * Math.min(1, sc * 1.6);
      var v = VOICE[luan] || VOICE.thuy; (SYN[ev] || SYN.tap)(v, p);
    } catch (e) {}
  }
  function preload(luan) { ['tap', 'hit', 'miss', 'start', 'cue', 'level', 'win', 'end', 'burst'].forEach(function (e) { load('train_' + luan + '_' + e); load('train_' + e); }); }
  window.KDTrainSfx = { play: play, preload: preload };
})();
