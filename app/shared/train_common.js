/* K-DRIVE · Tập luyện — lưu điểm riêng (tiền tố train_), không đè điểm Test nhanh */
(function(){
  var P='train_',GRACE=15*60*1000,S=null;
  function pad(n){return String(n).padStart(2,'0');}
  function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  function today(){return (window.kdDayDate?kdDayDate():new Date()).toDateString();}
  /* Sổ ngày chốt lúc 0:00. Phiên (một bài) tính cho ngày LÚC BẮT ĐẦU: bắt đầu trước 24:00, xong trong 15 phút đầu của ngày mới thì vẫn vào sổ ngày cũ.
     Quá 15 phút thì tính ngày mới, để không ai mở sẵn bài rồi để qua đêm. Chỉ là hàng rào nhẹ phía máy; khóa thật cần máy chủ. */
  function begin(){var n=new Date();S={t:n.getTime(),a:n.toDateString(),k:iso(n)};}
  function late(){
    if(!S)return false;var n=new Date();if(n.toDateString()===S.a)return false;
    var mid=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();
    return S.t<mid&&(mid-S.t)<=864e5&&(n.getTime()-mid)<=GRACE;
  }
  function day(){return late()?S.a:today();}
  function dayKD(){return late()?S.k:iso(new Date());}
  /* nhật ký đã chốt ngày cũ trước khi bài xong thì bổ sung điểm vào đúng ngày đó */
  function patchHist(n,d,v){
    try{
      if(!/^(thuy|hoa|phong)_luan$/.test(n))return;
      var h=JSON.parse(localStorage.getItem('kdrive_history')||'[]');if(!Array.isArray(h))return;
      for(var i=h.length-1;i>=0;i--)if(h[i]&&h[i].date===d){
        h[i].brain=h[i].brain||{quick:{},train:{}};h[i].brain.train=h[i].brain.train||{};
        h[i].brain.train[n]=parseFloat(v)||0;localStorage.setItem('kdrive_history',JSON.stringify(h));return;
      }
    }catch(e){}
  }
  window.TrainStore={
    today:today,begin:begin,late:late,day:day,dayKD:dayKD,
    set:function(k,v){try{localStorage.setItem(P+k,v);if(/_score$/.test(k)){var d=day();localStorage.setItem(P+k+'_date',d);if(d!==today())patchHist(k.replace(/_score$/,''),d,v);}}catch(e){}},
    get:function(k){try{return localStorage.getItem(P+k);}catch(e){return null;}},
    /* Điểm từng bài trong ngày: giữ điểm tốt nhất của MỖI bài, điểm cả ngày = bài 1 + bài 2 (không bị ghi đè khi vào lại trang hay chơi lại) */
    bai:function(luan,n){
      var d=this.get(luan+'_bai'+n+'_score_date'),s=parseFloat(this.get(luan+'_bai'+n+'_score')||'0')||0;
      return (d===today()||d===day())?s:0;
    },
    setBai:function(luan,n,score){
      var best=Math.max(this.bai(luan,n),Math.round(score)||0);
      this.set(luan+'_bai'+n+'_score',best);
      this.set(luan+'_score',this.bai(luan,1)+this.bai(luan,2));
      return best;
    },
    /* Việc nhà: mỗi việc làm xong tối đa choreMax lượt mỗi ngày (chống cày Coin). Chỉ tính lượt đã hoàn thành. */
    choreMax:3,
    choreTries:function(key,bai){try{var o=JSON.parse(localStorage.getItem('kd_chore_tries')||'{}')||{};return parseInt((o[dayKD()]||{})[key+'_'+bai],10)||0;}catch(e){return 0;}},
    choreTry:function(key,bai){try{var o=JSON.parse(localStorage.getItem('kd_chore_tries')||'{}');if(!o||typeof o!=='object'||Array.isArray(o))o={};var d=dayKD(),k=key+'_'+bai;o[d]=o[d]||{};o[d][k]=(parseInt(o[d][k],10)||0)+1;var ks=Object.keys(o).sort();while(ks.length>7)delete o[ks.shift()];localStorage.setItem('kd_chore_tries',JSON.stringify(o));return o[d][k];}catch(e){return 0;}},
    scoreToday:function(luan){
      var d=this.get(luan+'_score_date'),s=parseFloat(this.get(luan+'_score')||'0')||0;
      return d===today()?s:0;
    }
  };
  /* Mỗi bài có thời gian chơi cố định (giây chơi thật, tạm dừng khi ẩn app). Hết giờ thì chốt bài như khi hết sinh lực.
     Trước đây bài chạy tới khi hết sinh lực và cứ đủ 1000 điểm lại hồi 1 sinh lực, nên chơi càng lâu điểm càng phình. */
  var CAP={thuy_luan:150,hoa_luan:120,phong_luan:120},CHORE_CAP={thuy_luan:60,hoa_luan:60,phong_luan:60},TM=null,left=0,hud=null,running=false;   /* việc nhà buổi tối (?c=1..6, kd_chore.js đặt window.__chore) chỉ chơi CHORE_CAP[k] giây; việc chính giữ CAP */
  function capOf(k){return (window.__chore||/[?&]c=[1-6](&|$)/.test(location.search))?CHORE_CAP[k]:CAP[k];}
  function lk(){var m=/(thuy|hoa|phong)luan\.html/.exec(location.pathname);return m?m[1]+'_luan':null;}
  function fmt(n){n=Math.max(0,Math.ceil(n));return Math.floor(n/60)+':'+pad(n%60);}
  function paintHud(){
    if(!hud){hud=document.createElement('div');hud.id='kd-tcap';hud.setAttribute('aria-live','off');
      hud.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(max(20px,env(safe-area-inset-top,0px)) + 84px);z-index:10001;padding:3px 12px;border-radius:999px;background:rgba(20,14,40,.62);color:#fff;font:700 12.5px "Share Tech Mono",monospace;pointer-events:none;letter-spacing:.04em';
      document.body.appendChild(hud);}
    hud.textContent='Còn '+fmt(left);hud.style.color=left<=10?'#ffb4a2':'#fff';hud.style.display='';
  }
  function stopCap(){if(TM){clearInterval(TM);TM=null;}running=false;if(hud)hud.style.display='none';}
  function startCap(){
    var k=lk();if(!k)return;stopCap();left=capOf(k);running=true;cleanFrom=Date.now();paintHud();var last=Date.now();
    TM=setInterval(function(){
      var n=Date.now(),dt=(n-last)/1000;last=n;if(document.hidden)return;
      left-=Math.min(dt,1);paintHud();
      if(left<=0){stopCap();try{if(typeof isPlaying!=='undefined'&&isPlaying&&typeof window.finishGame==='function')window.finishGame();}catch(e){}}
    },250);
  }
  window.TrainStore.cap=function(){var k=lk();return k?capOf(k):0;};

  /* ===== ĐỘ KHÓ THEO THỜI GIAN, KHÔNG THEO ĐIỂM =====
     Trước đây cả ba bài đều lấy độ khó (và điểm mỗi lần đúng) từ chính tổng điểm đang có.
     Đó là vòng lặp tự nhân: điểm cao -> bậc cao -> mỗi lần đúng nhiều điểm hơn -> điểm lại cao hơn,
     nên điểm phình theo cấp số nhân với thời gian trụ được, và không hằng số nào chỉnh cho vừa được.
     Nay độ khó chạy theo thời gian đã chơi: ai cũng đi qua cùng một đường cong, điểm phản ánh
     làm tốt tới đâu chứ không phải trụ bao lâu. Thời lượng cố định nên vẫn so sánh được giữa các ngày. */
  window.TrainStore.progress=function(){var k=lk();if(!k||!running)return 0;return Math.min(1,Math.max(0,(capOf(k)-left)/capOf(k)));};
  window.TrainStore.elapsed=function(){var k=lk();return (k&&running)?Math.max(0,capOf(k)-left):0;};
  /* bậc khó 1..n theo thời gian đã chơi (mặc định 5 bậc, mỗi bậc dài CAP/n giây) */
  /* việc nhà 1 phút: tốc độ tăng nhanh, mỗi bậc ~6 giây, tới bậc cao nhất sau ~24 giây rồi giữ nguyên; việc chính giữ đường cong cũ */
  var RAMP_S=30;
  window.TrainStore.tier=function(n){n=n||5;var k=lk(),r=(k&&capOf(k)===CHORE_CAP[k]&&(window.__chore||/[?&]c=[1-6](&|$)/.test(location.search)))?Math.min(1,this.elapsed()/RAMP_S):this.progress();return Math.min(n,1+Math.floor(r*n));};

  /* ===== HỒI SINH LỰC THEO CHƠI SẠCH =====
     Trước đây cứ đủ mốc điểm là hồi một mạng, nên càng chơi lâu càng dễ sống, lại càng chơi lâu.
     Nay chỉ hồi khi giữ được CLEAN_MS liên tiếp không mắc lỗi: thưởng cho sự ổn định.
     Bài gọi cleanDue() mỗi lần ăn điểm và cleanReset() mỗi lần mắc lỗi. */
  var CLEAN_MS=30000,cleanFrom=0;
  window.TrainStore.cleanMs=CLEAN_MS;
  window.TrainStore.cleanReset=function(){cleanFrom=Date.now();};
  window.TrainStore.cleanDue=function(){
    if(!cleanFrom){cleanFrom=Date.now();return false;}
    if(Date.now()-cleanFrom>=CLEAN_MS){cleanFrom=Date.now();return true;}
    return false;
  };
  /* trần sinh lực: bằng đúng mức khởi đầu, nên hồi chỉ để vá lỗi chứ không tích luỹ thành đệm dày */
  window.TrainStore.HP_MAX=5;
  begin();   /* dự phòng: lấy lúc mở trang; bấm bắt đầu bài thì cập nhật lại */
  /* Bắt đầu: tên hàm thật có thể là startArena HOẶC triggerStartGame tùy bài (mỗi bài nén khác nhau).
     Kết thúc: nhiều bài không có window.finishGame lộ ra ngoài, nên đồng hồ không dựa vào đó nữa mà
     tự theo dõi #result-overlay - bài nào thắng/thua xong cũng bật class "active" lên đúng lúc đó,
     nên đấy là mốc chắc chắn nhất để chốt đồng hồ (xem hookResultOverlay bên dưới). */
  function wrap(){
    var starters=['startArena','triggerStartGame'];
    for(var i=0;i<starters.length;i++){
      (function(nm){
        if(typeof window[nm]==='function'&&!window[nm].__kdw){
          var f=window[nm],w=function(){begin();startCap();return f.apply(this,arguments);};w.__kdw=1;window[nm]=w;
        }
      })(starters[i]);
    }
    if(typeof window.finishGame==='function'&&!window.finishGame.__kdw){
      var g=window.finishGame,v=function(){stopCap();return g.apply(this,arguments);};v.__kdw=1;window.finishGame=v;
    }
  }
  wrap();window.addEventListener('load',wrap);
  function hookResultOverlay(){
    var ov=document.getElementById('result-overlay');if(!ov||ov.__kdwObs)return;
    ov.__kdwObs=1;
    new MutationObserver(function(){if(ov.classList.contains('active'))stopCap();}).observe(ov,{attributes:true,attributeFilter:['class']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hookResultOverlay);else hookResultOverlay();
  window.addEventListener('load',hookResultOverlay);
  var LABELS={'Kém':'Cần khởi động thêm','Trung Bình':'Ổn định','Giỏi':'Khá tốt','Xuất Sắc':'Rất tốt','Thần Đồng':'Bứt phá'};
  var STARS={'Kém':1,'Trung Bình':2,'Giỏi':3,'Xuất Sắc':4,'Thần Đồng':5};
  window.trainRankHTML=function(name){
    var n=STARS[name]||1,s='';for(var i=0;i<5;i++)s+=i<n?'★':'☆';
    return '<span class="rank-pill"><i>'+s+'</i>'+(LABELS[name]||name)+'</span>';
  };
  window.TRAIN_HOME='tram_dieu_phoi.html';
})();
