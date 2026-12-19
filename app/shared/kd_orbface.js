/* ===== kd_orbface.js: gương mặt sống cho Quả cầu (skin biểu cảm) =====
   Dùng chung cho Trạm điều phối (quả cầu thật), Cửa hàng và Tủ đồ (xem trước).
   Tâm trạng (mood): sleepy (ngái ngủ) | curious (tò mò) | calm (bình thản) | happy (híp mắt cười).
   Mắt nhìn theo ngón tay: chạm hoặc rê trên màn hình là đồng tử hướng về phía đó; để yên một lúc thì tự liếc quanh.
   Chỉ là hiệu ứng làm đẹp, không phản ánh sức khỏe. */
(function () {
  'use strict';
  if (window.KDOrbFace) return;
  var CSS = '' +
    '.kdof{position:absolute;inset:0;pointer-events:none;z-index:1;container-type:size}' +
    '.kdof .eye{position:absolute;top:33%;width:21%;height:27%;background:#fff;border-radius:50%;overflow:hidden;box-shadow:0 0 0 2px rgba(20,10,60,.16),inset 0 -4px 6px rgba(0,0,0,.08);transform-origin:50% 60%;animation:kdofBlink 5.2s infinite;transition:width .3s,height .3s,top .3s}' +
    '.kdof .eye.l{left:22%}.kdof .eye.r{right:22%}' +
    '.kdof .pu{position:absolute;left:50%;top:50%;width:56%;height:62%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#4a3aa8,#1b1240 62%);transform:translate(calc(-50% + var(--lx,0)*24%),calc(-50% + var(--ly,0)*26%));transition:transform .2s ease-out,width .3s,height .3s}' +
    '.kdof .pu::after{content:"";position:absolute;left:20%;top:14%;width:32%;height:32%;border-radius:50%;background:#fff}' +
    '.kdof .lid{position:absolute;left:-4%;right:-4%;top:-4%;height:0;background:var(--lidc,#b3a8ff);border-radius:0 0 50% 50%/0 0 28% 28%;transition:height .5s ease}' +
    '.kdof .mouth{position:absolute;left:50%;top:64%;width:14%;height:7%;transform:translateX(-50%);border-bottom:3px solid #2a1860;border-radius:0 0 100% 100%/0 0 100% 100%;transition:all .35s}' +
    '.kdof .ch{position:absolute;top:56%;width:11%;height:7%;border-radius:50%;background:rgba(255,110,150,.55);filter:blur(1px);opacity:0;transition:opacity .4s}.kdof .ch.l{left:12%}.kdof .ch.r{right:12%}' +
    '.kdof .zz{position:absolute;right:10%;top:10%;font:800 13px/1 system-ui,sans-serif;font-size:max(7px,12cqw);color:rgba(255,255,255,.95);text-shadow:0 0 6px rgba(120,100,255,.9);opacity:0}' +
    /* ngái ngủ: mí mắt sụp xuống, gật gù, thỉnh thoảng ngáp */
    '.kdof[data-mood=sleepy] .lid{height:56%;animation:kdofNod 11s ease-in-out infinite}' +
    '.kdof[data-mood=sleepy] .pu{transform:translate(-50%,calc(-50% + 20%))}' +
    '.kdof[data-mood=sleepy] .mouth{width:9%;height:3%;border-bottom:0;background:#2a1860;border-radius:99px;opacity:.75;animation:kdofYawn 11s ease-in-out infinite}' +
    '.kdof[data-mood=sleepy] .ch{opacity:.55}.kdof[data-mood=sleepy] .zz{animation:kdofZ 4.4s ease-in infinite}' +
    '.kdof[data-mood=sleepy] .eye{animation:none}' +
    /* tò mò: mắt to tròn, miệng chữ o, đồng tử nhìn theo ngón tay */
    '.kdof[data-mood=curious] .eye{top:30%;width:25%;height:32%}.kdof[data-mood=curious] .eye.l{left:19%}.kdof[data-mood=curious] .eye.r{right:19%}' +
    '.kdof[data-mood=curious] .pu{width:62%;height:66%}' +
    '.kdof[data-mood=curious] .mouth{top:68%;width:8%;height:10%;border:3px solid #2a1860;border-radius:50%;background:rgba(42,24,96,.8)}' +
    '.kdof.poke .eye{transform:scale(1.14)}.kdof.poke .mouth{width:11%;height:12%}' +
    /* bình thản */
    '.kdof[data-mood=calm] .mouth{width:16%;height:8%}.kdof[data-mood=calm] .ch{opacity:.4}' +
    /* híp mắt cười */
    '.kdof[data-mood=happy] .eye{top:37%;height:15%;background:transparent;box-shadow:none;border-radius:50% 50% 0 0/100% 100% 0 0;border-top:4px solid #2a1860;overflow:visible;animation:none}' +
    '.kdof[data-mood=happy] .pu,.kdof[data-mood=happy] .lid{display:none}' +
    '.kdof[data-mood=happy] .mouth{top:60%;width:26%;height:14%;border:0;background:#3a1450;border-radius:0 0 100% 100%/0 0 100% 100%;box-shadow:inset 0 -5px 0 #ff7aa5}' +
    '.kdof[data-mood=happy] .ch{opacity:1}' +
    /* bản xem trước ở cửa hàng: tự liếc quanh */
    '.kdof.demo .pu{animation:kdofDemo 6s ease-in-out infinite}' +
    '@keyframes kdofBlink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}' +
    '@keyframes kdofNod{0%,100%{height:56%}30%{height:72%}42%{height:90%}50%{height:48%}62%{height:60%}80%{height:56%}86%{height:100%}95%{height:100%}98%{height:60%}}' +
    '@keyframes kdofYawn{0%,82%,100%{width:9%;height:3%;border-radius:99px}88%,94%{width:15%;height:17%;border-radius:50%}}' +
    '@keyframes kdofZ{0%{opacity:0;transform:translate(0,6px) scale(.7)}30%{opacity:1}100%{opacity:0;transform:translate(8px,-14px) scale(1.15)}}' +
    '@keyframes kdofDemo{0%,100%{transform:translate(-50%,-50%)}25%{transform:translate(calc(-50% + 22%),calc(-50% - 6%))}55%{transform:translate(calc(-50% - 22%),calc(-50% + 8%))}80%{transform:translate(calc(-50% + 6%),calc(-50% + 18%))}}' +
    /* hào quang của skin Rạng Rỡ chỉ bật khi đạt Vô Ngã (lớp kdo-on) */
    '.kdo-radiant::before{opacity:0;transition:opacity .8s}.kdo-radiant.kdo-on::before{opacity:1}' +
    /* xếp chữ trạng thái xuống dưới chân quả cầu để nhường cả mặt cầu cho gương mặt */
    '.orb-txt{display:contents}' +
    '.sync-orb.kdo-face .orb-txt{display:block;position:absolute;left:50%;top:calc(100% + 10px);transform:translateX(-50%);width:max-content;max-width:290px;text-align:center;background:rgba(36,24,84,.66);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:5px 14px;border-radius:14px;z-index:3}' +
    '.sync-orb.kdo-face .orb-title,.sync-orb.kdo-face .orb-sub{position:static!important;color:#fff!important;text-shadow:none!important;min-height:0!important;margin:0}' +
    '.sync-orb.kdo-face .orb-title{font-size:12.5px}.sync-orb.kdo-face .orb-sub{font-size:11.5px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.orb-wrapper.faceon{margin-bottom:44px}' +
    '@media (prefers-reduced-motion:reduce){.kdof .eye,.kdof .lid,.kdof .mouth,.kdof .zz,.kdof.demo .pu{animation:none!important}}';
  function injectCss() {
    if (document.getElementById('kdof-css')) return;
    var st = document.createElement('style'); st.id = 'kdof-css'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
  }
  if (document.head) injectCss(); else document.addEventListener('DOMContentLoaded', injectCss);

  function html(mood, demo) {
    var eye = function (s) { return '<i class="eye ' + s + '"><b class="pu"></b><u class="lid"></u></i>'; };
    return '<div class="kdof' + (demo ? ' demo' : '') + '" data-mood="' + (mood || 'calm') + '" aria-hidden="true"><i class="ch l"></i><i class="ch r"></i>' + eye('l') + eye('r') + '<i class="mouth"></i><i class="zz">z z</i></div>';
  }

  /* ---- nhìn theo ngón tay ---- */
  var live = null, idleT = 0, idleTimer = null, bound = false;
  function setLook(f, x, y) { f.style.setProperty('--lx', x.toFixed(2)); f.style.setProperty('--ly', y.toFixed(2)); }
  function aim(e) {
    if (!live) return;
    var f = live.querySelector('.kdof'); if (!f) return;
    var r = live.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy, d = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(1, d / 140);
    setLook(f, dx / d * k, dy / d * k); idleT = Date.now();
  }
  function poke(e) {
    if (!live) return; var f = live.querySelector('.kdof'); if (!f) return;
    aim(e); f.classList.add('poke'); setTimeout(function () { f.classList.remove('poke'); }, 650);
  }
  function wander() {
    if (!live || Date.now() - idleT < 3500) return;
    var f = live.querySelector('.kdof'); if (!f) return;
    setLook(f, Math.random() * 1.6 - 0.8, Math.random() * 1.2 - 0.6);
  }
  function mount(orb, mood) {
    if (!orb) return; var f = orb.querySelector('.kdof');
    if (!f) { orb.insertAdjacentHTML('afterbegin', html(mood)); }
    else f.setAttribute('data-mood', mood || 'calm');
    live = orb;
    if (!bound) { bound = true; window.addEventListener('pointermove', aim, { passive: true }); window.addEventListener('pointerdown', poke, { passive: true }); }
    if (!idleTimer) idleTimer = setInterval(wander, 2600);
  }
  function unmount(orb) {
    if (!orb) return; var f = orb.querySelector('.kdof'); if (f) f.remove();
    if (live === orb) live = null;
  }
  window.KDOrbFace = { html: html, mount: mount, unmount: unmount, injectCss: injectCss };
})();
