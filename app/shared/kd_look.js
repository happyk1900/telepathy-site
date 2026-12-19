/* ===== kd_look.js: ĐỒ BIỂU DIỄN CỦA 8 BẠN ĐỒNG HÀNH =====
   Ngày thường các bạn giữ diện mạo gốc (kdrive_mascots.js). Chỉ khi hát hoặc chơi DJ mới "lên đồ":
   - HÁT: nhân vật gốc mặc áo biểu diễn viền neon, cầm micro vàng, có sao và nốt nhạc (vẽ chồng bằng opts.acc).
   - DJ:  bản "chiến binh công nghệ" của từng bạn (đầu giáp góc cạnh, mắt khe neon), thêm tai nghe vắt cổ và thanh equalizer.
   Cả hai đều có 5 cấp như bản gốc (mắt sáng dần, cấp 4 có khung ngắm, cấp 5 có vương miện năng lượng).
   API: KDLook.draw(id, level, mode, opts) trả về chuỗi SVG (mode: 'sing' | 'dj'; opts như kdMascot: acc, noCrown, blink). Cần kdrive_mascots.js nạp trước. */
(function () {
'use strict';
if (window.KDLook) return;
/* 8 nhân vật phong cách "chiến binh công nghệ": đầu chamfer góc cạnh, giáp, kính HUD, mắt khe phát sáng */
var N8={};
function P(pts){return pts.map(function(p){return p[0]+','+p[1]}).join(' ')}
function mirror(pts){return pts.map(function(p){return [200-p[0],p[1]]})}
function poly(pts,fill,stroke,sw,extra){return '<polygon points="'+P(pts)+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+(sw||1.6)+'" stroke-linejoin="round"':'')+(extra||'')+'/>'}
function both(pts,fill,stroke,sw,extra){return poly(pts,fill,stroke,sw,extra)+poly(mirror(pts),fill,stroke,sw,extra)}
function lg(id,c1,c2,vert){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(vert?0:1)+'" y2="'+(vert?1:1)+'"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient>'}
function glowF(id,c){return '<filter id="'+id+'" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'}
/* mắt khe: n=1 gần như tắt, 5 sáng rực */
function slit(cx,cy,n,col,flip,w0){
  var w=(w0||15),h=[1.6,3.4,5,6.4,7.4][n-1],op=[.45,.8,1,1,1][n-1],s=flip?-1:1;
  var pts=[[cx-w*s,cy+h*.2],[cx+w*s,cy-h*1.1],[cx+w*.75*s,cy+h*.9],[cx-w*.85*s,cy+h*.9]];
  return '<g opacity="'+op+'">'+poly(pts,col,null,0,n>=3?' filter="url(#gl)"':'')+(n>=4?poly([[cx-w*.3*s,cy-h*.15],[cx+w*.5*s,cy-h*.6],[cx+w*.4*s,cy+h*.1],[cx-w*.3*s,cy+h*.3]],'#fff',null,0,' opacity=".85"'):'')+'</g>'}
function crown(n,opts,c1,c2){
  if(n<5||(opts&&opts.noCrown))return '';
  return '<g filter="url(#gl)">'+poly([[78,36],[86,12],[94,30],[100,4],[106,30],[114,12],[122,36]],c1,c2,1.5)+'<polygon points="92,36 100,22 108,36" fill="#fff" opacity=".7"/></g>';
}
function extras(n,c){
  if(n==1)return '<g fill="'+c+'" opacity=".55" font-family="Be Vietnam Pro,sans-serif" font-weight="700"><text x="160" y="44" font-size="16">z</text><text x="172" y="30" font-size="12">z</text></g>';
  if(n==4)return '<g stroke="'+c+'" stroke-width="2" stroke-linecap="round" opacity=".9"><path d="M30 50h14M30 50v14"/><path d="M170 50h-14M170 50v14"/></g>';
  if(n==5)return '<g stroke="'+c+'" stroke-width="2" stroke-linecap="round" opacity=".95"><path d="M26 46h18M26 46v18"/><path d="M174 46h-18M174 46v18"/><path d="M26 150h18M26 150v-12"/><path d="M174 150h-18M174 150v-12"/></g>';
  return '';
}
function wrap(name,n,defs,body,opts,acc){
  return '<svg viewBox="0 0 200 200" role="img" aria-label="'+name+' cấp '+n+'"><defs>'+glowF('gl')+defs+'</defs>'+body+((opts&&opts.acc)||'')+'</svg>';
}
function shoulders(c1,c2,acc){return poly([[22,200],[40,166],[160,166],[178,200]],'url(#armor)',c2,1.6)+poly([[70,166],[130,166],[118,184],[82,184]],c2,null,0,' opacity=".9"')+'<path d="M40 176L62 176M160 176L138 176" stroke="'+acc+'" stroke-width="2.4" stroke-linecap="round"/><path d="M92 190h16" stroke="'+acc+'" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>'}

/* 1 · Baby Boo: cô bé chiến binh công nghệ, tóc mận búi hai chỏm góc cạnh, mắt khe hổ phách, chỉ có chiếc mũi là mũi heo */
N8.pig=function(n,o){var A='#d17bff',G='#ffb84a',D='#251a33',M='#4a3a66',HR='#5a2e70';
 var defs=lg('armor','#3d2f52','#1d1530',true)+lg('skin','#f6d2b8','#d49a7e',true)+lg('hair','#a566bd','#3d1d58',true)+lg('snout','#ffb0c8','#e0709a',true);
 function bun(cx){var r=19,pts=[];for(var k=0;k<8;k++){var a=Math.PI/8+k*Math.PI/4;pts.push([cx+Math.cos(a)*r,44+Math.sin(a)*r])}return poly(pts,'url(#hair)',HR,1.8)}
 var b=shoulders(M,D,A)
 +bun(38)+bun(162)
 +poly([[80,146],[120,146],[124,176],[76,176]],'#c88e6e',null)
 +poly([[54,68],[146,68],[158,98],[154,130],[134,158],[66,158],[46,130],[42,98]],'url(#skin)',D,2)
 +both([[44,102],[34,108],[36,128],[46,126]],'url(#skin)',D,1.6)
 +poly([[42,98],[43,68],[52,48],[70,36],[100,30],[130,36],[148,48],[157,68],[158,98],[150,80],[138,68],[116,62],[100,70],[84,62],[62,68],[50,80]],'url(#hair)',HR,1.8)
 +poly([[84,40],[100,36],[116,40],[100,48]],'#ffffff',null,0,' opacity=".22"')
 +'<path d="M70 62L76 46M96 60L100 42M126 62L122 46" stroke="#e9c4f5" stroke-width="1.8" stroke-linecap="round" opacity=".45"/>'
 +'<path d="M54 132L74 154H126L146 132" fill="none" stroke="'+A+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>'
 +both([[44,98],[40,124],[50,138],[52,116]],'url(#hair)',HR,1.6)
 +poly([[66,50],[72,40],[78,50],[88,54],[78,58],[72,68],[66,58],[56,54]],'#ffe27a','#f2b233',1.2)
 +slit(76,98,n,G,false,17)+slit(124,98,n,G,true,17)
 +'<path d="M58 92l-9 -6M60 98l-10 -2M142 92l9 -6M140 98l10 -2" stroke="'+G+'" stroke-width="2.2" stroke-linecap="round"/>'
 +'<ellipse cx="62" cy="116" rx="10" ry="5.5" fill="#ff8fa3" opacity=".45"/><ellipse cx="138" cy="116" rx="10" ry="5.5" fill="#ff8fa3" opacity=".45"/>'
 +poly([[88,106],[112,106],[116,114],[112,122],[88,122],[84,114]],'url(#snout)','#c9627d',1.8)
 +'<ellipse cx="94.5" cy="114" rx="2.4" ry="3.6" fill="#9a3a5c"/><ellipse cx="105.5" cy="114" rx="2.4" ry="3.6" fill="#9a3a5c"/>'
 +'<path d="M90 134Q100 140 110 134" stroke="#9a4a5a" stroke-width="3" fill="none" stroke-linecap="round"/>'
 +'<circle cx="38" cy="116" r="3.6" fill="'+A+'" filter="url(#gl)"/><circle cx="162" cy="116" r="3.6" fill="'+A+'" filter="url(#gl)"/>'
 +crown(n,o,'#ffd45a','#b8860b')+extras(n,A);
 return wrap('Baby Boo',n,defs,b,o)};

/* 2 · Kairos: người dẫn đường đáng tin, kính một mắt công nghệ (scouter) */
N8.kairos=function(n,o){var A='#35d0ff',D='#0d1220',M='#1f2a40',SK='#d9a581',SKD='#a8744f',HR='#0b0e16';
 var defs=lg('armor','#2a3652','#0d1220',true)+lg('skin','#e6b894','#bd8661',true);
 function eye(cx,flip){var s=flip?-1:1,pts=[[cx-13*s,100],[cx-3*s,93],[cx+12*s,95],[cx+14*s,100],[cx+2*s,104]];
  if(n==1)return '<path d="M'+(cx-13*s)+' 99Q'+cx+' 105 '+(cx+13*s)+' 99" fill="none" stroke="'+D+'" stroke-width="3" stroke-linecap="round"/>';
  return poly(pts,'#f4f1ea',D,1.4)+'<circle cx="'+(cx+1*s)+'" cy="99" r="4.4" fill="#2a4a63"/><circle cx="'+(cx+1*s)+'" cy="99" r="1.8" fill="#04121c"/><circle cx="'+(cx-0.5*s)+'" cy="97.4" r="1.1" fill="#fff"/>'+(n==2?poly([[cx-13*s,100],[cx-3*s,93],[cx+12*s,95],[cx+14*s,97],[cx+2*s,96]],SK,null,0,'')+'<path d="M'+(cx-13*s)+' 100L'+(cx+14*s)+' 97" stroke="'+D+'" stroke-width="1.6"/>':'');}
 var glow=n>=4?' filter="url(#gl)"':'';
 var b=shoulders(M,D,A)
 +poly([[80,146],[120,146],[124,176],[76,176]],SKD,null)
 +poly([[62,162],[138,162],[148,190],[52,190]],'#0d1220',A,1.4)
 +poly([[88,166],[112,166],[106,184],[94,184]],A,null,0,' opacity=".9"')+'<polygon points="100,170 105,173 105,179 100,182 95,179 95,173" fill="#0d1220"/>'
 +poly([[54,68],[146,68],[158,98],[154,130],[134,158],[66,158],[46,130],[42,98]],'url(#skin)',D,2)
 +both([[44,102],[34,108],[36,128],[46,126]],'url(#skin)',D,1.6)
 +poly([[42,98],[43,68],[52,48],[66,36],[74,24],[86,34],[96,18],[108,32],[122,22],[130,36],[144,32],[148,50],[158,70],[158,98],[152,82],[146,70],[132,66],[112,72],[92,70],[70,66],[52,78]],HR,D,1.6)
 +poly([[52,78],[70,66],[92,70],[112,72],[132,66],[146,70],[140,62],[118,58],[92,60],[66,60]],HR,null)
 +poly([[68,40],[74,24],[86,34],[80,46]],'#2a3a5a',null,0,' opacity=".75"')+poly([[108,32],[122,22],[130,36],[116,44]],'#2a3a5a',null,0,' opacity=".6"')
 +poly([[54,84],[96,85],[94,90],[58,90]],HR,null)+poly([[146,84],[104,85],[106,90],[142,90]],HR,null)
 +poly([[42,62],[100,54],[158,62],[158,76],[100,68],[42,76]],'#2b3656','#0d1220',1.8)
 +poly([[42,64],[28,72],[20,92],[44,80]],'#2b3656','#0d1220',1.6)+'<path d="M40 70Q28 76 24 88" stroke="'+A+'" stroke-width="1.8" fill="none" opacity=".85"/>'
 +'<rect x="80" y="48" width="40" height="24" rx="6" fill="#aab6cf" stroke="#0d1220" stroke-width="2"/><path d="M100 52L108 60L100 68L92 60Z" fill="'+A+'" stroke="#0d1220" stroke-width="1.5" stroke-linejoin="round"/><circle cx="100" cy="60" r="2.4" fill="#0d1220"/>'
 +eye(76,false)+eye(124,true)
 +'<path d="M162 104H150" stroke="#2f3b57" stroke-width="5" stroke-linecap="round"/>'
 +'<rect x="100" y="82" width="48" height="34" rx="12" fill="'+A+'" fill-opacity="'+(n==1?.12:.22)+'" stroke="#2f3b57" stroke-width="5"/><rect x="100" y="82" width="48" height="34" rx="12" fill="none" stroke="'+A+'" stroke-width="2" opacity=".95"'+glow+'/>'
 +'<path d="M108 90h14M108 96h8" stroke="'+A+'" stroke-width="2" stroke-linecap="round" opacity=".9"/><path d="M106 88Q114 84 126 85" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>'
 +poly([[96,100],[104,100],[108,124],[92,124]],SKD,null,0,' opacity=".3"')
 +'<path d="M88 138Q100 144 112 136" stroke="#8a4a3a" stroke-width="3.2" fill="none" stroke-linecap="round"/>'
 +'<circle cx="38" cy="116" r="3.6" fill="'+A+'" filter="url(#gl)"/>'
 +crown(n,o,'#ffd45a','#b8860b')+extras(n,A);
 return wrap('Kairos',n,defs,b,o)};

/* 3 · Lumina: phi hành gia, mũ giáp trắng + kính tím */
N8.lumina=function(n,o){var A='#a77bff',D='#1c1536',M='#8a96b8';
 var defs=lg('armor','#cfd6ea','#7480a3',true)+lg('shell','#f4f6ff','#aab4d2',true)+'<radialGradient id="vis" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#3b2a78"/><stop offset="1" stop-color="#0d0824"/></radialGradient>';
 var b=shoulders('#cfd6ea','#5c678c',A)
 +poly([[60,48],[140,48],[164,80],[164,130],[140,160],[60,160],[36,130],[36,80]],'url(#shell)','#5c678c',2.4)   /* mũ */
 +poly([[54,66],[146,66],[154,96],[148,128],[126,148],[74,148],[52,128],[46,96]],'url(#vis)','#5c678c',2.2)   /* kính */
 +poly([[62,74],[96,70],[84,80],[66,86]],'#fff',null,0,' opacity=".28"')
 +slit(80,100,n,A,false,14)+slit(120,100,n,A,true,14)
 +'<path d="M84 128h32" stroke="'+A+'" stroke-width="2.4" stroke-linecap="round" opacity="'+(n>=3?.8:.35)+'"/>'
 +both([[36,92],[22,98],[24,126],[38,122]],'#7480a3','#5c678c',1.6)+both([[28,100],[28,120]],'none',A,2.6)    /* tai nghe/vành */
 +poly([[90,48],[110,48],[106,56],[94,56]],A,null,0,' opacity=".9"')
 +'<path d="M150 62q16 -18 30 -4" fill="none" stroke="'+A+'" stroke-width="3" stroke-linecap="round"/><circle cx="182" cy="58" r="4" fill="'+A+'" filter="url(#gl)"/>'
 +crown(n,o,'#ffd45a','#b8860b')+extras(n,A);
 return wrap('Lumina',n,defs,b,o)};

/* 4 · Aether: tinh thể sao lơ lửng */
N8.aether=function(n,o){var A='#2de2c0',D='#06353a';
 var defs=lg('armor','#12474d','#06262a',true)+'<linearGradient id="cr1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9ffbe9"/><stop offset=".55" stop-color="#2de2c0"/><stop offset="1" stop-color="#0b8a86"/></linearGradient><linearGradient id="cr2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6fff6"/><stop offset="1" stop-color="#1bb8a2"/></linearGradient>';
 var b='<ellipse cx="100" cy="100" rx="82" ry="24" fill="none" stroke="'+A+'" stroke-width="1.6" opacity=".5" transform="rotate(-24 100 100)"/><ellipse cx="100" cy="100" rx="70" ry="18" fill="none" stroke="'+A+'" stroke-width="1.2" stroke-dasharray="4 5" opacity=".5" transform="rotate(18 100 100)"/>'
 +poly([[100,22],[154,62],[154,128],[100,176],[46,128],[46,62]],'url(#cr1)',D,2.2)
 +poly([[100,22],[154,62],[100,92]],'#e8fffb',null,0,' opacity=".5"')
 +poly([[100,22],[46,62],[100,92]],'#ffffff',null,0,' opacity=".18"')
 +poly([[46,62],[100,92],[46,128]],'#0b8a86',null,0,' opacity=".35"')
 +poly([[154,128],[100,92],[154,62]],'#0b8a86',null,0,' opacity=".25"')
 +poly([[100,92],[154,128],[100,176],[46,128]],'url(#cr2)',null,0,' opacity=".35"')
 +'<path d="M100 22V92M46 62L100 92L154 62M46 128L100 92L154 128" stroke="'+D+'" stroke-width="1.2" opacity=".5" fill="none"/>'
 +poly([[58,92],[142,92],[136,108],[64,108]],'#04282b',null,0,' opacity=".85"')
 +slit(80,99,n,'#eafffb',false,13)+slit(120,99,n,'#eafffb',true,13)
 +'<path d="M70 190l10-22 M130 190l-10-22 M100 196v-18" stroke="'+A+'" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>'
 +'<circle cx="20" cy="70" r="4" fill="'+A+'" filter="url(#gl)"/><circle cx="182" cy="140" r="3.4" fill="'+A+'" filter="url(#gl)"/>'
 +crown(n,o,'#ffd45a','#b8860b')+extras(n,A);
 return wrap('Aether',n,defs,b,o)};

/* 5 · Mèo Mecha Cyber */
N8.cat_mecha=function(n,o){var A='#3ee6ff',D='#1d2536',M='#aab6cc';
 var defs=lg('armor','#8d9ab4','#3a455c',true)+lg('head','#eef2fa','#9ba8c2',true);
 var b=shoulders(M,D,A)
 +both([[44,76],[34,20],[78,52]],'url(#head)',D,2)+both([[46,66],[41,36],[64,54]],A,null,0,' opacity=".8"')    /* tai dao */
 +poly([[52,62],[148,62],[166,96],[156,136],[126,160],[74,160],[44,136],[34,96]],'url(#head)',D,2.2)
 +poly([[52,86],[148,86],[156,104],[100,118],[44,104]],'#0c1424',null,0,' opacity=".9"')   /* kính ngang */
 +slit(76,96,n,A,false,17)+slit(124,96,n,A,true,17)
 +poly([[62,122],[138,122],[126,152],[100,162],[74,152]],'#c5cfe2',D,1.8)                  /* mặt nạ dưới */
 +poly([[92,126],[108,126],[100,136]],A,null,0,' opacity=".95"')
 +'<path d="M100 136v8M86 146q14 6 28 0" stroke="'+D+'" stroke-width="2" fill="none" stroke-linecap="round"/>'
 +both([[58,132],[22,124]],'none',A,2.2)+both([[58,140],[24,142]],'none',A,2.2)+both([[60,148],[28,160]],'none',A,2.2)   /* râu laser */
 +poly([[90,62],[110,62],[104,74],[96,74]],A,null,0,' opacity=".9"')
 +crown(n,o,'#ffd45a','#b8860b')+extras(n,A);
 return wrap('Mèo Mecha Cyber',n,defs,b,o)};

/* 6 · Cáo Lượng Tử */
N8.fox_quantum=function(n,o){var A='#b46bff',O='#ff7a2f',D='#241633';
 var defs=lg('armor','#4a2d6e','#1d1030',true)+lg('head','#ff9a4a','#e2561a',true);
 var b=shoulders('#4a2d6e',D,A)
 +both([[40,82],[28,10],[84,52]],'url(#head)',D,2)+both([[44,70],[37,26],[68,54]],'#2b1740',null,0,' opacity=".9"')
 +poly([[46,66],[154,66],[168,92],[132,150],[100,174],[68,150],[32,92]],'url(#head)',D,2.2)   /* mặt cáo nhọn */
 +poly([[100,110],[160,92],[132,150],[100,174],[68,150],[40,92]],'#fff5ea',null,0,' opacity=".92"')   /* má trắng */
 +poly([[100,70],[126,70],[100,96]],'#2b1740',null,0,' opacity=".25"')
 +poly([[52,84],[92,92],[88,104],[56,98]],'#1c0f2b',null,0,' opacity=".9"')+poly([[148,84],[108,92],[112,104],[144,98]],'#1c0f2b',null,0,' opacity=".9"')
 +slit(72,94,n,A,false,13)+slit(128,94,n,A,true,13)
 +poly([[90,150],[110,150],[100,166]],'#1c0f2b',D,1.4)                           /* mũi */
 +'<g fill="none" stroke="'+A+'" stroke-width="2" opacity=".95" filter="url(#gl)"><ellipse cx="100" cy="68" rx="12" ry="5" transform="rotate(0 100 68)"/><ellipse cx="100" cy="68" rx="12" ry="5" transform="rotate(60 100 68)"/><ellipse cx="100" cy="68" rx="12" ry="5" transform="rotate(120 100 68)"/></g><circle cx="100" cy="68" r="2.6" fill="#fff"/>'
 +'<path d="M70 124l-18 4M130 124l18 4" stroke="'+D+'" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>'
 +crown(n,o,'#ffd45a','#b8860b')+extras(n,A);
 return wrap('Cáo Lượng Tử',n,defs,b,o)};

/* 7 · Sư Tử Hoa Sen */
N8.lion_zen=function(n,o){var A='#ffd36b',R='#e58a6a',D='#33200f';
 var defs=lg('armor','#7a4a2a','#2e1c0f',true)+lg('mane','#f6a583','#b8503a',true)+lg('head','#ffd98a','#d9953a',true);
 var petals=''; [[-62,60],[-40,34],[-14,22]].forEach(function(p){});
 var b=shoulders('#7a4a2a',D,A)
 +both([[50,100],[14,94],[20,64],[44,66]],'url(#mane)',D,1.6)+both([[48,76],[22,48],[18,22],[56,52]],'url(#mane)',D,1.6)
 +both([[62,56],[44,18],[78,38],[88,54]],'url(#mane)',D,1.6)+poly([[88,50],[100,8],[112,50]],'url(#mane)',D,1.6)
 +both([[44,112],[20,132],[30,160],[62,146]],'url(#mane)',D,1.6)+poly([[70,150],[100,184],[130,150]],'url(#mane)',D,1.6)
 +poly([[58,64],[142,64],[158,96],[150,136],[124,158],[76,158],[50,136],[42,96]],'url(#head)',D,2.2)
 +poly([[54,80],[146,80],[150,96],[100,106],[50,96]],'#2a1708',null,0,' opacity=".8"')
 +slit(76,92,n,A,false,15)+slit(124,92,n,A,true,15)
 +poly([[86,112],[114,112],[108,124],[100,130],[92,124]],'#8a4a20',D,1.6)+'<path d="M100 130v10M84 140q16 8 32 0" stroke="'+D+'" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
 +'<g fill="'+A+'" stroke="'+D+'" stroke-width="1.2" filter="url(#gl)"><polygon points="100,62 94,74 100,80 106,74"/><polygon points="88,68 94,76 86,78"/><polygon points="112,68 106,76 114,78"/></g>'
 +crown(n,o,'#fff0a8','#b8860b')+extras(n,A);
 return wrap('Sư Tử Hoa Sen',n,defs,b,o)};

/* 8 · Thần Long Hoàng Kim */
N8.dragon_gold=function(n,o){var A='#ff4a3a',J='#19c58a',D='#2b1a08',G='#f1bf47';
 var defs=lg('armor','#8a5a14','#2b1a08',true)+lg('head','#ffd86b','#c98a1c',true)+lg('horn','#fff2c0','#d89a22',true);
 var b=shoulders('#8a5a14',D,J)
 +both([[62,60],[40,18],[26,4],[56,26],[78,46]],'url(#horn)',D,1.6)+both([[48,70],[24,66],[8,50],[34,52]],'url(#horn)',D,1.4)
 +poly([[58,62],[142,62],[160,92],[150,134],[126,160],[74,160],[50,134],[40,92]],'url(#head)',D,2.2)
 +both([[58,70],[70,62],[62,82]],'#fff2c0',null,0,' opacity=".5"')
 +poly([[60,76],[140,76],[146,94],[100,104],[54,94]],'#2a1306',null,0,' opacity=".85"')
 +slit(76,90,n,A,false,15)+slit(124,90,n,A,true,15)
 +poly([[80,118],[120,118],[128,142],[100,158],[72,142]],'#e8a93a',D,1.8)+both([[88,128],[92,128],[91,136],[88,136]],'#3a1a06',null,0,' opacity=".85"')
 +'<path d="M80 150q-24 6 -30 24M120 150q24 6 30 24" fill="none" stroke="'+G+'" stroke-width="3" stroke-linecap="round"/>'
 +'<polygon points="100,64 92,78 100,90 108,78" fill="'+J+'" stroke="'+D+'" stroke-width="1.4" filter="url(#gl)"/><polygon points="100,68 96,78 100,84" fill="#fff" opacity=".6"/>'
 +'<g fill="'+G+'" opacity=".8">'+[0,1,2,3].map(function(i){return '<polygon points="'+(66+i*22)+',160 '+(76+i*22)+',160 '+(71+i*22)+',172"/>'}).join('')+'</g>'
 +crown(n,o,'#fff0a8','#b8860b')+extras(n,'#ffd86b');
 return wrap('Thần Long Hoàng Kim',n,defs,b,o)};


var ACC={pig:['#d17bff','#ffd6f0'],kairos:['#35d0ff','#c8f4ff'],lumina:['#b79bff','#e8defa'],aether:['#2de2c0','#d6fff6'],cat_mecha:['#ff4fa0','#5be3ff'],fox_quantum:['#b46bff','#ffd36b'],lion_zen:['#ffb3c7','#ffd36b'],dragon_gold:['#ffc93c','#3fc1b5']};
function spark(x,y,r,c){return '<path d="M'+x+' '+(y-r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+r)+'Q'+x+' '+y+' '+(x-r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-r)+'z" fill="'+c+'"/>'}
/* HÁT: áo biểu diễn lấp lánh + micro cầm tay + nốt nhạc, giữ nguyên nhân vật gốc */
function SING(id){var c=ACC[id]||ACC.pig,A=c[0],B=c[1],s='';
 s+='<defs><linearGradient id="jk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1f66"/><stop offset="1" stop-color="#150b30"/></linearGradient><linearGradient id="mc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="#e8a93a"/></linearGradient></defs>';
 s+='<polygon points="14,200 34,170 70,162 100,176 130,162 166,170 186,200" fill="url(#jk)" stroke="'+A+'" stroke-width="2.2" stroke-linejoin="round"/>';
 s+='<polygon points="70,162 100,176 130,162 122,200 78,200" fill="'+A+'" opacity=".22"/><path d="M100 176V200" stroke="'+A+'" stroke-width="2"/>';
 s+='<path d="M34 170L70 162M166 170L130 162" stroke="'+B+'" stroke-width="3" stroke-linecap="round"/>';
 [[30,186],[46,180],[58,192],[142,192],[154,180],[170,186],[86,188],[114,188],[22,194],[178,194]].forEach(function(p,i){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="2.2" fill="'+(i%2?B:A)+'"/>'});
 s+='<g transform="rotate(32 150 152)"><rect x="144" y="130" width="12" height="40" rx="6" fill="#26233a" stroke="'+A+'" stroke-width="1.6"/><circle cx="150" cy="126" r="12" fill="url(#mc)" stroke="#8a5a14" stroke-width="1.6"/><path d="M141 122h18M140 127h20M143 132h14" stroke="#8a5a14" stroke-width="1.1" opacity=".6"/><rect x="144" y="146" width="12" height="5" fill="'+A+'"/></g>';
 s+='<circle cx="160" cy="160" r="10" fill="#fff" stroke="#c9c2e0" stroke-width="1.6"/><path d="M153 156q3 -4 6 0M158 154q3 -4 6 0" stroke="#c9c2e0" stroke-width="1.4" fill="none"/>';
 s+=spark(28,64,8,B)+spark(172,40,6,A)+spark(20,112,5,A)+spark(182,92,7,B);
 s+='<g fill="'+B+'" font-family="Be Vietnam Pro,sans-serif" font-weight="800"><text x="14" y="44" font-size="22">♪</text><text x="168" y="70" font-size="18">♫</text></g>';
 return s}
/* DJ: tai nghe vắt cổ + thanh equalizer hai bên */
function DJ(id){var c=ACC[id]||ACC.pig,A=c[0],B=c[1],s='';
 s+='<path d="M36 168Q100 222 164 168" fill="none" stroke="#12121c" stroke-width="7" stroke-linecap="round"/><path d="M36 168Q100 222 164 168" fill="none" stroke="'+A+'" stroke-width="2" stroke-linecap="round" opacity=".9"/>';
 s+='<g><rect x="22" y="160" width="22" height="30" rx="8" fill="#12121c" stroke="'+A+'" stroke-width="2.2"/><rect x="28" y="168" width="10" height="14" rx="4" fill="'+A+'" opacity=".85"/><rect x="156" y="160" width="22" height="30" rx="8" fill="#12121c" stroke="'+A+'" stroke-width="2.2"/><rect x="162" y="168" width="10" height="14" rx="4" fill="'+A+'" opacity=".85"/></g>';
 [[6,40,30],[12,30,40],[18,44,26]].forEach(function(b,i){s+='<rect x="'+(4+i*7)+'" y="'+(110-b[1]/2*0+0-b[2])+'" width="4.4" height="'+b[2]*1+'" rx="2" fill="'+(i%2?B:A)+'" opacity=".9"/><rect x="'+(192-4-i*7-4.4)+'" y="'+(110-b[2])+'" width="4.4" height="'+b[2]+'" rx="2" fill="'+(i%2?A:B)+'" opacity=".9"/>'});
 return s}

var _seq=0;
function uniq(svg){var u='_kl'+(++_seq);return svg.replace(/(\sid=")([^"]+)"/g,function(_,a,b){return a+b+u+'"'}).replace(/url\(#([^)]+)\)/g,function(_,b){return 'url(#'+b+u+')'})}
window.KDLook={
  has:function(id){return !!N8[id]},
  draw:function(id,level,mode,opts){opts=opts||{};id=(window.KD_MASCOT_ALIAS&&KD_MASCOT_ALIAS[id])||id;
    if(mode==='dj'&&N8[id]){var o={noCrown:opts.noCrown,acc:DJ(id)};return uniq(N8[id](level,o))}
    var o2={noCrown:opts.noCrown,blink:opts.blink,acc:(opts.acc||'')+SING(id)};
    return window.kdMascot?kdMascot(id,level,o2):''}
};
})();
