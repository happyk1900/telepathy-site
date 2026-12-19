/* ===== kd_orb3d.js: Quả cầu Check-in 3D hologram (kính mờ, lưới mạch kỹ thuật số, vòng quỹ đạo, hạt sáng) =====
   Chỉ đổi diện mạo của quả cầu mặc định (kdo-scale0) khi chưa mua skin riêng và chưa vào dạng thần. Không đụng tới logic. */
(function () {
  'use strict';
  if (window.__kdOrb3d) return; window.__kdOrb3d = 1;
  var S = 'html:not([data-god]) .orb-wrapper .sync-orb.kdo-scale0', GRID = "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><g fill='none' stroke='%23c8fff6' stroke-opacity='.4' stroke-width='.8'><path d='M8 66Q100 92 192 66'/><path d='M3 100Q100 126 197 100'/><path d='M8 134Q100 160 192 134'/><path d='M30 38Q100 56 170 38'/><path d='M30 162Q100 180 170 162'/></g><g fill='none' stroke='%23ffe6a0' stroke-opacity='.22' stroke-width='1.3' stroke-linejoin='round'><path d='M58 26V50H78V68'/><path d='M142 34V58H124V76'/><path d='M34 118H56V142H80'/><path d='M168 124V150H144'/><path d='M96 150V170H116'/><path d='M44 80H62'/></g><g fill='%23eafffb' fill-opacity='.35'><circle cx='78' cy='68' r='2'/><circle cx='124' cy='76' r='2'/><circle cx='80' cy='142' r='2'/><circle cx='144' cy='150' r='2'/><circle cx='116' cy='170' r='2'/><circle cx='62' cy='80' r='1.6'/><circle cx='58' cy='26' r='1.6'/><circle cx='142' cy='34' r='1.6'/></g></svg>\")";
  var SPIN = "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><g fill='none' stroke='%23c8fff6' stroke-opacity='.4' stroke-width='.8'><ellipse cx='100' cy='100' rx='40' ry='95'><animate attributeName='rx' dur='40s' repeatCount='indefinite' values='0.0;36.4;67.2;87.8;95.0;87.8;67.2;36.4;0.0;36.4;67.2;87.8;95.0;87.8;67.2;36.4;0.0'/></ellipse><ellipse cx='100' cy='100' rx='40' ry='95'><animate attributeName='rx' dur='40s' repeatCount='indefinite' values='47.5;75.4;91.8;94.2;82.3;57.8;24.6;12.4;47.5;75.4;91.8;94.2;82.3;57.8;24.6;12.4;47.5'/></ellipse><ellipse cx='100' cy='100' rx='40' ry='95'><animate attributeName='rx' dur='40s' repeatCount='indefinite' values='82.3;94.2;91.8;75.4;47.5;12.4;24.6;57.8;82.3;94.2;91.8;75.4;47.5;12.4;24.6;57.8;82.3'/></ellipse><ellipse cx='100' cy='100' rx='40' ry='95'><animate attributeName='rx' dur='40s' repeatCount='indefinite' values='95.0;87.8;67.2;36.4;0.0;36.4;67.2;87.8;95.0;87.8;67.2;36.4;0.0;36.4;67.2;87.8;95.0'/></ellipse><ellipse cx='100' cy='100' rx='40' ry='95'><animate attributeName='rx' dur='40s' repeatCount='indefinite' values='82.3;57.8;24.6;12.4;47.5;75.4;91.8;94.2;82.3;57.8;24.6;12.4;47.5;75.4;91.8;94.2;82.3'/></ellipse><ellipse cx='100' cy='100' rx='40' ry='95'><animate attributeName='rx' dur='40s' repeatCount='indefinite' values='47.5;12.4;24.6;57.8;82.3;94.2;91.8;75.4;47.5;12.4;24.6;57.8;82.3;94.2;91.8;75.4;47.5'/></ellipse></g></svg>\")";
  var css = '' +
    S + '{position:relative;border:1.5px solid rgba(160,255,238,.75)!important;background:radial-gradient(circle at 30% 24%,rgba(255,255,255,.5) 0,rgba(255,255,255,0) 22%),' + GRID + ' center/100% 100% no-repeat,radial-gradient(circle at 30% 30%,rgba(0,242,254,.3) 0%,rgba(26,188,156,.55) 48%,rgba(10,34,64,.92) 100%)!important;' +
      'box-shadow:0 0 30px rgba(0,230,200,.55),0 0 64px rgba(255,190,90,.3),inset 0 0 26px rgba(130,255,232,.35),inset -14px -18px 30px rgba(4,20,52,.55)!important;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}' +
    /* tắt vảy 2D cũ */
        S + ':not(.urgent)::before,' + S + ':not(.urgent)::after{content:none!important;display:none!important}' +
    S + '::before{background:none!important;animation:none!important;clip-path:none!important}' +
    S + ':not(.urgent)::before{content:""!important;display:block!important;position:absolute;inset:0;border-radius:50%;pointer-events:none;z-index:1;background:' + SPIN + ' center/100% 100% no-repeat!important}' +
    '@media(prefers-reduced-motion:reduce){' + S + '::before{display:none!important}}' +
    S + ' .orb-txt{position:relative;z-index:3}' +
    /* chữ rõ nét */
    S + ' .orb-title{color:#fff!important;font-weight:800!important;text-shadow:0 1px 2px rgba(0,24,40,.95),0 0 12px rgba(0,40,64,.75)!important}' +
    S + ' .orb-sub{color:#ffeab0!important;font-weight:700!important;text-shadow:0 1px 2px rgba(0,24,40,.95),0 0 10px rgba(0,40,64,.75)!important}' +
    /* nút Mục tiêu */
    S + ' .orb-goal{position:relative;z-index:3;border:1.2px solid rgba(180,255,244,.95)!important;background:linear-gradient(180deg,rgba(150,255,236,.7),rgba(30,190,178,.55))!important;color:#04323a!important;font-weight:800!important;box-shadow:0 0 10px rgba(80,255,220,.6),inset 0 1px 0 rgba(255,255,255,.7)!important}' +
    /* hạt sáng và sao lấp lánh */
    '.orb-fx{position:absolute;left:50%;top:50%;width:260px;height:260px;margin:-130px 0 0 -130px;pointer-events:none;display:none;z-index:2}' +
    'html:not([data-god]) .orb-wrapper:has(.sync-orb.kdo-scale0) .orb-fx{display:block}' +
    '.orb-fx i{position:absolute;width:var(--z,4px);height:var(--z,4px);border-radius:50%;background:radial-gradient(circle,#fff 0,var(--c,#ffe9a8) 45%,transparent 72%);box-shadow:0 0 8px var(--c,#ffe9a8);animation:kdo3Tw var(--d,3s) ease-in-out var(--l,0s) infinite}' +
    '.orb-fx i.st{border-radius:0;background:var(--c,#fff);box-shadow:none;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);filter:drop-shadow(0 0 4px var(--c,#fff))}' +
    '@keyframes kdo3Tw{0%,100%{opacity:.15;transform:translateY(0) scale(.7)}50%{opacity:1;transform:translateY(-6px) scale(1.15)}}' +
    '@media(prefers-reduced-motion:reduce){.orb-fx i,html .sync-orb.kdo-scale0::before,html .sync-orb.kdo-scale0::after{animation:none!important}}' +
    /* nhãn thiết bị: thẻ kính mờ */
    '.sat small{background:rgba(255,255,255,.2)!important;border:1px solid rgba(255,255,255,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff!important;text-shadow:0 1px 3px rgba(30,16,70,.7)!important;box-shadow:0 3px 10px rgba(30,16,70,.28),inset 0 1px 0 rgba(255,255,255,.5)!important}' +
    /* dấu (!) đỏ 3D phồng tròn */
    '.sat .sat-dot{border:0!important;background:radial-gradient(circle at 34% 26%,#ffb0a0 0,#ff4a4a 36%,#d4091f 78%,#9d0013 100%)!important;color:#fff!important;text-shadow:0 1px 2px rgba(110,0,0,.7);box-shadow:0 0 12px rgba(255,60,60,.8),0 4px 8px rgba(110,0,0,.5),inset 0 -4px 6px rgba(120,0,10,.5),inset 0 2px 4px rgba(255,255,255,.6)!important}' +
    /* hộp thoại bạn đồng hành: kính mờ bo 20px, viền sáng mảnh */
    '#fd,.comp-bubble{border-radius:20px!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.75)!important}' +
    '#fd{background:rgba(244,243,250,.9)!important;box-shadow:0 14px 36px rgba(30,16,70,.32),inset 0 1px 0 rgba(255,255,255,.8)!important}' +
    '.comp-avatar{box-shadow:0 0 14px rgba(120,255,220,.6),0 6px 14px rgba(30,16,70,.28)!important}' +
    /* huy hiệu đỏ 3D */
    '.orb-notify-badge{border:0!important;background:radial-gradient(circle at 34% 26%,#ffb0a0 0,#ff4a4a 36%,#d4091f 78%,#9d0013 100%)!important;color:#fff!important;font-weight:800!important;text-shadow:0 1px 2px rgba(110,0,0,.7);box-shadow:0 0 16px rgba(255,60,60,.85),0 6px 12px rgba(110,0,0,.5),inset 0 -5px 7px rgba(120,0,10,.5),inset 0 3px 5px rgba(255,255,255,.6)!important}' +
    /* viên ngọc vàng 3D (nút Hiểu bạn) */
    '.kdp-core{background:radial-gradient(circle at 32% 26%,#fffbe0 0,#ffe27a 28%,#f4b323 64%,#c97a05 100%)!important;box-shadow:inset 0 -4px 6px rgba(150,80,0,.55),inset 0 3px 4px rgba(255,255,255,.85),0 0 14px rgba(255,200,60,.9),0 5px 9px rgba(0,0,0,.35)!important;text-shadow:0 1px 0 rgba(255,255,255,.7)}';
  var st = document.createElement('style'); st.id = 'kd-orb3d'; st.textContent = css; document.head.appendChild(st);
  function fx() {
    var w = document.querySelector('.orb-wrapper'); if (!w || w.querySelector('.orb-fx')) return;
    var P = [[12, 30, 4, '#ffe9a8', 2.6, 0, 0], [86, 22, 5, '#7ff4ff', 3.2, .6, 1], [92, 62, 3, '#fff', 2.4, 1.2, 0], [6, 66, 3.5, '#ffd36a', 3.6, .3, 0], [24, 88, 4, '#7ff4ff', 2.8, .9, 0],
      [74, 90, 3, '#fff', 3.4, 1.5, 0], [48, 4, 3, '#ffe9a8', 2.9, .4, 0], [20, 12, 9, '#fff', 3.8, .2, 1], [80, 76, 8, '#ffe9a8', 4.2, 1.1, 1], [60, 96, 6, '#7ff4ff', 3.1, .7, 1], [98, 40, 6, '#ffd36a', 3.9, 1.8, 1]];
    var h = '<div class="orb-fx" aria-hidden="true">'; P.forEach(function (p) { h += '<i' + (p[6] ? ' class="st"' : '') + ' style="left:' + p[0] + '%;top:' + p[1] + '%;--z:' + p[2] + 'px;--c:' + p[3] + ';--d:' + p[4] + 's;--l:' + p[5] + 's"></i>'; }); h += '</div>';
    w.insertAdjacentHTML('beforeend', h);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fx); else fx();
  setTimeout(fx, 1500);
})();
