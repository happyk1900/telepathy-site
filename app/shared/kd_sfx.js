/* ===== kd_sfx.js: hiệu ứng âm thanh ngắn dùng chung (tiếng bấm, nhận Coin, ăn mừng, bạn đồng hành) =====
   Ưu tiên file mẫu thật trong assets/audio/sfx/ (mp3 hoặc wav):
     sfx_tap        tiếng bấm nút
     sfx_coin       nhận Coin
     sfx_victory    phá kỷ lục / đạt mốc chuỗi ngày
     sfx_bell       chuông nhắc giờ ngủ (tùy chọn)
     sfx_unlock     nhận được nhân vật mới (tùy chọn: sfx_unlock_kuro, sfx_unlock_<idBạn> cho từng bạn, ví dụ sfx_unlock_kuro.mp3)
     sfx_companion  chạm, chọn bạn đồng hành   (tùy chọn: sfx_companion_pig / _kairos / _lumina / _aether cho từng bạn)
   Thiếu file nào thì tự phát âm tổng hợp dự phòng cho hiệu ứng đó, nên app luôn có tiếng.
   Tôn trọng nút loa: tắt nhạc (hoặc kéo về 0) thì hiệu ứng cũng tắt; hiệu ứng phát đúng mức âm lượng chung người dùng đang chọn.
   Không còn tự hạ nhạc nền khi phát hiệu ứng.
   Cách gắn: <script src="shared/kd_sfx.js"></script>   Dùng: KDSfx.play('tap' | 'coin' | 'victory' | 'companion' | 'bell', idBạn) */
(function () {
  'use strict';
  var script = document.currentScript, BASE = '';
  try { BASE = new URL('../assets/audio/sfx/', script.src).href; } catch (e) { BASE = 'assets/audio/sfx/'; }
  var EXT = ['.mp3', '.wav'];
  var CFG = {
    tap: { vol: 0.75 },
    mail: { vol: 1 },
    duel: { vol: 1 },
    coin: { vol: 0.9 },
    victory: { vol: 1 },
    companion: { vol: 0.9 },
    bell: { vol: 0.7 },
    unlock: { vol: 1 },
    sparkle: { vol: 0.85 },
    ufo_whoosh: { vol: 0.8 },
    ufo_thump: { vol: 0.9 },
    ufo_fall: { vol: 0.7 },
    scan_sweep: { vol: 0.8 },
    scan_node: { vol: 0.85 },
    scan_tick: { vol: 0.7 },
    scan_done: { vol: 0.9 },
    press_heavy: { vol: 1 },
    rocket: { vol: 1 }
  };
  var files = {};            /* tên file (không đuôi) -> { state: 'loading'|'ok'|'missing', audio } */
  var MISS_KEY = 'kd_sfx_missing';

  function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function missingCache() { try { return JSON.parse(sessionStorage.getItem(MISS_KEY) || '{}'); } catch (e) { return {}; } }
  function markMissing(n) { try { var m = missingCache(); m[n] = 1; sessionStorage.setItem(MISS_KEY, JSON.stringify(m)); } catch (e) {} }
  function enabled() { return ls('kd_mute_all', '0') !== '1' && ls('kd_sfx_on', '1') !== '0'; }   /* hiệu ứng có công tắc và thanh riêng, không phụ thuộc nhạc nền; chỉ "Tắt tất cả" mới làm im */
  /* Tiếng động đi theo đúng thanh âm lượng chung (mặc định 20%), ngày và đêm như nhau. */
  function scale() { var v = parseFloat(ls('kd_sfx_vol', '0.5')); if (!(v >= 0 && v <= 1)) v = 0.5; return v; }

  /* ---------- tải file mẫu ---------- */
  function load(name) {
    if (files[name]) return files[name];
    var st = files[name] = { state: 'loading', audio: null };
    if (missingCache()[name]) { st.state = 'missing'; return st; }
    var i = 0;
    (function tryNext() {
      if (i >= EXT.length) { st.state = 'missing'; markMissing(name); return; }
      var a = new Audio(); a.preload = 'auto';
      a.addEventListener('canplaythrough', function () { if (st.state === 'loading') { st.state = 'ok'; st.audio = a; if (st.want && Date.now() - st.want < 2500) { var ex = st.excl; st.want = 0; try { playVoice(st, ex); } catch (e) {} } } }, { once: true });   /* chạm khi file còn đang tải: tải xong thì phát luôn, không bỏ im */
      a.addEventListener('error', function () { if (st.state === 'loading') { i++; tryNext(); } }, { once: true });
      a.src = BASE + name + EXT[i];
      try { a.load(); } catch (e) {}
    })();
    return st;
  }

  /* ---------- âm tổng hợp dự phòng ---------- */
  var ctx = null, master = null;
  function ac() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C(); master = ctx.createGain(); master.gain.value = 0.85; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function tone(type, f0, f1, t0, dur, vol, vib) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.9);
    if (vib) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vib; lg.gain.value = f0 * 0.04; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function riser(t0, dur, vol) {
    var len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0), i;
    for (i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1);
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(400, t0); f.frequency.exponentialRampToValueAtTime(5000, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.04);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0);
  }
  function noiseSrc(dur) {
    var len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0), i;
    for (i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var s = ctx.createBufferSource(); s.buffer = b; return s;
  }
  var SYN = {
    press_heavy: function (t) {                       /* nút nặng: "thịch" trầm + tiếng khóa cơ khí ngắn */
      tone('sine', 130, 38, t, 0.42, 0.7); tone('triangle', 230, 70, t, 0.16, 0.35); tone('sine', 60, 34, t + 0.02, 0.5, 0.35);
      var s = noiseSrc(0.09), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'lowpass'; f.frequency.value = 1100; g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      s.connect(f); f.connect(g); g.connect(master); s.start(t);
      tone('square', 1700, 900, t + 0.01, 0.025, 0.05);
    },
    rocket: function (t) {                            /* phóng: nổ máy, sóng trầm dội, tiếng gầm dày tăng dần rồi xa dần */
      var ig = noiseSrc(0.3), igf = ctx.createBiquadFilter(), igg = ctx.createGain();
      igf.type = 'bandpass'; igf.frequency.value = 2600; igf.Q.value = 0.7;
      igg.gain.setValueAtTime(0.0001, t); igg.gain.exponentialRampToValueAtTime(0.3, t + 0.02); igg.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      ig.connect(igf); igf.connect(igg); igg.connect(master); ig.start(t);
      tone('sine', 95, 28, t, 1.1, 0.8); tone('triangle', 62, 30, t, 1.5, 0.4);
      var r = noiseSrc(2.9), rf = ctx.createBiquadFilter(), rg = ctx.createGain();
      rf.type = 'lowpass'; rf.Q.value = 0.9;
      rf.frequency.setValueAtTime(180, t); rf.frequency.exponentialRampToValueAtTime(1500, t + 1.0); rf.frequency.exponentialRampToValueAtTime(420, t + 2.8);
      rg.gain.setValueAtTime(0.0001, t); rg.gain.exponentialRampToValueAtTime(0.6, t + 0.45); rg.gain.setValueAtTime(0.6, t + 0.8);
      rg.gain.setValueAtTime(0.6, t + 1.4); rg.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
      r.connect(rf); rf.connect(rg); rg.connect(master);
      r.start(t);
      var h = noiseSrc(2.4), hf = ctx.createBiquadFilter(), hg = ctx.createGain();
      hf.type = 'highpass'; hf.frequency.value = 2200; hg.gain.setValueAtTime(0.0001, t + 0.2); hg.gain.exponentialRampToValueAtTime(0.1, t + 1.0); hg.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      h.connect(hf); hf.connect(hg); hg.connect(master); h.start(t + 0.2);
      tone('sawtooth', 48, 120, t + 0.1, 2.2, 0.1);
    },
    ufo_whoosh: function (t) {                        /* đĩa lao vào màn hình: gió vút tăng dần */
      riser(t, 0.5, 0.16); tone('sawtooth', 120, 520, t, 0.5, 0.05);
    },
    ufo_thump: function (t) {                         /* đập vào kính: bụp trầm + tiếng rắc nhẹ */
      tone('sine', 150, 38, t, 0.38, 0.5); tone('triangle', 90, 40, t, 0.3, 0.3);
      var len = Math.floor(ctx.sampleRate * 0.12), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0), i;
      for (i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = b; f.type = 'lowpass'; f.frequency.value = 1800; g.gain.value = 0.3; s.connect(f); f.connect(g); g.connect(master); s.start(t);
    },
    ufo_fall: function (t) {                          /* rơi: tiếng hú rớt dần xuống */
      tone('sine', 1100, 220, t, 1.3, 0.09, 6); tone('triangle', 550, 110, t, 1.3, 0.04);
    },
    mail: function (t) {                              /* có thư mới (dự phòng khi chưa có sfx_mail): hai nốt chuông vui */
      tone('triangle', 988, 988, t, 0.16, 0.14); tone('triangle', 1319, 1319, t + 0.12, 0.3, 0.14); tone('sine', 2638, 2638, t + 0.12, 0.2, 0.03);
    },
    duel: function (t) {                              /* có lời thách đấu (dự phòng khi chưa có sfx_duel): ba nốt dồn lên */
      tone('sawtooth', 392, 392, t, 0.1, 0.07); tone('sawtooth', 523, 523, t + 0.09, 0.1, 0.07); tone('sawtooth', 784, 784, t + 0.18, 0.28, 0.08); tone('sine', 1568, 1568, t + 0.18, 0.28, 0.04);
    },
    tap: function (t) {                               /* "póc" nảy: hai nốt ngắn đi lên */
      tone('triangle', 740, 1100, t, 0.07, 0.16); tone('sine', 1480, 1480, t + 0.035, 0.06, 0.07);
    },
    coin: function (t) {                              /* leng keng: ba nốt chuông đi lên */
      tone('sine', 1319, 1319, t, 0.34, 0.14); tone('sine', 1568, 1568, t + 0.07, 0.36, 0.14); tone('sine', 2093, 2093, t + 0.14, 0.5, 0.14);
      tone('sine', 2637, 2637, t, 0.2, 0.04); tone('sine', 3136, 3136, t + 0.14, 0.3, 0.04);
    },
    victory: function (t) {                           /* riser kiểu DJ, rồi nổ hợp âm trưởng + lấp lánh */
      riser(t, 0.42, 0.2);
      var s = t + 0.42, notes = [523, 659, 784, 1047], k;
      for (k = 0; k < notes.length; k++) tone('triangle', notes[k], notes[k], s + k * 0.07, 0.3, 0.13);
      var c = s + 0.32; [523, 659, 784, 1047].forEach(function (f) { tone('sawtooth', f, f, c, 0.7, 0.07); tone('sine', f * 2, f * 2, c, 0.7, 0.05); });
      tone('sine', 2093, 2093, c + 0.1, 0.5, 0.07); tone('sine', 2637, 2637, c + 0.2, 0.5, 0.06); tone('sine', 3136, 3136, c + 0.3, 0.6, 0.05);
    },
    sparkle: function (t, v) {                        /* "tinh tinh": các nốt chuông nhỏ đi lên, lấp lánh dễ thương. v = a, b, c (mỗi đoạn một cao độ) hoặc z (lớn hơn, cuối cảnh) */
      var SC = { a: [1047, 1319, 1568], b: [1175, 1568, 1760], c: [1319, 1760, 2093], z: [1047, 1319, 1568, 2093, 2637] }, n = SC[v] || SC.a, k;
      for (k = 0; k < n.length; k++) {
        var q = t + k * 0.085;
        tone('sine', n[k], n[k], q, 0.55, 0.11); tone('sine', n[k] * 2.005, n[k] * 2.005, q, 0.3, 0.035); tone('triangle', n[k] * 0.5, n[k] * 0.5, q, 0.18, 0.03);
      }
      var e = t + n.length * 0.085 + 0.02;
      tone('sine', n[n.length - 1] * 1.5, n[n.length - 1] * 1.5, e, 0.7, 0.05); tone('sine', n[n.length - 1] * 2, n[n.length - 1] * 2, e + 0.06, 0.6, 0.035);
    },
    bell: function (t) {                              /* chuông nhắc giờ ngủ: hai nốt chuông nhỏ, êm, tắt dần */
      tone('sine', 880, 880, t, 1.1, 0.10); tone('sine', 1760, 1760, t, 0.6, 0.025);
      tone('sine', 660, 660, t + 0.32, 1.4, 0.10); tone('sine', 1320, 1320, t + 0.32, 0.7, 0.025);
    },
    scan_sweep: function (t) {                        /* màn Chỉ số cơ thể mục tiêu: tia quét vút lên, mượt và sáng */
      riser(t, 1.0, 0.07); tone('sine', 220, 990, t, 1.0, 0.05); tone('triangle', 440, 1980, t + 0.05, 0.9, 0.018);
    },
    scan_node: function (t, i) {                      /* mỗi mốc hiện ra là một nốt chuông, đi lên theo thang ngũ cung */
      var SC = [523, 587, 659, 784, 880, 1047], n = parseInt(i, 10) || 0, f = SC[Math.max(0, Math.min(SC.length - 1, n))];
      tone('sine', f, f, t, 0.7, 0.13); tone('sine', f * 2.005, f * 2.005, t, 0.35, 0.04); tone('triangle', f * 0.5, f * 0.5, t, 0.22, 0.04);
      tone('sine', f * 3, f * 3, t + 0.05, 0.25, 0.015);
    },
    scan_tick: function (t, i) {                      /* số đếm lên: tách tách nhỏ, cao dần */
      var n = Math.max(0, Math.min(14, parseInt(i, 10) || 0)), f = 1100 + n * 70;
      tone('sine', f, f, t, 0.05, 0.05); tone('triangle', f * 2, f * 2, t, 0.025, 0.015);
    },
    scan_done: function (t) {                         /* quét xong: hợp âm sáng ấm, đuôi lấp lánh */
      tone('sine', 131, 131, t, 1.4, 0.07);
      [523, 659, 784, 1047].forEach(function (f, k) { tone('triangle', f, f, t + k * 0.06, 0.9, 0.09); tone('sine', f * 2, f * 2, t + k * 0.06, 0.6, 0.03); });
      [2093, 2637, 3136, 3951].forEach(function (f, k) { tone('sine', f, f, t + 0.25 + k * 0.07, 0.6, 0.04); });
    },
    unlock: function (t, id) {                        /* nhận nhân vật mới: nốt chuông đi lên rồi nổ hợp âm sáng (dự phòng khi chưa có file) */
      var n = [659, 784, 988, 1319], k;
      for (k = 0; k < n.length; k++) { tone('triangle', n[k], n[k], t + k * 0.09, 0.36, 0.12); tone('sine', n[k] * 2, n[k] * 2, t + k * 0.09, 0.3, 0.04); }
      var c = t + 0.42; [659, 988, 1319].forEach(function (f) { tone('sine', f, f, c, 0.9, 0.1); tone('sine', f * 2, f * 2, c + 0.04, 0.8, 0.04); });
    },
    companion: function (t, id) {                     /* mỗi bạn một giọng riêng */
      if (id === 'kairos') { tone('triangle', 440, 440, t, 0.09, 0.15); tone('triangle', 660, 660, t + 0.1, 0.14, 0.15); tone('sine', 1320, 1320, t + 0.1, 0.1, 0.04); }
      else if (id === 'lumina') { tone('sine', 800, 1600, t, 0.2, 0.13); tone('sine', 800, 1600, t + 0.16, 0.2, 0.06); tone('sine', 2400, 2400, t + 0.18, 0.2, 0.04); }
      else if (id === 'aether') { tone('sine', 520, 520, t, 0.45, 0.12, 9); tone('sine', 1040, 1040, t + 0.05, 0.4, 0.05, 11); tone('sine', 1560, 1560, t + 0.1, 0.35, 0.03); }
      else { tone('sawtooth', 380, 900, t, 0.1, 0.07); tone('sawtooth', 900, 520, t + 0.1, 0.12, 0.07); tone('sine', 700, 1000, t + 0.2, 0.1, 0.07); }   /* Heo Sữa: "ủn ỉn" */
    }
  };

  /* Nhân vật của người chơi (hero): 6 hình mẫu (Hạ Vy, Tiểu Long, Mai Anh, Bình Minh, Sao Mai, Quang Huy), mỗi người một giọng. Tiếng đi theo hình mẫu đã chọn.
     File: sfx_companion_hero_<tên không dấu>.mp3 và sfx_unlock_hero_<tên không dấu>.mp3, ví dụ sfx_companion_hero_ha_vy.mp3, sfx_unlock_hero_quang_huy.mp3. */
  function heroKey(nm) {
    var n = nm || ''; if (!n) { try { n = (JSON.parse(ls('kdrive_hero', '{}')) || {}).name || ''; } catch (e) {} }
    n = String(n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    return n && n !== 'ban' ? 'hero_' + n : 'hero_x';
  }
  function normId(id) { var OLD = { heo: 'pig', meo_mecha: 'cat_mecha', cao_luong_tu: 'fox_quantum' }; if (OLD[id]) id = OLD[id]; if (id === 'hac_long') { try { var gf = document.documentElement.getAttribute('data-gform') || ''; if (/^(tam_long|thu_ho|long_vuong)$/.test(gf)) return gf; } catch (e) {} } return id === 'hero' ? heroKey() : id; }  /* Hắc Long Thần đang mang hình thần (Tầm Long / Thủ Hộ / Long Vương) thì dùng giọng của hình đó */
  /* ---------- phát ---------- */
  function play(name, arg) {
    arg = normId(arg);   /* tên cũ của các bạn, và giọng nam/nữ của nhân vật người chơi */
    var cfg = CFG[name]; if (!cfg || !enabled()) return false;
    var cand = [];
    if ((name === 'companion' || name === 'unlock') && arg && arg !== 'hero_x') cand.push('sfx_' + name + '_' + arg);
    cand.push('sfx_' + name);
    var i, st;
    for (i = 0; i < cand.length; i++) {
      st = load(cand[i]);
      if (st.state === 'ok') {
        try {
          var a = st.audio.cloneNode(); a.volume = Math.max(0, Math.min(1, cfg.vol * scale()));
          var p = a.play(); if (p && p.catch) p.catch(function () {});
          return true;
        } catch (e) {}
      }
    }
    if (SYN[name] && ac()) { try { master.gain.value = 0.85 * scale(); SYN[name](ctx.currentTime + 0.005, arg); return true; } catch (e) {} }
    return false;
  }

  /* nạp sẵn các file sau khi trang yên, để lần chạm đầu tiên có tiếng liền */
  function preload() { var all = ['sfx_tap', 'sfx_coin', 'sfx_mail', 'sfx_duel', 'sfx_victory', 'sfx_companion', 'sfx_companion_pig', 'sfx_unlock_pig', 'sfx_companion_kairos', 'sfx_unlock_kairos', 'sfx_companion_lumina', 'sfx_unlock_lumina', 'sfx_companion_aether', 'sfx_unlock_aether', 'sfx_companion_cat_mecha', 'sfx_unlock_cat_mecha', 'sfx_companion_kuro', 'sfx_unlock_kuro', 'sfx_companion_fox_quantum', 'sfx_unlock_fox_quantum', 'sfx_companion_lion_zen', 'sfx_unlock_lion_zen', 'sfx_companion_hac_long', 'sfx_unlock_hac_long', 'sfx_companion_tam_long', 'sfx_companion_thu_ho', 'sfx_companion_long_vuong', 'sfx_companion_dragon_gold', 'sfx_unlock_dragon_gold', 'sfx_companion_chrono_boo', 'sfx_unlock_chrono_boo', ].concat(heroKey() === 'hero_x' ? [] : ['sfx_companion_' + heroKey(), 'sfx_unlock_' + heroKey()]).concat(['ha_vy', 'tieu_long', 'mai_anh', 'binh_minh', 'sao_mai', 'quang_huy'].map(function (n) { return 'sfx_companion_hero_' + n; })); var core = all.slice(0, 5); core.forEach(load); setTimeout(function () { all.slice(4).forEach(load); }, 1200); }
  if (document.readyState === 'complete') setTimeout(preload, 300); else window.addEventListener('load', function () { setTimeout(preload, 300); });

  /* Tiếng riêng của từng bạn khi chạm vào bạn ấy: chỉ phát khi có file sfx_companion_<id>, không có thì im (không dùng tiếng chung). Trả về độ dài (giây) của tiếng đã phát, 0 nếu không phát. */
  var lastV = null;
  function voice(id, exclusive) {
    id = normId(id);
    if (!id || id === 'hero_x' || !enabled()) return 0;
    var st = load('sfx_companion_' + id);
    if (st.state === 'loading') { st.want = Date.now(); st.excl = exclusive; return 1; }
    if (st.state !== 'ok') return 0;
    return playVoice(st, exclusive);
  }
  function playVoice(st, exclusive) {
    try { if (exclusive && lastV) { try { lastV.pause(); } catch (e) {} } var a = st.audio.cloneNode(); lastV = a; a.volume = Math.max(0, Math.min(1, 0.9 * scale())); var p = a.play(); if (p && p.catch) p.catch(function () {}); return (st.audio.duration > 0 && isFinite(st.audio.duration)) ? st.audio.duration : 1; } catch (e) { return 0; }
  }
  window.KDSfx = {
    play: play, voice: voice, heroKey: heroKey,
    /* true nếu đang dùng file thật cho hiệu ứng này (để kiểm tra anh đã thả file đúng tên chưa) */
    usingFile: function (name) { var s = files['sfx_' + name]; return !!(s && s.state === 'ok'); },
    status: function () { var o = {}; Object.keys(CFG).forEach(function (n) { var s = files['sfx_' + n]; o[n] = s ? s.state : 'chưa tải'; }); return o; }
  };
})();
