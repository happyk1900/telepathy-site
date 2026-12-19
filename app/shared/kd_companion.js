/* ===== kd_companion.js: bạn đồng hành dùng chung (câu thoại + hiển thị ở màn kết quả) =====
   Cần nạp sau shared/kdrive_mascots.js. Dùng ở: trạm điều phối (lời nhắc) và 3 trang tập luyện (màn kết quả).
   Câu thoại chỉ là lời động viên, không đọc hay đánh giá tình trạng sức khỏe. */
(function () {
  'use strict';
  /* mỗi nhóm có thể có nhiều câu; hiện đang 1 câu/nhóm, thêm câu mới chỉ cần thêm vào mảng */
  var LINES = {
    hero: {
      night_sleep: ["Đêm đã sâu rồi, bạn nghỉ ngơi thật ngon để hồi phục năng lượng nhé.", "Khép lại một ngày thôi bạn. Ngủ sâu là bước đầu tiên để rèn tâm trí.", "Chúc bạn ngủ ngon. Ngày mai chúng ta lại cùng tiến bước tìm Hắc Long Thần."],
      pre_sleep: ["{n} phút nữa là đến giờ ngủ rồi, bạn chuẩn bị buông bỏ ồn ào nhé.", "{n} phút nữa đến giờ nghỉ ngơi rồi. Giữ nhịp sinh học đều đặn bạn nhé."],
      night_awake: ["Bạn vẫn còn thức sao? Thân tâm cần tĩnh lặng thì phản xạ mới sắc bén.", "Đêm muộn rồi đó bạn ơi. Hãy để cơ thể được nghỉ ngơi phục hồi nào."],
      night_wake: ["Được thôi, thức thêm 30 phút. Mình canh giờ cùng bạn nhé.", "30 phút nữa thôi bạn nhé. Ngủ đủ thì mai mình mới có sức đi tiếp."],
      night_again: ["Hết 30 phút rồi. Mình đi ngủ thôi bạn, mai tiếp tục hành trình nhé.", "Đến giờ nghỉ thật rồi. Cất màn hình đi, mai mình lại bên nhau."],
      day_close: ["Một ngày nữa đã khép lại trọn vẹn, cảm ơn sự kiên trì của bạn hôm nay.", "Chúng ta vừa đi qua một ngày kỷ luật. Giấc ngủ ngon đang chờ bạn phía trước.", "Thêm một ngày bền bỉ, dấu ấn của Hắc Long Thần lại sáng hơn một chút."],
      open: ["Chào buổi sáng! Hôm nay mình nạp chỉ số cùng nhau nhé, có bạn đồng hành thật vui.", "Ngày mới bắt đầu rồi! Khởi động nhẹ nhàng và giữ vững nhịp sinh học bạn nhé.", "Bình minh lên rồi. Mình cùng mài sắc phản xạ để tiến gần Hắc Long Thần nào."],
      balance: ["Ngồi xuống tựa lưng một chút, nhìn dòng xe qua lại rồi ta lại bước tiếp.", "Đến giờ nhấp một ngụm nước rồi. Hít thở sâu cùng mình một nhịp nhé.", "Dừng lại một nhịp, hít sâu thở chậm. Bình tĩnh chính là sức mạnh lớn nhất."],
      care_thirst: ["Làm một ngụm trà ấm rồi tính tiếp nào, đừng để bụng rỗng đối mặt với thử thách.", "Mình khát nước rồi. Bạn cho mình một ly nhé?", "Cơ thể cần nước đều đặn. Chạm vào mình để cho uống nha.", "Một ly nước mát sẽ giúp mình tỉnh táo hơn. Bạn giúp mình nhé!"],
      care_miss1: ["Một ngày rồi mới thấy bạn, mình nhớ bạn lắm! Chạm vào mình nha."],
      care_miss2: ["Hai ngày rồi bạn mới ghé. Rèn luyện cùng mình vài phút nhé."],
      care_sulk: ["Chào mừng bạn quay lại. Mọi thứ vẫn nguyên chỗ cũ. Chạm vào mình, mình bắt đầu lại nhẹ nhàng nhé."],
      care_calm: ["Cảm ơn bạn đã quay lại. Mình bắt đầu lại từ hôm nay nhé."],
      care_ok: ["Mình ổn! Cảm ơn bạn đã quan tâm mình. Giữ nhịp đều nhé."],
      care_ask: ["Hôm nay bạn đã uống ly nước nào chưa? Chạm vào mình để ghi lại nhé."],
      care_water: ["Bạn đã uống {n} ly nước rồi. Giữ nhịp như vậy nhé."],
      high: ["Hôm nay phố xá đông đúc, nhưng trong lòng mình đã có một khoảng lặng rất yên.", "Phản xạ xuất sắc ngoài mong đợi! Tốc độ não bộ của bạn đang ở phong độ đỉnh cao.", "Điểm số tuyệt vời! Tâm trí bạn đang đạt tới sự tập trung rất sâu.", "Độ nhạy phi thường! Tinh thần này thật xứng đáng chạm tới Hắc Long Thần."],
      ok: ["Kết quả rất ổn định, bạn đã giữ được sự tập trung chuẩn xác hôm nay.", "Bài tập hoàn thành tốt. Cứ đều đặn từng chút một thế này là rất chuẩn."],
      low: ["Không sao cả bạn ơi, mỗi ngày một nhịp khác nhau, quan trọng là mình đã nỗ lực.", "Đừng bận tâm về điểm số. Chỉ cần bạn luyện tập đều, phản xạ sẽ tự nhạy lại."],
      tasks: ["Hôm nay còn {n} việc nhỏ đang chờ bạn. Chạm chấm đỏ trên quả cầu để xem nhé!"],
      left: ["Hôm nay còn {n} bài rèn trí. Mình cùng làm nốt nhé, từng bài một thôi."],
      done: ["Hôm nay phố xá đông đúc, nhưng trong lòng mình đã có một khoảng lặng rất yên.", "Xong cả 3 bài rồi, bạn làm tốt lắm! Thân tâm hôm nay được rèn trọn vẹn.", "Xuất sắc! Hôm nay bạn đã làm đủ ba bài, kỷ luật thật đáng nể.", "Xong ba bài rồi! Hành trình đến với Hắc Long Thần lại gần thêm một bước."],
      state_not_synced: ["Mình chưa nhận được dữ liệu từ {dev} sáng nay. Hãy nạp chỉ số vào quả cầu để mình tiến hóa nhé."],
      state_in_progress: ["Còn chấm đỏ trên quả cầu. Chạm vào, mình dọn từng mục nhé."],
      state_mind_ready: ["Ba bài rèn trí xong rồi! Chạm chấm đỏ để làm nốt mục cơ thể."],
      state_body_ready: ["Mục cơ thể xong rồi. Mình làm 3 bài Tam Luân nhé."],
      onb_gate: ["Hoàn thành {n} việc thể lực hôm nay để mở việc chính nhé. Chạm chấm đỏ trên quả cầu để xem.", "Còn {n} việc thể lực nữa là bạn được nhận việc chính. Mình làm từng việc một thôi."],
      onb_pick: ["Bạn đã được duyệt làm việc chính rồi. Chọn việc chính ở thẻ bên dưới nhé."],
      onb_work: ["Đến giờ làm việc chính rồi bạn. Hôm nay còn {n} bài, rảnh lúc nào làm lúc đó nhé.", "Làm việc chính thôi nào. Còn {n} bài hôm nay, xong là nhận lương."],
      onb_rest: ["Hôm nay là ngày nghỉ của công việc này. Mai mình làm việc chính lại nhé."],
      onb_done: ["Hôm nay bạn xong việc chính rồi. Mai mình làm tiếp nhé."],
      state_mushin: ["Địa Luân xong, Tam Luân xong, bạn đạt Vô Ngã!"]
    },
    pig: {
      night_sleep: ["Đêm rồi bạn ơi, ngủ đi nhé. Mai mình gặp lại nhau!"],
      pre_sleep: ["Còn {n} phút nữa là đến giờ ngủ. Tớ canh giờ cho bạn nhé!"],
      night_awake: ["Khuya rồi, tớ vẫn thức với bạn nè."],
      night_wake: ["Hừm… thức thêm chút nhé, 30 phút thôi. Tớ canh giờ cho!", "Lại thức nữa à? Tớ buồn ngủ lắm… nhưng ráng thêm 30 phút với bạn.", "Tớ díp mắt rồi… 30 phút nữa thôi nha, rồi mình cùng nghỉ."],
      night_again: ["Hết 30 phút rồi nè. Mình đi ngủ thôi bạn ơi, mai gặp lại!", "Tớ ngáp mấy lần rồi đó. Ngủ đi bạn, mai tớ vẫn ở đây!", "Tớ ngủ trước nhé… chúc bạn ngủ ngon, mai gặp!"],
      day_close: ["Hết ngày rồi nè. Hôm nay vậy là đủ, mai mình tiếp nhé!", "Sang ngày mới rồi. Mai mình chơi tiếp nha!"],
      open: ['Chào buổi sáng! Nạp chỉ số vào quả cầu rồi cùng tớ mài sắc thanh kiếm phản xạ nào!'],
      balance: ['Có lẽ đến giờ nhấp một ngụm nước rồi đó. Hít thở sâu cùng Baby Boo nha.'],
      care_thirst: ["Bụng Boo đang đánh trống tùng tùng rồi đây này, cho Boo xin ly soda đi mà!", "Tớ khát quá… bạn cho tớ uống một ly nhé?", "Họng tớ khô rồi nè. Chạm vào tớ để cho tớ uống nha!", "Tớ muốn một ly gì đó mát mát. Bạn giúp tớ với!"],
      care_miss1: ["Một ngày rồi mới thấy bạn, tớ nhớ bạn lắm! Chạm vào tớ nha."],
      care_miss2: ["Hai ngày rồi bạn mới ghé thăm Baby Boo, tớ nhớ bạn nhiều lắm! Chạm vào tớ nhé."],
      care_sulk: ["Ôi bạn về rồi! Baby Boo nhớ bạn lắm. Chạm vào tớ, mình làm từ từ thôi nha."],
      care_calm: ["Hì, tớ hết dỗi rồi! Cảm ơn bạn đã vào thăm Baby Boo."],
      care_ok: ["Tớ ổn lắm! Cảm ơn bạn đã quan tâm tớ!"],
      care_ask: ["Bạn đã uống ly nước nào hôm nay chưa? Chạm vào tớ để ghi lại nha."],
      care_water: ["Bạn đã uống {n} ly nước rồi, tớ vui lắm!"],
      high: ["Tadaaa! Bạn thấy màn biểu diễn vừa rồi thế nào? Kỷ luật cũng vui như đi xem xiếc vậy!", 'Tuyệt chiêu quá đỉnh! Tặng bạn một tràng vỗ tay!'],
      ok: ['Ổn áp đó! Thêm một lượt nữa là ninja lên trình liền!'],
      low: ["Khán giả về hết rồi à... Nhưng không sao, chỉ cần bạn còn ở đây là Boo lại diễn tiếp!", 'Không sao cả, ninja ngã thì đứng dậy phủi bụi luyện lại thôi!'],
      tasks: ['Còn {n} việc nhỏ đang chờ bạn hôm nay. Chạm chấm đỏ trên quả cầu để xem nha!'],
      left: ['Còn {n} bài rèn não nè! Baby Boo tập cùng bạn, ninja ra chiêu thôi!'],
      done: ["Tadaaa! Bạn thấy màn biểu diễn vừa rồi thế nào? Kỷ luật cũng vui như đi xem xiếc vậy!", 'Xong cả 3 bài rồi! Ninja Baby Boo vỗ tay tặng bạn!'],
      state_not_synced: ["Oáp... Buồn ngủ ríu cả mắt! Mau nạp chỉ số từ {dev} cho Quả cầu để tớ tỉnh giấc nào bạn ơi!"],
      state_in_progress: ["Tín hiệu đã lên rồi nhưng vẫn còn chấm đỏ kìa. Chạm vào Quả cầu rồi cùng Baby Boo đi dọn nhiệm vụ thôi!"],
      state_mind_ready: ["Ba bài rèn não xong rồi, giỏi quá nha! Giờ chạm chấm đỏ trên quả cầu, làm nốt mấy việc cho cơ thể để hoàn tất Địa Luân nào!"],
      state_body_ready: ["Các mục cơ thể hôm nay xong hết rồi, ninja chăm chỉ ghê! Mau vào mài phản xạ và trí nhớ với 3 bài Luân để gom trọn bộ huy hiệu đi nào!"],
      onb_gate: ["Ê, còn {n} việc thể lực nữa là bạn được nhận việc chính đó! Chạm chấm đỏ trên quả cầu, làm từng việc một thôi.", "Làm xong {n} việc thể lực là mình mở khoá việc chính nè. Cố lên bạn ơi!"],
      onb_pick: ["Bạn được duyệt làm việc chính rồi, giỏi quá! Chọn việc chính ở thẻ bên dưới nào."],
      onb_work: ["Đến giờ làm việc chính rồi nè! Hôm nay còn {n} bài, rảnh lúc nào làm lúc đó nha.", "Làm việc chính thôi bạn ơi! Còn {n} bài là xong việc chính, nhận lương liền."],
      onb_rest: ["Hôm nay là ngày nghỉ của công việc này, bạn cứ thong thả nha. Mai mình làm việc chính lại!"],
      onb_done: ["Xong việc chính hôm nay rồi, bạn giỏi ghê! Mai mình làm việc chính tiếp nha."],
      state_mushin: ["Đỉnh cao chóp bu! Địa Luân xong, Tam Luân xong, bạn chạm cảnh giới Mushin rồi! Vũ trụ K-Drive đang sáng bừng vì bạn!"]
    },
    kairos: {
      night_sleep: ["Đã đến giờ nghỉ. Ngủ đủ cũng là một phần của luyện tập. Mai mình gặp lại."],
      pre_sleep: ["Còn {n} phút nữa là đến giờ nghỉ. Mình canh giờ giúp bạn."],
      night_awake: ["Khuya rồi. Mình ở đây, bạn cứ thong thả."],
      night_wake: ["Được, thêm 30 phút. Xong việc thì nghỉ nhé.", "Thêm 30 phút nữa. Mình ghi nhận, nhưng giấc ngủ cũng cần được ưu tiên.", "30 phút nữa thôi. Sau đó hãy cho cơ thể nghỉ ngơi."],
      night_again: ["Hết 30 phút. Nghỉ thôi, mai làm tiếp.", "Đủ rồi. Ngủ ngon, mai quay lại nhịp quen.", "Mình nghỉ trước. Chúc bạn ngủ ngon."],
      day_close: ["Hết ngày. Việc nào chưa xong để mai, không sao.", "Sổ hôm nay đã khép. Mai tiếp tục nhịp quen."],
      open: ['Chào buổi sáng. Hoàn thành đo chỉ số để bắt đầu nhé.'],
      balance: ["Động cơ đang quá nhiệt. Tắt máy, ngồi xuống ghế ngắm trăng vành đai một chút.", 'Dành một nhịp để điều hòa: uống nước, giữ lưng thẳng và tập trung vào hơi thở.'],
      care_thirst: ["Đến giờ bổ sung nước. Cho mình một ly nhé.", "Cơ thể cần nước đều đặn. Chạm vào mình để cho uống.", "Nhắc nhẹ: một ly nước ngay bây giờ. Bạn giúp mình nhé."],
      care_miss1: ["Vắng một ngày. Không sao, quay lại nhịp là được. Chạm vào mình nhé."],
      care_miss2: ["Hai ngày rồi bạn mới ghé. Mình ghi nhận bạn đã quay lại. Chạm vào mình nhé."],
      care_sulk: ["Chào mừng trở lại. Hàng ngũ vẫn nguyên, không ai tính sổ. Chạm vào mình để bắt đầu lại, từng bước nhỏ."],
      care_calm: ["Được rồi, mình bỏ qua. Bắt đầu lại từ hôm nay nhé."],
      care_ok: ["Mình ổn. Cảm ơn bạn đã quan tâm. Giữ nhịp đều nhé."],
      care_ask: ["Hôm nay bạn đã uống ly nước nào chưa? Chạm vào mình để ghi lại."],
      care_water: ["Bạn đã uống {n} ly nước. Giữ nhịp như vậy nhé."],
      high: ["Tốc độ phản xạ hôm nay đạt đỉnh! Không có chướng ngại nào cản được chúng ta.", 'Tập trung rất tốt. Điểm của bạn đã vượt mốc cao nhất trước đó. Duy trì phong độ này!'],
      ok: ['Hoàn thành tốt. Mỗi lượt đều là một bước tiến. Giữ nhịp nhé.'],
      low: ["Chậm một phần nghìn giây cũng là thất bại. Nhưng người cầm lái giỏi là kẻ biết đứng dậy sau mỗi khúc cua.", 'Não bộ cần một nhịp làm nóng. Nghỉ 30 giây rồi thực hiện lại hiệp tiếp theo.'],
      tasks: ['Còn {n} việc cần hoàn thiện hôm nay. Chạm chấm đỏ trên quả cầu và xử lý từng việc một.'],
      left: ['Còn {n} bài rèn não. Kỷ luật là bước đều mỗi ngày, bắt đầu thôi.'],
      done: ["Tốc độ phản xạ hôm nay đạt đỉnh! Không có chướng ngại nào cản được chúng ta.", 'Đã hoàn thành đủ 3 bài hôm nay. Kỷ luật hôm nay đã trọn vẹn.'],
      state_not_synced: ["Báo cáo: Chưa nhận được dữ liệu từ {dev} sáng nay. Hãy kết nối để kích hoạt trạm điều phối."],
      state_in_progress: ["Còn mục chưa xong. Kiểm tra các chấm đỏ trên quả cầu."],
      state_mind_ready: ["Ba bài tư duy xong rồi. Giờ làm nốt mục cơ thể."],
      state_body_ready: ["Chỉ số cơ thể xong rồi. Bắt đầu 3 bài tư duy nhé."],
      state_mushin: ["Xuất sắc. Thể xác và tâm trí hợp nhất, bạn đạt Mushin."]
    },
    lumina: {
      night_sleep: ["Đêm rồi… tín hiệu trên trời dịu lại. Bạn nghỉ nhé, mai mình gặp lại."],
      pre_sleep: ["Còn {n} phút nữa là đến giờ ngủ. Mình canh giờ cho bạn nhé."],
      night_awake: ["Khuya rồi… mình vẫn ở đây cùng bạn."],
      night_wake: ["Ừm, mình thức cùng bạn 30 phút. Chỉ một chút thôi nhé.", "Lại một vòng nữa à? Mình vẫn ở đây thêm 30 phút.", "Mắt mình sắp khép rồi… 30 phút nữa thôi."],
      night_again: ["Hết 30 phút rồi. Đi ngủ thôi bạn, mai mình bắt sóng tiếp.", "Sao đã lên cao lắm rồi. Nghỉ nhé bạn.", "Mình ngủ trước nhé. Ngủ ngon!"],
      day_close: ["Ngày hôm nay khép lại rồi. Mai mình bắt sóng tiếp nhé.", "Hết ngày rồi bạn ơi. Nghỉ ngơi thôi, mai tính tiếp."],
      open: ['Đã kết nối. Kiểm tra chỉ số cơ thể trước nhé.'],
      balance: ["Đến giờ nghỉ rồi. Nhắm mắt lại nhé.", 'Hãy thả lỏng thị giác vài giây và uống một ngụm nước ấm nhé.'],
      care_thirst: ["Năng lượng sinh thái của khoang đã chạm mức tới hạn, cần tiếp tế bụi sao ngay.", "Báo cáo: bình nước của mình đã cạn. Bạn cho mình một ly nhé?", "Cần bổ sung nhiên liệu. Chạm vào mình để cho uống nhé.", "Mình khát rồi. Một ly nước sẽ giúp mình hoạt động tốt hơn."],
      care_miss1: ["Một ngày không thấy tín hiệu của bạn, mình nhớ lắm! Chạm vào mình nhé."],
      care_miss2: ["Hai ngày mất liên lạc rồi. Bạn quay lại là mình mừng lắm! Chạm vào mình nhé."],
      care_sulk: ["Ánh sáng vẫn chờ bạn ở đây. Bạn về là tốt rồi. Chạm vào mình để thắp lại nhẹ nhàng nhé."],
      care_calm: ["Tín hiệu đã về, mình hết dỗi rồi! Cảm ơn bạn đã vào thăm mình."],
      care_ok: ["Hệ thống ổn định. Cảm ơn bạn đã quan tâm mình."],
      care_ask: ["Bạn đã uống ly nước nào hôm nay chưa? Chạm vào mình để ghi lại nhé."],
      care_water: ["Bạn đã uống {n} ly nước rồi, mình thấy vui lắm!"],
      high: ["Quỹ đạo sinh học của bạn đang đồng bộ hoàn hảo với các vì tinh tú.", 'Phán đoán rất chuẩn! Dữ liệu ghi nhận một bước tiến mới so với trước đó!'],
      ok: ['Dữ liệu đã ghi nhận. Thêm một lượt nữa để mở rộng bản đồ tư duy nhé.'],
      low: ['Một chút nhiễu sóng trong quỹ đạo phán đoán. Thử lại một lần nữa để tái định vị mục tiêu nào.'],
      tasks: ['Phát hiện {n} mục đang chờ cập nhật. Chạm chấm đỏ trên quả cầu để đồng bộ nhé.'],
      left: ['Còn {n} bài trên bản đồ tư duy hôm nay. Sẵn sàng kích hoạt chưa?'],
      done: ["Quỹ đạo sinh học của bạn đang đồng bộ hoàn hảo với các vì tinh tú.", 'Bản đồ tư duy hôm nay đã sáng đủ 3 điểm. Rất tuyệt!'],
      state_not_synced: ["Tín hiệu quỹ đạo gián đoạn. Cần đồng bộ dữ liệu từ {dev} để mở bản đồ định vị ngày mới."],
      state_in_progress: ["Còn vài chấm đỏ trên quả cầu. Chạm vào để hoàn thành."],
      state_mind_ready: ["Ba bài tư duy xong! Xử lý các chấm đỏ cơ thể trên quả cầu."],
      state_body_ready: ["Địa Luân xong. Vào Tam Luân làm ba bài hôm nay."],
      state_mushin: ["Mọi mục tiêu hôm nay đã xong! Bạn đạt Mushin."]
    },
    aether: {
      night_sleep: ["Đêm rồi… ánh sáng của mình dịu lại. Bạn nghỉ ngơi nhé, mai mình gặp lại."],
      pre_sleep: ["Còn {n} phút nữa là đến giờ nghỉ. Mình giữ giờ giúp bạn nhé."],
      night_awake: ["Đêm đã sâu… mình vẫn ở đây với bạn."],
      night_wake: ["Ừm, mình thức thêm 30 phút cùng bạn nhé.", "Lại thức thêm à… mình vẫn ở đây 30 phút nữa.", "Ánh sáng mình mờ dần rồi… 30 phút nữa thôi nhé."],
      night_again: ["Hết 30 phút rồi. Mình cùng nghỉ nhé bạn.", "Đêm sâu rồi, bạn ngủ đi nhé. Mai mình sáng lại.", "Mình tắt sáng trước nhé. Ngủ ngon!"],
      day_close: ["Một ngày đã khép lại. Mai mình đi tiếp cùng nhau nhé.", "Hết ngày rồi. Cảm ơn bạn đã ghé, mai gặp lại."],
      open: ['Tần số lượng tử đồng điệu... Năng lượng ánh sáng của bạn đã sẵn sàng cho ngày mới.'],
      balance: ["Ngồi xuống đài pha lê này, hòa hơi thở vào sự tĩnh mịch của ngàn năm.", 'Lõi rung động êm dịu... Hãy hít thở sâu để thư giãn một chút nhé.'],
      care_thirst: ["Ánh sáng của mình dịu đi… bạn cho mình một ly nước nhé?", "Mình khát… chạm vào mình để cho mình uống nhé.", "Một ly nước mát sẽ làm mình sáng lên đó. Bạn giúp mình nhé?"],
      care_miss1: ["Một ngày rồi… ánh sáng của mình nhớ bạn. Chạm vào mình nhé."],
      care_miss2: ["Hai ngày rồi bạn mới ghé… mình nhớ bạn nhiều lắm. Chạm vào mình nhé."],
      care_sulk: ["Tín hiệu của bạn đã về. Không vội gì cả. Chạm vào mình để mình cùng nhịp lại nhé."],
      care_calm: ["Ánh sáng đã ấm lại rồi. Cảm ơn bạn đã ghé thăm mình."],
      care_ok: ["Mình ổn, ánh sáng rất êm. Cảm ơn bạn đã quan tâm."],
      care_ask: ["Hôm nay bạn đã uống ly nước nào chưa? Chạm vào mình để ghi lại nhé."],
      care_water: ["Bạn đã uống {n} ly nước rồi… mình thấy ấm áp lắm."],
      high: ["Mặt biển phẳng lặng không một gợn sóng. Trí nhớ và tâm cảnh của bạn đã đạt độ sáng tỏ.", 'Ánh sáng bừng sáng rực rỡ! Bạn vừa chạm một mốc cao mới.'],
      ok: ['Ánh sáng ổn định. Một lượt nữa sẽ rực rỡ hơn đó.'],
      low: ["Ký ức như cát dưới đáy biển, càng khuấy càng đục. Hãy để nó lắng xuống tự nhiên.", 'Dao động nhẹ nhàng... Cứ thư thái, dòng năng lượng sẽ tự sắp xếp lại trong lượt sau.'],
      tasks: ['Còn {n} điều nhỏ đang chờ... Chạm chấm đỏ trên quả cầu để ánh sáng soi đường nhé.'],
      left: ['Còn {n} bài rèn não. Hít một hơi, rồi bước vào dòng chảy nhé.'],
      done: ["Mặt biển phẳng lặng không một gợn sóng. Trí nhớ và tâm cảnh của bạn đã đạt độ sáng tỏ.", 'Cả ba bài đã trọn vẹn, ánh sáng hôm nay thật ấm. Cảm ơn bạn.'],
      state_not_synced: ["*Lõi rung động mờ ảo...* Quả cầu đang chờ dữ liệu từ {dev} để khởi tạo dòng sáng đầu ngày."],
      state_in_progress: ["*Sóng năng lượng khẽ lay động...* Dòng chảy đã khơi thông, nhưng còn vài điểm nghẽn. Cùng Aether chạm vào Quả cầu hoàn thiện nhé."],
      state_mind_ready: ["*Ánh sáng tâm trí thuần khiết...* Giờ hãy chăm cho cơ thể, từng chấm đỏ nhỏ, để đánh thức Địa Luân."],
      state_body_ready: ["*Sức sống mặt đất tràn trề...* Địa Luân đã sáng. Hãy đưa tâm trí hòa vào dòng chảy của ba bài Luân nhé."],
      state_mushin: ["*Cực quang bùng nở vô tận...* Cơ thể, tâm trí và vạn vật hòa làm một. Bạn đang ở trạng thái Mushin, ánh sáng thuần khiết."]
    },
    cat_mecha: {
      night_sleep: ["Meo… đêm rồi bạn ơi, ngủ đi nhé. Tai neon của mình cũng tắt đèn rồi. Mai gặp lại!"],
      pre_sleep: ["Meo, còn {n} phút nữa là đến giờ ngủ. Mình canh giờ cho bạn nha!"],
      night_awake: ["Khuya rồi meo, mình vẫn thức với bạn đây."],
      night_wake: ["Meo… thức thêm 30 phút thôi nhé. Mình canh giờ cho.", "Lại thức nữa à? Mình buồn ngủ lắm, ráng thêm 30 phút thôi.", "Mắt mình híp lại rồi… 30 phút nữa thôi meo."],
      night_again: ["Hết 30 phút rồi meo. Đi ngủ thôi bạn, mai gặp lại!", "Mình ngáp dài rồi nè. Ngủ đi bạn!", "Mình cuộn tròn ngủ trước nhé. Ngủ ngon!"],
      day_close: ["Hết ngày rồi meo. Mai mình làm tiếp nhé!", "Sổ hôm nay đóng rồi meo. Nghỉ thôi bạn."],
      open: ['Meo~ Nhập chỉ số vào quả cầu rồi mình chạy bài hôm nay nào!'],
      balance: ['Chu kỳ nghỉ ngắn: uống một ngụm nước, duỗi lưng một chút nhé. Meo!'],
      care_thirst: ["Hết dầu máy rồi, khục khục... Mau tiếp tế cho con mèo này một ly nước rỉ sét coi!", "Meo… bình làm mát của mình cạn rồi. Cho mình một ly nhé?", "Meo! Mình khát. Chạm vào mình để cho uống nhé!", "Cần nạp nước, tai neon sắp mờ rồi. Bạn giúp mình nhé, meo."],
      care_miss1: ["Meo! Một ngày rồi mới thấy bạn, mình nhớ bạn lắm! Chạm vào mình nhé."],
      care_miss2: ["Meo meo, hai ngày rồi mới thấy bạn, nhớ bạn nhiều lắm! Chạm vào mình nhé."],
      care_sulk: ["Hệ thống vẫn chờ bạn, không báo lỗi gì cả. Chạm vào mình để khởi động lại nhẹ nhàng, meo."],
      care_calm: ["Meo! Tai neon sáng lại rồi, mình hết dỗi. Cảm ơn bạn đã ghé thăm."],
      care_ok: ["Hệ thống ổn áp, meo! Cảm ơn bạn đã quan tâm mình."],
      care_ask: ["Meo, hôm nay bạn đã uống ly nước nào chưa? Chạm vào mình để ghi lại nhé."],
      care_water: ["Bạn đã uống {n} ly nước rồi, tai neon của mình sáng hẳn lên, meo!"],
      high: ["Hôm nay làm ăn khá đấy! Nhặt được thêm một ngày kỷ luật sạch bóng, không tì vết!", 'Điểm cao nhất mới, tai neon sáng rực luôn! Meo meo!'],
      ok: ['Hoàn tất lượt chạy, ổn áp! Thêm một lượt để nâng cấp nữa nhé.'],
      low: ["Đời quật cho móp vỏ máy thôi chứ làm sao hỏng được bộ vi xử lý của ta. Đứng dậy!", 'Hơi trễ nhịp thôi, khởi động lại hệ thống rồi chạy tiếp nào!'],
      tasks: ['Meo! Còn {n} việc đang nhấp nháy chờ bạn. Chạm chấm đỏ trên quả cầu nhé.'],
      left: ['Còn {n} bài chưa chạy. Mèo Mecha sẵn sàng, bắt đầu thôi!'],
      done: ["Hôm nay làm ăn khá đấy! Nhặt được thêm một ngày kỷ luật sạch bóng, không tì vết!", 'Cả 3 bài đã chạy xong. Đuôi khớp nối vẫy chào, meo!'],
      state_not_synced: ["Meo... Pin tai neon đang xuống thấp. Nạp dữ liệu từ {dev} cho quả cầu nào!"],
      state_in_progress: ["Meo! Hệ thống đã sáng nhưng còn chấm đỏ nhấp nháy. Chạm quả cầu, mình dọn từng việc nhé."],
      state_mind_ready: ["Ba bài rèn não đã chạy xong, tai neon sáng rực! Giờ xử lý nốt chấm đỏ của cơ thể để hoàn tất Địa Luân nhé. Meo!"],
      state_body_ready: ["Địa Luân đã xong, đuôi khớp nối vẫy vẫy! Vào chạy 3 bài Luân để hoàn tất bộ nhé. Meo!"],
      state_mushin: ["Meo meo meo! Toàn bộ hệ thống sáng xanh, bạn đạt Mushin rồi! Tai neon bật chế độ lễ hội luôn!"]
    },
    fox_quantum: {
      night_sleep: ["Đêm rồi, hạt lượng tử cũng lặng xuống. Bạn ngủ đi nhé, mai cáo gặp lại bạn."],
      pre_sleep: ["Còn {n} phút nữa là tới giờ ngủ. Cáo canh giờ cho bạn nhé."],
      night_awake: ["Khuya rồi, cáo vẫn thức cùng bạn."],
      night_wake: ["Ừm, cáo thức thêm 30 phút với bạn. Chỉ một chút thôi nhé.", "Lại thức nữa à? Cáo ráng thêm 30 phút nữa.", "Đuôi cáo xìu xuống rồi… 30 phút nữa thôi nhé."],
      night_again: ["Hết 30 phút rồi. Mình cùng đi ngủ nhé bạn.", "Cáo ngáp rồi nè. Ngủ đi bạn, mai gặp lại!", "Cáo cuộn đuôi ngủ trước nhé. Ngủ ngon!"],
      day_close: ["Hết ngày rồi. Việc gì chưa xong để mai, mình không vội.", "Sang ngày mới rồi. Mai mình tiếp nhé bạn."],
      open: ['Chào buổi sáng! Hạt lượng tử đã nhảy múa, nạp chỉ số vào quả cầu để bắt đầu nào.'],
      balance: ["Năng lượng đang bị phân rã sang chiều không gian khác. Hãy tụ khí định thần lại.", 'Dừng một nhịp: nhấp ngụm nước, thả lỏng vai rồi mình đi tiếp nhé.'],
      care_thirst: ["Cáo khát nước quá… bạn cho mình một ly nhé?", "Hạt trong đuôi mình khô rồi. Chạm vào mình để cho uống nhé!", "Mình thèm một ly nước mát. Bạn giúp mình nhé?"],
      care_miss1: ["Một ngày rồi mới thấy bạn, cáo nhớ bạn lắm! Chạm vào mình nhé."],
      care_miss2: ["Hai ngày rồi bạn mới ghé, hạt của mình nhảy loạn vì nhớ! Chạm vào mình nhé."],
      care_sulk: ["Cáo biết bạn sẽ quay lại. Chưa mất gì cả. Chạm vào mình để mình bắt đầu lại từ nhịp nhẹ nhé."],
      care_calm: ["Hạt của mình yên lại rồi, hết dỗi! Cảm ơn bạn đã ghé thăm."],
      care_ok: ["Mình ổn lắm! Cảm ơn bạn đã quan tâm cáo nhé."],
      care_ask: ["Hôm nay bạn đã uống ly nước nào chưa? Chạm vào mình để ghi lại nhé."],
      care_water: ["Bạn đã uống {n} ly nước rồi, đuôi mình vẫy vui lắm!"],
      high: ["Xác suất chiến thắng của bạn hôm nay là 100%! Một quyết định phán đoán xuất sắc.", 'Bật nhảy lượng tử! Bạn vừa vượt mốc cao nhất của chính mình.'],
      ok: ['Kết quả ổn định. Thử thêm một lượt, biết đâu lại có bước nhảy mới.'],
      low: ["Mọi ngã rẽ sai lầm chỉ là một nhánh thực tại chưa tối ưu. Hãy chọn lại ở bước tiếp theo.", 'Hạt hơi tản mát, không sao. Gom lại rồi thử lần nữa nhé.'],
      tasks: ['Có {n} việc đang chờ trong quả cầu. Chạm chấm đỏ để xem nhé, cáo tò mò quá!'],
      left: ['Còn {n} bài rèn não. Mình cùng bật nhảy tiếp nhé!'],
      done: ["Xác suất chiến thắng của bạn hôm nay là 100%! Một quyết định phán đoán xuất sắc.", 'Đủ 3 bài rồi, đuôi xù lấp lánh hết cỡ! Hay lắm.'],
      state_not_synced: ["Hmm, hạt lượng tử vẫn đang ngủ. Nạp dữ liệu từ {dev} để đánh thức cả trạm nhé."],
      state_in_progress: ["Còn vài chấm đỏ. Chạm quả cầu, mình xem từng cái nhé."],
      state_mind_ready: ["Ba bài trí não đã xong, nhanh nhạy quá! Giờ chạm chấm đỏ, chăm nốt cơ thể để Địa Luân cũng sáng nào."],
      state_body_ready: ["Địa Luân hôm nay đã sáng! Vào 3 bài Luân thôi, cái đuôi nhiều đuôi của mình đang háo hức đây."],
      state_mushin: ["Wow! Thể xác và tâm trí cùng sáng, cảnh giới Mushin là đây rồi! Hạt lượng tử nhảy múa vì bạn."]
    },
    lion_zen: {
      night_sleep: ["Đêm rồi, sen khép cánh. Bạn nghỉ ngơi nhé, mai mình gặp lại."],
      pre_sleep: ["Còn {n} phút nữa là đến giờ nghỉ. Mình canh giờ cho bạn nhé."],
      night_awake: ["Khuya rồi, mình ngồi yên cùng bạn đây."],
      night_wake: ["Được, mình thức thêm 30 phút cùng bạn.", "Thêm 30 phút nữa. Hãy giữ lòng nhẹ nhàng nhé.", "Cánh sen sắp khép… 30 phút nữa thôi."],
      night_again: ["Hết 30 phút. Mình cùng nghỉ thôi bạn.", "Đêm đã sâu. Ngủ ngon nhé, mai mình tiếp tục.", "Mình nhắm mắt trước nhé. Ngủ ngon."],
      day_close: ["Hết ngày. Hít thở sâu rồi nghỉ nhé, mai làm tiếp.", "Ngày khép lại rồi. Không vội, mai mình tiếp."],
      open: ['Chào buổi sáng. Nhập chỉ số vào quả cầu rồi bắt đầu nhé.'],
      balance: ['Hít vào chậm, thở ra dài. Một ngụm nước ấm cũng là món quà cho bản thân.'],
      care_thirst: ["Võ công cao cường đến đâu cũng cần một chén cháo ấm lót dạ. Dâng trà lên đây!", "Sen cần nước mới nở. Bạn cho mình một ly nhé?", "Mình hơi khát. Chạm vào mình để cho mình uống, thong thả thôi.", "Một ly nước ấm sẽ làm lòng mình lặng hơn. Bạn giúp mình nhé?"],
      care_miss1: ["Một ngày rồi mới thấy bạn, mình nhớ bạn. Chạm vào mình nhé."],
      care_miss2: ["Hai ngày rồi bạn mới ghé, mình nhớ bạn nhiều. Chạm vào mình nhé."],
      care_sulk: ["Sen vẫn nở chờ bạn. Có bạn về là đủ. Chạm vào mình để mình thở và bắt đầu lại nhé."],
      care_calm: ["Sen nở lại rồi, mình hết dỗi. Cảm ơn bạn đã ghé thăm."],
      care_ok: ["Mình bình an. Cảm ơn bạn đã quan tâm."],
      care_ask: ["Hôm nay bạn đã uống ly nước nào chưa? Chạm vào mình để ghi lại, thong thả thôi."],
      care_water: ["Bạn đã uống {n} ly nước rồi, lòng mình nhẹ hẳn."],
      high: ["Bản lĩnh như tùng bách đứng vững trong gió tuyết. 60 ngày rèn giũa đã tạo nên một ý chí kiên định!", 'Như sen vươn lên khỏi mặt nước, bạn đã vượt mốc cao nhất của mình.'],
      ok: ['Vững vàng và đều đặn. Một lượt nữa, tâm vẫn lặng nhé.'],
      low: ["Tuyết rơi dày chỉ để thử sức chịu đựng của cành cây. Giữ thẳng lưng, thở sâu nào!", 'Mặt nước chỉ gợn chút thôi. Lắng lại rồi thử thêm một lượt.'],
      tasks: ['Còn {n} việc đang chờ. Chạm chấm đỏ trên quả cầu và làm từng việc một, thong thả thôi.'],
      left: ['Còn {n} bài rèn não. Thong thả mà đều, bắt đầu nhé.'],
      done: ["Bản lĩnh như tùng bách đứng vững trong gió tuyết. 60 ngày rèn giũa đã tạo nên một ý chí kiên định!", 'Ba bài đã trọn vẹn. Sen hôm nay nở rất đẹp.'],
      state_not_synced: ["Mặt hồ còn phẳng lặng, chờ bạn. Hãy kết nối {dev} để bông sen đầu ngày hé nở."],
      state_in_progress: ["Sen đã hé nụ nhưng còn vài chấm đỏ. Hít sâu, chạm quả cầu và làm từng việc, không vội."],
      state_mind_ready: ["Tâm trí đã lắng, ba bài đã xong. Giờ chăm cho cơ thể từng chút một, để Địa Luân trọn vẹn."],
      state_body_ready: ["Địa Luân hôm nay đã trọn. Hít vào chậm, rồi bước vào ba bài Luân thật tĩnh tại."],
      state_mushin: ["Hoa sen nở trọn. Thân và tâm cùng tĩnh lặng, bạn đã chạm Mushin. Xin cảm ơn."]
    },
    dragon_gold: {
      night_sleep: ["Đêm đã xuống, vảy vàng cũng dịu lại. Bạn nghỉ đi, mai ta gặp lại."],
      pre_sleep: ["Còn {n} phút nữa là đến giờ nghỉ. Ta canh giờ giúp bạn."],
      night_awake: ["Khuya rồi, ta vẫn ở đây với bạn."],
      night_wake: ["Được, ta thức thêm 30 phút cùng bạn. Chỉ một chút thôi.", "Lại thức nữa à? Thêm 30 phút, rồi nghỉ nhé.", "Mắt rồng díp lại rồi… 30 phút nữa thôi."],
      night_again: ["Hết 30 phút rồi. Nghỉ thôi bạn, mai ta tiếp tục.", "Đêm đã khuya lắm. Ngủ ngon nhé bạn.", "Ta ngủ trước nhé. Chúc bạn ngủ ngon."],
      day_close: ["Hết ngày rồi. Mai mình tiếp tục hành trình nhé bạn.", "Sổ hôm nay đã đóng. Nghỉ thôi, mai gặp lại."],
      open: ['Hoàng Kim chào ngày mới. Nhập chỉ số vào quả cầu nhé.'],
      balance: ["Dù là hoàng đế cũng có lúc cần buông rèm nghỉ ngơi. Cung điện này đêm nay hoàn toàn thuộc về khanh.", 'Rồng cũng cần nghỉ ngơi: một ngụm nước, vài hơi thở sâu rồi ta tiếp tục.'],
      care_thirst: ["Long khát rồi. Bạn cho ta một ly nước nhé?", "Vảy vàng khô cả. Chạm vào ta để cho ta uống nhé.", "Ta muốn một ly nước mát. Bạn giúp ta nhé?"],
      care_miss1: ["Một ngày rồi mới thấy bạn, ta nhớ lắm. Chạm vào ta nhé."],
      care_miss2: ["Hai ngày rồi bạn mới ghé, ta nhớ nhiều lắm. Chạm vào ta nhé."],
      care_sulk: ["Long vẫn chờ bạn, không trách gì cả. Vảy vẫn còn đó. Chạm vào ta để thắp lại từ từ nhé."],
      care_calm: ["Vảy vàng sáng lại rồi, ta hết dỗi. Cảm ơn bạn đã ghé thăm."],
      care_ok: ["Ta khỏe lắm. Cảm ơn bạn đã quan tâm."],
      care_ask: ["Hôm nay bạn đã uống ly nước nào chưa? Chạm vào ta để ghi lại nhé."],
      care_water: ["Bạn đã uống {n} ly nước rồi, ta mừng lắm."],
      high: ["Chín mảnh vảy đã tề tựu! Vương quốc mây vàng nghiêng mình trước hành trình phi thường của khanh!", 'Ngọc rồng bừng sáng! Bạn đã vượt mốc cao nhất của chính mình.'],
      ok: ['Bài làm vững vàng. Thêm một lượt nữa để ngọc thêm rực rỡ.'],
      low: ['Rồng bay cao đôi khi cũng chao nhẹ. Lấy lại nhịp rồi thử lại nhé.'],
      tasks: ['Còn {n} việc chờ trong quả cầu. Chạm chấm đỏ để xem, ta cùng hoàn thành.'],
      left: ['Còn {n} bài rèn não. Cùng ta bay thêm một vòng nhé.'],
      done: ["Chín mảnh vảy đã tề tựu! Vương quốc mây vàng nghiêng mình trước hành trình phi thường của khanh!", 'Đủ ba bài, ngọc rồng sáng trọn vẹn hôm nay. Rất xứng đáng.'],
      state_not_synced: ["Long ngủ chưa tỉnh. Hãy kết nối {dev}, để vảy vàng bắt đầu một ngày mới."],
      state_in_progress: ["Long khí đã vận, còn vài việc chưa trọn. Chạm vào quả cầu, ta cùng hoàn thành từng việc một."],
      state_mind_ready: ["Ba bài trí lực xong. Giờ chăm cơ thể nhé."],
      state_body_ready: ["Địa Luân đã viên mãn. Hãy vào ba bài Luân, để trí lực song hành cùng thân lực."],
      state_mushin: ["Cánh cửa Hư Không đã mở toang! Hắc Long Thần sắp thức tỉnh từ tro tàn kỷ luật của khanh!", "Vảy vàng rực sáng! Thân tâm hợp nhất, bạn đã đạt cảnh giới Mushin. Thật xứng danh."]
    }
  };
  var FALLBACK = 'pig';

  /* Hắc Long Thần: giọng riêng, uy nghiêm và thâm trầm; nhắc về tĩnh lặng, hơi thở và vô ngã */
  LINES.hac_long = {
    night_sleep: ["Đêm đã xuống. Hãy thở ra thật chậm, rồi buông mọi thứ. Mai ta gặp lại."],
    pre_sleep: ["Còn {n} phút nữa là đến giờ nghỉ. Hãy để hơi thở chậm lại trước."],
    night_awake: ["Khuya rồi. Ta vẫn ở đây, im lặng cùng bạn."],
    night_wake: ["Ta thức thêm 30 phút. Giữ hơi thở đều, đừng để tâm chạy theo.", "Lại thêm 30 phút. Bóng tối không vội, bạn cũng đừng vội.", "Thêm 30 phút nữa thôi. Sau đó hãy để thân thể được yên."],
    night_again: ["Hết 30 phút. Đã đến lúc buông. Ngủ đi, ta canh giấc cho bạn.", "Đêm sâu rồi. Thở ra, và để mọi điều tự lặng xuống.", "Ta khép mắt trước. Chúc bạn một giấc ngủ không mộng."],
    day_close: ["Một ngày đã khép. Không giữ gì, không đuổi gì. Mai ta tiếp tục.", "Sổ hôm nay đã đóng. Hãy nghỉ trong tĩnh lặng."],
    open: ['Ta chào bạn từ Hư Không. Nhập chỉ số vào quả cầu nhé.'],
    balance: ['Dừng lại một nhịp. Hít vào, thở ra. Chỉ cần như thế rồi ta đi tiếp.'],
    care_thirst: ["Ta khát. Mang cho ta một ngụm nước, như giọt sương giữa Hư Không.", "Vảy ta khô đi. Chạm vào ta để ta được uống.", "Một ly nước mát thôi. Ta đợi."],
    care_miss1: ["Một ngày vắng bạn. Ta không đếm, nhưng ta nhận ra. Chạm vào ta nhé."],
    care_miss2: ["Hai ngày rồi. Hư Không im lặng hơn thường lệ. Chạm vào ta nhé."],
    care_sulk: ["Ta vẫn ở đây, không giận gì cả. Ánh vảy sẽ sáng lại cùng bạn. Chạm vào ta để thắp lại từ từ."],
    care_calm: ["Vảy ta sáng lại. Cảm ơn bạn đã quay về."],
    care_ok: ["Ta ổn. Cảm ơn bạn đã hỏi han."],
    care_ask: ["Hôm nay bạn đã uống nước chưa? Chạm vào ta để ghi lại."],
    care_water: ["Bạn đã uống {n} ly nước. Thân thể biết ơn bạn."],
    high: ['Sét tím rạch ngang Hư Không. Bạn vừa vượt chính mình, và vẫn không bám vào nó.'],
    ok: ['Bài làm vững. Thêm một lượt nữa, giữ hơi thở đều.'],
    low: ['Bóng tối cũng có lúc chao đảo. Thở chậm lại, rồi thử lần nữa.'],
    tasks: ['Còn {n} việc đang chờ trong quả cầu. Chạm chấm đỏ, ta làm từng việc một.'],
    left: ['Còn {n} bài rèn não. Đi tiếp thôi, từng bước một.'],
    done: ['Đủ ba bài. Quả cầu lặng sáng. Hôm nay bạn đã làm trọn phần mình.'],
    state_not_synced: ["Hư Không đang im. Hãy kết nối {dev}, để chín mảnh vảy bắt đầu rung."],
    state_in_progress: ["Long khí đã vận, còn vài việc chưa trọn. Chạm vào quả cầu, ta làm từng việc một."],
    state_mind_ready: ["Ba bài trí lực xong. Giờ chăm cơ thể nhé."],
    state_body_ready: ["Địa Luân đã viên mãn. Hãy vào ba bài Luân, để trí lực song hành cùng thân lực."],
    state_mushin: ["Không còn người đo, không còn thứ bị đo. Chỉ còn hơi thở. Bạn đã chạm cảnh vô ngã."]
  };
  function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function isGuest() { return ls('kdrive_guest', '') === '1'; }
  function hasMascots() { return typeof KD_MASCOTS !== 'undefined' && typeof kdMascot === 'function'; }

  /* các bạn dùng được: 4 bạn khởi đầu + các bạn đã mua (đọc từ ví, chỉ để hiển thị; ví lõi mới là nơi xác nhận) */
  function owned() {
    if (!hasMascots()) return [FALLBACK];
    var own = Object.keys(KD_MASCOTS).filter(function (id) { return KD_MASCOTS[id].price === 0 && !KD_MASCOTS[id].auto; });
    if (isGuest()) return own;
    try {
      var d = JSON.parse(ls('kdrive_user_data', 'null'));
      if (d && Array.isArray(d.owned_mascots)) d.owned_mascots.forEach(function (id) { if (KD_MASCOTS[id] && own.indexOf(id) < 0) own.push(id); });
    } catch (e) {}
    return own;
  }
  function current() {
    var id = ls('kdrive_companion', FALLBACK);
    return (hasMascots() && KD_MASCOTS[id] && owned().indexOf(id) >= 0) ? id : FALLBACK;
  }
  function pick(kind, id, vars) {
    id = id || current();
    var set = (LINES[id] || LINES[FALLBACK])[kind] || (LINES[FALLBACK][kind]) || [];
    var t = set.length ? set[Math.floor(Math.random() * set.length)] : '';
    if (vars) Object.keys(vars).forEach(function (k) { t = t.split('{' + k + '}').join(vars[k]); });
    return t;
  }
  function pickAt(kind, id, idx, vars) {   // chọn câu theo thứ tự cố định (không đổi mỗi lần vẽ lại)
    id = id || current();
    var set = (LINES[id] || LINES[FALLBACK])[kind] || (LINES[FALLBACK][kind]) || [];
    var t = set.length ? set[Math.abs(idx || 0) % set.length] : '';
    if (vars) Object.keys(vars).forEach(function (k) { t = t.split('{' + k + '}').join(vars[k]); });
    return t;
  }
  function nameOf(id) { return hasMascots() && KD_MASCOTS[id] ? KD_MASCOTS[id].name : 'Baby Boo'; }

  /* ---------- màn kết quả của 3 trang tập luyện ---------- */
  function luanKey() {
    var p = location.pathname;
    return /thuyluan/.test(p) ? 'thuy_luan' : /hoaluan/.test(p) ? 'hoa_luan' : /phongluan/.test(p) ? 'phong_luan' : null;
  }
  function injectCss() {
    if (document.getElementById('kdc-css')) return;
    var st = document.createElement('style'); st.id = 'kdc-css';
    st.textContent =
      '.kdc-strip{display:flex;align-items:center;gap:10px;width:92%;max-width:340px;margin:6px 0 2px;text-align:left}' +
      '.kdc-av{flex:0 0 auto;width:68px;height:68px;border-radius:50%;background:rgba(255,255,255,.16);border:1.5px solid rgba(255,255,255,.55);box-shadow:0 8px 18px rgba(0,0,0,.28)}' +
      '.kdc-av svg{width:100%;height:100%;display:block}' +
      '.kdc-bub{flex:1;min-width:0;padding:9px 12px;border-radius:16px 16px 16px 4px;background:rgba(20,14,40,.6);border:1px solid rgba(255,255,255,.28);' +
      'backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#fff;font:600 12.5px/1.4 system-ui,"Be Vietnam Pro",sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.5)}' +
      '.kdc-coin{display:inline-block;margin-top:6px;padding:2px 9px;border-radius:999px;background:rgba(255,213,74,.95);color:#5a3a00;font:800 11.5px/1.4 system-ui,sans-serif;font-style:normal;text-shadow:none}' +
      '.kdc-bub b{display:block;font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;opacity:.8;margin-bottom:2px}';
    document.head.appendChild(st);
  }
  function renderResult(ov, key) {
    var old = ov.querySelector('.kdc-strip'); if (old) old.parentNode.removeChild(old);
    var scoreEl = document.getElementById('final-score-display'), stageEl = document.getElementById('stage-badge-title');
    var score = parseInt(scoreEl && scoreEl.textContent, 10) || 0;
    var stage = ((stageEl && stageEl.textContent.match(/\d/)) || ['1'])[0];
    var bk = 'kdrive_comp_best_' + key + '_' + stage;
    var prev = parseFloat(ls(bk, '0')) || 0;
    /* high = vượt kỷ lục của chính bạn (lần đầu chưa có mốc nên chỉ là "ok"); low = chưa tính điểm */
    var kind = score <= 0 ? 'low' : (prev > 0 && score > prev ? 'high' : 'ok');
    if (score > prev) { try { localStorage.setItem(bk, String(score)); } catch (e) {} }
    /* ghi giờ tập và điểm để quả cầu học "giờ nào hợp với bạn" (chỉ lưu trên máy) */
    if (score > 0 && !window.__kdFrozen) { try { var tk = 'kdrive_train_log', ta = JSON.parse(ls(tk, '[]')); if (!Array.isArray(ta)) ta = []; ta.push({ d: (window.kdDayDate?kdDayDate():new Date()).toDateString(), h: new Date().getHours(), k: key, s: score }); if (ta.length > 300) ta = ta.slice(-300); localStorage.setItem(tk, JSON.stringify(ta)); } catch (e) {} }
    /* thưởng Coin: bài có điểm +luan (1 lần/ngày/bài), vượt kỷ lục +rec; ví lõi tự chặn trùng và áp trần mỗi ngày */
    var got = 0, bonusAny = false;
    if (window.KD && KD.earn && score > 0) {
      var dk = (window.TrainStore && TrainStore.dayKD) ? TrainStore.dayKD() : undefined;   /* ngày lúc bắt đầu bài (qua 0:00 trong 15 phút vẫn tính ngày cũ) */
      var r1 = KD.earn('luan', key, true, dk), r2 = kind === 'high' ? KD.earn('rec', key, true, dk) : null;   /* quiet: tự chọn tiếng bên dưới */
      got = (r1 ? r1.gain + r1.bonus : 0) + (r2 ? r2.gain + r2.bonus : 0);
      bonusAny = !!((r1 && r1.bonus) || (r2 && r2.bonus));
    }
    /* khi nhận Coin, ví lõi đã cho Coin bay lên giữa màn hình kèm tiếng còi DJ; ở đây chỉ phát thêm nếu phá kỷ lục mà không nhận được Coin */
    if (window.KDSfx && got <= 0 && kind === 'high') KDSfx.play('victory');
    var id = current(), lvl = kind === 'high' ? 5 : kind === 'ok' ? 3 : 2;
    injectCss();
    var el = document.createElement('div'); el.className = 'kdc-strip'; el.setAttribute('role', 'status');
    el.innerHTML = '<div class="kdc-av">' + kdMascot(id, lvl) + '</div><div class="kdc-bub"><b></b><span></span></div>';
    el.querySelector('b').textContent = nameOf(id);
    el.querySelector('span').textContent = pick(kind, id);
    if (got > 0) { var c = document.createElement('i'); c.className = 'kdc-coin'; c.textContent = '+' + got + ' Coin'; el.querySelector('.kdc-bub').appendChild(c); }
    else if (score > 0 && window.KD && KD.noCoinMsg) { var why = KD.noCoinMsg(); if (why) { var c2 = document.createElement('i'); c2.className = 'kdc-coin'; c2.style.background = 'rgba(255,255,255,.85)'; c2.textContent = why; el.querySelector('.kdc-bub').appendChild(c2); } }
    if (window.TrainStore && TrainStore.late && TrainStore.late()) { var ln = document.createElement('i'); ln.className = 'kdc-coin'; ln.style.background = 'rgba(255,255,255,.85)'; ln.style.marginLeft = '6px'; ln.textContent = 'Bài này bắt đầu trước 24:00 nên tính cho hôm qua'; el.querySelector('.kdc-bub').appendChild(ln); }
    var row = ov.querySelector('.result-btn-row');
    if (row) ov.insertBefore(el, row); else ov.appendChild(el);
  }
  function hook() {
    var ov = document.getElementById('result-overlay'), key = luanKey();
    if (!ov || !key || !hasMascots() || window.__chore) return;   /* việc nhà buổi tối có bảng điểm riêng (kd_chore.js) */
    new MutationObserver(function () {
      if (ov.classList.contains('active')) { if (!ov.getAttribute('data-kdc')) { ov.setAttribute('data-kdc', '1'); try { renderResult(ov, key); } catch (e) {} } }
      else ov.removeAttribute('data-kdc');
    }).observe(ov, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();

  /* thần linh mốc 99 ngày: kế thừa nền giọng Hắc Long Thần, ghi đè các nhóm câu Gemini đã soạn riêng (vui→high/done, buon→low, doi→care_thirst, met→balance, dac_dao→state_mushin) */
  var GOD_SAY = {
    tam_long: { vui: ["Mặt hồ phẳng lặng gợn sóng reo vui. Bạn đã tiến thêm một bước vững chắc rồi đấy!", "Nhìn xem, hoa sen trong đầm nở rộ vì kỷ luật của bạn hôm nay."], buon: ["Nước có thể uốn mình qua mọi khúc quanh. Đừng vội nản lòng, tĩnh tâm lại nào.", "Mây đen trên trời rồi cũng tan thành mưa để trời lại xanh biếc thôi."], doi: ["Bình nước đã cạn đáy rồi. Rót cho ta một chén trà thanh nhiệt nhé?", "Cơ thể khô khát thì ý chí khó định. Mau nạp chút cam lộ thanh khiết nào!"], met: ["Ngồi xuống đệm cói này, nghe tiếng nước chảy róc rách và thở chậm lại.", "Tạm gác lại nhọc nhằn. Hãy để tâm trí nghỉ ngơi như dòng sông về biển cả."], dac_dao: ["99 ngày kiên trì nhặt từng dấu vết. Bạn đã hóa thành dòng nước bất tử!", "Không cần thiết bị thần thánh, chính ý chí thuần khiết của bạn đã đánh thức Thần Long."] },
    thu_ho: { vui: ["Chiếc khiên rực sáng! Cân nặng và thể trạng của bạn đang ở trạng thái hoàng kim!", "Mỗi con số đo đạc chuẩn xác là một lớp giáp kiên cố bảo vệ sinh mệnh."], buon: ["Cơ thể nặng nề là lúc cơ bắp đang tôi luyện. Giữ vững tư thế, ta đỡ cho bạn!", "Cán cân có lúc nghiêng lúc lệch, điều quan trọng là ngọn lửa bên trong không tắt."], doi: ["Lò năng lượng đang báo động đỏ! Cần tiếp tế khoáng chất ngay lập tức.", "Chiếc khiên này không thể bảo vệ bạn nếu bạn để bụng rỗng đâu đấy!"], met: ["Hạ khiên xuống, tựa lưng vào vách đá nghỉ ngơi một nhịp nào.", "Phục hồi cũng là một phần của kỷ luật thép. Thư giãn cơ bắp đi chiến binh!"], dac_dao: ["99 ngày làm chủ thể trạng đích thực! Chiếc khiên Thủ Hộ đã hóa kim cương bất hoại.", "Một tinh thần thép ngự trị trong một cơ thể vững như bàn thạch. Đắc đạo rồi!"] },
    long_vuong: { vui: ["Nhịp đập hôm nay rực rỡ như bình minh! Vương quốc này tự hào về kỷ luật của bạn.", "Tốc độ xử lý và phản xạ tuyệt vời! Vương miện thời gian thuộc về bạn."], buon: ["Nhịp tim có nhanh có chậm, thời gian vẫn trôi không đợi ai. Đứng dậy bước tiếp nào!", "Ngai vàng này được đúc từ những ngày giông bão nhất. Giữ vững khí phách lên!"], doi: ["Đồng hồ sinh học điểm giờ rồi! Mau dâng trà hoàng cúc để hồi sinh năng lượng.", "Long thể bất an vì thiếu nước đấy! Uống ngay một ngụm mật mây vàng nào."], met: ["Nhịp tim đang căng thẳng, nhắm mắt lại điều hòa hơi thở cùng ta.", "Bánh răng cỗ máy thời gian cũng cần bôi trơn. Hãy nghỉ ngơi để tái sinh uy lực."], dac_dao: ["99 ngày chuẩn xác từng mili-giây sinh học! Bạn đã làm chủ hoàn toàn thời gian và sinh mệnh.", "Long Vương hạ cờ kính cẩn. Bạn chính là bậc quân vương kỷ luật đích thực!"] }
  };
  Object.keys(GOD_SAY).forEach(function (g) {
    var s = GOD_SAY[g], o = {}; Object.keys(LINES.hac_long).forEach(function (k) { o[k] = LINES.hac_long[k]; });
    o.high = s.vui; o.done = s.vui; o.low = s.buon; o.care_thirst = s.doi; o.balance = s.met; o.state_mushin = s.dac_dao;
    LINES[g] = o;
  });
  LINES.bach_long = LINES.hac_long;
    /* Lời chào sáng khi dữ liệu đã nạp rồi: không nhắc nạp chỉ số nữa. Bạn nào chưa có câu riêng thì dùng câu chung. */
  (function () { var OK = ['Chào buổi sáng! Mọi thứ đã sẵn sàng, mình cùng đi tiếp hôm nay nhé.', 'Ngày mới rồi. Chỉ số đã đủ, mình cùng giữ nhịp thôi.']; Object.keys(LINES).forEach(function (k) { if (!LINES[k].open_ok) LINES[k].open_ok = OK; }); if (LINES.pig) LINES.pig.open_ok = ['Chào buổi sáng! Chỉ số đủ rồi, tớ với cậu cùng đi tiếp hôm nay nhé!']; })();
  window.KDCompanion = { lines: LINES, owned: owned, current: current, pick: pick, pickAt: pickAt, nameOf: nameOf };
})();
