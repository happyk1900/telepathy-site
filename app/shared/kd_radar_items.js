/* ===== kd_radar_items.js: vật phẩm cho Radar Vũ Trụ, DÙNG CHUNG cho Cửa hàng và Radar =====
   - greet : gói lời chào (câu cổ vũ mẫu gửi cho đồng đội). Chỉ có câu soạn sẵn, không gõ tự do.
             price = số Coin; bond = mở khóa theo mối quan hệ (số ngày cùng giữ chuỗi Mushin với người đó), không bán.
             Một câu có thể là chuỗi, hoặc {t:'...', night:true} (chỉ hiện từ 22h đến 5h).
   - frame : khung ảnh quanh linh vật trên Radar.   - sweep : màu tia quét Radar của chính mình.
   - title : danh hiệu hiển thị dưới biệt danh, MỞ KHÓA theo chuỗi ngày (need = số ngày), không bán.
   Thêm món mới: thêm một dòng vào đúng nhóm bên dưới. Giá nằm ở đây, đổi một chỗ là cả app đổi. */
(function () {
  'use strict';
  if (window.KD_RADAR_ITEMS) return;
  var I = {
    greet: [
      { id: 'gr_free', name: 'Cơ bản', desc: 'Nhắc nhau những việc nhỏ mỗi ngày: nước, bước chân, tập luyện, giấc ngủ. Miễn phí cho mọi người', price: 0, lines: [
        'Nhớ uống đủ nước nhé!', 'Uống miếng nước đi bạn ơi!', 'Hôm nay đi đủ bước chưa?',
        'Nhớ đi bộ cho đủ bước nhé!', 'Tập cho nhịp tim lên một chút nhé!', 'Đứng dậy vươn vai nào!',
        'Cùng nhau tập hôm nay nhé!', 'Cố lên, mình đi cùng bạn!', 'Hít sâu một hơi cùng mình nhé.',
        'Nhớ ghi chỉ số hôm nay nhé!', 'Ngủ sớm nhé, đừng lướt nữa!', { t: 'Khuya rồi, nghỉ ngơi đi bạn ơi!', night: true },
        { t: 'Rồi nè, cảm ơn bạn nhé!', r: 1 }, { t: 'Chưa, lát nữa mình làm nhé!', r: 1 }, { t: 'Cùng làm nhé!', r: 1 }, { t: 'Cảm ơn bạn đã nhắc!', r: 1 }] },
      { id: 'gr_rival', name: 'Gói Thi đua', desc: 'Cà khịa dễ thương, rủ nhau giữ chuỗi', price: 249, lines: [
        'Mai xem ai giữ chuỗi lâu hơn!', 'Mệt mà vẫn vào đây, nể thật!', 'Cho xin vía kỷ luật nhé!',
        'Mai tớ vào Mushin trước cậu!', 'Chuỗi của bạn làm mình áp lực!', 'Hẹn bạn ở vạch đích tuần này!'] },
      { id: 'gr_soul', name: 'Gói Tri kỷ Vô Ngã', desc: 'Cho hai người cùng giữ chuỗi Mushin. Không bán', price: null, bond: 7, lines: [
        { t: 'Ngoài kia ai cũng ngủ, còn hai ta.', night: true }, 'Hai tâm hồn cùng tần số.',
        'Kỷ luật thế này, đỉnh thật!', 'Từ mai đừng hòng trốn tập!',
        'Có bạn cùng tần số, Mushin nhẹ hẳn.', 'Cảm ơn vì cùng mình giữ chuỗi.'] }
    ],
    frame: [
      { id: 'fr_scale0', name: 'Khung Vảy Sơ Khai', desc: 'Quà mở gói thành viên lần đầu. Viền vảy đồng vàng', price: null, gift: true, cls: 'kdf-scale0' },
      { id: 'dn_khung7', name: 'Khung Đồng đội Vảy Sơ Khai (Ngọc Bích)', desc: 'Điện Danh Dự, 7 ngày Vô Ngã. Viền ngọc bích', price: null, gift: true, cls: 'kdf-jade' },
      { id: 'dn_khung60', name: 'Khung Avatar Hư Không Tĩnh Lặng', desc: 'Điện Danh Dự, 60 ngày Vô Ngã. Viền chàm đen', price: null, gift: true, cls: 'kdf-still' },
      { id: 'fr_dn_gold', name: 'Khung Thần Thoại Hoàng Kim', desc: 'Điện Danh Dự, chế độ A và C. Viền vàng rồng', price: null, gift: true, cls: 'kdf-myth' },
      { id: 'fr_dn_plat', name: 'Khung Bạch Kim Sóng Kép', desc: 'Điện Danh Dự, chế độ B. Viền bạc sáng', price: null, gift: true, cls: 'kdf-dplat' },
      { id: 'fr_dn_jade', name: 'Khung Sơ Khai Ngọc Bích', desc: 'Điện Danh Dự, chế độ D. Viền ngọc bích', price: null, gift: true, cls: 'kdf-jade' },
      { id: 'fr_stone', name: 'Khung Tinh Thạch', desc: 'Viền đá quý xanh băng', price: 1500, fixed: true, cls: 'kdf-stone' },
      { id: 'fr_ruby', name: 'Khung Hồng Ngọc', desc: 'Viền đỏ hồng rực rỡ như đá quý, nhịp sáng chậm', price: 3500, fixed: true, cls: 'kdf-ruby' },
      { id: 'fr_diamond', name: 'Khung Kim Cương', desc: 'Viền trắng xanh lấp lánh như tia sáng cắt kim cương', price: 3500, fixed: true, cls: 'kdf-diamond' },
      { id: 'fr_royal', name: 'Khung Hoàng Gia', desc: 'Ba vòng vàng và tím, tỏa sáng như huy chương danh dự', price: 6000, fixed: true, cls: 'kdf-royal' },
      { id: 'fr_void', name: 'Ngọn Lửa Hư Không', desc: 'Lửa tím lam quanh avatar, khung cao cấp nhất', price: 10000, fixed: true, cls: 'kdf-void' },
      { id: 'fr_gold', name: 'Khung Vàng', desc: 'Viền vàng ấm, tỏa sáng nhẹ quanh linh vật', price: 400, fixed: true, cls: 'kdf-gold' },
      { id: 'fr_violet', name: 'Khung Tím Lượng Tử', desc: 'Viền tím huyền ảo hợp màu vũ trụ', price: 800, fixed: true, cls: 'kdf-violet' },
      { id: 'fr_neon', name: 'Khung Neon', desc: 'Viền xanh neon nhịp thở như đèn ngoài phố', price: 1000, fixed: true, cls: 'kdf-neon' },
      { id: 'fr_silver', name: 'Khung Bạc Sao', desc: 'Viền bạc sáng, thanh lịch và tinh tế', price: 299, cls: 'kdf-silver', hidden: true },
      { id: 'fr_emerald', name: 'Khung Ngọc Lục Bảo', desc: 'Viền xanh ngọc lấp lánh quanh linh vật', price: 449, cls: 'kdf-emerald', hidden: true },
      { id: 'fr_platinum', name: 'Khung Bạch Kim', desc: 'Ánh bạch kim nhịp thở chậm, sang trọng', price: 899, cls: 'kdf-platinum', hidden: true },
      { id: 'fr_legend', name: 'Khung Huyền Thoại', desc: 'Viền đổi sắc bảy màu liên tục', price: 5000, fixed: true, cls: 'kdf-legend' }
    ],
    sweep: [
      { id: 'dn_fan', name: 'Sóng Xung Kích Rẻ Quạt', desc: 'Điện Danh Dự, 39 ngày Vô Ngã. Tia quét xòe như rẻ quạt', price: null, gift: true, cls: 'kds-fan' },
      { id: 'sw_quartz', name: 'Tia Quét Thạch Anh', desc: 'Tia quét trắng ngà, mặc định', price: 0, cls: 'kds-quartz' },
      { id: 'sw_wave', name: 'Quạt Sóng Âm', desc: 'Cánh quạt quét kèm các vòng sóng âm lan theo tia quét', price: 2000, fixed: true, cls: 'kds-wave' },
      { id: 'sw_vortex', name: 'Lốc Xoáy Hư Không', desc: 'Hai cánh xoáy tím và lam ngọc quét ngược chiều nhau', price: 4500, fixed: true, cls: 'kds-vortex' },
      { id: 'sw_dragon', name: 'Xung Kích Thần Long', desc: 'Tia quét vàng tím sắc như vuốt rồng, mép dẫn đầu sáng chói', price: 8000, fixed: true, cls: 'kds-dragon' },
      { id: 'sw_aurora', name: 'Tia Cực Quang', desc: 'Dải xanh lục, tím và hồng như cực quang', price: 600, fixed: true, cls: 'kds-aurora' },
      { id: 'sw_gold', name: 'Tia Hoàng Kim', desc: 'Tia quét ánh vàng như nắng sớm', price: 600, fixed: true, cls: 'kds-gold' }
    ],
    core: [
      { id: 'co_default', name: 'Lõi Mặc Định', desc: 'Đĩa sáng theo màu thế giới của bạn đồng hành', price: 0, cls: '' },
      { id: 'co_amber', name: 'Lõi Hổ Phách', desc: 'Giọt hổ phách vàng cam, sáng ấm và thở chậm như đèn lồng', price: 500, fixed: true, cls: 'kdc-amber' },
      { id: 'co_pulse', name: 'Xung Nhịp Tim', desc: 'Lõi hồng neon đập theo nhịp', price: 1200, fixed: true, cls: 'kdc-pulse' },
      { id: 'co_nova', name: 'Mặt Trời Siêu Tân Tinh', desc: 'Lõi trắng vàng như sao sắp nổ', price: 3000, fixed: true, cls: 'kdc-nova' },
      { id: 'co_ice', name: 'Băng Lam Ngọc', desc: 'Tinh thể băng lam ngọc nhiều mặt cắt, ánh lạnh lấp lánh', price: 5000, fixed: true, cls: 'kdc-ice' },
      { id: 'co_hole', name: 'Hố Đen Hư Không', desc: 'Hố đen xoay, sóng tím lan ra. Có Hắc Long Thần là dùng được', price: 10000, fixed: true, alt: 'hac_long', cls: 'kdc-hole' }
    ],
    wave: [
      { id: 'wv_normal', name: 'Sóng Thường', desc: 'Một vòng sóng nhẹ lan ra khi bạn bấm "Gửi sóng kết nối"', price: 0, cls: 'kdw-normal' },
      { id: 'wv_gold', name: 'Sóng Hoàng Kim', desc: 'Hai vòng sóng vàng ấm lan ra như nắng sớm', price: 600, fixed: true, cls: 'kdw-gold' },
      { id: 'wv_cyan', name: 'Chấn Động Lam Ngọc', desc: 'Ba vòng sóng lam ngọc nối nhau', price: 2000, fixed: true, cls: 'kdw-cyan' },
      { id: 'wv_dragon', name: 'Long Hống Hư Không', desc: 'Sóng xung kích tím kèm tia chớp và tiếng rung như rồng gầm', price: 6000, fixed: true, cls: 'kdw-dragon' }
    ],
    pcard: [
      { id: 'pc_default', name: 'Thẻ Mặc Định', desc: 'Giao diện thẻ thông tin chuẩn khi người khác bấm vào bạn', price: 0, cls: '' },
      { id: 'pc_glass', name: 'Thẻ Kính Mờ', desc: 'Thẻ kính trong mờ, viền sáng nhẹ, hợp mọi nhân vật', price: 1000, fixed: true, cls: 'kdp-glass' },
      { id: 'pc_obsidian', name: 'Kính Khói Obsidian', desc: 'Thẻ kính đen khói, ánh tím mờ', price: 3000, fixed: true, cls: 'kdp-obsidian' },
      { id: 'pc_dragon', name: 'Thẻ Vảy Rồng', desc: 'Nền vảy rồng xếp lớp, viền vàng, góc thẻ có ánh tím', price: 8000, fixed: true, cls: 'kdp-dragon' }
    ],
    orb: [
      { id: 'ob_default', name: 'Vảy Mặc Định', desc: 'Mảnh vảy Hắc Long Thần theo màu nhân vật của bạn', price: 0, cls: 'kdo-scale0' },
      { id: 'ob_moon', name: 'Trăng Sữa', desc: 'Quả cầu như vầng trăng ngọc trai, có hố nhỏ và ánh sáng dịu', price: 149, cls: 'kdo-moon' },
      { id: 'ob_dew', name: 'Giọt Sương Cầu Vồng', desc: 'Quả cầu thủy tinh trong, ánh cầu vồng trôi chậm bên trong', price: 299, cls: 'kdo-dew' },
      { id: 'ob_aurora', name: 'Cực Quang Đêm', desc: 'Dải cực quang xanh lục và tím uốn lượn trong quả cầu đêm', price: 499, cls: 'kdo-aurora' },
      { id: 'ob_saturn', name: 'Hành Tinh Vành Đai', desc: 'Hành tinh vàng cam có vành đai sáng nghiêng quanh thân', price: 799, cls: 'kdo-saturn' },
      { id: 'ob_sleepy', name: 'Quả Cầu Ngái Ngủ', desc: 'Quả cầu lim dim gật gù, cười khi bạn làm đủ 3 bài Tam Luân', price: 999, cls: 'kdo-sleepy', face: 'sleepy' },
      { id: 'ob_plasma', name: 'Quả Cầu Plasma', desc: 'Tia điện hồng xanh như quả cầu plasma', price: 1199, cls: 'kdo-plasma' },
      { id: 'ob_crescent', name: 'Mặt Trăng Khuyết Quay Chậm', desc: 'Vầng trăng khuyết có bề mặt xoay 3D thật chậm trong đêm', price: 1299, cls: 'kdo-crescent', capt: true },
      { id: 'ob_galaxy', name: 'Thiên Hà Xoáy', desc: 'Cánh tay thiên hà tím xanh xoay quanh lõi sáng', price: 1599, cls: 'kdo-galaxy' },
      { id: 'ob_curious', name: 'Quả Cầu Mắt Tròn Tò Mò', desc: 'Cặp mắt tròn nhìn theo ngón tay, cười híp mắt khi đủ 3 bài', price: 1999, cls: 'kdo-curious', face: 'curious' },
      { id: 'ob_disco', name: 'Quả Cầu Disco', desc: 'Mặt gương lấp lánh, ánh đèn bảy màu quét liên tục', price: 2199, cls: 'kdo-disco' },
      { id: 'ob_storm', name: 'Hành Tinh Bão Lửa', desc: 'Hành tinh đỏ cam, vành lửa cuộn sóng', price: 2599, cls: 'kdo-storm', capt: true },
      { id: 'ob_sun', name: 'Mặt Trời Rực Lửa', desc: 'Lõi vàng rực, vành lửa tỏa tia xoay chậm quanh quả cầu', price: 2999, cls: 'kdo-sun' },
      { id: 'ob_legend', name: 'Vũ Trụ Bảy Sắc', desc: 'Cấp Huyền Thoại. Thân tinh vân, vành sáng bảy màu xoay', price: 4499, cls: 'kdo-legend' },
      { id: 'ob_radiant', name: 'Quả Cầu Rạng Rỡ Vô Ngã', desc: 'Cấp Huyền Thoại. Gương mặt bình thản, cười và tỏa hào quang khi bạn đạt Vô Ngã', price: 4999, cls: 'kdo-radiant', face: 'radiant' }
    ],
    mini: [
      { id: 'mn_sprout', name: 'Chồi Non Ý Thức', desc: 'Chồi xanh nhỏ trên đầu avatar.', price: 40, fixed: true, cls: 'kdm-sprout' },
      { id: 'mn_star', name: 'Ngôi Sao Lượng Tử', desc: 'Hai ngôi sao nhỏ lấp lánh bên vai avatar.', price: 60, fixed: true, cls: 'kdm-star' },
      { id: 'mn_firefly', name: 'Đom Đóm Tinh Vân', desc: 'Ba đốm sáng xanh lục bay chậm quanh avatar.', price: 70, fixed: true, cls: 'kdm-firefly' },
      { id: 'mn_breath', name: 'Vòng Sóng Nhịp Thở', desc: 'Vòng sáng phồng xẹp theo nhịp thở.', price: 80, fixed: true, cls: 'kdm-breath' },
      { id: 'mn_halo', name: 'Vòng Halo Neon', desc: 'Vòng sáng neon lơ lửng phía trên đầu avatar.', price: 90, fixed: true, cls: 'kdm-halo' },
      { id: 'mn_fire', name: 'Pháo Hoa Mini', desc: 'Những tia pháo hoa nhỏ nổ nhẹ bên avatar mỗi vài giây.', price: 100, fixed: true, cls: 'kdm-fire' },
      { id: 'mn_rainbow', name: 'Sao Thất Sắc', desc: 'Ba ngôi sao bảy sắc quanh vai avatar.', price: 180, fixed: true, cls: 'kdm-rainbow' },
      { id: 'mn_bubble', name: 'Bong Bóng Lượng Tử', desc: 'Những bong bóng trong suốt bay lên từ avatar.', price: 110, fixed: true, cls: 'kdm-bubble' }
    ],
    /* HIỆU ỨNG NHÂN VẬT: lớp hiệu ứng lớn bao cả người (khác "mini" là món nhỏ ở đầu và vai). Chỉ bán ở Cửa hàng, đeo cùng mini được. Vẽ bằng CSS (xem kdx-*) */
    fx: [
      { id: 'fx_sen', name: 'Hoa Sen Nở', desc: 'Đóa sen hồng nở dưới chân, hạt sáng bay lên chậm.', price: 499, fixed: true, cls: 'kdx-sen', tier: 'Thường' },
      { id: 'fx_nhac', name: 'Nhịp Nhạc Neon', desc: 'Vòng sóng âm neon nhảy theo nhịp quanh người, đổi màu liên tục.', price: 799, fixed: true, cls: 'kdx-nhac', tier: 'Hiếm' },
      { id: 'fx_hanhtinh', name: 'Vành Hành Tinh', desc: 'Quỹ đạo sáng quanh người, hành tinh và mặt trăng quay vòng, lúc trước lúc sau.', price: 999, fixed: true, cls: 'kdx-ht', tier: 'Hiếm' },
      { id: 'fx_ngan', name: 'Sương Ngân Hà', desc: 'Dải tinh vân tím xanh xoay quanh người, sao nhấp nháy.', price: 1199, fixed: true, cls: 'kdx-ng', tier: 'Hiếm' },
      { id: 'fx_lua', name: 'Lửa Rồng', desc: 'Ngọn lửa vàng đỏ bùng quanh chân, tàn lửa bay lên.', price: 1599, fixed: true, cls: 'kdx-lua', tier: 'Cao cấp' },
      { id: 'fx_canh', name: 'Cánh Sao', desc: 'Hai cặp cánh ánh sáng vàng tím vỗ chậm sau lưng, vòng hào quang trên đầu.', price: 1999, fixed: true, cls: 'kdx-canh', tier: 'Cao cấp' },
      { id: 'fx_luongtu', name: 'Lượng Tử Xoay', desc: 'Ba vòng quỹ đạo lượng tử xoay nhiều chiều quanh người, hạt sáng chạy theo.', price: 2499, fixed: true, cls: 'kdx-lt', tier: 'Cao cấp' }
    ],
    title: [
      { id: 'dn_giunhip', name: 'Chiến Binh Giữ Nhịp', desc: 'Phần thưởng Điện Danh Dự, chuỗi chăm chỉ 14 ngày', gift: true },
      { id: 'ti_open', name: 'Người Mở Cửa', desc: 'Quà tặng khi mở gói thành viên lần đầu', gift: true },
      { id: 'ti_3', name: 'Khởi Động', desc: 'Giữ chuỗi chăm chỉ 3 ngày liên tiếp', need: 3 },
      { id: 'ti_7', name: 'Giữ Nhịp', desc: 'Giữ chuỗi chăm chỉ 7 ngày liên tiếp', need: 7 },
      { id: 'ti_14', name: 'Kiên Định', desc: 'Giữ chuỗi chăm chỉ 14 ngày liên tiếp', need: 14 },
      { id: 'ti_30', name: 'Kỷ Luật Thép', desc: 'Giữ chuỗi chăm chỉ 30 ngày liên tiếp', need: 30 },
      { id: 'ti_39', name: 'Hành Giả Khai Mở', desc: 'Đạt 39 ngày Vô Ngã', gift: true },
      { id: 'ti_79', name: 'Long Hồn Chiến Binh', desc: 'Đạt 79 ngày Vô Ngã', gift: true },
      { id: 'ti_99', name: 'Đại Kiếm Thánh Vô Ngã', desc: 'Đạt 99 ngày Vô Ngã', gift: true },
      { id: 'ti_hl', name: 'Hộp quà bí ẩn', desc: 'Quà khi đủ ngày Vô Ngã, bên trong là vật phẩm độc bản', gift: true }
    ]
  };
  var PM = window.KD_RADAR_MUL || (window.KD_RADAR_MUL = 0.4);
  Object.keys(I).forEach(function (g) { I[g].forEach(function (x) { if (!x.fixed && typeof x.price === 'number' && x.price > 0) x.price = Math.round(x.price * PM / 5) * 5; }); });
  /* quả cầu trang trí đắt nhất: giá chốt riêng trong khoảng 1.500 đến 3.500 Coin */
  var ORB_PRICE = { ob_sun: 1500, ob_storm: 1300, ob_legend: 2500, ob_radiant: 3500 };
  I.orb.forEach(function (x) { if (ORB_PRICE[x.id]) x.price = ORB_PRICE[x.id]; });
  var SLOTS = ['greet', 'frame', 'sweep', 'core', 'wave', 'pcard', 'mini', 'fx', 'title'];   /* 'orb' (quả cầu Radar) đã bỏ khỏi cửa hàng và tủ đồ; dữ liệu giữ để máy cũ không lỗi */
  function all() { var o = []; SLOTS.forEach(function (s) { I[s].forEach(function (x) { x.slot = s; o.push(x); }); }); return o; }
  function find(id) { var a = all(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function isNight(h) { return window.KDClock ? window.KDClock.isNight(h) : (h >= 23 || h < 5); }
  /* các câu dùng được: gói miễn phí + gói đã mua + gói Tri kỷ nếu hai người đã đủ ngày bên nhau */
  function pool(owned, bondDays, hour) {
    var out = [];
    I.greet.forEach(function (p) {
      var ok = p.price === 0 || (owned && owned.indexOf(p.id) >= 0) || (p.bond && bondDays >= p.bond);
      if (!ok) return;
      p.lines.forEach(function (l) { if (typeof l === 'string') out.push(l); else if (!l.r && (!l.night || isNight(hour))) out.push(l.t); });
    });
    return out;
  }
  function lineText(l) { return typeof l === 'string' ? l : l.t; }

  var CSS = '' +
    '.kdf-scale0{border-color:#f0a145!important;box-shadow:0 0 0 3px rgba(240,161,69,.4),0 0 0 6px rgba(255,214,130,.22),0 0 14px rgba(255,200,110,.7)!important}' +
    '.kdf-gold{border-color:#ffd54a!important;box-shadow:0 0 0 3px rgba(255,213,74,.35),0 0 14px rgba(255,213,74,.65)!important}' +
    '.kdf-violet{border-color:#b794ff!important;box-shadow:0 0 0 3px rgba(183,148,255,.35),0 0 16px rgba(160,120,255,.7)!important}' +
    '.kdf-neon{border-color:#5bf0ff!important;box-shadow:0 0 0 2px rgba(91,240,255,.4),0 0 14px rgba(91,240,255,.8)!important;animation:kdfNeon 2.2s ease-in-out infinite}' +
    '@keyframes kdfNeon{50%{box-shadow:0 0 0 3px rgba(91,240,255,.55),0 0 22px rgba(91,240,255,1)}}' +
    '.kds-aurora{background:conic-gradient(from 0deg,rgba(80,255,200,0) 0deg,rgba(80,255,200,0) 240deg,rgba(80,230,210,.14) 290deg,rgba(150,120,255,.3) 330deg,rgba(255,150,220,.6) 359deg,rgba(255,255,255,0) 360deg)!important}' +
    '.kds-gold{background:conic-gradient(from 0deg,rgba(255,200,90,0) 0deg,rgba(255,200,90,0) 240deg,rgba(255,200,90,.16) 295deg,rgba(255,213,74,.34) 335deg,rgba(255,244,190,.68) 359deg,rgba(255,255,255,0) 360deg)!important}' +
    '.kdf-silver{border-color:#dfe5f2!important;box-shadow:0 0 0 3px rgba(223,229,242,.35),0 0 12px rgba(223,229,242,.55)!important}' +
    '.kdf-emerald{border-color:#34d399!important;box-shadow:0 0 0 3px rgba(52,211,153,.35),0 0 16px rgba(16,185,129,.7)!important}' +
    '.kdf-ruby{border-color:#fb7185!important;box-shadow:0 0 0 3px rgba(251,113,133,.35),0 0 16px rgba(244,63,94,.7)!important}' +
    '.kdf-platinum{border-color:#f1f5ff!important;box-shadow:0 0 0 3px rgba(241,245,255,.5),0 0 18px rgba(200,215,255,.85)!important;animation:kdfPlat 3s ease-in-out infinite}' +
    '@keyframes kdfPlat{50%{box-shadow:0 0 0 4px rgba(255,255,255,.8),0 0 26px rgba(190,210,255,1)}}' +
    '.kdf-diamond{border-color:#9be9ff!important;box-shadow:0 0 0 2px #fff,0 0 0 5px rgba(125,227,255,.55),0 0 20px rgba(125,227,255,.9)!important;animation:kdfDia 2.4s ease-in-out infinite}' +
    '@keyframes kdfDia{50%{box-shadow:0 0 0 2px #fff,0 0 0 6px rgba(180,240,255,.8),0 0 30px rgba(180,240,255,1)}}' +
    '.kdf-royal{border-color:#f5c542!important;box-shadow:0 0 0 2px #1a1240,0 0 0 5px #f5c542,0 0 0 7px rgba(155,100,255,.8),0 0 22px rgba(245,197,66,.85)!important;animation:kdfRoy 3s ease-in-out infinite}' +
    '@keyframes kdfRoy{50%{box-shadow:0 0 0 2px #1a1240,0 0 0 5px #ffd96a,0 0 0 7px rgba(190,140,255,.95),0 0 32px rgba(255,217,106,1)}}' +
    '.kdf-legend{border-color:#ff9ad5!important;box-shadow:0 0 0 3px rgba(255,154,213,.5),0 0 20px #ff9ad5!important;animation:kdfLeg 5s linear infinite}' +
    '@keyframes kdfLeg{0%,100%{border-color:#ff9ad5;box-shadow:0 0 0 3px rgba(255,154,213,.5),0 0 22px #ff9ad5}20%{border-color:#ffd54a;box-shadow:0 0 0 3px rgba(255,213,74,.5),0 0 22px #ffd54a}40%{border-color:#7dffb0;box-shadow:0 0 0 3px rgba(125,255,176,.5),0 0 22px #7dffb0}60%{border-color:#5bf0ff;box-shadow:0 0 0 3px rgba(91,240,255,.5),0 0 22px #5bf0ff}80%{border-color:#b794ff;box-shadow:0 0 0 3px rgba(183,148,255,.5),0 0 22px #b794ff}}' +
    '.kdf-stone{border-color:#a5d4ff!important;box-shadow:0 0 0 2px #fff,0 0 0 4px rgba(150,200,255,.55),0 0 14px rgba(120,180,255,.75)!important}' +
    '.kdf-myth{border-color:#ffd96a!important;box-shadow:0 0 0 2px #2a1450,0 0 0 4px #f5c542,0 0 18px 3px #A855F7,0 0 30px rgba(245,197,66,.6)!important;animation:kdfVoid 1.4s ease-in-out infinite}' +
    '.kdf-dplat{border-color:#eef2ff!important;box-shadow:0 0 0 2px rgba(255,255,255,.85),0 0 0 6px rgba(190,205,240,.5),0 0 18px rgba(200,215,255,.9)!important;animation:kdfPlat 3s ease-in-out infinite}' +
    '.kdf-still{border-color:#cfd6ff!important;box-shadow:0 0 0 3px #0b0b24,0 0 0 4px rgba(207,214,255,.6),0 0 16px rgba(150,160,255,.5)!important;animation:kdfStill 5s ease-in-out infinite}@keyframes kdfStill{50%{box-shadow:0 0 0 3px #0b0b24,0 0 0 4px rgba(255,255,255,.95),0 0 26px rgba(190,200,255,.85)}}' +
    '.kdf-jade{border-color:#3fb89a!important;box-shadow:0 0 0 3px rgba(63,184,154,.4),0 0 8px rgba(63,184,154,.5)!important}' +
    '.kdf-void{border-color:#e9d5ff!important;box-shadow:0 0 0 2px rgba(168,85,247,.6),0 0 18px 3px #A855F7,0 0 30px rgba(6,182,212,.45)!important;animation:kdfVoid 1.4s ease-in-out infinite}' +
    '@keyframes kdfVoid{50%{box-shadow:0 0 0 3px rgba(6,182,212,.7),0 0 26px 5px #A855F7,0 0 40px rgba(6,182,212,.6)}}' +
    '.kds-quartz{background:conic-gradient(from 0deg,rgba(230,245,255,0) 0deg,rgba(230,245,255,0) 252deg,rgba(220,240,255,.12) 312deg,rgba(255,255,255,.5) 359deg,rgba(255,255,255,0) 360deg)!important}' +
    '.kds-fan{background:conic-gradient(from 0deg,rgba(6,182,212,0) 0deg,rgba(6,182,212,0) 214deg,rgba(6,182,212,.18) 250deg,rgba(127,240,255,.5) 300deg,rgba(255,255,255,.85) 359deg,rgba(255,255,255,0) 360deg)!important;-webkit-mask:repeating-conic-gradient(from 0deg,#000 0 5deg,rgba(0,0,0,.25) 5deg 7deg);mask:repeating-conic-gradient(from 0deg,#000 0 5deg,rgba(0,0,0,.25) 5deg 7deg)}' +
    '.kds-wave{background:conic-gradient(from 0deg,rgba(90,220,255,0) 0deg,rgba(90,220,255,0) 262deg,rgba(90,220,255,.2) 318deg,rgba(190,245,255,.62) 359deg,rgba(255,255,255,0) 360deg)!important;-webkit-mask:repeating-radial-gradient(circle,#000 0 7px,rgba(0,0,0,.28) 7px 14px);mask:repeating-radial-gradient(circle,#000 0 7px,rgba(0,0,0,.28) 7px 14px)}' +
    '.kds-vortex{background:conic-gradient(from 0deg,rgba(168,85,247,0) 0deg,rgba(168,85,247,0) 120deg,rgba(168,85,247,.28) 150deg,rgba(6,182,212,.6) 179deg,rgba(255,255,255,0) 180deg,rgba(6,182,212,0) 300deg,rgba(6,182,212,.28) 330deg,rgba(168,85,247,.65) 359deg,rgba(255,255,255,0) 360deg)!important}' +
    '.kds-dragon{background:conic-gradient(from 0deg,rgba(255,200,90,0) 0deg,rgba(255,200,90,0) 236deg,rgba(168,85,247,.22) 290deg,rgba(255,200,90,.5) 340deg,rgba(255,240,170,.92) 358deg,rgba(255,255,255,0) 360deg)!important;-webkit-mask:radial-gradient(circle,transparent 8%,#000 14%);mask:radial-gradient(circle,transparent 8%,#000 14%)}' +
    '.kdr-core[class*=kdc-]{border-radius:50%}' +
    '.kdr-core.kdc-nova{background:radial-gradient(circle,#fff 0,#fff6c0 30%,#ffc93a 58%,#ff7a1a 100%)!important;box-shadow:0 0 30px 8px rgba(255,200,80,.8),0 0 70px 16px rgba(255,120,40,.4)!important}' +
    '.kdr-core.kdc-nova::before{content:"";position:absolute;inset:-70%;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,220,120,.9) 0 3deg,transparent 3deg 22deg);-webkit-mask:radial-gradient(circle,transparent 28%,#000 34%,transparent 68%);mask:radial-gradient(circle,transparent 28%,#000 34%,transparent 68%);animation:kdoSpin 14s linear infinite;pointer-events:none}' +
    '.kdr-core.kdc-ice{background:conic-gradient(from 20deg,#e6fbff,#7fe7ff 18%,#1aa7d6 34%,#d7f7ff 50%,#4bd0f0 66%,#0e7fb0 82%,#e6fbff)!important;border-radius:22%!important;transform:translate(-50%,-50%) rotate(45deg);box-shadow:0 0 26px 6px rgba(80,210,255,.7),0 0 60px 12px rgba(6,182,212,.35)!important;animation:kdcIce 4s ease-in-out infinite!important}' +
    '@keyframes kdcIce{50%{box-shadow:0 0 36px 10px rgba(150,240,255,.85),0 0 80px 16px rgba(6,182,212,.4)}}' +
    '.kdr-core.kdc-hole{background:radial-gradient(circle,#000 0,#000 40%,#0d0226 60%,rgba(168,85,247,.55) 78%,rgba(168,85,247,0) 100%)!important;box-shadow:0 0 30px 6px rgba(168,85,247,.55),0 0 80px 16px rgba(6,182,212,.18)!important;animation:kdrBreath 3.6s ease-in-out infinite,kdrShock 3.2s ease-out infinite!important}' +
    '.kdr-core.kdc-hole::before{content:"";position:absolute;inset:-34%;border-radius:50%;background:conic-gradient(from 0deg,#A855F7,#06B6D4 18%,rgba(0,0,0,0) 38%,#A855F7 62%,rgba(0,0,0,0) 82%,#A855F7);-webkit-mask:radial-gradient(circle,transparent 36%,#000 40%,#000 58%,transparent 66%);mask:radial-gradient(circle,transparent 36%,#000 40%,#000 58%,transparent 66%);animation:kdoSpin 4.5s linear infinite;opacity:.85}' +
    '.kdr-core.kdc-hole::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid rgba(168,85,247,.7);animation:kdrWaveR 3.2s ease-out infinite}' +
    '@keyframes kdrWaveR{0%{transform:scale(1);opacity:.85}100%{transform:scale(6.4);opacity:0}}' +
    '.kdr-core.kdc-amber{background:radial-gradient(circle at 36% 30%,#fff3c4,#ffc04d 50%,#d9731a)!important;box-shadow:0 0 26px 6px rgba(255,170,60,.75),0 0 60px 12px rgba(255,120,30,.3)!important}' +
    '.kdr-core.kdc-pulse{background:radial-gradient(circle,#fff 0,#ffb3e6 26%,#ff3fb4 62%,#7a0a5a 100%)!important;box-shadow:0 0 28px 8px rgba(255,63,180,.7),0 0 70px 14px rgba(255,63,180,.28)!important;animation:kdcBeat 1.1s ease-in-out infinite!important}' +
    '@keyframes kdcBeat{0%,100%{transform:translate(-50%,-50%) scale(1)}15%{transform:translate(-50%,-50%) scale(1.16)}30%{transform:translate(-50%,-50%) scale(1)}45%{transform:translate(-50%,-50%) scale(1.1)}}' +
    '.kdw-fx.kdw-gold i{border-color:#ffd54a;box-shadow:0 0 12px rgba(255,213,74,.9);animation:kdwRing 1.5s ease-out forwards}.kdw-fx.kdw-gold i:nth-child(2){animation-delay:.3s}.kdw-fx.kdw-gold i:nth-child(3){display:none}' +
    '.kdr-card.kdp-glass{background:rgba(255,255,255,.14)!important;border:1px solid rgba(255,255,255,.55)!important;box-shadow:0 0 22px rgba(190,170,255,.35),inset 0 0 24px rgba(255,255,255,.12)!important;color:#fff!important}.kdr-card.kdp-glass *{color:inherit}' +
    '.kdw-fx{position:absolute;left:50%;top:50%;width:19%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:3}' +
    '.kdw-fx i{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(220,210,255,.9);opacity:0}' +
    '.kdw-normal i{animation:kdwRing 1.3s ease-out forwards}' +
    '.kdw-cyan i{border-color:#5bf0ff;box-shadow:0 0 12px #5bf0ff;animation:kdwRing 1.5s ease-out forwards}.kdw-cyan i:nth-child(2){animation-delay:.25s}.kdw-cyan i:nth-child(3){animation-delay:.5s}' +
    '.kdw-dragon i{border-color:#A855F7;border-width:3px;box-shadow:0 0 18px #A855F7,0 0 30px rgba(6,182,212,.6);animation:kdwRing 1.7s cubic-bezier(.2,.7,.2,1) forwards}.kdw-dragon i:nth-child(2){border-color:#06B6D4;animation-delay:.2s}.kdw-dragon i:nth-child(3){border-color:#e9d5ff;animation-delay:.4s}' +
    '.pv-wv{overflow:hidden}.pv-wv .kdw-fx i{animation-name:kdwRingS!important}@keyframes kdwRingS{0%{transform:scale(1);opacity:.95}100%{transform:scale(2.7);opacity:0}}' +
    '@keyframes kdwRing{0%{transform:scale(1);opacity:.95}100%{transform:scale(7);opacity:0}}' +
    '.kdw-shake{animation:kdwShake .5s linear 2}@keyframes kdwShake{0%,100%{transform:translate(0)}25%{transform:translate(-3px,1px)}50%{transform:translate(3px,-1px)}75%{transform:translate(-2px,-2px)}}' +
    '.kdw-flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,rgba(220,200,255,.55),rgba(168,85,247,.2) 40%,transparent 70%);opacity:0;pointer-events:none;z-index:3;animation:kdwFlash .6s ease-out forwards}@keyframes kdwFlash{20%{opacity:1}100%{opacity:0}}' +
    '.kdr-card.kdp-obsidian{background:linear-gradient(160deg,rgba(24,16,40,.96),rgba(8,5,18,.98))!important;border:1px solid rgba(190,170,255,.55)!important;box-shadow:0 0 0 1px rgba(0,0,0,.6),0 0 26px rgba(120,90,220,.35),inset 0 0 34px rgba(100,70,200,.18)!important;color:#efe8ff!important}' +
    '.kdr-card.kdp-dragon{background:repeating-radial-gradient(circle at 50% 100%,rgba(255,200,90,.16) 0 2px,transparent 2px 11px),linear-gradient(160deg,#1c0d3a,#0c1a2e 70%,#06121f)!important;border:2px solid #f5c542!important;box-shadow:0 0 0 2px #1a1240,0 0 22px rgba(245,197,66,.45),inset 0 0 30px rgba(168,85,247,.25)!important;color:#fdf2d0!important}' +
    '.kdr-card.kdp-obsidian *,.kdr-card.kdp-dragon *{color:inherit}' +
    '@media (prefers-reduced-motion:reduce){.kdf-void,.kdr-core.kdc-nova::before,.kdr-core.kdc-ice,.kdr-core.kdc-pulse,.kdr-core.kdc-hole::before,.kdr-core.kdc-hole::after,.kdw-fx i{animation:none}}' +
    '.kdo{position:relative;isolation:isolate;border-radius:50%}' +
    '.kdo::before{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none;z-index:-1}' +
    '.kdo .orb-title,.kdo .orb-sub{position:relative;z-index:2}' +
    /* vảy rồng mặc định: một mảnh vảy của Hắc Long Thần, viền vàng ấm xếp như vảy cá, có ánh sáng lướt nhẹ */
    '.kdo-scale0{background:radial-gradient(circle at 34% 26%,var(--s0a,#fff0c0) 0,var(--s0b,#ffd27a) 34%,var(--s0c,#f0a145) 68%,var(--s0d,#b9602a) 100%)!important}' +
    '.kdo-scale0 .orb-title,.kdo-scale0 .orb-sub{color:var(--s0t,#4a2108)!important;text-shadow:0 0 6px rgba(255,255,255,.7)}' +
    '.kdo-scale0{box-shadow:0 0 30px var(--s0g,rgba(255,200,110,.55)),inset 0 0 26px rgba(255,255,255,.22)!important;border-color:var(--s0b,rgba(255,222,150,.85))!important}' +
    '.kdo-scale0::before{background:radial-gradient(circle at 50% 100%,transparent 0 52%,rgba(255,214,130,.62) 54% 58%,transparent 60%) 0 0/36px 28px,radial-gradient(circle at 50% 100%,transparent 0 52%,rgba(255,214,130,.62) 54% 58%,transparent 60%) 18px 14px/36px 28px,linear-gradient(120deg,transparent 30%,rgba(255,255,255,.28) 46%,transparent 62%) 0 0/260% 100%;animation:kdoSheen 7s ease-in-out infinite;z-index:-1;clip-path:circle(50%);opacity:.9}' +
    '@keyframes kdoSheen{0%,100%{background-position:0 0,18px 14px,100% 0}50%{background-position:0 0,18px 14px,0% 0}}' +
    '.kdo-moon{background:radial-gradient(circle at 68% 62%,rgba(150,150,175,.35) 0 9%,transparent 10%),radial-gradient(circle at 34% 70%,rgba(150,150,175,.3) 0 6%,transparent 7%),radial-gradient(circle at 60% 24%,rgba(150,150,175,.28) 0 5%,transparent 6%),radial-gradient(circle at 35% 30%,#fff 0%,#f3f0e6 45%,#cfcbd9 100%)!important;border-color:rgba(255,255,255,.95)!important;box-shadow:0 0 34px rgba(255,248,214,.85),0 0 80px rgba(255,248,214,.35),inset -10px -12px 24px rgba(120,110,150,.35)!important}' +
    '.kdo-dew{background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.95),rgba(225,238,255,.6) 40%,rgba(185,205,255,.4))!important;border-color:rgba(255,255,255,.95)!important;box-shadow:0 0 30px rgba(190,170,255,.6),0 0 60px rgba(150,230,255,.35),inset 0 0 22px rgba(255,255,255,.8)!important}' +
    '.kdo-dew::before{background:conic-gradient(from 0deg,rgba(255,150,200,.5),rgba(150,200,255,.5),rgba(150,255,210,.5),rgba(255,230,150,.5),rgba(255,150,200,.5));animation:kdoSpin 9s linear infinite;z-index:-1}' +
    '.kdo-aurora{background:linear-gradient(160deg,#06213a,#0b3b4d 55%,#12204f)!important;border-color:rgba(130,255,210,.6)!important;box-shadow:0 0 34px rgba(80,255,190,.5),0 0 70px rgba(150,110,255,.35),inset 0 0 24px rgba(80,255,190,.3)!important}' +
    '.kdo-aurora::before{background:linear-gradient(115deg,transparent 18%,rgba(80,255,190,.65) 34%,transparent 50%),linear-gradient(70deg,transparent 40%,rgba(170,110,255,.6) 58%,transparent 74%);background-size:220% 220%;animation:kdoFlow 6s ease-in-out infinite alternate;filter:blur(5px);clip-path:circle(50%)}' +
    '.kdo-saturn{background:repeating-linear-gradient(8deg,rgba(255,255,255,.14) 0 6%,transparent 6% 13%),radial-gradient(circle at 35% 30%,#ffe9b0,#f5b85c 55%,#b3622e)!important;border-color:rgba(255,236,190,.9)!important;box-shadow:0 0 34px rgba(255,190,100,.6),inset -10px -12px 24px rgba(120,50,20,.4)!important}' +
    '.kdo-saturn::before{inset:36% -24%;border:max(3px,3.4%) solid rgba(255,238,196,.9);border-radius:50%;transform:rotate(-18deg);box-shadow:0 0 14px rgba(255,214,140,.8);z-index:-1}' +
    '.kdo-plasma{background:radial-gradient(circle at 50% 50%,#fff 0 4%,#ff7be5 11%,#6a2cff 36%,#1b0b4a 74%,#07031f)!important;border-color:rgba(255,160,255,.7)!important;box-shadow:0 0 36px rgba(255,100,230,.7),0 0 80px rgba(110,80,255,.45),inset 0 0 22px rgba(255,160,255,.35)!important}' +
    '.kdo-plasma::before{background:conic-gradient(from 0deg,transparent 0 6%,rgba(255,170,255,.95) 7%,transparent 9%,transparent 24%,rgba(150,210,255,.95) 25%,transparent 27%,transparent 42%,rgba(255,130,225,.95) 43%,transparent 45%,transparent 60%,rgba(160,225,255,.95) 61%,transparent 63%,transparent 80%,rgba(255,170,255,.95) 81%,transparent 83%);-webkit-mask:radial-gradient(circle,transparent 9%,#000 11%);mask:radial-gradient(circle,transparent 9%,#000 11%);filter:blur(1px);animation:kdoSpin 6s linear infinite,kdoFlick 1.3s steps(2) infinite;z-index:-1}' +
    '.kdo-galaxy{background:radial-gradient(circle at 50% 50%,#ffe9c8 0 6%,#8a5cff 20%,#241058 58%,#0a0524 100%)!important;border-color:rgba(190,160,255,.6)!important;box-shadow:0 0 34px rgba(140,100,255,.65),0 0 80px rgba(80,140,255,.3),inset 0 0 22px rgba(160,120,255,.35)!important}' +
    '.kdo-galaxy::before{background:conic-gradient(from 0deg,transparent 0 8%,rgba(190,150,255,.75) 18%,transparent 32%,transparent 50%,rgba(120,180,255,.7) 68%,transparent 82%);filter:blur(3px);animation:kdoSpin 16s linear infinite;z-index:-1}' +
    '.kdo-disco{background:repeating-linear-gradient(0deg,rgba(255,255,255,.4) 0 1px,transparent 1px 11%),repeating-linear-gradient(90deg,rgba(255,255,255,.4) 0 1px,transparent 1px 11%),radial-gradient(circle at 35% 30%,#fff,#c9ccd8 45%,#6f7390)!important;border-color:rgba(255,255,255,.9)!important;box-shadow:0 0 34px rgba(255,255,255,.55),0 0 70px rgba(255,120,220,.4),inset -8px -10px 22px rgba(60,60,100,.4)!important}' +
    '.kdo-disco::before{background:linear-gradient(135deg,#ff4d9d,#ffd24d,#4dffb8,#4d9dff,#c04dff);background-size:220% 220%;mix-blend-mode:color;opacity:.7;animation:kdoHue 5s linear infinite,kdoFlow 4s ease-in-out infinite alternate;z-index:-1}' +
    '.kdo-sun{background:radial-gradient(circle at 50% 50%,#fffbe0 0 14%,#ffd54a 32%,#ff8a1f 64%,#c2260f 100%)!important;border-color:rgba(255,220,120,.9)!important;box-shadow:0 0 40px rgba(255,150,40,.85),0 0 90px rgba(255,90,30,.45),inset 0 0 24px rgba(255,240,170,.5)!important}' +
    '.kdo-sun::before{inset:-14%;background:repeating-conic-gradient(from 0deg,rgba(255,170,50,.9) 0 6deg,transparent 6deg 20deg);-webkit-mask:radial-gradient(circle,transparent 52%,#000 58%,transparent 76%);mask:radial-gradient(circle,transparent 52%,#000 58%,transparent 76%);animation:kdoSpin 22s linear infinite;z-index:-1}' +
    '.kdo-legend{background:radial-gradient(circle at 35% 28%,#fff 0,#ffd6f1 16%,#b79bff 46%,#3b2a8c 100%)!important;border-color:rgba(255,255,255,.95)!important;box-shadow:0 0 40px rgba(255,150,220,.8),0 0 90px rgba(120,200,255,.5),inset 0 0 24px rgba(255,255,255,.6)!important}' +
    '.kdo-legend::before{inset:-9%;background:conic-gradient(from 0deg,#ff5d8f,#ffb84d,#fff04d,#4dff9d,#4dc9ff,#8a5dff,#ff5dd9,#ff5d8f);-webkit-mask:radial-gradient(circle,transparent 62%,#000 65%,#000 73%,transparent 76%);mask:radial-gradient(circle,transparent 62%,#000 65%,#000 73%,transparent 76%);animation:kdoSpin 7s linear infinite;z-index:-1}' +
    '.kdo-moon .orb-title,.kdo-moon .orb-sub,.kdo-dew .orb-title,.kdo-dew .orb-sub,.kdo-disco .orb-title,.kdo-disco .orb-sub{color:#2a1f5c!important;text-shadow:0 0 6px rgba(255,255,255,.7)}' +
    '.kdo-aurora .orb-title,.kdo-aurora .orb-sub,.kdo-plasma .orb-title,.kdo-plasma .orb-sub,.kdo-galaxy .orb-title,.kdo-galaxy .orb-sub,.kdo-sun .orb-title,.kdo-sun .orb-sub,.kdo-legend .orb-title,.kdo-legend .orb-sub,.kdo-saturn .orb-title,.kdo-saturn .orb-sub{color:#fff!important;text-shadow:0 1px 8px rgba(0,0,0,.55)}' +
    '.kdo-sleepy{background:radial-gradient(circle at 35% 30%,#e6e0ff,#b3a8ff 55%,#7a6be0)!important;--lidc:#bdb2ff;border-color:rgba(230,224,255,.9)!important;box-shadow:0 0 32px rgba(160,140,255,.75),0 0 70px rgba(120,100,230,.35),inset -8px -10px 20px rgba(80,60,170,.35)!important}' +
    '.kdo-curious{background:radial-gradient(circle at 35% 30%,#fff6c9,#ffd36f 55%,#ff9f5a)!important;--lidc:#ffd878;border-color:rgba(255,246,201,.95)!important;box-shadow:0 0 32px rgba(255,190,100,.75),0 0 70px rgba(255,140,80,.35),inset -8px -10px 20px rgba(200,100,40,.3)!important}' +
    '.kdo-radiant{background:radial-gradient(circle at 35% 28%,#fffdf0,#ffe9a0 45%,#ffb86b)!important;--lidc:#ffeaa6;border-color:rgba(255,253,240,.95)!important;box-shadow:0 0 36px rgba(255,210,110,.85),0 0 80px rgba(255,150,200,.4),inset -8px -10px 20px rgba(210,120,40,.3)!important}' +
    '.kdo-radiant::before{inset:-18%;background:repeating-conic-gradient(from 0deg,rgba(255,226,120,.95) 0 5deg,transparent 5deg 15deg);-webkit-mask:radial-gradient(circle,transparent 50%,#000 56%,transparent 78%);mask:radial-gradient(circle,transparent 50%,#000 56%,transparent 78%);animation:kdoSpin 18s linear infinite;z-index:-1}' +
    '.kdo-crescent{background:radial-gradient(circle at 22% 30%,rgba(120,120,150,.55) 0 7%,transparent 8%),radial-gradient(circle at 55% 62%,rgba(120,120,150,.5) 0 10%,transparent 11%),radial-gradient(circle at 80% 28%,rgba(120,120,150,.45) 0 6%,transparent 7%),radial-gradient(circle at 38% 86%,rgba(120,120,150,.45) 0 6%,transparent 7%),linear-gradient(#ece9f7,#c7c2dc)!important;background-size:200% 100%!important;background-repeat:repeat-x!important;animation:kdoRoll 46s linear infinite;border-color:rgba(230,228,255,.7)!important;box-shadow:0 0 30px rgba(200,200,255,.5),0 0 70px rgba(150,150,255,.25)!important}' +
    '.kdo-crescent::before{background:radial-gradient(circle at 112% 50%,transparent 46%,rgba(6,4,28,.88) 72%,rgba(6,4,28,.97) 100%);z-index:-1}' +
    '.kdo-storm{background:repeating-linear-gradient(14deg,rgba(255,225,130,.1) 0 7%,transparent 7% 16%),radial-gradient(circle at 38% 34%,#ffc15a,#f0561f 52%,#4a0b0b 100%)!important;border-color:rgba(255,200,120,.8)!important;box-shadow:0 0 36px rgba(255,90,30,.85),0 0 80px rgba(255,150,40,.4),inset 0 0 30px rgba(255,200,90,.5)!important}' +
    '.kdo-storm::before{inset:-22%;background:repeating-conic-gradient(from 0deg,rgba(255,190,70,.95) 0deg,rgba(255,90,25,.6) 6deg,rgba(255,60,20,0) 13deg);-webkit-mask:radial-gradient(circle,transparent 43%,#000 50%,#000 56%,transparent 72%);mask:radial-gradient(circle,transparent 43%,#000 50%,#000 56%,transparent 72%);filter:blur(3px);animation:kdoSpin 10s linear infinite,kdoFlick 1.7s steps(3) infinite;z-index:-1}' +
    '.kdo-storm .orb-title,.kdo-storm .orb-sub,.kdo-crescent .orb-title,.kdo-crescent .orb-sub{color:#fff!important;text-shadow:0 1px 8px rgba(0,0,0,.55)}' +
    '@keyframes kdoRoll{to{background-position:200% 0}}' +
    '@keyframes kdoSpin{to{transform:rotate(360deg)}}' +
    '@keyframes kdoFlow{0%{background-position:0% 30%}100%{background-position:100% 70%}}' +
    '@keyframes kdoFlick{50%{opacity:.55}}' +
    '@keyframes kdoHue{to{filter:hue-rotate(360deg)}}' +
    '@media (prefers-reduced-motion:reduce){.kdo::before{animation:none!important}}' +
    '.kdr-mini{position:absolute;inset:-8px;pointer-events:none;z-index:4;display:block}.kdr-mini b{position:absolute;display:block}' +
    '.kdm-sprout b:nth-child(1){left:50%;top:-10px;width:3px;height:19px;margin-left:-1.5px;background:#5ad06a;border-radius:2px;transform-origin:50% 100%;animation:kdmSway 3.4s ease-in-out infinite}' +
    '.kdm-sprout b:nth-child(2),.kdm-sprout b:nth-child(3){top:-11px;width:16px;height:10px;background:#86e592;transform-origin:0 100%;animation:kdmSway 3.4s ease-in-out infinite}' +
    '.kdm-sprout b:nth-child(2){left:50%;margin-left:-15px;border-radius:16px 0 16px 0;transform:rotate(-12deg)}.kdm-sprout b:nth-child(3){left:50%;margin-left:0;border-radius:0 16px 0 16px;transform:rotate(12deg)}' +
    '.kdm-star b{width:9px;height:9px;background:#ffe27a;clip-path:polygon(50% 0,62% 36%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,38% 36%);animation:kdmTw 2.2s ease-in-out infinite}' +
    '.kdm-star b:nth-child(1){right:-2px;top:0}.kdm-star b:nth-child(2){left:-1px;top:14px;width:6px;height:6px;animation-delay:.9s}.kdm-star b:nth-child(3){display:none}' +
    '.kdm-firefly b{width:4px;height:4px;border-radius:50%;background:#d6ff7a;box-shadow:0 0 6px 2px rgba(190,255,90,.8);animation:kdmFly 6s ease-in-out infinite}' +
    '.kdm-firefly b:nth-child(1){left:6px;top:8px}.kdm-firefly b:nth-child(2){right:4px;top:22px;animation-duration:7.5s;animation-delay:-2s}.kdm-firefly b:nth-child(3){left:20px;bottom:2px;animation-duration:5.2s;animation-delay:-4s}' +
    '.kdm-breath{border:2px solid rgba(120,220,255,.85);border-radius:50%;animation:kdmBr 5s ease-in-out infinite}.kdm-breath b{display:none}' +
    '.kdm-halo b:nth-child(1){left:50%;top:-4px;width:30px;height:9px;margin-left:-15px;border:2.5px solid #7ffaf0;border-radius:50%;box-shadow:0 0 8px #7ffaf0,inset 0 0 5px #7ffaf0;animation:kdmGl 2.6s ease-in-out infinite}.kdm-halo b:nth-child(n+2){display:none}' +
    '.kdm-fire b{left:50%;top:50%;width:4px;height:4px;border-radius:50%;opacity:0;animation:kdmSpark 3.2s ease-out infinite}' +
    '.kdm-fire b:nth-child(1){background:#ff7ab8;--dx:-24px;--dy:-22px}.kdm-fire b:nth-child(2){background:#ffe27a;--dx:26px;--dy:-18px;animation-delay:.12s}.kdm-fire b:nth-child(3){background:#7ffaf0;--dx:2px;--dy:-30px;animation-delay:.24s}' +
    '.kdm-bubble b{width:7px;height:7px;border-radius:50%;border:1px solid rgba(255,255,255,.8);background:rgba(160,220,255,.25);bottom:4px;opacity:0;animation:kdmBub 4.2s ease-in infinite}' +
    '.kdm-bubble b:nth-child(1){left:8px}.kdm-bubble b:nth-child(2){left:50%;animation-delay:1.4s;width:5px;height:5px}.kdm-bubble b:nth-child(3){right:6px;animation-delay:2.8s}' +
    '.kdm-rainbow b{width:11px;height:11px;overflow:hidden;clip-path:polygon(50% 0,62% 36%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,38% 36%);animation:kdmTw 2.2s ease-in-out infinite}' +
    '.kdm-rainbow b::before{content:"";position:absolute;inset:-70%;background:conic-gradient(#ff5b5b,#ffb84a,#ffe84a,#5bf08a,#5bd8ff,#5b7bff,#c15bff,#ff5b5b);animation:kdmRot 3.2s linear infinite}' +
    '.kdm-rainbow b:nth-child(1){right:-3px;top:-1px;width:12px;height:12px}.kdm-rainbow b:nth-child(2){left:-3px;top:13px;width:8px;height:8px;animation-delay:.7s}.kdm-rainbow b:nth-child(3){right:3px;bottom:-4px;width:7px;height:7px;animation-delay:1.4s}.kdm-rainbow b:nth-child(2)::before{animation-delay:-1s}.kdm-rainbow b:nth-child(3)::before{animation-delay:-2s}@keyframes kdmRot{to{transform:rotate(360deg)}}' +
    '@keyframes kdmSway{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}@keyframes kdmTw{0%,100%{opacity:.35;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}' +
    '@keyframes kdmFly{0%,100%{transform:translate(0,0);opacity:.4}25%{transform:translate(9px,-7px);opacity:1}50%{transform:translate(2px,-14px);opacity:.5}75%{transform:translate(-8px,-6px);opacity:1}}' +
    '@keyframes kdmBr{0%,100%{transform:scale(.9);opacity:.55}50%{transform:scale(1.14);opacity:1}}@keyframes kdmGl{0%,100%{opacity:.6}50%{opacity:1}}' +
    '@keyframes kdmSpark{0%,70%{transform:translate(0,0) scale(.3);opacity:0}74%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1);opacity:0}}' +
    '@keyframes kdmBub{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:.9}100%{transform:translateY(-34px) scale(1.1);opacity:0}}' +
    '@media (prefers-reduced-motion:reduce){.kdr-mini,.kdr-mini b,.kdm-rainbow b::before{animation:none!important;opacity:1}}' +
    '.kdx{position:absolute;inset:-30%;pointer-events:none;z-index:3;container-type:size;display:block;isolation:isolate}' +
    '.kdx u{position:absolute;display:block;text-decoration:none}' +
    '.kdx::before,.kdx::after{content:"";position:absolute;display:block}' +
    '@keyframes kdxPulse{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.06)}}' +
    '@keyframes kdxSpin{to{transform:rotate(360deg)}}' +
    '@keyframes kdxSpinR{to{transform:rotate(-360deg)}}' +
    '@keyframes kdxTw{0%,100%{opacity:.25;transform:scale(.55) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(45deg)}}' +
    '@keyframes kdxRise{0%{transform:translateY(8cqw);opacity:0}20%{opacity:1}100%{transform:translateY(-20cqw);opacity:0}}' +
    '.kdx-sen u:nth-child(1){left:2%;right:2%;bottom:-2cqw;height:24cqw;border-radius:50%;background:radial-gradient(ellipse,rgba(255,190,235,.95),rgba(255,120,200,.4) 48%,transparent 72%);animation:kdxPulse 3.4s ease-in-out infinite}' +
    '.kdx-sen u:nth-child(n+2){left:50%;bottom:2cqw;width:19cqw;height:31cqw;margin-left:-9.5cqw;transform-origin:50% 100%;border-radius:50% 50% 50% 50%/90% 90% 10% 10%;background:linear-gradient(to top,#ff5fae 0,#ffb4dc 48%,#fff6fb 100%);box-shadow:0 0 3.2cqw rgba(255,120,200,.85),inset 0 -3cqw 3cqw rgba(255,70,150,.4);transform:rotate(var(--r));animation:kdxBloom 4.2s ease-in-out infinite}' +
    '.kdx-sen u:nth-child(2){--r:-76deg;height:25cqw;animation-delay:-.6s}.kdx-sen u:nth-child(3){--r:-40deg;animation-delay:-1.2s}.kdx-sen u:nth-child(4){--r:0deg;height:27cqw;animation-delay:-1.8s;z-index:-1}.kdx-sen u:nth-child(5){--r:40deg;animation-delay:-1.2s}.kdx-sen u:nth-child(6){--r:76deg;height:25cqw;animation-delay:-.6s}' +
    '@keyframes kdxBloom{0%,100%{transform:rotate(var(--r)) scaleY(.9)}50%{transform:rotate(var(--r)) scaleY(1.08)}}' +
    '.kdx-sen::before{left:18%;bottom:20cqw;width:2.2cqw;height:2.2cqw;border-radius:50%;background:#fff;box-shadow:0 0 2cqw 1cqw rgba(255,160,220,.95),40cqw -6cqw 0 0 #fff,40cqw -6cqw 2cqw 1cqw rgba(255,160,220,.95),22cqw 6cqw 0 -.4cqw #ffe0f2;animation:kdxRise 5.2s ease-out infinite}' +
    '.kdx-sen::after{left:26%;bottom:14cqw;width:1.8cqw;height:1.8cqw;border-radius:50%;background:#fff;box-shadow:0 0 2cqw 1cqw rgba(255,160,220,.95),32cqw -10cqw 0 0 #fff,32cqw -10cqw 2cqw 1cqw rgba(255,160,220,.95);animation:kdxRise 6.4s ease-out -2.6s infinite}' +
    '@keyframes kdxBeatA{0%,100%{transform:scale(.93)}50%{transform:scale(1.07)}}' +
    '@keyframes kdxBeatB{0%,100%{transform:scale(1.06)}50%{transform:scale(.92)}}' +
    '@keyframes kdxHue{to{filter:hue-rotate(360deg)}}' +
    '.kdx-nhac u:nth-child(1){inset:0;background:repeating-conic-gradient(from 0deg,#35f2ff 0 2.4deg,transparent 2.4deg 7.5deg);-webkit-mask:radial-gradient(circle closest-side,transparent 65%,#000 66% 90%,transparent 91%);mask:radial-gradient(circle closest-side,transparent 65%,#000 66% 90%,transparent 91%);animation:kdxBeatA 1.05s ease-in-out infinite,kdxHue 7s linear infinite}' +
    '.kdx-nhac u:nth-child(2){inset:0;background:repeating-conic-gradient(from 3.7deg,#ff4fd8 0 2.4deg,transparent 2.4deg 7.5deg);-webkit-mask:radial-gradient(circle closest-side,transparent 65%,#000 66% 80%,transparent 81%);mask:radial-gradient(circle closest-side,transparent 65%,#000 66% 80%,transparent 81%);animation:kdxBeatB .82s ease-in-out infinite,kdxHue 7s linear -3.5s infinite}' +
    '.kdx-nhac u:nth-child(3){inset:0;background:repeating-conic-gradient(from 1.8deg,#ffe25a 0 1.2deg,transparent 1.2deg 15deg);-webkit-mask:radial-gradient(circle closest-side,transparent 65%,#000 66% 98%,transparent 99%);mask:radial-gradient(circle closest-side,transparent 65%,#000 66% 98%,transparent 99%);animation:kdxBeatA 1.5s ease-in-out -.4s infinite}' +
    '.kdx-nhac u:nth-child(4){left:10%;right:10%;bottom:2cqw;height:20cqw;border-radius:50%;background:radial-gradient(ellipse,rgba(80,240,255,.7),rgba(255,79,216,.35) 50%,transparent 72%);animation:kdxPulse 1.05s ease-in-out infinite}' +
    '.kdx-nhac u:nth-child(5){inset:12%;border-radius:50%;border:.7cqw solid rgba(255,255,255,.6);box-shadow:0 0 3cqw #35f2ff,inset 0 0 3cqw #ff4fd8;animation:kdxBeatB 1.05s ease-in-out infinite}' +
    '.kdx-nhac u:nth-child(6){display:none}' +
    '.kdx-ht{-webkit-mask:radial-gradient(circle closest-side,transparent 20.6%,#000 20.9%) center/300% 300% no-repeat;mask:radial-gradient(circle closest-side,transparent 20.6%,#000 20.9%) center/300% 300% no-repeat;mask-clip:no-clip}' +
    '.kdx-ht u:nth-child(1){left:-6%;right:-6%;top:66cqw;height:42cqw;margin-top:-21cqw;border-radius:50%;border:1.3cqw solid rgba(175,205,255,.8);box-shadow:0 0 3.5cqw rgba(120,160,255,.8),inset 0 0 3cqw rgba(120,160,255,.45);transform:rotate(-20deg)}' +
    '.kdx-ht u:nth-child(2),.kdx-ht u:nth-child(3){left:50%;top:66cqw;width:0;height:0;rotate:-20deg}' +
    '.kdx-ht u:nth-child(2)::before,.kdx-ht u:nth-child(3)::before{content:"";position:absolute;border-radius:50%;animation:kdxOx 6s cubic-bezier(.37,0,.63,1) infinite alternate,kdxOy 6s cubic-bezier(.37,0,.63,1) -3s infinite alternate}' +
    '.kdx-ht u:nth-child(2)::before{width:17cqw;height:17cqw;margin:-8.5cqw;background:radial-gradient(circle at 32% 28%,#fff6d8,#ffb347 34%,#c4511e 70%,#4a1608);box-shadow:0 0 4.5cqw rgba(255,160,70,.9)}' +
    '.kdx-ht u:nth-child(3)::before{width:9cqw;height:9cqw;margin:-4.5cqw;background:radial-gradient(circle at 32% 28%,#e8fbff,#6fd0ff 40%,#1f5fa8 80%);box-shadow:0 0 3cqw rgba(110,200,255,.9);animation-delay:-6s,-9s}' +
    '@keyframes kdxOx{from{translate:-52cqw 0}to{translate:52cqw 0}}' +
    '@keyframes kdxOy{from{transform:translateY(-21cqw) scale(.7)}to{transform:translateY(21cqw) scale(1.25)}}' +
    '.kdx-ht u:nth-child(4),.kdx-ht u:nth-child(5),.kdx-ht u:nth-child(6){width:6cqw;height:6cqw;background:#fff;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);animation:kdxTw 2.6s ease-in-out infinite}' +
    '.kdx-ht u:nth-child(4){left:7%;top:12%}.kdx-ht u:nth-child(5){right:8%;top:26%;animation-delay:-1.1s;width:4.5cqw;height:4.5cqw}.kdx-ht u:nth-child(6){right:20%;top:6%;animation-delay:-1.9s;width:3.5cqw;height:3.5cqw}' +
    '.kdx-ng u:nth-child(1),.kdx-ng u:nth-child(2){inset:0;border-radius:50%;-webkit-mask:radial-gradient(circle closest-side,transparent 58%,#000 68%,#000 80%,transparent 99%);mask:radial-gradient(circle closest-side,transparent 58%,#000 68%,#000 80%,transparent 99%)}' +
    '.kdx-ng u:nth-child(1){background:conic-gradient(from 0deg,rgba(120,70,255,0),rgba(120,70,255,.85) 14%,rgba(40,200,255,.75) 30%,rgba(255,80,200,.8) 48%,rgba(120,70,255,0) 62%,rgba(80,120,255,.7) 80%,rgba(120,70,255,0));filter:blur(.7cqw);animation:kdxSpin 20s linear infinite}' +
    '.kdx-ng u:nth-child(2){background:conic-gradient(from 90deg,rgba(255,120,220,0),rgba(255,120,220,.7) 16%,rgba(120,90,255,.7) 36%,rgba(255,120,220,0) 55%,rgba(40,220,255,.6) 76%,rgba(255,120,220,0));filter:blur(1.2cqw);transform:scale(1.06);animation:kdxSpinR 30s linear infinite}' +
    '.kdx-ng u:nth-child(3){left:6%;right:6%;bottom:0;height:26cqw;background:radial-gradient(ellipse at 50% 100%,rgba(160,100,255,.75),rgba(70,120,255,.3) 50%,transparent 72%);animation:kdxPulse 4.6s ease-in-out infinite}' +
    '.kdx-ng u:nth-child(n+4){width:7cqw;height:7cqw;background:radial-gradient(circle,#fff,#d9c7ff);clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);animation:kdxTw 2.8s ease-in-out infinite}' +
    '.kdx-ng u:nth-child(4){left:6%;top:20%}.kdx-ng u:nth-child(5){right:5%;top:34%;animation-delay:-1.2s;width:5cqw;height:5cqw}.kdx-ng u:nth-child(6){right:16%;bottom:12%;animation-delay:-2s;width:4cqw;height:4cqw}' +
    '.kdx-ng::before{left:22%;top:8%;width:1cqw;height:1cqw;border-radius:50%;background:#fff;box-shadow:0 0 1.4cqw .5cqw #cdb8ff,52cqw 12cqw 0 0 #fff,10cqw 70cqw 0 0 #fff,70cqw 62cqw 0 0 #bfe8ff,-4cqw 40cqw 0 0 #fff;animation:kdxPulse 3.2s ease-in-out infinite}' +
    '.kdx-lua u:nth-child(1){left:6%;right:6%;bottom:0;height:26cqw;border-radius:50%;background:radial-gradient(ellipse,rgba(255,170,50,.9),rgba(255,70,20,.4) 50%,transparent 74%);mix-blend-mode:screen;animation:kdxPulse 1.3s ease-in-out infinite}' +
    '.kdx-lua u:nth-child(n+2){width:var(--w);height:var(--w);border-radius:50% 0 50% 50%;background:radial-gradient(circle at 52% 68%,#fff8b0 0,#ffd23a 24%,#ff7a1a 54%,#d81e1e 86%);box-shadow:0 0 3.5cqw rgba(255,110,20,.85);transform-origin:50% 90%;transform:scale(1,1) rotate(-45deg);animation:kdxFlame var(--t) ease-in-out infinite}' +
    '.kdx-lua u:nth-child(2){--w:25cqw;--t:1.1s;left:0%;bottom:8cqw}.kdx-lua u:nth-child(3){--w:19cqw;--t:.9s;left:17%;bottom:-1cqw;animation-delay:-.3s}.kdx-lua u:nth-child(4){--w:29cqw;--t:1.25s;left:50%;margin-left:-14.5cqw;bottom:-6cqw;animation-delay:-.6s}.kdx-lua u:nth-child(5){--w:19cqw;--t:.95s;right:17%;bottom:-1cqw;animation-delay:-.5s}.kdx-lua u:nth-child(6){--w:25cqw;--t:1.15s;right:0%;bottom:8cqw;animation-delay:-.2s}' +
    '@keyframes kdxFlame{0%,100%{transform:scale(.92,.95) rotate(-45deg)}35%{transform:scale(1.04,1.24) rotate(-45deg)}70%{transform:scale(.88,1.08) rotate(-45deg)}}' +
    '.kdx-lua::before{left:14%;bottom:14cqw;width:1.6cqw;height:1.6cqw;border-radius:50%;background:#ffd36a;box-shadow:0 0 1.6cqw .6cqw #ff8a2a,56cqw -4cqw 0 0 #ffd36a,56cqw -4cqw 1.6cqw .6cqw #ff8a2a,26cqw 4cqw 0 0 #ffb347;animation:kdxRise 2.8s ease-out infinite}' +
    '.kdx-lua::after{left:22%;bottom:10cqw;width:1.3cqw;height:1.3cqw;border-radius:50%;background:#ffd36a;box-shadow:0 0 1.4cqw .5cqw #ff8a2a,44cqw -8cqw 0 0 #ffd36a,44cqw -8cqw 1.4cqw .5cqw #ff8a2a;animation:kdxRise 3.6s ease-out -1.4s infinite}' +
    '.kdx-canh{filter:drop-shadow(0 0 1.8cqw rgba(255,215,120,.85))}' +
    '.kdx-canh u:nth-child(1),.kdx-canh u:nth-child(2),.kdx-canh u:nth-child(3),.kdx-canh u:nth-child(4){background:linear-gradient(to left,#fffbe6 0,#ffe28a 30%,#ffc94d 52%,#c9a0ff 82%,rgba(160,120,255,.55) 100%);-webkit-mask:linear-gradient(to left,transparent 0,transparent 26%,#000 50%);mask:linear-gradient(to left,transparent 0,transparent 26%,#000 50%)}' +
    '.kdx-canh u:nth-child(1){left:-17cqw;top:2cqw;width:46cqw;height:64cqw;clip-path:polygon(100% 70%,86% 46%,66% 28%,40% 12%,8% 2%,22% 16%,0% 22%,24% 30%,6% 40%,30% 46%,14% 58%,38% 60%,26% 72%,52% 70%,44% 84%,70% 78%,100% 80%);transform-origin:100% 70%;animation:kdxFlapL 2.8s ease-in-out infinite}' +
    '.kdx-canh u:nth-child(2){right:-17cqw;top:2cqw;width:46cqw;height:64cqw;clip-path:polygon(0% 70%,14% 46%,34% 28%,60% 12%,92% 2%,78% 16%,100% 22%,76% 30%,94% 40%,70% 46%,86% 58%,62% 60%,74% 72%,48% 70%,56% 84%,30% 78%,0% 80%);transform-origin:0 70%;animation:kdxFlapR 2.8s ease-in-out infinite;-webkit-mask:linear-gradient(to right,transparent 0,transparent 26%,#000 50%);mask:linear-gradient(to right,transparent 0,transparent 26%,#000 50%)}' +
    '.kdx-canh u:nth-child(3){left:-9cqw;top:30cqw;width:36cqw;height:50cqw;clip-path:polygon(100% 70%,86% 46%,66% 28%,40% 12%,8% 2%,22% 16%,0% 22%,24% 30%,6% 40%,30% 46%,14% 58%,38% 60%,26% 72%,52% 70%,44% 84%,70% 78%,100% 80%);transform-origin:100% 40%;opacity:.8;background:linear-gradient(to left,#ffe9a8 0,#ffb85a 40%,#b080ff 85%,rgba(120,90,255,.4) 100%);animation:kdxFlapL 2.8s ease-in-out -.35s infinite}' +
    '.kdx-canh u:nth-child(4){right:-9cqw;top:30cqw;width:36cqw;height:50cqw;clip-path:polygon(0% 70%,14% 46%,34% 28%,60% 12%,92% 2%,78% 16%,100% 22%,76% 30%,94% 40%,70% 46%,86% 58%,62% 60%,74% 72%,48% 70%,56% 84%,30% 78%,0% 80%);transform-origin:0 40%;opacity:.8;background:linear-gradient(to right,#ffe9a8 0,#ffb85a 40%,#b080ff 85%,rgba(120,90,255,.4) 100%);-webkit-mask:linear-gradient(to right,transparent 0,transparent 26%,#000 50%);mask:linear-gradient(to right,transparent 0,transparent 26%,#000 50%);animation:kdxFlapR 2.8s ease-in-out -.35s infinite}' +
    '@keyframes kdxFlapL{0%,100%{transform:rotate(6deg) scale(.97)}50%{transform:rotate(-14deg) scale(1.03)}}' +
    '@keyframes kdxFlapR{0%,100%{transform:rotate(-6deg) scale(.97)}50%{transform:rotate(14deg) scale(1.03)}}' +
    '.kdx-canh u:nth-child(5){left:34%;width:32%;top:3cqw;height:8cqw;border-radius:50%;border:.9cqw solid rgba(255,228,140,.95);box-shadow:0 0 3cqw #ffd35a,inset 0 0 2cqw #ffd35a;animation:kdxBob 3s ease-in-out infinite}' +
    '@keyframes kdxBob{0%,100%{transform:translateY(0);opacity:.8}50%{transform:translateY(-1.6cqw);opacity:1}}' +
    '.kdx-canh u:nth-child(6){left:3%;top:6cqw;width:7cqw;height:7cqw;background:#fff;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);animation:kdxTw 2.4s ease-in-out infinite}' +
    '.kdx-canh::before{right:5%;top:16cqw;width:5cqw;height:5cqw;background:#fff;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);animation:kdxTw 2.4s ease-in-out -1s infinite}' +
    '.kdx-lt{perspective:90cqw;-webkit-mask:radial-gradient(circle closest-side,transparent 20.6%,#000 20.9%) center/300% 300% no-repeat;mask:radial-gradient(circle closest-side,transparent 20.6%,#000 20.9%) center/300% 300% no-repeat;mask-clip:no-clip}' +
    '.kdx-lt u:nth-child(-n+3){left:-3%;right:-3%;top:-3%;bottom:-3%;border-radius:50%;border:1.5cqw solid;box-shadow:0 0 4cqw rgba(181,123,255,.9),inset 0 0 2.5cqw rgba(91,240,255,.45)}' +
    '.kdx-lt u:nth-child(1){border-color:#c79bff #5bf0ff #c79bff #5bf0ff;transform:rotateX(0) rotateY(0);animation:kdxG1 8s linear infinite}' +
    '.kdx-lt u:nth-child(2){border-color:#5bf0ff #ff7ad9 #5bf0ff #ff7ad9;animation:kdxG2 11s linear infinite}' +
    '.kdx-lt u:nth-child(3){border-color:#fff #b57bff #fff #b57bff;animation:kdxG3 14s linear infinite}' +
    '.kdx-lt u:nth-child(-n+3)::before,.kdx-lt u:nth-child(-n+3)::after{content:"";position:absolute;left:50%;width:6cqw;height:6cqw;margin-left:-3cqw;border-radius:50%;background:radial-gradient(circle,#fff,#bfeaff 60%,#7fa8ff);box-shadow:0 0 3cqw 1cqw #8fd8ff}' +
    '.kdx-lt u:nth-child(-n+3)::before{top:-3.7cqw}.kdx-lt u:nth-child(-n+3)::after{bottom:-3.7cqw;background:radial-gradient(circle,#fff,#ffd0f2 60%,#d77aff);box-shadow:0 0 3cqw 1cqw #ff9be6}' +
    '@keyframes kdxG1{to{transform:rotateY(360deg)}}' +
    '@keyframes kdxG2{from{transform:rotateZ(60deg) rotateX(0)}to{transform:rotateZ(60deg) rotateX(360deg)}}' +
    '@keyframes kdxG3{from{transform:rotateZ(-60deg) rotateY(0)}to{transform:rotateZ(-60deg) rotateY(360deg)}}' +
    '.kdx-lt u:nth-child(4){inset:0;border-radius:50%;border:.5cqw solid rgba(190,170,255,.5);box-shadow:0 0 2.5cqw rgba(160,120,255,.7);animation:kdxPulse 3.6s ease-in-out infinite}' +
    '.kdx-lt u:nth-child(5),.kdx-lt u:nth-child(6){left:50%;top:50%;width:5cqw;height:5cqw;margin:-2.5cqw;border-radius:50%;background:#fff;box-shadow:0 0 4cqw 1.6cqw #b57bff;animation:kdxCx 5s cubic-bezier(.37,0,.63,1) infinite alternate,kdxCy 5s cubic-bezier(.37,0,.63,1) -2.5s infinite alternate}' +
    '.kdx-lt u:nth-child(6){background:#e6fbff;box-shadow:0 0 3cqw 1.2cqw #5bf0ff;animation-delay:-5s,-7.5s}' +
    '@keyframes kdxCx{from{translate:-42cqw 0}to{translate:42cqw 0}}' +
    '@keyframes kdxCy{from{transform:translateY(-42cqw)}to{transform:translateY(42cqw)}}' +
    '.kdx.sm{filter:none}.kdx.sm u,.kdx.sm::before,.kdx.sm::after{filter:none!important}.kdx.sm u:nth-child(n+4){display:none}' +
    '@media (prefers-reduced-motion:reduce){.kdx,.kdx *,.kdx::before,.kdx::after{animation:none!important}}' +
    '.kdx.sm:not(.kdx-lua):not(.kdx-sen) u:nth-child(n+4){display:none}' +
    '@media (prefers-reduced-motion:reduce){.kdf-neon,.kdf-platinum,.kdf-diamond,.kdf-royal,.kdf-legend{animation:none}}';
  function injectCss() {
    if (document.getElementById('kdri-css')) return;
    var st = document.createElement('style'); st.id = 'kdri-css'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
  }
  if (document.head) injectCss(); else document.addEventListener('DOMContentLoaded', injectCss);


  /* Huy hiệu danh hiệu: khiên, huy chương, lá, ngọc theo mốc ngày; số ngày nằm giữa (không dùng emoji) */
  var TB = {
    dn_giunhip: { sh: 'shield', c: ['#e3efff', '#6f9be6', '#2c4f9e'], g: 'chev' },
    ti_open:    { sh: 'medal',  c: ['#d4fff4', '#3fd0a6', '#12806a'], g: 'door' },
    ti_3:       { sh: 'medal',  c: ['#ffe6cc', '#e09a62', '#8f4f22'], g: '3' },
    ti_7:       { sh: 'medal',  c: ['#d6f6ff', '#4ec3e6', '#157c9e'], g: '7' },
    ti_14:      { sh: 'medal',  c: ['#f4f6fb', '#aab4c8', '#5f6b84'], g: '14' },
    ti_30:      { sh: 'medal',  c: ['#e4ecff', '#6c86d8', '#2f3f8a'], g: '30' },
    ti_39:      { sh: 'leaf',   c: ['#eaffd8', '#6fd25a', '#26803a'], g: '39' },
    ti_79:      { sh: 'shield', c: ['#f0e0ff', '#a470e8', '#552a96'], g: '79' },
    ti_99:      { sh: 'shield', c: ['#fff4c4', '#f2bd3a', '#9a6208'], g: '99' },
    ti_hl:      { sh: 'gem',    c: ['#5a6aa8', '#1c2552', '#0a0f2c'], g: 'eye', ring: '#ffd36b' }
  };
  var TB_PATH = {
    shield: 'M24 3 L40 9 V24 C40 34 32 41 24 45 C16 41 8 34 8 24 V9 Z',
    leaf: 'M24 3 C39 10 43 25 24 45 C5 25 9 10 24 3 Z',
    gem: 'M24 2 L43 18 L24 46 L5 18 Z'
  };
  function titleBadge(it) {
    var d = TB[it && it.id] || { sh: 'medal', c: ['#f4f6fb', '#aab4c8', '#5f6b84'], g: String((it && it.need) || '') }, u = 'tb' + (it && it.id || 'x'), k = d.c, ring = d.ring || '#fff';
    var body = d.sh === 'medal'
      ? '<path d="M13 30 L8 46 L16 42 L20 47 L24 34Z M35 30 L40 46 L32 42 L28 47 L24 34Z" fill="' + k[2] + '" opacity=".9"/><circle cx="24" cy="21" r="17" fill="url(#' + u + ')" stroke="' + ring + '" stroke-width="1.6"/><circle cx="24" cy="21" r="12.5" fill="none" stroke="' + ring + '" stroke-opacity=".55" stroke-width="1"/>'
      : '<path d="' + TB_PATH[d.sh] + '" fill="url(#' + u + ')" stroke="' + ring + '" stroke-width="1.6" stroke-linejoin="round"/>';
    var cy = d.sh === 'medal' ? 21 : (d.sh === 'gem' ? 22 : 24), ink = d.sh === 'gem' ? '#ffd36b' : k[2], g = '';
    if (/^\d+$/.test(d.g)) g = '<text x="24" y="' + (cy + 5.2) + '" text-anchor="middle" font-family="\'Be Vietnam Pro\',system-ui,sans-serif" font-weight="800" font-size="' + (d.g.length > 1 ? 14 : 18) + '" fill="#fff" stroke="' + ink + '" stroke-width="2.4" paint-order="stroke" stroke-linejoin="round">' + d.g + '</text>';
    else if (d.g === 'chev') g = '<path d="M16 19 L24 25 L32 19 M16 27 L24 33 L32 27" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 19 L24 25 L32 19 M16 27 L24 33 L32 27" fill="none" stroke="' + ink + '" stroke-opacity=".35" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>';
    else if (d.g === 'door') g = '<path d="M17 28 V15 Q17 12 20 12 H28 Q31 12 31 15 V28 Z" fill="#fff" stroke="' + ink + '" stroke-width="1.6"/><path d="M24 12 L31 15 V28 L24 26 Z" fill="' + ink + '" opacity=".55"/><circle cx="21" cy="21" r="1.3" fill="' + ink + '"/>';
    else if (d.g === 'eye') g = '<path d="M13 22 Q24 12 35 22 Q24 32 13 22Z" fill="#0a0f2c" stroke="#ffd36b" stroke-width="1.8"/><circle cx="24" cy="22" r="4.4" fill="#5be0d0"/><circle cx="24" cy="22" r="1.8" fill="#0a0f2c"/>';
    return '<svg viewBox="0 0 48 48" role="img" aria-hidden="true" style="width:78%;max-width:96px;height:auto;display:block;margin:auto"><defs><linearGradient id="' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + k[0] + '"/><stop offset=".55" stop-color="' + k[1] + '"/><stop offset="1" stop-color="' + k[2] + '"/></linearGradient></defs>' + body + g + '</svg>';
  }
  /* markup hiệu ứng nhân vật: đặt trong khung position:relative bằng avatar; sm=true cho avatar nhỏ (bớt lớp, không filter) */
  function fxHtml(id, sm) { var it = id && find(id); return (it && it.slot === 'fx' && it.cls) ? '<i class="kdx ' + it.cls + (sm ? ' sm' : '') + '" aria-hidden="true"><u></u><u></u><u></u><u></u><u></u><u></u></i>' : ''; }
  /* biểu tượng tạm cho hiệu ứng Mini / Nhân vật khi chưa có ảnh assets/shop_icons/<mã>.webp (cửa hàng + tủ đồ chỉ hiện ĐỒ, không kèm nhân vật) */
  var GL = {
    mn_sprout: '<path d="M24 40V24" stroke="#3fae5a" stroke-width="3" stroke-linecap="round"/><path d="M24 26C14 26 10 18 11 11c9 0 14 5 13 15z" fill="#5be08a"/><path d="M24 22c0-8 5-12 13-12 0 8-5 13-13 12z" fill="#8cf0a8"/><ellipse cx="24" cy="41" rx="9" ry="2.6" fill="#7a5a3a"/>',
    mn_star: '<path d="M18 8l3.3 7 7.7 1-5.7 5.3 1.5 7.6L18 25l-6.8 3.9 1.5-7.6L7 16l7.7-1z" fill="#ffd54a" stroke="#e8a817" stroke-width="1.2" stroke-linejoin="round"/><path d="M35 24l2 4.2 4.6.6-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.2 4.6-.6z" fill="#ffe98a" stroke="#e8a817" stroke-width="1" stroke-linejoin="round"/>',
    mn_firefly: '<circle cx="14" cy="16" r="9" fill="#9dffb0" opacity=".25"/><circle cx="14" cy="16" r="4" fill="#b6ff9a"/><circle cx="33" cy="12" r="7" fill="#9dffb0" opacity=".25"/><circle cx="33" cy="12" r="3.2" fill="#d4ff9a"/><circle cx="26" cy="33" r="10" fill="#9dffb0" opacity=".25"/><circle cx="26" cy="33" r="4.6" fill="#a8ff8a"/>',
    mn_breath: '<circle cx="24" cy="24" r="19" fill="none" stroke="#7de8ff" stroke-width="2" opacity=".45"/><circle cx="24" cy="24" r="13" fill="none" stroke="#7de8ff" stroke-width="2.4" opacity=".75"/><circle cx="24" cy="24" r="7" fill="#7de8ff" opacity=".9"/>',
    mn_halo: '<ellipse cx="24" cy="24" rx="18" ry="7" fill="none" stroke="#5be0ff" stroke-width="5" opacity=".35"/><ellipse cx="24" cy="24" rx="18" ry="7" fill="none" stroke="#b9f6ff" stroke-width="2.6"/>',
    mn_fire: '<g stroke-width="3" stroke-linecap="round"><path d="M24 24V8" stroke="#ff6b8a"/><path d="M24 24l12-12" stroke="#ffd54a"/><path d="M24 24h16" stroke="#7de8ff"/><path d="M24 24l11 11" stroke="#b58cff"/><path d="M24 24v16" stroke="#6ee88a"/><path d="M24 24L12 36" stroke="#ff9a4a"/><path d="M24 24H8" stroke="#ff6bd6"/><path d="M24 24L12 12" stroke="#fff27a"/></g><circle cx="24" cy="24" r="3.4" fill="#fff"/>',
    mn_rainbow: '<defs><linearGradient id="gRb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a7a"/><stop offset=".35" stop-color="#ffd54a"/><stop offset=".65" stop-color="#4ade80"/><stop offset="1" stop-color="#6aa8ff"/></linearGradient></defs><path d="M24 5l5.4 11.4 12.4 1.6-9.1 8.6 2.3 12.4L24 32.8 13 39l2.3-12.4-9.1-8.6 12.4-1.6z" fill="url(#gRb)" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>',
    mn_bubble: '<g fill="rgba(180,235,255,.28)" stroke="#9fe6ff" stroke-width="2"><circle cx="17" cy="30" r="10"/><circle cx="34" cy="17" r="7"/><circle cx="35" cy="36" r="4.4"/></g><path d="M12 27a6 6 0 0 1 4-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
    fx_sen: '<path d="M24 40C14 38 8 30 8 22c6 0 11 3 16 10 5-7 10-10 16-10 0 8-6 16-16 18z" fill="#ff8ac4"/><path d="M24 36c-5-6-7-13-4-22 3 3 4 7 4 12 0-5 1-9 4-12 3 9 1 16-4 22z" fill="#ffc2e0" stroke="#ff8ac4" stroke-width="1"/><ellipse cx="24" cy="41" rx="14" ry="2.6" fill="#ffd9ef" opacity=".6"/>',
    fx_nhac: '<circle cx="24" cy="24" r="10" fill="none" stroke="#b58cff" stroke-width="2"/><g stroke-width="3.2" stroke-linecap="round"><path d="M24 7v5" stroke="#5be0ff"/><path d="M36 12l-3 4" stroke="#ff6bd6"/><path d="M41 24h-5" stroke="#ffd54a"/><path d="M36 36l-3-4" stroke="#5be0ff"/><path d="M24 41v-5" stroke="#ff6bd6"/><path d="M12 36l3-4" stroke="#ffd54a"/><path d="M7 24h5" stroke="#5be0ff"/><path d="M12 12l3 4" stroke="#ff6bd6"/></g>',
    fx_hanhtinh: '<ellipse cx="24" cy="26" rx="20" ry="6.5" fill="none" stroke="#b9a8ff" stroke-width="2.2" transform="rotate(-18 24 26)"/><circle cx="24" cy="24" r="9.5" fill="#ffb15a"/><path d="M16 22c5 2 11 2 16-1" stroke="#e8842a" stroke-width="2" fill="none"/><circle cx="39" cy="11" r="3.2" fill="#e8eaff"/>',
    fx_ngan: '<defs><radialGradient id="gNg"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#b58cff"/><stop offset="1" stop-color="#3a2a9a" stop-opacity="0"/></radialGradient></defs><circle cx="24" cy="24" r="20" fill="url(#gNg)"/><path d="M24 24c0-7 8-9 12-5M24 24c0 7-8 9-12 5M24 24c-7 0-9-8-5-12M24 24c7 0 9 8 5 12" stroke="#7de8ff" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="36" cy="10" r="1.6" fill="#fff"/><circle cx="10" cy="37" r="1.4" fill="#fff"/>',
    fx_lua: '<path d="M24 5c3 8 12 12 12 23a12 12 0 0 1-24 0c0-6 3-9 6-12 0 4 2 6 4 7-1-7 0-13 2-18z" fill="#ff7a2a"/><path d="M24 20c2 5 7 7 7 13a7 7 0 0 1-14 0c0-4 3-6 4-9 1 2 2 3 3 3-1-3-1-5 0-7z" fill="#ffd54a"/>',
    fx_canh: '<path d="M22 24C16 12 8 10 3 12c1 10 8 16 19 16z" fill="#ffd54a" stroke="#e8a817" stroke-width="1.2"/><path d="M22 30C17 24 10 26 6 30c4 6 10 8 16 5z" fill="#b58cff" stroke="#7a5ad8" stroke-width="1.2"/><path d="M26 24c6-12 14-14 19-12-1 10-8 16-19 16z" fill="#ffd54a" stroke="#e8a817" stroke-width="1.2"/><path d="M26 30c5-6 12-4 16 0-4 6-10 8-16 5z" fill="#b58cff" stroke="#7a5ad8" stroke-width="1.2"/><ellipse cx="24" cy="8" rx="7" ry="2.4" fill="none" stroke="#fff3a0" stroke-width="2"/>',
    fx_luongtu: '<g fill="none" stroke-width="2"><ellipse cx="24" cy="24" rx="19" ry="7" stroke="#7de8ff"/><ellipse cx="24" cy="24" rx="19" ry="7" stroke="#b58cff" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="19" ry="7" stroke="#ff6bd6" transform="rotate(-60 24 24)"/></g><circle cx="24" cy="24" r="3.6" fill="#fff"/><circle cx="42" cy="22" r="2.4" fill="#7de8ff"/><circle cx="15" cy="9" r="2.4" fill="#ff6bd6"/><circle cx="15" cy="39" r="2.4" fill="#b58cff"/>'
  };
  function glyph(id) { return GL[id] ? '<svg viewBox="0 0 48 48" aria-hidden="true" style="width:100%;height:100%;display:block">' + GL[id] + '</svg>' : ''; }
  window.KD_RADAR_ITEMS = { glyph: glyph, data: I, fxHtml: fxHtml, slots: SLOTS, all: all, find: find, pool: pool, lineText: lineText, injectCss: injectCss, isNight: isNight, titleBadge: titleBadge };

  /* Vảy Mặc Định mang màu nhân vật của người chơi (kdrive_hero.color); Hổ Phách ra đúng màu vàng cũ */
  (function(){try{
    var CS=['#F2A33A','#3FA7D6','#3DBE8B','#8E6FE0','#F26B7A','#9AA7BD'],h=JSON.parse(localStorage.getItem('kdrive_hero')||'{}')||{},C=CS[(h.color|0)%6];
    var n=parseInt(C.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;
    function sh(f){function m(v){return Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f)))}return 'rgb('+m(r)+','+m(g)+','+m(b)+')'}
    var st=document.documentElement.style;
    st.setProperty('--s0a',sh(.82));st.setProperty('--s0b',sh(.5));st.setProperty('--s0c',sh(.1));st.setProperty('--s0d',sh(-.42));
    st.setProperty('--s0t',sh(-.78));st.setProperty('--s0g','rgba('+r+','+g+','+b+',.55)');
  }catch(e){}})();
})();
