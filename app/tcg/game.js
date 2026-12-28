{
const $=i=>document.getElementById(i),q=(s,e=document)=>e.querySelector(s);
const F='fill="#fff"',K='fill="#231322"',L='fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
// Hình hiệu tạm cho từng lá. Có tranh thật thì thay ở đây.
const ART={
yeu:`<path ${F} d="M24 41C8 30 5 22 7 15c3-8 13-8 17 0 4-8 14-8 17 0 2 7-1 15-17 26z"/><path stroke="#231322" stroke-width="3" d="M8 38 38 10m0 0h-8m8 0v8"/>`,
neon:`<circle ${F} cx="24" cy="24" r="19"/><circle ${K} cx="24" cy="24" r="14"/><circle fill="var(--c)" cx="24" cy="24" r="6"/><circle ${F} cx="24" cy="24" r="2"/><path fill="none" stroke="#fff" stroke-width="1.5" d="M15 20a10 10 0 0 1 9-6M33 28a10 10 0 0 1-9 6"/>`,
sang:`<ellipse ${L} cx="24" cy="9" rx="9" ry="3.5"/><path ${F} d="M22 18C12 12 5 16 3 24c5-1 6 1 5 5 5-1 7 1 6 5 5 0 8-3 8-7zM26 18c10-6 17-2 19 6-5-1-6 1-5 5-5-1-7 1-6 5-5 0-8-3-8-7zM22 18h4v24l-2 3-2-3z"/>`,
toi:`<circle ${F} cx="24" cy="24" r="17"/><circle ${K} cx="27" cy="22" r="15"/><path ${F} d="M24 1l2 5h-4zM24 47l2-5h-4zM1 24l5-2v4zM47 24l-5-2v4z"/>`,
phi:`<circle ${F} cx="24" cy="22" r="15"/><path ${K} d="M13 21c0-7 5-10 11-10s11 3 11 10-5 9-11 9-11-2-11-9z"/><path ${F} d="M18 18c2-3 5-4 8-3l-6 7z" opacity=".7"/><ellipse ${L} stroke-width="3" cx="24" cy="29" rx="22" ry="7" transform="rotate(-14 24 29)"/>`,
batuoc:`<path ${F} d="M24 17l-3-6-1 6C13 10 7 11 1 17c5 1 7 4 7 9 4-2 8-1 9 4 3-2 6 0 7 7 1-7 4-9 7-7 1-5 5-6 9-4 0-5 2-8 7-9-6-6-12-7-19 0l-1-6z"/><circle fill="var(--c)" cx="21" cy="21" r="1.6"/><circle fill="var(--c)" cx="27" cy="21" r="1.6"/>`,
boo:`<path ${F} d="M7 8l10 4h14l10-4-2 13c3 14-6 20-15 20S6 35 9 21z"/><ellipse fill="var(--c)" cx="24" cy="29" rx="8" ry="6"/><circle ${F} cx="21" cy="29" r="2"/><circle ${F} cx="27" cy="29" r="2"/><path stroke="#231322" stroke-width="3" stroke-linecap="round" d="M14 19l5 2m15-2-5 2"/>`,
aether:`<path ${F} d="M28 2 9 27h12l-3 19 21-27H26z"/>`,
chrono:`<path ${F} d="M10 4h28v5c0 8-6 11-10 15 4 4 10 7 10 15v5H10v-5c0-8 6-11 10-15-4-4-10-7-10-15z"/><path fill="var(--c)" d="M15 11h18c-1 5-6 7-9 10-3-3-8-5-9-10zM24 29c4 3 8 5 9 10H15c1-5 5-7 9-10z"/>`,
kairos:`<path ${F} d="M24 2l6 16 16 6-16 6-6 16-6-16-16-6 16-6z"/><circle ${K} cx="24" cy="24" r="5"/>`,
mecha:`<path ${F} d="M6 5l11 8h14l11-8v24l-8 12H14L6 29z"/><path ${K} d="M12 20h9v6h-6zM36 20h-9v6h6zM19 32h10v3H19z"/>`,
lumina:`<circle ${F} cx="24" cy="24" r="8"/><path ${L} d="M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5"/>`,
kuro:`<path ${F} fill-rule="evenodd" d="M24 20C12 0-4 16 9 24 1 38 16 42 21 31v14h6V31c5 11 20 7 12-7 13-8-3-24-15-4zM15 14a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm18 0a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>`,
cao:`<path ${F} d="M4 4l13 9h14l13-9-3 21-17 20L7 25z"/><path fill="var(--c)" d="M8 26l12 2 4 14zM40 26l-12 2-4 14z"/><path ${K} d="M13 20l7 3-5 1zM35 20l-7 3 5 1zM22 39h4l-2 4z"/>`,
tam:`<circle ${L} cx="24" cy="24" r="19"/><path ${F} d="M35 13l-7 15-15 7 7-15z"/><circle ${K} cx="24" cy="24" r="3"/>`,
sutu:`<path ${F} d="M24 5c7 8 7 18 0 27-7-9-7-19 0-27zM8 13c10 2 14 9 15 21C12 32 7 24 8 13zM40 13c-10 2-14 9-15 21 11-2 16-10 15-21zM2 26c9-1 16 3 21 12C13 41 5 36 2 26zM46 26c-9-1-16 3-21 12 10 3 18-2 21-12z"/><path ${L} stroke-width="3" d="M12 44h24"/>`,
vuong:`<path ${F} d="M3 34C4 14 20 4 34 10c7 3 9 11 4 15-4 3-9 0-8-5-8 0-10 9-3 14 6 4 13 2 18-2-3 8-10 12-20 12S5 41 3 34z"/>`,
ho:`<path ${F} d="M24 3l18 6v14c0 12-9 19-18 22C15 42 6 35 6 23V9z"/><path fill="var(--c)" d="M24 9l12 4v10c0 8-6 13-12 16z"/>`,
hac:`<path ${F} d="M2 24C10 10 38 10 46 24 38 38 10 38 2 24z"/><ellipse ${K} cx="24" cy="24" rx="5" ry="12"/><path ${F} d="M6 11l9 3-7 4zM42 11l-9 3 7 4z"/>`,
hk:`<path ${F} d="M12 3l6 9h12l6-9 1 14 7 4-6 6-3 13-11 6-11-6-3-13-6-6 7-4z"/><path ${K} d="M14 22l7 4-6 1zM34 22l-7 4 6 1z"/><path fill="var(--c)" d="M20 34h2v3h-2zM26 34h2v3h-2z"/>`,
bach:`<path ${F} d="M13 6h22l10 13-21 25L3 19z"/><path fill="var(--c)" opacity=".55" d="M13 6l4 13H3zM35 6l-4 13h14zM17 19h14l-7 25z"/>`};
// Lá đã có tranh: file art/<id>.jpg. Thêm lá mới thì bỏ file vào đó và ghi id vào đây.
const PIC=new Set(['hac','tam','ho','cao','mecha','chrono','lumina','kairos','boo','yeu','neon','batuoc','sang','toi','phi','sutu','kuro','aether','vuong','hk','bach']);
const art=i=>PIC.has(i)?`<img class="pic" src="art/${i}.jpg" alt="" draggable="false">`:`<svg class="a" viewBox="0 0 48 48" aria-hidden="true">${ART[i]}</svg>`;
// ===== Nội tại theo phe: +5 khi phe đang thức. Chốt lúc bắt đầu trận, đấu với máy thì chỉ người chơi được =====
// Dữ liệu từ app K-DRIVE. App quyết thế nào là đủ, game chỉ nghe. Chỉ giữ trong bộ nhớ, không lưu, không gửi đi đâu.
// {type:'kdrive', day:'2026-12-28', steps:true, sleep:true, voNga:false, music:true}
const TRIAL=false; // bản thử trên web. Gói đưa vào app để false: thiếu dữ liệu thì phe ngủ, không bật tay được
let KD=null,KT={};const kdDay=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`};
const kdSet=m=>{if(!m||typeof m!=='object')return;KD={day:String(m.day||''),steps:m.steps===true,sleep:m.sleep===true,voNga:m.voNga===true,music:m.music===true};if($('home').classList.contains('on'))natBar()};
addEventListener('message',e=>{if(e.data?.type==='kdrive'&&(e.source===window||window.parent!==window&&e.source===window.parent))kdSet(e.data)});window.kdrive=kdSet;
const SAO=['Ma Kết','Bảo Bình','Song Ngư','Bạch Dương','Kim Ngưu','Song Tử','Cự Giải','Sư Tử','Xử Nữ','Thiên Bình','Bọ Cạp','Nhân Mã'],SAOD=[20,19,21,20,21,21,23,23,23,23,22,22],SAOL=['cao','aether','phi'];
const saoNow=d=>{const m=d.getMonth();return(m+(d.getDate()>=SAOD[m]?1:0))%12};
// Ngày âm lịch Việt Nam: tìm ngày có trăng non gần nhất theo giờ GMT+7 (thuật toán thiên văn quen dùng cho âm lịch)
const tNon=k=>{const T=k/1236.85,r=Math.PI/180,T2=T*T,T3=T2*T,s=x=>Math.sin(x*r),M=359.2242+29.10535608*k-.0000333*T2-.00000347*T3,N=306.0253+385.81691806*k+.0107306*T2+.00001236*T3,F=21.2964+390.67050646*k-.0016528*T2-.00000239*T3;
 const j=2415020.75933+29.53058868*k+.0001178*T2-.000000155*T3+.00033*s(166.56+132.87*T-.009173*T2),c=(.1734-.000393*T)*s(M)+.0021*s(2*M)-.4068*s(N)+.0161*s(2*N)-.0004*s(3*N)+.0104*s(2*F)-.0051*s(M+N)-.0074*s(M-N)+.0004*s(2*F+M)-.0004*s(2*F-M)-.0006*s(2*F+N)+.0010*s(2*F-N)+.0005*s(2*N+M);
 return Math.floor(j+c-(-.000278+.000265*T+.000262*T2)+.5+7/24)};
const ngayAm=d=>{const n=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)+2440588;let k=Math.floor((n-2415021)/29.530588853)+1;while(tNon(k)>n)k--;return n-tNon(k)+1};
const natNow=(d=new Date())=>{const h=d.getHours(),am=ngayAm(d),z=saoNow(d),ok=KD&&KD.day===kdDay(),kd=(k,n,t)=>KD||!TRIAL?[!!(ok&&KD[n]),t]:[!!KT[k],t+' (chạm để thử)'];
 const L={co:kd('co','steps','Đủ bước chân hôm nay'),nhip:kd('nhip','music','App đang phát nhạc'),ho:kd('ho','sleep','Ngủ đủ giấc đêm qua'),tinh:[1,`Mỗi tháng một lá, nay là ${SAO[z]}`,[SAOL[z%3]]],long:[h>=7&&h<9||h>=19&&h<21,'7–9 giờ sáng, 19–21 giờ tối'],dong:[am>=14&&am<=16||am<=2||ngayAm(new Date(d.getFullYear(),d.getMonth(),d.getDate()+1))===1,`Quanh rằm và mùng 1, nay ${am<=10?'mùng ':''}${am}`],than:kd('than','voNga','Đạt Vô Ngã hôm nay')};
 const on=Object.keys(L).filter(k=>L[k][0]);return{L,on,ids:on.flatMap(k=>L[k][2]||PHE[k][1])}};
const inP=()=>$('play').classList.contains('on')&&!!G,mine0=u=>G.S[0].u.includes(u)||G.S[0].reserve.includes(u),natOf=u=>FLAGS.faction_trait_enabled&&(inP()?mine0(u)&&Engine.nat(G,u.id)>0:NTC.includes(u.id));let NTC=[];const natUp=()=>{NTC=natNow().ids};
const natBar=()=>{const n=natNow();NTC=n.ids;$('hNt').innerHTML=`<i>+${TRY.nat}</i><span>Đang thức: ${n.on.map(k=>k==='tinh'?C[n.L.tinh[2][0]].short:PHE[k][0]).join(', ')}</span>`;fit($('hNt').lastChild)};
// Tinh Không: lá đang thức đứng đầu, hai lá kia mờ và ghi ngày tới lượt
const saoTen=()=>[0,1,2].map(i=>{const z=saoNow(new Date())+i,m=(z+11)%12,t=C[SAOL[z%3]].short;return i?`<s>${t} từ ${SAOD[m]}/${m+1}</s>`:`<b>${t} +${TRY.nat}</b>`}).join('');
const natBox=()=>{const n=natNow();open(`<h2>Nội tại theo phe</h2><p class="one" style="white-space:nowrap">Phe đang thức: mọi đòn của bạn +${TRY.nat}</p><div class="ntl">${Object.keys(PHE).map(k=>`<div data-k="${k}" class="${n.on.includes(k)?'on':''}"><b>${PHE[k][0]}</b><i>${n.on.includes(k)?'+'+TRY.nat:'Ngủ'}</i><span class="one">${n.L[k][1]}</span><small class="one">${k==='tinh'?saoTen():PHE[k][1].map(i=>C[i].short).join(', ')}</small></div>`).join('')}</div>`+row(['x','Đóng','go']),1);$('box').querySelectorAll('.one').forEach(fit);$('x').onclick=close;
 // Chưa nối app: cho bật tắt thử 4 phe cần dữ liệu K-DRIVE. Nối app rồi thì tự mất
 if(!KD&&TRIAL)$('box').querySelectorAll('[data-k=co],[data-k=nhip],[data-k=ho],[data-k=than]').forEach(x=>x.onclick=()=>{const y=$('box').scrollTop,k=x.dataset.k;KT[k]=!KT[k];natBar();natBox();$('box').scrollTop=y})};
const card=(u,o={})=>{const c=C[u.id],p=u.hp/c.hp*100,st=[];
 if(o.st&&u.hp>0){if(u.mk)st.push('<span class="tag mk">Dính dấu</span>');if(u.nosw)st.push(`<span class="tag">${ICO.chain}Khóa đổi</span>`);if(u.noc2)st.push(`<span class="tag">${ICO.lock}Khóa Chiêu 2</span>`)}
 if(o.tag&&!o.chain&&u.hp>0)st.unshift(`<span class="tag ${o.tag[1]}">${o.tag[0]}</span>`);
 return`<button class="card ${c.tier==='Boss'?'boss':''} ${c.tk?'tk':''} ${natOf(u)&&u.hp>0?'nt':''} ${o.chain&&u.hp>0?'lk':''} ${o.cls||''} ${u.hp<=0?'dead':''}" data-e="${c.el}" ${o.at||''} aria-label="${c.name}, HP ${u.hp}"><span class="in"><span class="top"><span>${u.hp}</span><small>${EL[c.el]}</small></span>${art(u.id)}${natOf(u)&&u.hp>0?`<span class="nta">+${TRY.nat}</span>`:''}<span class="bot"><span class="sh ${u.r<c.res?'cr':''}">${ICO.sh(u.r<c.res)}<b>${u.r}</b></span>${o.warn?`<span class="wr"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 1 24 22H0z"/><path stroke="#a32312" stroke-width="3" d="M12 8v7m0 2.5v2.5"/></svg>${o.warn}</span>`:''}<span class="nm${c.short.length>10?' lo':''}">${c.short}</span><span class="hp ${p<40?'low':''}" style="display:block"><i style="width:${p}%"></i></span></span></span>${st.length?`<span class="st">${st.join('')}</span>`:''}${o.main&&u.hp>0?'<span class="mc">Lá chủ</span>':''}</button>`};
const pool=()=>CARDS.filter(c=>D.all||PIC.has(c.id)).sort((a,b)=>PIC.has(b.id)-PIC.has(a.id));
const rnd5=()=>{let t;do t=Engine.randomTeam(5);while(!D.all&&t.some(i=>!PIC.has(i)));return t};
const ICO={sh:c=>`<svg viewBox="0 0 32 36" aria-hidden="true"><path d="M16 1.5 30 6v12c0 8-6 13.5-14 16.5C8 31.5 2 26 2 18V6z" fill="${c?'#a32312':'#2a5b52'}" stroke="#fff" stroke-width="2.5"/>${c?'<path d="M19 2l-5 8 6 3-4 6M13 34l4-6-5-3" fill="none" stroke="#2a0806" stroke-width="2.5" stroke-linejoin="round"/>':''}</svg>`,
chain:'<svg viewBox="0 0 48 24" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="4"><rect x="2" y="5" width="17" height="14" rx="7"/><rect x="29" y="5" width="17" height="14" rx="7"/></g><path d="M13 12h22" stroke="#231322" stroke-width="9" stroke-linecap="round"/><path d="M13 12h22" stroke="#ff8468" stroke-width="5" stroke-linecap="round"/></svg>',
lock:'<svg viewBox="0 0 32 36" aria-hidden="true"><path d="M9 16v-5a7 7 0 0 1 14 0v5" fill="none" stroke="currentColor" stroke-width="4"/><rect x="4" y="15" width="24" height="18" rx="4" fill="currentColor"/><path d="M16 21v6" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>'};
const fresh=id=>Engine.unit(id);
// Lá úp của máy: không ghi tên hay số vào trang, chỉ mặt lưng
const down=(at,lk)=>`<button class="card fd ${lk?'lk':''}" ${at} aria-label="Lá úp của máy"><span class="in"><svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="#f7efe2" stroke-width="2.5" stroke-linejoin="round"><path d="M24 3 42 14v20L24 45 6 34V14z"/><path stroke-opacity=".45" d="M24 9 37 17v14l-13 8-13-8V17z"/><path stroke-width="4" d="M19 15v18M31 15 20 25l11 8"/></g></svg></span>${lk?`<span class="st"><span class="tag">${ICO.chain}Bị khóa</span></span>`:''}</button>`;

// Lưu trên máy người chơi
const KEY='kdtcg1',NEW=()=>({k:3,pg:null,xs:null,last:[],st:null,all:true,ok:{},prac:null,bd:{},bk:{},jp:{},dp:{},reg:null,fly:null,lost:null,team:[],lv:1,mute:false,hist:[],game:null,du:null,jo:null,hd:null,tui:null,tuiL:null}),D=NEW();
try{Object.assign(D,JSON.parse((localStorage.getItem(KEY)||'{}').replace(/"act":/g,'"active":').replace(/"res":\[/g,'"reserve":[')))}catch(e){}
const CV=()=>G&&meta?.jo?meta.jo===1:!!D.cv;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};


// Chỗ rẽ lưu từ bản cũ có thể là thế không thắng nổi: bỏ
if(D.lost&&D.lost.v!==3){D.lost=null;if(D.prac?.meta.tp==='lost')D.prac=null}
delete D.std;D.all=true;D.pg=D.pg||{wins:0,merge:0};D.pg.wins=Math.max(D.pg.wins,D.hist.filter(h=>h.w&&(h.k||3)===3).length);
// Bản cũ chưa có huy hiệu: ai đã được AI xác nhận thì nhận luôn, ai đã phá từ 3 đội khắc chế thì có dấu sao
if(D.bv!==1){D.bv=1;const J=D.jo;if(J?.reg&&!D.reg)D.reg={...J.reg,s:J.style};
 if(J?.st==='done'&&J.style){const k=J.style[0],o=x=>x.filter(i=>J.team.includes(i)).length>=4;D.bd[k]={at:J.done||Date.now(),team:J.team.slice(),kc:(D.du?.n||0)>=3?1:0};D.fly=k;const H=D.hist.filter(h=>h.a?.length===5&&o(h.a));if(H.length&&!D.bk[k]){const B=D.bk[k]={n:0,w:0,T:{},L:{},E:{},r:[]};H.forEach(h=>{const x=B.T[h.a.join()]=B.T[h.a.join()]||[0,0];B.n++;x[0]++;if(h.w){B.w++;x[1]++}B.r.unshift([h.w?1:0,h.p,h.t])});B.r.length=Math.min(5,B.r.length)}
  if(D.du){if(D.du.n>=3)D.du=null;else D.du.sty=k}}else D.du=null;
 if(D.game?.meta?.kc&&!D.du)D.game=null}
// Nhãn lệnh ngắn theo Thẻ Sân; 0 là lúc chưa mở sân
const CMD=['Đánh dò trước','Đổi gấp 0 NL','Dồn Chiêu 2','Xoay đội','Giảm sốc','Boss dồn lực','Xả áp lực'];
// Chỉ còn một cách chơi: 4 lá trên sân, 1 lá dự phòng. Ván 3 lá lưu dở từ bản cũ vẫn đánh nốt được
const kNow=()=>4;D.k=4;if(D.du&&D.du.k!==4){D.du.k=4;D.du.foe=null;D.du.tries=0}

// Tiếng
let ac;const tone=(f,t=.08,ty='triangle',v=.16,to)=>{if(D.mute)return;try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=ty;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(ac.destination);o.start();o.stop(n+t)}catch(e){}};
const sfx={tap:()=>tone(520,.06),hit:()=>tone(170,.22,'sawtooth',.2,50),x2:()=>{tone(260,.3,'square',.15,45);tone(900,.15,'triangle',.12,300)},ko:()=>tone(300,.55,'sawtooth',.2,38),in:()=>tone(330,.18,'triangle',.18,700),boss:()=>{tone(70,.7,'sawtooth',.2,40);tone(440,.6,'triangle',.14,880)},win:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.28),i*130)),lose:()=>[392,330,262].forEach((f,i)=>setTimeout(()=>tone(f,.35),i*180))};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)sfx.tap()},true);

// Màn & bảng nổi. Bảng cần quyết định thì không đóng khi chạm ra ngoài.
// Tranh nền theo Thẻ Sân. Sân nào chưa có tranh thì giữ nền cũ
const SAN=new Set([1,2,3,4,5,6]);const sanBg=f=>{const e=$('san'),ok=SAN.has(f);if(ok)e.style.backgroundImage=`url(san/san${f}.jpg)`;e.classList.toggle('on',ok)};
const show=id=>{if(id!=='play')Ult.stop();if(id!=='play')sanBg(0);$('play').classList.remove('done');document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id))};
let loose=false;const open=(h,view)=>{loose=!!view;$('box').classList.remove('hotb');$('box').innerHTML=h;$('ov').classList.add('on');$('box').scrollTop=0;$('box').querySelectorAll('.les,#wy,.one').forEach(fit)};
const fit=e=>{e.style.fontSize='';const k=e.clientWidth/e.scrollWidth;if(k<1)e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)*k*.97+'px'};
const close=()=>$('ov').classList.remove('on');
$('ov').onclick=e=>{if(e.target===$('ov')&&loose)close()};
const row=(...b)=>`<div class="row">${b.map(([i,t,c=''])=>`<button class="b ${c}" id="${i}">${t}</button>`).join('')}</div>`;
const lockName={D:'Khóa Đổi',C:'Khóa Chiêu 2','':'Không khóa'};
const detail=(u,extra='')=>{const c=C[u.id];return`<div class="big">${card(u)}<div><h2 style="font-size:23px">${c.name}</h2><dl><dt>Hệ</dt><dd>${EL[c.el]}, khắc ${EL[BEAT[c.el]]}</dd><dt>HP</dt><dd>${u.hp} / ${c.hp}</dd><dt>Giáp</dt><dd>${u.r}</dd><dt>Bậc</dt><dd>${c.tier}, ${c.ko} điểm</dd><dt>Phe</dt><dd>${PHE[c.phe][0]}</dd>${c.tk?'<dt>Hộp</dt><dd>Tri Kỷ</dd>':''}</dl></div></div>
<p class="mv one" style="white-space:nowrap"><b>${c.n1}</b>: ${c.d1} sát thương, 1 NL</p><p class="mv one" style="white-space:nowrap"><b>${c.n2}</b>: ${c.d2} sát thương, ${c.c2} NL, ${c.id==='phi'?'luôn cộng':'cộng'} ${c.plus}</p>${c.lock?`<p class="mv one" style="white-space:nowrap">Trúng Chiêu 2: <b>${lockName[c.lock]}</b>, lượt kế ${c.lock==='C'?'chỉ còn Chiêu 1':'không đổi lá được'}</p>`:''}${FLAGS.faction_trait_enabled&&(!inP()||mine0(u))?`<p class="mv one" style="white-space:nowrap"><b>Nội tại</b>: ${natOf(u)?`đang thức, mọi đòn +${TRY.nat}`:`${$('play').classList.contains('on')?'ván này ngủ':'đang ngủ'}, thức thì đòn +${TRY.nat}`}</p>`:''}${c.id==='hac'?'<p class="mv"><b>Phá Vảy</b>: lên thay giữa trận thì giáp địch −10.</p>':''}${extra}`};

// Sảnh
const LV=['Dễ','Thường','Khó'];
const day=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
// Mục tiêu mỗi ngày: đổi theo ngày, tính từ nhật ký ván trong ngày
const goal=()=>{const n=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),L=pool().filter(c=>c.tier!=='Boss'),c=L[n%L.length];
 const g=[['Thắng 4–0',h=>/^4–0/.test(h.p)],['Thắng trong 6 lượt',h=>h.t<=6],['Thắng khi đi sau',h=>!h.f],['Thắng không dùng Boss',h=>h.a.every(i=>C[i].tier!=='Boss')],['Thắng máy Khó',h=>h.lv===2],[`Thắng với ${c.short} ra trận`,h=>h.a.slice(0,h.k||3).includes(c.id)]][n%6];
 return{t:g[0],hit:g[1],done:D.hist.some(h=>h.w&&h.d===day()&&g[1](h))}};
const streak=()=>{let n=0;for(let i=D.hist.length;i--&&D.hist[i].w;)n++;return n};
const BI={ai:'<path d="M12 3v3M5 9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM2.500 11.500v3M21.500 11.500v3M9.500 15.500c1.500 1 3.500 1 5 0"/><path d="M9.200 11.300v.2M14.800 11.300v.2" stroke-width="3"/>',cup:'<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3.500c0 3 1.300 5 3.800 5.200M17 6h3.500c0 3-1.300 5-3.800 5.200M12 15v4M8 20.500h8"/>',lock:'<path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3M5.500 11h13v9h-13zM12 14.500v2"/>'},bigB=(i,t,s)=>`<span class="bi"><svg viewBox="0 0 24 24" aria-hidden="true">${BI[i]}</svg></span><span class="bt">${t}<small>${s}</small></span><svg class="ch" aria-hidden="true" viewBox="0 0 12 20"><path d="M2 2l8 8-8 8"/></svg>`;
const home=()=>{show('home');natBar();const w=D.hist.filter(h=>h.w).length;badges();{const s=D.hist.length?`Đã đánh ${D.hist.length} ván, thắng ${w}`+(streak()>1?`, chuỗi ${streak()}`:''):'Đổi lá đúng lúc, lật kèo phút cuối';$('rec').textContent=nB()===4?`Bậc Thấu Nhịp, thắng ${w}/${D.hist.length} ván`:s}
 const t=D.last.length===5?D.last.slice(0,3):['boo','hac','kairos'],o=[t[1],t[2],t[0]].map((id,i)=>[id,[-1,1,0][i]]);
 $('fan').innerHTML=o.map(([id,s])=>card(fresh(id),{at:`tabindex="-1" data-id="${id}" style="--x:${s*101}%;--y:${s?8:0}%;--r:${s*7}deg;--s:${s?1:1.22}"`})).join('');
 {const g=goal();$('goal').textContent=(g.done?'Đã đạt: ':'Mục tiêu hôm nay: ')+g.t}$('hLv').textContent='Máy: '+LV[D.lv];
 {const J=D.jo,dn=J?.st==='done',any=nB()>0;$('hJo').innerHTML=bigB('ai','Tập với AI',!J||J.st==='new'?any?`Đã học ${nB()}/4 lối đánh`:'Tìm lối đánh của riêng bạn':dn?D.du?`Đang phá đội khắc chế ${Math.min(KC,D.du.n+1)}/${KC}`:nB()===4?'Đủ 4 huy hiệu, ôn lối tùy thích':`Đã học ${nB()}/4 lối đánh`:J.st==='test'?'Còn 1 ván xác nhận':J.ans.length?`${STY[J.style[0]][1]}, đã hiểu ${joOk()}/${NEED}`:styN(J.style));
  $('hRk').className='b w big2 rk'+(any?'':' off');$('hRk').innerHTML=bigB(any?'cup':'lock','Đấu xếp hạng',any?D.reg?'Đã ghi danh, chờ mở map':'Mời bạn ghi danh':'Có 1 huy hiệu là mở')}
 {const e=D.du,b=$('hKc');b.style.display=e?'':'none';if(e)b.textContent=`${e.tries?'Khắc lại đội máy':'Đấu khắc chế'} ${e.n+1}/${KC}`}
 $('hRes').style.display=D.game&&!D.game.meta.done?'':'none';$('hPrac').textContent=`Tập luyện ${LESSONS.filter(l=>D.ok[l.id]).length}/${LESSONS.length}`};
$('fan').onclick=e=>{const b=e.target.closest('.card');if(b){open(detail(fresh(b.dataset.id))+row(['x','Đóng']),1);$('x').onclick=close}};
$('hNt').onclick=natBox;
$('hCup').style.display=FLAGS.draft_ban_ready?'':'none';
$('hCup').onclick=()=>{open('<h2>Đấu giải, sắp có</h2><p class="mv">Dành cho người đấu người.</p><p class="mv">Mỗi bên được cấm một số lá rồi mới chọn đội.</p><p class="mv">Giờ đấu máy trước cho quen tay nhé.</p>'+row(['x','Đóng'],['y','Đấu thường','go']),1);$('x').onclick=close;$('y').onclick=()=>{close();go()}};
$('hPrac').onclick=()=>prac();$('hLv').onclick=()=>{D.lv=(D.lv+1)%3;save();home()};$('hTeam').onclick=()=>pick();
const pick=()=>{D.team=[];save();team()};
// Đấu thường luôn đi qua màn chọn đội, hàng 5 lá để trống cho người chơi tự chọn
const go=()=>pick();
const play=()=>{if(D.team.length!==5)return team();D.last=D.team.slice();save();if(D.game&&!D.game.meta.done){open('<h2>Bỏ ván đang dở?</h2><p>Ván cũ sẽ mất, không tính thắng thua.</p>'+row(['x','Quay lại'],['y','Ván mới','go']));$('x').onclick=close;$('y').onclick=()=>{close();start()}}else start()};
$('hGo').onclick=()=>go();
$('hRes').onclick=()=>resume(D.game);
$('hKc').onclick=()=>kcGo();$('hRule').onclick=()=>rules();
const ngon=()=>{const z=[1,0].map(p=>({p,k:G?.S[p].sty})).filter(x=>x.k);if(!z.length)return rules();open(`<h2>Ngón riêng của hai bên</h2>${z.map(({p,k})=>`<div class="bk ng2">${miS(k,52)}<div><h3>${p?'Máy':'Bạn'}: ${NG[k]}</h3><p class="one">${STY[k][3]}</p><p class="one">${STY[k][4]}</p></div></div>`).join('')}<p class="one" style="white-space:nowrap">Bên đi trước mở ngón từ Lượt ${TRY.sty.from}</p>`+row(['gt','Cách đánh của bạn'],['x','Đã hiểu','go']));$('gt').onclick=()=>cach(G.S[0].sty,ngon);$('box').querySelectorAll('.ng2 .one').forEach(fit);$('x').onclick=close};
for(const i of['i0','i1'])$(i).onclick=()=>{if(G?.S[0].sty&&$('play').classList.contains('on'))ngon()};
const rules=()=>{open(`<h2>Luật nhanh</h2><div class="wh">${['H','P','A','W'].map(e=>`<span style="background:var(--${e})">${EL[e]}</span>`).join('›')} › <span style="background:var(--H)">Hỏa</span></div><div class="lu"><b>Thắng</b><p>Đủ 4 điểm. Boss tính 2.<br>Hạ sạch lá trên sân cũng thắng.</p><b>Mỗi lượt</b><p>Lượt mấy có bấy nhiêu NL, tối đa 6.<br>Đổi lá, rồi ra 1 đòn, rồi gọi dự phòng.<br>Gọi dự phòng 1 lần mỗi trận.</p><b>Đòn đánh</b><p>Chiêu 1 khắc hệ: 35 × 2 − 20 = 50.<br>Chiêu 2 luôn làm giáp tụt 10.<br>Chiêu 2 cộng thêm khi bạn vừa đổi lá,<br>hoặc khi lá địch đã nứt giáp.</p><b>Coi chừng</b><p>Bị khóa đổi xong được miễn 1 lượt.<br>Giữ một lá quá 2 lượt, đòn yếu dần.<br>Từ Lượt 4 chưa hạ lá nào: đòn trừ 10.<br>Thẻ Sân đổi ở Lượt 4, 7, 10.</p><b>Ngón riêng</b><p>Công: giữ lá mà đánh, +10 rồi +20, +30.<br>Thủ: nghỉ 1 lượt, đỡ 30, đòn kế +30.<br>Khóa: đánh lá dính dấu được +35.<br>Xoay lá: đổi sang lá khắc miễn phí.</p><b>Nội tại</b><p>Phe đang thức: đòn của bạn +${TRY.nat}.<br>Máy không có. Chốt lúc vào trận.<br>Xem phe nào thức ở sảnh.</p><b>Cao trào</b><p>Cuối lượt dư NL: Tích Tụ +1 tầng.<br>Phóng ra: đòn +10 mỗi tầng, hoặc gỡ khóa.<br>Đủ 4 tầng và 6 NL: có CHIÊU CUỐI.<br>Cuối trận phóng hụt: địch Phản Công +20.</p><b>Lật kèo</b><p>Vừa mất lá mà thua từ 2 điểm thì bật.<br>Lượt mình: đòn +30.<br>Lượt địch sau đó: đòn nó −30.</p><b>Trận cuối</b><p>Hòa 3–3 là vào Sân Khấu Tử Thần.<br>Đi trước thì thủ, đi sau thì công.<br>Tướng khỏe nhất ra, gọi thêm 1 đồng đội.<br>Người đó sống hay đã gục đều được.<br>Khiên khắc hệ đòn +120, thường +60.</p></div>`+row(['x','Đã hiểu','go']),1);$('x').onclick=close};
const hisText=()=>D.hist.map((h,i)=>`${i+1}. ${h.k||3} lá, ${h.w?'Thắng':'Thua'} ${h.p} lượt ${h.t}, máy ${LV[h.lv]}, ${h.f?'đi trước':'đi sau'}${h.cv?', có cố vấn':''}${h.std?', luật chuẩn':''}${h.x?` | Bứt phá ${h.x.bu}, Phá thế ${h.x.br}, Phản Công ${h.x.cf}`:''} | Bạn: ${h.a.map(x=>C[x].short).join(', ')} | Máy: ${h.b.map(x=>C[x].short).join(', ')}`).join('\n');
// Xóa sạch dữ liệu trên máy này, vào lại như người mới
const reset=()=>{open(`<h2>Chơi lại từ đầu?</h2><p class="mv">Mất hết nhật ký, thống kê, đội.</p><p class="mv">Tiến độ Tập với AI về 0.</p><p class="les bad">Xóa rồi không lấy lại được</p>`+row(['x','Giữ lại'],['y','Xóa hết','go']));$('x').onclick=close;
 $('y').onclick=()=>{run++;G=null;meta=null;busy=false;adv={};noted=warned=shut='';Object.keys(D).forEach(k=>delete D[k]);Object.assign(D,NEW(),{pg:{wins:0,merge:0},st:{}});save();close();home()}};
$('hHis').onclick=()=>{open(`<h2>Nhật ký ván</h2>${D.hist.length?`<div class="his">${D.hist.slice().reverse().map(h=>`<div><b>${h.w?'Thắng':'Thua'} ${h.p}</b>, ${h.t} lượt, máy ${LV[h.lv]}<small>Bạn: ${h.a.map(x=>C[x].short).join(', ')}</small><small>Máy: ${h.b.map(x=>C[x].short).join(', ')}</small></div>`).join('')}</div>`:'<p>Chưa có ván nào.</p>'}`+row(['x','Đóng'],...(D.hist.length?[['tk','Thống kê'],['cp','Chép tất cả','go']]:[]))+row(['rs','Chơi lại từ đầu','sub']),1);$('x').onclick=close;$('rs').onclick=reset;
 if($('tk'))$('tk').onclick=stats;
 if($('cp'))$('cp').onclick=()=>navigator.clipboard.writeText(hisText()).then(()=>$('cp').textContent='Đã chép',()=>$('cp').textContent='Không chép được')};

// Chọn đội
const team=()=>{show('team');natUp();const k=kNow();$('tH').textContent=`Đội ${k} lá + ${5-k} dự phòng`;$('tL').innerHTML=[0,1,2,3,4].map(i=>`<span>${i?i<k?'Dự bị':'Dự phòng':'Lá chủ'}</span>`).join('');const t=D.team,B=t.some(i=>C[i].tier==='Boss'),T=t.some(i=>C[i].tk);
 $('slots').innerHTML=[0,1,2,3,4].map(i=>`<div class="slot">${t[i]?card(fresh(t[i]),{at:`data-i="${i}"`}):i+1}</div>`).join('');
 const no=c=>!t.includes(c.id)&&(t.length>4||(B&&c.tier==='Boss')||(T&&c.tk));
 const y=$('pool').scrollTop;$('pool').innerHTML=pool().map(c=>card(fresh(c.id),{cls:(t.includes(c.id)?'sel ':'')+(no(c)?'no':''),at:`data-id="${c.id}"`})).join('');$('pool').scrollTop=y;
 // Lá chủ sợ hệ nào, Dự bị có lá khắc lại hệ đó không
 const fear=t[0]&&Object.keys(BEAT).find(e=>BEAT[e]===C[t[0]].el),need=fear&&Object.keys(BEAT).find(e=>BEAT[e]===fear),cov=t.slice(1,k).some(i=>C[i].el===need);
 $('qt').innerHTML=`<span class="${B?'f':''}">Boss ${B?1:0}/1</span><span class="t ${T?'f':''}">Tri Kỷ ${T?1:0}/1</span><span>${t.length}/5 lá</span>`;
 tip(t,k,t[0]?cov?`Lá chủ sợ ${EL[fear]}, đã có Dự bị ${EL[need]} đỡ`:`Lá chủ sợ ${EL[fear]}, nên có Dự bị ${EL[need]}`:'Lá chủ ra trận đầu tiên');
 $('slots').querySelectorAll('.slot').forEach((x,i)=>{if(i>0&&i<k&&t[i]&&C[t[i]].el===need)x.querySelector('.card').insertAdjacentHTML('beforeend',`<span class="st"><span class="tag ok">Đỡ ${EL[fear]}</span></span>`)});
 $('tGo').disabled=t.length!==5;$('tOld').disabled=D.last.length!==5||!D.last.every(i=>D.all||PIC.has(i));$('tAll').textContent=D.all?'Đang chơi: 21 lá':`Đang chơi: ${PIC.size} lá`};
// Hướng dẫn từng ô: máy đánh nháp để tìm 3 lá hợp nhất, ghi tên và đánh dấu. Chỉ gợi ý, không khóa lá nào
let tk=0;const tCache={};
const why5=(x,t,k)=>{const c=C[x],i=t.length,by=e=>Object.keys(BEAT).find(z=>BEAT[z]===e),L=t.map(y=>C[y]),f=L[0]&&by(L[0].el);
 if(i>=k&&c.tier==='Boss')return'Boss để dành, gọi vào sau';if(i&&i<k&&BEAT[c.el]===f&&!L.slice(1).some(z=>z.el===c.el))return`Khắc ${EL[f]}, đỡ cho Lá chủ`;
 if(i&&!L.some(z=>BEAT[z.el]===BEAT[c.el]))return`Khắc hệ ${EL[BEAT[c.el]]}, đội chưa có`;if(c.tier==='Boss')return'Boss, trâu và đánh đau';if(c.res===30)return'Giáp dày 30, khó hạ';if(c.hp>=120)return`${c.hp} HP, trụ được lâu`;return c.c2===2?'Chiêu 2 chỉ 2 NL, đánh sớm':'Chiêu 2 đánh đau'};
const tip=async(t,k,old)=>{const id=++tk,i=t.length,on=()=>id===tk&&$('team').classList.contains('on'),put=(a,b)=>{$('tMsg').innerHTML=`<b>${a}</b><span>${b}</span>`;$('tMsg').querySelectorAll('b,span').forEach(fit)};
 if(i>4)return put('Đủ 5 lá, bấm Xem đội',old);const nm=`Ô ${i+1}, ${i?i<k?'Dự bị':'Dự phòng':'Lá chủ'}`,key=[k,D.all,...t,natNow().ids].join();put(`${nm}: đang tìm lá hợp`,old);
 let L=tCache[key];if(!L){Engine.on=rulesOn();const foe=m=>{if(!D.all)return rnd5();let f;do f=Engine.randomTeam(5);while(f.some(x=>m.includes(x)));return f};L=await Bot.pick(t,pool().map(c=>c.id),foe,k,on);if(!L)return;tCache[key]=L}
 if(!on())return;put(`${nm}: nên chọn ${C[L[0]].short}`,why5(L[0],t,k)+(L[1]?`. Hoặc ${L.slice(1).map(x=>C[x].short).join(', ')}`:''));
 L.forEach((x,n)=>$('pool').querySelector(`.card[data-id="${x}"]`)?.insertAdjacentHTML('beforeend',`<span class="st"><span class="tag ok">${n?'Hợp':'Nên chọn'}</span></span>`))};
// Chạm câu hướng dẫn thì cuộn tới lá nên chọn
$('tMsg').onclick=()=>$('pool').querySelector('.card:has(.ok)')&&[...$('pool').querySelectorAll('.card:has(.ok)')].find(b=>/Nên/.test(b.querySelector('.ok').textContent))?.scrollIntoView({block:'center',behavior:'smooth'});
$('tAll').onclick=()=>{D.all=!D.all;if(!D.all)D.team=D.team.filter(i=>PIC.has(i));save();team()};
$('slots').onclick=e=>{const b=e.target.closest('.card');if(b){D.team.splice(+b.dataset.i,1);save();team()}};
$('pool').onclick=e=>{const b=e.target.closest('.card');if(!b)return;const id=b.dataset.id,has=D.team.includes(id),c=C[id];
 const bad=has?'':D.team.length>4?'Đội đã đủ 5 lá':D.team.some(i=>C[i].tier==='Boss')&&c.tier==='Boss'?'Đội đã có Boss':D.team.some(i=>C[i].tk)&&c.tk?'Đội đã có lá Tri Kỷ':'';
 open(detail(fresh(id))+row(['x','Đóng'],['y',bad||(has?'Bỏ khỏi đội':'Thêm vào đội'),'go']),1);$('y').disabled=!!bad;$('x').onclick=close;$('y').onclick=()=>{has?D.team.splice(D.team.indexOf(id),1):D.team.push(id);save();close();team();if(!has&&D.team.length===5)report()}};
$('tBack').onclick=home;$('tRnd').onclick=()=>{D.team=rnd5();save();team();report()};$('tOld').onclick=()=>{D.team=D.last.slice();save();team();report()};$('tGo').onclick=()=>report();
// Báo cáo đội: mạnh, yếu tính thẳng từ chỉ số 5 lá; khai cuộc lấy từ đánh thử mọi cách xếp
const judge=t=>{const L=t.map(i=>C[i]),n=f=>L.filter(f).length,avg=k=>L.reduce((a,c)=>a+c[k],0)/5,E=Object.keys(BEAT),P=[],M=[],boss=L.find(c=>c.tier==='Boss');
 const hit=E.filter(e=>L.some(c=>BEAT[c.el]===e)),miss=E.filter(e=>!hit.includes(e)),same=E.map(e=>[e,n(c=>c.el===e)]).filter(x=>x[1]>=3)[0],d=n(c=>c.lock==='D'),c2=n(c=>c.lock==='C'),slow=n(c=>c.c2===3),th=n(c=>c.res===30);
 if(!miss.length)P.push('Khắc được cả 4 hệ');else if(hit.length===3)P.push(`Khắc được ${hit.map(e=>EL[e]).join(', ')}`);
 if(boss)P.push(`${boss.short} là Boss, chủ lực gây đau`);if(avg('hp')>=128)P.push('Đội trâu, nhiều máu');if(th>=2)P.push(`${th} lá giáp dày 30`);
 if(slow<=1)P.push('Ra đòn nhanh, Chiêu 2 chỉ 2 NL');if(d>=3)P.push(`${d} lá khóa đổi, giữ chân địch`);if(c2>=3)P.push(`${c2} lá chặn được Chiêu 2 của địch`);if(avg('d1')>=39)P.push('Chiêu 1 mạnh, đánh sớm tốt');
 if(same){const f=E.find(e=>BEAT[e]===same[0]);M.push(`${same[1]} lá hệ ${EL[same[0]]}, rất sợ hệ ${EL[f]}`)}
 if(miss.length)M.push(`Không lá nào khắc hệ ${miss.map(e=>EL[e]).join(', ')}`);if(slow>=3)M.push(`${slow} lá phải đợi Lượt 3 mới có Chiêu 2`);
 if(boss)M.push(`Mất ${boss.short} là mất 2 điểm`);else M.push('Không có Boss, khó hạ lá trâu');if(avg('hp')<115)M.push('Ít máu, dễ bị hạ nhanh');if(!d)M.push('Không giữ chân được địch');if(!c2)M.push('Không chặn được Chiêu 2 của địch');
 if(!P.length)P.push('Cân đối, không lệch hệ nào');return{P:P.slice(0,3),M:M.slice(0,3)}};
const rulesOn=()=>({ch:FLAGS.rally_charge_enabled,cf:FLAGS.counter_finisher_enabled,mg:FLAGS.team_merge_guard_enabled,fn:FLAGS.final_stage_enabled,st:FLAGS.style_power_enabled,...(FLAGS.faction_trait_enabled?{nt:natNow().ids}:{})});
let rep=0;const report=async()=>{if(D.team.length!==5)return;const id=++rep,k=kNow(),t=D.team.slice(),{P,M}=judge(t),ul=a=>a.map(x=>`<span>${x}</span>`).join('');
 const box=o=>{const ln=o?((u,w)=>{const c=C[u[0]],f=Object.keys(BEAT).find(e=>BEAT[e]===c.el),n=Object.keys(BEAT).find(e=>BEAT[e]===f),g=u.slice(1,k).find(i=>C[i].el===n);const bs=u.slice(k).find(i=>C[i].tier==='Boss');return[bs?`Giữ ${C[bs].short} ở Dự Phòng, gọi vào sau`:w?'Cách xếp của bạn đã hợp lý':'Nên xếp lại như sau',`Mở màn: ${c.short}`,`Dự bị: ${u.slice(1,k).map(i=>C[i].short).join(', ')}`,`Dự Phòng: ${u.slice(k).map(i=>C[i].short).join(', ')}`,c.c2===2?'Lượt 1: Chiêu 1. Đi sau thì Chiêu 2 luôn':'Lượt 1, 2: Chiêu 1. Lượt 3: Chiêu 2',g?`Gặp hệ ${EL[f]}: đổi ${C[g].short} lên`:`Gặp hệ ${EL[f]}: đổi lá khác lên né`]})(o.o,o.same):['Đang đánh thử các cách xếp'];
  open(`<h2>Đội của bạn</h2><div class="lu rp"><b>Mạnh</b><p>${ul(P)}</p><b>Yếu</b><p>${ul(M)}</p><b>Khai cuộc</b><p>${ul(ln)}</p><b>Ngón</b><p>${(k=>ul([`${NG[k]}, vì đội ${{khoa:'có từ 3 lá Khóa Chiêu 2',xoay:'đủ 4 hệ',cong:'đánh mạnh',thu:'nhiều máu'}[k]}`,STY[k][3]]))(styKey(D.team))}</p></div>`+row(['x','Sửa đội','sub'],...(o&&!o.same?[['z','Xếp giúp']]:[]),['y','Vào trận','go']));$('box').querySelectorAll('.rp span').forEach(fit);
  $('x').onclick=()=>{rep++;close()};$('y').onclick=()=>{rep++;close();play()};if($('z'))$('z').onclick=()=>{rep++;D.team=o.o.slice();save();team();box({o:o.o,same:true})}};
 box(null);const foe=()=>{if(!D.all)return rnd5();let f;do f=Engine.randomTeam(5);while(f.some(i=>t.includes(i)));return f},o=(Engine.on=rulesOn(),await Bot.lineup(t,foe,()=>id===rep,k));if(o&&id===rep)box(o)};

// Bàn đấu: bên 0 là người, bên 1 là máy
let G=null,meta=null,run=0,busy=false;const wait=ms=>new Promise(r=>setTimeout(r,ms));
const say=t=>{const e=$('say');if(busy)e.classList.remove('bad');e.style.fontSize='';e.textContent=t;const w=e.clientWidth-16,n=document.createRange();n.selectNodeContents(e);const k=n.getBoundingClientRect().width;if(k>w)e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)*w/k+'px'};
const cl=x=>JSON.parse(JSON.stringify(x));
const hid=(p,i)=>p===1&&!meta.tp&&i!==G.S[1].active&&G.S[1].u[i].hp>0;
// Những lá mà lá úp có thể là: bỏ các lá đã lộ của máy. Bộ 21 lá thì hai đội không trùng nhau nên bỏ cả đội mình
const maybe=()=>{const o=G.S[1],see=o.u.filter((u,i)=>!hid(1,i)).map(u=>u.id),mine=D.all?G.S[0].u.concat(G.S[0].reserve).map(u=>u.id):[];return pool().map(c=>c.id).filter(i=>!see.includes(i)&&!mine.includes(i))};
// Log trận: h = khoảnh khắc cao trào, dùng cho tóm tắt cuối ván
const note=(x,h,s)=>{(meta.lg=meta.lg||[]).push([G.t,x,h?1:0,s])};
const cnt=(p,k)=>{meta.n=meta.n||[0,1].map(()=>({bu:0,br:0,ul:0,th:0,cf:0,cfk:0,good:0,mid:0,bad:0}));meta.n[p][k]=(meta.n[p][k]||0)+1};
const TT=p=>{const s=G.S[p],n=s.ch||0,m=Engine.cap(G,p);return`<span class="tt" title="Tích Tụ ${n}/${m}">${[0,1,2,3].map(i=>`<i class="${i<n?'f':i<m?'':'x'}"></i>`).join('')}</span>`};
const keep=()=>{D[meta.tp?'prac':'game']=G?cl({G,meta}):null;save()};
// Mốc để Hồi sinh: đầu mỗi lượt của bạn và mỗi lần phải chọn lá lên thay
const mark=k=>{meta.cp=meta.cp||[];const id=k+G.t,l=meta.cp[meta.cp.length-1];if(!l||l.id!==id)meta.cp.push({id,k,t:G.t,G:cl(G)})};
const did=(k,o)=>{const l=(meta.cp||[]).filter(c=>c.k===k).pop();if(l&&l.t===G.t)l.a={...l.a,...o}};
// Đòn mạnh nhất lá v của bên p đánh vào u ở lượt kế
const nextT=p=>G.cur===p||p===G.first?G.t+1:G.t;
const strike=(p,v,u,rr,lock,fresh)=>{const s=G.S[p],t=nextT(p),pr=fresh||G.field===6?0:s.press+(s.stay>=2?1:0),a=Engine.damage(G,p,v,u,rr,1,false,pr,t).d;
 const mx=Engine.energy(G,p,t)>=C[v.id].c2&&!lock&&!(v.noc2&&G.cur!==p)?Math.max(a,Engine.damage(G,p,v,u,rr,2,false,pr,t).d):a;const E=Engine.energy(G,p,t);return p&&G.fx?.ch?(s.ch||0)>=TRY.high&&E>=TRY.ult.nl&&!lock&&!(v.noc2&&G.cur!==p)?Engine.damage(G,p,v,u,rr,2,false,pr,t).d+Engine.ultAdd(s,v,E):mx+(s.ch||0)*TRY.burst:mx};
// Đi thử nước (lá i, chiêu mv) rồi xem đòn máy có thể trả.
// Đấu thường: chỉ tính Lá chủ đang đứng sân. Hạ nó rồi thì lá úp lên thay, chỉ biết bao nhiêu lá TRONG BỘ BÀI có thể hạ mình.
const look=(i,mv,rel)=>{const g=cl(G);if(i!==g.S[0].active)Engine.swap(g,i);if(rel)Engine.release(g,rel);let e=null,bl=false;
 if(mv){const d=Engine.preview(g,mv).d,o=g.S[1],t=o.u[o.active];bl=d>=t.hp&&!Engine.sure(g,1,d);
  // Còn cửa đỡ: xét trường hợp xấu nhất, địch được đỡ 40 và đánh trả
  if(bl){const nd=Math.max(10,d-TRY.guard.good),j=o.reserve.findIndex(v=>v.hp>0),fr=j<0?'bench':'reserve',i=j<0?Engine.bench(o)[0]:j;e=Engine.attack(g,mv,{from:fr,i,kind:'good',cut:d-nd,d:nd,hp:(j<0?o.u:o.reserve)[i].hp});e={...e,d,ko:true}}
  else e=Engine.attack(g,mv,null)}
 const u=g.S[0].u[g.S[0].active];if(g.over)return{e,u,win:true};if(g.fin)return{e,u,fin:true,w:null};
 const o=g.S[1],on=o.u.map((v,j)=>v.hp>0?j:-1).filter(j=>j>=0),hits=(a,js)=>{let w=null;for(const j of js){const b=cl(a),sw=j!==b.S[1].active;if(sw){if(Engine.why(b,'swap',j))continue;Engine.swap(b,j)}
   for(const m of[1,2])if(!Engine.why(b,'a'+m)){const d=Engine.preview(b,m).d+(!b.fx?.ch?0:!Engine.why(b,'ult')?m===2?Engine.ultAdd(b.S[1],b.S[1].u[j],b.nl):0:(b.S[1].ch||0)*TRY.burst);if(!w||d>w.d)w={v:b.S[1].u[j],d,sw,m}}}return w};
 const go=(q,id)=>{const a=cl(g);if(id)a.S[1].u[q]=fresh(id);if(q!==null)Engine.doPromote(a,q);if(Engine.end(a)&&!meta.tp)a.field=0;return a};
 if(meta.tp){let w=null;for(const q of g.promote===1?on:[null]){const x=hits(go(q),on);if(x&&(!w||x.d>w.d))w=x}return{e,u,w}}
 if(g.promote===1){const L=maybe().map(id=>{const a=go(on[0],id),x=hits(a,[on[0]]);return!!x&&x.d>=a.S[0].u[a.S[0].active].hp});return{e,u,unk:L.filter(Boolean).length/Math.max(1,L.length)}}
 return{e,u,bl,w:hits(go(null),[o.active])}};
// Đánh chiêu m với Lá chủ hiện tại (m=0: không đánh) có dễ mất nó ở đòn kế không
const danger=m=>{const s=G.S[0],o=G.S[1],f=o.u[o.active],x=look(s.active,m),z={ko:!!x.e?.ko&&!x.bl,bl:x.bl,f,u:x.u,lose:o.pts+C[x.u.id].ko>=G.k};if(x.win||x.fin)return null;
 if(x.unk!==undefined)return x.unk>=.5?{...z,unk:x.unk}:null;return!x.w||x.w.d<x.u.hp?null:{...z,v:x.w.v,d:x.w.d}};
const xN=()=>G.field===4?'×1,5':'×2';
const why2=(a,b)=>BEAT[C[a.id].el]===C[b.id].el?`${EL[C[a.id].el]} khắc ${EL[C[b.id].el]}: Chiêu 1 của bạn đánh ${xN()}`:BEAT[C[b.id].el]===C[a.id].el?`${EL[C[b.id].el]} khắc ${EL[C[a.id].el]}: Chiêu 1 của địch đánh ${xN()}`:'Không ai khắc ai: so máu và giáp';
// Nhãn khắc hệ: so với Chủ lực bên kia
const rel=(p,i)=>{const o=G.S[1-p],a=C[G.S[p].u[i].id],b=C[o.u[o.active].id];if(o.u[o.active].hp<=0)return null;
 return p===0?(BEAT[a.el]===b.el?['Khắc '+xN(),'ok']:BEAT[b.el]===a.el&&i===G.S[0].active?['Bị khắc','go']:null):i===o.active||i===G.S[1].active?null:BEAT[b.el]===a.el?['Bạn khắc','ok']:null};
// Một bên còn 1 điểm là thắng, bên kia kém đúng 1 điểm: sắp vào trận cuối
const near=()=>!!G?.fx?.fn&&!G.over&&G.S[0].pts+G.S[1].pts===2*G.k-3&&Math.max(G.S[0].pts,G.S[1].pts)===G.k-1;
let cuoi=null;
const seen=[0,0],pips=(p,a)=>[...Array(G.k).keys()].map(i=>`<i class="${i<G.S[p].pts?'f':''}${a&&i<G.S[p].pts&&i>=seen[p]?' new':''}"></i>`).join('');
const draw=()=>{if(!G)return;if($('play').classList.contains('on'))sanBg(G.field);$('play').classList.toggle('over',!!G.over);$('play').classList.toggle('near',near());if(near()&&!cuoi)(cuoi=new Image()).src='san/cuoi.jpg';const my=G.cur===0&&!busy&&G.promote===null&&!G.over;
 $('tn').innerHTML=`Lượt ${G.t}<small>${meta.tp?'':G.first===0?'Đi trước':'Đi sau'}</small>`;$('fld').innerHTML=G.field?`<span>${CMD[G.field]}</span><small>${ARENAS[G.field][0]}, còn ${Engine.arenaLeft(G)}/3</small>`:`<span>${CMD[0]}</span><small>Lượt 4 mở sân</small>`;
 const per=my?(G.attacked||G.hotted?danger(0):peril()):null;
 [0,1].forEach(p=>{const s=G.S[p],nl=G.cur===p?G.nl:0;
  $('i'+p).innerHTML=`<span class="pt">${s.sty?miS(s.sty):''}${p?'Máy':'Bạn'} ${pips(p,1)} ${Math.min(G.k,s.pts)}/${G.k}${s.pts===G.k-1&&!G.over&&!G.fx?.ch?', còn 1':''}</span>${p&&G.fx?.ch?TT(1):''}<span class="nl">${G.cur===p?`${p&&G.fx?.ch?'NL':'Năng lượng'} ${nl} ${[...Array(6)].map((_,i)=>`<i class="${i<nl?'f':''}"></i>`).join('')}`:`Dự phòng ${s.reserve.length}${s.hot?', đã gọi':''}`}</span>`;
  $('l'+p).classList.toggle('k4',G.k===4);const b=s.u.map((_,i)=>i).filter(i=>i!==s.active),ben=i=>`<div class="ben">${hid(p,i)?down(`data-p="1" data-i="${i}"`,s.u[s.active].nosw&&s.u[s.active].hp>0):card(s.u[i],{at:`data-p="${p}" data-i="${i}"`,st:1,tag:rel(p,i),chain:s.u[s.active].nosw&&s.u[s.active].hp>0})}${p===0&&my&&s.u[i].hp>0?(y=>`<span class="sw ${y?'no':''}">${y||Engine.swapCost(G,i)?'Đổi 1 NL':'Miễn phí'}</span>`)(Engine.why(G,'swap',i)):''}</div>`;
  $('l'+p).innerHTML=ben(b[0])+`<div class="act" id="ac${p}">${card(s.u[s.active],{at:`data-p="${p}" data-i="${s.active}"`,st:1,tag:s.u[s.active].nosw||s.u[s.active].noc2?null:rel(p,s.active),main:1,warn:p===0&&per?(per.unk?'?':per.d):0})}</div>`+b.slice(1).map(ben).join('')});
 seen[0]=G.S[0].pts;seen[1]=G.S[1].pts;
 const me=G.S[0],u=me.u[me.active],c=C[u.id],f=G.S[1].u[G.S[1].active],mine=G.cur===0&&G.promote===null,sw=mine&&G.swapped,hint=my?advice():null;panel(hint);
 let okNow=false,okBad=false;const cv=G.fx?.mg&&!G.over?Engine.cover(G,1):0;
 [1,2].forEach(m=>{const y=mine?Engine.why(G,'a'+m):'wait',v=Engine.damage(G,0,u,f,f.r,m,sw,me.press),b=$('a'+m),x=m===1&&v.x,ko=v.d>=f.hp&&f.hp>0,win=ko&&me.pts+C[f.id].ko>=G.k,lock=m===2&&u.noc2&&!G.attacked;
  // Nhãn: chỉ nêu lý do làm con số thay đổi
  const t=[];if(x)t.push(['k',(G.field===4?'×1,5':'×2')+' khắc hệ']);
  if(m===2){const nut=f.r<C[f.id].res;if(sw)t.push(['k',`+${c.plus} vừa đổi`]);else if(nut)t.push(['k',`+${c.plus} giáp nứt`]);else if(c.id==='phi')t.push(['k',`+${c.plus} luôn có`])}
  const sure=Engine.sure(G,1,v.d);if(sure&&mine&&!G.attacked&&m!==0&&!y)okNow=true;if(ko&&!sure&&!y)okBad=true;if(ko&&!sure)t.splice(0,t.length,['p','Coi chừng bị đỡ'],...t.filter(z=>/^[+×]/.test(z[1])).map(z=>[z[0],z[1].split(' ')[0]]));else if(win)t.unshift(['p','Thắng chắc']);else if(ko)t.unshift(['p',G.fx?.fn&&G.S[1].pts===G.k-1&&me.pts+C[f.id].ko===G.k-1?'Mở trận cuối':'Hạ gục']);else if(m===2&&f.hp>0&&(c.lock==='C'||c.lock==='D'&&G.field!==3&&!f.imm)){t.forEach(z=>{z[1]=z[1].split(' ')[0]});t.push(['',c.lock==='C'?'Khóa Chiêu 2':'Khóa đổi'])}else if(f.r>0&&(m===2||v.x))t.push(['','Phá giáp']);if(me.cf)t.splice(1,0,['g',`+${TRY.counter} phản công`]);if(me.bu)t.splice(1,0,['g',`+${me.bu} phóng`]);if(me.rl===1)t.splice(1,0,['g',`+${RALLY.atk} lật kèo`]);if(me.sty&&f.hp>0){const li=sw?0:Engine.lead(G,me),dn=f.mk&&Engine.power(G,me,'khoa');if(li)t.splice(1,0,['g',`+${li} lì đòn`]);if(me.cn)t.splice(1,0,['g',`+${TRY.sty.thu.cn} trả đòn`]);if(dn)t.splice(1,0,['g',`+${TRY.sty.khoa.hit} vào dấu`]);if(G.S[1].df)t.splice(1,0,['p',`−${TRY.sty.thu.df} địch thủ`])}if(Engine.nat(G,u.id)&&f.hp>0)t.push(['g',`+${TRY.nat} nội tại`]);if(mine&&(G.attacked||G.hotted))t.length=0;if(t.length>2)t.forEach(z=>{z[1]=z[1].replace(' khắc hệ','').replace(' lật kèo',' lật').replace(' lì đòn',' lì').replace(' trả đòn',' trả').replace(' vào dấu',' dấu').replace(' địch thủ','').replace(' giáp nứt','').replace(' vừa đổi','').replace(' nội tại','')});
  b.disabled=!my||!!y;b.className='b atk'+((x||ko)&&my&&!y?' x2':'')+(lock?' lkd':'')+(hint?.on==='a'+m?' rec':'');
  b.innerHTML=`<span>${m===1?c.n1:c.n2}</span><strong>${v.d}</strong><em>${my&&y?y:(m===1?1:c.c2)+' NL'}</em><div class="cs">${t.map(([k,s])=>`<i class="${k}">${s}</i>`).join('')}</div>${lock?`<div class="pad">${ICO.lock}Khóa lượt này</div>`:''}`;
  b.setAttribute('aria-label',`${m===1?c.n1:c.n2}, ${v.d} sát thương${lock?', đang bị khóa':''}`)});
 const xx=Engine.damage(G,0,u,f,f.r,1,false,0).x;
 $('mem').textContent=meta.mem||'';if(meta.mem)fit($('mem'));const gd=p=>G.fx?.mg&&!G.over&&!G.S[p].mg&&Engine.last(G,p)&&(Engine.bench(G.S[p]).length+G.S[p].reserve.length>0);const ral=p=>[1,2].includes(G.S[p].rl);
 const ulr=mine&&!!G.fx?.ch&&!Engine.why(G,'ult'),uld=ulr?Engine.preview(G,2).d+Engine.ultAdd(me,u,G.nl):0,mu=!G.over&&G.fx?.ch&&(G.S[1].ch||0)>=TRY.high&&!f.noc2&&Engine.energy(G,1,nextT(1))>=TRY.ult.nl;
 const F1=G.S[1],hold=mine&&Engine.canHold(G),lm=F1.sty&&!G.over?Engine.lead(G,F1):0,ngo=!me.sty||G.over?'':(F1.df?`<i>Máy đang thủ, đỡ ${TRY.sty.thu.df}</i>`:'')+(F1.cn?`<i>Máy đánh kế +${TRY.sty.thu.cn}</i>`:'')+(F1.run>0&&lm?`<i>Máy có đà, đánh kế +${lm}</i>`:'')+(G.first===0&&G.t<TRY.sty.from?`<i class="n">Ngón ${NG[me.sty]} mở từ Lượt ${TRY.sty.from}</i>`:me.df?`<i class="g">Đang thủ, đỡ ${TRY.sty.thu.df}</i>`:'');
 const tt=!my||!G.fx?.ch?'':ulr?okNow?'Đủ hạ, khỏi dùng Chiêu Cuối':uld>=f.hp?'Chiêu Cuối là chắc hạ':'Chiêu Cuối chưa hạ được':!Engine.why(G,'burst')?okNow?'Đủ hạ, giữ Phóng':[1,2].some(m=>!Engine.why(G,'a'+m)&&Engine.sure(G,1,Engine.preview(G,m).d+me.ch*TRY.burst))?'Phóng là chắc hạ':'Sẵn sàng Phóng':(me.ch||0)<Engine.cap(G,0)&&!me.rz&&G.nl>=(G.attacked?1:2)?'Giữ NL tích tầng':'';
 $('mal').innerHTML=(near()?`<i class="n">${G.k-1}–${G.k-1} là trận cuối, bạn ${G.first===0?'thủ':'công'}</i>`:'')+(tt?`<i class="g">${tt}</i>`:'')+(mu?'<i>Máy sắp có Chiêu Cuối</i>':'')+ngo+(ral(0)?`<i class="g">Lật kèo ${me.rl===1?`+${RALLY.atk}, `:''}đỡ ${RALLY.def} <u>?</u></i>`:'')+(ral(1)?`<i>Máy lật kèo ${G.S[1].rl===1?`+${RALLY.atk}, `:''}đỡ ${RALLY.def} <u>?</u></i>`:'')+(G.S[1].cf?'<i>Coi chừng ăn phản</i>':'')+(me.cf?`<i class="g">Phản Công ngay +${TRY.counter}</i>`:'')+(gd(0)?'<i class="g">Bạn còn Hợp Thể <u>?</u></i>':'')+(G.fx?.mg&&!G.over&&!me.mg&&Engine.last(G,0)&&!Engine.bench(me).length&&!me.reserve.length?'<i>Hết người đỡ</i>':'')+(G.fx?.mg&&!G.over&&Engine.last(G,1)?cv&&!(okNow&&my&&!okBad)?'<i>Máy còn Hợp Thể <u>?</u></i>':'<i class="g">Hết cửa đỡ</i>':'')+(me.press?`<i>Áp lực −${PRESS*me.press}</i>`:'')+(G.t>=4&&!me.kills&&!xx?'<i>Chưa hạ lá nào −10</i>':'');
 if(ulr)[...$('mal').children].slice(2).forEach(e=>e.remove());
 const y=mine?Engine.why(G,'hot'):'x';$('aH').style.display=me.hot||ulr?'none':'';$('aH').disabled=!my||!!y;$('aH').innerHTML='Gọi dự phòng<small>1 NL</small>';{const y2=mine?Engine.why(G,'burst'):'x',b=$('aF'),h=ulr?`<span class="fil"></span><span class="tx"><b>CHIÊU CUỐI</b><small>Giữ chặt, đánh ${uld}</small></span>${TT(0)}`:`<span>${me.bu?`Đã +${me.bu}`:'Phóng'}</span>${TT(0)}`;b.style.display=G.fx?.ch?'':'none';b.classList.toggle('ul',ulr);if(b._h!==h)b.innerHTML=b._h=h;b.disabled=!my||!ulr&&!!y2;b.setAttribute('aria-label',ulr?`Chiêu Cuối, giữ ${Ult.HOLD} giây để đánh ${uld}`:`Phóng Tích Tụ, đang có ${me.ch||0} tầng`);b.classList.toggle('rec',hint?.on==='aF')}$('aH').classList.toggle('rec',hint?.on==='aH');
 {const b=$('aE'),h=hold?`Thủ thế<small>Đỡ ${TRY.sty.thu.df}, đòn kế +${TRY.sty.thu.cn}</small>`:'Xong lượt';b.classList.toggle('hd2',!!hold);if(b._h!==h)b.innerHTML=b._h=h}$('aE').disabled=!my;$('aE').classList.toggle('rec',hint?.on==='aE');
 if(hint?.sw!==undefined)$('l0').querySelector(`.card[data-i="${hint.sw}"]`)?.classList.add('rec')};
// Gợi ý 3 lượt đầu: máy tính nước tốt, nói lý do bằng 1 câu ngắn
let adv={};
// Cố vấn: nước nên bấm, lý do, rủi ro lượt sau
const risk=x=>{const u=C[x.u.id].short,end=G.S[1].pts+C[x.u.id].ko>=G.k;if(x.win)return['Không có, thắng chắc',0];if(x.fin)return['Thắng thua nằm ở trận cuối',0];if(x.bl)return[x.w&&x.w.d>=x.u.hp?`Bị đỡ là ăn ${x.w.d}, ${u} gục`:'Máy còn Hợp Thể, có thể trụ',1];
 if(x.unk!==undefined){const n=Math.round(x.unk*10);return[n?`Lá úp lên, ${n}/10 lá hạ được ${u}`:`Lá úp lên, ${u} chịu được 1 đòn`,n>=5]}
 if(!x.w)return['Địch chưa đánh được',0];const n=C[x.w.v.id].short,l=x.u.hp-x.w.d;return l>0?[`${n} đánh tới ${x.w.d}, ${u} còn ${l}`,0]:[`${n} đánh tới ${x.w.d}, ${u} gục${end?' là thua':`, mất ${C[x.u.id].ko} điểm`}`,1]};
// Bốn mốc Cố vấn tự lên tiếng. Ngoài ra thì im.
const alerts=()=>{if(D.nohint||meta.jo>1||busy||G.cur!==0||G.promote!==null||G.over)return[];const A=[],s=G.S[0],o=G.S[1],x=G.attacked||G.hotted?danger(0):peril();
 if(x)A.push([1,peT(x)+(x.lose&&!x.unk?', gục là thua':'')]);
 meta.mp=meta.mp||{};[0,1].forEach(p=>{if(G.S[p].pts===G.k-1&&!meta.mp[p])meta.mp[p]=G.t});const m=[0,1].filter(p=>meta.mp[p]===G.t);
 if(m.length)A.push([m.includes(1),s.pts===o.pts?'Hai bên đều còn 1 điểm là thắng':m.includes(1)?'Máy còn 1 điểm là thắng':'Bạn còn 1 điểm là thắng']);
 if(G.field&&G.t>=4&&(G.t-1)%3===0&&!G.attacked)A.push([0,`Sân ${ARENAS[G.field][0]}: ${CMD[G.field]}`]);
 if(!G.attacked&&!G.hotted&&G.nl>0&&Engine.why(G,'a1')&&Engine.why(G,'a2'))A.push([0,'Lá chủ không ra đòn được, thử đổi lá']);
 if(G.attacked&&!Engine.why(G,'hot')){const w=s.u.find((u,i)=>i!==s.active&&u.hp>0&&u.hp<C[u.id].hp*.4);if(w)A.push([0,`Còn ${G.nl} NL, có thể gọi lá thay ${C[w.id].short}`])}
 return A.slice(0,2)};
// Nói bằng chữ: số đánh thử thấp hơn thực tế nên không ghi phần trăm
const odds=a=>Math.max(G.S[0].pts,G.S[1].pts)<G.k-1||a.q>=.2?'':a.e?'còn đường hẹp':meta.tp&&!a.q?'hết đường':'rất khó gỡ';
// Nước hạ được Lá chủ địch trong thế g, tốn ít nhất trước. Không có thì null
const killer=g=>{const L=[];for(const a of Bot.options(g))if(a.mv)for(const f of['','ult','burst']){if(f==='ult'&&a.mv!==2)continue;const q=cl(g);if(a.sw)Engine.swap(q,a.i);if(f){if(Engine.why(q,f))continue;Engine.release(q,f)}if(!Engine.why(q,'a'+a.mv)&&Engine.sure(q,1,Engine.preview(q,a.mv).d))L.push({...a,f,c:(f?1:0)+(a.sw?2:0)+(a.mv===2?.5:0)})}return L.sort((a,b)=>a.c-b.c)[0]||null};
const turnOver=g=>{if(Engine.end(g)&&!meta.tp)g.field=0};
// Tính trước 1 nhịp: mình đi nước a, Lá chủ địch đánh trả mạnh nhất, rồi mình có đòn gì. Không đọc lá úp
const plot=(a,f)=>{const g=cl(G);if(a.sw)Engine.swap(g,a.i);if(f)Engine.release(g,f);const e=a.mv?Engine.attack(g,a.mv,null):null;if(g.over||g.fin||e?.ko)return{};
 turnOver(g);const o=g.S[1];const ul=!Engine.why(g,'ult');if(ul)Engine.release(g,'ult');else if(g.fx?.ch&&o.ch&&!Engine.why(g,'burst'))Engine.release(g,'burst');const m=ul?2:[1,2].filter(x=>!Engine.why(g,'a'+x)).sort((x,y)=>Engine.preview(g,y).d-Engine.preview(g,x).d)[0];
 if(m)Engine.attack(g,m,null);if(g.fin)return{};if(g.over)return{lost:true};const s=g.S[0];
 if(g.promote===0){for(const[i,u]of s.u.entries())if(u.hp>0){const q=cl(g);Engine.doPromote(q,i);turnOver(q);const k=killer(q);if(k&&!k.sw)return{dead:true,up:u.id,k}}return{dead:true}}
 turnOver(g);const k=killer(g);if(k)return{up:k.sw?s.u[k.i].id:null,k};
 const t=g.S[1].u[g.S[1].active],b=s.u.findIndex((u,i)=>i!==s.active&&u.hp>0&&BEAT[C[u.id].el]===C[t.id].el&&!Engine.why(g,'swap',i));
 if(b>=0&&BEAT[C[s.u[s.active].id].el]!==C[t.id].el){const id=s.u[b].id;Engine.swap(g,b);if(!Engine.why(g,'a1'))return{up:id,hit:Engine.preview(g,1).d}}return{}};
// Gọi dự phòng để làm gì
const hotWhy=(O,I)=>{const oc=C[O.id];return G.S[1].pts+oc.ko>=G.k?`Cất ${oc.short}, gục là thua`:oc.ko>1&&O.hp<oc.hp*.6?`Cất ${oc.short}, khỏi mất ${oc.ko} điểm`:O.hp<oc.hp*.5?`${oc.short} yếu máu, thay lá đầy máu`:`Đưa ${I.short} vào cho hợp thế`};
// Giải thích cho nút Vì sao?: mỗi câu một ý, lấy đúng số của thế đang đánh
const whyOf=(a,x,z,fr)=>{const s=G.S[0],o=G.S[1],f=o.u[o.active],F=C[f.id],me=C[s.u[s.active].id],n=C[s.u[a.i].id],e=x.e,by=a.sw?n:me,L=[],up=z.up&&C[z.up].short;
 if(!e){if(a.sw&&BEAT[F.el]===me.el){L.push(`${EL[F.el]} khắc ${EL[me.el]}`,`Đứng lại thì Chiêu 1 của ${F.short} đánh ${xN()}`,`${n.short} hệ ${EL[n.el]}, ${BEAT[F.el]===n.el?'cũng bị khắc nhưng khỏe hơn':'không bị khắc'}`)}else if(a.sw)L.push(`${me.short} mà gục thì mất ${me.ko} điểm`,`${n.short} còn ${s.u[a.i].hp} HP, ra chịu đòn thay`);
   else if(Engine.canHold(G))L.push(`Lượt địch đánh vào chỉ còn trừ ${TRY.sty.thu.df} sát thương`,`Lượt sau đòn của bạn cộng ${TRY.sty.thu.cn}`,'Được thêm 1 tầng Tích Tụ','Không thủ được hai lượt liền');
   else L.push('Đánh lúc này không lợi bằng để dành',...(G.fx?.ch?['Cuối lượt còn dư NL thì được 1 tầng','Mỗi tầng Phóng ra cộng 10 sát thương']:[]));return{id:by.id,L}}
 if(fr==='ult')L.push('Đủ 4 tầng và 6 NL thì có Chiêu Cuối',`Cộng ${s.ch*TRY.burst} từ tầng, ${(TRY.ult.nl-by.c2)*TRY.ult.per} từ NL dư`);if(fr==='burst')L.push(`Phóng ${s.ch} tầng, đòn này cộng ${s.ch*TRY.burst}`);if(fr==='break')L.push('Phá khóa: gỡ khóa cho mình, giáp địch tụt 10');
 if(x.bl)L.push(`Đòn này đánh ${e.d}, ${F.short} còn ${f.hp} HP`,'Nhưng máy còn Hợp Thể, đỡ được tối đa 40');
 else if(e.ko)L.push(`Đòn này đánh ${e.d}, ${F.short} còn ${f.hp} HP`,x.win?`Thêm ${F.ko} điểm là đủ ${G.k}, thắng luôn`:x.fin?`Thành ${G.k-1}–${G.k-1}, vào Sân Khấu Tử Thần`:`${F.short} gục, mình được ${F.ko} điểm`);
 else if(e.lock==='C')L.push(`Chiêu 2 của ${by.short} có đòn khóa riêng`,'Lá nào trúng mà chưa gục thì mất Chiêu 2','Không cần khắc hệ, Boss cũng bị',`Lượt kế ${F.short} chỉ còn Chiêu 1`);
 else if(e.lock==='D')L.push(`Chiêu 2 của ${by.short} có đòn khóa riêng`,'Lá nào trúng mà chưa gục thì không đổi được',`Lượt kế ${F.short} phải đứng lại chịu đòn`);
 else if(e.x)L.push(`${EL[by.el]} khắc ${EL[F.el]}`,`Chiêu 1 đánh vào lá bị khắc được ${xN()}`,`Đánh ${e.d}, ${F.short} còn ${Math.max(0,f.hp-e.d)} HP`);
 else if(!a.sw&&z.hit)L.push(...(G.nl-Engine.swapCost(G,s.u.findIndex(v=>v.id===z.up))<1?[`Giờ đổi ${up} lên là hết NL, chưa đánh được`]:[`Đổi ${up} lên lúc này chưa lợi bằng`]),`Lượt sau đủ NL: đổi rồi đánh luôn ${z.hit}`);
 else if(a.mv===2)L.push(e.crack?`Đòn này làm giáp ${F.short} tụt ${e.crack}${G.field===2?', nhờ sân Nứt Giáp':''}`:`${F.short} hết giáp rồi, đánh trọn sát thương`,`Giáp nứt rồi thì Chiêu 2 sau đau hơn ${by.plus}`);else L.push('Đánh nhẹ, để dành nước mạnh cho lượt sau');
 if(z.dead&&z.k)L.push(`${by.short} gục mất ${by.ko} điểm, ${up} lên lấy ${F.ko} điểm`);else if(z.k)L.push(`${F.short} yếu rồi, lượt sau hạ được`);
 return{id:by.id,L}};
const openWhy=w=>{const c=C[w.id];open(`<h2>Vì sao?</h2><div class="wy">${w.L.map((t,i)=>`<p><b>${i+1}</b><span class="one">${t}</span></p>`).join('')}</div>`+row(['z',`Xem ${c.short}`],['x','Đã hiểu','go']),1);$('x').onclick=close;$('z').onclick=()=>{open(detail(G.S[0].u.find(u=>u.id===w.id)||fresh(w.id))+row(['b','Quay lại'],['x','Đóng','go']),1);$('x').onclick=close;$('b').onclick=()=>openWhy(w)}};
const counsel=L=>{const s=G.S[0],o=G.S[1],f=o.u[o.active],fn=C[f.id].short;
 if(L[0].j!==undefined){const no=L.find(a=>a.j<0),a=L[0].pick!==undefined?L.find(z=>z.pick):L[0].q>no.q+.1||L[0].e>no.e+.2?L[0]:no,x=look(s.active,0),h=a.j>=0;
  if(h){const O=s.u[a.j],oc=C[O.id],I=C[s.reserve[a.r].id],end=o.pts+oc.ko>=G.k;return{on:'aH',hot:a,n:`Gọi ${I.short} thay ${oc.short}`,w:hotWhy(O,I),then:BEAT[I.el]===C[f.id].el?`Lượt sau ${I.short} lên khắc ${fn}`:'',r:risk(x),p:odds(a),why:{id:I.id,L:[`${oc.short} rời trận, máy không được điểm nào`,end?`Để lại mà gục thì mất ${oc.ko} điểm, thua luôn`:`Để lại mà gục thì mất ${oc.ko} điểm`,BEAT[I.el]===C[f.id].el?`${EL[I.el]} khắc ${EL[C[f.id].el]}: ${I.short} khắc ${fn}`:`${I.short} đầy máu, ${I.hp} HP`,'Mỗi trận chỉ gọi được 1 lần']}}}
  return{on:'aE',n:'Bấm Xong lượt',w:Engine.why(G,'hot')?'Hết việc lượt này':'Để dành lượt gọi dự phòng',r:risk(x),p:odds(a)}}
 const X=L.filter(a=>a.e>=L[0].e-.01&&a.q>=L[0].q-.06).map(a=>{const g=cl(G);if(a.sw)Engine.swap(g,a.i);let f=a.f!==undefined?a.f:a.mv?Bot.charge(g,a.mv):'';/* chỉ khuyên Phóng khi phóng là đủ hạ, không thì để dành */if(f==='burst'&&Engine.preview(g,a.mv).d+g.S[0].ch*TRY.burst<g.S[1].u[g.S[1].active].hp)f='';if(f==='break'){Engine.release(g,f);if(a.mv===1&&!Engine.why(g,'a2'))a={...a,mv:2}}return{a,f,x:look(a.i,a.mv,f)}}),ST=D.jo?.style,suit=z=>!z.x.win&&!!ST&&(ST[0]==='khoa'?!!z.x.e?.lock||!!z.x.e?.mark:ST[0]==='xoay'?z.a.sw&&Engine.fit(G,z.a.i):ST[0]==='thu'?!z.a.mv&&!z.a.sw:!z.a.sw&&!!z.a.mv),val=z=>(z.x.win?1e4:0)+(z.x.e?.d||0)-(z.a.sw?15:0)+(suit(z)?60:0),{a,x,f:fr}=X.sort((p,q)=>val(q)-val(p))[0],n=C[s.u[a.i].id],e=x.e;
 const z=plot(a,fr),me0=C[s.u[s.active].id],u=C[x.u.id],end=o.pts+u.ko>=G.k,dead=!x.win&&(x.unk===undefined?x.w&&x.w.d>=x.u.hp:x.unk>=.5),gain=z.k?C[f.id].ko:0,beat=BEAT[C[f.id].el]===me0.el,bn=s.u.find((v,i)=>i!==s.active&&v.hp>0&&BEAT[C[v.id].el]===C[f.id].el);
 // Để làm gì: nói đúng một mục tiêu
 const w=x.win?'Thắng luôn ván này':x.fin?`Hạ ${fn}, mở trận cuối`:x.bl?`Hạ ${fn}, nhưng máy có thể đỡ`:e?.ko?`Hạ ${fn}, lấy ${C[f.id].ko} điểm`:e?.lock==='C'?`Khóa Chiêu 2 của ${fn}`:e?.lock==='D'?`Giữ chân ${fn}, không cho đổi lá`:!e?a.sw?beat?`Né ${fn} đang khắc ${me0.short}`:`Cất ${me0.short}, cho ${n.short} đỡ đòn`:Engine.canHold(G)?`Đỡ ${TRY.sty.thu.df}, lượt sau đánh +${TRY.sty.thu.cn}`:G.nl>0&&G.fx?.ch?'Giữ sức, tích thêm 1 tầng':'Giữ sức, chờ lượt sau':e.x?`Khắc hệ, đánh ${xN()} được ${e.d}`:!a.sw&&bn&&z.up?`Bào máu, giữ ${C[z.up].short} lại`:a.mv===2&&e.crack?`Phá giáp ${fn} cho đòn sau đau hơn`:`Bào máu ${fn} trước`;
 // Rồi sao nữa
 const ph=z.k?.f==='ult'?'Chiêu Cuối, ':z.k?.f?'Phóng, ':'',t=z.k?z.up?z.dead?`${C[z.up].short} lên kết liễu ${fn}`:`Lượt sau ${ph}đổi ${C[z.up].short} lên kết liễu`:`Lượt sau ${ph}Chiêu ${z.k.mv} kết liễu`:z.hit?`Lượt sau ${C[z.up].short} lên đánh ${z.hit}`:'';
 // Cái giá phải trả
 const rk=x.win?['',0]:x.fin?['Thắng thua nằm ở trận cuối',0]:x.bl?[dead?`Bị đỡ thì ${u.short} dễ gục${end?', là thua':''}`:'Bị đỡ cũng không sao',dead]:dead?end?[`${u.short} gục là thua`,1]:gain&&z.dead?[x.u.hp<u.hp*.7?`Thí ${u.short} yếu máu, đổi ${u.ko} lấy ${gain} điểm`:`${u.short} gục, đổi ${u.ko} lấy ${gain} điểm`,gain<=u.ko]:[`${u.short} dễ gục, mất ${u.ko} điểm`,1]:x.unk!==undefined?['Lá úp lên thay, chưa đáng ngại',0]:[x.w?`Không đáng ngại, ${u.short} còn ${x.u.hp-x.w.d} HP`:'Địch chưa đánh được',0];
 return{...(a.sw?{sw:a.i}:{on:fr?'aF':a.mv?'a'+a.mv:'aE'}),n:fr==='ult'?'CHIÊU CUỐI, giữ chặt nút':fr&&!a.sw?`${fr==='burst'?PN(s.ch):'Phá khóa mở đường'}, rồi Chiêu ${a.mv}`:a.sw&&fr?`Đổi ${n.short}, ${fr==='burst'?'Phóng':'Phá khóa'}, Chiêu ${a.mv}`:a.sw?`Đổi ${n.short} lên${a.mv?`, rồi Chiêu ${a.mv}`:''}`:a.mv?`Chiêu ${a.mv}, ${a.mv===1?n.n1:n.n2}`:Engine.canHold(G)?'Thủ thế, nghỉ đánh một nhịp':'Giữ sức, bấm Xong lượt',
  w,then:t,r:rk,p:odds(a),why:whyOf(a,x,z,fr)}};
const PN=n=>n>=3?'Bùng nổ cuối':'Ép nhịp';
const think=async key=>{await wait(0);const z=Bot.win(G),L=z?[{...z,q:1,e:1}]:await Bot.deep(cl(G),0,Bot.options(G),maybe(),!!meta.tp,()=>adv.key===key&&!G.over);
 if(!L||adv.key!==key||busy||G.cur!==0||G.over)return;let v;
 v=v||counsel(L);v.t=v.n;adv={key,v};draw();prompt()};
let shut='';const cvKey=()=>[run,meta.rv,G.t,G.attacked].join();
const panel=v=>{const e=$('adv'),A=CV()?[]:alerts(),al=!CV()&&A.length>0&&shut!==cvKey(),on=!!CV()||al;e.hidden=!on;$('cv').setAttribute('aria-pressed',!!CV());$('cv').classList.toggle('blink',al);
 const mine=!busy&&G.cur===0&&!G.over;$('play').classList.toggle('cvm',on&&mine);$('play').classList.toggle('cvo',on);if(!on)return;
 e.innerHTML=al?A.map(a=>`<p class="${a[0]?'r':''}"><span>${a[1]}</span></p>`).join(''):v?.n?`<p><b>Nên</b><span>${v.n}</span>${v.p?`<i>${v.p}</i>`:''}</p><p><b>Để</b><span>${v.w}</span>${v.why?'<button class="why">Vì sao?</button>':''}</p>${v.then?`<p><b>Rồi</b><span>${v.then}</span></p>`:''}${v.r[0]?`<p class="${v.r[1]?'r':''}"><b>Rủi ro</b><span>${v.r[0]}</span></p>`:''}`:`<p class="w">${G.over?'Hết ván':v?.wait?'Cố vấn đang tính':'Cố vấn đợi tới lượt bạn'}</p>`;e.querySelectorAll('span').forEach(fit)};
const advice=()=>{if(!CV()&&(meta.jo||meta.tp||D.nohint||G.t>3)&&meta.help!==G.t)return null;const s=G.S[0],key=[run,meta.rv,CV(),G.S[1].active,G.S[1].u.map(u=>u.hp+'/'+u.r),s.ch,s.rz,G.t,G.nl,G.swapped,G.attacked,G.hotted,s.active,s.u.map(u=>u.id+u.hp)].join();if(adv.key===key)return adv.v;
 const o=G.S[1],f=o.u[o.active],fn=C[f.id].short,un=C[s.u[s.active].id].short;let v;
 if(CV()||meta.help===G.t){if(CV())meta.cv=1;adv={key,v:{wait:1}};think(key);return adv.v}
 if(G.attacked||G.hotted){const h=!Engine.why(G,'hot')&&Bot.hot(G);v=h?{on:'aH',t:`Gọi thay ${C[s.u[h.j].id].short}`}:{on:'aE',t:'Bấm Xong lượt'}}
 else{const z=Bot.win(G),p=z||Bot.tip(G,maybe(),!!meta.tp),fr=p.sw||!p.mv?'':z?z.f:Bot.charge(G,p.mv)==='burst'&&Engine.preview(G,p.mv).d+s.ch*TRY.burst<f.hp?'':Bot.charge(G,p.mv);
  if(p.sw){const n=C[s.u[p.i].id],x=BEAT[n.el]===C[f.id].el,b=BEAT[C[f.id].el]===C[s.u[s.active].id].el;v={sw:p.i,t:`Đổi ${n.short} lên`}}
  else if(fr==='ult')v={on:'aF',t:'Giữ chặt CHIÊU CUỐI'};
  else if(fr)v={on:'aF',t:`${fr==='burst'?PN(s.ch):'Phá khóa'}, rồi Chiêu ${p.mv}`};
  else if(p.mv){const d=Engine.preview(G,p.mv);v={on:'a'+p.mv,t:Engine.sure(G,1,d.d)?`Chiêu ${p.mv} hạ gục`:p.mv===1&&d.x?'Chiêu 1 khắc hệ':p.mv===2&&d.d<=Engine.preview(G,1).d&&C[s.u[s.active].id].lock?(C[s.u[s.active].id].lock==='D'?'Chiêu 2 giữ chân':'Chiêu 2 khóa địch'):p.mv===2&&f.r>0?'Chiêu 2 phá giáp':`Đánh Chiêu ${p.mv}`}}
  else v={on:'aE',t:Engine.canHold(G)?'Thủ thế một nhịp':'Giữ sức, Xong lượt'}}
 adv={key,v};return v};
const peril=()=>{if(G.attacked||G.hotted)return null;const m=!Engine.why(G,'a2')?2:!Engine.why(G,'a1')?1:0,ko=[1,2].find(k=>!Engine.why(G,'a'+k)&&danger(k)?.ko);return danger(ko||m)};
// Đánh xong: nhắc 1 lần rằng Gọi dự phòng chỉ thay lá đang chờ, rồi tự dọn
let noted='';
const done1=()=>{const id=run+'-'+meta.rv+'-'+G.t;if(Engine.why(G,'hot')||noted===id)return'Bấm Xong lượt';noted=id;
 setTimeout(()=>{if(noted===id&&!busy&&G.cur===0&&!G.over&&run+'-'+meta.rv+'-'+G.t===id)say('Bấm Xong lượt')},2600);return'Gọi thay lá Dự bị'};
const peT=x=>x.bl?`Bị đỡ thì đòn kế ${x.d}, ${C[x.u.id].short} còn ${x.u.hp}`:x.unk?`Hạ ${C[x.f.id].short} thì lá úp lên, dễ mất ${C[x.u.id].short}`:x.ko?`Hạ ${C[x.f.id].short} thì ${C[x.v.id].short} lên, đòn kế ${x.d}`:`${C[x.v.id].short} đòn kế ${x.d}, ${C[x.u.id].short} còn ${x.u.hp}`;
const prompt=()=>{const a=!busy&&advice();say(G.attacked||G.hotted?done1():CV()?'Lượt của bạn':a?.t?a.t:'Lượt của bạn')};
// Mất lá này là thua: hỏi lại 1 lần mỗi lượt trước khi đánh
let warned='';
const guard=(m,ok)=>{const x=!meta.tp&&meta.jo!==3&&!D.nohint&&!G.attacked&&!G.hotted&&danger(m),id=meta.rv+'-'+G.t,alt=G.S[0].u.some((u,i)=>i!==G.S[0].active&&!Engine.why(G,'swap',i));
 if(!x||x.bl||!x.lose||!alt||warned===id)return ok();warned=id;
 open(`<h2>Khoan, nguy hiểm!</h2>${x.unk?`<p class="mv">Hạ ${C[x.f.id].short} thì một <b>lá úp</b> lên thay.</p><p class="mv">${C[x.u.id].short} còn <b>${x.u.hp}</b> HP, dễ gục trong 1 đòn.</p>`:`<p class="mv"><b>${C[x.v.id].short}</b> sẽ đánh lại.</p><p class="mv">Đòn kế <b>${x.d}</b>, ${C[x.u.id].short} chỉ còn <b>${x.u.hp}</b> HP.</p>`}<p class="mv">Mất lá này là thua.</p>`+row(['x','Nghĩ lại'],['y','Vẫn làm','go']));$('x').onclick=close;$('y').onclick=()=>{close();ok()}};
const anim=(p,k)=>{const a=$('ac'+p);a.classList.remove('up','dn','fx1','inn');void a.offsetWidth;a.classList.add(k)};
const fly=(p,t)=>{const s=document.createElement('span');s.className='fly';s.textContent=t;$('ac'+p).append(s)};
const who=p=>{const s=G.S[p];return C[s.u[s.active].id].short};
const alive=r=>r===run&&G;

const doSwap=async(i,r)=>{const p=G.cur;if(!p)did('turn',{i,sw:true});const e=Engine.swap(G,i);keep();draw();anim(p,'inn');sfx[C[G.S[p].u[G.S[p].active].id].tier==='Boss'?'boss':'in']();note(`${p?'Máy':'Bạn'} đổi ${who(p)} lên`);say(`${p?'Máy':'Bạn'} đổi ${who(p)} lên`);if(e.pierce){await wait(600);if(!alive(r))return;say('Phá Vảy: giáp đối thủ −10')}};
// Phóng Tích Tụ
const doRel=async(how,r)=>{const p=G.cur,w=p?'Máy':'Bạn',e=Engine.release(G,how);cnt(p,how==='burst'?'bu':'br');if(!p)did('turn',{f:how});const x=how==='burst'?`${w} phóng ${e.n} tầng, đòn này +${e.add}`:`${w} phá thế: ${e.free?'gỡ khóa, ':''}giáp địch −${e.crack}`;note(x,1);keep();draw();sfx.boss();say(`${p?'Máy: ':''}${how==='burst'?`${PN(e.n)} +${e.add}`:'Phá khóa mở đường'}`);await wait(p?1100:700)};
// Hợp Thể: đúng 1 lá cứu được thì tự gọi; từ 2 lá trở lên thì người chơi chọn
// Lần đầu gặp Lật kèo, Hợp Thể thì dừng lại giảng bằng đúng số của trận, sau đó chạm nhãn để xem lại. D.hd: đã giảng
const ba=(t,l,L,tip)=>`<h2>${t}</h2><p class="one" style="white-space:nowrap">${l}</p><div class="wy">${L.map((x,i)=>`<p><b>${i+1}</b><span class="one">${x}</span></p>`).join('')}</div><p class="les up">${tip}</p>`;
const giang=(k,h)=>new Promise(ok=>{if((D.hd=D.hd||{})[k])return ok();D.hd[k]=1;save();open(h+row(['x','Đã hiểu','go']));$('x').onclick=()=>{close();ok()}});
const gRl=p=>{const n=G.S[1-p].pts-G.S[p].pts;return p?ba('Máy Lật kèo!',`Máy đang thua ${n} điểm nên được gỡ`,[`Lượt tới của máy: đòn của máy +${RALLY.atk}`,`Lượt bạn sau đó: đòn của bạn −${RALLY.def}`,'Rồi hết, máy không có lần hai'],'Trụ qua hai lượt đó là máy hết gỡ'):ba('Bạn được Lật kèo!',`Bạn đang thua ${n} điểm nên được gỡ`,[`Lượt tới của bạn: đòn của bạn +${RALLY.atk}`,`Lượt máy sau đó: đòn của máy −${RALLY.def}`,'Rồi hết, mỗi trận một lần'],'Lượt tới nhớ ra đòn, bỏ qua là phí')};
const gHt=(p,g,a,t,h0,h1,gh)=>p?ba('Máy Hợp Thể!',`${a} đánh ${g.cut+g.d}, ${t} chỉ còn ${h0} HP`,[`Máy gọi một lá ra đỡ bớt ${g.cut}`,`${t} trụ lại, còn ${h1} HP`,'Máy hết lượt gọi trong trận này'],'Lần sau hạ là hạ hẳn'):ba('Hợp Thể!',`${a} đánh ${g.cut+g.d}, ${t} chỉ còn ${h0} HP`,[`${C[g.id].short} nhảy ra đỡ bớt ${g.cut}`,`${t} trụ lại, còn ${h1} HP`,`${C[g.id].short} mất máu thay, còn ${gh} HP`],'Chỉ có khi sắp thua, mỗi trận một lần');
const caoTrao=()=>{open(`<h2>Lật kèo là gì?</h2><div class="lu"><b>Khi nào</b><p>Vừa mất lá mà thua từ 2 điểm.</p><b>Được gì</b><p>Lượt mình: đòn +${RALLY.atk}.<br>Lượt địch sau đó: đòn nó −${RALLY.def}.</p></div><p class="les">Mỗi bên một lần một trận</p>`+row(['x','Đã hiểu','go']),1);$('x').onclick=close};
$('mal').onclick=e=>{if(/Lật kèo|lật kèo|Hợp Thể/.test(e.target.closest('i')?.textContent||''))caoTrao()};
const askGuard=(L,m)=>new Promise(ok=>{const a=G.S[1].u[G.S[1].active],u=G.S[0].u[G.S[0].active],raw=Engine.preview(G,m).d,un=g=>g.from==='bench'?G.S[0].u[g.i]:G.S[0].reserve[g.i];let k;
 open(`<h2>Hợp Thể: gọi ai đỡ?</h2><p>${C[a.id].short} đánh ${raw}, ${C[u.id].short} còn ${u.hp} HP</p><p class="one" style="white-space:nowrap">Khắc địch đỡ ${TRY.guard.good}, thường ${TRY.guard.mid}, bị khắc ${TRY.guard.bad}</p><p class="les bad">Gọi 1 lần, không gọi là gục</p><div class="pick p4">${L.map((g,i)=>`<div class="pc">${card(un(g),{at:`data-i="${i}"`})}<div class="nu"><span>Đỡ <b>${g.cut}</b></span><span class="${g.live?'k':'d'}">${g.live?'Trụ, còn '+g.left:'Vẫn gục'}</span><span>Nó còn ${g.hp}</span></div></div>`).join('')}</div><p id="wy">Chọn 1 lá</p>`+row(['x','Chịu mất lá'],['y','Chọn người đỡ','go']));$('y').disabled=true;
 $('box').onclick=e=>{const b=e.target.closest('.card');if(b){k=+b.dataset.i;const g=L[k],n=C[g.id];$('box').querySelectorAll('.card').forEach(x=>x.classList.toggle('sel',x===b));$('wy').textContent=g.kind==='good'?'Đỡ mạnh nhất':g.kind==='bad'?'Đỡ ít, mất 1 NL':'Đỡ vừa';$('y').textContent=`Gọi ${n.short} đỡ`;fit($('y'));fit($('wy'));$('y').disabled=false}
  else if(e.target.id==='x'||e.target.id==='y'&&k!==undefined){const g=e.target.id==='y'?L[k]:null;$('box').onclick=null;close();ok(g)}}});
const doAtk=async(m,r)=>{let gu;if(G.cur===1){const L=Engine.guards(G,m),ok=L.filter(g=>g.live);if(ok.length>1){(D.hd=D.hd||{}).ht0=1;save()}gu=ok.length>1?await askGuard(L,m):ok[0]||null;if(!alive(r))return;const s=G.S[0];if(!G.ult&&!ok.length&&G.fx?.mg&&!s.mg&&Engine.last(G,0)&&Engine.preview(G,m).d>=s.u[s.active].hp){say('Hết người đỡ');await wait(900);if(!alive(r))return}}
 const p=G.cur,c=C[G.S[p].u[G.S[p].active].id];if(!p)did('turn',{i:G.S[0].active,mv:m});if(!G.ult){anim(p,p?'dn':'up');say(m===1?c.n1:c.n2);await wait(230);if(!alive(r))return}
 const tn=who(1-p),r0=G.S[1-p].u[G.S[1-p].active].r,v0=G.S[1-p].u[G.S[1-p].active],h0=v0.hp,had=G.S[p].cf,e=Engine.attack(G,m,gu),an=who(p);meta.log=meta.log||{};{const k=p+C[G.S[p].u[G.S[p].active].id].id,z=meta.log[k]=meta.log[k]||[0,0];z[0]+=Math.min(e.d,h0);z[1]+=e.ko?1:0}if(p&&e.ko)meta.last={m:m===1?c.n1:c.n2,a:C[G.S[1].u[G.S[1].active].id].short,d:e.d,b:C[v0.id].short,h:h0};if(had)cnt(p,'cf');if(had&&e.ko)cnt(p,'cfk');
 if(e.guard){cnt(1-p,e.guard.kind);note(p?`${C[e.guard.id].short} Hợp Thể, đỡ ${e.guard.cut} cho ${tn}`:`Máy Hợp Thể: 1 lá úp đỡ ${e.guard.cut}`,1);if(e.guard.kind==='bad')note(`${p?'Bạn':'Máy'} mất nhịp, lượt kế −1 NL`)}
 meta.fin=`${an} ${m===1?c.n1:c.n2} −${e.d}`;note(`${an} ${e.ult?`tung CHIÊU CUỐI ${c.n2}`:`dùng ${m===1?c.n1:c.n2}`}${had?' (Phản Công)':''}: ${tn} mất ${e.d} HP, ${e.ko?'bị hạ':'còn '+v0.hp}`,e.ko||e.burst||had,`${an} ${e.ko?'hạ':'đánh'} ${tn}, −${e.d}`);if(e.counter)note(`${tn} chưa gục, ${p?'bạn':'máy'} được Phản Công Dứt Điểm`,1);if(e.drop)note(`${p?'Bạn':'Máy'} mất ${e.drop} tầng Tích Tụ`);if(e.rally)note(`${p?'Bạn':'Máy'} lật kèo: đánh +${RALLY.atk}, đỡ ${RALLY.def}`,1);
 if(G.promote===0)mark('pro');keep();if(e.guard){sfx.boss();say(p?`Gọi ${C[e.guard.id].short} đỡ ${e.guard.cut}`:`Máy gọi lá úp đỡ ${e.guard.cut}`);await wait(1000);if(!alive(r))return;await giang('ht'+(1-p),gHt(1-p,e.guard,c.short,C[v0.id].short,h0,v0.hp,e.guard.hp));if(!alive(r))return}if(e.ult){await Ult.shoot({...uo(p),end:e.ko?c.el:'nut',dmg:e.d,back:e.counter?TRY.counter:0});if(!alive(r))return}draw();if(!e.ult){anim(1-p,'fx1');fly(1-p,'−'+e.d);e.x?sfx.x2():sfx.hit()}
 say(e.ko?`${tn} bị hạ, ${p?'máy':'bạn'} được ${C[G.S[1-p].u[G.S[1-p].active].id].ko} điểm`:`${e.mark?'Trúng dấu! ':e.x?'Khắc hệ! ':''}${tn} ${e.crack?`nứt giáp ${r0} → ${r0-e.crack}`:`mất ${e.d} HP`}${e.lock?`, bị ${e.lock==='D'?'khóa đổi':'khóa Chiêu 2'}${e.mk?', dính dấu':''}`:''}`);
 if(e.ko)sfx.ko();await wait(e.ko?1200:950);if(e.counter&&alive(r)){say(p?`Phản Công ngay +${TRY.counter}`:'Coi chừng ăn phản');await wait(1500)}if(e.rally&&alive(r)){sfx.boss();say(p?`Lật kèo ngay +${RALLY.atk}`:'Máy lật kèo, thủ đi');await wait(1500);if(alive(r)&&!G.over)await giang('rl'+(1-p),gRl(1-p))}};
// Chiêu Cuối: màu tia và kiểu kết liễu theo hệ lá đánh, hồn đồng đội đã gục chỉ để nhìn
const UC={H:'#ff5a36',P:'#eef6ff',A:'#ffb43a',W:'#4a92ff'},uo=p=>{const s=G.S[p];return{from:()=>$('ac'+p),to:()=>$('ac'+(1-p)),up:!p,play:$('play'),color:UC[C[s.u[s.active].id].el],souls:s.u.map((u,i)=>({u,i})).filter(z=>z.i!==s.active&&z.u.hp<=0).map(z=>({c:UC[C[z.u.id].el],el:()=>$('l'+p).querySelector(`.card[data-i="${z.i}"]`)})),src:()=>[...$('i'+p).querySelectorAll('.nl i.f,.tt i.f'),...(p?[]:$('aF').querySelectorAll('.tt i.f'))]}};
const doUlt=async r=>{const p=G.cur;if(p){say('Máy tung CHIÊU CUỐI');await Ult.cast(uo(1),1.5);if(!alive(r))return Ult.stop()}else say('CHIÊU CUỐI');const e=Engine.release(G,'ult');draw();cnt(p,'ul');if(!p)did('turn',{f:'ult'});note(`${p?'Máy':'Bạn'} dồn ${e.n} tầng và ${TRY.ult.nl} NL, +${e.add}`,1);await doAtk(2,r)};
const doPro=async(i,r)=>{const p=G.promote;if(!p)did('pro',{pro:i});const e=Engine.doPromote(G,i);note(`${who(p)} lên thay`);keep();draw();anim(p,'inn');sfx[C[G.S[p].u[G.S[p].active].id].tier==='Boss'?'boss':'in']();say(`${who(p)} ra sân`+(e.pierce?', Phá Vảy!':''));await wait(850)};
// Soi từng lá có thể lên thay: hạ được địch không, chịu nổi đòn kế không, gục thì mất gì. Không đọc lá úp
const proInfo=()=>{const s=G.S[0],o=G.S[1],f=o.u[o.active];return s.u.map((u,i)=>{if(u.hp<=0)return null;const g=cl(G);Engine.doPromote(g,i);turnOver(g);const L=[];
  for(const m of[1,2])for(const b of['','ult','burst']){if(b==='ult'&&m!==2)continue;const q=cl(g);if(b){if(Engine.why(q,b))continue;Engine.release(q,b)}if(!Engine.why(q,'a'+m))L.push(Engine.preview(q,m).d)}
  const d=Math.max(0,...L),t=strike(1,f,u,u.r,false,false);return{i,id:u.id,d,m:[1,2].map(m=>Engine.why(g,'a'+m)?'–':Engine.preview(g,m).d),t,kill:L.some(x=>Engine.sure(g,1,x)),may:d>=f.hp,left:Math.max(0,f.hp-d),live:u.hp-t,ko:C[u.id].ko,end:o.pts+C[u.id].ko>=G.k,x:BEAT[C[u.id].el]===C[f.id].el}})};
const proTip=async()=>{const S=G,I=proInfo(),L=await Bot.deep(cl(G),0,I.filter(Boolean).map(z=>({pro:z.i})),maybe(),!!meta.tp,()=>G===S&&G.promote===0,14,26),e=q('#box .cvt');if(!L||!e)return;meta.cv=1;
 // Các lá đánh thử ngang ngửa thì phân xử đúng thứ tự 3 hàng trên bảng: hạ được, chịu được, gục mất ít; sau cùng mới tới đánh đau
 const rank=z=>(z.kill?8:0)+(z.live>0?4:0)+(z.end?0:2)+z.d/1e3,a=L.filter(a=>a.q>=L[0].q-.15&&a.e>=L[0].e-.35).sort((x,y)=>rank(I[y.pro])-rank(I[x.pro]))[0],z=I[a.pro],n=C[z.id].short,fn=C[S.S[1].u[S.S[1].active].id].short,al=I.filter(Boolean);
 e.textContent=`Nên chọn ${n}: ${al.length<2?'chỉ còn lá này':z.kill?`lên là hạ ${fn}`:z.may?`đủ hạ ${fn}, coi chừng bị đỡ`:z.live>0&&al.some(y=>y!==z&&y.live<=0)?'chịu được đòn kế':!z.end&&al.some(y=>y!==z&&y.end)?`gục chỉ mất ${z.ko} điểm`:z.x?`khắc hệ, đánh ${z.d}`:z.live>0?`trụ được, đánh ${z.d}`:`đánh được ${z.d} trước đã`}`;fit(e);
 q(`#box .pt3 .card[data-i="${z.i}"]`)?.insertAdjacentHTML('beforeend','<span class="st"><span class="tag ok">Nên chọn</span></span>')};
// Xem kỹ một lá rồi quay lại đúng bảng đang chọn
const peek=u=>{const B=$('box'),old=[...B.childNodes],f=B.onclick,hb=B.className;B.onclick=null;open(detail(u)+row(['pk','Quay lại','go']));$('pk').onclick=e=>{e.stopPropagation();B.replaceChildren(...old);B.className=hb;B.onclick=f;const w=q('#box .cvt'),v=$('cvp');if(w&&/đang tính/.test(w.textContent)){w.hidden=true;if(v)v.disabled=false}}};
const LK={C:'Chiêu 2',D:'Đổi lá','':'Không'};
const askPro=()=>new Promise(ok=>{const s=G.S[0],o=G.S[1],f=o.u[o.active],fn=C[f.id].short,I=proInfo(),A=I.filter(Boolean),td=(t,c)=>`<span class="${c}">${t}</span>`;
 open(`<h2>Chọn lá lên thay</h2><p class="one" style="white-space:nowrap">Đối diện: ${C[f.id].name}, hệ ${EL[C[f.id].el]}, ${f.hp} HP</p>${s.rl===1?`<p class="les cvl">Lật kèo: lượt kế đánh +${RALLY.atk}, đỡ ${RALLY.def}</p>`:''}${meta.mem?`<p class="les">${meta.mem}</p>`:''}<p class="les">Nhìn từ trên xuống, hàng 1 quan trọng nhất</p><div class="pt3" style="--n:${A.length}"><i></i>${A.map(z=>card(s.u[z.i],{at:`data-i="${z.i}"`})).join('')}
<b>1. Hạ được địch?</b>${A.map(z=>z.kill?td('Hạ luôn','k'):z.may?td('Dễ bị đỡ','d'):td(`Đánh ${z.d}`,'')).join('')}
<b>Chiêu 1 / 2</b>${A.map(z=>td(z.m.join(' / '),'')).join('')}
<b>Khóa địch</b>${A.map(z=>td(LK[C[z.id].lock],'')).join('')}
<b>2. Chịu nổi đòn?</b>${A.map(z=>z.kill?td('Khỏi ăn đòn','k'):z.live>0?td(`Còn ${z.live} HP`,''):td('Sẽ gục','d')).join('')}
<b>3. Gục mất gì?</b>${A.map(z=>z.end?td('Thua luôn','d'):td(`${z.ko} điểm`,'')).join('')}</div><p class="les cvl cvt" hidden>Cố vấn đang tính</p><p id="wy">Chạm lá để chọn, chạm lần nữa để xem chiêu</p>`+row(['cvp','Cố vấn'],['y','Lên sân','go']));$('box').querySelectorAll('.pt3 span:not([class^=c]),.pt3>span').forEach(e=>e.parentNode.classList.contains('pt3')&&fit(e));
 const ask=()=>{q('#box .cvt').hidden=false;$('cvp').disabled=true;proTip()};$('cvp').onclick=ask;if(meta.jo>1)$('cvp').style.display='none';if(CV())ask();
 $('y').disabled=true;let k;const K=A.find(z=>z.kill);
 $('box').onclick=e=>{const b=e.target.closest('.card');if(b&&k===+b.dataset.i)return peek(s.u[k]);if(b){k=+b.dataset.i;const z=I[k];$('box').querySelectorAll('.card').forEach(x=>x.classList.toggle('sel',x===b));$('wy').textContent=z.kill?`${C[z.id].short} lên là hạ ${fn}`:K?`Chưa hạ được ${fn}, ${C[K.id].short} thì được`:why2(s.u[k],f);fit($('wy'));$('y').disabled=false}else if(e.target.id==='y'&&k!==undefined){$('box').onclick=null;close();ok(k)}}});

const score=()=>`<div class="sc">${[0,1].map(p=>`<span class="pt">${p?'Máy':'Bạn'} ${pips(p)} ${Math.min(G.k,G.S[p].pts)}/${G.k}</span>`).join('')}</div>`;
// Thống kê từng lá: [ra đội, thắng, bạn chọn, tổng sát thương, số lần hạ gục, số ván có đo sát thương]
const tally=(h,log)=>{D.st=D.st||{};[['a',h.w],['b',!h.w]].forEach(([k,w],p)=>h[k].forEach(id=>{const s=D.st[id]=D.st[id]||[0,0,0,0,0,0],z=log?.[p+id];s[0]++;s[1]+=w?1:0;s[2]+=p?0:1;if(log){s[3]+=z?z[0]:0;s[4]+=z?z[1]:0;s[5]++}}))};
if(!D.st){D.st={};D.hist.forEach(h=>tally(h));save()}
const total=()=>{const n=Object.entries(meta.log||{}).reduce((a,[k,z])=>a+(k[0]==='0'?z[0]:0),0),f=meta.fin;return`<p class="mv">Tổng lực đội: <b>${n}</b></p>${f?`<p class="mv one" style="white-space:nowrap">Đòn cuối: <b>${f}</b></p>`:''}`};
const XS=x=>[['Bứt phá','bu'],['Phá thế','br'],['Thủ thế','th'],['Chiêu Cuối','ul'],['Phản Công','cf'],['Phản Công hạ được','cfk']].map(([n,k])=>[n,x[0][k]||0,x[1][k]||0]);
const stats=()=>{const L=Object.entries(D.st).filter(([i])=>C[i]).sort((a,b)=>(b[1][5]?b[1][3]/b[1][5]:0)-(a[1][5]?a[1][3]/a[1][5]:0));
 open(`<h2>Thống kê lá</h2><p>Thắng và sát thương tính cả hai bên</p><table><tr><th>Lá</th><th>Bạn chọn</th><th>Thắng</th><th>Đau/ván</th></tr>${L.map(([i,s])=>`<tr class="${FLAGS.watch_balance.includes(i)?'wt':''}"><td>${C[i].short}</td><td>${s[2]}</td><td>${Math.round(100*s[1]/s[0])}%</td><td>${s[5]?Math.round(s[3]/s[5]):'–'}</td></tr>`).join('')}</table>${D.xs?`<table><tr><th>Cao trào</th><th>Bạn</th><th>Máy</th></tr>${XS(D.xs).map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td></tr>`).join('')}</table>`:''}`+row(['x','Đóng'],['cp','Chép bảng','go']),1);$('x').onclick=close;
 $('cp').onclick=()=>navigator.clipboard.writeText('Lá | ra đội | bạn chọn | thắng | sát thương/ván | hạ gục\n'+L.map(([i,s])=>`${C[i].name}${FLAGS.watch_balance.includes(i)?' (theo dõi)':''} | ${s[0]} | ${s[2]} | ${Math.round(100*s[1]/s[0])}% | ${s[5]?Math.round(s[3]/s[5]):'-'} | ${s[4]}`).join('\n')+(D.xs?'\nCao trào | bạn | máy\n'+XS(D.xs).map(x=>x.join(' | ')).join('\n'):'')).then(()=>$('cp').textContent='Đã chép',()=>$('cp').textContent='Không chép được')};
const lines=L=>`<div class="lg">${L.map(([t,x,h])=>`<p class="${h?'h':''}"><b>L${t}</b><span>${x}</span></p>`).join('')}</div>`;
const climax=()=>{const L=(meta.lg||[]).filter(x=>x[2]).slice(-4);return L.length?lines(L.map(x=>[x[0],`<i class="one">${x[3]||x[1]}</i>`,0])):''};
// ===== Lượt quyết định: chấm lại từng lựa chọn của mình, chỉ dùng những gì lúc đó nhìn thấy =====
const DUE=.07,BAD=.15;// lệch dưới DUE là chuẩn, từ BAD là lỡ
const at=(g,M,fn)=>{const a=G,b=meta;G=g;meta=M;try{return fn()}finally{G=a;meta=b}};
const ways=c=>{const g=c.G;if(c.k==='pro')return g.S[0].u.map((u,i)=>u.hp>0?{pro:i}:null).filter(Boolean);
 return Bot.options(g).map(o=>{const a={i:o.i,mv:o.mv,sw:!!o.sw,f:''};if(!a.mv)return a;const x=cl(g);if(a.sw)Engine.swap(x,a.i);let f=Bot.charge(x,a.mv);if(f==='burst'&&Engine.preview(x,a.mv).d+x.S[0].ch*TRY.burst<x.S[1].u[x.S[1].active].hp)f='';if(f==='break'){Engine.release(x,f);if(!Engine.why(x,'a2'))a.mv=2}a.f=f;return a})};
const same=(a,b)=>a.pro!==undefined?a.pro===b.pro:a.i===b.i&&a.mv===b.mv&&a.f===b.f;
const playOut=(g,a)=>{if(a.pro!==undefined){Engine.doPromote(g,a.pro);Engine.end(g)}
   else{const lk=g.S[0].u[g.S[0].active].nosw;if(a.sw)Engine.swap(g,a.i);if(a.f&&!Engine.why(g,a.f))Engine.release(g,a.f);if(a.mv&&!Engine.why(g,'a'+a.mv))Engine.attack(g,a.mv);if(g.fin)Engine.settle(g);if(!g.over){if(g.promote!==null)Engine.doPromote(g,Bot.promote(g));const h=!lk&&Bot.hot(g);if(h)Engine.hot(g,h.j,h.r);Engine.end(g)}}
   while(!g.over&&g.t<60)Bot.step(g,Bot.plan(g,4));};
const grade=async(c,M,ok,N=[200,900])=>{const g0=c.G,ids=at(g0,M,maybe),me=c.k==='pro'?c.a:{i:g0.S[0].active,mv:0,sw:false,f:'',...c.a};let L=[];ways(c).forEach(a=>{if(!L.some(b=>same(a,b)))L.push(a)});
 let m=L.find(a=>same(a,me));if(!m)L.push(m=me);L.forEach(a=>{a.w=a.c=0});let t0=Date.now();
 const go=async(a,n)=>{while(n--){const g=Bot.copy(g0,0,ids,false);playOut(g,a);a.c++;if(g.over&&g.over.win===0)a.w++;
   if(Date.now()-t0>12){await new Promise(r=>setTimeout(r));t0=Date.now();if(!ok())return false}}return true},q=a=>a.w/a.c;
 for(const a of L)if(!await go(a,N[0]))return null;const S=L.slice().sort((a,b)=>q(b)-q(a)).slice(0,3);if(!S.includes(m))S.push(m);for(const a of S)if(!await go(a,N[1]))return null;
 const b=S.sort((x,y)=>q(y)-q(x))[0],O=L.filter(a=>a!==b).map(q).sort((x,y)=>x-y),mid=O.length?O[O.length>>1]:q(b),lose=q(b)-q(m),best=lose<DUE?m:b;
 // Đang có nước thắng chắc mà bấm đúng nó thì ai cũng thấy, không tính là lượt quyết định
 const w=c.k==='turn'&&Bot.win(g0),easy=!!w&&q(m)>.99,say=a=>at(g0,M,()=>{if(a.pro===undefined){const v=counsel([{...a,q:1,e:1}]);return{n:v.n,w:v.w}}
   const z=proInfo()[a.pro],fn=C[g0.S[1].u[g0.S[1].active].id].short;return{n:`Cho ${C[z.id].short} lên thay`,w:z.kill?`Lên là hạ ${fn}`:z.may?`Đủ sức hạ ${fn}`:z.x?`Khắc hệ, đánh ${z.d}`:z.live>0?'Chịu được đòn kế':`Gục chỉ mất ${z.ko} điểm`}});
 return{all:L.map(a=>({a,q:q(a)})),b,say,c,am:lose<DUE?m:b,t:c.t,k:c.k,me:say(m),best:say(best),q:q(m),bq:q(b),mid,lose,big:q(b)-mid,easy,one:L.length<2}};
const pc=x=>Math.max(1,Math.min(99,Math.round(x*100)))+'%',mk3=z=>z.lose<DUE?['Chuẩn','ok']:z.lose<BAD?['Tạm được','']:['Lỡ','no'];
const tagOf=z=>{const[a,b]=mk3(z);return`<em class="gd ${b}">${a}</em>`};
// Đi đúng nước a rồi thì lá úp nào của máy làm mình khổ nhất: thử lần lượt từng lá máy có thể đang cầm
const outs=async(z,M,ok)=>{const g0=z.c.G,o=g0.S[1],H=o.u.map((u,i)=>i!==o.active&&u.hp>0?i:-1).filter(i=>i>=0);if(!H.length)return[];
 const ids=at(g0,M,maybe),seen=o.u.filter((u,i)=>!H.includes(i)).map(u=>u.id),L=[];let t0=Date.now();
 for(const id of ids){if(!Engine.legalTeam([...seen,id]))continue;let w=0;for(let n=0;n<320;n++){let g;for(let k=0;k<12;k++){g=Bot.copy(g0,0,ids,false);g.S[1].u[H[0]]=Engine.unit(id);const T=[...g.S[1].u,...g.S[1].reserve].map(u=>u.id);if(new Set(T).size===T.length&&Engine.legalTeam(T))break}
   playOut(g,z.am);if(g.over&&g.over.win===0)w++;if(Date.now()-t0>12){await new Promise(r=>setTimeout(r));t0=Date.now();if(!ok())return null}}L.push({id,q:w/320})}
 return L.sort((a,b)=>a.q-b.q)};
const recap=async(M,win,ok)=>{const e=()=>$('kh'),L=(M.cp||[]).filter(c=>c.k==='turn'||c.a),Z=[];
 for(const c of L){if(e())e().firstChild.textContent=`Đang chấm lại ván, lượt ${c.t}`;const z=await grade(c,M,ok);if(!z)return;Z.push(z)}
 const R=Z.filter(z=>!z.one);if(!R.length){e()?.remove();return Z}
 const F=R.filter(z=>!z.easy),wrong=F.slice().sort((a,b)=>b.lose-a.lose)[0],big=F.slice().sort((a,b)=>b.big-a.big)[0],z=wrong&&wrong.lose>=(win?.25:DUE)?wrong:big,good=R.filter(z=>z.lose<DUE).length;
 const li=(a,b)=>`<p><b>${a}</b><span class="one">${b}</span></p>`,none=!z||z.big<.08&&z.lose<DUE;
 const html=none?`<h3>Không có lượt nào quyết định</h3><p class="one">${win?'Bạn giữ thế tốt từ đầu tới cuối':'Bạn không lỡ lượt nào, kèo này khó'}</p>`
  :`<h3>Lượt quyết định: Lượt ${z.t}${tagOf(z)}</h3><div class="wy fw">${li('Bạn đi',z.me.n)}${z.lose<DUE?li('Để',z.me.w)+li('Thắng',`Cơ hội ${pc(z.q)}, đi khác thường còn ${pc(z.mid)}`):li('Nên',z.best.n)+li('Để',z.best.w)+li('Thắng',`Cơ hội ${pc(z.q)}, đi nước nên là ${pc(z.bq)}`)}</div>`;
 const O=none?[]:await outs(z,M,ok);if(!O)return;M.Z=Z;M.O=O;M.key=none?null:z;const put=()=>{const d=e();if(!d)return;d.innerHTML=html+(O.length?`<button class="b" id="ko">${z.bq>.96?'Máy gần như hết cửa. Xem từng lá úp':`Máy còn ${pc(1-z.bq)} cửa thắng. Sợ nhất lá nào?`}</button>`:'')+`<button class="b" id="kv">Cả ván chuẩn ${good}/${R.length} lần chọn. Xem từng lượt</button>`;d.querySelectorAll('.one').forEach(fit);fit($('kv'));const back=()=>{const old=[...$('box').childNodes];return()=>{$('box').replaceChildren(...old);$('box').scrollTop=0}};
  if($('ko')){fit($('ko'));$('ko').onclick=()=>{const bk=back(),S=M.end.S,ko=S[1].u.filter(u=>u.hp<=0).map(u=>C[u.id].short),g=z.c.G.S[1],real=g.u.filter((u,i)=>i!==g.active&&u.hp>0).map(u=>u.id),T=O.slice(0,5),row1=x=>`<div class="${x.q<.5?'no':''}"><span class="one">${C[x.id].short}</span><i><u style="width:${Math.round(x.q*100)}%"></u></i><b>${pc(x.q)}</b></div>`;
   const thu=O.filter(x=>x.q<.5).length,rs=O.filter(x=>real.includes(x.id));
   open(`<h2>Máy còn cửa nào?</h2><p class="one" style="white-space:nowrap">Lượt ${z.t}, bạn đi đúng: ${z.best.n}</p><p class="les">${thu?`${thu}/${O.length} lá úp làm bạn dễ thua`:'Máy úp lá nào bạn cũng trên cơ'}</p><h3 class="oh"><span>Nếu lá úp là</span><span>Bạn thắng</span></h3><div class="ou">${T.map(row1).join('')}</div>${rs.length?`<h3 class="oh"><span>Thật ra máy úp</span></h3><div class="ou">${rs.map(row1).join('')}</div>`:''}<h3 class="oh"><span>Bạn đã hạ</span></h3><p class="one" style="white-space:nowrap">${ko.join(', ')||'Chưa hạ được lá nào'}</p>`+row(['kb','Quay lại','go']));$('kb').onclick=bk}}
  $('kv').onclick=()=>{const bk=back();
   open(`<h2>Từng lượt của bạn</h2><p class="one" style="white-space:nowrap">Chỉ chấm theo những gì lúc đó nhìn thấy</p><div class="tl">${R.map(z=>`<div><b>L${z.t}</b><div><span class="one">${z.me.n}</span>${z.lose<DUE?'':`<small class="one">Nên: ${z.best.n}</small>`}</div>${tagOf(z)}</div>`).join('')}</div>${at(null,M,()=>climax()+total())}`+row(['kb','Quay lại','go']));$('kb').onclick=bk}};put();return Z};
const showLog=()=>{open(`<h2>Log trận</h2>${meta.lg?.length?lines(meta.lg.slice().reverse()):'<p>Chưa có gì.</p>'}`+row(['x','Đóng']),1);$('x').onclick=close};
// ===== Đúc kết và Đấu khắc chế: thắng thì máy soi đội mình mang đội trị lại; thua thì mình xem đội máy, thay lá khắc lại. Cứ thế qua lại =====
// D.du: t đội mình đang bị soi, foe đội máy đang giữ, n số đội khắc chế đã phá, w/l tỉ số, tries số lần thua đội đang giữ, by lá máy gây đau nhất
const KCT=[0,.7,.58,.48],KCM=.3;// phá càng nhiều máy khắc càng gắt, nhưng luôn chừa cửa thắng
const styleOf=t=>{const L=t.map(i=>C[i]),av=k=>L.reduce((a,c)=>a+c[k],0)/5,d=av('d1')/76+av('d2')/156-av('hp')/181-av('res')/75,n=x=>L.filter(c=>c.lock===x).length;return(d>.03?'Đội công':d<-.03?'Đội thủ':'Đội cân bằng')+(n('C')>=3?', khóa chiêu':n('D')>=3?', giữ chân':'')};
// Hệ khắc nhiều lá của mình nhất: Boss và lá mở màn tính nặng hơn
const weakOf=t=>['H','P','A','W'].map(e=>({e,ids:t.filter(i=>C[i].el===BEAT[e]),v:t.reduce((a,i,j)=>a+(C[i].el===BEAT[e]?1+(C[i].tier==='Boss'?.6:0)+(j?0:.5):0),0)})).sort((a,b)=>b.v-a.v)[0];
const names=L=>L.map(i=>C[i].short).join(', ');
const moves=M=>{const h={c1:0,c2:0,sw:0,n:0};(M.cp||[]).forEach(c=>{if(c.k!=='turn')return;h.n++;if(c.a?.mv===1)h.c1++;if(c.a?.mv===2)h.c2++;if(c.a?.sw)h.sw++});return h};
const habit=h=>{const a=h.c1+h.c2;return h.n&&h.sw/h.n>=.4?['xoay','Hay đổi lá']:a&&h.c2/a>=.55?['c2','Hay dùng Chiêu 2']:a&&h.c1/a>=.55?['c1','Hay dùng Chiêu 1']:['mix','Đánh hai chiêu đều nhau']};
const WANT={xoay:[c=>c.lock==='D',2,'khóa đổi lá'],c2:[c=>c.lock==='C',2,'khóa Chiêu 2'],c1:[c=>c.hp>=120,3,'nhiều máu'],mix:[()=>1,0,'']};
const hunt=async(e,s,ok)=>{Engine.on=rulesOn();const t=e.t,P=pool().map(c=>c.id),W=weakOf(t),[f,n]=WANT[habit(e.hab)[0]],free=P.filter(i=>!t.includes(i)),src=free.length>=10?free:P,els=Math.min(2,src.filter(i=>C[i].el===W.e).length),L=[];let t0=Date.now();
 const run=async(x,m)=>{while(m--){const g=Engine.create([t,x.f],x.n%2,e.k,Math.random,[e.sty]);while(!g.over&&g.t<60)Bot.step(g,Bot.plan(g,4));x.n++;if(g.over&&g.over.win===0)x.w++;if(Date.now()-t0>14){await new Promise(r=>setTimeout(r));t0=Date.now();if(!ok())return false}}return true};
 // Mốc so sánh: đội này gặp đội bốc bừa thì thắng bao nhiêu
 const b={f:null,n:0,w:0};for(let i=0;i<240;i++){b.f=foeTeam(t);if(!await run(b,1))return null}
 const goalQ=Math.max(KCM,b.w/b.n*KCT[s]);
 for(let i=0;L.length<70&&i<6e4;i++){const x=src.slice().sort(()=>Math.random()-.5).slice(0,5);if(!Engine.legalTeam(x)||x.filter(i=>C[i].el===W.e).length<els||x.filter(i=>f(C[i])).length<(i<4e4?n:0))continue;L.push({f:x,n:0,w:0})}
 for(const x of L)if(!await run(x,70))return null;const q=x=>x.w/x.n,near=(a,b)=>Math.abs(q(a)-goalQ)-Math.abs(q(b)-goalQ);L.sort(near);const T=L.slice(0,6);for(const x of T)if(!await run(x,350))return null;
 const z=T.sort(near)[0],got=z.f.filter(i=>f(C[i])).length;return{f:z.f,q:q(z),el:W.e,en:z.f.filter(i=>C[i].el===W.e).length,hn:got>=n?n:0,hb:habit(e.hab),lead:t[0],hit:W.ids}};
// Thay đúng 1 lá nào thì gỡ được nhiều nhất trước đội máy đang giữ
const cure=async(t,foe,k,ok)=>{Engine.on=rulesOn();const P=pool().map(c=>c.id).filter(i=>!t.includes(i)&&!foe.includes(i)),L=[];let t0=Date.now();
 t.forEach((o,j)=>P.forEach(i=>{const m=t.slice();m[j]=i;if(Engine.legalTeam(m))L.push({j,i,m,n:0,w:0})}));const q=x=>x.w/x.n;
 for(const[m,keep]of[[60,10],[300,1]]){for(const x of L)for(let c=0;c<m;c++){const g=Engine.create([x.m,foe],x.n%2,k);while(!g.over&&g.t<60)Bot.step(g,Bot.plan(g,4));x.n++;if(g.over&&g.over.win===0)x.w++;if(Date.now()-t0>14){await new Promise(r=>setTimeout(r));t0=Date.now();if(!ok())return null}}L.sort((a,b)=>q(b)-q(a));L.splice(keep)}
 return L[0]};
const kcGo=async()=>{const e=D.du;if(!e)return;const id=++rep,ok=()=>id===rep;if(D.game&&!D.game.meta.done){open('<h2>Bỏ ván đang dở?</h2><p>Ván cũ sẽ mất, không tính thắng thua.</p>'+row(['x','Quay lại'],['y','Ván mới','go']));$('x').onclick=close;$('y').onclick=()=>{D.game=null;save();kcGo()};return}
 if(!e.foe){open(`<h2>Đội khắc chế ${e.n+1}/${KC}</h2><p>Máy đang soi đội của bạn</p>`+row(['x','Để sau']));$('x').onclick=()=>{rep++;close();home()};const z=await hunt(e,Math.min(3,e.n+1),ok);if(!z||!ok())return;e.foe=z;save()}
 const z=e.foe,re=e.tries>0,up=x=>Object.keys(BEAT).find(y=>BEAT[y]===x),sp=a=>a.filter(Boolean).map(x=>`<span>${x}</span>`).join(''),t=e.t.slice();let k=-1;
 const fix=e.t.filter(i=>C[i].el===up(z.el)),by=C[e.by?.id]||null,P=pool().map(c=>c.id).filter(i=>!z.f.includes(i)),cu=by?P.filter(i=>C[i].el===up(by.el)&&!t.includes(i)):[];
 const S=re?`<p class="one" style="white-space:nowrap">Đội này đã thắng bạn ${e.tries} lần. Tới lượt bạn khắc lại</p><h3 class="oh"><span>Đội máy đang giữ</span></h3><div class="k5 fo">${z.f.map((i,j)=>`<div>${card(fresh(i),{at:`data-f="${i}"`})}<small>${j?j<e.k?'Dự bị':'Dự phòng':'Mở màn'}</small></div>`).join('')}</div><div class="lu rp">${by?`<b>Vì sao thua</b><p>${sp([`${by.short} gây ${e.by.d}${e.by.n?`, hạ ${e.by.n} lá của bạn`:''}`])}</p><b>Khắc lại</b><p>${sp([`Dùng lá hệ ${EL[up(by.el)]} trị ${by.short}`,cu.length?`Có thể đưa vào: ${names(cu.slice(0,3))}`:''])}</p>`:''}</div>`
  :`<p class="one" style="white-space:nowrap">Máy đã soi đội bạn và mang đội trị lại</p><div class="lu rp"><b>Máy biết</b><p>${sp([`${C[z.lead].short} hay mở màn`,z.hb[1]])}</p><b>Máy mang</b><p>${sp([z.en&&z.hit.length?`${z.en} lá hệ ${EL[z.el]}, khắc ${names(z.hit)}`:'',z.hn?`Từ ${z.hn} lá ${WANT[z.hb[0]][2]}`:''])}</p><b>Cách gỡ</b><p>${sp([fix.length?`Giữ ${names(fix)} để khắc hệ ${EL[z.el]}`:`Đưa lá hệ ${EL[up(z.el)]} vào để khắc hệ ${EL[z.el]}`])}</p></div>`;
 open(`<h2>${re?'Khắc lại đội':'Đội khắc chế'} ${e.n+1}/${KC}</h2>${S}<h3 class="oh"><span>Đội của bạn</span></h3><div class="k5" id="k5"></div><p class="les" id="kt"></p><div id="kp"></div>`+(re?row(['g','Gợi ý thay 1 lá']):'')+row(['x','Để sau'],['y','Vào trận','go']));$('box').querySelectorAll('.rp span').forEach(fit);
 const tell=x=>{$('kt').textContent=x;fit($('kt'))},dr=()=>{$('k5').innerHTML=t.map((i,j)=>`<div>${card(fresh(i),{at:`data-j="${j}"`,cls:j===k?'sel':''})}<small>${j?j<e.k?'Dự bị':'Dự phòng':'Mở màn'}</small></div>`).join('');
  tell(k<0?'Chạm 1 lá để thay hoặc đổi chỗ':`Đổi ${C[t[k]].short} với lá nào?`);
  $('kp').innerHTML=k<0?'':`<div class="kp">${P.filter(i=>!t.includes(i)).map(i=>{const m=t.slice();m[k]=i;return{i,bad:!Engine.legalTeam(m),kh:re?z.f.filter(f=>BEAT[C[i].el]===C[f].el).length:0}}).sort((a,b)=>a.bad-b.bad||b.kh-a.kh).map(({i,bad,kh})=>{return`<div class="${bad?'off':''}">${card(fresh(i),{at:`data-n="${i}" ${bad?'disabled':''}`})}<small>${bad?(C[i].tier==='Boss'?'Đã có Boss':'Đã có Tri Kỷ'):kh?`Khắc ${kh} lá`:EL[C[i].el]}</small></div>`}).join('')}</div>`};dr();
 $('k5').onclick=v=>{const b=v.target.closest('.card');if(!b)return;const j=+b.dataset.j;if(k<0)k=j;else if(k===j)k=-1;else{[t[k],t[j]]=[t[j],t[k]];k=-1}dr();if(k>=0)$('kp').scrollIntoView({block:'nearest'})};
 $('kp').onclick=v=>{const b=v.target.closest('.card');if(b&&!b.disabled){t[k]=b.dataset.n;k=-1;dr()}};
 $('box').querySelectorAll('.fo .card').forEach(b=>b.onclick=()=>{const c=C[b.dataset.f];tell(`${c.short}: Chiêu 2 đánh ${c.d2}${c.lock?`, ${c.lock==='C'?'khóa Chiêu 2':'khóa đổi'}`:''}. Sợ hệ ${EL[up(c.el)]}`)});
 if($('g'))$('g').onclick=async()=>{const g=$('g');g.disabled=true;g.textContent='Đang đánh thử';const now=t.slice(),c=await cure(now,z.f,e.k,()=>ok()&&g.isConnected);if(!c||!g.isConnected)return;g.disabled=false;g.textContent='Gợi ý thay 1 lá';if(now.join()!==t.join())return;const o=C[now[c.j]].short;t[c.j]=c.i;k=-1;dr();tell(`Đã thay ${o} bằng ${C[c.i].short}`)};
 $('x').onclick=()=>{rep++;close();home()};$('y').onclick=()=>{rep++;e.t=t;D.team=t.slice();D.last=t.slice();D.k=e.k;save();close();start({n:e.n+1,foe:z.f,sty:e.sty})}};
// Ghi thói quen, tính tỉ số khắc chế. Trả về phần đúc kết cho bảng cuối ván
const digest=(M,w,k)=>{const h=moves(M),set=a=>a.slice().sort().join(),log=p=>Object.entries(M.log||{}).filter(([x])=>x[0]===p).sort((a,b)=>b[1][0]-a[1][0])[0],top=log('0'),hot=log('1');let e=D.du,won=0;
 const watch=()=>{const keepH=e.hab&&e.k===k&&set(e.t)===set(M.a);e.hab=keepH?e.hab:{c1:0,c2:0,sw:0,n:0};Object.keys(h).forEach(x=>e.hab[x]+=h[x]);e.t=M.a.slice();e.k=k;e.foe=null;e.tries=0;e.by=null};
 if(M.kc&&e){if(w){e.n++;e.w++;won=e.n;watch();if(e.n>=KC){if(D.bd[e.sty])D.bd[e.sty].kc=1;D.fly=e.sty;D.du=null}}else{e.l++;e.tries++;e.t=M.a.slice();e.by=hot?{id:hot[0].slice(1),d:hot[1][0],n:hot[1][1]}:null}}
 const W=weakOf(M.a),fix=M.a.filter(i=>C[i].el===Object.keys(BEAT).find(x=>BEAT[x]===W.e)),li=(a,b)=>`<p><b>${a}</b><span class="one">${b}</span></p>`,can=!!M.kc&&!!D.du,re=can&&e.tries>0;
 return{can,re,star:!!M.kc&&won>=KC?e.sty:'',html:`<div id="dk"><h3>Đúc kết<em class="gd ok">${styleOf(M.a)}</em></h3>${M.kc?`<p class="les ${w?'up':''}">${w?`Phá được đội khắc chế ${won}/${KC}`:`Đội này khắc được bạn, thua ${e.tries} lần`}</p>`:''}<div class="wy fw">${li('Lối đánh',`${habit(h)[1]}, ${h.c1} Chiêu 1, ${h.c2} Chiêu 2, ${h.sw} lần đổi`)}${top?li('Chủ công',`${C[top[0].slice(1)].short}, gây ${top[1][0]}${top[1][1]?`, hạ ${top[1][1]} lá`:''}`):''}${li('Điểm yếu',`Hệ ${EL[W.e]}, khắc ${names(W.ids)}`)}${!w&&hot?li('Thua vì',`${C[hot[0].slice(1)].short}, gây ${hot[1][0]}${hot[1][1]?`, hạ ${hot[1][1]} lá`:''}`):''}${re?li('Ván sau','Thay lá, khắc lại đội máy'):can?li('Ván sau',`Còn ${KC-e.n} đội khắc chế nữa`):fix.length?li('Nên',`Giữ ${names(fix)} để khắc hệ ${EL[W.e]}`):''}</div></div>`}};
const lastT=l=>l?`<p class="mv">${l.a} đánh <b>${l.d}</b>, ${l.b} chỉ còn <b>${l.h}</b> HP.</p>`:'';
const finish=()=>meta.tp?finPrac():finGame();
// Đấu thường: luật chuẩn, thua là thua. Chỗ rẽ được cất sang Tập luyện.
const finGame=async()=>{busy=false;const R=run;const w=G.over.win===0,p=[0,1].map(i=>Math.min(G.k,G.S[i].pts)).join('–'),g0=goal(),l=meta.last;
 D.hist.push({d:day(),w,t:G.over.t,lv:meta.lv,f:G.first===0,p,a:meta.a,b:meta.b,cv:meta.cv,k:G.k,std:!G.fx||!(G.fx.ch||G.fx.cf||G.fx.mg),x:meta.n?.[0]});tally(D.hist[D.hist.length-1],meta.log||{});if(D.hist.length>100)D.hist.shift();w?sfx.win():sfx.lose();
 draw();
 if(meta.n){D.xs=D.xs||[{},{}];meta.n.forEach((n,p)=>Object.keys(n).forEach(k=>D.xs[p][k]=(D.xs[p][k]||0)+n[k]))}save();
 const M=meta;M.end=G;enter(M,w,p,G.over.t);const dg=digest(M,w,G.k);
 D.game=null;save();draw();
 $('play').classList.add('done');open(`<h2>${w?'Bạn thắng':'Máy thắng'}</h2>${score()}${w?`<p>${G.over.t} lượt, máy mức ${LV[meta.lv]}${streak()>1?`, chuỗi thắng ${streak()}`:''}.</p>`:G.over.fin?'':lastT(l)}${!g0.done&&goal().done?`<p><b>Đạt mục tiêu: ${g0.t}</b></p>`:''}${G.over.fin?finSay(w):''}${M.jo?'<div id="jo"></div>':''}${dg.html}<div id="kh"><p>Đang chấm lại ván</p></div><div class="pick ${G.k===4?'q4':''}">${G.S[w?0:1].u.map(u=>card(u)).join('')}</div>`
  +(w?'':row(['r0','Đang tìm chỗ rẽ']))+(M.jo?row(['jg','AI đang chấm ván này','go']):dg.star?row(['ks','Nhận dấu sao','go']):dg.can?row(['kc',dg.re?'Khắc lại đội máy':'Đội khắc chế tiếp theo','go']):'')+(M.jo?row(['h','Về sảnh','sub']):row(['h','Về sảnh','sub'],['t','Đổi đội','sub'],['y','Đấu lại',dg.can||dg.star?'sub':'go'])));if(M.jo){const b=$('jg');b.disabled=true}else if(dg.star)$('ks').onclick=()=>starUp(dg.star);else if(dg.can)$('kc').onclick=()=>kcGo();
 $('h').onclick=()=>{close();home()};if(!M.jo){$('t').onclick=()=>{close();team()};$('y').onclick=()=>{close();start()}}
 // Thua: bảng hiện ngay để đấu lại được liền, chỗ rẽ tìm xong thì mở nút sau
 if(!w){const b=$('r0');b.disabled=true;const s=(await spots(1,1))[0];if(s){const c=M.cp[s.i];D.lost={v:3,G:bare(c.G),k:c.k,t:c.t,last:l,meta:{a:M.a,b:M.b,lv:Math.min(1,M.lv)}};delete D.ok.lost;save()}
  if(!b.isConnected&&!M.jo)return;if(M.jo)b.style.display='none';else if(s){b.textContent=`Tập lại chỗ rẽ Lượt ${s.t}`;b.disabled=false;b.onclick=()=>{close();lesson('lost')}}else b.style.display='none'}
 if(M.jo){const Z=await recap(M,w,()=>R===run&&M===meta);if(!Z||R!==run)return;const s=joEnd(M,Z),b=$('jg');if(!b)return;const J=D.jo;$('jo').innerHTML=`<h3>Hành trình</h3>${joBar()}<p class="one" style="white-space:nowrap">${s||(J.st==='done'?'Bạn đã qua ván xác nhận':joSay())}</p>`;$('jo').querySelectorAll('.one').forEach(fit);b.disabled=false;b.textContent=J.st==='done'?'Nhận huy hiệu':J.st==='test'?'Vào ván xác nhận':'Đánh tập tiếp';b.onclick=()=>J.st==='done'?proof():joGo();return}
 if($('kh'))recap(M,w,()=>R===run&&M===meta&&$('ov').classList.contains('on'))};
// Tập luyện: hồi sinh không giới hạn, không tính vào nhật ký, chuỗi thắng hay mục tiêu
const finPrac=async()=>{busy=false;const R=run;const w=G.over.win===0,L=LESSONS.find(x=>x.id===meta.tp),i=LESSONS.indexOf(L);draw();
 if(w){if(!meta.done){meta.done=1;const n=(meta.rv||0)+1;D.ok[meta.tp]=Math.min(D.ok[meta.tp]||1e9,n);sfx.win()}D.prac=null;save();const nx=LESSONS[i+1]||null;
  $('play').classList.add('done');open(`<h2>Qua bài!</h2>${score()}${G.over.fin?finSay(true):''}<p>${meta.rv?`Thử ${meta.rv+1} lần là ra.`:'Đúng ngay lần đầu.'}</p><p class="les">${L?L.tip:'Bạn đã tìm ra đường thắng'}</p>`+row(['h','Danh sách'],nx&&L?['y','Bài tiếp','go']:['y','Đấu thường','go']));
  $('h').onclick=()=>{close();prac()};$('y').onclick=()=>{close();nx&&L?lesson(nx.id):go()};return}
 if(!meta.done){meta.done=1;sfx.lose()}keep();say('Đang tìm chỗ rẽ');const rv=await spots(2);if(R!==run)return;
 $('play').classList.add('done');open(`<h2>Chưa qua, thử lại nhé</h2>${score()}${G.over.fin?finSay(false):lastT(meta.last)}`+row(['r0',rv[0].k==='pro'?'Hồi sinh, chọn lại lá':`Hồi sinh về Lượt ${rv[0].t}`,'go'],...(rv[1]?[['r1','Lùi xa hơn']]:[]))+row(['h','Danh sách bài','sub']));
 [0,1].forEach(i=>{if($('r'+i))$('r'+i).onclick=()=>{close();revive(rv[i])}});$('h').onclick=()=>{close();prac()}};
const prac=()=>{show('prac');const it=(id,n,q)=>`<button class="b" data-l="${id}"><span>${n}</span><small>${q}</small><em class="${D.ok[id]?'k':''}">${D.ok[id]?`Qua, ${D.ok[id]} lần thử`:D.prac?.meta.tp===id?'Đang tập':'Chưa qua'}</em></button>`;
 $('pl').innerHTML=(D.lost?it('lost','Chỗ rẽ ván vừa thua',`Lượt ${D.lost.t}, vẫn còn đường thắng`):'')+LESSONS.map((l,i)=>it(l.id,`${i+1}. ${l.n}`,l.q)).join('')};
$('pBack').onclick=()=>home();
$('pl').onclick=e=>{const b=e.target.closest('.b');if(!b)return;const id=b.dataset.l;D.prac?.meta.tp===id?resume(D.prac):lesson(id)};
const lesson=id=>{const L=LESSONS.find(x=>x.id===id),z=D.lost,lost=id==='lost',go=()=>{const r=++run;
  meta={a:[],b:[],lv:lost?z.meta.lv:1,tp:id,rv:0,cp:[],last:null,mem:lost&&z.last?memT(z.last):''};G=lost?cl(z.G):lessonState(L);busy=true;show('play');keep();draw();sfx.in();flow(r)};
 if(lost)return go();
 open(`<h2>${L.n}</h2><p class="mv">${L.q}</p>`+row(['x','Để sau'],['y','Vào bài','go']));$('x').onclick=close;$('y').onclick=()=>{close();go()}};
const memT=l=>`Lần trước: ${l.a} đánh ${l.d}, ${l.b} còn ${l.h}`;
// Tìm mốc gần nhất còn thắng được: đánh nháp từng mốc, lấy nước tốt nhất
// Tập lại chỗ rẽ: giữ nguyên luật của ván thật, kể cả trận cuối 3–3
const bare=g=>cl(g);
const chance=async c=>{const g=bare(c.G),L=await Bot.deep(g,0,c.k==='turn'?Bot.options(g):g.S[0].u.map((u,i)=>u.hp>0?{pro:i}:null).filter(Boolean),pool().map(x=>x.id),true,()=>true,8,16);return L[0].q<.35?0:Math.min(L[0].q,1.4*await Bot.prove(g,pool().map(x=>x.id)))};
// must: ván thường, không mốc nào thắng nổi thì trả rỗng, không bịa chỗ rẽ. Bài tập thì mốc đầu luôn là thế đã kiểm.
const spots=async(k,must)=>{const L=meta.cp||[],o=[],bar=meta.lv===2?.5:.35;for(let i=L.length;i--&&o.length<k;){const x=L[i];if(await chance(x)>=bar)o.push({i,k:x.k,t:x.t,id:x.id})}
 if(!must&&!o.length&&L.length)o.push({i:0,k:L[0].k,t:L[0].t,id:L[0].id});return o};
const revive=async s=>{const r=++run,c=meta.cp[s.i];meta.tries=meta.tries||{};const n=meta.tries[s.id]=(meta.tries[s.id]||0)+1;
 meta.done=0;if(meta.last)meta.mem=memT(meta.last);meta.rv=(meta.rv||0)+1;meta.cp=meta.cp.slice(0,s.i);meta.help=n>2&&c.k==='turn'?c.t:0;G=cl(c.G);busy=true;show('play');draw();keep();sfx.win();say(meta.help?'Lần này có gợi ý nhé':'Thử cách khác xem');await wait(1200);if(alive(r))flow(r)};
const next=async r=>{const f=Engine.end(G);if(G.held!==null&&G.held!==undefined){const p=G.held,w=p?'Máy':'Bạn';cnt(p,'th');note(`${w} Thủ thế: đỡ ${TRY.sty.thu.df}, +1 tầng, đòn kế +${TRY.sty.thu.cn}`,1);keep();draw();$('ac'+p).insertAdjacentHTML('beforeend','<span class="khi"></span>');sfx.boss();say(`${w} Thủ thế, đỡ ${TRY.sty.thu.df}`);await wait(1100);if(!alive(r))return;G.held=null}keep();draw();if(f){const a=ARENAS[G.field];note(`Sân mới: ${a[0]}. ${a[1]}`);keep();say(`Đổi sân: ${a[0]}`);sfx.in();await fldNew()}if(alive(r))turn(r)};
// Tập luyện: rơi vào thế không còn nước nào thắng thì báo ngay, khỏi đánh nốt cho mất công
const dead=async r=>{const S=G,t=G.t,M=meta,here=()=>alive(r)&&G===S&&G.t===t&&G.cur===0&&!G.over&&!G.swapped&&!G.attacked&&!G.hotted&&!busy;
 const L=await Bot.deep(cl(G),0,Bot.options(G),pool().map(x=>x.id),true,here,6,6);if(!L||!here()||L.some(a=>a.q||a.e))return;
 const s=(await spots(1))[0];if(!here()||!s||s.id==='turn'+t||$('ov').classList.contains('on'))return;
 open(`<h2>Thế này khó thắng rồi</h2><p class="mv">Đã thử mọi nước, không thấy đường thắng.</p>`+row(['x','Đánh nốt'],['y',`Về Lượt ${s.t}`,'go']));$('x').onclick=close;$('y').onclick=()=>{close();if(alive(r)&&meta===M)revive(s)}};
const turn=async r=>{if(G.cur===0){busy=false;const f=!G.swapped&&!G.attacked&&!G.hotted;if(f)mark('turn');if(f&&meta.jo===2&&D.jo?.st!=='done'&&D.jo?.ans)joTurn(r);draw();prompt();keep();if(f&&meta.tp)dead(r)}else bot(r)};
const flow=async r=>{if(G.over||G.fin)return done3(r);
 if(G.promote===1){await doPro(Bot.promote(G),r);if(!alive(r))return}
 if(G.cur===1&&(G.promote===0||G.attacked||G.hotted))return tail(r);turn(r)};
// ===== Sân Khấu Tử Thần: 3–3 là mở. Tướng khỏe nhất tự ra, phe công gọi 1 đồng đội trước, phe thủ gọi 1 đồng đội làm khiên =====
const done3=async r=>{if(!G.over)await finale(r);if(alive(r)&&G.over)return finish()};
const REL={good:['Khắc','ok'],mid:['Thường',''],bad:['Bị khắc','no']};
// Phim xuất chiêu là của tướng chủ còn sống mỗi bên, không phải của đồng đội được gọi. Lá đã có phim: vid/<id>.mp4 (vuông 512, 5,2 giây, không tiếng) và vid/<id>.mp3. Chiêu nổ ở giây 4,3. Thêm lá mới thì ghi id vào đây
const VID=new Set(CARDS.map(c=>c.id)),TOI=new Set(['toi','kuro','batuoc','chrono','ho','kairos','hac','neon']); // TOI: nhân vật màu tối, phủ kiểu thường để không bị chìm
const phim=(e,ids)=>{const V=ids.map((id,k)=>{const b=q('#v'+(k?0:1),e),v=VID.has(id);b.classList.toggle('tt',v&&TOI.has(id));b.innerHTML=v?`<video src="vid/${id}.mp4" muted playsinline preload="auto"></video>`:`<img src="art/${id}.jpg" alt="">`;if(v)b.firstChild.onerror=()=>{b.innerHTML=`<img src="art/${id}.jpg" alt="">`};return v&&b.firstChild});
 return()=>{e.classList.add('fight');V.forEach((v,k)=>{if(!v)return;v.play()?.catch?.(()=>{});if(!D.mute&&ac)fetch(`vid/${ids[k]}.mp3`).then(x=>x.arrayBuffer()).then(x=>ac.decodeAudioData(x)).then(x=>{const a=ac.createBufferSource(),g=ac.createGain();g.gain.value=.45;a.buffer=x;a.connect(g).connect(ac.destination);a.start(0,Math.min(4,v.currentTime||0))}).catch(()=>{})})}};
const finale=async r=>{new Image().src='san/cuoi.jpg';const S=G,A=1-G.first,D=G.first,e=$('fs'),X=[0,1].map(p=>Engine.finSide(G,p)),un=(p,i)=>G.S[p].u[i],nm=(p,i)=>C[un(p,i).id].short,ec=x=>`var(--${x})`,here=()=>alive(r)&&G===S,boo=p=>L=>L.slice().sort((a,b)=>(un(p,b).id==='boo')-(un(p,a).id==='boo'));
 let n=0;const hero=p=>card({...un(p,X[p].l)},{at:`style="--n:${un(p,X[p].l).id==='boo'?0:1}"`,cls:'en'}),trio=p=>`<div class="tm" id="ft${p}">${X[p].h.map((i,k)=>`<div class="en" data-i="${i}" style="--n:${un(p,i).id==='boo'?0:2+k}">${card({...un(p,i)})}<i></i></div>`).join('')}</div>`;
 e.innerHTML=`<div class="bg"></div>${trio(1)}<div class="hr" id="fh1">${hero(1)}</div><div class="md"><b>${A?'Bạn phòng thủ':'Bạn tấn công'}</b><span>${A?'Máy':'Bạn'} đi sau nên được công</span></div><div class="hr" id="fh0">${hero(0)}</div>${trio(0)}<div class="ft"><p></p><button class="b go" hidden>Gọi</button></div><div class="vd" id="v1"></div><div class="vd" id="v0"></div><div class="fl"></div>`;X.forEach((x,p)=>[x.l].forEach(i=>{const id=un(p,i).id;if(VID.has(id)){const v=document.createElement('link');v.rel='prefetch';v.href=`vid/${id}.mp4`;document.head.append(v)}}));

 if(!G.fin?.seen){const w=(p)=>{const u=un(p,X[p].l),c=C[u.id];return{html:card({...u},{at:'tabindex="-1"'}),art:u.id,name:c.short,role:`${p?'Máy':'Bạn'} ${p===A?'tấn công':'phòng thủ'}`,c:UC[c.el]}};busy=true;document.documentElement.style.setProperty('--g',-Math.atan(innerHeight*.146/innerWidth)*57.3+'deg');tone(1,.01,'sine',.0001);let up=0;await moMan({top:w(1),bot:w(0),line:'GIAO TRANH QUYẾT ĐỊNH',sound:()=>D.mute?null:ac,tone,onStage:()=>{if(!up&&here()){up=1;e.className='on now'}}});if(!here())return}
 if(!e.classList.contains('on'))e.className='on';if(!G.fin.seen){G.fin.seen=1;keep()}const md=(b,s='')=>{const m=q('.md',e);m.innerHTML=`<b>${b}</b>${s?`<span>${s}</span>`:''}`},ft=t=>{const p=q('.ft p',e);p.textContent=t;fit(p)},chip=(p,fn)=>$('ft'+p).querySelectorAll('[data-i]').forEach(x=>{const[t,c='']=fn(+x.dataset.i),k=q(':scope>i',x);k.textContent=t;k.className=c;fit(k)});
 if(!D3()){await new Promise(ok=>{open(`<h2>Sân Khấu Tử Thần</h2><div class="wy">${['Hai bên hòa 3–3, một đòn quyết định cả trận','Tướng khỏe nhất tự ra, còn nhiều máu đòn càng mạnh','Mỗi bên gọi thêm 1 đồng đội, đã gục cũng được','Người phe công gọi quyết định hệ của đòn','Phe thủ gọi đúng người khắc hệ thì đỡ được'].map((t,i)=>`<p><b>${i+1}</b><span class="one">${t}</span></p>`).join('')}</div>`+row(['x','Bắt đầu','go']));$('x').onclick=()=>{close();ok()}});if(!here())return;D3(1)}
 const elo=p=>i=>[EL[C[un(p,i).id].el]];chip(0,elo(0));chip(1,elo(1));await wait(2600);if(!here())return;
 // Người chơi gọi: chạm 1 lá, rồi bấm nút. Đổi ý thoải mái trước khi bấm
 const ask=(lab,tell,best,why)=>new Promise(ok=>{const T=$('ft0'),b=q('.ft .b',e);let k=-1;T.classList.add('pk');b.hidden=false;b.disabled=true;b.textContent='Chọn 1 đồng đội';if(CV()){meta.cv=1;q(`[data-i="${best}"] .card`,T).classList.add('rec');ft(why)}
  T.onclick=v=>{const x=v.target.closest('[data-i]');if(!x)return;k=+x.dataset.i;T.querySelectorAll('[data-i]').forEach(y=>y.classList.toggle('sel',y===x));b.disabled=false;b.textContent=`${lab} ${nm(0,k)}`;fit(b);ft(tell(k))};
  b.onclick=()=>{if(k<0)return;T.onclick=b.onclick=null;T.classList.remove('pk');T.querySelectorAll('.sel,.rec').forEach(y=>y.classList.remove('sel','rec'));b.hidden=true;ft('');ok(k)}});
 // Đồng đội được gọi đứng dậy, bước lên cạnh tướng
 const rise=(p,i)=>{const o=q(`#ft${p} [data-i="${i}"]`,e);o.classList.add('gone');$('fh'+p).insertAdjacentHTML('beforeend',card(fresh(un(p,i).id),{cls:'al',at:`style="--fy:${p?-90:90}px"`}));const c=$('fh'+p).lastElementChild,h=un(p,i).hp;q('.top span',c).textContent=h>0?h:'';sfx.in();tone(160,1,'triangle',.16,640)};
 const mach=(all,best)=>meta.lv?best:all[Math.floor(Math.random()*all.length)],W=(p,i)=>un(p,i).hp>0?'còn sống':'linh hồn',tD=un(D,X[D].l),nD=nm(D,X[D].l),body=tD.hp+tD.r;
 let{i,j}=G.fin;
 if(i===null){md(`${nD} đỡ sẵn ${body}`,A?'Máy đang gọi đồng đội':'Máy sẽ gọi thêm 1 lá làm khiên');
  if(!A){chip(0,k=>[`${EL[C[un(0,k).id].el]} ${Engine.finHit(G,k)}`]);ft('Gọi ai cùng tung đòn cuối?');const b=Engine.finAtk(G),be=C[un(0,b).id].el,cut=X[1].h.some(k=>BEAT[C[un(1,k).id].el]===be);
   i=await ask('Gọi',k=>{const x=C[un(0,k).id].el,m=Engine.finDef(G,k),w=Engine.finWall(G,k,m);chip(1,y=>{const z=Engine.finWall(G,k,y);return[`${REL[z.kind][0]} ${z.sh}`,z.kind==='good'?'no':z.kind==='bad'?'ok':'']});return w.kind==='good'?`Coi chừng ${nm(1,m)}: ${EL[C[un(1,m).id].el]} khắc ${EL[x]}, khiên ${w.sh}`:`Máy không ai khắc ${EL[x]}, khiên cao nhất ${w.sh}`},b,cut?`Nên gọi ${nm(0,b)}, đòn này khó đỡ nhất`:`Nên gọi ${nm(0,b)}, máy không ai khắc ${EL[be]}`)}
  else{i=mach(X[1].h,Engine.finAtk(G));await wait(1500)}
  if(!here())return;chip(1,elo(1));G.fin.i=i;keep()}
 const c=C[un(A,i).id].el,d=Engine.finHit(G,i);e.style.setProperty('--c',ec(c));rise(A,i);md(C[un(A,i).id].name);await wait(1300);if(!here())return;
 sfx.boss();await wait(300);if(!here())return;chip(A,elo(A));
 if(j===null){if(A){chip(0,k=>{const w=Engine.finWall(G,i,k);return[`${REL[w.kind][0]} ${w.sh}`,REL[w.kind][1]]});ft(`Đòn hệ ${EL[c]} ${d}. ${nD} đỡ sẵn ${body}`);const b=Engine.finDef(G,i),w=Engine.finWall(G,i,b);
   await wait(500);j=await ask('Gọi',k=>{const w=Engine.finWall(G,i,k);return`${nm(0,k)} thêm ${w.sh} khiên. Đòn ${d}, đỡ sẵn ${body}`},b,`Nên gọi ${nm(0,b)}, ${w.kind==='good'?`khắc hệ ${EL[c]}`:'đỡ được nhiều nhất'}`)}
  else{ft('Máy đang gọi người đỡ');await wait(1500);j=mach(X[1].h,Engine.finDef(G,i))}
  if(!here())return;G.fin.j=j;keep()}
 ft('');const w=Engine.finWall(G,i,j),hD=$('fh'+D);rise(D,j);{const go=phim(e,[1,0].map(p=>un(p,X[p].l).id));await wait(1000);if(!here())return;
 // Hai bên cùng xuất chiêu: dọn các lá còn lại, phim mờ phủ lên 4 lá. Giây 4,3 là lúc đòn chạm khiên
 e.className='on now';go();await wait(4250);if(!here())return}
 // Hai chiêu chạm nhau: cả hai bên rung, lặng một nhịp rồi mới biết ai trụ
 const hA=$('fh'+A);sfx.hit();for(const h of[hA,hD])h.classList.add('shk');tone(80,1.2,'sawtooth',.14,130);await wait(950);for(const h of[hA,hD])h.classList.remove('shk');e.classList.add('hush');await wait(850);if(!here())return;
 const v=Engine.settle(G,i,j),win=v.win===0,brk=d>=w.sum;meta.fin=`${nm(A,X[A].l)} cùng ${nm(A,i)} −${d}`;note(`Sân Khấu Tử Thần: ${nm(A,X[A].l)} cùng ${nm(A,i)} đánh ${d}, ${nD} cùng ${nm(D,j)} đỡ ${w.sum}`,1,`Trận cuối: đòn ${d}, đỡ ${w.sum}`);keep();
 const fl=q('.fl',e);fl.classList.add('on');e.className='on now fight xong '+(win?'win':'lose');sfx.ko();(brk?hD:hA).classList.add('dn');
 await wait(620);if(!here())return;
 {const kq=(p,l,a)=>{const u=un(p,X[p].l),x=un(p,a);return{html:card({...u},{at:'tabindex="-1"'}),ally:card(fresh(x.id),{at:'tabindex="-1"'}),art:u.id,c:UC[C[u.id].el],role:p===A?'ĐÁNH':'ĐỠ',num:p===A?d:w.sum}};await ketMan({top:kq(1,0,D===1?j:i),bot:kq(0,0,D===0?j:i),win,sound:()=>MUTE()?null:ac,tone,onCover:()=>{if(here()){e.className='';e.innerHTML=''}}});if(!here())return}
 // Xong là vào thẳng bảng tổng kết như ván thường
 e.className='';e.innerHTML='';draw()};
const MUTE=()=>D.mute;
const D3=x=>{if(x){D.fs=1;save()}return D.fs};
// Một câu vì sao khiên dày hay mỏng
const finRel=(k,a,d)=>k==='good'?`${EL[d]} khắc ${EL[a]}, khiên dày nhất`:k==='bad'?`${EL[a]} khắc ${EL[d]}, không lên khiên`:`${EL[a]} gặp ${EL[d]}, khiên vừa`;
// Bảng cuối ván: nói rõ trận cuối thắng thua vì đâu, gọi ai thì khác đi
const finSay=win=>{const f=G.over.fin,A=1-G.first,n=(p,i)=>C[G.S[p].u[i].id].short,brk=f.d>=f.w.sum;const z=Engine.finWhy(G,0),me=C[z.hero.id].short,al=C[z.ally.id].short,bn=C[G.S[0].u[z.best].id].short;
 const t=win?z.all?`${me} còn ${z.hero.hp} máu, gọi ai cũng thắng`:z.any&&(A||Engine.finHit(G,f.i)>=Engine.finWall(G,f.i,Engine.finDef(G,f.i)).sum)?`Gọi ${n(0,A?f.j:f.i)} là đúng người`:'Máy gọi nhầm người đỡ':{call:`Gọi ${bn} thì đã ${A?'đỡ được':'vỡ khiên'}`,hp:`Giữ ${me} khỏe hơn là đủ`,live:`Giữ ${al} còn sống là đủ`,el:`Đội cần 1 lá hệ ${EL[z.want]} để đỡ hệ ${EL[z.el]}`,both:'Giữ tướng khỏe và 1 đồng đội sống',none:'Nên thắng trước khi chạm 3–3'}[z.tip],
  vs=`Thiếu ${z.gap}: ${{call:'gọi chưa đúng người',hp:`${me} chỉ còn ${z.hero.hp} máu`,live:`${al} đã gục`,el:A?'khiên không khắc hệ':'khiên địch khắc hệ',strong:`${A?'đòn':'khiên'} của máy quá mạnh`}[z.why]}`;
 const D=G.first,la=Engine.finSide(G,A).l,ld=Engine.finSide(G,D).l,U=G.S[A].u,V=G.S[D].u,y=Math.floor(C[U[f.i].id].d2/2)+Engine.finPlus(G,A,f.i),li=(a,b)=>`<p><b>${a}</b><span class="one">${b}</span></p>`;
 return`<p class="les ${win?'up':'bad'}">${brk?'Vỡ khiên':'Khiên đỡ được'}: đòn ${f.d}, đỡ ${f.w.sum}</p><div class="wy fw fs2">${li(`${A?'Máy':'Bạn'} đánh`,`${n(A,la)} ${f.d-y} + ${n(A,f.i)} ${y}`)}${li(`${D?'Máy':'Bạn'} đỡ`,`${n(D,ld)} ${f.w.body} + khiên ${n(D,f.j)} ${f.w.sh}`)}${li('Vì sao',win?finRel(f.w.kind,C[U[f.i].id].el,C[V[f.j].id].el):vs)}${li(win?'Hay ở':'Lẽ ra',t)}</div>`};
const bot=async r=>{busy=true;draw();say('Máy đang tính');await wait(750);if(!alive(r))return;
 const p=meta.lv===2?Bot.hard(G,60,pool().map(c=>c.id)):Bot.plan(G,meta.lv?4:70);
 if(meta.lv===1)Object.assign(p,Bot.hold(G,p,pool().map(c=>c.id),30,2));
 if(p.sw){await doSwap(p.i,r);await wait(900);if(!alive(r))return}
 if(p.mv){const f=Bot.charge(G,p.mv);if(f==='ult'){await doUlt(r);if(!alive(r))return;if(G.over||G.fin)return done3(r);return tail(r)}if(f){await doRel(f,r);if(!alive(r))return;if(f==='break'&&!Engine.why(G,'a2'))p.mv=2}await doAtk(p.mv,r);if(!alive(r))return;if(G.over||G.fin)return done3(r)}
 else if(!Engine.canHold(G)){say('Máy giữ thế');await wait(700);if(!alive(r))return}
 tail(r)};
const tail=async r=>{if(G.promote===0){mark('pro');const i=await askPro();if(!alive(r))return;await doPro(i,r);if(!alive(r))return}
 const h=(meta.lv||Math.random()<.4)&&Bot.hot(G);if(h){const o=Engine.hot(G,h.j,h.r);note(meta.tp?`Máy gọi dự phòng, thay ${C[o.id].short}`:'Máy gọi dự phòng, thay 1 lá úp');keep();draw();sfx.in();say(meta.tp?`Máy gọi dự phòng, thay ${C[o.id].short}`:'Máy gọi dự phòng, thay 1 lá úp');await wait(1100);if(!alive(r))return}
 next(r)};
const me=async fn=>{if(busy||!G||G.cur!==0)return;busy=true;draw();const r=run;await fn(r);if(!alive(r))return;if(G.over||G.fin)return done3(r);
 if(G.promote===1){await doPro(Bot.promote(G),r);if(!alive(r))return}
 if(G.attacked&&Engine.why(G,'hot'))return next(r);busy=false;draw();keep();prompt();if(G.attacked&&meta.jo===2)joHot(r)};
$('a1').onclick=()=>guard(1,()=>joCheck(1,()=>me(r=>doAtk(1,r))));$('a2').onclick=()=>guard(2,()=>joCheck(2,()=>me(r=>doAtk(2,r))));Ult.audio(()=>D.mute?null:(tone(1,.01,'sine',.0001),ac),(...a)=>tone(...a));
Ult.bind($('aF'),{ready:()=>!busy&&!!G&&!G.over&&G.cur===0&&G.promote===null&&!$('ov').classList.contains('on')&&!Engine.why(G,'ult'),get:()=>uo(0),fire:()=>{QP=null;me(r=>doUlt(r))},loose:t=>{const q=$('aF').querySelector('small');if(!q)return;q.textContent=t<.3?`Giữ ${Ult.HOLD} giây mới tung`:'Buông sớm, giữ lại nhé';clearTimeout(Ult.tm);Ult.tm=setTimeout(()=>{$('aF')._h='';if(G)draw()},1500)}});
$('aF').onclick=()=>{if(G&&!Engine.why(G,'ult'))return;const s=G.S[0],o=G.S[1],f=o.u[o.active],n=s.ch,add=n*TRY.burst,cv=Engine.cover(G,1),fn=C[f.id].short,P=[1,2].filter(m=>!Engine.why(G,'a'+m)).map(m=>[m,Engine.preview(G,m).d+add]),kb=Engine.why(G,'break'),u=s.u[s.active],worst=d=>d>=f.hp?Math.max(10,d-cv):d,bad=!P.some(([m,d])=>Engine.sure(G,1,d))&&P.some(([m,d])=>worst(d)<f.hp&&Engine.risky(G,f.hp-worst(d)));
 const ln=([m,d])=>`<small>Chiêu ${m}: ${d}, ${d<f.hp?`thiếu ${f.hp-d}${Engine.risky(G,f.hp-d)?', dễ ăn phản':''}`:`dư ${d-f.hp}, ${Engine.sure(G,1,d)?'chắc hạ':'coi chừng bị đỡ'}`}</small>`;
 const now=[1,2].find(m=>!Engine.why(G,'a'+m)&&Engine.sure(G,1,Engine.preview(G,m).d)),kill=P.find(([m,d])=>Engine.sure(G,1,d)),may=P.find(([m,d])=>d>=f.hp),lk=!kb&&u.noc2&&G.nl>=C[u.id].c2,
  tip=now?['Khỏi phóng, Chiêu '+now+' đã đủ hạ','x']:kill?[`Nên phóng, Chiêu ${kill[0]} chắc hạ ${fn}`,'rb']:lk?['Nên phá khóa để đánh Chiêu 2','rk']:may?['Phóng được, nhưng coi chừng bị đỡ','rb']:[`Nên để dành, phóng cũng chưa hạ được ${fn}`,'x'],gc=i=>tip[1]===i?'go':'';
 open(`<h2>Phóng ${n} tầng</h2><p class="one" style="white-space:nowrap">Dồn ${n} tầng đã tích vào 1 đòn. ${fn} còn ${f.hp} HP</p><p class="les ${tip[1]==='x'?'':'cvl'}">${tip[0]}</p><div class="chs"><button class="b ${gc('rb')}" id="rb">${PN(n)}, đòn này +${add}${P.length?P.map(ln).join(''):'<small>Lượt này không ra đòn được</small>'}</button><button class="b ${gc('rk')}" id="rk">Phá khóa mở đường<small>${kb||(u.noc2||u.nosw?`Tốn ${TRY.breakCost} tầng: gỡ khóa cho mình, giáp địch −10`:`Tốn ${TRY.breakCost} tầng: giáp địch −10, bạn không bị khóa`)}</small></button></div>${bad?'<p class="les bad">Coi chừng ăn phản</p>':''}`+row(['q','Phóng là gì?'],['x','Để dành',gc('x')]));$('box').querySelectorAll('.chs small').forEach(fit);
 $('q').onclick=()=>{open(`<h2>Phóng là gì?</h2><div class="wy">${['Cuối lượt còn dư năng lượng thì tích được 1 tầng',`Phóng là dồn hết các tầng vào 1 đòn, mỗi tầng +${TRY.burst}`,'Đầu trận giữ tối đa 2 tầng, cuối trận 4 tầng','Nên phóng khi đòn đó đủ hạ địch, chưa đủ thì để dành',`Phóng hụt thì dễ bị địch đánh trả +${TRY.counter}`,'Phóng xong thì lượt đó hết đổi lá','Đủ 4 tầng và 6 NL: nút thành Chiêu Cuối'].map((t,i)=>`<p><b>${i+1}</b><span class="one">${t}</span></p>`).join('')}</div>`+row(['x','Quay lại','go']),1);$('x').onclick=()=>$('aF').onclick()};
 $('rb').disabled=!P.length;$('rk').disabled=!!kb;$('x').onclick=close;$('rb').onclick=()=>{close();me(r=>doRel('burst',r))};$('rk').onclick=()=>{close();me(r=>doRel('break',r))}};
$('aE').onclick=()=>{
 const fin=()=>guard(0,()=>joCheck(0,()=>{busy=true;draw();next(run)}));
 if(!Engine.canHold(G)&&!G.attacked&&!G.hotted&&(!Engine.why(G,'a1')||!Engine.why(G,'a2'))){open('<h2>Chưa ra đòn</h2><p>Bạn vẫn đủ NL để đánh. Bỏ đòn lượt này?</p>'+row(['x','Đánh tiếp','go'],['y','Bỏ đòn']));$('x').onclick=close;$('y').onclick=()=>{close();fin()}}else fin()};
$('aH').onclick=()=>{const S=G,s=G.S[0],o=G.S[1],f=C[o.u[o.active].id],td=(t,c='')=>`<span class="${c}">${t}</span>`,A=s.u.map((u,i)=>({u,i})).filter(z=>z.i!==s.active&&z.u.hp>0),B=s.reserve.map((u,i)=>({u,i})).filter(z=>z.u.hp>0);let a=A.length===1?A[0].i:undefined,b;
 open(`<h2>Gọi dự phòng</h2><p class="one" style="white-space:nowrap">Mỗi trận 1 lần. Chạm lá 2 lần để xem chiêu</p>
<div class="pt3" data-g="a" style="--n:${A.length}"><b>1. Rút lá nào ra?</b>${A.map(z=>card(z.u,{at:`data-i="${z.i}"`,cls:z.i===a?'sel':''})).join('')}
<b>Máu còn</b>${A.map(z=>td(`${z.u.hp}/${C[z.u.id].hp}`,z.u.hp<C[z.u.id].hp*.5?'d':'')).join('')}<b>Gục mất gì?</b>${A.map(z=>o.pts+C[z.u.id].ko>=G.k?td('Thua luôn','d'):td(`${C[z.u.id].ko} điểm`)).join('')}</div>
<p class="one hw" style="white-space:nowrap"></p><div class="pt3" data-g="b" style="--n:${B.length}"><b>2. Đưa lá nào vào?</b>${B.map(z=>card(z.u,{at:`data-i="${z.i}"`})).join('')}
<b>Chiêu 1 / 2</b>${B.map(z=>td(`${C[z.u.id].d1} / ${C[z.u.id].d2}`)).join('')}<b>Khóa địch</b>${B.map(z=>td(LK[C[z.u.id].lock])).join('')}<b>Với ${f.short}</b>${B.map(z=>{const c=C[z.u.id];return BEAT[c.el]===f.el?td('Khắc địch','k'):BEAT[f.el]===c.el?td('Bị khắc','d'):td('Ngang hệ')}).join('')}</div><p class="les cvl cvt" ${CV()?'':'hidden'}>Cố vấn đang tính</p>`+row(['x','Thôi'],...(CV()||meta.jo>1?[]:[['cvp','Cố vấn']]),['y','Thay','go']));const hw=()=>{const e=q('#box .hw'),z=s.u[a];e.textContent=z?`${C[z.id].short} rời trận là không về trận cuối được`:'';if(z)fit(e)};if(G.fx?.fn)hw();$('y').disabled=true;$('box').classList.add('hotb');$('box').querySelectorAll('.pt3>b,.pt3>span').forEach(fit);
 const ask=async()=>{const v0=G.attacked&&adv.v?.hot,L=v0?[{...v0,pick:true},{j:-1,q:0}]:await Bot.deep(cl(G),0,Bot.options({...G,attacked:true}),maybe(),!!meta.tp,()=>G===S&&!!q('#box .cvt')),e=q('#box .cvt');if(!L||!e||!q('#box [data-g="a"]'))return;meta.cv=1;const H=L.find(z=>z.pick&&z.j>=0)||L.filter(z=>z.j>=0).sort((x,y)=>y.q-x.q)[0],no=L.find(z=>z.j<0),go=H&&(H.pick!==undefined?H.pick:H.q>no.q+.1||H.e>no.e+.2);
  e.textContent=go?`Nên đưa ${C[s.reserve[H.r].id].short} thay ${C[s.u[H.j].id].short}`:'Chưa cần gọi, để dành lượt này';fit(e);if(go)[['a',H.j],['b',H.r]].forEach(([g,i])=>q(`#box [data-g="${g}"] .card[data-i="${i}"]`)?.insertAdjacentHTML('beforeend','<span class="st"><span class="tag ok">Nên chọn</span></span>'))};
 if(CV())ask();else if($('cvp'))$('cvp').onclick=()=>{q('#box .cvt').hidden=false;$('cvp').disabled=true;ask()};
 $('box').onclick=e=>{const c=e.target.closest('.card');if(c&&c.classList.contains('sel'))return peek(c.parentNode.dataset.g==='a'?s.u[+c.dataset.i]:s.reserve[+c.dataset.i]);if(c){const g=c.parentNode;g.dataset.g==='a'?a=+c.dataset.i:b=+c.dataset.i;g.querySelectorAll('.card').forEach(x=>x.classList.toggle('sel',x===c));$('y').disabled=a===undefined||b===undefined;if(G.fx?.fn)hw()}
  else if(e.target.id==='x'){$('box').onclick=null;close()}else if(e.target.id==='y'&&a!==undefined&&b!==undefined){$('box').onclick=null;close();me(async()=>{const o=Engine.hot(G,a,b);if(meta.jo&&D.jo)D.jo.hot=(D.jo.hot||0)+1;note(`Bạn gọi dự phòng, thay ${C[o.id].short}`);draw();sfx.in();say(`${C[o.id].short} rời trận`);await wait(800);G.attacked=true})}}};
$('play').onclick=e=>{const b=e.target.closest('.line .card')||e.target.closest('.ben')?.querySelector('.card');if(!b||G.over)return;const p=+b.dataset.p,i=+b.dataset.i,s=G.S[p],u=s.u[i];
 if(hid(p,i)){open('<h2>Lá úp của máy</h2><p>Lên sân hoặc bị hạ mới lật.</p>'+row(['x','Đóng']),1);$('x').onclick=close;return}
 if(p===0&&i!==s.active&&G.cur===0&&!busy&&u.hp>0){const y=Engine.why(G,'swap',i),o=G.S[1],tg=o.u[o.active],r=u.id==='hac'&&!u.used?Math.max(0,tg.r-10):tg.r,d=m=>Engine.damage(G,0,u,tg,r,m,true,0).d,bk=strike(1,tg,u,u.r,false,false);
  open(detail(u,`<p class="mv">${why2(u,tg)}</p><p class="mv">Bạn đánh <b>${d(1)}</b> hoặc <b>${d(2)}</b>, địch đánh lại <b>${bk}</b>${bk>=u.hp?', sẽ gục':''}</p><p class="mv">Lên sân là thành <b>Lá chủ</b>. Gục thì ${G.S[1].pts+C[u.id].ko>=G.k?'<b>thua luôn</b>':`máy được <b>${C[u.id].ko}</b> điểm`}.</p>`)+row(['x','Đóng'],['y',y||`Đổi lên ${Engine.swapCost(G)} NL`,'go']),1);$('y').disabled=!!y;$('y').onclick=()=>{close();me(async r=>{await doSwap(i,r);await wait(450)})}}
 else open(detail(u)+row(['x','Đóng']),1);$('x').onclick=close};
$('adv').onclick=e=>{if(e.target.closest('.why')&&adv.v?.why)return openWhy(adv.v.why);if(!CV()){shut=cvKey();draw()}};
$('cv').onclick=()=>{if(G&&meta?.jo){open(`<h2>${meta.jo===3?'Ván xác nhận':'Tập với AI'}</h2><p>${meta.jo===1?'Ván đầu AI cầm tay chỉ từng nước':meta.jo===2?meta.ph==='ask'?'AI hỏi trước ở lượt quan trọng, bạn tự đi':meta.ph==='fix'?'Bạn tự đánh, lỡ nhẹ AI cũng dừng lại':'Bạn tự đánh, lỡ nặng thì AI mới dừng lại':'Ván này AI im lặng, bạn tự đánh'}</p>`+row(['x','Đã hiểu','go']),1);$('x').onclick=close;return}D.cv=!D.cv;if(!CV()&&G)shut=cvKey();save();if(!G)return;draw();if(!busy&&G.cur===0&&!G.over)prompt()};
// Giải thích Thẻ Sân: luật mới là gì, nghĩa là sao, nên làm gì
const FLD=[null,['Đổi lá không tốn năng lượng','Bình thường mỗi lần đổi mất 1 NL','Đổi lá khắc địch lên rồi đánh luôn'],['Chiêu 2 phá 20 giáp, thay vì 10','Địch mất giáp nhanh, đòn sau đau hơn','Đánh Chiêu 2 trước, lượt sau dồn đòn'],['Chiêu 2 không khóa đổi được ai','Bị đánh trúng vẫn đổi lá thoải mái','Bị khắc hay yếu máu thì cứ đổi lá né'],['Khắc hệ chỉ nhân 1,5, thay vì 2','Bị khắc cũng đỡ đau hơn trước','Dùng Chiêu 2, vì nó không bị giảm'],['Boss dưới nửa máu đánh thêm 15','Boss sắp gục lại càng nguy hiểm','Hạ Boss địch cho dứt, đừng để ngắc ngoải'],['Cuối lượt xóa hết Áp lực','Giữ một lá lâu cũng không bị yếu dần','Lá nào đang mạnh thì cứ giữ trên sân']];
const fldBox=now=>{const f=G.field,n=f?Math.floor((G.t-4)/3):-1,a=4+3*n,ph=[0,1,2].map(k=>{const m=Math.max(0,n-1)+k,t=4+3*m;return`<span class="${m===n?'on':''}"><b>Lượt ${t}–${t+2}</b><small>${m>n?'Chưa mở':ARENAS[G.deck[m%6]][0]}</small></span>`}).join('');
 return f?`<h2>${now?'Đổi sân':'Sân'}: ${ARENAS[f][0]}</h2><p class="one" style="white-space:nowrap">Lần ${n+1}, dùng từ Lượt ${a} đến Lượt ${a+2}, cho cả hai bên</p><div class="wy fw"><p><b>Luật</b><span class="one">${FLD[f][0]}</span></p><p><b>Tức là</b><span class="one">${FLD[f][1]}</span></p><p class="k"><b>Nên</b><span class="one">${FLD[f][2]}</span></p></div><div class="fp">${ph}</div>`
 :`<h2>Thẻ Sân là gì?</h2><div class="wy"><p><b>1</b><span class="one">Từ Lượt 4, sân có thêm một luật riêng</span></p><p><b>2</b><span class="one">Cứ 3 lượt lại đổi sang sân khác</span></p><p><b>3</b><span class="one">Áp dụng cho cả bạn và máy</span></p></div><div class="fp">${ph}</div>`};
const fldNew=()=>new Promise(ok=>{open(fldBox(1)+row(['x','Đã hiểu','go']));$('x').onclick=()=>{close();ok()}});
$('fld').onclick=()=>{open(fldBox()+row(['x','Đóng']),1);$('x').onclick=close};
$('mn').onclick=()=>{open('<h2>Tạm dừng</h2>'+row(['s',D.mute?'Bật tiếng':'Tắt tiếng'],['g',D.nohint?'Bật gợi ý':'Tắt gợi ý'])+row(['l','Luật nhanh'],['lo','Log trận'])+(G?.S[0].sty?row(['gt',`Cách đánh lối ${STY[G.S[0].sty][1]}`]):'')+row(...(meta.tp?[['v','Làm lại bài']]:[]),['h',meta.tp?'Danh sách bài':'Về sảnh','sub'],['x','Đánh tiếp','go']));$('x').onclick=close;$('s').onclick=()=>{D.mute=!D.mute;save();$('s').textContent=D.mute?'Bật tiếng':'Tắt tiếng'};$('l').onclick=rules;if($('gt'))$('gt').onclick=()=>cach(G.S[0].sty,()=>$('mn').click());$('lo').onclick=showLog;$('g').onclick=()=>{D.nohint=!D.nohint;save();$('g').textContent=D.nohint?'Bật gợi ý':'Tắt gợi ý';if(!busy&&G.cur===0){draw();prompt()}};$('h').onclick=()=>{run++;close();meta.tp?prac():home()};if($('v'))$('v').onclick=()=>{run++;close();revive({i:0,id:'menu'})}};
// Bộ 21 lá: đội máy không trùng lá nào với đội mình. Bộ 9 lá không đủ để tránh trùng.
// Bốn lối đều phần: k là lối muốn máy mang; đội mình giữ hết lá hợp lối đó thì lấy đội bất kỳ
const LOI=['cong','thu','khoa','xoay'];
const foeTeam=(me=D.team,k=LOI[Math.random()*4|0])=>{if(!D.all)return rnd5();let t;for(let i=0;i<600;i++){do t=Engine.randomTeam(5);while(t.some(i=>me.includes(i)));if(Engine.styKey(t)===k)break}return t};
// Túi 4 lối: cứ 4 ván là gặp đủ 4 kiểu, thứ tự xáo trộn, không gặp liền hai ván một kiểu
const nextLoi=()=>{let L=D.tui||[];if(!L.length){do L=LOI.slice().sort(()=>Math.random()-.5);while(L[0]===D.tuiL)}const k=D.tuiL=L[0];D.tui=L.slice(1);return k};
const start=async(kc,jo)=>{const r=++run,foe=kc?kc.foe.slice():foeTeam(D.team,nextLoi()),f=Math.random()<.5?0:1;meta={a:D.team.slice(),b:foe,lv:D.lv,rv:0,cp:[],...(kc?{kc:{n:kc.n}}:{}),...(jo?{jo,lv:1}:{}),sty:jo?D.jo.style[0]:kc?.sty||styKey(D.team)};Engine.on=rulesOn();G=Engine.create([meta.a,foe],f,kNow(),Math.random,[meta.sty]);busy=true;show('play');keep();draw();anim(0,'inn');anim(1,'inn');note(`${f?'Máy':'Bạn'} đi trước, ${G.k} lá`);if(jo===2)meta.ph=phase(D.jo);say(jo?jo===3?'Ván xác nhận, AI im lặng':FOC[D.jo.style[0]][1]:kc?`Đội khắc chế ${kc.n}/${KC}`:`Đủ ${G.k} điểm là thắng`);if(kc)note(`Gặp đội khắc chế ${kc.n}/${KC}`);sfx.in();{const b=$('ban');b.innerHTML=`<b>Bốc thăm: ${f?'máy':'bạn'} đi trước</b><span>${f?'Bạn đi sau, được thêm 1 NL ở Lượt 1':'Máy đi sau, được thêm 1 NL ở Lượt 1'}</span><span class="lo2">${miS(G.S[0].sty,24)} Bạn: ${NG[G.S[0].sty]} <em></em> ${miS(G.S[1].sty,24)} Máy: ${NG[G.S[1].sty]}</span>${(L=>L.length?`<span class="ntb">Nội tại +${TRY.nat}: ${L.map(i=>C[i].short).join(', ')}</span>`:'')(meta.a.filter(i=>Engine.nat(G,i)))}<span class="tc">${f?'Vào 3–3 bạn được công, cứ đánh mạnh tay':'Vào 3–3 bạn phải thủ, nhớ giữ tướng khỏe'}</span>`;b.insertAdjacentHTML('beforeend','<button class="b go" id="bGo">Chiến luôn</button>');b.dataset.r=r;b.classList.remove('off');b.classList.add('on');b.querySelectorAll('.ntb').forEach(fit);let ok=0;$('bGo').onclick=()=>{ok=1};while(!ok&&alive(r)&&b.dataset.r==r)await wait(80);if(b.dataset.r==r){b.classList.add('off');await wait(300);if(b.dataset.r==r)b.classList.remove('on','off')}}if(alive(r)&&!G.over)turn(r)};
const resume=g=>{const r=++run;G=cl(g.G);if(G.fx)G.fx.mg=FLAGS.team_merge_guard_enabled;meta=cl(g.meta);busy=true;show('play');draw();say('Đánh tiếp');flow(r)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({on:q('.scr.on')?.id}));
// ===== Hành trình: giới thiệu, 4 câu hỏi, đánh tập có hỏi ngược, ván xác nhận, ghi danh =====
// D.jo: st new|train|test|done, style [chính, phụ], team, ph ván kế, n ván đã xong, ans các lần trả lời {ok,l}, les số lần đúng từng bài, reg phiếu ghi danh
// Mỗi lối: [tên, lối, cách đánh, được, mất]. Được và mất lấy từ đúng đội được ghép ra
const STY={cong:['Người Dồn Nhịp','Công','Lì đòn, càng đánh càng đau','Không đổi lá mà đánh: +10, +20, +30','Đổi lá là mất đà'],thu:['Người Giữ Nhịp','Thủ','Nghỉ một nhịp, trả đòn mạnh hơn','Nghỉ 1 lượt: đỡ 30, đòn kế +30','Không thủ được hai lượt liền'],khoa:['Người Khóa Nhịp','Khóa','Đánh dấu trước, kết liễu sau','Khóa trúng để lại dấu, đánh vào +35','Địch cất lá đi thì phải chờ'],xoay:['Người Đảo Nhịp','Xoay lá','Đổi lá liên tục để luôn khắc địch','Đổi sang lá khắc miễn phí, lá lùi hồi 15','Hết lá khắc thì mất lợi']};
// Tên ngón riêng của từng lối
const NG={cong:'Lì đòn',thu:'Thủ thế',khoa:'Dấu khóa',xoay:'Đảo lá'},miS=(k,w=20)=>`<svg class="mi" viewBox="14 12 36 38" width="${w}" height="${w}" style="--k:${MCO[k]}" aria-hidden="true">${MIC[k]}</svg>`;
const LES={khac:['Khắc hệ','Nhìn hệ trước: khắc thì Chiêu 1 nhân đôi'],khoa:['Khóa địch','Chưa hạ được thì khóa nó trước'],ket:['Kết liễu','Đủ hạ thì hạ ngay, đừng để nó đánh lại'],xa:['Tính xa','Chưa hạ được thì dọn đường cho lượt sau'],giu:['Giữ quân','Lá yếu thì lùi, đưa lá khỏe ra đỡ'],doi:['Đảo lá','Đổi lá khắc địch lên miễn phí, lá lùi hồi máu'],li:['Lì đòn','Giữ lá mà đánh tiếp, đòn sau đau hơn đòn trước'],the:['Thủ thế','Nghỉ một lượt để đỡ đòn, lượt sau trả +30'],dau:['Dấu khóa','Đánh vào lá đang dính dấu được +35']};
const NEED=10,PASS=7,ASK=4,BIG=.12,LIT=.08;
// Sau ván cầm tay: 'ask' AI hỏi trước ở lượt quan trọng; 'fix' lỡ nhẹ cũng dừng lại sửa; '' chỉ dừng khi lỡ nặng
const phase=J=>{const n=J.n-(J.skip?0:1);return n<0?'':n===0&&!J.skip?'ask':n<=1?'fix':''},lim=()=>meta.ph==='fix'?LIT:BIG;
// ===== Huy hiệu: 4 lối đánh, mỗi lối một huy hiệu và một cuốn sổ riêng của người chơi =====
// D.bd[lối] = {at, team, kc}: đã đạt lúc nào, đội tốt nghiệp, đã phá đủ 3 đội khắc chế chưa
// D.bk[lối] = {n, w, T:{đội:[ván,thắng]}, L:{lá:[sát thương,số lá hạ]}, E:{hệ:số ván thua}, r:[5 trận gần nhất]}
// D.jp[lối] = hành trình đang học dở của lối khác
const KC=3,FOC={cong:['li','Giữ lá, đánh liền tay cho đau dần'],thu:['the','Thủ thế một nhịp rồi trả đòn'],khoa:['dau','Khóa để lại dấu, rồi đánh vào dấu'],xoay:['doi','Đổi lá khắc địch lên rồi đánh']},SK=()=>Object.keys(STY),nB=()=>SK().filter(k=>D.bd[k]).length;
const MIC={cong:'<path class="ic" d="M33 14c1 7 9 10 9 20a10 10 0 0 1-20 0c0-5 3-8 4-12 2 3 3 3 4 5 2-5 0-9 3-13z"/><path class="cut" d="M32 43a4.500 4.500 0 0 1-4-7"/>',thu:'<path class="ic" d="M32 15l13 5v11c0 9-6 14-13 17-7-3-13-8-13-17V20z"/><path class="cut" d="M22 32h5l3-6 4 11 3-5h5"/>',khoa:'<path class="ln" d="M25 30v-5a7 7 0 0 1 14 0v5"/><rect class="ic" x="20" y="29" width="24" height="18" rx="4"/><path class="cut" d="M30 42v-8l6-1.500v7.500"/><circle class="cut" cx="28.500" cy="42" r="1.500"/><circle class="cut" cx="34.500" cy="40.500" r="1.500"/>',xoay:'<path class="ln" d="M20 30a12.500 12.500 0 0 1 22-6M44 34a12.500 12.500 0 0 1-22 6"/><path class="ic" d="M45 16v11H34zM19 48V37h11z"/><circle class="ic" cx="32" cy="32" r="3"/>'},MCO={cong:'#e0452c',thu:'#2f7fd0',khoa:'#8a4fd0',xoay:'#1f9c7c'};
const joOf=k=>D.jo?.style?.[0]===k?D.jo:D.jp[k];
const medal=k=>{const b=D.bd[k],J=joOf(k),p=b?1:J?.ans?Math.min(.95,J.ans.slice(-NEED).filter(x=>x.ok).length/NEED):0,L=2*Math.PI*29;return`<svg class="hh ${b?'on':''}" viewBox="0 0 64 64" style="--k:${MCO[k]}" aria-hidden="true"><circle class="tr" cx="32" cy="32" r="29"/>${!b&&p?`<circle class="pg" cx="32" cy="32" r="29" stroke-dasharray="${L*p} ${L}"/>`:''}<circle class="ds" cx="32" cy="32" r="25.500"/><circle class="gr" cx="32" cy="32" r="21.500"/><circle class="gr" cx="32" cy="32" r="23.500"/>${MIC[k]}${b?.kc?'<path class="st" d="M32 50l2.800 5.700 6.200.9-4.500 4.400 1.100 6.200-5.600-2.900-5.600 2.900 1.100-6.200-4.500-4.400 6.200-.9z"/>':''}</svg>`};
const badges=()=>{const e=$('bdr');e.classList.toggle('all',nB()===4);e.innerHTML=SK().map(k=>`<button class="${D.bd[k]?'on':''}" data-b="${k}" aria-label="Huy hiệu ${STY[k][0]}">${medal(k)}<small>${STY[k][1]}</small></button>`).join('');
 // Vừa đạt: huy hiệu bay từ giữa màn hình về đúng ô
 if(D.fly){const k=D.fly;D.fly=null;save();const t=q(`[data-b="${k}"] .hh`,e),r=t.getBoundingClientRect(),f=document.createElement('div');f.className='fmd';f.innerHTML=medal(k);document.body.append(f);t.style.visibility='hidden';const c=f.getBoundingClientRect();sfx.in();
  setTimeout(()=>{f.style.transform=`translate(${r.left+r.width/2-c.left-c.width/2}px,${r.top+r.height/2-c.top-c.height/2}px) scale(${r.width/c.width})`},350);setTimeout(()=>{t.style.visibility='';f.remove();sfx.win()},1350)}};
$('bdr').onclick=e=>{const b=e.target.closest('[data-b]');if(b)book(b.dataset.b)};
// Đội tự ghép thì xếp vào lối gần nhất: nhiều lá khóa chiêu, đủ 4 hệ, còn lại so công với thủ
const styKey=t=>Engine.styKey(t);
const enter=(M,w,p,t)=>{const k=M.sty||styKey(M.a),B=D.bk[k]=D.bk[k]||{n:0,w:0,T:{},L:{},E:{},r:[]},T=M.a.join(),x=B.T[T]=B.T[T]||[0,0],g=Object.entries(M.log||{});B.n++;x[0]++;if(w){B.w++;x[1]++}
 g.forEach(([i,z])=>{if(i[0]==='0'){const l=B.L[i.slice(1)]=B.L[i.slice(1)]||[0,0];l[0]+=z[0];l[1]+=z[1]}});if(!w){const h=g.filter(([i])=>i[0]==='1').sort((a,b)=>b[1][0]-a[1][0])[0];if(h){const e=C[h[0].slice(1)].el;B.E[e]=(B.E[e]||0)+1}}
 B.r.unshift([w?1:0,p,t]);B.r.length=Math.min(5,B.r.length);const Q=Object.keys(B.T);if(Q.length>12)delete B.T[Q.filter(i=>i!==T).sort((a,b)=>B.T[a][0]-B.T[b][0])[0]]};
const top5=B=>Object.entries(B.T).sort((a,b)=>(b[1][1]+1)/(b[1][0]+2)-(a[1][1]+1)/(a[1][0]+2))[0];
// Trang giảng một lối: mở được từ sảnh, từ sổ, và ngay trong trận
const BUOC={cong:['Đưa lá đánh đau lên làm Lá chủ','Giữ nguyên lá đó, lượt nào cũng đánh',()=>'Đòn tăng +10, +20, rồi +30'],thu:['Bấm Thủ thế thay cho ra đòn',()=>`Đòn của địch lượt tới giảm ${TRY.sty.thu.df}`,()=>`Lượt sau đánh trả +${TRY.sty.thu.cn}`],khoa:['Dùng Chiêu 2 khóa trúng địch','Lá đó hiện chữ Dính dấu',()=>`Đánh vào lá có dấu: +${TRY.sty.khoa.hit}`],xoay:['Nhìn hệ của Lá chủ địch','Đổi sang lá có chữ Miễn phí',()=>`Đánh khắc hệ ×2, lá lùi hồi ${TRY.sty.xoay.heal}`]};
const cach=(k,back)=>{open(`<div class="bk">${medal(k)}<div><h2>Lối ${STY[k][1]}</h2><p>Ngón ${NG[k]}</p></div></div><div class="wy">${BUOC[k].map((x,i)=>`<p><b>${i+1}</b><span class="one">${typeof x==='function'?x():x}</span></p>`).join('')}</div><div class="wy fw wl"><p><b>Coi chừng</b><span class="one">${STY[k][4]}</span></p><p><b>Có ngón</b><span class="one">Đi sau: có ngay. Đi trước: từ Lượt ${TRY.sty.from}</span></p></div>`+row(['x',back?'Quay lại':'Đã hiểu','go']),1);$('x').onclick=back||close};
// Học lại từ đầu: chỉ xóa tiến độ học của lối đó. Sổ, huy hiệu, sao giữ nguyên
const lamLai=(k,back)=>{const n=(joOf(k)?.ans||[]).slice(-NEED).filter(x=>x.ok).length;open(`<h2>Học lại lối ${STY[k][1]}?</h2><p class="one" style="white-space:nowrap">Đang đúng ${n}/${NEED}, sẽ về 0</p><p class="one" style="white-space:nowrap">Sổ và huy hiệu vẫn giữ nguyên</p>`+row(['x','Quay lại'],['y','Học lại','go']));$('x').onclick=back;$('y').onclick=()=>use(k,()=>{const j=D.jo;if(D.game&&!D.game.meta.done&&D.game.meta.jo)D.game=null;Object.assign(j,{st:'train',style:[k,k],team:(j.team||D.bd[k]?.team).slice(),n:0,ans:[],les:{},skip:0,wait:0,hot:0,at:Date.now()});delete j.nq;delete j.ph;save();jour(1,1)})};
const book=(k,bk)=>{const b=D.bd[k],B=D.bk[k],J=joOf(k),li=(a,x)=>`<p><b>${a}</b><span class="one">${x}</span></p>`,T=B&&top5(B),l=B&&Object.entries(B.L).sort((a,b)=>b[1][0]-a[1][0])[0],e=B&&Object.entries(B.E).sort((a,b)=>b[1]-a[1])[0],ok=J?.ans?.slice(-NEED).filter(x=>x.ok).length||0;
 open(`<div class="bk">${medal(k)}<div><h2>${STY[k][0]}</h2><p>${b?`Đạt ngày ${new Date(b.at).toLocaleDateString('vi-VN')}`:J?.ans?`Đang học, đúng ${ok}/${NEED}`:'Chưa học lối này'}</p>${b?`<p>${b.kc?`Đã phá đủ ${KC} đội khắc chế`:'Còn dấu sao khắc chế'}${b.re?`, luyện lại ${b.re} lần`:''}</p>`:''}</div></div>${B?`<div class="wy fw wl">${li('Đã đánh',`${B.n} ván, thắng ${B.w}`)}${li('Tỉ lệ',`Thắng ${Math.round(100*B.w/B.n)}%`)}${l?li('Gánh đội',`${C[l[0]].short}, hạ ${l[1][1]} lá`):''}${e?li('Hay thua',`Đội có hệ ${EL[e[0]]}`):''}</div><h3 class="oh"><span>Bộ thắng nhiều nhất</span><span>${T[1][1]}/${T[1][0]} ván</span></h3><div class="k5">${T[0].split(',').map(i=>`<div>${card(fresh(i),{at:'tabindex="-1"'})}</div>`).join('')}</div><h3 class="oh"><span>Trận gần nhất</span></h3><div class="r5">${B.r.map(r=>`<span class="${r[0]?'k':'d'}">${r[1]}</span>`).join('')}</div>`:`<div class="wy fw wl">${li('Được',STY[k][3])}${li('Mất',STY[k][4])}${li('Học gì',FOC[k][1])}</div>`}${B?'<p class="one" style="white-space:nowrap">Sổ này chỉ mình bạn thấy</p>':''}`+row(['x',bk?'Quay lại':'Đóng'],['y',b?'Tập lối này':J?.ans?'Học tiếp':'Học lối này','go'])+row(['gt','Cách đánh','sub'],...(!b&&J?.ans?[['dl','Học lại từ đầu','sub']]:[])),1);const me=()=>book(k,bk);$('gt').onclick=()=>cach(k,me);if($('dl'))$('dl').onclick=()=>lamLai(k,me);
 $('x').onclick=bk?()=>b?again(k):nextUp():close;$('y').onclick=()=>b?again(k):found([k,k])};
// Đổi sang lối khác: cất hành trình đang dở, không mất tiến độ. Ván tập đang đánh dở của lối cũ phải bỏ
const use=(k,go)=>{if(D.jo?.style?.[0]===k)return go();const sw=()=>{if(D.jo?.style)D.jp[D.jo.style[0]]=D.jo;if(D.du)D.dp[D.du.sty]=D.du;D.jo=D.jp[k]||{st:'new'};D.du=D.dp[k]||null;delete D.jp[k];delete D.dp[k];save();go()};
 if(D.game&&!D.game.meta.done&&(D.game.meta.jo||D.game.meta.kc)){open('<h2>Bỏ ván đang dở?</h2><p>Ván tập của lối cũ sẽ mất. Tiến độ vẫn giữ.</p>'+row(['x','Quay lại'],['y','Đổi lối','go']));$('x').onclick=()=>{close();home()};$('y').onclick=()=>{D.game=null;sw()}}else sw()};
const award=(k,J)=>{if(D.bd[k]){D.bd[k].re=(D.bd[k].re||0)+1;save();return}D.bd[k]={at:Date.now(),team:J.team.slice()};D.fly=k;save()};
// Xong một lối thì tự chọn đi tiếp, không bị kéo vào vòng lặp
// Bảng Tập với AI: 4 ô là 4 lối. Chưa học thì xem được gì mất gì rồi học, đang học thì học tiếp, học rồi thì ôn hoặc lấy sao
const nextUp=()=>{const du=D.du,st=k=>{const b=D.bd[k],J=joOf(k),e=du?.sty===k?du:D.dp[k];return b?e?`Đang phá đội ${Math.min(KC,e.n+1)}/${KC}`:b.kc?'Đã có huy hiệu và sao':'Đã có huy hiệu':J?.ans?`Đang học, đúng ${J.ans.slice(-NEED).filter(x=>x.ok).length}/${NEED}`:'Chưa học'},nx=SK().find(k=>!D.bd[k]&&joOf(k)?.ans)||SK().find(k=>!D.bd[k]),n=nB();
 open(`<h2>Tập với AI</h2><p class="one" style="white-space:nowrap">${n===4?'Bạn đã học đủ 4 lối. Chọn lối muốn ôn':`Đã học ${n}/4 lối. Chọn lối muốn học hoặc ôn`}</p><div class="lt">${SK().map(k=>`<button class="b ${D.bd[k]?'on':k===nx?'nx':''}" data-n="${k}">${medal(k)}${STY[k][1]}<small>${st(k)}</small></button>`).join('')}</div><button class="b lw ${du?'go':''}" id="td">${du?`Đấu tiếp đội khắc chế ${Math.min(KC,du.n+1)}/${KC}`:'Đánh 1 ván với máy'}<small>${du?`Phá đủ ${KC} đội thì huy hiệu có sao`:'Tự đánh từ đầu tới cuối, AI không dừng lại dạy'}</small></button><button class="b gh" id="x">Về sảnh</button>`);$('box').querySelectorAll('.lt small,.lw small').forEach(fit);
 $('x').onclick=()=>{close();home()};$('td').onclick=du?()=>kcGo():()=>{const J=D.jo;if(J?.team)D.team=J.team.slice();save();close();play()};
 $('box').querySelectorAll('[data-n]').forEach(x=>x.onclick=()=>{const k=x.dataset.n;D.bd[k]?again(k):joOf(k)?.ans?found([k,k]):book(k,1)})};
// Lối đã có huy hiệu: lấy thêm sao hoặc ôn lại
const again=k=>{const b=D.bd[k],e=D.du?.sty===k?D.du:D.dp[k],J=()=>D.jo,o=joOf(k),re=o?.st!=='done'&&o?.ans&&(o.n||o.ans.length);
 open(`<div class="bk">${medal(k)}<div><h2>Lối ${STY[k][1]}</h2><p>${b.kc?'Bạn đã có huy hiệu và sao':'Bạn đã có huy hiệu'}</p></div></div><div class="chs">${b.kc?'':`<button class="b go" id="kc">${e?`Đấu tiếp đội khắc chế ${Math.min(KC,e.n+1)}/${KC}`:'Lấy thêm sao'}<small>Thắng ${KC} đội máy xếp ra để trị lối này</small></button>`}<button class="b" id="la">${re?'Ôn tiếp':'Ôn lại từ ván đầu'}<small>${re?`Đang ôn, đúng ${o.ans.slice(-NEED).filter(x=>x.ok).length}/${NEED}`:'AI dạy lại từng bước, không mất huy hiệu'}</small></button>${re?'<button class="b" id="dl">Ôn lại từ đầu<small>Tiến độ ôn về 0, vẫn giữ huy hiệu</small></button>':''}<button class="b" id="gt">Cách đánh lối này<small>Ngón riêng dùng ra sao, 3 bước</small></button><button class="b" id="so">Xem sổ của lối này<small>Tỉ lệ thắng, đội hay thắng, hay thua</small></button></div><button class="b gh" id="x">Quay lại</button>`);$('box').querySelectorAll('.chs small').forEach(fit);
 $('x').onclick=nextUp;$('so').onclick=()=>book(k,1);$('gt').onclick=()=>cach(k,()=>again(k));if($('dl'))$('dl').onclick=()=>lamLai(k,()=>again(k));if($('kc'))$('kc').onclick=()=>use(k,()=>{if(!D.du)D.du={sty:k,t:(J().team||b.team).slice(),k:4,n:0,w:0,l:0,tries:0,foe:null,by:null,hab:{c1:0,c2:0,sw:0,n:0}};save();kcGo()});
 $('la').onclick=()=>use(k,()=>{const j=J();if(j.st==='done'||!j.ans)Object.assign(j,{st:'train',style:[k,k],team:(j.team||b.team).slice(),n:0,ans:[],les:{},skip:0,wait:0,hot:0,at:Date.now()});save();jour(0,1)})};
const starUp=k=>{sfx.boss();open(`<h2>Phá đủ ${KC} đội khắc chế</h2><div class="big5">${medal(k)}</div><p class="les up">${STY[k][0]} có thêm dấu sao</p>`+row(['x','Về sảnh','sub'],['y','Đi tiếp','go']));$('x').onclick=()=>{close();home()};$('y').onclick=nextUp};
// Một câu tả đội mẫu này khác các mẫu còn lại ở đâu
const traits=(t,L)=>{const f={d:t=>t.reduce((a,i)=>a+C[i].d1/38+C[i].d2/78,0),h:t=>t.reduce((a,i)=>a+C[i].hp/126,0),e:t=>new Set(t.map(i=>C[i].el)).size,k:t=>t.filter(i=>C[i].lock==='C').length,c:t=>t.filter(i=>C[i].c2===2).length},hi={d:'Đánh đau',h:'Nhiều máu',e:'Đủ nhiều hệ',k:'Khóa liên tục',c:'Ra Chiêu 2 sớm'},lo={d:'đánh nhẹ',h:'ít máu',e:'ít hệ',k:'ít lá khóa',c:'Chiêu 2 chậm'},
 z=Object.keys(f).map(x=>{const v=L.map(f[x]),m=v.reduce((a,b)=>a+b)/v.length,s=Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length);return{x,z:s>.01?(f[x](t)-m)/s:0}}).sort((a,b)=>b.z-a.z),a=z[0],b=z[z.length-1];return a.z>.2&&b.z<-.2?`${hi[a.x]}, ${lo[b.x]}`:a.z>.2?hi[a.x]:'Cân bằng'};
const joLast=()=>D.jo.ans.slice(-NEED),joOk=()=>joLast().filter(x=>x.ok).length,joFo=()=>FOC[D.jo.style[0]],joMiss=()=>(D.jo.les[joFo()[0]]||0)<FN?[joFo()[0]]:[];const FN=2;// trọng tâm của lối phải làm đúng từ FN lần
const joReady=()=>D.jo.n>=3&&D.jo.ans.length>=NEED&&joOk()>=PASS&&(!joMiss().length||(D.jo.wait||0)>=2&&joMiss().length<2);// 2 ván liền không gặp thế để dùng trọng tâm thì thôi chờ
const joTeam=async(st,ok)=>{Engine.on=rulesOn();const sum=(t,f)=>t.reduce((a,i)=>a+f(C[i]),0),n=(t,f)=>t.filter(i=>f(C[i])).length,k=st[0],F={cong:t=>sum(t,c=>c.d1/38+c.d2/78),thu:t=>sum(t,c=>c.hp/126+c.res/60),khoa:t=>n(t,c=>c.lock==='C')+.3*n(t,c=>c.lock==='D'),xoay:t=>new Set(t.map(i=>C[i].el)).size+n(t,c=>c.c2===2)*.12};
 // Lọc đội đúng lối trước, rồi mới lấy đội thắng nhiều. Độ rộng từng nhóm đã đo để 4 phe ngang sức
 let L=[];for(let i=0;i<900;i++){const t=Engine.randomTeam(5);L.push({t,v:F[k](t)+Math.random()*.01,n:0,w:0})}L.sort((a,b)=>b.v-a.v);L=L.slice(0,{cong:60,thu:200,khoa:45,xoay:200}[k]);let t0=Date.now();
 const run=async(x,m)=>{while(m--){const g=Engine.create([x.t,foeTeam(x.t)],x.n%2,4,Math.random,[k]);while(!g.over&&g.t<60)Bot.step(g,Bot.plan(g,4));x.n++;if(g.over&&g.over.win===0)x.w++;if(Date.now()-t0>14){await new Promise(r=>setTimeout(r));t0=Date.now();if(!ok())return false}}return true};
 // Lấy đội mạnh vừa tầm như nhau ở cả 4 lối (thắng khoảng 7/10 đội bốc bừa), rồi chọn 5 mẫu khác nhau từ 2 lá trở lên
 const near=(a,b)=>Math.abs(a.w/a.n-.7)-Math.abs(b.w/b.n-.7);for(const x of L)if(!await run(x,60))return null;L.sort(near);L=L.slice(0,34);for(const x of L)if(!await run(x,160))return null;L.sort(near);const S=[];for(const m of[2,3])for(const x of L)if(S.length<5&&!S.includes(x)&&S.every(y=>y.t.filter(i=>x.t.includes(i)).length<=m))S.push(x);return S.map(x=>x.t)};
const lineOf=async(t,ok)=>{Engine.on=rulesOn();const o=await Bot.lineup(t,()=>foeTeam(t),ok,4);return o?o.o:null};
const intro=()=>{D.jo=D.jo||{st:'new'};save();open(`<h2>Tìm lối đánh của riêng bạn</h2><div class="wy"><p><b>1</b><span class="one">Bạn chọn 1 lối đánh hợp với mình</span></p><p><b>2</b><span class="one">AI cùng bạn đánh tập, sửa chỗ lỡ</span></p><p><b>3</b><span class="one">Hiểu xong mỗi lối, bạn nhận 1 huy hiệu</span></p></div>`+row(['x','Để sau'],['y','Bắt đầu','go']));$('x').onclick=()=>{close();home()};$('y').onclick=choose};
// Một câu duy nhất: bấm lối nào là vào lối đó
const choose=()=>{open(`<h2>Chọn lối đánh của bạn</h2><p>Mỗi lối có một ngón riêng</p><div class="chs sty">${Object.keys(STY).map(k=>`<button class="b" data-k="${k}">${STY[k][1]}${D.bd[k]?'<em class="gd ok hv">Đã có</em>':joOf(k)?.ans?'<em class="gd hv">Đang học</em>':''}<small class="u">${STY[k][3]}</small><small class="v">${STY[k][4]}</small></button>`).join('')}</div>`+(nB()||D.jo?.style||Object.keys(D.jp).length?row(['x','Để sau','sub']):''));if($('x'))$('x').onclick=()=>{close();home()};$('box').querySelectorAll('.chs small').forEach(fit);
 $('box').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>found([b.dataset.k,b.dataset.k]))};
const found=st=>use(st[0],async()=>{const J=D.jo;if(J.st==='done')return nextUp();if(J.ans&&J.team)return jour();const id=++rep,ok=()=>id===rep;open('<h2>AI đang xếp đội cho bạn</h2><p>Tìm 5 đội mẫu hợp lối này</p>');const L=await joTeam(st,ok);if(!L)return;const t=await lineOf(L[0],ok);if(!t)return;L[0]=t;D.jo={st:'train',style:st,team:t.slice(),teams:L,ti:0,fx:[1],n:0,ans:[],les:{},skip:0,at:Date.now()};save();jour(1,1)});
// Lật sang đội mẫu khác cùng lối. Đội nào xem tới mới xếp lá mở màn cho đội đó. Tiến độ giữ nguyên
const other=async nw=>{const J=D.jo,b=$('o'),id=++rep,ok=()=>id===rep&&b.isConnected;b.disabled=true;b.textContent='Đang tìm';if(!J.teams){const L=await joTeam(J.style,ok);if(!L||!ok())return;J.teams=[J.team.slice(),...L.filter(t=>t.filter(i=>J.team.includes(i)).length<4)].slice(0,5);J.ti=0;J.fx=[1]}
 const n=(J.ti+1)%J.teams.length;if(!J.fx[n]){const t=await lineOf(J.teams[n],ok);if(!t||!ok())return;J.teams[n]=t;J.fx[n]=1}J.ti=n;J.team=J.teams[n].slice();save();jour(nw,1)};
const styN=st=>STY[st[0]][0],styT=st=>STY[st[0]][1]+(st[1]!==st[0]?`, pha ${STY[st[1]][1]}`:'');
const joBar=()=>{const L=joLast();return`<div class="jb">${[...Array(NEED).keys()].map(i=>`<i class="${L[i]?L[i].ok?'k':'d':''}"></i>`).join('')}</div><p class="jf"><span>${joFo()[1]}</span><b>${Math.min(FN,D.jo.les[joFo()[0]]||0)}/${FN}</b></p>`};
const joSay=()=>{const J=D.jo,m=joMiss();return J.st==='test'?'Bạn đã hiểu bài. Còn 1 ván tự đánh để xác nhận':!J.n&&!J.skip?'Ván đầu AI cầm tay chỉ từng nước':phase(J)==='ask'?'Ván tới AI hỏi trước ở lượt quan trọng':phase(J)==='fix'?'Ván tới lỡ nhẹ AI cũng dừng lại sửa':joOk()<PASS||J.ans.length<NEED?`Đúng ${joOk()}/${Math.min(NEED,J.ans.length)}, cần ${PASS}/${NEED}${m.length&&J.ans.length>4?`, thiếu bài ${LES[m[0]][0]}`:''}`:m.length?`Còn thiếu bài: ${m.map(l=>LES[l][0]).join(', ')}`:`Đánh thêm ${3-J.n} ván nữa là đủ`};
const jour=(nw,see)=>{const J=D.jo;if(!J||J.st==='new')return intro();if(J.st==='done'&&!see)return nextUp();const dn=J.st==='done',t=J.team;
 open(`<h2>${nw?'Bạn là ':''}${styN(J.style)}</h2><p class="one" style="white-space:nowrap">${STY[J.style[0]][2]}</p><div class="k5">${t.map((i,j)=>`<div>${card(fresh(i),{at:`data-i="${i}"`})}<small>${j?j<4?'Dự bị':'Dự phòng':'Mở màn'}</small></div>`).join('')}</div><div class="mau"><span><b>${J.teams?`Mẫu ${J.ti+1}/${J.teams.length}`:'Đội của bạn'}</b><small>${J.teams?traits(t,J.teams):STY[J.style[0]][3]}</small></span><button class="b" id="o">Đội khác</button></div>${nw?`<div class="wy fw"><p><b>Được</b><span class="one">${STY[J.style[0]][3]}</span></p><p><b>Mất</b><span class="one">${STY[J.style[0]][4]}</span></p></div>`:joBar()}<p class="one" id="jt" style="white-space:nowrap">${dn?'AI đã xác nhận bạn thấu hiểu':joSay()}</p>`+(!J.n&&!J.skip&&!J.ans.length?row(['s','Tôi biết chơi rồi, tự đánh luôn']):'')+row(['x',dn?'Đóng':'Để sau'],['y',dn?'Đánh đội này':J.st==='test'?'Vào ván xác nhận':'Đánh tập','go'])+(nw?row(['gt','Cách đánh lối này','sub']):row(['gt','Cách đánh','sub'],...(!dn&&(J.n||J.ans.length)?[['dl','Học lại','sub']]:[]),['z','Đổi lối','sub'])));$('gt').onclick=()=>cach(J.style[0],()=>jour(nw,see));if($('dl'))$('dl').onclick=()=>lamLai(J.style[0],()=>jour(nw,see));
 $('box').querySelectorAll('.k5 .card').forEach(b=>b.onclick=()=>{open(detail(fresh(b.dataset.i))+row(['x','Quay lại','go']),1);$('x').onclick=()=>jour(nw)});
 $('o').onclick=()=>other(nw);$('x').onclick=()=>{rep++;close();home()};if($('s'))$('s').onclick=()=>{J.skip=1;save();joGo()};if($('z'))$('z').onclick=()=>nB()?nextUp():choose();$('y').onclick=dn?()=>{D.team=J.team.slice();close();play()}:joGo};
const joGo=()=>{rep++;const J=D.jo,go=()=>{D.game=null;D.team=J.team.slice();D.last=J.team.slice();save();close();start(null,J.st==='test'?3:J.n||J.skip?2:1)};
 if(D.game&&!D.game.meta.done){open('<h2>Bỏ ván đang dở?</h2><p>Ván cũ sẽ mất, không tính thắng thua.</p>'+row(['x','Quay lại'],['y','Ván mới','go']));$('x').onclick=()=>jour();$('y').onclick=go}else go()};
// Bài học của một nước: hạ, khóa, khắc hệ, hay dọn đường
const lesOf=(a,c,M)=>at(c.G,M,()=>{const s=G.S[0],f=C[G.S[1].u[G.S[1].active].id].el,x=look(a.i,a.mv,a.f),o=C[s.u[s.active].id].el,n=C[s.u[a.i].id].el,K=M.sty||D.jo?.style?.[0],me=s.u[s.active];if(!a.mv&&!a.sw&&Engine.canHold(G))return'the';if(a.mv&&!a.sw&&s.run>0&&Engine.power(G,s,'cong'))return'li';if(a.mv&&G.S[1].u[G.S[1].active].mk&&Engine.power(G,s,'khoa'))return'dau';if(K==='xoay'&&a.sw&&(BEAT[n]===f||BEAT[f]===o))return'doi';if(K==='thu'&&a.sw&&(me.hp<C[me.id].hp*.6||BEAT[f]===o))return'giu';return x.e?.ko?'ket':x.e?.lock?'khoa':x.e?.x||a.sw&&(BEAT[n]===f||BEAT[f]===o)?'khac':'xa'});
// Soi ngầm thế đầu lượt trong lúc người chơi nghĩ. Chỉ chấm lượt quan trọng: có ít nhất 2 nước lỡ nặng
let QP=null;
const quest=async(c,M,ok)=>{const z=await grade({...c,a:undefined},M,ok,[110,450]);if(!z||z.easy||z.bq<.12)return null;const T=M.ph==='fix'?LIT:BIG;/* có nước dùng đúng ngón của lối này mà ngang ngửa nước hay nhất thì dạy nước đó. Ván đầu tập: gặp thế dùng ngón là hỏi, không cần lượt căng */const K=FOC[M.sty||D.jo?.style?.[0]]?.[0],al=K&&z.all.filter(x=>z.bq-x.q<=.07).find(x=>lesOf(x.a,c,M)===K);if(z.all.filter(x=>z.bq-x.q>=T).length<(al&&M.ph?1:2))return null;if(al){z.b=al.a;z.nq=al.q}return z};
const joTurn=r=>{QP=null;meta.qa=meta.qa||[];const c=(meta.cp||[]).filter(x=>x.k==='turn').pop(),M=meta;if(!c||c.t<2||meta.qa.length>=ASK||meta.qa.includes(c.t))return;
 const me=QP={t:c.t,c,p:quest(c,M,()=>alive(r)&&QP===me)};me.p.then(z=>{if(!z||QP!==me||!alive(r)||busy||G.cur!==0||G.attacked)return;{const k=M.sty||D.jo?.style?.[0];say(meta.ph&&lesOf(z.b,c,M)===FOC[k]?.[0]?`Lượt này hợp để ${NG[k]}`:'Lượt quan trọng, tính kỹ nhé')};const own=lesOf(z.b,c,M)===FOC[M.sty||D.jo?.style?.[0]]?.[0];if(!own)meta.hq=(meta.hq||0)+1;if(meta.ph==='ask'&&(own||meta.hq<=2)&&!G.swapped&&!G.hotted&&!$('ov').classList.contains('on'))hintAsk(z,c,M)})};
// Ván thứ hai: gợi hướng bằng một câu hỏi, không nói đáp án là nước nào. Không tính điểm
const HQ={li:()=>['Lá chủ đang có đà','Giữ lá, đánh tiếp','Đổi lá khác lên'],the:()=>['Đánh ngay chưa lợi','Thủ thế, chờ trả đòn','Cứ đánh luôn'],dau:()=>['Lá địch đang dính dấu','Đánh vào dấu ngay','Đổi lá, để sau'],ket:()=>['Địch sắp gục, hạ được ngay','Dồn luôn cho gục','Giữ sức, đánh nhẹ thôi'],khoa:()=>['Lượt này chưa hạ được địch','Khóa nó lại','Cứ đánh cho đau'],khac:a=>['Nhìn kỹ hệ của hai bên',a.sw?'Đổi lá hợp hệ lên':'Dùng đòn khắc hệ',a.sw?'Giữ nguyên lá này':'Hệ nào cũng vậy'],giu:()=>['Lá chủ của bạn đang gặp nguy','Cho nó lùi về','Đánh nốt rồi tính'],doi:()=>['Trong tay bạn có lá hợp hệ hơn','Đổi lá đó lên','Đánh tiếp lá này'],xa:a=>['Lượt này chưa hạ được ai',a.sw?'Đổi lá khác lên':a.mv?'Đánh cho địch yếu đi':'Để dành năng lượng',a.sw?'Giữ nguyên lá này':a.mv?'Đứng yên chờ':'Dồn hết sức đánh']};
const hintAsk=(z,c,M)=>{const l=lesOf(z.b,c,M),[t,a,b]=HQ[l](z.b),S=G,sw=Math.random()<.5,O=sw?[b,a]:[a,b];sfx.boss();open(`<h2>Lượt quan trọng</h2><p class="one" style="white-space:nowrap">${t}. Bạn nghĩ nên làm gì?</p><p class="les">${[0,1].map(p=>{const u=G.S[p].u[G.S[p].active];return`${C[u.id].short} ${EL[C[u.id].el]} ${u.hp} máu`}).join(' gặp ')}</p><div class="chs">${O.map(x=>`<button class="b" data-o="${x===a?1:0}">${x}</button>`).join('')}</div>`);
 $('box').querySelectorAll('[data-o]').forEach(x=>x.onclick=()=>{const ok=x.dataset.o==='1';ok?sfx.win():sfx.hit();if(ok){close();if(G===S)say('Đúng hướng, giờ tự chọn nước nhé');return}
  open(`<h2>Nghĩ lại một chút</h2><p class="les">${LES[l][1]}</p><p class="one" style="white-space:nowrap">Giờ bạn tự chọn nước đi nhé</p>`+row(['x','Đã hiểu','go']));$('x').onclick=close})};
// Chấm nước vừa bấm. Đúng thì khen 1 câu rồi đánh luôn; lỡ nặng mới dừng lại giải thích, cho đi lại
const joCheck=async(mv,go)=>{const Q=QP;if(meta.jo!==2||!Q||Q.t!==G.t||G.attacked||G.hotted||busy)return go();const r=run,M=meta;busy=true;draw();say('AI đang xem nước này');const z=await Q.p;if(!alive(r)||M!==meta)return;busy=false;QP=null;if(!z)return go();
 const i=G.S[0].active,f=Q.c.a?.f||'',L=z.all.filter(x=>x.a.i===i&&x.a.mv===mv),x=L.find(y=>y.a.f===f)||L.sort((a,b)=>b.q-a.q)[0];if(!x)return go();
 const gap=z.bq-x.q,good=gap<lim(),lt=gap<BIG,l=lesOf(good?x.a:z.b,Q.c,M),J=D.jo;J.ans.push({ok:lt?1:0,l});if(J.ans.length>60)J.ans.shift();if(good)J.les[l]=(J.les[l]||0)+1;meta.qa.push(G.t);keep();
 if(good){sfx.win();say(`Chuẩn! ${LES[l][0]}, ${l===joFo()[0]?'đúng trọng tâm':`đã hiểu ${joOk()}/${NEED}`}`);busy=true;draw();await wait(900);if(!alive(r))return;busy=false;return go()}
 const bn=z.say(z.b),xn=z.say(x.a);sfx.hit();open(`<h2>${lt?'Khoan, còn nước hay hơn':'Khoan, nước này lỡ'}</h2><p class="les">${LES[l][0]}: ${LES[l][1]}</p><div class="wy fw"><p><b>Bạn đi</b><span class="one">${xn.n}</span></p><p><b>Nên</b><span class="one">${bn.n}</span></p><p><b>Để</b><span class="one">${bn.w}</span></p><p><b>Thắng</b><span class="one">Cơ hội ${pc(z.nq??z.bq)}, nước của bạn ${pc(x.q)}</span></p></div>${joBar()}`+row(['x','Vẫn đánh'],['y','Đi lại','go']));
 $('x').onclick=()=>{close();go()};$('y').onclick=()=>{close();G=cl(Q.c.G);delete Q.c.a;adv={};warned='';keep();draw();prompt()}};
// Người mới hay quên Dự phòng, mà Boss thường để ở đó. Ván tập nhắc 1 lần mỗi trận, tự gọi được 2 lần rồi thì thôi. Không tính điểm
const joHot=async r=>{const J=D.jo;if(!J||(J.hot||0)>=2||meta.qh)return;const S=G,t=G.t,here=()=>alive(r)&&G===S&&G.t===t&&G.attacked&&!busy&&!Engine.why(G,'hot'),L=await Bot.deep(cl(G),0,Bot.options(G),maybe(),false,here);if(!L||!here()||$('ov').classList.contains('on'))return;
 const a=L.find(x=>x.pick&&x.j>=0),no=L.find(x=>x.j<0);if(!a||a.q<no.q+.08)return;meta.qh=1;const O=C[G.S[0].u[a.j].id],I=C[G.S[0].reserve[a.r].id];
 open(`<h2>Đừng quên Dự phòng</h2><div class="wy fw"><p><b>Nên</b><span class="one">Đưa ${I.short} vào thay ${O.short}</span></p><p><b>Để</b><span class="one">${hotWhy(G.S[0].u[a.j],I)}</span></p><p class="k"><b>Nhớ</b><span class="one">Đánh xong mới gọi được, mỗi trận 1 lần</span></p></div>`+row(['x','Chưa gọi'],['y','Gọi dự phòng','go']));$('x').onclick=close;$('y').onclick=e=>{e.stopPropagation();close();$('aH').onclick()}};
// Chấm ván xác nhận: chỉ xét lượt thật sự quan trọng
const judgeTest=Z=>{const F=Z.filter(z=>!z.one&&!z.easy&&z.big>=BIG),g=F.filter(z=>z.lose<DUE).length,bad=Z.filter(z=>z.lose>=BAD).length;return{n:F.length,g,ok:F.length?g/F.length>=.7&&bad<=1:!bad}};
const joEnd=(M,Z)=>{const J=D.jo;if(!J||!M.jo||M.jc||M.sty&&M.sty!==J.style?.[0])return'';M.jc=1;let t='';
 if(M.jo===3){const v=judgeTest(Z);J.last=v;if(v.ok){J.st='done';J.done=Date.now();award(J.style[0],J)}else{J.st='train';J.ans=J.ans.slice(3-NEED)}t=v.ok?'':`Tự đánh đúng ${v.g}/${v.n} lượt. Tập thêm 1 ván rồi thử lại`}else{J.n++;if(J.ans.length>=NEED&&joOk()>=PASS&&joMiss().length)J.wait=(J.wait||0)+1;if(joReady())J.st='test'}
 save();return t};
const proof=()=>{const J=D.jo,k=J.style[0],all=nB()===4;sfx.boss();open(`<h2>${all?'Bậc Thấu Nhịp':STY[k][0]}</h2><div class="big5">${medal(k)}</div><p class="les up">${all?'Đủ 4 huy hiệu, bạn thấu hiểu mọi nhịp':`AI xác nhận: bạn đã hiểu lối ${STY[k][1]}`}</p><div class="wy fw wl"><p><b>Đi đúng</b><span class="one">${joOk()}/${NEED} lượt quan trọng</span></p><p><b>Tự đánh</b><span class="one">${J.last?.n?`Đúng ${J.last.g}/${J.last.n} lượt, không ai nhắc`:'Không lỡ lượt nào, không ai nhắc'}</span></p></div>`+row(['x','Về sảnh','go'],['y','Đi tiếp']));$('x').onclick=()=>{close();home()};$('y').onclick=nextUp};
// Map xếp hạng: hiện chỉ ghi danh. Số thứ tự do máy chủ cấp, trang này không tự đặt số
const esc=x=>String(x).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const rank=()=>{const R=D.reg,St=R?.s||[D.jo?.style?.[0]||SK().find(k=>D.bd[k])||'cong'];close();show('rank');$('rkP').innerHTML=[...Array(8).keys()].map(i=>`<i style="--i:${i}"><b>${i+1}</b></i>`).join('');
 $('rkB').innerHTML=R?`<h3>Phiếu ghi danh</h3><div class="wy fw wl"><p><b>Tên</b><span class="one">${esc(R.n)}</span></p><p><b>Huy hiệu</b><span class="one">${SK().filter(k=>D.bd[k]).map(k=>STY[k][1]).join(', ')}</span></p><p><b>Lúc</b><span class="one">${new Date(R.at).toLocaleString('vi-VN')}</span></p><p class="k"><b>Số</b><span class="one">Chờ cấp số</span></p></div>`+row(['rkC','Chép phiếu','go']):`<h3>Ghi danh</h3><p>Tên thi đấu của bạn</p><input id="rkN" maxlength="16" autocomplete="off" placeholder="Nhập tên" aria-label="Tên thi đấu">`+row(['rkG','Ghi danh','go']);$('rkB').querySelectorAll('.one').forEach(fit);
 if(R)$('rkC').onclick=()=>navigator.clipboard.writeText(`K-DRIVE TCG, phiếu ghi danh xếp hạng\nTên: ${R.n}\nLối đánh: ${styN(St)}\nLúc: ${new Date(R.at).toLocaleString('vi-VN')}\nMã: ${R.id}`).then(()=>$('rkC').textContent='Đã chép',()=>$('rkC').textContent='Không chép được');
 else{const n=$('rkN'),g=$('rkG');g.disabled=true;n.oninput=()=>g.disabled=n.value.trim().length<2;g.onclick=()=>{D.reg={s:St,n:n.value.trim(),at:Date.now(),id:Math.random().toString(36).slice(2,8).toUpperCase()};save();sfx.win();rank()}}};
$('rkX').onclick=()=>home();
// Đạt rồi thì Tập với AI là đấu khắc chế: chưa có đội nào bị soi thì đánh một ván thường để AI soi
$('hJo').onclick=()=>{const J=D.jo;if(J?.st==='done'||(!J||J.st==='new')&&nB())return nextUp();jour()};
$('hRk').onclick=()=>{if(nB())return rank();open(`<h2>Đấu xếp hạng chưa mở</h2><p>Có 1 huy hiệu là vào được</p>${D.jo?.ans?joBar()+`<p class="one" style="white-space:nowrap">${joSay()}</p>`:''}`+row(['x','Để sau'],['y','Tập với AI','go']),1);$('x').onclick=close;$('y').onclick=()=>jour()};
$('hMore').onclick=()=>{const L=[['hGo','Đấu thường'],...(D.du?[['hKc','Đấu khắc chế']]:[]),['hPrac','Bài tập'],['hTeam','Chọn đội'],['hLv','Máy: '+LV[D.lv]],['hRule','Luật nhanh'],['hHis','Nhật ký'],...(D.jo?.style?[['jz','Lối đánh của tôi']]:[])];
 open(`<h2>Menu ẩn</h2><p class="one" style="white-space:nowrap">${$('goal').textContent}</p><div class="mo">${L.map(([i,t])=>`<button class="b" data-m="${i}">${t}</button>`).join('')}</div>`+row(['x','Đóng','go']),1);$('box').querySelectorAll('.mo .b').forEach(fit);$('x').onclick=close;
 $('box').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const i=b.dataset.m;if(i==='jz')return jour(0,1);if(i==='hLv'){$(i).click();b.textContent='Máy: '+LV[D.lv];return}close();$(i).click()})};
const boot=d=>{if(window.KDRIVE)kdSet(window.KDRIVE);home();if(window.parent!==window)try{window.parent.postMessage({type:'kdtcg:ready'},'*')}catch(e){}if(d?.on==='play'&&D.game)resume(D.game);else if(d?.on==='team')team();else if(d?.on==='prac'||d?.on==='play'&&D.prac)prac();if(!D.jo&&!d?.on)intro()};
{const okT=t=>t.length===5&&t.every(i=>C[i]&&(D.all||PIC.has(i)));if(!okT(D.last))D.last=okT(D.team)?D.team:[];D.team=okT(D.team)||D.game?D.team:[]}
hot?.ready?hot.ready(boot):boot(hot?.data);
}
