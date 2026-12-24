/* ===== kd_card_view.js: xem thẻ sưu tập (mặt trước + mặt sau) =====
   Mặt trước: CHỈ có ảnh nhân vật (đặt ở assets/cards/front/<char_id>.webp — có là tự lên, chưa có thì hiện tạm icon + "đang chờ thiết kế riêng").
   Mặt sau: logo K-DRIVE + Số phát hành + Mã tài khoản + mã QR xác thực + Mã rada + Số thành viên + chân trang công ty.
   Dữ liệu lấy thật từ KDCards (máy chủ) + KD_MASCOTS (tên/ảnh trong game, dùng tạm khi chưa có ảnh thật). */
(function () {
  'use strict';
  if (window.KDCardView) return;

  var VERIFY_BASE = 'https://telepathy.id.vn/xac-thuc-the.html?ma=';

  var CSS = '' +
    '#kcv{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(6,4,20,.86);font-family:"Be Vietnam Pro",system-ui,sans-serif;-webkit-tap-highlight-color:transparent}' +
    '#kcv.on{display:flex}' +
    '#kcv .kcv-x{position:absolute;left:14px;top:max(14px,env(safe-area-inset-top,0px));z-index:3;border:0;border-radius:999px;background:rgba(255,255,255,.14);color:#fff;font:700 13px/1 "Be Vietnam Pro",system-ui,sans-serif;padding:10px 16px;cursor:pointer}' +
    '#kcv .kcv-hint{position:absolute;left:0;right:0;bottom:max(16px,env(safe-area-inset-bottom,0px));text-align:center;color:rgba(255,255,255,.55);font:700 11.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif}' +
    '#kcv .kcv-stage{position:relative;width:min(86vw,340px);perspective:1400px}' +
    '#kcv .kcv-flip{position:relative;width:100%;aspect-ratio:320/466;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.4,.2,.2,1);cursor:pointer}' +
    '#kcv .kcv-flip.flipped{transform:rotateY(180deg)}' +
    '#kcv .kcv-face{position:absolute;inset:0;border-radius:22px;backface-visibility:hidden;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.55)}' +
    '#kcv .kcv-back{transform:rotateY(180deg)}' +
    /* mặt trước: hình nhân vật (thật hoặc tạm) + dải định danh cố định đè lên dưới cùng */
    '#kcv .cvf{width:100%;height:100%;background:radial-gradient(120% 90% at 50% 0%,#4a3a86 0%,#2a1f55 42%,#1a1438 100%);background-size:cover;background-position:center;box-shadow:inset 0 0 0 2px rgba(255,214,120,.9),inset 0 0 0 8px rgba(20,14,40,.9),inset 0 0 0 10px rgba(255,214,120,.55);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#fff;position:relative}' +
    /* Viền thẻ theo tier chốt lúc mở khóa nhân vật (giống màu khung Điện Danh Dự): vàng (mặc định, quant/gold) / bạc (plat) / ngọc bích (jade) */
    '#kcv .cvf.tier-plat{box-shadow:inset 0 0 0 2px rgba(214,228,240,.95),inset 0 0 0 8px rgba(20,14,40,.9),inset 0 0 0 10px rgba(214,228,240,.6)}' +
    '#kcv .cvf.tier-jade{box-shadow:inset 0 0 0 2px rgba(120,235,185,.95),inset 0 0 0 8px rgba(20,14,40,.9),inset 0 0 0 10px rgba(120,235,185,.55)}' +
    '#kcv .cvb.tier-plat{box-shadow:inset 0 0 0 2px rgba(214,228,240,.95),inset 0 0 0 8px rgba(20,14,40,.9),inset 0 0 0 10px rgba(214,228,240,.6)}' +
    '#kcv .cvb.tier-jade{box-shadow:inset 0 0 0 2px rgba(120,235,185,.95),inset 0 0 0 8px rgba(20,14,40,.9),inset 0 0 0 10px rgba(120,235,185,.55)}' +
    /* Hạng A/B/C/D: đúng màu với Radar (xanh lá/xanh dương/cam/tím). Hạng A thêm kim tuyến chạy quanh viền. */
    '#kcv .cvf.rank-a,#kcv .cvb.rank-a{box-shadow:inset 0 0 0 2px rgba(52,211,153,.95),inset 0 0 0 8px rgba(20,14,40,.9),inset 0 0 0 10px rgba(52,211,153,.55)}' +
    '#kcv .cvf.rank-b,#kcv .cvb.rank-b{box-shadow:inset 0 0 0 2px rgba(74,163,255,.95),inset 0 0 0 8px rgba(20,14,40,.9),inset 0 0 0 10px rgba(74,163,255,.55)}' +
    '#kcv .cvf.rank-c,#kcv .cvb.rank-c{box-shadow:inset 0 0 0 2px rgba(246,173,59,.95),inset 0 0 0 8px rgba(20,14,40,.9),inset 0 0 0 10px rgba(246,173,59,.55)}' +
    '#kcv .cvf.rank-d,#kcv .cvb.rank-d{box-shadow:inset 0 0 0 2px rgba(169,155,214,.95),inset 0 0 0 8px rgba(20,14,40,.9),inset 0 0 0 10px rgba(169,155,214,.55)}' +
    '#kcv .cvf.rank-a::after,#kcv .cvb.rank-a::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:2;background:conic-gradient(from 0deg,transparent 0 78%,rgba(255,255,255,.95) 87%,rgba(255,250,210,.4) 92%,transparent 97%);animation:kcvShine 2.8s linear infinite}' +
    '@keyframes kcvShine{to{transform:rotate(360deg)}}' +
    '@media (prefers-reduced-motion: reduce){#kcv .cvf.rank-a::after,#kcv .cvb.rank-a::after{animation:none}}' +
    '#kcv .cvf-ph{display:flex;flex-direction:column;align-items:center;gap:8px}' +
    '#kcv .cvf.has-art .cvf-ph{display:none}' +
    '#kcv .cvf-ph svg{width:124px}' +
    '#kcv .cvf-ph b{font:800 20px/1.1 "Be Vietnam Pro",system-ui,sans-serif;color:#ffe9a8}' +
    '#kcv .cvf-ph em{font:700 9.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:rgba(255,255,255,.4);font-style:normal}' +
    '#kcv .cvf-id{position:absolute;left:8px;right:8px;bottom:8px;display:flex;align-items:center;gap:8px;background:rgba(8,6,24,.62);backdrop-filter:blur(2px);border:1px solid rgba(255,214,120,.4);border-radius:12px;padding:7px 8px}' +
    '#kcv .cvf-qr{width:42px;height:42px;flex:none;background:#fff;border-radius:6px;padding:3px;box-sizing:border-box}' +
    '#kcv .cvf-qr svg{width:100%;height:100%;display:block}' +
    '#kcv .cvf-txt{flex:1;min-width:0}' +
    '#kcv .cvf-row{display:flex;align-items:center;justify-content:space-between;font:700 8.5px/1.6 "Be Vietnam Pro"}' +
    '#kcv .cvf-row .k{color:#cfc6f0}#kcv .cvf-row .v{color:#ffe9a8;font:800 9.5px/1.6 "Be Vietnam Pro"}' +
    /* mặt sau: logo + mã rada, không gì khác */
    '#kcv .cvb{width:100%;height:100%;padding:18px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:#fff;background:radial-gradient(120% 90% at 50% 0%,#4a3a86 0%,#2a1f55 42%,#1a1438 100%);box-shadow:inset 0 0 0 2px rgba(255,214,120,.9),inset 0 0 0 8px rgba(20,14,40,.9),inset 0 0 0 10px rgba(255,214,120,.55)}' +
    '#kcv .cvb-logo{width:62%;max-width:190px}' +
    '#kcv .cvb-badge{display:flex;align-items:center;gap:10px;background:rgba(10,8,28,.5);border:1px solid rgba(130,230,255,.3);border-radius:13px;padding:9px 14px;width:72%;max-width:220px;box-sizing:border-box}' +
    '#kcv .cvb-id{display:flex;align-items:center;gap:10px;background:rgba(10,8,28,.5);border:1px solid rgba(255,214,120,.4);border-radius:13px;padding:9px 14px;width:72%;max-width:220px;box-sizing:border-box}' +
    '#kcv .cvb-badge img{width:34px;height:34px;flex:none}' +
    '#kcv .cvb-badge .l{font:700 9px/1.5 "Be Vietnam Pro";color:#9f93d9;letter-spacing:1px;text-transform:uppercase}' +
    '#kcv .cvb-badge .v{font:800 13px/1.5 "Be Vietnam Pro";color:#fff2cf}' +
    '#kcv .cvb-mn{position:relative;width:34px;height:34px;flex:none;filter:drop-shadow(0 2px 5px rgba(0,0,0,.45))}' +
    '#kcv .cvb-mn img{position:absolute;inset:0;width:100%;height:100%}' +
    '#kcv .cvb-mn b{position:absolute;left:50%;top:51%;transform:translate(-50%,-50%);color:#fff;font:800 11px/1 "Be Vietnam Pro",system-ui,sans-serif;text-shadow:0 0 5px rgba(124,243,255,.95),0 1px 2px rgba(0,0,0,.7)}' +
    '#kcv .cvb-foot{font:700 8.5px/1.3 "Be Vietnam Pro";color:#7a6fae;text-align:center}' +
    /* nút lật thẻ: nổi rõ ở góc, để người chơi biết chắc là ấn được để xem mã mặt sau */
    '#kcv .kcv-flipbtn{position:absolute;right:-8px;bottom:-8px;z-index:4;width:48px;height:48px;border:0;background:url(assets/ui2/nut_vang.webp) center/contain no-repeat;filter:drop-shadow(0 8px 16px rgba(0,0,0,.5));display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    '#kcv .kcv-flipbtn svg{width:19px;height:19px;color:#4a2f06;filter:drop-shadow(0 1px 0 rgba(255,255,255,.35))}' +
    /* lớp phủ câu chuyện: hiện mỗi lần mở thẻ, gõ "truyền thuyết" + điều kiện phát hành thẻ vật lý */
    '#kcv .kcv-story{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(6,4,20,.92)}' +
    '#kcv .kcv-story.hide{display:none}' +
    '#kcv .kst{position:relative;width:100%;max-width:300px;background:radial-gradient(130% 100% at 50% -10%,#4a3a8c 0%,#2a2156 42%,#160f33 100%);border:1px solid rgba(255,214,120,.5);border-radius:22px;padding:24px 20px 20px;box-shadow:0 0 0 1px rgba(0,0,0,.3),0 24px 60px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08);text-align:center;overflow:hidden}' +
    '#kcv .kst::before{content:"";position:absolute;inset:0;background:radial-gradient(60% 40% at 50% 0%,rgba(255,214,120,.16),transparent 70%);pointer-events:none}' +
    '#kcv .kst .sig{width:46px;height:46px;margin:0 auto 6px}' +
    '#kcv .kst .sig img{width:100%;height:100%;filter:drop-shadow(0 4px 10px rgba(255,180,60,.45))}' +
    '#kcv .kst h3{font:800 17px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#ffe9a8;margin:0 0 3px;text-wrap:balance;letter-spacing:.2px}' +
    '#kcv .kst .rule{width:46px;height:2px;margin:10px auto 13px;border-radius:2px;background:linear-gradient(90deg,transparent,#ffd678,transparent);opacity:.75}' +
    '#kcv .kst p{font:500 12.5px/1.75 "Be Vietnam Pro",system-ui,sans-serif;color:rgba(255,255,255,.84);margin:0 0 18px;text-wrap:pretty}' +
    '#kcv .kst p i{font-style:normal;color:#ffe9a8;font-weight:700}' +
    '#kcv .kst .cond{position:relative;display:flex;align-items:center;gap:11px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.13);border-radius:14px;padding:11px 13px;margin-bottom:9px;text-align:left}' +
    '#kcv .kst .cond.ok{border-color:rgba(120,235,185,.5);background:rgba(120,235,185,.09)}' +
    '#kcv .kst .cond .ic{position:relative;flex:none;width:34px;height:34px;border-radius:999px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1.5px rgba(255,214,120,.4)}' +
    '#kcv .kst .cond.ok .ic{box-shadow:inset 0 0 0 1.5px rgba(120,235,185,.55)}' +
    '#kcv .kst .cond .ic img{width:24px;height:24px;object-fit:contain;filter:saturate(.55) brightness(.85)}' +
    '#kcv .kst .cond.ok .ic img{filter:none}' +
    '#kcv .kst .cond .ic .ok-dot{position:absolute;right:-2px;bottom:-2px;width:14px;height:14px;border-radius:999px;background:#2fd99a;border:2px solid #241a4a;display:flex;align-items:center;justify-content:center}' +
    '#kcv .kst .cond .ic .ok-dot svg{width:8px;height:8px;color:#0d3324}' +
    '#kcv .kst .cond .tx{flex:1;min-width:0}' +
    '#kcv .kst .cond .nm{font:700 12px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#fff}' +
    '#kcv .kst .cond .sub{font:600 10px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:rgba(255,255,255,.52);margin-top:1px}' +
    '#kcv .kst .cond .bar{height:4px;border-radius:4px;background:rgba(255,255,255,.14);margin-top:7px;overflow:hidden}' +
    '#kcv .kst .cond .bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#ffd678,#ffb648)}' +
    '#kcv .kst .cond .st{flex:none;font:800 10.5px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#8ef0c2;letter-spacing:.2px}' +
    '#kcv .kst .cond.todo .st{color:#ffd678}' +
    '#kcv .kst .go{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;margin-top:15px;border:0;background:url(assets/ui2/nut_dai_vang.webp) center/100% 100% no-repeat;color:#3b2410;font:800 14.5px "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:.2px;cursor:pointer;filter:drop-shadow(0 10px 20px rgba(255,170,60,.28))}' +
    '#kcv .kst .go[disabled]{filter:grayscale(1) opacity(.45);color:rgba(60,50,30,.7);cursor:default}' +
    '#kcv .kst .skip{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:10px;padding:10px;background:0;border:0;color:#ffe9a8;font:800 12.5px "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:.2px;cursor:pointer;animation:kcv-pulse 1.7s ease-in-out infinite}' +
    '#kcv .kst .skip svg{width:13px;height:13px;animation:kcv-bounce 1.7s ease-in-out infinite}' +
    '@keyframes kcv-pulse{0%,100%{opacity:.62}50%{opacity:1;text-shadow:0 0 10px rgba(255,214,120,.55)}}' +
    '@keyframes kcv-bounce{0%,100%{transform:translateX(0)}50%{transform:translateX(3px)}}';

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function pad(n) { return String(n || 0).padStart(6, '0'); }
  /* hạng máy chủ trả về (A/B/C/D, đúng màu Radar) -> class viền thẻ. Chưa có rank (bản cache cũ) thì suy từ frame cho khỏi vỡ giao diện. */
  function tierCls(card) {
    var r = card && card.rank;
    if (r === 'A') return 'rank-a';
    if (r === 'B') return 'rank-b';
    if (r === 'C') return 'rank-c';
    if (r === 'D') return 'rank-d';
    var f = card && card.frame;
    if (f === 'fr_dn_plat') return 'rank-b';
    if (f === 'fr_dn_jade') return 'rank-d';
    return 'rank-c';
  }
  function fmtIssued(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch (e) { return ''; }
  }

  var FLIP_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2.1 21 6l-4 3.9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 21.9 3 18l4-3.9"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>';

  function ensure() {
    if ($('kcv')) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'kcv';
    d.innerHTML = '<button type="button" class="kcv-x" data-act="close">‹ Trở về</button>' +
      '<div class="kcv-stage"><div class="kcv-flip" id="kcv-flip">' +
      '<div class="kcv-face cvf" id="kcv-front"></div>' +
      '<div class="kcv-face kcv-back"><div class="cvb" id="kcv-back"></div></div>' +
      '</div>' +
      '<button type="button" class="kcv-flipbtn" data-act="flip" aria-label="Lật thẻ xem mã">' + FLIP_ICON + '</button>' +
      '</div>' +
      '<div class="kcv-hint">Chạm vào thẻ hoặc nút xoay để xem mã mặt sau</div>' +
      '<div class="kcv-story" id="kcv-story"></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="close"]')) { close(); return; }
      if (e.target.closest('[data-act="skip"]')) { $('kcv-story').classList.add('hide'); return; }
      if (e.target.closest('[data-act="issue"]')) { return; } /* bản xem trước: chưa nối máy chủ, chỉ để xem giao diện */
      if (e.target.closest('.kst')) return; /* không đóng khi chạm vào nội dung thẻ truyền thuyết */
      if (e.target === $('kcv-story')) { $('kcv-story').classList.add('hide'); return; }
      if (e.target.closest('[data-act="flip"]') || e.target.closest('#kcv-flip')) { $('kcv-flip').classList.toggle('flipped'); }
    });
  }

  function close() { var d = $('kcv'); if (d) d.classList.remove('on'); }

  /* Lớp phủ "truyền thuyết" lúc mới mở thẻ: kể chuyện tấm thẻ + 2 điều kiện phát hành thẻ vật lý.
     BẢN XEM TRƯỚC GIAO DIỆN: số ngày vô ngã đang tạm lấy từ chuỗi ngày hoạt động (KD.streakInfo),
     chưa phải đúng khái niệm "ngày vô ngã" chốt từ nhật ký server — sẽ nối số liệu thật sau khi anh duyệt giao diện. */
  function storyHtml() {
    var need = 9;
    var have = 0;
    try { have = (window.KD && KD.streakInfo) ? (KD.streakInfo().days || 0) : 0; } catch (e) {}
    have = Math.max(0, Math.min(have, need));
    var dayOk = have >= need;
    var subOk = false;
    try { subOk = !!(window.KD && KD.tier && KD.tier().active); } catch (e) {}
    var bothOk = dayOk && subOk;
    var OK_DOT = '<span class="ok-dot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg></span>';
    return '<div class="kst">' +
      '<div class="sig"><img src="assets/ui2/sao_lon.webp" alt=""></div>' +
      '<h3>Thẻ không tự sinh ra từ giao dịch</h3>' +
      '<div class="rule"></div>' +
      '<p>Tấm thẻ này đúc nên từ chính <i>mồ hôi</i> của bạn, không phải từ một giao dịch.</p>' +
      '<div class="cond ' + (dayOk ? 'ok' : 'todo') + '"><div class="ic"><img src="assets/ui2/dong_ho_bam.webp" alt="">' + (dayOk ? OK_DOT : '') + '</div><div class="tx"><div class="nm">9 ngày vô ngã</div><div class="sub">' + have + '/' + need + ' ngày tích lũy</div><div class="bar"><i style="width:' + Math.round(have / need * 100) + '%"></i></div></div><div class="st">' + (dayOk ? 'Đủ' : have + '/' + need) + '</div></div>' +
      '<div class="cond ' + (subOk ? 'ok' : 'todo') + '"><div class="ic"><img src="assets_radar/huy_hieu_thanh_vien.webp" alt="">' + (subOk ? OK_DOT : '') + '</div><div class="tx"><div class="nm">Gói hội viên</div><div class="sub">' + (subOk ? 'Đang hoạt động' : 'Chưa có gói') + '</div></div><div class="st">' + (subOk ? 'Đủ' : 'Thiếu') + '</div></div>' +
      '<button type="button" class="go" data-act="issue"' + (bothOk ? '' : ' disabled') + '>Phát hành thẻ</button>' +
      '<button type="button" class="skip" data-act="skip">Xem thẻ trước đã <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg></button>' +
      '</div>';
  }

  function frontHtml(charId, m) {
    var art = 'assets/cards/front/' + charId + '.webp'; /* ảnh thật đặt đúng tên này là tự lên, không cần sửa code */
    return '<img src="' + art + '" style="display:none" onload="this.parentNode.classList.add(\'has-art\');this.parentNode.style.backgroundImage=\'url(' + art + ')\'">' +
      '<div class="cvf-ph">' + (m && m.draw ? m.draw(2, {}).replace('<svg', '<svg style="width:124px"') : '') + '<b>' + esc(m ? m.name : charId) + '</b><em>Mặt trước · đang chờ thiết kế riêng</em></div>';
  }

  function backHtml(mine, card) {
    var mn = mine.member_no ? String(mine.member_no) : '-';
    var qr = (window.KDQR && card && card.verify_token) ? KDQR.svg(VERIFY_BASE + card.verify_token, { fg: '#1a1438', bg: '#fff' }) : '';
    return '<img class="cvb-logo" src="assets/login/logo.webp" alt="K-DRIVE">' +
      '<div class="cvb-id"><div class="cvf-qr">' + qr + '</div><div class="cvf-txt">' +
      '<div class="cvf-row"><span class="k">SỐ PHÁT HÀNH</span><span class="v">No. ' + pad(card && card.edition_no) + '</span></div>' +
      '<div class="cvf-row"><span class="k">MÃ TÀI KHOẢN</span><span class="v">#' + esc((card && card.player_id_last6) || '------') + '</span></div>' +
      '<div class="cvf-row"><span class="k">MỞ LÚC</span><span class="v">' + esc(fmtIssued(card && card.created_at)) + '</span></div>' +
      '</div></div>' +
      '<div class="cvb-badge"><img src="assets_radar/radar_chip.webp"><div><div class="l">Mã rada</div><div class="v">' + esc(mine.radar_code || 'Chưa có') + '</div></div></div>' +
      '<div class="cvb-badge"><div class="cvb-mn"><img src="assets_radar/huy_hieu_thanh_vien.webp"><b>' + esc(mn) + '</b></div><div><div class="l">Số thành viên</div><div class="v">#' + esc(mn) + '</div></div></div>' +
      '<div class="cvb-foot">Công ty TNHH Telepathy · telepathy.id.vn</div>';
  }

  function open(charId) {
    ensure();
    var m = (window.KD_MASCOTS && KD_MASCOTS[charId]) || null;
    var card = (window.KDCards ? KDCards.byChar() : {})[charId] || null;
    var mine = window.KDCards ? KDCards.mine() : {};
    var card0 = Object.assign({ player_id_last6: mine.player_id_last6 || '', edition_no: 0 }, card || {});
    $('kcv-front').innerHTML = frontHtml(charId, m);
    $('kcv-front').className = 'kcv-face cvf ' + tierCls(card0);
    $('kcv-back').innerHTML = backHtml(mine, card0);
    $('kcv-back').className = 'cvb ' + tierCls(card0);
    $('kcv-flip').classList.remove('flipped');
    $('kcv-story').innerHTML = storyHtml();
    $('kcv-story').classList.remove('hide');
    $('kcv').classList.add('on');
    /* dữ liệu có thể chưa kịp tải lần đầu mở app: xin lại rồi vẽ lại nếu có số mới */
    if (window.KDCards) KDCards.refresh(function () {
      if (!$('kcv').classList.contains('on')) return;
      var freshMine = KDCards.mine();
      var freshCard = Object.assign({ player_id_last6: freshMine.player_id_last6 || '', edition_no: 0 }, KDCards.byChar()[charId] || card || {});
      $('kcv-front').innerHTML = frontHtml(charId, m);
      $('kcv-front').className = 'kcv-face cvf ' + tierCls(freshCard);
      $('kcv-back').innerHTML = backHtml(freshMine, freshCard);
      $('kcv-back').className = 'cvb ' + tierCls(freshCard);
    });
  }

  window.KDCardView = { open: open, close: close };
})();
