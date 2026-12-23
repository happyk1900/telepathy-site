/* K-DRIVE: nơi làm việc đã chọn (kdrive_workplace) quyết định nền, tên 3 bài, chức danh và lời chốt trong 3 trang Test nhanh.
   Văn phòng giữ nguyên nền cũ. Xưởng, giao vận, bán lẻ: một cảnh gốc, đổi sắc theo sáng/trưa/chiều (không có cảnh đêm). */
(function () {
  var id = 'office', partLane = false; try { /* đã bỏ nghề: ai cũng dùng một bộ chữ chung, nơi làm việc theo bạn đồng hành */ if ((window.KD_LANE === 'part' || sessionStorage.getItem('kd_lane') === 'part') && localStorage.getItem('p2_kdrive_workplace')) { id = localStorage.getItem('p2_kdrive_workplace'); partLane = true; } } catch (e) {}
  var m = /test_(thuy|hoa|phong)_luan/.exec(location.pathname), rep = /bao_cao_tong_hop/.test(location.pathname); if (!m && !rep) return;
  var T = m ? { thuy: 0, hoa: 1, phong: 2 }[m[1]] : 0;
  var JOBS = {
    office: { n: ['Soát số liệu', 'Phản hồi email', 'Chăm sóc khách hàng'], lv: ['Thử việc', 'Chính thức', 'Chuyên viên', 'Trưởng nhóm', 'Giám đốc'],
      st: [['Độ chính xác', 'Tốc độ soát'], ['Tốc độ phản hồi', 'Xử lý khẩn'], ['Độ hài lòng khách', 'Thời gian xử lý']],
      kd: [['rank', 'ms'], ['ms', 'hits:việc'], ['pct', 'sec']],
      end: 'Hôm nay công văn chuẩn chỉnh, sếp ký duyệt trọn lương!' },
    factory: { n: ['Nhớ thông số', 'Lên chuyền may', 'Ủi phẳng hoàn thiện'], lv: ['Phụ may', 'Thợ may', 'Thợ may giỏi', 'Tổ trưởng chuyền', 'Chủ xưởng may'],
      st: [['Nhớ thông số', 'Tốc độ nhớ'], ['Đường may chuẩn', 'Phản xạ may'], ['Độ phẳng', 'Thời gian ủi']],
      kd: [['cnt:thông số', 'ms'], ['hitpct', 'ms'], ['pct', 'sec']],
      end: 'Đường may thẳng tắp, quần áo phẳng phiu, tan ca vượt định mức!' },
    driver: { n: ['Xếp kiện lên xe', 'Chuyển làn né kẹt', 'Quét mã giao đơn'], lv: ['Lái mới', 'Giao đúng giờ', 'Tài xế 5 sao', 'Đội trưởng', 'Vua giao hàng'],
      st: [['Ghi nhớ kiện', 'Thời gian xếp'], ['Phản xạ tránh', 'Lách điểm ùn tắc'], ['Giao đúng hạn', 'Tốc độ trả hàng']],
      kd: [['cnt:kiện', 'secms'], ['ms', 'hits:lần'], ['pct', 'sec']],
      end: 'Hoàn thành 100% cuốc hàng, khách đánh giá 5 sao tròn trĩnh!' },
    retail: { n: ['Nhớ vị trí kệ', 'Quét mã thanh toán', 'Cập nhật hàng hóa'], lv: ['Phụ quầy', 'Thu ngân', 'Bán hàng giỏi', 'Cửa hàng phó', 'Quản lý chuỗi'],
      st: [['Vị trí nhớ đúng', 'Tốc độ tìm'], ['Tốc độ tít còi', 'Đơn hoàn thành'], ['Hàng khớp sổ', 'Thời gian cập nhật']],
      kd: [['cnt:món', 'ms'], ['ms', 'hits:khách'], ['pct', 'sec']],
      end: 'Khách khen chu đáo, doanh số hôm nay chạm đỉnh!' },
    tea: { n: ['Nhớ công thức', 'Pha chế ra đơn', 'Dọn vệ sinh'], lv: ['Phụ bar', 'Pha chế', 'Barista giỏi', 'Bếp trưởng bar', 'Chủ quán'],
      st: [['Bước nhớ đúng', 'Tốc độ nhớ'], ['Phản xạ ra đơn', 'Đơn ra kịp'], ['Độ sạch', 'Thời gian dọn']],
      kd: [['cnt:bước', 'ms'], ['ms', 'hits:đơn'], ['pct', 'sec']],
      end: 'Quầy sạch bóng, đơn cuối ra đúng hẹn, khách mỉm cười!' },
    realestate: { n: ['Nhớ nhu cầu khách', 'Lọc căn bảng hàng', 'Dẫn khách chốt cọc'], lv: ['Sale mới', 'Tư vấn viên', 'Trưởng nhóm KD', 'Giám đốc sàn', 'Vua chốt deal'],
      st: [['Ghi nhớ data', 'Tốc độ ghi nhớ'], ['Tốc độ lọc căn', 'Căn khớp nhu cầu'], ['Phán đoán khách', 'Thời gian chốt cọc']],
      kd: [['cnt:thông tin', 'ms'], ['ms', 'hits:căn'], ['pct', 'sec']],
      end: 'Hợp đồng ký liền tay, cọc về tài khoản, hoa hồng chạm đỉnh!' },
    livestream: { n: ['Nhớ mã voucher', 'Bắt comment', 'Chốt đơn'], lv: ['Lên sóng thử', 'Trợ lý live', 'KOL nghìn đơn', 'Chiến thần chốt deal', 'Đỉnh lưu triệu view'],
      st: [['Ghi nhớ deal', 'Tốc độ ghim mã'], ['Phản xạ bắt', 'Comment đúng'], ['Bám đơn chốt', 'Thời gian chốt']],
      kd: [['cnt:deal', 'ms'], ['ms', 'hits:đơn'], ['pct', 'sec']],
      end: 'Cháy sạch giỏ hàng, chốt vỡ đơn, nghìn mắt xem thả tim rực rỡ!' },
    security: { n: ['Nhớ biển số xe', 'Tuần tra mục tiêu', 'Xử lý đột nhập'], lv: ['Học việc', 'Giữ xe', 'Trực chốt', 'Đội phó an ninh', 'Chỉ huy trưởng'],
      st: [['Ghi nhớ biển', 'Tốc độ soát'], ['Phản xạ phát hiện', 'Mục tiêu đúng'], ['Xử lý đúng', 'Thời gian xử lý']],
      kd: [['cnt:biển', 'ms'], ['ms', 'hits:lần'], ['pct', 'sec']],
      end: 'Ca trực an toàn tuyệt đối, mục tiêu nguyên vẹn, nhận trọn công!' },
    school: { n: ['Ôn bài cũ', 'Kiểm tra miệng', 'Kiểm tra 15 phút'], lv: ['Tân sinh', 'Học sinh khá', 'Học sinh giỏi', 'Lớp trưởng', 'Thủ khoa'],
      st: [['Ghi nhớ bài', 'Tốc độ nhớ'], ['Phản xạ trả lời', 'Số câu đúng'], ['Điểm bài kiểm tra', 'Thời gian làm']],
      kd: [['cnt:ý', 'ms'], ['ms', 'hits:câu'], ['pct', 'sec']],
      end: 'Một ngày học trọn vẹn, bài vở gọn gàng, thầy cô khen ngợi!' },
    uni: { n: ['Nhớ kiến thức', 'Trả lời nhanh trên lớp', 'Làm bài tập nhóm'], lv: ['Tân sinh viên', 'Sinh viên năm hai', 'Sinh viên giỏi', 'Trưởng nhóm', 'Thủ khoa'],
      st: [['Ghi nhớ kiến thức', 'Tốc độ nhớ'], ['Phản xạ trả lời', 'Số câu đúng'], ['Điểm bài tập', 'Thời gian làm']],
      kd: [['cnt:ý', 'ms'], ['ms', 'hits:câu'], ['pct', 'sec']],
      end: 'Buổi học hiệu quả, bài nộp đúng hạn, giảng viên ghi nhận!' },
    homemaker: { n: ['Soạn đồ cho con', 'Chuẩn bị bữa cơm', 'Dọn dẹp nhà cửa'], lv: ['Tập sự', 'Đảm đang', 'Nội trợ giỏi', 'Quản gia', 'Bếp trưởng gia đình'],
      st: [['Ghi nhớ đồ cho con', 'Tốc độ nhớ'], ['Món chọn đúng', 'Phản xạ nhặt đồ'], ['Độ gọn sạch', 'Thời gian dọn']],
      kd: [['cnt:món', 'ms'], ['ms', 'hits:món'], ['pct', 'sec']],
      end: 'Con đến lớp đúng giờ, mâm cơm nóng hổi, nhà cửa sạch bóng!' },
    community: { n: ['Ghi nhớ phản ánh', 'Bắt tay giải quyết', 'Nhắc nhở tuân thủ'], lv: ['Tình nguyện viên', 'Tổ viên', 'Tổ trưởng', 'Trưởng khu phố', 'Người của cộng đồng'],
      st: [['Ý kiến nhớ đúng', 'Tốc độ nhớ'], ['Phản xạ xử lý', 'Việc giải quyết xong'], ['Độ tuân thủ', 'Thời gian nhắc']],
      kd: [['cnt:ý kiến', 'ms'], ['ms', 'hits:việc'], ['pct', 'sec']],
      end: 'Phản ánh được ghi nhận, vấn đề được giải quyết, khu phố thêm nền nếp!' },
    construction: { n: ['Kiểm tra bảo hộ', 'Thi công công trình', 'Kiểm tra chất lượng'], lv: ['Phụ việc', 'Thợ phụ', 'Thợ chính', 'Đội trưởng thi công', 'Chỉ huy trưởng'],
      st: [['Nhớ vị trí đồ', 'Tốc độ kiểm tra'], ['Thi công chuẩn', 'Phản xạ thi công'], ['Chất lượng đạt', 'Thời gian kiểm']],
      kd: [['cnt:món', 'ms'], ['ms', 'hits:lần'], ['pct', 'sec']],
      end: 'Công trình thẳng tắp, an toàn trên hết, hoàn thành đúng tiến độ!' }
  };
  /* Việc theo bạn đồng hành đang chọn (Nhân Giới vẫn tự chọn 1 trong 10 việc chung ở trên). BẢN NHÁP chữ: anh duyệt rồi sửa tại đây. */
  function J5(n, lv, st, kd, end) { return { n: n, lv: lv, st: st, kd: kd, end: end }; }
  var KD_MEM = ['rank', 'ms'];
  var JOBS_CO = {
    boo: J5(['Ghi nhớ nhanh', 'Phản xạ nhanh', 'Phán đoán nhanh'], ['Phụ sân khấu', 'Diễn viên tập sự', 'Nghệ sĩ xiếc', 'Đội trưởng đoàn', 'Bầu gánh'],
      [['Ghi nhớ nhanh', 'Tốc độ nhớ'], ['Phản xạ nhanh', 'Tốc độ phản xạ'], ['Phán đoán nhanh', 'Độ chính xác']], [['cnt:câu thoại', 'ms'], ['ms', 'hits:bóng'], ['pct', 'sec']], 'Khán đài vỗ tay không dứt, màn diễn trọn vẹn, quầy vé đêm nay kín chỗ!'),
    chrono_boo: J5(['Ghi nhớ nhanh', 'Phản xạ nhanh', 'Phán đoán nhanh'], ['Thợ tập sự', 'Thợ đồng hồ', 'Thợ lành nghề', 'Trưởng xưởng', 'Chủ xưởng Chrono'],
      [['Ghi nhớ nhanh', 'Tốc độ nhớ'], ['Phản xạ nhanh', 'Tốc độ phản xạ'], ['Phán đoán nhanh', 'Độ chính xác']], [['cnt:nhịp', 'ms'], ['ms', 'hits:lần'], ['pct', 'sec']], 'Kim chạy đều, từng hạt cát về đúng chỗ, xưởng đồng hồ êm nhịp cả ngày!'),
    kairos: J5(['Ghi nhớ nhanh', 'Phản xạ nhanh', 'Phán đoán nhanh'], ['Lái thử', 'Tài xế Cyber', 'Tài xế 5 sao', 'Đội trưởng tuyến', 'Giám đốc vận hành'],
      [['Ghi nhớ nhanh', 'Tốc độ nhớ'], ['Phản xạ nhanh', 'Tốc độ phản xạ'], ['Phán đoán nhanh', 'Độ chính xác']], [['cnt:tuyến', 'ms'], ['ms', 'hits:lần'], ['pct', 'sec']], 'Mọi chuyến xe về đích đúng giờ, đơn nào cũng được khách chấm 5 sao!'),
    lumina: J5(['Ghi nhớ nhanh', 'Phản xạ nhanh', 'Phán đoán nhanh'], ['Học viên bay', 'Phi công phụ', 'Phi công tiên phong', 'Đội trưởng phi đội', 'Chuẩn đô đốc'],
      [['Ghi nhớ nhanh', 'Tốc độ nhớ'], ['Phản xạ nhanh', 'Tốc độ phản xạ'], ['Phán đoán nhanh', 'Độ chính xác']], [['cnt:tọa độ', 'ms'], ['ms', 'hits:lần'], ['pct', 'sec']], 'Hạm đội về bến an toàn, bản đồ sao thêm một vùng mới!'),
    aether: J5(['Ghi nhớ nhanh', 'Phản xạ nhanh', 'Phán đoán nhanh'], ['Thợ nhặt', 'Thợ khai thác', 'Thợ mài', 'Quản đốc xưởng', 'Chủ mỏ pha lê'],
      [['Ghi nhớ nhanh', 'Tốc độ nhớ'], ['Phản xạ nhanh', 'Tốc độ phản xạ'], ['Phán đoán nhanh', 'Độ chính xác']], [['cnt:màu', 'ms'], ['ms', 'hits:tia'], ['pct', 'sec']], 'Pha lê sáng đều, từng tia khúc xạ đúng góc, mẻ khai thác trọn vẹn!'),
    cat_mecha: J5(['Ghi nhớ nhanh', 'Phản xạ nhanh', 'Phán đoán nhanh'], ['Thợ nhặt', 'Thợ gỡ', 'Thợ cơ khí', 'Tổ trưởng bãi', 'Kỹ sư trưởng'],
      [['Ghi nhớ nhanh', 'Tốc độ nhớ'], ['Phản xạ nhanh', 'Tốc độ phản xạ'], ['Phán đoán nhanh', 'Độ chính xác']], [['cnt:chip', 'ms'], ['ms', 'hits:món'], ['pct', 'sec']], 'Phế liệu hóa đồ dùng, mối hàn chắc, việc chính xong gọn gàng!'),
    kuro: J5(['Ghi nhớ nhanh', 'Phản xạ nhanh', 'Phán đoán nhanh'], ['Phụ tiệm', 'Thu ngân', 'Chủ tiệm trẻ', 'Quản lý tiệm', 'Phú ông'],
      [['Ghi nhớ nhanh', 'Tốc độ nhớ'], ['Phản xạ nhanh', 'Tốc độ phản xạ'], ['Phán đoán nhanh', 'Độ chính xác']], [['cnt:món', 'ms'], ['ms', 'hits:khách'], ['pct', 'sec']], 'Sổ sách khớp từng đồng, khách mua vui, hũ vàng đầy thêm một ngăn!'),
    fox_quantum: J5(['Ghi nhớ nhanh', 'Phản xạ nhanh', 'Phán đoán nhanh'], ['Người dò cổng', 'Người mở cổng', 'Người gác cổng', 'Trưởng sảnh', 'Chủ ba cổng'],
      [['Ghi nhớ nhanh', 'Tốc độ nhớ'], ['Phản xạ nhanh', 'Tốc độ phản xạ'], ['Phán đoán nhanh', 'Độ chính xác']], [['cnt:cổng', 'ms'], ['ms', 'hits:lần'], ['pct', 'sec']], 'Cả ba cánh cổng mở đúng lúc, mọi nhánh rẽ đều dẫn về nơi cần đến!'),
    lion_zen: J5(['Ghi nhớ nhanh', 'Phản xạ nhanh', 'Phán đoán nhanh'], ['Môn sinh', 'Đệ tử', 'Sư huynh', 'Võ sư', 'Chưởng môn'],
      [['Ghi nhớ nhanh', 'Tốc độ nhớ'], ['Phản xạ nhanh', 'Tốc độ phản xạ'], ['Phán đoán nhanh', 'Độ chính xác']], [['cnt:thế', 'ms'], ['ms', 'hits:đòn'], ['pct', 'sec']], 'Tâm yên như tuyết đầu núi, thế võ vững, buổi tập trọn vẹn!'),
    dragon_gold: J5(['Ghi nhớ nhanh', 'Phản xạ nhanh', 'Phán đoán nhanh'], ['Thư lại', 'Quan văn', 'Khâm sai', 'Thượng thư', 'Đại thần'],
      [['Ghi nhớ nhanh', 'Tốc độ nhớ'], ['Phản xạ nhanh', 'Tốc độ phản xạ'], ['Phán đoán nhanh', 'Độ chính xác']], [['cnt:tấu', 'ms'], ['ms', 'hits:sớ'], ['pct', 'sec']], 'Sớ tấu đã duyệt xong, cán cân công bằng, triều đình yên ổn!'),
    hac_long: J5(['Ghi nhớ nhanh', 'Phản xạ nhanh', 'Phán đoán nhanh'], ['Tro tàn', 'Vảy đen', 'Hắc diện', 'Hộ vực', 'Hắc Long Thần'],
      [['Ghi nhớ nhanh', 'Tốc độ nhớ'], ['Phản xạ nhanh', 'Tốc độ phản xạ'], ['Phán đoán nhanh', 'Độ chính xác']], [['cnt:vết', 'ms'], ['ms', 'hits:lần'], ['pct', 'sec']], 'Vực sâu lặng đi, sấm đã tắt, hơi thở Hắc Long Thần vững như đá!')
  };
  var CO_KEY = { chrono_boo: 'chrono_boo', pig: 'boo', hero: 'boo', heo: 'boo', boo: 'boo', baby_boo: 'boo', kairos: 'kairos', lumina: 'lumina', aether: 'aether', cat_mecha: 'cat_mecha', meo_mecha: 'cat_mecha', fox_quantum: 'fox_quantum', cao_luong_tu: 'fox_quantum', lion_zen: 'lion_zen', su_tu_hoa_sen: 'lion_zen', dragon_gold: 'dragon_gold', hoang_kim: 'dragon_gold', kuro: 'kuro', hac_long: 'hac_long', tam_long: 'hac_long', thu_ho: 'hac_long', long_vuong: 'hac_long', bach_long: 'hac_long', bach_kim: 'hac_long' };
  var co = ''; try { var cid = localStorage.getItem('kdrive_companion_pick') || localStorage.getItem('kdrive_companion') || ((JSON.parse(localStorage.getItem('kdrive_user_data') || 'null') || {}).active_mascot) || 'pig'; co = CO_KEY[cid] || ''; } catch (e) {}
  if (partLane) co = '';   /* đang làm việc thêm (làn phụ): dùng đúng việc thêm, không để việc riêng của bạn đồng hành đè lên */
  if (co && JOBS_CO[co]) id = co;   /* id không có trong JOBS nên nền cảnh của việc chung không bị phủ: trang giữ nền công viên của thế giới bạn đó */
  var J = JOBS_CO[id] || JOBS[id] || JOBS.office;
  window.KDWorkJob = { id: id, job: J };
  /* Cảnh nền 3D mới cho việc chính: mỗi việc / mỗi bạn đồng hành một ảnh WebP trong suốt (assets/scene/viec_<khóa>.webp).
     Phần trời để trống, phía sau là lớp trời thật (mặt trời, mặt trăng, sao, mây theo giờ) giống Trạm. Cảnh kín không có trời chỉ là một ảnh.
     Hộp [trái, trên, phải, dưới] = vùng trời nhìn thấy theo tỉ lệ ảnh gốc; null = cảnh kín. Sứ Giả và Bán lẻ chưa có ảnh mới nên còn dùng cảnh cũ. */
  var VC = { office: [.1, .13, .9, .3], factory: [.08, .14, .27, .27], driver: [0, 0, 1, .3], realestate: [0, 0, 1, .26], security: [0, 0, 1, .3], community: [0, 0, 1, .5], construction: [0, 0, 1, .5],
    school: [.064, .098, .254, .304], uni: [.04, .08, .96, .3], homemaker: [.617, .122, .882, .303], tea: null, livestream: null,
    boo: null, chrono_boo: null, kairos: [.05, .07, .95, .42], lumina: null, aether: null, cat_mecha: null, fox_quantum: null, lion_zen: [0, 0, 1, .32], dragon_gold: null, kuro: [0, 0, 1, .42], hac_long: null,
    tam_long: [0, 0, 1, .42], thu_ho: null, long_vuong: [0, 0, 1, .3] };
  var sk = '';
  if (co && VC.hasOwnProperty(/^(tam_long|thu_ho|long_vuong)$/.test(cid) ? cid : co)) sk = /^(tam_long|thu_ho|long_vuong)$/.test(cid) ? cid : co;
  else if (!co && VC.hasOwnProperty(id)) sk = id;
  window.KDWorkJob.scene = sk;
  function vcMount() {
    var bg = document.getElementById('kd-wbg'), sc = document.getElementById('kd-scene');
    if (!bg || !sc) { if ((vcMount.n = (vcMount.n || 0) + 1) < 80) setTimeout(vcMount, 50); return; }
    var scr = document.querySelector('script[src*="kd_workjob.js"]'), base = scr ? scr.src.replace(/shared\/kd_workjob\.js.*$/, '') : '../';
    var st = document.createElement('style'); st.textContent = '#kd-wbg{background:#150b2e!important}#kd-wbg::after{display:none!important}'; document.head.appendChild(st);
    var box = VC[sk], el = null;
    function tick(first) {
      if (!el || !window.KDSky) return;
      var b = null;
      if (box) {   /* ảnh phủ kín màn hình, sát đáy: đổi hộp trời từ tỉ lệ ảnh sang tỉ lệ màn hình */
        var iw = sc.clientWidth || innerWidth, ih = sc.clientHeight || innerHeight, k = Math.max(iw / 1080, ih / 1920), vw = iw / (k * 1080), vh = ih / (k * 1920), xo = (1 - vw) / 2, yo = 1 - vh;
        var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
        b = [cl((box[0] - xo) / vw), cl((box[1] - yo) / vh), cl((box[2] - xo) / vw), cl((box[3] - yo) / vh)];
        if (b[2] - b[0] < .06) { var c = (b[0] + b[2]) / 2; b[0] = Math.max(0, c - .03); b[2] = Math.min(1, c + .03); }
        if (b[3] - b[1] < .05) b[3] = Math.min(1, b[1] + .05);
      }
      KDSky.tick(el, first, sc, { box: b, tint: .5 });
    }
    function go() {
      if (!window.KDSky) return;
      if (!document.getElementById('kd-sky-css')) { var ss = document.createElement('style'); ss.id = 'kd-sky-css'; ss.textContent = KDSky.css; document.head.appendChild(ss); }
      el = KDSky.build(sk, sk, 'viec_', true); el.style.opacity = 1; sc.insertBefore(el, sc.firstChild);
      if (!box) { /* cảnh kín: chỉ hiện ảnh, không vẽ trời */ var q = el.querySelectorAll('.sk-sky,.sk-ce,.sk-st,.sk-cl,.sk-ct'); for (var i = 0; i < q.length; i++) q[i].style.display = 'none'; el.querySelector('.sk-ci').style.backgroundImage = 'url(' + base + 'assets/scene/viec_' + sk + '.webp)'; return; }
      tick(true);
      setInterval(function () { if (!document.hidden) tick(false); }, 60000);
      document.addEventListener('visibilitychange', function () { sc.classList.toggle('paused', document.hidden); if (!document.hidden) tick(true); });
      window.addEventListener('resize', function () { tick(true); });
    }
    if (window.KDSky) go(); else { window.KD_SCENE_API_ONLY = true; var sj = document.createElement('script'); sj.src = base + 'shared/kd_scene.js'; sj.onload = go; document.head.appendChild(sj); }
  }
  var h = new Date().getHours(), P = h < 11 ? 0 : h < 14 ? 1 : 2;
  function scene() { return window.KDWorkArt ? KDWorkArt.svg(id, P) : ''; }
  function txt(sel) { var e = document.querySelector(sel); return e ? (e.textContent || '').trim() : ''; }
  function num(t) { var x = parseFloat(String(t).replace(',', '.')); return isNaN(x) ? 0 : x; }
  function kindVal(kind) {
    var k = kind.split(':'), u = k[1] || '', src;
    if (T === 0) src = { rank: txt('#sum-rank-longterm'), ms: txt('#meta-ms-display'), cnt: txt('#meta-maxlen-display') };
    else if (T === 1) src = { ms: txt('#meta-avg-ms'), hits: txt('#meta-hits-count') };
    else src = { pct: txt('#meta-tracking-ratio'), sec: txt('#meta-focus-time') };
    switch (k[0]) {
      case 'rank': return src.rank || '--';
      case 'ms': return num(src.ms) + ' ms';
      case 'secms': return (num(src.ms) / 1000).toFixed(1) + ' s';
      case 'cnt': return Math.round(num(src.cnt)) + ' ' + u;
      case 'hits': return (src.hits || '0/0') + ' ' + u;
      case 'hitpct': { var p = String(src.hits).split('/'); var a = num(p[0]), b = num(p[1]); return (b ? Math.round(a / b * 100) : 0) + '%'; }
      case 'pct': return src.pct || '0%';
      case 'sec': return num(src.sec).toFixed(1) + ' s';
    }
    return '';
  }
  function setupStats() {
    var card = document.querySelector('#final-summary-overlay .summary-card'); if (!card || card.querySelector('.kdj-row')) return;
    var olds = card.querySelectorAll('.rank-row, .meta-metrics-row'); olds.forEach(function (r) { r.style.display = 'none'; });
    var after = card.querySelector('.score-row') || card.firstChild, lab = J.st[T];
    for (var q = 1; q >= 0; q--) {
      var row = document.createElement('div'); row.className = 'kdj-row'; row.setAttribute('data-q', q);
      row.innerHTML = '<span>' + lab[q] + '</span><b>--</b>';
      after.insertAdjacentElement('afterend', row);
    }
    function refit() { card.querySelectorAll('.kdj-row').forEach(function (r) { var v = kindVal(J.kd[T][+r.getAttribute('data-q')]), b = r.querySelector('b'); if (b && b.textContent !== v) b.textContent = v; }); }
    try { new MutationObserver(refit).observe(card, { childList: true, subtree: true, characterData: true }); } catch (e) {}
    refit();
  }
  function apply() {
    if (sk && (m || rep)) vcMount();
    if (!sk && (m || rep) && id !== 'office' && JOBS[id]) {
      var url = 'data:image/svg+xml;utf8,' + encodeURIComponent(scene());
      var st = document.createElement('style'); st.textContent = '#kd-wbg{background-image:url("' + url + '")!important;background-size:cover!important;background-position:center bottom!important}#kd-wbg::after{display:none!important}body[data-luan]{background-image:url("' + url + '")!important;background-size:cover!important;background-position:center bottom!important}html:root .start-title{color:#fff!important;text-shadow:0 2px 12px rgba(10,6,28,.75)!important}';
      document.head.appendChild(st);
    }
    if (!m) { if (rep && id !== 'office' && JOBS[id]) { /* nền báo cáo giữ nguyên */ } }

    /* Nút bấm và bảng điểm nổi khối (3 trang Luận + báo cáo): nút có mặt bóng, gờ dày và lún xuống khi bấm; bảng điểm là khối nổi, mỗi dòng điểm là một ô lõm */
    if (m || rep) {
      var AD = 'var(--accent-d,color-mix(in srgb,var(--accent) 68%,#000))', SH = 'color-mix(in srgb,var(--accent) 30%,rgba(30,15,50,.5))', R = 'html:root ';
      var e3 =
        R + '.btn-primary-pill,' + R + '.btn-primary-pill-flex,' + R + '.btn.pri{position:relative;overflow:hidden;border:1px solid rgba(255,255,255,.5)!important;background-image:linear-gradient(180deg,rgba(255,255,255,.38) 0%,rgba(255,255,255,.1) 46%,rgba(0,0,0,.12) 100%)!important;box-shadow:0 5px 0 ' + AD + ',0 11px 16px rgba(25,12,45,.34),inset 0 1px 0 rgba(255,255,255,.7),inset 0 -2px 0 rgba(0,0,0,.14)!important;text-shadow:0 1px 0 rgba(0,0,0,.28);transition:transform .08s,box-shadow .08s}' +
        R + '.btn-primary-pill:active,' + R + '.btn-primary-pill-flex:active,' + R + '.btn.pri:active{transform:translateY(4px)!important;box-shadow:0 1px 0 ' + AD + ',0 3px 6px rgba(25,12,45,.3),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -1px 0 rgba(0,0,0,.14)!important}' +
        R + '.btn-primary-pill::before,' + R + '.btn-primary-pill-flex::before,' + R + '.btn.pri::before{content:"";position:absolute;left:5%;right:5%;top:3px;height:46%;border-radius:999px 999px 60% 60%/999px 999px 100% 100%;background:linear-gradient(180deg,rgba(255,255,255,.62),rgba(255,255,255,.06));pointer-events:none}' +
        R + '.btn-primary-pill,' + R + '.btn-primary-pill-flex,' + R + '.btn.pri{filter:saturate(1.25) brightness(1.06)}' +
        R + '.btn-secondary-pill,' + R + '.btn.sec{background-image:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0) 60%)!important;box-shadow:0 4px 0 ' + SH + ',0 9px 14px rgba(25,12,45,.2),inset 0 1px 0 rgba(255,255,255,.9)!important;transition:transform .08s,box-shadow .08s}' +
        R + '.btn-secondary-pill:active,' + R + '.btn.sec:active{transform:translateY(3px)!important;box-shadow:0 1px 0 ' + SH + ',0 3px 6px rgba(25,12,45,.2),inset 0 1px 0 rgba(255,255,255,.7)!important}' +
        R + '.summary-card,' + R + '.card{background-color:color-mix(in srgb,var(--card-solid,var(--card)) 95%,transparent)!important;border:1px solid rgba(255,255,255,.6)!important;background-image:linear-gradient(180deg,rgba(255,255,255,.42),rgba(255,255,255,0) 38%)!important;box-shadow:0 6px 0 ' + SH + ',0 20px 34px rgba(25,12,45,.26),inset 0 2px 0 rgba(255,255,255,.75),inset 0 -3px 8px rgba(0,0,0,.06)!important}' +
        R + '.score-row{border:0!important;padding:11px 14px!important;border-radius:16px;background:var(--chip,rgba(0,0,0,.05));box-shadow:inset 0 3px 6px rgba(20,10,40,.2),inset 0 -1px 0 rgba(255,255,255,.65);align-items:center!important}' +
        R + '.meta-metrics-row{padding:8px 12px;border-radius:12px;background:var(--chip,rgba(0,0,0,.05));box-shadow:inset 0 2px 4px rgba(20,10,40,.16),inset 0 -1px 0 rgba(255,255,255,.6)}' +
        R + '.rank-pill,' + R + '.sum-pill,' + R + '.score-pill,' + R + '.data-score,' + R + '.target-counter-pill,' + R + '.time-counter-pill{box-shadow:0 3px 0 ' + SH + ',inset 0 1px 0 rgba(255,255,255,.7)!important;border:1px solid rgba(255,255,255,.45)}' +
        R + '.ladder-pill{box-shadow:inset 0 2px 4px rgba(20,10,40,.16),inset 0 -1px 0 rgba(255,255,255,.6)}' +
        R + '.ladder-pill.active,' + R + '.ladder-pill.active-alarm{border-color:rgba(255,255,255,.55);background-image:linear-gradient(180deg,rgba(255,255,255,.36),rgba(255,255,255,.04) 55%,rgba(0,0,0,.1));box-shadow:0 4px 0 ' + AD + ',0 8px 12px rgba(25,12,45,.3),inset 0 1px 0 rgba(255,255,255,.7)}' +
        R + '.status-badge-row{border-top:0!important}';
      if (!rep) e3 += 'html:root{--card-solid:#fff}html[data-tod="toi"]:root{--card-solid:#2A2352}';
      var s3 = document.createElement('style'); s3.id = 'kdj-emboss'; s3.textContent = e3; document.head.appendChild(s3);
    }
    /* lớp phủ mờ: nền chỉ còn là không khí, màn chơi và bảng kết quả đọc rõ */
    if (m) {
      var sc = document.createElement('style');
      sc.textContent = '#kd-wbg{transition:filter .5s,transform .5s}body.kdj-play #kd-wbg{filter:blur(5px) brightness(.58) saturate(.9)!important;transform:scale(1.08)}.limit-card{display:none!important}.result-btn-row{margin-top:12px}#final-summary-overlay .final-header,.final-header{text-wrap:balance;max-width:320px;display:inline-block;box-sizing:border-box;font-size:22px!important;line-height:1.3!important;letter-spacing:0!important;text-transform:none!important;color:#fff!important;background:rgba(24,16,58,.82)!important;border:1.5px solid rgba(255,255,255,.2);border-radius:20px;padding:12px 20px!important;text-shadow:none!important;box-shadow:0 8px 22px rgba(10,6,36,.4);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}.kdj-row{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:15px;font-weight:700;color:var(--ink-deep,#fff);padding:2px 0}.kdj-row b{font-weight:800;white-space:nowrap}';
      document.head.appendChild(sc);
      if (document.querySelector('#final-summary-overlay .summary-card')) setupStats();
      /* nền chỉ mờ khi đang chơi Hỏa Luân và Phong Luân; màn bắt đầu và màn kết quả để sáng rõ */
      if (T >= 1) {
        var vis = function (e) { if (!e) return false; var c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.05; };
        setInterval(function () {
          var fin = document.getElementById('final-summary-overlay'), st = document.getElementById('start-prompt-overlay');
          var playing = !(fin && fin.classList.contains('active')) && !vis(st);
          document.body.classList.toggle('kdj-play', playing);
        }, 250);
      }
    }
    var nm = J.n[T];
    if (m) document.title = 'K-DRIVE // ' + nm;
    var t = document.querySelector('.start-title'); if (t && m) t.textContent = nm;
    if (m && (id === 'school' || id === 'uni')) { var sb = document.querySelector('#start-prompt-overlay .btn-primary-pill'); if (sb) sb.textContent = 'Bắt đầu việc chính'; }
    if (m && partLane) { var pb = document.querySelector('#start-prompt-overlay .btn-primary-pill'); if (pb) pb.textContent = 'Bắt đầu việc thêm'; }
    var f = document.querySelector('.final-header'); if (f && m) f.textContent = 'Kết quả: ' + nm;
    /* học sinh, sinh viên: không dùng chữ "lương", ghi là nhận điểm */
    if ((m || rep) && (id === 'school' || id === 'uni')) {
      var fixT = function (t) { return String(t).replace(/Nhận lương/g, 'Nhận điểm').replace(/nhận lương/g, 'nhận điểm').replace(/quay lại làm việc nữa/g, 'quay lại học nữa').replace(/Lương/g, 'Điểm').replace(/lương/g, 'điểm'); };
      var walk = function (root) { try { var w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null), n, a = []; while ((n = w.nextNode())) { if (/[Ll]ương/.test(n.nodeValue)) a.push(n); } a.forEach(function (x) { x.nodeValue = fixT(x.nodeValue); }); } catch (e) {} };
      var runW = function () { walk(document.body); };
      try { new MutationObserver(runW).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
      runW();
      try { var KC = window.KDConfirm; if (KC && KC.ask && !KC.ask.__kdj) { var ask0 = KC.ask; KC.ask = function (o) { o = Object.assign({}, o); ['title', 'body', 'ok', 'cancel'].forEach(function (k) { if (typeof o[k] === 'string') o[k] = fixT(o[k]); }); return ask0.call(KC, o); }; KC.ask.__kdj = 1; } } catch (e) {}
    }
    if (rep) {
      try { if (window.TIERS) for (var ti = 1; ti <= 5; ti++) window.TIERS[ti] = J.lv[ti - 1]; } catch (e) {}
      /* tấm ảnh polaroid chia sẻ: tên cấp và 3 nhãn theo nghề đã chọn, không dùng chữ của văn phòng */
      try {
        var op = window.openPolaroidStudio;
        if (typeof op === 'function' && !op.__kdj) {
          window.openPolaroidStudio = function () {
            var r = op.apply(this, arguments);
            [['card-m-water', 0], ['card-m-fire', 1], ['card-m-wind', 2]].forEach(function (c) { var e = document.getElementById(c[0]); if (e) e.textContent = e.textContent.replace(/^[^:]*:/, J.n[c[1]] + ':'); });
            return r;
          };
          window.openPolaroidStudio.__kdj = 1;
        }
      } catch (e) {}
      [['#card-mod-water', 0], ['#card-mod-fire', 1], ['#card-mod-wind', 2]].forEach(function (c) { var e = document.querySelector(c[0] + ' .mod-title'); if (e) e.textContent = J.n[c[1]]; });
      for (var i = 1; i <= 5; i++) { var n = document.querySelector('#tier-' + i + ' .ladder-name'); if (n) n.textContent = J.lv[i - 1]; }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();

/* Nút "Trang chủ" ở màn bắt đầu ca làm việc (Hỏa / Thủy / Phong luân) */
(function () {
  function add() {
    var ov = document.getElementById('start-prompt-overlay');
    if (!ov || document.getElementById('kdj-home')) return;
    var st = document.createElement('style');
    st.textContent = '#kdj-home{position:absolute;z-index:60;left:10px;top:max(18px,env(safe-area-inset-top));display:inline-flex;align-items:center;gap:3px;height:38px;padding:0 12px 0 7px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(30,18,60,.62);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:800 13px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}#kdj-home:active{transform:scale(.96)}#kdj-home svg{width:18px;height:18px}';
    document.head.appendChild(st);
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'kdj-home';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Trang chủ';
    b.onclick = function (e) {
      e.stopPropagation();
      var g = false; try { g = localStorage.getItem('kdrive_guest') === '1'; } catch (x) {}
      location.href = g ? '../index.html' : '../tram_dieu_phoi.html';
    };
    ov.appendChild(b);
    /* Hộp bắt đầu ca: tên việc + nút nằm chung trong một hộp cho rõ */
    var t = ov.querySelector('.start-title'), go = ov.querySelector('.btn-primary-pill');
    if (t && go && !document.getElementById('kdj-box')) {
      var cs = document.createElement('style');
      cs.textContent = '#kdj-box{width:100%;max-width:340px;box-sizing:border-box;display:flex;flex-direction:column;align-items:stretch;gap:14px;padding:20px 16px 16px;border-radius:28px;background:linear-gradient(180deg,rgba(40,24,78,.8),rgba(22,14,48,.86));border:1px solid rgba(255,255,255,.22);box-shadow:0 16px 36px rgba(15,8,35,.45);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}#kdj-box .start-title{margin:0!important;color:#FFE082!important;font-size:27px!important;line-height:1.2!important;text-shadow:none!important;text-wrap:balance}#kdj-box .btn-primary-pill{max-width:none!important;width:100%!important;margin:0!important}';
      document.head.appendChild(cs);
      var bx = document.createElement('div'); bx.id = 'kdj-box';
      t.parentNode.insertBefore(bx, t); bx.appendChild(t); bx.appendChild(go);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
