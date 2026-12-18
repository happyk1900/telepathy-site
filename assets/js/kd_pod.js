/* K-DRIVE · Phi thuyền Sao nhỏ (nút A.i) v1
   KDPod.mount(el,{base:'assets_pod/', hour:()=>new Date().getHours()}) -> {react,tap,setSyncing,setOffline,refresh,pause,resume,destroy,current}
   Không dùng thư viện. Không khoá đêm: 0h-5h chỉ đứng ngủ, không phản ứng. */
(function(g){
'use strict';
var EXPR=['happy_yellow','wink_pink','excited_cyan','love_purple','cool_orange','sleep_blue','surprised_green','shy_coral','crying_teal','proud_gold','pouty_red','dizzy_lime','dreamy_pearl','rainbow_glam','laugh_magenta','angel_cream','wizard_violet','singing_gold','cheering_peach','sleeping_lilac'];
/* sự việc -> [biểu cảm, ms giữ, lý do] */
var EV={open:['excited_cyan',2800,'mở app'],task:['cheering_peach',3000,'xong một việc'],all:['proud_gold',4200,'đủ việc hôm nay'],level:['rainbow_glam',4500,'lên Level'],unlock:['surprised_green',3000,'mở khóa mới'],coin:['laugh_magenta',2600,'nhận xu'],move:['cool_orange',3200,'tập xong / đủ bước'],breath:['angel_cream',6000,'thở sâu / Vô Ngã'],ai:['wizard_violet',4200,'AI trả lời'],streak:['love_purple',4200,'đủ chuỗi 7 ngày'],missed:['shy_coral',4200,'hôm qua nghỉ (nhẹ nhàng, không trách)'],tap:['wink_pink',1800,'chạm'],pout:['pouty_red',2600,'chạm 3-4 lần liên tiếp (chỉ để vui)'],spam:['dizzy_lime',2600,'chạm dồn 5 lần']};
function base(h){if(h<5)return 'sleeping_lilac';if(h<9)return 'singing_gold';if(h<21)return 'happy_yellow';if(h<23)return 'dreamy_pearl';return 'sleep_blue'}
var CSS='.kdpod{position:relative;width:100%;height:100%;aspect-ratio:1;-webkit-tap-highlight-color:transparent;user-select:none}'+
'.kdpod *{pointer-events:none}'+
'.kdpod-sh{position:absolute;left:28%;right:28%;bottom:-3%;height:5%;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.4),transparent 70%);filter:blur(3px);animation:kdpod-sh 5.4s ease-in-out infinite}'+
'@keyframes kdpod-sh{0%,100%{transform:scale(1);opacity:.8}50%{transform:scale(.86);opacity:.5}}'+
'.kdpod-body{position:absolute;inset:0;transform-origin:50% 60%}.kdpod.fl .kdpod-body{animation:kdpod-fl 5.4s ease-in-out infinite}.kdpod.q.fl .kdpod-body{animation-duration:9s}'+
'@keyframes kdpod-fl{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-3%) rotate(1deg)}}'+
'.kdpod-tap{position:absolute;inset:0}.kdpod-tap.pop{animation:kdpod-pop .5s cubic-bezier(.3,1.5,.5,1)}'+
'@keyframes kdpod-pop{0%{transform:scale(1)}30%{transform:scale(.95)}65%{transform:scale(1.04)}100%{transform:scale(1)}}'+
'.kdpod-pod{position:absolute;inset:0;width:100%;height:100%;display:block}'+
'.kdpod-dome{position:absolute;left:17.8%;top:26.6%;width:51.6%;height:45.4%;border-radius:50%;overflow:hidden}'+
'.kdpod-e{position:absolute;left:10%;top:2%;width:80%;aspect-ratio:1;height:auto;opacity:0;transform:scale(.84);transition:opacity .32s ease,transform .45s cubic-bezier(.3,1.5,.5,1)}'+
'.kdpod-e.on{opacity:1;transform:scale(1);animation:kdpod-br 6.5s ease-in-out .5s infinite}'+
'@keyframes kdpod-br{0%,100%{transform:translate(0,0) rotate(-2deg) scale(1)}25%{transform:translate(4%,-4%) rotate(1deg) scale(1.03)}50%{transform:translate(0,-6%) rotate(2deg) scale(1.04)}75%{transform:translate(-4%,-3%) rotate(-1deg) scale(1.02)}}'+
'.kdpod-noz,.kdpod-gem{position:absolute;border-radius:50%;mix-blend-mode:screen}'+
'.kdpod-noz{left:27.5%;top:80%;width:14%;height:14%;background:radial-gradient(circle,rgba(255,214,130,.95),rgba(255,150,60,.45) 45%,transparent 70%);animation:kdpod-nz 1.9s ease-in-out infinite}'+
'@keyframes kdpod-nz{0%,100%{opacity:.55;transform:scale(.9)}30%{opacity:1;transform:scale(1.12)}55%{opacity:.7;transform:scale(.97)}78%{opacity:.95;transform:scale(1.06)}}'+
'.kdpod-gem{left:60.6%;top:72.8%;width:8.4%;height:6.4%;background:radial-gradient(circle,rgba(190,255,250,.95),rgba(100,240,235,.4) 50%,transparent 72%);animation:kdpod-gm 3.2s ease-in-out infinite}'+
'@keyframes kdpod-gm{0%,100%{opacity:.35;transform:scale(.9)}50%{opacity:1;transform:scale(1.25)}}'+
'.kdpod.q .kdpod-noz{animation-duration:4s;opacity:.4}.kdpod.q .kdpod-gem{animation-duration:6s}'+
'.kdpod-fx{position:absolute;inset:0;width:100%;height:100%}'+
'.kdpod.rm *{animation:none!important;transition:none!important}';
function addCss(){if(document.getElementById('kdpod-css'))return;var s=document.createElement('style');s.id='kdpod-css';s.textContent=CSS;document.head.appendChild(s)}
function el(t,c,p){var e=document.createElement(t);if(c)e.className=c;if(p)p.appendChild(e);return e}
function mount(host,o){
 o=o||{};addCss();
 var B=o.base||'assets_pod/',hourFn=o.hour||function(){return new Date().getHours()};
 var rm=o.reduced!=null?o.reduced:(g.matchMedia&&g.matchMedia('(prefers-reduced-motion:reduce)').matches);
 var size=host.getBoundingClientRect().width||64;
 var fx=o.fx!=null?o.fx:size>=72, fl=o.float!==false, shadow=o.shadow!==false&&size>=72;
 var root=el('div','kdpod'+(fl?' fl':'')+(rm?' rm':''),host);
 if(shadow)el('div','kdpod-sh',root);
 var body=el('div','kdpod-body',root),tp=el('div','kdpod-tap',body);
 var pod=el('img','kdpod-pod',tp);pod.src=B+'pod_ho.webp';pod.alt='';pod.decoding='async';
 var dome=el('div','kdpod-dome',tp),e1=el('img','kdpod-e',dome),e2=el('img','kdpod-e',dome);e1.alt=e2.alt='';
 el('div','kdpod-noz',tp);el('div','kdpod-gem',tp);
 var cv=null,cx=null,W=0;
 if(fx&&!rm){cv=el('canvas','kdpod-fx',tp);cx=cv.getContext('2d')}
 var cur='',flip=0,react=null,until=0,sync=false,off=false,taps=[],tm=0,paused=false,P=[],run=false,last=0,ae=0,ad=0,iv=0;
 function quiet(){return hourFn()<5}
 function pick(){var h=hourFn();if(h<5)return 'sleeping_lilac';if(off)return 'crying_teal';if(sync)return 'dizzy_lime';if(react&&Date.now()<until)return EV[react][0];if(g.__kdAllDone&&g.__kdAllDone())return 'proud_gold';return base(h)}
 function show(){var n=pick();root.classList.toggle('q',quiet());if(n===cur)return;cur=n;var a=flip?e2:e1,b=flip?e1:e2;flip^=1;a.src=B+'st/'+n+'.webp?v=6';a.classList.remove('on');void a.offsetWidth;a.classList.add('on');b.classList.remove('on');if(o.onChange)try{o.onChange(n)}catch(e){}}
 function fire(k){if(quiet()||!EV[k]){show();return false}react=k;until=Date.now()+EV[k][1];show();clearTimeout(tm);tm=setTimeout(show,EV[k][1]+30);return true}
 function sz(){if(!cv)return;var r=cv.getBoundingClientRect(),d=Math.min(g.devicePixelRatio||1,2);W=r.width;cv.width=r.width*d;cv.height=r.height*d;cx.setTransform(d,0,0,d,0,0)}
 var N={x:.3452,y:.878},D={x:.4355,y:.493,rx:.259,ry:.228};
 function ember(){var a=2.5+Math.random()*.9;P.push({t:'e',x:N.x-.01,y:N.y+.012,vx:Math.cos(a)*.05*(.6+Math.random()),vy:Math.sin(a)*.05*(.6+Math.random())+.03,l:0,L:.9+Math.random()*.8,r:.004+Math.random()*.005})}
 function dust(){var a=Math.random()*6.28,r=Math.sqrt(Math.random());P.push({t:'d',x:D.x+Math.cos(a)*r*D.rx*.85,y:D.y+Math.sin(a)*r*D.ry*.85,vx:(Math.random()-.5)*.01,vy:-.008-Math.random()*.012,l:0,L:2.5+Math.random()*2,r:.003+Math.random()*.004})}
 function burst(){for(var i=0;i<14;i++){var a=Math.random()*6.28,v=.12+Math.random()*.18;P.push({t:'b',x:D.x,y:D.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,L:.7+Math.random()*.4,r:.005+Math.random()*.005})}}
 function frame(ts){if(!run)return;requestAnimationFrame(frame);var dt=Math.min(.05,(ts-last)/1000||.016);last=ts;var q=quiet();
  ae+=dt;ad+=dt;if(!q&&ae>.16){ae=0;ember()}if(ad>(q?1.2:.55)){ad=0;dust()}
  cx.clearRect(0,0,W,W);
  for(var i=P.length-1;i>=0;i--){var p=P[i];p.l+=dt;if(p.l>p.L){P.splice(i,1);continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;var u=p.l/p.L,al=p.t==='d'?Math.sin(u*Math.PI)*.8:(1-u);if(p.t==='b'){p.vx*=.96;p.vy*=.96}
   var X=p.x*W,Y=p.y*W,R=p.r*W*(p.t==='e'?(1-u*.6):1);cx.save();
   if(p.t==='d'){cx.beginPath();cx.ellipse(D.x*W,D.y*W,D.rx*W,D.ry*W,0,0,6.283);cx.clip()}
   var gr=cx.createRadialGradient(X,Y,0,X,Y,R*3),c=p.t==='e'?'255,170,70':p.t==='b'?'255,235,150':'255,240,255';
   gr.addColorStop(0,'rgba('+c+','+al+')');gr.addColorStop(1,'rgba('+c+',0)');cx.fillStyle=gr;cx.beginPath();cx.arc(X,Y,R*3,0,6.283);cx.fill();cx.restore()}}
 function start(){if(!cv||run||paused)return;run=true;last=performance.now();requestAnimationFrame(frame)}
 function stop(){run=false}
 function vis(){if(document.hidden)stop();else if(!paused)start()}
 document.addEventListener('visibilitychange',vis);
 if(cv){sz();g.addEventListener('resize',sz);start()}
 e1.src=B+'st/'+base(hourFn())+'.webp?v=6';cur='';show();
 setTimeout(function(){EXPR.forEach(function(n){var i=new Image();i.src=B+'st/'+n+'.webp?v=6'})},2500);
 iv=setInterval(show,30000);
 var api={
  react:function(k){return fire(k)},
  tap:function(){if(quiet())return false;var t=tp;t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop');var n=Date.now();taps=taps.filter(function(x){return n-x<3000});taps.push(n);if(cv&&!rm)burst();return fire(taps.length>=5?'spam':taps.length>=3?'pout':'tap')},
  setSyncing:function(b){sync=!!b;show()},setOffline:function(b){off=!!b;show()},
  refresh:show,current:function(){return cur},
  pause:function(){paused=true;stop();root.style.visibility='hidden'},
  resume:function(){paused=false;root.style.visibility='';start()},
  destroy:function(){stop();clearInterval(iv);clearTimeout(tm);document.removeEventListener('visibilitychange',vis);g.removeEventListener('resize',sz);if(root.parentNode)root.parentNode.removeChild(root)}
 };
 return api}
g.KDPod={mount:mount,EXPRESSIONS:EXPR,EVENTS:Object.keys(EV),VERSION:1};
})(window);
