/* K-DRIVE: nền "thế giới" của bạn đồng hành cho các trang Tập luyện riêng, 3 bài Luận và Kiểm tra tốc độ não.
   Nếu người chơi đang trang bị một thế giới (Cửa hàng > Thế giới) thì trang dùng đúng ảnh đó làm nền thay cho nền mặc định.
   Ảnh nền vẽ riêng cho các trang này (công viên của thế giới cho Test nhanh: park_<thế giới>_<buổi>.svg; phòng riêng của từng bạn cho Tập luyện: room_<bạn>_<buổi>.svg) và đổi theo buổi sáng, trưa, chiều, tối.
   Thử nhanh một buổi: thêm ?scene=sang|trua|chieu|toi hoặc #sang | #trua | #chieu | #toi.
   Chưa trang bị (hoặc chưa sở hữu) thì dùng thế giới của chính người chơi (Nhân Giới, khoá 'hero'), chứ không để trống:
   nghĩa là trang LUÔN có nền mới, và ba ảnh thuy_luan / hoa_luan / phong_luan trong train_skin.css chỉ còn là nền dự phòng khi JS không chạy.
   Chỉ thêm một lớp nền và vài dòng CSS; không đụng vào logic bài đo. Thử nhanh: thêm ?world=boo|kairos|lumina|aether|cat_mecha|fox_quantum|lion_zen|dragon_gold. */
(function () {
  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/shared\/kd_worldbg\.js.*$/, '') : '';
  var WORLDS = { wd_auto: 'hero', wd_hero: 'hero', wd_pig: 'boo', wd_kairos: 'kairos', wd_lumina: 'lumina', wd_aether: 'aether', wd_cat_mecha: 'cat_mecha', wd_fox_quantum: 'fox_quantum', wd_lion_zen: 'lion_zen', wd_dragon_gold: 'dragon_gold', wd_kuro: 'kuro', wd_hac_long: 'hac_long', tam_long: 'hac_long', thu_ho: 'hac_long', long_vuong: 'hac_long', bach_long: 'hac_long' };
  /* ảnh nào tối (chữ nằm thẳng trên nền phải là chữ sáng); tính sẵn từ màu trời của từng ảnh */
  var DARK = {park_kuro_chieu:1,park_kuro_toi:1,room_kuro_chieu:1,room_kuro_toi:1,park_aether_toi:1,park_boo_toi:1,park_cat_mecha_chieu:1,park_cat_mecha_toi:1,park_cat_mecha_trua:1,park_dragon_gold_chieu:1,park_dragon_gold_sang:1,park_dragon_gold_toi:1,park_dragon_gold_trua:1,park_fox_quantum_toi:1,park_hero_toi:1,park_kairos_chieu:1,park_kairos_toi:1,park_lion_zen_toi:1,park_lumina_chieu:1,park_lumina_sang:1,park_lumina_toi:1,park_lumina_trua:1,room_aether_chieu:1,room_aether_toi:1,room_boo_chieu:1,room_boo_toi:1,room_cat_mecha_chieu:1,room_cat_mecha_sang:1,room_cat_mecha_toi:1,room_cat_mecha_trua:1,room_dragon_gold_chieu:1,room_dragon_gold_toi:1,room_fox_quantum_chieu:1,room_fox_quantum_sang:1,room_fox_quantum_toi:1,room_hero_chieu:1,room_hero_toi:1,room_kairos_chieu:1,room_kairos_toi:1,room_lion_zen_toi:1,room_lumina_chieu:1,room_lumina_sang:1,room_lumina_toi:1,room_lumina_trua:1};
  function period() {
    var m = /[?&]scene=(sang|trua|chieu|toi)/.exec(location.search) || /#(sang|trua|chieu|toi)/.exec(location.hash);
    if (m) return m[1];
    var d = new Date(), h = d.getHours() + d.getMinutes() / 60;
    return h >= 5 && h < 10 ? 'sang' : h >= 10 && h < 15 ? 'trua' : h >= 15 && h < 18.5 ? 'chieu' : 'toi';
  }
  function godForm() { try { var d = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'), m = localStorage.getItem('kdrive_companion_pick') || localStorage.getItem('kdrive_companion') || (d && d.active_mascot); return /^(tam_long|thu_ho|long_vuong|bach_long)$/.test(m) ? m : ''; } catch (e) { return ''; } }
  function dragonPick() { return godForm() !== ''; }
  function godFile(sc, pr) { var f = godForm(); return f && f !== 'bach_long' ? 'than_' + f + '_' + (sc || 'phong') + '_' + (pr || 'toi') + '.svg' : 'than_linh_main.svg'; }
  function godFixed() { var f = godForm(); return f !== '' && f !== 'bach_long'; }
  function godOn() { try { var d = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'); return !!(d && dragonPick() && !(d.equipped && d.equipped.wd_off === 1)); } catch (e) { return false; } }
  var THAN_F = { sang: 'brightness(1.2) saturate(1.1) hue-rotate(-10deg)', trua: 'brightness(1.32) contrast(1.06) saturate(1.05)', chieu: 'sepia(.28) saturate(1.2) hue-rotate(-24deg) brightness(1.08)', toi: 'brightness(.78) hue-rotate(14deg) saturate(1.1)' };   /* Thần Giới: một cảnh, 4 buổi bằng bộ lọc */
  function world() {
    var m = /[?&]world=([a-z_]+)/.exec(location.search);
    if (m) return /^(boo|kairos|lumina|aether|cat_mecha|fox_quantum|lion_zen|dragon_gold|kuro|hero|hac_long)$/.test(m[1]) ? m[1] : '';
    try {
      var d = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'), id = d && d.equipped && d.equipped.world;
      /* Nền ngoài Trạm theo bạn đồng hành đang dùng (mua bạn là có nền). Công tắc "Dùng nền của bạn này" tắt (equipped.wd_off = 1) thì dùng nền đã chọn riêng. */
      /* bạn đồng hành vừa chọn nhưng lõi ví chưa kịp áp dụng (kdrive_companion_pick) hoặc bản sao hiển thị (kdrive_companion): ưu tiên để nền đổi ngay, không phải vào lại */
      if (d && dragonPick() && !(d.equipped && d.equipped.wd_off === 1)) return 'hac_long';   /* Thế Giới Thần Linh */
      function pickedMascot(d) { var ok = function (x) { return x === 'hero' || x === 'pig' || x === 'kairos' || ((d && d.owned_mascots) || []).indexOf(x) >= 0; }, A = { heo: 'pig', meo_mecha: 'cat_mecha', cao_luong_tu: 'fox_quantum' }, k, v; for (k of ['kdrive_companion_pick', 'kdrive_companion']) { v = localStorage.getItem(k); v = A[v] || v; if (v && ok(v)) return v; } return (d && d.active_mascot) || 'hero'; }
      var M2W = { hero: 'hero', chrono_boo: 'chrono_boo', pig: 'boo', kairos: 'kairos', lumina: 'lumina', aether: 'aether', cat_mecha: 'cat_mecha', fox_quantum: 'fox_quantum', lion_zen: 'lion_zen', dragon_gold: 'dragon_gold', kuro: 'kuro', hac_long: 'hac_long', tam_long: 'hac_long', thu_ho: 'hac_long', long_vuong: 'hac_long', bach_long: 'hac_long' };
      if (d && !(d.equipped && d.equipped.wd_off === 1)) { var am0 = pickedMascot(d); return M2W[am0] || 'hero'; }
      if (!id || !WORLDS[id]) return 'hero';
      if (id === 'wd_hac_long') return (d.owned_items || []).indexOf('hac_long') >= 0 ? 'hac_long' : 'hero';   /* nền Hư Không: quà sau khi Hắc Long Thần thức tỉnh */
      if (id === 'wd_auto' || id === 'wd_pig' || id === 'wd_kairos' || (d.owned_items || []).indexOf(id) >= 0 || (d.owned_mascots || []).indexOf(WORLDS[id]) >= 0) return WORLDS[id];   /* nền thế giới đi kèm bạn đồng hành */   /* wd_auto, Baby Boo và Kairos miễn phí nên không cần nằm trong owned_items */
    } catch (e) {}
    return 'hero';   /* chưa chọn thế giới nào: thế giới của người chơi */
  }
  var w = world(); if (!w) return;
  /* 3 tầng: Trạm = cảnh thế giới, Test nhanh = công viên của thế giới đó, Tập luyện = phòng riêng của bạn đồng hành */
  var park = /Test(%20| )nhanh/i.test(location.pathname), kind = park ? 'park' : 'room';
  /* Phòng tập là phòng riêng của bạn đồng hành đang dùng (cả 9 bạn đều có phòng); công viên và Trạm theo thế giới đang chọn */
  var M2W = { hero: 'hero', chrono_boo: 'chrono_boo', pig: 'boo', kairos: 'kairos', lumina: 'lumina', aether: 'aether', cat_mecha: 'cat_mecha', fox_quantum: 'fox_quantum', lion_zen: 'lion_zen', dragon_gold: 'dragon_gold', kuro: 'kuro', hac_long: 'hac_long', tam_long: 'hac_long', thu_ho: 'hac_long', long_vuong: 'hac_long', bach_long: 'hac_long' };
  if (kind === 'room' && !/[?&]world=/.test(location.search) && !godOn()) {
    try { var dm = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null'), am = localStorage.getItem('kdrive_companion_pick') || localStorage.getItem('kdrive_companion') || (dm && dm.active_mascot) || 'hero'; if (M2W[am]) w = M2W[am]; } catch (e) {}
  }
  var bdPage = /ban_dong_hanh/i.test(location.pathname), per = period(), key = (bdPage ? 'world' : kind) + '_' + w + '_' + per, url = godOn() ? base + 'assets/bg/' + godFile(park ? 'test' : 'phong', per) : base + 'assets/bg/' + key + '.svg', dark = !!DARK[bdPage ? 'park_' + w + '_' + per : key] || w === 'hac_long';
  /* Phòng riêng (việc nhà) bản mới: một ảnh WebP trong suốt cho mỗi bạn (assets/scene/room_<bạn>.webp), phần trời để trống,
     phía sau là đúng lớp trời của Trạm (mặt trời, mặt trăng, sao, mây, đổi màu theo giờ thật). Hộp [trái, trên, phải, dưới] là vùng trời nhìn thấy, mặt trời/mặt trăng chạy trong hộp đó.
     Phòng kín không có trời (Cáo Lượng Tử, Hắc Long Thần) chỉ là một ảnh. Sứ Giả chưa có ảnh mới nên còn dùng ảnh cũ theo buổi. */
  var ROOMNEW = { chrono_boo: [.37, .29, .63, .52], boo: [0, 0, 1, .55], aether: [0, 0, 1, .58], cat_mecha: [0, 0, 1, .22], dragon_gold: [0, 0, 1, .5], hero: [.18, .27, .82, .48], kairos: [0, 0, 1, .57], kuro: [.2, .14, .8, .41], lion_zen: [0, 0, 1, .49], lumina: [.25, .39, .75, .68], fox_quantum: 0, hac_long: 0 };
  var newRoom = kind === 'room' && !bdPage && !godOn() && ROOMNEW.hasOwnProperty(w);
  if (newRoom) { url = base + 'assets/scene/room_' + w + '.webp'; dark = false; }
  /* Một lớp nền cố định riêng (giống cách Trạm điều phối làm), nằm dưới mọi nội dung; không phụ thuộc vào class của <html>. */
  var S = 'html:root ';
  var css =
    '#kd-wbg{position:fixed;left:0;top:0;right:0;bottom:0;z-index:-1;pointer-events:none;background:#150b2e' + (newRoom && ROOMNEW[w] ? '' : ' url(' + url + ') center bottom/cover no-repeat') + (godOn() && !godFixed() ? ';filter:' + (THAN_F[per] || '') : '') + '}' +
    '#kd-wbg #kd-scene{background:transparent}#kd-wbg::after{content:"";position:absolute;inset:0;' + (dark ? 'background:linear-gradient(180deg,rgba(10,6,28,.22),rgba(10,6,28,.06) 55%,rgba(10,6,28,.18))' : 'display:none') + '}' +
    S + ',' + S + 'body{background:transparent!important}' +
    S + 'body::before,' + S + 'body::after{display:none!important}' +
    S + '#sanctum-video,' + S + '.scene,' + S + '.grain{display:none!important}' +
    (newRoom ? ['1', '0'].map(function (on) { var P = 'html[data-ondark="' + on + '"] '; return (on === '1' ? P + '.serif-heading,' + P + '.sub-desc{color:#fff!important;text-shadow:0 1px 8px rgba(10,6,28,.7)}' + P + '.briefing-panel{backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);background:rgba(255,255,255,.93)!important}' : '') + P + '.start-title{color:' + (on === '1' ? '#fff' : '#2a1d45') + '!important;text-shadow:' + (on === '1' ? '0 2px 12px rgba(10,6,28,.75)' : '0 1px 10px rgba(255,255,255,.8)') + '}' + P + '.start-subtitle{color:' + (on === '1' ? 'rgba(255,255,255,.92)' : '#4c3688') + '!important;text-shadow:' + (on === '1' ? '0 1px 8px rgba(10,6,28,.75)' : '0 1px 8px rgba(255,255,255,.85)') + '}'; }).join('') : '') +
    (dark ? S + '.serif-heading,' + S + '.sub-desc{color:#fff!important;text-shadow:0 1px 8px rgba(10,6,28,.7)}' +
      S + '.briefing-panel{backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);background:rgba(255,255,255,.93)!important}' : '') +
    (newRoom ? '' : S + '.start-title{color:' + (dark ? '#fff' : '#2a1d45') + '!important;text-shadow:' + (dark ? '0 2px 12px rgba(10,6,28,.75)' : '0 1px 10px rgba(255,255,255,.8)') + '}' +
    S + '.start-subtitle{color:' + (dark ? 'rgba(255,255,255,.92)' : '#4c3688') + '!important;text-shadow:' + (dark ? '0 1px 8px rgba(10,6,28,.75)' : '0 1px 8px rgba(255,255,255,.85)') + '}');
  function mount() {
    if (document.getElementById('kd-wbg')) return;
    var st = document.createElement('style'); st.id = 'kd-wbg-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
    var d = document.createElement('div'); d.id = 'kd-wbg'; d.setAttribute('aria-hidden', 'true'); document.body.insertBefore(d, document.body.firstChild);
    /* lớp #kd-scene nằm trong nền: kd_weather.js gắn mưa, giông, sương, nắng nóng và gió thật của thành phố người dùng lên đây (cùng cách với Trạm điều phối) */
    var sc = document.createElement('div'); sc.id = 'kd-scene'; sc.setAttribute('data-p', per); sc.setAttribute('data-w', w); sc.setAttribute('data-t', bdPage ? 'park' : kind);   /* kind = park | room, kd_weather dùng để biết cảnh trong nhà hay ngoài trời */
    sc.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden;pointer-events:none'; d.appendChild(sc);
    document.documentElement.setAttribute('data-kd-world', w);
    if (newRoom) {
      var imgEl = null, tick = function (first) { if (imgEl && window.KDSky) KDSky.tick(imgEl, first, sc, { box: ROOMNEW[w] || null, tint: .5 }); };
      if (!ROOMNEW[w]) { document.documentElement.setAttribute('data-ondark', '1'); var pic = document.createElement('div'); pic.style.cssText = 'position:absolute;inset:0;background:url(' + url + ') center bottom/cover no-repeat'; sc.appendChild(pic); return; }
      window.KD_SCENE_API_ONLY = true;
      var sj = document.createElement('script'); sj.src = base + 'shared/kd_scene.js';
      sj.onload = function () {
        if (!window.KDSky) return;
        var sst = document.createElement('style'); sst.id = 'kd-sky-css'; sst.textContent = KDSky.css; document.head.appendChild(sst);
        imgEl = KDSky.build(w, w, 'room_', true); imgEl.style.opacity = 1; sc.insertBefore(imgEl, sc.firstChild); tick(true);
        setInterval(function () { if (!document.hidden) tick(false); }, 60000);
        document.addEventListener('visibilitychange', function () { sc.classList.toggle('paused', document.hidden); if (!document.hidden) tick(true); });
        window.addEventListener('resize', function () { tick(true); });
      };
      (document.head || document.documentElement).appendChild(sj);
    }
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  /* Kim Bảo Cổ Điện (Kuro), cổng tam quan: mỗi bài Luận đã hoàn thành trong ngày thắp sáng một lồng đèn đại (3 bài = 3 lồng). Không đọc được ảnh thì giữ ảnh gốc (cả 3 lồng sáng). */
  if (w === 'kuro' && kind === 'park' && !bdPage && !godOn() && window.fetch) {
    try {
      var ud = JSON.parse(localStorage.getItem('kdrive_user_data') || 'null') || {}, el = ud.earn_log || {}, td = new Date(), ds = td.getFullYear() + '-' + ('0' + (td.getMonth() + 1)).slice(-2) + '-' + ('0' + td.getDate()).slice(-2), lit = 0, kk;
      if (!ud.earned_date || ud.earned_date === ds) { for (kk in el) { if (kk.indexOf('luan:') === 0) lit++; } }
      lit = Math.min(3, lit);
      if (lit < 3) {
        fetch(url).then(function (r) { return r.text(); }).then(function (t) {
          for (var i = lit; i < 3; i++) t = t.replace('<g data-l="' + i + '">', '<g data-l="' + i + '" opacity=".22" style="filter:grayscale(.85)">');
          var u2 = URL.createObjectURL(new Blob([t], { type: 'image/svg+xml' })), bg = document.getElementById('kd-wbg');
          if (bg) bg.style.backgroundImage = 'url(' + u2 + ')';
        }).catch(function () {});
      }
    } catch (e) {}
  }

})();
