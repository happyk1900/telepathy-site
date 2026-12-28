// Bài Tập luyện. Mỗi lá: [id, HP, giáp]. active: Chủ lực. pro: bắt đầu ở bước chọn lá lên thay.
// tip hiện khi đã qua bài.
const LESSONS = [
  {id:'khac', n:'Gọi đúng hệ', q:'Baby Boo còn 60 HP. Ai kết liễu được?', tip:'Khắc hệ thì Chiêu 1 đánh gấp đôi.',
   t:3, me:[['ho',40,20],['kairos',80,20],['hac',0,30]], active:0, mp:2, foe:[['boo',60,20],['tam',0,0],['cao',0,0]], fa:0, fp:2, mr:['lumina','chrono'], fr:['mecha','chrono']},
  {id:'thay', n:'Chọn lá lên thay', q:'Mất một lá nữa là thua. Ai lên?', tip:'Được đánh trước mà hạ được địch thì khỏi lo.', pro:1,
   t:3, me:[['cao',50,20],['ho',35,30],['hac',0,0]], active:2, mp:2, foe:[['mecha',55,20],['tam',0,0],['lumina',0,0]], fa:0, fp:2, mr:['boo','chrono'], fr:['chrono','boo']},
  {id:'doi', n:'Vừa vào là đánh', q:'Lumina còn 60 HP, bạn có 3 năng lượng', tip:'Vừa đổi lá thì Chiêu 2 mạnh thêm 15.',
   t:3, me:[['mecha',50,20],['tam',50,20],['hac',0,0]], active:0, mp:2, foe:[['lumina',60,20],['boo',0,0],['ho',0,0]], fa:0, fp:2, mr:['kairos','chrono'], fr:['mecha','chrono']},
  {id:'khoa', n:'Khóa đòn hiểm', q:'Boss sắp ra đòn 90. Làm sao sống?', tip:'Khóa Chiêu 2 làm Boss chỉ còn đánh Chiêu 1.',
   t:3, me:[['kairos',60,20],['cao',40,10],['hac',0,0]], active:0, mp:2, foe:[['hac',100,20],['boo',0,0],['ho',0,0]], fa:0, fp:2, mr:['mecha','lumina'], fr:['mecha','chrono']},
  {id:'boss', n:'Giữ Boss', q:'Mất Hắc Long Thần là mất 2 điểm', tip:'Boss sắp gục thì rút về, để lá thường đỡ đòn.',
   t:3, me:[['hac',60,10],['ho',125,30],['lumina',0,0]], active:0, mp:2, foe:[['tam',100,20],['boo',0,0],['cao',0,0]], fa:0, fp:1, mr:['mecha','chrono'], fr:['mecha','chrono']},
  {id:'ham', n:'Đừng ham hạ gục', q:'Hạ Baby Boo dễ lắm. Rồi sao nữa?', tip:'Trước khi hạ một lá, xem lá nào sẽ lên thay.',
   t:5, me:[['ho',125,30],['tam',60,10],['hac',0,0]], active:1, mp:1, foe:[['boo',55,10],['hac',60,20],['cao',0,0]], fa:0, fp:2, mr:['mecha','lumina'], fr:['chrono'], fh:1, ff:1}
];
const lessonState = L => {
  const u = a => ({id:a[0], hp:a[1], r:a[2], nosw:0, imm:0, noc2:0, used:0}), first = L.ff ? 1 : 0, res = l => l.map(i => u([i, C[i].hp, C[i].res]));
  return {k:3, t:L.t, cur:L.pro ? 1 : 0, first:L.pro ? 1 : first, field:L.t >= 4 ? 6 : 0, deck:[6,1,2,3,4,5], over:null, promote:L.pro ? 0 : null, nl:L.pro ? 0 : L.t, swapped:false, attacked:!!L.pro, hotted:false,
    S:[{u:L.me.map(u), reserve:res(L.mr), active:L.active, stay:1, press:0, kills:L.mp, pts:L.mp, hot:0}, {u:L.foe.map(u), reserve:res(L.fr), active:L.fa, stay:1, press:0, kills:1, pts:L.fp, hot:L.fh || 0}]};
};
if (typeof module !== 'undefined') module.exports = {LESSONS, lessonState};
