/* K-DRIVE: man "the dinh danh vat ly" - rut gon con 1 canh.
   Hien the THAT (mat truoc) to, dep; cham vao the se lat sang mat sau (ma dinh danh).
   Hai cach dung:
   - show(charId, cb): man rieng, toan man hinh (con giu de test thu cong / du phong).
   - embed(container, charId): ghep THANG vao ben trong man "mo ban nhan vat gioi han"
     (poster) trong gioi_thieu_thiet_bi.html, hien luon the (khong can cham de "mo" nua),
     van cham vao the de lat mat sau nhu cu. Day la duong dang dung trong luong that. */
(function () {
  var KEY = 'kd_card_promo_seen_date';

  function todayKey() {
    try { return (window.kdDayDate ? kdDayDate() : new Date()).toDateString(); }
    catch (e) { return new Date().toDateString(); }
  }
  function seenToday() { try { return localStorage.getItem(KEY) === todayKey(); } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(KEY, todayKey()); } catch (e) {} }
  function $(id) { return document.getElementById(id); }
  function cardFront(id) { return 'assets/cards/front/' + id + '.webp'; }

  /* QR gia lap tinh (khong co token that o day) - chi de dung hinh, khong quet duoc */
  var QR_PLACEHOLDER = '<svg viewBox="0 0 29 29" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">' +
    '<rect width="29" height="29" fill="#fff"/>' +
    '<g fill="#1a1438">' +
    '<rect x="2" y="2" width="7" height="7"/><rect x="20" y="2" width="7" height="7"/><rect x="2" y="20" width="7" height="7"/>' +
    '<rect x="4" y="4" width="3" height="3" fill="#fff"/><rect x="22" y="4" width="3" height="3" fill="#fff"/><rect x="4" y="22" width="3" height="3" fill="#fff"/>' +
    '<rect x="12" y="4" width="2" height="2"/><rect x="16" y="4" width="2" height="2"/><rect x="12" y="8" width="2" height="2"/>' +
    '<rect x="11" y="12" width="2" height="2"/><rect x="15" y="12" width="2" height="2"/><rect x="19" y="12" width="2" height="2"/>' +
    '<rect x="4" y="12" width="2" height="2"/><rect x="8" y="14" width="2" height="2"/><rect x="12" y="16" width="2" height="2"/>' +
    '<rect x="16" y="16" width="2" height="2"/><rect x="20" y="16" width="2" height="2"/><rect x="11" y="20" width="2" height="2"/>' +
    '<rect x="15" y="20" width="2" height="2"/><rect x="19" y="22" width="2" height="2"/><rect x="11" y="24" width="2" height="2"/>' +
    '<rect x="16" y="24" width="2" height="2"/></g></svg>';

  /* CSS dung chung cho ca 2 cach dung: chon theo class .kcp-box thay vi id #kcp,
     de co the gan vao bat ky khung chua nao (toan man hinh #kcp, hoac ghep ben trong .kcp-embed). */
  var CSS =
    '.kcp-box{display:none;align-items:center;justify-content:center;overflow:hidden}' +
    '.kcp-box.on{display:flex}' +
    '#kcp.kcp-box{position:fixed;inset:0;z-index:9000;padding:18px;background:#07040f}' +
    '.kcp-box .kcp-bg{position:absolute;inset:-15%;z-index:0;pointer-events:none}' +
    '.kcp-box .kcp-bg i{position:absolute;border-radius:999px;filter:blur(46px)}' +
    '.kcp-box .kcp-bg .o1{left:-10%;top:-8%;width:62%;height:36%;background:#5b3fb0;opacity:.45;animation:kcp-drift1 9s ease-in-out infinite alternate}' +
    '.kcp-box .kcp-bg .o2{right:-14%;bottom:4%;width:66%;height:34%;background:#c9801f;opacity:.35;animation:kcp-drift2 11s ease-in-out infinite alternate}' +
    '.kcp-box .kcp-bg .o3{left:20%;bottom:-12%;width:50%;height:28%;background:#2f7be8;opacity:.22;animation:kcp-drift1 13s ease-in-out infinite alternate-reverse}' +
    '@keyframes kcp-drift1{0%{transform:translate(0,0) scale(1)}100%{transform:translate(4%,3%) scale(1.12)}}' +
    '@keyframes kcp-drift2{0%{transform:translate(0,0) scale(1)}100%{transform:translate(-5%,-4%) scale(1.1)}}' +
    '.kcp-box .kcp-star{position:absolute;border-radius:999px;background:#fff;z-index:0;animation:kcp-twinkle 2.6s ease-in-out infinite}' +
    '@keyframes kcp-twinkle{0%,100%{opacity:.15}50%{opacity:.9}}' +
    '.kcp-box .kcp-x{position:absolute;top:26px;right:16px;z-index:5;width:34px;height:34px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;font:700 15px/1 "Be Vietnam Pro",system-ui,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    '.kcp-box .kcp-eyebrow{position:absolute;top:28px;left:0;right:0;text-align:center;z-index:4;font:800 10.5px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#8ef0c2;letter-spacing:3px;text-transform:uppercase;text-shadow:0 0 12px rgba(142,240,194,.5)}' +
    '.kcp-box .kcp-stage{position:relative;z-index:1;width:100%;max-width:340px;height:640px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px}' +
    '.kcp-box .kcp-visual{display:none;align-items:center;justify-content:center}' +
    '.kcp-box .kcp-caption{z-index:2;text-align:center;padding:0 14px;box-sizing:border-box;cursor:pointer}' +
    '.kcp-box .kcp-caption .orn{width:38px;height:2px;margin:0 auto 12px;border-radius:2px;background:linear-gradient(90deg,transparent,#ffd678,transparent);opacity:.8}' +
    '.kcp-box h2{font:800 19px/1.5 "Be Vietnam Pro",system-ui,sans-serif;color:#fff3d6;margin:0;text-wrap:balance;text-shadow:0 0 22px rgba(255,195,90,.55),0 2px 10px rgba(0,0,0,.6)}' +
    '.kcp-box .kcp-caption .sub{margin-top:6px;font:700 12px/1.5 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc6f0}' +
    /* mat sau the - dung dung cau truc/CSS nhu kho the that (kd_card_view.js) */
    /* troi noi nhe sau khi the hien ra, cho sinh dong: .kcp-float giu kich co, .kcp-card chi lo hieu ung hien ra */
    '.kcp-box .kcp-float{position:relative;width:min(62vw,238px);aspect-ratio:320/466;animation:kcp-floaty 3.6s ease-in-out .65s infinite}' +
    '@keyframes kcp-floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}' +
    '.kcp-box .kcp-card{position:relative;width:100%;height:100%;animation:kcp-entrance .6s cubic-bezier(.22,1.4,.4,1) both}' +
    '@keyframes kcp-entrance{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.06);opacity:1}100%{transform:scale(1);opacity:1}}' +
    '.kcp-box .kcp-glow{position:absolute;left:8%;right:8%;bottom:-8%;height:22px;border-radius:50%;background:radial-gradient(ellipse,rgba(255,214,120,.5),transparent 70%);filter:blur(4px);animation:kcp-glowfloat 3.6s ease-in-out .65s infinite}' +
    '@keyframes kcp-glowfloat{0%,100%{transform:scaleX(1);opacity:.7}50%{transform:scaleX(.78);opacity:.4}}' +
    '.kcp-box .kcp-spark{position:absolute;z-index:3;opacity:0;filter:drop-shadow(0 0 3px rgba(255,214,120,.8));animation:kcp-sparkle 5.5s ease-in-out infinite}' +
    '@keyframes kcp-sparkle{0%,82%,100%{opacity:0;transform:scale(.3) rotate(0deg)}91%{opacity:.9;transform:scale(1) rotate(20deg)}}' +
    '.kcp-box .cvb{width:100%;height:100%;padding:18px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;border-radius:22px;background:radial-gradient(120% 90% at 50% 0%,#4a3a86 0%,#2a1f55 42%,#1a1438 100%);box-shadow:inset 0 0 0 2px rgba(255,214,120,.9),inset 0 0 0 8px rgba(20,14,40,.9),inset 0 0 0 10px rgba(255,214,120,.55),0 20px 50px rgba(0,0,0,.5)}' +
    '.kcp-box .cvb-logo{width:62%;max-width:190px}' +
    '.kcp-box .cvb-badge{display:flex;align-items:center;gap:9px;background:rgba(10,8,28,.5);border:1px solid rgba(130,230,255,.3);border-radius:13px;padding:8px 12px;width:84%;max-width:220px;box-sizing:border-box}' +
    '.kcp-box .cvb-id{display:flex;align-items:center;gap:9px;background:rgba(10,8,28,.5);border:1px solid rgba(255,214,120,.4);border-radius:13px;padding:8px 12px;width:84%;max-width:220px;box-sizing:border-box}' +
    '.kcp-box .cvb-badge img{width:28px;height:28px;flex:none}' +
    '.kcp-box .cvb-badge .l{font:700 8px/1.5 "Be Vietnam Pro";color:#9f93d9;letter-spacing:1px;text-transform:uppercase}' +
    '.kcp-box .cvb-badge .v{font:800 11.5px/1.5 "Be Vietnam Pro";color:#fff2cf}' +
    '.kcp-box .cvf-qr{width:36px;height:36px;flex:none;background:#fff;border-radius:6px;padding:3px;box-sizing:border-box}' +
    '.kcp-box .cvf-qr svg{width:100%;height:100%;display:block}' +
    '.kcp-box .cvf-txt{flex:1;min-width:0}' +
    '.kcp-box .cvf-row{display:flex;align-items:center;justify-content:space-between;font:700 7.5px/1.7 "Be Vietnam Pro"}' +
    '.kcp-box .cvf-row .k{color:#cfc6f0}.kcp-box .cvf-row .v{color:#ffe9a8;font:800 8.5px/1.7 "Be Vietnam Pro"}' +
    '.kcp-box .cvb-foot{font:700 7.5px/1.3 "Be Vietnam Pro";color:#7a6fae;text-align:center}' +
    /* cham vao the de lat: mac dinh hien mat truoc, lat sang mat sau (dinh danh) */
    '.kcp-box .kcp-flipcard{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .85s cubic-bezier(.4,.1,.2,1);cursor:pointer}' +
    '.kcp-box .kcp-flipcard.flipped{transform:rotateY(180deg)}' +
    '.kcp-box .kcp-ff{position:absolute;inset:0;border-radius:22px;backface-visibility:hidden;overflow:hidden}' +
    '.kcp-box .kcp-ff.front{background:#1a1438 center/cover;box-shadow:0 20px 50px rgba(0,0,0,.5)}' +
    '.kcp-box .kcp-ff.front img{width:100%;height:100%;object-fit:cover}' +
    '.kcp-box .kcp-ff.back{transform:rotateY(180deg)}' +
    /* .kcp-embed: ghep ben trong man poster (khong toan man hinh, khong nen rieng, khong nut X/nen sao) */
    '.kcp-embed{position:relative;width:100%;padding:0;flex-direction:column}' +
    '.kcp-embed .kcp-stage{height:auto;max-width:280px;gap:14px}' +
    '.kcp-embed .kcp-float{width:min(52vw,200px)}' +
    '.kcp-embed .kcp-eyebrow{position:static;margin-bottom:10px;text-shadow:none}';

  function myMemberNo() {
    /* Số thành viên là thật (có ngay khi đăng nhập); các mục còn lại (số phát hành, mã tài khoản, mã rada, QR)
       chỉ có khi thẻ được phát hành thật, nên vẫn để dấu gạch ở màn xem trước này. */
    try { var mine = window.KDCards ? KDCards.mine() : {}; return mine.member_no ? String(mine.member_no) : '-'; }
    catch (e) { return '-'; }
  }

  function cvbHtml() {
    var mn = myMemberNo();
    return '<div class="cvb">' +
      '<img class="cvb-logo" src="assets/login/logo.webp" alt="K-DRIVE">' +
      '<div class="cvb-id"><div class="cvf-qr">' + QR_PLACEHOLDER + '</div><div class="cvf-txt">' +
        '<div class="cvf-row"><span class="k">SỐ PHÁT HÀNH</span><span class="v">No. ------</span></div>' +
        '<div class="cvf-row"><span class="k">MÃ TÀI KHOẢN</span><span class="v">#------</span></div>' +
      '</div></div>' +
      '<div class="cvb-badge"><img src="assets_radar/radar_chip.webp" alt=""><div><div class="l">Mã rada</div><div class="v">------</div></div></div>' +
      '<div class="cvb-badge"><img src="assets_radar/huy_hieu_thanh_vien.webp" alt=""><div><div class="l">Số thành viên</div><div class="v">#' + mn + '</div></div></div>' +
      '<div class="cvb-foot">Công ty TNHH Telepathy · telepathy.id.vn</div>' +
    '</div>';
  }

  function bgHtml() {
    var stars = '';
    for (var i = 0; i < 22; i++) {
      var sx = (i * 37 + 11) % 100, sy = (i * 53 + 7) % 100, sz = 1.5 + (i % 3);
      stars += '<div class="kcp-star" style="left:' + sx + '%;top:' + sy + '%;width:' + sz + 'px;height:' + sz + 'px;animation-delay:' + (i * 0.17).toFixed(2) + 's"></div>';
    }
    return '<div class="kcp-bg"><i class="o1"></i><i class="o2"></i><i class="o3"></i>' + stars + '</div>';
  }

  /* vai cham lap lanh rai quanh the - % theo .kcp-visual */
  var SPARKS = [[10, 14, 0], [88, 10, 1.6], [4, 46, 3.6], [93, 52, 2.3], [16, 82, 4.7], [80, 86, .8], [50, 4, 2.9], [46, 94, 1.3]];

  function sparksHtml() {
    return SPARKS.map(function (s, i) {
      var sz = 5 + (i % 3) * 2;
      return '<svg class="kcp-spark" style="left:' + s[0] + '%;top:' + s[1] + '%;width:' + sz + 'px;height:' + sz + 'px;animation-delay:' + s[2] + 's" viewBox="0 0 24 24" fill="#ffe9a8" aria-hidden="true"><path d="M12 0c1 6 2 11 12 12-10 1-11 6-12 12-1-6-2-11-12-12C10 11 11 6 12 0z"/></svg>';
    }).join('');
  }

  function capHtml(stage) {
    if (stage === 'intro') return '<div class="orn"></div><h2>Mỗi nhân vật bạn sở hữu tạo ra một thẻ bài có mã định danh riêng.</h2><div class="sub">Chạm để xem</div>';
    if (stage === 'revealed') return '<div class="orn"></div><div class="sub">Chạm vào thẻ để xem mặt sau</div>';
    return '<div class="orn"></div><h2>Phát hành nó hay không phụ thuộc hoàn toàn do bạn.</h2>';
  }

  function visualHtml(charId, visId, flipId) {
    return '<div class="kcp-visual" id="' + visId + '">' + sparksHtml() +
      '<div class="kcp-float"><div class="kcp-card"><div class="kcp-flipcard" id="' + flipId + '">' +
        '<div class="kcp-ff front"><img src="' + cardFront(charId) + '" alt=""></div>' +
        '<div class="kcp-ff back">' + cvbHtml() + '</div>' +
      '</div></div><div class="kcp-glow"></div></div></div>';
  }

  function ensureStyle() {
    if (!$('kcp-promo-style')) {
      var st = document.createElement('style'); st.id = 'kcp-promo-style'; st.textContent = CSS; document.head.appendChild(st);
    }
  }

  /* ===== man rieng, toan man hinh (du phong / test thu cong) ===== */
  var revealed = false;

  function ensure(charId) {
    var old = $('kcp'); if (old) old.parentNode.removeChild(old);
    ensureStyle();
    revealed = false;
    var d = document.createElement('div'); d.id = 'kcp'; d.className = 'kcp-box';
    d.innerHTML =
      bgHtml() +
      '<button type="button" class="kcp-x" data-act="close">\u2715</button>' +
      '<div class="kcp-eyebrow">Thẻ định danh K-DRIVE</div>' +
      '<div class="kcp-stage">' + visualHtml(charId, 'kcp-visual', 'kcp-flip') +
        '<div class="kcp-caption" id="kcp-cap">' + capHtml('intro') + '</div>' +
      '</div>';
    document.body.appendChild(d);
    d.dataset.charId = charId;
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="close"]')) { close(); return; }
      if (!revealed) {
        if (e.target.closest('#kcp-cap')) reveal();
        return;
      }
      if (e.target === d) { close(); return; }
      var flip = e.target.closest('#kcp-flip');
      if (flip) flipCard();
    });
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    var vis = $('kcp-visual'); if (vis) vis.style.display = 'flex';
    var cap = $('kcp-cap'); if (cap) cap.innerHTML = capHtml('revealed');
    var d = $('kcp'); try { if (window.KDSfx) KDSfx.play('unlock', d && d.dataset.charId); } catch (e) {}
  }

  function flipCard() {
    var flip = $('kcp-flip'); if (!flip || flip.classList.contains('flipped')) return;
    flip.classList.add('flipped');
    var cap = $('kcp-cap');
    if (cap) cap.innerHTML = capHtml('flipped');
  }

  var onDone = null;
  function close() {
    var d = $('kcp'); if (d) d.classList.remove('on');
    var cb = onDone; onDone = null;
    if (cb) setTimeout(cb, 400);   /* cho hiệu ứng đóng chạy xong rồi mới sang màn sau */
  }

  function show(charId, cb) {
    onDone = cb || null;
    ensure(charId || 'pig');
    markSeen();
    $('kcp').classList.add('on');
  }
  function maybeShow(charId, cb) {
    if (seenToday()) return false;
    show(charId, cb);
    return true;
  }

  /* ===== ghep thang vao trong man khac (vd man "mo ban nhan vat gioi han") =====
     Hien the ngay (da "mo" san, khong can cham vao chu de mo nua) vi da la 1 phan cua
     1 man dang mo san; cham vao the van lat sang mat sau nhu cu. */
  function embed(container, charId) {
    if (!container) return;
    ensureStyle();
    container.classList.add('kcp-box', 'kcp-embed', 'on');
    container.innerHTML =
      '<div class="kcp-eyebrow">Thẻ định danh K-DRIVE</div>' +
      '<div class="kcp-stage">' + visualHtml(charId, 'kcp-e-visual', 'kcp-e-flip') +
        '<div class="kcp-caption" id="kcp-e-cap">' + capHtml('revealed') + '</div>' +
      '</div>';
    /* dùng querySelector trên container (không phải document.getElementById): lúc gọi embed(),
       khung chứa (vd màn poster) có thể CHƯA được gắn vào document, nên getElementById sẽ không thấy. */
    var vis = container.querySelector('.kcp-visual'); if (vis) vis.style.display = 'flex';
    container.addEventListener('click', function (e) {
      var flip = e.target.closest('.kcp-flipcard');
      if (!flip || flip.classList.contains('flipped')) return;
      flip.classList.add('flipped');
      var cap = container.querySelector('.kcp-caption'); if (cap) cap.innerHTML = capHtml('flipped');
    });
    try { if (window.KDSfx) KDSfx.play('unlock', charId); } catch (e) {}
  }

  window.KDCardPromo = { maybeShow: maybeShow, show: show, close: close, seenToday: seenToday, embed: embed };
})();
