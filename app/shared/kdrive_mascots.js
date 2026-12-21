window.KD_PIG3D=true;window.KD_TIER_FLAT=false;
/* ===== kdrive_mascots.js: kho linh vật K-DRIVE =====
   Mỗi linh vật có 5 biểu cảm (cấp 1 đến 5). Thêm linh vật mới: viết hàm draw(level, opts) rồi đăng ký vào KD_MASCOTS.
   opts.acc: chuỗi SVG phụ kiện vẽ trên đầu (hệ toạ độ 0 0 200 200). opts.noCrown: ẩn vương miện cấp 5 khi đội mũ khác. */
var PIGDEFS='<radialGradient id="gHead" cx="42%" cy="32%" r="80%"><stop offset="0" stop-color="#FFE9E4"/><stop offset=".55" stop-color="#FFC9CF"/><stop offset="1" stop-color="#F29FB0"/></radialGradient>\n    <radialGradient id="gSnout" cx="45%" cy="35%" r="75%"><stop offset="0" stop-color="#FFD9DC"/><stop offset="1" stop-color="#F39BAE"/></radialGradient>\n    <radialGradient id="gEar" cx="50%" cy="60%" r="70%"><stop offset="0" stop-color="#FFB6C4"/><stop offset="1" stop-color="#EE8FA4"/></radialGradient>\n    <radialGradient id="gBody" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#FFE0DE"/><stop offset="1" stop-color="#F2A2B3"/></radialGradient>\n    <linearGradient id="gBand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5BC7C0"/><stop offset="1" stop-color="#3A8FB0"/></linearGradient>\n    <radialGradient id="gCup" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#9BE6DE"/><stop offset="1" stop-color="#3A9DB0"/></radialGradient>\n    <radialGradient id="gCheek" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FF7C96" stop-opacity=".75"/><stop offset="1" stop-color="#FF7C96" stop-opacity="0"/></radialGradient>\n    <linearGradient id="gCrown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE98A"/><stop offset="1" stop-color="#F2B233"/></linearGradient>\n    <radialGradient id="gShade" cx="50%" cy="100%" r="60%"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>\n    <filter id="glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3"/></filter>';
var LV=[
 {n:1,name:'Cần nghỉ ngơi',sub:'Mắt lim dim, ăng-ten tắt',tag:'theo anh'},
 {n:2,name:'Đang khởi động',sub:'Mắt mở nhỏ, ăng-ten nhấp nháy',tag:'đề xuất'},
 {n:3,name:'Ổn định',sub:'Cười nhẹ, mắt tròn sáng',tag:'đề xuất'},
 {n:4,name:'Tập trung',sub:'Mắt lấp lánh, ăng-ten sáng',tag:'đề xuất'},
 {n:5,name:'Vương miện thiền',sub:'Mắt sao, vương miện vàng',tag:'theo anh'}
];
var INK='#4A2B35';
var kdBlinkNow=false;
function eyes(n,K){K=K||INK;
  var L=74,R=126,y=98,s='';
  function round(x,r){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+(r+2)+'" fill="'+K+'"/><circle cx="'+(x-3)+'" cy="'+(y-5)+'" r="'+(r*.38)+'" fill="#fff"/><circle cx="'+(x+4)+'" cy="'+(y+4)+'" r="'+(r*.18)+'" fill="#fff" opacity=".85"/>'}
  function arc(x,d){return '<path d="M'+(x-10)+' '+(y+d)+' Q'+x+' '+(y+d+10)+' '+(x+10)+' '+(y+d)+'" fill="none" stroke="'+K+'" stroke-width="4" stroke-linecap="round"/>'}
  function star(x){var p=[],i;for(i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,r=i%2?5:12;p.push((x+Math.cos(a)*r).toFixed(1)+','+(y+Math.sin(a)*r).toFixed(1))}return '<polygon points="'+p.join(' ')+'" fill="#FFD84D" stroke="'+K+'" stroke-width="2.4" stroke-linejoin="round"/>'}
  if(kdBlinkNow&&n>1)return arc(L,0)+arc(R,0);   /* chớp mắt: nhắm hai mắt trong tích tắc (dùng chung cho cả 8 bạn) */
  if(n==1){s=arc(L,0)+arc(R,0)+'<path d="M64 108 q10 5 20 0 M116 108 q10 5 20 0" stroke="#B88CC4" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/>'}
  else if(n==2){s=round(L,8)+round(R,8)}
  else if(n==3){s=round(L,9)+round(R,9)}
  else if(n==4){s=round(L,11)+round(R,11)+'<path d="M104 96 l3 -6 l3 6 l6 3 l-6 3 l-3 6 l-3 -6 l-6 -3z" fill="#fff" transform="translate(-30 -16) scale(.5)" opacity="0"/>'}
  else {s=star(L)+star(R)}
  return s;
}
function mouth(n,K){K=K||INK;
  var m='M90 134 ';
  if(n==1)return '<ellipse cx="100" cy="134" rx="5" ry="4" fill="'+K+'" opacity=".85"/>';
  if(n==2)return '<path d="M92 134 q8 3 16 0" fill="none" stroke="'+K+'" stroke-width="3.4" stroke-linecap="round"/>';
  if(n==3)return '<path d="M88 132 q12 12 24 0" fill="none" stroke="'+K+'" stroke-width="3.6" stroke-linecap="round"/>';
  if(n==4)return '<path d="M86 130 q14 18 28 0z" fill="'+K+'" stroke="'+K+'" stroke-width="3" stroke-linejoin="round"/><path d="M92 137 q8 6 16 0 q-8 -3 -16 0z" fill="#FF8FA3"/>';
  return '<path d="M82 128 q18 28 36 0z" fill="'+K+'" stroke="'+K+'" stroke-width="3" stroke-linejoin="round"/><path d="M89 140 q11 9 22 0 q-11 -5 -22 0z" fill="#FF8FA3"/>';
}
function extras(n){
  if(n==1)return '<g fill="#8E73B8" font-family="Be Vietnam Pro,sans-serif" font-weight="600"><text x="150" y="44" font-size="20">z</text><text x="162" y="30" font-size="15">z</text><text x="171" y="18" font-size="11">z</text></g>';
  if(n==4)return sp(36,52,6)+sp(166,46,7)+sp(154,160,5);
  if(n==5)return sp(30,60,7)+sp(172,54,8)+sp(24,138,5)+sp(178,140,6)+sp(100,12,5);
  return '';
}
function sp(x,y,r){return '<path d="M'+x+' '+(y-r*1.6)+' Q'+x+' '+y+' '+(x+r*1.6)+' '+y+' Q'+x+' '+y+' '+x+' '+(y+r*1.6)+' Q'+x+' '+y+' '+(x-r*1.6)+' '+y+' Q'+x+' '+y+' '+x+' '+(y-r*1.6)+'z" fill="#FFE27A" stroke="#F2B233" stroke-width="1"/>'}
function crownTop(n){
  if(n==5){return '<g><path d="M70 50 L76 22 L90 38 L100 14 L110 38 L124 22 L130 50 Z" fill="url(#gCrown)" stroke="#D99A1F" stroke-width="2.4" stroke-linejoin="round"/><rect x="70" y="46" width="60" height="9" rx="4" fill="#F2B233" stroke="#D99A1F" stroke-width="2"/><circle cx="100" cy="50.5" r="3.6" fill="#FF6F91"/><circle cx="82" cy="50.5" r="2.6" fill="#5BC7C0"/><circle cx="118" cy="50.5" r="2.6" fill="#5BC7C0"/></g>'}
  var c=['#6C6270','#FFD34D','#7EE0A8','#7DE8FF'][n-1], on=n>1, a=n==2?'<animate attributeName="opacity" values="1;.35;1" dur="1.6s" repeatCount="indefinite"/>':'';
  return '<line x1="100" y1="42" x2="100" y2="22" stroke="#3A8FB0" stroke-width="4" stroke-linecap="round"/>'+(on?'<circle cx="100" cy="18" r="11" fill="'+c+'" filter="url(#glow)" opacity=".8">'+a+'</circle>':'')+'<circle cx="100" cy="18" r="7" fill="'+c+'" stroke="#2E7894" stroke-width="2.2"><title>ăng-ten</title>'+a+'</circle><circle cx="98" cy="15.5" r="2" fill="#fff" opacity=".8"/>';
}
/* ===== Baby Boo 3D (bản thử): ba tư thế mắt (mở, nhắm, nháy) là ảnh WebP đã tách nền, nhúng sẵn. Đặt window.KD_PIG3D = false để quay về bản vector cũ. ===== */
var KD_BOO_IMG={};
function drawHeo3D(n,opts){opts=opts||{};
  /* nháy mắt bình thường là nhắm hai mắt; thỉnh thoảng (3 lần trong 10) nháy một bên cho tinh nghịch; opts.wink ép nháy một bên */
  var f='open';
  var led=LED[n-1]||LED[0];
  var glow='';
  return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" role="img" aria-label="Baby Boo cấp '+n+'"><defs><clipPath id="gbClip"><circle cx="100" cy="100" r="100"/></clipPath><radialGradient id="gbGlow" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="'+led+'" stop-opacity="0"/><stop offset="1" stop-color="'+led+'" stop-opacity=".35"/></radialGradient></defs>'+glow
   +'<image href="'+KD_BOO_IMG[f]+'" xlink:href="'+KD_BOO_IMG[f]+'" x="0" y="0" width="200" height="200"/>'+(opts.acc||'')+'</svg>';
}

/* 3D mới: ảnh WebP trong suốt đặt ở assets/mascots/<id>_open|blink.webp, trình duyệt tự tải khi vẽ (không nhúng vào code).
   Nháy mắt: nhắm hai mắt; 3 lần trong 10 nháy một bên. Kairos chỉ có một mắt lộ ra nên luôn dùng ảnh nhắm. Tắt bằng KD_3D_ON=false để về hình vector cũ. */
var KD_3D_NAME={pig:'Baby Boo',lumina:'Lumina',aether:'Aether',cat_mecha:'Mèo Mecha Cyber',kuro:'Kuro Thần Tài',fox_quantum:'Cáo Lượng Tử',lion_zen:'Sư Tử Hoa Sen',dragon_gold:'Thần Long Hoàng Kim',kairos:'Kairos',chrono_boo:'Chrono Boo'};
var KD_3D_BASE=(function(){try{var s=document.currentScript&&document.currentScript.src;if(s&&/shared\/[^\/]*$/.test(s))return s.replace(/shared\/[^\/]*$/,'assets/mascots/')}catch(e){}return 'assets/mascots/'})();
function kd3dUrl(id,f){return KD_3D_BASE+id+'_'+f+'.webp'}
/* Chớp mắt: luôn vẽ ảnh mở mắt làm nền, lớp .kd-eyes chỉ chứa vùng hai mắt (ảnh nhắm) nằm đè lên, mặc định ẩn. Chớp = bật lớp này vài trăm mili giây, không thay ảnh nên viền và vòng sáng đứng yên. */
var KD_3D_FIT={chrono_boo:'translate(-8 -11.3) scale(1.08)'};   /* Chrono Boo vẽ nhỏ hơn trong khung: phóng ra cho cao bằng Baby Boo */
function kd3dImgs(id,closed){var o=kd3dUrl(id,'open'),e=kd3dUrl(id,'eyes'),sl=!!window.kdSlNow&&!closed,im='<image href="'+o+'" xlink:href="'+o+'" x="0" y="0" width="200" height="200"/><image class="kd-eyes"'+(sl?' data-sl="1"':'')+' href="'+e+'" xlink:href="'+e+'" x="0" y="0" width="200" height="200" opacity="'+((closed||sl)?1:0)+'"/>',f=KD_3D_FIT[id];return f?'<g transform="'+f+'">'+im+'</g>':im}
window.kdBlinkEyes=function(svg,ms){try{if(window.kdSleepingNow&&kdSleepingNow())return true;var e=svg&&svg.querySelector&&svg.querySelector('.kd-eyes');if(!e)return false;e.setAttribute('opacity','1');setTimeout(function(){e.setAttribute('opacity','0')},ms||150);return true}catch(x){return false}};
function draw3D(id,n,opts){opts=opts||{};
  var f=(typeof kdBlinkNow!=='undefined'&&kdBlinkNow)?'blink':'open';
  var led=LED[n-1]||LED[0],u='k3'+id;
  var glow=n>=2?'<circle cx="100" cy="100" r="92" fill="url(#'+u+'G)"/>':'';
  var img=kd3dImgs(id,f==='blink');
  return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" role="img" aria-label="'+KD_3D_NAME[id]+' cấp '+n+'"><defs><radialGradient id="'+u+'G" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="'+led+'" stop-opacity="0"/><stop offset="1" stop-color="'+led+'" stop-opacity=".35"/></radialGradient><clipPath id="'+u+'C"><rect x="100" y="0" width="100" height="200"/></clipPath></defs>'+glow+img+(opts.acc||'')+'</svg>';
}
/* Dùng khi cần biến SVG thành ảnh (widget, phim Radar): ảnh ngoài không tải được trong SVG dạng data URI, nên đổi sang data URI trước. */
var kd3dCache={};
function kd3dInline(svg,cb){
  var urls=[];svg.replace(/href="([^"]*assets\/mascots\/[^"]+)"/g,function(_,u){if(urls.indexOf(u)<0)urls.push(u)});
  if(!urls.length){cb(svg);return}
  var left=urls.length;
  function done(){if(--left>0)return;var out=svg;urls.forEach(function(u){out=out.split(u).join(kd3dCache[u]||u)});cb(out)}
  urls.forEach(function(u){
    if(kd3dCache[u]){done();return}
    try{fetch(u).then(function(r){return r.blob()}).then(function(b){var fr=new FileReader();fr.onload=function(){kd3dCache[u]=fr.result;done()};fr.onerror=done;fr.readAsDataURL(b)}).catch(done)}catch(e){done()}
  });
}
window.kd3dInline=kd3dInline;
function drawHeo(n,opts){opts=opts||{};
  if(window.KD_PIG3D===true)return draw3D('pig',n,opts);
  /* Baby Boo: cô bé tóc mận búi hai chỏm, kẹp sao, mắt hổ phách; nét "heo" duy nhất là chiếc mũi hồng nhỏ */
  var ink='#7A3E1D',led=LED[n-1];
  var defs='<linearGradient id="gbHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C58BC9"/><stop offset="1" stop-color="#7A4590"/></linearGradient>'
   +'<linearGradient id="gbHood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6EA"/><stop offset="1" stop-color="#EFD2B8"/></linearGradient>';
  var bun='<circle cx="46" cy="46" r="21" fill="url(#gbHair)" stroke="#5A2E70" stroke-width="2.4"/><circle cx="154" cy="46" r="21" fill="url(#gbHair)" stroke="#5A2E70" stroke-width="2.4"/>'
   +'<path d="M34 40 Q46 30 58 36" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".3"/><path d="M142 36 Q154 30 166 40" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".3"/>'
   +'<path d="M36 100 Q26 140 46 152 L60 118Z" fill="url(#gbHair)" stroke="#5A2E70" stroke-width="2.2" stroke-linejoin="round"/><path d="M164 100 Q174 140 154 152 L140 118Z" fill="url(#gbHair)" stroke="#5A2E70" stroke-width="2.2" stroke-linejoin="round"/>';
  var torso='<rect x="90" y="140" width="20" height="18" rx="6" fill="url(#glSkin)"/>'
   +'<path d="M52 192 Q52 150 100 148 Q148 150 148 192 Q100 203 52 192Z" fill="url(#gbHood)" stroke="#C9977A" stroke-width="2.4"/>'
   +'<path d="M70 153 Q100 176 130 153" fill="none" stroke="#F6E4D0" stroke-width="8" stroke-linecap="round"/><path d="M70 153 Q100 176 130 153" fill="none" stroke="#C9977A" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>'
   +'<path d="M92 166 V182 M108 166 V182" stroke="#E58AA8" stroke-width="2.6" stroke-linecap="round"/><circle cx="92" cy="184" r="3" fill="#E58AA8"/><circle cx="108" cy="184" r="3" fill="#E58AA8"/>'
   +'<rect x="60" y="176" width="22" height="12" rx="4" fill="#fff" opacity=".85" stroke="#5BC7C0" stroke-width="2"/><path d="M64 182 h4 l2 -3 l3 6 l2 -3 h4" fill="none" stroke="'+(n==1?'#B9B0BA':'#3AB5AA')+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
  var head='<ellipse cx="100" cy="98" rx="66" ry="58" fill="url(#glSkin)" stroke="#D49A7E" stroke-width="2.6"/>'
   +'<ellipse cx="78" cy="62" rx="26" ry="12" fill="#fff" opacity=".3" transform="rotate(-20 78 62)"/>';
  var hair='<path d="M35 94 C30 44 72 30 100 32 C130 30 170 46 165 94 C152 72 134 62 114 66 C102 56 88 68 72 62 C52 68 42 78 35 94Z" fill="url(#gbHair)" stroke="#5A2E70" stroke-width="2.4" stroke-linejoin="round"/>'
   +'<path d="M58 46 Q82 36 106 40" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".3"/>'
   +'<path d="M62 52 l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3z" fill="#FFE27A" stroke="#F2B233" stroke-width="1.6" stroke-linejoin="round"/>';
  var cups='<rect x="24" y="94" width="16" height="26" rx="8" fill="#2E8FA8" stroke="#1F6A80" stroke-width="2.2"/><rect x="160" y="94" width="16" height="26" rx="8" fill="#2E8FA8" stroke="#1F6A80" stroke-width="2.2"/>'
   +'<circle cx="32" cy="107" r="4" fill="'+led+'"/><circle cx="168" cy="107" r="4" fill="'+led+'"/>';
  var nose='<ellipse cx="100" cy="'+(n==1?113:111)+'" rx="12.5" ry="8.6" fill="url(#gSnout)" stroke="#E0839B" stroke-width="2"/>'
   +'<ellipse cx="95.5" cy="'+(n==1?113:111)+'" rx="2.3" ry="3.4" fill="#C9627D"/><ellipse cx="104.5" cy="'+(n==1?113:111)+'" rx="2.3" ry="3.4" fill="#C9627D"/>'
   +'<ellipse cx="95" cy="'+(n==1?108:106)+'" rx="5" ry="1.8" fill="#fff" opacity=".55"/>';
  var face='<ellipse cx="54" cy="120" rx="13" ry="8.5" fill="#FF8FA3" opacity=".5"/><ellipse cx="146" cy="120" rx="13" ry="8.5" fill="#FF8FA3" opacity=".5"/>'
   +eyes(n,ink)+nose+mouth(n,ink);
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Baby Boo cấp '+n+'"><defs>'+PIGDEFS+HUMDEFS+defs+'</defs><ellipse cx="100" cy="190" rx="52" ry="7" fill="url(#gShade)"/>'+bun+torso+head+hair+cups+face+((opts.noCrown&&n==5)?'':(n==5?crownTop(5):''))+extras(n)+(opts.acc||'')+'</svg>';
}


/* ===== Đợt 2: dùng chung khung mặt (eyes + mouth + crownTop + extras), mỗi linh vật chỉ khác đầu, thân, đuôi ===== */
var LED=['#8A93A8','#FFD34D','#7EE0A8','#7DE8FF','#FF9AD5'];
var ANIMALDEFS='<radialGradient id="gcHead" cx="42%" cy="30%" r="80%"><stop offset="0" stop-color="#F4F8FF"/><stop offset=".55" stop-color="#C7D6EE"/><stop offset="1" stop-color="#8FA8D2"/></radialGradient>\n    <radialGradient id="gcBody" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#E4ECF9"/><stop offset="1" stop-color="#8FA8D2"/></radialGradient>\n    <linearGradient id="gcEar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9AF0FF"/><stop offset="1" stop-color="#4AA8C8"/></linearGradient>\n    <radialGradient id="gcMuzzle" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCE6F5"/></radialGradient>\n    <radialGradient id="gfHead" cx="42%" cy="30%" r="80%"><stop offset="0" stop-color="#FFD7A8"/><stop offset=".55" stop-color="#FFA660"/><stop offset="1" stop-color="#EE7A33"/></radialGradient>\n    <radialGradient id="gfBody" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#FFC890"/><stop offset="1" stop-color="#EE7A33"/></radialGradient>\n    <radialGradient id="gfCream" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFE6CF"/></radialGradient>\n    <linearGradient id="gfTail" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFA660"/><stop offset="1" stop-color="#E96A2A"/></linearGradient>\n    <radialGradient id="gfGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#C4A8FF" stop-opacity=".9"/><stop offset="1" stop-color="#A78BFA" stop-opacity="0"/></radialGradient>';

/* Mèo Mecha Cyber: đầu bạc xanh, tai có đèn neon, tấm trán phát sáng, đuôi khớp nối */
function drawMeo(n,opts){opts=opts||{};
  if(window.KD_3D_ON!==false)return draw3D('cat_mecha',n,opts);
  var droop=n==1,K='#26304F',led=LED[n-1],edge='#6F89B8';
  function ear(){return '<path d="M34 88 Q28 40 42 20 Q50 16 58 22 L92 50 Z" fill="url(#gcHead)" stroke="'+edge+'" stroke-width="2.4" stroke-linejoin="round"/><path d="M45 78 Q42 48 49 34 L76 52 Z" fill="url(#gcEar)" stroke="#3E8FB0" stroke-width="1.6" stroke-linejoin="round" opacity="'+(n==1?.55:1)+'"/><path d="M52 52 L66 60 M50 62 L62 66" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/><circle cx="46" cy="27" r="3.4" fill="'+led+'" stroke="#fff" stroke-width="1"/>'}
  var earL='<g transform="rotate('+(droop?-34:0)+' 60 70)">'+ear()+'</g>';
  var earR='<g transform="translate(200 0) scale(-1 1)"><g transform="rotate('+(droop?-34:0)+' 60 70)">'+ear()+'</g></g>';
  var tail='<path d="M138 168 q34 0 32 -30 q-2 -18 -16 -20" fill="none" stroke="'+edge+'" stroke-width="11" stroke-linecap="round"/><path d="M138 168 q34 0 32 -30 q-2 -18 -16 -20" fill="none" stroke="#C7D6EE" stroke-width="7" stroke-linecap="round" stroke-dasharray="9 5"/><circle cx="153" cy="118" r="6.5" fill="'+led+'" stroke="#fff" stroke-width="1.6"/>';
  var body='<ellipse cx="100" cy="186" rx="52" ry="8" fill="url(#gShade)"/>'+tail
   +'<ellipse cx="100" cy="162" rx="38" ry="28" fill="url(#gcBody)" stroke="'+edge+'" stroke-width="2.4"/>'
   +'<circle cx="100" cy="162" r="12" fill="#2A3A66" stroke="#fff" stroke-width="1.6"/><circle cx="100" cy="162" r="6.5" fill="'+led+'"/><circle cx="98" cy="160" r="2" fill="#fff" opacity=".8"/>'
   +'<path d="M72 150 h10 M118 150 h10 M70 172 h12 M118 172 h12" stroke="#7C94C2" stroke-width="2" stroke-linecap="round" opacity=".8"/>'
   +'<ellipse cx="74" cy="184" rx="14" ry="8" fill="url(#gcBody)" stroke="'+edge+'" stroke-width="2.2"/><ellipse cx="126" cy="184" rx="14" ry="8" fill="url(#gcBody)" stroke="'+edge+'" stroke-width="2.2"/>';
  var head='<ellipse cx="100" cy="98" rx="67" ry="57" fill="url(#gcHead)" stroke="'+edge+'" stroke-width="2.6"/>'
   +'<ellipse cx="78" cy="62" rx="26" ry="11" fill="#fff" opacity=".45" transform="rotate(-20 78 62)"/>'
   +'<rect x="80" y="58" width="40" height="13" rx="6.5" fill="#2A3A66" stroke="#fff" stroke-width="1.4"/><path d="M88 64.5 h24" stroke="'+led+'" stroke-width="3.4" stroke-linecap="round"/>'
   +'<path d="M38 112 h14 M38 120 h9 M162 112 h-14 M162 120 h-9" stroke="#7C94C2" stroke-width="2" stroke-linecap="round" opacity=".8"/><circle cx="34" cy="104" r="2.4" fill="#7C94C2"/><circle cx="166" cy="104" r="2.4" fill="#7C94C2"/>';
  var wh=n==1?'#B7C2D6':'#5BD9EA';
  var face='<ellipse cx="58" cy="118" rx="14" ry="10" fill="url(#gCheek)"/><ellipse cx="142" cy="118" rx="14" ry="10" fill="url(#gCheek)"/>'
   +eyes(n,K)
   +'<ellipse cx="100" cy="127" rx="27" ry="20" fill="url(#gcMuzzle)" stroke="#9DB6DD" stroke-width="2"/>'
   +'<path d="M93.5 109.5 h13 l-6.5 8z" fill="#FF7C96" stroke="'+K+'" stroke-width="2" stroke-linejoin="round"/>'
   +mouth(n,K)
   +'<path d="M74 122 L42 114 M74 128 L40 130 M74 134 L44 145 M126 122 L158 114 M126 128 L160 130 M126 134 L156 145" stroke="'+wh+'" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>';
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Mèo Mecha cấp '+n+'"><defs>'+PIGDEFS+ANIMALDEFS+'</defs>'+earL+earR+body+head+face+((opts.noCrown&&n==5)?'':crownTop(n))+extras(n)+(opts.acc||'')+'</svg>';
}

/* Cáo Lượng Tử: lông cam, má trắng, dấu nguyên tử tím trên trán, đuôi xù có hạt lượng tử */
function drawCao(n,opts){opts=opts||{};
  if(window.KD_3D_ON!==false)return draw3D('fox_quantum',n,opts);
  var droop=n==1,K='#3A2335',q=n==1?'#A9A3B8':'#9B6BFF',edge='#D96A28';
  function ear(){return '<path d="M34 90 Q24 40 46 12 Q56 8 62 16 L94 52 Z" fill="url(#gfHead)" stroke="'+edge+'" stroke-width="2.4" stroke-linejoin="round"/><path d="M44 80 Q38 46 50 28 Q56 26 60 32 L78 54 Z" fill="#4B2E7A" opacity=".92"/><path d="M47 22 Q52 14 58 18 L56 28 Q50 24 47 22z" fill="#fff" opacity=".85"/>'}
  var earL='<g transform="rotate('+(droop?-30:0)+' 60 72)">'+ear()+'</g>';
  var earR='<g transform="translate(200 0) scale(-1 1)"><g transform="rotate('+(droop?-30:0)+' 60 72)">'+ear()+'</g></g>';
  var tail='<circle cx="168" cy="128" r="22" fill="url(#gfGlow)" opacity="'+(n==1?.25:.8)+'"/><path d="M136 170 C178 182 196 142 172 112 C166 130 154 142 134 148Z" fill="url(#gfTail)" stroke="'+edge+'" stroke-width="2.4" stroke-linejoin="round"/><path d="M172 112 C184 126 186 142 178 156 C170 142 170 126 172 112Z" fill="url(#gfCream)" stroke="'+edge+'" stroke-width="1.6" stroke-linejoin="round"/><path d="M150 150 q10 -6 18 -16" fill="none" stroke="'+q+'" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 5" opacity=".9"/>';
  var body='<ellipse cx="100" cy="186" rx="52" ry="8" fill="url(#gShade)"/>'+tail
   +'<ellipse cx="100" cy="162" rx="38" ry="28" fill="url(#gfBody)" stroke="'+edge+'" stroke-width="2.4"/>'
   +'<ellipse cx="100" cy="168" rx="21" ry="17" fill="url(#gfCream)"/>'
   +'<circle cx="100" cy="164" r="4" fill="'+q+'"/><ellipse cx="100" cy="164" rx="11" ry="4" fill="none" stroke="'+q+'" stroke-width="1.4" opacity=".8"/><ellipse cx="100" cy="164" rx="11" ry="4" fill="none" stroke="'+q+'" stroke-width="1.4" opacity=".8" transform="rotate(60 100 164)"/>'
   +'<ellipse cx="74" cy="184" rx="14" ry="8" fill="#4A2E3E" stroke="#2E1B2A" stroke-width="2.2"/><ellipse cx="126" cy="184" rx="14" ry="8" fill="#4A2E3E" stroke="#2E1B2A" stroke-width="2.2"/>';
  var head='<path d="M33 98 C33 54 62 40 100 40 C138 40 167 54 167 98 C167 112 172 122 178 126 C160 128 150 142 130 150 C118 156 108 158 100 158 C92 158 82 156 70 150 C50 142 40 128 22 126 C28 122 33 112 33 98Z" fill="url(#gfHead)" stroke="'+edge+'" stroke-width="2.6" stroke-linejoin="round"/>'
   +'<path d="M25 126 C44 124 58 114 72 112 C86 109 114 109 128 112 C142 114 156 124 175 126 C158 130 148 142 130 150 C118 156 108 158 100 158 C92 158 82 156 70 150 C52 142 42 130 25 126Z" fill="url(#gfCream)"/>'
   +'<ellipse cx="78" cy="62" rx="26" ry="11" fill="#fff" opacity=".4" transform="rotate(-20 78 62)"/>'
   +'<g fill="none" stroke="'+q+'" stroke-width="1.7" stroke-linecap="round"><ellipse cx="100" cy="72" rx="12" ry="4.2"/><ellipse cx="100" cy="72" rx="12" ry="4.2" transform="rotate(60 100 72)"/><ellipse cx="100" cy="72" rx="12" ry="4.2" transform="rotate(120 100 72)"/></g><circle cx="100" cy="72" r="3" fill="'+q+'"/><circle cx="100" cy="72" r="7" fill="url(#gfGlow)" opacity="'+(n==1?0:.9)+'"/>';
  var face='<ellipse cx="56" cy="118" rx="14" ry="10" fill="url(#gCheek)"/><ellipse cx="144" cy="118" rx="14" ry="10" fill="url(#gCheek)"/>'
   +eyes(n,K)
   +'<ellipse cx="100" cy="116" rx="6" ry="4.4" fill="#2B1E3A"/><ellipse cx="98" cy="114.4" rx="2" ry="1.2" fill="#fff" opacity=".7"/>'
   +mouth(n,K)
   +'<g fill="'+q+'" opacity=".85"><circle cx="48" cy="104" r="1.8"/><circle cx="54" cy="108" r="1.8"/><circle cx="152" cy="104" r="1.8"/><circle cx="146" cy="108" r="1.8"/></g>'
   +(n>=3?'<circle cx="26" cy="74" r="2.6" fill="'+q+'" opacity=".8"/><circle cx="176" cy="84" r="2.2" fill="'+q+'" opacity=".8"/><circle cx="184" cy="64" r="1.6" fill="'+q+'" opacity=".7"/>':'');
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Cáo Lượng Tử cấp '+n+'"><defs>'+PIGDEFS+ANIMALDEFS+'</defs>'+earL+earR+body+head+face+((opts.noCrown&&n==5)?'':crownTop(n))+extras(n)+(opts.acc||'')+'</svg>';
}
/* ===== Đợt 3 ===== */
var ANIMALDEFS2='<radialGradient id="glHead" cx="42%" cy="30%" r="80%"><stop offset="0" stop-color="#FFF0C4"/><stop offset=".55" stop-color="#F8CE80"/><stop offset="1" stop-color="#E8A04A"/></radialGradient>\n    <radialGradient id="glBody" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#FFE3A8"/><stop offset="1" stop-color="#E8A04A"/></radialGradient>\n    <linearGradient id="glPetal" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFB38A"/><stop offset="1" stop-color="#FFE0C2"/></linearGradient>\n    <radialGradient id="glCream" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFEBCB"/></radialGradient>\n    <radialGradient id="gdHead" cx="42%" cy="30%" r="80%"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".55" stop-color="#FFCF45"/><stop offset="1" stop-color="#E5922A"/></radialGradient>\n    <radialGradient id="gdBody" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#FFE585"/><stop offset="1" stop-color="#E5922A"/></radialGradient>\n    <radialGradient id="gdBelly" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFDE6"/><stop offset="1" stop-color="#FFE9A6"/></radialGradient>\n    <linearGradient id="gdFin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FEBDD"/><stop offset="1" stop-color="#2E9E94"/></linearGradient>\n    <linearGradient id="gdHorn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFF6D6"/><stop offset="1" stop-color="#F0B957"/></linearGradient>';

/* Sư Tử Hoa Sen: bờm là vòng cánh sen, trán có dấu sen vàng, đuôi chụm cánh sen */
function drawSu(n,opts){opts=opts||{};
  if(window.KD_3D_ON!==false)return draw3D('lion_zen',n,opts);
  var K='#4A2E22',edge='#C9812E',pk='#E58E6A',sc=[.8,.92,1,1,1.06][n-1],pet='';
  var angs=[],off=[132,108,84,60,36,12];off.forEach(function(o){angs.push(-90-o)});off.slice().reverse().forEach(function(o){angs.push(-90+o)});
  angs.forEach(function(a){pet+='<g transform="rotate('+(a+90)+' 100 98) translate(100 98) scale('+sc+')"><path d="M0 -46 C-19 -58 -17 -80 0 -90 C17 -80 19 -58 0 -46Z" fill="url(#glPetal)" stroke="'+pk+'" stroke-width="2.2" stroke-linejoin="round"/><path d="M0 -52 C-8 -60 -7 -72 0 -78 C7 -72 8 -60 0 -52Z" fill="#fff" opacity=".55"/></g>'});
  var ears='<circle cx="62" cy="58" r="14" fill="url(#glHead)" stroke="'+edge+'" stroke-width="2.4"/><circle cx="62" cy="58" r="7" fill="#FFC6A8"/><circle cx="138" cy="58" r="14" fill="url(#glHead)" stroke="'+edge+'" stroke-width="2.4"/><circle cx="138" cy="58" r="7" fill="#FFC6A8"/>';
  var tail='<path d="M138 170 q30 2 30 -24 q0 -12 -8 -18" fill="none" stroke="'+edge+'" stroke-width="8" stroke-linecap="round"/><path d="M138 170 q30 2 30 -24 q0 -12 -8 -18" fill="none" stroke="#F8CE80" stroke-width="4.4" stroke-linecap="round"/><g transform="translate(160 124)"><path d="M0 0 C-9 -6 -8 -18 0 -24 C8 -18 9 -6 0 0Z" fill="url(#glPetal)" stroke="'+pk+'" stroke-width="1.8" transform="rotate(-28)"/><path d="M0 0 C-9 -6 -8 -18 0 -24 C8 -18 9 -6 0 0Z" fill="url(#glPetal)" stroke="'+pk+'" stroke-width="1.8" transform="rotate(28)"/><path d="M0 0 C-9 -6 -8 -18 0 -24 C8 -18 9 -6 0 0Z" fill="url(#glPetal)" stroke="'+pk+'" stroke-width="1.8"/></g>';
  var body='<ellipse cx="100" cy="186" rx="52" ry="8" fill="url(#gShade)"/>'+tail
   +'<ellipse cx="100" cy="162" rx="38" ry="28" fill="url(#glBody)" stroke="'+edge+'" stroke-width="2.4"/><ellipse cx="100" cy="168" rx="20" ry="16" fill="url(#glCream)"/>'
   +'<path d="M92 164 q8 -9 16 0 q-8 6 -16 0z" fill="'+(n==1?'#D9C9D6':'#FFB3C7')+'" stroke="'+pk+'" stroke-width="1.6" stroke-linejoin="round"/>'
   +'<ellipse cx="74" cy="184" rx="14" ry="8" fill="url(#glBody)" stroke="'+edge+'" stroke-width="2.2"/><ellipse cx="126" cy="184" rx="14" ry="8" fill="url(#glBody)" stroke="'+edge+'" stroke-width="2.2"/>';
  var head='<ellipse cx="100" cy="98" rx="57" ry="51" fill="url(#glHead)" stroke="'+edge+'" stroke-width="2.6"/>'
   +'<ellipse cx="80" cy="66" rx="22" ry="9" fill="#fff" opacity=".4" transform="rotate(-20 80 66)"/>'
   +'<g transform="translate(100 72)"><path d="M0 0 C-5 -3 -5 -9 0 -12 C5 -9 5 -3 0 0Z" fill="'+(n==1?'#D9C9D6':'#FFB3C7')+'" stroke="'+pk+'" stroke-width="1.4" transform="rotate(-34)"/><path d="M0 0 C-5 -3 -5 -9 0 -12 C5 -9 5 -3 0 0Z" fill="'+(n==1?'#D9C9D6':'#FFB3C7')+'" stroke="'+pk+'" stroke-width="1.4" transform="rotate(34)"/><path d="M0 0 C-5 -3 -5 -9 0 -12 C5 -9 5 -3 0 0Z" fill="'+(n==1?'#D9C9D6':'#FFD36B')+'" stroke="'+pk+'" stroke-width="1.4"/></g>';
  var face='<ellipse cx="58" cy="118" rx="13" ry="9" fill="url(#gCheek)"/><ellipse cx="142" cy="118" rx="13" ry="9" fill="url(#gCheek)"/>'
   +eyes(n,K)
   +'<ellipse cx="100" cy="125" rx="26" ry="19" fill="url(#glCream)" stroke="#E8B777" stroke-width="2"/>'
   +'<path d="M93 109 h14 q0 7 -7 9 q-7 -2 -7 -9z" fill="#C8665F" stroke="'+K+'" stroke-width="2" stroke-linejoin="round"/>'
   +mouth(n,K)
   +'<g fill="#C9812E" opacity=".6"><circle cx="82" cy="122" r="1.6"/><circle cx="86" cy="127" r="1.6"/><circle cx="118" cy="122" r="1.6"/><circle cx="114" cy="127" r="1.6"/></g>';
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Sư Tử Hoa Sen cấp '+n+'"><defs>'+PIGDEFS+ANIMALDEFS2+'</defs>'+pet+ears+body+head+face+((opts.noCrown&&n==5)?'':crownTop(n))+extras(n)+(opts.acc||'')+'</svg>';
}

/* Thần Long Hoàng Kim: rồng chibi vàng, sừng ngọc, râu dài, vây tai xanh ngọc, ngọc đổi màu trên trán */
function drawLong(n,opts){opts=opts||{};
  if(window.KD_3D_ON!==false&&!opts.__vec)return draw3D('dragon_gold',n,opts);
  var K='#4A2B1E',edge='#C27A1E',led=LED[n-1],droop=n==1;
  function fin(){return '<g transform="rotate('+(droop?24:0)+' 40 100)"><path d="M44 84 Q16 72 14 92 Q10 104 22 118 Q34 124 46 116Z" fill="url(#gdFin)" stroke="#237E76" stroke-width="2.2" stroke-linejoin="round"/><path d="M42 96 L20 92 M42 104 L18 104 M42 111 L24 114" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></g>'}
  function horn(){return '<g transform="rotate('+(droop?-18:0)+' 70 56)"><path d="M62 58 Q52 34 40 26 Q60 28 78 52Z" fill="url(#gdHorn)" stroke="'+edge+'" stroke-width="2.2" stroke-linejoin="round"/><path d="M44 28 Q48 24 52 30" fill="none" stroke="#2E9E94" stroke-width="2.6" stroke-linecap="round"/></g>'}
  var sides='<g>'+fin()+'</g><g transform="translate(200 0) scale(-1 1)">'+fin()+'</g><g>'+horn()+'</g><g transform="translate(200 0) scale(-1 1)">'+horn()+'</g>';
  var bw=n==1?'#E6D3A0':'#FFC93C';
  var beard='<g fill="none" stroke-linecap="round"><path d="M76 128 C50 124 40 142 22 134 C16 131 14 140 18 144" stroke="'+edge+'" stroke-width="5.4"/><path d="M76 128 C50 124 40 142 22 134 C16 131 14 140 18 144" stroke="'+bw+'" stroke-width="3"/><path d="M124 128 C150 124 160 142 178 134 C184 131 186 140 182 144" stroke="'+edge+'" stroke-width="5.4"/><path d="M124 128 C150 124 160 142 178 134 C184 131 186 140 182 144" stroke="'+bw+'" stroke-width="3"/></g>';
  var tail='<path d="M138 170 C182 178 194 146 176 126 C166 116 152 124 160 136" fill="none" stroke="'+edge+'" stroke-width="14" stroke-linecap="round"/><path d="M138 170 C182 178 194 146 176 126 C166 116 152 124 160 136" fill="none" stroke="url(#gdBody)" stroke-width="10" stroke-linecap="round"/><path d="M160 136 q-10 -4 -8 -14 q8 4 12 -4 q4 8 -2 16z" fill="url(#gdFin)" stroke="#237E76" stroke-width="1.8" stroke-linejoin="round"/>';
  var body='<ellipse cx="100" cy="186" rx="52" ry="8" fill="url(#gShade)"/>'+tail
   +'<ellipse cx="100" cy="162" rx="38" ry="28" fill="url(#gdBody)" stroke="'+edge+'" stroke-width="2.4"/><ellipse cx="100" cy="168" rx="21" ry="17" fill="url(#gdBelly)"/>'
   +'<path d="M86 160 h28 M84 167 h32 M86 174 h28" stroke="#E5B84E" stroke-width="2" stroke-linecap="round" opacity=".8"/>'
   +'<g fill="none" stroke="#E5922A" stroke-width="1.6" opacity=".7"><path d="M66 150 q4 -4 8 0 M76 146 q4 -4 8 0 M116 146 q4 -4 8 0 M126 150 q4 -4 8 0"/></g>'
   +'<ellipse cx="74" cy="184" rx="14" ry="8" fill="url(#gdBody)" stroke="'+edge+'" stroke-width="2.2"/><ellipse cx="126" cy="184" rx="14" ry="8" fill="url(#gdBody)" stroke="'+edge+'" stroke-width="2.2"/><path d="M66 188 v3 M74 189 v3 M82 188 v3 M118 188 v3 M126 189 v3 M134 188 v3" stroke="#FFF6D6" stroke-width="2.4" stroke-linecap="round"/>';
  var head='<ellipse cx="100" cy="98" rx="64" ry="55" fill="url(#gdHead)" stroke="'+edge+'" stroke-width="2.6"/>'
   +'<ellipse cx="78" cy="62" rx="26" ry="11" fill="#fff" opacity=".42" transform="rotate(-20 78 62)"/>'
   +'<path d="M100 70 q-5 -10 0 -16 q5 6 0 16z" fill="#E5922A" opacity=".6"/>'
   +'<circle cx="100" cy="71" r="7.5" fill="'+led+'" stroke="#fff" stroke-width="1.6"/><circle cx="98" cy="69" r="2.2" fill="#fff" opacity=".85"/>';
  var face='<ellipse cx="56" cy="118" rx="14" ry="10" fill="url(#gCheek)"/><ellipse cx="144" cy="118" rx="14" ry="10" fill="url(#gCheek)"/>'
   +eyes(n,K)
   +'<ellipse cx="100" cy="125" rx="29" ry="20" fill="url(#gdBelly)" stroke="#E5B84E" stroke-width="2"/>'
   +'<ellipse cx="92" cy="114" rx="2.6" ry="3.6" fill="#B8641E"/><ellipse cx="108" cy="114" rx="2.6" ry="3.6" fill="#B8641E"/>'
   +mouth(n,K);
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Thần Long Hoàng Kim cấp '+n+'"><defs>'+PIGDEFS+ANIMALDEFS2+'</defs>'+body+sides+head+beard+face+((opts.noCrown&&n==5)?'':crownTop(n))+extras(n)+(opts.acc||'')+'</svg>';
}


/* ===== Hắc Long Thần: bạn thứ 10, mở khi thức tỉnh ở Đài Cửu Giới (không bán). Dùng lại khung Thần Long, đổi sang thân đen vũ trụ, viền vàng, mắt ngọc lam ===== */
var HLDEFS='<radialGradient id="hlHead" cx="42%" cy="28%" r="85%"><stop offset="0" stop-color="#3B4C94"/><stop offset=".5" stop-color="#16214F"/><stop offset="1" stop-color="#070B22"/></radialGradient>'
 +'<radialGradient id="hlBody" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#2D3C80"/><stop offset="1" stop-color="#080C26"/></radialGradient>'
 +'<radialGradient id="hlBelly" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#6674B8"/><stop offset="1" stop-color="#2A3772"/></radialGradient>'
 +'<linearGradient id="hlFin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5BE0D0"/><stop offset="1" stop-color="#1B4E9A"/></linearGradient>'
 +'<linearGradient id="hlHorn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFE9A0"/><stop offset="1" stop-color="#E0A21A"/></linearGradient>';
function drawHacLong(n,opts){
  var s=drawLong(n,Object.assign({},opts,{__vec:1}));
  s=s.replace(/url\(#gdHead\)/g,'url(#hlHead)').replace(/url\(#gdBody\)/g,'url(#hlBody)').replace(/url\(#gdBelly\)/g,'url(#hlBelly)').replace(/url\(#gdFin\)/g,'url(#hlFin)').replace(/url\(#gdHorn\)/g,'url(#hlHorn)')
   .replace(/#C27A1E/g,'#FFD36B').replace(/#237E76/g,'#1B6E9A').replace(/#E6D3A0/g,'#9AA6E0').replace(/#4A2B1E/g,'#BFF6EE').replace(/#E5922A/g,'#5BE0D0').replace(/#E5B84E/g,'#FFD36B').replace(/#B8641E/g,'#0A1030').replace(/#FF7C96/g,'#5BE0D0');
  s=s.replace('</defs>',HLDEFS+'</defs>');
  var st='',i;for(i=0;i<9;i++){var a=i/9*6.283;st+='<circle cx="'+(100+7*Math.cos(a)).toFixed(1)+'" cy="'+(166+5*Math.sin(a)).toFixed(1)+'" r="1.3" fill="#FFD36B" opacity=".9"/>'}
  st+='<circle cx="58" cy="150" r="1.4" fill="#fff" opacity=".8"/><circle cx="142" cy="146" r="1.2" fill="#fff" opacity=".8"/><circle cx="84" cy="176" r="1" fill="#fff" opacity=".7"/><circle cx="122" cy="178" r="1.2" fill="#fff" opacity=".7"/><circle cx="72" cy="66" r="1.6" fill="#fff" opacity=".6"/><circle cx="132" cy="70" r="1.3" fill="#fff" opacity=".6"/>';
  return s.replace('</svg>','<g aria-hidden="true">'+st+'</g></svg>').replace('Thần Long Hoàng Kim cấp','Hắc Long Thần cấp');
}

/* ===== Đợt 3: bộ 3 bạn đồng hành khởi đầu (miễn phí cùng Heo Sữa): Kairos, Lumina, Aether ===== */
var HUMDEFS='<radialGradient id="gkSkin" cx="42%" cy="32%" r="80%"><stop offset="0" stop-color="#FFE6D2"/><stop offset=".6" stop-color="#F7CBA6"/><stop offset="1" stop-color="#E6A87F"/></radialGradient>'
 +'<radialGradient id="glSkin" cx="42%" cy="32%" r="80%"><stop offset="0" stop-color="#FFF0E6"/><stop offset=".6" stop-color="#FBD9C2"/><stop offset="1" stop-color="#EDB598"/></radialGradient>'
 +'<linearGradient id="gkHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B4F7E"/><stop offset="1" stop-color="#1B2542"/></linearGradient>'
 +'<linearGradient id="glHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A6AE0"/><stop offset="1" stop-color="#4B3496"/></linearGradient>'
 +'<linearGradient id="gkTee" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34436A"/><stop offset="1" stop-color="#1D2744"/></linearGradient>'
 +'<linearGradient id="glSuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCD3FA"/></linearGradient>';
function humBase(skin){return '<ellipse cx="100" cy="190" rx="52" ry="7" fill="url(#gShade)"/>'}
function drawKairos(n,opts){opts=opts||{};
  if(window.KD_3D_ON!==false)return draw3D('kairos',n,opts);
  var ink='#2A1F2E',led=LED[n-1],A='#35d0ff',N1='#2b3656',N2='#0f1526',HR='#0b0e16';
  var defs='<linearGradient id="gnSuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f3b5e"/><stop offset="1" stop-color="#0e1424"/></linearGradient>'
   +'<linearGradient id="gnHood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#323f66"/><stop offset="1" stop-color="#121a30"/></linearGradient>';
  var glow=n>=4?' filter="drop-shadow(0 0 4px '+A+')"':'';
  var torso='<rect x="90" y="140" width="20" height="18" rx="6" fill="url(#gkSkin)"/>'
   +'<path d="M52 192 Q52 150 100 148 Q148 150 148 192 Q100 203 52 192Z" fill="url(#gnSuit)" stroke="'+N2+'" stroke-width="2.4"/>'
   +'<path d="M62 160 L92 176 L92 194 M138 160 L108 176 L108 194" fill="none" stroke="'+A+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>'
   +'<g transform="translate(100 180)"><path d="M0 -9 L3 -3 L9 0 L3 3 L0 9 L-3 3 L-9 0 L-3 -3Z" fill="'+A+'" stroke="'+N2+'" stroke-width="1.4" stroke-linejoin="round"/><circle r="2.4" fill="'+N2+'"/></g>'
   +'<path d="M66 156 Q100 180 134 156" fill="none" stroke="'+N1+'" stroke-width="10" stroke-linecap="round"/><path d="M66 156 Q100 180 134 156" fill="none" stroke="'+A+'" stroke-width="2" stroke-linecap="round" opacity=".9"/>';
  var head='<ellipse cx="100" cy="98" rx="66" ry="58" fill="url(#gkSkin)" stroke="#C98B63" stroke-width="2.6"/>'
   +'<ellipse cx="80" cy="76" rx="22" ry="7" fill="#fff" opacity=".22" transform="rotate(-18 80 76)"/>';
  var open='M44 104 C44 80 70 70 100 70 C130 70 156 80 156 104 C156 134 132 154 100 154 C68 154 44 134 44 104Z';
  var hood='<path d="M30 104 C26 46 70 20 100 20 C130 20 174 46 170 104 C170 138 148 162 100 162 C52 162 30 138 30 104Z '+open+'" fill="url(#gnHood)" fill-rule="evenodd" stroke="'+N2+'" stroke-width="2.4" stroke-linejoin="round"/>'
   +'<path d="'+open+'" fill="none" stroke="'+A+'" stroke-width="2.2" opacity=".9"'+glow+'/>'
   +'<path d="M50 40 Q76 24 108 26" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" opacity=".16"/>';
  var bangs='<path d="M58 72 L66 88 L74 74 L84 90 L94 74 L104 88 L114 74 L124 88 L134 74 L142 72 L140 68 L60 68Z" fill="'+HR+'" stroke="'+HR+'" stroke-width="1.4" stroke-linejoin="round"/>';
  var band='<path d="M38 56 Q100 38 162 56 L160 72 Q100 56 40 72Z" fill="'+N1+'" stroke="'+N2+'" stroke-width="2.2" stroke-linejoin="round"/>'
   +'<rect x="78" y="44" width="44" height="24" rx="6" fill="#aab6cf" stroke="'+N2+'" stroke-width="2.2"/><rect x="82" y="48" width="36" height="16" rx="4" fill="#dfe6f4" opacity=".55"/>'
   +'<path d="M100 48 L108 56 L100 64 L92 56Z" fill="'+(n==1?'#6b7488':A)+'" stroke="'+N2+'" stroke-width="1.6" stroke-linejoin="round"/><circle cx="100" cy="56" r="2.6" fill="'+led+'"/>'
   +'<path d="M40 64 C26 68 16 82 14 98 C26 90 34 84 44 78Z" fill="'+N1+'" stroke="'+N2+'" stroke-width="2" stroke-linejoin="round"/><path d="M42 66 C30 70 22 82 20 92" fill="none" stroke="'+A+'" stroke-width="1.8" opacity=".8"/>';
  var scouter='<path d="M146 106 H154" stroke="#2f3b57" stroke-width="5" stroke-linecap="round"/>'
   +'<rect x="104" y="86" width="44" height="30" rx="11" fill="'+A+'" fill-opacity="'+(n==1?.1:.2)+'" stroke="#2f3b57" stroke-width="5"/><rect x="104" y="86" width="44" height="30" rx="11" fill="none" stroke="'+A+'" stroke-width="2" opacity=".95"'+glow+'/>'
   +'<path d="M111 94 h13 M111 100 h8" stroke="'+A+'" stroke-width="2" stroke-linecap="round" opacity=".9"/><path d="M110 92 Q118 88 128 89" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>';
  var face='<ellipse cx="60" cy="124" rx="11" ry="7" fill="#FF8FA3" opacity=".42"/><ellipse cx="140" cy="124" rx="11" ry="7" fill="#FF8FA3" opacity=".42"/>'
   +eyes(n,ink)+scouter
   +'<path d="M100 112 q-3 6 2 8" fill="none" stroke="#C98B63" stroke-width="2.4" stroke-linecap="round"/>'+mouth(n,ink);
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Kairos cấp '+n+'"><defs>'+PIGDEFS+HUMDEFS+defs+'</defs>'+humBase()+torso+head+bangs+hood+band+face+((n==5&&!opts.noCrown)?crownTop(5):'')+extras(n)+(opts.acc||'')+'</svg>';
}
function drawLumina(n,opts){opts=opts||{};
  if(window.KD_3D_ON!==false)return draw3D('lumina',n,opts);
  var ink='#3A2A66',led=LED[n-1];
  var back='<circle cx="42" cy="54" r="17" fill="url(#glHair)" stroke="#3B2A80" stroke-width="2.4"/><circle cx="158" cy="54" r="17" fill="url(#glHair)" stroke="#3B2A80" stroke-width="2.4"/>'
   +'<path d="M40 110 Q30 150 52 156 L64 120Z" fill="url(#glHair)" stroke="#3B2A80" stroke-width="2.2"/><path d="M160 110 Q170 150 148 156 L136 120Z" fill="url(#glHair)" stroke="#3B2A80" stroke-width="2.2"/>';
  var torso='<rect x="90" y="140" width="20" height="18" rx="6" fill="url(#glSkin)"/>'
   +'<path d="M52 192 Q52 150 100 148 Q148 150 148 192 Q100 203 52 192Z" fill="url(#glSuit)" stroke="#9C8BDA" stroke-width="2.4"/>'
   +'<path d="M52 180 Q76 170 100 172" fill="none" stroke="#FF8AD1" stroke-width="3.4" stroke-linecap="round"/><path d="M148 180 Q124 170 100 172" fill="none" stroke="#5BC7C0" stroke-width="3.4" stroke-linecap="round"/>'
   +'<rect x="84" y="170" width="32" height="20" rx="7" fill="#fff" stroke="#9C8BDA" stroke-width="2"/><circle cx="94" cy="180" r="4" fill="'+led+'"/><path d="M103 180 h8" stroke="#B7A6F0" stroke-width="2.4" stroke-linecap="round"/>'
   +'<path d="M70 152 Q100 172 130 152" fill="none" stroke="#C9B8F5" stroke-width="7" stroke-linecap="round"/>';
  var head='<ellipse cx="100" cy="98" rx="66" ry="58" fill="url(#glSkin)" stroke="#D49A7E" stroke-width="2.6"/>'
   +'<ellipse cx="80" cy="70" rx="24" ry="9" fill="#fff" opacity=".3" transform="rotate(-18 80 70)"/>';
  var hair='<path d="M35 94 C30 44 72 30 100 32 C130 30 170 46 165 94 C152 72 134 62 114 66 C102 56 88 68 72 62 C52 68 42 78 35 94Z" fill="url(#glHair)" stroke="#3B2A80" stroke-width="2.4" stroke-linejoin="round"/>'
   +'<path d="M58 46 Q82 36 106 40" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".3"/>';
  var face='<ellipse cx="56" cy="120" rx="13" ry="8" fill="#FF8FA3" opacity=".45"/><ellipse cx="144" cy="120" rx="13" ry="8" fill="#FF8FA3" opacity=".45"/>'
   +eyes(n,ink)+'<path d="M100 109 q-2 5 2 7" fill="none" stroke="#D49A7E" stroke-width="2.2" stroke-linecap="round"/>'+mouth(n,ink);
  var helmet='<circle cx="100" cy="98" r="78" fill="#BFD8FF" fill-opacity=".10" stroke="#D3C9FA" stroke-width="5"/><path d="M48 50 Q68 30 98 26" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/><path d="M152 150 Q160 140 164 128" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>';
  var top=(n==5&&!opts.noCrown)?crownTop(5):'<line x1="100" y1="20" x2="100" y2="12" stroke="#9C8BDA" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="10" r="6" fill="'+led+'" stroke="#7A68C4" stroke-width="2"/>';
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Lumina cấp '+n+'"><defs>'+PIGDEFS+HUMDEFS+'</defs>'+humBase()+back+torso+head+hair+face+helmet+top+extras(n)+(opts.acc||'')+'</svg>';
}
var AE_P=[['#D9D5F0','#9A95C8','#625C9C'],['#FFE8BC','#FFC46E','#E8923A'],['#D2F7EA','#74E3C1','#2FB394'],['#D8F3FF','#72CDFF','#2D8FE0'],['#FFE3F6','#CFA2FF','#8B5BE8']];
var AE_G=['#8A86B8','#FFB347','#4FD6B0','#4DB8FF','#C77DFF'];
function drawAether(n,opts){opts=opts||{};
  if(window.KD_3D_ON!==false)return draw3D('aether',n,opts);
  var P=AE_P[n-1],G=AE_G[n-1],ink='#2A1F5C',glowOn=n>1;
  var defs='<radialGradient id="gae'+n+'" cx="42%" cy="32%" r="80%"><stop offset="0" stop-color="'+P[0]+'"/><stop offset=".55" stop-color="'+P[1]+'"/><stop offset="1" stop-color="'+P[2]+'"/></radialGradient>';
  var pulse=n>1?'<animate attributeName="opacity" values=".25;.6;.25" dur="2.6s" repeatCount="indefinite"/>':'';
  var body='<ellipse cx="100" cy="192" rx="46" ry="6" fill="url(#gShade)"/>'
   +'<path d="M62 150 Q56 196 76 192 Q88 184 100 195 Q112 184 124 192 Q144 196 138 150Z" fill="url(#gae'+n+')" stroke="'+P[2]+'" stroke-width="2.4" stroke-linejoin="round"/>'
   +'<ellipse cx="100" cy="170" rx="17" ry="12" fill="#fff" opacity=".35">'+pulse+'</ellipse>'
   +'<ellipse cx="54" cy="166" rx="11" ry="8" fill="url(#gae'+n+')" stroke="'+P[2]+'" stroke-width="2.2"/><ellipse cx="146" cy="166" rx="11" ry="8" fill="url(#gae'+n+')" stroke="'+P[2]+'" stroke-width="2.2"/>';
  var ant='<line x1="78" y1="46" x2="64" y2="22" stroke="'+P[2]+'" stroke-width="4" stroke-linecap="round"/><line x1="122" y1="46" x2="136" y2="22" stroke="'+P[2]+'" stroke-width="4" stroke-linecap="round"/>'
   +(glowOn?'<circle cx="64" cy="20" r="11" fill="'+G+'" filter="url(#glow)" opacity=".75"/><circle cx="136" cy="20" r="11" fill="'+G+'" filter="url(#glow)" opacity=".75"/>':'')
   +'<circle cx="64" cy="20" r="7" fill="'+G+'" stroke="'+P[2]+'" stroke-width="2.2">'+(n==2?'<animate attributeName="opacity" values="1;.4;1" dur="1.6s" repeatCount="indefinite"/>':'')+'</circle><circle cx="136" cy="20" r="7" fill="'+G+'" stroke="'+P[2]+'" stroke-width="2.2">'+(n==2?'<animate attributeName="opacity" values="1;.4;1" dur="1.6s" repeatCount="indefinite"/>':'')+'</circle>'
   +'<circle cx="62" cy="17.5" r="2" fill="#fff" opacity=".8"/><circle cx="134" cy="17.5" r="2" fill="#fff" opacity=".8"/>';
  var head='<ellipse cx="100" cy="98" rx="66" ry="58" fill="url(#gae'+n+')" stroke="'+P[2]+'" stroke-width="2.6"/>'
   +'<ellipse cx="78" cy="62" rx="26" ry="12" fill="#fff" opacity=".4" transform="rotate(-20 78 62)"/>';
  var face='<ellipse cx="56" cy="120" rx="14" ry="9" fill="'+G+'" opacity=".38"/><ellipse cx="144" cy="120" rx="14" ry="9" fill="'+G+'" opacity=".38"/>'+eyes(n,ink)+mouth(n,ink);
  var motes=n>=3?'<circle cx="26" cy="146" r="3.4" fill="'+G+'" opacity=".7"/><circle cx="176" cy="128" r="4.2" fill="'+G+'" opacity=".65"/><circle cx="170" cy="168" r="2.6" fill="'+G+'" opacity=".6"/>':'';
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Aether cấp '+n+'"><defs>'+PIGDEFS+defs+'</defs>'+body+ant+head+face+motes+((n==5&&!opts.noCrown)?crownTop(5):'')+extras(n)+(opts.acc||'')+'</svg>';
}

/* ===== Nhân vật của bạn (thứ 9): tự tạo ở màn "Tạo nhân vật của bạn", lưu trong localStorage 'kdrive_hero' ===== */
var KD_HERO_COLORS=[['Hổ Phách','#F2A33A'],['Lam Ngọc','#3FA7D6'],['Lục Bảo','#3DBE8B'],['Tím Mộng','#8E6FE0'],['San Hô','#F26B7A'],['Bạc Sương','#9AA7BD']];
var KD_HERO_SHAPES=['Tròn','Trứng','Vuông mềm','Giọt'];
var KD_HERO_MARKS=['Chấm sáng','Kim cương','Ngôi sao','Tia chớp','Vảy rồng'];
var KD_HERO_SKINS=['#FFE3CC','#F8D2B0','#E9B98F','#C98E64','#8E5B3C'];
var KD_HERO_SKIN_NAMES=['Sứ','Sáng','Mật ong','Nâu sáng','Nâu đậm'];
var KD_HERO_HAIRS=[['Đen','#2B1B2E'],['Nâu','#5A3422'],['Hạt dẻ','#B8782E'],['Vàng','#E8C46A'],['Đỏ rượu','#D0405A'],['Tím','#7A4FD0'],['Xanh','#3A8FD0'],['Bạc','#E4E0F0']];
var KD_HERO_STYLES=['Ngắn','Bob','Dài','Hai chỏm','Búi cao','Đuôi ngựa','Xoăn bồng','Mũ trùm'];
var KD_HERO_EYES=['Tròn','Mắt phượng','Mắt cười','Mắt sắc'];
var KD_HERO_OUTFITS=['Hoodie','Bomber','Áo dài','Váy xòe','Sơ mi vest'];
var KD_HERO_ACCS=['Tai nghe DJ','Kính','Nơ','Hoa tai','Khăn quàng','Mũ lưỡi trai'];

/* Biệt danh chỉ chọn trong danh sách có sẵn (không cho gõ tự do) */
var KD_HERO_NAMES=[];   /* đã bỏ các gương mặt đời thường (Hạ Vy, Tiểu Long...): mọi người chơi, kể cả người cũ, dùng gương mặt chung "Bạn" */
var KD_HERO_NAMES_OLD=[];   /* tên cũ của người đã tạo trước đây vẫn dùng được */
function kdHeroNameOk(n){return KD_HERO_NAMES.indexOf(n)>=0||KD_HERO_NAMES_OLD.indexOf(n)>=0}
function kdHeroFix(h){h=h||{};var a=Array.isArray(h.acc)?h.acc.filter(function(x){return x>=0&&x<6}).slice(0,2):[];
  return {name:kdHeroNameOk(h.name)?h.name:'Bạn',shape:(h.shape|0)%4,color:(h.color|0)%6,mark:(h.mark|0)%5,
    hair:h.hair==null?7:(h.hair|0)%8,hc:h.hc==null?-1:(h.hc|0)%8,skin:(h.skin|0)%5,eyes:(h.eyes|0)%4,lash:h.lash?1:0,outfit:(h.outfit|0)%5,acc:a,done:!!h.done}}
function kdHero(){var h={};try{h=JSON.parse(localStorage.getItem('kdrive_hero')||'{}')||{}}catch(e){}
  return kdHeroFix(h)}
function kdHeroSave(o){try{var c=kdHero();for(var k in o)c[k]=o[k];localStorage.setItem('kdrive_hero',JSON.stringify(c))}catch(e){}}
function kdShade(hex,f){var n=parseInt(hex.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;function m(v){return Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f)))}return '#'+((1<<24)+(m(r)<<16)+(m(g)<<8)+m(b)).toString(16).slice(1)}
function kdHeroMark(m,x,y,c,sz){var k=sz||1;
  if(m==0)return '<circle cx="'+x+'" cy="'+y+'" r="'+4.6*k+'" fill="'+c+'"/>';
  if(m==1)return '<path d="M'+x+' '+(y-8*k)+' L'+(x+6*k)+' '+y+' L'+x+' '+(y+8*k)+' L'+(x-6*k)+' '+y+'Z" fill="'+c+'"/>';
  if(m==2){var p=[],i;for(i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,r=(i%2?3.8:8.4)*k;p.push((x+Math.cos(a)*r).toFixed(1)+','+(y+Math.sin(a)*r).toFixed(1))}return '<polygon points="'+p.join(' ')+'" fill="'+c+'" stroke-linejoin="round"/>'}
  if(m==3)return '<path d="M'+(x+2*k)+' '+(y-9*k)+' L'+(x-6*k)+' '+(y+2*k)+' L'+(x-.5*k)+' '+(y+2*k)+' L'+(x-3*k)+' '+(y+10*k)+' L'+(x+6*k)+' '+(y-3*k)+' L'+(x+.5*k)+' '+(y-3*k)+'Z" fill="'+c+'" stroke-linejoin="round"/>';
  return '<path d="M'+(x-8*k)+' '+(y+5*k)+' Q'+x+' '+(y-10*k)+' '+(x+8*k)+' '+(y+5*k)+' Q'+x+' '+(y-1*k)+' '+(x-8*k)+' '+(y+5*k)+'Z M'+(x-4*k)+' '+(y+9*k)+' Q'+x+' '+(y-1*k)+' '+(x+4*k)+' '+(y+9*k)+'Z" fill="'+c+'" fill-rule="evenodd"/>'}
function kdHeroHair(st,hs,A,Ad){var base='<path d="M33 96 C28 44 70 28 100 30 C132 28 172 46 167 96 C154 74 136 62 116 66 C104 54 88 68 70 62 C52 66 42 78 33 96Z" '+hs+'/>',
  hl='<path d="M56 44 Q82 34 108 38" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".32"/>',b='',f='';
  switch(st){
   case 0:f='<path d="M34 92 C30 44 70 28 100 30 C132 28 170 44 166 92 C158 70 146 58 126 60 C112 62 96 70 74 66 C56 66 44 76 34 92Z" '+hs+'/><path d="M90 32 q6 -16 24 -8 q-8 2 -6 10z" '+hs+'/>'+hl;break;
   case 1:b='<path d="M30 92 C26 30 174 30 170 92 L170 146 Q150 156 142 128 L58 128 Q50 156 30 146Z" '+hs+'/>';f='<path d="M33 96 C28 44 70 28 100 30 C132 28 172 46 167 96 L160 82 C150 64 120 60 100 60 C80 60 50 64 40 82Z" '+hs+'/>'+hl;break;
   case 2:b='<path d="M28 92 C24 26 176 26 172 92 L180 190 Q150 198 142 150 L58 150 Q50 198 20 190Z" '+hs+'/>';f='<path d="M33 96 C28 44 70 28 100 30 C132 28 172 46 167 96 C158 72 138 60 112 54 C94 74 64 70 44 86Z" '+hs+'/>'+hl;break;
   case 3:b='<circle cx="42" cy="40" r="21" '+hs+'/><circle cx="158" cy="40" r="21" '+hs+'/>';f=base+hl;break;
   case 4:b='<circle cx="100" cy="22" r="21" '+hs+'/><path d="M82 34 Q100 46 118 34" fill="none" stroke="'+A+'" stroke-width="6" stroke-linecap="round"/>';f=base+hl;break;
   case 5:b='<path d="M150 48 C196 36 200 120 178 158 C176 124 164 98 148 82Z" '+hs+'/>';f=base+hl+'<circle cx="152" cy="56" r="7" fill="'+A+'" stroke="'+Ad+'" stroke-width="2"/>';break;
   case 6:b='<ellipse cx="100" cy="64" rx="82" ry="62" '+hs+'/><circle cx="34" cy="96" r="14" '+hs+'/><circle cx="166" cy="96" r="14" '+hs+'/>';
     f='<g '+hs+'>'+[50,68,86,104,122,140,156].map(function(x,i){return '<circle cx="'+x+'" cy="'+(i%2?58:54)+'" r="12"/>'}).join('')+'</g>';break;
   default:b='<ellipse cx="100" cy="100" rx="78" ry="72" '+hs+'/>';f=base+hl;
  }
  return [b,f]}
function kdHeroOutfit(o,A,Ad,Al,eg){
  switch(o){
   case 1:return '<path d="M48 196 Q50 150 100 148 Q150 150 152 196 Q100 206 48 196Z" fill="'+A+'" stroke="'+Ad+'" stroke-width="2.4"/><path d="M78 150 L88 158 L100 150 L112 158 L122 150" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M100 158 V200" stroke="'+Ad+'" stroke-width="3"/><path d="M48 188 H62 M138 188 H152" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'+eg;
   case 2:return '<path d="M58 196 Q58 152 92 148 L108 148 Q142 152 142 196 Q100 204 58 196Z" fill="'+A+'" stroke="'+Ad+'" stroke-width="2.4"/><path d="M86 146 H114 V158 Q100 162 86 158Z" fill="'+Al+'" stroke="'+Ad+'" stroke-width="2.4" stroke-linejoin="round"/><path d="M114 158 L136 188" stroke="#ffe08a" stroke-width="3"/><circle cx="118" cy="164" r="2.6" fill="#ffe08a"/><circle cx="127" cy="176" r="2.6" fill="#ffe08a"/><path d="M100 168 L100 200" stroke="'+Ad+'" stroke-width="2"/>';
   case 3:return '<path d="M60 150 Q100 142 140 150 L170 200 Q100 210 30 200Z" fill="'+A+'" stroke="'+Ad+'" stroke-width="2.4" stroke-linejoin="round"/><path d="M72 150 Q100 164 128 150" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M62 172 Q100 182 138 172" fill="none" stroke="'+Al+'" stroke-width="7"/><circle cx="100" cy="177" r="4.6" fill="#ffe08a"/><path d="M62 191 Q100 201 138 191" fill="none" stroke="'+Ad+'" stroke-width="1.6" stroke-dasharray="3 4"/>';
   case 4:return '<path d="M50 196 Q52 150 100 148 Q148 150 150 196 Q100 206 50 196Z" fill="#f6f1ea" stroke="#cfc6b8" stroke-width="2.4"/><path d="M70 154 L100 192 L130 154 L120 150 L100 168 L80 150Z" fill="'+A+'" stroke="'+Ad+'" stroke-width="2.2" stroke-linejoin="round"/><path d="M54 192 Q56 158 78 152 L100 192Z M146 192 Q144 158 122 152 L100 192Z" fill="'+Ad+'"/><circle cx="100" cy="180" r="2.6" fill="#ffe08a"/><circle cx="100" cy="189" r="2.6" fill="#ffe08a"/><path d="M92 152 L108 152 L104 162 L96 162Z" fill="'+Al+'"/>';
   default:return '<path d="M52 192 Q52 150 100 148 Q148 150 148 192 Q100 203 52 192Z" fill="'+A+'" stroke="'+Ad+'" stroke-width="2.4"/><path d="M66 152 Q100 184 134 152" fill="none" stroke="'+Al+'" stroke-width="9" stroke-linecap="round"/><path d="M90 170 v13 M110 170 v13" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="90" cy="185" r="2.6" fill="#fff"/><circle cx="110" cy="185" r="2.6" fill="#fff"/>';
  }}
function kdHeroAcc(a,A,Ad){var s='';
  if(a.indexOf(4)>=0)s+='<path d="M64 152 Q100 172 136 152 L134 164 Q100 184 66 164Z" fill="#e8445a" stroke="#a02438" stroke-width="2.2" stroke-linejoin="round"/><path d="M124 168 L132 196 L142 190 L136 164Z" fill="#e8445a" stroke="#a02438" stroke-width="2.2" stroke-linejoin="round"/>';
  if(a.indexOf(3)>=0)s+='<circle cx="36" cy="120" r="4.6" fill="#ffd84d" stroke="#b8860b" stroke-width="1.4"/><path d="M36 125 v8" stroke="#ffd84d" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="136" r="4" fill="#ff6fb5"/><circle cx="164" cy="120" r="4.6" fill="#ffd84d" stroke="#b8860b" stroke-width="1.4"/><path d="M164 125 v8" stroke="#ffd84d" stroke-width="3" stroke-linecap="round"/><circle cx="164" cy="136" r="4" fill="#ff6fb5"/>';
  if(a.indexOf(1)>=0)s+='<g fill="rgba(180,220,255,.28)" stroke="#2c2a4a" stroke-width="3.6"><circle cx="74" cy="98" r="17"/><circle cx="126" cy="98" r="17"/></g><path d="M91 96 Q100 90 109 96 M57 94 L35 88 M143 94 L165 88" fill="none" stroke="#2c2a4a" stroke-width="3.6" stroke-linecap="round"/>';
  if(a.indexOf(2)>=0)s+='<g transform="translate(150 46) rotate(18)"><path d="M0 0 L-24 -13 Q-28 0 -24 13Z M0 0 L24 -13 Q28 0 24 13Z" fill="#ff6fb5" stroke="#c93e8b" stroke-width="2.2" stroke-linejoin="round"/><circle r="5.6" fill="#ffb3d6" stroke="#c93e8b" stroke-width="2"/></g>';
  if(a.indexOf(5)>=0)s+='<path d="M36 70 C36 22 164 22 164 70 Q100 56 36 70Z" fill="'+A+'" stroke="'+Ad+'" stroke-width="2.6" stroke-linejoin="round"/><path d="M104 62 Q150 58 178 74 Q150 80 108 70Z" fill="'+Ad+'"/><circle cx="100" cy="30" r="4" fill="#fff"/><path d="M62 44 Q100 34 138 44" fill="none" stroke="#fff" stroke-width="3" opacity=".4"/>';
  if(a.indexOf(0)>=0)s+='<path d="M36 100 C28 14 172 14 164 100" fill="none" stroke="#2b2548" stroke-width="7" stroke-linecap="round"/><rect x="22" y="86" width="22" height="38" rx="10" fill="#2b2548" stroke="#19e3ff" stroke-width="3"/><rect x="156" y="86" width="22" height="38" rx="10" fill="#2b2548" stroke="#ff3fd0" stroke-width="3"/><circle cx="33" cy="105" r="4" fill="#19e3ff"/><circle cx="167" cy="105" r="4" fill="#ff3fd0"/>';
  return s}
function kdHeroEyes(st,n,ink){   /* kiểu mắt riêng ở cấp 2-4; cấp 1 (ngủ) và cấp 5 (mắt sao) giữ nguyên biểu cảm cấp */
  if(st==0||n==1||n>=5||kdBlinkNow)return eyes(n,ink);
  var r=n==2?8:n==3?9:11,y=98,s='';
  [[74,1],[126,-1]].forEach(function(e){var x=e[0],k=e[1];
   if(st==1)s+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+(r+2)+'" ry="'+(r-1.5)+'" fill="'+ink+'" transform="rotate('+(13*k)+' '+x+' '+y+')"/><circle cx="'+(x-3)+'" cy="'+(y-3)+'" r="'+(r*.3)+'" fill="#fff"/>';
   else if(st==2)s+='<path d="M'+(x-11)+' '+(y+4)+' Q'+x+' '+(y-12)+' '+(x+11)+' '+(y+4)+'" fill="none" stroke="'+ink+'" stroke-width="5" stroke-linecap="round"/>';
   else s+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+(r+3)+'" ry="'+r+'" fill="'+ink+'"/><circle cx="'+(x-3.5)+'" cy="'+(y-3)+'" r="'+(r*.3)+'" fill="#fff"/><path d="M'+(x-14*k)+' '+(y-2)+' Q'+x+' '+(y-r-8)+' '+(x+13*k)+' '+(y-8)+'" fill="none" stroke="'+ink+'" stroke-width="3.4" stroke-linecap="round"/>'});
  return s}
function drawHero(n,opts){opts=opts||{};
  var H=kdHeroFix(opts.hero||kdHero()),C=KD_HERO_COLORS[H.color][1],Cd=kdShade(C,-.38),Cl=kdShade(C,.55),ink='#3A2A3E',led=LED[n-1];
  var skin=KD_HERO_SKINS[H.skin],sd=kdShade(skin,-.2),HC=H.hc>=0?KD_HERO_HAIRS[H.hc][1]:null,hf=HC||'url(#ghHair)',hk=HC?kdShade(HC,-.4):Cd;
  var defs='<linearGradient id="ghHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+kdShade(C,.18)+'"/><stop offset="1" stop-color="'+Cd+'"/></linearGradient>';
  var head=['<ellipse cx="100" cy="98" rx="66" ry="58"','<ellipse cx="100" cy="101" rx="53" ry="66"','<rect x="32" y="44" width="136" height="108" rx="30"','<path d="M34 84 C34 52 64 40 100 40 C136 40 166 52 166 84 C166 120 130 148 100 166 C70 148 34 120 34 84Z"'][H.shape]+' fill="'+skin+'" stroke="'+sd+'" stroke-width="2.6"/>'
   +'<ellipse cx="80" cy="74" rx="22" ry="8" fill="#fff" opacity=".28" transform="rotate(-18 80 74)"/>';
  var aura=n>=4?'<circle cx="100" cy="98" r="82" fill="'+C+'" opacity="'+(n==5?.2:.12)+'"/>':'';
  var hsx=[1,.82,1.04,1][H.shape],hg='<g transform="translate('+(100-100*hsx)+' 0) scale('+hsx+' 1)">',
      hh=kdHeroHair(H.hair,'fill="'+hf+'" stroke="'+hk+'" stroke-width="2.4" stroke-linejoin="round"',C,Cd),
      hairB=hh[0]?hg+hh[0]+'</g>':'',hairF=hg+hh[1]+'</g>';
  var eg='<g transform="translate(100 180)">'+kdHeroMark(4,0,2,n==1?'#d8d2c4':'#ffe9a8',1.0)+'</g>';
  var torso='<rect x="90" y="140" width="20" height="18" rx="6" fill="'+skin+'"/>'+kdHeroOutfit(H.outfit,C,Cd,Cl,eg)+(H.outfit==0?eg:'');
  var mk=kdHeroMark(H.mark,100,77,n==1?'#b9b2c4':(n>=2?'#fff6cf':C),n==5?1.45:1.25);
  var glow=n>=3?'<g filter="url(#glow)" opacity=".85">'+kdHeroMark(H.mark,100,77,'#ffd84d',1.35)+'</g>':'';
  var brows=n>1?'<path d="M60 80 q14 -7 28 -1 M112 79 q14 -6 28 1" fill="none" stroke="'+hk+'" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>':'';
  var lash=(H.lash&&n>1&&n<5&&!kdBlinkNow)?'<path d="M62 94 l-6 -5 M63 100 l-7 -1 M138 94 l6 -5 M137 100 l7 -1" stroke="'+ink+'" stroke-width="2.6" stroke-linecap="round"/>':'';
  var face='<ellipse cx="56" cy="120" rx="13" ry="8" fill="#FF8FA3" opacity="'+(H.lash?.5:.42)+'"/><ellipse cx="144" cy="120" rx="13" ry="8" fill="#FF8FA3" opacity="'+(H.lash?.5:.42)+'"/>'
   +kdHeroEyes(H.eyes,n,ink)+lash+'<path d="M100 109 q-2 5 2 7" fill="none" stroke="'+sd+'" stroke-width="2.2" stroke-linecap="round"/>'+mouth(n,ink);
  var top=(n==5&&!opts.noCrown&&H.acc.indexOf(5)<0)?crownTop(5):'';
  return '<svg viewBox="0 0 200 200" role="img" aria-label="'+H.name+' cấp '+n+'"><defs>'+PIGDEFS+defs+'</defs>'+aura+hairB+torso+head+hairF+glow+'<g stroke="'+hk+'" stroke-width="1.2">'+mk+'</g>'+brows+face+kdHeroAcc(H.acc,C,Cd)+top+extras(n)+(opts.acc||'')+'</svg>';
}

function drawKuro(n,opts){opts=opts||{};
  if(window.KD_3D_ON!==false)return draw3D('kuro',n,opts);
  /* Kuro Thần Tài: cún Chibi lông đen óng, áo gấm đỏ viền vàng, ôm hũ vàng phát sáng. Mở miễn phí ở ngày Vô Ngã 39 */
  var blink=(typeof kdBlinkNow!=='undefined'&&kdBlinkNow);
  var defs='<linearGradient id="kuFur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b3b4d"/><stop offset=".55" stop-color="#1c1c27"/><stop offset="1" stop-color="#0d0d14"/></linearGradient>'
   +'<linearGradient id="kuRobe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5303a"/><stop offset="1" stop-color="#a3121f"/></linearGradient>'
   +'<linearGradient id="kuGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#ffc93c"/><stop offset="1" stop-color="#d18a14"/></linearGradient>'
   +'<radialGradient id="kuGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffd24a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd24a" stop-opacity="0"/></radialGradient>';
  var eyeL=blink?'<path d="M62 94 q10 6 20 0" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>':'<ellipse cx="72" cy="92" rx="11" ry="13" fill="#0a0a10"/><ellipse cx="72" cy="92" rx="9.4" ry="11.4" fill="#15101a"/><circle cx="69" cy="87" r="3.6" fill="#fff"/><circle cx="75" cy="97" r="1.8" fill="#fff" opacity=".85"/>';
  var eyeR=blink?'<path d="M118 94 q10 6 20 0" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>':'<ellipse cx="128" cy="92" rx="11" ry="13" fill="#0a0a10"/><ellipse cx="128" cy="92" rx="9.4" ry="11.4" fill="#15101a"/><circle cx="125" cy="87" r="3.6" fill="#fff"/><circle cx="131" cy="97" r="1.8" fill="#fff" opacity=".85"/>';
  var coin='<circle cx="0" cy="0" r="5" fill="url(#kuGold)" stroke="#a8660c" stroke-width="1"/><rect x="-1.6" y="-1.6" width="3.2" height="3.2" fill="#a8660c"/>';
  var robe='<path d="M46 196 Q44 150 100 146 Q156 150 154 196 Q100 206 46 196Z" fill="url(#kuRobe)" stroke="#6e0b14" stroke-width="2.4"/>'
   +'<path d="M72 150 L100 176 L128 150" fill="none" stroke="url(#kuGold)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>'
   +'<path d="M50 190 Q100 202 150 190" fill="none" stroke="url(#kuGold)" stroke-width="4" stroke-linecap="round"/>'
   +'<g transform="translate(62 172)">'+coin+'</g><g transform="translate(138 172)">'+coin+'</g>'
   +'<circle cx="100" cy="150" r="5" fill="url(#kuGold)" stroke="#a8660c" stroke-width="1.2"/>';
  var pot='<ellipse cx="100" cy="176" rx="46" ry="38" fill="url(#kuGlow)"/>'
   +'<path d="M78 178 Q76 160 100 160 Q124 160 122 178 Q121 196 100 196 Q79 196 78 178Z" fill="url(#kuGold)" stroke="#a8660c" stroke-width="2.4"/>'
   +'<ellipse cx="100" cy="161" rx="17" ry="5" fill="#ffe27a" stroke="#a8660c" stroke-width="2"/>'
   +'<circle cx="92" cy="157" r="5" fill="url(#kuGold)" stroke="#a8660c" stroke-width="1"/><circle cx="102" cy="154" r="5.6" fill="url(#kuGold)" stroke="#a8660c" stroke-width="1"/><circle cx="110" cy="158" r="4.6" fill="url(#kuGold)" stroke="#a8660c" stroke-width="1"/>'
   +'<circle cx="100" cy="182" r="9" fill="#ffe27a" stroke="#a8660c" stroke-width="1.6"/><rect x="96" y="178" width="8" height="8" fill="#a3121f"/>'
   +'<path d="M84 166 q-3 6 0 12" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>';
  var paws='<ellipse cx="68" cy="178" rx="13" ry="10" fill="url(#kuFur)" stroke="#05050a" stroke-width="2"/><ellipse cx="132" cy="178" rx="13" ry="10" fill="url(#kuFur)" stroke="#05050a" stroke-width="2"/>';
  var ears='<path d="M40 74 L34 18 Q62 26 82 52Z" fill="url(#kuFur)" stroke="#05050a" stroke-width="2.4" stroke-linejoin="round"/><path d="M160 74 L166 18 Q138 26 118 52Z" fill="url(#kuFur)" stroke="#05050a" stroke-width="2.4" stroke-linejoin="round"/>'
   +'<path d="M43 62 L40 34 Q54 40 66 54Z" fill="#6b4a58" opacity=".55"/><path d="M157 62 L160 34 Q146 40 134 54Z" fill="#6b4a58" opacity=".55"/>';
  var head='<path d="M100 40 C140 38 168 62 166 100 L176 112 L162 114 L170 130 L152 126 L148 142 L128 134 L100 144 L72 134 L52 142 L48 126 L30 130 L38 114 L24 112 L34 100 C32 62 60 38 100 40Z" fill="url(#kuFur)" stroke="#05050a" stroke-width="2.6" stroke-linejoin="round"/>'
   +'<ellipse cx="76" cy="58" rx="26" ry="10" fill="#fff" opacity=".16" transform="rotate(-18 76 58)"/>'
   +'<ellipse cx="100" cy="114" rx="20" ry="15" fill="#23232f" stroke="#05050a" stroke-width="1.6"/>';
  var face=eyeL+eyeR
   +'<ellipse cx="100" cy="108" rx="9" ry="6.4" fill="#0a0a10"/><ellipse cx="97" cy="105.6" rx="3" ry="1.6" fill="#fff" opacity=".7"/>'
   +'<path d="M100 114 V119 M100 119 Q92 126 86 120 M100 119 Q108 126 114 120" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".92"/>'
   +'<ellipse cx="52" cy="112" rx="11" ry="7" fill="#ff7f94" opacity=".55"/><ellipse cx="148" cy="112" rx="11" ry="7" fill="#ff7f94" opacity=".55"/>';
  var hat='<path d="M64 52 Q100 22 136 52 L132 62 Q100 48 68 62Z" fill="url(#kuRobe)" stroke="#6e0b14" stroke-width="2.2" stroke-linejoin="round"/>'
   +'<path d="M66 60 Q100 46 134 60" fill="none" stroke="url(#kuGold)" stroke-width="3.4" stroke-linecap="round"/>'
   +'<circle cx="100" cy="34" r="6" fill="url(#kuGold)" stroke="#a8660c" stroke-width="1.2"/>'
   +'<path d="M62 56 q-14 -4 -20 4 q12 2 20 -2Z M138 56 q14 -4 20 4 q-12 2 -20 -2Z" fill="url(#kuGold)" stroke="#a8660c" stroke-width="1.2"/>';
  var spark=(n>=2?'<path d="M158 30 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3z" fill="#ffe27a" opacity=".9"/><path d="M34 34 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2z" fill="#ffe27a" opacity=".75"/>':'');
  return '<svg viewBox="0 0 200 200" role="img" aria-label="Kuro Thần Tài cấp '+n+'"><defs>'+defs+'</defs><ellipse cx="100" cy="193" rx="54" ry="6" fill="#000" opacity=".25"/>'+robe+'<g transform="translate(10 16) scale(.9)">'+ears+head+face+'</g>'+pot+paws+spark+(opts.acc||'')+'</svg>'}
var KD_MASCOTS={
  hero:{id:'hero',name:'Bạn',price:0,desc:'Chính là bạn: người thứ 9 trong hành trình đánh thức Hắc Long Thần',draw:drawHero},
  pig:{id:'pig',name:'Baby Boo',price:0,starter:true,auto:true,desc:'Tinh nghịch và tràn đầy năng lượng, kéo bạn dậy khỏi những phút lười biếng',draw:drawHeo},
  kairos:{id:'kairos',name:'Kairos',price:0,auto:true,desc:'Chiến binh kỷ luật thép, giữ vững nhịp độ và cảnh giác cao độ trước mọi xao nhãng.',draw:drawKairos},
  lumina:{id:'lumina',name:'Lumina',price:500,desc:'Ngọn hải đăng tĩnh lặng, soi sáng tâm trí và định hướng mục tiêu mỗi ngày.',draw:drawLumina},
  aether:{id:'aether',name:'Aether',price:1000,desc:'Tần số kết nối vũ trụ, đưa bạn vào trạng thái thư thái và tĩnh tâm sâu sắc.',draw:drawAether},
  cat_mecha:{id:'cat_mecha',name:'Mèo Mecha Cyber',price:1500,desc:'Hệ thống phân tích chuẩn xác, tối ưu hóa hiệu suất và phản xạ công việc.',draw:drawMeo},
  kuro:{id:'kuro',name:'Kuro Thần Tài',price:0,auto:true,desc:'Vận khí thịnh vượng, đồng hành gom nhặt từng thói quen nhỏ tạo nên thành quả lớn.',draw:drawKuro},
  fox_quantum:{id:'fox_quantum',name:'Cáo Lượng Tử',price:2500,desc:'Minh triết và nhạy bén, giúp bạn luôn đưa ra những quyết định sáng suốt.',draw:drawCao},
  lion_zen:{id:'lion_zen',name:'Sư Tử Hoa Sen',price:4000,desc:'Vững chãi và điềm tĩnh, duy trì tâm bất biến trước mọi áp lực đời thường.',draw:drawSu},
  dragon_gold:{id:'dragon_gold',name:'Thần Long Hoàng Kim',price:10000,desc:'Rồng vàng vững vàng, giữ nhịp cho chặng cuối của hành trình trước khi gặp Hắc Long Thần.',draw:drawLong},
  tam_long:{id:'tam_long',name:'Tầm Long',price:null,gift:true,god:true,desc:'Thần linh Hộ Vệ mốc 99 ngày của người ghi tay',draw:function(n,o){return kdGodDraw('tam_long',n,o)}},
  thu_ho:{id:'thu_ho',name:'Thủ Hộ',price:null,gift:true,god:true,desc:'Thần linh Hộ Vệ mốc 99 ngày của người chỉ có cân',draw:function(n,o){return kdGodDraw('thu_ho',n,o)}},
  long_vuong:{id:'long_vuong',name:'Long Vương',price:null,gift:true,god:true,desc:'Thần linh Hộ Vệ mốc 99 ngày của người chỉ có đồng hồ',draw:function(n,o){return kdGodDraw('long_vuong',n,o)}},
  bach_long:{id:'bach_long',name:'Bạch Kim Long Thần',price:null,gift:true,god:true,desc:'Vua Thần Giới: 99 ngày liên tiếp, đủ đồng hồ và cân',draw:function(n,o){return kdGodDraw('bach_long',n,o)}},
  chrono_boo:{id:'chrono_boo',name:'Chrono Boo',price:null,gift:true,paid:true,desc:'Tinh Linh Cát của thế giới Chrono Loft, giữ từng hạt cát thời gian để bạn đi đúng nhịp mỗi ngày.',draw:function(n,o){return draw3D('chrono_boo',n,o)}},
  hac_long:{id:'hac_long',name:'Hắc Long Thần',price:null,gift:true,desc:'Bạn thứ 10, thức tỉnh khi bạn đủ 79 ngày Vô Ngã. Không bán, chỉ dành cho người đi hết hành trình',draw:drawHacLong}
};
try { Object.defineProperty(KD_MASCOTS, 'hero', { enumerable: false }); } catch (e) {}   /* bạn "Bạn" đã bỏ: danh sách không còn thấy, chỉ để tra tên cũ */
Object.defineProperty(KD_MASCOTS.hero,'name',{get:function(){return kdHero().name},enumerable:true});
/* Giá bạn đồng hành (Coin). Đã gồm phông nền thế giới đi kèm: mua bạn là mở luôn nền Trạm điều phối của bạn ấy. */
/* NEO GIÁ: 1 bạn đồng hành = 10.000 Coin (1 Coin ~ 100đ). 3 bạn khởi đầu miễn phí, 6 bạn còn lại cùng giá. */
var KD_MASCOT_PRICE={lumina:3000,aether:3000,cat_mecha:3500,fox_quantum:3500,lion_zen:4000,dragon_gold:4000};   /* bảng giá cân bằng (Coin vàng): 6 nhân vật = 21.000, cộng 5 vảy Hư Không 3.000 = 24.000 mở Hắc Long Thần Bản Full */
(function(){for(var k in KD_MASCOTS){var m=KD_MASCOTS[k];if(m.price>0&&KD_MASCOT_PRICE[k])m.price=KD_MASCOT_PRICE[k]}})();
/* Mốc ngày Vô Ngã của từng bạn KHÔNG nằm ở đây: đọc từ bảng duy nhất KDriveCore.LV_CUM/LV_CHAR (kdrive_brain.js), nạp sau cũng được vì chỉ đọc khi cần. */
(function(){['pig','kairos','lumina','aether','cat_mecha','kuro','fox_quantum','lion_zen','dragon_gold'].forEach(function(id){var m=KD_MASCOTS[id];if(m)Object.defineProperty(m,'vnNeed',{get:function(){try{return window.KDriveCore?KDriveCore.charNeed(id):0}catch(e){return 0}},enumerable:true,configurable:true})})})();

/* Popup vinh danh ngày Vô Ngã 39: pháo hoa đỏ vàng + Kuro Thần Tài. Chỉ hiện một lần cho mỗi tài khoản. */
function kdKuroPopup(force){try{
  if(document.getElementById('kdKuroPop'))return;
  if(!force&&localStorage.getItem('kd_kuro_seen'))return;localStorage.setItem('kd_kuro_seen','1');
  var st=document.createElement('style');st.id='kdKuroCss';
  if(!document.getElementById('kdKuroCss')){st.textContent='#kdKuroPop{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,rgba(120,10,20,.92),rgba(20,4,10,.96));padding:20px;overflow:hidden}#kdKuroPop .kk-box{position:relative;z-index:2;max-width:340px;text-align:center;color:#fff3d0;font-family:inherit}#kdKuroPop .kk-av{width:170px;height:170px;margin:0 auto 6px;filter:drop-shadow(0 0 22px rgba(255,200,60,.65))}#kdKuroPop .kk-av svg{width:100%;height:100%;display:block}#kdKuroPop h2{margin:6px 0 8px;font-size:22px;color:#ffd24a}#kdKuroPop p{margin:0 0 14px;font-size:14.5px;line-height:1.5}#kdKuroPop .kk-tag{display:inline-block;margin-bottom:14px;padding:5px 12px;border-radius:99px;background:rgba(255,210,74,.18);border:1px solid #ffd24a;color:#ffe27a;font-size:12.5px;font-weight:700}#kdKuroPop button{border:0;border-radius:14px;padding:12px 28px;font-size:15px;font-weight:800;color:#6e0b14;background:linear-gradient(#fff0a0,#ffc93c);cursor:pointer}#kdKuroPop i.kk-p{position:absolute;width:6px;height:6px;border-radius:50%;pointer-events:none;z-index:1;animation:kkBurst 1.5s ease-out forwards}@keyframes kkBurst{from{transform:translate(0,0) scale(1);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}@media(prefers-reduced-motion:reduce){#kdKuroPop i.kk-p{display:none}}';document.head.appendChild(st)}
  try{if(window.KDSfx)KDSfx.play('unlock','kuro')}catch(e){}
  var o=document.createElement('div');o.id='kdKuroPop';
  o.innerHTML='<div class="kk-box"><div class="kk-av">'+kdMascot('kuro',3)+'</div><div class="kk-tag">Ngày 39 · Nhận miễn phí</div><h2>Kuro Thần Tài</h2><p>Vượt qua 39 ngày tôi luyện! Thần Tài Phúc Khuyển đã đến mang lại may mắn, tài lộc và sự kiên định cho hành trình của bạn!</p><button type="button">Gặp Kuro</button></div>';
  document.body.appendChild(o);
  var cols=['#ff3b3b','#ffd24a','#ff8a3d','#fff0a0','#ff5a7a'];
  function burst(){var W=o.clientWidth,H=o.clientHeight,cx=W*(.15+Math.random()*.7),cy=H*(.12+Math.random()*.45),k;for(k=0;k<26;k++){var e=document.createElement('i');e.className='kk-p';var a=Math.PI*2*k/26,r=60+Math.random()*70;e.style.left=cx+'px';e.style.top=cy+'px';e.style.background=cols[k%cols.length];e.style.setProperty('--dx',Math.cos(a)*r+'px');e.style.setProperty('--dy',Math.sin(a)*r+'px');o.appendChild(e);(function(x){setTimeout(function(){if(x.parentNode)x.parentNode.removeChild(x)},1600)})(e)}}
  burst();var iv=setInterval(burst,650);
  var box=o.querySelector('.kk-box');
  o.querySelector('button').onclick=function(){
    box.innerHTML='<div class="kk-av">'+kdMascot('kuro',3)+'</div><div class="kk-tag">Kuro Thần Tài nói</div><p style="text-align:left;font-style:italic">Gâu! Cậu... cậu không đòi cướp hũ vàng của tớ sao? Suốt 39 ngày qua, tớ nhìn thấy cậu dậy sớm, đo từng nhịp tim, bước lên cân và vượt qua từng cơn đau... Cậu đã tự đúc ra thỏi vàng quý giá nhất trong lồng ngực mình rồi! Từ nay, Kuro này không cần canh gác trong sợ hãi nữa. Hãy để tớ đi cùng cậu, mang may mắn phủ đỏ con đường phía trước!</p><button type="button">Nhận Kuro</button>';
    box.querySelector('button').onclick=function(){clearInterval(iv);if(o.parentNode)o.parentNode.removeChild(o)};
  };
}catch(e){}}
var KD_MASCOT_SOON=[]; /* hết linh vật sắp ra mắt */
var KD_MASCOT_ALIAS={heo:'pig',meo_mecha:'cat_mecha',cao_luong_tu:'fox_quantum'};
/* Mỗi lần vẽ đổi id của gradient thành id riêng: nhiều hình cùng linh vật trên một trang (cửa hàng, tủ đồ, radar) không còn dùng chung id,
   nên không bị mất màu khi bản vẽ đầu tiên nằm trong khung đang ẩn (display:none). */
/* ===== Cá tính riêng của từng bạn: lớp phụ kiện vẽ chồng lên bản gốc (không đổi dáng gốc) ===== */
function kdBrows(n,c,tilt){ if(n==1) return ''; var t=tilt||7; return '<path d="M58 '+(80-t*.4)+' L90 '+(80+t*.5)+'" stroke="'+c+'" stroke-width="5.4" stroke-linecap="round"/><path d="M142 '+(80-t*.4)+' L110 '+(80+t*.5)+'" stroke="'+c+'" stroke-width="5.4" stroke-linecap="round"/>'; }
var KD_PERSONA={
 /* Lumina: phi công tiên phong, lọn tóc hồng nổi bật, tai nghe liên lạc, huy hiệu phi đội */
 lumina:function(n){var A='#FF6FB5';
  return '<path d="M48 70 C40 90 40 112 46 132 L55 126 C52 108 54 90 60 74Z" fill="'+A+'" stroke="#C93E8B" stroke-width="1.6" stroke-linejoin="round"/>'
   +'<path d="M162 96 q10 4 8 20" fill="none" stroke="#5B4AA8" stroke-width="3" stroke-linecap="round"/><rect x="161" y="92" width="14" height="22" rx="7" fill="#5B4AA8" stroke="#3B2A80" stroke-width="2"/><path d="M168 114 Q166 134 140 140" fill="none" stroke="#5B4AA8" stroke-width="3" stroke-linecap="round"/><circle cx="138" cy="141" r="4" fill="'+A+'" stroke="#3B2A80" stroke-width="1.6"/><circle cx="168" cy="103" r="3" fill="'+LED[n-1]+'"/>'
   +'<path d="M30 168 l14 -8 l14 8 M30 178 l14 -8 l14 8" fill="none" stroke="#FFB84A" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>'
   +'<path d="M152 164 l5 -10 l5 10 l-10 -6 h10z" fill="#FFD84D" stroke="#C9971A" stroke-width="1.2" stroke-linejoin="round" transform="translate(4 8)"/>'; },
 /* Aether: thực thể sao, vầng hào quang, chòm sao trên má, hạt sao quay quanh */
 aether:function(n){var G=['#8A86B8','#FFB347','#4FD6B0','#4DB8FF','#C77DFF'][n-1];
  return '<ellipse cx="100" cy="30" rx="44" ry="9" fill="none" stroke="#FFE27A" stroke-width="4.4" opacity=".95" transform="rotate(-8 100 30)"/><ellipse cx="100" cy="30" rx="44" ry="9" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8" transform="rotate(-8 100 30)"/>'
   +'<g fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"><path d="M42 112 L52 128 L66 120"/><path d="M148 74 L158 86 L152 100"/></g>'
   +'<g fill="#fff"><circle cx="42" cy="112" r="3"/><circle cx="52" cy="128" r="2.4"/><circle cx="66" cy="120" r="3.4"/><circle cx="148" cy="74" r="3"/><circle cx="158" cy="86" r="3.4"/><circle cx="152" cy="100" r="2.4"/></g>'
   +'<path d="M170 60 l3 -7 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3z" fill="#FFE27A" stroke="#F2B233" stroke-width="1"/><path d="M26 74 l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2z" fill="#FFE27A" stroke="#F2B233" stroke-width="1"/>'; },
 /* Mèo Mecha: hacker punk, vòng cổ đinh tán, khuyên tai, băng dán neon */
 cat_mecha:function(n){var P='#FF4FA0',C='#5BE3FF';
  var st='';for(var i=0;i<7;i++){var x=70+i*10,y=156+Math.sin(i/6*Math.PI)*10;st+='<path d="M'+(x-3)+' '+y+' L'+x+' '+(y+9)+' L'+(x+3)+' '+y+'Z" fill="#E7EEFF" stroke="#33405F" stroke-width="1.2" stroke-linejoin="round"/>'}
  return '<path d="M64 150 Q100 176 136 150" fill="none" stroke="#1C2438" stroke-width="9" stroke-linecap="round"/><path d="M64 150 Q100 176 136 150" fill="none" stroke="'+P+'" stroke-width="2" stroke-linecap="round"/>'+st
   +'<circle cx="38" cy="58" r="5" fill="none" stroke="'+C+'" stroke-width="2.4"/><circle cx="33" cy="70" r="4" fill="none" stroke="'+C+'" stroke-width="2.4"/><circle cx="162" cy="58" r="5" fill="none" stroke="'+C+'" stroke-width="2.4"/>'
   +'<g transform="rotate(-22 138 124)"><rect x="124" y="118" width="30" height="12" rx="3" fill="#FFE9F3" stroke="'+P+'" stroke-width="2"/><path d="M130 124h18" stroke="'+P+'" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/></g>'
   +'<path d="M52 84 l8 -5 M52 92 l10 -3" stroke="'+C+'" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>'; },
 /* Cáo Lượng Tử: pháp sư, ký tự phát sáng trên má, cổ áo choàng, quỹ đạo electron */
 fox_quantum:function(n){var V='#9B6BFF',Y='#FFD36B';
  return '<path d="M52 146 C70 164 130 164 148 146 L152 158 C130 178 70 178 48 158Z" fill="#3B2A78" stroke="#241852" stroke-width="2.4" stroke-linejoin="round"/><path d="M60 156 C80 168 120 168 140 156" fill="none" stroke="'+Y+'" stroke-width="2.2" stroke-linecap="round"/>'
   +'<path d="M128 166 L142 192 L124 190 L116 172Z" fill="#3B2A78" stroke="#241852" stroke-width="2.2" stroke-linejoin="round"/><circle cx="100" cy="171" r="5.4" fill="'+Y+'" stroke="#B8860B" stroke-width="1.6"/><circle cx="100" cy="171" r="2.2" fill="'+V+'"/>'
   +'<path d="M52 118 l8 -3 l4 8 M60 128 h10" fill="none" stroke="'+V+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M148 118 l-8 -3 l-4 8 M140 128 h-10" fill="none" stroke="'+V+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
   +'<ellipse cx="100" cy="98" rx="84" ry="22" fill="none" stroke="'+V+'" stroke-width="1.6" opacity=".4" transform="rotate(-24 100 98)" stroke-dasharray="4 5"/><circle cx="168" cy="72" r="5" fill="'+Y+'" stroke="#B8860B" stroke-width="1.4"/>'; },
 /* Sư Tử Hoa Sen: võ sư thiền, lông mày dài, cổ áo kimono, chuỗi hạt */
 lion_zen:function(n){var M='#8E2F3F';
  var beads='';for(var i=0;i<9;i++){var t=i/8,x=62+t*76,y=152+Math.sin(t*Math.PI)*16;beads+='<circle cx="'+x+'" cy="'+y+'" r="4.6" fill="#8B5A2B" stroke="#5A3A18" stroke-width="1.2"/><circle cx="'+(x-1.2)+'" cy="'+(y-1.4)+'" r="1.2" fill="#fff" opacity=".5"/>'}
  return '<path d="M58 158 L100 188 L142 158" fill="none" stroke="#C99A6A" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 158 L100 188 L142 158" fill="none" stroke="#FFF1DC" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 158 L100 188" fill="none" stroke="'+M+'" stroke-width="11" stroke-linecap="round"/>'
   +beads
   +(n==1?'':'<path d="M56 84 Q70 76 90 80" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M56 84 Q70 76 90 80" stroke="#D9C3A0" stroke-width="1.4" stroke-linecap="round" fill="none"/><path d="M144 84 Q130 76 110 80" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M144 84 Q130 76 110 80" stroke="#D9C3A0" stroke-width="1.4" stroke-linecap="round" fill="none"/>'); },
 /* Thần Long Hoàng Kim: hoàng đế, lông mày dữ, cổ giáp vàng, ngọc bích */
 dragon_gold:function(n){var Y='#FFC93C',D='#B8741A';
  return '<path d="M46 150 L62 166 L100 176 L138 166 L154 150 L140 148 L100 160 L60 148Z" fill="url(#gCrown)" stroke="'+D+'" stroke-width="2.2" stroke-linejoin="round"/>'
   +'<path d="M78 164 L100 182 L122 164" fill="none" stroke="'+D+'" stroke-width="2.4" stroke-linejoin="round"/><path d="M100 168 L108 178 L100 190 L92 178Z" fill="#3FC1B5" stroke="#1F7E76" stroke-width="2" stroke-linejoin="round"/><path d="M100 172 L104 178 L100 184" fill="none" stroke="#fff" stroke-width="1.4" opacity=".7"/>'
   +'<path d="M30 160 l14 -10 l14 10 l-14 4z M142 160 l14 -10 l14 10 l-14 4z" fill="'+Y+'" stroke="'+D+'" stroke-width="2" stroke-linejoin="round"/>'
   +kdBrows(n,'#7A4A0E',9); }
};

KD_PERSONA.hac_long=function(n){return KD_PERSONA.dragon_gold(n).replace(/#7A4A0E/g,'#FFD36B')};
KD_PERSONA.bach_long=KD_PERSONA.hac_long;
var kdMascotSeq=0;
/* ===== Thần linh mốc 99 ngày: 4 dạng của Hắc Long Thần (tạm đổi tông màu cho tới khi có avatar riêng) =====
   tam_long = nhập tay (xanh) | thu_ho = chỉ có cân (đỏ/tím) | long_vuong = chỉ có đồng hồ (vàng) | bach_long = 99 ngày liên tiếp đủ đồng hồ + cân (bạch kim) */
var KD_GOD_FORMS={
 tam_long:{name:'Tầm Long',realm:'Cõi Tầm Long Xanh',color:'#2F7BE8',filter:''},
 thu_ho:{name:'Thủ Hộ',realm:'Cõi Thủ Hộ Tím Đỏ',color:'#8A3FE0',filter:''},
 long_vuong:{name:'Long Vương',realm:'Cõi Long Vương Vàng',color:'#D98A0B',filter:''},
 bach_long:{name:'Bạch Kim Long Thần',realm:'Thế Giới Thần Linh Bạch Kim',color:'#F3E5AB',filter:'grayscale(.7) brightness(2.2) contrast(.8) saturate(.7)'}};
/* nhân vật thần linh mốc 99 ngày: là bạn đồng hành riêng. Hộ Vệ dùng nhân vật gói thành viên (t2 Tầm Long, t3 Thủ Hộ, t4 Long Vương); Vua dùng bản bạch kim của Hắc Long Thần */
function kdGodDraw(id,n,o){var T={tam_long:'t2',thu_ho:'t3',long_vuong:'t4'};if(T[id]&&window.KDTierArt)return KDTierArt.svg(T[id]);var s=drawHacLong(n,o);return id==='bach_long'?s.replace(/^<svg/,'<svg data-gf="bach_long"'):s}
function kdGodForm(){try{var d=JSON.parse(localStorage.getItem('kdrive_user_data')||'null');return d&&d.god_realm===1&&KD_GOD_FORMS[d.god_form]?d.god_form:(d&&d.god_realm===1?'bach_long':'')}catch(e){return ''}}
(function(){try{var c='';for(var k in KD_GOD_FORMS)if(KD_GOD_FORMS[k].filter)c+='svg[data-gf="'+k+'"]{filter:'+KD_GOD_FORMS[k].filter+'}';var st=document.createElement('style');st.textContent=c;(document.head||document.documentElement).appendChild(st)}catch(e){}})();
/* 6 hình mẫu nhân vật của người chơi, ảnh 3D (webp 320 px nhúng sẵn). Có ảnh thì dùng ảnh, không thì dùng hình vẽ. */
var KD_HERO3D={};
var KD_HERO_FILE={};
function kdHero3d(opts,level){try{var n=(opts&&opts.hero&&opts.hero.name)||kdHero().name;var k=KD_HERO_FILE[n];if(!k)return '';var f=((opts&&(opts.blink||opts.sleep))||level===1)?'blink':'open';return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 200 200" aria-hidden="true">'+kd3dImgs(k,f==='blink')+kdHeroAcc(opts)+'</svg>'}catch(e){return ''}}
/* đồ đang đeo (kính, băng đô, hào quang, sticker) vẽ cho Baby Boo; nhân vật người chơi là ảnh 3D nên phủ cùng lớp đó lên, căn nhẹ theo khuôn mặt */
var kdHeroSeq=0;
function kdHeroAcc(opts){try{var a=opts&&opts.acc;if(!a)return '';var u='_h'+(++kdHeroSeq);a=a.replace(/(\sid=")([^"]+)"/g,function(_,x,y){return x+y+u+'"'}).replace(/url\(#([^)]+)\)/g,function(_,y){return 'url(#'+y+u+')'});return '<g class="kd-acc" transform="translate(3 5)">'+a+'</g>'}catch(e){return ''}}
var kdUid3=0;
function kdLong3d(id,blink){return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 200 200" aria-hidden="true">'+kd3dImgs(id,blink)+'</svg>'}
function kdMascot(id,level,opts){if(id==='hero')id='pig';if((id==='hac_long'||id==='bach_long')&&!(opts&&opts.no3d)){var l3=kdLong3d(id,opts&&opts.blink);if(l3)return l3}if(id==='hero'&&!(opts&&opts.no3d)){var h3=kdHero3d(opts,level);if(h3){var ct0=kdCharTier('hero');if(ct0)h3=h3.replace(/<svg([^>]*)>/,function(_,a){return '<svg class="kd-ct kd-ct-'+ct0+'"'+a+'>'});return h3}}id=KD_MASCOT_ALIAS[id]||id;var m=KD_MASCOTS[id]||KD_MASCOTS.pig;kdBlinkNow=!!(opts&&opts.blink);var svg;try{if(KD_PERSONA[id]){opts=Object.assign({},opts);opts.acc=KD_PERSONA[id](level)+(opts.acc||'')}svg=m.draw(level,opts)}finally{kdBlinkNow=false}var u='_'+(++kdMascotSeq);
  var out=svg.replace(/(\sid=")([^"]+)"/g,function(_,a,b){return a+b+u+'"'}).replace(/url\(#([^)]+)\)/g,function(_,b){return 'url(#'+b+u+')'});
  var ct=kdCharTier(id);if(ct)out=out.replace(/<svg([^>]*)>/,function(_,a){return /\sclass="/.test(a)?'<svg'+a.replace(/\sclass="/,' class="kd-ct kd-ct-'+ct+' ')+'>':'<svg class="kd-ct kd-ct-'+ct+'"'+a+'>'});
  return out}
/* Viền theo chế độ bạn đang chơi (không chốt): A đủ hai máy đồng bộ = vàng, B/C một máy đồng bộ = bạc, D nhập tay = ngọc bích. Chỉ một vòng mỏng, áp cho mọi bạn đã mở */
function kdCharTier(id){try{var K=window.KDriveCore,d=window.KD&&KD.data;if(!K||!d||!K.dienTier||!K.modeKind)return '';var m=window.KD_MASCOTS&&KD_MASCOTS[id];if(m&&m.god)return '';if(id!=='hero'&&(d.owned_mascots||[]).indexOf(id)<0)return '';var t=K.dienTier({m:K.modeKind()||'D',v:K.trustToday()==='device'});return (t==='quant'||t==='gold'||t==='plat'||t==='basic')?t:''}catch(e){return ''}}
(function(){try{var c=document.createElement('style');c.textContent='svg.kd-ct{overflow:visible;border-radius:50%;box-shadow:inset 0 0 0 var(--rw,2px) var(--cr),inset 0 0 calc(var(--rw,2px)*3) rgba(255,255,255,.45),0 0 var(--rg,9px) var(--cg),0 0 calc(var(--rg,9px)*2) var(--cg2)}'+
'svg.kd-ct-quant{--ct:#c79bff;--cr:#c79bff;--cg:rgba(181,123,255,.85);--cg2:rgba(181,123,255,.35)}'+
'svg.kd-ct-gold{--ct:#ffd54a;--cr:#ffd54a;--cg:rgba(255,213,74,.85);--cg2:rgba(255,213,74,.35)}'+
'svg.kd-ct-plat{--ct:#e6ecf8;--cr:#e6ecf8;--cg:rgba(223,229,242,.9);--cg2:rgba(223,229,242,.4)}'+
'svg.kd-ct-basic{--ct:#86efbf;--cr:#86efbf;--cg:rgba(134,239,191,.85);--cg2:rgba(134,239,191,.35)}'+
'.comp-avatar svg.kd-ct,.stg-av svg.kd-ct,.kdc-av svg.kd-ct{--rw:4px;--rg:12px}'+
'.comp-avatar:has(svg.kd-ct){border-color:transparent!important;box-shadow:none!important}';document.head.appendChild(c)}catch(e){}})();

/* Chớp mắt cho mọi nhân vật 3D cỡ lớn đang hiện trên màn hình (phòng thử đồ ở Cửa hàng, Tủ đồ...). Trạm đã có bộ chớp riêng nên bỏ qua. */
(function(){
  if(window.__kdAutoBlink)return;window.__kdAutoBlink=1;
  try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return}catch(e){}
  function tick(){
    try{
      if(!document.hidden){
        var l=document.querySelectorAll('svg .kd-eyes');
        for(var i=0;i<l.length;i++){
          var e=l[i],sv=e.ownerSVGElement;if(!sv||e.getAttribute('opacity')==='1'||sv.closest('#comp-avatar'))continue;
          var r=sv.getBoundingClientRect();if(r.width<90||r.bottom<0||r.top>innerHeight)continue;
          window.kdBlinkEyes(sv,150);
          if(Math.random()<.2)(function(s){setTimeout(function(){window.kdBlinkEyes(s,140)},300)})(sv);
        }
      }
    }catch(x){}
    setTimeout(tick,2800+Math.random()*3200);
  }
  setTimeout(tick,2500);
})();

/* NGỦ / THỨC ĐỒNG BỘ: một nguồn duy nhất là KDClock.asleep() (đêm và chưa bấm đánh thức).
   - Mọi nhân vật 3D vẽ ra lúc đang ngủ đều nhắm mắt (kể cả Baby Boo), ở mọi trang: Trạm, Phòng sinh hoạt chung, Tủ đồ, Cửa hàng...
   - Nhân vật đã vẽ sẵn thì được đồng bộ lại khi có sự kiện kd-wake, khi quay lại trang, và mỗi 2 giây: ngủ = nhắm mắt, thức = mở mắt.
   - opts.awake=true để một chỗ nào đó cố ý luôn mở mắt. */
(function(){
  if(window.__kdSleepSync)return;window.__kdSleepSync=1;
  window.kdSleepingNow=function(){try{return !!(window.KDClock&&KDClock.asleep&&KDClock.asleep(new Date()))}catch(e){return false}};
  var o=window.kdMascot;
  if(typeof o==='function')window.kdMascot=function(id,level,opts){window.kdSlNow=!(opts&&opts.awake)&&kdSleepingNow();try{return o(id,level,opts)}finally{window.kdSlNow=false}};
  function sync(){
    try{
      var sl=kdSleepingNow(),l=document.querySelectorAll('svg .kd-eyes');
      for(var i=0;i<l.length;i++){var e=l[i];
        if(sl){if(e.getAttribute('opacity')!=='1'){e.setAttribute('opacity','1');e.setAttribute('data-sl','1')}}
        else if(e.getAttribute('data-sl')){e.setAttribute('opacity','0');e.removeAttribute('data-sl')}
      }
      if(document.body)document.body.classList.toggle('kd-asleep',sl);
    }catch(x){}
  }
  window.kdSleepSync=sync;
  window.addEventListener('kd-wake',function(){sync();setTimeout(sync,60);setTimeout(sync,400)});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)sync()});
  window.addEventListener('pageshow',sync);window.addEventListener('focus',sync);
  try{new MutationObserver(function(){if(window.__kdSlT)return;window.__kdSlT=setTimeout(function(){window.__kdSlT=0;sync()},80)}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
  setInterval(sync,2000);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync);else sync();
})();
