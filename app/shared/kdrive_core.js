/* ===== LÀM MỚI HOÀN TOÀN (bản test): lần mở đầu tiên sau bản này xóa sạch dữ liệu cũ (điểm, coin, lịch sử, nhân vật, đăng nhập) như người mới.
   Chỉ chạy MỘT LẦN trên mỗi máy nhờ cờ 'kd_fresh_2611'. Giữ ngôn ngữ đã chọn và cờ 'kd_boss_seed' để tài khoản thử không tự nhận lại 1.000.000 Coin + 99 ngày ảo.
   TRƯỚC KHI PHÁT HÀNH: xóa khối này. ===== */
(function(){try{if(localStorage.getItem('kd_fresh_2611')==='1')return;var lang=localStorage.getItem('kdrive_lang'),box=localStorage.getItem('kd_blackbox');localStorage.clear();try{sessionStorage.clear()}catch(e){}if(lang)localStorage.setItem('kdrive_lang',lang);if(box)localStorage.setItem('kd_blackbox',box);localStorage.setItem('kd_boss_seed','1');localStorage.setItem('kd_fresh_2611','1');window.kdBB&&kdBB('XÓA SẠCH do cờ kd_fresh_2611 thiếu (kdrive_core.js)')}catch(e){}})();
/* ===== kdrive_core.js: lõi dùng chung cho 4 file (3 bài đo + báo cáo) =====
   1) Ví Coin + dữ liệu người dùng (đối tượng kdriveUserData, khóa 'kdrive_user_data')
   2) Thanh huy hiệu ví cố định góc trên phải + nút loa bật/tắt nhạc nền
   3) Nhạc nền lo-fi 3 phút liền mạch giữa các trang (nhớ giây đang phát bằng sessionStorage)
   4) Âm thanh phản hồi tổng hợp bằng Web Audio (tick, whoosh, quét tần số, keng)
   Không đụng vào logic đo của các bài test. Nhạc nền theo giờ máy, đặt trong assets/audio/:
     05:00-10:59 morning.mp3 · 11:00-14:59 noon.mp3 · 15:00-18:59 sunset.mp3 · 19:00-22:59 evening_party.mp3 · 23:00-04:59 midnight_zen.mp3
   Thiếu file của khung giờ thì nút loa báo đúng tên file đang thiếu. window.KD_BGM_SRC (nếu có) ép dùng một file duy nhất. */
(function(){
'use strict';
var MEM={};
function ls(k,d){try{var v=localStorage.getItem(k);return v===null?(k in MEM?MEM[k]:d):v}catch(e){return k in MEM?MEM[k]:d}}
function lsw(k,v){MEM[k]=String(v);try{localStorage.setItem(k,String(v))}catch(e){}}
function ss(k,d){try{var v=sessionStorage.getItem(k);return v===null?d:v}catch(e){return d}}
function ssw(k,v){try{sessionStorage.setItem(k,String(v))}catch(e){}}
var reduce=false;try{reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)}catch(e){}

var KEY='kdrive_user_data',D=null,badge=null,numEl=null,redBadge=null,redEl=null;
/* Bản v1: KHÔNG bán Coin bằng tiền thật. Đổi thành true (hoặc đặt window.KD_TOPUP_ENABLED=true trước khi nạp file này) khi đã có máy chủ ví và xác minh biên lai. */
var TOPUP_ENABLED=(window.KD_TOPUP_ENABLED===true);
var STARTERS=['pig'];   /* có sẵn từ đầu: nhân vật của bạn và Baby Boo (Kairos tới ngày 3, Lumina ngày 7 theo bảng máy chủ) */
function dayStr(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}

/* ---------- dữ liệu người dùng ---------- */
/* Chống can thiệp tầng 1 (chỉ phát hiện sửa tay, không phải bảo mật thật: mã nằm trong app thì ai cũng đọc được).
   Mỗi lần lưu ghi thêm: chữ ký (mã băm có muối) và một bản sao lưu. Lệch chữ ký thì KHÔNG xóa dữ liệu, mà quay về bản sao lưu gần nhất.
   Bảo vệ thật cho Coin mua bằng tiền thật phải do máy chủ giữ ví và xác minh biên lai (xem ghi chú bàn giao). */
var SIGKEY='kdrive_user_sig',BAKKEY='kdrive_user_backup',SALT='kd.v1.telepathy',restored=false,clockLocked=false,
  CLOCK_TOL=5*60*1000,CLOCK_MAX=7*86400000,EARN_CAP=70;
function h53(str,seed){var h1=0xdeadbeef^seed,h2=0x41c6ce57^seed,i,ch;
  for(i=0;i<str.length;i++){ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
function sign(raw){return h53(SALT+'|'+raw+'|'+raw.length,7)}
function readVerified(){var raw=ls(KEY,null),sig=ls(SIGKEY,null),b=null;
  if(raw===null)return null;
  if(sig===null||sign(raw)===sig)return raw;                 /* chưa có chữ ký (bản cũ) hoặc khớp: tin dùng */
  try{b=JSON.parse(ls(BAKKEY,'null'))}catch(e){}
  if(b&&typeof b.raw==='string'&&b.sig===sign(b.raw)){restored=true;try{window.kdBB&&kdBB('QUAY VỀ BẢN SAO: chữ ký dữ liệu lệch')}catch(e){}return b.raw}   /* lệch: quay về bản sao lưu hợp lệ */
  return raw}                                                /* không có bản sao lưu hợp lệ: giữ nguyên, không xóa, rồi ký lại */
function load(){
  var d=null;try{d=JSON.parse(readVerified()||'null')}catch(e){}
  if(!d||typeof d!=='object'){
    try{window.kdBB&&kdBB('KHÔNG đọc được kdrive_user_data: dùng dữ liệu mặc định (Coin 100)')}catch(e){}   /* lần đầu sau nâng cấp: lấy từ các khóa cũ */
    var lo=[],le={};try{lo=JSON.parse(ls('kdrive_owned_items','[]'))}catch(e){}try{le=JSON.parse(ls('kdrive_equipped','{}'))||{}}catch(e){}
    d={coins:parseInt(ls('kdrive_coin_balance','100'),10),owned_items:lo,equipped:le,last_active_date:ls('kdrive_last_active_date',''),
       last_reward_date:ls('kdrive_last_reward_date',''),streak_days:parseInt(ls('kdrive_streak','0'),10)}
  }
  var idMap={theme_cyber:'bg_cyber',stamp_seal:'stamp_old'},mAlias={hero:'pig',heo:'pig',meo_mecha:'cat_mecha',cao_luong_tu:'fox_quantum'};
  var o=(Array.isArray(d.owned_items)?d.owned_items:[]).map(function(x){return idMap[x]||x}).filter(function(x,i,a){return typeof x==='string'&&x!=='prop_boba'&&a.indexOf(x)===i});
  var known=function(x){return typeof KD_MASCOTS==='undefined'||!!KD_MASCOTS[x]};   /* trang bài đo chưa nạp kho linh vật: giữ nguyên */
  var om=(Array.isArray(d.owned_mascots)?d.owned_mascots:[]).map(function(x){return mAlias[x]||x}).concat(STARTERS).concat(o.indexOf('hac_long')>=0?['hac_long']:[]).filter(function(x,i,a){return known(x)&&a.indexOf(x)===i});
  var eq=(d.equipped&&typeof d.equipped==='object')?d.equipped:{},am=mAlias[d.active_mascot]||d.active_mascot||mAlias[eq.mascot]||eq.mascot;
  var pk=ls('kdrive_companion_pick','');   /* trạm điều phối chỉ ghi ý định chọn bạn đồng hành (không đụng dữ liệu có chữ ký); lõi này xác nhận rồi mới áp dụng */
  if(pk){pk=mAlias[pk]||pk;if(om.indexOf(pk)>=0)am=pk;try{localStorage.removeItem('kdrive_companion_pick')}catch(e){}delete MEM['kdrive_companion_pick']}
  delete eq.mascot;
  /* chuyển món đồ đeo cũ từ ô sticker sang ô riêng (kính, mũ, hào quang) để đeo chung được */
  (function(){var MV={st_vr:'glass',st_headband:'hat',st_crown_ice:'hat',st_aura:'aura'};if(eq.sticker&&MV[eq.sticker]){if(!eq[MV[eq.sticker]])eq[MV[eq.sticker]]=eq.sticker;eq.sticker=''}})();
  var c=parseInt(d.coins,10);
  return {schema_version:1,user_id:d.user_id||'local_guest',coins:isNaN(c)?100:Math.max(0,c),coins_red:Math.max(0,parseInt(d.coins_red,10)||0),wal:(d.wal&&typeof d.wal==='object'&&!Array.isArray(d.wal))?d.wal:{},owned_items:o,owned_mascots:om,
    active_mascot:om.indexOf(am)>=0?am:'pig',equipped:eq,last_active_date:d.last_active_date||'',last_reward_date:d.last_reward_date||'',
    streak_days:parseInt(d.streak_days,10)||0,
    sweat:Math.max(0,parseInt(d.sweat,10)||0),act_days:Math.max(0,parseInt(d.act_days,10)||0),honor:(Array.isArray(d.honor)?d.honor:[]).filter(function(x,i,r){return /^hv\d{1,2}$/.test(x)&&r.indexOf(x)===i}),honor_eq:(Array.isArray(d.honor_eq)?d.honor_eq:[]).filter(function(x,i,r){return /^hv\d{1,2}$/.test(x)&&r.indexOf(x)===i}),warden:d.warden===1?1:0,warden_vip:d.warden_vip===1?1:0,warden_pend:d.warden_pend===1?1:0,spent:Math.max(0,Math.round(Number(d.spent)||0)),work_closed:(typeof d.work_closed==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.work_closed))?d.work_closed:'',
    clock_last_seen:Math.max(0,Number(d.clock_last_seen)||0),earned_date:d.earned_date||'',earn_log:(d.earn_log&&typeof d.earn_log==='object'&&!Array.isArray(d.earn_log))?d.earn_log:{},earned_today:Math.max(0,parseInt(d.earned_today,10)||0),self_today:Math.max(0,parseInt(d.self_today,10)||0),once:(d.once&&typeof d.once==='object'&&!Array.isArray(d.once))?d.once:{},sub:(d.sub&&typeof d.sub==='object'&&/^t[1-4]$/.test(d.sub.tier)&&/^\d{4}-\d\d-\d\d$/.test(d.sub.end||'')&&/^\d{4}-\d\d-\d\d$/.test(d.sub.start||''))?{tier:d.sub.tier,start:d.sub.start,end:d.sub.end,auto:d.sub.auto===true,renewed:Math.max(0,parseInt(d.sub.renewed,10)||0)}:null,dien_tier:(function(o){var r={};if(o&&typeof o==='object'&&!Array.isArray(o))['ti_39','ti_79','ti_99'].forEach(function(k){if(/^(gold|plat|basic)$/.test(o[k]))r[k]=o[k]});return r})(d.dien_tier),dragon_border:/^(NORMAL|SILVER|GOLD|QUANTUM_SUPREME)$/.test(d.dragon_border)?d.dragon_border:'',god_realm:d.god_realm===1?1:0,god_form:/^(tam_long|thu_ho|long_vuong|bach_long)$/.test(d.god_form)?d.god_form:'',god_chose:d.god_chose===1?1:0,hl_src:/^(dai|dien)$/.test(d.hl_src)?d.hl_src:'',god_forms:(Array.isArray(d.god_forms)?d.god_forms:[]).filter(function(x,i,r){return /^(tam_long|thu_ho|long_vuong|bach_long)$/.test(x)&&r.indexOf(x)===i}),perk_haptic:d.perk_haptic===1?1:0,perk_theme_sumie:d.perk_theme_sumie===1?1:0,offer:d.offer===true,dai:(function(o){var r={};if(o&&typeof o==='object'&&!Array.isArray(o))['hk1','hk2','hk3','hk4','hk5'].forEach(function(k){var n=parseInt(o[k],10);if(n>0)r[k]=n});return r})(d.dai),extra:(d.extra&&typeof d.extra==='object'&&/^\d{4}-\d\d$/.test(d.extra.m||''))?{m:d.extra.m,c:Math.max(0,parseInt(d.extra.c,10)||0),pm:/^\d{4}-\d\d$/.test(d.extra.pm||'')?d.extra.pm:'',pc:Math.max(0,parseInt(d.extra.pc,10)||0)}:null,prev:(d.prev&&typeof d.prev==='object'&&typeof d.prev.date==='string'&&d.prev.earn_log&&typeof d.prev.earn_log==='object'&&!Array.isArray(d.prev.earn_log))?{date:d.prev.date,earned_today:Math.max(0,parseInt(d.prev.earned_today,10)||0),earn_log:d.prev.earn_log}:null};
}
/* Hàng đợi thành tựu: mọi trang đều đẩy vào được; Trạm điều phối (shared/kd_achieve.js) hiện bảng hologram, mỗi thành tựu đúng một lần. */
window.kdAchPush=function(id,title,body,art){try{var L=localStorage,all=JSON.parse(L.getItem('kd_ach_all')||'[]'),q=JSON.parse(L.getItem('kd_ach_q')||'[]');if(all.indexOf(id)>=0)return false;all.push(id);if(all.length>400)all=all.slice(-400);q.push({id:id,t:title,b:body,a:art||'core'});L.setItem('kd_ach_all',JSON.stringify(all));L.setItem('kd_ach_q',JSON.stringify(q.slice(-30)));return true}catch(e){return false}};
window.kdAchChar=function(id,days){try{var m=window.KD_MASCOTS&&KD_MASCOTS[id];if(!m||id==='kuro')return;var pr=m.price||0;
  if(m.auto)kdAchPush('char:'+id,'BẠN MỚI: '+m.name.toUpperCase(),'Ngày Vô Ngã '+days+': '+m.name+' đã đồng hành cùng bạn. Vào "Đổi nhân vật" để chọn bạn ấy.','core');
  else kdAchPush('char:'+id,m.name.toUpperCase()+' ĐÃ MỞ KHÓA','Bạn đạt '+days+' ngày Vô Ngã nên đủ điều kiện nhận '+m.name+'. Vào "Đổi nhân vật" và mở bằng '+pr.toLocaleString('vi-VN')+' Coin.','core')}catch(e){}};
D=load();
/* CHẾ ĐỘ THỬ (chỉ để anh thử): tự nạp Coin đã khóa bằng KD_TEST_COINS=false (xem dưới).
   Trang cửa hàng cũng coi như đã đủ 99 ngày Vô Ngã (cổng VIP không chặn khi thử).
   TRƯỚC KHI PHÁT HÀNH: đặt KD_TEST_RICH = false. */
window.KD_TEST_RICH=false;   /* ĐÃ TẮT chế độ thử: không còn nút TEST, không tự nạp Coin, không giả 99 ngày. Tài khoản thử của anh dùng KD_BOSS_SEED bên dưới. */
var __noRich=false;try{__noRich=localStorage.getItem('kd_dev_norich')==='1'}catch(e){}
window.KD_TEST_COINS=false;   /* tự nạp 999.999 Coin khi dưới 500.000 (chế độ thử, chỉ chạy khi KD_TEST_RICH=true). Đang tắt. */
if(window.KD_TEST_RICH&&window.KD_TEST_COINS&&!__noRich&&D.coins<500000)D.coins=999999;
/* ===== TÀI KHOẢN THỬ CỦA ANH (chỉ chạy MỘT LẦN trên mỗi máy): 1.000.000 Coin + 99 ngày Vô Ngã ẢO (99 ngày liền trước hôm nay).
   Từ hôm nay là ngày thứ 100 và là dữ liệu thật. Các ngày ảo có cờ sd:1 trong 'kdrive_mushin_log' nên KHÔNG vào xếp hạng và không tính chuỗi.
   TRƯỚC KHI PHÁT HÀNH: đặt KD_BOSS_SEED = false (người chơi thật không được tặng gì). */
window.KD_BOSS_SEED=false;   /* ĐÃ TẮT cho bản phát hành: người chơi thật không được tặng gì, không có nút Reset test / Mở 9 bạn / Vô Ngã 99 */
if(window.KD_BOSS_SEED){try{
  if(localStorage.getItem('kd_boss_seed')!=='1'){
    var _lg=[];try{_lg=JSON.parse(localStorage.getItem('kdrive_mushin_log')||'[]');if(!Array.isArray(_lg))_lg=[]}catch(e){_lg=[]}
    var _have={};_lg.forEach(function(e){if(e&&e.d)_have[e.d]=1});
    function _dk(t){var p=function(n){return String(n).padStart(2,'0')};return t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate())}
    for(var _i=99;_i>=1;_i--){var _t=new Date();_t.setHours(12,0,0,0);_t.setDate(_t.getDate()-_i);var _k=_dk(_t);if(!_have[_k])_lg.push({d:_k,m:'A',v:true,x:0,sd:1})}
    _lg.sort(function(a,b){return a.d<b.d?-1:1});
    localStorage.setItem('kdrive_mushin_log',JSON.stringify(_lg));
    D.coins=Math.max(D.coins||0,1000000);save();
    localStorage.setItem('kd_boss_seed','1');
  }
}catch(e){}}
/* ===== RESET DỮ LIỆU TEST (chỉ có khi KD_BOSS_SEED=true; nút nhỏ "Reset test" ở Trạm Điều Phối). Về ban đầu: Coin đỏ 0, Coin vàng 0, gỡ 99 ngày Vô Ngã ảo,
   khóa lại 6 nhân vật shop + Hắc Long Thần + vảy + dấu ấn; chỉ còn Hạ Vy, Baby Boo, Kairos. GIỮ NGUYÊN lịch sử điểm, thời gian, nhật ký bài tập/việc nhà. ===== */
/* TEST: mở đủ 9 bạn đồng hành để xem (chỉ khi KD_BOSS_SEED=true). Nút "Mở 9 bạn" ở Trạm Điều Phối gọi hàm này. */
function unlockAllTest(){
  if(!window.KD_BOSS_SEED||!D)return false;
  if(!Array.isArray(D.owned_mascots))D.owned_mascots=[];
  FULL9.forEach(function(x){if(D.owned_mascots.indexOf(x)<0)D.owned_mascots.push(x)});
  try{localStorage.setItem('kd_test_unlock_all','1')}catch(e){}   /* cờ để bước khóa lại theo ngày Vô Ngã không gỡ 9 bạn vừa mở thử */
  save();return true;
}
/* TEST: nạp lại 99 ngày Vô Ngã ẢO (99 ngày liền trước hôm nay, cờ sd:1 nên không vào xếp hạng, không tính chuỗi). Dùng sau "Reset test". Nút "Vô Ngã 99" ở Trạm Điều Phối gọi hàm này. */
function seedMushin99Test(){
  if(!window.KD_BOSS_SEED)return false;
  try{
    var lg=[];try{lg=JSON.parse(localStorage.getItem('kdrive_mushin_log')||'[]');if(!Array.isArray(lg))lg=[]}catch(e){lg=[]}
    var have={};lg.forEach(function(e){if(e&&e.d)have[e.d]=1});
    var p=function(n){return String(n).padStart(2,'0')};
    for(var i=99;i>=1;i--){var t=new Date();t.setHours(12,0,0,0);t.setDate(t.getDate()-i);var k=t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate());if(!have[k])lg.push({d:k,m:'A',v:true,x:0,sd:1})}
    lg.sort(function(a,b){return a.d<b.d?-1:1});
    localStorage.setItem('kdrive_mushin_log',JSON.stringify(lg));
    localStorage.setItem('kd_boss_seed','1');localStorage.setItem('kd_ht_open','1');
    return true;
  }catch(e){return false}
}
function resetTestData(){
  if(!window.KD_BOSS_SEED||!D)return false;
  try{window.kdBB&&kdBB('Reset test (nút)')}catch(e){}
  try{Object.keys(localStorage).filter(function(k){return k.indexOf('p2_')===0||k==='kd_part_done'||k==='kdrive_graduated'||k==='kd_ht_open'||k==='kd_mushin_fx_day'}).forEach(function(k){localStorage.removeItem(k)})}catch(e){}
  try{localStorage.removeItem('kd_test_unlock_all')}catch(e){}
  D.coins=0;D.coins_red=0;D.wal={};
  var keep=['pig','kairos'];
  D.owned_mascots=(D.owned_mascots||[]).filter(function(x){return keep.indexOf(x)>=0});
  keep.forEach(function(x){if(D.owned_mascots.indexOf(x)<0)D.owned_mascots.push(x)});
  D.owned_items=(D.owned_items||[]).filter(function(x){return !/^(hac_long|ti_|vay_|hk\d|dai|god_|tam_long|thu_ho|long_vuong|bach_long|lumina|aether|cat_mecha|fox_quantum|lion_zen|dragon_gold)/.test(String(x))});
  D.hl_src='';D.god_forms=[];D.char_tier={};
  if(D.equipped&&D.equipped.mascot&&keep.indexOf(D.equipped.mascot)<0)D.equipped.mascot='pig';if(D.active_mascot&&keep.indexOf(D.active_mascot)<0)D.active_mascot='pig';
  try{var lg=JSON.parse(localStorage.getItem('kdrive_mushin_log')||'[]');if(Array.isArray(lg))localStorage.setItem('kdrive_mushin_log',JSON.stringify(lg.filter(function(e){return !(e&&e.sd)})))}catch(e){}
  try{localStorage.setItem('kd_boss_seed','1')}catch(e){}
  save();paintRed();try{if(badge)badge.querySelector('b,span')}catch(e){}
  return true}
/* CÔNG CỤ TEST (chỉ hiện khi KD_TEST_RICH=true): nút nhỏ "T" góc dưới trái. Tự biến mất khi phát hành. */
if(window.KD_TEST_RICH){(function(){
  var KEEP={kd_dev_norich:1,kd_dev_bak:1};
  function mine(k){return /^(kdrive|kd_|train_)/i.test(k)&&!KEEP[k]}
  /* sao lưu tài khoản gốc TRƯỚC khi xóa. Đã có bản sao lưu thì giữ nguyên bản đó (không ghi đè bằng dữ liệu test). Sao lưu lỗi thì KHÔNG xóa. */
  function snap(){
    try{
      if(localStorage.getItem('kd_dev_bak'))return true;
      var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(mine(k))o[k]=localStorage.getItem(k)}
      localStorage.setItem('kd_dev_bak',JSON.stringify({t:Date.now(),d:o}));
      return !!localStorage.getItem('kd_dev_bak');
    }catch(e){return false}
  }
  function wipe(){
    if(!snap()){alert('Không sao lưu được tài khoản gốc (hết bộ nhớ). Em không xóa gì cả.');return false}
    try{var ks=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(mine(k))ks.push(k)}ks.forEach(function(k){localStorage.removeItem(k)})}catch(e){}
    try{localStorage.setItem('kd_dev_norich','1')}catch(e){}
    window.__kdFrozen=true;return true;
  }
  function restore(){
    var bk=null;try{bk=JSON.parse(localStorage.getItem('kd_dev_bak')||'null')}catch(e){}
    if(!bk||!bk.d){alert('Chưa có bản sao lưu tài khoản gốc.');return false}
    window.__kdFrozen=true;   /* chặn trang tự ghi đè dữ liệu test lên bản vừa khôi phục */
    try{var ks=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(mine(k))ks.push(k)}ks.forEach(function(k){localStorage.removeItem(k)})}catch(e){}
    try{Object.keys(bk.d).forEach(function(k){localStorage.setItem(k,bk.d[k])})}catch(e){alert('Khôi phục lỗi giữa chừng: '+e);return false}
    try{localStorage.setItem('kd_dev_norich','1');localStorage.removeItem('kd_dev_bak')}catch(e){}   /* norich: giữ đúng số Coin gốc, không bơm 999.999 */
    return true;
  }
  /* kiểm tra đường dữ liệu đồng hồ: đọc 24 giờ nhịp tim, HRV, bước chân từ Health Connect, chỉ đọc, không ghi gì */
  function hcCheck(out){
    var H=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Health,L=[];
    function say(t){L.push(t);out.textContent=L.join('\n')}
    out.style.display='block';out.textContent='';
    if(!H){say('Không có plugin Health (đang chạy trên trình duyệt). Chạy trên bản Android.');return}
    var now=new Date(),from=new Date(now.getTime()-24*36e5);
    function rd(t,lim){return Promise.resolve(H.readSamples({sampleName:t,dataType:t,startDate:from.toISOString(),endDate:now.toISOString(),limit:lim})).then(function(r){return (r&&(r.samples||r.values))||[]})}
    function tm(x){var d=new Date(x.startDate||x.endDate);return isNaN(d)?'?':('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
    function src(a){var m={};a.forEach(function(x){var n=String(x.sourceName||x.packageName||x.device||'?');m[n]=(m[n]||0)+1});return Object.keys(m).map(function(k){return k+' ×'+m[k]}).join(', ')||'-'}
    function stat(a){var v=a.map(function(x){return +x.value}).filter(function(n){return n>0}).sort(function(p,q){return p-q});if(!v.length)return '';var sum=v.reduce(function(p,q){return p+q},0);return 'min '+v[0]+' / giữa '+v[v.length>>1]+' / max '+v[v.length-1]+' / tb '+(sum/v.length).toFixed(1)}
    function hours(a){var h={};a.forEach(function(x){var d=new Date(x.startDate||x.endDate);if(!isNaN(d))h[d.getHours()]=(h[d.getHours()]||0)+1});return Object.keys(h).sort(function(p,q){return p-q}).map(function(k){return k+'h:'+h[k]}).join(' ')||'-'}
    say('Đang xin quyền đọc…');
    var asked=Promise.resolve(H.requestAuthorization({read:['heartRate','heartRateVariability','steps']})).then(function(){return 'full'},function(e){
      say('Xin quyền HRV lỗi: '+(e&&e.message||e)+'\n(plugin bản này có thể chưa hỗ trợ HRV, cần cập nhật plugin rồi build lại)');
      return Promise.resolve(H.requestAuthorization({read:['heartRate','steps']})).then(function(){return 'nohrv'},function(e2){say('Xin quyền nhịp tim cũng lỗi: '+(e2&&e2.message||e2));return 'none'});
    });
    asked.then(function(mode){
      if(mode==='none')return;
      return rd('heartRate',3000).then(function(a){
        say('\n== NHỊP TIM 24h ==\nSố mẫu: '+a.length+'\n'+(stat(a)?stat(a)+'\n':'')+'Nguồn: '+src(a)+'\nMẫu theo giờ: '+hours(a));
        if(a.length)say('Mẫu gần nhất: '+tm(a[a.length-1])+' = '+a[a.length-1].value)
      },function(e){say('Đọc nhịp tim lỗi: '+(e&&e.message||e))}).then(function(){
        if(mode!=='full'){say('\n== HRV == bỏ qua (chưa xin được quyền)');return}
        return rd('heartRateVariability',1000).then(function(a){
          say('\n== HRV 24h ==\nSố mẫu: '+a.length+'\n'+(stat(a)?stat(a)+' (ms)\n':'')+'Nguồn: '+src(a)+'\nMẫu theo giờ: '+hours(a));
          a.slice(-8).forEach(function(x){say('  '+tm(x)+'  '+x.value+' ms')});
          if(!a.length)say('→ KHÔNG có mẫu HRV nào trong 24h. Samsung có thể chưa chia sẻ HRV sang Health Connect.');
          else if(a.length<6)say('→ Có HRV nhưng thưa ('+a.length+' mẫu/24h): chưa đủ để bắt stress ban ngày.');
          else say('→ HRV khá dày, dùng được làm tín hiệu phụ.');
        },function(e){say('Đọc HRV lỗi: '+(e&&e.message||e))});
      }).then(function(){
        return rd('steps',3000).then(function(a){var t=0;a.forEach(function(x){t+=parseInt(x.value||0,10)});say('\n== BƯỚC CHÂN 24h ==\nSố mẫu: '+a.length+', tổng '+t+'\nNguồn: '+src(a))},function(e){say('Đọc bước lỗi: '+(e&&e.message||e))});
      });
    });
  }
  function mk(){
    if(document.getElementById('kd-tst'))return;
    var hasBak=false;try{hasBak=!!localStorage.getItem('kd_dev_bak')}catch(e){}
    var b=document.createElement('div');b.id='kd-tst';
    b.style.cssText='position:fixed;left:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);z-index:2147483000;font:700 12px system-ui';
    b.innerHTML='<button id="kd-tst-t" style="min-width:52px;height:34px;padding:0 10px;border-radius:17px;border:2px solid #fff;background:#e8590c;color:#fff;font-weight:800;opacity:.92;box-shadow:0 2px 10px rgba(0,0,0,.5)">TEST</button><div id="kd-tst-m" style="display:none;margin-bottom:6px;background:#111;color:#fff;border:1px solid #666;border-radius:10px;padding:8px;width:240px;max-width:86vw"><button data-a="new" style="display:block;width:100%;margin:3px 0;padding:8px;border-radius:8px">Người chơi mới (xóa sạch, 100 Coin)</button><button data-a="rich" style="display:block;width:100%;margin:3px 0;padding:8px;border-radius:8px">Bật lại chế độ giàu (999.999)</button><button data-a="coin" style="display:block;width:100%;margin:3px 0;padding:8px;border-radius:8px">Đặt Coin về 500</button><button data-a="mil" style="display:block;width:100%;margin:3px 0;padding:8px;border-radius:8px;background:#5a4300;color:#ffe9b0">Nạp 1.000.000 Coin</button><button data-a="hc" style="display:block;width:100%;margin:3px 0;padding:8px;border-radius:8px;background:#1b3a5c;color:#fff">Kiểm tra nhịp tim + HRV 24h</button>'+(hasBak?'<button data-a="back" style="display:block;width:100%;margin:8px 0 3px;padding:10px;border-radius:8px;border:2px solid #3fb89a;background:#0f3d33;color:#fff">↩ Khôi phục tài khoản gốc</button>':'')+'<pre id="kd-tst-o" style="display:none;margin:6px 0 0;padding:6px;border-radius:6px;background:#000;color:#9fe;font:10px/1.35 ui-monospace,monospace;white-space:pre-wrap;max-height:42vh;overflow:auto"></pre></div>';
    document.body.appendChild(b);
    b.querySelector('#kd-tst-t').onclick=function(){var m=b.querySelector('#kd-tst-m');m.style.display=m.style.display==='none'?'block':'none'};
    b.querySelector('#kd-tst-m').onclick=function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-a');if(!a)return;
      if(a==='new'){if(wipe())location.reload();return}
      if(a==='back'){if(restore())location.reload();return}
      if(a==='hc'){hcCheck(b.querySelector('#kd-tst-o'));return}
      if(a==='rich'){try{localStorage.removeItem('kd_dev_norich')}catch(x){}location.reload();return}
      if(a==='mil'){try{D.coins=1000000;save()}catch(x){}location.reload();return}
      if(a==='coin'){try{localStorage.setItem('kd_dev_norich','1')}catch(x){}try{D.coins=500;save()}catch(x){}location.reload()}};
  }
  if(document.body)mk();else document.addEventListener('DOMContentLoaded',mk);
})()}
/* chống lùi giờ máy: nhớ mốc thời gian lớn nhất đã thấy. Lùi quá 5 phút (và không quá 7 ngày) thì tạm khóa phí/thưởng theo ngày.
   Lùi hơn 7 ngày coi như đồng hồ từng bị đặt sai (vd. pin cạn) nên lấy mốc mới, tránh khóa người dùng thật quá lâu. */
function checkClock(){var now=Date.now(),gap=(D.clock_last_seen||0)-now;
  if(gap>CLOCK_MAX){D.clock_last_seen=now;clockLocked=false}else clockLocked=gap>CLOCK_TOL;return clockLocked}
function save(){if(window.__kdFrozen)return;checkClock();var now=Date.now();if(!clockLocked&&now>(D.clock_last_seen||0))D.clock_last_seen=now;
  var raw=JSON.stringify(D),sg=sign(raw);lsw(KEY,raw);lsw(SIGKEY,sg);lsw(BAKKEY,JSON.stringify({raw:raw,sig:sg}));
  lsw('kdrive_companion',D.active_mascot||'pig')}   /* bản sao chỉ-đọc cho trạm điều phối hiển thị */
save();
try{document.cookie='kd_alive=1; max-age=31536000; path=/'}catch(e){}   /* dấu còn-sống để hộp đen biết nếu bộ nhớ bị hệ thống xóa */

/* ---------- âm thanh phản hồi (Web Audio, không tốn dung lượng) ---------- */
var ctx=null,master=null;
function initAudio(){try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.9;master.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume();master.gain.value=.9*sfxScale()}catch(e){}}
['pointerdown','pointerup','touchstart','touchend','mousedown','click','keydown'].forEach(function(e){window.addEventListener(e,initAudio,{passive:true})});
function live(){return ctx&&ctx.state==='running'}
function tone(type,f0,f1,t0,dur,vol,dest){var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t0);
  if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.006);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
  o.connect(g);g.connect(dest||master);o.start(t0);o.stop(t0+dur+.02);return o}
var sfx={
  tick:function(){if(!live())return;var t=ctx.currentTime;tone('sine',1900,1500,t,.045,.07)},               /* blip vi mạch nhẹ */
  whoosh:function(){if(!live())return;var t=ctx.currentTime,len=Math.floor(ctx.sampleRate*.28),b=ctx.createBuffer(1,len,ctx.sampleRate),a=b.getChannelData(0),i;
    for(i=0;i<len;i++)a[i]=(Math.random()*2-1)*(1-i/len);
    var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='bandpass';f.Q.value=1.4;
    f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(3200,t+.24);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.06);g.gain.exponentialRampToValueAtTime(.0001,t+.28);
    s.connect(f);f.connect(g);g.connect(master);s.start(t)},                                                  /* gió cơ học khi xoay đồ */
  sweep:function(ms){if(!live())return;var t=ctx.currentTime,d=Math.max(.3,(ms||1200)/1000),o=ctx.createOscillator(),g=ctx.createGain();   /* quét tần số theo vạch % */
    o.type='triangle';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(980,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.05);g.gain.setValueAtTime(.05,t+d-.05);g.gain.exponentialRampToValueAtTime(.0001,t+d+.08);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.1)},
  keng:function(){if(window.KDSfx&&KDSfx.play('coin'))return;if(!live())return;var t=ctx.currentTime;                                                        /* tiền vàng */
    tone('sine',1318,1318,t,.5,.11);tone('sine',1760,1760,t+.07,.55,.1);tone('sine',2637,2637,t,.18,.04)},
  low:function(){if(!live())return;var t=ctx.currentTime;tone('sine',520,330,t,.16,.08)},                      /* trừ coin */
  /* nạp năng lượng cho vòng %: quét lên + tiếng tách theo nhịp vạch chạy + tiếng "ting" khi tới đích (pct càng cao càng nhiều nhịp) */
  charge:function(ms,pct){if(!live())return;var t=ctx.currentTime,d=Math.max(.4,(ms||1200)/1000),n=Math.max(4,Math.round(4+(pct||50)/8)),i;
    var o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(200,t);o.frequency.exponentialRampToValueAtTime(260+(pct||50)*8,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.06,t+.06);g.gain.setValueAtTime(.06,t+d-.06);g.gain.exponentialRampToValueAtTime(.0001,t+d+.05);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.08);
    for(i=1;i<=n;i++){var ti=t+d*i/(n+1);tone('square',700+i*90,700+i*90,ti,.03,.025)}
    tone('sine',1318,1318,t+d,.45,.09);tone('sine',1976,1976,t+d+.06,.5,.07);tone('sine',2637,2637,t+d+.06,.2,.03)}
};
/* chạy fn khi âm thanh đã được mở khóa (trình duyệt chỉ mở sau một lần chạm) */
function whenLive(fn){initAudio();if(live()){fn();return}try{ctx&&ctx.resume().then(function(){if(live())fn()})}catch(e){}}

/* ---------- giao diện: huy hiệu ví + loa ---------- */
var css='#kd-wallet{position:fixed;top:calc(8px + env(safe-area-inset-top,0px));right:calc(10px + env(safe-area-inset-right,0px));z-index:500;display:flex;gap:6px;align-items:center;font-family:"Be Vietnam Pro",system-ui,sans-serif}'
+'#kd-coin{display:flex;align-items:center;gap:7px;height:34px;padding:0 12px 0 8px;border-radius:99px;background:#3B2A44;color:#FFD84D;border:1.5px solid #F6C76B;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.25);-webkit-tap-highlight-color:transparent}'
+'#kd-red{display:flex;align-items:center;gap:6px;height:34px;padding:0 11px 0 7px;border-radius:99px;background:#3B2A44;color:#FF8A8A;border:1.5px solid #E05A5A;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}#kd-red i{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFB0B0,#E05A5A 55%,#A82020);border:1.5px solid #6E1414;flex:none}#kd-wallet.kd-busy #kd-red{display:none}'
+'#kd-wallet{transition:opacity .25s}#kd-wallet.kd-hide{opacity:0;pointer-events:none}#kd-coin.static{cursor:default}'
+'#kd-wallet.kd-busy #kd-coin{display:none}#kd-wallet.kd-busy #kd-snd{opacity:.85;box-shadow:0 2px 6px rgba(0,0,0,.2)}#kd-wallet.kd-busy #kd-snd.off{opacity:.6}'
+'#kd-coin i{width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF6C8,#F6C76B 55%,#C98A1E);border:1.5px solid #8A5A12;box-shadow:inset 0 -2px 0 rgba(138,90,18,.35);flex:none}'
+'#kd-snd{width:34px;height:34px;border-radius:50%;background:#3B2A44;color:#FFD84D;border:1.5px solid #F6C76B;display:grid;place-items:center;padding:0;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.25);-webkit-tap-highlight-color:transparent}'
+'#kd-snd svg{width:18px;height:18px}#kd-snd.off{opacity:.65}#kd-snd.miss{opacity:.4}'
+'#kd-coin.bump{animation:kdBump .42s ease}#kd-coin.shake{animation:kdShake .4s ease}'
+'@keyframes kdBump{0%{transform:scale(1)}40%{transform:scale(1.12)}100%{transform:scale(1)}}'
+'@keyframes kdShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}'
+'.kd-fly{position:absolute;right:calc(100% + 8px);top:8px;font-size:15px;font-weight:800;pointer-events:none;white-space:nowrap;animation:kdFly 1.5s ease-out forwards}'
+'.kd-fly.minus{color:#FF6B6B;text-shadow:0 1px 0 rgba(0,0,0,.35)}'
+'.kd-fly.plus{color:#FFE45E;text-shadow:0 0 6px #FFD84D,0 0 14px #F6A81E,0 1px 0 rgba(0,0,0,.4)}'
+'@keyframes kdFly{0%{opacity:0;transform:translateY(8px)}15%{opacity:1}100%{opacity:0;transform:translateY(-12px)}}'
+'#kd-toast{position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom,0px));transform:translate(-50%,16px);background:#3B2A44;color:#fff;padding:10px 16px;border-radius:99px;font:600 13px "Be Vietnam Pro",system-ui,sans-serif;z-index:600;opacity:0;pointer-events:none;transition:.25s;max-width:86vw;text-align:center}'
+'#kd-toast.on{opacity:1;transform:translate(-50%,0)}'
+'#kd-tu{position:fixed;inset:0;z-index:550;display:none;align-items:flex-end;justify-content:center;background:rgba(32,16,44,.6);padding:0 0 env(safe-area-inset-bottom,0px);font-family:"Be Vietnam Pro",system-ui,sans-serif}'
+'#kd-tu.on{display:flex}.kd-tu-open #kd-wallet{z-index:560}'
+'.kd-tu-card{width:100%;max-width:440px;max-height:90vh;overflow-y:auto;background:#FFFBF3;color:#3B2A44;border-radius:22px 22px 0 0;padding:18px 16px 16px;box-shadow:0 -10px 40px rgba(0,0,0,.35);animation:kdUp .28s ease}'
+'@media (min-width:600px){#kd-tu{align-items:center}.kd-tu-card{border-radius:22px;max-height:86vh}}'
+'@keyframes kdUp{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}'
+'.kd-tu-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 4px}.kd-tu-h h2{margin:0;font-size:19px;font-weight:800}'
+'.kd-tu-x{width:44px;height:44px;margin:-8px -8px -8px 0;border:0;background:none;color:#3B2A44;font-size:22px;cursor:pointer;border-radius:50%}'
+'.kd-tu-sub{margin:0 0 10px;font-size:12.5px;line-height:1.45;color:#6B5A74}'
+'.kd-tu-low{margin:0 0 10px;padding:9px 12px;border-radius:12px;background:#FFE9E6;color:#A12D22;font-size:13px;font-weight:600;line-height:1.4}'
+'.kd-packs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 10px}'
+'.kd-pack{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;width:100%;padding:12px 8px 10px;border-radius:18px;border:2px solid var(--pc);background:linear-gradient(180deg,var(--pb) 0%,#fff 72%);color:#3B2A44;font:inherit;text-align:center;cursor:pointer;overflow:hidden;-webkit-tap-highlight-color:transparent;box-shadow:0 4px 0 var(--pc)}'
+'.kd-pack:active{transform:translateY(2px);box-shadow:0 2px 0 var(--pc)}.kd-pack:focus-visible,.kd-tu-x:focus-visible,.kd-btn:focus-visible{outline:3px solid #3A8DFF;outline-offset:2px}'
+'.kd-pack .art{width:100%;max-width:120px;height:auto;display:block;margin:2px auto 0}'
+'.kd-pack .amt{font-size:20px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:5px}.kd-pack .amt i{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF6C8,#F6C76B 55%,#C98A1E);border:1.5px solid #8A5A12;flex:none}'
+'.kd-pack .bon{font-size:11.5px;font-weight:800;color:#fff;background:#1FA463;border-radius:99px;padding:2px 8px;margin:2px 0}.kd-pack .bon.no{visibility:hidden}'
+'.kd-pack .nm{font-size:12.5px;font-weight:700;color:#5B4A66;margin-top:2px}'
+'.kd-pack .pr{margin-top:6px;width:100%;padding:7px 0;border-radius:99px;background:var(--pc);color:#fff;font-weight:800;font-size:14px;font-variant-numeric:tabular-nums}'
+'.kd-rib{position:absolute;top:10px;right:-30px;transform:rotate(35deg);width:110px;padding:3px 0;background:#FF4D6D;color:#fff;font-size:10px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;box-shadow:0 2px 4px rgba(0,0,0,.2)}'
+'.kd-pack.vip{box-shadow:0 4px 0 var(--pc),0 0 0 3px rgba(246,168,30,.25),0 0 22px rgba(246,168,30,.45)}.kd-pack.vip .kd-rib{background:linear-gradient(90deg,#B8860B,#F6C24B,#B8860B);color:#3B2A44}'
+'.kd-pack.vip::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);animation:kdShine 2.8s ease-in-out infinite;pointer-events:none}'
+'@keyframes kdShine{0%,55%{left:-60%}100%{left:130%}}'
+'@media (prefers-reduced-motion:reduce){.kd-pack.vip::after{animation:none;display:none}}'
+'.kd-tu-foot{display:flex;flex-direction:column;gap:8px;margin-top:6px;font-size:12.5px;color:#6B5A74;line-height:1.45}'
+'.kd-row{display:flex;gap:8px}.kd-btn{flex:1;min-height:46px;border-radius:14px;border:1.5px solid #3B2A44;background:#fff;color:#3B2A44;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;padding:0 14px}'
+'.kd-btn.pri{background:#3B2A44;color:#FFD84D}.kd-btn[disabled]{opacity:.55;cursor:default}'
+'.kd-tu-sum{margin:8px 0 10px;padding:14px;border-radius:16px;background:#fff;border:1.5px solid #E8DCC8;font-size:14px;line-height:1.55}.kd-tu-sum b{font-size:16px}'
+'.kd-tu-ok{text-align:center;padding:12px 0 4px}.kd-tu-ok .big{font-size:34px;font-weight:800;color:#C98A1E;margin:4px 0}'
+'@media (prefers-reduced-motion:reduce){.kd-tu-card{animation:none}}'
+'@media (prefers-reduced-motion:reduce){#kd-coin.bump,#kd-coin.shake{animation:none}.kd-fly{animation-duration:.01s}}';
var ICON_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
var ICON_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
var wallet=null,sndBtn=null,toastEl=null;
function toast(msg){if(!toastEl){toastEl=document.createElement('div');toastEl.id='kd-toast';toastEl.setAttribute('role','status');document.body.appendChild(toastEl)}
  toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(function(){toastEl.classList.remove('on')},2400)}
function fmt(c){return c+' Coin'}
function setNum(n){if(numEl)numEl.textContent=fmt(n)}
function rollTo(from,to){if(!numEl)return;if(reduce||from===to){setNum(to);return}
  var t0=performance.now(),dur=Math.min(900,300+Math.abs(to-from)*14);
  (function step(now){var p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);setNum(Math.round(from+(to-from)*e));if(p<1)requestAnimationFrame(step);else setNum(to)})(t0)}
function anim(el,cls){el.classList.remove('bump','shake');void el.offsetWidth;el.classList.add(cls)}
function fly(txt,kind){if(!wallet)return;var f=document.createElement('div');f.className='kd-fly '+kind;f.textContent=txt;wallet.appendChild(f);setTimeout(function(){if(f.parentNode)f.parentNode.removeChild(f)},1600)}

/* ---------- ví: đổi số dư có hiệu ứng ---------- */
function setCoins(c,how){var from=D.coins;D.coins=Math.max(0,c);save();
  if(how==='silent'){setNum(D.coins);return}
  rollTo(from,D.coins);if(badge)anim(badge,D.coins<from?'shake':'bump')}
function isGuest(){try{return localStorage.getItem('kdrive_guest')==='1'}catch(e){return false}}
/* Coin ĐỎ = đúng thưởng gốc của việc mình tự làm (xương máu), ai cũng như nhau, không nhân theo gói hay Cộng Hưởng. Coin VÀNG = mọi thứ còn lại: thưởng thêm (chuỗi ngày, xong đủ 3 bài, bảng nhiệm vụ, nhiệm vụ làm quen), phần nhân do gói tháng và Cộng Hưởng Cửu Giới, nạp, quà gói. Mua đồ chỉ trừ vàng; sau này đổi 1 đỏ = 2 vàng. */
function credit(red,gold,cat){red=Math.max(0,Math.round(red)||0);gold=Math.max(0,Math.round(gold)||0);if(!red&&!gold)return;
  D.coins_red=(D.coins_red||0)+red;D.coins+=gold;
  var t=dayStr((window.kdDayDate?kdDayDate():new Date()));if(!D.wal||typeof D.wal!=='object'||D.wal.d!==t)D.wal={d:t,by:{}};if(!D.wal.by)D.wal.by={};
  var b=D.wal.by[cat||'khac'];if(!b)b=D.wal.by[cat||'khac']=[0,0];b[0]+=red;b[1]+=gold}
function redNow(){return D?(D.coins_red||0):0}
function paintRed(){if(redEl)redEl.textContent=String(redNow())}
function walletToday(){var t=dayStr((window.kdDayDate?kdDayDate():new Date()));return (D&&D.wal&&D.wal.d===t&&D.wal.by)?D.wal.by:{}}
/* Đã bỏ phí đo: ai cũng đo và tập miễn phí. Giữ lại hàm rỗng để các trang cũ gọi không lỗi. */
function dailyFee(){return D.coins}

/* ---------- kiếm Coin (bản v1: không thu phí, không bán Coin) ----------
   Mỗi nguồn chỉ nhận 1 lần/ngày, tổng tối đa EARN.cap Coin/ngày (không tính thưởng mốc chuỗi). Tính toán:
   ngày đầy đủ (đo sáng 8 + 3 bài 18 + xong cả 3 10 + Test nhanh 12 + xong bảng nhiệm vụ 10) = 58 Coin; kỷ lục tối đa +15, chia sẻ ảnh +15 (chưa mở), bị chặn ở EARN.cap.
   (Số liệu cũ đã lỗi thời: sau khi neo giá 1 Coin ~ 100đ, xem VIEC_CHO_kinh_te_kho_do.md.) Người nạp hoặc có gói tháng nhanh hơn nhiều. Không còn món nào bị khoá sau ngày Vô Ngã. */
/* ---------- GÓI THÁNG: 5 cấp. Coin nhận được nhân theo cấp; hết hạn thì tự về cấp miễn phí (không tự gia hạn) ---------- */
/* THANH TOÁN ĐANG ĐÓNG ở bản phát hành đầu: không mua được gói tháng, không nạp Coin. Chỉ đặt true khi máy chủ đã xác minh biên lai Google Play (xem PAYMENTS_OPEN ở wrangler.toml). Gói Tầm Long tặng 1000 người đầu do máy chủ cấp, không qua đường mua. */
window.KD_PAYMENTS_OPEN=false;
var TIERS=[
  {id:'t0',name:'Chưa có gói',coin:25,vnd:0,tone:'#6C7A89',tint:'#E8EDF2'},
  {id:'t5',name:'Lữ Khách',coin:25,vnd:29000,tone:'#6C7A89',tint:'#E8EDF2'},
  {id:'t1',name:'Hành Giả',coin:40,vnd:79000,tone:'#1FA463',tint:'#DDF6E8'},
  {id:'t2',name:'Tầm Long',coin:70,vnd:199000,tone:'#2F7BE8',tint:'#DDEBFF'},
  {id:'t3',name:'Thủ Hộ',coin:110,vnd:329000,tone:'#8A3FE0',tint:'#EEE0FF'},
  {id:'t4',name:'Long Vương',coin:165,vnd:519000,tone:'#D98A0B',tint:'#FFEFC9'}],SUB_DAYS=30;
function tierOf(id){for(var i=0;i<TIERS.length;i++)if(TIERS[i].id===id)return TIERS[i];return TIERS[0]}
function subActive(){var u=D&&D.sub;return !!(u&&dayStr((window.kdDayDate?kdDayDate():new Date()))<=u.end&&!(u.start>dayStr((window.kdDayDate?kdDayDate():new Date()))))}
function curTier(){autoRenew();return subActive()?tierOf(D.sub.tier):TIERS[0]}
/* Hắc Long Thần Bản Full (đủ 9 vảy + đủ 9 nhân vật): nội tại Cộng Hưởng Cửu Giới nhân 1,5 cho thưởng và cả mức tối đa mỗi ngày (miễn phí 25 → 37) */
var FULL9=['pig','kairos','lumina','aether','cat_mecha','fox_quantum','lion_zen','dragon_gold'];   /* 8 bạn (đã bỏ nhân vật người chơi): Kuro là bạn tặng, không tính */
function hacFull(){if(!D||!Array.isArray(D.owned_mascots))return false;var o=D.owned_mascots;if(o.indexOf('hac_long')<0)return false;for(var i=0;i<FULL9.length;i++)if(o.indexOf(FULL9[i])<0)return false;return !!D.owned_items&&D.owned_items.indexOf('hac_long')>=0&&D.hl_src==='dai'}   /* Bản Full: thức tỉnh qua Cửu Giới (đủ 9 vảy + 9 bạn). Bản Thường (nhận ở ngày Vô Ngã 79) không có nội tại */
function fullMul(){return hacFull()?1.5:1}
function subMul(){return curTier().coin/25}           /* phần nhân do gói tháng: chỉ phần cộng thêm này là Coin vàng */
function capNow(){return Infinity}   /* đã bỏ trần Coin mỗi ngày: nhận theo năng lực, đúng số thưởng của từng bài */
function mulNow(){return curTier().coin/25*fullMul()}
function subDaysLeft(){if(!subActive())return 0;var e=new Date(D.sub.end+'T00:00:00'),n=new Date(dayStr((window.kdDayDate?kdDayDate():new Date()))+'T00:00:00');return Math.round((e-n)/864e5)+1}
function addDays(ds,n){var x=new Date(ds+'T12:00:00');x.setDate(x.getDate()+n);return dayStr(x)}
/* mua gói: cùng cấp đang dùng thì cộng thêm 30 ngày nối tiếp; cấp cao hơn thì đổi ngay (ngày còn lại của cấp cũ không cộng dồn); cấp thấp hơn thì phải đợi hết hạn */
function grantSub(id){var t=tierOf(id);if(t.id==='t0'||!D)return {ok:false,why:'bad'};
  var today=dayStr((window.kdDayDate?kdDayDate():new Date())),cur=curTier();
  if(subActive()&&t.coin<cur.coin)return {ok:false,why:'lower'};
  var start=today,end;
  if(subActive()&&t.id===cur.id){start=D.sub.start;end=addDays(D.sub.end,SUB_DAYS)}else end=addDays(today,SUB_DAYS-1);
  var keepAuto=(subActive()&&t.id===cur.id)?D.sub.auto:true;D.sub={tier:t.id,start:start,end:end,auto:keepAuto!==false,renewed:(subActive()&&t.id===cur.id)?(D.sub.renewed||0):0};save();paintSub();return {ok:true,end:end}}
/* Tự gia hạn: gói có cờ auto=true mà quá hạn thì nối thêm 30 ngày (mô phỏng Google Play tự trừ tiền). Bản thật: Google Play báo trạng thái gói, hàm này chỉ đọc lại kết quả. */
function autoRenew(){
  if(!D||!D.sub||D.sub.auto!==true)return false;
  var today=dayStr((window.kdDayDate?kdDayDate():new Date())),n=0;
  while(today>D.sub.end&&n<24){D.sub.start=addDays(D.sub.end,1);D.sub.end=addDays(D.sub.end,SUB_DAYS);D.sub.renewed=(D.sub.renewed||0)+1;addSpent(tierOf(D.sub.tier).vnd);n++}
  if(n)save();return n>0}
function setAutoRenew(on){if(!D||!D.sub)return false;D.sub.auto=!!on;save();return true}
/* Coin cộng thêm nhờ gói: phần vượt mức Lữ Khách, cộng dồn theo tháng để báo lại cho người chơi */
function trackExtra(gain){var M=subMul();if(!(M>1)||!(gain>0)||!D)return;
  var extra=gain-Math.round(gain/M);if(extra<=0)return;
  var m=dayStr((window.kdDayDate?kdDayDate():new Date())).slice(0,7),e=D.extra;
  if(!e)e=D.extra={m:m,c:0,pm:'',pc:0};
  if(e.m!==m){e.pm=e.m;e.pc=e.c;e.m=m;e.c=0}
  e.c+=extra}
function memberExtra(){var m=dayStr((window.kdDayDate?kdDayDate():new Date())).slice(0,7),e=D&&D.extra;
  if(!e)return {month:0,prev:0,prevMonth:''};
  if(e.m!==m)return {month:0,prev:e.m===dayStr(new Date(new Date().getFullYear(),new Date().getMonth()-1,15)).slice(0,7)?e.c:0,prevMonth:e.m};
  return {month:e.c,prev:e.pc,prevMonth:e.pm}}
function paintSub(){if(!badge)return;var t=curTier();badge.setAttribute('data-tier',t.id);badge.style.boxShadow=t.id==='t0'?'':'0 0 0 2px '+t.tone+',0 0 12px '+t.tone+'88'}
var VIP_SPEND=27000000;   /* tổng tiền đã trả (đ) để nhận Cai Ngục tri ân, nạp gói gì cũng tính */
function addSpent(n){if(!D||!(n>0))return;D.spent=(D.spent||0)+Math.round(n);if(D.spent>=VIP_SPEND&&!D.warden){D.warden=1;D.warden_vip=1;D.warden_pend=1}}
var PART_LV=[1,2,4,5,8];   /* việc thêm: lương theo cấp thấp hơn việc chính */
/* Thử việc: từ lúc chọn việc chính lần đầu đến khi bấm "Nhận chính thức", lương việc chính (Test nhanh) chỉ nhận TRIAL_PAY (50%), tối thiểu 1 Coin. Việc thêm và các khoản khác giữ nguyên. */
var TRIAL_PAY=0.5;
function trialPayOn(){try{return !!localStorage.getItem('kd_trial_start')&&!localStorage.getItem('kd_trial_done')}catch(e){return false}}
var SESSION_LV=[2,4,6,8,16];   /* Test nhanh: thưởng theo cấp 1 đến 5, mỗi cấp gấp đôi cấp trước */
var EARN={measure:6,measure_manual:6,luan:4,chore:1,all3:8,session:8,part:12,rec:4,care:4,quest:8,share:10,cap:70},LUAN_KEYS=['thuy_luan','hoa_luan','phong_luan'],
    STREAK_MS={3:10,7:30,14:50,30:150,100:500};
/* Biểu tượng Coin: đúng icon "coin" của bộ KDIcons (vòng đôi, chữ K nhấn màu), tự chứa, không cần CSS ngoài.
   k='g' chữ K vàng, k='r' chữ K đỏ; viền theo màu chữ xung quanh; size mặc định 1,25em theo cỡ chữ chỗ đặt */
function coinIco(k,size){var r=(k==='r'),b=(k==='b'),size=size||'1.25em',P=r?{a:'#ffc9bd',z:'#a82a2a',f:'#ff6f5e',g:'#c42f2f',kf:'#ffe4dc',ks:'#7d1414',rg:'#8f2020',dc:'#ffd2c8'}:(b?{a:'#e0f4ff',z:'#2f6fc0',f:'#6cc8ff',g:'#2c80de',kf:'#e8f8ff',ks:'#144a8f',rg:'#245fa8',dc:'#e8f8ff'}:{a:'#fff0a8',z:'#c88a12',f:'#ffe27a',g:'#f0a416',kf:'#fff7cf',ks:'#a8650a',rg:'#b87a10',dc:'#b87a10'}),
  id='kdcn'+(window.__kdcn=(window.__kdcn||0)+1),dec='',i,an,x,y;
  for(i=0;i<10;i++){an=i/10*Math.PI*2;x=(32+27.6*Math.cos(an)).toFixed(1);y=(32+27.6*Math.sin(an)).toFixed(1);
    dec+=(r||b)?'<path transform="translate('+x+' '+y+') rotate('+(i*36+90)+')" d="M0-2L1 0 0 2-1 0Z" fill="'+P.dc+'" opacity=".85"/>':'<circle cx="'+x+'" cy="'+y+'" r="1.3" fill="'+P.dc+'" opacity=".8"/>'}
  return '<span role="img" aria-label="'+(r?'Coin đỏ':(b?'Coin xanh':'Coin vàng'))+'" style="display:inline-block;width:'+size+';height:'+size+';vertical-align:-.3em;margin:0 .1em;flex:none"><svg viewBox="0 0 64 64" style="width:100%;height:100%;display:block;overflow:visible" aria-hidden="true" focusable="false"><defs><linearGradient id="'+id+'r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+P.a+'"/><stop offset="1" stop-color="'+P.z+'"/></linearGradient><linearGradient id="'+id+'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+P.f+'"/><stop offset="1" stop-color="'+P.g+'"/></linearGradient></defs>'
  +'<circle cx="32" cy="32" r="30" fill="url(#'+id+'r)"/><circle cx="32" cy="32" r="26.5" fill="none" stroke="'+P.rg+'" stroke-width="1.4" opacity=".55"/>'+dec
  +'<circle cx="32" cy="32" r="22.5" fill="url(#'+id+'f)" stroke="'+P.rg+'" stroke-width="1.4"/>'
  +'<path d="M13.5 25A19.5 19.5 0 0 1 29 12.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>'
  +'<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M24 20V44M25 33L39 20M29.5 31L40 44" stroke="'+P.ks+'" stroke-width="10"/><path d="M24 20V44M25 33L39 20M29.5 31L40 44" stroke="'+P.kf+'" stroke-width="6"/></g></svg></span>'}
function redMaxDay(){return EARN.measure+Math.max.apply(null,SESSION_LV)+EARN.luan*3+EARN.rec*3+5*6+EARN.care+SELF_CAP}   /* trần lý thuyết Coin đỏ mỗi ngày: đo + lương Test nhanh cấp 5 + 3 bài + 3 kỷ lục + 6 việc nhà đủ 5 sao + chăm sóc + tự chăm sóc */
function streakBonus(n){return STREAK_MS[n]||((n>30&&n%30===0)?STREAK_MS[30]:0)}
function streakNext(n){var ks=[3,7,14,30,100],i;for(i=0;i<ks.length;i++)if(ks[i]>n)return {day:ks[i],bonus:STREAK_MS[ks[i]]};
  var d=(Math.floor(n/30)+1)*30;return {day:d,bonus:STREAK_MS[30]}}
/* nhiệm vụ làm quen: mỗi việc chỉ thưởng MỘT LẦN trong đời, không tính vào mức tối đa mỗi ngày (như thưởng chuỗi) */
var ONCE={first_measure:{n:4,l:'Lần đầu ghi chỉ số'},first_luan:{n:4,l:'Việc nhà lần đầu'},first_closet:{n:4,l:'Mở tủ đồ bạn đồng hành'},first_diary:{n:4,l:'Mở Nhật ký'},welcome:{n:20,l:'Nhập môn xong'}};
function once(id){var o=ONCE[id];if(!o||isGuest()||checkClock())return null;
  if(!D.once||typeof D.once!=='object')D.once={};if(D.once[id])return null;
  D.once[id]=1;var from=D.coins;credit(0,o.n,'thuong');save();paintRed();srvReport('onboarding',{sub_key:id});
  setTimeout(function(){rollTo(from,D.coins);if(badge)anim(badge,'bump');celebrate(0,o.n,[o.l])},250);return o.n}
function onceState(){var r={},k;for(k in ONCE)r[k]={n:ONCE[k].n,l:ONCE[k].l,done:!!(D.once&&D.once[k])};return r}
/* Sổ ngày chốt lúc 0:00. Khi sang ngày mới, sổ của ngày vừa qua được cất vào D.prev để bài bắt đầu trước 24:00 mà xong sau 0:00 (trong 15 phút) vẫn ghi vào đúng ngày cũ. */
var LATE_GRACE=15*60*1000;
function rollLedger(today){
  if(D.earned_date!==today){
    if(D.earned_date&&(!D.prev||D.prev.date<D.earned_date))D.prev={date:D.earned_date,earned_today:D.earned_today||0,earn_log:D.earn_log||{}};
    D.earned_date=today;D.earned_today=0;D.self_today=0;D.earn_log={}}}
function lateOk(day){   /* chỉ nhận đúng "hôm qua" và trong 15 phút đầu của ngày mới */
  var n=new Date(),y=new Date(n.getTime());y.setDate(y.getDate()-1);
  var mid=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();
  return day===dayStr(y)&&(n.getTime()-mid)<=LATE_GRACE}
/* nhận thưởng "xong bảng nhiệm vụ ngày" khi đã đủ 3 việc nhưng chưa được cộng (ví dụ làm xong từ phiên bản cũ). Gọi mỗi lần mở Trạm điều phối, mỗi ngày một lần. */
function claimQuest(){
  if(isGuest()||checkClock())return null;
  var today=dayStr((window.kdDayDate?kdDayDate():new Date()));rollLedger(today);
  var L=D.earn_log||(D.earn_log={});
  if(L.quest||!(L.measure&&L.all3&&L.session))return null;
  L.quest=1;var gain=Math.min(Math.round(EARN.quest*mulNow()),Math.max(0,capNow()-(D.earned_today||0)));
  D.earned_today=(D.earned_today||0)+gain;trackExtra(gain);var from=D.coins;credit(0,gain,'thuong');D.sweat=(D.sweat||0)+gain;save();paintRed();
  if(gain>0)setTimeout(function(){rollTo(from,D.coins);if(badge)anim(badge,'bump');celebrate(0,gain,['Xong bảng nhiệm vụ ngày!'])},250);
  return gain}
var lastWhy='';   /* lý do lần earn gần nhất không nhận được Coin: guest | clock | done | cap | invalid */
var LUAN_NAME={thuy_luan:'Thủy Luân',hoa_luan:'Hỏa Luân',phong_luan:'Phong Luân'};
function earnLabel(src,arg){
  if(src==='measure')return 'Đã đo chỉ số hôm nay';
  if(src==='measure_manual')return 'Đã ghi chỉ số hôm nay';
  if(src==='luan')return 'Xong bài '+(LUAN_NAME[arg]||'tập luyện');
  if(src==='chore')return 'Xong một việc nhà buổi tối';
  if(src==='rec')return 'Phá kỷ lục '+(LUAN_NAME[arg]||'cá nhân');
  if(src==='session')return 'Lương hôm nay'+(arg>=1&&arg<=5?' · Cấp '+arg:'');
  if(src==='care')return 'Chăm sóc bạn đồng hành đủ 3 ly';
  if(src==='self_water')return 'Uống đủ nước hôm nay';
  if(src==='self_meal')return 'Ăn đúng bữa';
  if(src==='self_sleep')return 'Đi ngủ đúng giờ';
  return 'Nhận Coin'}
/* Coin chăm sóc bản thân (uống đủ nước +1, ăn đúng giờ +1, đi ngủ đúng giờ +1): tối đa SELF_CAP mỗi ngày,
   tính riêng, không vào mức tối đa 70, KHÔNG tính chuỗi ngày và không đụng nhiệm vụ ngày. Bỏ bữa không có Coin và không bị phạt. */
var SELF={self_water:1,self_meal:1,self_sleep:1},SELF_CAP=3,SELF_MEALS=['sang','trua','toi'];
/* Báo máy chủ "vừa xong việc X" (chế độ song song: máy chủ ghi sổ riêng, số Coin hiển thị vẫn tính trên máy). Không bao giờ gửi số Coin. Lỗi hay mất mạng thì bỏ qua, hàng đợi trong KDSync tự gửi bù. */
function srvReport(source,o){try{o=o||{};var td=dayStr((window.kdDayDate?kdDayDate():new Date()));if(!o.day_vn)o.day_vn=td;if(o.day_vn!==td)o.done_at=new Date().toISOString();
  if(window.KDSync&&KDSync.claim){if(KDSync.enabled())KDSync.claim(source,o);return}
  /* trang chưa nạp kd_sync.js: ghi vào hàng đợi chung, KDSync sẽ gửi khi nạp xong */
  if(localStorage.getItem('kdrive_session')!=='active')return;var b={};for(var k in o)b[k]=o[k];b.source=source;b.claim_id=[o.day_vn||'',source,o.sub_key||'',o.stars||o.level||''].join(':');
  var q=[];try{q=JSON.parse(localStorage.getItem('kd_srv_q')||'[]')||[]}catch(e){}q.push(b);localStorage.setItem('kd_srv_q',JSON.stringify(q.slice(-200)));srvLoad()}catch(e){}}
var srvLoading=false;
/* nạp kd_sync.js nếu trang này chưa có (cùng thư mục shared với kdrive_core.js) */
function srvLoad(){if(window.KDSync||srvLoading)return;srvLoading=true;try{var base=srvBase||'';if(!base)return;var s=document.createElement('script');s.src=base+'kd_sync.js';(document.head||document.documentElement).appendChild(s)}catch(e){}}
var srvBase=(function(){try{var u=document.currentScript&&document.currentScript.src;if(u&&/\/[^\/]*$/.test(u))return u.replace(/[^\/]*$/,'')}catch(e){}return ''})();
/* trang nào đã đăng nhập cũng nạp lớp nối máy chủ (để mua đồ và báo việc xong đều tới máy chủ) */
try{if(localStorage.getItem('kdrive_session')==='active')setTimeout(srvLoad,0)}catch(e){}
/* Máy chủ giữ bản chính của Coin vàng và đỏ: chép số của máy chủ về máy, và gộp đồ máy chủ có vào kho trên máy. */
function srvMirror(c,items){try{if(!D)return;if(c&&typeof c.gold==='number')D.coins=c.gold;if(c&&typeof c.red==='number')D.coins_red=c.red;
  if(c&&typeof c.blue==='number'){var sp=parseFloat(localStorage.getItem('kd_mg_spent'))||0;localStorage.setItem('kd_mg_rev',String(Math.round((c.blue+sp)*10)/10))}
  if(Array.isArray(items)){if(!Array.isArray(D.owned_items))D.owned_items=[];items.forEach(function(id){if(D.owned_items.indexOf(id)<0)D.owned_items.push(id)})}
  save();setNum(D.coins);paintRed()}catch(e){}}
var SRV_LUAN={thuy_luan:'water',hoa_luan:'fire',phong_luan:'wind'};
function earnSelf(src,arg){
  var base=SELF[src];
  if(!base||(src==='self_meal'&&SELF_MEALS.indexOf(arg)<0)){lastWhy='invalid';return null}
  if(checkClock()){lastWhy='clock';return null}
  rollLedger(dayStr((window.kdDayDate?kdDayDate():new Date())));
  if(!D.earn_log||typeof D.earn_log!=='object')D.earn_log={};
  var key=src==='self_meal'?src+':'+arg:src;
  if(D.earn_log[key]){lastWhy='done';return null}
  D.earn_log[key]=1;
  var gain=Math.min(base,Math.max(0,SELF_CAP-(D.self_today||0)));
  if(gain<=0){save();lastWhy='cap';return {gain:0,bonus:0,streak:D.streak_days||0,capped:true}}
  D.self_today=(D.self_today||0)+gain;var from=D.coins;credit(gain,0,'care');D.sweat=(D.sweat||0)+gain;save();paintRed();
  setTimeout(function(){rollTo(from,D.coins);if(badge)anim(badge,'bump');celebrate(gain,0,[earnLabel(src,arg)])},250);
  srvReport('self_care',{sub_key:src==='self_meal'?'self_meal_'+arg:src});
  return {gain:gain,bonus:0,streak:D.streak_days||0,redBase:gain,goldBase:0}}
/* Nhận Coin. Tham số thứ 3 (quiet) giữ lại cho trang cũ nhưng không còn tác dụng: mọi lần nhận Coin đều bay lên giữa màn hình kèm tiếng ăn mừng. */
function earn(src,arg,quiet,dayOpt,stars){
  lastWhy='';
  if(isGuest()){lastWhy='guest';return null}
  if(src&&src.indexOf('self_')===0)return earnSelf(src,arg);
  if(['measure','measure_manual','luan','chore','session','part','rec','care'].indexOf(src)<0){lastWhy='invalid';return null}   /* chỉ các nguồn này được gọi trực tiếp; all3, quest do ví tự cộng */
  var perLuan=(src==='luan'||src==='rec'),base=src==='luan'?EARN.luan:EARN[src],isChore=(src==='chore'),choreOk=isChore&&/^(thuy|hoa|phong)_luan_[12]$/.test(String(arg));   /* việc nhà buổi tối: mỗi việc (bài 1/2 của từng Luân) +EARN.chore Coin, mỗi ngày một lần */
  if(src==='session'){var lv=parseInt(arg,10);if(lv>=1&&lv<=5)base=SESSION_LV[lv-1];if(base&&trialPayOn())base=Math.max(1,Math.round(base*TRIAL_PAY))}
  if(src==='part'){var lp=parseInt(arg,10);if(lp>=1&&lp<=5)base=PART_LV[lp-1]}
  if(!base||(perLuan&&LUAN_KEYS.indexOf(arg)<0)||(isChore&&!choreOk)){lastWhy='invalid';return null}
  if(checkClock()){lastWhy='clock';return null}                 /* giờ máy bị lùi: tạm dừng thưởng */
  var now0=dayStr((window.kdDayDate?kdDayDate():new Date())),today=now0,key=(perLuan||isChore)?src+':'+arg:(src==='measure_manual'?'measure':src);   /* đo tay và đo thiết bị chung một khóa: mỗi ngày chỉ nhận một lần */
  var led;                                                      /* sổ của ngày được tính: hôm nay, hoặc hôm qua nếu phiên bắt đầu trước 24:00 */
  if(dayOpt&&dayOpt!==now0&&lateOk(dayOpt)){
    today=dayOpt;
    if(D.earned_date===today)led=D;
    else{if(!D.prev||D.prev.date!==today)D.prev={date:today,earned_today:0,earn_log:{}};led=D.prev}
  }else{rollLedger(now0);led=D}
  if(!led.earn_log||typeof led.earn_log!=='object')led.earn_log={};
  var topUp=false;
  if(isChore){   /* việc nhà: Coin = số sao (1-5); làm lại chỉ cộng phần chênh nếu sao cao hơn lần trước trong ngày */
    var st=Math.max(1,Math.min(5,parseInt(stars,10)||1)),prev=parseInt(led.earn_log[key],10)||(led.earn_log[key]?1:0);
    if(prev>=st){lastWhy='done';return null}
    base=st-prev;led.earn_log[key]=st;
  }else
  if(led.earn_log[key]){
    if(src==='measure'&&led.earn_log[key]==='m'&&EARN.measure>EARN.measure_manual)topUp=true;    /* đã nhận nửa Coin vì nhập tay, sau đó thiết bị gửi số thật: bù phần còn lại */
    else{lastWhy='done';return null}}                           /* nguồn này hôm nay đã nhận rồi */
  if(!isChore)led.earn_log[key]=(src==='measure_manual')?'m':1;
  if(isChore){var pg=String(arg).slice(0,-2);if(led.earn_log['chore:'+pg+'_1']&&led.earn_log['chore:'+pg+'_2'])led.earn_log['luan:'+pg]=1}   /* đủ 2 việc của một Luân: tính như đã xong bài đó (bảng nhiệm vụ ngày đọc khóa này) */
  var rawBase=(topUp?EARN.measure-EARN.measure_manual:base),M=mulNow(),gain=Math.round(rawBase*M),all3Hit=false;base=Math.round(base*M);
  if((src==='luan'||isChore)&&!led.earn_log.all3&&LUAN_KEYS.every(function(k){return led.earn_log['luan:'+k]})){led.earn_log.all3=1;gain+=Math.round(EARN.all3*M);all3Hit=true}
  var questHit=false;                                           /* xong bảng nhiệm vụ ngày (đo + đủ 3 bài + Test nhanh): thưởng thêm, mỗi ngày một lần */
  if(!led.earn_log.quest&&led.earn_log.measure&&led.earn_log.all3&&led.earn_log.session){led.earn_log.quest=1;gain+=Math.round(EARN.quest*M);questHit=true}
  var room=Math.max(0,capNow()-(led.earned_today||0));gain=Math.min(gain,room);led.earned_today=(led.earned_today||0)+gain;trackExtra(gain);
  var bonus=0,streak=D.streak_days||0,streakNew=false;
  if(src!=='rec'&&D.last_reward_date!==today&&!(D.last_reward_date&&D.last_reward_date>today)){   /* ngày hoạt động đầu tiên: tính chuỗi (không lùi về trước ngày đã tính) */
    var y=new Date(today+'T12:00:00');y.setDate(y.getDate()-1);
    streak=(D.last_reward_date===dayStr(y))?streak+1:1;D.streak_days=streak;D.last_reward_date=today;bonus=streakBonus(streak);streakNew=true;D.act_days=(D.act_days||0)+1}
  var total=gain+bonus,from=D.coins,redB4=D.coins_red||0;
  var catBase=(src==='session'||src==='part')?'luong':(isChore||src==='luan')?'chore':(src==='measure'||src==='measure_manual')?'do':(src==='care')?'care':(src==='rec')?'kyluc':'khac';
  var gBase=Math.min(gain,base),gExtraBonus=Math.max(0,gain-gBase);   /* gBase: thưởng của chính việc này (đã nhân gói); phần còn lại là thưởng gộp (xong cả 3 bài, bảng nhiệm vụ) */
  var redPart=(src==='part')?0:Math.min(gBase,rawBase),goldPart=gBase-redPart;   /* ĐỎ = đúng thưởng gốc, ai cũng như nhau; việc thêm chỉ nhận vàng */
  credit(redPart,goldPart,catBase);
  if(gExtraBonus>0)credit(0,gExtraBonus,'thuong');   /* thưởng thêm: vàng */
  if(bonus>0)credit(0,bonus,'thuong');               /* thưởng chuỗi ngày: vàng */
  D.sweat=(D.sweat||0)+gain;save();paintRed();
  if(total<=0&&gain<=0)lastWhy='cap';
  if(total>0)setTimeout(function(){rollTo(from,D.coins);if(badge)anim(badge,'bump');
    var lb=[earnLabel(src,arg)];if(all3Hit)lb.push('Xong cả 3 bài hôm nay!');if(questHit)lb.push('Xong bảng nhiệm vụ ngày!');if(bonus>0)lb.push('Thưởng chuỗi '+streak+' ngày');else if(streakNew&&streak>=2)lb.push('Chuỗi '+streak+' ngày');
    celebrate(redPart,total-redPart,lb)},250);
  if(src==='measure'||src==='measure_manual')once('first_measure');if(src==='luan'||isChore)once('first_luan');
  (function(){var o={day_vn:today};
    if(src==='measure'||src==='measure_manual')srvReport('measure',o);
    else if(src==='luan')srvReport('ring_'+SRV_LUAN[arg],o);
    else if(src==='rec'){srvReport('record_'+SRV_LUAN[arg],o);try{kdAchPush('rec:'+today+':'+arg,'Phá kỷ lục '+(LUAN_NAME[arg]||'cá nhân'),'Bạn vừa vượt kỷ lục của chính mình. Nhìn lại xem bạn đã đi xa thế nào.','spark')}catch(e){}}
    else if(isChore){o.sub_key=String(arg);o.stars=st;srvReport('evening_chore',o)}
    else if(src==='session'){o.level=parseInt(arg,10);if(trialPayOn())o.is_probation=true;srvReport('quick_test',o)}
    else if(src==='part'){o.level=parseInt(arg,10);srvReport('side_job',o)}
    else if(src==='care')srvReport('care_companion',o)})();
  return {gain:gain,bonus:bonus,streak:streak,capped:gain<base&&gain<=0,own:gBase,extra:gExtraBonus,redBase:redPart,goldBase:goldPart,red:(D.coins_red||0)-redB4,gold:D.coins-from,all3:all3Hit,quest:questHit}}

/* ---------- Coin bay lên giữa màn hình + tiếng ăn mừng (còi DJ) ---------- */
var winAcc=0,winRed=0,winGold=0,winLabels=[],winTimer=null,winCss=false;
function winStyle(){if(winCss)return;winCss=true;var st=document.createElement('style');st.id='kd-win-css';
  st.textContent='#kd-win{position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;pointer-events:none}'
  +'.kd-win-in{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;animation:kdWin 2.7s cubic-bezier(.2,.9,.25,1) forwards}'
  +'.kd-win-coin{width:96px;height:96px;border-radius:50%;filter:drop-shadow(0 0 18px rgba(255,200,60,.8));display:flex;align-items:center;justify-content:center;animation:kdSpin .9s ease-out}.kd-win-coin>span{margin:0!important;vertical-align:0!important}'
  +'.kd-win-amt{font:800 44px/1 system-ui,"Be Vietnam Pro",sans-serif;color:#FFE45E;text-shadow:0 0 10px #FFD84D,0 0 24px #F6A81E,0 3px 0 rgba(0,0,0,.45);text-align:center}.kd-win-amt.two{font-size:32px;line-height:1.15}.kd-win-amt .rd{display:block;color:#FF8A8A;text-shadow:0 0 10px #FF4D4D,0 0 22px #D62828,0 3px 0 rgba(0,0,0,.45)}'
  +'.kd-win-lb{font:700 14px/1.3 system-ui,"Be Vietnam Pro",sans-serif;color:#fff;padding:5px 14px;border-radius:999px;background:rgba(20,14,40,.62);border:1px solid rgba(255,255,255,.3);text-shadow:0 1px 2px rgba(0,0,0,.5);text-align:center;max-width:86vw}'
  +'.kd-spark{position:absolute;left:50%;top:48px;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF6C8,#F6C76B 60%,#C98A1E);animation:kdSpark 1.15s ease-out forwards}'
  +'@keyframes kdWin{0%{opacity:0;transform:translateY(46px) scale(.3)}14%{opacity:1;transform:translateY(0) scale(1.18)}24%{transform:scale(1)}74%{opacity:1;transform:translateY(-26px) scale(1)}100%{opacity:0;transform:translateY(-130px) scale(.92)}}'
  +'@keyframes kdSpin{0%{transform:rotateY(-540deg) scale(.6)}100%{transform:rotateY(0) scale(1)}}'
  +'@keyframes kdSpark{0%{opacity:0;transform:translate(0,0) scale(.4)}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1)}}'
  +'@media (prefers-reduced-motion:reduce){.kd-win-in{animation:kdWinR 2.2s ease forwards}.kd-win-coin{animation:none}.kd-spark{display:none}@keyframes kdWinR{0%{opacity:0}12%{opacity:1}80%{opacity:1}100%{opacity:0}}}';
  document.head.appendChild(st)}
function winShow(){
  var total=winAcc,wr=winRed,wg=winGold,labels=winLabels.slice(0,3);winAcc=0;winRed=0;winGold=0;winLabels=[];winTimer=null;if(total<=0)return;
  winStyle();
  var old=document.getElementById('kd-win');if(old&&old.parentNode)old.parentNode.removeChild(old);
  var el=document.createElement('div');el.id='kd-win';el.setAttribute('role','status');
  var h='<div class="kd-win-in"><div class="kd-win-coin" aria-hidden="true">'+coinIco('g','96px')+'</div><div class="kd-win-amt'+(wr>0&&wg>0?' two':'')+'">'+(wg>0?'+'+wg+coinIco('g','1em'):'')+(wr>0?'<span class="'+(wg>0?'rd':'')+'">+'+wr+coinIco('r')+'</span>':'')+'</div>',i,n=14;
  for(i=0;i<labels.length;i++)h+='<div class="kd-win-lb"></div>';
  for(i=0;i<n;i++){var ang=(i/n)*Math.PI*2+(i%2?.18:0),r=110+(i%3)*34;
    h+='<i class="kd-spark" style="--dx:'+Math.round(Math.cos(ang)*r)+'px;--dy:'+Math.round(Math.sin(ang)*r)+'px;animation-delay:'+(i%4)*40+'ms"></i>'}
  h+='</div>';el.innerHTML=h;
  var lbs=el.querySelectorAll('.kd-win-lb');for(i=0;i<labels.length;i++)lbs[i].textContent=labels[i];
  document.body.appendChild(el);
  setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},2900);
  if(window.KDSfx&&KDSfx.play('victory'))return;                /* còi DJ: file assets/audio/sfx/sfx_victory.mp3 hoặc âm tổng hợp dự phòng */
  try{sfx.keng()}catch(e){}}
/* gom các lần nhận gần nhau (ví dụ xong bài + phá kỷ lục) thành một lần bay lên, một tiếng còi */
function celebrate(red,gold,labels){red=Math.max(0,red||0);gold=Math.max(0,gold||0);var total=red+gold;if(!(total>0))return;winAcc+=total;winRed+=red;winGold+=gold;(labels||[]).forEach(function(l){if(winLabels.indexOf(l)<0)winLabels.push(l)});
  clearTimeout(winTimer);winTimer=setTimeout(winShow,420)}
/* thông báo ngắn ở giữa màn hình khi bấm xong mà không nhận được Coin, để không bị im lặng khó hiểu */
function noCoinMsg(){var m={guest:'Chế độ chơi thử không nhận Coin. Hãy đăng nhập để nhận Coin.',clock:'Giờ máy đang sớm hơn lần dùng trước nên thưởng tạm dừng.',done:'Hôm nay bạn đã nhận Coin mục này rồi. Mai quay lại nhé!',cap:'Hôm nay bạn đã nhận đủ '+EARN.cap+' Coin rồi. Mai quay lại nhé!'};return m[lastWhy]||''}
function whyNot(){return lastWhy}

/* tương thích bản cũ: "chốt phiên đo" của Test nhanh */
function partRunOn(){if(window.KD_LANE==='part')return true;try{return sessionStorage.getItem('kd_lane')==='part'}catch(e){return false}}   /* làn việc thêm: Trạm đặt kd_lane=part trước khi vào 3 bài; không phụ thuộc kd_lane.js */
function reward(level){if(partRunOn()){var rp=earn('part',level);if(rp&&(rp.gain||rp.bonus))return rp;var mp=noCoinMsg();if(mp)toast(mp);return null}if(checkClock()){toast('Giờ máy đang sớm hơn lần dùng trước nên thưởng tạm dừng. Hãy chỉnh lại giờ máy cho đúng.');return null}
  var r=earn('session',level);if(r&&(r.gain||r.bonus))return r;
  var m=noCoinMsg();if(m)toast(m);return null}

/* ---------- nạp Coin (MÔ PHỎNG, chưa thu tiền thật) ---------- */
var FEE=0,initOpts={},tuEl=null,tuCard=null,tuReason='',tuLast=null,lowShown=false;
/* coins = tổng Coin nhận được (đã gồm phần tặng thêm). Tỷ lệ 15 đến 18,5 Coin cho mỗi 1.000đ, gói càng lớn càng lời.
   Gói tháng cho thêm 27 đến 34 Coin cho mỗi 1.000đ (so với chơi miễn phí), tức hơn nạp thẳng khoảng 1,8 lần: nạp thẳng là sự tiện, gói tháng là cách đáng tiền. */
var PACKS=[
  {id:'p20',name:'Gói Khởi Động',vnd:19000,coins:200,bonus:0,tone:'#1FA463',tint:'#DDF6E8'},
  {id:'p50',name:'Gói Tiêu Chuẩn',vnd:49000,coins:510,bonus:10,tone:'#2F7BE8',tint:'#DDEBFF'},
  {id:'p100',name:'Gói Chiến Binh',vnd:99000,coins:1040,bonus:40,tone:'#8A3FE0',tint:'#EEE0FF',tag:'Bán chạy'},
  {id:'p200',name:'Gói Thượng Thừa',vnd:199000,coins:2100,bonus:100,tone:'#D98A0B',tint:'#FFEFC9'},
  {id:'p500',name:'Gói Vương Giả',vnd:499000,coins:5400,bonus:400,tone:'#C2410C',tint:'#FFE4D2'},
  {id:'p1000',name:'Gói Long Tộc Thần Thánh',vnd:999000,coins:11000,bonus:1000,tone:'#6D28D9',tint:'#E9DDFF',tag:'VIP'}];
/* NEO GIÁ: 1 Coin ~ 100đ. Một bạn đồng hành = 10.000 Coin. Gói 999.000đ nhận 11.000 Coin: đủ mở trọn 1 bạn cộng 1.000 Coin lẻ. */
/* hình minh họa từng gói (SVG tự vẽ, không cần tải ảnh): chồng xu nhỏ -> 2 chồng -> túi xu + đá quý -> rương báu + vương miện */
function coinStack(x,y,n,r){var s='',i,cy;for(i=0;i<n;i++){cy=y-i*r*.42;
  s+='<ellipse cx="'+x+'" cy="'+(cy+r*.2)+'" rx="'+r+'" ry="'+(r*.42)+'" fill="#B9771A"/><rect x="'+(x-r)+'" y="'+cy+'" width="'+(2*r)+'" height="'+(r*.2)+'" fill="#B9771A"/>'
  +'<ellipse cx="'+x+'" cy="'+cy+'" rx="'+r+'" ry="'+(r*.42)+'" fill="#F6C24B" stroke="#C98A1E" stroke-width="1"/>'}
  return s+'<ellipse cx="'+x+'" cy="'+cy+'" rx="'+(r*.62)+'" ry="'+(r*.25)+'" fill="none" stroke="#FFE7A0" stroke-width="1.3"/>'}
function coinFace(x,y,r){return '<circle cx="'+x+'" cy="'+(y+1.5)+'" r="'+r+'" fill="#B9771A"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#F6C24B" stroke="#C98A1E" stroke-width="1.2"/>'
  +'<circle cx="'+x+'" cy="'+y+'" r="'+(r*.7)+'" fill="none" stroke="#FFE7A0" stroke-width="1.3"/><text x="'+x+'" y="'+(y+r*.36)+'" text-anchor="middle" font-family="Be Vietnam Pro,system-ui,sans-serif" font-weight="800" font-size="'+(r*1.05)+'" fill="#A8650F">K</text>'}
function spark(x,y,s,c){return '<path d="M'+x+' '+(y-s)+'Q'+x+' '+y+' '+(x+s)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+s)+'Q'+x+' '+y+' '+(x-s)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-s)+'Z" fill="'+(c||'#fff')+'"/>'}
function gem(x,y,s,c){return '<path d="M'+(x-s)+' '+y+'L'+(x-s*.55)+' '+(y-s*.7)+'L'+(x+s*.55)+' '+(y-s*.7)+'L'+(x+s)+' '+y+'L'+x+' '+(y+s*1.1)+'Z" fill="'+c+'" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><path d="M'+(x-s)+' '+y+'L'+(x+s)+' '+y+'M'+(x-s*.55)+' '+(y-s*.7)+'L'+x+' '+y+'L'+(x+s*.55)+' '+(y-s*.7)+'" stroke="rgba(255,255,255,.6)" stroke-width=".8" fill="none"/>'}
var PACK_IMG={p100:1,p200:1,p500:1,p1000:1};
var PACK_BASE=(function(){try{var u=document.currentScript&&document.currentScript.src;if(u&&/shared\/[^\/]*$/.test(u))return u.replace(/shared\/[^\/]*$/,'assets/packs/')}catch(e){}return 'assets/packs/'})();
function packArt(id){if(PACK_IMG[id])return '<svg class="art" viewBox="0 0 120 84" aria-hidden="true"><image href="'+PACK_BASE+id+'.webp" x="0" y="0" width="120" height="84" preserveAspectRatio="xMidYMid meet"/></svg>';
  var v='<svg class="art" viewBox="0 0 120 84" aria-hidden="true"><ellipse cx="60" cy="76" rx="40" ry="5" fill="rgba(59,42,68,.12)"/>',e='</svg>';
  if(id==='p20')return v+coinStack(52,62,3,15)+coinFace(78,58,12)+spark(30,24,5,'#7BD8A6')+spark(92,30,4,'#7BD8A6')+e;
  if(id==='p50')return v+coinStack(42,64,5,14)+coinStack(72,66,3,14)+coinFace(94,58,10)+spark(20,22,5,'#8DB8FF')+spark(98,24,4,'#8DB8FF')+spark(60,14,3,'#8DB8FF')+e;
  if(id==='p100')return v+'<path d="M34 72Q26 46 44 36L76 36Q94 46 86 72Z" fill="#7A3BC8" stroke="#4F2290" stroke-width="1.5"/><path d="M44 36Q60 26 76 36" fill="#9B5BE8"/>'
    +'<path d="M48 34Q60 28 72 34L70 40Q60 36 50 40Z" fill="#E8C15A" stroke="#A8650F" stroke-width="1"/>'+coinFace(52,28,8)+coinFace(68,26,8)+coinFace(60,20,8)
    +'<path d="M46 52Q60 46 74 52" stroke="#B98BF0" stroke-width="2" fill="none"/>'+coinStack(96,70,2,10)+coinFace(24,66,9)+gem(60,58,8,'#5BE0D0')+spark(20,26,5,'#C9A2FF')+spark(100,30,5,'#C9A2FF')+e;
  if(id==='p1000')return v+'<circle cx="60" cy="46" r="30" fill="#A855F7" opacity=".25"/><path d="M60 12L90 40L60 76L30 40Z" fill="#6D28D9" stroke="#3B1280" stroke-width="1.6"/><path d="M60 12L74 40L60 76L46 40Z" fill="#A06BF0"/><path d="M30 40L90 40" stroke="#E9D5FF" stroke-width="1.2"/>'+gem(60,44,6,'#5BE0D0')+spark(18,24,6,'#E9D5FF')+spark(102,22,6,'#5BE0D0')+spark(100,64,4,'#fff')+coinFace(22,68,9)+coinFace(98,70,9)+e;
  return v+'<path d="M26 44L94 44L92 74L28 74Z" fill="#8B4A1F" stroke="#5A2E10" stroke-width="1.5"/><path d="M26 44Q60 14 94 44" fill="#A85B26" stroke="#5A2E10" stroke-width="1.5" transform="rotate(-8 26 44)"/>'
    +coinFace(40,40,9)+coinFace(56,34,10)+coinFace(72,38,9)+coinFace(86,44,8)+coinFace(48,46,8)+coinFace(66,46,9)
    +'<rect x="24" y="52" width="72" height="6" fill="#E8B23A" stroke="#8A5A12" stroke-width="1"/><rect x="55" y="54" width="10" height="12" rx="2" fill="#F6C24B" stroke="#8A5A12" stroke-width="1"/>'
    +'<path d="M46 22L50 10L56 18L60 6L64 18L70 10L74 22Z" fill="#FFD84D" stroke="#B8860B" stroke-width="1.2"/>'+gem(60,15,3,'#FF5C8A')
    +gem(30,70,5,'#5BE0D0')+gem(92,68,5,'#FF5C8A')+spark(16,24,6,'#FFD84D')+spark(104,20,6,'#FFD84D')+spark(100,56,4,'#fff')+e}
function money(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+'đ'}
/* Ưu đãi lần đầu (mỗi tài khoản một lần): tháng đầu giảm một nửa, tặng 60 Coin, Khung Vảy Sơ Khai và huy hiệu Người Mở Cửa */
var FIRST={coins:60,frame:'fr_scale0',title:'ti_open',items:['st_headband','ob_dew']};
function offerAvail(){return !!D&&!D.offer&&!isGuest()}
function tierPrice(t){return offerAvail()?Math.round(t.vnd/2/500)*500:t.vnd}
function grantFirst(){if(!D||D.offer)return false;D.offer=true;var from=D.coins;D.coins+=FIRST.coins;
  [FIRST.frame,FIRST.title].concat(FIRST.items||[]).forEach(function(id){if(D.owned_items.indexOf(id)<0)D.owned_items.push(id)});save();rollTo(from,D.coins);if(badge)anim(badge,'bump');return true}
function findPack(id){for(var i=0;i<PACKS.length;i++)if(PACKS[i].id===id)return PACKS[i];return null}
/* nhà cung cấp thanh toán: bản thử nghiệm luôn thành công. Khi lên cửa hàng ứng dụng, thay iap.provider bằng Apple/Google Billing
   và CHỈ cộng Coin sau khi máy chủ xác minh biên lai (provider trả về Promise<{ok:true}>). */
var iap={packs:PACKS,mock:true,provider:function(pack){if(window.KD_PAYMENTS_OPEN!==true)return Promise.resolve({ok:false,why:'closed'});if(window.KDBilling)return KDBilling.purchase(pack);return new Promise(function(res){setTimeout(function(){res({ok:true,mock:true})},450)})},
  buy:function(id){var pk=findPack(id);if(!pk||isGuest())return Promise.resolve(false);
    return iap.provider(pk).then(function(r){if(!r||!r.ok)return false;grantPack(pk);return true})}};
function grantPack(pk){var from=D.coins;D.coins+=pk.coins;addSpent(pk.vnd);save();rollTo(from,D.coins);if(badge)anim(badge,'bump');fly('+'+pk.coins+' Coin','plus');sfx.keng()}   /* mua không tính vào trần Coin kiếm được */
function tuBuild(){if(tuEl)return;tuEl=document.createElement('div');tuEl.id='kd-tu';
  tuEl.innerHTML='<div class="kd-tu-card" role="dialog" aria-modal="true" aria-labelledby="kd-tu-t"></div>';tuCard=tuEl.firstChild;document.body.appendChild(tuEl);
  tuEl.addEventListener('click',function(e){if(e.target===tuEl&&canClose())closeTopup()});
  tuEl.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&canClose()){e.preventDefault();closeTopup();return}
    if(e.key==='Tab'){var f=tuCard.querySelectorAll('button:not([disabled])');if(!f.length)return;var a=f[0],z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}})}
function canClose(){return !(window.KD_HARD_PAYWALL===true&&D.coins<FEE)}
function tuHead(){return '<div class="kd-tu-h"><h2 id="kd-tu-t">Nạp Coin</h2>'+(canClose()?'<button type="button" class="kd-tu-x" data-a="close" aria-label="Đóng">✕</button>':'')+'</div>'}
function tuList(){var h=tuHead()+'<p class="kd-tu-sub">Chế độ thử nghiệm: giao dịch mô phỏng, không thu tiền thật.</p>';
  if(tuReason==='low')h+='<div class="kd-tu-low" role="alert">Số dư '+D.coins+' Coin chưa đủ '+FEE+' Coin phí đo hôm nay. Nạp thêm để tiếp tục'+(canClose()?', hoặc để sau.':'.')+'</div>';
  h+='<div class="kd-packs">';
  PACKS.forEach(function(p){h+='<button type="button" class="kd-pack'+(p.tag==='VIP'?' vip':'')+'" data-pack="'+p.id+'" style="--pc:'+p.tone+';--pb:'+p.tint+'" aria-label="'+p.name+', '+p.coins+' Coin'+(p.bonus?', tặng thêm '+p.bonus:'')+', giá '+money(p.vnd)+'">'
    +(p.tag?'<span class="kd-rib">'+p.tag+'</span>':'')+packArt(p.id)
    +'<span class="amt"><i></i>'+p.coins+'</span><span class="bon'+(p.bonus?'':' no')+'">+'+(p.bonus||0)+' tặng thêm</span>'
    +'<span class="nm">'+p.name+'</span><span class="pr">'+money(p.vnd)+'</span></button>'});
  h+='</div>';
  h+='<div class="kd-tu-foot"><div>Số dư hiện tại: <b>'+D.coins+' Coin</b></div>';
  if(initOpts.onShop&&!(initOpts.isShopOpen&&initOpts.isShopOpen()))h+='<button type="button" class="kd-btn" data-a="shop">Mở Cửa hàng</button>';
  else if(!initOpts.onShop&&initOpts.badgeHint)h+='<div>'+initOpts.badgeHint+'</div>';
  if(canClose())h+='<button type="button" class="kd-btn" data-a="close">Để sau</button>';
  return h+'</div>'}
function tuConfirm(p){return tuHead()+'<div class="kd-tu-sum" style="text-align:center">'+packArt(p.id).replace('class="art"','class="art" style="width:140px;margin:0 auto 6px;display:block"')+'<b>Xác nhận mô phỏng</b><br>'+p.name+' · '+money(p.vnd)+'<br>Nhận <b>'+p.coins+' Coin</b>'+(p.bonus?' (đã gồm tặng thêm '+p.bonus+')':'')+'</div>'
  +'<p class="kd-tu-sub">Đây là giao dịch mô phỏng trong bản thử nghiệm. Không có khoản tiền nào bị trừ.</p>'
  +'<div class="kd-row"><button type="button" class="kd-btn" data-a="back">Quay lại</button><button type="button" class="kd-btn pri" data-a="ok" data-pack="'+p.id+'">Xác nhận</button></div>'}
function tuDone(p){return tuHead()+'<div class="kd-tu-ok"><div>Đã cộng</div><div class="big">+'+p.coins+' Coin</div><div>Số dư mới: <b>'+D.coins+' Coin</b></div></div>'
  +'<p class="kd-tu-sub" style="text-align:center">Giao dịch mô phỏng, chưa thu tiền thật.</p><button type="button" class="kd-btn pri" style="width:100%" data-a="close">Xong</button>'}
function tuShow(html,focusSel){tuCard.innerHTML=html;var f=tuCard.querySelector(focusSel||'.kd-tu-x')||tuCard.querySelector('button');if(f)f.focus()}
function tuClick(e){var t=e.target.closest('[data-a],[data-pack]');if(!t)return;initAudio();var a=t.getAttribute('data-a'),id=t.getAttribute('data-pack');
  if(a==='close'){sfx.tick();closeTopup();return}
  if(a==='back'){sfx.tick();tuShow(tuList(),'.kd-pack');return}
  if(a==='shop'){sfx.tick();closeTopup();if(initOpts.onShop)initOpts.onShop();return}
  if(a==='ok'){var p=findPack(id);if(!p)return;t.disabled=true;t.textContent='Đang xử lý…';
    iap.buy(id).then(function(ok){if(ok){tuLast=p;tuShow(tuDone(p),'.kd-btn.pri');
        if(tuReason==='low')setTimeout(dailyFee,1300)}else{tuShow(tuList(),'.kd-pack');toast('Giao dịch chưa hoàn tất.')}});return}
  if(id){var pk=findPack(id);if(pk){sfx.tick();tuShow(tuConfirm(pk),'.kd-btn.pri')}}}
function openTopup(o){o=o||{};
  try{var pa=location.pathname;if(/goi_thang\.html$/.test(pa))return;if(o.reason==='low'&&lowShown)return;if(o.reason==='low')lowShown=true;location.href=(/\/Test(%20| )nhanh\//i.test(pa)?'../':'')+'goi_thang.html';return}catch(e){}
  if(!TOPUP_ENABLED){toast('Kiếm Coin: đo sáng +'+EARN.measure+' · mỗi bài +'+EARN.luan+' · xong cả 3 bài +'+EARN.all3+' · chuỗi ngày có thưởng. Tối đa '+EARN.cap+' Coin mỗi ngày.');return}
  if(isGuest()){toast('Chế độ chơi thử: hãy đăng nhập tài khoản chính để nạp Coin và mở khóa trọn bộ.');return}
  if(o.reason==='low'){if(lowShown)return;lowShown=true}
  if(!document.body)return;tuBuild();if(!tuCard._bound){tuCard._bound=1;tuCard.addEventListener('click',tuClick)}
  tuReason=o.reason||'';tuEl.classList.add('on');document.documentElement.classList.add('kd-tu-open');tuCard._ret=document.activeElement;tuShow(tuList(),'.kd-pack')}
function closeTopup(){if(!tuEl)return;tuEl.classList.remove('on');document.documentElement.classList.remove('kd-tu-open');
  var r=tuCard._ret;if(r&&r.focus)try{r.focus()}catch(e){}}

/* ---------- nhạc nền: do shared/kd_music.js đảm nhiệm (một mức âm lượng chung, không tự hạ nhạc) ---------- */
function paintSnd(){if(!sndBtn)return;sndBtn.innerHTML=(window.KDMusic&&KDMusic.isOn()&&KDMusic.volume()>0)?ICON_ON:ICON_OFF}
function bgmToggle(){initAudio();if(window.KDMusic)KDMusic.toggle()}
/* hiệu ứng âm thanh đi theo thanh âm lượng chung: đúng mức người dùng đang chọn */
function sfxScale(){if(ls('kd_mute_all','0')==='1'||ls('kd_sfx_on','1')==='0')return 0;var v=parseFloat(ls('kd_sfx_vol','0.5'));if(!(v>=0&&v<=1))v=.5;return v}

/* ---------- ẩn ví khi vào đếm ngược / đang đo, để không đè lên đồng hồ và thông số bài tập ---------- */
function watchBusy(){var raf=0,check=function(){raf=0;var busy=!!document.querySelector('.game-top-bar.visible,#countdown-overlay.active');
    if(!wallet)return;wallet.classList.toggle('kd-busy',busy);
    var bar=busy&&document.querySelector('.game-top-bar.visible'),r=bar&&bar.getBoundingClientRect();
    wallet.style.top=(r&&r.bottom>0)?(Math.round(r.bottom)+10)+'px':''};
  try{new MutationObserver(function(){if(!raf)raf=requestAnimationFrame(check)}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']})}catch(e){}
  check()}


/* ---------- khởi tạo ---------- */
function init(opts){opts=opts||{};initOpts=opts;
  if(!document.getElementById('kd-core-css')){var st=document.createElement('style');st.id='kd-core-css';st.textContent=css;document.head.appendChild(st)}
  if(!wallet){
    wallet=document.createElement('div');wallet.id='kd-wallet';
    badge=document.createElement('button');badge.type='button';badge.id='kd-coin';badge.innerHTML=coinIco('g','20px')+'<span id="kd-coin-n"></span>';
    numEl=badge.querySelector('#kd-coin-n');
    badge.setAttribute('aria-label','Ví Coin');
    badge.onclick=function(){initAudio();sfx.tick();openTopup({})}                /* chạm huy hiệu ví: mở modal nạp Coin */
    redBadge=document.createElement('button');redBadge.type='button';redBadge.id='kd-red';redBadge.innerHTML=coinIco('r','20px')+'<span id="kd-red-n"></span>';redEl=redBadge.querySelector('#kd-red-n');
    redBadge.setAttribute('aria-label','Coin đỏ (chỉ dùng cho Bộ Giáp Đỏ Địa Ngục)');redBadge.style.cursor='default'
    sndBtn=document.createElement('button');sndBtn.type='button';sndBtn.id='kd-snd';sndBtn.onclick=bgmToggle;
    wallet.appendChild(redBadge);wallet.appendChild(badge);wallet.appendChild(sndBtn);document.body.appendChild(wallet);
    setNum(D.coins);paintRed();paintSnd();paintSub();
    if(window.KDMusic){KDMusic.attachButton(sndBtn,{on:ICON_ON,off:ICON_OFF});var _h=sndBtn.onclick;sndBtn.onclick=function(e){initAudio();_h(e)}}
  }
  watchBusy();
  if(restored){restored=false;setTimeout(function(){toast('Dữ liệu đã được khôi phục từ bản sao gần nhất.')},500)}
  if(opts.dailyFee!==false)dailyFee();
}

window.KD={__addSpent:function(n){addSpent(n);save()},workClosed:function(){if(partRunOn()){var t0=dayStr((window.kdDayDate?kdDayDate():new Date()));return localStorage.getItem('kd_part_done')===t0||!!(D&&D.earned_date===t0&&D.earn_log&&D.earn_log.part)}return !!D&&D.work_closed===dayStr((window.kdDayDate?kdDayDate():new Date()))},closeWork:function(){if(partRunOn()){try{localStorage.setItem('kd_part_done',dayStr((window.kdDayDate?kdDayDate():new Date())))}catch(e){}return}if(!D)return;D.work_closed=dayStr((window.kdDayDate?kdDayDate():new Date()));save()},sessionPay:function(lv,nominal){lv=parseInt(lv,10);if(!D||!(lv>=1&&lv<=5))return 0;var full=Math.round((partRunOn()?PART_LV:SESSION_LV)[lv-1]*mulNow());if(nominal)return full;var t=dayStr((window.kdDayDate?kdDayDate():new Date())),e=(D.earned_date===t?(D.earned_today||0):0);return Math.max(0,Math.min(full,capNow()-e))},spentVnd:function(){return D?D.spent||0:0},earn:earn,capToday:capNow,redMaxDay:redMaxDay,coinIco:coinIco,resetTest:resetTestData,unlockAll:unlockAllTest,seedMushin99:seedMushin99Test,red:redNow,gold:function(){return D.coins},walletToday:walletToday,hacFull:hacFull,claimQuest:claimQuest,once:once,onceState:onceState,dayLog:function(){var t=dayStr((window.kdDayDate?kdDayDate():new Date()));return (D.earned_date===t&&D.earn_log&&typeof D.earn_log==='object')?JSON.parse(JSON.stringify(D.earn_log)):{}},selfToday:function(){return D.earned_date===dayStr((window.kdDayDate?kdDayDate():new Date()))?(D.self_today||0):0},earnedToday:function(){return D.earned_date===dayStr((window.kdDayDate?kdDayDate():new Date()))?(D.earned_today||0):0},isGuest:isGuest,celebrate:celebrate,noCoinMsg:noCoinMsg,whyNot:whyNot,economy:EARN,streakInfo:function(){var n=D.streak_days||0,nx=streakNext(n);return {days:n,next:nx.day,bonus:nx.bonus}},topupEnabled:TOPUP_ENABLED,guest:isGuest,data:D,save:save,dayStr:dayStr,init:init,setCoins:setCoins,coins:function(){return D.coins},dailyFee:dailyFee,reward:reward,audioReady:function(){return !!live()},whenLive:whenLive,
  iap:iap,packArt:packArt,openTopup:openTopup,closeTopup:closeTopup,
  srvMirror:srvMirror,refreshSub:function(){try{paintSub()}catch(e){}},tiers:TIERS,tier:function(){autoRenew();var t=curTier();return {id:t.id,name:t.name,coin:t.coin,active:subActive(),end:D.sub?D.sub.end:'',daysLeft:subDaysLeft(),auto:!!(D.sub&&D.sub.auto===true)}},offer:{avail:offerAvail,price:tierPrice,info:FIRST},memberExtra:memberExtra,setAutoRenew:setAutoRenew,packs:PACKS,buyTier:function(id){var t=tierOf(id);if(isGuest())return Promise.resolve({ok:false,why:'guest'});if(t.id==='t0')return Promise.resolve({ok:false,why:'bad'});if(subActive()&&t.coin<curTier().coin)return Promise.resolve({ok:false,why:'lower'});var first=offerAvail()&&!subActive(),price=first?tierPrice(t):t.vnd;return iap.provider({id:'sub_'+t.id,vnd:price,name:t.name,sub:true,first:first}).then(function(r){if(!r||!r.ok)return {ok:false,why:'pay'};var g=grantSub(id);if(g.ok){addSpent(price);save();if(first){grantFirst();g.first=true}sfx.keng();toast(window.KDLang&&KDLang.lang()==='en'?'Pack activated until the end of '+g.end.split('-').reverse().join('/'):'Đã kích hoạt gói '+t.name)}return g})},
  guard:{clockLocked:function(){return checkClock()},sign:sign,KEYS:{data:KEY,sig:SIGKEY,backup:BAKKEY}},
  sfx:sfx,initAudio:initAudio,toast:toast,bgm:{duck:function(){},toggle:bgmToggle,isOn:function(){return !!(window.KDMusic&&KDMusic.isOn())},state:function(){return window.KDMusic?KDMusic.state():'missing'},audio:function(){return null}}};
})();

/* KHÓA 16+: máy đã khai năm sinh dưới 16 tuổi thì hiện màn khóa toàn app */
;(function(){try{var y=parseInt(localStorage.getItem('kdrive_core_year')||'0',10);if(!y||new Date().getFullYear()-y>=16)return;function show(){if(document.getElementById('kd-age-lock'))return;var d=document.createElement('div');d.id='kd-age-lock';d.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;background:#0b1020;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;font:600 18px/1.5 system-ui,sans-serif;white-space:nowrap';d.innerHTML='<div style="font-size:44px;margin-bottom:12px">&#128274;</div><div>K-DRIVE dành cho từ 16 tuổi.</div><div style="font-weight:400;font-size:15px;opacity:.8;margin-top:8px">Hẹn gặp bạn khi đủ tuổi nhé!</div>';document.body.appendChild(d)}if(document.body)show();else document.addEventListener('DOMContentLoaded',show)}catch(e){}})();
