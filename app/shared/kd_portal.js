/* K-DRIVE · Cổng vũ trụ: các món bay ngẫu nhiên, chậm, trong canvas tròn.
   Dùng: var p=KDPortal.mount(canvas,{base:'assets_cong/', sprites:['phi_hanh_gia','ve_tinh','ten_lua','meo','ga']});
   Trả về {stop(),start()}. Canvas nằm trong ô tròn overflow:hidden. */
(function(w){
function R(a,b){return a+Math.random()*(b-a)}
function mount(cv,o){
 var cx=cv.getContext('2d'),S=0,dpr=Math.min(w.devicePixelRatio||1,2);
 var names=o.sprites||['phi_hanh_gia','ve_tinh','ten_lua','meo','ga'],base=o.base||'';
 var DUR=o.dur||[24,38],GAP=o.gap||[4,9],MAX=o.max||3,gate=o.gate||function(){return true};       // giây
 var reduce=w.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 function size(){var r=cv.getBoundingClientRect();S=Math.round(r.width*dpr);cv.width=S;cv.height=S}
 size();w.addEventListener('resize',size);
 var imgs={},ok=0;names.forEach(function(n){var i=new Image();i.onload=function(){ok++};i.src=base+n+'.webp';imgs[n]=i});
 var list=[],last='',nextAt=.4,t0=performance.now(),prev=0,raf=0,run=false;
 function spawn(){
  var pool=names.filter(function(n){return n!==last});var n=pool[Math.floor(Math.random()*pool.length)];last=n;
  var im=imgs[n],ar=im.height/im.width,wd=R(.17,.30)*S,e=Math.floor(Math.random()*4),m=.25*S,t=R(.12,.88),sx,sy,ex,ey;
  if(e==0){sx=-m;sy=t*S;ex=S+m;ey=R(.1,.9)*S}else if(e==1){sx=S+m;sy=t*S;ex=-m;ey=R(.1,.9)*S}
  else if(e==2){sx=t*S;sy=-m;ex=R(.1,.9)*S;ey=S+m}else{sx=t*S;sy=S+m;ex=R(.1,.9)*S;ey=-m}
  var dir=Math.atan2(ey-sy,ex-sx),rocket=n==='ten_lua';
  list.push({im:im,w:wd,h:wd*ar,sx:sx,sy:sy,ex:ex,ey:ey,dur:R(DUR[0],DUR[1]),t0:null,rot:rocket?dir+Math.PI/4:R(-.4,.4),spin:rocket?0:R(-.05,.05),wob:R(0,6),amp:R(.008,.02)*S});
 }
 function frame(now){var t=(now-t0)/1000;prev=t;cx.clearRect(0,0,S,S);
  if(reduce){if(!list.length&&ok>=names.length){spawn();list[0].t0=t-list[0].dur*.5}}
  else if(t>nextAt&&list.length<MAX&&ok>=names.length){spawn();nextAt=t+R(GAP[0],GAP[1])}
  for(var i=list.length-1;i>=0;i--){var s=list[i];if(s.t0===null)s.t0=t;var u=(t-s.t0)/s.dur;if(u>1){list.splice(i,1);continue}
   var x=s.sx+(s.ex-s.sx)*u,y=s.sy+(s.ey-s.sy)*u+Math.sin(u*3+s.wob)*s.amp,a=Math.min(1,u*8,(1-u)*8),sc=.9+.2*Math.sin(u*Math.PI);
   cx.save();cx.globalAlpha=a;cx.translate(x,y);cx.rotate(s.rot+s.spin*(t-s.t0));cx.drawImage(s.im,-s.w*sc/2,-s.h*sc/2,s.w*sc,s.h*sc);cx.restore()}
  if(run&&!reduce){if(!gate()){run=false;return}raf=requestAnimationFrame(frame)}}
 function start(){if(run||!gate())return;run=true;raf=requestAnimationFrame(frame)}
 function stop(){run=false;cancelAnimationFrame(raf)}
 if(reduce)setTimeout(function(){frame(performance.now())},500);else start();
 document.addEventListener('visibilitychange',function(){if(reduce)return;if(document.hidden)stop();else start()});
 return {start:start,stop:stop};
}
w.KDPortal={mount:mount};
})(window);
