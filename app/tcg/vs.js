// Mở màn Sân Khấu Tử Thần: màn đen 3–3 → hai tướng đối mặt → câu chốt → rèm mở
// moMan({top,bot, line, sound, tone, noise, onStage}) ; top/bot = {html, art, name, role, c}
const vsKit=o=>{const snd=()=>o.sound?.();
 const noise=(sec,fn,ty,f0,f1,g0)=>{const A=snd();if(!A)return;const n=A.createBufferSource(),b=A.createBuffer(1,A.sampleRate*sec,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*fn(i/d.length);n.buffer=b;const f=A.createBiquadFilter(),g=A.createGain();f.type=ty;f.frequency.setValueAtTime(f0,A.currentTime);if(f1)f.frequency.exponentialRampToValueAtTime(f1,A.currentTime+sec);g.gain.value=g0;n.connect(f).connect(g).connect(A.destination);n.start()};
 const thump=k=>{o.tone(95*k,.5,'sine',.55,30);noise(.22,x=>(1-x)**3,'lowpass',1500,90,.5);navigator.vibrate?.(35)},slam=()=>{o.tone(150,.9,'sine',.6,26);o.tone(70,.8,'sawtooth',.18,30);noise(.7,x=>(1-x)**2.6,'lowpass',7000,120,.7);navigator.vibrate?.([70,30,60])},woosh=()=>noise(.45,x=>Math.sin(x*3.14),'bandpass',500,3800,.55),rise=s=>{o.tone(70,s,'sawtooth',.11,520);noise(s,x=>x*x,'highpass',900,6500,.2)};
 return{noise,thump,slam,woosh,rise}};
const moMan=o=>new Promise(done=>{const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,v=document.createElement('div');v.id='vs';let off=false;const T=[],at=(ms,f)=>T.push(setTimeout(()=>{if(!off)f()},ms)),{noise,thump,slam,woosh,rise}=vsKit(o);
 const side=(k,p)=>`<div class="pn ${k}" style="--c:${p.c}"><img src="art/${p.art}.jpg" alt=""><i class="ln"></i><div class="ch">${p.html}</div><div class="tx"><small>${p.role}</small><b>${p.name}</b></div></div>`;
 v.innerHTML=`<div class="sc"><b class="n1">3</b><i></i><b class="n2">3</b></div>${side('t',o.top)}${side('d',o.bot)}<svg class="bolt" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="g" d="M-2 57.300L102 42.700"/><path d="M-2 57.300L18 55.200L16 53.400L38 52.200L35 50.200L58 49.500L55 47.300L78 46.800L75 45.300L102 42.700"/></svg><div class="vv"><span>VS</span></div><div class="bd"><span>${o.line}</span></div><div class="cu"><i class="l"></i><i class="r"></i><div class="sp"></div><div class="ti"><span>SÂN KHẤU</span><b>TỬ THẦN</b></div></div><div class="wh"></div>`;
 document.body.append(v);const cl=(...c)=>v.classList.add(...c),shake=()=>{if(calm)return;v.classList.remove('sk');void v.offsetWidth;cl('sk')},wh=()=>{const w=v.querySelector('.wh');w.classList.remove('on');void w.offsetWidth;w.classList.add('on')};
 // chữ dài thì tự thu cho vừa một dòng
 v.querySelectorAll('.bd span,.tx b').forEach(e=>{const w=e.parentElement.className==='bd'?innerWidth*.83:e.parentElement.clientWidth,k=e.scrollWidth;if(k>w)e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)*w/k+'px'});
 const end=()=>{if(off)return;off=true;T.forEach(clearTimeout);v.classList.add('out');o.onStage?.();setTimeout(()=>v.remove(),350);done()};
 requestAnimationFrame(()=>cl('s0'));at(650,()=>{cl('s1');thump(1)});at(1250,()=>{cl('s2');thump(1.15)});
 at(2050,()=>{cl('s3');woosh()});at(2420,()=>{cl('s4');slam();shake()});
 at(3000,()=>{cl('s5');slam();wh();shake()});
 at(4150,()=>{cl('s6');woosh()});at(4330,()=>{slam();shake()});at(4700,()=>rise(1.35));
 at(6050,()=>{cl('s7');wh();slam();shake()});
 at(6350,()=>{cl('s8')});at(6750,()=>{slam();shake()});
 at(8300,()=>{cl('s9');o.onStage?.();noise(1.1,x=>Math.sin(x*3.14),'bandpass',350,1500,.5);o.tone(262,.9,'triangle',.12,523)});
 at(9400,end);
 // Chạm để bỏ qua, tính từ lúc hai tướng đã hiện
 at(2600,()=>v.onclick=end)});

// Kết màn: cùng khung với mở màn. Mỗi bên 2 lá, số đánh và số đỡ hiện ra, bên thua bị chém chéo và tối lại, chữ THẮNG / THUA nện xuống
// ketMan({top,bot, win, sound, tone, onCover}) ; top/bot = {html, ally, art, c, role, num}
const ketMan=o=>new Promise(done=>{const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,v=document.createElement('div');v.id='vs';v.className='kt '+(o.win?'w':'l');let off=false;const T=[],at=(ms,f)=>T.push(setTimeout(()=>{if(!off)f()},ms)),{noise,thump,slam,woosh}=vsKit(o);
 const X='<svg class="sl" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="z1" d="M3 16L50 47L97 86L48 52Z"/><path class="z2" d="M96 12L52 50L4 88L47 46Z"/></svg>',side=(k,p,lose)=>`<div class="pn ${k} ${lose?'lo':'wi'}" style="--c:${p.c}"><div class="pz"><img src="art/${p.art}.jpg" alt=""><i class="ln"></i><div class="ch">${p.html}</div><div class="al">${p.ally}</div><div class="nu ${(p.role==='ĐÁNH')?'n1':'n2'}"><small>${p.role}</small><b>${p.num}</b></div></div>${lose?X:''}</div>`;
 v.innerHTML=`${side('t',o.top,o.win)}${side('d',o.bot,!o.win)}<svg class="bolt" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="g" d="M-2 57.300L102 42.700"/><path d="M-2 57.300L18 55.200L16 53.400L38 52.200L35 50.200L58 49.500L55 47.300L78 46.800L75 45.300L102 42.700"/></svg><div class="bd"><span>${o.win?'THẮNG':'THUA'}</span></div><div class="wh"></div>`;
 document.body.append(v);const cl=c=>v.classList.add(c),shake=()=>{if(calm)return;v.classList.remove('sk');void v.offsetWidth;cl('sk')},wh=()=>{const w=v.querySelector('.wh');w.classList.remove('on');void w.offsetWidth;w.classList.add('on')};
 const end=()=>{if(off)return;off=true;T.forEach(clearTimeout);v.classList.add('out');setTimeout(()=>v.remove(),350);done()};
 requestAnimationFrame(()=>{cl('s0');wh()});at(120,()=>{cl('s3');woosh()});at(500,()=>{cl('s4');o.onCover?.();thump(1.2);shake()});
 at(1150,()=>{cl('kq1');thump(1)});at(1800,()=>{cl('kq2');thump(1.2)});
 at(2850,()=>{cl('kq3');noise(.3,x=>1-x,'highpass',5200,700,.5);navigator.vibrate?.(40)});at(3050,()=>{cl('kq4');noise(.3,x=>1-x,'highpass',4200,500,.5);navigator.vibrate?.(40)});
 at(3400,()=>{cl('kq5');slam();wh();shake()});at(3650,()=>o.win?[523,659,784,1047].forEach((f,i)=>setTimeout(()=>o.tone(f,.34),i*120)):[330,262,196].forEach((f,i)=>setTimeout(()=>o.tone(f,.5,'triangle',.2),i*230)));
 at(4100,()=>v.onclick=end);if(!o.stay)at(6200,end)});
