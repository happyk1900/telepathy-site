// K-DRIVE TCG v1.2-PT — bộ luật. Không đụng tới giao diện, chạy được cả trong trình duyệt lẫn Node.
const CARDS = [
  // id, tên, tên ngắn, bậc, độ hiếm, hệ, hp, chiêu 1, sát thương 1, chiêu 2, sát thương 2, NL chiêu 2, cộng thêm, khóa, kháng, điểm KO, Tri Kỷ
  ['yeu','Thần Tình Yêu','Thần Tình Yêu','T2','Hiếm','P',120,'Đồng Điệu',30,'Khúc Cộng Hưởng',70,2,15,'D',20,1,1],
  ['neon','DJ Neon Thiên Hà','DJ Neon','T2','Hiếm','H',130,'Sóng Xung',40,'Dội Âm',75,2,15,'C',20,1,1],
  ['sang','Thiên Thần Ánh Sáng','Ánh Sáng','T3','Cực hiếm','A',140,'Ánh Chắn',35,'Phán Quyết',80,3,15,'',20,1,1],
  ['toi','Thiên Thần Bóng Tối','Bóng Tối','T3','Cực hiếm','W',130,'Ám Ảnh',35,'Nhật Thực',80,3,15,'D',20,1,1],
  ['phi','Phi Hành Gia Lượng Tử','Phi Hành Gia','Boss','Huyền thoại','P',180,'Xung Lượng Tử',50,'Hố Trọng Lực',110,3,20,'C',20,2,1],
  ['batuoc','Bá Tước Huyết Tộc','Bá Tước','Boss','Tối thượng','H',185,'Huyết Ấn',50,'Dạ Khúc Tận Thế',105,3,20,'D',30,2,1],
  ['boo','Baby Boo','Baby Boo','T1','Thường','H',105,'Bùng Nổ Hậu Đài',40,'Cuồng Xoay Ánh Đèn',65,2,15,'D',20,1,0],
  ['aether','Aether','Aether','T1','Thường','P',105,'Xung Kích Nhẹ',40,'Phản Chấn',65,2,15,'',20,1,0],
  ['chrono','Chrono Boo','Chrono Boo','T1','Thường','A',120,'Nhịp Cát Phản Chiếu',30,'Xoáy Lốc Đêm Trì Hoãn',70,2,15,'C',20,1,0],
  ['kairos','Kairos','Kairos','T1','Thường','W',115,'Đột Kích Điểm Mù',40,'Phóng Xung Đúng Khắc',65,2,15,'C',20,1,0],
  ['mecha','Mecha Cat','Mecha Cat','T1','Thường','H',100,'Quét Lõi Tốc Hành',35,'Kích Nổ Mỏ Hàn',65,2,15,'D',20,1,0],
  ['lumina','Lumina','Lumina','T1','Thường','P',110,'Khóa Quỹ Đạo Sáng',30,'Tia Quét Tinh Vân',70,2,15,'',20,1,0],
  ['kuro','Kuro','Kuro','T1','Thường','A',115,'Gõ Cót',30,'Lật Kèo',65,2,15,'D',20,1,0],
  ['cao','Cáo Lượng Tử','Cáo Lượng Tử','T1','Thường','P',105,'Phân Nhánh Đánh Lạc',35,'Sụp Đổ Cổng Lượng Tử',65,2,15,'D',20,1,0],
  ['tam','Tầm Long','Tầm Long','T1','Thường','W',120,'Ngọn Lửa Soi Chứng',35,'Hào Quang Khắc Ấn',65,2,15,'C',20,1,0],
  ['sutu','Sư Tử Hoa Sen','Sư Tử Sen','T2','Hiếm','H',120,'Gầm Tích Cót',35,'Bão Liên Hoa',75,3,15,'D',20,1,0],
  ['vuong','Long Vương','Long Vương','T2','Hiếm','W',140,'Triều Kích',30,'Thủy Triều Diệt',80,3,15,'C',20,1,0],
  ['ho','Thủ Hộ','Thủ Hộ','T3','Cực hiếm','A',125,'Chấn Khiên Phản Lực',30,'Pháo Đài Đập Nhịp',75,3,15,'',30,1,0],
  ['hac','Hắc Long Thần','Hắc Long Thần','Boss','Huyền thoại','H',170,'Hỏa Tím Vực Sâu',50,'Thiên Thạch Vô Ngã',110,3,20,'C',30,2,0],
  ['hk','Thần Long HK','Thần Long HK','Boss','Huyền thoại','A',155,'Long Uy',45,'Hoàng Kim Kiếp',90,3,20,'D',30,2,0],
  ['bach','Bạch Kim Long','Bạch Kim Long','Boss','Tối thượng','W',180,'Bạch Kim Trảm',50,'Vô Cực Long Tức',100,3,20,'C',30,2,0]
].map(a => { const [id,name,short,tier,rarity,el,hp,n1,d1,n2,d2,c2,plus,lock,res,ko,tk] = a;
  return {id,name,short,tier,rarity,el,hp,n1,d1,n2,d2,c2,plus,lock,res,ko,tk}; });
const C = Object.fromEntries(CARDS.map(c => [c.id, c]));
// 7 phe: mỗi nhân vật đúng một phe
const PHE = {co:['Cơ Giới',['kairos','mecha','lumina']], nhip:['Nhịp Sống',['boo','chrono','neon']], ho:['Hộ Vệ',['ho','tam']], tinh:['Tinh Không',['cao','aether','phi']],
  long:['Long Tộc',['hac','hk','bach','vuong']], dong:['Đông Phương',['sutu','kuro']], than:['Thần Thoại',['sang','toi','yeu','batuoc']]};
for (const k in PHE) PHE[k][1].forEach(i => { Object.defineProperty(C[i], 'phe', {value:k}); });
const EL = {H:'Hỏa', P:'Phong', A:'Địa', W:'Thủy'};
const BEAT = {H:'P', P:'A', A:'W', W:'H'};
const ARENAS = [null,
  ['Đồng Hồ Cát','Đổi Lá chủ không tốn NL.'],
  ['Nứt Giáp','Chiêu 2 làm giáp tụt 20.'],
  ['Khóa Nhịp','Chiêu 2 không gây Khóa Đổi.'],
  ['Tương Phản','Khắc hệ chỉ nhân 1,5.'],
  ['Phản Công','Boss dưới nửa HP đánh thêm 15.'],
  ['Bình Ổn','Cuối mỗi lượt xóa hết Áp lực.']];
const PRESS = 5; // pressure_penalty, chỉnh ở đây
// Lật kèo: lá vừa gục mà bị dẫn từ gap điểm trở lên thì lượt kế cả đội +atk sát thương, và đỡ def ở đòn trả của địch. 1 lần/trận.
const RALLY = {gap:2, atk:30, def:30};

// watch: chỉ ghi thống kê sau trận, KHÔNG đổi chỉ số. draft_ban_ready: chừa chỗ cho Cấm/Chọn ở bản người đấu người.
const FLAGS = {watch_balance:['batuoc'], draft_ban_ready:true,
  // Luật thử nghiệm PvE. Tắt cả ba thì game đúng y luật chuẩn v1.3.1.
  rally_charge_enabled:true, counter_finisher_enabled:true, team_merge_guard_enabled:false, final_stage_enabled:true, style_power_enabled:true, faction_trait_enabled:true,
  dev_unlock_4card:false}; // chỉ để thử nhanh: mở sẵn chế độ 4 lá
// Mốc mở chế độ 4 lá: cộng dồn mọi ván thắng Đấu thường 3 lá, giữ hay đổi đội đều tính
const UNLOCK4 = {wins:3, merge:1};
const TRY = {
  low:2, high:4,             // trần tầng Tích Tụ đầu trận và cuối trận
  late:6,                    // từ lượt này mở trần cao
  burst:10,                  // Bứt phá: sát thương mỗi tầng (tối đa high tầng)
  ult:{nl:6, per:10},        // Chiêu Cuối: đủ high tầng và nl năng lượng; mỗi NL dư sau khi trả Chiêu 2 cộng per; không ai đỡ thay được; xong thì về 0 NL, 0 tầng
  // Ngón riêng của 4 lối đánh. Đi trước mở từ lượt from, đi sau có ngay từ đầu
  nat:5, // Nội tại theo phe: phe đang thức thì mọi đòn của lá phe đó +5. Đấu với máy: chỉ người chơi có
  sty:{from:3,
    cong:{up:10, max:30},    // Lì đòn: không đổi lá mà đánh thì +up, mỗi lượt đánh liền sau +up nữa, tối đa max; không bị Áp lực
    thu:{df:30, cn:30, ch:1},// Thủ thế: nghỉ đánh 1 lượt, đỡ df tới hết lượt địch, thêm ch tầng, đòn lượt kế +cn; không thủ 2 lượt liền
    khoa:{hit:35},           // Dấu khóa: Chiêu 2 khóa trúng thì để lại dấu, đánh trúng lá có dấu +hit rồi hết dấu
    xoay:{heal:15}},         // Đảo lá: đổi sang lá khắc hệ địch không tốn NL, lá lùi về hồi heal máu
  breakCost:2,               // Phá thế: số tầng phải trả
  counter:20, lowHp:.2,      // Phản Công Dứt Điểm: sát thương thêm; mốc máu mục tiêu
  guard:{good:40, mid:25, bad:10}, guardWho:'last', guardMax:1, // Hợp Thể: đỡ khi khắc / không khắc / bị kẻ đánh khắc; số lần mỗi trận
  // Sân Khấu Tử Thần, mở khi 3–3. base: phe công cộng sẵn cho cân; hp: phần máu còn lại của tướng công cộng vào đòn; star: người gây sát thương nhiều nhất; live: người được gọi còn sống;
  // sh: khiên khi khắc hệ đòn / không khắc / bị khắc
  fin:{base:15, hp:.5, star:15, live:30, sh:{good:120, mid:60, bad:0}}
};

// Một bên: u = các lá trên sân; active = vị trí Lá chủ trong u; bench = các lá còn lại trong u; reserve = Dự Phòng ngoài sân.
// Cờ trên từng lá: nosw = đang Khóa Đổi, noc2 = đang Khóa Chiêu 2, imm = miễn Khóa Đổi (giữ riêng, bật khi nosw hết).
const Engine = {
  on: {ch:FLAGS.rally_charge_enabled, cf:FLAGS.counter_finisher_enabled, mg:FLAGS.team_merge_guard_enabled, fn:FLAGS.final_stage_enabled}, // bản lưu của người chơi có thể tắt
  bench(s) { return s.u.map((v, i) => i).filter(i => i !== s.active && s.u[i].hp > 0); },
  legalTeam(ids) { return ids.filter(i => C[i].tier === 'Boss').length < 2 && ids.filter(i => C[i].tk).length < 2; },
  randomTeam(n, rnd = Math.random) {
    for (;;) { const p = CARDS.map(c => c.id), t = [];
      while (t.length < n) t.push(p.splice(Math.floor(rnd() * p.length), 1)[0]);
      if (this.legalTeam(t)) return t; }
  },
  unit(id) { return {id, hp:C[id].hp, r:C[id].res, nosw:0, imm:0, noc2:0, used:0}; },
  // Đội thuộc lối nào: từ 3 lá Khóa Chiêu 2 là Khóa, đủ 4 hệ là Xoay lá, còn lại so sức đánh với sức chịu
  styKey(t) { const L = t.map(i => C[i]), av = k => L.reduce((a, c) => a + c[k], 0) / L.length; if (L.filter(c => c.lock === 'C').length >= 3) return 'khoa'; if (new Set(L.map(c => c.el)).size === 4) return 'xoay';
    return av('d1') / 76 + av('d2') / 156 - av('hp') / 181 - av('res') / 75 > -.024 ? 'cong' : 'thu'; },
  // Bên s đang dùng được ngón của lối k không
  power(G, s, k) { return s.sty === k && G.t >= (s === G.S[G.first] ? TRY.sty.from : 1); },
  // Lì đòn: cộng bao nhiêu nếu lá đang đứng sân đánh ngay
  lead(G, s) { return this.power(G, s, 'cong') ? Math.min(TRY.sty.cong.max, TRY.sty.cong.up * ((s.run || 0) + 1)) : 0; },
  // Kết lượt lúc này có thành Thủ thế không
  canHold(G) { const s = G.S[G.cur]; return this.power(G, s, 'thu') && !G.attacked && !G.hotted && !s.dl; },
  fit(G, i) { const s = G.S[G.cur], o = G.S[1 - G.cur]; return i !== undefined && BEAT[C[s.u[i].id].el] === C[o.u[o.active].id].el; },
  create(teams, first, k = 3, rnd = Math.random, sty = []) {
    const deck = [1,2,3,4,5,6];
    for (let i = 5; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    const G = {k, fx:{...this.on}, t:1, cur:first, first, field:0, deck, over:null, promote:null,
      S: teams.map(t => ({u:t.slice(0, k).map(this.unit), reserve:t.slice(k).map(this.unit), active:0, stay:0, press:0, kills:0, pts:0, hot:0}))};
    if (G.fx.st) G.S.forEach((s, p) => { s.sty = sty[p] || this.styKey(teams[p]); });
    this.begin(G); return G;
  },
  energy(G, side, t) { return Math.min(6, t + (t === 1 && side !== G.first ? 1 : 0)); },
  begin(G) {
    const flipped = G.cur === G.first && G.t >= 4 && (G.t - 1) % 3 === 0;
    if (flipped) G.field = G.deck[((G.t - 4) / 3) % 6];
    const s = G.S[G.cur];
    G.nl = this.energy(G, G.cur, G.t); G.swapped = G.attacked = G.hotted = false;
    if (s.slow) { G.nl = Math.max(1, G.nl - 1); s.slow = 0; } // Hợp Thể sai người: mất nhịp 1 NL
    s.stay++; if (s.stay >= 3) s.press++;
    return flipped;
  },
  // Thẻ Sân đang mở còn mấy lượt chung (3, 2, 1); 0 khi chưa mở
  arenaLeft(G) { return G.field ? 3 - (G.t - 4) % 3 : 0; },
  // Mở chế độ 4 lá
  open4(w) { return (w.wins || 0) >= UNLOCK4.wins && (w.merge || 0) >= UNLOCK4.merge; },
  swapCost(G, i) { return G.field === 1 || this.power(G, G.S[G.cur], 'xoay') && this.fit(G, i) ? 0 : 1; },
  // r: Kháng của mục tiêu lúc trúng đòn; sw: người đánh vừa vào sân nhờ Đổi
  // Nội tại của lá id: danh sách lá đang thức chốt từ đầu trận, G.fx.nt của bên 0 (người chơi), G.fx.nt1 của bên 1 (máy không có)
  nat(G, id, side = 0) { return (side ? G.fx?.nt1 : G.fx?.nt)?.includes(id) ? TRY.nat : 0; },
  damage(G, side, u, tg, r, mv, sw, press, t = G.t) {
    const c = C[u.id], x = BEAT[c.el] === C[tg.id].el; let d;
    if (mv === 1) d = x ? Math.floor(c.d1 * (G.field === 4 ? 1.5 : 2)) : c.d1;
    else d = c.d2 + (sw || r < C[tg.id].res || c.id === 'phi' ? c.plus : 0);
    if (G.field === 5 && c.ko === 2 && u.hp * 2 < c.hp) d += 15;
    { const S = G.S[side], o = G.S[1 - side]; if (!this.power(G, S, 'cong')) d -= PRESS * press; else if (!sw && S.u[S.active].id === u.id) d += this.lead(G, S);
      if (S.cn) d += TRY.sty.thu.cn; if (tg.mk && this.power(G, S, 'khoa')) d += TRY.sty.khoa.hit; if (o.df) d -= TRY.sty.thu.df; }
    d -= r;
    if (t >= 4 && !G.S[side].kills && !x) d -= 10;
    if (G.S[side].rl === 1) d += RALLY.atk;
    const cf = G.S[side].cf; // đang có Phản Công Dứt Điểm: bỏ qua phần đỡ của Lật kèo
    if (!cf && (G.S[1 - side].rl === 1 || G.S[1 - side].rl === 2)) d -= RALLY.def;
    if (cf) d += TRY.counter;
    if (G.S[side].bu) d += G.S[side].bu;
    d += this.nat(G, u.id, side);
    return {d: Math.max(10, d), x};
  },
  preview(G, mv) { const s = G.S[G.cur], o = G.S[1 - G.cur], tg = o.u[o.active];
    return this.damage(G, G.cur, s.u[s.active], tg, tg.r, mv, G.swapped, s.press); },
  why(G, a, i) { // trả '' nếu làm được, ngược lại trả lý do
    const s = G.S[G.cur], u = s.u[s.active];
    if (G.over || G.promote !== null) return 'Chưa tới lượt';
    if (a === 'swap') return G.swapped ? 'Đã đổi rồi' : G.attacked || G.hotted || s.rz ? 'Hết bước đổi' : u.nosw ? 'Bị khóa đổi' : i !== undefined && s.u[i].hp <= 0 ? 'Đã bị hạ' : G.nl < this.swapCost(G, i) ? 'Cần 1 NL' : '';
    if (a === 'a1') return G.attacked ? 'Đã ra đòn' : G.hotted ? 'Đã gọi dự phòng' : G.nl < 1 ? 'Hết NL' : '';
    if (a === 'a2') return G.attacked ? 'Đã ra đòn' : G.hotted ? 'Đã gọi dự phòng' : u.noc2 ? 'Bị khóa' : G.nl < C[u.id].c2 ? 'Cần ' + C[u.id].c2 + ' NL' : '';
    if (a === 'ult') return !G.fx?.ch || (s.ch || 0) < TRY.high ? `Cần ${TRY.high} tầng` : s.rz ? 'Đã phóng' : G.attacked || G.hotted ? 'Đã ra đòn' : G.nl < TRY.ult.nl ? `Cần ${TRY.ult.nl} NL` : u.noc2 ? 'Bị khóa Chiêu 2' : '';
    if (a === 'burst' || a === 'break') return !G.fx?.ch || !s.ch ? 'Chưa có tầng' : s.rz ? 'Đã phóng' : G.attacked || G.hotted ? 'Đã ra đòn' : !this.why(G, 'ult') ? 'Dùng Chiêu Cuối' : a === 'break' && s.ch < TRY.breakCost ? `Cần ${TRY.breakCost} tầng` : '';
    if (a === 'hot') return s.hot ? 'Đã dùng' : u.nosw ? 'Bị khóa đổi' : G.nl < 1 ? 'Cần 1 NL' : !this.bench(s).length ? 'Hết Dự bị' : '';
  },
  // Trần tầng Tích Tụ của một bên
  // ===== Sân Khấu Tử Thần: cả hai bên cùng còn 1 điểm là thắng =====
  // Bên đi trước lúc đầu phòng thủ, bên đi sau tấn công. Tướng khỏe nhất tự ra, mỗi bên gọi thêm 1 đồng đội, sống hay đã gục đều được
  finSide(G, p) { const u = G.S[p].u; let l = -1, star = -1; u.forEach((v, i) => { if (v.hp > 0 && (l < 0 || v.hp > u[l].hp)) l = i; });
    const h = u.map((v, i) => i).filter(i => i !== l); h.forEach(i => { if ((u[i].dm || 0) > (star < 0 ? 0 : u[star].dm)) star = i; }); return {l, h, star}; },
  finPlus(G, p, i) { return (this.finSide(G, p).star === i ? TRY.fin.star : 0) + (G.S[p].u[i].hp > 0 ? TRY.fin.live : 0); },
  // Sức đòn khi phe công gọi lá i
  finHit(G, i) { const p = 1 - G.first, u = G.S[p].u, a = u[this.finSide(G, p).l]; return C[a.id].d2 + Math.floor(a.hp * TRY.fin.hp) + Math.floor(C[u[i].id].d2 / 2) + TRY.fin.base + this.finPlus(G, p, i); },
  // Khi phe công gọi lá i mà phe thủ gọi lá j: quan hệ hệ, khiên, tổng sức đỡ
  finWall(G, i, j) { const p = G.first, u = G.S[p].u, t = u[this.finSide(G, p).l], e = C[G.S[1 - p].u[i].id].el, k = C[u[j].id].el, kind = BEAT[k] === e ? 'good' : BEAT[e] === k ? 'bad' : 'mid', sh = TRY.fin.sh[kind] + this.finPlus(G, p, j);
    return {kind, sh, body: t.hp + t.r, sum: t.hp + t.r + sh}; },
  // Phe thủ gọi ai là tốt nhất trước lá i; phe công gọi ai là tốt nhất
  finDef(G, i) { return this.finSide(G, G.first).h.map(j => ({j, m: this.finWall(G, i, j).sum})).sort((a, b) => b.m - a.m)[0].j; },
  finAtk(G) { return this.finSide(G, 1 - G.first).h.map(i => ({i, m: this.finHit(G, i) - this.finWall(G, i, this.finDef(G, i)).sum})).sort((a, b) => b.m - a.m)[0].i; },
  settle(G, i = this.finAtk(G), j = this.finDef(G, i)) { const d = this.finHit(G, i), w = this.finWall(G, i, j), p = d >= w.sum ? 1 - G.first : G.first; G.fin = {i, j}; G.promote = null; G.S[p].pts = G.k; G.over = {win: p, t: G.t, fin: {i, j, d, w}}; return G.over; },
  // Vì sao bên p thua trận cuối và phải thêm gì mới đủ thắng. Mọi con số tính lại từ đúng hai lá đã ra sân
  // tip: call (gọi lá khác), hp (tướng khỏe là đủ), live (đồng đội sống là đủ), el (thiếu lá khắc hệ), both (cần cả hai), none
  finWhy(G, p) { const f = G.over.fin, A = 1 - G.first, atk = p === A, u = G.S[p].u, sd = this.finSide(G, p), h = u[sd.l], ally = u[atk ? f.i : f.j], c = C[h.id], gap = Math.max(1, Math.abs(f.w.sum - f.d)), need = atk ? f.w.sum - f.d : f.d - f.w.sum + 1;
    const hp = atk ? Math.floor(c.hp * TRY.fin.hp) - Math.floor(h.hp * TRY.fin.hp) : c.hp - h.hp, live = ally.hp > 0 ? 0 : TRY.fin.live, ak = C[G.S[A].u[f.i].id].el, el = atk ? 0 : TRY.fin.sh.good - TRY.fin.sh[f.w.kind];
    const ok = i => atk ? this.finHit(G, i) >= this.finWall(G, i, this.finDef(G, i)).sum : this.finWall(G, f.i, i).sum > f.d, win = sd.h.filter(ok), best = atk ? this.finAtk(G) : this.finDef(G, f.i);
    const lack = !atk && !sd.h.some(i => BEAT[C[u[i].id].el] === ak);
    const tip = win.length ? 'call' : hp >= need ? 'hp' : live >= need ? 'live' : lack && el >= need ? 'el' : hp + live >= need ? 'both' : 'none';
    const why = tip === 'call' ? 'call' : tip === 'el' ? 'el' : tip === 'live' ? 'live' : hp >= 15 && hp >= live ? 'hp' : live ? 'live' : f.w.kind === (atk ? 'good' : 'bad') ? 'el' : 'strong';
    return {gap, need, hp, live, tip, why, best, hero: h, ally, el: ak, want: Object.keys(BEAT).find(x => BEAT[x] === ak), all: win.length === sd.h.length, any: win.length}; },
  cap(G, p) { const s = G.S[p], o = G.S[1 - p]; return s.rl || o.pts >= G.k - 1 || G.t >= TRY.late || s.u.filter(v => v.hp > 0).length < 2 ? TRY.high : TRY.low; },
  // Phóng Năng Lượng: 0 NL, sau bước Đổi, trước bước Ra đòn, 1 lần/lượt
  // Sát thương Chiêu Cuối cộng thêm ngoài Chiêu 2 của lá u, khi đang có nl năng lượng
  ultAdd(s, u, nl) { return (s.ch || 0) * TRY.burst + (nl - C[u.id].c2) * TRY.ult.per; },
  release(G, how) { const s = G.S[G.cur], o = G.S[1 - G.cur], u = s.u[s.active], tg = o.u[o.active], n = s.ch; s.rz = 1;
    if (how === 'ult') { s.bu = this.ultAdd(s, u, G.nl); s.ch = 0; G.ult = 1; return {how, n, nl:G.nl - C[u.id].c2, add:s.bu}; }
    if (how === 'burst') { s.bu = n * TRY.burst; s.ch = 0; return {how, n, add:s.bu}; }
    s.ch -= TRY.breakCost; const free = u.nosw || u.noc2, k = Math.min(10, tg.r); u.nosw = 0; u.noc2 = 0; tg.r -= k; return {how, n:TRY.breakCost, free, crack:k}; },
  // Có mở Phản Công Dứt Điểm cho đối thủ không, nếu đòn vừa phóng không hạ được mục tiêu còn hp máu
  risky(G, hp) { const s = G.S[G.cur], o = G.S[1 - G.cur], tg = o.u[o.active]; return !!G.fx?.cf && (o.pts >= G.k - 1 || s.rl === 1 || hp <= C[tg.id].hp * TRY.lowHp); },
  // Thế đường cùng của bên p: bị dẫn từ 2 điểm, hoặc đối thủ còn 1 điểm là thắng, hoặc chỉ còn 1 lá sống trên sân
  last(G, p, who = 'last') { const s = G.S[p], o = G.S[1 - p], gap = o.pts - s.pts; return who === 'all' ? true : who === 'losing' ? gap > 0 : gap >= 2 || o.pts >= G.k - 1 || s.u.filter(v => v.hp > 0).length < 2; },
  // Bên p còn có thể được đỡ tối đa bao nhiêu. Chỉ dùng thông tin công khai: đếm đồng đội còn sống, không đọc lá úp là lá gì
  cover(G, p) { const s = G.S[p]; return !G.ult && G.fx?.mg && !G.over && (s.mg || 0) < TRY.guardMax && !s.u[s.active].nosw && this.last(G, p, TRY.guardWho) && (this.bench(s).length || s.reserve.some(v => v.hp > 0)) ? TRY.guard.good : 0; },
  // Đòn d vào Lá chủ bên p có chắc hạ không, kể cả khi bị đỡ hết mức
  sure(G, p, d) { const s = G.S[p], h = s.u[s.active].hp; return h > 0 && d >= h && Math.max(10, d - this.cover(G, p)) >= h; },
  // Đồng đội có thể Hợp Thể đỡ đòn mv: chỉ lá còn sống ở bench và reserve, không tính Lá chủ
  guards(G, mv) {
    const o = G.S[1 - G.cur], a = G.S[G.cur].u[G.S[G.cur].active], tg = o.u[o.active]; if (G.ult || !G.fx?.mg || (o.mg || 0) >= TRY.guardMax || tg.nosw || !this.last(G, 1 - G.cur, TRY.guardWho)) return [];
    const {d} = this.preview(G, mv); if (d < tg.hp) return []; // chỉ mở khi đòn này hạ được Lá chủ
    const one = (v, from, i) => { const c = C[v.id], ac = C[a.id], kind = BEAT[c.el] === ac.el ? 'good' : BEAT[ac.el] === c.el ? 'bad' : 'mid', nd = Math.max(10, d - TRY.guard[kind]); return {from, i, id:v.id, kind, cut:d - nd, d:nd, live:nd < tg.hp, left:Math.max(0, tg.hp - nd), hp:Math.max(1, v.hp - (d - nd))}; };
    return [...this.bench(o).map(i => one(o.u[i], 'bench', i)), ...o.reserve.map((v, i) => v.hp > 0 ? one(v, 'reserve', i) : null).filter(Boolean)];
  },
  enter(G, side) { const s = G.S[side], u = s.u[s.active], o = G.S[1 - side];
    if (u.id === 'hac' && !u.used) { u.used = 1; const g = o.u[o.active]; if (g.hp > 0 && g.r > 0) { g.r -= 10; return true; } } return false; },
  swap(G, i) { const s = G.S[G.cur]; G.nl -= this.swapCost(G, i); let heal = 0; if (this.power(G, s, 'xoay')) { const v = s.u[s.active]; heal = Math.min(TRY.sty.xoay.heal, C[v.id].hp - v.hp); v.hp += heal; } s.active = i; s.run = 0; s.stay = 1; s.press = 0; G.swapped = true; return {heal, pierce: this.enter(G, G.cur)}; },
  // g: lá Hợp Thể lấy từ guards(); null: không đỡ; bỏ trống: bên bị đánh tự chọn
  attack(G, mv, g) {
    if (g === undefined) g = Bot.guard(G, mv);
    const s = G.S[G.cur], o = G.S[1 - G.cur], u = s.u[s.active], c = C[u.id], tg = o.u[o.active], raw = this.preview(G, mv), x = raw.x; let d = raw.d;
    if (g) { const v = g.from === 'bench' ? o.u[g.i] : o.reserve[g.i]; d = g.d; v.hp = g.hp; o.mg = (o.mg || 0) + 1; if (g.kind === 'bad') o.slow = 1; }
    const mark = !!tg.mk && this.power(G, s, 'khoa'); if (mark) tg.mk = 0; if (this.power(G, s, 'cong')) s.run = (s.run || 0) + 1;
    G.nl -= mv === 1 ? 1 : c.c2; G.attacked = true; u.dm = (u.dm || 0) + Math.min(d, tg.hp); tg.hp = Math.max(0, tg.hp - d);
    const e = {d, x: x && mv === 1, ko: tg.hp === 0, crack: 0, lock: '', guard: g || null, burst: s.bu || 0, mark};
    if (G.ult) { G.ult = 0; G.nl = 0; e.ult = true; }
    if (s.bu && !e.ko && (e.ult ? !!G.fx?.cf : this.risky(G, tg.hp))) { o.cf = 1; e.counter = true; }
    if (mv === 2 || x) { const k = Math.min(tg.r, G.field === 2 && mv === 2 ? 20 : 10); tg.r -= k; e.crack = k; }
    if (mv === 2 && tg.hp) {
      if (c.lock === 'D' && G.field !== 3 && !tg.imm) { tg.nosw = 1; e.lock = 'D'; }
      if (c.lock === 'C') { tg.noc2 = 1; e.lock = 'C'; }
      if (e.lock && this.power(G, s, 'khoa')) { tg.mk = 1; e.mk = true; }
    }
    if (e.ko) { if (o.ch) { e.drop = Math.min(o.ch, C[tg.id].tier === 'Boss' ? 2 : 1); o.ch -= e.drop; } s.kills++; s.pts += C[tg.id].ko;
      if (s.pts >= G.k || !o.u.some(v => v.hp > 0)) G.over = {win: G.cur, t: G.t}; else if (G.fx?.fn && s.pts === G.k - 1 && o.pts === G.k - 1) { G.fin = {i: null, j: null}; e.fin = true; } else { G.promote = 1 - G.cur; if (!o.rl && s.pts - o.pts >= RALLY.gap) { o.rl = 1; e.rally = true; } } }
    return e;
  },
  doPromote(G, i) { const p = G.promote, s = G.S[p]; s.active = i; s.run = 0; s.stay = 0; s.press = 0; G.promote = null; return {pierce: this.enter(G, p)}; },
  hot(G, j, r) { const s = G.S[G.cur]; G.nl -= 1; const out = s.u[j]; s.u[j] = s.reserve[r]; s.reserve.splice(r, 1); s.hot = 1; G.hotted = true; return out; },
  end(G) {
    { const s = G.S[G.cur], h = this.canHold(G); if (!G.attacked) s.run = 0; s.cn = 0; s.dl = 0; G.S[1 - G.cur].df = 0;
      if (h) { s.df = 1; s.dl = 1; s.cn = 1; if (G.fx?.ch) s.ch = Math.min(Math.max(s.ch || 0, this.cap(G, G.cur)), (s.ch || 0) + TRY.sty.thu.ch); } G.held = h ? G.cur : null;
      s.rz = s.bu = s.cf = 0; if (G.fx?.ch && G.nl > 0 && (s.ch || 0) < this.cap(G, G.cur)) s.ch = (s.ch || 0) + 1; } // cuối lượt còn dư NL: +1 tầng
    for (const v of G.S[G.cur].u) { if (v.imm) v.imm--; if (v.nosw) v.imm = 1; v.nosw = 0; v.noc2 = 0; }
    if (G.S[G.cur].rl === 1) G.S[G.cur].rl = 2; else if (G.S[1 - G.cur].rl === 2) G.S[1 - G.cur].rl = 3;
    if (G.field === 6) G.S[0].press = G.S[1].press = 0;
    G.cur = 1 - G.cur; if (G.cur === G.first) G.t++;
    return this.begin(G);
  }
};

const Bot = {
  // Tính trước 1 nước: sát thương mình gây ra trừ đòn trả của đối thủ. noise càng lớn máy càng dễ.
  plan(G, noise = 4, rnd = Math.random) {
    const me = G.cur, s = G.S[me], o = G.S[1 - me], tg = o.u[o.active], ot = me === G.first ? G.t : G.t + 1, oe = Engine.energy(G, 1 - me, ot);
    let best = {sc:-1e9};
    s.u.forEach((u, i) => { const sw = i !== s.active; if (sw && Engine.why(G, 'swap', i)) return;
      const c = C[u.id], e = G.nl - (sw ? Engine.swapCost(G, i) : 0), press = sw ? 0 : s.press, T = TRY.sty;
      const r = sw && u.id === 'hac' && !u.used ? Math.max(0, tg.r - 10) : tg.r;
      for (let mv = 0; mv < 3; mv++) {
        if ((mv === 1 && e < 1) || (mv === 2 && (e < c.c2 || u.noc2))) continue;
        let sc = 0, dead = false;
        if (mv) { const {d, x} = Engine.damage(G, me, u, tg, r, mv, sw, press); dead = d >= tg.hp || (!!G.fx?.ch && !s.rz && !!s.ch && d + (s.ch >= TRY.high && e >= TRY.ult.nl && !u.noc2 ? mv === 2 ? Engine.ultAdd(s, u, e) : 0 : s.ch * TRY.burst) >= tg.hp);
          sc = Math.min(d, tg.hp) + (dead ? 60 * C[tg.id].ko + (s.pts + C[tg.id].ko >= G.k ? 1000 : 0) : (mv === 2 || x) && r > 0 ? 8 : 0);
          if (!dead && mv === 2 && c.lock) sc += 6 + (Engine.power(G, s, 'khoa') ? T.khoa.hit * .7 : 0); if (!dead && !sw && Engine.power(G, s, 'cong')) sc += T.cong.up * .8; }
        if (sw && Engine.power(G, s, 'xoay')) sc += .55 * Math.min(T.xoay.heal, C[s.u[s.active].id].hp - s.u[s.active].hp);
        if (!dead) { let th = Engine.damage(G, 1 - me, tg, u, u.r, 1, false, o.press, ot).d;
          if (oe >= C[tg.id].c2 && !(mv === 2 && c.lock === 'C')) th = Math.max(th, Engine.damage(G, 1 - me, tg, u, u.r, 2, false, o.press, ot).d);
          if (!mv && Engine.canHold(G)) { th = Math.max(10, th - T.thu.df); sc += 12 + (G.fx?.ch && (s.ch || 0) < Engine.cap(G, me) ? 7 : 0); }
          sc -= 0.6 * Math.min(th, u.hp) + (th >= u.hp ? 35 * c.ko : 0); }
        sc += rnd() * noise; if (sc > best.sc) best = {sc, i, mv, sw};
      } });
    return best;
  },
  // Lối Thủ: đánh nháp vài ván xem nghỉ một lượt để Thủ thế có hơn đánh ngay không. Bộ não nhanh không tự thấy được cái lợi này
  hold(G, p, ids = CARDS.map(c => c.id), n = 20, edge = 2) { if (!p.mv || !Engine.canHold(G)) return p; const me = G.cur, h = {i: G.S[me].active, mv: 0, sw: false}; let a = 0, b = 0;
    for (let k = 0; k < n; k++) { const x = this.copy(G, me, ids), y = this.copy(G, me, ids); this.step(x, p); if (this.roll(x, me)) a++; this.step(y, h); if (this.roll(y, me)) b++; }
    return b >= a + edge ? h : p; },
  // Bên bị đánh chọn người Hợp Thể: chỉ gọi khi trụ được, ưu tiên không mất nhịp rồi tới lá còn nhiều máu
  guard(G, mv) { const L = Engine.guards(G, mv).filter(g => g.live); return L.sort((a, b) => (a.kind === 'bad') - (b.kind === 'bad') || b.left - a.left || b.hp - a.hp)[0] || null; },
  // Có nên phóng Tích Tụ trước chiêu mv không: đủ hạ thì Bứt phá; đang bị Khóa Chiêu 2 mà đủ NL thì Phá thế
  charge(G, mv) { if (!Engine.why(G, 'ult')) { const s = G.S[G.cur], o = G.S[1 - G.cur], d = Engine.preview(G, 2).d, h = o.u[o.active].hp; return mv === 2 && !Engine.sure(G, 1 - G.cur, d) && d + Engine.ultAdd(s, s.u[s.active], G.nl) >= h ? 'ult' : ''; }
    if (Engine.why(G, 'burst')) return ''; const s = G.S[G.cur], o = G.S[1 - G.cur], tg = o.u[o.active], u = s.u[s.active];
    if (!Engine.why(G, 'break') && u.noc2 && G.nl >= C[u.id].c2) return 'break'; if (!mv) return '';
    const {d} = Engine.preview(G, mv), p = 1 - G.cur, all = d + s.ch * TRY.burst; if (Engine.sure(G, p, d)) return ''; if (Engine.sure(G, p, all)) return 'burst';
    if (d >= tg.hp) return ''; if (all >= tg.hp) return 'burst';
    return s.ch >= TRY.low && !Engine.risky(G, tg.hp - d - s.ch * TRY.burst) ? 'burst' : ''; },
  // Dùng trong lúc máy tính thử: chạm 3–3 thì giải luôn trận cuối
  fire(G, mv) { const f = this.charge(G, mv); if (f) Engine.release(G, f); if (f === 'break' && mv === 1 && !Engine.why(G, 'a2')) mv = 2; const e = Engine.attack(G, mv); if (G.fin) Engine.settle(G); return e; },
  hot(G) { if (Engine.why(G, 'hot')) return null; const s = G.S[G.cur]; let b = {v:15};
    s.u.forEach((u, j) => { if (j === s.active || u.hp <= 0) return; s.reserve.forEach((q, r) => {
      const v = .35 * (q.hp - u.hp) + (u.hp < C[u.id].hp * .4 ? 25 * C[u.id].ko : 0) + (q.r - u.r) * .5; if (v > b.v) b = {v, j, r}; }); });
    return b.j === undefined ? null : b; },
  // Gợi ý cho người mới: không khuyên bỏ đòn khi còn đánh được; các nước ngang nhau thì chọn nước đánh đau, ít phải đổi.
  tip(G, ids, real) {
    const o = G.S[1 - G.cur], tg = o.u[o.active], s = G.S[G.cur], L = this.hard(G, 150, ids, true, real, false), A = L.some(a => a.mv) && !Engine.canHold(G) ? L.filter(a => a.mv) : L;
    const hit = a => { if (!a.mv) return 0; const u = s.u[a.i]; return Math.min(tg.hp, Engine.damage(G, G.cur, u, tg, tg.r, a.mv, a.sw || G.swapped, a.sw ? 0 : s.press).d) - (a.sw ? 15 : 0); };
    return A.filter(a => a.sc >= A[0].sc - 22).sort((a, b) => hit(b) - hit(a))[0];
  },
  // Mức Khó: đánh thử mỗi nước đi nhiều ván tới cuối rồi chọn nước thắng nhiều nhất.
  // Máy không nhìn trộm: Dự phòng của bạn và Thẻ Sân sắp tới được xáo ngẫu nhiên.
  // real: Tập luyện, tính đúng thế trận thật, không xáo. hotFirst: có tự gọi dự phòng ngay sau nước đang xét không.
  hard(G, n = 60, ids = CARDS.map(c => c.id), all = false, real = false, hotFirst = true) {
    const me = G.cur, s = G.S[me], acts = [];
    s.u.forEach((u, i) => { const sw = i !== s.active; if (sw && Engine.why(G, 'swap', i)) return; const e = G.nl - (sw ? Engine.swapCost(G, i) : 0);
      for (let mv = 0; mv < 3; mv++) if (!(mv === 1 && e < 1) && !(mv === 2 && (e < C[u.id].c2 || u.noc2))) acts.push({i, mv, sw, sc:0}); });
    for (const a of acts) for (let k = 0; k < n; k++) { const g = this.copy(G, me, ids, real); this.step(g, a, hotFirst); if (this.roll(g, me, real)) a.sc++; }
    // Ngang điểm thì theo bộ não thường, rồi tới nước có ra đòn: không đứng im khi đã chắc thắng hay hết đường
    const p = this.plan(G, 0), tie = a => (a.i === p.i && a.mv === p.mv ? 2 : 0) + (a.mv ? 1 : 0);
    acts.sort((a, b) => b.sc - a.sc || tie(b) - tie(a)); return all ? acts : acts[0];
  },
  // Đi 1 nước trong danh sách options hoặc {pro}. Trả true nếu ván kết thúc.
  apply(g, a) {
    if (a.pro !== undefined) { Engine.doPromote(g, a.pro); Engine.end(g); return false; }
    if (a.j !== undefined) { if (a.j >= 0) Engine.hot(g, a.j, a.r); Engine.end(g); return false; }
    if (a.sw) Engine.swap(g, a.i);
    if (a.mv) { this.fire(g, a.mv); if (g.over) return true; if (g.promote !== null) Engine.doPromote(g, this.promote(g)); }
    g.attacked = true; return false;
  },
  // Có đường nào thắng được máy mức Thường không. lim.n: số thế trận tối đa được xét
  dig(g, lim) {
    if (g.over) return g.over.win === lim.me; if (g.t > lim.t || lim.n-- < 0) return false; const cp = () => this.copy(g, lim.me, [], true);
    if (g.promote === lim.me) return g.S[lim.me].u.some((u, i) => { if (u.hp <= 0) return false; const x = cp(); Engine.doPromote(x, i); const h = this.hot(x); if (h) Engine.hot(x, h.j, h.r); Engine.end(x); return this.dig(x, lim); });
    if (g.cur !== lim.me) { const x = cp(), p = this.plan(x, 0); if (p.sw) Engine.swap(x, p.i); if (p.mv) this.fire(x, p.mv);
      if (x.over || x.promote === lim.me) return this.dig(x, lim); const h = this.hot(x); if (h) Engine.hot(x, h.j, h.r); Engine.end(x); return this.dig(x, lim); }
    const o = this.options(g); if (!g.attacked) { const p = this.plan(g, 0); o.sort((a, b) => (b.i === p.i) + (b.mv === p.mv) - (a.i === p.i) - (a.mv === p.mv)); }
    return o.some(a => { const x = cp(); this.apply(x, a); return this.dig(x, lim); });
  },
  // Kiểm chỗ rẽ: đánh lại n ván từ đúng thế này với máy thật, trả tỉ lệ thắng
  async prove(G, ids, n = 16) { let w = 0; const me = G.cur, p0 = G.promote;
    const side = p0 !== null ? p0 : me; for (let k = 0; k < n; k++) { const g = this.copy(G, side, ids, true);
      if (g.promote !== null) { Engine.doPromote(g, this.promote(g)); Engine.end(g); }
      while (!g.over && g.t < 40) g.cur === side ? this.step(g, this.smart(g, ids, true), false) : this.step(g, this.plan(g, 4));
      if (g.over && g.over.win === side) w++; await new Promise(r => setTimeout(r)); }
    return w / n; },
  // Nước chắc chắn thắng ngay lượt này, tốn ít nhất trước: không phóng, không đổi. Không có thì null
  win(G) { const me = G.cur, L = []; if (G.attacked || G.hotted || G.promote !== null || G.over) return null;
    for (const a of this.options(G)) if (a.mv) for (const f of a.mv === 2 ? ['', 'ult', 'burst'] : ['', 'burst']) { const g = this.copy(G, me, [], true); if (a.sw) Engine.swap(g, a.i);
      if (f) { if (Engine.why(g, f)) continue; Engine.release(g, f); } const o = g.S[1 - me];
      if (!Engine.why(g, 'a' + a.mv) && g.S[me].pts + C[o.u[o.active].id].ko >= g.k && Engine.sure(g, 1 - me, Engine.preview(g, a.mv).d)) L.push({...a, f, cost: (f ? 1 : 0) + (a.sw ? 2 : 0) + (a.mv === 2 ? .5 : 0)}); }
    return L.sort((a, b) => a.cost - b.cost)[0] || null; },
  // Mọi nước có thể đi lúc này. Đã ra đòn thì là: xong lượt, hoặc gọi dự phòng thay lá nào
  options(G) {
    const s = G.S[G.cur], o = [];
    if (G.attacked || G.hotted) { o.push({j:-1}); if (!Engine.why(G, 'hot')) s.u.forEach((u, j) => { if (j !== s.active && u.hp > 0) s.reserve.forEach((q, r) => o.push({j, r})); }); return o; }
    s.u.forEach((u, i) => { const sw = i !== s.active; if (sw && Engine.why(G, 'swap', i)) return; const e = G.nl - (sw ? Engine.swapCost(G, i) : 0);
      for (let mv = 0; mv < 3; mv++) if (!(mv === 1 && e < 1) && !(mv === 2 && (e < C[u.id].c2 || u.noc2))) o.push({i, mv, sw}); });
    return o;
  },
  // Nước đi của phía mình trong lúc tính sâu: đánh thử ít ván; hòa nhau thì theo nước của bộ não thường
  smart(G, ids, open, n = 6) {
    const L = this.hard(G, n, ids, true, open ? 'open' : false, false), p = this.plan(G, 0), t = L.filter(a => a.sc >= L[0].sc - 1);
    return t.find(a => a.i === p.i && a.mv === p.mv) || L[0];
  },
  // Tính sâu cho Cố vấn: ở mỗi lượt sau, phía mình cũng tìm nước tốt chứ không đánh bừa.
  // Chia nhỏ để màn hình không khựng; ok() trả false thì dừng. Trả các nước kèm q = tỉ lệ thắng.
  async deep(G, me, opts, ids, real, ok = () => true, n = 8, more = 12) {
    // Đấu thường: lá úp là ẩn số nên đánh nháp thật nhiều ván nhanh cho kết quả tốt hơn tính sâu từng ván
    const fast = real !== true && opts.length && opts[0].pro === undefined;
    // Gọi dự phòng: đánh nháp từng cách thay. Chỉ có 1 lần mỗi trận nên phải lợi rõ mới gọi
    if (fast && opts[0].j !== undefined) { let t = Date.now(); const L = opts.map(o => ({...o, w:0, e:0})), N = opts.length > 1 ? 260 : 1;
      for (const o of L) for (let k = 0; k < N; k++) { const g = this.copy(G, me, ids, false); if (o.j >= 0) Engine.hot(g, o.j, o.r); Engine.end(g); if (this.roll(g, me, false)) o.w++;
        if (Date.now() - t > 14) { await new Promise(r => setTimeout(r)); t = Date.now(); if (!ok()) return null; } }
      L.forEach(o => { o.q = o.w / N; }); const no = L.find(o => o.j < 0), H = L.filter(o => o.j >= 0), top = Math.max(0, ...H.map(o => o.q)), s = G.S[me], tg = G.S[1 - me], fe = C[tg.u[tg.active].id].el,
        fit = o => { const O = s.u[o.j], I = C[s.reserve[o.r].id]; return (tg.pts + C[O.id].ko >= G.k ? 3 : 0) + (BEAT[I.el] === fe ? 2 : BEAT[fe] === I.el ? -2 : 0) + (1 - O.hp / C[O.id].hp) + I.hp / 1e3; },
        b = H.filter(o => o.q >= top - .07).sort((x, y) => fit(y) - fit(x))[0]; /* ngang nhau thì: cất lá gục là thua, đưa lá khắc địch */ L.forEach(o => { o.pick = b && b.q > no.q + .05 ? o === b : o === no; o.best = o === b; });
      return L.sort((x, y) => y.pick - x.pick || y.q - x.q); }
    const L = fast ? this.hard(G, 160, ids, true, false, true).map(a => ({...a, w:a.sc, c:160})) : opts.map(o => ({...o, w:0, c:0})); let t0 = Date.now();
    const go = async (a, k) => { while (k--) {
      const g = this.copy(G, me, ids, real);
      if (a.pro !== undefined) { Engine.doPromote(g, a.pro); Engine.end(g); } else if (a.j !== undefined) { if (a.j >= 0) Engine.hot(g, a.j, a.r); Engine.end(g); } else this.step(g, a, false);
      while (!g.over && g.t < 40) g.cur === me ? this.step(g, this.smart(g, ids, real), false) : this.step(g, this.plan(g, 8));
      a.c++; if (g.over && g.over.win === me) a.w++;
      if (Date.now() - t0 > 14) { await new Promise(r => setTimeout(r)); t0 = Date.now(); if (!ok()) return false; } } return true; };
    // Các nước sát nút: thử thêm nhiều ván để lời khuyên không đổi qua đổi lại
    if (fast) { const top = Math.max(...L.map(a => a.w / a.c)); for (const a of L.filter(a => a.w / a.c >= top - .12)) for (let k = 0; k < 440; k++) { const g = this.copy(G, me, ids, real); this.step(g, a, true); a.c++; if (this.roll(g, me, real)) a.w++;
        if (Date.now() - t0 > 14) { await new Promise(r => setTimeout(r)); t0 = Date.now(); if (!ok()) return null; } } }
    if (!fast) for (const a of L) if (!await go(a, n)) return null;
    const by = (a, b) => b.w / b.c - a.w / a.c; L.sort(by);
    if (more && !fast) for (const a of L.slice(0, 3)) if (!await go(a, more)) return null;
    L.forEach(a => { a.q = a.w / a.c; a.e = 0; }); L.sort((a, b) => b.q - a.q);
    // Thế nguy: dò cạn các nước của mình xem còn đường thắng hẹp nào không
    if (L[0].q < .2) { for (let k = 0; k < 3; k++) { const g0 = this.copy(G, me, ids, real);
        for (const a of L) { const g = this.copy(g0, me, ids, true), lim = {n:1500, t:G.t + 4, me}; if (this.apply(g, a) ? g.over.win === me : this.dig(g, lim)) a.e += 1 / 3;
          await new Promise(r => setTimeout(r)); if (!ok()) return false; } }
      L.sort((a, b) => b.e - a.e || b.q - a.q); }
    return L;
  },
  // Bản sao để tính thử. real === true: đúng thế trận thật (Tập luyện).
  // 'open': xáo Dự phòng và Thẻ Sân, giữ hàng chờ. Còn lại: hàng chờ của đối thủ là lá úp nên cũng thay bằng lá ngẫu nhiên, đầy máu.
  copy(G, me, ids, real) {
    const g = {...G, deck:G.deck.slice(), S:G.S.map(x => ({...x, u:x.u.map(v => ({...v})), reserve:x.reserve.map(v => ({...v}))}))}; if (real === true) return g;
    const from = G.t >= 4 ? Math.floor((G.t - 4) / 3) + 1 : 0, rest = g.deck.splice(from).sort(() => Math.random() - .5); g.deck.push(...rest);
    const o = g.S[1 - me], hide = real !== 'open', shut = o.u.map((v, i) => hide && i !== o.active && v.hp > 0 ? i : -1).filter(i => i >= 0), seen = o.u.filter((v, i) => !shut.includes(i)).map(v => v.id), n = shut.length + o.reserve.length;
    let pick = []; for (let k = 0; k < 40; k++) { const left = ids.filter(i => !seen.includes(i)); if (left.length < n) { left.push(...CARDS.map(c => c.id).filter(i => !seen.includes(i) && !left.includes(i))); }
      pick = []; while (pick.length < n) pick.push(left.splice(Math.floor(Math.random() * left.length), 1)[0]); if (Engine.legalTeam(seen.concat(pick))) break; }
    shut.forEach((i, k) => o.u[i] = Engine.unit(pick[k])); o.reserve = o.reserve.map((_, k) => Engine.unit(pick[shut.length + k]));
    return g;
  },
  step(g, p, hot = true) {
    const lk = g.S[g.cur].u[g.S[g.cur].active].nosw; if (p.sw) Engine.swap(g, p.i);
    if (p.mv) { this.fire(g, p.mv); if (g.over) return; if (g.promote !== null) Engine.doPromote(g, this.promote(g)); }
    const h = hot && !lk && this.hot(g); if (h) Engine.hot(g, h.j, h.r); Engine.end(g);
  },
  roll(g, me, real) { while (!g.over && g.t < 60) this.step(g, this.plan(g, real === true ? (g.cur !== me ? 4 : 30) : g.cur === me ? 15 : 4)); return g.over && g.over.win === me; },
  // Gợi ý lá cho ô kế: thêm thử từng lá, bốc nốt các ô còn lại rồi đánh nháp. Vòng đầu thử hết, vòng sau chỉ thử nhóm đầu
  async pick(t, ids, foe, k = 3, ok = () => true) {
    const can = (a, x) => !a.includes(x) && !(C[x].tier === 'Boss' && a.some(i => C[i].tier === 'Boss')) && !(C[x].tk && a.some(i => C[i].tk));
    let L = ids.filter(x => can(t, x)).map(x => ({x, w:0, n:0})), t0 = Date.now();
    const go = async (a, n) => { while (n--) { const m = [...t, a.x]; while (m.length < 5) { const r = ids.filter(x => can(m, x)); m.push(r[Math.floor(Math.random() * r.length)]); }
        const G = Engine.create([m, foe(m)], a.n % 2, k); while (!G.over && G.t < 60) this.step(G, this.plan(G)); a.n++; if (G.over && G.over.win === 0) a.w++;
        if (Date.now() - t0 > 14) { await new Promise(r => setTimeout(r)); t0 = Date.now(); if (!ok()) return false; } } return true; };
    for (const [n, keep] of [[140, 8], [300, 5], [700, 3]]) { for (const a of L) if (!await go(a, n)) return null; L.sort((a, b) => b.w / b.n - a.w / a.n); L = L.slice(0, keep); }
    return L.map(a => a.x); },
  // Thử mọi cách xếp 5 lá (ai mở màn, ai chờ, ai Dự Phòng), trả cách thắng nhiều nhất
  async lineup(ids, foe, ok = () => true, k = 3) {
    const L = [], sub = (l, n) => n ? l.flatMap((x, i) => sub(l.slice(i + 1), n - 1).map(s => [x, ...s])) : [[]];
    ids.forEach(a => sub(ids.filter(x => x !== a), k - 1).forEach(b => L.push({o:[a, ...b, ...ids.filter(x => x !== a && !b.includes(x))], w:0, n:0})));
    let t0 = Date.now(); const run = async (x, n) => { while (n--) { const G = Engine.create([x.o, foe()], x.n % 2, k); while (!G.over && G.t < 60) this.step(G, this.plan(G)); x.n++; if (G.over && G.over.win === 0) x.w++;
      if (Date.now() - t0 > 14) { await new Promise(r => setTimeout(r)); t0 = Date.now(); if (!ok()) return false; } } return true; };
    const by = (p, q) => q.w / q.n - p.w / p.n, mine = L.find(x => x.o[0] === ids[0] && x.o.slice(1, k).sort().join() === ids.slice(1, k).sort().join());
    for (const x of L) if (!await run(x, 80)) return null;
    L.sort(by); for (const x of new Set([...L.slice(0, 5), mine])) if (!await run(x, 500)) return null;
    const five = L.slice(0, 5).sort(by), best = five[0].w / five[0].n;
    // Các cách ngang nhau thì chọn cách ít phải xáo đội của người chơi nhất
    const keep = x => (x.o[0] === ids[0] ? 2 : 0) + x.o.slice(0, k).filter(i => ids.indexOf(i) < k).length, top = five.filter(x => x.w / x.n >= best - .03).sort((p, q) => keep(q) - keep(p))[0]; return mine.w / mine.n >= top.w / top.n - .05 ? {o:ids, same:true} : {o:top.o, same:false};
  },
  promote(G) { const p = G.promote, s = G.S[p], a = G.S[1 - p], u = a.u[a.active], f = G.field; G.field = 0; let b = {q:-1e9};
    s.u.forEach((v, i) => { if (v.hp <= 0) return; const q = Engine.damage(G, p, v, u, u.r, 1, true, 0).d - Engine.damage(G, 1 - p, u, v, v.r, 1, false, 0).d + v.hp * .1; if (q > b.q) b = {q, i}; });
    G.field = f; return b.i; }
};
if (typeof module !== 'undefined') module.exports = {PHE, UNLOCK4, TRY, FLAGS, RALLY, CARDS, C, Engine, Bot, EL, BEAT, ARENAS};
