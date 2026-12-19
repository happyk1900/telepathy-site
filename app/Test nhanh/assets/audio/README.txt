Đặt các file nhạc nền (mp3) vào thư mục này. App chọn bài theo giờ máy:
  05:00 - 10:59  morning.mp3
  11:00 - 14:59  noon.mp3
  15:00 - 18:59  sunset.mp3
  19:00 - 22:59  evening_party.mp3
  23:00 - 04:59  midnight_zen.mp3
- Thiếu file của khung giờ đó thì nút loa mờ đi và báo đúng tên file đang thiếu (vd. assets/audio/morning.mp3).
- Nhạc tự lặp, âm lượng 0.35. Chuyển giữa 3 bài đo và Báo cáo thì nhạc phát tiếp đúng giây đang chạy (cùng một bài, kể cả khi vừa qua mốc giờ).
- Muốn ép dùng một file duy nhất: đặt window.KD_BGM_SRC = 'đường/dẫn/file.mp3' trước thẻ nạp kdrive_core.js.
