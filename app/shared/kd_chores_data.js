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
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "baby_boo": {
    "room": "Hẻm Sau Sân Khấu",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "kairos": {
    "room": "Đỉnh Thành Phố Mái",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "lumina": {
    "room": "Khoang Điều Áp Trạm",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "aether": {
    "room": "Biển Sao Lặng",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "meo_mecha": {
    "room": "Lòng Thùng Container",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "kuro": {
    "room": "Gian Gác Mái Ôm Hũ Vàng",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "cao_luong_tu": {
    "room": "Cõi Lượng Tử",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "su_tu_hoa_sen": {
    "room": "Đạo Viện Trong Sương",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "hoang_kim": {
    "room": "Sảnh Cán Cân Thượng Giới",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "tam_long": {
    "room": "Chòi Canh Ngọn Đèn Dầu",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "thu_ho": {
    "room": "Pháo Đài Khiên Năng Lượng",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "long_vuong": {
    "room": "Thủy Tinh Cung Nửa Đêm",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "bach_kim": {
    "room": "Đỉnh Núi Thần Tuyết Trắng",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "hac_long": {
    "room": "Vực Đá Obsidian Đêm",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
      }
    ]
  },
  "chrono_boo": {
    "room": "Gác Xép Chrono",
    "tasks": [
      {
        "id": 1,
        "type": "memory",
        "name": "Trí nhớ 1"
      },
      {
        "id": 2,
        "type": "memory",
        "name": "Trí nhớ 2"
      },
      {
        "id": 3,
        "type": "reflex",
        "name": "Phản xạ 1"
      },
      {
        "id": 4,
        "type": "reflex",
        "name": "Phản xạ 2"
      },
      {
        "id": 5,
        "type": "judgment",
        "name": "Phán đoán 1"
      },
      {
        "id": 6,
        "type": "judgment",
        "name": "Phán đoán 2"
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
