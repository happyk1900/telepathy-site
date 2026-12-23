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
    '#kcv .kcv-stage{width:min(86vw,340px);perspective:1400px}' +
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
    '#kcv .cvb-foot{font:700 8.5px/1.3 "Be Vietnam Pro";color:#7a6fae;text-align:center}';

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function pad(n) { return String(n || 0).padStart(6, '0'); }
  /* frame máy chủ trả về (fr_dn_gold/fr_dn_plat/fr_dn_jade) -> class viền thẻ. Không rõ thì mặc định vàng. */
  function tierCls(card) {
    var f = card && card.frame;
    if (f === 'fr_dn_plat') return 'tier-plat';
    if (f === 'fr_dn_jade') return 'tier-jade';
    return 'tier-gold';
  }

  function ensure() {
    if ($('kcv')) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'kcv';
    d.innerHTML = '<button type="button" class="kcv-x" data-act="close">‹ Trở về</button>' +
      '<div class="kcv-stage"><div class="kcv-flip" id="kcv-flip">' +
      '<div class="kcv-face cvf" id="kcv-front"></div>' +
      '<div class="kcv-face kcv-back"><div class="cvb" id="kcv-back"></div></div>' +
      '</div></div>' +
      '<div class="kcv-hint">Chạm vào thẻ để lật mặt</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="close"]')) { close(); return; }
      if (e.target.closest('#kcv-flip')) { $('kcv-flip').classList.toggle('flipped'); }
    });
  }

  function close() { var d = $('kcv'); if (d) d.classList.remove('on'); }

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
