/* K-DRIVE · Xong việc: ngôi sao nhảy ra khỏi phi thuyền, dính màn hình, tặng nụ hôn rồi bay về (Bên B, mục 4d), chép từ kissTask() trong mau_bay_dau_index.html
   KDKiss.play() -> true nếu diễn. Chỉ diễn khi màn hình chính đang hiện, không có bảng phủ; đêm 0h-5h không diễn; giảm chuyển động: chỉ một trái tim nhỏ, im lặng.
   Âm thanh tổng hợp bằng WebAudio, theo công tắc và thanh âm "hiệu ứng" của app (kd_sfx_on, kd_sfx_vol, kd_mute_all). */
(function (g) {
  'use strict';
  var KT = 6200, kissing = false, pend = 0, AC = null;
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function sndOn() { return ls('kd_mute_all', '0') !== '1' && ls('kd_sfx_on', '1') !== '0'; }
  function vf() { var v = parseFloat(ls('kd_sfx_vol', '0.5')); if (!(v >= 0 && v <= 1)) v = 0.5; return Math.min(1.5, v / 0.5); }
  function night() { try { if (g.KDClock && KDClock.asleep) return !!KDClock.asleep(); } catch (e) {} return new Date().getHours() < 5; }   /* ngủ theo giờ cài đặt của người chơi; chỉ khi chưa có đồng hồ này mới dùng 0h-5h */
  function rmq() { try { return g.matchMedia && g.matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } }
  function blocked() { return document.hidden || !!document.querySelector('.kdp-ov.on, .pastel-modal.active, .kdcf-ov.on, .kdg.on'); }
  function ac() { if (!AC) { try { AC = new (g.AudioContext || g.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) {} } return AC; }
  function tone(f0, f1, dur, type, vol, dl) { var a = ac(); if (!a || !sndOn()) return; vol *= vf(); var t = a.currentTime + (dl || 0), o = a.createOscillator(), gn = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + .008); gn.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(gn); gn.connect(a.destination); o.start(t); o.stop(t + dur + .03); }
  function hiss(dur, f0, f1, vol, dl, q) { var a = ac(); if (!a || !sndOn()) return; vol *= vf(); var t = a.currentTime + (dl || 0), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s = a.createBufferSource(); s.buffer = b; var f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); var gn = a.createGain(); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + dur * .25); gn.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(gn); gn.connect(a.destination); s.start(t); s.stop(t + dur + .03); }
  var SFX = {
    out: function () { tone(420, 980, .07, 'sine', .22); hiss(1.1, 300, 2000, .16, .05); },
    stick: function () { tone(190, 70, .16, 'sine', .4); hiss(.06, 2200, 900, .18, 0, 2); },
    kiss: function () { tone(520, 1500, .075, 'triangle', .32); hiss(.05, 2800, 2200, .2, .05, 3); tone(1200, 520, .05, 'sine', .16, .08); },
    chime: function () { [1568, 1976, 2349].forEach(function (f, i) { tone(f, f * 1.004, .16, 'sine', .09, .1 + i * .11); }); },
    back: function () { hiss(.75, 1900, 350, .14, 0); },
    land: function () { tone(300, 720, .06, 'sine', .2); tone(880, 880, .12, 'sine', .07, .05); }
  };
  var LIP = '<svg viewBox="0 0 64 40" width="58" height="36"><path d="M32 7C26 1 13 2 5 17C13 31 24 37 32 37C40 37 51 31 59 17C51 2 38 1 32 7Z" fill="#ff4f86"/><path d="M5 17C18 23 46 23 59 17" stroke="#b81f58" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M19 11C25 7 29 8 32 11" stroke="rgba(255,255,255,.75)" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
  var HRT = '<svg viewBox="0 0 24 22" width="14" height="13"><path d="M12 21C-6 8 4 -3 12 5C20 -3 30 8 12 21Z" fill="#ff6b9a"/></svg>';
  function chip() { return document.getElementById('ins-chip'); }
  function visible(b) { return !!(b && !b.hidden && b.offsetParent !== null && b.offsetWidth); }
  function flying() { try { return !!(g.__kdPodState && __kdPodState().flying); } catch (e) { return false; } }

  /* lớp phủ 360 dp co giãn theo bề rộng màn hình, nằm trên cùng, không chặn chạm */
  function layer() {
    var W = g.innerWidth, H = g.innerHeight, K = Math.max(0.85, Math.min(1.35, W / 360)), d = document.createElement('div');
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:fixed;left:' + ((W - 360 * K) / 2) + 'px;top:0;width:360px;height:' + (H / K) + 'px;transform:scale(' + K + ');transform-origin:0 0;pointer-events:none;z-index:2147483000;overflow:visible';
    document.body.appendChild(d); return { el: d, K: K, L: (W - 360 * K) / 2, H: H / K };
  }
  function mk(KL, html, x, y) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;opacity:0;transform:translate(' + x + 'px,' + y + 'px)'; d.innerHTML = html; KL.appendChild(d); return d; }

  function play() {
    var b = chip();
    if (night()) return false;
    if (!visible(b) || blocked() || !b.__pod) return false;
    if (kissing) return false;
    if (rmq()) {                                   /* giảm chuyển động: một trái tim nhỏ, im lặng */
      var Lr = layer(), r0 = b.getBoundingClientRect(), hx = (r0.left + r0.width / 2 - Lr.L) / Lr.K - 7, hy = (r0.top - 4) / Lr.K - 14, h = mk(Lr.el, HRT, hx, hy);
      var an = h.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 900 }); an.onfinish = function () { Lr.el.remove(); }; return true;
    }
    if (flying()) { clearTimeout(pend); pend = setTimeout(function () { if (!flying()) play(); else { pend = setTimeout(play, 300); } }, 500); return false; }
    var dome = b.querySelector('.kdpod-dome'); if (!dome || !b.animate) return false;
    kissing = true;
    var Lr = layer(), KL = Lr.el, K = Lr.K, r = b.getBoundingClientRect(), w = r.width / K;
    var cx = (r.left + r.width / 2 - Lr.L) / K, cy = (r.top + r.height / 2) / K;
    var sx = cx - 0.0625 * w, sy = cy - 0.0125 * w, k0 = 0.46 * w / 110, tx = 180, ty = Lr.H * 0.497;
    SFX.out(); var tms = [setTimeout(SFX.stick, KT * .25), setTimeout(SFX.kiss, KT * .34 + 10), setTimeout(SFX.chime, KT * .34 + 60), setTimeout(SFX.back, KT * .81)];
    var st = document.createElement('img'); st.src = 'assets_pod/st/love_purple.webp?v=6'; st.alt = '';
    st.style.cssText = 'position:absolute;left:0;top:0;width:110px;height:110px;margin:-55px 0 0 -55px;opacity:0;filter:drop-shadow(0 0 8px rgba(255,210,235,.55))'; KL.appendChild(st);
    dome.style.transition = 'opacity .12s'; dome.style.opacity = '0';
    var T = function (x, y, sc, rot) { return 'translate(' + x + 'px,' + y + 'px) scale(' + sc + ') rotate(' + rot + 'deg)'; };
    st.animate([
      { transform: T(sx, sy, k0, 0), opacity: 0, offset: 0 },
      { transform: T(sx, sy, k0, 0), opacity: 1, offset: .03 },
      { transform: T(sx + (tx - sx) * .45 + 50, sy - 70, .95, -8), opacity: 1, offset: .13, easing: 'ease-out' },
      { transform: T(tx, ty, 1.5, 0), opacity: 1, offset: .25, easing: 'ease-in' },
      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(1.78,1.2) rotate(0deg)', opacity: 1, offset: .285 },
      { transform: T(tx, ty, 1.42, 0), opacity: 1, offset: .33, easing: 'ease-in-out' },
      { transform: T(tx, ty + 2, 1.46, 0), opacity: 1, offset: .5, easing: 'ease-in-out' },
      { transform: T(tx, ty, 1.42, 0), opacity: 1, offset: .66, easing: 'ease-in-out' },
      { transform: T(tx, ty + 2, 1.46, 0), opacity: 1, offset: .78 },
      { transform: T(tx, ty, 1.55, 0), opacity: 1, offset: .81 },
      { transform: T(sx + (tx - sx) * .5 - 40, sy - 40, .9, 8), opacity: 1, offset: .93, easing: 'ease-in' },
      { transform: T(sx, sy, k0, 0), opacity: 1, offset: .99 },
      { transform: T(sx, sy, k0, 0), opacity: 0, offset: 1 }
    ], { duration: KT, easing: 'linear' });
    /* sóng nước khi dính vào màn hình */
    tms.push(setTimeout(function () { [0, 160].forEach(function (dl) { var rr = document.createElement('div'); rr.style.cssText = 'position:absolute;left:' + (tx - 60) + 'px;top:' + (ty - 60) + 'px;width:120px;height:120px;border-radius:50%;border:2px solid rgba(255,255,255,.85);box-shadow:0 0 12px rgba(255,200,230,.7);opacity:0'; KL.appendChild(rr); rr.animate([{ opacity: .9, transform: 'scale(.7)' }, { opacity: 0, transform: 'scale(2.1)' }], { duration: 900, delay: dl, easing: 'ease-out' }).onfinish = function () { rr.remove(); }; }); }, KT * .25));
    /* môi hôn đúng miệng ngôi sao */
    var lx = tx - 31, ly = ty + 11 - 18, lp = mk(KL, LIP, lx, ly); lp.style.transformOrigin = '50% 50%';
    tms.push(setTimeout(function () {
      lp.style.opacity = '1'; lp.animate([{ transform: 'translate(' + lx + 'px,' + ly + 'px) scale(0)' }, { transform: 'translate(' + lx + 'px,' + ly + 'px) scale(.7)' }, { transform: 'translate(' + lx + 'px,' + ly + 'px) scale(.52)' }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
      for (var i = 0; i < 7; i++) (function (i) {
        var hx = tx - 8 + (Math.random() - .5) * 100, hy = ty - 10, h = mk(KL, HRT, hx, hy), dx = (Math.random() - .5) * 80, sc = .8 + Math.random() * .9;
        h.animate([{ opacity: 0, transform: 'translate(' + hx + 'px,' + hy + 'px) scale(.3)' }, { opacity: 1, transform: 'translate(' + (hx + dx * .4) + 'px,' + (hy - 30) + 'px) scale(' + sc + ')', offset: .25 }, { opacity: 0, transform: 'translate(' + (hx + dx) + 'px,' + (hy - 120 - Math.random() * 40) + 'px) scale(' + sc * .8 + ')' }], { duration: 1400 + Math.random() * 500, delay: i * 130, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { h.remove(); };
      })(i);
    }, KT * .34));
    tms.push(setTimeout(function () { lp.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).onfinish = function () { lp.remove(); }; }, KT * .74));
    /* sao về buồng lái */
    function finish(land) {
      tms.forEach(clearTimeout); dome.style.opacity = '1';
      if (land) { SFX.land(); try { if (!(g.__kdAllDone && __kdAllDone())) b.__pod.react('tap'); } catch (e) {} try { b.animate([{ transform: b.style.transform + ' scale(.94)' }, { transform: b.style.transform + ' scale(1.06)' }, { transform: b.style.transform }], { duration: 360, easing: 'ease-out' }); } catch (e) {} }
      if (KL.parentNode) KL.parentNode.removeChild(KL); kissing = false;
    }
    tms.push(setTimeout(function () { finish(true); }, KT));
    /* người chơi rời màn hình giữa chừng: dọn ngay, không để buồng lái trống */
    var guard = setInterval(function () { if (!kissing) { clearInterval(guard); return; } if (document.hidden || !visible(b) || blocked() || night()) { clearInterval(guard); finish(false); } }, 400);
    return true;
  }
  g.KDKiss = { play: play, SFX: SFX };
})(window);
