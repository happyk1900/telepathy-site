/* Nơi làm việc và 6 việc nhà buổi tối theo từng bạn đồng hành (dữ liệu chuẩn hóa, 15 nhân vật). Dùng ở Trạm Điều Phối (thẻ Nơi làm việc) và Phòng ngủ (tap_luyen.html).
   Việc 1-2: ghi nhớ (Thủy Luân) · 3-4: thao tác nhanh (Hỏa Luân) · 5-6: cân chỉnh (Phong Luân). */
(function(){
  var WORKPLACE_BY_COMPANION={
  "ha_vy": "Văn Phòng Ngã Năm",
  "player": "Đoàn Xiếc Hội Chợ",
  "default": "Đoàn Xiếc Hội Chợ",
  "baby_boo": "Đoàn Xiếc Hội Chợ",
  "kairos": "Hãng Xe Cyber",
  "lumina": "Hạm Đội Thám Hiểm",
  "aether": "Xưởng Pha Lê Biển Sao",
  "meo_mecha": "Xưởng Tái Chế Mecha",
  "kuro": "Tiệm Tiền Vàng",
  "cao_luong_tu": "Sảnh Cổng Lượng Tử",
  "su_tu_hoa_sen": "Võ Đường Núi Tuyết",
  "hoang_kim": "Phủ Khâm Sai Mây",
  "tam_long": "Trạm Canh Thư Khố",
  "thu_ho": "Trạm Đo Thể Trọng",
  "long_vuong": "Tháp Chuông Thủy Tộc",
  "bach_kim": "Điện Nghị Sự Thần Giới",
  "hac_long": "Vực Sâu Tinh Vân",
  "chrono_boo": "Xưởng Đồng Hồ Chrono"
};
  var EVENING_CHORES_BY_COMPANION={
  "ha_vy": {
    "room": "Phòng Nhìn Ra Ngã Tư",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Rửa mặt tắm mát"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Uống ngụm nước ấm"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Nấu ăn tối nhẹ"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Hạ bớt đèn phòng"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Hóng gió ngắm cảnh"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Sắp xếp giường nằm"
      }
    ]
  },
  "baby_boo": {
    "room": "Hẻm Sau Sân Khấu",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Rửa mặt lau phấn"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Uống ngụm nước mát"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Hâm nóng đồ ăn"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Ngắt đèn dây rạp"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Ra hẻm hóng gió"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Cất gọn đạo cụ"
      }
    ]
  },
  "kairos": {
    "room": "Đỉnh Thành Phố Mái",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Lau mồ hôi mặt"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Uống ngụm nước lạnh"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Sạc pin xe máy"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Tắt đèn pha xe"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Đón gió trên mái"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Kéo bạt phủ xe"
      }
    ]
  },
  "lumina": {
    "room": "Khoang Điều Áp Trạm",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Lau mặt khăn ẩm"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Nạp đầy bình oxy"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Xả van cân bằng"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Hạ đèn buồng lái"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Canh luồng khí trạm"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Soát tọa độ bay"
      }
    ]
  },
  "aether": {
    "room": "Biển Sao Lặng",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Lau khối phát quang"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Thả đèn hoa đăng"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Gom tia sáng lạc"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Căn góc khúc xạ"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Dõi làn sao trôi"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Xếp cụm pha lê"
      }
    ]
  },
  "meo_mecha": {
    "room": "Lòng Thùng Container",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Lau sạch vỏ sắt"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Xịt mát mạch điện"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Mài đầu mỏ hàn"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Quấn băng cách điện"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Đẩy then cửa thùng"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Gom đinh ốc cáp"
      }
    ]
  },
  "kuro": {
    "room": "Gian Gác Mái Ôm Hũ Vàng",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Chải mượt lông đen"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Lau bóng hũ vàng"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Căn chỉnh thỏi vàng"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Buộc chặt túi gấm"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Hóng gió gác mái"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Xếp chuỗi ngọc lộc"
      }
    ]
  },
  "cao_luong_tu": {
    "room": "Cõi Lượng Tử",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Thu hồi bụi không"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Đếm chu kỳ trăng"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Tóm tia sáng nhánh"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Khép van năng lượng"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Đóng ba cánh cổng"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Xếp cỗ bài không"
      }
    ]
  },
  "su_tu_hoa_sen": {
    "room": "Đạo Viện Trong Sương",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Lau bàn trà đá"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Đo độ sương mù"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Chẻ củi lò sưởi"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Thắp đèn dầu sân"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Quét tuyết bậc thềm"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Xếp thẻ kinh thư"
      }
    ]
  },
  "hoang_kim": {
    "room": "Sảnh Cán Cân Thượng Giới",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Căn giọt dầu cân"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Đếm hòm châu báu"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Đánh bóng chuôi kiếm"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Tắt bớt đèn lồng"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phê duyệt sớ tấu"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Soát sổ công tội"
      }
    ]
  },
  "tam_long": {
    "room": "Chòi Canh Ngọn Đèn Dầu",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Châm dầu đèn bão"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Phủi bụi giấy da"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Vặn nhỏ bấc đèn"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Cất bút mực thước"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Xem mộc niên giám"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Soát sổ ghi tay"
      }
    ]
  },
  "thu_ho": {
    "room": "Pháo Đài Khiên Năng Lượng",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Lưu thể trọng dân"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Đánh bóng mặt khiên"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Sạc lõi năng lượng"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Bật vòng bảo vệ"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Khóa chốt cổng thành"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Soát mục tiêu ngày"
      }
    ]
  },
  "long_vuong": {
    "room": "Thủy Tinh Cung Nửa Đêm",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Soát đồng hồ nước"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Canh thủy triều đêm"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Lau chuỗi ngọc trượng"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Lên cót quả lắc"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Thả rèm ngọc cung"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Kiểm múi giờ nhịp"
      }
    ]
  },
  "bach_kim": {
    "room": "Đỉnh Núi Thần Tuyết Trắng",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Phủ sương ngai vàng"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Điểm danh vạn vật"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Vuốt đôi cánh bạc"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Khép màn mây bạc"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Khảo sát hào quang"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Soát bảng chín ngày"
      }
    ]
  },
  "hac_long": {
    "room": "Vực Đá Obsidian Đêm",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Soát vách đá đen"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Đếm tàn tro sét"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Khơi đốm lửa tím"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Vuốt gai lưng rồng"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Thẩm định luồng gió"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Thu mình khóa vực"
      }
    ]
  },
  "chrono_boo": {
    "room": "Gác Xép Chrono",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Rửa mặt lau bụi giờ"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Uống ngụm nước mát"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Hâm nóng bữa tối"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Tắt bớt đèn đồng hồ"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Ngắm kim giây chạy"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Lên dây cót giường"
      }
    ]
  }
};
  /* tên trong code -> tên trong bảng */
  var ALIAS={hero:'baby_boo',player:'baby_boo',default:'baby_boo',pig:'baby_boo',heo:'baby_boo',cat_mecha:'meo_mecha',fox_quantum:'cao_luong_tu',lion_zen:'su_tu_hoa_sen',dragon_gold:'hoang_kim',bach_long:'bach_kim'};
  function norm(id){id=String(id||'');if(EVENING_CHORES_BY_COMPANION[id])return id;return ALIAS[id]||'ha_vy'}
  window.KDChoreData={WORKPLACE:WORKPLACE_BY_COMPANION,CHORES:EVENING_CHORES_BY_COMPANION,norm:norm,
    workplace:function(id){return WORKPLACE_BY_COMPANION[norm(id)]||WORKPLACE_BY_COMPANION.default},
    chores:function(id){return EVENING_CHORES_BY_COMPANION[norm(id)]}};
})();
