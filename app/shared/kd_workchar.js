/* K-DRIVE: ảnh nhân vật cho 8 nơi làm việc (thẻ chọn nơi làm và thẻ Nơi làm việc ở Trạm điều phối).
   Có ảnh minh họa thì dùng ảnh (cả 10 nơi), chưa có ảnh thì dùng cảnh vẽ bằng code. Không emoji màu.
   KDWorkChar.svg('office'|'realestate'|'livestream'|'factory'|'driver'|'tea'|'security'|'construction'|'homemaker') -> chuỗi <svg viewBox 300x150>, rỗng nếu không có.
   Cảnh bên TRONG nơi làm việc vẫn dùng KDWorkArt (kd_workart.js). */
(function () {
  'use strict';
  if (window.KDWorkChar) return;
  var WCBASE = (function () { try { var u = document.currentScript && document.currentScript.src; if (u && /shared\/[^\/]*$/.test(u)) return u.replace(/shared\/[^\/]*$/, 'assets/workchar/'); } catch (e) {} return 'assets/workchar/'; })();
  /* Ảnh minh họa công việc (webp 800 px, file ở assets/workchar, tải khi cần). Nơi nào có ảnh thì dùng ảnh, chưa có thì dùng hình vẽ. */
  var IMG = {
    uni: WCBASE + 'uni.webp',
    school: WCBASE + 'school.webp',
    construction: WCBASE + 'construction.webp',
    driver: WCBASE + 'driver.webp',
    factory: WCBASE + 'factory.webp',
    security: WCBASE + 'security.webp',
    realestate: WCBASE + 'realestate.webp',
    tea: WCBASE + 'tea.webp',
    livestream: WCBASE + 'livestream.webp',
    office: WCBASE + 'office.webp',
    homemaker: WCBASE + 'homemaker.webp',
    community: WCBASE + 'community.webp'
  };
  /* vị trí cắt dọc của ảnh trong thẻ ngang: việc nào nhân vật nằm thấp trong ảnh thì kéo xuống để không bị cắt mất */
  var POSY = { school: '78%', security: '55%', tea: '50%', office: '50%' };
  const SK='#F7CBA8',SKd='#E9B48F';
  function hair(x,y,c,st){ // y = head center
    if(st==='long') return `<path d="M${x-12} ${y+2}Q${x-13} ${y-14} ${x} ${y-13}Q${x+13} ${y-14} ${x+12} ${y+2}L${x+12} ${y+12}Q${x+9} ${y+9} ${x+8} ${y+2}Q${x} ${y-5} ${x-8} ${y+2}Q${x-9} ${y+9} ${x-12} ${y+12}Z" fill="${c}"/>`;
    if(st==='bun') return `<circle cx="${x}" cy="${y-14}" r="5" fill="${c}"/><path d="M${x-12} ${y+1}Q${x-12} ${y-13} ${x} ${y-13}Q${x+12} ${y-13} ${x+12} ${y+1}Q${x+6} ${y-5} ${x-1} ${y-4}Q${x-8} ${y-4} ${x-12} ${y+1}Z" fill="${c}"/>`;
    return `<path d="M${x-12} ${y+2}Q${x-13} ${y-13} ${x} ${y-13}Q${x+13} ${y-13} ${x+12} ${y+2}Q${x+7} ${y-6} ${x} ${y-5}Q${x-7} ${y-6} ${x-12} ${y+2}Z" fill="${c}"/>`;
  }
  function face(x,y,look){ look=look||0;
    return `<circle cx="${x-4+look}" cy="${y+1}" r="1.5" fill="#3a2a3a"/><circle cx="${x+4+look}" cy="${y+1}" r="1.5" fill="#3a2a3a"/><circle cx="${x-7+look}" cy="${y+5}" r="2.4" fill="#F4A3A0" opacity=".6"/><circle cx="${x+7+look}" cy="${y+5}" r="2.4" fill="#F4A3A0" opacity=".6"/><path d="M${x-2+look} ${y+5}q2 2 4 0" stroke="#7a4a4a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  }
  function head(x,y,hc,st,look){return `<rect x="${x-2}" y="${y+8}" width="4" height="5" fill="${SKd}"/><circle cx="${x}" cy="${y}" r="11.5" fill="${SK}"/>`+hair(x,y,hc,st)+face(x,y,look);}
  function stand(x,y,o){ // y=ground
    const sh=o.shirt,pn=o.pants,hc=o.hair||'#3b2a3a';
    let s=`<ellipse cx="${x+4}" cy="${y+1}" rx="17" ry="3.2" fill="#3a2250" opacity=".14"/>`;
    s+=`<rect x="${x-6}" y="${y-15}" width="5" height="15" rx="2" fill="${pn}"/><rect x="${x+1}" y="${y-15}" width="5" height="15" rx="2" fill="${pn}"/>`;
    s+=`<rect x="${x-6}" y="${y-2}" width="6" height="3" rx="1.5" fill="#3a2a3a"/><rect x="${x+1}" y="${y-2}" width="6" height="3" rx="1.5" fill="#3a2a3a"/>`;
    s+=`<rect x="${x-9}" y="${y-36}" width="18" height="24" rx="7" fill="${sh}"/>`;
    s+=o.body||'';
    s+=head(x,y-47,hc,o.hs,o.look);
    s+=o.top?'<g transform="translate(0 27)">'+o.top+'</g>':'';
    
    return s;
  }
  function arm(x1,y1,x2,y2,c){return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="5.5" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="3" fill="${SK}"/>`;}
  function bg(id,top,bot,glow,gc,ground,gh){
   return `<defs><linearGradient id="b${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient><radialGradient id="g${id}"><stop offset="0" stop-color="${gc}" stop-opacity=".85"/><stop offset="1" stop-color="${gc}" stop-opacity="0"/></radialGradient><linearGradient id="v${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#2a1646" stop-opacity="0"/><stop offset="1" stop-color="#2a1646" stop-opacity=".28"/></linearGradient></defs><rect width="300" height="150" fill="url(#b${id})"/><circle cx="${glow[0]}" cy="${glow[1]}" r="${glow[2]}" fill="url(#g${id})"/><rect y="${gh}" width="300" height="${150-gh}" fill="${ground}"/><rect y="${gh}" width="300" height="2" fill="#fff" opacity=".18"/>`;
  }
  const END=id=>`<rect width="300" height="150" fill="url(#v${id})"/>`;
  const sp=(x,y,r,o)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${o||.5}"/>`;
  const S={};
  // 1 Văn phòng: ngồi máy tính
  S.office=()=>{const gh=112;let s=bg('o','#FDDDC2','#F7C3B4',[236,44,80],'#FFE7B0','#C99A8C',gh);
   s+=sp(60,30,1.4)+sp(110,52,1)+sp(190,24,1.2);
   s+=`<rect x="196" y="48" width="64" height="40" rx="6" fill="#fff" opacity=".22"/><path d="M228 48v40M196 68h64" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>`;
   // desk
   s+=`<rect x="128" y="94" width="104" height="6" rx="3" fill="#8a5a4c"/><rect x="136" y="100" width="5" height="18" fill="#6e463c"/><rect x="219" y="100" width="5" height="18" fill="#6e463c"/>`;
   // laptop
   s+=`<rect x="170" y="74" width="34" height="21" rx="3" fill="#33406b"/><rect x="174" y="79" width="18" height="2.5" rx="1" fill="#8fd3ff"/><rect x="174" y="85" width="26" height="2.5" rx="1" fill="#74e0b0"/><rect x="164" y="95" width="46" height="2.5" rx="1" fill="#b9b4d6"/>`;
   // mug + plant
   s+=`<rect x="214" y="86" width="9" height="8" rx="2" fill="#fff"/><path d="M223 88q4 0 0 4" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M217 83q-2-3 0-5M221 83q-2-3 0-5" stroke="#fff" stroke-opacity=".6" fill="none" stroke-linecap="round"/>`;
   s+=`<ellipse cx="146" cy="119" rx="40" ry="3" fill="#3a2250" opacity=".14"/>`;
   // chair
   s+=`<rect x="100" y="76" width="6" height="30" rx="3" fill="#7a6aa8"/><rect x="100" y="104" width="30" height="5" rx="2.5" fill="#7a6aa8"/><rect x="113" y="109" width="3" height="9" fill="#5e5088"/>`;
   // person seated
   s+=`<rect x="108" y="99" width="34" height="7" rx="3.5" fill="#4c5a8a"/><rect x="138" y="99" width="7" height="19" rx="3" fill="#4c5a8a"/><rect x="136" y="115" width="10" height="4" rx="2" fill="#3a2a3a"/>`;
   s+=`<rect x="105" y="68" width="19" height="35" rx="8" fill="#fff"/><path d="M114 70l-3 12 3 4 3-4z" fill="#d9d4ee"/><path d="M114 80v20" stroke="#8a7fc0" stroke-width="1.6"/>`;
   s+=arm(118,80,160,92,'#fff');
   s+=head(114,52,'#3b2a3a','bun',3);
   s+=END('o');return s;};
  // 2 Bất động sản: cầm tài liệu, đi
  S.realestate=()=>{const gh=112;let s=bg('e','#FCE3CF','#F3C4C2',[70,46,84],'#FFE0A8','#C9A7A4',gh);
   s+=sp(150,28,1.3)+sp(240,44,1)+sp(210,22,1.4);
   s+=`<path d="M0 112q40-8 80 0t90 0t130 0v-2H0z" fill="#fff" opacity=".12"/>`;
   s+=stand(150,118,{shirt:'#fff',pants:'#3d4468',hs:'short',look:2,
    body:`<path d="M146 84l4 14 4-14z" fill="#e0527a"/><rect x="149" y="84" width="2" height="12" fill="#e0527a"/>`+arm(141,86,134,98,'#fff')+`<g><rect x="124" y="92" width="18" height="24" rx="2" fill="#f4b94a" transform="rotate(-8 133 104)"/><rect x="127" y="97" width="11" height="2" fill="#fff" opacity=".8" transform="rotate(-8 133 104)"/><rect x="127" y="102" width="9" height="2" fill="#fff" opacity=".6" transform="rotate(-8 133 104)"/></g>`+arm(159,86,166,100,'#fff')+`<rect x="162" y="98" width="9" height="16" rx="2" fill="#2f3556"/>`});
   s+=END('e');return s;};
  // 3 Livestream
  S.livestream=()=>{const gh=114;let s=bg('l','#3a2468','#7a3f93',[78,56,86],'#ff9ad0','#5a3478',gh);
   s+=sp(40,30,1.2,.7)+sp(120,22,1,.6)+sp(250,34,1.4,.7)+sp(212,16,1,.5);
   // ring light + tripod
   s+=`<g><circle cx="196" cy="68" r="20" fill="none" stroke="#fff6dd" stroke-width="5" opacity=".95"/><circle cx="196" cy="68" r="26" fill="#ffb3e0" opacity=".12"/><rect x="190" y="62" width="12" height="20" rx="3" fill="#1f1a33"/><circle cx="196" cy="67" r="2" fill="#6fe0ff"/><path d="M196 88v22M196 100l-12 18M196 100l12 18" stroke="#c9c2e6" stroke-width="2.2" stroke-linecap="round"/></g>`;
   s+=`<g transform="translate(222 40)"><rect width="52" height="14" rx="7" fill="#fff" opacity=".18"/><circle cx="9" cy="7" r="3" fill="#ff5d73"/><text x="16" y="10" font-size="8" font-weight="800" fill="#fff" font-family="Be Vietnam Pro,sans-serif">LIVE</text></g>`;
   s+=`<path d="M228 66q4-6 9 0q4-6 9 0q-4 9-9 12q-5-3-9-12z" fill="#ff7aa8" opacity=".85"/><path d="M252 88q3-4 6 0q3-4 6 0q-3 6-6 8q-3-2-6-8z" fill="#ffc15c" opacity=".8"/>`;
   s+=stand(116,118,{shirt:'#ff8fb8',pants:'#46325f',hs:'long',hair:'#2d1d3f',look:3,
    body:arm(107,86,100,98,'#ff8fb8')+`<rect x="95" y="94" width="14" height="22" rx="3" fill="#ffe27a"/><path d="M98 101h8M98 106h6" stroke="#b9852a" stroke-width="1.6" stroke-linecap="round"/>`+arm(125,84,142,74,'#ff8fb8')});
   s+=END('l');return s;};
  // 4 Khu chế xuất: mũ bảo hộ, áo phản quang, ôm thùng
  S.factory=()=>{const gh=112;let s=bg('f','#FBE0C6','#EFC3B0',[230,46,84],'#FFDDA4','#B99C94',gh);
   s+=sp(60,34,1.3)+sp(120,20,1)+sp(180,40,1.2);
   s+=`<rect x="196" y="98" width="30" height="20" rx="2" fill="#d9a05c"/><rect x="196" y="105" width="30" height="3" fill="#b57e3c"/><rect x="208" y="82" width="26" height="18" rx="2" fill="#e6bd74"/><rect x="208" y="88" width="26" height="3" fill="#c39a50"/>`;
   s+=stand(130,118,{shirt:'#2f6fa8',pants:'#3a4a63',hs:'short',look:3,
    body:`<rect x="-0" y="0" width="0" height="0"/><path d="M121 86h18v6h-18zM121 100h18v5h-18z" fill="#ffd23c"/><rect x="127" y="84" width="3" height="22" fill="#ffd23c" opacity=".0"/>`+`<rect x="144" y="92" width="26" height="20" rx="2" fill="#e6bd74"/><rect x="144" y="99" width="26" height="3" fill="#c39a50"/>`+arm(139,88,148,100,'#2f6fa8')+arm(121,88,140,102,'#2f6fa8'),
    top:`<path d="M118 41Q118 28 130 28Q142 28 142 41z" fill="#ffd23c"/><rect x="116" y="40" width="28" height="4" rx="2" fill="#f0b400"/><rect x="127" y="27" width="6" height="6" rx="2" fill="#f0b400"/>`});
   s+=END('f');return s;};
  // 5 Vận chuyển hàng: giao hàng, túi lớn, hộp
  S.driver=()=>{const gh=112;let s=bg('d','#FCE1C8','#F2C1AE',[64,44,84],'#FFE0A6','#BFA0A0',gh);
   s+=sp(140,24,1.4)+sp(230,36,1.1)+sp(190,16,1);
   s+=`<path d="M0 112h300" stroke="#fff" stroke-opacity=".25" stroke-width="1.5" stroke-dasharray="10 9" transform="translate(0 20)"/>`;
   s+=stand(146,118,{shirt:'#19a86a',pants:'#3b4560',hs:'short',look:3,
    body:`<rect x="130" y="76" width="26" height="30" rx="5" fill="#17c279" transform="rotate(8 143 91)"/><path d="M138 82h16" stroke="#fff" stroke-width="2" opacity=".7" transform="rotate(8 143 91)"/>`+`<path d="M139 80L152 104" stroke="#0f8a50" stroke-width="3" opacity=".5"/>`+arm(154,88,170,98,'#19a86a')+`<rect x="164" y="92" width="22" height="18" rx="2" fill="#e6bd74"/><rect x="164" y="98" width="22" height="3" fill="#c39a50"/>`+arm(138,88,146,100,'#19a86a'),
    top:`<path d="M134 41Q134 31 146 31Q158 31 158 41z" fill="#19a86a"/><rect x="156" y="39" width="8" height="3" rx="1.5" fill="#128a55"/>`});
   s+=END('d');return s;};
  // 6 Trà sữa
  S.tea=()=>{const gh=112;let s=bg('t','#FFE3EA','#F6CBE0',[236,44,80],'#FFF0B8','#C9A8C0',gh);
   s+=sp(50,30,1.3,.7)+sp(120,18,1,.6)+sp(180,40,1.2,.6);
   // quầy
   s+=`<rect x="150" y="92" width="110" height="26" rx="4" fill="#b47fa8"/><rect x="146" y="88" width="118" height="7" rx="3.5" fill="#e9c3dc"/>`;
   // ly trà sữa trên quầy
   const cup=(x,c)=>`<path d="M${x} 62h14l-2 26h-10z" fill="#fff" opacity=".85"/><path d="M${x+1} 72h12l-1 16h-10z" fill="${c}"/><rect x="${x-1}" y="59" width="16" height="4" rx="2" fill="#fff"/><path d="M${x+8} 59l3-12" stroke="#ff7aa8" stroke-width="2" stroke-linecap="round"/><circle cx="${x+4}" cy="84" r="1.4" fill="#4a2f3a"/><circle cx="${x+8}" cy="85" r="1.4" fill="#4a2f3a"/><circle cx="${x+11}" cy="83" r="1.4" fill="#4a2f3a"/>`;
   s+=cup(170,'#e8b98a')+cup(194,'#f4a9c8')+cup(218,'#b9e0a8');
   s+=stand(110,118,{shirt:'#ffb6d0',pants:'#6a4a82',hs:'bun',hair:'#3b2a3a',look:3,
    body:`<path d="M101 86h18v28h-18z" fill="#fff" opacity=".9" transform="translate(0 -2)"/><path d="M104 86h12" stroke="#ffb6d0" stroke-width="2"/>`+arm(119,88,138,92,'#ffb6d0')+arm(101,88,98,100,'#ffb6d0')});
   s+=END('t');return s;};
  // 7 Bảo vệ
  S.security=()=>{const gh=112;let s=bg('g','#E6DCEF','#E8C3C8',[70,46,84],'#FFE4B0','#A892A6',gh);
   s+=sp(150,28,1.3)+sp(230,42,1)+sp(200,18,1.2);
   s+=`<rect x="200" y="62" width="4" height="56" fill="#fff" opacity=".4"/><rect x="164" y="62" width="40" height="5" rx="2.5" fill="#fff" opacity=".6"/><rect x="164" y="62" width="10" height="5" fill="#e0527a" opacity=".85"/><rect x="184" y="62" width="10" height="5" fill="#e0527a" opacity=".85"/>`;
   s+=stand(124,118,{shirt:'#46547f',pants:'#2f3858',hs:'short',look:3,
    body:`<rect x="115" y="84" width="18" height="4" fill="#2f3858" opacity=".35"/><circle cx="129" cy="92" r="2.2" fill="#ffd23c"/><rect x="113" y="100" width="22" height="3.5" rx="1.7" fill="#2f3858"/>`+arm(133,88,146,92,'#46547f')+`<rect x="144" y="82" width="6" height="14" rx="2" fill="#2a2e45"/><rect x="145" y="78" width="2" height="5" fill="#2a2e45"/>`+arm(115,88,110,100,'#46547f'),
    top:`<path d="M112 41Q112 31 124 31Q136 31 136 41z" fill="#2f3858"/><rect x="110" y="39" width="30" height="4" rx="2" fill="#232a45"/><circle cx="124" cy="35" r="2" fill="#ffd23c"/>`});
   s+=END('g');return s;};
  // 8 Công trường
  S.construction=()=>{const gh=112;let s=bg('c','#FCE0C4','#F0BFA9',[232,44,84],'#FFD79A','#BDA08F',gh);
   s+=sp(60,30,1.3)+sp(120,16,1)+sp(190,36,1.2);
   s+=`<path d="M190 118l16-34 16 34z" fill="#ff9a3c"/><path d="M198 100h16l3 6h-22z" fill="#fff" opacity=".85"/><rect x="226" y="108" width="34" height="10" rx="3" fill="#d9a05c"/><rect x="228" y="100" width="5" height="9" fill="#a87a3a"/>`;
   s+=stand(130,118,{shirt:'#ff9a3c',pants:'#4a5470',hs:'short',look:3,
    body:`<path d="M121 86h18v5h-18zM121 98h18v4h-18z" fill="#fff" opacity=".85"/>`+arm(139,88,152,84,'#ff9a3c')+`<g transform="translate(150 70)"><rect width="22" height="16" rx="2" fill="#6fa8ff"/><path d="M4 5h14M4 9h10M4 13h12" stroke="#fff" stroke-width="1.2" opacity=".8"/></g>`+arm(121,88,116,100,'#ff9a3c'),
    top:`<path d="M118 41Q118 28 130 28Q142 28 142 41z" fill="#ffd23c"/><rect x="116" y="40" width="28" height="4" rx="2" fill="#f0b400"/><rect x="127" y="27" width="6" height="6" rx="2" fill="#f0b400"/>`});
   s+=END('c');return s;};
  // 9 Nội trợ
  S.homemaker=()=>{const gh=112;let s=bg('h','#FFE6C8','#F6C9B4',[236,44,80],'#FFE7B0','#C9A08C',gh);
   s+=sp(50,28,1.3,.6)+sp(120,16,1,.6)+sp(190,38,1.2,.6);
   s+=`<rect x="186" y="44" width="62" height="42" rx="6" fill="#fff" opacity=".22"/><path d="M217 44v42M186 65h62" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>`;
   s+=`<rect x="170" y="92" width="100" height="26" rx="4" fill="#b98a5a"/><rect x="166" y="88" width="108" height="7" rx="3.5" fill="#f1dcb8"/>`;
   s+=`<rect x="186" y="72" width="40" height="18" rx="5" fill="#c8ccd6"/><rect x="182" y="76" width="48" height="5" rx="2.5" fill="#9aa0ae"/><path d="M196 68q-4-8 0-14M208 68q-4-8 0-14M220 68q-4-8 0-14" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
   s+=`<path d="M240 90q8-20 14-4-3 12-14 4z" fill="#ff9a3c"/><circle cx="250" cy="86" r="6" fill="#e24b4a"/>`;
   s+=`<ellipse cx="96" cy="119" rx="34" ry="3" fill="#3a2250" opacity=".14"/><rect x="40" y="96" width="28" height="22" rx="7" fill="#2f7fd0"/><rect x="45" y="104" width="18" height="9" rx="3" fill="#ffd23c"/>`;
   s+=stand(120,118,{shirt:'#ff9ab0',pants:'#4a5470',hs:'bun',look:3,
    body:`<rect x="111" y="86" width="18" height="22" rx="5" fill="#fff" opacity=".9"/><path d="M114 86l6 6 6-6" stroke="#ff9ab0" stroke-width="2" fill="none"/>`+arm(129,88,150,96,'#ff9ab0')+`<g transform="translate(146 86)"><rect width="18" height="12" rx="3" fill="#e0b84a"/><path d="M2 0q7-10 14 0" stroke="#a97a2a" stroke-width="2" fill="none"/></g>`});
   s+=END('h');return s;};
  // 10 Cộng đồng
  S.community=()=>{const gh=112;let s=bg('m','#FCE3CF','#F2C2B4',[236,44,80],'#FFE0A8','#C9A59C',gh);
   s+=sp(60,28,1.3,.6)+sp(130,16,1,.6)+sp(240,34,1.2,.6);
   s+=`<rect x="176" y="40" width="78" height="62" rx="5" fill="#8a6a44"/><rect x="181" y="45" width="68" height="52" rx="3" fill="#f2e8d0"/><rect x="186" y="52" width="24" height="16" fill="#fff"/><rect x="214" y="50" width="30" height="18" fill="#ffe9a8"/><rect x="188" y="74" width="20" height="14" fill="#cfe8ff"/><rect x="214" y="74" width="30" height="14" fill="#fff"/><rect x="182" y="102" width="6" height="16" fill="#6a4a2e"/><rect x="242" y="102" width="6" height="16" fill="#6a4a2e"/>`;
   s+=`<ellipse cx="100" cy="119" rx="40" ry="3" fill="#3a2250" opacity=".14"/>`;
   s+=stand(118,118,{shirt:'#2f7fd0',pants:'#3d4468',hs:'short',look:3,
    body:`<rect x="109" y="84" width="18" height="6" fill="#e0301e"/><path d="M115 86l3 3 6-6" stroke="#fff" stroke-width="1.6" fill="none"/>`+arm(127,88,150,92,'#2f7fd0')+`<g transform="translate(146 82)"><rect width="16" height="20" rx="2" fill="#fff"/><path d="M3 5h10M3 10h10M3 15h7" stroke="#b7a98a" stroke-width="1.6"/></g>`,
    top:`<path d="M106 41Q106 29 118 29Q130 29 130 41z" fill="#e0301e"/><rect x="104" y="39" width="28" height="4" rx="2" fill="#b32314"/>`});
   s+=END('m');return s;};
  
  function img(id, mode) {
    var im = '<img src="' + IMG[id] + '" alt="" draggable="false" decoding="async" style="display:block;width:100%;height:100%;object-fit:cover;object-position:50% ' + (mode === 'card' ? (POSY[id] || '38%') : '50%') + '">';
    return mode === 'card' ? '<span style="display:block;position:relative;width:100%;height:100%">' + im + '<span style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(16,10,36,0) 30%,rgba(16,10,36,.86) 100%)"></span></span>' : im;
  }
  window.KDWorkChar = { has: function (id) { return !!(IMG[id] || S[id]); }, svg: function (id, mode) {
    if (IMG[id]) return img(id, mode);
    if (!S[id]) return '';
    /* mode 'card': nhân vật nằm sát phía trên khung, để chữ ở nửa dưới thẻ Nơi làm việc không che. Phần dưới cảnh tô nền tối. */
    if (mode === 'card') return '<svg viewBox="0 50 300 150" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' + S[id]() + '<rect y="149" width="300" height="80" fill="#4a3560"/></svg>';
    return '<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + S[id]() + '</svg>';
  } };
})();
