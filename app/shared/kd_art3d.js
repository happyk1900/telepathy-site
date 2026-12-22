/* K-DRIVE: thay hình 2D của các món "prop" (cốc, bình, đồ uống) bằng ảnh 3D do Jimmy vẽ.
   Ảnh: assets/tram_items/<mã>.webp. Món chưa có ảnh giữ nguyên hình cũ. Tự chạy trên mọi trang (kd_music.js nạp file này),
   chờ KD_SHOP và kd_world_art sẵn sàng rồi đổi svg của món thành <image>, nên mọi chỗ vẽ đồ uống đều thấy ảnh 3D. */
(function () {
  'use strict';
  if (window.KDArt3D) return;
  var IDS = {}; 'dr_aether_1 dr_aether_2 dr_aether_3 dr_boo_1 dr_boo_2 dr_boo_3 dr_cat_1 dr_cat_2 dr_cat_3 dr_chrono_1 dr_chrono_2 dr_chrono_3 dr_dragon_1 dr_dragon_2 dr_dragon_3 dr_fox_1 dr_fox_2 dr_fox_3 dr_hac_1 dr_hac_2 dr_hac_3 dr_hero_1 dr_hero_2 dr_hero_3 dr_kairos_1 dr_kairos_2 dr_kairos_3 dr_kuro_1 dr_kuro_2 dr_kuro_3 dr_lion_1 dr_lion_2 dr_lion_3 dr_long_1 dr_long_2 dr_long_3 dr_lumina_1 dr_lumina_2 dr_lumina_3 dr_tam_1 dr_tam_2 dr_tam_3 dr_thu_1 dr_thu_2 dr_thu_3 prop_boba prop_cocktail prop_coffee prop_gourd prop_phin prop_water'.split(' ').forEach(function (k) { IDS[k] = 1; });
  var s = document.currentScript, base = s && s.src ? s.src.replace(/shared\/kd_art3d\.js.*$/, '') : '';
  function patch() {
    var K = window.KD_SHOP; if (!K || !K.items) return 0; var n = 0;
    K.items.forEach(function (it) {
      if (it && it.slot === 'prop' && IDS[it.id] && !it.__3d) {
        it.svg = '<image href="' + base + 'assets/tram_items/' + it.id + '.webp" x="0" y="0" width="48" height="48" preserveAspectRatio="xMidYMid meet"/>';
        it.__3d = 1; n++;
      }
    });
    return n;
  }
  /* đổi ngay lúc món được nạp (trước khi trang vẽ lần đầu): chặn gán KD_SHOP và lệnh items.push */
  function hook(K) {
    if (!K || !K.items || K.__a3) return; K.__a3 = 1;
    var op = K.items.push; K.items.push = function () { var r = op.apply(this, arguments); patch(); return r; };
    patch();
  }
  try {
    if (window.KD_SHOP) hook(window.KD_SHOP);
    else { var _v; Object.defineProperty(window, 'KD_SHOP', { configurable: true, enumerable: true, get: function () { return _v; }, set: function (v) { _v = v; hook(v); } }); }
  } catch (e) {}
  var tries = 0, t = setInterval(function () { patch(); if (++tries > 40) clearInterval(t); }, 250);
  patch(); document.addEventListener('DOMContentLoaded', patch); window.addEventListener('load', patch);
  window.KDArt3D = { patch: patch };
})();
