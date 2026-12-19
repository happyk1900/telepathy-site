/* ===== kd_stage.js: chế độ "sân khấu" khi bạn đồng hành hát hoặc chơi DJ =====
   Toàn bộ hiệu ứng vẽ bằng code (canvas 2D + CSS), không dùng ảnh hay video nên không tốn dung lượng app.
   - Hát: sân khấu sáng, lung linh như concert K-pop (đèn rọi rộng, lấp lánh, gậy phát sáng của khán giả).
   - DJ: sân khấu tối, ngầu hơn (khói, tia sáng quét, bàn DJ ở đáy màn hình).
   - Nhân vật trượt ra giữa sân khấu và phóng to; quả cầu thành màn hình LED có vòng equalizer, nhảy theo nhịp.
   - Mỗi bạn một bảng màu và một kiểu hạt riêng.
   AN TOÀN: không nháy sáng gắt. Xung theo nhịp chỉ đổi độ sáng mượt, tối đa dưới 3 lần mỗi giây trên toàn màn hình;
   có chế độ "Giảm hiệu ứng" (localStorage kdrive_fx_low = 1) và tự giảm khi máy bật giảm chuyển động.
   v1 chạy theo BPM của bài + đường cường độ dựng sẵn. Chưa đọc phổ âm thanh thật (để tránh làm câm tiếng trên một số máy). */
(function () {
  'use strict';
  if (window.KDStage) return;
  var PAL = {
    hero: ['#FFD84D', '#FFE9A8', '#8EE3D6'], pig: ['#FF2BD6', '#19E3FF', '#FFD1F6'], kairos: ['#7DE8FF', '#4FC3E6', '#FF8FA3'], lumina: ['#9C8BDA', '#D3C9FA', '#FF8AD1'],
    aether: ['#B9A6FF', '#FFE27A', '#8FD3F4'], cat_mecha: ['#FF4FA0', '#5BE3FF', '#9DB6DD'], fox_quantum: ['#9B6BFF', '#FF9A4D', '#FFD36B'],
    lion_zen: ['#FFB3C7', '#FFD36B', '#FFF1E0'], dragon_gold: ['#FFC93C', '#E5922A', '#3FC1B5'], kuro: ['#D69E2E', '#9B2C2C', '#FFE9A0'], hac_long: ['#9B5CFF', '#D9B8FF', '#FFD36B'], };
  var KIND = { hero: 'confetti', pig: 'confetti', kairos: 'bar', lumina: 'meteor', aether: 'dust', cat_mecha: 'laser', fox_quantum: 'glitch', lion_zen: 'petal', dragon_gold: 'ember', kuro: 'ember', hac_long: 'void' };
  ['tam_long', 'thu_ho', 'long_vuong', 'bach_long'].forEach(function (i) { PAL[i] = PAL.hac_long; KIND[i] = KIND.hac_long; });
  var S = null;

  function low() { try { if (localStorage.getItem('kdrive_fx_low') === '1' || localStorage.getItem('kdrive_stage_fx') === '0') return true; } catch (e) {} try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function css() {
    if (document.getElementById('kds-css')) return;
    var st = document.createElement('style'); st.id = 'kds-css';
    st.textContent =
      '#kd-stage{position:fixed;inset:0;z-index:2;opacity:0;transition:opacity .6s ease;touch-action:manipulation}' +
      '#kd-stage.on{opacity:1}' +
      '#kd-stage.nt{filter:brightness(.7) saturate(.9)}' +
      '#kd-stage.sing{background:linear-gradient(180deg,#2c0f4d 0%,#6a1f78 45%,#d2528f 100%)}' +
      '#kd-stage.dj{background:linear-gradient(180deg,#02030c 0%,#070b24 55%,#0b1238 100%)}' +
      '#kd-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
      '#kd-stage .kds-hint{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom,0px));text-align:center;font:700 12px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:rgba(255,255,255,.7);letter-spacing:.02em}' +
      '#kd-stage .kds-set,#kd-stage .kds-troupe{position:absolute;inset:0;pointer-events:none}' +
      '#kd-stage .kds-troupe{z-index:1}' +
      '#kd-stage .kds-floor{position:absolute;left:-30px;right:-30px;top:57%;bottom:0;background:radial-gradient(60% 46% at 50% 18%,var(--fl,rgba(255,255,255,.3)),rgba(255,255,255,0) 72%),linear-gradient(180deg,rgba(255,255,255,.08),rgba(0,0,0,.16));border-top:1px solid rgba(255,255,255,.18)}' +
      '#kd-stage .kds-floor::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 38px,rgba(255,255,255,.06) 38px 39px)}' +
      '#kd-stage.dj .kds-floor{background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(0,0,0,.3));border-top-color:var(--stc,#7DE8FF)}' +
      '#kd-stage.dj .kds-floor::after{background:repeating-linear-gradient(90deg,transparent 0 30px,rgba(125,232,255,.12) 30px 31px),repeating-linear-gradient(0deg,transparent 0 26px,rgba(125,232,255,.1) 26px 27px)}' +
      '#kd-stage .kds-curt{position:absolute;top:0;bottom:44%;width:15%;background:linear-gradient(90deg,var(--cu,#7a1c6a),rgba(0,0,0,0));opacity:.85}' +
      '#kd-stage .kds-curt.l{left:0}#kd-stage .kds-curt.r{right:0;transform:scaleX(-1)}' +
      '#kd-stage .kds-bulbs{position:absolute;left:0;right:0;top:6px;height:12px;display:flex;justify-content:space-around}' +
      '#kd-stage .kds-bulbs i{width:9px;height:9px;border-radius:50%;background:var(--bc,#fff);box-shadow:0 0 10px var(--bc,#fff);opacity:.55;animation:kdsBulb calc(var(--bt,.5s) * 4) ease-in-out infinite}' +
      '#kd-stage .kds-spk{position:absolute;bottom:20%;width:50px;height:92px;border-radius:7px;background:linear-gradient(180deg,#12183a,#070b20);border:1px solid rgba(125,232,255,.35);box-shadow:0 0 14px rgba(125,232,255,.25)}' +
      '#kd-stage .kds-spk.l{left:6px}#kd-stage .kds-spk.r{right:6px}' +
      '#kd-stage .kds-spk::before,#kd-stage .kds-spk::after{content:"";position:absolute;left:11px;width:28px;height:28px;border-radius:50%;border:2px solid var(--stc,#7DE8FF);box-shadow:0 0 calc(5px + var(--kick,0) * 14px) var(--stc,#7DE8FF);scale:calc(1 + var(--kick,0) * .08)}' +
      '#kd-stage .kds-spk::before{top:9px}#kd-stage .kds-spk::after{bottom:9px;width:22px;height:22px;left:14px}' +
      '#kd-stage .kds-m{position:absolute;width:var(--s);height:var(--s);left:var(--x);top:var(--y);filter:drop-shadow(0 0 7px var(--stc,#fff));animation:kdsHop calc(var(--bt,.5s) * 2) ease-in-out infinite;animation-delay:var(--d,0s)}' +
      '#kd-stage .kds-m.fl svg{transform:scaleX(-1)}' +
      '#kd-stage .kds-m svg{width:100%;height:100%;display:block}' +
      '#kd-stage .kds-m.gh{opacity:.2;filter:blur(1px)}' +
      '#kd-stage .kds-sh{position:absolute;height:7px;border-radius:50%;background:rgba(0,0,0,.32);filter:blur(2px)}' +
      '#kd-stage.lowfx .kds-m,#kd-stage.lowfx .kds-bulbs i{animation:none}' +
      '#kd-stage .kds-dr{position:absolute;left:0;top:50%;width:100%;height:190px;transform-origin:50% 50%;animation:kdsWave calc(var(--bt,.5s) * 8) ease-in-out infinite}' +
      '#kd-stage .kds-dr path.sc{animation:kdsDash calc(var(--bt,.5s) * 6) linear infinite}' +
      '#kd-stage .kds-ln{position:absolute;top:30px;width:20px;height:26px;border-radius:9px;background:radial-gradient(circle at 40% 35%,#ff8a6a,#d6281c);box-shadow:0 0 14px rgba(255,90,60,.7);animation:kdsHop calc(var(--bt,.5s) * 4) ease-in-out infinite}' +
      '#kd-stage .kds-duo{position:absolute;left:0;right:0;pointer-events:none}' +
      '#kd-stage .kds-dc{position:absolute;overflow:visible;transform-origin:50% 100%}' +
      '#kd-stage .kds-dc svg{display:block;overflow:visible;width:100%;height:100%}' +
      '#kd-stage .kds-dc.f{filter:drop-shadow(0 0 7px rgba(255,205,120,.55))}#kd-stage .kds-dc.m{filter:drop-shadow(0 0 7px rgba(150,190,255,.5))}' +
      '#kd-stage.dj .kds-dc.f{filter:drop-shadow(0 0 9px #ff3fd0) drop-shadow(0 0 3px #ff9cec)}#kd-stage.dj .kds-dc.m{filter:drop-shadow(0 0 9px #19e3ff) drop-shadow(0 0 3px #a8f5ff)}' +
      '#kd-stage .kds-dc{transition:opacity .8s}#kd-stage[data-part=F] .kds-dc.m,#kd-stage[data-part=M] .kds-dc.f{opacity:.62}' +
      '#kd-stage .kds-fg{transform-box:fill-box;transform-origin:50% 100%;animation:kdsSwA calc(var(--bt,.8s) * 4) ease-in-out infinite}#kd-stage .m .kds-fg{animation-name:kdsSwB}' +
      '#kd-stage.dj .kds-fg{animation:kdsJump calc(var(--bt,.5s) * 2) ease-in-out infinite}#kd-stage.dj .m .kds-fg{animation-delay:calc(var(--bt,.5s) * -1)}' +
      '#kd-stage .kds-aA{animation:kdsArmU calc(var(--bt,.8s) * 4) ease-in-out infinite;transform-origin:64px 76px}#kd-stage .kds-aB{animation:kdsArmL calc(var(--bt,.8s) * 4) ease-in-out infinite;transform-origin:96px 76px}' +
      '#kd-stage .m .kds-aA{transform-origin:56px 76px}#kd-stage .m .kds-aB{transform-origin:104px 76px}' +
      '#kd-stage.dj .kds-aA,#kd-stage.dj .kds-aB{animation-duration:calc(var(--bt,.5s) * 2)}' +
      '#kd-stage .kds-hm{transform-box:fill-box;transform-origin:50% 0;animation:kdsHem calc(var(--bt,.8s) * 4) ease-in-out infinite}' +
      '#kd-stage .kds-lan{position:absolute;top:0;width:34px;height:84px;transform-origin:50% 0;animation:kdsLan 3.4s ease-in-out infinite}' +
      '#kd-stage.lowfx .kds-fg,#kd-stage.lowfx .kds-aA,#kd-stage.lowfx .kds-aB,#kd-stage.lowfx .kds-hm,#kd-stage.lowfx .kds-lan{animation:none}' +
      '@keyframes kdsSwA{0%,100%{transform:rotate(-2.4deg)}50%{transform:rotate(2.4deg)}}@keyframes kdsSwB{0%,100%{transform:rotate(2.4deg)}50%{transform:rotate(-2.4deg)}}' +
      '@keyframes kdsJump{0%,100%{transform:translateY(0)}45%{transform:translateY(-22px)}}' +
      '@keyframes kdsArmU{0%,100%{transform:rotate(-16deg)}50%{transform:rotate(10deg)}}@keyframes kdsArmL{0%,100%{transform:rotate(8deg)}50%{transform:rotate(-14deg)}}' +
      '@keyframes kdsHem{0%,100%{transform:skewX(-3deg)}50%{transform:skewX(3deg)}}@keyframes kdsLan{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}' +
      '@keyframes kdsHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px)}}' +
      '@keyframes kdsBulb{0%,100%{opacity:.35}50%{opacity:.85}}' +
      '@keyframes kdsWave{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}' +
      '@keyframes kdsDash{to{stroke-dashoffset:-32}}' +
      'body.stage-on .comp-bubble{opacity:0;pointer-events:none;transition:opacity .3s}' +
      'body.stage-on .orb-txt,body.stage-on #orb-status-title,body.stage-on #orb-status-sub{opacity:0;transition:opacity .3s}' +
      'body.stage-on .act-disc,body.stage-on .act-eq{display:none}' +
      'body.stage-on .bd-plate,body.stage-on .bd-tools,body.stage-on .bd-body{opacity:0!important;pointer-events:none!important;transition:opacity .3s}' +   /* Bạn đồng hành: tên và hàng Tủ đồ, Cửa hàng, Đổi bạn ẩn khi diễn, khỏi che mặt và đè dòng "Chạm vào màn hình để dừng" */
      'body.stage-on .comp-avatar{z-index:4;translate:var(--stx,0px) var(--sty,0px);scale:2.25;background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.35);box-shadow:0 0 38px var(--stc,#fff);transition:translate .8s cubic-bezier(.2,.8,.2,1),scale .8s cubic-bezier(.2,.8,.2,1),box-shadow .6s}' +
      'body.stage-on .sync-orb{z-index:4;pointer-events:none;scale:calc(1.12 + var(--kick,0) * .06);box-shadow:0 0 calc(26px + var(--kick,0) * 46px) var(--stc,#fff)}' +
      'body.stage-on.stage-dj .comp-avatar{background:rgba(120,160,255,.1);box-shadow:0 0 30px var(--stc,#7DE8FF)}';
    if (window.KDStageOwn) st.textContent += KDStageOwn.css();
    document.head.appendChild(st);
  }

  /* ----- bố cảnh + đoàn bạn nhảy phía sau (DOM/SVG, nhảy theo nhịp bằng CSS) ----- */
  function mini(char, lvl, mode) {
    try { if (window.KDLook) return KDLook.draw(char, lvl, mode, {}); } catch (e) {}
    try { return window.kdMascot ? kdMascot(char, lvl, {}) : ''; } catch (e) { return ''; }
  }

  /* ----- Song ca của nhân vật tự tạo: hai vũ công thuần Việt (nữ: áo dài, nón quai thao, lụa; nam: áo dài gấm, khăn đóng, quạt) ----- */
  function dancerF(dj, gid) {
    var hem = dj ? 262 : 318, tr = dj ? '#ff3fd0' : '#f3c76b', c1 = dj ? '#1d1250' : '#d6283a', c2 = dj ? '#0b0724' : '#8a1426';
    var hat = dj
      ? '<g><path d="M-14 46 L24 6 L62 46 Q24 56 -14 46Z" fill="#0d2a4a" stroke="#19e3ff" stroke-width="2.4"/><path d="M-6 44 Q24 52 54 44" stroke="#19e3ff" stroke-width="2" fill="none"/><circle cx="24" cy="6" r="3" fill="#fff"/></g>'
      : '<g><ellipse cx="22" cy="40" rx="38" ry="9" fill="#ecdcb0" stroke="#7a5a2a" stroke-width="1.6"/><ellipse cx="22" cy="38" rx="30" ry="5" fill="#d8c48c"/><path d="M-8 44 q-3 22 -1 38 M52 44 q3 22 1 38" stroke="#d6283a" stroke-width="2.4" fill="none"/><circle cx="-9" cy="84" r="3.4" fill="#d6283a"/><circle cx="53" cy="84" r="3.4" fill="#d6283a"/></g>';
    return '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><g class="kds-fg">'
      + '<path d="M61 34C56 4 104 4 99 34L106 124C97 134 87 124 85 104L75 104C73 124 63 134 54 124Z" fill="#150c1f"/>'
      + '<path d="M70 194 L83 194 L85 348 L58 348Z" fill="#f4eee0"/><path d="M83 194 L97 194 L106 348 L83 348Z" fill="#e4dccb"/>'
      + '<ellipse cx="72" cy="349" rx="14" ry="4.5" fill="#1a0f22"/><ellipse cx="96" cy="349" rx="14" ry="4.5" fill="#1a0f22"/>'
      + '<g class="kds-hm"><path d="M68 150 L84 150 L82 ' + hem + ' L50 ' + hem + ' Q60 240 68 150Z" fill="url(#' + gid + ')"/><path d="M82 150 L94 150 Q104 240 114 ' + hem + ' L82 ' + hem + 'Z" fill="url(#' + gid + ')" opacity=".86"/>'
      + '<path d="M84 150 L82 ' + hem + '" stroke="' + tr + '" stroke-width="2.2"/><path d="M50 ' + hem + ' L114 ' + hem + '" stroke="' + tr + '" stroke-width="3" fill="none"/>'
      + (dj ? '' : '<g fill="' + tr + '" opacity=".9"><circle cx="62" cy="215" r="2.4"/><circle cx="58" cy="255" r="2.4"/><circle cx="55" cy="295" r="2.4"/><circle cx="104" cy="225" r="2.4"/><circle cx="108" cy="270" r="2.4"/></g>') + '</g>'
      + '<path d="M62 72 Q80 66 98 72 L101 102 Q96 130 93 152 L67 152 Q63 130 59 102Z" fill="url(#' + gid + ')"/>'
      + '<path d="M72 66 Q80 76 88 66" stroke="' + tr + '" stroke-width="3" fill="none"/><path d="M62 74 L84 150" stroke="' + tr + '" stroke-width="2" opacity=".9"/>'
      + '<rect x="74" y="54" width="12" height="16" rx="5" fill="#f1c9a6"/><ellipse cx="80" cy="38" rx="14" ry="17" fill="#f6d3b4"/>'
      + '<path d="M64 30C66 16 94 16 96 30C88 24 72 24 64 30Z" fill="#150c1f"/><path d="M76 14 q4 -6 8 0" stroke="#150c1f" stroke-width="3" fill="none"/>'
      + '<g class="kds-aB"><path d="M96 76 Q122 96 130 128 L122 132 Q112 106 92 90Z" fill="url(#' + gid + ')"/><circle cx="127" cy="133" r="6" fill="#f6d3b4"/><path d="M127 139 q8 14 2 30" stroke="#ff9cb6" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>'
      + '<g class="kds-aA"><path d="M64 76 L36 50 L28 58 L58 92Z" fill="url(#' + gid + ')"/><circle cx="31" cy="53" r="6" fill="#f6d3b4"/><g transform="translate(24 12)">' + hat + '</g></g></g>';
  }
  function dancerM(dj, gid) {
    var hem = dj ? 250 : 322, tr = dj ? '#19e3ff' : '#f3c76b', c1 = dj ? '#14123a' : '#2c4aa8', c2 = dj ? '#06041a' : '#141f5c', rb = dj ? '#ff3fd0' : '#d6283a';
    return '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><g class="kds-fg">'
      + '<path d="M64 196 L84 196 L86 348 L56 348Z" fill="#f2ede0"/><path d="M84 196 L104 196 L110 348 L84 348Z" fill="#e2dac8"/>'
      + '<ellipse cx="70" cy="349" rx="15" ry="5" fill="#120c1a"/><ellipse cx="99" cy="349" rx="15" ry="5" fill="#120c1a"/>'
      + '<g class="kds-hm"><path d="M60 148 L100 148 L108 ' + hem + ' L52 ' + hem + 'Z" fill="url(#' + gid + ')"/><path d="M80 148 L80 ' + hem + '" stroke="' + tr + '" stroke-width="2.2"/><path d="M52 ' + hem + ' L108 ' + hem + '" stroke="' + tr + '" stroke-width="3"/>'
      + '<g fill="none" stroke="' + tr + '" stroke-width="1.6" opacity=".85"><circle cx="66" cy="200" r="7"/><circle cx="94" cy="200" r="7"/><circle cx="66" cy="250" r="7"/><circle cx="94" cy="250" r="7"/>' + (dj ? '' : '<circle cx="64" cy="296" r="7"/><circle cx="96" cy="296" r="7"/>') + '</g></g>'
      + '<path d="M56 72 Q80 64 104 72 L106 150 L54 150Z" fill="url(#' + gid + ')"/><path d="M66 68 Q80 84 94 68" stroke="' + tr + '" stroke-width="3.4" fill="none"/><path d="M54 150 L106 150" stroke="' + tr + '" stroke-width="5"/><circle cx="80" cy="150" r="4" fill="#ffe08a"/>'
      + '<rect x="73" y="52" width="14" height="18" rx="5" fill="#e9bf98"/><ellipse cx="80" cy="38" rx="15" ry="18" fill="#f1c9a6"/>'
      + (dj ? '<path d="M62 30 C60 8 100 8 98 30 C90 22 70 22 62 30Z" fill="#0d0b1d" stroke="#19e3ff" stroke-width="2"/>' : '<path d="M60 32 Q58 4 80 2 Q102 4 100 32 Q80 22 60 32Z" fill="#171533"/><path d="M60 30 Q80 20 100 30" stroke="' + tr + '" stroke-width="3" fill="none"/>')
      + '<g class="kds-aA"><path d="M56 76 Q30 96 22 128 L30 132 Q40 106 62 90Z" fill="url(#' + gid + ')"/><circle cx="26" cy="133" r="6" fill="#f1c9a6"/><path d="M26 139 C0 170 -30 150 -50 190 S-70 240 -40 262" fill="none" stroke="' + rb + '" stroke-width="5" stroke-linecap="round"/></g>'
      + '<g class="kds-aB"><path d="M104 76 L132 54 L138 62 L110 92Z" fill="url(#' + gid + ')"/><circle cx="135" cy="58" r="6" fill="#f1c9a6"/>'
      + '<g transform="translate(135 56)"><path d="M0 0 L-34 -52 A62 62 0 0 1 34 -52Z" fill="' + (dj ? '#0d2a4a' : '#f3e2b8') + '" stroke="' + tr + '" stroke-width="2"/><path d="M0 0 L-17 -56 M0 0 L0 -62 M0 0 L17 -56" stroke="' + tr + '" stroke-width="1.4"/></g></g></g>';
  }
  function lanterns(W) {
    var xs = [W * .06, W * .2, W * .8, W * .94], h = '';
    xs.forEach(function (x, k) {
      var y = k % 2 ? 22 : 40;
      h += '<svg class="kds-lan" style="left:' + Math.round(x - 17) + 'px;top:0;height:' + (y + 84) + 'px" viewBox="0 0 34 ' + (y + 84) + '" aria-hidden="true"><line x1="17" y1="0" x2="17" y2="' + y + '" stroke="#c8963a" stroke-width="1.4"/>'
        + '<ellipse cx="17" cy="' + (y + 26) + '" rx="14" ry="19" fill="#d6283a" stroke="#f3c76b" stroke-width="1.8"/><path d="M8 ' + (y + 10) + ' Q17 ' + (y + 26) + ' 8 ' + (y + 42) + ' M26 ' + (y + 10) + ' Q17 ' + (y + 26) + ' 26 ' + (y + 42) + '" stroke="#f3c76b" stroke-width="1.2" fill="none"/>'
        + '<rect x="9" y="' + (y + 6) + '" width="16" height="4" fill="#f3c76b"/><rect x="9" y="' + (y + 42) + '" width="16" height="4" fill="#f3c76b"/><path d="M17 ' + (y + 46) + ' v18 M13 ' + (y + 46) + ' v13 M21 ' + (y + 46) + ' v13" stroke="#f3c76b" stroke-width="1.4"/></svg>';
    });
    return h;
  }
  function duoHtml(W, H, sing, lowfx) {
    var sc = Math.min(.74, (H * .36) / 380, W / 330), w = Math.round(250 * sc), hgt = Math.round(380 * sc), top = Math.round(H * .845 - 349 * sc - 20 * sc);
    function one(cls, x, svg) { return '<div class="kds-dc ' + cls + '" style="left:' + Math.round(x) + 'px;top:' + top + 'px;width:' + w + 'px;height:' + hgt + 'px"><svg viewBox="-60 -20 250 380" aria-hidden="true">' + svg + '</svg></div>'; }
    S2 = { fx: W / 2 - w * .5 + w * .06, mx: W / 2 + w * .5 - w * .06, top: top + 60 * sc };
    return '<div class="kds-duo">' + one('f', W / 2 - w + w * .12, dancerF(!sing, 'kdsGF')) + one('m', W / 2 - w * .12, dancerM(!sing, 'kdsGM')) + '</div>';
  }
  var S2 = null;
  function buildSet(el, o, pal, W, H) {
    var sing = o.mode !== 'dj', ch = o.char || 'pig', lowfx = low(), bt = (60 / (o.bpm || 120)), h = '', i;
    if (window.KDStageOwn && KDStageOwn.has(ch)) {   /* Baby Boo và Kairos có sân khấu riêng (kd_stage_own.js) */
      el.style.setProperty('--bt', bt.toFixed(3) + 's'); el.style.setProperty('--sbt', (((ch === 'pig' && sing) || ch === 'hero' ? 2 : 1) * bt).toFixed(3) + 's'); if (ch === 'hero') el.setAttribute('data-part', 'B');
      if (lowfx) el.classList.add('lowfx');
      var ow = document.createElement('div'); ow.innerHTML = KDStageOwn.build(ch, !sing); while (ow.firstChild) el.insertBefore(ow.firstChild, el.firstChild); return;
    }
    el.style.setProperty('--bt', bt.toFixed(3) + 's'); el.style.setProperty('--fl', rgba(pal[0], .32)); el.style.setProperty('--cu', rgba(pal[0], .55)); el.style.setProperty('--bc', pal[1]);
    if (lowfx) el.classList.add('lowfx');
    h += '<div class="kds-set"><div class="kds-floor"></div>';
    if (sing) { h += '<i class="kds-curt l"></i><i class="kds-curt r"></i><div class="kds-bulbs">'; for (i = 0; i < 9; i++) h += '<i style="animation-delay:' + (i % 3 * bt * .5).toFixed(2) + 's"></i>'; h += '</div>'; }
    else h += '<i class="kds-spk l"></i><i class="kds-spk r"></i>';
    h += '</div><div class="kds-troupe">';
    var cy = H * .6, lvl = sing ? 3 : 4, m = mode => mini(ch, lvl, mode), svg = m(sing ? 'sing' : 'dj');
    function one(x, y, sz, d, flip, ghost) {
      return '<i class="kds-sh" style="left:' + (x + sz * .1) + 'px;top:' + (y + sz * .92) + 'px;width:' + (sz * .8) + 'px"></i><div class="kds-m' + (flip ? ' fl' : '') + (ghost ? ' gh' : '') + '" style="--x:' + x + 'px;--y:' + y + 'px;--s:' + sz + 'px;--d:-' + d.toFixed(2) + 's">' + svg + '</div>';
    }
    if (ch === 'dragon_gold') {
      var P = 'M-10 120C40 50 90 50 130 96S210 140 250 90S320 40 370 70';
      h += '<svg class="kds-dr" style="top:' + Math.round(H * .58) + 'px" viewBox="0 0 360 190" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="kdsdg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".5" stop-color="#ffb21f"/><stop offset="1" stop-color="#c46a0c"/></linearGradient></defs>' +
        '<path d="' + P + '" fill="none" stroke="#7a2a00" stroke-opacity=".5" stroke-width="40" stroke-linecap="round" transform="translate(0,8)"/><path d="' + P + '" fill="none" stroke="url(#kdsdg)" stroke-width="34" stroke-linecap="round"/>' +
        '<path class="sc" d="' + P + '" fill="none" stroke="#b9560a" stroke-width="30" stroke-linecap="round" stroke-dasharray="3 13" stroke-opacity=".75"/><path d="' + P + '" fill="none" stroke="#ff4a3a" stroke-width="5" stroke-linecap="round" transform="translate(0,-12)" stroke-dasharray="1 9"/></svg>';
      h += one(W - 108, H * .58 - 50, 96, 0, false, false);
      for (i = 0; i < 6; i++) h += '<i class="kds-ln" style="left:' + (18 + i * (W - 56) / 5) + 'px;animation-delay:-' + (i * .31).toFixed(2) + 's"></i>';
      if (!sing) h += '';
    } else if (ch === 'hero') {
      h += duoHtml(W, H, sing, lowfx); if (sing) h += lanterns(W);
    } else {
      var n = lowfx ? 3 : 6, k;
      for (k = 0; k < n; k++) h += one(10 + k * ((W - 80) / Math.max(1, n - 1)), H * .55 + (k % 2 ? 0 : 10), 48, k * .21, k % 2 === 1, false);   /* hàng sau nhỏ, đứng sau nhân vật chính */
      var fx = sing ? (lowfx ? [14, W - 84] : [14, 100, W - 170, W - 84]) : (lowfx ? [W / 2 - 35] : [64, W / 2 - 35, W - 134]);   /* DJ: ba bạn đứng giữa hai loa */
      for (k = 0; k < fx.length; k++) h += one(fx[k], H * .655 - (k % 2 ? 6 : 0), 74, k * .17 + .1, k % 2 === 0, false);   /* hàng trước nhảy cao, dưới chân nhân vật chính */
    }
    h += '</div>';
    var wrap = document.createElement('div'); wrap.innerHTML = h;
    while (wrap.firstChild) el.insertBefore(wrap.firstChild, el.firstChild);
  }

  function start(o) {
    stop(true); css();
    var shell = document.querySelector('.app-shell') || document.body, av = document.getElementById('comp-avatar'), orb = document.getElementById('sync-orb-btn');
    if (!av) return;
    var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var el = document.createElement('div'); el.id = 'kd-stage'; el.className = (o.mode === 'dj' ? 'dj' : 'sing') + ((window.KDClock && KDClock.isNight(new Date())) ? ' nt' : '');
    var cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); el.appendChild(cv);
    var hint = document.createElement('div'); hint.className = 'kds-hint'; hint.textContent = 'Chạm vào màn hình để dừng'; el.appendChild(hint);
    shell.appendChild(el);
    var pal = PAL[o.char] || PAL.pig; if (o.char === 'hero') { try { var hc = KD_HERO_COLORS[kdHero().color][1]; pal = [hc, '#FFE9A8', '#8EE3D6']; } catch (e) {} } var  r = av.getBoundingClientRect();
    try { buildSet(el, o, pal, W, H); } catch (e) {}
    av.style.setProperty('--stx', Math.round(W / 2 - (r.left + r.width / 2)) + 'px');
    av.style.setProperty('--sty', Math.round(H * .3 - (r.top + r.height / 2)) + 'px');   /* mặt nhân vật nằm giữa vòng tròn equalizer */
    document.body.style.setProperty('--stc', pal[0]);
    document.body.classList.add('stage-on', o.mode === 'dj' ? 'stage-dj' : 'stage-sing'); var own = !!(window.KDStageOwn && KDStageOwn.has(o.char)); if (own) document.body.classList.add('stage-own');
    requestAnimationFrame(function () { el.classList.add('on'); });
    S = { el: el, cv: cv, g: cv.getContext('2d'), W: W, H: H, dpr: dpr, mode: o.mode === 'dj' ? 'dj' : 'sing', char: o.char, pal: pal, kind: KIND[o.char] || 'dust',
      own: own, bpm: o.bpm || 120, t0: performance.now(), last: 0, beat: -1, kick: 0, bloom: 0, parts: [], rings: [], low: low(), av: av, orb: orb, orbR: null, orbAt: 0 };
    el.addEventListener('click', function () { if (window.KDActions) KDActions.stop('user'); });
    S.raf = requestAnimationFrame(frame);
  }

  function stop(quick) {
    if (!S) return;
    var s = S; S = null; cancelAnimationFrame(s.raf);
    document.body.classList.remove('stage-on', 'stage-sing', 'stage-dj', 'stage-own');
    document.body.style.removeProperty('--stc');
    if (s.orb) { s.orb.style.removeProperty('--kick'); }
    s.av.style.removeProperty('--stx'); s.av.style.removeProperty('--sty');
    s.el.classList.remove('on');
    setTimeout(function () { if (s.el.parentNode) s.el.parentNode.removeChild(s.el); }, quick ? 0 : 650);
  }

  function spawn(s, n, en) {
    var W = s.W, H = s.H, p = s.pal, k = s.kind, i, c;
    for (i = 0; i < n; i++) {
      c = p[Math.floor(Math.random() * p.length)];
      var o = { k: k, c: c, x: rnd(0, W), y: rnd(-20, H * .2), vx: rnd(-.3, .3), vy: rnd(.6, 1.6), r: rnd(2, 5), a: 1, life: 0, max: rnd(2.2, 4.2), rot: rnd(0, 6.28), vr: rnd(-.08, .08) };
      if (k === 'ember') { o.y = rnd(H * .55, H); o.vy = -rnd(.8, 2.2); o.vx = rnd(-.4, .4); o.r = rnd(1.5, 3.5); }
      else if (k === 'void') { o.k = 'qdust'; o.x = rnd(0, W); o.y = rnd(0, H); o.vy = -rnd(.05, .35); o.vx = rnd(-.15, .15); o.r = rnd(1.2, 3.2); o.max = rnd(2.2, 5); }
      else if (k === 'dust') { o.y = rnd(0, H); o.vy = -rnd(.1, .5); o.vx = rnd(-.2, .2); o.r = rnd(2, 6); o.max = rnd(3, 6); }
      else if (k === 'bar') { o.x = rnd(-20, W); o.y = rnd(H * .1, H * .9); o.vx = rnd(5, 10); o.vy = 0; o.r = rnd(14, 34); o.max = 1.6; }
      else if (k === 'meteor') { o.x = rnd(W * .3, W * 1.1); o.y = rnd(-30, H * .3); o.vx = -rnd(5, 9); o.vy = rnd(3, 6); o.r = rnd(18, 36); o.max = 1.5; if (Math.random() < .6) { o.k = 'star'; o.vx = rnd(-.2, .2); o.vy = rnd(.4, 1); o.r = rnd(2, 5); o.max = rnd(2, 3.5); } }
      else if (k === 'laser') { o.k = Math.random() < .6 ? 'laser' : 'sq'; o.x = rnd(0, W); o.y = rnd(0, H); o.vx = 0; o.vy = 0; o.r = o.k === 'sq' ? rnd(4, 12) : rnd(40, 120); o.max = .5; }
      else if (k === 'glitch') { o.k = 'sq'; o.x = rnd(0, W); o.y = rnd(0, H * .9); o.vx = 0; o.vy = 0; o.r = rnd(6, 22); o.max = .35; }
      else if (k === 'petal') { o.vy = rnd(.5, 1.2); o.vx = rnd(-.5, .5); o.r = rnd(5, 9); o.max = rnd(4, 7); }
      else if (k === 'confetti') { o.k = Math.random() < .25 ? 'heart' : 'confetti'; o.r = rnd(3, 7); o.vy = rnd(1, 2.4); }
      if (s.mode === 'sing' && Math.random() < .35) { o.k = 'star'; o.vy *= .6; }
      s.parts.push(o);
    }
  }

  function star(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); }
  function heart(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r * .8); g.bezierCurveTo(x - r * 1.6, y - r * .2, x - r * .7, y - r * 1.3, x, y - r * .4); g.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.6, y - r * .2, x, y + r * .8); g.fill(); }

  function cone(g, x0, y0, x1, y1, w0, w1, col, a) {   // chùm đèn rọi
    var gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
    var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    g.fillStyle = gr; g.beginPath();
    g.moveTo(x0 + nx * w0, y0 + ny * w0); g.lineTo(x0 - nx * w0, y0 - ny * w0); g.lineTo(x1 - nx * w1, y1 - ny * w1); g.lineTo(x1 + nx * w1, y1 + ny * w1); g.closePath(); g.fill();
  }

  function frame(now) {
    var s = S; if (!s) return;
    s.raf = requestAnimationFrame(frame);
    if (now - s.last < 33) return;            // giới hạn khoảng 30 khung hình mỗi giây để tiết kiệm pin
    var dt = Math.min(.1, (now - (s.last || now)) / 1000); s.last = now;
    var g = s.g, W = s.W, H = s.H, el = (now - s.t0) / 1000, bp = 60 / s.bpm, ph = (el % bp) / bp, bi = Math.floor(el / bp);
    var sing = s.mode === 'sing', lowfx = s.low, c0 = s.pal[0], c1 = s.pal[1], c2 = s.pal[2];
    if (bi !== s.beat) { s.beat = bi; s.rings.push({ t: 0 }); if (s.rings.length > 3) s.rings.shift(); if (!lowfx && bi % 16 === 0 && bi > 0) s.bloom = 1;
      if (s.kind === 'ember' && bi % 4 === 0 && !lowfx) s.rings.push({ t: 0, big: 1 });
      if (s.kind === 'void' && (bi % 2 === 0 || bi % 8 === 0)) { s.bolts = s.bolts || []; var nb = lowfx ? 1 : (bi % 8 === 0 ? 3 : 1); for (var bk = 0; bk < nb; bk++) { var bx0 = rnd(W * .1, W * .9), pts = [[bx0, -10]], by0 = -10, bxx = bx0, tgt = rnd(H * .4, H * .78); while (by0 < tgt) { by0 += rnd(22, 46); bxx += rnd(-26, 26); pts.push([bxx, by0]); } s.bolts.push({ pts: pts, t: 0, c: bk % 2 ? '#D9B8FF' : '#9B5CFF' }); } if (s.bolts.length > 6) s.bolts.splice(0, s.bolts.length - 6); }
      spawn(s, (lowfx ? 2 : (sing ? 7 : 5)), 1); }
    if (s.char === 'hero') { var pt = ['F', 'M', 'B', 'B'][Math.floor(bi / 8) % 4]; if (pt !== s.part) { s.part = pt; s.el.setAttribute('data-part', pt); } }
    if (s.own) {   /* bản DJ: đếm ngược 3-2-1 rồi drop, lặp mỗi 64 nhịp (chưa khớp từng đoạn của bài) */
      var cy = bi % 64, pz = 'calm', cdt = ''; if (sing && s.char === 'hero' && cy >= 40 && cy < 52) pz = 'drop'; if (!sing) { if (cy >= 28 && cy < 34) { pz = 'cd'; cdt = cy < 30 ? '3' : cy < 32 ? '2' : '1'; } else if (cy >= 34 && cy < 50) pz = 'drop'; }
      if (pz !== s.pz) { s.pz = pz; s.el.setAttribute('data-ph', pz); }
      if (cdt !== s.cdt) { s.cdt = cdt; var cde = s.el.querySelector('.cd'); if (cde) { cde.textContent = cdt; cde.classList.toggle('on', !!cdt); } }
    }
    s.kick = Math.pow(1 - ph, 3) * (lowfx ? .45 : 1);
    s.bloom = Math.max(0, s.bloom - dt * 1.1);
    var en = .72 + .28 * Math.sin(el / (bp * 8) * 3.14159);     // cường độ lên xuống theo từng 8 nhịp
    if (s.orb) s.orb.style.setProperty('--kick', (s.kick * en).toFixed(3));
    g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    // vị trí quả cầu (đo lại thưa để nhẹ máy)
    if (!s.orbR || now - s.orbAt > 400) { if (s.orb) { var rr = s.orb.getBoundingClientRect(); s.orbR = { x: rr.left + rr.width / 2, y: rr.top + rr.height / 2, r: rr.width / 2 }; } else s.orbR = { x: W / 2, y: H * .3, r: 92 }; s.orbAt = now; }
    var ox = s.orbR.x, oy = s.orbR.y, or = s.orbR.r, ax = W / 2, ay = H * .3, fy = H * .66;
    var own = s.own;
    if (!own) {
    // đèn rọi
    var sw = Math.sin(el * (sing ? .5 : 1.1));
    if (sing) { cone(g, W * .2, -10, ax - 60 + sw * 40, ay + 80, 14, 70, c1, .22); cone(g, W * .8, -10, ax + 60 - sw * 40, ay + 80, 14, 70, c0, .22); cone(g, W * .5, -10, ax, ay + 100, 20, 90, '#FFFFFF', .16 + .05 * s.kick); }
    else { cone(g, W * .12, -10, ax + sw * 120, ay + 120, 6, 26, c1, .26); cone(g, W * .88, -10, ax - sw * 120, ay + 120, 6, 26, c0, .26); if (!lowfx) cone(g, W * .5, -10, ax + Math.sin(el * 1.7) * 160, H, 4, 18, c2, .18); }
    if (s.char === 'hero' && S2) {
      var fy2 = S2.top, ccol = sing ? '#FFE9A8' : '#7DE8FF', ccol2 = sing ? '#FFD1A0' : '#FF3FD0';
      if (s.part !== 'M') cone(g, W * .22, -10, S2.fx, fy2 + 80, 10, 54, ccol2, .24);
      if (s.part !== 'F') cone(g, W * .78, -10, S2.mx, fy2 + 80, 10, 54, ccol, .24);
    }
    // ánh sàn dưới nhân vật
    var fl = g.createRadialGradient(ax, fy, 6, ax, fy, 150); fl.addColorStop(0, rgba(c0, (sing ? .45 : .35) + .2 * s.kick)); fl.addColorStop(1, rgba(c0, 0));
    g.fillStyle = fl; g.beginPath(); g.ellipse(ax, fy, 150, 36, 0, 0, 6.2832); g.fill();
    // vòng equalizer quanh quả cầu
    var N = lowfx ? 28 : 56, i;
    for (i = 0; i < N; i++) {
      var a = i / N * 6.2832 - 1.5708, lowband = 1 - Math.abs(i / N - .5) * 1.4;
      var h = (6 + (Math.sin(el * 7 + i * 1.7) * .5 + .5) * 18 * (.5 + s.kick * .9) * en + lowband * 10 * s.kick) * (sing ? 1 : 1.15);
      g.strokeStyle = rgba(i % 2 ? c0 : c1, sing ? .8 : .9); g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(ox + Math.cos(a) * (or + 8), oy + Math.sin(a) * (or + 8)); g.lineTo(ox + Math.cos(a) * (or + 8 + h), oy + Math.sin(a) * (or + 8 + h)); g.stroke();
    }
    // vòng sóng lan theo nhịp
    for (i = s.rings.length - 1; i >= 0; i--) {
      var rg = s.rings[i]; rg.t += dt;
      var rad = rg.big ? ay * .0 + rg.t * 380 : or + 10 + rg.t * 160, al = Math.max(0, (rg.big ? .5 : .35) - rg.t * (rg.big ? .6 : .55));
      if (al <= 0) { s.rings.splice(i, 1); continue; }
      g.strokeStyle = rgba(c1, al); g.lineWidth = rg.big ? 5 : 2.5; g.beginPath(); g.arc(rg.big ? ax : ox, rg.big ? ay : oy, rad, 0, 6.2832); g.stroke();
    }
    }
    // sét tím Hư Không (Hắc Long Thần): vệt sét chớp theo nhịp rồi tắt nhanh
    if (s.bolts && s.bolts.length) {
      for (i = s.bolts.length - 1; i >= 0; i--) {
        var bl = s.bolts[i]; bl.t += dt; var ba = 1 - bl.t / .38; if (ba <= 0) { s.bolts.splice(i, 1); continue; }
        var fl2 = Math.random() < .35 ? 1 : .6;
        g.lineJoin = 'round'; g.lineCap = 'round';
        g.strokeStyle = rgba(bl.c, ba * .28 * fl2); g.lineWidth = 12; g.beginPath(); bl.pts.forEach(function (q, qi) { qi ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke();
        g.strokeStyle = rgba('#FFFFFF', ba * .9 * fl2); g.lineWidth = 2.2; g.beginPath(); bl.pts.forEach(function (q, qi) { qi ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke();
      }
    }
    // hạt theo chủ đề của từng bạn
    var P = s.parts;
    for (i = P.length - 1; i >= 0; i--) {
      var p = P[i]; p.life += dt;
      if (p.life > p.max || P.length > (lowfx ? 24 : 90)) { P.splice(i, 1); continue; }
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      var f = 1 - p.life / p.max; g.fillStyle = rgba(p.c, Math.min(1, f * 1.4) * (sing ? .95 : .8)); g.strokeStyle = g.fillStyle;
      if (p.k === 'qdust') { star(g, p.x, p.y, p.r * (1 + .6 * Math.sin(p.life * 8 + p.x)) + .8); g.beginPath(); g.arc(p.x, p.y + p.r * 3, p.r * .5, 0, 6.2832); g.fill(); }
      else if (p.k === 'star') star(g, p.x, p.y, p.r * (1 + .5 * Math.sin(p.life * 9)) + 1);
      else if (p.k === 'heart') heart(g, p.x, p.y, p.r);
      else if (p.k === 'confetti') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); g.restore(); }
      else if (p.k === 'bar') { g.lineWidth = 3; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.r, p.y); g.stroke(); }
      else if (p.k === 'meteor') { g.lineWidth = 2.5; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 4, p.y - p.vy * 4); g.stroke(); }
      else if (p.k === 'laser') { g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + p.r, p.y + p.r * (p.rot > 3 ? 1 : -1)); g.stroke(); }
      else if (p.k === 'sq') g.fillRect(p.x, p.y, p.r, p.r * .6);
      else if (p.k === 'petal') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.beginPath(); g.ellipse(0, 0, p.r, p.r * .5, 0, 0, 6.2832); g.fill(); g.restore(); }
      else { g.beginPath(); g.arc(p.x, p.y, p.r * (p.k === 'ember' ? 1 : .8), 0, 6.2832); g.fill(); }
    }
    // đáy sân khấu: khán giả cầm gậy phát sáng (hát) hoặc bàn DJ (DJ)
    if (own) { /* sân khấu riêng tự vẽ phần đáy */ } else if (sing) {
      var cols = 11;
      for (i = 0; i < cols; i++) {
        var bx = (i + .5) / cols * W, sway = Math.sin(el * 2.2 + i * .9) * 10 * (.6 + s.kick), by = H - 22 - (i % 3) * 10;
        g.strokeStyle = rgba(i % 2 ? c0 : c1, .9); g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + sway, by - 38); g.stroke();
        var gl = g.createRadialGradient(bx + sway, by - 38, 1, bx + sway, by - 38, 22); gl.addColorStop(0, rgba(i % 2 ? c0 : c1, .55)); gl.addColorStop(1, rgba(c0, 0)); g.fillStyle = gl; g.fillRect(bx + sway - 22, by - 60, 44, 44);
      }
    } else {
      var dy0 = H - 150;
      g.strokeStyle = rgba(c0, .55); g.lineWidth = 2; g.strokeRect(W * .08, dy0 + 40, W * .84, 66);
      var k;
      for (k = 0; k < 2; k++) {
        var cx = W * (k ? .72 : .28), cy = dy0 + 72, rotd = el * (k ? -3.2 : 3.2);
        g.strokeStyle = rgba(c1, .7); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 30, 0, 6.2832); g.stroke();
        g.beginPath(); g.arc(cx, cy, 10, 0, 6.2832); g.stroke();
        g.beginPath(); g.moveTo(cx + Math.cos(rotd) * 12, cy + Math.sin(rotd) * 12); g.lineTo(cx + Math.cos(rotd) * 30, cy + Math.sin(rotd) * 30); g.stroke();
      }
      for (k = 0; k < 9; k++) { var hh = 6 + (Math.sin(el * 6 + k * 1.3) * .5 + .5) * 26 * (.4 + s.kick); g.fillStyle = rgba(k % 2 ? c0 : c1, .85); g.fillRect(W * .43 + k * 7, dy0 + 100 - hh, 4, hh); }
      // khói nhẹ
      var sm = g.createLinearGradient(0, H - 120, 0, H); sm.addColorStop(0, rgba(c2, 0)); sm.addColorStop(1, rgba(c2, .16)); g.fillStyle = sm; g.fillRect(0, H - 120, W, 120);
    }
    // bloom một lần ở đoạn cao trào (mượt, không chớp)
    if (s.bloom > 0 && !own) { var bl = g.createRadialGradient(ox, oy, 4, ox, oy, Math.max(W, H) * .7); bl.addColorStop(0, rgba('#FFFFFF', .22 * s.bloom)); bl.addColorStop(1, rgba(c0, 0)); g.fillStyle = bl; g.fillRect(0, 0, W, H); }
    g.globalCompositeOperation = 'source-over';
  }

  window.KDStage = { start: start, stop: stop, active: function () { return !!S; } };
})();
