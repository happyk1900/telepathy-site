/* ===== kd_tram_shop.js: TRẠM GHÉ THĂM của mình =====
   Bạn bè vào xem trạm của mình sẽ thấy một "cửa sổ buồng lái": nền vũ trụ + hạt bay + vật bay quanh + khung cửa sổ + mặt bàn có đồ đặt,
   và ở giữa là đĩa bay + quả cầu thật (mua ở Trạm điều phối như cũ, file này không bán).
   Dữ liệu: mua = thêm id 'ts_...' vào KD.data.owned_items (trừ Coin vàng, báo máy chủ);
   đang dùng = KD.data.equipped.station = { bg, fx, fr, desk, orb:[…], decor:[…] }.
   API: KDTramShop.open() | mine() | valid(st) | paint(card, st) | winOf(card) | css()
   Cần nạp trước: kdrive_core.js. Đĩa bay + quả cầu thật dựng qua KDRadar.mountStation. */
(function () {
  'use strict';
  if (window.KDTramShop) return;

  var STARS = 'radial-gradient(1.5px 1.5px at 12% 22%,#fff 50%,transparent 52%),radial-gradient(1.5px 1.5px at 78% 14%,#fff 50%,transparent 52%),radial-gradient(1px 1px at 40% 70%,#fff 50%,transparent 52%),radial-gradient(1.5px 1.5px at 88% 62%,#fff 50%,transparent 52%),radial-gradient(1px 1px at 24% 88%,#fff 50%,transparent 52%),radial-gradient(1px 1px at 60% 38%,#fff 50%,transparent 52%)';
  var SKY = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60" preserveAspectRatio="none"><g fill="#0b0626"><rect x="0" y="30" width="16" height="30"/><rect x="18" y="14" width="14" height="46"/><rect x="34" y="34" width="18" height="26"/><rect x="54" y="8" width="12" height="52"/><rect x="68" y="26" width="20" height="34"/><rect x="90" y="18" width="14" height="42"/><rect x="106" y="36" width="18" height="24"/><rect x="126" y="6" width="12" height="54"/><rect x="140" y="24" width="20" height="36"/><rect x="162" y="16" width="14" height="44"/><rect x="178" y="32" width="22" height="28"/></g><g fill="#ff4fd8"><rect x="21" y="20" width="2" height="2"/><rect x="26" y="30" width="2" height="2"/><rect x="57" y="14" width="2" height="2"/><rect x="60" y="26" width="2" height="2"/><rect x="129" y="12" width="2" height="2"/><rect x="132" y="28" width="2" height="2"/></g><g fill="#5be0ff"><rect x="40" y="40" width="2" height="2"/><rect x="72" y="32" width="2" height="2"/><rect x="95" y="26" width="2" height="2"/><rect x="146" y="30" width="2" height="2"/><rect x="166" y="24" width="2" height="2"/></g></svg>') + '")';

  /* kind: bg nền | fx hạt | fr khung | desk mặt bàn | orb vật bay quanh | dec đồ trang trí (treo trên cao hoặc đặt bàn). Giá Coin vàng là số tạm, chỉnh tại đây. */
  /* nền mặc định (ai cũng có, miễn phí): bầu trời sao tím nhẹ, để trạm chưa trang trí vẫn đẹp */
  /* ảnh nền do Jimmy vẽ: assets/tram_bg/<mã>.webp (1080x1920); chưa có ảnh thì dùng màu dự phòng */
  var BG_IMG = { ts_bg_dem: 1, ts_bg_cucquang: 1, ts_bg_hoanghon: 1, ts_bg_tinhvan: 1, ts_bg_daiduong: 1, ts_bg_rung: 1, ts_bg_keo: 1, ts_bg_vang: 1, ts_bg_hode: 1, ts_bg_saobang: 1, ts_bg_cyber: 1, ts_bg_trangmau: 1 };
  function bgUrl(id) { return 'url(assets/tram_bg/' + id + '.webp) center/cover no-repeat'; }
  /* ảnh 3D do Jimmy vẽ: assets/tram_items/<mã>.webp (256px, nền trong suốt); món nào chưa có ảnh thì dùng hình vẽ code cũ */
  var IMG = {}; 'dr_aether_1 dr_aether_2 dr_aether_3 dr_boo_1 dr_boo_2 dr_boo_3 dr_cat_1 dr_cat_2 dr_cat_3 dr_chrono_1 dr_chrono_2 dr_chrono_3 dr_dragon_1 dr_dragon_2 dr_dragon_3 dr_fox_1 dr_fox_2 dr_fox_3 dr_hac_1 dr_hac_2 dr_hac_3 dr_hero_1 dr_hero_2 dr_hero_3 dr_kairos_1 dr_kairos_2 dr_kairos_3 dr_kuro_1 dr_kuro_2 dr_kuro_3 dr_lion_1 dr_lion_2 dr_lion_3 dr_long_1 dr_long_2 dr_long_3 dr_lumina_1 dr_lumina_2 dr_lumina_3 dr_tam_1 dr_tam_2 dr_tam_3 dr_thu_1 dr_thu_2 dr_thu_3 prop_boba prop_cocktail prop_coffee prop_gourd prop_phin prop_water ts_d_cay ts_d_co ts_d_den ts_d_hanhtinh ts_d_sao ts_d_ten_lua ts_d_trang ts_d_ve_tinh ts_o_denlong ts_o_portal ts_o_sua ts_o_vanhdai ts_o_vetinh ts_p_caphe ts_p_plasma ts_p_rong'.split(' ').forEach(function (k) { IMG[k] = 1; });
  /* ảnh khung cửa sổ + mặt bàn (assets/tram_ui). r = cao/rộng của ảnh bàn, f = phần mặt bàn phẳng (trên) so với cả ảnh */
  var UI_DESK = { mac_dinh: { r: .4358, f: .57 }, mecha: { r: .3481, f: .40 }, holo: { r: .4361, f: .46 }, go: { r: .4185, f: .45 }, obsidian: { r: .4037, f: .40 } };
  var UI_FR = { mac_dinh: ['frame_default', .0102], neon: ['frame_neon', .0138], vay: ['frame_vay', .005], phale: ['frame_phale', .0706], go: ['frame_go', .0334] };
  function art(id, svg) { return IMG[id] ? '<img src="assets/tram_items/' + id + '.webp" alt="" draggable="false" decoding="async">' : svg; }
  var DEF_BG = 'radial-gradient(90% 55% at 50% 38%,rgba(120,90,230,.38),transparent 70%),' + STARS + ',linear-gradient(180deg,#0e0836,#1b1158 65%,#241570)';
  var ITEMS = [
    { k: 'bg', id: 'ts_bg_dem', name: 'Đêm sao', price: 60, css: STARS + ',linear-gradient(180deg,#0b0830,#1d1259 70%,#2b1a73)' },
    { k: 'bg', id: 'ts_bg_cucquang', name: 'Cực quang', price: 120, css: 'radial-gradient(120% 60% at 30% 0%,rgba(80,255,190,.38),transparent 60%),radial-gradient(100% 60% at 80% 10%,rgba(150,90,255,.4),transparent 60%),' + STARS + ',linear-gradient(180deg,#06142e,#0c2a4a 70%,#12384f)' },
    { k: 'bg', id: 'ts_bg_hoanghon', name: 'Hoàng hôn tím', price: 120, css: 'radial-gradient(90% 50% at 50% 100%,rgba(255,170,90,.55),transparent 70%),linear-gradient(180deg,#2a1560,#8a3c9a 62%,#ff8e72)' },
    { k: 'bg', id: 'ts_bg_tinhvan', name: 'Tinh vân hồng', price: 180, css: 'radial-gradient(70% 55% at 25% 30%,rgba(255,90,170,.5),transparent 65%),radial-gradient(70% 55% at 78% 70%,rgba(90,140,255,.45),transparent 65%),' + STARS + ',linear-gradient(180deg,#15062f,#2a0f55)' },
    { k: 'bg', id: 'ts_bg_daiduong', name: 'Đại dương sâu', price: 150, css: 'radial-gradient(60% 40% at 50% 0%,rgba(120,255,240,.25),transparent 70%),linear-gradient(180deg,#05324a,#075a78 55%,#0a3f5e)' },
    { k: 'bg', id: 'ts_bg_rung', name: 'Rừng đêm', price: 150, css: STARS + ',radial-gradient(90% 50% at 50% 100%,rgba(120,255,150,.28),transparent 70%),linear-gradient(180deg,#071a1c,#0d3a30 70%,#134a34)' },
    { k: 'bg', id: 'ts_bg_keo', name: 'Kẹo bông', price: 220, css: 'radial-gradient(60% 45% at 20% 20%,rgba(255,255,255,.55),transparent 65%),radial-gradient(60% 45% at 85% 75%,rgba(255,255,255,.4),transparent 65%),linear-gradient(135deg,#ffb3d9,#c7a8ff 55%,#9fd8ff)' },
    { k: 'bg', id: 'ts_bg_vang', name: 'Vàng kim', price: 300, css: 'radial-gradient(80% 50% at 50% 0%,rgba(255,240,170,.5),transparent 65%),linear-gradient(180deg,#5a3a08,#b57a12 60%,#e8b64a)' },
    { k: 'bg', id: 'ts_bg_hode', name: 'Hố đen chân trời', price: 250, css: 'radial-gradient(circle at 50% 42%,#000 0 8%,rgba(255,190,90,.95) 9.5%,rgba(255,110,30,.5) 14%,rgba(160,60,255,.2) 24%,transparent 42%),' + STARS + ',linear-gradient(180deg,#04020c,#120824)' },
    { k: 'bg', id: 'ts_bg_saobang', name: 'Mưa sao băng', price: 200, css: 'linear-gradient(118deg,transparent 0 22%,rgba(255,255,255,.95) 22.3%,transparent 23.5%),linear-gradient(118deg,transparent 0 58%,rgba(190,225,255,.9) 58.3%,transparent 59.4%),linear-gradient(118deg,transparent 0 80%,rgba(255,255,255,.8) 80.2%,transparent 81%),' + STARS + ',linear-gradient(180deg,#050a24,#10205a)' },
    { k: 'bg', id: 'ts_bg_cyber', name: 'Thành phố Cyberpunk', price: 280, css: SKY + ' bottom/100% 38% no-repeat,radial-gradient(70% 50% at 50% 100%,rgba(255,79,216,.45),transparent 70%),linear-gradient(180deg,#14043a,#3a0a63 60%,#7a1a86)' },
    { k: 'bg', id: 'ts_bg_trangmau', name: 'Trăng máu nhật thực', price: 260, css: 'radial-gradient(circle at 50% 36%,#120000 0 10%,rgba(255,80,50,.95) 11% 12.5%,rgba(255,40,20,.3) 17%,transparent 36%),' + STARS + ',linear-gradient(180deg,#12030a,#3a0a14)' },

    { k: 'fx', id: 'ts_x_bui', name: 'Bụi sao vàng', price: 90, sw: 'background:radial-gradient(circle,#ffe9a0 0 14%,transparent 16%) 0 0/16px 16px,#1b1450' },
    { k: 'fx', id: 'ts_x_matrix', name: 'Mưa dữ liệu', price: 120, sw: 'background:repeating-linear-gradient(90deg,rgba(0,255,120,.8) 0 2px,transparent 2px 7px),#04180e' },
    { k: 'fx', id: 'ts_x_tuyet', name: 'Tuyết không gian', price: 100, sw: 'background:radial-gradient(circle,#fff 0 16%,transparent 18%) 0 0/13px 13px,#1a2a5a' },
    { k: 'fx', id: 'ts_x_set', name: 'Tia sét lượng tử', price: 140, sw: 'background:linear-gradient(120deg,transparent 40%,#bfe0ff 44% 48%,transparent 52%),#241a5a' },

    { k: 'fr', id: 'ts_f_buonglai', name: 'Kính buồng lái', price: 160, sw: 'background:#14102e;border:5px solid #59617f;box-shadow:inset 0 0 0 1.5px #7fe8ff' },
    { k: 'fr', id: 'ts_f_neon', name: 'Neon Cyberpunk', price: 180, sw: 'background:#14102e;border:3px solid #ff4fd8;box-shadow:0 0 8px #ff4fd8,inset 0 0 8px #5be0ff' },
    { k: 'fr', id: 'ts_f_vay', name: 'Vảy rồng phát sáng', price: 220, sw: 'background:#14102e;border:5px solid #2fd07a;box-shadow:0 0 8px rgba(255,210,80,.9)' },
    { k: 'fr', id: 'ts_f_phale', name: 'Pha lê băng', price: 200, sw: 'background:#14102e;border:5px solid #bfefff;box-shadow:0 0 8px #6fb4ff' },
    { k: 'fr', id: 'ts_f_go', name: 'Khung gỗ đồng cổ', price: 170, sw: 'background:#14102e;border:5px solid #8a5a2e;box-shadow:0 0 6px rgba(224,168,96,.8),inset 0 0 0 1.5px #d9a95e' },

    { k: 'desk', id: 'ts_k_mecha', name: 'Mặt bàn Mecha', price: 120, sw: 'background:linear-gradient(180deg,#8d96b8,#4a5170)' },
    { k: 'desk', id: 'ts_k_holo', name: 'Kính Hologram', price: 160, sw: 'background:linear-gradient(135deg,rgba(120,240,255,.7),rgba(190,140,255,.7)),#1a1a3a' },
    { k: 'desk', id: 'ts_k_go', name: 'Bàn gỗ cổ phong', price: 130, sw: 'background:repeating-linear-gradient(90deg,#7a4a24 0 5px,#8d5a2e 5px 9px)' },
    { k: 'desk', id: 'ts_k_obsidian', name: 'Đá Obsidian', price: 200, sw: 'background:linear-gradient(180deg,#2a2a35,#0a0a10);box-shadow:inset 0 2px 0 #ffcf5a' },

    { k: 'orb', id: 'ts_o_vetinh', name: 'Vệ tinh mini', price: 80, r: 38, w: 11, t: 26, svg: '<svg viewBox="0 0 64 64"><rect x="26" y="24" width="12" height="16" rx="3" fill="#cfd6ff"/><rect x="4" y="27" width="18" height="10" rx="1.5" fill="#5b8cff"/><rect x="42" y="27" width="18" height="10" rx="1.5" fill="#5b8cff"/><circle cx="32" cy="18" r="3" fill="#ff6a6a"/></svg>' },
    { k: 'orb', id: 'ts_o_vanhdai', name: 'Vành đai tiểu hành tinh', price: 120, r: 0, w: 84, t: 60, ring: 1, svg: '<svg viewBox="0 0 64 64"><g fill="#c9b6a4"><circle cx="8" cy="30" r="2.6"/><circle cx="20" cy="9" r="2.2"/><circle cx="46" cy="7" r="2.8"/><circle cx="58" cy="32" r="2.3"/><circle cx="44" cy="57" r="2.6"/><circle cx="18" cy="55" r="2.1"/><circle cx="32" cy="3" r="1.6"/><circle cx="61" cy="48" r="1.6"/></g></svg>' },
    { k: 'orb', id: 'ts_o_sua', name: 'Đàn sứa phát sáng', price: 150, r: 34, w: 12, t: 20, glow: '#7af0ff', svg: '<svg viewBox="0 0 64 64"><path d="M12 34a20 20 0 0 1 40 0z" fill="#7af0ff" opacity=".85"/><path d="M18 34v14M26 34v18M34 34v14M42 34v18M48 34v10" stroke="#a8f6ff" stroke-width="2.5" stroke-linecap="round" fill="none"/><circle cx="26" cy="26" r="3" fill="#fff" opacity=".7"/></svg>' },
    { k: 'orb', id: 'ts_o_denlong', name: 'Đèn lồng nổi', price: 90, r: 32, w: 10, t: 32, glow: '#ffb050', svg: '<svg viewBox="0 0 64 64"><path d="M32 4v8" stroke="#ffd84a" stroke-width="3"/><ellipse cx="32" cy="34" rx="18" ry="22" fill="#ff5a4a"/><path d="M32 12c-8 6-8 38 0 44M32 12c8 6 8 38 0 44" fill="none" stroke="#ffb09a" stroke-width="2"/><rect x="26" y="54" width="12" height="5" rx="2" fill="#ffd84a"/><circle cx="32" cy="34" r="9" fill="#ffe08a" opacity=".55"/></svg>' },
    { k: 'orb', id: 'ts_o_portal', name: 'Cổng dịch chuyển', price: 200, r: 40, w: 12, t: 44, glow: '#8a5cff', svg: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="32" rx="16" ry="26" fill="#0b0228"/><ellipse cx="32" cy="32" rx="16" ry="26" fill="none" stroke="#8a5cff" stroke-width="4"/><ellipse cx="32" cy="32" rx="10" ry="19" fill="none" stroke="#5be0ff" stroke-width="3"/><ellipse cx="32" cy="32" rx="4" ry="10" fill="#fff" opacity=".6"/></svg>' },

    /* treo trên cao (x, y, w theo % khung) */
    { k: 'dec', id: 'ts_d_hanhtinh', name: 'Hành tinh nhỏ', price: 50, x: 4, y: 4, w: 20, svg: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="34" rx="30" ry="8" fill="none" stroke="#ffe08a" stroke-width="3" transform="rotate(-18 32 34)" opacity=".9"/><circle cx="32" cy="32" r="16" fill="#ff9a5c"/><circle cx="26" cy="26" r="5" fill="#ffc08f" opacity=".7"/></svg>' },
    { k: 'dec', id: 'ts_d_trang', name: 'Trăng khuyết', price: 40, x: 78, y: 3, w: 16, svg: '<svg viewBox="0 0 64 64"><path d="M40 8a24 24 0 1 0 16 38A20 20 0 0 1 40 8z" fill="#fff3b8"/><circle cx="26" cy="36" r="3" fill="#e8d78a" opacity=".6"/></svg>' },
    { k: 'dec', id: 'ts_d_sao', name: 'Chùm sao', price: 30, x: 72, y: 24, w: 12, svg: '<svg viewBox="0 0 64 64"><path d="M32 6l5 14 15 1-12 9 4 15-12-9-12 9 4-15-12-9 15-1z" fill="#ffd84a"/><path d="M52 40l2 5 5 .5-4 3 1.5 5-4.5-3-4.5 3 1.5-5-4-3 5-.5z" fill="#fff3a0"/></svg>' },
    { k: 'dec', id: 'ts_d_ve_tinh', name: 'Vệ tinh đậu', price: 70, x: 40, y: 2, w: 12, svg: '<svg viewBox="0 0 64 64"><rect x="26" y="24" width="12" height="16" rx="3" fill="#cfd6ff"/><rect x="4" y="27" width="18" height="10" rx="1.5" fill="#5b8cff"/><rect x="42" y="27" width="18" height="10" rx="1.5" fill="#5b8cff"/><path d="M32 24v-8" stroke="#cfd6ff" stroke-width="2"/><circle cx="32" cy="14" r="3" fill="#ff6a6a"/></svg>' },
    { k: 'dec', id: 'ts_d_ten_lua', name: 'Tên lửa', price: 90, x: 82, y: 40, w: 13, svg: '<svg viewBox="0 0 64 64"><path d="M32 4c10 8 12 24 8 38H24C20 28 22 12 32 4z" fill="#f4f6ff"/><circle cx="32" cy="22" r="5" fill="#5bb8ff"/><path d="M24 34L12 46l12-2zM40 34l12 12-12-2z" fill="#ff5a6a"/><path d="M28 44h8l-4 14z" fill="#ffb020"/></svg>' },
    { k: 'dec', id: 'ts_d_co', name: 'Lá cờ K-DRIVE', price: 100, x: 6, y: 34, w: 9, svg: '<svg viewBox="0 0 64 64"><path d="M16 6v54" stroke="#e6e9ff" stroke-width="3" stroke-linecap="round"/><path d="M18 8h34l-8 11 8 11H18z" fill="#7a52f0"/><path d="M30 14l3 6h-6z" fill="#ffd84a"/></svg>' },
    /* đặt trên bàn (x = vị trí ngang %) */
    { k: 'dec', id: 'ts_d_cay', name: 'Chậu cây', price: 60, dx: 5, w: 15, svg: '<svg viewBox="0 0 64 64"><path d="M32 40C20 38 14 26 16 14c12 0 18 10 16 26z" fill="#4fd37a"/><path d="M32 40C44 38 50 26 48 14c-12 0-18 10-16 26z" fill="#37b866"/><path d="M32 44V22" stroke="#2a8f50" stroke-width="2"/><path d="M18 44h28l-3 16H21z" fill="#c9714a"/></svg>' },
    { k: 'dec', id: 'ts_d_den', name: 'Đèn lồng bàn', price: 80, dx: 22, w: 13, svg: '<svg viewBox="0 0 64 64"><path d="M32 4v8" stroke="#ffd84a" stroke-width="3"/><ellipse cx="32" cy="34" rx="18" ry="22" fill="#ff5a4a"/><path d="M32 12c-8 6-8 38 0 44M32 12c8 6 8 38 0 44" fill="none" stroke="#ffb09a" stroke-width="2"/><rect x="26" y="54" width="12" height="5" rx="2" fill="#ffd84a"/><circle cx="32" cy="34" r="9" fill="#ffe08a" opacity=".55"/></svg>' },
    { k: 'dec', id: 'ts_p_caphe', name: 'Cà phê phin', price: 70, dx: 40, w: 14, svg: '<svg viewBox="0 0 64 64"><path d="M14 28h30v14a12 12 0 0 1-12 12h-6A12 12 0 0 1 14 42z" fill="#f4efe6"/><path d="M44 31h4a6 6 0 0 1 0 12h-4" fill="none" stroke="#f4efe6" stroke-width="4"/><rect x="14" y="28" width="30" height="5" fill="#6b3d1e"/><path d="M24 22c-3-4 3-6 0-10M33 22c-3-4 3-6 0-10" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/></svg>' },
    { k: 'dec', id: 'ts_p_rong', name: 'Tượng rồng mini', price: 150, dx: 57, w: 15, svg: '<svg viewBox="0 0 64 64"><path d="M16 56c-4-16 2-34 16-38 14 4 20 22 16 38z" fill="#3fc77a"/><path d="M22 22l-6-12 12 6M42 22l6-12-12 6" fill="#ffd84a"/><circle cx="26" cy="34" r="3.2" fill="#fff"/><circle cx="38" cy="34" r="3.2" fill="#fff"/><circle cx="26.5" cy="34.5" r="1.6" fill="#1a0a30"/><circle cx="38.5" cy="34.5" r="1.6" fill="#1a0a30"/><path d="M27 44q5 4 10 0" fill="none" stroke="#1a5a38" stroke-width="2.5" stroke-linecap="round"/></svg>' },
    { k: 'dec', id: 'ts_p_plasma', name: 'Quả cầu plasma', price: 130, dx: 76, w: 15, svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="28" r="18" fill="#2a1760"/><circle cx="32" cy="28" r="18" fill="none" stroke="#b9a0ff" stroke-width="2"/><path d="M32 28L18 20M32 28l16-6M32 28l-4 18M32 28l12 14" stroke="#ff7ad9" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="28" r="4" fill="#fff"/><rect x="22" y="48" width="20" height="8" rx="3" fill="#8a8fb8"/></svg>' }
  ];
  var SEC = [['bg', 'Phông nền'], ['fx', 'Hạt bay'], ['orb', 'Bay quanh'], ['fr', 'Khung cửa sổ'], ['desk', 'Mặt bàn'], ['dec', 'Đồ trang trí']];
  var SINGLE = { bg: 'bg', fx: 'fx', fr: 'fr', desk: 'desk' }, MAXORB = 3;
  var sel = '', root = null, toastT = null, shopOn = false, repKey = '';

  function D() { return (window.KD && KD.data) || null; }
  function find(id) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i]; return null; }
  function owns(id) { var d = D(); return !!(d && Array.isArray(d.owned_items) && d.owned_items.indexOf(id) >= 0); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sfx(n) { try { if (window.KDSfx) KDSfx.play(n); } catch (e) {} }
  function gold() { try { return Math.max(0, Math.floor(KD.data.coins || 0)); } catch (e) { return 0; } }
  function coinIco(sz) { try { return KD.coinIco('g', sz || '1.1em'); } catch (e) { return ''; } }

  /* lọc một bộ: keep(id) cho biết mã có được nhận không (mình: phải sở hữu; người khác: có trong danh mục) */
  /* đồ lấy từ kho của Trạm điều phối: cốc/đồ uống (prop_…) và nhân vật. invOk(id,'p'|'m') cho biết có nhận không */
  function propOf(id) { try { var it = window.kdItem ? kdItem(id) : null; return it && it.slot === 'prop' && it.svg ? it : null; } catch (e) { return null; } }
  /* đồ uống riêng của từng nhân vật (dr_*, only = thế giới): mỗi bạn có 3 ly riêng, miễn phí. Ánh xạ nhân vật -> thế giới giống tủ đồ */
  var M2W = { hero: 'boo', chrono_boo: 'chrono_boo', pig: 'boo', kairos: 'kairos', lumina: 'lumina', aether: 'aether', cat_mecha: 'cat_mecha', fox_quantum: 'fox_quantum', lion_zen: 'lion_zen', dragon_gold: 'dragon_gold', kuro: 'kuro', hac_long: 'hac_long', tam_long: 'tam_long', thu_ho: 'thu_ho', long_vuong: 'long_vuong', bach_long: 'hac_long' };
  function worldOf(m) { return M2W[m] || 'boo'; }
  function myWorlds() { var d = D(), o = {}; if (!d) return o; (d.owned_mascots || []).concat(['pig', d.active_mascot || '']).forEach(function (m) { if (m) o[worldOf(m)] = 1; }); return o; }
  function mascotOk(id) { return !!(window.KD_MASCOTS && KD_MASCOTS[id]); }
  function invHave(kind, id) {
    var d = D(); if (!d) return false;
    if (kind === 'p') { var it = propOf(id); return !!(it && (((d.owned_items || []).indexOf(id) >= 0) || (!it.price && (/^prop_/.test(id) || (it.only && myWorlds()[it.only])))));   /* cốc miễn phí cơ bản, ly riêng của nhân vật mình có, hoặc đã mua/mở */ }
    var om = d.owned_mascots || []; return mascotOk(id) && (om.indexOf(id) >= 0 || id === 'pig' || id === (d.active_mascot || ''));
  }
  function invAny(kind, id) { return kind === 'p' ? !!propOf(id) : (typeof id === 'string' && /^[a-z0-9_]{1,24}$/.test(id) && mascotOk(id)); }
  function clean(st, keep, inv) {
    var out = { bg: '', fx: '', fr: '', desk: '', orb: [], decor: [], place: [], mc: '', tv: [] };
    if (!st || typeof st !== 'object') return out;
    ['bg', 'fx', 'fr', 'desk'].forEach(function (k) { var it = typeof st[k] === 'string' && find(st[k]); if (it && it.k === k && keep(it.id)) out[k] = it.id; });
    (Array.isArray(st.orb) ? st.orb : []).forEach(function (id) { var it = typeof id === 'string' && find(id); if (it && it.k === 'orb' && keep(id) && out.orb.indexOf(id) < 0 && out.orb.length < MAXORB) out.orb.push(id); });
    (Array.isArray(st.decor) ? st.decor : []).forEach(function (id) { var it = typeof id === 'string' && find(id); if (it && it.k === 'dec' && keep(id) && out.decor.indexOf(id) < 0 && out.decor.length < 12) out.decor.push(id); });
    (Array.isArray(st.place) ? st.place : []).forEach(function (id) { if (typeof id === 'string' && /^(prop|dr)_[a-z0-9_]{1,30}$/.test(id) && inv('p', id) && out.place.indexOf(id) < 0 && out.place.length < 6) out.place.push(id); });
    if (typeof st.mc === 'string' && inv('m', st.mc)) out.mc = st.mc;
    (Array.isArray(st.tv) ? st.tv : []).forEach(function (id) { if (typeof id === 'string' && /^tk_(0[1-9]|[12][0-9]|3[0-6])$/.test(id) && out.tv.indexOf(id) < 0 && out.tv.length < 6) out.tv.push(id); });   /* tín vật bong bóng quanh lõi, để bạn bè thấy */
    return out;
  }
  function mine() { var d = D(), o = clean(d && d.equipped && d.equipped.station, owns, invHave); try { var T = window.KDTriKy; if (T && T.getW) o.tv = (T.getW().v || []).filter(function (id) { return typeof id === 'string' && /^tk_(0[1-9]|[12][0-9]|3[0-6])$/.test(id); }).slice(0, 6); } catch (e) {} return o; }
  function valid(st) { return clean(st, function () { return true; }, invAny); }
  function empty(st) { return !(st.bg || st.fx || st.fr || st.desk || st.orb.length || st.decor.length || st.place.length || st.mc || (st.tv && st.tv.length)); }
  function save(st) { var d = D(); if (!d) return; d.equipped = d.equipped || {}; d.equipped.station = { bg: st.bg, fx: st.fx, fr: st.fr, desk: st.desk, orb: st.orb.slice(), decor: st.decor.slice(), place: st.place.slice(), mc: st.mc }; try { KD.save(); } catch (e) {} }


  /* ---------- hiệu ứng riêng của từng nền (đi kèm nền, không cần mua) ---------- */
  var BFX = {
    ts_bg_mac_dinh: [{ t: 'tw', n: 16, c: ['#cfe6ff', '#ffffff'], s: [.5, 1.1], d: [3, 6.5], y: [2, 62] }],
    ts_bg_dem:      [{ t: 'tw', n: 18, c: ['#dfe8ff', '#ffffff', '#ffe9b0'], s: [.5, 1.2], d: [2.6, 6], y: [2, 66] }, { t: 'stk', n: 2, c: ['#bcd4ff'], s: [14, 22], d: [9, 13], y: [0, 30], x: [45, 110] }],
    ts_bg_cucquang: [{ t: 'au', n: 3, c: ['#4dffb0', '#7a8bff', '#c26bff'], d: [9, 14], y: [6, 46] }, { t: 'tw', n: 8, c: ['#e6fff4'], s: [.5, 1], d: [3, 6], y: [2, 60] }],
    ts_bg_hoanghon: [{ t: 'rise', n: 12, c: ['#ffc58a', '#e0a0ff', '#ffe2b8'], s: [.6, 1.4], d: [10, 17], y: [55, 100] }],
    ts_bg_tinhvan:  [{ t: 'tw', n: 16, c: ['#ffb8e8', '#c9b8ff', '#ffffff'], s: [.5, 1.2], d: [2.6, 6], y: [2, 64] }, { t: 'rise', n: 6, c: ['#ffb8e8'], s: [.6, 1.2], d: [12, 18], y: [60, 100] }],
    ts_bg_daiduong: [{ t: 'bub', n: 14, c: ['rgba(190,235,255,.85)'], s: [1.2, 4.2], d: [8, 15], y: [55, 100] }],
    ts_bg_rung:     [{ t: 'fly', n: 14, c: ['#d6ff7a', '#b8ff9a'], s: [.8, 1.5], d: [6, 11], y: [28, 96] }],
    ts_bg_keo:      [{ t: 'bub', n: 14, c: ['#ffc2e2', '#c9d8ff', '#d7c2ff', '#bff0e6'], s: [2, 6.5], d: [9, 16], y: [50, 100] }, { t: 'tw', n: 6, c: ['#ffffff'], s: [.5, 1], d: [3, 6], y: [2, 50] }],
    ts_bg_vang:     [{ t: 'rise', n: 14, c: ['#ffd980', '#ffe9a8'], s: [.5, 1.4], d: [8, 15], y: [50, 100] }, { t: 'tw', n: 8, c: ['#fff1b8'], s: [.5, 1.1], d: [3, 6], y: [2, 60] }],
    ts_bg_hode:     [{ t: 'gl', n: 1, c: ['rgba(255,140,40,.55)'], s: [44, 44], d: [5, 5], x: 80, y: 11 }, { t: 'rise', n: 8, c: ['#ffa04a'], s: [.5, 1.1], d: [9, 15], y: [60, 100] }, { t: 'tw', n: 8, c: ['#ffd9b0'], s: [.5, 1], d: [3, 6], y: [20, 60] }],
    ts_bg_saobang:  [{ t: 'stk', n: 7, c: ['#9fc8ff', '#c9b8ff', '#ffffff'], s: [14, 24], d: [4, 8], y: [0, 45], x: [40, 112] }, { t: 'tw', n: 8, c: ['#ffffff'], s: [.5, 1], d: [3, 6], y: [2, 60] }],
    ts_bg_cyber:    [{ t: 'tw', n: 14, c: ['#7fe8ff', '#ff6be0', '#ffffff'], s: [.5, 1.2], d: [2.6, 6], y: [2, 64] }],
    ts_bg_trangmau: [{ t: 'fire', n: 1, c: ['x'], s: [37, 37], d: [1.9, 1.9], x: 78.7, y: 13.3 }, { t: 'fire', n: 1, c: ['x'], s: [41, 41], d: [2.7, 2.7], x: 78.7, y: 13.3 }, { t: 'rise', n: 12, c: ['#ffb04a', '#ff7a30', '#ffd27a'], s: [.5, 1.1], d: [2.6, 5], x: [68, 90], y: [9, 19], dd: [8, 22] }, { t: 'rise', n: 8, c: ['#ff6a4a', '#ff9a6a'], s: [.5, 1.2], d: [11, 18], y: [55, 100] }, { t: 'tw', n: 6, c: ['#ffb0a0'], s: [.5, 1], d: [3, 6], y: [20, 60] }]
  };
  var HZ = { ts_bg_cucquang: 'rgba(90,255,190,.2)', ts_bg_hoanghon: 'rgba(255,160,120,.2)', ts_bg_tinhvan: 'rgba(255,150,220,.2)', ts_bg_daiduong: 'rgba(120,220,255,.2)', ts_bg_rung: 'rgba(150,255,130,.14)', ts_bg_keo: 'rgba(255,200,240,.26)', ts_bg_vang: 'rgba(255,205,110,.2)', ts_bg_hode: 'rgba(255,140,60,.15)', ts_bg_saobang: 'rgba(150,170,255,.2)', ts_bg_cyber: 'rgba(255,100,220,.16)', ts_bg_trangmau: 'rgba(255,70,40,.16)' };
  function bfxHtml(id) {
    var spec = BFX[id] || BFX.ts_bg_mac_dinh, hs = 0, i, hz = HZ[id] || 'rgba(200,215,255,.16)', h = '<div class="kdts-bfx" style="--hz:' + hz + '">';
    for (i = 0; i < id.length; i++) hs = (hs * 31 + id.charCodeAt(i)) >>> 0;
    function rnd() { hs = (hs + 0x6D2B79F5) >>> 0; var t = hs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    function between(a) { return a[0] + (a[1] - a[0]) * rnd(); }
    function f(v) { return Math.round(v * 100) / 100; }
    spec.forEach(function (L) {
      for (var k = 0; k < L.n; k++) {
        var pos = L.t === 'gl' || L.t === 'fire'; var x = pos ? L.x : (L.x ? between(L.x) : rnd() * 100), y = pos ? L.y : (L.y ? between(L.y) : rnd() * 100);
        var s = between(L.s || [1, 1]), d = between(L.d || [6, 9]), c = L.c[Math.floor(rnd() * L.c.length)];
        var dist = L.dd ? f(between(L.dd)) : f(y / 100 * 178 + 12), dx = f((rnd() - .5) * 14);
        h += '<i class="b-' + L.t + '" style="--x:' + f(x) + '%;--y:' + f(y) + '%;--s:' + f(s) + 'cqw;--t:' + f(d) + 's;--dl:-' + f(rnd() * d) + 's;--c:' + c + ';--dist:' + dist + 'cqw;--dx:' + dx + 'cqw"></i>';
      }
    });
    return h + '</div>';
  }
  /* ---------- đồ bay quanh quả cầu: quỹ đạo elip nghiêng (tròn) hoặc dẹt thành đường chéo; nửa đi trước quả cầu, nửa đi sau ---------- */
  var MOT = {
    ts_d_hanhtinh: { a: 35, b: 14, tilt: -18, T: 70, w: 15 },
    ts_d_ve_tinh: { a: 40, b: 3, tilt: 38, T: 26, w: 11 },
    ts_d_co: { a: 38, b: 3, tilt: -42, T: 32, w: 10 },
    ts_d_ten_lua: { a: 36, b: 12, tilt: 14, T: 44, w: 12 }
  };
  var TILTS = [-24, 16, -38, 28, -10, 34];
  function hsh(id) { var x = 0, i; for (i = 0; i < id.length; i++) x = (x * 31 + id.charCodeAt(i)) >>> 0; return x; }
  function motOf(it) { if (MOT[it.id]) return MOT[it.id]; var r = it.r || 34; return { a: r, b: Math.round(r * .4 * 10) / 10, tilt: TILTS[hsh(it.id) % TILTS.length], T: it.t || 30, w: it.w || 10 }; }
  function isFly(it) { return !!it && (it.k === 'orb' ? !it.ring : (it.k === 'dec' && it.x != null && !!MOT[it.id])); }
  function flyHtml(it, side) {
    var m = motOf(it), P = m.T, ph = (hsh(it.id) % 1000) / 1000 * P;
    return '<span class="kdf kdf-' + side + '" style="--a:' + f2(m.a) + 'cqw;--b:' + f2(m.b) + 'cqw;--tl:' + m.tilt + 'deg;--P:' + P + 's;--dx:-' + f2(ph) + 's;--dy:-' + f2(ph + P / 4) + 's;--w:' + f2(m.w) + 'cqw;--g:' + (it.glow || 'transparent') + '"><span class="kdf-x"><span class="kdf-y"><span class="kdf-i">' + art(it.id, it.svg) + '</span></span></span></span>';
  }
  /* ---------- dựng khung trạm: sb (dưới đĩa bay) + win (đĩa bay thật) + sf (trên đĩa bay) ---------- */
  function sbHtml(st) {
    var bg = find(st.bg), h = '<div class="kdts-bg" style="background:' + (bg ? (BG_IMG[bg.id] ? bgUrl(bg.id) + ',' : '') + bg.css : 'url(assets/tram_bg/shop_nen_pastel.webp) center/cover no-repeat,#b9a6e8') + '"></div>';
    h += '<div class="kdts-gw"></div>';
    h += bfxHtml(bg ? bg.id : 'ts_bg_mac_dinh');
    if (st.fx) h += '<div class="kdts-fx" data-x="' + st.fx.slice(5) + '"></div>';
    var fb = ''; st.orb.forEach(function (id) { var it = find(id); if (isFly(it)) fb += flyHtml(it, 'b'); }); st.decor.forEach(function (id) { var it = find(id); if (isFly(it)) fb += flyHtml(it, 'b'); }); if (fb) h += '<div class="kdts-ow">' + fb + '</div>';
    st.decor.forEach(function (id) { var it = find(id); if (it && it.x != null && !isFly(it)) h += '<span class="kdts-d" style="left:' + it.x + '%;top:' + it.y + '%;width:' + it.w + '%">' + art(it.id, it.svg) + '</span>'; });
    return h;
  }
  function f2(v) { return Math.round(v * 100) / 100; }
    /* món nhỏ đang đeo (chồi non, sao lấp lánh...): của mình lấy từ Tủ đồ (phải sở hữu), của bạn bè lấy từ worn.mini. Vẽ bằng đúng hiệu ứng Radar, phóng theo cỡ nhân vật (xem fitMini) */
  function miniFor(worn) {
    try {
      var id = '', R = window.KD_RADAR_ITEMS;
      if (worn && typeof worn === 'object' && 'mini' in worn) id = worn.mini;
      else { var d = (window.KD && KD.data) || {}; var e = (d.equipped || {}).mini; if (e && (d.owned_items || []).indexOf(e) >= 0) id = e; }
      var it = id && R && R.find && R.find(id);
      return (it && it.cls) ? '<span class="kdts-mn" aria-hidden="true"><i class="kdr-mini ' + it.cls + '"><b></b><b></b><b></b></i></span>' : '';
    } catch (e) { return ''; }
  }
  /* hiệu ứng nhân vật (Hoa Sen, Lửa Rồng...): cùng cách với món nhỏ, của mình lấy từ Tủ đồ, của bạn bè lấy từ worn.fx; khung kdts-mn được phóng theo cỡ nhân vật */
  function fxFor(worn) {
    try {
      var id = '', R = window.KD_RADAR_ITEMS;
      if (worn && typeof worn === 'object' && 'fx' in worn) id = worn.fx;
      else { var d = (window.KD && KD.data) || {}; var e = (d.equipped || {}).fx; if (e && (d.owned_items || []).indexOf(e) >= 0) id = e; }
      var h = id && R && R.fxHtml ? R.fxHtml(id) : '';
      return h ? '<span class="kdts-mn" aria-hidden="true">' + h + '</span>' : '';
    } catch (e) { return ''; }
  }
  function fitMini(card) {
    try {
      var go = function () { card.querySelectorAll('.kdts-mn').forEach(function (n) { var w = n.parentNode.offsetWidth; if (w > 0) n.style.transform = 'scale(' + (w / 46).toFixed(3) + ')'; }); };
      go(); requestAnimationFrame(go); setTimeout(go, 350);
      if (window.ResizeObserver && !card._mnRO) { card._mnRO = new ResizeObserver(go); card._mnRO.observe(card); }
    } catch (e) {}
  }
function sayDone() { try { return localStorage.getItem('kd_mc_say') === '1'; } catch (e) { return true; } }
  /* chạm vào nhân vật: phát câu chào riêng, nháy mắt cười, nảy lên và bay vài trái tim */
  function mcReact(card) {
    try {
      var mc = card.querySelector('.kdts-mc'); if (!mc) return;
      var id = card._mcId; try { if (window.KDSfx && id) KDSfx.voice(id, true); } catch (e) {}
      var sv = mc.querySelector('svg'); try { if (sv && window.kdBlinkEyes) kdBlinkEyes(sv, 1100); } catch (e) {}
      if (mc.animate) mc.animate([{ translate: '0 0' }, { translate: '0 -3.2cqw' }, { translate: '0 0' }, { translate: '0 -1.4cqw' }, { translate: '0 0' }], { duration: 720, easing: 'ease-out' });
      var sf = card.querySelector(':scope>.kdts-sf'); if (!sf || !sf.animate) return;
      var bot = parseFloat(mc.style.bottom) || 14, i;
      for (i = 0; i < 3; i++) {
        var h = document.createElement('span'); h.className = 'kdts-hrt';
        h.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.3 3.3 5 6.6 5c2 0 3.5 1.1 5.4 3.2C13.9 6.1 15.4 5 17.4 5c3.3 0 5.5 3.3 4.1 6.7C19.5 16.4 12 21 12 21z" fill="#ff6f9f" stroke="#fff" stroke-width="1.4"/></svg>';
        h.style.left = (44 + i * 6 - 3) + '%'; h.style.bottom = (bot + 22) + 'cqw'; sf.appendChild(h);
        var an = h.animate([{ opacity: 0, transform: 'translate(0,0) scale(.6)' }, { opacity: 1, offset: .2 }, { opacity: 0, transform: 'translate(' + (i - 1) * 7 + 'cqw,-14cqw) scale(1.1)' }], { duration: 1100, delay: i * 140, easing: 'ease-out', fill: 'both' });
        an.onfinish = (function (el) { return function () { el.remove(); }; })(h);
      }
    } catch (e) {}
  }
  function sayStop(card) { try { localStorage.setItem('kd_mc_say', '1'); } catch (e) {} var b = card && card.querySelectorAll ? card.querySelectorAll('.kdts-say') : []; for (var i = 0; i < b.length; i++) b[i].remove(); }
  /* lần đầu mở Trạm của mình: nhân vật AI đứng sẵn sau bàn (không bắt chọn qua dấu cộng); bỏ nhân vật đi thì không tự đặt lại */
  function autoMc() {
    try {
      if (localStorage.getItem('kd_station_mc_auto') === '1') return null;
      var st = mine(); if (!st) return null;
      if (st.mc) { localStorage.setItem('kd_station_mc_auto', '1'); return null; }
      var l = mcChoices(); if (!l.length) return null;
      var pick = l[0]; l.forEach(function (x) { if (x.id === 'pig') pick = x; });
      st.mc = pick.id; save(st); localStorage.setItem('kd_station_mc_auto', '1'); return st;
    } catch (e) { return null; }
  }
function sfHtml(st, tap, own, worn, gd) {
    var h = '<div class="kdts-wl">';
    st.orb.forEach(function (id) {
      var it = find(id); if (!it) return;
      if (it.ring) h += '<span class="kdts-ring" style="--w:' + it.w + 'cqw;--t:' + it.t + 's">' + art(it.id, it.svg) + '</span>';
      else h += flyHtml(it, 'f');
    });
    st.decor.forEach(function (id) { var it = find(id); if (isFly(it)) h += flyHtml(it, 'f'); });
    var fk = st.fr ? st.fr.slice(5) : 'buonglai', fim = UI_FR[fk];   /* khung mặc định của mọi người: Kính buồng lái */
    h += '<div class="kdts-fr' + (fim ? ' im' : '') + '"' + ' data-f="' + fk + '"' + (fim ? ' style="--fi:url(assets/tram_ui/' + fim[0] + '.webp);--fk:' + f2(fim[1] / (1 - fim[1]) * 100) + '%"' : '') + '><i class="kdts-nt"></i><i class="kdts-sd l"></i><i class="kdts-sd r"></i></div></div>';
    h += '<div class="kdts-cp"></div>';
    /* nhân vật đứng sau bàn (thân dưới khuất sau mặt bàn), đồ đặt bàn ở trên mặt bàn */
    var dk = st.desk ? st.desk.slice(5) : 'mac_dinh', dm = UI_DESK[dk] || UI_DESK.mac_dinh, dh = dm.r * 100;
    var mbot = f2(dh * (1 - .3 * dm.f) + 9), pbot = f2(dh * (1 - .72 * dm.f));
    if (st.mc && window.kdMascot) { var mh = '', wo = {}; try { if (st.mc === 'pig') wo = worn || (window.kdWornAcc ? kdWornAcc() : {}); } catch (e) {} try { mh = kdMascot(st.mc, 3, wo.acc ? { acc: wo.acc, noCrown: !!wo.noCrown } : undefined); } catch (e) {} mh += miniFor(worn) + fxFor(worn); if (mh) h += '<span class="kdts-halo" style="bottom:' + f2(mbot - 4) + 'cqw"></span><span class="kdts-mc vc' + (tap ? ' tap' : '') + '" style="bottom:' + mbot + 'cqw"' + (tap ? ' role="button" aria-label="Xem chỉ số luyện tập"' : '') + '>' + mh + '</span>' + (tap && own && !sayDone() ? '<span class="kdts-say" style="bottom:calc(' + mbot + 'cqw + 29cqw)" role="button">Chạm vào tôi</span>' : '') + (tap && !(own && !sayDone()) ? '<span class="kdts-hint" style="bottom:calc(' + mbot + 'cqw + 31cqw)" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg></span>' : ''); }
    if (!st.mc && own) h += '<button type="button" class="kdts-plus" style="bottom:' + mbot + 'cqw" aria-label="Chọn nhân vật đứng sau bàn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>';   /* chưa có nhân vật: dấu cộng, bấm để chọn */
    h += '<div class="kdts-desk im"' + (st.desk ? ' data-k="' + dk + '"' : '') + ' style="--di:url(assets/tram_ui/' + (st.desk ? 'desk_' + dk : 'shop_be') + '.webp);--dh:' + f2(dh) + 'cqw"></div>';
    /* đồ đặt bàn (của Trạm + cốc lấy từ kho) xếp đều trên mặt bàn; có nhân vật đứng giữa thì chia hai bên */
    /* quà to đặt trên bàn (hàng sau, đứng sau cốc): 4 chỗ; chỗ trống ở Trạm của mình có dấu cộng */
    var GS = [[-1, 26], [22, 20], [58, 20], [75, 26]], gb = f2(pbot + 3.5), gdm = {};
    (gd || []).forEach(function (g) { if (g && g.slot >= 0 && g.slot < GS.length && /^gf_(?:[fm](?:0[1-9]|10)|x01)$/.test(g.item)) gdm[g.slot] = g; });
    GS.forEach(function (sl, i) {
      var g = gdm[i];
      if (g) h += '<span class="kdg-dk' + (own ? ' own' : '') + '" data-s="' + i + '" data-id="' + (g.id | 0 || '') + '" style="left:' + sl[0] + '%;width:' + sl[1] + '%;bottom:' + f2(gb + 8) + 'cqw"><img src="assets/qua/' + g.item + '.webp" alt="" draggable="false"></span>';
      else if (own) h += '<button type="button" class="kdg-plus" data-s="' + i + '" aria-label="Đặt quà lên bàn" style="left:' + sl[0] + '%;width:' + sl[1] + '%;bottom:' + f2(gb + 8) + 'cqw"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></i></button>';
    });
    var row = [];
    st.decor.forEach(function (id) { var it = find(id); if (it && it.dx != null) row.push('<span class="kdts-p' + (own ? ' own' : '') + '" ' + (own ? 'data-k="' + it.id + '" ' : '') + '{L}>' + art(it.id, it.svg) + '</span>'); });
    st.place.forEach(function (id) { var it = propOf(id); if (it) row.push('<span class="kdts-p' + (own ? ' own' : '') + '" ' + (own ? 'data-k="p:' + id + '" ' : '') + '{L}>' + art(id, '<svg viewBox="0 0 48 48">' + it.svg + '</svg>') + '</span>'); });
    var slots = [20, 66, 5, 81, 35, 52];
    row.slice(0, slots.length).forEach(function (r, i) { h += r.replace('{L}', 'style="left:' + slots[i] + '%;width:14%;bottom:' + pbot + 'cqw"'); });
    if (own) for (var qi = row.length; qi < slots.length; qi++) h += '<button type="button" class="kdg-plus sm" data-c="1" aria-label="Thêm đồ lên bàn" style="left:' + slots[qi] + '%;width:14%;bottom:' + pbot + 'cqw"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></i></button>';
    return h;
  }
  /* quả cầu trong khung Trạm: lớp mạch điện xoay + sáng nhịp thở, gắn từ trang chủ (iframe cùng nguồn) nên không phụ thuộc bản kd_radar.js */
  var ORB_TEX = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g fill="none" stroke="#c8fff6" stroke-opacity=".62" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 52H40V30H78V64H112"/><path d="M96 118H132V92H170V126H192"/><path d="M14 150H52V172H92V146H124"/><path d="M130 40H160V18H190"/><path d="M150 168H178V150"/></g><g fill="#c8fff6" fill-opacity=".75"><circle cx="40" cy="30" r="3"/><circle cx="112" cy="64" r="3"/><circle cx="170" cy="92" r="3"/><circle cx="92" cy="172" r="3"/><circle cx="160" cy="18" r="2.4"/><circle cx="52" cy="150" r="2.4"/></g><g fill="#c8fff6" fill-opacity=".16"><ellipse cx="70" cy="100" rx="30" ry="18"/><ellipse cx="160" cy="62" rx="22" ry="14"/><ellipse cx="30" cy="112" rx="16" ry="11"/></g></svg>';
  var UIU = function (n) { try { return new URL('assets/tram_ui/' + n + '.webp', document.baseURI).href; } catch (e) { return 'assets/tram_ui/' + n + '.webp'; } };
  var ORB_PASTEL = function () { return 'html body #kd-scene,html body .pastel-backdrop,html body #kd-sleepveil{display:none!important}html,html body{background:transparent!important}html body #sync-orb-btn.sync-orb{background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important;animation:none!important;filter:none!important}html body #sync-orb-btn.sync-orb{translate:0 40%!important}html body #sync-orb-btn.sync-orb::before,html body #sync-orb-btn.sync-orb::after{display:none!important}html body #sync-orb-btn canvas,html body #sync-orb-btn .kds-spin,html body #sync-orb-btn .orb-txt,html body #sync-orb-btn .orb-leds{display:none!important}html body #sync-orb-btn .kdz{position:absolute;pointer-events:none;border-radius:50%}html body #sync-orb-btn .kdz-orbit{left:-40%;right:-40%;top:-40%;bottom:-40%;border:1.5px dashed rgba(255,230,170,.75);z-index:0}html body #sync-orb-btn .kdz-ring{left:-24%;right:-24%;top:-24%;bottom:-24%;border-radius:0;background:url(' + UIU('shop_vong') + ') center/100% 100% no-repeat;z-index:1}html body #sync-orb-btn .kdz-rays{left:50%;top:50%;width:96%;aspect-ratio:1;margin:-48% 0 0 -48%;background:repeating-conic-gradient(from 0deg,rgba(255,246,205,.6) 0 5deg,transparent 5deg 24deg);-webkit-mask-image:radial-gradient(circle,#000 0,transparent 66%);mask-image:radial-gradient(circle,#000 0,transparent 66%);z-index:1}html body #sync-orb-btn .kdz-glow{left:50%;top:50%;width:70%;aspect-ratio:1;margin:-35% 0 0 -35%;background:radial-gradient(circle,rgba(255,246,210,.95) 0,rgba(255,214,235,.45) 38%,transparent 68%);z-index:1}html body #sync-orb-btn .kdz-core{left:50%;top:50%;width:66%;aspect-ratio:1;margin:-33% 0 0 -33%;border-radius:0;background:url(' + UIU('shop_loi_sao') + ') center/contain no-repeat;z-index:2}html body #sync-orb-btn .kdz-core i{position:absolute;width:13%;aspect-ratio:1;background:#fff6cf;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);filter:drop-shadow(0 0 3px #fff)}html body #sync-orb-btn .kdz-core i:nth-child(1){left:6%;top:14%}html body #sync-orb-btn .kdz-core i:nth-child(2){left:82%;top:20%;width:10%}html body #sync-orb-btn .kdz-core i:nth-child(3){left:2%;top:68%;width:9%}html body #sync-orb-btn .kdz-core i:nth-child(4){left:88%;top:72%}html body #sync-orb-btn .kdz-core i:nth-child(5){left:46%;top:-4%;width:10%}html body #sync-orb-btn .kdz-core i:nth-child(6){left:50%;top:92%;width:9%}html body #sync-orb-btn .kdz-bubs{left:0;right:0;top:0;bottom:0;border-radius:0;z-index:3}html body #sync-orb-btn .kdz-b{position:absolute;width:31%;aspect-ratio:1;margin:-15.5% 0 0 -15.5%;pointer-events:none}html body #sync-orb-btn .kdz-bi{position:absolute;left:0;top:0;right:0;bottom:0;display:block}html body #sync-orb-btn .kdz-sh,html body #sync-orb-btn .kdz-it{position:absolute;display:block;pointer-events:none}html body #sync-orb-btn .kdz-sh{left:0;top:0;width:100%;height:100%;z-index:2}html body #sync-orb-btn .kdz-it{left:19%;top:19%;width:62%;height:62%;object-fit:contain;z-index:1;filter:drop-shadow(0 2px 3px rgba(80,50,120,.35))}html body .kdz-x{visibility:hidden!important;pointer-events:none!important}html body #sync-orb-btn .kdz-cap{position:absolute;left:50%;top:128%;transform:translateX(-50%);white-space:nowrap;padding:6px 14px;border-radius:999px;background:rgba(58,44,120,.72);border:1px solid rgba(255,255,255,.5);color:#fff;font:700 12px/1.2 "Be Vietnam Pro",system-ui,sans-serif;text-shadow:0 1px 2px rgba(30,10,70,.6);pointer-events:none;z-index:4}html body #sync-orb-btn .kdz-cap b{color:#ffe08a}html body #sync-orb-btn .kdz-em .kdz-sh{opacity:.6}html body #sync-orb-btn .kdz-b.kdz-tk .kdz-it{left:-9%!important;top:-9%!important;width:118%!important;height:118%!important;filter:drop-shadow(0 0 5px var(--g)) drop-shadow(0 2px 3px rgba(80,50,120,.35))}'; };
  var ORB_CSS = '.sync-orb{position:relative}.sync-orb .kds-spin{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;pointer-events:none;z-index:2;background-image:url("data:image/svg+xml,' + encodeURIComponent(ORB_TEX) + '");background-repeat:repeat-x;background-size:170px 100%;opacity:.95;-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 0 46%,transparent 71%);mask-image:radial-gradient(circle at 50% 50%,#000 0 46%,transparent 71%);animation:kdsOrbSpin 11s linear infinite}@keyframes kdsOrbSpin{from{background-position:0 0}to{background-position:170px 0}}.sync-orb:not(.urgent){animation:kdsOrbBreath 5s ease-in-out infinite}@keyframes kdsOrbBreath{0%,100%{filter:brightness(1)}50%{filter:brightness(1.14)}}';
  /* lớp ánh sáng quanh lõi: dựng bằng DOM + Web Animations (không bị tắt khi máy bật "giảm chuyển động") */
  function kdzBuild(d, o) {
    var mk = function (c) { var e = d.createElement('span'); e.className = 'kdz ' + c; e.setAttribute('aria-hidden', 'true'); return e; };
    var orbit = mk('kdz-orbit'), ring = mk('kdz-ring'), rays = mk('kdz-rays'), glow = mk('kdz-glow'), core = mk('kdz-core'), stars = [], i;
    for (i = 0; i < 6; i++) { var s = d.createElement('i'); core.appendChild(s); stars.push(s); }
    [orbit, ring, rays, glow, core].forEach(function (e) { o.appendChild(e); });
    var grp = mk('kdz-bubs'), bis = [];
    for (i = 0; i < 6; i++) { var bb = d.createElement('span'); bb.className = 'kdz-b kdz-em'; var an = (-90 + 60 * i) * Math.PI / 180; bb.style.left = (50 + 40 * Math.cos(an)) + '%'; bb.style.top = (50 + 40 * Math.sin(an)) + '%'; var bi = d.createElement('span'); bi.className = 'kdz-bi'; bb.appendChild(bi); grp.appendChild(bb); bis.push(bi); }
    o.appendChild(grp);
    if (!orbit.animate) return;
    var inf = 1e8, spin = function (e, deg, ms) { e.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(' + deg + 'deg)' }], { duration: ms, iterations: inf, easing: 'linear' }); };
    spin(ring, 360, 70000); spin(orbit, -360, 120000); spin(rays, 360, 36000); spin(grp, 360, 100000); bis.forEach(function (e) { spin(e, -360, 100000); });
    glow.animate([{ transform: 'scale(.78)', opacity: .35 }, { transform: 'scale(1.22)', opacity: .95 }], { duration: 3400, iterations: inf, direction: 'alternate', easing: 'ease-in-out' });
    rays.animate([{ opacity: .25 }, { opacity: .85 }], { duration: 2800, iterations: inf, direction: 'alternate', easing: 'ease-in-out' });
    core.animate([{ transform: 'translateY(2%) scale(.97)', filter: 'drop-shadow(0 0 5px rgba(255,236,170,.55)) brightness(1)' }, { transform: 'translateY(-3%) scale(1.06)', filter: 'drop-shadow(0 0 20px rgba(255,240,180,1)) brightness(1.22)' }], { duration: 3200, iterations: inf, direction: 'alternate', easing: 'ease-in-out' });
    stars.forEach(function (e, n) { e.animate([{ opacity: .1, transform: 'scale(.4) rotate(0deg)' }, { opacity: 1, transform: 'scale(1.2) rotate(45deg)' }, { opacity: .1, transform: 'scale(.4) rotate(0deg)' }], { duration: 2200 + n * 260, delay: n * 520, fill: 'backwards', iterations: inf, easing: 'ease-in-out' }); });
  }
  /* 6 bong bóng trong vòng = 6 chỗ gắn tín vật (equipped.tkv, theo thứ tự gắn). Món đã là bong bóng sẵn nên không thêm vỏ; chưa gắn thì bong bóng trống. Chỉ hiện ở Trạm của mình. */
  var KDZ_SH = { c: 1, r: 3, e: 2, l: 4, x: 5 };
  function kdzFill(d, o, own, tv) {
    var grp = o.querySelector('.kdz-bubs'); if (!grp) return;
    var T = window.KDTriKy, slots = [null, null, null, null, null, null];
    try {
      if (T && T.items) {
        var vv = own ? (T.getW().v || []) : (Array.isArray(tv) ? tv : []);
        vv.forEach(function (id, i) { var m = T.itemById(id); if (m && i < 6) slots[i] = m; });
      }
    } catch (e) {}
    var sig = (own ? '1' : '0') + slots.map(function (s) { return s ? s.id : '-'; }).join('|');
    try { kdzCap(d, o, own, slots.filter(Boolean).length); } catch (e) {}
    if (grp._sg === sig) return; grp._sg = sig;
    grp.style.display = '';
    var abs = function (p) { try { return new URL(p, document.baseURI).href; } catch (e) { return p; } };
    var bubs = grp.querySelectorAll('.kdz-b');
    for (var i = 0; i < 6; i++) {
      var s = slots[i], b = bubs[i]; if (!b) continue;
      b.className = 'kdz-b' + (s ? ' kdz-tk' : ' kdz-em');
      if (s) { var rc = (T && T.rar && T.rar[s.r] && T.rar[s.r].col) || '#fff'; b.style.setProperty('--g', rc); b.firstChild.innerHTML = '<img class="kdz-it" alt="" src="' + abs(s.img) + '">'; }
      else { b.style.removeProperty('--g'); b.firstChild.innerHTML = '<img class="kdz-sh" alt="" src="' + UIU('shop_vo_6') + '">'; }
    }
  }
  /* khung Trạm dựng từ cả trang chủ: chỉ giữ quả cầu, ẩn mọi phần khác của trang (đĩa bay, bảng tin, thẻ Đoàn Xiếc, radar, nhân vật...) kể cả phần thêm về sau */
  function kdzIsolate(d, o) {
    var keep = [], p = o; while (p && p !== d.documentElement) { keep.push(p); p = p.parentNode; }
    for (var i = 0; i < keep.length; i++) {
      var par = keep[i].parentNode; if (!par || !par.children) continue;
      for (var j = 0; j < par.children.length; j++) {
        var c = par.children[j]; if (keep.indexOf(c) >= 0) continue;
        var tg = c.tagName; if (tg === 'SCRIPT' || tg === 'STYLE' || tg === 'LINK' || tg === 'META' || tg === 'TITLE' || tg === 'BASE') continue;
        if (!c.classList.contains('kdz-x')) c.classList.add('kdz-x');
      }
    }
  }
  /* dòng nhắc ở Trạm của mình: đủ 6 tín vật Tri kỷ thì tạo được nhân vật Tri kỷ */
  function kdzCap(d, o, own, n) {
    var c = o.querySelector('.kdz-cap');
    if (!own) { if (c) c.remove(); return; }
    if (!c) { c = d.createElement('div'); c.className = 'kdz-cap'; c.setAttribute('aria-hidden', 'true'); o.appendChild(c); }
    c.innerHTML = n >= 6 ? 'Đủ <b>6/6</b> tín vật, tạo được nhân vật Tri kỷ' : 'Đủ 6 tín vật <b>(' + n + '/6)</b> để tạo nhân vật Tri kỷ';
  }
  function orbPatch(fr) {
    if (fr._kop) return; fr._kop = 1;
    /* ẩn khung cho tới khi quả cầu cầu vồng dựng xong, để không thấy trái đất cũ nháy lên ~1 giây */
    var t0 = Date.now(), shown = false, fi = 0;
    try { fr.style.opacity = '0'; fr.style.transition = 'opacity .25s'; } catch (e) {}
    function show() { if (shown) return; shown = true; try { fr.style.opacity = '1'; } catch (e) {} if (fi) { clearInterval(fi); fi = 0; } }
    function tick() {
      try {
        var d = fr.contentDocument; if (!d || !d.head) { if (Date.now() - t0 > 3500) show(); return; }
        if (!d.getElementById('kdts-orbp')) { var st = d.createElement('style'); st.id = 'kdts-orbp'; st.textContent = ORB_CSS + ORB_PASTEL(); d.head.appendChild(st); }
        var o = d.querySelector('.sync-orb'); if (o && !o.querySelector('.kds-spin')) { var sp = d.createElement('span'); sp.className = 'kds-spin'; sp.setAttribute('aria-hidden', 'true'); o.appendChild(sp); }
        if (o && !o.querySelector('.kdz-core')) { kdzBuild(d, o); } if (o) { try { kdzIsolate(d, o); } catch (e) {} } if (o) { var cd = fr.closest ? fr.closest('.kdts-card') : null; kdzFill(d, o, !!fr._own, cd && cd._tv); }
        if ((o && o.querySelector('.kdz-core')) || Date.now() - t0 > 3500) show();
      } catch (e) { if (Date.now() - t0 > 3500) show(); }
    }
    var iv = setInterval(function () { if (!fr.isConnected) { clearInterval(iv); if (fi) clearInterval(fi); return; } tick(); }, 500);
    fi = setInterval(function () { if (!fr.isConnected) { clearInterval(fi); fi = 0; return; } tick(); }, 50);
    tick();
  }
  function watchWin(card) {
    var w = card.querySelector(':scope>.kdts-win'); if (!w || w._kow) return; w._kow = 1;
    var chk = function () { var f = w.querySelector('iframe'); if (f) { f._own = !!card._own; orbPatch(f); } };
    try { new MutationObserver(chk).observe(w, { childList: true }); } catch (e) {} chk();
  }
  /* ---------- chỉ số luyện tập của chủ Trạm (chạm vào nhân vật để xem) ---------- */
  var TR_LV = { easy: ['Khởi động', 'Nhẹ nhàng, làm quen dần'], mid: ['Cân bằng', 'Đều đặn mỗi ngày'], hard: ['Bứt phá', 'Thử sức nhiều hơn'] };
  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (n) { TR_LV[String(n)] = ['Level ' + n, 'Cộng dồn theo số ngày Vô Ngã']; });   /* Level 1 đến 9 (mức cũ giữ cho dữ liệu cũ) */
  var TR_SRC = { watch: 'Đồng hồ thông minh', phone: 'Đếm bước bằng điện thoại', manual: 'Nhập tay' };
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function trainNow() {
    var lv = lsGet('kdrive_level'), ai = 0, src = 'manual', sd = 0;
    if (/^[1-9]$/.test(lv || '')) { try { lv = String(KDriveCore.lvToday()); } catch (e) {} }
    if (!TR_LV[lv]) lv = '1';
    try { var a = JSON.parse(lsGet('kdrive_daily_ai') || 'null'); ai = a && a.on ? 1 : 0; } catch (e) {}
    try { if (window.KDriveCore && KDriveCore.getDevices) { if (KDriveCore.getDevices().watch === true) src = 'watch'; else if (KDriveCore.phoneStepsOn && KDriveCore.phoneStepsOn()) src = 'phone'; } } catch (e) {}
    try { sd = parseInt(window.KD && KD.data && KD.data.streak_days, 10) || 0; } catch (e) {}
    return { lv: lv, ai: ai, src: src, streak: Math.max(0, Math.min(9999, sd)) };
  }
  /* ---------- chia sẻ hồ sơ với bạn bè: mặc định TẮT hết, mỗi công tắc bật lên đều hỏi đồng ý ---------- */
  var SH_KEY = 'kdrive_share';
  var SH_F = [   /* mức tập, cách ghi, tập liên tục luôn hiện (không có công tắc); 4 dòng dưới do người dùng tự bật */
    { k: 'yr', n: 'Năm sinh', p: 1 }, { k: 'h', n: 'Chiều cao', p: 1 }, { k: 'w', n: 'Cân nặng', p: 1 }, { k: 'city', n: 'Thành phố', p: 1 }, { k: 'fb', n: 'Facebook', p: 1, txt: 1 }
  ];
  /* Chỉ nhận trang cá nhân dạng chuẩn của Facebook: https, đúng tên miền, không chuyển hướng (l.php, sharer, link rút gọn), không ký tự lạ */
  var FB_RE = /^https:\/\/(www\.|m\.|web\.)?(facebook\.com|fb\.com)\/(profile\.php\?id=\d{5,20}|[A-Za-z0-9.]{5,50}|people\/[A-Za-z0-9.%_-]{1,60}\/\d{5,20})\/?$/;
  var FB_BAD = /(^|\/)(l\.php|l|sharer|sharer\.php|dialog|plugins|login|recover|ads|groups|events|pages|watch|marketplace|share|story\.php|permalink\.php|photo|photo\.php|video|video\.php|reel|stories|hashtag|search|help|policies|privacy|settings|messages|me|home\.php|gaming|business)(\/|$|\?)/i;
  function cleanFb(v) { v = String(v || '').trim(); return (FB_RE.test(v) && !FB_BAD.test(v.replace(/^https:\/\/[^/]+\//, ''))) ? v : ''; }
  var SH_FB = 'kdrive_share_fb';
  function shGet() { try { var o = JSON.parse(lsGet(SH_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function shSet(k, v) { var o = shGet(); if (v) o[k] = 1; else delete o[k]; try { localStorage.setItem(SH_KEY, JSON.stringify(o)); } catch (e) {} }
  function cleanCity(v) { return String(v || '').replace(/[\u0000-\u001f<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40); }
  function myProf() {
    var o = { yr: 0, h: 0, w: 0, city: '', fb: cleanFb(lsGet(SH_FB)) };
    try { var pv = window.KDWeather && KDWeather.province && KDWeather.province(); if (pv && pv.name) o.city = cleanCity(pv.name); else if (!window.KDWeather) o.city = cleanCity(lsGet('kd_wx_prov_name')); } catch (e) {}   /* tỉnh người dùng đã chọn ở phần thời tiết */
    try { var pr = window.KDriveCore && KDriveCore.getProfile && KDriveCore.getProfile(); if (pr) { o.yr = pr.birthYear; o.h = pr.height; o.w = pr.weight; } } catch (e) {}
    try { var mw = window.KDriveCore && KDriveCore.getManualWeight && KDriveCore.getManualWeight(3650); if (mw && mw.kg >= 30) o.w = mw.kg; } catch (e) {}
    return o;
  }
  /* dưới 18 tuổi (tính theo năm sinh) hoặc chưa có năm sinh: khóa mọi thông tin cá nhân và Facebook */
  /* năm dòng chia sẻ (năm sinh, cao, nặng, thành phố, Facebook) chỉ mở khi đủ 12 ngày Vô Ngã cộng dồn; máy chủ cũng kiểm lại */
  var FB_NEED = 12;
  function vnDays() { try { return (window.KDriveCore && KDriveCore.vnDays && KDriveCore.vnDays()) || 0; } catch (e) { return 0; } }   /* nguồn đếm duy nhất */
  function daysLocked() { return vnDays() < FB_NEED; }
  var LOCKI = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  function isMinor() { var y = myProf().yr; return !(y >= 1900) || (new Date().getFullYear() - y) < 18; }
  /* chỉ những dòng người dùng đã bật; không bật thì không rời khỏi máy */
  /* thẻ thành tích: chỉ điểm trong game (không có nhịp tim, chiều cao, cân nặng) */
  function cardNow() {
    var K = ['thuy_luan', 'hoa_luan', 'phong_luan'], q = [0, 0, 0], t = [0, 0, 0], qn = 0, tn = 0, today = '', i;
    try { today = (window.kdDayDate ? kdDayDate() : new Date()).toDateString(); } catch (e) {}
    function num(v) { v = parseFloat(v); return v > 0 && isFinite(v) ? v : 0; }
    try {
      var h = JSON.parse(lsGet('kdrive_history') || '[]');
      if (Array.isArray(h)) h.forEach(function (e) {
        var b = e && e.brain; if (!b) return;
        K.forEach(function (n, k) { var v = num(b.quick && b.quick[n]), w = num(b.train && b.train[n]); if (v) { qn++; if (v > q[k]) q[k] = v; } if (w > t[k]) t[k] = w; });
      });
    } catch (e) {}
    K.forEach(function (n, k) {
      var d1 = lsGet('mod1_' + n + '_score_date') || lsGet(n + '_score_date');
      if (d1 && d1 === today) { var v = num(lsGet(n + '_score')); if (v) { qn++; if (v > q[k]) q[k] = v; } }
      if (lsGet('train_' + n + '_score_date') === today) { var w = num(lsGet('train_' + n + '_score')); if (w > t[k]) t[k] = w; }
    });
    try {
      var tl = JSON.parse(lsGet('kdrive_train_log') || '[]');
      if (Array.isArray(tl)) tl.forEach(function (e) { if (!e || !(num(e.s))) return; tn++; i = K.indexOf(e.k); if (i >= 0 && num(e.s) > t[i]) t[i] = num(e.s); });
    } catch (e) {}
    function r1(v) { return Math.max(0, Math.min(1000, Math.round(v * 10) / 10)); }
    return { q: q.map(r1), t: t.map(r1), qn: Math.min(99999, qn), tn: Math.min(99999, tn), vn: Math.min(99999, vnDays()) };
  }
  function sharedNow() {
    var sh = shGet(), t = trainNow(), pf = myProf(), minor = isMinor(), out = {}, tr = {}, pr = {};
    tr.lv = t.lv; tr.src = t.src; tr.streak = t.streak; if (t.ai) tr.ai = 1;   /* luôn có trong bảng */
    out.train = tr;
    try { out.card = cardNow(); } catch (e) {}
    if (!minor && !daysLocked()) {
      if (sh.yr && pf.yr) pr.yr = pf.yr; if (sh.h && pf.h) pr.h = Math.round(pf.h); if (sh.w && pf.w) pr.w = Math.round(pf.w * 10) / 10;
      if (sh.city && pf.city) pr.city = pf.city; if (sh.fb && pf.fb) pr.fb = pf.fb;
      if (Object.keys(pr).length) { pr.ad = 1; out.profile = pr; }
    }
    return out;
  }
  function fv(f, t, pf) {
    switch (f.k) {
      case 'fb': return pf.fb ? 'Đã dán link' : '';
      case 'yr': return pf.yr ? String(pf.yr) : '';
      case 'h': return pf.h ? Math.round(pf.h) + ' cm' : '';
      case 'w': return pf.w ? (Math.round(pf.w * 10) / 10) + ' kg' : '';
      case 'city': return pf.city || '';
    }
    return '';
  }
  var CHK = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:4px"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  function esc2(v) { return String(v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* việc chính, việc thêm và mã Radar của chính mình: chỉ hiện ở Trạm của mình, không gửi lên máy chủ, không cho bạn bè xem */
  var JOBN = { office: 'Tòa văn phòng', factory: 'Xưởng may', driver: 'Vận chuyển hàng', retail: 'Tiệm tạp hóa', livestream: 'Livestream bán hàng', tea: 'Bán trà sữa', realestate: 'Bất động sản', security: 'Bảo vệ', school: 'Trường học', uni: 'Giảng đường', homemaker: 'Nội trợ', community: 'Cộng đồng', construction: 'Công trường' };
  function myJobs() { var m = lsGet('kdrive_workplace'), p = lsGet('kdrive_parttime'); return { main: JOBN[m] || '', part: JOBN[p] || '' }; }
  function myRadarCode() { var c = String(lsGet('kd_radar_code') || '').trim().toUpperCase(); return /^KD-[A-Z0-9]{4,10}$/.test(c) ? c : ''; }
  function holoRows(t, pf, own, fbx, fbok) {
    if (!own) {
      var fbv = fbx && fbx.s && fbx.s !== 'off';
      if ((!t || !Object.keys(t).length) && !(pf && Object.keys(pf).length) && !fbv) return '<div class="hn">Bạn ấy chưa chia sẻ thông tin nào.</div>';
      var h = '';
      if (t) {
        if (Object.prototype.hasOwnProperty.call(TR_LV, t.lv)) h += '<div class="hr"><span>Mức tập</span><b>' + TR_LV[t.lv][0] + '</b></div><div class="hs">' + TR_LV[t.lv][1] + '</div>';
        if (t.ai) h += '<div class="hr"><span>Chế độ</span><b class="ai">Theo chỉ thị AI</b></div>';
        if (t.src) h += '<div class="hr"><span>Cách ghi</span><b>' + (Object.prototype.hasOwnProperty.call(TR_SRC, t.src) ? TR_SRC[t.src] : TR_SRC.manual) + '</b></div>';
        if (t.streak != null) h += '<div class="hr"><span>Tập liên tục</span><b>' + (t.streak > 0 ? (Math.floor(+t.streak) || 0) + ' ngày' : 'Bắt đầu từ hôm nay') + '</b></div>';
      }
      pf = pf || {};
      if (pf.yr) h += '<div class="hr"><span>Năm sinh</span><b>' + (pf.yr | 0) + '</b></div>';
      if (pf.h) h += '<div class="hr"><span>Chiều cao</span><b>' + (pf.h | 0) + ' cm</b></div>';
      if (pf.w) h += '<div class="hr"><span>Cân nặng</span><b>' + (Math.round(Number(pf.w) * 10) / 10) + ' kg</b></div>';
      if (pf.city) h += '<div class="hr"><span>Thành phố</span><b>' + esc2(cleanCity(pf.city)) + '</b></div>';
      if (fbv) {   /* link Facebook không nằm trong hồ sơ: chỉ có khi chủ Trạm đã đồng ý đúng người xem */
        var fs = fbx.s;
        if (fs === 'ok' && cleanFb(fbx.link)) h += '<div class="hr"><span>Facebook</span><b class="okc">' + CHK + 'Chủ Trạm đã đồng ý</b></div><button type="button" class="chg fbo" data-u="' + esc2(fbx.link) + '">Mở trang Facebook</button>';
        else if (fs === 'pending') h += '<div class="hr"><span>Facebook</span><b class="wt">Đã gửi, đang chờ</b></div><button type="button" class="chg" disabled>Đang chờ chủ Trạm đồng ý</button>';
        else if (fs === 'wait') h += '<div class="hr"><span>Facebook</span><b class="wt">Chưa xin lại được</b></div><button type="button" class="chg" disabled>Xin lại sau ít ngày</button>';
        else h += '<div class="hr"><span>Facebook</span><b class="lkd">' + LOCKI + 'Cần chủ Trạm đồng ý</b></div><button type="button" class="chg fbask">Xin xem Facebook</button>';
      } else if (pf.fb && cleanFb(pf.fb) && !fbx) h += '<div class="hr"><span>Facebook</span><b><a class="fb" data-u="' + esc2(pf.fb) + '">Mở trang</a></b></div>';
      return h || '<div class="hn">Bạn ấy chưa chia sẻ thông tin nào.</div>';
    }
    var sh = shGet(), mi = isMinor(), TL = TR_LV[t.lv] || TR_LV['1'];
    var h2 = '<div class="hr"><span>Mức tập</span><b>' + TL[0] + '</b></div><div class="hs">' + TL[1] + '</div>';
    if (t.ai) h2 += '<div class="hr"><span>Chế độ</span><b class="ai">Theo chỉ thị AI</b></div>';
    h2 += '<div class="hr"><span>Cách ghi</span><b>' + (Object.prototype.hasOwnProperty.call(TR_SRC, t.src) ? TR_SRC[t.src] : TR_SRC.manual) + '</b></div><div class="hr"><span>Tập liên tục</span><b>' + (t.streak > 0 ? (Math.floor(+t.streak) || 0) + ' ngày' : 'Bắt đầu từ hôm nay') + '</b></div>';
    var jb = myJobs();
    h2 += '<div class="hr"><span>Việc chính</span><b>' + esc2(jb.main || 'Chưa chọn') + '</b></div>';
    if (jb.part) h2 += '<div class="hr"><span>Việc thêm</span><b>' + esc2(jb.part) + '</b></div>';
    var rc = myRadarCode();
    h2 += '<div class="hr"><span>Mã Đồng đội (chỉ bạn thấy)</span><b class="rcode">' + (rc || 'Chưa có') + '</b></div>' + (rc ? '' : '<div class="hs" style="text-align:left">Mã có sau lần đầu bạn mở Đồng đội.</div>');
    var dl = !mi && daysLocked(), have = vnDays();
    if (dl) h2 += '<div class="hlk"><div class="lkt">' + LOCKI + 'Mở khi đạt ' + FB_NEED + ' ngày Vô Ngã</div><div class="pg"><i style="width:' + Math.min(100, Math.round(have * 100 / FB_NEED)) + '%"></i></div><div class="hs" style="text-align:left;margin:0">Bạn đang có ' + have + ' ngày, còn ' + (FB_NEED - have) + ' ngày nữa.</div></div>';
    else h2 += '<div class="hs" style="text-align:left;margin:1.6cqw 0 0">Năm dòng dưới: bật để chia sẻ.</div>';
    SH_F.forEach(function (f) {
      var v = fv(f, t, pf), lock = (f.p && mi) || dl || (!v && !f.txt), on = !lock && !!sh[f.k] && !!v;
      var note = (f.p && mi) ? 'Dưới 18 tuổi, không chia sẻ' : (dl ? '' : (!v ? (f.k === 'city' ? 'Chưa chọn tỉnh ở thời tiết' : '<u>Dán link</u>') : esc2(v)));
      h2 += '<div class="hr shr' + (lock ? ' lk' : '') + '" data-k="' + f.k + '"><span>' + f.n + '</span><b>' + note + '</b>' +
        '<button type="button" class="tg' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="Chia sẻ ' + f.n + '"' + (lock ? ' disabled' : '') + '><i></i></button></div>';
    });
    if (!mi) h2 += '<div class="hs" style="text-align:left;margin:1cqw 0 0">Facebook: bạn bè phải xin, bạn đồng ý từng người. Bạn thu hồi được lúc nào cũng được.</div>';
    if (fbok && fbok.length) h2 += '<button type="button" class="chg fbmg">Người được xem Facebook (' + fbok.length + ')</button>';
    h2 += '<button type="button" class="chg">Đổi nhân vật</button>';
    return h2;
  }
  /* hộp hỏi đồng ý: bật dòng nào cũng phải bấm Đồng ý */
  function askShare(f, done) {
    var ov = document.createElement('div'); ov.className = 'kdts-ask';
    var inp = f.k === 'fb' ? '<input type="url" inputmode="url" maxlength="140" autocomplete="off" placeholder="https://www.facebook.com/ten.cua.ban" value="' + esc2(cleanFb(lsGet(SH_FB))) + '"><p class="er" hidden>Link chưa đúng. Chỉ nhận trang cá nhân dạng https://facebook.com/tên-của-bạn hoặc https://facebook.com/profile.php?id=số. Link chia sẻ, link rút gọn hoặc link chuyển hướng sẽ bị từ chối.</p>' : '';
    ov.innerHTML = '<div class="bx" role="dialog" aria-label="Chia sẻ ' + f.n + '"><b>Chia sẻ ' + f.n.toLowerCase() + '?</b>' + inp +
      (f.k === 'fb' ? '<p>Nếu đồng ý, K-DRIVE lưu link này trên máy chủ. Bạn bè phải bấm xin, và chỉ người bạn đồng ý mới thấy. Bạn thu hồi hoặc tắt công tắc bất cứ lúc nào.</p>' : '<p>Nếu đồng ý, K-DRIVE sẽ lưu thông tin này trên máy chủ và chỉ bạn bè đã kết nối với bạn xem được. Bạn tắt công tắc bất cứ lúc nào để ngừng chia sẻ với bạn bè.</p>') +
      '<div class="bt"><button type="button" class="no">Không</button><button type="button" class="ok">Đồng ý</button></div></div>';
    document.body.appendChild(ov);
    var ip = ov.querySelector('input'); if (ip) setTimeout(function () { try { ip.focus(); } catch (e) {} }, 60);
    ov.querySelector('.no').onclick = function () { ov.remove(); };
    ov.querySelector('.ok').onclick = function () {
      if (f.k === 'fb') { var u = cleanFb(ip.value); if (!u) { ov.querySelector('.er').hidden = false; return; } try { localStorage.setItem(SH_FB, u); } catch (e) {} }
      shSet(f.k, 1); ov.remove(); done();
    };
  }
  /* mở link ngoài: luôn hỏi trước, mở bằng trình duyệt ngoài, không bao giờ chạy trong app */
  function openExt(u) {
    var ov = document.createElement('div'); ov.className = 'kdts-ask';
    ov.innerHTML = '<div class="bx" role="dialog" aria-label="Mở trang ngoài"><b>Mở trang Facebook?</b><p>Bạn sắp rời K-DRIVE để mở một trang do bạn bè của bạn đưa. K-DRIVE không kiểm soát nội dung trang đó. Chỉ mở nếu bạn tin người này.</p><p style="word-break:break-all;color:#9ff0ff"></p><div class="bt"><button type="button" class="no">Không mở</button><button type="button" class="ok">Mở</button></div></div>';
    ov.querySelector('p+p').textContent = u; document.body.appendChild(ov);
    ov.querySelector('.no').onclick = function () { ov.remove(); };
    ov.querySelector('.ok').onclick = function () { ov.remove(); try { var B = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Browser; if (B && B.open) B.open({ url: u }); else window.open(u, '_blank', 'noopener,noreferrer'); } catch (e) {} };
  }
  /* bật hoặc tắt công tắc: báo máy chủ ngay (qua một lần quét Radar lặng), không chờ lần quét sau */
  function pushShare() { try { if (window.KDRadar && KDRadar.pushLook) KDRadar.pushLook(); } catch (e) {} }
  /* người đã được chủ Trạm cho xem Facebook: tải khi mở bảng của mình, thu hồi từng người */
  function fbApi(path, body) { return (window.KDSync && KDSync.api) ? KDSync.api('POST', '/v1/social/' + path, body || {}) : Promise.resolve({ status: 0 }); }
  function fbLoad(cb) { fbApi('fb_list').then(function (r) { if (r && r.status === 200 && r.json) cb(r.json.fb_ok || []); }, function () {}); }
  function fbManage(list, done) {
    var ov = document.createElement('div'); ov.className = 'kdts-ask';
    function draw() {
      ov.innerHTML = '<div class="bx" role="dialog" aria-label="Người được xem Facebook"><b>Người được xem Facebook của bạn</b>' +
        (list.length ? list.map(function (x, i) { return '<div class="fbr"><span></span><button type="button" class="no" data-i="' + i + '">Thu hồi</button></div>'; }).join('') : '<p>Chưa có ai.</p>') +
        '<div class="bt"><button type="button" class="ok" data-x="1">Đóng</button></div></div>';
      var sp = ov.querySelectorAll('.fbr span'); list.forEach(function (x, i) { sp[i].textContent = x.nick || 'Người bạn chưa biết tên'; });
    }
    draw(); document.body.appendChild(ov);
    ov.onclick = function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      if (b.getAttribute('data-x')) { ov.remove(); done(list); return; }
      var i = +b.getAttribute('data-i'), x = list[i]; if (!x) return; b.disabled = true;
      fbApi('fb_revoke', { code: x.code }).then(function (r) { if (r.status === 200) { list.splice(i, 1); draw(); } else b.disabled = false; });
    };
  }
  function holoToggle(card) {
    var old = card.querySelector(':scope>.kdts-holo'); clearTimeout(card._kht);
    if (old) { old.remove(); return; }
    var K = card._kdt || {}, own = !!card._own;
    var d = document.createElement('div'); d.className = 'kdts-holo' + (own ? ' own' : ''); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', own ? 'Thông tin chia sẻ' : 'Hồ sơ của bạn bè');
    function fill() {
      var t = K.t || trainNow();
      d.innerHTML = '<div class="hh">' + (own ? 'Thông tin chia sẻ' : 'Hồ sơ') + '</div>' + holoRows(own ? trainNow() : t, own ? myProf() : K.p, own, K.fbx, card._fbok) + '<i class="hb"></i>';
    }
    fill();
    if (own && !isMinor() && !daysLocked()) fbLoad(function (l) { card._fbok = l; if (d.isConnected) fill(); });
    d.onclick = function (e) {
      var tg = e.target.closest && e.target.closest('.shr');
      if (own && tg) {
        e.stopPropagation(); var f = SH_F.filter(function (x) { return x.k === tg.getAttribute('data-k'); })[0]; if (!f || tg.classList.contains('lk')) return;
        if (shGet()[f.k]) { shSet(f.k, 0); fill(); pushShare(); return; }
        askShare(f, function () { fill(); pushShare(); }); return;
      }
      var mg = e.target.closest && e.target.closest('.fbmg');
      if (own && mg) { e.stopPropagation(); fbManage(card._fbok || [], function (l) { card._fbok = l; fill(); }); return; }
      var ak = e.target.closest && e.target.closest('.fbask');
      if (ak && K.fbx && K.fbx.ask) { e.stopPropagation(); ak.disabled = true; K.fbx.ask(function (st, link) { K.fbx.s = st; if (link) K.fbx.link = link; fill(); }); return; }
      var fo = e.target.closest && e.target.closest('.fbo');
      if (fo) { e.stopPropagation(); var u3 = cleanFb(fo.getAttribute('data-u')); if (u3) openExt(u3); return; }
      if (own && e.target.closest && e.target.closest('.chg')) { e.stopPropagation(); openMcPicker(); return; }
      var a = e.target.closest && e.target.closest('a.fb');
      if (a) { e.stopPropagation(); var u2 = cleanFb(a.getAttribute('data-u')); if (u2) openExt(u2); return; }
      if (!own || (e.target.closest && e.target.closest('.hh'))) holoToggle(card);
    };
    card.appendChild(d); if (!own) card._kht = setTimeout(function () { var o = card.querySelector(':scope>.kdts-holo'); if (o) o.remove(); }, 12000);
  }
  function bindHolo(card) {
    if (card._kdb) return; card._kdb = 1;
    card.addEventListener('click', function (e) { if (card._own && e.target.closest && e.target.closest('.kdts-plus')) { openMcPicker(); return; } var onMc = e.target.closest && e.target.closest('.kdts-mc,.kdts-hint,.kdts-say'); if (onMc && e.target.closest('.kdts-mc')) mcReact(card); if (card._kdt && onMc) { sayStop(card); holoToggle(card); } });
  }
  var GDOWN = [];
  function bindGifts(card) {
    if (card._kdg) return; card._kdg = 1;
    card.addEventListener('click', function (e) {
      var t = e.target; if (!t || !t.closest) return;
      var pl = t.closest('.kdg-plus'), dk = t.closest('.kdg-dk'), pp = t.closest('.kdts-p.own');
      if (pp && card._own && pp.getAttribute('data-k')) { sfx('tap'); repKey = pp.getAttribute('data-k'); shopOn = true; cat = CATS.length - 1; sel = ''; render(); toast('Chọn món khác để đổi'); return; }
      if (pl && card._own) { sfx('tap'); if (pl.getAttribute('data-c')) { shopOn = true; cat = CATS.length - 1; sel = ''; render(); toast('Chọn đồ trong khay để đặt lên bàn'); } else if (window.KDGifts) KDGifts.pickDesk(+pl.getAttribute('data-s'), giftRefresh); return; }
      if (dk && window.KDGifts) { var g = null, sl = +dk.getAttribute('data-s'); (card._gd || []).forEach(function (x) { if (x.slot === sl) g = x; }); if (g) KDGifts.deskTap(g, !!card._own, giftRefresh); }
    });
  }
  function layer(card, cls) { var e = card.querySelector(':scope>.' + cls); if (!e) { e = document.createElement('div'); e.className = cls; card.appendChild(e); } return e; }
  function paint(card, st, opts) {
    css(); if (opts && opts.own && st && !st.mc) { var am = autoMc(); if (am) st = am; } st = valid(st); card._tv = st.tv || []; card._mcId = st.mc || ''; card.classList.add('kdts-card');
    card._own = !!(opts && opts.own); card._worn = (opts && opts.worn) || null; card._kdt = (opts && 'train' in opts) ? { t: opts.train, p: opts.profile || null, fbx: opts.fbx || null } : null; if (card._kdt) bindHolo(card); else { var oh = card.querySelector(':scope>.kdts-holo'); if (oh) oh.remove(); }
    var dm0 = UI_DESK[st.desk ? st.desk.slice(5) : 'mac_dinh'] || UI_DESK.mac_dinh; card.style.setProperty('--dh', f2(dm0.r * 100) + 'cqw'); card.style.setProperty('--mb', f2(dm0.r * 100 * (1 - .3 * dm0.f) + 9) + 'cqw');
    layer(card, 'kdts-sb').innerHTML = sbHtml(st); layer(card, 'kdts-win'); card._gd = (opts && opts.gd) || (card._own ? GDOWN : []); layer(card, 'kdts-sf').innerHTML = sfHtml(st, !!card._kdt, !!card._own, card._worn, card._gd); bindGifts(card); fitMini(card); watchWin(card);
  }
  function winOf(card) { return card.querySelector(':scope>.kdts-win'); }

  var cssOn = false;
  function css() {
    if (cssOn) return; cssOn = true;
    var s = document.createElement('style'); s.id = 'kdts-css';
    s.textContent =
      '.kdts-card{position:relative;overflow:visible;container-type:inline-size;border-radius:20px;border:1px solid rgba(255,255,255,.16);background:#120b3a}' +
      '.kdts-sb,.kdts-sf{position:absolute;inset:0;pointer-events:none}.kdts-sb{z-index:0;overflow:hidden;border-radius:inherit}.kdts-sf{z-index:3;clip-path:inset(-16cqw 0 0 0 round 0 0 20px 20px)}.kdts-win{position:absolute;z-index:1;left:3%;right:3%;top:10px;bottom:27%}' +
      '.kdts-bg{position:absolute;inset:0}.kdts-d{position:absolute;display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))}.kdts-d svg,.kdts-p svg{position:relative;width:100%;height:auto;display:block}.kdts-p::before{content:"";position:absolute;left:6%;right:6%;bottom:-3px;height:7px;border-radius:50%;background:rgba(0,0,0,.5);filter:blur(2px)}.kdts-mc::before{content:"";position:absolute;left:12%;right:12%;bottom:-2%;height:8%;border-radius:50%;background:rgba(0,0,0,.45);filter:blur(4px)}' +
      '.kdts-wl{position:absolute;left:3%;right:3%;top:10px;bottom:27%}' +
      /* bàn điều khiển kiểu buồng lái: bảng màn hình phía sau, mặt bàn cong phát sáng cạnh dưới */
      '.kdts-cp{position:absolute;left:0;right:0;bottom:15%;height:12.5%;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 26" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4290"/><stop offset="1" stop-color="#1a1d4a"/></linearGradient></defs><rect width="200" height="26" fill="#14173a"/><g fill="url(#g)" stroke="#5b73c8" stroke-width=".6"><rect x="3" y="4" width="34" height="19" rx="2"/><rect x="41" y="3" width="30" height="20" rx="2"/><rect x="75" y="4" width="22" height="19" rx="2"/><rect x="103" y="4" width="22" height="19" rx="2"/><rect x="129" y="3" width="30" height="20" rx="2"/><rect x="163" y="4" width="34" height="19" rx="2"/></g><g stroke="#6fe8ff" stroke-width="1" stroke-linecap="round" opacity=".85"><path d="M7 18l5-4 5 2 5-6 5 3 5-5"/><path d="M82 8h10M82 12h7M82 16h10"/><path d="M110 8h10M110 12h7"/><path d="M134 8h22M134 12h16M134 16h20"/></g><g stroke="#b894ff" stroke-width="1" stroke-linecap="round" opacity=".85"><path d="M168 8h24M168 12h18M168 16h22"/><path d="M46 8h22M46 12h14"/></g><circle cx="52" cy="17" r="4" fill="none" stroke="#ff7ad9" stroke-width="1.2"/><circle cx="116" cy="17" r="2" fill="#6fe8ff"/></svg>') + '") center/100% 100% no-repeat;border-top:2px solid rgba(110,150,255,.55);box-shadow:0 -8px 20px rgba(60,100,255,.18)}' +
      '.kdts-desk{--ds:linear-gradient(180deg,#5a5fa0 0,#3a3d78 48%,#1c1e48 49%,#0d0e28);--de:#6fe8ff;position:absolute;left:-1%;right:-1%;bottom:0;height:17.5%;border-radius:26px 26px 0 0/16px 16px 0 0;background:var(--ds);border-top:2px solid rgba(255,255,255,.35);box-shadow:0 -6px 18px rgba(0,0,0,.35)}' +
      '.kdts-desk::before{content:"";position:absolute;left:8%;right:8%;top:6%;height:14%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.16),transparent)}.kdts-desk::after{content:"";position:absolute;left:0;right:0;top:48%;height:3px;background:var(--de);box-shadow:0 0 8px var(--de),0 0 18px var(--de)}' +
      '.kdts-desk[data-k=mecha]{--ds:linear-gradient(180deg,#b4bcdc 0,#7a82a6 48%,#3a4060 49%,#1a1e34);--de:#d6e4ff}' +
      '.kdts-desk[data-k=holo]{--ds:linear-gradient(135deg,rgba(120,240,255,.6),rgba(190,140,255,.6)) 0 0/100% 49% no-repeat,linear-gradient(180deg,transparent 48%,#10123a 49%,#080a20);--de:#9ff0ff}' +
      '.kdts-desk[data-k=go]{--ds:repeating-linear-gradient(90deg,#8a5a2e 0 14px,#9c6a38 14px 24px) 0 0/100% 49% no-repeat,linear-gradient(180deg,transparent 48%,#2e1c0e 49%,#170d06);--de:#e0a860}' +
      '.kdts-desk[data-k=obsidian]{--ds:linear-gradient(180deg,#2c2c3a 0,#14141c 48%,#08080e 49%,#040408);--de:#ffcf5a}' +
      '.kdts-d img,.kdts-p img,.kdts-ob img,.kdts-ring img{width:100%;height:auto;display:block;pointer-events:none}#kdts .sw img{width:82%;height:82%;object-fit:contain}.kdts-p{position:absolute;bottom:8.5%;display:block;filter:drop-shadow(0 3px 3px rgba(0,0,0,.45))}.kdts-p svg{width:100%;height:auto;display:block}.kdts-mc{position:absolute;left:50%;width:30%;margin-left:-15%;bottom:13.5%;aspect-ratio:1;display:block;filter:drop-shadow(0 4px 5px rgba(0,0,0,.5))}.kdts-mc>*{width:100%;height:100%;display:block}' +
      /* lưới radar sau quả cầu (cùng khung cửa sổ) */
      '.kdts-gw{position:absolute;left:3%;right:3%;top:10px;bottom:27%;opacity:.4;background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="none" stroke="#7ab8ff" stroke-width=".35"><circle cx="50" cy="50" r="17"/><circle cx="50" cy="50" r="31"/><circle cx="50" cy="50" r="46"/><path d="M50 0V100M0 50H100M15 15L85 85M85 15L15 85"/></g><g fill="#7ab8ff"><circle cx="82" cy="30" r="1"/><circle cx="20" cy="76" r="1"/><circle cx="66" cy="84" r="1"/><circle cx="35" cy="14" r="1"/></g><path d="M66 84L80 74L72 88M20 76L30 62" fill="none" stroke="#7ab8ff" stroke-width=".3"/></svg>') + '") center/contain no-repeat}' +
      /* vật bay quanh quả cầu: cqw = theo bề ngang khung */
      '.kdts-ob{position:absolute;left:50%;top:50%;width:0;height:0;animation:kdtsO var(--t) linear infinite}.kdts-ob>span{position:absolute;display:block;left:var(--r);top:0;width:var(--w);margin:calc(var(--w)/-2) 0 0 calc(var(--w)/-2);animation:kdtsO var(--t) linear infinite reverse;filter:drop-shadow(0 0 6px var(--g))}.kdts-ob svg{width:100%;height:auto;display:block}' +
      '.kdts-ring{position:absolute;left:50%;top:50%;width:var(--w);margin:calc(var(--w)/-2) 0 0 calc(var(--w)/-2);animation:kdtsO var(--t) linear infinite;opacity:.85}.kdts-ring svg{width:100%;height:auto;display:block}' +
      '@keyframes kdtsO{to{transform:rotate(360deg)}}' +
      /* khung cửa sổ */
      '.kdts-fr{position:absolute;inset:0;border-radius:20px;--w:7px}.kdts-fr::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:var(--w);background:var(--ring);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}' +
      '.kdts-fr:not([data-f]){--w:3px;--ring:linear-gradient(180deg,#3f78a8,#24407a);filter:drop-shadow(0 0 5px rgba(90,200,255,.5))}' +
      '.kdts-fr:not([data-f])::after{content:"";position:absolute;inset:8px;background:linear-gradient(#6fe8ff,#6fe8ff) 0 0/30px 3px no-repeat,linear-gradient(#6fe8ff,#6fe8ff) 0 0/3px 30px no-repeat,linear-gradient(#6fe8ff,#6fe8ff) 100% 0/30px 3px no-repeat,linear-gradient(#6fe8ff,#6fe8ff) 100% 0/3px 30px no-repeat,linear-gradient(#6fe8ff,#6fe8ff) 0 100%/30px 3px no-repeat,linear-gradient(#6fe8ff,#6fe8ff) 0 100%/3px 30px no-repeat,linear-gradient(#6fe8ff,#6fe8ff) 100% 100%/30px 3px no-repeat,linear-gradient(#6fe8ff,#6fe8ff) 100% 100%/3px 30px no-repeat;opacity:.9}' +
      '.kdts-fr .kdts-nt,.kdts-fr .kdts-sd{display:none}.kdts-fr:not([data-f]) .kdts-nt{display:block;position:absolute;left:50%;top:-2px;width:36%;height:22px;margin-left:-18%;clip-path:polygon(0 0,100% 0,90% 100%,10% 100%);background:linear-gradient(180deg,#456aa8,#1e2c58);border-bottom:2px solid #6fe8ff;box-shadow:0 2px 10px rgba(111,232,255,.6)}' +
      '.kdts-fr:not([data-f]) .kdts-sd{display:block;position:absolute;top:38%;width:4px;height:22%;border-radius:2px;background:#6fe8ff;box-shadow:0 0 10px #6fe8ff}.kdts-fr .kdts-sd.l{left:-1px}.kdts-fr .kdts-sd.r{right:-1px}' +
      '.kdts-card .kdts-win,.kdts-card .kdts-wl,.kdts-card .kdts-gw,.kdts-card .kdts-ow{left:0;right:0;top:0;bottom:calc(var(--dh,0cqw)*.93)}.kdts-card .kdts-cp{display:none}' +
      '.kdts-mn{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;pointer-events:none;z-index:4;transform-origin:50% 50%}'+
      '.kdts-mc{animation:kdtsBob 4.8s ease-in-out infinite alternate}.kdts-mc::before{animation:kdtsBobSh 4.8s ease-in-out infinite alternate}@keyframes kdtsBob{from{transform:translateY(.9cqw) rotate(-.7deg)}to{transform:translateY(-1.4cqw) rotate(.7deg)}}@keyframes kdtsBobSh{from{transform:translateY(-.9cqw) scale(1.05)}to{transform:translateY(1.4cqw) scale(.88)}}' +
      '.kdts-plus{position:absolute;left:50%;width:20cqw;height:20cqw;margin-left:-10cqw;display:grid;place-items:center;border-radius:50%;pointer-events:auto;cursor:pointer;padding:0;color:#ffe9a8;background:radial-gradient(circle,rgba(255,213,74,.2),rgba(122,90,224,.16));border:2px dashed rgba(255,225,150,.85);box-shadow:0 0 14px rgba(255,213,74,.35)}.kdts-plus svg{width:46%;height:46%}' +
      '.kdts-pk{position:absolute;inset:0;z-index:30;background:rgba(5,4,20,.78);display:grid;place-items:center;padding:16px;font-family:"Be Vietnam Pro",system-ui,sans-serif}.kdts-pk .bx{width:100%;max-width:360px;max-height:80%;overflow:auto;background:#1a1450;color:#fff;border:1px solid rgba(150,240,255,.5);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px}.kdts-pk .tt{display:flex;align-items:center;justify-content:space-between}.kdts-pk .tt b{font-weight:800;font-size:16px}.kdts-pk .x{width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;font-size:16px;cursor:pointer}' +
      '.kdts-pk .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.kdts-pk .c{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font:700 12px/1.2 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}.kdts-pk .c.on{border-color:#ffd54a;background:rgba(255,213,74,.16)}.kdts-pk .c i{display:block;width:64px;height:64px}.kdts-pk .c i svg,.kdts-pk .c i img{width:100%;height:100%}.kdts-pk .em{grid-column:1/-1;margin:0;opacity:.8;font-size:13px}' +
      '.kdts-pk .rm{border:1px solid rgba(255,143,176,.6);background:transparent;color:#ffb0c8;border-radius:12px;padding:10px;font:700 13px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '.kdts-holo .chg{display:block;width:100%;margin-top:2cqw;min-height:40px;border-radius:12px;border:1px solid rgba(150,240,255,.6);background:rgba(80,220,255,.12);color:#9ff0ff;font:800 13px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '.kdts-mc.tap,.kdts-mc.vc{pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}.kdts-hrt{position:absolute;width:5cqw;height:5cqw;pointer-events:none;z-index:6;opacity:0}.kdts-hrt svg{width:100%;height:100%;display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))}' +
      '.kdts-say{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;padding:1.6cqw 3.6cqw;border-radius:99px;pointer-events:auto;cursor:pointer;font:800 clamp(12px,3.9cqw,15px)/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#06323f;background:linear-gradient(180deg,#f2feff,#a8ecff);border:1px solid rgba(255,255,255,.9);box-shadow:0 0 14px rgba(80,220,255,.75),0 3px 6px rgba(0,0,0,.35);animation:kdtsSay 1.8s ease-in-out infinite alternate}.kdts-say::after{content:"";position:absolute;left:50%;bottom:-1.3cqw;width:2.6cqw;height:2.6cqw;margin-left:-1.3cqw;background:#a8ecff;transform:rotate(45deg);border-right:1px solid rgba(255,255,255,.9);border-bottom:1px solid rgba(255,255,255,.9)}@keyframes kdtsSay{from{transform:translateX(-50%) translateY(0)}to{transform:translateX(-50%) translateY(-1.2cqw)}}@media(prefers-reduced-motion:reduce){.kdts-say{animation:none}}' +
      '.kdts-hint{position:absolute;left:50%;width:7cqw;height:7cqw;margin-left:-3.5cqw;display:grid;place-items:center;border-radius:50%;pointer-events:auto;cursor:pointer;color:#9ff0ff;background:radial-gradient(circle,rgba(80,220,255,.22),rgba(120,90,255,.12));border:1px solid rgba(150,240,255,.7);box-shadow:0 0 10px rgba(80,220,255,.6);animation:kdtsHint 2.6s ease-in-out infinite alternate}.kdts-hint svg{width:62%;height:62%}@keyframes kdtsHint{from{opacity:.45;transform:translateY(0) scale(.94)}to{opacity:.95;transform:translateY(-1cqw) scale(1.06)}}' +
      '.kdts-holo{position:absolute;z-index:6;left:50%;width:min(80cqw,330px);transform:translateX(-50%);bottom:calc(var(--mb,12cqw) + 32cqw);padding:3cqw 4cqw 3.4cqw;border-radius:14px;color:#eafcff;font:600 clamp(11px,3.5cqw,14px)/1.35 "Be Vietnam Pro",system-ui,sans-serif;background:repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px),linear-gradient(160deg,rgba(40,200,255,.26),rgba(140,90,255,.3)),linear-gradient(rgba(5,12,34,.55),rgba(5,12,34,.55));border:1px solid rgba(150,240,255,.75);box-shadow:0 0 18px rgba(80,220,255,.5),inset 0 0 22px rgba(120,230,255,.18);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);cursor:pointer;animation:kdtsHolo .28s ease-out,kdtsFlick 3.4s steps(1) infinite}' +
      '.kdts-holo .hh{font-weight:800;color:#9ff0ff;letter-spacing:.02em;margin-bottom:1.4cqw;text-shadow:0 0 8px rgba(80,220,255,.9)}.kdts-holo .hr{display:flex;justify-content:space-between;align-items:baseline;gap:3cqw;margin-top:1cqw}.kdts-holo .hr span{color:#b9dff0;font-weight:500}.kdts-holo .hr b{font-weight:800;text-align:right}.kdts-holo .hr b.ai{color:#ffe08a;text-shadow:0 0 8px rgba(255,214,120,.7)}.kdts-holo .hs{color:#b9dff0;font-weight:500;font-size:.88em;margin-top:-.2cqw;text-align:right}.kdts-holo .hn{color:#cfe9f5;font-weight:500;text-wrap:balance}' +
      '.kdts-holo.own{max-height:78cqw;overflow-y:auto;cursor:default}.kdts-holo.own .hh{cursor:pointer}.kdts-holo .shr{align-items:center;min-height:44px;cursor:pointer}.kdts-holo .shr.lk{opacity:.55;cursor:default}.kdts-holo .shr b{flex:1;min-width:0;overflow-wrap:anywhere}.kdts-holo .shr u{color:#9ff0ff}.kdts-holo .tg{flex:none;width:44px;height:26px;border-radius:13px;border:1px solid rgba(150,240,255,.6);background:rgba(5,12,34,.6);padding:0;position:relative}.kdts-holo .tg i{position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#b9dff0;transition:transform .18s}.kdts-holo .tg.on{background:rgba(60,220,170,.55)}.kdts-holo .tg.on i{transform:translateX(18px);background:#fff}.kdts-holo a.fb{color:#9ff0ff;text-decoration:underline;cursor:pointer}' +
      '.kdts-ask{position:fixed;inset:0;z-index:2147483000;background:rgba(5,4,20,.72);display:grid;place-items:center;padding:20px;font-family:"Be Vietnam Pro",system-ui,sans-serif}.kdts-ask .bx{width:100%;max-width:340px;background:#1a1450;color:#fff;border:1px solid rgba(150,240,255,.5);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px}.kdts-ask b{font-weight:800;font-size:16px}.kdts-ask p{margin:0;font-size:13px;line-height:1.45;color:#d7d0ff;text-wrap:pretty}.kdts-ask .er{color:#ffb4b4}.kdts-ask input{height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;padding:0 12px;font:600 15px inherit}.kdts-ask .bt{display:flex;gap:10px;margin-top:4px}.kdts-ask button{flex:1;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;font:800 15px inherit}.kdts-ask .ok{background:#2fb68a;border-color:#2fb68a}' +
      '.kdts-holo .hlk{margin:1.6cqw 0 1cqw;padding:2.4cqw 3cqw;border-radius:12px;background:rgba(255,217,107,.1);border:1px solid rgba(255,217,107,.45)}.kdts-holo .lkt{display:flex;align-items:center;gap:6px;color:#ffd96b;font-weight:800}.kdts-holo .pg{height:8px;border-radius:5px;background:rgba(255,255,255,.14);overflow:hidden;margin:1.6cqw 0}.kdts-holo .pg i{display:block;height:100%;background:linear-gradient(90deg,#34d399,#9ff0ff)}' +
      '.kdts-holo .okc{color:#34d399}.kdts-holo .wt{color:#9ff0ff}.kdts-holo .lkd{display:inline-flex;align-items:center;gap:5px;color:#ffd96b;font-weight:700}.kdts-holo .chg[disabled]{opacity:.6;cursor:default}' +
      '.kdts-ask .fbr{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px;font-weight:600}.kdts-ask .fbr span{min-width:0;overflow-wrap:anywhere}.kdts-ask .fbr .no{flex:none;min-height:36px;padding:0 14px}' +
      '.kdts-holo .hb{position:absolute;left:50%;bottom:-3.4cqw;width:7cqw;height:3.4cqw;margin-left:-3.5cqw;clip-path:polygon(0 0,100% 0,50% 100%);background:linear-gradient(180deg,rgba(150,240,255,.75),rgba(150,240,255,0))}' +
      '@keyframes kdtsHolo{from{opacity:0;transform:translateX(-50%) scaleY(.2)}to{opacity:1;transform:translateX(-50%) scaleY(1)}}@keyframes kdtsFlick{0%,92%,100%{opacity:1}93%{opacity:.82}95%{opacity:1}97%{opacity:.9}}' +
      '.kdts-ow{position:absolute;right:0}.kdf{position:absolute;left:50%;top:50%;width:0;height:0;transform:rotate(var(--tl))}' +
      '.kdf-x,.kdf-y{position:absolute;left:0;top:0;width:0;height:0;animation-duration:calc(var(--P)/2);animation-timing-function:cubic-bezier(.37,0,.63,1);animation-iteration-count:infinite;animation-direction:alternate}' +
      '.kdf-x{animation-name:kdfX;animation-delay:var(--dx)}.kdf-y{animation-name:kdfY;animation-delay:var(--dy)}' +
      '.kdf-i{position:absolute;display:block;left:0;top:0;width:var(--w);transform:translate(-50%,-50%) rotate(calc(var(--tl)*-1));filter:drop-shadow(0 0 5px var(--g))}.kdf-i svg,.kdf-i img{width:100%;height:auto;display:block}' +
      '.kdf-f{animation:kdfF var(--P) linear infinite;animation-delay:var(--dx)}.kdf-b{animation:kdfB var(--P) linear infinite;animation-delay:var(--dx)}' +
      '@keyframes kdfX{from{transform:translateX(calc(var(--a)*-1))}to{transform:translateX(var(--a))}}@keyframes kdfY{from{transform:translateY(calc(var(--b)*-1)) scale(.82)}to{transform:translateY(var(--b)) scale(1.18)}}' +
      '@keyframes kdfF{0%,49.9%{opacity:1}50%,100%{opacity:0}}@keyframes kdfB{0%,49.9%{opacity:0}50%,100%{opacity:1}}' +
      '@media(prefers-reduced-motion:reduce){.kdf-x{transform:translateX(var(--a))!important}.kdf-b{display:none}}' +
      '.kdts-fr.im{inset:auto 0 0 0;top:calc(var(--fk,0%)*-1);background:var(--fi) center/100% 100% no-repeat;filter:drop-shadow(0 0 5px rgba(0,0,0,.45))}.kdts-fr.im::before,.kdts-fr.im::after{display:none!important}.kdts-fr.im .kdts-nt,.kdts-fr.im .kdts-sd{display:none!important}' +
      '.kdts-desk.im{left:0;right:0;bottom:0;height:var(--dh);border:0;border-radius:0;background:var(--di) center top/100% 100% no-repeat;box-shadow:none;filter:drop-shadow(0 -5px 9px rgba(0,0,0,.45))}.kdts-desk.im::before,.kdts-desk.im::after{display:none}' +
      '.kdts-fr[data-f=buonglai]{--ring:linear-gradient(135deg,#6a7294,#272c42 50%,#6a7294);filter:drop-shadow(0 0 4px rgba(127,232,255,.45))}' +
      '.kdts-fr[data-f=buonglai]::after{content:"";position:absolute;inset:12px;background:linear-gradient(#7fe8ff,#7fe8ff) 0 0/22px 2px no-repeat,linear-gradient(#7fe8ff,#7fe8ff) 0 0/2px 22px no-repeat,linear-gradient(#7fe8ff,#7fe8ff) 100% 0/22px 2px no-repeat,linear-gradient(#7fe8ff,#7fe8ff) 100% 0/2px 22px no-repeat,linear-gradient(#7fe8ff,#7fe8ff) 0 100%/22px 2px no-repeat,linear-gradient(#7fe8ff,#7fe8ff) 0 100%/2px 22px no-repeat,linear-gradient(#7fe8ff,#7fe8ff) 100% 100%/22px 2px no-repeat,linear-gradient(#7fe8ff,#7fe8ff) 100% 100%/2px 22px no-repeat;opacity:.8}' +
      '.kdts-fr[data-f=neon]{--w:3px;--ring:linear-gradient(90deg,#ff4fd8,#5be0ff,#ff4fd8);filter:drop-shadow(0 0 5px #ff4fd8) drop-shadow(0 0 12px rgba(91,224,255,.7))}' +
      '.kdts-fr[data-f=vay]{--w:9px;--ring:repeating-radial-gradient(circle at 9px 9px,#35d98a 0 5px,#0e7a4a 5px 9px);filter:drop-shadow(0 0 7px rgba(255,210,80,.85))}' +
      '.kdts-fr[data-f=phale]{--ring:linear-gradient(135deg,#f0fcff,#8fd8ff 35%,#f0fcff 55%,#6fb4ff);filter:drop-shadow(0 0 8px rgba(111,180,255,.9))}' +
      /* nền trôi chậm + sương di chuyển */
      '.kdts-bg{animation:kdbDrift 38s ease-in-out infinite alternate;will-change:transform}' +
      '@keyframes kdbDrift{from{transform:scale(1.04) translate(-1.4%,-1%)}to{transform:scale(1.13) translate(1.4%,1.2%)}}' +
      '.kdts-bfx::before,.kdts-bfx::after{content:"";position:absolute;width:120cqw;height:120cqw;border-radius:50%;pointer-events:none;background:radial-gradient(circle,var(--hz,rgba(255,255,255,.14)) 0,transparent 62%);opacity:.5;will-change:transform}' +
      '.kdts-bfx::before{left:-45cqw;top:8%;animation:kdbHz1 26s ease-in-out infinite alternate}.kdts-bfx::after{right:-50cqw;top:38%;animation:kdbHz2 33s ease-in-out infinite alternate}' +
      '@keyframes kdbHz1{from{transform:translate(0,0)}to{transform:translate(48cqw,26cqw)}}@keyframes kdbHz2{from{transform:translate(0,0)}to{transform:translate(-46cqw,-30cqw)}}' +
      '@media (prefers-reduced-motion:reduce){.kdts-bg,.kdts-bfx::before,.kdts-bfx::after{animation:none}}' +
      /* hiệu ứng riêng của nền */
      '.kdts-bfx{position:absolute;inset:0;overflow:hidden;pointer-events:none}' +
      '.kdts-bfx i{position:absolute;display:block;left:var(--x);top:var(--y);animation-duration:var(--t);animation-delay:var(--dl);animation-iteration-count:infinite;animation-timing-function:linear;will-change:transform,opacity}' +
      '.kdts-bfx .b-tw{width:var(--s);height:var(--s);border-radius:50%;background:var(--c);box-shadow:0 0 calc(var(--s)*2.4) var(--c);animation-name:kdbTw;animation-timing-function:ease-in-out}' +
      '.kdts-bfx .b-rise{width:var(--s);height:var(--s);border-radius:50%;background:var(--c);box-shadow:0 0 calc(var(--s)*2.6) var(--c);animation-name:kdbRise;opacity:0}' +
      '.kdts-bfx .b-bub{width:var(--s);height:var(--s);border-radius:50%;border:max(1px,.25cqw) solid var(--c);background:radial-gradient(circle at 30% 28%,rgba(255,255,255,.8) 0 13%,rgba(255,255,255,.14) 40%,transparent 68%);animation-name:kdbRise;opacity:0}' +
      '.kdts-bfx .b-fly{width:var(--s);height:var(--s);border-radius:50%;background:var(--c);box-shadow:0 0 calc(var(--s)*3.5) var(--c),0 0 calc(var(--s)*8) var(--c);animation-name:kdbFly;animation-timing-function:ease-in-out;opacity:0}' +
      '.kdts-bfx .b-stk{width:var(--s);height:.5cqw;border-radius:1cqw;background:linear-gradient(90deg,#fff,var(--c) 28%,transparent);box-shadow:0 0 1.6cqw var(--c);animation-name:kdbStk;opacity:0}' +
      '.kdts-bfx .b-rain{width:.3cqw;height:var(--s);background:linear-gradient(transparent,var(--c));animation-name:kdbRain;opacity:0}' +
      '.kdts-bfx .b-au{left:-25cqw;width:150cqw;height:36cqw;background:radial-gradient(closest-side,var(--c),transparent);animation-name:kdbAu;animation-timing-function:ease-in-out;opacity:0}' +
      '.kdts-bfx .b-gl{width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle,transparent 0 34%,var(--c) 47%,transparent 70%);animation-name:kdbGl;animation-timing-function:ease-in-out}' +
      '.kdts-bfx .b-fire{width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle,transparent 0 47%,rgba(255,205,90,.85) 51.5%,rgba(255,110,30,.6) 57%,rgba(255,50,20,.28) 65%,transparent 77%);animation-name:kdbFire;animation-timing-function:ease-in-out}' +
      '@keyframes kdbFire{0%,100%{opacity:.7;transform:translate(-50%,-50%) scale(.97)}20%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}35%{opacity:.72;transform:translate(-50%,-50%) scale(1)}55%{opacity:1;transform:translate(-50%,-50%) scale(1.07)}75%{opacity:.8;transform:translate(-50%,-50%) scale(.99)}}' +
      '@keyframes kdbTw{0%,100%{opacity:.08;transform:scale(.6)}50%{opacity:1;transform:scale(1.2)}}' +
      '@keyframes kdbRise{0%{opacity:0;transform:translate(0,0) scale(.8)}12%{opacity:.85}50%{transform:translate(var(--dx),calc(var(--dist)*-.5))}88%{opacity:.7}100%{opacity:0;transform:translate(0,calc(var(--dist)*-1)) scale(1)}}' +
      '@keyframes kdbFly{0%{opacity:0;transform:translate(0,0)}15%{opacity:1}35%{transform:translate(var(--dx),-3cqw)}60%{opacity:.35;transform:translate(calc(var(--dx)*-.6),4cqw)}82%{opacity:1;transform:translate(calc(var(--dx)*.5),-2cqw)}100%{opacity:0;transform:translate(0,0)}}' +
      '@keyframes kdbStk{0%{opacity:0;transform:translate(0,0) rotate(-35deg)}3%{opacity:1}22%{opacity:0;transform:translate(-55cqw,38cqw) rotate(-35deg)}100%{opacity:0;transform:translate(-55cqw,38cqw) rotate(-35deg)}}' +
      '@keyframes kdbRain{0%{opacity:0;transform:translate(0,-6cqw) rotate(12deg)}10%{opacity:.75}100%{opacity:.15;transform:translate(-38cqw,185cqw) rotate(12deg)}}' +
      '@keyframes kdbAu{0%,100%{opacity:.12;transform:translateX(-7cqw) scaleY(.85)}50%{opacity:.5;transform:translateX(7cqw) scaleY(1.2)}}' +
      '@keyframes kdbGl{0%,100%{opacity:.45;transform:translate(-50%,-50%) scale(.92)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}}' +
      '@media (prefers-reduced-motion:reduce){.kdts-bfx i{animation:none;opacity:.5}}' +
      /* hạt bay */
      '.kdts-fx{position:absolute;inset:0;overflow:hidden}.kdts-fx::before,.kdts-fx::after{content:"";position:absolute;inset:0}' +
      '@keyframes kdtsFx{to{background-position:0 var(--dy)}}@keyframes kdtsFx2{to{background-position:var(--dx) var(--dy)}}' +
      '.kdts-fx[data-x=bui]::before{background:radial-gradient(2px 2px at 20% 30%,#ffe9a0 50%,transparent 52%),radial-gradient(2px 2px at 70% 70%,#ffd36b 50%,transparent 52%),radial-gradient(1.5px 1.5px at 45% 50%,#fff3c0 50%,transparent 52%);background-size:120px 120px;--dy:-120px;animation:kdtsFx 12s linear infinite}' +
      '.kdts-fx[data-x=bui]::after{background:radial-gradient(2.5px 2.5px at 30% 60%,#ffe9a0 50%,transparent 52%),radial-gradient(1.5px 1.5px at 80% 25%,#ffd36b 50%,transparent 52%);background-size:170px 170px;--dy:-170px;animation:kdtsFx 19s linear infinite}' +
      '.kdts-fx[data-x=tuyet]::before{background:radial-gradient(3px 3px at 20% 30%,#fff 50%,transparent 52%),radial-gradient(2px 2px at 70% 70%,#fff 50%,transparent 52%),radial-gradient(2.5px 2.5px at 45% 50%,#e8f4ff 50%,transparent 52%);background-size:130px 130px;--dy:130px;animation:kdtsFx 10s linear infinite}' +
      '.kdts-fx[data-x=tuyet]::after{background:radial-gradient(2px 2px at 35% 20%,#fff 50%,transparent 52%),radial-gradient(3px 3px at 85% 55%,#e8f4ff 50%,transparent 52%);background-size:190px 190px;--dy:190px;--dx:-30px;animation:kdtsFx2 15s linear infinite}' +
      '.kdts-fx[data-x=matrix]::before,.kdts-fx[data-x=matrix]::after{background:repeating-linear-gradient(90deg,transparent 0 21px,rgba(0,255,120,.7) 21px 23px);-webkit-mask:repeating-linear-gradient(180deg,#000 0 12px,transparent 12px 40px);mask:repeating-linear-gradient(180deg,#000 0 12px,transparent 12px 40px);-webkit-mask-size:100% 40px;mask-size:100% 40px;animation:kdtsMx 2.2s linear infinite}' +
      '.kdts-fx[data-x=matrix]::after{background:repeating-linear-gradient(90deg,transparent 0 33px,rgba(120,255,190,.5) 33px 35px);-webkit-mask-size:100% 56px;mask-size:100% 56px;animation-duration:3.4s}' +
      '@keyframes kdtsMx{to{-webkit-mask-position:0 40px;mask-position:0 40px}}' +
      '.kdts-fx[data-x=set]::before{background:radial-gradient(80% 60% at 50% 0%,rgba(190,220,255,.75),transparent 62%);opacity:0;animation:kdtsFl 6s infinite}' +
      '.kdts-fx[data-x=set]::after{background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M62 0L46 30l12 4L40 64l12 3L36 100" fill="none" stroke="#e8f4ff" stroke-width="1.6" stroke-linejoin="round"/></svg>') + '") center/60% 100% no-repeat;opacity:0;animation:kdtsFl 6s infinite;filter:drop-shadow(0 0 4px #9ac8ff)}' +
      '@keyframes kdtsFl{0%,91%,100%{opacity:0}92%{opacity:1}93%{opacity:.15}94%{opacity:.9}96%{opacity:0}}' +
      '@media(prefers-reduced-motion:reduce){.kdts-card *,.kdts-card *::before,.kdts-card *::after{animation:none!important}}' +
      /* màn Trạm của mình */
      '#kdts{position:fixed;inset:0;z-index:100500;display:none;flex-direction:column;color:#fff;font-family:"Be Vietnam Pro",system-ui,sans-serif;background:radial-gradient(120% 60% at 50% 0%,#3a2a7c 0,#1a1040 55%,#0c0724 100%);padding-top:env(safe-area-inset-top)}#kdts.on{display:flex}' +
      '#kdts .top{flex:none;display:flex;align-items:center;gap:10px;padding:12px 14px 0}#kdts .x{height:42px;padding:0 18px;border-radius:999px;border:1.5px solid rgba(160,130,255,.6);background:rgba(58,46,108,.55);color:#fff;font:800 14px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '#kdts .bal{min-width:74px;height:42px;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 12px;border-radius:999px;background:rgba(255,255,255,.1);font:800 14px/1 "Be Vietnam Pro",system-ui,sans-serif}' +
      '.kdg-dk{position:absolute;aspect-ratio:1;display:block;pointer-events:auto;-webkit-tap-highlight-color:transparent}.kdg-dk img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;filter:drop-shadow(0 6px 6px rgba(0,0,0,.5))}.kdg-dk.own{cursor:pointer}.kdts-p.own{pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '.kdg-plus{position:absolute;aspect-ratio:1;display:grid;place-items:center;padding:0;border:0;background:none;pointer-events:auto;cursor:pointer;color:#ffe08a;-webkit-tap-highlight-color:transparent}.kdg-plus i{width:62%;height:62%;border-radius:50%;border:2.5px dashed rgba(255,226,140,.95);display:grid;place-items:center;background:rgba(255,226,140,.12);box-shadow:0 0 14px rgba(255,210,90,.55);animation:kdgPls 2.4s ease-in-out infinite}.kdg-plus svg{width:55%;height:55%}.kdg-plus.sm i{width:70%;height:70%}.kdg-plus:not(.sm) i{width:52%;height:52%}@keyframes kdgPls{50%{box-shadow:0 0 22px rgba(255,210,90,.9);transform:scale(1.06)}}@media (prefers-reduced-motion:reduce){.kdg-plus i{animation:none}}' +
      '#kdts .kdts-gb{position:absolute;right:12px;top:12px;z-index:6;height:38px;padding:0 16px;border-radius:19px;border:1.5px solid rgba(255,211,90,.85);background:rgba(20,10,50,.82);color:#ffd35a;font:800 14px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}#kdts .kdts-gb i{position:absolute;right:-6px;top:-7px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#ff4d6d;color:#fff;font:800 11.5px/20px "Be Vietnam Pro",system-ui,sans-serif;text-align:center;font-style:normal}#kdts .kdts-gb i[hidden]{display:none}' +
      '#kdts .wrap{position:relative;flex:1;min-height:0;margin:12px 14px calc(14px + env(safe-area-inset-bottom))}#kdts .kdts-card{position:absolute;inset:0}' +
      '#kdts .shopb{flex:1;min-width:0;max-width:190px;margin:0 auto;height:42px;padding:0 16px;border-radius:999px;border:1.5px solid rgba(255,211,90,.85);background:rgba(20,10,50,.82);color:#ffd35a;font:800 15px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
      '#kdts .strip{position:absolute;left:8px;right:8px;bottom:8px;z-index:7;height:128px;display:none;gap:8px;padding:8px;border-radius:18px;background:rgba(8,4,28,.9);border:1px solid rgba(255,255,255,.16);box-shadow:0 -4px 18px rgba(0,0,0,.4)}#kdts .strip.on{display:flex}' +
      '#kdts .cat{flex:none;width:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:6px 4px;border-radius:14px;border:1.5px solid rgba(255,211,90,.85);background:linear-gradient(180deg,rgba(70,50,140,.9),rgba(34,22,84,.95));color:#ffd35a;cursor:pointer;font:800 13px/1.15 "Be Vietnam Pro",system-ui,sans-serif;text-align:center;text-wrap:balance}#kdts .cat small{font:600 10px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc4ff}#kdts .cat svg{width:22px;height:22px}' +
      '#kdts .col{flex:1;min-width:0;display:flex;flex-direction:row;align-items:stretch;gap:8px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none}#kdts .col::-webkit-scrollbar{display:none}' +
      '#kdts .it{flex:none;width:74px;position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px 2px;border-radius:12px;border:1.5px solid transparent;background:rgba(255,255,255,.07);color:#fff;cursor:pointer;font:700 10px/1.15 "Be Vietnam Pro",system-ui,sans-serif}' +
      '#kdts .it span:not(.pr){display:block;max-width:100%;text-align:center;text-wrap:balance;overflow:hidden;max-height:2.3em}#kdts .it.sel{border-color:#ffd45e;box-shadow:0 0 10px rgba(255,200,80,.5)}#kdts .it.eq::after{content:"";position:absolute;right:4px;top:4px;width:9px;height:9px;border-radius:50%;background:#58e28a;box-shadow:0 0 6px #58e28a}' +
      '#kdts .sw{display:grid;place-items:center;width:100%;aspect-ratio:1;border-radius:9px;overflow:hidden;border:1px solid rgba(255,255,255,.2);box-sizing:border-box}#kdts .sw svg{width:76%;height:76%}#kdts .sw.no{background:rgba(255,255,255,.06);border-style:dashed}' +
      '#kdts .pr{display:flex;align-items:center;gap:2px;font:800 10.5px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#ffd45e}#kdts .pr.ow{color:#9ff0bb}' +
      '#kdts .bar{position:absolute;left:8px;right:8px;bottom:144px;z-index:8;display:none;align-items:center;gap:12px;padding:8px 10px;background:rgba(8,4,28,.94);border:1px solid rgba(255,214,120,.45);border-radius:16px}#kdts .bar.on{display:flex}' +
      '#kdts .bar .nm{flex:1;min-width:0;font:800 14px/1.25 "Be Vietnam Pro",system-ui,sans-serif;text-wrap:balance}#kdts .bar .nm small{display:block;margin-top:2px;font:600 11.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc4ff}' +
      '#kdts .go{flex:none;min-width:120px;height:44px;border:0;border-radius:22px;padding:0 18px;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;font:800 15px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#2a1600;background:linear-gradient(90deg,#ff9a00,#ffd000)}' +
      '#kdts .tt{position:absolute;left:50%;bottom:210px;transform:translateX(-50%);z-index:8;max-width:80%;padding:9px 16px;border-radius:999px;background:rgba(20,10,50,.94);border:1px solid rgba(255,214,120,.5);font:700 13px/1.3 "Be Vietnam Pro",system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .25s;text-align:center}#kdts .tt.on{opacity:1}' +
      /* ===== Trạm pastel (nền sáng, nút kính/vàng, bệ + ô trống mới) ===== */
      '.kdts-card{background:#9a94d8;border-color:rgba(255,255,255,.55)}.kdts-card .kdts-cp{display:none}' +
      '.kdts-halo{position:absolute;left:50%;width:38cqw;margin-left:-19cqw;aspect-ratio:1;background:url(assets/tram_ui/shop_bong_bao_ve.webp) center/contain no-repeat;pointer-events:none;animation:kdtsBob 4.8s ease-in-out infinite alternate}' +
      '.kdts-mc::before{background:rgba(96,70,150,.32)}' +
      '.kdts-desk.im{filter:drop-shadow(0 -2px 8px rgba(110,80,170,.35))}' +
      '.kdts-fr[data-f=buonglai]{--w:5px;--ring:linear-gradient(135deg,rgba(255,255,255,.9),rgba(214,200,255,.5) 50%,rgba(255,255,255,.85));filter:drop-shadow(0 0 7px rgba(190,170,255,.6))}' +
      '.kdts-fr[data-f=buonglai]::after{background:linear-gradient(#fff4c9,#fff4c9) 0 0/22px 2px no-repeat,linear-gradient(#fff4c9,#fff4c9) 0 0/2px 22px no-repeat,linear-gradient(#fff4c9,#fff4c9) 100% 0/22px 2px no-repeat,linear-gradient(#fff4c9,#fff4c9) 100% 0/2px 22px no-repeat,linear-gradient(#fff4c9,#fff4c9) 0 100%/22px 2px no-repeat,linear-gradient(#fff4c9,#fff4c9) 0 100%/2px 22px no-repeat,linear-gradient(#fff4c9,#fff4c9) 100% 100%/22px 2px no-repeat,linear-gradient(#fff4c9,#fff4c9) 100% 100%/2px 22px no-repeat;opacity:.9}' +
      '.kdg-dk::before,.kdts-p::before{content:"";position:absolute;left:19%;right:19%;bottom:0;top:auto;height:auto;aspect-ratio:480/207;border-radius:0;filter:none;background:url(assets/tram_ui/shop_chan_de.webp) center bottom/100% 100% no-repeat;z-index:0;pointer-events:none}' +
      '.kdts-p::before{left:17%;right:17%}.kdg-dk img{position:relative;z-index:1;transform:translateY(-17%)}.kdts-p>*{position:relative;z-index:1;transform:translateY(-1.1cqw)}' +
      '.kdg-plus{place-items:end center}.kdg-plus i{position:relative;width:80%!important;height:80%!important;border:0;border-radius:0;background:url(assets/tram_ui/shop_o_trong.webp) center bottom/contain no-repeat;box-shadow:none;animation:none!important;filter:drop-shadow(0 4px 5px rgba(96,70,150,.35))}' +
      '.kdg-plus svg{position:absolute;left:50%;top:39%;width:30%!important;height:30%!important;transform:translate(-50%,-50%);color:#e0a63a;filter:drop-shadow(0 0 4px rgba(255,255,255,.9))}' +
      '.kdg-plus.sm i{width:88%!important;height:88%!important}.kdts-gw{opacity:.3;filter:grayscale(1) brightness(2.4) sepia(1) saturate(1.4)}' +
      '@keyframes kdgPls{50%{filter:brightness(1.12) drop-shadow(0 4px 9px rgba(255,214,120,.8));transform:scale(1.04)}}' +
      '#kdts{background:linear-gradient(180deg,#8e89d6,#a79be0 62%,#c8a8e6)}' +
      '#kdts .x,#kdts .shopb,#kdts .bal,#kdts .kdts-gb{position:relative;isolation:isolate;border:0;box-shadow:none}' +
      '#kdts .x::before,#kdts .bal::before{content:"";position:absolute;inset:0;z-index:-1;box-sizing:border-box;pointer-events:none;border:19px solid transparent;border-image:url(assets/tram_ui/shop_nut_kinh.webp) 68 fill/19px stretch}' +
      '#kdts .shopb::before,#kdts .kdts-gb::before{content:"";position:absolute;inset:0;z-index:-1;box-sizing:border-box;pointer-events:none;border:19px solid transparent;border-image:url(assets/tram_ui/shop_nut_vang.webp) 72 fill/19px stretch}' +
      '#kdts .kdts-gb{position:absolute;padding:0 18px 0 42px;color:#6b3f08;text-shadow:0 1px 0 rgba(255,255,255,.6);background:none}#kdts .kdts-gb::before{border-width:16px;border-image-width:16px}#kdts .kdts-gb::after{content:"";position:absolute;left:12px;top:50%;width:24px;height:24px;margin-top:-12px;background:url(assets/tram_ui/shop_icon_qua.webp) center/contain no-repeat;pointer-events:none}' +
      '#kdts .x{color:#4d3f94;text-shadow:0 1px 0 rgba(255,255,255,.7);background:none}#kdts .bal{color:#4d3f94;background:none;text-shadow:0 1px 0 rgba(255,255,255,.7)}' +
      '#kdts .shopb{color:#6b3f08;text-shadow:0 1px 0 rgba(255,255,255,.6);background:none;height:44px}#kdts .shopb::before{border-width:20px;border-image-width:20px}' +
      '#kdts .strip{background:rgba(124,110,200,.78);border:1px solid rgba(255,255,255,.55);box-shadow:0 -4px 18px rgba(96,70,150,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +
      '#kdts .cat{border:0;background:linear-gradient(180deg,#ffe3a0,#f2ae42);color:#5a3508}#kdts .cat small{color:#80592a}' +
      '#kdts .it{background:rgba(255,255,255,.24)}#kdts .it.sel{border-color:#ffe08a;box-shadow:0 0 10px rgba(255,224,138,.7)}#kdts .pr{color:#fff3c4}' +
      '#kdts .bar{background:rgba(124,110,200,.92);border-color:rgba(255,255,255,.55)}#kdts .bar .nm small{color:#efe9ff}' +
      '#kdts .tt{background:rgba(110,92,190,.95);border-color:rgba(255,255,255,.55)}';
    document.head.appendChild(s);
  }

  function build() {
    if (root) return; css();
    root = document.createElement('div'); root.id = 'kdts'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Trạm của bạn');
    root.innerHTML = '<div class="top"><button type="button" class="x" id="kdts-x">Đóng</button><button type="button" class="shopb" id="kdts-sb" aria-expanded="false">Cửa hàng</button><span class="bal" id="kdts-bal"></span></div>' +
      '<div class="wrap"><div class="kdts-card" id="kdts-card"></div><button type="button" class="kdts-gb" id="kdts-gb">Quà<i id="kdts-gn" hidden></i></button><div class="strip" id="kdts-strip"><button type="button" class="cat" id="kdts-cat" aria-label="Đổi loại đồ"></button><div class="col" id="kdts-col" role="list" aria-label="Đồ trạm"></div></div>' +
      '<div class="bar" id="kdts-bar"><div class="nm" id="kdts-nm"></div><button type="button" class="go" id="kdts-go"></button></div><div class="tt" id="kdts-tt" role="status"></div></div>';
    document.body.appendChild(root);
    root.querySelector('#kdts-x').onclick = close;
    root.querySelector('#kdts-gb').onclick = function () { sfx('tap'); if (window.KDGifts) KDGifts.openInbox({ onChange: giftRefresh }); else toast('Quà tặng chưa sẵn sàng'); };
    root.querySelector('#kdts-sb').onclick = function () { shopOn = !shopOn; sel = ''; sfx('tap'); render(); };
    root.querySelector('#kdts-cat').onclick = function () { cat = (cat + 1) % CATS.length; sel = ''; sfx('tap'); render(false, true); };
    root.querySelector('#kdts-col').onclick = function (e) { var b = e.target.closest('.it'); if (b) pick(b.dataset.id); };
    root.querySelector('#kdts-go').onclick = function () { var it = find(sel); if (it) buy(it); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('on')) close(); });
  }
  function giftRefresh() {
    var card = document.getElementById('kdts-card'); if (!card || !window.KDGifts) return;
    KDGifts.refreshOwn(card, function (n) { var g = document.getElementById('kdts-gn'); if (!g) return; g.textContent = n > 9 ? '9+' : String(n); g.hidden = !n; }, function (list) { var a = JSON.stringify(GDOWN), b2 = JSON.stringify(list); GDOWN = list; if (a !== b2) render(true); });
  }
  function toast(t) { var el = document.getElementById('kdts-tt'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2200); }
  function eqOn(it, st) { st = st || mine(); if (SINGLE[it.k]) return st[it.k] === it.id; return (it.k === 'orb' ? st.orb : st.decor).indexOf(it.id) >= 0; }
  function setOn(it, on) {
    var st = mine();
    if (SINGLE[it.k]) st[it.k] = on ? it.id : '';
    else { var arr = it.k === 'orb' ? st.orb : st.decor; var i = arr.indexOf(it.id); if (on && i < 0) { if (it.k === 'orb' && arr.length >= MAXORB) arr.shift(); arr.push(it.id); } if (!on && i >= 0) arr.splice(i, 1); }
    save(st);
  }
  /* bộ đang xem: bộ đang dùng + món đang thử (chưa mua cũng xem được) */
  function previewSet() {
    var st = mine(), it = find(sel); if (!it || owns(it.id)) return st;
    if (SINGLE[it.k]) st[it.k] = it.id; else { var arr = it.k === 'orb' ? st.orb : st.decor; if (arr.indexOf(it.id) < 0) { if (it.k === 'orb' && arr.length >= MAXORB) arr.shift(); arr.push(it.id); } }
    return st;
  }
  function swatch(it) {
    if (it.css) return '<i class="sw" style="background:' + (BG_IMG[it.id] ? bgUrl(it.id) + ',' : '') + it.css + '"></i>';
    if (it.sw) return '<i class="sw" style="' + it.sw + '"></i>';
    return '<i class="sw" style="background:rgba(255,255,255,.06)">' + art(it.id, it.svg) + '</i>';
  }
  function pick(id) {
    var it = find(id); if (!it) return;
    if (owns(id)) { setOn(it, !eqOn(it)); sel = ''; sfx(eqOn(it) ? 'coin' : 'tap'); render(true); return; }   /* đã có: chạm là đổi ngay */
    sel = id; sfx('tap'); render(true);                                                                       /* chưa có: xem thử, rồi bấm Mua */
  }
  var CATS = [{ id: 'bg', name: 'Hình nền' }, { id: 'orb', name: 'Bay quanh' }, { id: 'fx', name: 'Hạt bay' }, { id: 'desk', name: 'Mặt bàn' }, { id: 'tab', name: 'Trên bàn' }], cat = 0;
  function catItems(c) {
    if (c.id === 'orb') return ITEMS.filter(function (x) { return x.k === 'orb' || (x.k === 'dec' && x.x != null); });
    if (c.id === 'tab') return ITEMS.filter(function (x) { return x.k === 'dec' && x.dx != null; });
    return ITEMS.filter(function (x) { return x.k === c.id; });
  }
  function render(keep, resetScroll) {
    var col = document.getElementById('kdts-col'), y = col.scrollLeft, st = mine(), h = '', c = CATS[cat];
    document.getElementById('kdts-strip').classList.toggle('on', shopOn); document.getElementById('kdts-sb').setAttribute('aria-expanded', String(shopOn));
    document.getElementById('kdts-sb').textContent = shopOn ? 'Đóng cửa hàng' : 'Cửa hàng';
    if (shopOn) {
      document.getElementById('kdts-cat').innerHTML = '<span>' + esc(c.name) + '</span><small>' + (cat + 1) + '/' + CATS.length + ' · chạm đổi loại</small><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
      if (SINGLE[c.id]) h += '<button type="button" class="it' + (!st[c.id] ? ' eq' : '') + '" data-id="none:' + c.id + '"><i class="sw no"></i><span class="pr ow">Mặc định</span></button>';
      catItems(c).forEach(function (it) {
        var ow = owns(it.id);
        h += '<button type="button" class="it' + (eqOn(it, st) ? ' eq' : '') + (it.id === sel ? ' sel' : '') + '" data-id="' + it.id + '" aria-label="' + esc(it.name) + '">' + swatch(it) + '<span>' + esc(it.name) + '</span><span class="pr' + (ow ? ' ow' : '') + '">' + (ow ? 'Đã có' : coinIco() + it.price) + '</span></button>';
      });
      if (c.id === 'tab') invList().forEach(function (x) {
        h += '<button type="button" class="it' + (invOn(x, st) ? ' eq' : '') + '" data-id="' + x.key + '" aria-label="' + esc(x.name) + '"><i class="sw" style="background:rgba(255,255,255,.06)">' + x.thumb + '</i><span>' + esc(x.name) + '</span><span class="pr ow">Đã có</span></button>';
      });
      col.innerHTML = h; col.scrollLeft = (keep && !resetScroll) ? y : 0;
    }
    paint(document.getElementById('kdts-card'), previewSet(), { train: trainNow(), own: 1 });
    document.getElementById('kdts-bal').innerHTML = '<span style="display:inline-flex;align-items:center;gap:5px">' + coinIco('1.2em') + '<span>' + gold() + '</span></span>';
    var bar = document.getElementById('kdts-bar'), it = find(sel), nm = document.getElementById('kdts-nm'), go = document.getElementById('kdts-go');
    bar.classList.toggle('on', !!(shopOn && it && !owns(it.id)));
    if (it && !owns(it.id)) { nm.innerHTML = esc(it.name) + '<small>Đang xem thử, chưa mua</small>'; go.innerHTML = 'Mua ' + coinIco('1.1em') + it.price; }
  }
  function invList() {
    var out = [], d = D(); if (!d) return out;
    var wd = !!(window.KD_SHOP && KD_SHOP.__wdr), mw = 'boo'; try { var ps = previewSet(); mw = worldOf((ps && ps.mc) || d.active_mascot); } catch (e) { mw = worldOf(d.active_mascot); }
    (window.KD_SHOP && KD_SHOP.items || []).forEach(function (it) { if (wd && it.oldDefault) return; if (it.only && it.only !== mw) return; if (it.slot === 'prop' && it.svg && invHave('p', it.id)) out.push({ key: 'p:' + it.id, kind: 'p', id: it.id, name: it.name, thumb: art(it.id, '<svg viewBox="0 0 48 48">' + it.svg + '</svg>') }); });
    return out;   /* khay "Trên bàn" chỉ có cốc và đồ đặt bàn; nhân vật chọn ở dấu cộng sau bàn */
  }
  /* nhân vật người chơi đang có, để chọn đứng sau bàn */
  function mcChoices() {
    var d = D(), out = [], seen = {}; if (!d) return out;
    (d.owned_mascots || []).concat(['pig', d.active_mascot || '']).forEach(function (m) {
      if (m === 'hero') m = 'pig';   /* bạn "Bạn" đã bỏ: thành Baby Boo */
      if (!m || seen[m] || !invHave('m', m)) return; seen[m] = 1; var th = ''; try { th = window.kdMascot ? kdMascot(m, 3) : ''; } catch (e) {}
      out.push({ id: m, name: (window.KD_MASCOTS && KD_MASCOTS[m] && (KD_MASCOTS[m].name || KD_MASCOTS[m].label)) || 'Nhân vật', thumb: th });
    });
    return out;
  }
  function openMcPicker() {
    if (!root) return; var old = root.querySelector('.kdts-pk'); if (old) old.remove();
    var st = mine(), list = mcChoices(), ov = document.createElement('div'); ov.className = 'kdts-pk'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Chọn nhân vật');
    var h = '<div class="bx"><div class="tt"><b>Chọn nhân vật</b><button type="button" class="x" aria-label="Đóng">✕</button></div><div class="gr">';
    list.forEach(function (x) { h += '<button type="button" class="c' + (st.mc === x.id ? ' on' : '') + '" data-m="' + esc(x.id) + '"><i>' + x.thumb + '</i><span>' + esc(x.name) + '</span></button>'; });
    if (!list.length) h += '<p class="em">Bạn chưa có nhân vật nào.</p>';
    h += '</div>' + (st.mc ? '<button type="button" class="rm">Bỏ nhân vật, về dấu cộng</button>' : '') + '</div>';
    ov.innerHTML = h; root.appendChild(ov); sfx('tap');
    ov.addEventListener('click', function (e) {
      var t = e.target, c = t.closest && t.closest('.c'), card = document.getElementById('kdts-card');
      if (t === ov || (t.closest && t.closest('.x'))) { ov.remove(); return; }
      if (t.closest && t.closest('.rm')) { var s0 = mine(); s0.mc = ''; save(s0); ov.remove(); sfx('tap'); var ho = card && card.querySelector(':scope>.kdts-holo'); if (ho) ho.remove(); render(true); return; }
      if (!c) return;
      var s1 = mine(); s1.mc = c.getAttribute('data-m'); save(s1); ov.remove(); sfx('tap'); render(true);
      setTimeout(function () { var cd = document.getElementById('kdts-card'); if (cd && !cd.querySelector(':scope>.kdts-holo')) holoToggle(cd); }, 120);   /* chọn xong: hiện luôn bảng thông tin chia sẻ */
    });
  }
  function invOn(x, st) { return x.kind === 'p' ? st.place.indexOf(x.id) >= 0 : st.mc === x.id; }
  function invToggle(key) {
    var kind = key.charAt(0), id = key.slice(2), st = mine();
    if (kind === 'p') { var i = st.place.indexOf(id); if (i >= 0) st.place.splice(i, 1); else { if (st.place.length >= 6) st.place.shift(); st.place.push(id); } }
    else st.mc = st.mc === id ? '' : id;
    save(st); sel = ''; sfx('tap'); render(true);
  }
  /* "Không" của nền/hạt/khung/bàn: bắt riêng vì không phải món */
  var _pick = pick; pick = function (id) {
    if (repKey) { var ok = repKey, isM = /^m:/.test(id), isNone = id.indexOf('none:') === 0, okNew = /^p:/.test(id) || (!isM && !isNone && find(id) && find(id).dx != null && owns(id)); repKey = '';
      if (id !== ok && okNew) { var st0 = mine(); if (/^p:/.test(ok)) { var i0 = st0.place.indexOf(ok.slice(2)); if (i0 >= 0) st0.place.splice(i0, 1); } else { var j0 = st0.decor.indexOf(ok); if (j0 >= 0) st0.decor.splice(j0, 1); } save(st0); } }
    if (/^[pm]:/.test(id)) { invToggle(id); return; } if (id.indexOf('none:') === 0) { var k = id.slice(5), st = mine(); st[k] = ''; save(st); sel = ''; sfx('tap'); render(true); return; } _pick(id); };

  /* mua: trừ Coin vàng trên máy cho nhanh, báo máy chủ; máy chủ không đồng ý thì hoàn lại */
  function buy(it) {
    var d = D(); if (!d) return;
    try { if (KD.isGuest && KD.isGuest()) { toast('Cần tài khoản để mua đồ'); sfx('tap'); return; } } catch (e) {}
    if (gold() < it.price) { toast('Chưa đủ Coin vàng, còn thiếu ' + (it.price - gold())); sfx('tap'); return; }
    d.coins = (d.coins || 0) - it.price; d.owned_items = d.owned_items || []; if (d.owned_items.indexOf(it.id) < 0) d.owned_items.push(it.id);
    try { KD.save(); } catch (e) {}
    setOn(it, true); sel = '';
    try { if (window.KDSync && KDSync.buyItem) KDSync.buyItem(it.id, function () {
      var dd = D(); if (!dd) return;
      dd.coins = (dd.coins || 0) + it.price;
      var k = (dd.owned_items || []).indexOf(it.id); if (k >= 0) dd.owned_items.splice(k, 1);
      try { KD.save(); } catch (e) {}
      setOn(it, false);
      if (root && root.classList.contains('on')) { toast('Chưa mua được, thử lại sau nhé'); render(true); }
    }); } catch (e) {}
    sfx('coin'); toast('Đã mua và dùng: ' + it.name); render(true);
  }

  function open() {
    build(); shopOn = false; sel = ''; repKey = ''; root.classList.add('on'); render(); sfx('tap');
    var card = document.getElementById('kdts-card'), win = winOf(card); if (win) win.innerHTML = '';
    try { if (window.KDRadar && KDRadar.mountStation) KDRadar.mountStation(win, null); } catch (e) {}
    giftRefresh();
    try { root.querySelector('#kdts-x').focus(); } catch (e) {}
  }
  function close() { if (!root) return; root.classList.remove('on'); var w = winOf(document.getElementById('kdts-card')); if (w) w.innerHTML = ''; }

  window.KDTramShop = { vnDays: vnDays, FB_NEED: FB_NEED, isMinor: isMinor, trainNow: trainNow, sharedNow: sharedNow, cardNow: cardNow, cleanFb: cleanFb, open: open, close: close, mine: mine, valid: valid, empty: empty, paint: paint, winOf: winOf, css: css, ITEMS: ITEMS };
})();
