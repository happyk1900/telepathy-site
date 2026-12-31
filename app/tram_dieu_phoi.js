/* ===== NHẬT KÝ LỖI: mọi khối try/catch từng nuốt lỗi im lặng giờ ghi lại (gộp trùng, giữ 30 dòng khác nhau) vào localStorage 'kd_errlog'.
   Xem bằng nút "Nhật ký" ở Trạm (phần LỖI). Không ném lại lỗi, không đổi cách app chạy. ===== */
function kdErr(e, tag) {
    try {
        const st = String((e && e.stack) || ''), m = st.match(/tram_dieu_phoi\.js:(\d+)/) || st.match(/([\w.]+\.js):(\d+)/);
        const key = String((e && e.message) || e) + ' @' + (m ? (m[2] ? m[1] + ':' + m[2] : m[1]) : '?') + (tag ? ' [' + tag + ']' : '');
        const L = localStorage; let a = []; try { a = JSON.parse(L.getItem('kd_errlog') || '[]'); } catch (x) {}
        const d = new Date(), t = d.getDate() + '/' + (d.getMonth() + 1) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
        const f = a.find(r => r.k === key);
        if (f) { f.n++; f.t = t; } else { a.push({ k: key, n: 1, t: t }); }
        L.setItem('kd_errlog', JSON.stringify(a.slice(-30)));
        if (!f) console.warn('[kd]', key);
    } catch (x) {}
}
window.addEventListener('error', ev => { kdErr(ev.error || ev.message, 'global'); });
window.addEventListener('unhandledrejection', ev => { kdErr(ev.reason, 'promise'); });
        let sharedAudioCtx = null;
        let isEditingExistingProfile = false;
        let currentDirectives = [];

        function playTapSound(freq = 680) {
            if (window.KDSfx && KDSfx.play('tap')) return;   // file sfx_tap.mp3 nếu có, không thì âm dự phòng
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
                if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();
                const osc = sharedAudioCtx.createOscillator();
                const gain = sharedAudioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, sharedAudioCtx.currentTime);
                gain.gain.setValueAtTime(0.08, sharedAudioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, sharedAudioCtx.currentTime + 0.12);
                osc.connect(gain);
                gain.connect(sharedAudioCtx.destination);
                osc.start();
                osc.stop(sharedAudioCtx.currentTime + 0.12);
            } catch (e) { kdErr(e); }
        }

        function switchView(viewId) {
            document.querySelectorAll('.view-screen').forEach(v => v.classList.remove('active'));
            const target = document.getElementById(viewId);
            if (target) target.classList.add('active');
            /* đĩa bay nổi "Việc tiếp theo" chỉ ở Trạm: rời Trạm là ẩn ngay (trước đây phải chờ lần vẽ lại kế tiếp, tới ~1 phút) */
            try { const mg = document.getElementById('mg-btn'); if (mg && viewId !== 'view-hub') mg.style.display = 'none'; else if (viewId === 'view-hub' && typeof paintMagic === 'function') paintMagic(); } catch (e) { kdErr(e); }
        }

        /* ---------- LUỒNG HỒ SƠ LÕI & MỤC TIÊU ---------- */
        /* Năm sinh, chiều cao, cân nặng: chọn từ danh sách, không điền sẵn (tránh gõ sai). Năm sinh mới nhất = năm nay - 16 (tối thiểu 16 tuổi). */
        function fillPicker(id, from, to, step, unit) {
            const el = document.getElementById(id); if (!el || el.dataset.built === '1') return;
            let h = '<option value="">Chọn…</option>';
            if (step > 0) for (let v = from; v <= to; v += step) h += '<option value="' + v + '">' + v + (unit || '') + '</option>';
            else for (let v = from; v >= to; v += step) h += '<option value="' + v + '">' + v + (unit || '') + '</option>';
            el.innerHTML = h; el.dataset.built = '1';
        }
        function buildProfilePickers() {
            fillPicker('input-birth-year', new Date().getFullYear() - 16, 1940, -1, '');
            fillPicker('input-height', 120, 220, 1, '');
            fillPicker('input-weight', 30, 200, 1, '');
            try { KDPick.body({ sex: 'input-sex', year: 'input-birth-year', h: 'input-height', w: 'input-weight' }); } catch (e) { kdErr(e); }   /* ô chọn gọn thay danh sách vuốt dài */
            const sl = (id, kind, key, we) => { const el = document.getElementById(id); if (el) el.innerHTML = sleepOpts(kind, KDClock.getSleep(key), we); };
            sl('input-bed', 'bed', 'bed', false); sl('input-wake', 'wake', 'wake', false); sl('input-bed-we', 'bed', 'bedWe', true); sl('input-wake-we', 'wake', 'wakeWe', true);
        }
        function setPicker(id, val) {
            const el = document.getElementById(id); if (!el) return;
            const v = String(val);
            if (![...el.options].some(o => o.value === v)) { const o = document.createElement('option'); o.value = v; o.textContent = v; el.appendChild(o); }
            el.value = v;
        }
        function biQ(open) {
            const box = document.querySelector('#view-body-input .view-scroll'), q = document.getElementById('bi-q'); if (!box) return;
            box.querySelectorAll('.gn-pbk,.gn-pop').forEach(x => x.remove());
            if (q) q.setAttribute('aria-expanded', open ? 'true' : 'false');
            if (!open) return;
            const bk = document.createElement('div'); bk.className = 'gn-pbk'; bk.onclick = () => biQ(false);
            const pop = document.createElement('div'); pop.className = 'gn-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Giải thích');
            pop.innerHTML = '<b>Dữ liệu cơ thể</b><p>Để AI phân tích thói quen và cảnh báo. Dành cho người từ 16 tuổi, chỉ mang tính tham khảo.</p><p>Giờ ngủ và giờ thức dậy để chỉnh nhạc và nhắc nghỉ ngơi. Có thể để "Tự động".</p><p>Cuối tuần là đêm thứ Sáu và đêm thứ Bảy.</p>';
            box.appendChild(bk); box.appendChild(pop);
        }
        function openBodyInputScreen(allowBackToGoals = false) {
            isEditingExistingProfile = allowBackToGoals;
            const profile = KDriveCore.getProfile();
            const backBtn = document.getElementById('btn-back-from-input');
            if (backBtn) backBtn.style.visibility = (profile && KDriveCore.isInitialized()) ? 'visible' : 'hidden';   /* chưa đủ hồ sơ (thiếu giới tính) thì Quay lại không có chỗ về: ẩn đi */
            biErr(profile && !profile.sex ? 'Chọn giới tính sinh học để tiếp tục.' : '');

            biQ(false); const bq = document.getElementById('bi-q'); if (bq) bq.onclick = () => biQ(bq.getAttribute('aria-expanded') !== 'true');
            buildProfilePickers();
            if (profile) {
                setPicker('input-birth-year', profile.birthYear);
                setPicker('input-height', profile.height);
                setPicker('input-weight', profile.weight);
                if (profile.sex) document.getElementById('input-sex').value = profile.sex;
            }
            switchView('view-body-input');
        }

        function biErr(msg, focusId) {
            const e = document.getElementById('bi-err'); if (e) { e.textContent = msg || ''; e.style.display = msg ? 'block' : 'none'; }
            if (msg && focusId) { const f = document.getElementById(focusId); if (f) { try { f.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) {} f.style.outline = '2px solid #ff7a7a'; setTimeout(() => { f.style.outline = ''; }, 2500); } }
            else if (msg) { try { document.querySelector('#view-body-input .view-scroll').scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) {} }
        }
        function handleBackFromInput() {
            playTapSound(520);
            if (isEditingExistingProfile && KDriveCore.isInitialized()) openGoalsScreen();
            else if (KDriveCore.isInitialized()) openHubScreen();
        }

        function saveCoreProfileAndShowGoals() {
            const birthYear = parseInt(document.getElementById('input-birth-year').value, 10);
            const height = parseFloat(document.getElementById('input-height').value);
            const weight = parseFloat(document.getElementById('input-weight').value);

            const sex = document.getElementById('input-sex').value;
            const maxYear = new Date().getFullYear() - 16;
            if (!sex) { biErr('Chọn giới tính sinh học.', 'input-sex'); return; }
            if (!birthYear || birthYear < 1940 || birthYear > new Date().getFullYear()) {
                biErr('Vui lòng chọn năm sinh.', 'input-birth-year');
                return;
            }
            if (birthYear > maxYear) {
                biErr('K-DRIVE dành cho từ 16 tuổi.', 'input-birth-year');
                return;
            }
            if (!height || height < 100 || height > 230) {
                biErr('Vui lòng chọn chiều cao.', 'input-height');
                return;
            }
            if (!weight || weight < 30 || weight > 200) {
                biErr('Vui lòng chọn cân nặng.', 'input-weight');
                return;
            }

            [['input-bed', 'bed'], ['input-wake', 'wake'], ['input-bed-we', 'bedWe'], ['input-wake-we', 'wakeWe']].forEach(x => { const el = document.getElementById(x[0]); if (el) KDClock.setSleep(x[1], el.value); });
            const saved = KDriveCore.saveProfile(birthYear, height, weight, sex);
            if (saved && saved.error) { biErr('Chưa lưu được. Kiểm tra lại.'); return; }
            biErr('');
            playTapSound(820);
            /* mục tiêu do máy chủ tính: chờ tối đa 6 giây rồi vào màn Mục tiêu; chưa có thì tự cập nhật khi có mạng */
            let _go = false; const goNext = () => { if (_go) return; _go = true; openGoalsScreen(); };
            setTimeout(goNext, 6000);
            if (saved && saved.ready && saved.ready.then) saved.ready.then(goNext, goNext); else goNext();
        }


        /* ===== MỤC TIÊU: pop-up giới thiệu + lý do khoa học từng mục tiêu ===== */
        function gpShow(html) { const c = document.getElementById('gp-card'), o = document.getElementById('gp-ov'); if (!c || !o) return; c.innerHTML = html; o.classList.add('on'); }
        function gpHide() { const o = document.getElementById('gp-ov'); if (o) o.classList.remove('on'); try { document.getElementById('gp-card').classList.remove('gn-why'); } catch (e) {} }
        function goalsIntroShow() {
            gpShow('<div class="gp-ic"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#f0c46a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/></svg></div><h2>Mục tiêu của bạn</h2>' +
                '<p>Chạm từng mục tiêu để xem vì sao.</p>' +
                '<button type="button" class="gp-ok" onclick="goalsIntroOk()">Mình hiểu rồi</button>');
        }
        function goalsIntroOk() { try { localStorage.setItem('kdrive_goals_intro', '1'); } catch (e) { kdErr(e); } gpHide(); }
        function goalWhyData(k) { return window.KDGoalWhy ? KDGoalWhy.data(k) : null; }
        function gnWhy(k, el) {
            const d = goalWhyData(k); if (!d) return; playTapSound(760);
            const c = document.getElementById('gp-card'); c.classList.add('gn-why');
            try { ['--c', '--cg', '--cf', '--cb', '--cs'].forEach(v => c.style.setProperty(v, el.style.getPropertyValue(v))); } catch (e) { kdErr(e); }
            gpShow('<h2 class="gp-h2">' + d.t + '</h2>' + d.p.map(x => '<p>' + x + '</p>').join('') + '<div class="gp-note">' + d.n + '</div><button type="button" class="gp-ok" onclick="gpHide()">Đóng</button>');
        }
        function openGoalWhy(k) {
            const d = goalWhyData(k); if (!d) return; playTapSound(760);
            gpShow('<h2 class="gp-h2">' + d.t + '</h2>' + d.p.map(x => '<p>' + x + '</p>').join('') + '<div class="gp-note">' + d.n + '</div><button type="button" class="gp-ok" onclick="gpHide()">Đóng</button>');
        }


        /* ===== TỰ CHỈNH MỤC TIÊU: có giới hạn khoảng an toàn; chạm số là lưu ngay ===== */
        const GOAL_CFG = { hr: { key: 'kdrive_target_hr', id: 'goal-hr', min: 100, max: 170, step: 1 }, fat: { key: 'kdrive_target_fat', id: 'goal-fat', min: 10, max: 35, step: 1 },
            weight: { key: 'kdrive_target_weight', id: 'goal-weight', min: 40, max: 120, step: 1 }, water: { key: 'kdrive_target_water', id: 'goal-water', min: 40, max: 65, step: 1 },
            sleep: { key: 'kdrive_target_sleep', id: 'goal-sleep', get min() { try { return KDriveCore.isTeen() ? 5 : 6; } catch (e) { return 6; } }, max: 9, step: 1 }, steps: { key: 'kdrive_target_steps', id: 'goal-steps', min: 3000, max: 15000, step: 500 } };
        const GOAL_LB = { hr: 'nhịp tim tập luyện', fat: 'tỷ lệ mỡ', weight: 'cân nặng mục tiêu', water: 'tỷ lệ nước', sleep: 'thời lượng ngủ', steps: 'bước chân' };
        const GOAL_UN = { hr: 'nhịp/phút', fat: '%', weight: 'kg', water: '%', sleep: 'giờ', steps: 'bước' };
        /* chạm biểu tượng cờ lê trên ô: chỉnh riêng mục tiêu đó, lưu ngay (có khoảng an toàn) */
        function gnEdit(k, el) {
            const cfg = GOAL_CFG[k]; if (!cfg) return; playTapSound(760);
            const v = document.getElementById(cfg.id), fmt = x => cfg.id === 'goal-steps' ? Number(x).toLocaleString('vi-VN') : String(x).replace('.', ',');
            const c = document.getElementById('gp-card'); c.classList.add('gn-why');
            try { ['--c', '--cg', '--cf', '--cb', '--cs'].forEach(x => c.style.setProperty(x, el.style.getPropertyValue(x))); } catch (e) { kdErr(e); }
            gpShow('<h2 class="gp-h2">Chỉnh ' + GOAL_LB[k] + '</h2><div class="gn-ed"><i role="button" data-d="-1" aria-label="Giảm">−</i><b id="gn-ed-v">' + v.textContent + '<small>' + GOAL_UN[k] + '</small></b><i role="button" data-d="1" aria-label="Tăng">+</i></div><div class="gp-note">Khoảng cho phép: ' + fmt(cfg.min) + ' đến ' + fmt(cfg.max) + ' ' + GOAL_UN[k] + '.</div><button type="button" class="gp-ok" onclick="gpHide()">Xong</button>');
            c.querySelector('.gn-ed').onclick = e => {
                const b = e.target.closest('i'); if (!b) return;
                const cur = parseFloat(String(v.textContent).replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')) || cfg.min;
                const nx = Math.max(cfg.min, Math.min(cfg.max, Math.round((cur + (+b.dataset.d) * cfg.step) * 10) / 10));
                v.textContent = fmt(nx); document.getElementById('gn-ed-v').firstChild.nodeValue = fmt(nx);
                try { const kk = Object.keys(GOAL_CFG).find(q => GOAL_CFG[q] === cfg); if (window.KDriveCore && KDriveCore.setUserTarget && kk) KDriveCore.setUserTarget(kk, nx); else localStorage.setItem(cfg.key, String(nx)); } catch (x) {} playTapSound(b.dataset.d === '1' ? 800 : 700);
            };
        }
        const WARN_ICO = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3.2 22 20.5H2z" fill="#ffc42e" stroke="#e39a00" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 9.5v5" stroke="#5a3a00" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.2" fill="#5a3a00"/></svg>';
        function gnQ(open) {
            const box = document.getElementById('gn-box'), q = document.getElementById('gn-q'); if (!box) return;
            box.querySelectorAll('.gn-pbk,.gn-pop').forEach(x => x.remove());
            if (q) q.setAttribute('aria-expanded', open ? 'true' : 'false');
            if (!open) return;
            const bk = document.createElement('div'); bk.className = 'gn-pbk'; bk.onclick = () => gnQ(false);
            const pop = document.createElement('div'); pop.className = 'gn-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Giải thích');
            pop.innerHTML = '<b>Mục tiêu tương lai</b><p>Đích bạn hướng tới của cả chương trình, tính từ chỉ số của bạn. Việc mỗi ngày thì theo Level. Bạn chỉnh lại được sau.</p><p>Chạm ô để xem vì sao.</p><p>Chạm <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3.5 17.2a1.6 1.6 0 0 0 2.3 2.3l5.8-5.8a4 4 0 0 0 5.1-5.4l-2.5 2.5-2.1-.5-.5-2.1z"/></svg> để chỉnh mục tiêu đó.</p>';
            box.appendChild(bk); box.appendChild(pop);
        }
        /* vừa một màn: màn thấp hoặc phóng chữ lớn thì thu gọn hàng, rồi mới bỏ vòng */
        function gnFit() {
            const box = document.getElementById('gn-box'), v = document.getElementById('view-goals'); if (!box || !v || !box.clientHeight) return;
            v.classList.remove('gn-t1', 'gn-t2');
            const over = () => box.scrollHeight > box.clientHeight + 1;
            const hh = () => { const h = document.getElementById('gn-hero'); return h ? h.clientHeight : 999; };
            if (over() || hh() < 190) { v.classList.add('gn-t1'); if (over()) v.classList.add('gn-t2'); }   /* vòng nhỏ hơn 190px thì thu gọn hàng để vòng to lại */
        }
        window.addEventListener('resize', () => { try { gnFit(); } catch (e) {} });
        function openGoalsScreen() {
            const profile = KDriveCore.getProfile();
            if (!profile) { openBodyInputScreen(false); return; }

            const tgt = Object.assign({}, KDriveCore.getTargets());
            /* màn này là MỤC TIÊU CẢ CHƯƠNG TRÌNH (đích hướng tới), không phải việc của Level hôm nay: nhịp tim và bước chân lấy mốc gốc từ hồ sơ, trừ khi người chơi tự chỉnh */
            try {
                const uo = KDriveCore.userTargets() || {}, ch = parseFloat(localStorage.getItem('kdrive_core_hr')) || 0;
                if (!uo.hr && ch > 0) tgt.hr = ch;
                if (!uo.steps) tgt.steps = 6000;
            } catch (e) { kdErr(e); }
            document.getElementById('goal-summary-desc').innerHTML = `${profile.birthYear} &nbsp;•&nbsp; ${profile.height} cm &nbsp;•&nbsp; ${profile.weight} kg <span class="gm-ic">${window.KDIco ? KDIco.html('pen', 18) : ''}</span>`;
            document.getElementById('goal-legal').innerHTML = '<span class="gl-ic"><img src="assets/ui2/ghi_chu.webp" alt="" width="22" height="22"></span><span>Mốc tham khảo, không phải tư vấn y khoa.</span>';
            const teen = KDriveCore.isTeen();
            let noWatch = false; try { noWatch = KDriveCore.getDevices().watch === false; } catch (e) { kdErr(e); }
            const keys = teen ? ['hr', 'sleep', 'steps'] : ['hr', 'fat', 'weight', 'water', 'sleep', 'steps'];
            const show = keys.filter(k => !(k === 'hr' && noWatch) && !(window.KD_WEB && k === 'steps'));
            const COL = { hr: [255, 141, 136], fat: [255, 168, 74], weight: [255, 207, 86], water: [74, 212, 255], sleep: [181, 137, 255], steps: [127, 176, 255] };
            const IC2 = { hr: 'tim_muc_tieu', fat: 'mo_co_the', weight: 'ta', water: 'giot_nuoc', sleep: 'trang_ngu', steps: 'giay_xanh_co' };
            const TN = { hr: 't-rd', fat: 't-or', weight: 't-go', water: 't-cy', sleep: 't-pu', steps: 't-bl' };
            const LB = { hr: 'Nhịp tim tập luyện', fat: 'Tỷ lệ mỡ cơ thể', weight: 'Cân nặng mục tiêu', water: 'Tỷ lệ nước cơ thể', sleep: 'Thời lượng ngủ', steps: 'Mục tiêu bước chân' };
            const UN = { hr: 'nhịp/phút', fat: '%', weight: 'kg', water: '%', sleep: 'giờ', steps: 'bước' };
            const fmtV = (k, v) => { v = Number(v) || 0; if (k === 'steps') return Math.round(v).toLocaleString('vi-VN'); if (k === 'hr') return String(Math.round(v)); const r = Math.round(v * 10) / 10; return r % 1 === 0 ? String(r) : String(r).replace('.', ','); };
            const cv = (k, d) => { const rgb = COL[k].join(','); return '--c:rgb(' + rgb + ');--cg:rgba(' + rgb + ',.85);--cf:rgba(' + rgb + ',.14);--cb:rgba(' + rgb + ',.52);--cs:rgba(' + rgb + ',.13);--d:' + d + 's'; };
            const n = show.length, CC = 2 * Math.PI * 86, sgl = CC / n - 14, WR = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff6dc" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>';
            const GN_ICO = { hr: '<path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.7c0 5.4-7.5 10-7.5 10z"/><path d="M7 12.5h3l1.5-2.5 2 4 1.3-1.5H17"/>', fat: '<path d="M12 12V4a8 8 0 1 1-8 8h8z"/>', weight: '<path d="M6 8h12l2 12H4z"/><circle cx="12" cy="5.2" r="2.2"/>', water: '<path d="M12 3.5s6 6.2 6 10.6a6 6 0 0 1-12 0C6 9.7 12 3.5 12 3.5z"/>', sleep: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>', steps: '<path d="M4 17l4-9 4 5 3-3 5 7z"/><path d="M3 20h18"/>' };
            let arcs = '', bds = '', tiles = '';
            show.forEach((k, i) => {
                const rgb = COL[k].join(',');
                arcs += '<circle cx="100" cy="100" r="86" stroke="rgb(' + rgb + ')" stroke-dasharray="' + sgl.toFixed(1) + ' ' + (CC - sgl).toFixed(1) + '" transform="rotate(' + (i * (360 / n) - 90 + 7).toFixed(1) + ' 100 100)" style="filter:drop-shadow(0 0 4px rgb(' + rgb + '))"/>';
                const mid = (i * (360 / n) - 90 + 7 + (360 / n - 9.3) / 2) * Math.PI / 180, bx = 50 + Math.cos(mid) * 43, by = 50 + Math.sin(mid) * 43;
                bds += '<span class="gn-bd" style="left:' + bx.toFixed(2) + '%;top:' + by.toFixed(2) + '%;' + cv(k, (0.3 + i * 0.1).toFixed(2)) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + GN_ICO[k] + '</svg></span>';
                tiles += '<div class="gn-t ' + TN[k] + '" role="button" tabindex="0" data-k="' + k + '" style="' + cv(k, (0.2 + i * 0.08).toFixed(2)) + '"><img class="gn-ic" src="assets/ui2/' + IC2[k] + '.webp" alt="" aria-hidden="true"><span class="gn-lb">' + LB[k] + '</span><span class="metric-val-wrap">' + ((k === 'sleep' && !teen) || k === 'steps' ? '<span class="gn-ge">≥</span>' : '') + '<b class="metric-val" id="goal-' + k + '">' + fmtV(k, tgt[k]) + '</b><small class="metric-unit">' + UN[k] + '</small></span><button type="button" class="gn-wr" data-wr="' + k + '" aria-label="Chỉnh ' + LB[k].toLowerCase() + '"><img src="assets/ui2/nut_vang.webp" alt="">' + WR + '</button></div>';
            });
            let av = ''; try { av = kdMascot(getCompanion(), 3, { noCrown: true }); } catch (e) { kdErr(e); }   /* giữa vòng: nhân vật người chơi đang dùng */
            document.getElementById('gn-hero').innerHTML = '<div class="gn-wheel"><svg class="gn-arcs" viewBox="0 0 200 200">' + arcs + '</svg></div><div class="gn-disc"><div class="gn-av">' + av + '</div></div>' + bds;   /* bỏ vòng quỹ đạo quay và các nút icon quanh vòng: chỉ còn hai vòng tròn + tiến độ */
            const grid = document.getElementById('gn-grid'); grid.className = 'gn-grid'; grid.innerHTML = tiles;
            grid.onclick = e => { const w = e.target.closest && e.target.closest('.gn-wr'); const t = e.target.closest && e.target.closest('.gn-t'); if (!t) return; if (w) gnEdit(t.getAttribute('data-k'), t); else gnWhy(t.getAttribute('data-k'), t); };

            gnQ(false); const gq = document.getElementById('gn-q'); if (gq) gq.onclick = () => gnQ(gq.getAttribute('aria-expanded') !== 'true');
            playTapSound(740);
            switchView('view-goals');
            setTimeout(gnFit, 60); setTimeout(gnFit, 500);
            if (typeof flowStage === 'function' && flowStage() === 'goals') window.__goalsSeen = true;
        }


        /* ---------- HUY HIỆU THÀNH VIÊN + TẤM MỜI ---------- */
        const KDM_CROWN = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>';
        function memberState() {
            let t = { id: 't0', active: false, daysLeft: 0, name: '' };
            try { t = KD.tier(); } catch (e) { kdErr(e); }
            if (t.id !== 't0' && t.active) return (t.daysLeft <= 3 && !payClosed()) ? { k: 'exp', a: t.auto ? 'Sắp gia hạn' : 'Gia hạn gói', b: 'còn ' + t.daysLeft + ' ngày', t } : { k: 'on', a: t.name, b: 'còn ' + t.daysLeft + ' ngày', t };
            return { k: 'free', a: 'Thành viên', b: payClosed() ? 'sắp mở' : 'từ 29.000đ', t };
        }
        /* thanh toán đang đóng (KD_PAYMENTS_OPEN trong kdrive_core.js): không mời mua, không nhắc gia hạn */
        function payClosed() { return window.KD_PAYMENTS_OPEN !== true; }
        function offerLabelOn(s) {
            try { if (payClosed()) return false; if (s.k !== 'free' || !KD.offer.avail()) return false; if (flowOn()) return false; } catch (e) { return false; }
            return true;
        }
        function offerInfo() { try { const t = (KD.tiers || []).filter(x => x.id === 't1')[0] || KD.tiers[1]; return { t, coins: KD.offer.info.coins, price: KD.offer.price(t), full: t.vnd }; } catch (e) { return null; } }
        function offerGifts(oi) {
            let ids = []; try { ids = [KD.offer.info.frame, KD.offer.info.title].concat(KD.offer.info.items || []); } catch (e) { kdErr(e); }
            const F = id => { try { return KD_RADAR_ITEMS.find(id) || kdItem(id); } catch (e) { return null; } };
            let av = ''; try { av = kdMascot(getCompanion(), 3); } catch (e) { kdErr(e); }
            const t0 = (KD.tiers || [])[0], t1 = oi.t, pct = Math.round((t1.coin / (t0 ? t0.coin : 25) - 1) * 100);
            const st = '<div class="kdo-st one"><div><b>+' + pct + '%</b><span>Coin thêm mỗi nhiệm vụ</span></div></div>';
            let sum = 0;
            const card = id => {
                const it = F(id); if (!it) return '';
                const sl = id.slice(0, 2); let pv = '';
                if (sl === 'fr') pv = '<div class="kdo-pf ' + it.cls + '">' + av + '</div>';
                else if (sl === 'st') { let a2 = ''; try { a2 = kdMascot(getCompanion(), 3, { acc: it.acc, noCrown: !!it.noCrown }); } catch (e) { kdErr(e); } pv = '<div class="kdo-pf kdo-wear">' + a2 + '<i class="sp s1"></i><i class="sp s2"></i><i class="sp s3"></i></div>'; }
                else if (sl === 'ti') pv = '<div class="kdo-pt">Người Mở Cửa</div>';
                else if (sl === 'sw') pv = '<div class="kdo-ps"><i class="' + it.cls + '"></i></div>';
                else if (sl === 'wv') pv = '<div class="kdo-pw"><div class="kdw-fx ' + it.cls + '"><i></i><i></i><i></i></div></div>';
                else if (sl === 'ob') pv = '<div class="kdo-po kdo ' + it.cls + '"></div>';
                else if (sl === 'gr') pv = '<div class="kdo-ps kdo-rd"><i></i><b class="d1"></b><b class="d2"></b><b class="d3"></b></div>';
                else pv = '<div class="kdo-pg">' + it.name + '</div>';
                let pr = '';
                if (it.price && sl !== 'gr') { sum += it.price; pr = '<em><s>' + it.price + ' Coin</s> Tặng</em>'; }
                return '<div class="kdo-g"><div class="kdo-pv">' + pv + '</div><b>' + (sl === 'ti' ? 'Người Mở Cửa' : sl === 'gr' ? 'Mở Đồng đội' : it.name) + '</b>' + pr + '</div>';
            };
            const cards = ids.map(card).join('');
            return st + '<div class="kdo-gal">' + cards + '</div>' + (sum ? '<div class="kdo-sum">Quà trị giá <b>' + sum + ' Coin</b></div>' : '');
        }
        function vnd(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; }
        function placeMemberBadge() {
            const c = document.getElementById('wx-chip'), m = document.getElementById('kdm'); if (!c || !m) return;
        }
        function paintMemberBadge() {
            const m = document.getElementById('kdm'); if (!m) return;
            let guest = false; try { guest = KD.guest(); } catch (e) { kdErr(e); }
            if (guest) { m.hidden = true; return; }
            const s = memberState();
            const tid = s.k === 'free' ? 't0' : ((s.t && s.t.id) || 't0');
            const TONE = { t0: '#8a7fb8', t5: '#6C7A89', t1: '#1FA463', t2: '#2F7BE8', t3: '#8A3FE0', t4: '#D98A0B' };
            m.className = 'kdm ' + s.k + ' ' + tid; m.style.setProperty('--c', s.k === 'exp' ? '#ff7a45' : TONE[tid]);
            m.innerHTML = '<span class="ic">' + (window.KDTierArt ? KDTierArt.svg(tid) : KDM_CROWN) + '</span>' + (s.k === 'exp' ? '<i class="dot">!</i>' : '') + (offerLabelOn(s) ? '<em class="nhn">Nhận ưu đãi</em>' : '') + '<span class="tx">' + s.a + '<small>' + s.b + '</small></span>';
            m.setAttribute('aria-label', s.k === 'free' ? (payClosed() ? 'Thành viên K-DRIVE, các gói sắp mở' : 'Thành viên K-DRIVE, xem các gói từ 29.000 đồng') : s.a + ', ' + s.b);
            m.hidden = false; placeMemberBadge(); try { setTimeout(mgPlace, 0); setTimeout(mgPlace, 400); } catch (e) { kdErr(e); }
        }
        /* huy hiệu thành viên vẽ lại khi quay về từ trang gói hoặc khi máy chủ trả gói về muộn */
        (function () {
            const re = () => { try { paintMemberBadge(); } catch (e) { kdErr(e); } };
            let last = 0;
            window.addEventListener('pageshow', re);
            window.addEventListener('kd-sub', re);
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) return; re();
                const now = Date.now(); if (now - last < 20000) return; last = now;
                try { if (window.KDSync && KDSync.bootstrap) { const p = KDSync.bootstrap(); if (p && p.then) p.then(re, re); } } catch (e) { kdErr(e); }
            });
        })();
        function openMemberPage() { playTapSound(640); closeMemberSheet(); window.location.href = 'goi_thang.html'; }
        function closeMemberSheet() { const w = document.getElementById('kds-wrap'); if (w) { w.classList.remove('on'); w.setAttribute('aria-hidden', 'true'); } }
        /* chạm biểu tượng thành viên: hiện bảng thông tin; chạm nút trong bảng mới sang trang gói để đồng ý mua */
        function openMemberSheet() {
            playTapSound(640);
            const wr = document.getElementById('kds-wrap'), box = wr.querySelector('.kds'), oi = offerInfo();
            const offerMode = !payClosed() && oi && memberState().k === 'free' && KD.offer.avail();
            box.classList.toggle('offer', !!offerMode);
            const pr = document.getElementById('kds-price'), cta = document.getElementById('kds-cta');
            if (!pr.dataset.def) { pr.dataset.def = pr.textContent; cta.dataset.def = cta.textContent; }
            if (!offerMode) { pr.textContent = pr.dataset.def; cta.textContent = cta.dataset.def; }
            try { const cl = payClosed(), rows = box.querySelectorAll('.row'); if (rows[2]) rows[2].style.display = cl ? 'none' : ''; pr.style.display = cl ? 'none' : ''; document.getElementById('kds-gift').style.display = cl ? 'none' : ''; cta.textContent = cl ? 'Xem các gói' : cta.dataset.def; } catch (e) { kdErr(e); }
            if (offerMode) {
                document.getElementById('kds-t').textContent = 'Quà tháng đầu';
                document.getElementById('kds-sub').textContent = '';
                document.getElementById('kds-gift').innerHTML = '<div class="kdo-coin"><svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="kdoc" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#ffc83a"/><stop offset="1" stop-color="#d98a0b"/></radialGradient></defs><circle cx="32" cy="32" r="28" fill="url(#kdoc)" stroke="#b36b00" stroke-width="2.5"/><circle cx="32" cy="32" r="20" fill="none" stroke="#fff0a8" stroke-width="2" opacity=".8"/><path d="M32 18v28M26 25c0-3 3-4.5 6-4.5s6 1.5 6 4.5-3 4-6 4.8-6 1.8-6 4.7 3 4.5 6 4.5 6-1.5 6-4.5" fill="none" stroke="#9a5a00" stroke-width="3" stroke-linecap="round"/></svg></div><div class="kdo-big">Nhận <b>' + oi.coins + '</b> Coin</div>' + offerGifts(oi);
                document.getElementById('kds-price').innerHTML = '<b>' + vnd(oi.price) + '</b> tháng đầu <s>' + vnd(oi.full) + '</s>';
                cta.textContent = 'Nhận ' + oi.coins + ' Coin';
                wr.classList.add('on'); wr.setAttribute('aria-hidden', 'false'); return;
            }
            try {
                const s = memberState(), exp = s.k === 'exp', on = s.k === 'on', auto = (exp || on) && s.t && s.t.auto;
                document.getElementById('kds-t').textContent = exp ? (auto ? 'Gói của bạn sắp tự gia hạn' : 'Gói của bạn sắp hết hạn') : (on ? s.a : 'Thành viên K-DRIVE');
                document.getElementById('kds-sub').textContent = exp ? (auto ? 'Còn ' + s.t.daysLeft + ' ngày, tự gia hạn.' : 'Gia hạn để giữ Coin.') : (on ? s.b : (payClosed() ? 'Gói tháng chưa mở bán. 1000 người đầu tiên được tặng gói Tầm Long 30 ngày.' : 'Mỗi ngày nhận thêm Coin.'));
            } catch (e) { kdErr(e); }
            const w = document.getElementById('kds-wrap'); w.classList.add('on'); w.setAttribute('aria-hidden', 'false');
        }
        /* hiện tối đa một lần mỗi ngày, chỉ khi gói sắp hết */
        function maybeMemberSheet() {
            try {
                const s = memberState(); if (s.k !== 'exp' || KD.guest()) return;   // chỉ tự hiện khi gói sắp hết; còn lại người chơi chạm biểu tượng thì mới thấy bảng
                const day = dayStr(window.kdDayDate ? kdDayDate() : new Date());
                if (localStorage.getItem('kdrive_member_sheet_day') === day) return;
                setTimeout(() => {
                    const hub = document.getElementById('view-hub'); if (!hub || !hub.classList.contains('active')) return;
                    if (document.querySelector('.pastel-modal.show, .pastel-modal.active, #kd-open, .gp-ov.on, .kdp-ov.on')) return;
                    try { if (flowOn()) return; } catch (e) { kdErr(e); }   // đang trong luồng người mới: không chen bảng thành viên
                    localStorage.setItem('kdrive_member_sheet_day', day);
                    const exp = s.k === 'exp';
                    const auto = exp && s.t.auto;
                    document.getElementById('kds-t').textContent = exp ? (auto ? 'Gói của bạn sắp tự gia hạn' : 'Gói của bạn sắp hết hạn') : 'Thành viên K-DRIVE';
                    document.getElementById('kds-sub').textContent = exp ? (auto ? 'Còn ' + s.t.daysLeft + ' ngày, tự gia hạn.' : 'Gia hạn để giữ Coin.') : 'Mỗi ngày nhận thêm Coin.';
                    const w = document.getElementById('kds-wrap'); w.classList.add('on'); w.setAttribute('aria-hidden', 'false');
                }, 2200);
            } catch (e) { kdErr(e); }
        }

        function openHubScreen() {
            if (!KDriveCore.isInitialized()) { openBodyInputScreen(false); return; }
            playTapSound(680);
            if (typeof flowStage === 'function' && flowStage() === 'goals' && window.__goalsSeen) { flowSet('input'); window.__goalsSeen = false; }
            switchView('view-hub');
            refreshOrbAndBadge();
            paintMemberBadge(); setTimeout(() => { try { paintMemberBadge(); } catch (e) { kdErr(e); } }, 9000);
            try { compDelayKick(7000); refreshCompanion(); } catch (e) { kdErr(e); }
            maybeAskCompanion();
            maybeMemberSheet();
            try { flowInputStart(); } catch (e) { kdErr(e); }
        }

        /* ---------- QUẢ CẦU KẾT NỐI VỚI AI & CHẤM ĐỎ ---------- */
        let animateNext = false;
        function deviceStatus() {
            const live = KDriveCore.getLiveMetrics(), dvc = KDriveCore.getDevices();
            KDriveCore.ensureCarriedWeight();
            const weight = KDriveCore.getLiveMetrics().weight > 0 || live.weight > 0;
            const watchData = KDriveCore.watchEvidence(live);
            // người chưa có đồng hồ: check-in cảm nhận hôm nay thay cho dữ liệu đồng hồ
            // cân chỉ tính là "đã kết nối" khi số đến từ cân thật; người chưa có cân (khai báo) thì số nhập tay là đủ
            const scaleOK = weight && (KDriveCore.getSources().weight === 'device' || dvc.scale === false);
            return { watch: watchData || (dvc.watch === false && !!KDriveCore.getCheckin()), scale: weight, scaleOK, watchData, dvc };
        }
        function isFullyConnected() {
            const d = deviceStatus();
            return localStorage.getItem('kdrive_ai_connected') === 'true' && d.watch && d.scale;
        }
        function softCount(list) { return (list || []).filter(d => !d.soft && !(d.kind === 'checkin' && d.open === false)).length; }
        /* Số bài đi làm còn lại hôm nay (cùng con số quả cầu nói và chấm đỏ đếm) */
        /* MỘT con số duy nhất cho chấm đỏ, quả cầu và danh sách "Việc hôm nay": mọi việc còn lại hôm nay */
        function pendingCount(isConnected) {
            const w = (workLeftN() > 0 ? 1 : 0) + partLeftN(), daily = dailyLeft();   // việc chính chỉ tính là 1 việc, dù còn mấy bài
            try { if (window.KDDaily && KDDaily.hasLevel() && !workApproved()) return daily; } catch (e) { kdErr(e); }   // chưa được duyệt làm việc chính: chỉ đếm việc cần xong để duyệt
            if (isConnected) return softCount(currentDirectives) + daily + w;
            const ci = ciLeft();
            let logTodo = 0; try { const k = KDDaily.list(dailyAuto).find(x => x.id === 'log'); if (ci > 0 && k && k.st === 'todo') logTodo = 1; } catch (e) { kdErr(e); }
            return ci + Math.max(0, daily - logTodo) + w;
        }
        function partLeftN() { try { return (partNeeded() && !partDoneToday()) ? 1 : 0; } catch (e) { return 0; } }   // ca việc thêm buổi tối còn chưa làm
        /* việc chính chưa xong (kể cả khi còn khóa hoặc chưa chọn nơi làm): bảng việc hôm nay không được báo 'đạt Vô Ngã' */
        function workPendingN() { try { if (!window.KDDaily || !KDDaily.hasLevel() || weekendOff()) return 0; return (workState() === 'done' || workPaintPartial().all) ? 0 : 1; } catch (e) { return 0; } }
        function workLeftN() { try { if (!window.KDDaily || !KDDaily.hasLevel() || !workChosen() || weekendOff() || !workApproved()) return 0; const p = workPaintPartial(); return (p.all || workState() === 'done') ? 0 : 3 - p.n; } catch (e) { return 0; } }   /* số bài việc chính còn lại hôm nay; tính cả sau 7 ngày đầu (trước đây hết 7 ngày thì luôn trả 0 nên bảng báo nhầm 'đạt Vô Ngã') */
        /* chấm đỏ cơ thể: bấm xem danh sách rồi thì tắt cho tới hết ngày; chỉ hiện lại nếu có thêm mục mới */
        function unseenTasks(n) { return n; }   // chấm đỏ = số việc còn chưa làm hôm nay: giữ nguyên cho tới 0:00, giảm dần khi làm xong; không tắt chỉ vì đã xem
        /* ===== QUẢ CẦU NÓI CHUYỆN ===== */
        let orbTimer = null, orbType = null, orbI = 0, orbSig = '';
        const ORB_MAP = { sleep_low: 'Đêm qua bạn ngủ ít hơn mức quen.', sleep_high: 'Đêm qua bạn ngủ đủ hơn mức quen.', steps_high: 'Hôm nay bạn đi nhiều hơn mức quen.', steps_low: 'Hôm nay bạn đi ít hơn mức quen.', hr_high: 'Nhịp tim hôm nay cao hơn mức quen.', pat_sleep_brain: 'Ngủ đủ thì điểm bài luận của bạn cao hơn.' };
        function orbStop() { clearInterval(orbTimer); clearInterval(orbType); orbTimer = orbType = null; orbSig = ''; const sub = document.getElementById('orb-status-sub'); if (sub) sub.classList.remove('typing'); }
        function orbTypeTo(el, txt) {
            clearInterval(orbType); let n = 0; el.textContent = ''; el.classList.add('typing');
            orbType = setInterval(() => { n++; el.textContent = txt.slice(0, n); if (n >= txt.length) { clearInterval(orbType); el.classList.remove('typing'); } }, 30);
        }
        function orbSpeak(lines) {
            const sig = lines.join('|'); if (sig === orbSig && orbTimer) return;
            orbStop(); orbSig = sig; const sub = document.getElementById('orb-status-sub');
            if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { sub.textContent = lines[0]; return; }
            orbI = 0; orbTypeTo(sub, lines[0]);
            if (lines.length > 1) orbTimer = setInterval(() => { orbI = (orbI + 1) % lines.length; orbTypeTo(sub, lines[orbI]); }, 7000);
            else orbTimer = setInterval(() => {}, 60000);
        }
        function bodyBlockers() { return (currentDirectives || []).filter(d => d.level !== 'info' && d.kind !== 'checkin'); }   // chỉ số cơ thể cần chú ý (không gồm mục check-in)
        function ciPlan() { try { return KDriveCore.checkinPlan(); } catch (e) { return { items: [], remaining: 0, missing: 0 }; } }
        function ciLeft() { return ciPlan().remaining; }   // số mục check-in đã mở mà chưa làm
        /* Nhịp 7 ngày đầu: chỉ nói chuyện thể lực để được đi làm, rồi nhắc đi làm. Hết 7 ngày trở lại lời nhắc đầy đủ. */
        function onbInfo() {
            try {
                if (adaptLeft() === 0 || !window.KDDaily || !KDDaily.hasLevel()) return null;
                if (!workChosen()) return { kind: 'pick', n: 0 };
                if (weekendOff()) return { kind: 'rest', n: 0 };   // ngày nghỉ: không nói chuyện "để mở việc chính"
                if (!workApproved()) { const g = workGate(); return { kind: 'gate', n: g ? Math.max(1, g.total - g.done) : 1 }; }
                const p = workPaintPartial();
                if (p.all || workState() === 'done') return { kind: 'done', n: 0 };
                return { kind: 'work', n: 3 - p.n };
            } catch (e) { return null; }
        }
        function onbOrb(o) {
            return o.kind === 'gate' ? ['Hoàn thành ' + o.n + jw(' việc thể lực để mở việc chính.'), 'Chạm chấm đỏ để xem việc hôm nay.']
                : o.kind === 'pick' ? []
                : o.kind === 'rest' ? ['Hôm nay là ngày nghỉ của việc này.', jw('Mai mình làm việc chính lại nhé.')]
                : o.kind === 'done' ? [jw('Hôm nay bạn đã xong việc chính.'), jw('Hẹn mai làm việc chính tiếp nhé.')]
                : (() => { const t = pendingCount(true); return [jw('Đến giờ làm việc chính rồi.'), t > 1 ? 'Hôm nay còn ' + t + ' việc, trong đó việc chính còn ' + o.n + ' bài.' : 'Hôm nay còn ' + o.n + jw(' bài việc chính, rảnh lúc nào làm lúc đó.')]; })();
        }
        /* Mục tiêu ngày thứ 3: 3 ngày Vô Ngã (nhập chỉ số, tập thể lực, đi làm) mới gặp Baby Boo. Ngày thiếu việc không được tính. */
        function babyBooLine() {
            try {
                if (!window.KD || !KD.data || (KD.data.owned_mascots || []).indexOf('pig') >= 0) return '';
                const n = KDriveCore.vnDays(), left = KDriveCore.LV_CUM[0] - n;
                return left > 0 ? 'Còn ' + left + ' ngày Vô Ngã nữa là gặp Baby Boo.' : '';
            } catch (e) { return ''; }
        }
        /* Hôm qua có đạt Vô Ngã không (chỉ để nói cho người chơi biết; KHÔNG ảnh hưởng coin). Chỉ xét từ ngày thứ 3. */
        function missedYesterday() {
            try {
                if (usedDays() < 2) return false;
                const y = new Date(); y.setDate(y.getDate() - 1); const yk = KDriveCore.dayKey(y);
                const fd = localStorage.getItem('kdrive_first_day'); if (!fd || yk < fd) return false;
                return !KDriveCore.getMushinLog().some(e => e && e.d === yk && !(e.s === 1 && e.t === 0));
            } catch (e) { return false; }
        }
        function orbMission() {       // báo cáo nhiệm vụ trong ngày, ngắn gọn
            let st = ''; try { st = companionState(); } catch (e) { st = ''; }
            const done = brainDoneCount(), out = [], blk = bodyBlockers(), cp = ciPlan(), left = cp.remaining;
            if (st === 'mushin') return ['Hôm nay bạn đã đạt Vô Ngã!'];
            { const oi = onbInfo(); if (oi) { const r = onbOrb(oi), bb = babyBooLine(); if (bb) r.push(bb); if (!r.length) r.push('Năng lượng đang được đồng bộ'); return r; } }
            out.push(done < 3 ? 'Còn ' + (3 - done) + ' bài hôm nay.' : 'Bạn đã đủ 3 bài hôm nay!');
            if (left > 0) out.push('Hôm nay còn ' + left + ' mục chưa check-in.');
            const open = cp.items.filter(i => i.required && i.open && !i.done);
            if (done >= 3 && left === 0 && blk.length === 0 && cp.missing > 0) out.push('Từ 5:00 sáng nhập được.');
            if (done >= 3 && left + blk.length === 1) out.push(blk.length ? (/^Ngủ/.test(blk[0].title) ? 'Ngủ thêm một chút nữa là đạt Vô Ngã!' : 'Chỉ còn thiếu: ' + blk[0].title + '.') : 'Chỉ còn thiếu: check-in ' + String(open[0].label).toLowerCase() + '.');
            else if (blk.length) out.push('Còn ' + blk.length + ' chỉ số cơ thể' + (done >= 3 ? ' nữa là đạt Vô Ngã.' : ' cần chú ý.'));
            { const bb = babyBooLine(); if (bb) out.push(bb); }
            return out;
        }
        function orbLines() {         // quả cầu chỉ nói nhiệm vụ trong ngày và điều khác thường; phần "đã đọc N ngày..." nằm ở bảng Phân tích và Cảnh báo
            const out = orbMission();
            let r = null; try { r = window.KDInsight ? KDInsight.compute() : null; } catch (e) { r = null; }
            return out.filter(Boolean).slice(0, 5);
        }
        function ledLayer(front) {
            const rings = [[1, 118, 18, 0], [2, 108, 14, 40], [3, 112, 16, 190]];
            return '<div class="orb-leds' + (front ? ' front' : '') + '" aria-hidden="true">' + rings.map(r => '<div class="lr lr' + r[0] + '"><div class="lt"><div class="ls">' + Array.from({ length: r[2] }, (_, k) => '<i style="--a:' + Math.round(k * 360 / r[2]) + 'deg;--r:-' + r[1] + 'px;--h:' + ((k * 360 / r[2] + r[3]) % 360) + '"></i>').join('') + '</div></div></div>').join('') + '</div>';
        }
        function paintOrbSkin(on) {   // diện mạo quả cầu mua ở cửa hàng: chỉ hiện khi đã kết nối
            const orb = document.getElementById('sync-orb-btn'); if (!orb) return;
            const wrap = orb.parentElement;
            Array.from(orb.classList).filter(c => c === 'kdo' || c.indexOf('kdo-') === 0).forEach(c => orb.classList.remove(c));
            let face = null;
            {   // vảy đã mua dùng được ngay, không cần đã kết nối; chưa chọn vảy nào thì quả cầu mang vảy rồng mặc định
                try {
                    const id = KD.data.equipped && KD.data.equipped.orb, it = id && window.KD_RADAR_ITEMS && KD_RADAR_ITEMS.find(id);
                    if (!(it && it.slot === 'orb' && (it.price === 0 || (KD.data.owned_items || []).indexOf(id) >= 0))) { orb.classList.add('kdo'); orb.classList.add('kdo-scale0'); }
                    else if (it && it.slot === 'orb') {
                        orb.classList.add('kdo'); orb.classList.add(it.cls);
                        if (it.face || it.capt) { orb.classList.add('kdo-face'); face = it; }   // skin biểu cảm và skin vũ trụ động: chữ trạng thái xuống dưới chân quả cầu
                        if (it.face && window.KDOrbFace) {
                            const doneAll = brainDoneCount() >= 3; let st = ''; try { st = companionState(); } catch (e) { st = ''; }
                            const mood = it.face === 'sleepy' ? (doneAll ? 'happy' : 'sleepy') : it.face === 'curious' ? (doneAll ? 'happy' : 'curious') : (st === 'mushin' ? 'happy' : 'calm');
                            KDOrbFace.mount(orb, mood);
                            orb.classList.toggle('kdo-on', it.face === 'radiant' && st === 'mushin');
                        }
                    }
                } catch (e) { face = null; }
            }
            if ((!face || !face.face) && window.KDOrbFace) KDOrbFace.unmount(orb);
            if (wrap) wrap.classList.toggle('faceon', !!face);
        }
        /* rồng và nút Hành trình vô ngã chỉ hiện sau khi màn ăn mừng Vô Ngã bùng nổ */
        function mxWaitSync() {
            try {
                const st = companionState(), w = !!(window.KDMushin && KDMushin.waiting && KDMushin.waiting(st));
                document.body.classList.toggle('mx-wait', w);
                const od = document.getElementById('orb-dragon'); if (od) od.hidden = st !== 'mushin' || w;
            } catch (e) { kdErr(e); }
        }
        window.addEventListener('kd-mushin-reveal', mxWaitSync);
        function paintOrbMode(isConnected) {
            const wrap = document.querySelector('.orb-wrapper'), orb = document.getElementById('sync-orb-btn'); if (!wrap || !orb) return;
            let full = false; try { full = isConnected && brainDoneCount() >= 3; } catch (e) { full = false; }
            wrap.classList.remove('led'); orb.classList.remove('led');   /* chấm sáng nhiều màu quanh quả cầu đã bỏ */
            /* rồng ngọc ôm quả cầu: chỉ hiện trong ngày hôm nay đã đạt Vô Ngã (cùng điều kiện quả cầu nói "Hôm nay bạn đã đạt Vô Ngã!"); sang ngày mới thì tự ẩn */
            mxWaitSync();
            paintOrbSkin(isConnected);
        }
        function refreshOrbAndBadge(directivesList = null) {
            /* đổi Level thì số phút ghi trong gợi ý đổi theo: không dùng lại danh sách cũ đã dựng với mức trước */
            try { const lvk = localStorage.getItem('kdrive_level') || ''; if (lvk !== window.__dirLv) { window.__dirLv = lvk; directivesList = null; } } catch (e) { kdErr(e); }
            try { paintMemberBadge(); } catch (e) { kdErr(e); }
            const acted = animateNext;   // vừa bấm đồng bộ hoặc lưu tay: nếu không nhận được Coin thì nói rõ lý do
            currentDirectives = directivesList || KDriveCore.evaluateDirectives();
            const hasFlag = localStorage.getItem('kdrive_ai_connected') === 'true';
            const dev = deviceStatus();
            const hasAll = hasFlag && dev.watch && dev.scale;          // đủ dữ liệu (kể cả số nhập tay): để tính Coin
            const isConnected = hasAll && dev.scaleOK;                 // quả cầu chỉ nói "Đã kết nối" khi cân là số thật từ cân (hoặc người dùng chưa có cân); số nhập tay của người có cân thì quả cầu vẫn báo còn thiếu dữ liệu từ cân. // chỉ "Đã kết nối" khi đủ cả đồng hồ lẫn cân (hoặc cảm nhận và cân nặng nhập tay với người chưa có thiết bị)

            const orb = document.getElementById('sync-orb-btn');
            const title = document.getElementById('orb-status-title');
            const sub = document.getElementById('orb-status-sub');
            const badge = document.getElementById('orb-notify-badge');
            const noDev = dev.dvc.watch === false && dev.dvc.scale === false;

            orb.classList.remove('scanning', 'connected');
            if (isConnected) {
                orb.classList.add('connected');
                title.textContent = noDev ? 'Đã check-in hôm nay' : 'Đã kết nối với AI';
                const ol = orbLines(); { const cd = dayEndLine(); if (cd && ol.length) ol.splice(1, 0, cd); }
                if (ol.length) orbSpeak(ol); else { orbStop(); sub.textContent = noDev ? 'Quả cầu đã nhận check-in của bạn' : 'Đồng bộ nhịp sinh học của bạn'; }
            } else {
                orbStop();
                title.textContent = noDev ? 'Check-in hôm nay' : 'Kết nối với AI';
                const cl = ciLeft();
                if (noDev) {
                    sub.textContent = cl > 0 ? (() => { const n = pendingCount(false); return n > cl ? 'Hôm nay còn ' + n + ' việc, gồm ' + cl + ' mục check-in' : 'Hôm nay còn ' + cl + ' mục chưa check-in'; })() : 'Check-in giấc ngủ và cân nặng';
                } else if (hasFlag && (dev.watch || (dev.scale && dev.scaleOK))) {
                    if (dev.watch) sub.textContent = dev.dvc.scale === false ? 'Còn thiếu cân nặng của bạn' : 'Còn thiếu dữ liệu từ cân';
                    else sub.textContent = dev.dvc.watch === false ? (cl > 0 ? 'Hôm nay còn ' + cl + ' mục chưa check-in' : 'Còn thiếu check-in giấc ngủ') : 'Còn thiếu dữ liệu từ đồng hồ';
                } else {
                    sub.textContent = 'Đồng bộ nhịp sinh học của bạn';
                }
            }

            /* đêm vẫn báo đỏ và nói như ban ngày: chỉ bạn đồng hành đi ngủ */
            paintOrbMode(isConnected); paintModeBtn(); paintDaySwitches();
            refreshSatellites(animateNext); animateNext = false;
            if (hasAll && window.KD && KD.earn) {           // ghi chỉ số buổi sáng: đủ dữ liệu thì nhận Coin (1 lần/ngày, ví tự chặn trùng). Số từ thiết bị và số ghi tay nhận Coin như nhau
                const manual = KDriveCore.measureKind() === 'manual';
                const r = KD.earn(manual ? 'measure_manual' : 'measure');   // nhận được thì Coin tự bay lên giữa màn hình kèm tiếng còi
                if (!(r && (r.gain || r.bonus)) && acted) { const m = KD.noCoinMsg(); if (m) hubToast(m); }
            } else if (acted && window.KD && KD.isGuest && KD.isGuest()) {
                hubToast('Chơi thử: không nhận Coin.');
            }
            refreshCompanion();
            refreshQuests();
            let stNow = ''; try { stNow = companionState(); } catch (e) { stNow = ''; }
            const ciN = !isConnected ? ciLeft() : 0;   // còn mục check-in chưa ghi: quả cầu báo, ngón tay chỉ
            let dotsAll = pendingCount(isConnected), gapOn = false;
            try { if (isConnected && dotsAll === 0 && stNow !== 'mushin' && stNow !== 'not_synced') { const gp = mushinGap(); if (gp) { gapOn = true; dotsAll = 1; orbSpeak([GAP_LINE[gp]]); } } } catch (e) { kdErr(e); }
            if (dotsAll > 0) {
                badge.textContent = dotsAll;
                badge.classList.add('visible');
            } else {
                badge.classList.remove('visible');
            }
            badge.classList.toggle('hot', ciN > 0 || gapOn);
            orb.classList.toggle('urgent', ciN > 0 && !orb.classList.contains('scanning'));
            try { if (window.KDGuide && KDGuide.tick) KDGuide.tick(); } catch (e) { kdErr(e); }
            try { paintMagic(); } catch (e) { kdErr(e); }
            try { if (window.KDOrbRing) KDOrbRing.refresh(dailyAuto); } catch (e) { kdErr(e); }   /* vòng tiến độ mảnh quanh quả cầu */
        }

        async function runAIConnection() {
            playTapSound(880);
            const orb = document.getElementById('sync-orb-btn');
            const title = document.getElementById('orb-status-title');
            const sub = document.getElementById('orb-status-sub');

            orbStop();
            orb.classList.remove('connected');
            orb.classList.add('scanning');
            title.textContent = 'Đang kết nối...';
            sub.textContent = 'Đang đọc dữ liệu cơ thể';

            const result = await KDriveCore.triggerHealthConnectSync();
            animateNext = true;

            setTimeout(() => {
                refreshOrbAndBadge(result.directives);
            }, 450);
        }

        /* ===== Tự đọc đồng hồ, cân: không cần chạm quả cầu. Chạy khi mở app, khi quay lại app và mỗi 5 phút lúc đang mở.
           Chỉ chạy khi đã từng kết nối (quyền đã cấp, không bật hộp xin quyền bất ngờ), im lặng, không hiệu ứng. ===== */
        let autoSyncAt = 0;
        async function autoSync(force) {
            try {
                if (!(window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Health)) return;
                if (localStorage.getItem('kdrive_ai_connected') !== 'true' || window.__kdFrozen || document.hidden) return;
                const dv = KDriveCore.getDevices(); if (dv.watch === false && dv.scale === false) return;
                const h = document.getElementById('view-hub'); if (!h || !h.classList.contains('active')) return;
                if (!force && Date.now() - autoSyncAt < 90000) return;
                autoSyncAt = Date.now();
                const r = await KDriveCore.triggerHealthConnectSync();
                if (!r || r.status === 'busy' || r.status === 'web_fallback' || r.status === 'error') return;
                try { if (dv.watch === true && new Date().getHours() >= 5) { const lm = KDriveCore.getLiveMetrics(), got = lm.sleep > 0 && localStorage.getItem('kdrive_sleep_src') !== 'manual', d0 = new Date(), ds = d0.getFullYear() + '-' + ('0' + (d0.getMonth() + 1)).slice(-2) + '-' + ('0' + d0.getDate()).slice(-2); if (got) localStorage.removeItem('kdrive_sleep_miss'); else localStorage.setItem('kdrive_sleep_miss', ds); } } catch (e) { kdErr(e); }   /* đọc xong mà đồng hồ không có giấc ngủ đêm qua: cho nhập tay ngay */
                refreshOrbAndBadge(r.directives);
                try { paintWorkCard(); } catch (e) { kdErr(e); }
                try { if (window.KDDaily && document.querySelector('#modal-tasks.active') && !document.querySelector('#daily-box .kdd-in, #daily-box .kdd-go.run')) renderDaily(); } catch (e) { kdErr(e); }   /* bảng đang mở thì vẽ lại số mới, trừ lúc anh đang trả lời hoặc đang đếm giờ */
            } catch (e) { kdErr(e); }
        }
        setTimeout(() => autoSync(true), 3500); setTimeout(() => autoSync(false), 9000);
        setInterval(() => autoSync(false), 300000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => autoSync(false), 900); });

        /* ===== Việc nhỏ hằng ngày theo Level (1 đến 9) ===== */
        /* Việc "nhập liệu" tự xong khi không còn mục nào phải nhập lúc này (vd máy đã gửi đủ dữ liệu); hiện lại nếu có mục mở mà chưa xong. */
        /* giấc ngủ hôm nay chưa mở (trước 5 giờ sáng) và chưa nhập: chưa được coi là "đã ghi chỉ số" */
        function sleepLocked() { try { const it = KDriveCore.checkinPlan().items.find(i => i.key === 'sleep'); return !!it && it.open === false && !it.done; } catch (e) { return false; } }
        function nothingToEnter() { try { return !sleepLocked() && !KDriveCore.checkinPlan().items.some(i => (i.key === 'sleep' || i.key === 'weight') && i.required && i.open && !i.done); } catch (e) { return false; } }   /* "Ghi chỉ số" chỉ gồm giấc ngủ và cân nặng; đi bộ, tập thể dục tính ở việc Vận động */
        /* Việc "Vận động" của người có đồng hồ: lấy thẳng từ đồng hồ, không tự bấm giờ được (không nói dối được).
           Đi bộ tính khi bước chân hôm nay đạt 50% / 75% / 100% mục tiêu bước của người đó (mức Dễ / Vừa / Khó); tập thể dục tính khi nhịp tim đỉnh lên tới
           85% / 92% / 100% nhịp tim mục tiêu. Đạt một trong hai là xong. Số nhập tay không được tính. */
        function moveWatch() {
            try {
                if (KDriveCore.getDevices().watch !== true) return null;
                const v = KDriveCore.getLiveMetrics(), L = localStorage;
                /* mục tiêu từ MỘT hàm chung: 7 ngày đầu theo bảng cố định (bước 2.000/4.000/6.000, nhịp tim 50/60/70% nhịp tối đa), từ ngày 8 vẫn là bảng đó (A.I chỉ phân tích và cảnh báo, không đổi mục tiêu) */
                const g = KDriveCore.levelGoals(), sMin = g.steps, hMin = g.hr;
                const steps = (v.steps > 0 && L.getItem('kdrive_src_steps') !== 'manual') ? v.steps : 0;
                const hrPeak = (v.hr > 0 && L.getItem('kdrive_src_hr') !== 'manual') ? v.hr : 0;
                const susRaw = L.getItem('kdrive_live_hr_sus');
                const hr = susRaw == null ? hrPeak : Math.min(hrPeak, parseInt(susRaw, 10) || 0);   /* nhịp tim tính là "giữ trên mức vài phút", không phải một đỉnh */
                return { ok: steps >= sMin && hr >= hMin, steps, hr, hrPeak, sMin, hMin, ai: g.ai };   /* có đồng hồ: phải đạt CẢ bước chân VÀ nhịp tim */
            } catch (e) { return null; }
        }
        function dailyAuto(id, k) {
            if ((id === 'steps' || id === 'hr') && KDriveCore.getDevices().watch === true) {   /* có đồng hồ: bước chân và nhịp tim chỉ tính số đồng hồ đo, không tự khai được */
                try {
                    const w = moveWatch(); if (!w) return false;
                    if (id === 'steps') { if (k) { k.auto = true; k.t = 'Bước chân ' + w.sMin.toLocaleString('vi-VN'); k.d = 'Hôm nay: ' + w.steps.toLocaleString('vi-VN') + ' / ' + w.sMin.toLocaleString('vi-VN') + ' bước. Đồng hồ tự đếm'; } return w.steps >= w.sMin; }
                    if (k) { k.auto = true; k.t = 'Vận động'; k.d = 'Nhịp tim giữ trên ' + w.hMin + ' bpm. Hôm nay: ' + (w.hr || '--') + '. Đồng hồ tự đo'; } return w.hr >= w.hMin;
                } catch (e) { kdErr(e); return false; }
            }
            if (id === 'steps') {   /* không đồng hồ: bước chân do điện thoại đếm, không tự khai. Máy không có cảm biến: hiện dòng báo, không tự tính đạt, không chặn ngày. */
                try {
                    const st = KDriveCore.phoneStepState();
                    if (st === 'na') { if (k) { k.hide = true; } return false; }   /* điện thoại không đếm được bước: bỏ hẳn thẻ bước chân (không báo, không nhập tay), không tính đạt, không chặn ngày */
                    const g = KDriveCore.levelGoals().steps, ps = Math.max(0, KDriveCore.phoneStepsToday());
                    if (k) {
                        k.t = 'Bước chân ' + g.toLocaleString('vi-VN');
                        if (st === 'on') { k.kind = 'auto'; k.wait = 'Đang đếm'; k.d = 'Hôm nay: ' + ps.toLocaleString('vi-VN') + ' / ' + g.toLocaleString('vi-VN') + ' bước. Điện thoại tự đếm'; if (ps === 0 && KDriveCore.phoneStepsEmptyLong && KDriveCore.phoneStepsEmptyLong()) k.d = 'Chưa thấy bước chân. Mở Samsung Health, Cài đặt, Health Connect, bật chia sẻ Số bước'; }
                        else if (st === 'install') { k.go = 'Cài Health Connect'; k.d = 'Cần Health Connect để điện thoại đếm bước. Cài xong quay lại app'; }
                        else k.d = 'Cần bật đếm bước để tính. Điện thoại tự đếm, không tự khai';
                    }
                    return st === 'on' && ps >= g;
                } catch (e) { kdErr(e); return false; }
            }
            if (id === 'move') {
                /* không dùng đồng hồ: số phút đi bộ / tập đã khai ở check-in tính luôn cho việc Vận động, không bắt làm hay nhập lại */
                try {
                    if (KDriveCore.getDevices().watch === false && k) {
                        const c = KDriveCore.getCI2() || {};
                        if (c.walk >= 2 || c.ex === 2) { k.auto = true; k.d = 'Đã tính từ check-in: bạn khai đã ' + (c.ex === 2 ? 'tập xong' : 'đi bộ đủ') + ' hôm nay'; return true; }
                    }
                } catch (e) { kdErr(e); }
                const w = moveWatch(); if (!w) return false;
                if (k) { k.auto = true; k.d = 'Từ ' + w.sMin + ' bước và nhịp tim ' + w.hMin + ' bpm. Hôm nay: ' + w.steps + ' bước, giữ ' + (w.hr || '--') + ' bpm'; }
                return w.ok;
            }
            if (id === 'water') { try { return !!k && careMe().water >= k.n; } catch (e) { return false; } }   // uống nước: tự xong khi số ly hôm nay đủ mức đang chơi
            if (id === 'log') {   /* một dòng cho cả bốn luồng: chữ và việc phải nhập khác nhau theo thiết bị */
                try {
                    const f = KDInput.logFlow();
                    if (k) {
                        k.d = f.k === 'D' ? 'Giấc ngủ, cân nặng 7 ngày một lần' : f.k === 'C' ? 'Giấc ngủ. Cân tự ghi' : f.k === 'B' ? 'Cân nặng 7 ngày một lần. Đồng hồ tự ghi giấc ngủ' : 'Đồng hồ và cân tự ghi';
                        if (f.waitSleep) { k.d = f.k === 'A' ? 'Chờ đồng hồ gửi giấc ngủ' : 'Chờ đồng hồ gửi giấc ngủ. ' + (f.ask ? 'Cân nặng 7 ngày một lần' : 'Cân nặng chưa đến kỳ'); if (!f.ask) k.kind = 'auto'; }
                        if (f.miss) k.d = 'Không tìm thấy giấc ngủ đêm qua trong đồng hồ. Bạn nhập tay nhé' + (f.ask > 1 ? '. Cân nặng 7 ngày một lần' : '');
                        if (f.k === 'A' && !f.waitSleep && !f.miss) {   /* đủ thiết bị, máy đã gửi đủ: không còn gì để làm ở dòng này. Giấc ngủ từ máy mà ngắn hơn mục tiêu thì hiện thẻ chỉ để xem (không tính vào việc), vì chính nó đang chặn Vô Ngã */
                            let sl = 0, tg = 0; try { sl = KDriveCore.getLiveMetrics().sleep || 0; tg = KDriveCore.getTargets().sleep || 0; } catch (e2) {}
                            if (sl > 0 && tg > 0 && sl < tg && localStorage.getItem('kdrive_sleep_src') !== 'manual') { k.info = true; k.kind = 'auto'; k.sv = String(Math.round(sl * 10) / 10); k.tg = String(tg); k.d = 'Ngủ chưa đủ. Đồng hồ tự ghi.'; }
                            else k.hide = true;
                        }
                    }
                    if (f.waitSleep) return false;
                    if (f.k === 'A' && !f.miss) return true;
                } catch (e) { kdErr(e); }
                if (sleepLocked()) { if (k) k.d = 'Giấc ngủ nhập được sau 5 giờ sáng'; return false; }
                return KDInput.inlinePending('log') === 0;
            }   /* xong khi đã trả lời giấc ngủ và cân nặng */
            return false;
        }
        /* dòng cuối của bảng việc: chưa đăng ký đi làm thì luôn phải nói còn đăng ký đi làm, không được báo Vô Ngã */
        function dailyNote(todo, ids) {
            try {
                const lateSleep = () => false;   /* qua 0h: giấc ngủ của ngày mới chưa có */
                const SLEEP_MSG = 'Thiếu giấc ngủ. Nhập sau 5 giờ sáng.';
                if (kdIsRestDay() || weekendOff()) return (todo === 0 && partLeftN() === 0 && lateSleep()) ? { bad: true, text: SLEEP_MSG } : null;
                const pl = partLeftN();
                if (!workChosen()) {
                    const NM = { water: 'uống nước', breath: 'thở sâu', log: 'chỉ số', move: (function () { try { return KDInput.phoneMode() ? 'thể lực' : 'vận động'; } catch (e) { return 'vận động'; } })(), steps: 'bước chân', hr: 'nhịp tim' };
                    const names = (ids || []).map(i => NM[i]).filter(Boolean);
                    if (todo > 0 && names.length) return { bad: true, text: jw('Còn ' + (todo + 1) + ' việc') };
                    return { bad: true, text: jw(todo > 0 ? 'Còn ' + (todo + 1) + ' việc' : 'Còn nhận việc chính') };
                }
                if (!(workState() === 'done' || workPaintPartial().all)) {
                    const lbl = '';
                    return { bad: true, text: 'Còn ' + (todo + 1 + pl) + ' việc' };
                }
                if (pl) return { bad: true, text: 'Còn ' + (todo + pl) + ' việc' };
                if (todo === 0 && lateSleep()) return { bad: true, text: SLEEP_MSG };
            } catch (e) { kdErr(e); }
            return null;
        }
        function dailyLeft() { try { return window.KDDaily ? KDDaily.left(dailyAuto) : 0; } catch (e) { return 0; } }
        function dailyOpts(extra) {
            return Object.assign({
                tip: (() => { try { return nightTipOn() ? NIGHT_TIP : ''; } catch (e) { return ''; } })(),   /* dòng nhắc ban đêm nằm ngay trên tiêu đề Việc hôm nay */
                auto: dailyAuto, note: dailyNote, missed: missedYesterday(), close: () => closeTasksBoard(), work: () => { try { const m = document.getElementById('modal-tasks'); renderTaskList(); const tc = document.getElementById('task-list-container'); if (tc && !tc.querySelector('.task-close-in')) { const cb = document.createElement('button'); cb.type = 'button'; cb.className = 'task-close-in'; cb.textContent = 'Đóng'; cb.onclick = () => closeTasksBoard(); tc.appendChild(cb); } m.classList.add('kd2-showlist'); } catch (e) { kdErr(e); } }, workLeft: workLeftN() || workPendingN(), partLeft: (function () { try { return (partNeeded() && !partDoneToday()) ? 1 : 0; } catch (e) { return 0; } })(), tap: playTapSound,
                onChange: () => { try { workUnlockCheck(); refreshOrbAndBadge(currentDirectives); paintWorkCard(); refreshCompanion(); } catch (e) { kdErr(e); } },
                water: n => { try { careCups(Math.max(careMe().water || 0, n), 'task'); } catch (e) { kdErr(e); } },
                waterGet: () => { try { return careMe().water || 0; } catch (e) { return 0; } },   /* nhớ số ly trước khi bấm Xong, để bấm Làm lại thì trả về */
                waterSet: n => { try { careCups(n, 'task'); } catch (e) { kdErr(e); } },
                log: () => openManualInputModal(),
                manual: key => { try { playTapSound(760); } catch (e) { kdErr(e); } openManualInputModal(key || ''); },   /* nhập tay giấc ngủ, cân nặng, bước ngay từ chi tiết ô */
                goals: () => { try { playTapSound(760); closeModal('modal-tasks'); openGoalsScreen(); } catch (e) { kdErr(e); } },   /* nút Mục tiêu (hình nhân vật đang dùng) */
                sync: () => { try { playTapSound(760); closeModal('modal-tasks'); runAIConnection(); } catch (e) { kdErr(e); } },
                inlineHtml: id => { try { return KDInput.inlineHtml(id); } catch (e) { return ''; } },
                inline: (a, b, box) => { const r = KDInput.inlineAct(a, b, box); if (r && r.directives) { try { animateNext = true; refreshOrbAndBadge(r.directives); } catch (e) { kdErr(e); } } return r; },
                swm: (mode, cb) => { try { KDriveCore.applyStepMode(mode).then(r => { try { animateNext = false; refreshOrbAndBadge(); } catch (e) { kdErr(e); } try { cb(r && r.msg, ''); } catch (e) { kdErr(e); } }, () => { try { cb('Chưa đổi được. Thử lại.', ''); } catch (e) {} }); } catch (e) { kdErr(e); } },
                check: cb => { try { KDriveCore.checkStepConnection().then(r => { try { animateNext = false; refreshOrbAndBadge(); } catch (e) { kdErr(e); } try { cb(r && r.msg, r && r.offer); } catch (e) { kdErr(e); } }, () => { try { cb('Chưa kiểm tra được. Thử lại.'); } catch (e) {} }); } catch (e) { kdErr(e); try { cb('Chưa kiểm tra được. Thử lại.'); } catch (e2) {} } },
                phone: done => { try { if (KDriveCore.phoneStepState() === 'install') { const App = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App, u = 'market://details?id=com.google.android.apps.healthdata'; try { if (App && typeof App.openUrl === 'function') App.openUrl({ url: u }); else window.open(u, '_system'); } catch (e) { kdErr(e); } return; } KDriveCore.enablePhoneSteps().then(r => { try { if (!r.ok && r.why === 'denied') hubToast('Chưa được cấp quyền bước chân. Cho phép trong Health Connect nhé.'); else if (!r.ok) hubToast('Cần cài Health Connect để đếm bước.'); } catch (e) { kdErr(e); } try { animateNext = false; refreshOrbAndBadge(); } catch (e) { kdErr(e); } try { done && done(); } catch (e) { kdErr(e); } }); } catch (e) { kdErr(e); } }
            }, extra || {});
        }
        function aiUnlocked() { try { return usedDays() >= 7 && !!window.KDDaily && KDDaily.hasLevel(); } catch (e) { return false; } }   // từ ngày thứ 8
        function pickLevel(cancelable) {
            if (!window.KDDaily) return;
            if (document.getElementById('fd')) { if ((window.__lvWait = (window.__lvWait || 0) + 1) < 40) setTimeout(() => { try { pickLevel(cancelable); } catch (e) { kdErr(e); } }, 700); return; }
            window.__lvWait = 0;
            const onPick = () => {
                    try { localStorage.setItem('kdrive_lv_seen', String(KDDaily.level())); } catch (e) { kdErr(e); }
                    try { refreshOrbAndBadge(currentDirectives); paintWorkCard(); } catch (e) { kdErr(e); }
                    if (flowStage() === 'level') {
                        flowSet('dot'); try { localStorage.setItem('kdrive_welcome', '1'); } catch (e) { kdErr(e); }
                        setTimeout(() => { try { guideKick(); } catch (e) { kdErr(e); } }, 400);
                    } else if (document.getElementById('modal-tasks').classList.contains('active')) { renderDaily(); }
                    try { renderSettings(); } catch (e) { kdErr(e); }
            };
            /* lần đầu: không hiện thẻ "Level 1 – Bắt đầu" (bảng Việc hôm nay đã có đủ nội dung đó): ghi Level rồi mở thẳng Việc hôm nay */
            if (!cancelable) {
                let inSetup = false; try { inSetup = !!setupActive(); } catch (e) { kdErr(e); }
                try { KDDaily.setLevel(); } catch (e) { kdErr(e); }
                onPick();
                if (!inSetup) setTimeout(() => { try { if (!document.getElementById('modal-tasks').classList.contains('active')) openTasksPopup(); } catch (e) { kdErr(e); } }, 350);
                return;
            }
            KDDaily.openLevel({ start: false, tap: playTapSound, onPick });   /* mở từ chip Level: chỉ xem */
        }
        /* ĐỔI LEVEL (sang ngày mới, hoặc đổi mức cũ sang Level): mọi chỗ ghi số liệu đổi ngay và đồng bộ. Gợi ý, quả cầu, danh sách việc, thẻ nơi làm việc, bạn đồng hành. */
        window.addEventListener('kd-level', () => {
            try { window.__dirLv = null; refreshOrbAndBadge(null); } catch (e) { kdErr(e); }
            try { paintWorkCard(); } catch (e) { kdErr(e); }
            try { if (document.getElementById('modal-tasks').classList.contains('active')) { renderDaily(); renderTaskList(); } } catch (e) { kdErr(e); }
            try { renderSettings(); } catch (e) { kdErr(e); }
            try { refreshCompanion(); } catch (e) { kdErr(e); }
        });
        /* Đêm vẫn cho làm việc thể lực, chỉ khuyến nghị tập trong nhà, không ra đường lúc khuya */
        const NIGHT_TIP = 'Ban đêm chú ý an toàn.';
        const NIGHT_TIP_CSS = 'display:flex;align-items:center;gap:8px;margin:0 0 12px;color:#5c4b7d;font-size:13.5px;font-weight:500;line-height:1.45;text-wrap:balance';
        const NIGHT_TIP_ICO = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="flex:none"><path d="M12 3.2 22 20.5H2z" fill="#ffc42e" stroke="#e39a00" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 9.5v5" stroke="#5a3a00" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.2" fill="#5a3a00"/></svg>';
        function nightTipOn() { try { const h = new Date().getHours(); return h >= 23 || h < 5; } catch (e) { return false; } }   /* chỉ nhắc khi trời tối thật (19h đến 5h), không nhắc ban ngày dù đang trong giờ ngủ của ca hay giờ thức đặt muộn */
        function paintNightTip() { const t = document.getElementById('night-tip'); if (t) t.remove(); }   /* dòng nhắc giờ do bảng Việc hôm nay tự vẽ (opts.tip) */
        function renderDaily(welcome) {
            const box = document.getElementById('daily-box'); if (!box || !window.KDDaily) return;
            KDDaily.render(box, dailyOpts(welcome ? { welcome } : {}));
            try { paintNightTip(); } catch (e) { kdErr(e); }
        }
        function toggleAiGoal() { playTapSound(760); try { KDDaily.setAi(!KDDaily.aiOn()); } catch (e) { kdErr(e); } try { refreshOrbAndBadge(currentDirectives); } catch (e) { kdErr(e); } renderSettings(); }

        function renderTaskList() {
            const container = document.getElementById('task-list-container');
            const lvOn = !!(window.KDDaily && KDDaily.hasLevel());
            /* có bảng Việc hôm nay: mọi câu hỏi sức khỏe (giấc ngủ, cân nặng, đi bộ, tập thể dục, bước chân) đã nằm trong bảng đó, không lặp lại ở đây */
            const dirs = (currentDirectives || []).filter(d => !(d.kind === 'checkin' && (d.open === false || lvOn)));
            /* dòng "đi làm nhận lương": chưa đăng ký, chưa mở ca hoặc còn bài đều phải hiện dấu chấm than, không phụ thuộc cờ 7 ngày thích ứng */
            let wst = null; try { if (window.KDDaily && KDDaily.hasLevel() && !weekendOff()) { if (!workChosen()) wst = { k: 'pick' }; else if (!workApproved()) wst = { k: 'gate' }; else if (!(workState() === 'done' || workPaintPartial().all)) wst = { k: 'work', n: Math.max(1, 3 - workPaintPartial().n) }; } } catch (e) { wst = null; }
            const workRow = !wst ? '' : wst.k === 'pick'
                ? `<div class="task-item warn"><div class="task-item-title">${jw('Việc chính')}<span class="ti-bad" aria-label="Chưa xong">!</span></div><div class="task-item-desc">${jw('<b class="ti-red">Chưa nhận việc chính</b>')}</div><button type="button" class="task-go" onclick="closeModal('modal-tasks'); try { coOpen(); } catch (e) { kdErr(e); }">${jw('Nhận việc chính')}</button></div>`
                : wst.k === 'gate'
                ? `<div class="task-item warn"><div class="task-item-title">${jw('Việc chính')}<span class="ti-bad" aria-label="Chưa xong">!</span></div><div class="task-item-desc">${jw('<b class="ti-red">Xong việc ở trên để mở</b>')}</div></div>`
                : `<div class="task-item warn"><div class="task-item-title">${jw('Việc chính')}<span class="ti-bad" aria-label="Chưa xong">!</span></div><div class="task-item-desc"><b class="ti-red">Còn ${wst.n} bài chưa xong.</b> Rảnh lúc nào làm lúc đó.</div><button type="button" class="task-go" onclick="closeModal('modal-tasks'); try { const c = document.getElementById('card-work'); if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { kdErr(e); }">${jw('Đến việc chính')}</button></div>`;
            let partRow = ''; try { if (partNeeded() && !partDoneToday()) { const st = partState(), f = window.KDShift ? KDShift.fmt : (x => x), W = partWin(); partRow = `<div class="task-item warn"><div class="task-item-title">${partId() === 'community' ? 'Việc cộng đồng' : 'Việc thêm buổi tối'}<span class="ti-bad" aria-label="Chưa xong">!</span></div><div class="task-item-desc"><b class="ti-red">Còn việc thêm.</b> ${partId() === 'community' ? (st === 'gate' ? 'Nhận lương việc chính xong thì làm cả ngày.' : 'Đang mở, làm trong hôm nay nhé.') : st === 'open' ? 'Đang mở, làm trong hôm nay nhé.' : (st === 'late' ? 'Hôm nay đã quá giờ mở việc thêm.' : 'Mở từ ' + f(W[0]) + ' đến ' + f(W[1]) + '.')}</div><button type="button" class="task-go" onclick="closeModal('modal-tasks'); try { const c = document.getElementById('card-part'); const car = document.getElementById('wcar'); if (c && car) car.scrollTo({ left: 0, behavior: 'smooth' }); } catch (e) { kdErr(e); }">Đến việc thêm</button></div>`; } } catch (e) { kdErr(e); }
            try { const sub = document.getElementById('tasks-sub'); if (sub) sub.hidden = !(lvOn && dirs.length > 0); } catch (e) { kdErr(e); }
            if (dirs.length === 0 && lvOn) {
                container.innerHTML = workRow + partRow;
            } else if (dirs.length === 0) {
                container.innerHTML = `
                    <div class="task-item ok">
                        <div class="task-item-title">Trạng thái tối ưu</div>
                        <div class="task-item-desc">Tất cả chỉ số hôm nay đều đang đạt chuẩn mục tiêu của bạn.</div>
                    </div>
                ` + workRow + partRow;
            } else {
                container.innerHTML = workRow + partRow + dirs.map(item => `
                    <div class="task-item ${item.level || ''}">
                        <div class="task-item-title">${item.title}</div>
                        <div class="task-item-desc">${item.detail}</div>
                        ${item.kind === 'checkin' ? (item.open === false ? '' : '<button type="button" class="task-go" onclick="openManualInputModal(\'' + (item.key || '') + '\')">' + ({ weight: 'Nhập cân nặng', steps: 'Nhập số bước', sleep: 'Nhập giấc ngủ' }[item.key] || 'Check-in ngay') + '</button>') : ''}
                    </div>
                `).join('');
            }
        }
        function openTasksPopup(event) {
            if (event) event.stopPropagation();
            playTapSound(760);
            refreshCompanion();
            let wel = null;
            if (window.KDDaily && KDDaily.hasLevel()) {
                if (localStorage.getItem('kdrive_welcome') === '1') {   // lần đầu mở sau khi chọn mức: chúc mừng nhập môn, thưởng một lần
                    try { localStorage.removeItem('kdrive_welcome'); } catch (e) { kdErr(e); }
                    let coin = 0; try { coin = (window.KD && KD.once && KD.once('welcome')) || 0; } catch (e) { coin = 0; }
                    wel = { coin, guest: !!(window.KD && KD.isGuest && KD.isGuest()), name: (KD_MASCOTS[getCompanion()] || {}).name || 'Quả cầu' };
                }
                if (flowStage() === 'dot') { if (workChosen()) { flowSet('job'); try { flowFinish(); } catch (e) { kdErr(e); } } else { flowSet('tasks'); try { guideKick(); } catch (e) { kdErr(e); } } }   /* lần đầu: làm xong việc thể lực hôm nay rồi mới tới bước chọn việc chính (stage 'tasks'), tránh chọn xong mà chưa vào làm được */
            }
            document.getElementById('tasks-title').textContent = (window.KDDaily && KDDaily.hasLevel()) ? 'Việc hôm nay' : 'Gợi ý cho cơ thể hôm nay';
            document.getElementById('tasks-sub').hidden = !(window.KDDaily && KDDaily.hasLevel());
            renderDaily(wel);

            renderTaskList();
            try { document.getElementById('modal-tasks').classList.remove('kd2-showlist'); } catch (e) { kdErr(e); }
            showModal('modal-tasks');
        }

        /* Bảng ghi chỉ số hôm nay nằm ở shared/kd_nhaplieu.js; luật hiện ô nào nằm ở shared/kd_kichban.js */
        function openManualInputModal(only) { closeModal('modal-tasks'); KDInput.open(only); }
        function initInputPanel() {
            KDInput.init({
                showModal, closeModal, tap: playTapSound,
                onSaved: res => { animateNext = true; try { if (window.KDDaily && KDDaily.hasLevel() && !sleepLocked() && KDInput.inlinePending('log') === 0 && !KDInput.logFlow().waitSleep) KDDaily.mark('log', 'done'); } catch (e) { kdErr(e); } try { workUnlockCheck(); } catch (e) { kdErr(e); } refreshOrbAndBadge(res.directives); try { paintWorkCard(); } catch (e) { kdErr(e); } }, onOpen: paintDaySwitches,
                onEmpty: () => { try { if (!sleepLocked()) localStorage.setItem('kdrive_input_full', dayStr()); } catch (e) { kdErr(e); } if (flowStage() === 'input') flowInputDone(); else openSummaryModal(); },   /* đã nhập đủ: chạm quả cầu mở bảng 3 nút thay vì chỉ báo một câu */
                onDone: () => { if (flowStage() === 'input') flowInputDone(); }
            });
        }

        /* ---------- ĐĂNG XUẤT (đổi thiết bị = đăng xuất rồi đăng nhập lại) ---------- */
        /* "Chọn lại nhân vật" đưa người chơi về luồng cài đặt đầu (nhập lại năm sinh, chiều cao, cân nặng, chọn lại nhân vật): luôn hỏi lại trước khi làm, tránh chạm nhầm. */
        function askRedo() {
            closeModal('modal-logout');
            if (!window.KDConfirm) { doLogout(); return; }
            KDConfirm.ask({ title: 'Làm lại từ đầu?', body: 'Nhập lại thông tin cơ thể. Coin vẫn giữ.', ok: 'Làm lại', cancel: 'Thôi, giữ nguyên', onOk: () => doLogout() });
        }
        /* Đăng xuất thuần: chỉ thoát tài khoản. Giữ hồ sơ, nhân vật, bạn đồng hành, Coin, nhật ký; không bắt làm lại cài đặt.
           Báo máy chủ nhả tài khoản để máy khác đăng nhập được ngay. Đăng nhập lại cùng Gmail thì vào thẳng (người cũ). */
        function askSignOut() {
            closeModal('modal-logout');
            if (!window.KDConfirm) { doSignOut(); return; }
            KDConfirm.ask({ title: 'Đăng xuất?', body: 'Dữ liệu vẫn giữ trên máy này.', ok: 'Đăng xuất', cancel: 'Ở lại', onOk: () => doSignOut() });
        }
        function doSignOut() {
            if (window.__kdSigningOut) return; window.__kdSigningOut = true;
            playTapSound(500);
            try { window.kdBB && kdBB('Đăng xuất thuần (doSignOut)'); } catch (e) { kdErr(e); }
            try { window.KDSync && KDSync.pushProgress && KDSync.pushProgress(); } catch (e) { kdErr(e); }   /* gửi tiến trình mới nhất trước khi thoát */
            let rel = null; try { if (window.KDSync && KDSync.release) rel = KDSync.release(); } catch (e) { kdErr(e); }   /* gửi lệnh nhả tài khoản TRƯỚC khi xóa phiên (thẻ hết hạn còn đăng nhập lại im lặng được) */
            window.__kdFrozen = true;
            ['kdrive_session', 'kdrive_intro_done', 'kdrive_guest', 'kd_snd_chosen'].forEach(k => { try { localStorage.removeItem(k); } catch (e) { kdErr(e); } });
            try { const kin = sessionStorage.getItem('kd_kin'); sessionStorage.clear(); if (kin) sessionStorage.setItem('kd_kin', kin); } catch (e) { kdErr(e); }
            document.documentElement.style.background = '#04030c'; document.body.style.transition = 'opacity .5s'; document.body.style.opacity = '0';
            try { const gp = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.GoogleAuth; if (gp && gp.signOut) gp.signOut(); } catch (e) { kdErr(e); }
            const goLogin = () => { window.location.href = 'index.html'; };
            if (rel) { Promise.race([rel, new Promise(r => setTimeout(r, 1500))]).then(() => setTimeout(goLogin, 300), () => setTimeout(goLogin, 300)); return; }
            setTimeout(goLogin, 450);
        }
        function askLogout() { closeHubMenu(); playTapSound(600); showModal('modal-logout'); }
        /* Chọn lại nhân vật: giữ tên, tuổi, chỉ số cơ thể, Coin, chuỗi ngày, nhật ký, đồ đã mua và ngôn ngữ.
           Đặt lại cài đặt, giao diện (bạn đồng hành, nhân vật, nền) và cốt truyện để đi lại hành trình từ đầu. */
        function doLogout() {
            playTapSound(500);
            try { window.kdBB && kdBB('Đăng xuất (doLogout)'); } catch (e) { kdErr(e); }
            try { window.KDSync && KDSync.pushProgress && KDSync.pushProgress(); } catch (e) { kdErr(e); }   /* gửi tiến trình mới nhất trước khi thoát */
            let rel = null; try { if (window.KDSync && KDSync.release) rel = KDSync.release(); } catch (e) { kdErr(e); }   /* nhả tài khoản trước khi xóa phiên */
            try {
                const D = window.KD && KD.data;
                if (D) { D.active_mascot = 'pig'; D.equipped = D.equipped || {}; D.equipped.mascot = 'pig'; delete D.equipped.world; delete D.equipped.wd_off; KD.save(); }
            } catch (e) { kdErr(e); }
            window.__kdFrozen = true;   /* chặn ví và nhạc tự ghi lại cài đặt cũ trong lúc chuyển trang */
            const RESET = ['kdrive_session', 'kdrive_intro_done', 'kdrive_guest', 'kdrive_redo_setup',
                'kdrive_companion', 'kdrive_companion_chosen', 'kdrive_setup_welcome', 'kdrive_companion_pick', 'kdrive_hero', 'kdrive_comp_seen', 'kdrive_comp_open',
                'kdrive_comp_wake_day', 'kdrive_comp_greet_day', 'kdrive_member_sheet_day',
                'kdrive_stage_fx', 'kdrive_fx_low', 'kdrive_fx_q', 'kd_bgm_vol', 'kd_bgm_on', 'kd_sfx_on', 'kd_sfx_vol', 'kd_mute_all', 'kd_snd_chosen', 'kd_eq_had', 'kd_sound_seen', 'kd_audio_v', 'kd_lyr_on', 'kd_bgm_lyric',
                'kd_orb_seen', 'kd_seen_diary', 'kdrive_goals_intro', 'kdrive_guide', 'kdrive_guide_ins', 'kdrive_flow_song', 'kdrive_flow_init',
                'kdrive_flow', 'kdrive_guide_days', 'kdrive_guide_skip', 'kdrive_guide_off', 'kdrive_guide_end'];   /* kdrive_flow và các khóa kdrive_guide_* trước đây không được xóa nên hướng dẫn bị kẹt ở bước cũ */
            try { RESET.forEach(k => { try { localStorage.removeItem(k); } catch (e) { kdErr(e); } }); localStorage.setItem('kdrive_redo_setup', '1'); } catch (e) { kdErr(e); }
            try { const kin = sessionStorage.getItem('kd_kin'); sessionStorage.clear(); if (kin) sessionStorage.setItem('kd_kin', kin); } catch (e) { kdErr(e); }
            document.documentElement.style.background = '#04030c'; document.body.style.transition = 'opacity .5s'; document.body.style.opacity = '0';
            try { const gp = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.GoogleAuth; if (gp && gp.signOut) gp.signOut(); } catch (e) { kdErr(e); }   /* đăng xuất Google: vào lại phải chọn Gmail */
            /* báo máy chủ giải phóng tài khoản (tối đa 1,5 giây) để máy khác đăng nhập được ngay */
            const goLogin = () => { window.location.href = 'index.html'; };
            if (rel) { Promise.race([rel, new Promise(r => setTimeout(r, 1500))]).then(() => setTimeout(goLogin, 300), () => setTimeout(goLogin, 300)); return; }
            setTimeout(goLogin, 450);
        }
        /* Xóa tất cả: như người mới cài app lần đầu. Xóa localStorage, sessionStorage, IndexedDB, cache, cookie và phiên Google.
           Giữ lại ngôn ngữ đã chọn và 2 cờ của bản thử (kd_boss_seed, kd_fresh_2611). */
        /* Xóa tất cả phải gõ đúng mã Radar của chính mình (KD-xxxxxx). Máy chưa có mã, hoặc hết gói không vào được Radar để xem mã, thì gõ chữ XOA. */
        function wipeWord() { let c = '', mem = false; try { c = (localStorage.getItem('kd_radar_code') || '').trim().toUpperCase(); const t = window.KD && KD.tier && KD.tier(); mem = !!(t && t.id !== 't0' && t.active); } catch (e) { kdErr(e); } if (!mem) return 'XOA'; return /^KD-[A-Z0-9]{4,10}$/.test(c) ? c : 'XOA'; }
        function wipeReset() {
            const i = document.getElementById('wipe-code'), a = document.getElementById('wipe-ask'); if (i) { i.value = ''; i.placeholder = wipeWord() === 'XOA' ? 'XOA' : 'KD-'; }
            if (a) a.textContent = wipeWord() === 'XOA' ? 'Để xóa, gõ chữ XOA.' : 'Để xóa, gõ mã Đồng đội của bạn. Mã nằm trong Hồ sơ ở Trạm của bạn (trong Đồng đội).';
            wipeCheck();
        }
        function wipeCheck() {
            const i = document.getElementById('wipe-code'), b = document.getElementById('wipe-go'); if (!i || !b) return;
            const ok = i.value.trim().toUpperCase() === wipeWord(); b.disabled = !ok; b.style.opacity = ok ? '1' : '.45';
        }
        function wipeGo() { const i = document.getElementById('wipe-code'); if (!i || i.value.trim().toUpperCase() !== wipeWord()) return; doWipe(); }
        function doWipe() {
            if (window.KDSync && KDSync.enabled() && !window.__kdWipeSent) { window.__kdWipeSent = true; playTapSound(500); KDSync.remove().then(doWipe, doWipe); return; }   /* xóa dòng trên máy chủ trước, rồi mới xóa trên máy */
            playTapSound(500);
            try { window.kdBB && kdBB('Xóa tất cả (doWipe)'); } catch (e) { kdErr(e); }
            window.__kdFrozen = true;
            let lang = ''; try { lang = localStorage.getItem('kdrive_lang') || ''; } catch (e) { kdErr(e); }
            const keep = function () { try { localStorage.setItem('kd_boss_seed', '1'); localStorage.setItem('kd_fresh_2611', '1'); if (lang) localStorage.setItem('kdrive_lang', lang); } catch (e) { kdErr(e); } };
            try { const gp = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.GoogleAuth; if (gp && gp.signOut) gp.signOut(); } catch (e) { kdErr(e); }
            try { localStorage.clear(); } catch (e) { kdErr(e); } keep();
            try { sessionStorage.clear(); } catch (e) { kdErr(e); }
            try { document.cookie.split(';').forEach(c => { const n = c.split('=')[0].trim(); if (n) document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'; }); } catch (e) { kdErr(e); }
            try { if (window.caches && caches.keys) caches.keys().then(ks => ks.forEach(k => caches.delete(k))); } catch (e) { kdErr(e); }
            try { if (indexedDB && indexedDB.databases) indexedDB.databases().then(ds => ds.forEach(d => { try { indexedDB.deleteDatabase(d.name); } catch (e) { kdErr(e); } })); } catch (e) { kdErr(e); }
            document.documentElement.style.background = '#04030c'; document.body.style.transition = 'opacity .5s'; document.body.style.opacity = '0';
            setTimeout(() => { keep(); window.location.href = 'index.html'; }, 600);
        }

        /* ---------- ĐIỀU HƯỚNG & ÂM LƯỢNG ---------- */
        /* chạm vào bài đo / bài tập thì hỏi lại trước, bấm nhầm không bị đẩy vào luôn */
        const MODULE_ASK = {
            'Test nhanh/test_thuy_luan.html': { title: 'Bắt đầu việc chính', sub: 'Hôm nay có 3 phần', icon: 'briefcase', cols: 3, tiles: [{ i: 'brain', img: 'assets/ui/mg/p-thuy.webp', t: 'Trí nhớ', c: 'violet' }, { i: 'bolt', img: 'assets/ui/mg/p-hoa.webp', t: 'Phản xạ', c: 'gold' }, { i: 'target', img: 'assets/ui/mg/p-phong.webp', t: 'Tập trung', c: 'green' }], ok: 'Vào việc chính', cancel: 'Để sau' },
            'tap_luyen.html': { title: 'Tập luyện thêm', sub: '6 mini game trí não đang chờ bạn', icon: 'brain', tone: 'violet', hideNo: true, ok: 'Vào tập luyện', cancel: 'Để sau' }
        };
        /* Nơi làm việc: đã chốt sổ thì thẻ chuyển sang trạng thái khóa đến 00:00 hôm sau */
        /* Nơi công tác theo bạn đồng hành đang dùng (mã bạn đồng hành trong app; kèm tên gọi khác cho dễ đối chiếu) */
        function currentCompanionId() {
            try {
                let id = localStorage.getItem('kdrive_companion_pick') || localStorage.getItem('kdrive_companion') || (window.KD && KD.data && KD.data.active_mascot) || 'pig';
                return id;
            } catch (e) { return 'pig'; }
        }
        /* Nơi làm việc theo bạn đồng hành đang chọn (dữ liệu KDChoreData): mỗi bạn một nơi làm riêng. Nhân Giới (hero) giữ 10 việc chung để người chơi tự chọn. */
        const CO_WORLD = { chrono_boo: 'chrono_boo', pig: 'boo', heo: 'boo', boo: 'boo', baby_boo: 'boo', kairos: 'kairos', lumina: 'lumina', aether: 'aether', cat_mecha: 'cat_mecha', meo_mecha: 'cat_mecha', fox_quantum: 'fox_quantum', cao_luong_tu: 'fox_quantum', lion_zen: 'lion_zen', su_tu_hoa_sen: 'lion_zen', dragon_gold: 'dragon_gold', hoang_kim: 'dragon_gold', kuro: 'kuro', hac_long: 'hac_long', tam_long: 'hac_long', thu_ho: 'hac_long', long_vuong: 'hac_long', bach_long: 'hac_long', bach_kim: 'hac_long' };
        function compWork() { try { const id = currentCompanionId(), wd = CO_WORLD[id]; if (!wd || !window.KDChoreData) return null; return { id: id, world: wd, name: KDChoreData.workplace(id) }; } catch (e) { return null; } }
        /* ảnh bìa các thẻ: ảnh mới (phòng riêng / Trạm) + trời thật như nền Trạm; bạn chưa có ảnh mới thì dùng ảnh cũ */
        const CARD_ROOM = { chrono_boo: [.37, .29, .63, .52], boo: [0, 0, 1, .55], aether: [0, 0, 1, .58], cat_mecha: [0, 0, 1, .22], dragon_gold: [0, 0, 1, .5], hero: [.18, .27, .82, .48], kairos: [0, 0, 1, .57], kuro: [.2, .14, .8, .41], lion_zen: [0, 0, 1, .49], lumina: [.25, .39, .75, .68], fox_quantum: 0, hac_long: 0 };
        function cardSkyHtml(kind, w) { return '<div class="kdcs" data-kind="' + kind + '" data-w="' + w + '"></div>'; }
        let cardSkyTimer = 0, cardSkyTry = 0;
        function cardSkyTick(first) {
            if (!window.KDSky) return;
            document.querySelectorAll('#wcar .kdcs[data-m="1"]').forEach(function (d) {
                const el = d.querySelector('.bg.sk'); if (!el) return;
                const art = d.parentNode, W = (art && art.clientWidth) || Math.max(300, innerWidth - 56), H = W * 16 / 9, room = d.dataset.kind === 'room', bx = room ? CARD_ROOM[d.dataset.w] : null, c = +d.dataset.c;
                try { KDSky.tick(el, first, { clientWidth: W, clientHeight: H, classList: { toggle: function () {} } }, { box: room ? (bx || null) : [0, Math.max(0, c - .13), 1, Math.min(1, c + .13)], tint: room ? .5 : 1 }); } catch (e) { kdErr(e); }
            });
        }
        function cardSkyMount() {
            const ph = document.querySelectorAll('#wcar .kdcs:not([data-m])'); if (!ph.length) return;
            if (!window.KDSky) { if (cardSkyTry++ < 25) setTimeout(cardSkyMount, 300); return; }
            if (!document.getElementById('kdcs-css')) { const st = document.createElement('style'); st.id = 'kdcs-css'; st.textContent = KDSky.css.replace(/#kd-scene/g, '.kdcs .kdh') + '.kdcs{position:absolute;inset:0;overflow:hidden;background:#150b2e}.kdcs .kdh{position:absolute;left:0;right:0;top:50%;aspect-ratio:9/16;overflow:hidden;pointer-events:none}'; document.head.appendChild(st); }
            ph.forEach(function (d) {
                d.dataset.m = '1'; const w = d.dataset.w, room = d.dataset.kind === 'room', bx = CARD_ROOM[w];
                const c = room ? (bx ? (bx[1] + bx[3]) / 2 : .4) : .6; d.dataset.c = c;
                const h = document.createElement('div'); h.className = 'kdh'; h.style.transform = 'translateY(-' + (c * 100).toFixed(1) + '%)';
                if (room && !bx) { h.style.background = 'url(assets/scene/room_' + w + '.webp) center top/cover no-repeat'; d.appendChild(h); return; }
                const el = KDSky.build(w, w, room ? 'room_' : 'tram_', room); el.style.opacity = 1; h.appendChild(el); d.appendChild(h);
            });
            cardSkyTick(true);
            if (!cardSkyTimer) cardSkyTimer = setInterval(function () { if (!document.hidden) cardSkyTick(false); }, 60000);
        }
        (function () { const w = document.getElementById('wcar'); if (w && window.MutationObserver) new MutationObserver(function () { cardSkyMount(); }).observe(w, { childList: true, subtree: true }); setTimeout(cardSkyMount, 50); })();
        function compWorkArt(cw) { return ''; /* thẻ kính: không còn ảnh bìa */ if (CARD_ROOM.hasOwnProperty(cw.world)) return cardSkyHtml('tram', cw.world); const h = new Date().getHours(), per = h < 11 ? 'sang' : h < 14 ? 'trua' : h < 18 ? 'chieu' : 'toi', b = 'assets/bg/park_' + cw.world + '_'; return '<img alt="" src="' + b + per + '.svg" onerror="this.onerror=null;this.src=\'' + b + 'sang.svg\'" style="width:100%;height:100%;object-fit:cover;display:block">'; }
        /* ảnh nền thẻ Phòng ngủ: đúng ảnh Phòng Nhìn Ra Ngã Tư của bạn đồng hành đang chọn, theo buổi trong ngày */
        function compBedArt() { return ''; try { const cw = compWork(), w = cw ? cw.world : 'hero', h = new Date().getHours(), per = h < 11 ? 'sang' : h < 14 ? 'trua' : h < 18 ? 'chieu' : 'toi', b = 'assets/bg/room_' + w + '_'; if (CARD_ROOM.hasOwnProperty(w)) return cardSkyHtml('room', w); return '<img alt="" src="' + b + per + '.svg" onerror="this.onerror=null;this.src=\'assets/bg/room_hero_' + per + '.svg\'" style="width:100%;height:100%;object-fit:cover;display:block">'; } catch (e) { return BED_ART_F(); } }
        function workplaceName() { try { const cw = compWork(); if (cw) return cw.name; const w = workById(workId()); if (w) return w.name; } catch (e) { kdErr(e); } return (window.KDChoreData ? KDChoreData.workplace(currentCompanionId()) : 'Tòa Nhà Văn Phòng - Ngã Năm'); }
        /* Thẻ Việc chính: khóa giờ là khóa THẬT (thẻ báo đóng thì bấm vào cũng không làm được). Chỉ còn 3 công tắc thử cố ý bỏ qua: 30 phút đánh thức, khóa kd_work_hours = off, chế độ KDSandbox. Thử việc không bỏ qua giờ. */
        function workHoursBypassWork() {
            try { return true; } catch (e) { return true; }
        }
        function workHoursBypass() {
            try { return true; } catch (e) { return true; }   /* việc làm mở mọi giờ: người chơi làm nghề nào, lúc nào cũng được */
        }
        /* ca đang tính cho lúc này (KDShift): m = phút kể từ 00:00 của ngày bắt đầu ca, có thể quá 1440 với ca đêm */
        function shiftNow() {
            try { if (window.KDShift) return KDShift.ctx(new Date()); } catch (e) { kdErr(e); }
            const d = new Date(); return { D: d, kind: 'day', m: d.getHours() * 60 + d.getMinutes(), work: [420, 1020], home: [1020, 1380] };
        }
        /* ca làm kế tiếp (bỏ qua ngày nghỉ của nghề và ngày hồi sức): dùng cho dòng "Hẹn ..." khi hết giờ làm */
        function nextShiftInfo() {
            try {
                const sc = shiftNow(), off = workOffDays(), cfg = KDShift.cfg(), DL = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
                for (let i = 1; i <= 8; i++) {
                    const x = new Date(sc.D.getFullYear(), sc.D.getMonth(), sc.D.getDate() + i);
                    if (off.indexOf(x.getDay()) >= 0 || KDShift.recovery(x)) continue;
                    const k = KDShift.kindOn(x), c = cfg[k] || cfg.day;
                    return { when: i === 1 ? 'Hẹn mai' : 'Hẹn ' + DL[x.getDay()], hrs: shiftHM(c[0], c[1]) };
                }
            } catch (e) { kdErr(e); }
            return null;
        }
        /* dòng báo ngày hiện tại thuộc ca nào và chốt lúc mấy giờ */
        function paintCloseNote() {
            const el = document.getElementById('work-close'); if (!el) return;
            try {
                el.hidden = true; return;
                if (!window.KDShift || !KDShift.closeAt) { el.hidden = true; return; }
                const sc = shiftNow(), DL = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], ca = KDShift.closeAt(new Date()), cd = new Date(ca), z = n => String(n).padStart(2, '0');
                const kn = KDShift.recovery(sc.D) ? 'Ngày hồi sức' : (sc.kind === 'night' ? 'Ca đêm ' + DL[sc.D.getDay()] : (sc.kind === 'eve' ? 'Ca tối ' + DL[sc.D.getDay()] : 'Ngày ' + DL[sc.D.getDay()]));
                const at24 = cd.getHours() === 0 && cd.getMinutes() === 0;
                let vn = ''; try { if (!KDShift.unlocked()) vn = ' · Vô Ngã ' + Math.min(7, vnDaysHub()) + ' trên 7'; } catch (e3) {}   /* thanh tiến độ mở khóa ca tối, ca đêm, Kairos */
                el.textContent = kn + ' · chốt ngày ' + (at24 ? '24:00' : z(cd.getHours()) + ':' + z(cd.getMinutes()) + ' ' + DL[cd.getDay()]) + vn;
                el.hidden = false;
            } catch (e) { el.hidden = true; }
        }
        function shiftHM(a, b) { const f = window.KDShift ? KDShift.fmt : (x => x); return f(a) + ' đến ' + f(b); }
        function workState() {
            try { if (window.KD && KD.workClosed && KD.workClosed()) return 'done'; } catch (e) { kdErr(e); }
            if (workHoursBypassWork()) return 'open';
            const c = shiftNow();
            if (c.m >= c.work[0] && c.m < c.work[1]) return 'open';   // không khoá giờ nghỉ trưa: người chơi tự chọn lúc rảnh
            return 'after';
        }

        /* ---------- NƠI LÀM VIỆC (4 kịch bản) + THẺ TRƯỢT NGANG ---------- */
        function tod() { const h = new Date().getHours(); return h < 11 ? 0 : h < 14 ? 1 : 2; }
        const PAL = [['#9ed4f5', '#fde7c4', '#ffd58a', '#fff3d6'], ['#5db0f0', '#cfe9fb', '#fff6c8', '#ffffff'], ['#f59a6b', '#ffd2a1', '#ff7e4d', '#ffe3c2']];
        function sky(id) { const c = PAL[tod()]; return '<defs><linearGradient id="sk' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient><linearGradient id="sh' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1b1240" stop-opacity=".35"/></linearGradient></defs><rect width="300" height="150" fill="url(#sk' + id + ')"/><circle cx="' + (60 + tod() * 90) + '" cy="' + (tod() === 1 ? 22 : 34) + '" r="' + (tod() === 1 ? 13 : 17) + '" fill="' + PAL[tod()][2] + '"/><circle cx="' + (60 + tod() * 90) + '" cy="' + (tod() === 1 ? 22 : 34) + '" r="' + (tod() === 1 ? 24 : 30) + '" fill="' + PAL[tod()][2] + '" opacity=".25"/>'; }
        const SV = (id, inner) => '<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + sky(id) + inner + '<rect width="300" height="150" fill="url(#sh' + id + ')"/></svg>';
        function winGrid(x, y, cols, rows, w, g, on) { let s = ''; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += '<rect x="' + (x + c * (w + g)) + '" y="' + (y + r * (w + g)) + '" width="' + w + '" height="' + w + '" rx="1.5" fill="' + (((r * 7 + c * 3) % 5 === 0) ? '#ffe9a8' : on) + '"/>'; return s; }
        const WORKS = [
            { id: 'office', off: [0, 6], name: 'Tòa văn phòng', art: () => SV('o', '<rect x="0" y="78" width="300" height="72" fill="#3b3f63"/><rect x="18" y="30" width="62" height="100" rx="3" fill="#6d79b5"/><rect x="92" y="8" width="70" height="122" rx="3" fill="#8a96cf"/><rect x="176" y="40" width="58" height="90" rx="3" fill="#5f6aa6"/><rect x="244" y="58" width="46" height="72" rx="3" fill="#7783be"/>' + winGrid(26, 40, 4, 6, 7, 6, '#b7c2ee') + winGrid(100, 18, 5, 8, 8, 5, '#d5dcfa') + winGrid(184, 50, 4, 5, 7, 6, '#aab6e8') + winGrid(252, 68, 3, 4, 7, 5, '#b7c2ee') + '<rect x="0" y="118" width="300" height="32" fill="#5a4a46"/><rect x="104" y="96" width="92" height="44" rx="4" fill="#1d2038"/><rect x="110" y="102" width="80" height="30" rx="2" fill="#2f3b78"/><rect x="116" y="108" width="40" height="3" rx="1.5" fill="#7fa0ff"/><rect x="116" y="116" width="58" height="3" rx="1.5" fill="#5fe0a8"/><rect x="140" y="140" width="20" height="8" fill="#1d2038"/><rect x="214" y="122" width="22" height="18" rx="3" fill="#f4efe6"/><path d="M236 127q9 0 0 9" stroke="#f4efe6" stroke-width="3" fill="none"/>') },
            { id: 'factory', off: [0], name: 'Xưởng may', art: () => SV('f', '<rect y="70" width="300" height="80" fill="#4a5262"/><path d="M0 70l40-26 40 26 40-26 40 26 40-26 40 26 40-26 20 14v12H0z" fill="#6b7587"/><rect x="224" y="14" width="18" height="60" fill="#8a93a5"/><rect x="224" y="14" width="18" height="8" fill="#e0524a"/><path d="M224 10q-6-8 0-14M236 10q-6-8 0-14" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/><rect y="108" width="300" height="30" fill="#2a2f3a"/><rect y="104" width="300" height="6" fill="#f2b705"/><g stroke="#f2b705" stroke-width="2" stroke-opacity=".5"><path d="M0 124h300" stroke-dasharray="10 8"/></g><rect x="22" y="80" width="40" height="28" rx="2" fill="#d9964a"/><rect x="22" y="92" width="40" height="3" fill="#b3732d"/><rect x="92" y="84" width="34" height="24" rx="2" fill="#e8c36a"/><rect x="92" y="94" width="34" height="3" fill="#c49a3a"/><rect x="156" y="78" width="44" height="30" rx="2" fill="#d9964a"/><rect x="156" y="91" width="44" height="3" fill="#b3732d"/><path d="M268 104V56l-24-14" stroke="#ef7d1a" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="244" cy="42" r="8" fill="#ffb15c"/>') },
            { id: 'driver', off: [3], name: 'Vận chuyển hàng', art: () => SV('d', '<rect x="0" y="60" width="300" height="90" fill="#586078"/><rect x="14" y="30" width="46" height="60" rx="3" fill="#7e89a8"/><rect x="246" y="22" width="40" height="68" rx="3" fill="#6f7a9a"/>' + winGrid(20, 38, 3, 4, 8, 5, '#c9d3ee') + '<rect x="0" y="108" width="300" height="42" fill="#3a3f52"/><path d="M0 129h300" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="14 10"/><rect x="92" y="54" width="86" height="50" rx="6" fill="#18a864"/><rect x="92" y="54" width="86" height="12" rx="6" fill="#0f8a50"/><circle cx="135" cy="84" r="12" fill="#fff"/><path d="M129 84l5 5 9-10" stroke="#18a864" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="84" y="102" width="12" height="20" rx="3" fill="#2a2f3a"/><circle cx="104" cy="124" r="14" fill="#1b1d28"/><circle cx="104" cy="124" r="6" fill="#8b90a6"/><rect x="190" y="80" width="30" height="26" rx="2" fill="#d9964a"/><rect x="224" y="88" width="24" height="18" rx="2" fill="#e8c36a"/>') },
            { id: 'retail', hide: true, off: [1], name: 'Tiệm tạp hóa', art: () => SV('r', '<rect y="20" width="300" height="130" fill="#f6dfe6"/><path d="M0 0h300v34H0z" fill="#fff"/><g fill="#e0527a"><path d="M0 0h25l-4 34H0z"/><path d="M50 0h25l-4 34H46z"/><path d="M100 0h25l-1 34H98z"/><path d="M150 0h25v34h-25z"/><path d="M200 0h25l3 34h-26z"/><path d="M250 0h25l4 34h-25z"/></g><path d="M0 34q12 12 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0" fill="#e0527a"/><rect x="0" y="48" width="300" height="3" fill="#d9a9b8"/><g><rect x="16" y="56" width="12" height="30" rx="2" fill="#e24b4a"/><rect x="32" y="48" width="12" height="38" rx="2" fill="#2f7fd0"/><rect x="48" y="54" width="12" height="32" rx="2" fill="#f2b705"/><rect x="64" y="50" width="12" height="36" rx="2" fill="#5dca9a"/><rect x="80" y="58" width="12" height="28" rx="2" fill="#9a6bd8"/></g><rect x="0" y="86" width="110" height="3" fill="#d9a9b8"/><rect x="0" y="110" width="300" height="40" fill="#a86a50"/><rect x="0" y="108" width="300" height="5" fill="#c9825f"/><rect x="150" y="70" width="72" height="42" rx="6" fill="#2f323f"/><rect x="158" y="77" width="56" height="26" rx="3" fill="#dff3f7"/><path d="M164 94l8-8 8 5 10-10 12 9" stroke="#e0527a" stroke-width="2" fill="none"/><rect x="238" y="82" width="34" height="28" rx="4" fill="#e0527a"/><circle cx="255" cy="96" r="7" fill="#fff" opacity=".85"/>') },
            { id: 'livestream', off: [1], name: 'Livestream bán hàng', art: () => SV('l', '<rect width="300" height="150" fill="#2a1650"/><rect y="112" width="300" height="38" fill="#3b2270"/><circle cx="150" cy="58" r="34" fill="none" stroke="#ffe9a8" stroke-width="6" opacity=".9"/><rect x="134" y="34" width="32" height="50" rx="6" fill="#14101f"/><rect x="138" y="39" width="24" height="38" rx="3" fill="#5b3fc4"/><circle cx="150" cy="58" r="7" fill="#fff" opacity=".85"/><path d="M150 84L134 128M150 84L166 128M150 84V128" stroke="#8f86b8" stroke-width="3" stroke-linecap="round"/><rect x="20" y="14" width="56" height="22" rx="11" fill="#e5243b"/><circle cx="33" cy="25" r="4" fill="#fff"/><text x="54" y="29.5" text-anchor="middle" font-size="12" fill="#fff" font-family="Be Vietnam Pro,sans-serif" font-weight="800">LIVE</text><rect x="214" y="28" width="72" height="17" rx="8.5" fill="#fff" opacity=".92"/><rect x="230" y="52" width="56" height="17" rx="8.5" fill="#ffd0e4"/><rect x="208" y="76" width="78" height="17" rx="8.5" fill="#fff" opacity=".92"/><g fill="#ff5b8d"><path d="M196 104c-5-5-12 1-6 6l6 5 6-5c6-5-1-11-6-6z"/><path d="M178 96c-4-4-9 1-5 5l5 4 5-4c4-4-1-9-5-5z"/></g><rect x="22" y="96" width="30" height="30" rx="4" fill="#f2b705"/><rect x="56" y="82" width="22" height="44" rx="4" fill="#5dca9a"/><rect x="82" y="102" width="26" height="24" rx="4" fill="#e0527a"/>') },
            { id: 'tea', off: [2], name: 'Bán trà sữa', art: () => SV('t', '<rect y="0" width="300" height="150" fill="#f4e8ff"/>' + [0,1,2,3,4,5,6,7].map(i => '<rect x="' + (i*38) + '" y="0" width="38" height="30" fill="' + (i%2 ? '#fff4e0' : '#4b2a8a') + '"/><path d="M' + (i*38) + ' 30q19 12 38 0z" fill="' + (i%2 ? '#fff4e0' : '#4b2a8a') + '"/>').join('') + '<rect x="70" y="40" width="160" height="30" rx="10" fill="#2c1560" stroke="#f2c14e" stroke-width="2"/><text x="150" y="61" text-anchor="middle" font-size="17" fill="#ffd770" font-family="Be Vietnam Pro,sans-serif" font-weight="800" letter-spacing="1">ROYAL TEA</text><path d="M138 38l4-12 8 7 8-9 8 9 8-7 4 12z" fill="#f2c14e"/><rect x="0" y="110" width="300" height="40" fill="#4b2a8a"/><rect y="106" width="300" height="8" fill="#fff"/><path d="M118 78h64l-7 32h-50z" fill="#f1d3a8"/><rect x="114" y="72" width="72" height="9" rx="4" fill="#fff" stroke="#d9c6f2"/><path d="M158 72l10-30" stroke="#e0527a" stroke-width="5" stroke-linecap="round"/><g fill="#3b2417"><circle cx="130" cy="102" r="4"/><circle cx="142" cy="104" r="4"/><circle cx="154" cy="102" r="4"/><circle cx="166" cy="104" r="4"/></g><rect x="22" y="76" width="40" height="34" rx="8" fill="#fff" fill-opacity=".6" stroke="#b9a3e6"/><path d="M23 92h38v14a5 5 0 0 1-5 4H28a5 5 0 0 1-5-4z" fill="#c8843a"/><rect x="226" y="82" width="52" height="28" rx="7" fill="#2c1560"/><rect x="234" y="76" width="36" height="8" rx="3" fill="#f2c14e"/>') },
            { id: 'realestate', name: 'Bất động sản', off: [0], art: () => SV('e', '<rect x="14" y="40" width="40" height="110" fill="#7b8bb6"/><rect x="62" y="20" width="56" height="130" fill="#6677a6"/><rect x="126" y="46" width="46" height="104" fill="#8999c2"/>' + winGrid(68, 28, 4, 8, 8, 5, '#cdd6f0') + '<rect x="40" y="6" width="150" height="26" rx="8" fill="#1f7a5a" stroke="#ffd770" stroke-width="2"/><text x="115" y="24" text-anchor="middle" font-size="13" fill="#fff6d6" font-family="Be Vietnam Pro,sans-serif" font-weight="800">CĂN HỘ MẪU</text><rect y="112" width="300" height="38" fill="#9c6a48"/><rect y="108" width="300" height="8" fill="#5ea36f"/><rect x="190" y="84" width="54" height="30" fill="#f1e7d6"/><path d="M184 86l33-24 33 24z" fill="#c0462e"/><rect x="210" y="96" width="12" height="18" fill="#8a5a3a"/><rect x="24" y="124" width="96" height="22" rx="4" fill="#fffdf6"/><rect x="32" y="130" width="60" height="4" rx="2" fill="#d9d0b8"/><rect x="32" y="138" width="44" height="4" rx="2" fill="#d9d0b8"/><circle cx="104" cy="135" r="7" fill="none" stroke="#d83a3a" stroke-width="2"/>') },
            { id: 'security', name: 'Bảo vệ', off: [4], art: () => SV('g', '<rect x="150" y="20" width="130" height="100" fill="#7886a6"/>' + winGrid(158, 28, 6, 4, 14, 6, '#c5cfe8') + '<rect y="108" width="300" height="42" fill="#4b5068"/><g transform="translate(24 52)"><rect x="0" y="14" width="86" height="58" rx="4" fill="#e8eef9"/><path d="M-6 16L43 -8L92 16z" fill="#2f55b8"/><rect x="10" y="26" width="66" height="26" rx="4" fill="#9fd0f2"/><rect x="10" y="58" width="66" height="10" fill="#2f55b8"/></g><rect x="112" y="96" width="12" height="26" rx="2" fill="#3b4258"/><rect x="118" y="102" width="170" height="8" rx="2" fill="#fff"/>' + [0,1,2,3,4,5].map(i => '<rect x="' + (126 + i * 26) + '" y="102" width="12" height="8" fill="#e24b4a"/>').join('') + '<g transform="translate(220 118)"><rect x="0" y="6" width="56" height="20" rx="6" fill="#2f7fd0"/><circle cx="12" cy="28" r="6" fill="#1b1d28"/><circle cx="44" cy="28" r="6" fill="#1b1d28"/></g>') },
            { id: 'school', off: [0, 6], name: 'Trường học', art: () => SV('s', '<rect x="0" y="100" width="300" height="50" fill="#6a7a5a"/><rect x="40" y="46" width="220" height="64" fill="#d9b88a"/><path d="M30 48L150 14L270 48z" fill="#a34a3c"/><rect x="130" y="58" width="40" height="52" fill="#5a3d2a"/><circle cx="150" cy="34" r="7" fill="#fff6d8"/><path d="M150 30v5l3 2" stroke="#3a2a1a" stroke-width="1.5" fill="none"/>' + winGrid(58, 60, 3, 2, 14, 8, '#cfe6f7') + winGrid(194, 60, 3, 2, 14, 8, '#cfe6f7') + '<rect x="0" y="118" width="300" height="32" fill="#8a7a64"/><rect x="236" y="28" width="3" height="34" fill="#ddd"/><path d="M239 28h18l-5 6 5 6h-18z" fill="#e0524a"/>') },
            { id: 'uni', off: [0, 6], name: 'Giảng đường', art: () => SV('u', '<rect x="0" y="100" width="300" height="50" fill="#5f7a66"/><rect x="60" y="52" width="180" height="58" fill="#c9c2b0"/><path d="M50 54L150 20L250 54z" fill="#8d8672"/><rect x="72" y="60" width="8" height="50" fill="#e6e0d0"/><rect x="96" y="60" width="8" height="50" fill="#e6e0d0"/><rect x="196" y="60" width="8" height="50" fill="#e6e0d0"/><rect x="220" y="60" width="8" height="50" fill="#e6e0d0"/><rect x="134" y="70" width="32" height="40" fill="#4a3a30"/><circle cx="150" cy="38" r="8" fill="#ffe9a8"/><path d="M20 100c10-30 22-30 32 0M250 100c10-26 22-26 30 0" fill="#3e7a4e"/><rect x="0" y="118" width="300" height="32" fill="#8a8472"/>') },
            { id: 'homemaker', name: 'Nội trợ', off: [0], art: () => SV('h', '<rect y="20" width="300" height="130" fill="#f4e4d0"/><rect x="196" y="22" width="70" height="50" rx="5" fill="#fff" opacity=".4"/><rect y="108" width="300" height="42" fill="#c9a77c"/><rect x="150" y="78" width="120" height="34" rx="4" fill="#e9d8bd"/><rect x="186" y="58" width="44" height="22" rx="6" fill="#c8ccd6"/><path d="M198 52q-4-10 0-16M210 52q-4-10 0-16M222 52q-4-10 0-16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="40" y="74" width="46" height="40" rx="10" fill="#2f7fd0"/><rect x="48" y="90" width="30" height="14" rx="4" fill="#ffd23c"/><rect x="100" y="88" width="34" height="26" rx="6" fill="#f2b705"/>') },
            { id: 'community', name: 'Cộng đồng', off: [0], art: () => SV('m', '<rect y="20" width="300" height="130" fill="#f3e2cc"/><rect x="150" y="34" width="120" height="76" rx="4" fill="#d8b98c"/><path d="M142 36L210 10L278 36z" fill="#b5483a"/><rect x="196" y="68" width="28" height="42" rx="3" fill="#6a4a2e"/>' + winGrid(160, 48, 3, 1, 14, 8, '#9fd0f2') + '<rect y="108" width="300" height="42" fill="#9c9a94"/><rect x="24" y="54" width="84" height="58" rx="5" fill="#8a6a44"/><rect x="29" y="59" width="74" height="48" rx="3" fill="#f2e8d0"/><rect x="36" y="68" width="26" height="14" fill="#fff"/><rect x="68" y="66" width="28" height="16" fill="#ffe9a8"/><rect x="36" y="88" width="60" height="10" fill="#cfe8ff"/>') },
            { id: 'construction', name: 'Công trường', off: [0], art: () => SV('c', '<rect x="180" y="30" width="86" height="100" fill="#8e9ab4"/>' + winGrid(188, 38, 4, 5, 12, 5, '#c9d3ea') + '<path d="M30 120V28h8v92M38 28h150M38 46l36-18 36 18M38 46h150" stroke="#f2b705" stroke-width="5" fill="none" stroke-linejoin="round"/><rect x="170" y="46" width="14" height="14" rx="2" fill="#e0524a"/><path d="M177 28v18" stroke="#555d70" stroke-width="2"/><g stroke="#d89a1e" stroke-width="3">' + [0,1,2].map(i => '<path d="M30 ' + (58 + i * 22) + 'h100M42 ' + (58 + i * 22) + 'v22"/>').join('') + '</g><rect y="120" width="300" height="30" fill="#a89a82"/><rect y="118" width="300" height="6" fill="#c4b79d"/><g transform="translate(200 110)"><rect x="0" y="12" width="64" height="14" fill="#f2b705"/><path d="M12 12L40 -8L46 -4L24 12z" fill="#c98f1e"/></g><g transform="translate(234 96)"><path d="M0 14a18 14 0 0 1 36 0z" fill="#f2b705" stroke="#c98f1e" stroke-width="2"/><rect x="-4" y="13" width="44" height="5" rx="2" fill="#e8a020"/></g>') }
        ];
        /* ảnh nhân vật cho thẻ chọn và thẻ ngoài Trạm; bên trong nơi làm việc vẫn dùng KDWorkArt */
        function KDWorkChar_ok(w) { return !!(window.KDWorkChar && KDWorkChar.has(w.id)); }
        function workArt(w) { try { const x = window.KDWorkChar && KDWorkChar.svg(w.id); if (x) return x; } catch (e) { kdErr(e); } return w.art(); }
        /* học sinh (dưới 18 tuổi) chỉ vào Trường học; từ 18 tuổi vào được mọi việc, trong đó có Giảng đường cho sinh viên. Người đã chọn việc cũ thì giữ nguyên. */
        function jobAllowed(id) { return true; }   /* đã bỏ chọn nghề: mọi lứa tuổi dùng việc chính của bạn đồng hành */
        function workList() { const cur0 = (function () { try { return localStorage.getItem('kdrive_workplace'); } catch (e) { return null; } })(); return workList0().filter(w => jobAllowed(w.id) || w.id === cur0); }
        function workList0() { const cur = (function () { try { return localStorage.getItem('kdrive_workplace'); } catch (e) { return null; } })(); return WORKS.filter(w => !w.hide || w.id === cur); }
        function workById(id) { return WORKS.filter(w => w.id === id)[0] || null; }
        function workId() { try { return localStorage.getItem('kdrive_workplace') || 'office'; } catch (e) { return 'office'; } }
        function workChosen() { try { return !!localStorage.getItem('kdrive_workplace'); } catch (e) { return false; } }
        /* đã bỏ chọn nghề và lời chào "Sẵn sàng chưa?": ai cũng có sẵn một nơi làm việc nền (việc chính thật là của bạn đồng hành), người mới vào thẳng luồng cài đặt */
        (function () { try { if (!localStorage.getItem('kdrive_workplace')) { localStorage.setItem('kdrive_workplace', 'office'); jobLockStamp(); } localStorage.setItem('kdrive_setup_welcome', '1'); } catch (e) {} })();
        /* Việc đang chọn dở (chưa bấm Đồng ý): chưa tính là đã nhận việc, chưa khóa gì */
        function pendJob() { try { return localStorage.getItem('kd_job_pending') || ''; } catch (e) { return ''; } }
        function pendSet(id) { try { if (id) localStorage.setItem('kd_job_pending', id); else localStorage.removeItem('kd_job_pending'); } catch (e) { kdErr(e); } }
        try { localStorage.removeItem('kd_job_pending'); } catch (e) { kdErr(e); }
        const BED_ART_F = () => SV('b', '<rect width="300" height="150" fill="#2d2a63"/><rect x="30" y="80" width="240" height="60" rx="8" fill="#4a3f8f"/><rect x="50" y="56" width="200" height="40" rx="10" fill="#6a5cb8"/><rect x="70" y="40" width="70" height="30" rx="8" fill="#8c80d8"/><circle cx="240" cy="30" r="14" fill="#e6e0ff"/><g fill="#fff" opacity=".7"><circle cx="40" cy="30" r="1.5"/><circle cx="90" cy="20" r="1.5"/><circle cx="160" cy="34" r="1.5"/></g>');
        /* số ngày người chơi đã dùng: lấy lớn hơn của mốc ngày đầu và số ngày Vô Ngã, nên người chơi cũ không bị khóa */
        function usedDays() {
            let d = 0;
            try {
                const k = 'kdrive_first_day', z = new Date(); const today = z.getFullYear() + '-' + String(z.getMonth() + 1).padStart(2, '0') + '-' + String(z.getDate()).padStart(2, '0');
                let f = localStorage.getItem(k); if (!f) { localStorage.setItem(k, today); f = today; }
                d = Math.max(0, Math.floor((new Date(today + 'T00:00:00') - new Date(f + 'T00:00:00')) / 864e5));
            } catch (e) { kdErr(e); }
            try { d = Math.max(d, KDriveCore.vnDays()); } catch (e) { kdErr(e); }
            return d;
        }
        /* Việc nhà mở ngay từ đầu cho mọi người, không còn khóa 7 ngày thích ứng (đã bỏ cờ ADAPT_LOCK). */
        /* người mới (đi qua bước cài đặt lần đầu, cờ kd_adapt_new): việc nhà chưa mở, mở sau 7 ngày dùng hoặc khi đạt Vô Ngã đủ 7 ngày. Người cũ không bị khóa. */
        function adaptOn() { return false; }   /* việc nhà mở ngay từ đầu cho mọi người: không còn khóa 7 ngày thích ứng (ADAPT_LOCK và cờ kd_adapt_new không còn tác dụng) */
        function adaptLeft() { return adaptOn() ? Math.max(0, 7 - usedDays()) : 0; }
        function hm(n) { const h = Math.floor(n / 60), m = n % 60; return (h ? h + ' giờ ' : '') + m + ' phút'; }
        /* Khoá Nơi làm việc theo thể lực: chỉ áp dụng cho người đã chọn mức chơi. Xong đủ việc hôm nay (bỏ qua không tính) mới mở. */
        /* Duyệt sức khoẻ để đi làm: chỉ duyệt MỘT LẦN duy nhất ở đầu (đổi 'once' thành 'week' nếu muốn duyệt lại mỗi tuần). */
        const WORK_APPROVE = 'once';
        function weekKey() { const d = new Date(), x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); }
        function workApproved() { return true;   /* việc chính mở ngay từ đầu, không còn duyệt bằng việc thể lực: thể lực, việc chính, việc nhà làm việc nào trước cũng được */
            try { const v = localStorage.getItem('kdrive_work_ok'); return WORK_APPROVE === 'once' ? !!v : v === weekKey(); } catch (e) { return false; } }
        function workApprove() { try { localStorage.setItem('kdrive_work_ok', WORK_APPROVE === 'once' ? '1' : weekKey()); } catch (e) { kdErr(e); } }
        /* Thứ Bảy và Chủ Nhật là ngày nghỉ, không đi làm (khoá kd_work_hours = off để thử ngoài giờ) */
        /* Giờ làm lấy từ KDShift (văn phòng, trường học 07:00-17:00); mỗi việc chỉ khác ngày nghỉ trong tuần (WORKS[].off, 0 = Chủ nhật). Chưa chọn việc thì chưa tính ngày nghỉ. */
        const DAY_VN = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
        function workOffDays() { const w = workById(workId()); return (workChosen() && w && w.off) ? w.off : []; }
        function weekendOff() { return false; }   /* không còn ngày nghỉ theo nghề hay ngày hồi sức: làm ngày nào cũng được */
        window.kdIsRestDay = function () { try { return weekendOff(); } catch (e) { return false; } };   // ngày nghỉ (nghỉ tuần hoặc hồi sức sau ca đêm): Vô Ngã chỉ cần nhập chỉ số và thể chất
        function nextWorkDay() { const off = workOffDays(); let d = new Date().getDay(); for (let i = 1; i <= 7; i++) { const n = (d + i) % 7; if (off.indexOf(n) < 0) return n; } return (d + 1) % 7; }
        function workGate() {
            try { if (window.KDDaily && KDDaily.hasLevel() && !workApproved()) { const st = KDDaily.stats(dailyAuto); return st.all ? null : st; } } catch (e) { kdErr(e); }
            return null;
        }
        /* Tích lũy bài: mỗi bài xong thì trang bài tự ghi ngày (*_luan_score_date). Nút vào ca mở thẳng bài chưa làm hôm nay. */
        function luanDone() { try { const t = (window.kdDayDate?kdDayDate():new Date()).toDateString(), L = localStorage; return ['thuy', 'hoa', 'phong'].map(k => L.getItem(k + '_luan_score_date') === t); } catch (e) { return [false, false, false]; } }
        function luanUrl() { const d = luanDone(), pg = ['test_thuy_luan.html', 'test_hoa_luan.html', 'test_phong_luan.html']; const i = d.indexOf(false); return 'Test nhanh/' + (i < 0 ? 'bao_cao_tong_hop.html' : pg[i]); }
        function workPaintPartial() { const d = luanDone(), n = d.filter(Boolean).length; return { n, all: n === 3 }; }
        /* Nhịp đầu tiên: chưa chọn mức chơi thì ẩn Nơi làm việc, Phòng ngủ, Hành trình và Radar cho đỡ rối. Trong 7 ngày thích ứng cũng ẩn Hành trình và Radar (đang khoá). */
        function paintFirstRun() {
            try {
                const lv = !!(window.KDDaily && KDDaily.hasLevel());
                document.body.classList.toggle('fr-none', !lv);
                const jobOk = workChosen() || !!compWork();   /* bạn đồng hành có việc riêng sẵn, không bắt chọn trong 10 việc chung */
                document.body.classList.toggle('fr-nojob', !jobOk);
                if (window.__frJob !== workChosen()) { window.__frJob = workChosen(); try { KDRadarChip.syncEntry(companionState(), KDriveCore.trustToday(), KDriveCore.modeKind()); } catch (e) { kdErr(e); } }
                const ce = document.getElementById('co-empty'); if (ce) { ce.hidden = !(lv && !jobOk);
                    try { if (!ce.querySelector('.co-e-art') && window.KDConfirm && KDConfirm.art) { const a = KDConfirm.art('briefcase'); if (a) ce.insertAdjacentHTML('afterbegin', '<div class="co-e-art">' + a + '</div>'); } } catch (x) {}
                    try { const teen = workList().length === 1, b = ce.querySelector('.co-e-b'), t = ce.querySelector('.co-e-s'); if (b) b.textContent = teen ? 'Nhận việc chính' : 'Chọn việc chính'; const h = document.getElementById('co-e-t'); if (h) h.textContent = teen ? 'Bạn chưa có việc chính' : 'Thiết lập nhịp làm việc'; if (t) t.textContent = teen ? 'Nhận việc chính để bắt đầu mỗi ngày.' : 'Chọn công việc chính.'; } catch (e) { kdErr(e); } }
                document.body.classList.toggle('fr-adapt', adaptLeft() > 0 && !vnEver());
                document.body.classList.toggle('fr-novn', !vnEver());   /* nút Hành trình vô ngã chỉ hiện từ lần Vô Ngã đầu tiên, rồi ở lại mãi */
            } catch (e) { kdErr(e); }
        }
        function paintWorkCard() {
            paintFirstRun();
            const c = document.getElementById('card-work'); if (!c) return;
            const w = workById(workId()) || WORKS[0], cw = compWork(), st = workState(), d = new Date(), sc = shiftNow(), m = sc.m;
            document.getElementById('wc-art-work').innerHTML = cw ? compWorkArt(cw) : KDWorkChar_ok(w) ? KDWorkChar.svg(w.id, 'card') : ((window.KDWorkArt && w.id !== 'office') ? KDWorkArt.svg(w.id, tod()).replace('viewBox="0 0 360 640"', 'viewBox="0 250 360 190"').replace('xMidYMax slice', 'xMidYMid slice') : w.art());
            { const wt = document.getElementById('work-title'), wn = cw ? cw.name : w.name; if (window.KDNeon) KDNeon.sign(wt, wn, 'work', currentCompanionId()); else wt.textContent = wn; }
            { const gb = document.getElementById('wc-grad'); if (gb) { const on = (!cw && w.id === 'uni' && workChosen()); gb.hidden = !on; gb.style.display = on ? 'block' : 'none'; } }
            { const sb = document.getElementById('wc-sched-t'); if (sb) sb.textContent = (!cw && (w.id === 'school' || w.id === 'uni')) ? 'Lịch học' : 'Lịch làm'; }
            const S = sc.work[0], E = sc.work[1], we = weekendOff(), gate = we ? null : workGate(), hrs = shiftHM(S, E), fHM = window.KDShift ? KDShift.fmt : (x => x), hoursTxt = 'Mở ' + fHM(S) + ' · Đóng ' + fHM(E);
            let live = 'Đang mở cửa', left = '', pct = 0, cta = jw('Bắt đầu việc chính'), open = (st === 'open' && (workHoursBypassWork() || (m >= S && m < E)));
            if (we) { open = false; const nd = nextWorkDay(); live = 'Hôm nay nghỉ'; left = (nd === (d.getDay() + 1) % 7 ? 'Mai' : DAY_VN[nd].charAt(0).toUpperCase() + DAY_VN[nd].slice(1)) + ' ' + hoursTxt; pct = 0; cta = 'Hôm nay nghỉ'; }
            else if (gate) {   // chưa được duyệt sức khoẻ tuần này: khoá
                open = false; live = 'Chưa mở khoá'; left = 'Xong ' + gate.done + '/' + gate.total + ' việc để mở'; pct = Math.round(gate.done / Math.max(1, gate.total) * 100); cta = 'Xem việc hôm nay';
            } else if (open) { const pp = workPaintPartial(); const stu = ['school', 'uni'].indexOf(workId()) >= 0; left = pp.n > 0 ? (pp.all ? 'Xong 3/3 bài, ' + (stu ? 'nhận điểm' : 'nhận lương') + ' nhé' : 'Xong ' + pp.n + '/3 bài hôm nay') : (vayLeftWork() > 0 ? vayLine(vayLeftWork()) : 'Xong 0/3 bài hôm nay'); pct = Math.round(Math.min(3, pp.n) / 3 * 100); if (pp.n > 0) cta = pp.all ? (stu ? 'Xem báo cáo và chốt điểm' : 'Xem báo cáo và nhận lương') : 'Làm tiếp bài ' + (pp.n + 1) + '/3'; }
            else if (st === 'lunch') { live = 'Nghỉ trưa'; left = 'Mở lại lúc 13:30'; pct = Math.round((m - S) / (E - S) * 100); cta = 'Chưa tới giờ việc chính (13:30)'; }
            else if (st === 'done') { live = 'Đã nhận lương hôm nay'; left = jw('Mai làm lại việc chính'); pct = 100; cta = 'Hẹn mai làm lại'; }   /* đã nhận lương thì việc chính khóa đến ngày mai; chưa nhận lương thì làm lại các bài thoải mái */
            else { live = 'Chưa tới giờ'; left = hoursTxt; pct = 0; cta = 'Chưa tới giờ việc chính (' + shiftHM(S, E).split(' ')[0] + ')'; }
            paintCloseNote();
            const lv = document.getElementById('work-live'); lv.innerHTML = '<i></i>' + live; lv.classList.toggle('off', !open);
            { const wl = document.getElementById('work-left'); if (/^Chinh phục \d vảy rồng báu vật$/.test(left)) { wl.innerHTML = vayGoldHTML(left, 'wlg'); wl.classList.add('wl-gold'); } else { wl.textContent = left; wl.classList.remove('wl-gold'); } }
            document.getElementById('work-pct').textContent = pct + '%';
            document.getElementById('work-ring').style.setProperty('--p', pct + '%');
            const ct = document.getElementById('work-cta'); ct.textContent = cta;
            ct.setAttribute('onclick', (gate && !we) ? 'workNeedNotice()' : "goToModule('Test nhanh/test_thuy_luan.html')");
            const sw = c.querySelector('.wc-swap'); if (sw) { sw.style.display = (gate || we || cw) ? 'none' : ''; sw.classList.toggle('lk', jobLockLeft() > 0); const nb = document.getElementById('wc-swn'); if (nb) { const ms = jobLockLeft(); nb.hidden = ms <= 0; if (ms > 0) nb.textContent = Math.max(1, Math.ceil(ms / 864e5)); nb.title = 'Còn ' + Math.max(1, Math.ceil(ms / 864e5)) + ' ngày nữa được chọn lại'; } }
            const sc2 = c.querySelector('.wc-sched'); if (sc2) { sc2.style.display = 'none'; if (!document.getElementById('sh-css')) shiftCss(); }   /* bỏ nút Lịch làm: mở cửa tự do, đã có nút Chọn lại bên cạnh */
            c.dataset.workState = we ? 'weekend' : gate ? 'locked' : (open ? 'open' : st); c.classList.toggle('closed', !open);
            try {
                const sw0 = c.querySelector('.wc-swap'), mine = document.getElementById('pw-swap'); if (mine) { mine.style.display = (!sw0 || sw0.style.display === 'none') ? 'none' : ''; mine.classList.toggle('lk', !!(sw0 && sw0.classList.contains('lk'))); }
                const cl = document.getElementById('work-close'), cn = (cl && !cl.hidden && cl.textContent.trim()) ? cl.textContent.trim() : '', pu = !open, isGate = !!(gate && !we), isDone = (!we && !gate && !open && st === 'done');
                let lab = 'Chi tiết'; if (open) lab = /báo cáo/i.test(cta) ? 'Báo cáo' : /^Làm tiếp/.test(cta) ? 'Làm tiếp' : 'Vào ngay'; else if (isGate) lab = 'Xem việc';
                pcPaintX('pw', { title: (document.getElementById('work-title').textContent || '').trim() || w.name, pct, n: Math.max(0, Math.min(3, Math.round(pct * 3 / 100 - 0.01))), purple: pu, tick: open || isDone, label: lab, bub: pu && !isGate, go: () => document.getElementById('work-cta').click(),
                    tip: open ? (left + (cn ? '. ' + cn : '')) : (live + '. ' + left.replace(' Mở ', ' mở ')), aria: 'Việc chính: ' + live + '. ' + left + '. ' + cta });
                c.setAttribute('aria-label', 'Việc chính: ' + live + '. ' + left);
            } catch (e) { kdErr(e); }
        }
        /* Mở khoá xong thì hộp Nơi làm việc mở ra ngay trong thẻ để chọn chỗ làm, chọn xong tự thu lại */
        const BRANCH_IC = {
            study: '<svg viewBox="0 0 24 24" fill="none" stroke="#3a2200" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.4 9 2.4 12 0v-5"/></svg>',
            office: '<svg viewBox="0 0 24 24" fill="none" stroke="#3a2200" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></svg>',
            service: '<svg viewBox="0 0 24 24" fill="none" stroke="#3a2200" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1.5 11a2 2 0 0 1-2 1.7h-5a2 2 0 0 1-2-1.7zM5 8h14M12 8l3-5"/></svg>',
            labor: '<svg viewBox="0 0 24 24" fill="none" stroke="#3a2200" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7h11v9H2zM13 10h4l4 3v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
            home: '<svg viewBox="0 0 24 24" fill="none" stroke="#3a2200" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8M5 10v10h14V10"/></svg>',
            industry: '<svg viewBox="0 0 24 24" fill="none" stroke="#3a2200" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20V10l6 4V10l6 4V6h6v14zM3 20h18"/></svg>'
        };
        const BRANCHES = [
            { id: 'office', name: 'Văn phòng & Kinh doanh', sub: 'Giấy tờ, số liệu và chốt khách', jobs: ['office', 'realestate'] },
            { id: 'service', name: 'F&B, Dịch vụ & Bán lẻ', sub: 'Quầy bar, bán hàng và livestream', jobs: ['tea', 'livestream'] },
            { id: 'labor', name: 'Giao vận & An ninh', sub: 'Giao hàng và trực gác ngoài trời', jobs: ['driver', 'security'] },
            { id: 'home', name: 'Nội trợ & Cộng đồng', sub: 'Việc nhà, khu phố và cộng đồng', jobs: ['homemaker', 'community'] },
            { id: 'industry', name: 'Sản xuất & Kỹ thuật', sub: 'Dây chuyền, nhà xưởng và công trình', jobs: ['factory', 'construction'] },
            { id: 'study', name: 'Học tập & Nghiên cứu', sub: 'Đến lớp, ghi nhớ và làm bài', jobs: ['school', 'uni'] }
        ];
        function isTeenNow() { try { return KDriveCore.isTeen(); } catch (e) { return false; } }
        function branchesNow() { return isTeenNow() ? BRANCHES : BRANCHES.filter(b => b.jobs.some(j => jobAllowed(j))); }   /* học sinh cũng thấy đủ các nhánh, chỉ khác là bấm vào việc làm thì báo chưa đủ tuổi */
        function wcPickBox() {
            const ov = document.getElementById('co-ov'), pn = ov && !ov.hidden ? ov.querySelector('.co-panel') : null;
            const c = pn || document.getElementById('card-work'); if (!c || (!pn && workGate())) return null;
            let box = pn ? pn.querySelector('#wc-pick') : document.getElementById('wc-pick');
            if (!box) { box = document.createElement('div'); box.id = 'wc-pick'; box.className = 'wc-pick'; c.appendChild(box); }
            return box;
        }
        function wcShow(box) { box.classList.remove('out'); box.hidden = false; }
        function lockKind(id) { const t = isTeenNow(); if (id === 'school') return t ? '' : 'age'; if (id === 'uni') return t ? 'uni' : ''; return t ? 'work' : ''; }   /* '' = chọn được; age = trường học dành cho 16-17; uni = giảng đường từ 18; work = chưa đủ tuổi việc chính */
        function schoolLocked(id) { return lockKind(id) === 'age'; }   /* người lớn vẫn thấy Trường học, nhưng bấm vào chỉ được báo là dành cho 16 đến 17 tuổi */
        /* Trạng thái giờ làm của một việc ngay lúc này: { on: đang mở cửa, txt: 'Đang mở' | 'Mở lúc 07:00' }. Để người chơi khỏi chọn nhầm việc chưa đến giờ. */
        function jobTimeInfo(id) {
            return null;   /* không hiện giờ mở/đóng cửa: việc làm mở mọi giờ */
            try {
                const h = KDShift.hoursFor(id), F = KDShift.fmt, m = shiftNow().m, rs = [h.day].concat(h.eve ? [h.eve] : []);
                if (rs.some(r => m >= r[0] && m < r[1])) return { on: true, txt: 'Đang mở' };
                const nx = rs.map(r => r[0]).filter(a => a > m).sort((a, b) => a - b)[0];
                return { on: false, txt: 'Mở lúc ' + F(nx != null ? nx : h.day[0]) };
            } catch (e) { return null; }
        }
        function branchTimeInfo(b) {
            const L = b.jobs.filter(j => isTeenNow() || jobAllowed(j)).map(jobTimeInfo).filter(Boolean); if (!L.length) return null;
            return L.some(x => x.on) ? { on: true, txt: L.every(x => x.on) ? 'Đang mở' : 'Có việc đang mở' } : L[0];
        }
        function timeChip(t) { return t ? '<em class="wcp-t' + (t.on ? ' on' : '') + '">' + t.txt + '</em>' : ''; }
        function wcJobsHTML(list, cur, noHrs) { return '<div class="wcp-g">' + list.map(w => { const lk = lockKind(w.id), sl = !!lk, gu = gradDone() && w.id === 'uni'; return '<button type="button" class="wcp-op' + (w.id === cur ? ' sel' : '') + (gu || sl ? ' lk' : '') + '" data-id="' + w.id + '" data-lk="' + lk + '"><span class="wcp-img">' + workArt(w) + '</span><b>' + w.name + '' + (gu ? ' · Đã tốt nghiệp' : lk === 'age' ? ' · Dành cho 16 đến 17 tuổi' : lk === 'uni' ? ' · Từ 18 tuổi' : lk === 'work' ? ' · Chưa đủ 18 tuổi' : '') + '</b>' + (sl || gu ? '' : timeChip(jobTimeInfo(w.id))) + '</button>'; }).join('') + '</div>'; }
        /* Lần đầu sau khi duyệt sức khoẻ: chọn 1 trong 3 nhánh, rồi chọn nơi làm trong nhánh */
        function wcBranchOpen() {
            const box = wcPickBox(); if (!box) return;
            box.innerHTML = '<div class="wcp-h sign"><span>Bạn thuộc nhóm nào?</span></div>' + (function () { try { const L = branchesNow().map(branchTimeInfo).filter(Boolean); return L.length && !L.some(x => x.on) ? '<div class="wcp-hr" style="text-align:center">Hôm nay hết giờ làm. Chọn trước, mai bắt đầu.</div>' : ''; } catch (e) { return ''; } })() + '<div class="wcp-bg">' + branchesNow().map(b => '<button type="button" class="wcp-br' + (window.KDBranchArt && KDBranchArt.has(b.id) ? ' art' : '') + '" data-br="' + b.id + '">' + (window.KDBranchArt && KDBranchArt.has(b.id) ? '<u class="wcp-art">' + KDBranchArt.svg(b.id) + '</u>' : '<i>' + BRANCH_IC[b.id] + '</i>') + '<span><b>' + b.name + '</b>' + timeChip(branchTimeInfo(b)) + '</span></button>').join('') + '</div>';
            wcShow(box); playTapSound(700);
        }
        function wcBranchJobs(id) {
            const box = wcPickBox(), br = BRANCHES.filter(b => b.id === id)[0]; if (!box || !br) return;
            const list = (br.id === 'study' || isTeenNow() ? br.jobs : br.jobs.filter(jobAllowed)).map(workById).filter(Boolean);
            const hrs = '';   /* không hiện giờ làm: việc làm mở mọi giờ */
            box.innerHTML = '<button type="button" class="wcp-back" data-back="1">Chọn việc khác</button><div class="wcp-h">' + br.name + '</div>' + hrs + wcJobsHTML(list, workId(), true);
            const g = box.querySelector('.wcp-g'); if (g && list.length < 3) { g.style.gridTemplateColumns = list.length === 1 ? '1fr' : '1fr 1fr'; }
            wcShow(box); playTapSound(700);
        }
        function wcPickOpen() {
            const box = wcPickBox(); if (!box) return;
            box.innerHTML = wcJobsHTML(workList(), workId(), true);
            wcShow(box); playTapSound(700);
        }
        document.addEventListener('click', e => {
            const t = e.target.closest && e.target.closest('.wcp-br,.wcp-back'); if (!t) return;
            if (t.classList.contains('wcp-back')) wcBranchOpen(); else wcBranchJobs(t.dataset.br);
        });
        /* Chọn công ty lần đầu: hộp nổi giữa màn hình, chưa chọn xong thì chưa hiện thẻ đi làm */
        function coOpen() {
            /* đang có hộp thoại khác (widget...) thì chờ: mỗi lúc chỉ một hộp, không chồng lên nhau */
            if (document.getElementById('fd')) { if ((window.__coWait = (window.__coWait || 0) + 1) < 40) setTimeout(() => { try { coOpen(); } catch (e) { kdErr(e); } }, 700); return; }
            window.__coWait = 0;
            { const all = workList(); if (!workChosen() && all.length === 1) { playTapSound(760); pendSet(all[0].id); coClose(); afterJobPick(); return; } }   /* chỉ có một việc hợp tuổi (học sinh): vào thẳng, không hỏi nhánh */
            let ov = document.getElementById('co-ov');
            if (!ov) { ov = document.createElement('div'); ov.id = 'co-ov'; ov.innerHTML = '<div class="co-panel"><button type="button" class="co-x" aria-label="Đóng">✕</button></div>'; document.body.appendChild(ov);
                ov.addEventListener('click', e => { if (e.target.closest('.co-x')) coDismiss(); else if (e.target === ov) popNudge(ov); }); }
            ov.querySelectorAll('#wc-pick').forEach(x => x.remove());
            ov.hidden = false; wcBranchOpen();
        }
        function coClose() { const ov = document.getElementById('co-ov'); if (ov) { ov.hidden = true; ov.querySelectorAll('#wc-pick').forEach(x => x.remove()); } }
        function coDismiss() {
            coClose(); playTapSound(640);
            if (workChosen()) return;
            /* chưa chọn việc mà đóng bảng: không hiện hộp nhắc nữa, thẻ "Bạn chưa có việc chính" bên dưới đã nói rõ */
        }
        function wcPickClose() { const ov = document.getElementById('co-ov'); if (ov && !ov.hidden) { coClose(); return; } const box = document.getElementById('wc-pick'); if (!box || box.hidden) return; box.classList.add('out'); setTimeout(() => { box.hidden = true; box.classList.remove('out'); }, 260); }
        document.addEventListener('click', e => {
            const b = e.target.closest && e.target.closest('.wcp-op'); if (!b) return;
            if (b.classList.contains('lk')) { playTapSound(700); try { KD.toast({ age: 'Trường học dành cho 16 đến 17 tuổi', uni: 'Giảng đường dành cho người từ 18 tuổi', work: 'Chưa đủ 18 tuổi: chọn Trường học' }[b.dataset.lk] || 'Đã tốt nghiệp'); } catch (x) {} return; }
            playTapSound(760); pendSet(b.dataset.id);
            wcPickClose();
            afterJobPick();
        });
        /* vừa xong đủ việc thể lực lần đầu trong ngày: báo mở khoá, mời chọn nơi làm việc */
        /* Chưa được duyệt mà đóng bảng việc, hoặc bấm vào ca làm: báo rõ phải xong việc ở quả cầu AI trước */
        /* TỐT NGHIỆP (sinh viên): việc thêm thành việc chính. Chưa có việc thêm thì chọn việc chính mới. Chọn lại Giảng đường thì việc chính cũ thành việc thêm (xử lý lúc chốt việc). */
        function gradDone() { try { return localStorage.getItem('kdrive_graduated') === '1'; } catch (e) { return false; } }
        function gradOpen(ev) {
            try { if (ev && ev.stopPropagation) ev.stopPropagation(); } catch (e) { kdErr(e); }
            if (!isUni()) return; playTapSound(760);
            const pj = partId(), pw = pj ? workById(pj) : null;
            const body = 'Rời Giảng đường, không quay lại được. ' + (pw ? 'Việc thêm (' + pw.name + ') thành việc chính.' : 'Bạn sẽ chọn một việc chính mới.');
            if (window.KDConfirm) KDConfirm.ask({ title: 'Chúc mừng bạn đã tốt nghiệp!', body, icon: 'sparkle', tone: 'gold', ok: 'Tốt nghiệp', cancel: 'Chưa', onOk: gradDo }); else gradDo();
        }
        function gradDo() {
            const pj = partId(); try { localStorage.setItem('kdrive_graduated', '1'); } catch (e) { kdErr(e); }
            try { ['kdrive_parttime', 'kd_part_since', 'kd_part_done'].forEach(k => localStorage.removeItem(k)); } catch (e) { kdErr(e); }
            try { if (pj) { localStorage.setItem('kdrive_workplace', pj); localStorage.removeItem('kdrive_shift_start'); pendSet(''); jobLockStamp(); } else { localStorage.removeItem('kdrive_workplace'); localStorage.removeItem('kd_job_since'); } } catch (e) { kdErr(e); }
            try { const k = document.getElementById('pt-bar'); if (k) k.dataset.k = ''; paintWorkCard(); paintBedCard(); nightRefreshAll(); refreshCompanion(); } catch (e) { kdErr(e); }
            try { KD.toast('Chúc mừng bạn đã tốt nghiệp!'); } catch (e) { kdErr(e); }
            setTimeout(() => { try { if (pj) shiftOpen(); else coOpen(); } catch (e) { kdErr(e); } }, 500);
        }
        /* Từ ngữ cho học sinh và sinh viên: "đi làm, ca làm" đọc là "đi học, giờ học" (làm thêm của sinh viên giữ nguyên) */
        function jw(t) {
            try { let id = pendJob() || (workChosen() ? workId() : ''); if (!id) { const wl = workList(); if (wl.length === 1) id = wl[0].id; } if (id !== 'school' && id !== 'uni') return t; } catch (e) { return t; }
            if (/việc thêm/.test(t)) return t;
            return String(t).replace(/Đi làm nhận lương/g, 'Việc chính').replace(/Chưa đăng ký đi làm\./g, 'Chưa nhận việc chính.').replace(/Chọn việc chính để được đi làm và nhận lương\./g, 'Chọn việc chính để bắt đầu.').replace(/Đăng ký đi làm/g, 'Nhận việc chính').replace(/đăng ký đi làm/g, 'nhận việc chính').replace(/còn đi làm/g, 'còn việc chính').replace(/Chưa mở ca làm\./g, 'Chưa mở giờ học.').replace(/Đến ca làm/g, 'Đến việc chính').replace(/được vào ca làm/g, 'được vào học').replace(/Chưa thể vào ca/g, 'Chưa thể vào học').replace(/Bắt đầu ca làm việc/g, 'Bắt đầu giờ học').replace(/vào ca làm/g, 'vào giờ học').replace(/ca làm việc/g, 'giờ học').replace(/vào ca/g, 'vào giờ học').replace(/hết ca/g, 'hết giờ học').replace(/sau ca làm/g, 'sau giờ học').replace(/Ca làm/g, 'Giờ học').replace(/ca làm/g, 'giờ học').replace(/Đi làm/g, 'Đi học').replace(/đi làm/g, 'đi học');
        }
        function workNeedNotice() {
            const g = workGate(); if (!g) return;
            const n = Math.max(1, g.total - g.done);
            const body = 'Làm xong ' + n + jw(' việc thể lực để vào việc chính.') + (nightTipOn() ? ' Đêm rồi, nên tập trong nhà.' : '');
            const stu = jw('ca làm việc') !== 'ca làm việc'; if (window.KDConfirm) KDConfirm.ask({ title: jw('Chưa thể vào ca'), body, icon: stu ? 'school' : 'briefcase', art: stu ? 'school' : 'briefcase', tone: 'gold', ok: 'Làm ngay', cancel: 'Để sau', onOk: () => openTasksPopup() });
            else { try { KD.toast(body); } catch (e) { kdErr(e); } }
        }
        function closeTasksBoard() {
            const mt0 = document.getElementById('modal-tasks'); if (mt0 && mt0.classList.contains('kd2-showlist')) { mt0.classList.remove('kd2-showlist'); playTapSound(640); return; }   /* danh sách việc chính đang mở: đóng nó trước, quay lại màn Việc hôm nay */
            closeModal('modal-tasks'); playTapSound(640);
            if (flowStage() === 'job' && !workChosen()) setTimeout(() => { try { coOpen(); } catch (e) { kdErr(e); } }, 650);   /* nghỉ một nhịp sau khi bảng đóng rồi mới hiện bảng chọn việc */
        }
        function workUnlockCheck() {
            try {
                if (!window.KDDaily || !KDDaily.hasLevel() || workApproved() || weekendOff()) return;
                if (!KDDaily.allDone(dailyAuto)) return;
                workApprove();   // duyệt xong: từ nay không phải duyệt lại
                try { refreshOrbAndBadge(currentDirectives); } catch (e) { kdErr(e); }   // vừa mở việc việc chính: quả cầu báo đỏ ngay, không đợi lần vẽ sau
                /* chuyển cảnh êm: để người dùng thấy việc vừa xong (0,9 giây), bảng nhiệm vụ mờ dần (0,35 giây), nghỉ một nhịp rồi mới trượt tới thẻ việc chính và hiện bảng chọn việc */
                const mt = document.getElementById('modal-tasks');
                setTimeout(() => {
                    try { if (mt && mt.classList.contains('active')) { mt.style.transition = 'opacity .35s ease'; mt.style.opacity = '0'; } } catch (e) { kdErr(e); }
                    setTimeout(() => {
                        try { closeModal('modal-tasks'); if (mt) { mt.style.opacity = ''; mt.style.transition = ''; } } catch (e) { kdErr(e); }
                        setTimeout(() => {
                            try { const car = document.getElementById('wcar'); if (car) car.scrollTo({ left: (document.getElementById('card-part') && !document.getElementById('card-part').hidden) ? car.clientWidth : 0, behavior: 'smooth' }); } catch (e) { kdErr(e); }
                            setTimeout(() => { try { paintWorkCard(); if (!workChosen() && flowStage() !== 'job') coOpen(); } catch (e) { kdErr(e); } }, 650);
                        }, 300);
                    }, 380);
                }, 900);
            } catch (e) { kdErr(e); }
        }
        /* dòng vàng "Chinh phục N vảy rồng báu vật" dùng chung cho thẻ việc chính và thẻ Phòng ngủ; gid để gradient không trùng id */
        function vayGoldHTML(text, gid) { return '<svg viewBox="0 0 44 30" aria-hidden="true"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".55" stop-color="#ffc83a"/><stop offset="1" stop-color="#d9830c"/></linearGradient></defs><g stroke="#7a4a00" stroke-width="1.2" stroke-linejoin="round" fill="url(#' + gid + ')"><path d="M3 6Q13 1 23 6Q25 19 13 28Q1 19 3 6Z"/><path d="M19 6Q29 1 39 6Q41 19 29 28Q17 19 19 6Z"/></g><g fill="none" stroke="#7a4a00" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round"><path d="M8 10Q13 8 18 10M9 15Q13 13 17 15M34 10Q29 8 24 10M33 15Q29 13 25 15"/></g></svg><span>' + text + '</span>'; }
        /* mảnh vảy còn chưa sáng ở nơi nhận được: việc chính = Hư Không 8; việc nhà = Hư Không 5, 6, 7 (Thủy/Hỏa/Phong Luân 4 sao) (đọc cờ để khỏi chờ mở trang báo cáo) */
        function vayOwned(id) { try { return ((KD.data && KD.data.owned_items) || []).indexOf(id) >= 0; } catch (e) { return false; } }
        function vayLeftWork() { return vayOwned('vay_8') ? 0 : 1; }
        function vayLeftBed() { try { return ['thuy_luan', 'hoa_luan', 'phong_luan'].filter(k => localStorage.getItem('kd_chore4_' + k) !== '1').length; } catch (e) { return 3; } }
        function vayLine(n) { return 'Chinh phục ' + n + ' vảy rồng báu vật'; }
        function paintBedCard() {
            const c = document.getElementById('card-bed'); if (!c) return;
            document.getElementById('wc-art-bed').innerHTML = compBedArt();
            try { const bt = document.getElementById('bed-title'), rm = (window.KDChoreData && KDChoreData.chores(currentCompanionId()) || {}).room; if (bt && rm && window.KDNeon) KDNeon.sign(bt, rm, 'home', currentCompanionId()); } catch (e) { kdErr(e); }   /* tên phòng việc nhà của bạn đồng hành thành bảng neon */
            const left = adaptLeft(), st = bedState();
            const lock = document.getElementById('bed-lock'), d7 = document.getElementById('bed-d7'), pill = document.getElementById('bed-pill'), sub = document.getElementById('bed-sub'), tm = document.getElementById('bed-tm'), cta = document.getElementById('bed-cta');
            const adapt = left > 0;
            lock.hidden = !(adapt || st !== 'open'); d7.hidden = !adapt; tm.hidden = adapt;
            if (adapt) {
                /* khóa lúc mới chơi: không đếm ngày, chỉ nói điều kiện. Thanh 2 nấc: đạt Vô Ngã, rồi vào Radar. */
                const vn1 = vnEver(), rd1 = (() => { try { return localStorage.getItem('kd_radar_visited') === '1'; } catch (e) { return false; } })();
                pill.textContent = 'Mở khóa sau khi đạt Vô Ngã';
                sub.style.display = 'none';
                d7.innerHTML = '<i' + (vn1 ? ' class="on"' : '') + '></i><i' + (vn1 && rd1 ? ' class="on"' : '') + '></i>';
                cta.textContent = 'Chưa mở khóa';
            } else {
                const hm0 = shiftNow().home, f0 = window.KDShift ? KDShift.fmt : (x => x);
                const hAll = homeAllDay() && st === 'open', hPaid = !hAll && paidToday() && st === 'open' && shiftNow().m < hm0[0];
                /* nhãn theo trạng thái, không in khung giờ (khung giờ đổi theo ca): ở nhà cả ngày / đã nhận lương / hết ca chưa nhận lương (vẫn về được) / chưa nhận lương (khóa) / đã tắt đèn */
                const hEnd = shiftNow().m >= hm0[0], hTil = ' · đến ' + f0(hm0[1]);
                pill.textContent = 'Đang mở';
                sub.style.display = 'none';
                cta.textContent = 'Vào phòng ngủ';
                if (wakeNight() && st === 'open') pill.textContent = 'Đang thức';
            }
            { const bl = document.getElementById('bed-left'), cs = choreStat(), vb = vayLeftBed();
              if (bl) { if (vb > 0) { bl.innerHTML = vayGoldHTML(vayLine(vb), 'wlgb'); bl.classList.add('wl-gold'); } else { bl.textContent = cs.total > 0 ? 'Xong ' + (cs.total - cs.left) + '/' + cs.total + ' việc nhà' : 'Việc nhà hôm nay'; bl.classList.remove('wl-gold'); }
                const pc = cs.total > 0 ? Math.round((cs.total - cs.left) / cs.total * 100) : 0, rg = document.getElementById('bed-ring'), pt = document.getElementById('bed-pct');
                if (pt) pt.textContent = pc + '%'; if (rg) rg.style.setProperty('--p', pc + '%'); } }
            c.classList.toggle('closed', adapt || st !== 'open'); c.dataset.bedState = adapt ? 'adapt' : st;
            try {
                const bt = (document.getElementById('bed-title').textContent || '').trim() || 'Phòng ngủ', bl2 = (document.getElementById('bed-left').textContent || '').trim(), pl = (document.getElementById('bed-pill').textContent || '').trim();
                let pc2 = parseInt((document.getElementById('bed-pct').textContent || '0'), 10) || 0, n2, pu = adapt || st !== 'open';
                if (adapt) { n2 = document.querySelectorAll('#bed-d7 i.on').length; pc2 = Math.round(n2 / 2 * 100); } else n2 = Math.max(0, Math.min(3, Math.round(pc2 * 3 / 100 - 0.01)));
                pcPaintX('pb', { title: bt, pct: pc2, n: n2, purple: pu, tick: !pu, label: pu ? 'Chi tiết' : 'Vào ngay', bub: pu, go: () => document.getElementById('bed-cta').click(),
                    tip: adapt ? pl : (pu ? (pl + '. ' + bl2) : bl2), aria: 'Phòng ngủ: ' + pl + '. ' + bl2 });
                c.setAttribute('aria-label', 'Phòng ngủ: ' + pl + '. ' + bl2);
            } catch (e) { kdErr(e); }
        }
        function openWorkPicker(e) {
            if (e) e.stopPropagation();
            if (isUni()) { playTapSound(700); if (window.KDConfirm) KDConfirm.ask({ title: 'Tốt nghiệp trước đã', body: 'Tốt nghiệp thì mới đổi được việc chính.', icon: 'sparkle', tone: 'gold', ok: 'Tốt nghiệp', cancel: 'Chưa', onOk: () => setTimeout(gradOpen, 350) }); else gradOpen(); return; }
            if (weekendOff()) { playTapSound(700); try { KD.toast((window.KDShift && KDShift.recovery(shiftNow().D)) ? 'Hôm nay hồi sức, nghỉ ngơi nhé' : 'Hôm nay nghỉ, mai làm lại'); } catch (e0) {} return; }
            if (workGate()) { playTapSound(700); workNeedNotice(); return; }
            if (jobLockLeft() > 0) { playTapSound(700); jobLockShow(); return; }
            coOpen(); return;
            playTapSound(640);
            const cur = workId();
            document.getElementById('wp-grid').innerHTML = workList().map(w => '<button type="button" class="wp-op' + (w.id === cur && workChosen() ? ' sel' : '') + '" data-id="' + w.id + '"><span class="wp-img">' + workArt(w) + '</span><b>' + w.name + '</b></button>').join('');
            const wr = document.getElementById('wp-wrap'); wr.classList.add('on'); wr.setAttribute('aria-hidden', 'false'); try { KDGuide.tick(); } catch (e) { kdErr(e); }
        }
        function closeWorkPicker() { const wr = document.getElementById('wp-wrap'); if (wr) { wr.classList.remove('on'); wr.setAttribute('aria-hidden', 'true'); } if (window.__wpFlow) { window.__wpFlow = false; try { workPicked(); } catch (e) { kdErr(e); } } try { guideKick(); } catch (e) { kdErr(e); } }
        function workPicked() { }   /* bước 'work' không còn trong luồng người mới */
        document.addEventListener('click', e => {
            const b = e.target.closest && e.target.closest('.wp-op'); if (!b) return;
            playTapSound(760); pendSet(b.dataset.id);
            window.__wpFlow = false;
            const wr = document.getElementById('wp-wrap'); wr.classList.remove('on'); wr.setAttribute('aria-hidden', 'true');
            afterJobPick();
        });
        /* ===== LỊCH LÀM VIỆC TUẦN (KDShift): hỏi "tuần này có làm ca tối / đêm không", chọn ngày, đổi giờ ca =====
           Chỉ hỏi với việc có ca đó (trà sữa, livestream: ca tối; khu chế xuất, bảo vệ: ca đêm). Việc khác chỉ có nút đổi giờ ca ngày. */
        function shiftJob() { return pendJob() || workId(); }
        function shiftKindOfJob() { return window.KDShift ? KDShift.allow(shiftJob()) : ''; }
        function shiftCss() {
            if (document.getElementById('sh-css')) return;
            const st = document.createElement('style'); st.id = 'sh-css';
            st.textContent = '#sh-ov{position:fixed;inset:0;z-index:9600;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,3,20,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
                '#sh-ov .sh-card{width:100%;max-width:340px;max-height:92vh;overflow:auto;border-radius:24px;padding:22px 18px 18px;background:linear-gradient(180deg,#2b2160,#1a1340);border:1px solid rgba(186,148,255,.35);box-shadow:0 18px 50px rgba(0,0,0,.55);color:#fff}' +
                '#sh-ov h3{margin:0;font:800 20px/1.25 "Be Vietnam Pro",system-ui,sans-serif;text-align:center;text-wrap:balance}' +
                '#sh-ov .sh-sub{margin:8px 4px 14px;text-align:center;font:500 13.5px/1.5 "Be Vietnam Pro",system-ui,sans-serif;color:#d3c9f3;text-wrap:pretty}' +
                '#sh-ov .sh-days{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin:0 0 14px}' +
                '#sh-ov .sh-d{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07);color:#fff;border-radius:12px;padding:10px 0;font:700 13px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
                '#sh-ov .sh-d small{display:block;margin-top:4px;font:600 10px/1 "Be Vietnam Pro",system-ui,sans-serif;opacity:.7}' +
                '#sh-ov .sh-t{font:800 15px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#ffe08a;font-variant-numeric:tabular-nums}' +
                '#sh-ov .sh-warn{margin:8px 2px 0;color:#ffe08a;font-weight:700}' +
                '#sh-ov .sh-d.on{background:linear-gradient(135deg,#ffb300,#ffd54a);color:#2a1a00;border-color:#ffd54a}' +
                '#sh-ov .sh-d.rec{background:rgba(120,100,230,.28);border-color:rgba(185,166,255,.6)}' +
                '#sh-ov .sh-d:disabled{opacity:.5;cursor:default}#sh-ov .sh-d.on:disabled{opacity:1}' +
                '#sh-ov .sh-sec{margin:4px 2px 8px;font:800 12px/1 "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#cfc6ee}' +
                '#sh-ov .sh-row{display:flex;align-items:center;gap:8px;margin:0 0 8px}' +
                '#sh-ov .sh-row>span{flex:1;font:700 14px/1.2 "Be Vietnam Pro",system-ui,sans-serif}' +
                '#sh-ov .sh-row i{font-style:normal;color:#cfc6ee;font-size:13px}' +
                '#sh-ov select{appearance:none;-webkit-appearance:none;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.1);color:#fff;border-radius:10px;padding:9px 8px;font:700 14px/1 "Be Vietnam Pro",system-ui,sans-serif;text-align:center}' +
                '#sh-ov select option{color:#1a1340}' +
                '#sh-ov .sh-btns{display:flex;flex-direction:column;gap:8px;margin-top:14px}' +
                '#sh-ov .sh-go{border:0;border-radius:99px;padding:14px;background:linear-gradient(90deg,#ff9800,#ffd000);color:#2a1a00;font:800 15px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
                '#sh-ov .sh-no{border:1px solid rgba(255,255,255,.3);border-radius:99px;padding:13px;background:transparent;color:#fff;font:700 14px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
                '#sh-ov .sh-err{min-height:16px;margin:6px 0 0;text-align:center;color:#ffb4b4;font:600 12.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif}' +
                '.wc-swap .wc-swn{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;margin:-3px -5px -3px 1px;padding:0 5px;border-radius:99px;background:linear-gradient(90deg,#ff9800,#ffd000);color:#2a1a00;font:800 11px/1 "Be Vietnam Pro",system-ui,sans-serif;font-variant-numeric:tabular-nums}.wc-swap .wc-swn[hidden]{display:none}.wc-swap.lk{opacity:.85}' +
                '.wc-sched{position:absolute;top:8px;right:118px;z-index:3;border:1px solid rgba(255,255,255,.65);background:rgba(20,13,51,.62);color:#fff;font:700 11px/1 "Be Vietnam Pro",system-ui,sans-serif;border-radius:99px;padding:7px 11px;cursor:pointer}' +
                '#sh-ov .sh-w,#sh-ov .sh-w *{box-sizing:border-box}' +
                '#sh-ov .sh-w{position:relative;width:100%;max-width:340px;margin-top:44px}' +
                '#sh-ov .sh-ic{position:absolute;left:50%;top:-48px;width:92px;height:92px;margin-left:-46px;z-index:2;filter:drop-shadow(0 8px 14px rgba(0,0,0,.45));animation:shIc 3.2s ease-in-out infinite}' +
                '@keyframes shIc{50%{transform:translateY(-3px)}}@media (prefers-reduced-motion:reduce){#sh-ov .sh-ic{animation:none}}' +
                '#sh-ov .sh-card{max-height:calc(92vh - 44px);padding:58px 16px 16px;border:1.5px solid transparent;background:linear-gradient(180deg,rgba(26,22,52,.96),rgba(18,15,40,.98)) padding-box,linear-gradient(135deg,#8b6cff,#5fd0ff) border-box;box-shadow:0 18px 50px rgba(0,0,0,.55)}' +
                '#sh-ov h3{font:800 26px/1.2 "Be Vietnam Pro",system-ui,sans-serif;text-shadow:0 0 18px rgba(170,140,255,.55)}' +
                '#sh-ov .sh-sub{margin:6px 4px 12px;color:#b9b6cf;font-size:14px}' +
                '#sh-ov .sh-pill{display:flex;width:max-content;max-width:100%;align-items:center;gap:8px;margin:0 auto 14px;padding:8px 14px;border-radius:99px;border:1px solid rgba(139,108,255,.55);background:rgba(60,54,120,.45);color:#ffd36a;font:700 14px/1 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap}' +
                '#sh-ov .sh-pill svg{width:18px;height:18px;flex:none}' +
                '#sh-ov .sh-sec{margin:6px 4px 8px;color:#a9a6bf;font-size:12.5px}' +
                '#sh-ov .sh-rowc{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px;padding:10px 10px 10px 14px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05)}' +
                '#sh-ov .sh-rowc>span{display:flex;align-items:center;gap:8px;font:700 15px/1.2 "Be Vietnam Pro",system-ui,sans-serif}' +
                '#sh-ov .sh-rowc>span svg{width:22px;height:22px;flex:none}' +
                '#sh-ov .sh-rowc .sh-t{padding:9px 12px;border-radius:12px;border:1px solid rgba(255,200,70,.7);background:rgba(255,190,50,.14);color:#ffd36a;font-size:15px;white-space:nowrap}' +
                '#sh-ov .sh-note{margin:12px 0 0;padding:12px 14px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.03)}' +
                '#sh-ov .sh-note .sh-sec{margin:0 0 8px}' +
                '#sh-ov .sh-note p{display:flex;align-items:flex-start;gap:10px;margin:0 0 8px;font:500 14px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#d9d6ea;text-wrap:balance}' +
                '#sh-ov .sh-note p:last-child{margin:0}' +
                '#sh-ov .sh-note p>b{flex:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;margin-top:1px;border-radius:50%;background:#ffd36a;color:#2a1a00;font:800 13px/1 "Be Vietnam Pro",system-ui,sans-serif}' +
                '#sh-ov .sh-note em{font-style:normal;color:#ff9a5c;font-weight:700}' +
                '#sh-ov .sh-go{margin-top:2px;padding:16px;font-size:17px;box-shadow:0 5px 0 #c96a14,0 10px 18px rgba(255,150,0,.28)}';
            document.head.appendChild(st);
        }
        function shiftOpen(ev) {
            try { if (ev && ev.stopPropagation) ev.stopPropagation(); } catch (e) { kdErr(e); }
            if (!window.KDShift || !(workChosen() || pendJob()) || document.getElementById('sh-ov')) return;
            shiftCss(); playTapSound(700);
            const kind = shiftKindOfJob(), NM = { eve: 'ca tối', night: 'ca đêm' }, F = KDShift.fmt, cfg = KDShift.cfg();
            const locked = !shiftFirst && KDShift.asked();                       /* lịch đã chốt: chỉ xem, hết 7 ngày mới chọn lại */
            const days = KDShift.weekDays(), t0 = new Date(); t0.setHours(0, 0, 0, 0);
            const LB = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], w = workById(shiftJob()) || {}, nm = w.name || 'công việc này';
            const offs = (w.off || []).map(d => LB[d]).join(', ');
            const rng = k => F(cfg[k][0]) + ' đến ' + F(cfg[k][1]);
            const SUN = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="#ffb02e"/><g stroke="#ffb02e" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g></svg>';
            const MOON = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="#b9a7ff"/></svg>';
            const CAL = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="#ffd36a"/><path d="M3 10h18" stroke="#2a1a00" stroke-opacity=".35" stroke-width="2"/><path d="M8 3v4M16 3v4" stroke="#ffd36a" stroke-width="2.4" stroke-linecap="round"/></svg>';
            const WATCH = '<svg viewBox="0 0 96 96" aria-hidden="true"><defs><radialGradient id="shg" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#ffe98a"/><stop offset="1" stop-color="#f6b422"/></radialGradient></defs><rect x="40" y="3" width="16" height="9" rx="3" fill="#35d4d8"/><rect x="45" y="10" width="6" height="8" fill="#26a9ae"/><g transform="rotate(42 48 52)"><rect x="43" y="3" width="10" height="9" rx="3" fill="#35d4d8"/></g><circle cx="48" cy="54" r="36" fill="#e9a21c"/><circle cx="48" cy="51" r="35" fill="url(#shg)"/><circle cx="48" cy="51" r="28" fill="#fff4c4"/><g stroke="#2cc9cf" stroke-width="3.2" stroke-linecap="round"><path d="M48 28v5M48 69v5M25 51h5M66 51h5M32 35l3 3M64 35l-3 3M32 67l3-3M64 67l-3-3"/></g><path d="M48 51V36M48 51l10 9" stroke="#2a3b7a" stroke-width="4.4" stroke-linecap="round"/><circle cx="48" cy="51" r="3.6" fill="#2a3b7a"/></svg>';
            const stu = (function () { try { const j = pendJob() || localStorage.getItem('kdrive_workplace'); return j === 'school' || j === 'uni'; } catch (e) { return false; } })();
            const row = (k, label, ic) => '<div class="sh-rowc"><span>' + label + ic + '</span><b class="sh-t">' + rng(k) + '</b></div>';
            const left = locked ? KDShift.daysLeft() : 0;
            const ov = document.createElement('div'); ov.id = 'sh-ov';
            ov.innerHTML = '<div class="sh-w"><div class="sh-ic">' + WATCH + '</div><div class="sh-card" role="dialog" aria-modal="true" aria-label="Việc chính">' +
                '<h3>Việc chính</h3>' +
                '<p class="sh-sub">' + (locked ? 'Chọn lại sau ' + left + ' ngày' : nm) + '</p>' +
                (((!stu && (trialOn() || (!workChosen() && !localStorage.getItem('kd_trial_start') && !localStorage.getItem('kd_job_since') && !localStorage.getItem('kd_trial_done'))))) ? '<div class="sh-note"><p><b>!</b><span>Thử việc 3 ngày, đổi lúc nào cũng được.</span></p><p><b>!</b><span>Thử việc nhận 50% lương.</span></p></div>' : '') +
                '<div class="sh-err" id="sh-err" role="alert"></div>' +
                '<div class="sh-btns">' + (locked ? '<button type="button" class="sh-no">Đóng</button>' : '<button type="button" class="sh-go">Đã hiểu</button>') + '</div></div></div>';
            document.body.appendChild(ov);
            /* đang trong giờ ca tối mà hôm nay chưa xếp ca tối (hay gặp: chọn việc lúc 17:00 thì ca sáng đã hết): chọn sẵn hôm nay là ca tối, để người chơi làm được ngay. Ngày nghỉ của nghề thì không chọn. */
            if (kind === 'eve' && !locked) { try {
                const nm0 = new Date().getHours() * 60 + new Date().getMinutes(), ce = cfg[kind], b0 = ov.querySelector('.sh-d');
                if (b0 && nm0 >= ce[0] && nm0 < ce[1] && (w.off || []).indexOf(new Date(+b0.dataset.t).getDay()) < 0 && +b0.dataset.t === t0.getTime()) b0.classList.add('on');
            } catch (e) { kdErr(e); } }
            /* sau một ngày ca đêm, ngày kế tiếp (nếu không làm ca đêm tiếp) là ngày hồi sức: không đi làm, vẫn tính Vô Ngã */
            const markRec = () => { return; if (kind !== 'night') return; const bs = [...ov.querySelectorAll('.sh-d')]; bs.forEach((b, i) => { const rec = i > 0 && bs[i - 1].classList.contains('on') && !b.classList.contains('on'); b.classList.toggle('rec', rec); const sm = b.querySelector('small'); if (sm) { sm.dataset.d = sm.dataset.d || sm.textContent; sm.textContent = rec ? 'nghỉ' : sm.dataset.d; } }); };
            markRec();
            const close = () => { ov.remove(); const f = shiftFirst; shiftFirst = null; if (f) setTimeout(f, 1200); };
            const apply = () => {
                try { paintWorkCard(); } catch (e) { kdErr(e); } try { paintBedCard(); } catch (e) { kdErr(e); } try { nightRefreshAll(); } catch (e) { kdErr(e); } try { guideKick(); } catch (e) { kdErr(e); }
            };
            const commit = () => {
                const firstEver = !localStorage.getItem('kdrive_workplace');
                const pj = pendJob();
                if (pj) { try { const prev = localStorage.getItem('kdrive_workplace'); if (pj === 'uni' && prev && PART_JOBS.indexOf(prev) >= 0) { localStorage.setItem('kdrive_parttime', prev); localStorage.removeItem('kd_part_since'); } localStorage.setItem('kdrive_workplace', pj); } catch (e) { kdErr(e); } pendSet(''); }
                if (kind) ov.querySelectorAll('.sh-d').forEach(b => { if (!b.disabled) KDShift.setDay(new Date(+b.dataset.t), b.classList.contains('on') ? kind : 'day'); });
                let trial = false;
                if (['school', 'uni'].indexOf(workId()) >= 0) { try { localStorage.removeItem('kd_job_since'); } catch (e) { kdErr(e); } try { KDShift.markAsked(); } catch (e2) {} }
                else {
                    if (trialOn()) trial = true;
                    else if (firstEver && !trialStartDay() && !localStorage.getItem('kd_trial_done') && !localStorage.getItem('kd_job_since')) { trialBegin(); trial = true; }
                    if (!trial) { try { localStorage.setItem('kd_trial_done', '1'); } catch (e) { kdErr(e); } jobLockStamp(); try { KDShift.markAsked(); } catch (e2) {} }   /* hết thử việc (hoặc người chơi cũ): chọn xong là khóa 7 ngày như trước */
                }
                const _ob = !!shiftFirst;   /* đang trong luồng người mới thì bảng việc thêm do phần chiếu phim lo */
                playTapSound(840); close(); apply();
                if (!_ob) setTimeout(() => { try { if (partOptions().length && !partId()) partPick(null, true); } catch (e) { kdErr(e); } }, 900);   /* đổi/nhận việc chính xong: hỏi nhận việc thêm */
                try { refreshHubTexts && refreshHubTexts(); } catch (e3) {}
                try { const wj = workById(workId()); KD.toast((trial ? 'Thử việc 3 ngày: ' : 'Đã nhận việc: ') + (wj ? wj.name : '')); } catch (e2) {}
                try { guideKick(); } catch (e4) {}
            };
            /* Chọn lại: bỏ bảng giờ, quay về chọn công ty. Chưa chốt nên chưa khóa gì. */
            const reselect = () => { pendSet(''); shiftFirst = null; ov.remove(); playTapSound(700); try { paintWorkCard(); } catch (e) { kdErr(e); } setTimeout(() => { try { coOpen(); } catch (e) { kdErr(e); } }, 250); };
            ov.addEventListener('click', e => {
                const d = e.target.closest('.sh-d'); if (d && !d.disabled) { playTapSound(760); d.classList.toggle('on'); markRec(); return; }
                if (e.target === ov && locked) { popNudge(ov); return; }
                if (e.target.closest('.sh-no')) { playTapSound(700); close(); return; }
                if (e.target.closest('.sh-go')) {
                    playTapSound(760);
                    if (['school', 'uni'].indexOf(pendJob() || workId()) >= 0) commit();   /* học sinh: đi học đến khi đủ tuổi việc chính, không khóa 7 ngày, không hỏi nhận việc */
                    else if (window.KDConfirm && !(trialOn() || (!localStorage.getItem('kdrive_workplace') && !trialStartDay() && !localStorage.getItem('kd_trial_done') && !localStorage.getItem('kd_job_since')))) {
                        /* thử việc 3 ngày: bảng này đã nói rõ, bấm Đã hiểu là vào thử luôn, không hỏi lại. Các lần khác (hết thử việc, người chơi cũ) giữ hộp khóa 7 ngày. Hết 3 ngày thử mới hỏi nhận chính thức (trialEndTick). */
                        const willTrial = trialOn() || (!localStorage.getItem('kdrive_workplace') && !trialStartDay() && !localStorage.getItem('kd_trial_done') && !localStorage.getItem('kd_job_since'));
                        KDConfirm.ask(willTrial
                            ? { title: 'Thử việc 3 ngày?', body: 'Nhận 50% lương trong 3 ngày thử.', icon: 'briefcase', art: 'briefcase', tone: 'gold', ok: 'Đồng ý thử', cancel: 'Chọn lại', onOk: commit, onCancel: reselect }
                            : { title: 'Bạn đồng ý nhận việc?', body: 'Nhận việc thì 7 ngày không đổi được.', icon: 'briefcase', art: 'briefcase', tone: 'gold', ok: 'Đồng ý', cancel: 'Chọn lại', onOk: commit, onCancel: reselect });
                    }
                    else commit();
                }
            });
        }
        /* Khóa đổi việc 7 ngày: bấm nút đổi thì hiện đồng hồ đếm ngược. Người chơi cũ (chưa có mốc) không bị khóa. */
        function jobLockLeft() { return 0; }   /* không khóa đổi nghề */
        /* THỬ VIỆC 3 NGÀY: lần đầu chọn việc chính thì thử 3 ngày, đổi việc và lịch thoải mái, làm lúc nào cũng được, chưa khóa gì.
           Hết 3 ngày mới hỏi "nhận chính thức hay đổi"; nhận (hoặc đổi xong) thì mới khóa việc và lịch 7 ngày. */
        function trialStartDay() { try { return localStorage.getItem('kd_trial_start') || ''; } catch (e) { return ''; } }
        function trialDaysGone() { try { const s = trialStartDay(); if (!s) return 0; const a = s.split('-'), d0 = new Date(+a[0], +a[1] - 1, +a[2]), t = (window.kdDayDate ? kdDayDate() : new Date()); return Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - d0) / 864e5); } catch (e) { return 0; } }
        function trialOn() { try { return !!trialStartDay() && !localStorage.getItem('kd_trial_done') && trialDaysGone() < 3; } catch (e) { return false; } }
        function trialEnded() { try { return !!trialStartDay() && !localStorage.getItem('kd_trial_done') && trialDaysGone() >= 3; } catch (e) { return false; } }
        function trialBegin() { try { const d = new Date(); localStorage.setItem('kd_trial_start', d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()); } catch (e) { kdErr(e); } }
        function trialOfficial() { try { localStorage.setItem('kd_trial_done', '1'); } catch (e) { kdErr(e); } jobLockStamp(); try { KDShift.markAsked(); } catch (e) { kdErr(e); } }
        function trialEndTick() {
            try {
                if (!trialEnded() || !window.KDConfirm || !workChosen() || ['school', 'uni'].indexOf(workId()) >= 0) return;
                const h = document.getElementById('view-hub'); if (!h || !h.classList.contains('active') || flowOn() || quietNow() || (window.KDClock && KDClock.asleep())) return;
                if (shiftFirst || document.querySelector('#kdrf, #sh-ov, #fd, #co-ov:not([hidden]), .pastel-modal.active, .kdcf-ov.on, .kdp-ov.on, .kdc-ov.on, .kdr.on, .gp-ov.on, #wp-wrap.on')) return;
                const td = dayStr(); if (localStorage.getItem('kd_trial_asked') === td) return; localStorage.setItem('kd_trial_asked', td);
                const wj = workById(workId()), nm = wj ? wj.name : 'công việc này';
                KDConfirm.ask({ title: 'Hết 3 ngày thử việc', body: jw('Nhận ' + nm + ' chính thức, lương 100%?'), icon: 'briefcase', art: 'briefcase', tone: 'gold', ok: 'Nhận chính thức', cancel: 'Đổi việc',
                    onOk: () => { trialOfficial(); try { paintWorkCard(); } catch (e) { kdErr(e); } try { refreshHubTexts && refreshHubTexts(); } catch (e) { kdErr(e); } try { KD.toast('Đã nhận việc chính thức: ' + nm); } catch (e) { kdErr(e); } },
                    onCancel: () => { setTimeout(() => { try { openWorkPicker(); } catch (e) { kdErr(e); } }, 300); } });
            } catch (e) { kdErr(e); }
        }
        setInterval(trialEndTick, 15000); setTimeout(trialEndTick, 6000);
        /* Đủ 7 ngày số liệu: báo một lần rằng AI bắt đầu phân tích và cảnh báo (không đổi mục tiêu; không báo ban đêm, không chen lúc đang có hộp khác) */
        function aiReadyTick() {
            try {
                if (localStorage.getItem('kd_ai_ready_seen')) return;
                if (!KDriveCore.inLearning || KDriveCore.inLearning()) return;
                if (typeof quietNow === 'function' && quietNow()) return;
                if (!window.KDConfirm || KDConfirm.isOpen()) return;
                if (document.querySelector('.kdg-hand,.kdd-ov,.kdp-rv')) return;
                localStorage.setItem('kd_ai_ready_seen', '1');
                KDConfirm.info({ title: 'AI đã hiểu bạn hơn', sub: 'Đủ 7 ngày. AI bắt đầu phân tích và cảnh báo.', body: 'AI phân tích thói quen và nhắc bạn khi cần, chạy ngay trên máy của bạn. Tắt trong Cài đặt nếu không muốn.', art: 'spark' });
            } catch (e) { kdErr(e); }
        }
        setInterval(aiReadyTick, 20000); setTimeout(aiReadyTick, 9000);
        function jobLockStamp() { try { const d = new Date(); localStorage.setItem('kd_job_since', d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()); } catch (e) { kdErr(e); } }
        function jobLockShow() {
            if (document.getElementById('jl-ov')) return; shiftCss();
            if (!document.getElementById('jl-css')) { const st = document.createElement('style'); st.id = 'jl-css'; st.textContent = '#jl-ov{position:fixed;inset:0;z-index:9650;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,3,20,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:"Be Vietnam Pro",system-ui,sans-serif}#jl-ov .jl-c{width:100%;max-width:340px;border-radius:24px;padding:24px 18px 18px;text-align:center;color:#fff;background:linear-gradient(180deg,#2b2160,#1a1340);border:1px solid rgba(186,148,255,.35);box-shadow:0 18px 50px rgba(0,0,0,.55)}#jl-ov h3{margin:0 0 6px;font:800 19px/1.25 "Be Vietnam Pro",system-ui,sans-serif;text-wrap:balance}#jl-ov p{margin:0 0 12px;font:500 13.5px/1.5 "Be Vietnam Pro",system-ui,sans-serif;color:#d3c9f3;text-wrap:pretty}#jl-ov .jl-t{margin:6px 0 16px;font:800 30px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#ffd54a;font-variant-numeric:tabular-nums}#jl-ov .jl-t small{display:block;margin-top:6px;font:600 12px/1 "Be Vietnam Pro",system-ui,sans-serif;color:#cfc6ee}#jl-ov button{border:0;border-radius:99px;padding:14px;width:100%;background:linear-gradient(90deg,#ff9800,#ffd000);color:#2a1a00;font:800 15px/1 "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}.wc-swap.lk{opacity:.55}'; document.head.appendChild(st); }
            const ov = document.createElement('div'); ov.id = 'jl-ov';
            ov.innerHTML = '<div class="jl-c" role="dialog" aria-modal="true" aria-label="Chưa thể đổi công việc"><h3>Chưa thể đổi công việc</h3><p>Đổi được sau 7 ngày.</p><div class="jl-t" id="jl-t"></div><button type="button">Đã hiểu</button></div>';
            document.body.appendChild(ov);
            const tick = () => { const ms = jobLockLeft(), el = document.getElementById('jl-t'); if (!el) return; if (ms <= 0) { ov.remove(); clearInterval(iv); try { paintWorkCard(); } catch (e) { kdErr(e); } return; } const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60, z = n => ('0' + n).slice(-2); el.innerHTML = (d ? d + ' ngày ' : '') + z(h) + ':' + z(m) + ':' + z(ss) + '<small>còn lại để được đổi công việc</small>'; };
            const iv = setInterval(tick, 1000); tick();
            const x = () => { clearInterval(iv); ov.remove(); };
            ov.addEventListener('click', e => { if (e.target.tagName === 'BUTTON') x(); else if (e.target === ov) popNudge(ov); });
        }
        /* hỏi lịch tuần: sau khi chọn việc có ca tối/đêm, và một lần mỗi tuần mới. Không hỏi lúc đang ngủ, đang trong luồng hướng dẫn hay khi có bảng khác mở. */
        /* Lần đầu chọn nơi làm việc: giải thích một ngày Vô Ngã gồm 3 việc, Radar mở sau ngày Vô Ngã đầu tiên, 3 ngày Vô Ngã gặp Baby Boo. Xong mới hỏi lịch ca. */
        function afterJobPick() {
            /* lần đầu chọn nơi làm việc: CHỌN GIỜ LÀM trước (kèm giải thích), xong mới chiếu phim Radar. Các lần sau chỉ hỏi lịch ca nếu cần. */
            const first = !localStorage.getItem('kd_cycle_note');
            if (!first) { shiftAfterPick(); flowFinish(); return; }
            /* phim Radar chưa chiếu xong thì app tự chiếu lại ở lần mở sau (thoát giữa chừng không làm mất nút Radar) */
            window.__afterJobStarted = true; try { localStorage.setItem('kd_film_pending', '1'); } catch (e) { kdErr(e); }
            const cyc = () => { try { localStorage.setItem('kd_cycle_note', '1'); localStorage.removeItem('kd_film_pending'); localStorage.removeItem('kd_film_tries'); } catch (e) { kdErr(e); } try { paintMagic(); } catch (e) { kdErr(e); } flowFinish(); setTimeout(() => { try { paintMagic(); } catch (e) { kdErr(e); } }, 400); };
            const radar = () => {
                try { if (window.KDRadarFilm) { KDRadarFilm.play(cyc); return; } } catch (e) { kdErr(e); }
                try { if (window.KDDayScene) { KDDayScene.play(cyc); return; } } catch (e) { kdErr(e); }
                cyc();
            };
            /* điểm dừng nghỉ: chúc mừng cài đặt xong, bấm Tiếp tục mới xem phim Radar */
            /* hộp thứ hai: đĩa bay giới thiệu "làm nhiệm vụ nhanh"; nút đổi thành "Khám phá vũ trụ", bấm xong mới sang phim Radar ("Bạn không đơn độc") */
            const quick = () => {
                if (!window.KDConfirm) { cyc(); return; }
                setTimeout(() => { KDConfirm.ask({ title: 'Làm nhiệm vụ nhanh', body: 'Chạm để tới.', art: 'ufo', hideNo: true, ok: 'Bắt đầu làm nhiệm vụ', onOk: cyc, onCancel: cyc }); }, 300);
            };
            const congrats = () => {
                if (!window.KDConfirm) { cyc(); return; }
                KDConfirm.ask({ title: 'Khởi tạo thành công!', body: 'Bạn đồng hành đã sẵn sàng.', art: 'core', hideNo: true, ok: 'Vào K-DRIVE ngay', onOk: quick, onCancel: cyc });
            };
            /* nhận việc chính xong thì hỏi nhận việc thêm (được bỏ qua): sinh viên, người làm việc Cộng đồng và mọi nghề trừ học sinh; rồi mới tới điểm dừng */
            const film = () => { try { if (partOptions().length && !partId()) { partPick(congrats, true); return; } } catch (e) { kdErr(e); } congrats(); };
            if (window.KDShift && (workChosen() || pendJob())) { shiftFirst = film; setTimeout(() => { try { shiftOpen(); } catch (e) { shiftFirst = null; film(); } }, 500); }
            else setTimeout(film, 1200);
        }
        /* thoát app giữa chừng lúc đang xem phim Radar (hoặc trước khi tới phim): lần mở sau chiếu lại, tối đa 2 lần, sau đó hiện nút Radar luôn */
        function filmResumeTick() {
            try {
                const L = localStorage;
                if (window.__afterJobStarted || window.__filmResumeBusy || document.hidden || (window.KDClock && KDClock.asleep && KDClock.asleep())) return;
                if (L.getItem('kd_cycle_note') || !workChosen()) return;   /* đã chọn việc mà chưa chiếu hết phim lần nào */
                const h = document.getElementById('view-hub'); if (!h || !h.classList.contains('active') || flowOn()) return;
                if (document.querySelector('#kdrf, #sh-ov, #fd, #co-ov:not([hidden]), .pastel-modal.active, .kdcf-ov.on, .kdp-ov.on, .kdc-ov.on, .kdr.on, .gp-ov.on, #kd-mushin')) return;
                window.__filmResumeBusy = true;
                const n = (parseInt(L.getItem('kd_film_tries') || '0', 10) || 0) + 1; L.setItem('kd_film_tries', String(n));
                const done = () => { try { L.setItem('kd_cycle_note', '1'); L.removeItem('kd_film_pending'); L.removeItem('kd_film_tries'); } catch (e) { kdErr(e); } window.__filmResumeBusy = false; try { paintMagic(); } catch (e) { kdErr(e); } try { flowFinish(); } catch (e) { kdErr(e); } setTimeout(() => { try { paintMagic(); } catch (e) { kdErr(e); } }, 400); };
                /* phim Radar không tự chiếu nữa: nút Radar chỉ hiện khi người chơi đạt Vô Ngã lần đầu */
                done();
            } catch (e) { window.__filmResumeBusy = false; }
        }
        setInterval(filmResumeTick, 3000);
        /* nút Radar vừa hiện sau phim: lời nhắn của bạn đồng hành chờ 5 giây mới hiện, để không che nút Radar */
        window.addEventListener('kd:radarchip', () => { try { compDelayKick(5000); } catch (e) { kdErr(e); } });
        /* ===== NÚT "VIỆC TIẾP THEO": đọc dữ liệu trong máy, xếp việc cần làm theo độ gấp, chạm là hiện việc đầu hàng, chạm việc là đi thẳng tới đúng chỗ ===== */
        const MG_NOEV = { stopPropagation() {}, preventDefault() {} };
        function mgToday() { try { return dayStr(window.kdDayDate ? kdDayDate() : new Date()); } catch (e) { return new Date().toDateString(); } }
        function mgSkipGet() { try { const o = JSON.parse(localStorage.getItem('kd_magic_skip') || 'null'); if (o && o.d === mgToday() && Array.isArray(o.ids)) return o; } catch (e) { kdErr(e); } return { d: mgToday(), ids: [] }; }
        function mgSkip(id) { const o = mgSkipGet(); o.ids = o.ids.filter(x => x !== id); o.ids.push(id); try { localStorage.setItem('kd_magic_skip', JSON.stringify(o)); } catch (e) { kdErr(e); } }
        /* Danh sách việc hôm nay, mỗi việc có điểm gấp (nhỏ = làm trước). Việc nào chưa tới giờ, đang khóa, nghỉ hoặc đã xong thì không có mặt. */
        function mgTasks() {
            const T = [], now = new Date(), h = now.getHours();
            const add = (id, t, s, score, go) => T.push({ id, t, s, score, go });
            try {
                if (flowOn()) {
                    const st = flowStage(), nm = (KD_MASCOTS[getCompanion()] || {}).name || 'bạn đồng hành';
                    const L = { comp: ['Trò chuyện với ' + nm, 'Bước đầu tiên để làm quen'], input: ['Ghi chỉ số hôm nay', 'Vài ô cảm nhận và cân nặng'], goals: ['Xem mục tiêu của bạn', 'Mục tiêu sức khỏe đang đợi bạn'], ins: ['Ghé AI hiểu bạn', 'Để AI hiểu nhịp sống của bạn'], end: ['Còn một việc nhỏ nữa', 'Xong là bạn bắt đầu chơi'], job: ['Chọn nơi làm việc', 'Chọn việc bạn sẽ làm mỗi ngày'], level: ['Chọn mức chơi', 'Dễ, Vừa hoặc Khó'], dot: ['Chạm chấm đỏ', 'Có việc đang đợi bạn'] }[st] || ['Bước tiếp theo', 'Làm theo hướng dẫn'];
                    add('flow', L[0], L[1], 0, () => flowGo());
                    return T;
                }
            } catch (e) { kdErr(e); }
            if (sleepNow()) return T;
            /* 1. check-in còn thiếu: buổi sáng gấp nhất */
            try {
                const miss = ciPlan().items.filter(i => i.required && i.open && !i.done);
                if (miss.length) add('checkin', miss.length === 1 ? 'Ghi ' + miss[0].label.toLowerCase() : 'Check-in hôm nay', miss.length === 1 ? 'Chỉ mất vài giây' : 'Còn ' + miss.length + ' mục: ' + miss.map(i => i.label.toLowerCase()).join(', '), h < 12 ? 10 : 22, () => onOrbTap());
                { const IM = { sleep: 'checkin_sleep', walk: 'steps', ex: 'daily_move', weight: 'checkin_weight' }, mk = miss.map(i => i.key).sort().join(), ks = [...new Set(miss.map(i => IM[i.key] || ''))]; if (mk === 'ex,walk') T[T.length - 1].img = 'steps'; else if (ks.length === 1 && ks[0]) T[T.length - 1].img = ks[0]; }   /* ảnh riêng theo mục còn thiếu: ngủ, đi bộ = dấu chân (bước chân), tập thể dục = hít đất; thiếu cả đi bộ + tập thể dục thì dùng dấu chân; cân nặng = đứng trên cân; lẫn nhiều loại thì giữ ảnh chung */
            } catch (e) { kdErr(e); }
            /* 1b. các việc quả cầu đang báo (cùng nguồn với chấm đỏ): nhập số bước khi điện thoại không đếm, gợi ý cơ thể */
            try {
                const dl = (typeof currentDirectives !== 'undefined' && currentDirectives) || [], lv = dl.filter(x => !x.soft && !(x.kind === 'checkin' && x.open === false));
                if (lv.some(x => x.kind === 'checkin' && x.key === 'steps')) add('steps', 'Nhập số bước hôm nay', 'Chưa đếm được bước, nhập tay', 33, () => openManualInputModal('steps'));
                const bd = lv.filter(x => x.kind !== 'checkin');
                if (false && bd.length) add('body', bd.length === 1 ? bd[0].title : 'Gợi ý cho cơ thể hôm nay', bd.length === 1 ? (bd[0].detail || 'Xem chi tiết') : bd.length + ' gợi ý đang chờ bạn xem', 36, () => openTasksPopup(MG_NOEV));
            } catch (e) { kdErr(e); }
            /* 2. việc thể lực hằng ngày: gấp hơn nếu việc chính đang chờ chúng (workGate) */
            let gate = false; try { gate = !!workGate(); } catch (e) { kdErr(e); }
            try {
                if (window.KDDaily && KDDaily.hasLevel()) {
                    const base = { move: 28, water: 31, breath: 9 };   /* người mới: thở sâu và ghi giấc ngủ lên đầu, việc chính xuống cuối */
                    KDDaily.list(dailyAuto).filter(k => k.st === 'todo' && k.id !== 'log').forEach(k => add('daily:' + k.id, k.t, k.d, gate ? 12 + (base[k.id] || 30) / 100 : (base[k.id] || 32), () => openTasksPopup(MG_NOEV)));
                }
            } catch (e) { kdErr(e); }
            /* 3. việc chính: càng gần hết ca càng gấp */
            try {
                if (!workChosen()) add('work:pick', 'Chọn nơi làm việc', 'Việc chính mỗi ngày của bạn', 48, () => openWorkPicker(MG_NOEV));
                else if (!weekendOff() && workState() === 'open') {
                    const d = luanDone(); if (!d.every(Boolean)) {
                        const k = d.indexOf(false) + 1, sc = shiftNow(), left = sc.work[1] - sc.m, urgent = left > 0 && left < 120;
                        let sub = 'Chốt ngày 24:00'; try { sub = 'Còn ' + (3 - d.filter(Boolean).length) + ' bài hôm nay'; } catch (e) { kdErr(e); }
                        add('work', 'Việc chính: bài ' + k + '/3', 'Test độ nhạy trí não: Trí nhớ, Phản xạ, Tập trung. ' + sub, 50,   /* việc chính mở tự do, không có giờ hết ca: luôn xếp sau các việc thể lực */ () => goToModule('Test nhanh/test_thuy_luan.html'));
                    }
                }
            } catch (e) { kdErr(e); }
            /* 4. việc thêm (sinh viên, người làm việc chính Cộng đồng, và mọi nghề còn lại trừ học sinh) */
            try {
                const ps = partState();
                if (ps === 'open') add('part', 'Việc thêm', 'Việc thêm đang mở', 24, () => partGo());
                else if (ps === 'none') add('part:pick', 'Đăng ký việc thêm', partOptions().length === 1 ? 'Việc cộng đồng, làm sau khi nhận lương' : 'Làm thêm buổi tối nếu bạn muốn', 38, () => partGo());
            } catch (e) { kdErr(e); }
            /* 5. việc nhà buổi tối */
            try {
                if (adaptLeft() === 0 && bedState() === 'open') {
                    const lg = (window.KD && KD.dayLog) ? KD.dayLog() : {}, n = Object.keys(lg).filter(k => k.indexOf('chore:') === 0).length;
                    if (n < 6) add('chore', 'Tập luyện thêm', 'Mini game trí não, đã làm ' + n + '/6', h >= 19 ? 26 : 40, () => goToModule('tap_luyen.html'));
                }
            } catch (e) { kdErr(e); }
            const sk = mgSkipGet().ids;
            T.sort((a, b) => { const ia = sk.indexOf(a.id), ib = sk.indexOf(b.id); return (ia >= 0 ? 1000 + ia : a.score) - (ib >= 0 ? 1000 + ib : b.score); });
            return T;
        }
        function mgCss() {
            if (document.getElementById('mg-css')) return; const s = document.createElement('style'); s.id = 'mg-css';
            s.textContent = '#mg-btn{position:fixed;left:12px;top:96px;z-index:6;width:76px;height:76px;border:0;padding:0;border-radius:50%;cursor:pointer;background:none;display:block;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 4px 6px rgba(40,20,90,.35));transition:transform .22s cubic-bezier(.3,1.6,.5,1)}#mg-btn:active{transform:scale(1.22);transition-duration:.12s}' +
                '#mg-btn .ga-fl{position:absolute;inset:0;display:block}#mg-btn img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;transition:opacity .35s}#mg-btn .ga-fl{transform-origin:50% 55%}#mg-btn .ib{opacity:0}#mg-btn.cel .ib{opacity:1}#mg-btn.cel .ia{opacity:0}#mg-btn .ic{opacity:0}#mg-btn.sl .ic{opacity:1}#mg-btn.sl .ia,#mg-btn.sl .ib{opacity:0}' +
                '#mg-btn .bd{position:absolute;right:2px;top:0;min-width:20px;height:20px;border-radius:10px;padding:0 4px;background:#e5252a;color:#fff;font:800 11px/16px "Be Vietnam Pro",system-ui,sans-serif;text-align:center;border:2px solid #fff;box-sizing:border-box}' +
                '#mg-btn.zero .bd{display:none}' +
                '#mg-btn .sw{position:absolute;left:50%;top:86%;width:0;height:0;transform-origin:0 0;pointer-events:none}#mg-btn .sw::before,#mg-btn .sw::after{content:"";position:absolute;left:-1px;top:0;width:2px;height:48px;border-radius:1px;background:linear-gradient(#fff3c0,#c9a64a);transform-origin:50% 0;box-shadow:0 0 3px rgba(255,210,100,.8)}#mg-btn .sw::before{transform:rotate(52deg)}#mg-btn .sw::after{transform:rotate(-52deg)}#mg-btn .lb{position:absolute;left:-47px;top:30px;width:94px;box-sizing:border-box;padding:6px 4px 5px;text-align:center;border-radius:10px;background:linear-gradient(180deg,#24104a 0%,#0e0622 100%);border:2px solid #ffd060;box-shadow:0 0 0 2px #3b1d73,0 0 14px 2px rgba(255,185,50,.8),0 5px 10px rgba(20,8,50,.55),inset 0 0 10px rgba(255,170,40,.4);pointer-events:none;white-space:nowrap}' +
                '#mg-btn .lb::before{content:"";position:absolute;inset:-7px;border-radius:15px;border:3px dotted #fff0b0;filter:drop-shadow(0 0 3px rgba(255,200,80,.95));pointer-events:none}' +
                '#mg-btn .lb i{display:block;font:800 14.5px/1.12 "Be Vietnam Pro",system-ui,sans-serif;font-style:normal;letter-spacing:.03em;color:#ffd35a;background:radial-gradient(circle at 50% 50%,#fff4c4 0 34%,#ffb62e 40% 62%,rgba(255,140,20,.35) 70%) 0 0/3px 3px;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 3px rgba(255,190,60,1))}#mg-btn.zero .sw,#mg-btn.nolb .sw{display:none}#mg-btn .lb .sl{position:absolute;right:-9px;bottom:-12px;padding:2px 7px 2px;border-radius:7px;background:linear-gradient(180deg,#ff5a4d,#c81414);border:1.5px solid #ffe2c0;color:#fff;font:800 11px/1.1 "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:.06em;transform:rotate(7deg);box-shadow:0 2px 5px rgba(60,0,0,.55),0 0 8px rgba(255,70,50,.7);text-shadow:0 1px 1px rgba(90,0,0,.6)}' +
                '@media(prefers-reduced-motion:no-preference){#mg-btn .sw{animation:mgSwing 4.4s ease-in-out infinite}@keyframes mgSwing{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}#mg-btn .lb::before{animation:mgBulb 2.8s ease-in-out infinite}#mg-btn .lb{animation:mgBox 2.6s ease-in-out infinite}}@keyframes mgLed{0%,100%{opacity:1}50%{opacity:.65}}@keyframes mgBulb{0%,100%{opacity:.6}50%{opacity:1}}@keyframes mgBox{0%,100%{box-shadow:0 0 0 2px #3b1d73,0 0 10px 1px rgba(255,185,50,.55),0 5px 10px rgba(20,8,50,.55),inset 0 0 8px rgba(255,170,40,.3)}50%{box-shadow:0 0 0 2px #3b1d73,0 0 20px 4px rgba(255,200,70,.95),0 5px 10px rgba(20,8,50,.55),inset 0 0 12px rgba(255,170,40,.55)}}' +
                '#mg-btn::after{content:"";position:absolute;inset:-9px;border-radius:50%;background:radial-gradient(circle,rgba(255,200,90,.75),rgba(255,200,90,0) 68%);opacity:0;pointer-events:none;z-index:-1}@media(prefers-reduced-motion:no-preference){#mg-btn:not(.zero)::after{animation:mgP 2.6s ease-in-out infinite}@keyframes mgP{50%{opacity:1}}#mg-btn .ga-fl{animation:mgFloat 3.6s ease-in-out infinite}#mg-btn.sl .ga-fl{animation:mgFloat 5.2s ease-in-out infinite}@keyframes mgFloat{0%,100%{transform:translateY(1.5px) rotate(-1.5deg)}50%{transform:translateY(-4px) rotate(1.5deg)}}@keyframes mgSpin{0%{transform:perspective(260px) rotateY(0) scale(1)}45%{transform:perspective(260px) rotateY(400deg) scale(1.16) translateY(-5px)}100%{transform:perspective(260px) rotateY(720deg) scale(1)}}}' +
                '#mg-ov{overflow:auto;position:fixed;inset:0;z-index:100001;display:flex;align-items:flex-start;justify-content:center;padding:max(150px,calc(env(safe-area-inset-top) + 130px)) 18px 16px;background:radial-gradient(ellipse at 50% 30%,rgba(60,30,120,.55),rgba(6,3,24,.78));-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}#mg-ov[hidden]{display:none}' +
                '#mg-card{position:relative;width:min(100%,340px);margin-top:34px;border-radius:28px;padding:46px 18px 16px;color:#fff;text-align:center;background:radial-gradient(120% 70% at 50% 0%,rgba(255,200,90,.28),transparent 60%),linear-gradient(165deg,#4b3896,#251a56 70%);border:1.5px solid transparent;background-clip:padding-box;box-shadow:0 0 0 1.5px rgba(255,214,120,.65),0 0 34px rgba(255,190,80,.28),0 18px 40px rgba(8,4,36,.6);font-family:"Be Vietnam Pro",system-ui,sans-serif;animation:mgIn .28s cubic-bezier(.2,.9,.3,1.2)}@keyframes mgIn{from{transform:translateY(14px) scale(.94);opacity:0}}' +
                '#mg-card .gem{cursor:default;position:absolute;left:50%;left:50%;margin-left:-42px;top:-50px;width:84px;height:84px;filter:drop-shadow(0 0 14px rgba(255,200,90,.9)) drop-shadow(0 6px 8px rgba(10,5,40,.5))}#mg-card .gem img{width:100%;height:100%;display:block}' +
                '#mg-card .gem{opacity:0!important}#mg-card{padding-top:20px!important;margin-top:0!important}#mg-card .k{font:700 15px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#e6dcff;margin-bottom:12px}' +
                '#mg-card .ico{width:60px;height:60px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(160deg,#ffe07a,#ff9d22);box-shadow:inset 0 2px 0 rgba(255,255,255,.55),0 6px 14px rgba(255,150,30,.4)}#mg-card .ico svg{width:30px;height:30px}' +
                '#mg-card h3{margin:0 0 4px;font:800 22px/1.25 "Be Vietnam Pro",system-ui,sans-serif;color:#fff;text-wrap:balance}#mg-card p{margin:0 0 14px;font:500 13.5px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#e4dcff;text-wrap:balance}' +
                '#mg-card .go{display:block;width:100%;height:50px;border:0;border-radius:25px;cursor:pointer;font:800 16px "Be Vietnam Pro",system-ui,sans-serif;color:#2a1600;background:linear-gradient(90deg,#ff9a00,#ffd000);box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 6px 16px rgba(255,170,0,.4)}#mg-card .go:active,#mg-card .sk:active{transform:scale(.97)}' +
                '#mg-card .sk{display:block;width:100%;margin-top:8px;height:42px;border:0;border-radius:21px;background:rgba(255,255,255,.1);color:#e4dcff;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}' +
                '#mg-card .nx{margin-top:12px;font:500 12px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#b9b1dc}' +
                '#mg-card .dots{display:flex;gap:6px;justify-content:center;margin-top:12px}#mg-card .dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.28);cursor:pointer;position:relative}#mg-card .dots i::after{content:"";position:absolute;inset:-8px}#mg-card .dots i.on{background:#ffd45e;box-shadow:0 0 8px rgba(255,212,94,.9)}#mg-card .ico.art{background:none;box-shadow:0 8px 22px rgba(10,5,40,.55),0 0 0 1.5px rgba(255,214,120,.35);width:168px;height:212px;border-radius:26px;margin:2px auto 14px;display:block}#mg-card .ico.art img{width:100%;height:100%;display:block;border-radius:26px}#mg-card .gem svg{width:100%;height:100%;display:block}#mg-card .pg{touch-action:pan-y}@keyframes mgR{from{opacity:0;transform:translateX(26px)}}@keyframes mgL{from{opacity:0;transform:translateX(-26px)}}' +
                '#mg-card .ar{position:absolute;top:30%;z-index:2;width:36px;height:36px;margin-top:-18px;border-radius:50%;border:2px solid #ffd45a;background:#fff;color:#4c3688;display:grid;place-items:center;padding:0;cursor:pointer;box-shadow:0 3px 10px rgba(10,5,40,.5);-webkit-tap-highlight-color:transparent}#mg-card .ar svg{width:18px;height:18px}#mg-card .ar.l{left:-12px}#mg-card .ar.r{right:-12px}#mg-card .ar.off{opacity:.35;pointer-events:none}' +
                '#mg-card .dots{gap:8px}#mg-card .dots i{width:9px;height:9px}#mg-card .dots i.on{width:20px;border-radius:5px}' +
                '#mg-card .hnt{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:10px;font:600 12px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#ffe9a8;text-wrap:balance}#mg-card .hnt svg{width:16px;height:16px;flex:none}@media(prefers-reduced-motion:no-preference){#mg-card .hnt svg{animation:mgNudge 1.6s ease-in-out infinite}}@keyframes mgNudge{0%,100%{transform:translateX(-3px)}50%{transform:translateX(3px)}}';
            document.head.appendChild(s);
        }
        let mgCur = null;
        /* mũi tên hai bên thẻ, dòng gợi ý vuốt (chỉ hiện tới khi người dùng chuyển việc lần đầu); biểu tượng SVG, không dùng emoji */
        const MGAR_L = '<button type="button" class="ar l" aria-label="Việc trước"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>';
        const MGAR_R = '<button type="button" class="ar r" aria-label="Việc sau"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
        const MGHAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M15 7l5 5-5 5"/></svg>';
        function mgSeen() { try { return localStorage.getItem('kd_mg_swipe_seen') === '1'; } catch (e) { return false; } }
        function mgPlace() { const b = document.getElementById('mg-btn'); if (!b) return; try { const m = document.getElementById('kdm'), r = m && !m.hidden ? m.getBoundingClientRect() : null; let bt = r ? r.bottom : 0; if (r) m.querySelectorAll('*').forEach(c => { const q = c.getBoundingClientRect(); if (q.height > 0 && q.bottom > bt && q.bottom < 200) bt = q.bottom; }); b.style.top = Math.round((r && bt > 40 && bt < 200 ? bt : 84) + 8) + 'px'; b.style.left = Math.round(r && r.left > 0 ? Math.max(12, r.left + 6) : 16) + 'px'; } catch (e) { kdErr(e); } }
        function mgSpinLoop(b) {
            try {
                if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                const go = () => {
                    try { const ov = document.getElementById('mg-ov'); if (!document.hidden && b.style.display !== 'none' && !b.classList.contains('sl') && (!ov || ov.hidden)) { b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin'); setTimeout(() => b.classList.remove('spin'), 1000); } } catch (e) { kdErr(e); }
                    setTimeout(go, 9000 + Math.random() * 7000);
                };
                setTimeout(go, 4000);
            } catch (e) { kdErr(e); }
        }
        /* sau khi đĩa bay đáp xuống lần đầu: bong bóng chữ "Chạm vào tôi" ngay dưới đĩa, biến mất khi chạm đĩa (hoặc sau 20 giây) */
        function mgHintSoon() {
            try {
                if (localStorage.getItem('kd_ufo_hint') === '1') return;
                setTimeout(() => {
                    try {
                        const b = document.getElementById('mg-btn'); if (!b || b.style.display === 'none' || document.getElementById('mg-hint') || localStorage.getItem('kd_ufo_hint') === '1') return;
                        localStorage.setItem('kd_ufo_hint', '1');
                        const r = b.getBoundingClientRect(), h = document.createElement('div'); h.id = 'mg-hint'; h.textContent = 'Chạm vào tôi';
                        h.style.cssText = 'position:fixed;z-index:7;left:' + Math.max(8, Math.round(r.left + r.width / 2 - 62)) + 'px;top:' + Math.round(r.bottom + 10) + 'px;width:124px;box-sizing:border-box;text-align:center;padding:9px 10px;border-radius:14px;background:#fff;color:#241a4a;font:800 14px/1.2 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.4);pointer-events:none;animation:mgHintIn .45s ease both';
                        const ar = document.createElement('i'); ar.style.cssText = 'position:absolute;left:50%;top:-6px;width:12px;height:12px;margin-left:-6px;background:#fff;transform:rotate(45deg);border-radius:2px'; h.appendChild(ar);
                        if (!document.getElementById('mg-hint-css')) { const st = document.createElement('style'); st.id = 'mg-hint-css'; st.textContent = '@keyframes mgHintIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}'; document.head.appendChild(st); }
                        document.body.appendChild(h);
                        const rm = () => { try { h.remove(); } catch (e3) {} };
                        b.addEventListener('click', rm, { once: true, capture: true }); setTimeout(rm, 20000);
                    } catch (e2) { kdErr(e2); }
                }, 2400);
            } catch (e) { kdErr(e); }
        }
        function paintMagic() {
            try {
                mgCss(); let b = document.getElementById('mg-btn');
                if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'mg-btn'; b.setAttribute('aria-label', 'Việc tiếp theo'); b.innerHTML = '<span class="ga-fl"><img class="ia" src="assets/art/ufo_on.webp" alt=""><img class="ib" src="assets/art/ufo_happy.webp" alt=""><img class="ic" src="assets/art/ufo_off.webp" alt=""></span><span class="bd"></span>'; b.addEventListener('click', mgOpen); document.body.appendChild(b); try { if (window.KDGarage) KDGarage.layers(b); } catch (e) { kdErr(e); } }
                const T = mgTasks(); b.classList.toggle('zero', T.length === 0); b.classList.toggle('cel', T.length === 0 && mgBlueToday() >= MG_CELEBRATE); try { b.classList.toggle('nolb', !localStorage.getItem('kd_cycle_note')); } catch (e) { kdErr(e); } let sl = false; try { sl = !!sleepNow(); } catch (e) { kdErr(e); } b.classList.toggle('sl', sl); b.querySelector('.bd').textContent = T.length;
                b.setAttribute('aria-label', T.length ? 'Việc tiếp theo: ' + T[0].t + ', còn ' + T.length + ' việc' : 'Hôm nay xong hết rồi');
                const v = document.getElementById('view-hub');
                /* người mới: đĩa bay (và biển giá tàu) chưa hiện chút nào cho tới khi cài đặt xong và xem hết phim "Khám phá vũ trụ"; rồi mới mờ dần hiện ra */
                let hideU = false; try { hideU = !!(window.kdSetupOn && kdSetupOn()) || localStorage.getItem('kd_film_pending') === '1'; } catch (e2) {}
                const wasHid = b.dataset.hid === '1'; b.dataset.hid = hideU ? '1' : '';
                b.style.display = ((v && !v.classList.contains('active')) || hideU) ? 'none' : '';
                if (!hideU && wasHid) {   /* đĩa bay từ góc trên phải bay tới chỗ đậu, lướt chậm dần rồi nảy nhẹ */
                    try { if (window.KDSfx) KDSfx.play('sparkle'); setTimeout(() => { try { if (window.KDSfx) KDSfx.play('unlock'); } catch (e5) {} }, 1700); } catch (e4) {}
                    mgHintSoon();
                    try { if (b.animate && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { b.animate([{ transform: 'translate(' + Math.round(window.innerWidth * 0.8) + 'px,-' + Math.round(window.innerHeight * 0.3) + 'px) scale(.25) rotate(-24deg)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'translate(0,0) scale(1.08) rotate(4deg)', opacity: 1, offset: .86 }, { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 }], { duration: 2200, easing: 'cubic-bezier(.22,.8,.3,1)' }); return mgPlace(); } } catch (e2) { kdErr(e2); }
                    b.style.opacity = '0'; b.style.transition = 'opacity 1.4s ease'; requestAnimationFrame(() => requestAnimationFrame(() => { b.style.opacity = ''; setTimeout(() => { b.style.transition = ''; }, 1500); }));
                }
                mgPlace();
                try { if (window.KDBoo) KDBoo.tick(T.length === 0 && mgBlueToday() >= MG_CELEBRATE && !hideU && !(typeof quietNow === 'function' && quietNow())); } catch (e6) { kdErr(e6); }
            } catch (e) { kdErr(e); }
        }
        function mgClose() { const o = document.getElementById('mg-ov'); if (o) o.hidden = true; mgCur = null; }
        function mgIco(sz) { try { return '<span style="color:#cfe6ff">' + KD.coinIco('b', sz || '1.1em') + '</span>'; } catch (e) { return ''; } }
        const MG_FEE = 3, MG_FEE_OLD = 5, MG_HOME_BASE = MG_FEE, MG_HOME = 0.5, MG_BLUE_RATE = 1;   /* coin xanh nhận lại = phí đã trả x MG_BLUE_RATE */
        function mgPaidToday() { try { return localStorage.getItem('kd_mg_paid') === dayStr(); } catch (e) { return false; } }
        function mgHome2PaidToday() { try { return localStorage.getItem('kd_mg_paid_home2') === dayStr(); } catch (e) { return false; } }   /* chuyến về sau việc thêm: thêm 0,5 coin */
        function mgHomePaidToday() { try { return localStorage.getItem('kd_mg_paid_home') === dayStr(); } catch (e) { return false; } }
        const mgNum = n => (Math.round(n * 10) / 10).toString().replace('.', ',');
        function mgStat() { let t = 0, r = 0; try { t = parseInt(localStorage.getItem('kd_mg_trips'), 10) || 0; r = parseFloat(localStorage.getItem('kd_mg_rev')) || 0; } catch (e) { kdErr(e); } return { trips: t, rev: r }; }
        /* COIN XANH: tiền cuốc của alien (kẹt lại Trái Đất, chạy tàu mưu sinh) được tặng lại khách chạy đều. Tổng đã nhận = kd_mg_rev, đã tiêu = kd_mg_spent; số dư = hiệu hai số. Cửa hàng trang bị đĩa bay sẽ đọc/trừ qua mgBlue() và mgBlueSpend(n). */
        function mgBlue() { let r = 0, sp = 0; try { r = parseFloat(localStorage.getItem('kd_mg_rev')) || 0; sp = parseFloat(localStorage.getItem('kd_mg_spent')) || 0; } catch (e) { kdErr(e); } return Math.max(0, Math.round((r - sp) * 10) / 10); }
        /* ăn mừng chỉ khi hết việc VÀ hôm nay đã nhận >= MG_CELEBRATE coin xanh (tức là đã đi tàu); chưa đủ thì đĩa bay giữ dáng thường */
        const MG_CELEBRATE = 3;
        function mgBlueToday() { try { const pr = String(localStorage.getItem('kd_mg_day') || '').split('|'); return pr[0] === dayStr() ? (parseFloat(pr[1]) || 0) : 0; } catch (e) { return 0; } }
        function mgBlueSpend(n) { if (!(n > 0) || mgBlue() < n) return false; try { const sp = parseFloat(localStorage.getItem('kd_mg_spent')) || 0; localStorage.setItem('kd_mg_spent', String(Math.round((sp + n) * 10) / 10)); } catch (e) { return false; } return true; }
        window.mgBlue = mgBlue; window.mgBlueSpend = mgBlueSpend;
        function mgStatAdd(fee) { try { const s = mgStat(); localStorage.setItem('kd_mg_trips', String(s.trips + 1)); localStorage.setItem('kd_mg_rev', String(Math.round((s.rev + fee * MG_BLUE_RATE) * 10) / 10));
                /* coin xanh nhận trong ngày (để ví hôm nay thống kê): kd_mg_day = ngày|số */
                const pr = String(localStorage.getItem('kd_mg_day') || '').split('|'), dd = dayStr(), prev = pr[0] === dd ? (parseFloat(pr[1]) || 0) : 0;
                localStorage.setItem('kd_mg_day', dd + '|' + String(Math.round((prev + fee * MG_BLUE_RATE) * 10) / 10)); } catch (e) { kdErr(e); } }
        /* số dư coin chỉ lưu số nguyên: phí lẻ 0,5 thu bằng cách trừ tròn 1 coin rồi giữ lại 0,5 "tiền thừa" cho chuyến sau */
        function mgCredit() { try { return parseFloat(localStorage.getItem('kd_mg_credit')) || 0; } catch (e) { return 0; } }
        function mgChargeHome() { const c = mgCredit(); try { if (c >= MG_HOME) { localStorage.setItem('kd_mg_credit', String(Math.round((c - MG_HOME) * 10) / 10)); } else { KD.setCoins(KD.coins() - 1); KD.save(); localStorage.setItem('kd_mg_credit', String(Math.round((c + 1 - MG_HOME) * 10) / 10)); } } catch (e) { kdErr(e); } }
        function mgBoard() {
            if (!document.getElementById('mg-stat-css')) { const st = document.createElement('style'); st.id = 'mg-stat-css'; st.textContent =
                '.mgs{position:absolute;left:6px;right:6px;bottom:calc(100% + 12px);padding:11px 12px 10px;border-radius:16px;background:linear-gradient(180deg,#1b1238,#0f0a24);box-shadow:0 8px 22px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,214,120,.25);text-align:center}' +
                '.mgs::before{content:"";position:absolute;inset:-5px;border-radius:20px;border:3px dotted #fff0b0;filter:drop-shadow(0 0 3px rgba(255,200,80,.9));pointer-events:none;opacity:.85}' +
                '.mgs .r{display:flex;gap:8px}.mgs .c{flex:1;min-width:0}.mgs .v{font:800 22px/1.1 "Be Vietnam Pro",system-ui,sans-serif;color:#ffd35a;text-shadow:0 0 8px rgba(255,180,40,.7)}.mgs .l{font:600 11.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#d8cdff;margin-top:2px}' +
                '.mgs .m,.mgs .q{text-wrap:balance}.mgs .v.b{color:#7cc8ff;text-shadow:0 0 8px rgba(80,170,255,.75)}.mgs .bd{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:-1px;background:radial-gradient(circle at 35% 30%,#d6f0ff,#3aa0ff 60%,#1c62c8)}.mgs .m{margin-top:9px}' +
                '.mgs .m{font:800 13px/1.35 "Be Vietnam Pro",system-ui,sans-serif;color:#fff}.mgs .m b{color:#ffd35a}.mgs .q{font:500 11.5px/1.35 "Be Vietnam Pro",system-ui,sans-serif;color:#c9bff0;margin-top:1px}';
                document.head.appendChild(st); }
            const s = mgStat(), bl = mgBlue();
            const d = document.createElement('div'); d.className = 'mgs'; d.id = 'mg-board';
            d.innerHTML = '<div class="r"><div class="c"><div class="v">' + s.trips + '</div><div class="l"><img src="assets/art/ufo_on.webp" alt="" width="20" height="20" style="vertical-align:-5px;margin-right:4px">Cuốc đã chạy</div></div><div class="c"><div class="v b">' + mgNum(bl) + '</div><div class="l">' + mgIco('1.15em') + ' Coin xanh</div></div></div>';
            return d;
        }
        function mgPay(kind) {
            const home = kind === 'home', fee = home ? MG_HOME : MG_FEE;
            const go = () => { try { localStorage.setItem(home ? 'kd_mg_paid_home' : 'kd_mg_paid', dayStr()); if (home && partDoneToday()) localStorage.setItem('kd_mg_paid_home2', dayStr()); } catch (e) { kdErr(e); } mgOpen('paid'); };
            let guest = false; try { guest = !!(KD.isGuest && KD.isGuest()); } catch (e) { kdErr(e); }
            if (guest || !window.KDConfirm || !window.KD || !KD.setCoins || !KD.coins) { go(); return; }   /* chơi thử không có coin: không thu */
            /* tài khoản mới: chuyến đầu tiên miễn phí (không trừ coin, không ghi sổ máy chủ) */
            if (!home) { let used = false; try { used = localStorage.getItem('kd_mg_free1') === '1'; } catch (e) {} if (!used) { try { localStorage.setItem('kd_mg_free1', '1'); } catch (e) {} try { hubToast('Chuyến đầu miễn phí'); } catch (e) {} go(); return; } }
            const enough = home ? (KD.coins() >= 1 || mgCredit() >= MG_HOME) : KD.coins() >= MG_FEE;
            if (!enough) { KDConfirm.info({ title: 'Cần ' + mgNum(home ? 1 : MG_FEE) + ' coin', body: '<p>Bạn có ' + mgNum(KD.coins()) + '. Làm 1 việc để nhận coin.</p>', art: 'broke', ok: 'Đã hiểu' }); return; }
            const sale = '<span class="sl">SALE</span>';
            const body = home
                ? '<p>' + sale + ' <s>' + mgNum(MG_HOME_BASE) + '</s></p><p><b style="color:#7cc8ff;white-space:nowrap">+' + mgNum(MG_HOME * MG_BLUE_RATE) + mgIco() + ' Coin xanh</b></p>'
                : '<p>' + sale + ' <s>' + MG_FEE_OLD + '</s></p><p><b style="color:#7cc8ff;white-space:nowrap">+' + mgNum(MG_FEE * MG_BLUE_RATE) + mgIco() + ' Coin xanh</b></p>';
            const rm = () => { const b = document.getElementById('mg-board'); if (b) b.remove(); };
            KDConfirm.ask({ title: (home ? 'Phí chiều về: ' : 'Phí đi tàu: ') + mgNum(fee) + ' coin', titleHtml: (home ? 'Phí chiều về: ' : 'Phí đi tàu: ') + '<em>' + mgNum(fee) + ' coin</em>', body, art: 'fee', cls: 'fee', ok: 'Bay', cancel: 'Để sau', onCancel: rm,
                onOk: () => { rm(); const act = home ? (mgHomePaidToday() ? 'ship_return_side' : 'ship_return') : 'ship_main'; try { if (home) mgChargeHome(); else { KD.setCoins(KD.coins() - MG_FEE); KD.save(); } mgStatAdd(fee); } catch (e) { kdErr(e); } try { if (window.KDSync && KDSync.exchange) KDSync.exchange(act); } catch (e) { kdErr(e); } go(); } });
            try { const c = document.getElementById('kdcf-card'); if (c) { rm(); c.appendChild(mgBoard()); } } catch (e) { kdErr(e); }
        }
        function mgOpen(paid) {
            playTapSound(820); const T = mgTasks();
            if (!T.length) { try { hubToast(sleepNow() ? 'Đang nghỉ ngơi, mai làm tiếp nhé' : 'Hôm nay bạn đã xong hết việc rồi'); } catch (e) { kdErr(e); } return; }
            if (paid !== 'paid') {   /* mỗi ngày thu phí đi tàu 3 coin một lần ở chuyến đầu; chiều về (chỉ còn việc nhà/việc thêm) thu thêm 0,5 coin một lần */
                /* chuyến đầu trong ngày luôn 3 coin (đi đâu cũng vậy); chuyến sau (đã xong việc chính: việc thêm, việc nhà, việc lặt vặt) thu thêm 0,5 coin một lần */
                const lateLeg = !T.some(x => x.id === 'work' || x.id === 'work:pick' || x.id === 'flow');   /* việc chính đã xong (hoặc nghỉ): lên đĩa bay lần nữa = chuyến sau */
                if (!mgPaidToday()) { mgPay('out'); return; }
                if (lateLeg && (!mgHomePaidToday() || (partDoneToday() && !mgHome2PaidToday()))) { mgPay('home'); return; }
            }
            let o = document.getElementById('mg-ov');
            if (!o) { o = document.createElement('div'); o.id = 'mg-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.innerHTML = '<div id="mg-card"></div>'; o.addEventListener('click', e => { if (e.target === o) { playTapSound(640); mgClose(); } }); { let x0 = null, y0 = 0; o.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; }, { passive: true }); o.addEventListener('touchend', e => { if (x0 === null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4 && window.__mgGo) window.__mgGo(dx < 0 ? 1 : -1); }, { passive: true }); } document.body.appendChild(o); }
            let idx = 0;
            const MGI = { checkin: '<path d="M3 12h4l2-5 4 10 2-5h6"/>', 'daily:move': '<path d="M13 4a2 2 0 100 .01M9 21l2-6-3-3 3-4 3 3 3 1M11 15l3 2v4"/>', 'daily:water': '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>', 'daily:breath': '<path d="M3 9h11a3 3 0 10-3-3M3 14h15a3 3 0 11-3 3M3 19h7"/>', work: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>', 'work:pick': '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>', part: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 'part:pick': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', steps: '<path d="M13 4a2 2 0 100 .01M9 21l2-6-3-3 3-4 3 3 3 1M11 15l3 2v4"/>', body: '<path d="M3 12h4l2-5 4 10 2-5h6"/>', chore: '<path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6"/>', flow: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>' };
            const N = Math.min(T.length, 12);
            const gemSvg = n => { const P = { 1: [[34, 34]], 2: [[25, 34], [43, 34]], 3: [[34, 23], [24, 42], [44, 42]], 4: [[25, 25], [43, 25], [25, 43], [43, 43]], 5: [[24, 24], [44, 24], [34, 34], [24, 44], [44, 44]], 6: [[24, 24], [34, 24], [44, 24], [24, 44], [34, 44], [44, 44]], 7: [[34, 21], [23, 28], [45, 28], [34, 35], [23, 42], [45, 42], [34, 49]] }[n] || [], r = n <= 1 ? 11 : n === 2 ? 8.5 : n <= 4 ? 7 : 5.6, star = (x, y) => { let d = ''; for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .45 : r, an = -Math.PI / 2 + k * Math.PI / 5; d += (k ? 'L' : 'M') + (x + rr * Math.cos(an)).toFixed(1) + ' ' + (y + rr * Math.sin(an)).toFixed(1); } return '<path d="' + d + 'Z" fill="#d8261d" stroke="#fff3d6" stroke-width="1"/>'; }; return '<svg viewBox="0 0 68 68" aria-hidden="true"><defs><radialGradient id="mgG" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#ffb52e"/><stop offset="1" stop-color="#e06a08"/></radialGradient></defs><circle cx="34" cy="34" r="31" fill="url(#mgG)" stroke="#ffd46a" stroke-width="2"/><ellipse cx="24" cy="17" rx="10" ry="5" fill="#fff" opacity=".45" transform="rotate(-25 24 17)"/>' + P.map(p => star(p[0], p[1])).join('') + '</svg>'; };
            const gemHtml = n => '<img src="assets/art/kd_gem_' + n + '.png" alt="" onerror="this.outerHTML=this.parentNode.dataset.svg">';
            const render = (i, dir) => {
                idx = i; const t = T[i]; mgCur = t.id;
                const nx = T.slice(i + 1, i + 3).map(x => x.t).join(', ');
                const gl = MGI[t.id] || MGI.flow; const ik = (t.img || { 'work:pick': 'work', 'part:pick': 'part', 'daily:steps': 'steps', 'daily:hr': 'body' }[t.id] || t.id).replace(/:/g, '_');
                const dots = N > 1 ? '<div class="dots">' + T.slice(0, N).map((_, k) => '<i' + (k === i ? ' class="on"' : '') + ' data-k="' + k + '"></i>').join('') + '</div>' : '';
                const head = i === 0 ? 'Việc tiếp theo' : 'Việc thứ ' + (i + 1);
                const card = document.getElementById('mg-card');
                card.innerHTML = '<div class="gem" data-svg="' + gemSvg(Math.min(i + 1, 7)).replace(/"/g, '&quot;') + '">' + gemHtml(Math.min(i + 1, 7)) + '</div><div class="pg"><div class="k">' + 'Còn ' + T.length + ' việc hôm nay</div><div class="ico" data-k="' + ik + '"><img src="assets/art/mg_' + ik + '.png" alt="" onerror="var c=this.parentNode;c.classList.remove(\'art\');c.innerHTML=c.dataset.svg" onload="this.parentNode.classList.add(\'art\')"></div><h3></h3><p></p><button type="button" class="go">Làm ngay</button><button type="button" class="sk">Bỏ qua, làm sau</button>' + (nx ? '<div class="nx">Sau đó: ' + nx.replace(/</g, '&lt;') + '</div>' : '') + '</div>' + dots + (N > 1 ? MGAR_L + MGAR_R + (mgSeen() ? '' : '<div class="hnt">' + MGHAND + 'Vuốt sang để xem việc khác</div>') : '');
                card.querySelector('.ico').dataset.svg = '<svg viewBox="0 0 24 24" fill="none" stroke="#4a2600" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + gl + '</svg>';
                const pg = card.querySelector('.pg'); if (dir) pg.style.animation = (dir > 0 ? 'mgR' : 'mgL') + ' .22s ease-out';
                card.querySelector('h3').textContent = t.t; card.querySelector('p').textContent = t.s;
                { const g = card.querySelector('.gem'); let n = 0, tm = 0; g.addEventListener('click', e => { e.stopPropagation(); n++; clearTimeout(tm); tm = setTimeout(() => { n = 0; }, 3000); if (n >= 5) { n = 0; if (window.kdTestToggle) { const on = window.kdTestToggle(); mgClose(); try { hubToast(on ? 'Đã mở nút test' : 'Đã ẩn nút test'); } catch (x) {} } } }); }
                card.querySelector('.go').onclick = () => { mgClose(); playTapSound(800); try { t.go(); } catch (e) { kdErr(e); } setTimeout(paintMagic, 600); };
                card.querySelector('.sk').onclick = () => { playTapSound(640); mgSkip(t.id); mgClose(); paintMagic(); };
                { const al = card.querySelector('.ar.l'), ar = card.querySelector('.ar.r'); if (al) { al.classList.toggle('off', i <= 0); al.onclick = e => { e.stopPropagation(); window.__mgGo && window.__mgGo(-1); }; } if (ar) { ar.classList.toggle('off', i >= N - 1); ar.onclick = e => { e.stopPropagation(); window.__mgGo && window.__mgGo(1); }; } }
                card.querySelectorAll('.dots i').forEach(d => { d.onclick = e => { e.stopPropagation(); const k = +d.dataset.k; if (k !== idx) { playTapSound(700); try { localStorage.setItem('kd_mg_swipe_seen', '1'); } catch (e2) {} render(k, k > idx ? 1 : -1); } }; });
            };
            window.__mgGo = d => { const k = idx + d; if (k >= 0 && k < N) { playTapSound(700); try { localStorage.setItem('kd_mg_swipe_seen', '1'); } catch (e) {} render(k, d); } };
            render(0, 0);
            o.hidden = false;
        }
        /* thẻ Phòng ngủ (tên phòng + tranh) theo bạn đồng hành: bạn đổi ở đâu (bảng chọn, bài đo, ví) thì thẻ cũng vẽ lại ngay, không chờ lần làm mới sau */
        let __bedComp = null;
        function bedCompWatch() { try { const id = currentCompanionId(); if (__bedComp !== null && id !== __bedComp) { paintWorkCard(); paintBedCard(); } __bedComp = id; } catch (e) { kdErr(e); } }
        bedCompWatch(); setInterval(bedCompWatch, 1500); window.addEventListener('pageshow', bedCompWatch); window.addEventListener('storage', bedCompWatch); document.addEventListener('visibilitychange', () => { if (!document.hidden) bedCompWatch(); });
        setInterval(paintMagic, 20000); setTimeout(paintMagic, 700); setTimeout(paintMagic, 2500);
        window.addEventListener('pageshow', paintMagic); document.addEventListener('visibilitychange', () => { if (!document.hidden) paintMagic(); }); window.addEventListener('storage', paintMagic); window.addEventListener('resize', mgPlace);
        let shiftFirst = null;
        function shiftAfterPick() { if (window.KDShift && (!KDShift.asked() || shiftKindOfJob())) setTimeout(() => { try { shiftOpen(); } catch (e) { kdErr(e); } }, 700); }
        /* Đồng hồ vận động hết giờ khi bảng việc đã đóng: bảng tự dừng nên không ai báo. Canh nền: số việc còn lại đổi (hoặc app vừa mở lại) thì làm tươi quả cầu, thẻ đi làm và mở bảng chọn công ty. */
        let __dailyLeft = -1;
        const dailyWatch = () => {
            try {
                if (!window.KDDaily || !KDDaily.hasLevel()) return;
                const n = dailyLeft();
                if (n !== __dailyLeft) { __dailyLeft = n; try { refreshOrbAndBadge(currentDirectives); } catch (e) { kdErr(e); } try { paintWorkCard(); } catch (e) { kdErr(e); } try { refreshCompanion(); } catch (e) { kdErr(e); } }
                workUnlockCheck();
            } catch (e) { kdErr(e); }
        };
        setInterval(dailyWatch, 2000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(dailyWatch, 300); });
        setInterval(() => {
            try {
                if (!window.KDShift || !workChosen() || !shiftKindOfJob() || KDShift.asked() || trialOn() || quietNow() || (window.KDClock && KDClock.asleep())) return;
                const h = document.getElementById('view-hub'); if (!h || !h.classList.contains('active') || flowOn()) return;
                if (shiftFirst || document.querySelector('#kdrf, #sh-ov, #fd, #co-ov:not([hidden]), .pastel-modal.active, .kdcf-ov.on, .kdp-ov.on, .kdc-ov.on, .kdr.on, .gp-ov.on')) return;
                shiftOpen();
            } catch (e) { kdErr(e); }
        }, 20000);

        /* ===== LUẬT NGÀY THỨ 3: ngày 2 báo trước; từ ngày 3 nếu hôm qua không đạt Vô Ngã thì nói rõ (chỉ chậm Baby Boo, KHÔNG trừ coin). Mỗi thông báo một lần/ngày. ===== */
        function ruleNoticeTick() {
            try {
                const h = document.getElementById('view-hub'); if (!h || !h.classList.contains('active') || flowOn() || quietNow() || (window.KDClock && KDClock.asleep())) return;
                if (document.querySelector('#sh-ov, #fd, .pastel-modal.active, .kdcf-ov.on, .kdp-ov.on, .kdc-ov.on, .kdr.on, .gp-ov.on') || !window.KDConfirm || !KDDaily.hasLevel()) return;
                const L = localStorage, td = dayStr();
                if (missedYesterday() && L.getItem('kd_pen_note') !== td) {
                    L.setItem('kd_pen_note', td);
                    KDConfirm.ask({ title: 'Hôm qua chưa đạt Vô Ngã', body: jw('Hôm qua chưa đủ việc.'), icon: 'check', tone: 'violet', ok: 'Xem việc hôm nay', cancel: 'Để sau', onOk: () => { try { openTasksPopup(); } catch (e) { kdErr(e); } } });
                }
            } catch (e) { kdErr(e); }
        }
        setInterval(ruleNoticeTick, 15000); setTimeout(ruleNoticeTick, 5000);

        (function wcarInit() {
            const car = document.getElementById('wcar'), dots = document.getElementById('wc-dots'), hint = document.getElementById('wc-hint'); if (!car) return;
            function idx() { return Math.round(car.scrollLeft / Math.max(1, car.clientWidth)); }
            car.addEventListener('scroll', () => { const i = idx(); Array.from(dots.children).forEach((x, k) => x.classList.toggle('on', k === i)); if (i > 0) { try { localStorage.setItem('kdrive_swipe_seen', '1'); } catch (e) { kdErr(e); } document.querySelectorAll('.wc-arrow').forEach(x => x.remove()); } if (i > 0 && hint && !hint.hidden) { hint.hidden = true; try { localStorage.setItem('kdrive_swipe_seen', '1'); } catch (e) { kdErr(e); } } }, { passive: true });
            (function navArrows() {
                const w = document.createElement('div'); w.className = 'wc-wrap'; car.parentNode.insertBefore(w, car); w.appendChild(car);
                [['l', 'M15 5l-7 7 7 7', 'Thẻ bên trái', -1], ['r', 'M9 5l7 7-7 7', 'Thẻ bên phải', 1]].forEach(a => {
                    const b = document.createElement('button'); b.type = 'button'; b.className = 'wc-nav wc-nav-' + a[0]; b.setAttribute('aria-label', a[2]);
                    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + a[1] + '"/></svg>';
                    b.addEventListener('click', e => { e.stopPropagation(); playTapSound(700); const n = Math.max(1, Array.from(dots.children).length), k = Math.max(0, Math.min(n - 1, idx() + a[3])); car.scrollTo({ left: k * car.clientWidth, behavior: 'smooth' }); });
                    w.appendChild(b);
                });
                const upd = () => { const n = dots.children.length, i = idx(); try { const pt = document.getElementById('card-part'); w.classList.toggle('pc-on', i <= 0 && !!pt && !pt.hidden); if (i > 0) { const tp = document.getElementById('pc-tip'); if (tp) tp.classList.remove('show'); } } catch (e) { kdErr(e); } w.querySelector('.wc-nav-l').classList.toggle('end', i <= 0); w.querySelector('.wc-nav-r').classList.toggle('end', i >= n - 1); };
                car.addEventListener('scroll', upd, { passive: true }); window.__navUpd = upd; upd();
                if (!document.getElementById('wcn-css')) { const st = document.createElement('style'); st.id = 'wcn-css'; st.textContent = '.wc-wrap{position:relative}.wc-nav{position:absolute;top:26%;z-index:5;width:36px;height:36px;margin-top:-18px;border-radius:50%;border:2px solid #ffd45a;background:#fff;color:#4c3688;box-shadow:0 3px 10px rgba(10,5,40,.55);display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent;animation:wcnPulse 2.2s ease-in-out infinite}.wc-nav-l{left:4px}.wc-nav-r{right:4px}.wc-nav.end{opacity:.5;animation:none}@keyframes wcnPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}@media(prefers-reduced-motion:reduce){.wc-nav{animation:none}}'; document.head.appendChild(st); }
            })();
            dots.addEventListener('click', e => { const k = Array.from(dots.children).indexOf(e.target.closest('i')); if (k >= 0) car.scrollTo({ left: k * car.clientWidth, behavior: 'smooth' }); });
            window.showSwipeHint = function () {
                try { if (localStorage.getItem('kdrive_swipe_seen') === '1' || flowOn()) return; } catch (e) { kdErr(e); }
                if (!hint || !car.offsetWidth) return; hint.hidden = false; setTimeout(() => { if (!hint.hidden) hint.classList.add('go'); }, 50);
                setTimeout(() => { hint.hidden = true; hint.classList.remove('go'); }, 6500);
            };
            setTimeout(() => window.showSwipeHint && window.showSwipeHint(), 4500);
        })();
        document.addEventListener('DOMContentLoaded', () => { try { usedDays(); paintWorkCard(); paintBedCard(); } catch (e) { kdErr(e); } });
        /* 23:00 đến 7:00: thẻ Phòng ngủ tự đứng đầu màn trang chủ, không phải bấm chuyển. Mỗi lần đổi giữa đêm và ngày chỉ trượt một lần, người chơi vuốt đi chỗ khác thì không kéo lại. */
        function bedFront() {
            try {
                const car = document.getElementById('wcar'), b = document.getElementById('card-bed'); if (!car || !b || b.hidden || !car.clientWidth) return;
                const h = new Date().getHours(), mode = (h >= 23 || h < 7) ? 'night' : 'day';
                if (window.__bedFrontMode === mode) return;
                /* nhớ qua các lần quay về Trạm: mỗi đêm (23h đến 7h) chỉ trượt sang Phòng ngủ đúng một lần, quay về Trạm lần sau không kéo lại */
                const seg = mode === 'night' ? 'n' + new Date(Date.now() - (h < 7 ? 864e5 : 0)).toDateString() : 'd';
                let prev = null; try { prev = localStorage.getItem('kd_bedfront'); } catch (e) {}
                if (mode === 'day' && window.__bedFrontMode === undefined) { window.__bedFrontMode = mode; try { localStorage.setItem('kd_bedfront', seg); } catch (e) {} return; }
                window.__bedFrontMode = mode;
                try { localStorage.setItem('kd_bedfront', seg); } catch (e) {}
                if (mode === 'night' && prev === seg) return;
                const k = mode === 'night' ? Array.from(car.children).filter(x => !x.hidden).indexOf(b) : 0;
                if (k >= 0) car.scrollTo({ left: k * car.clientWidth, behavior: 'auto' });
            } catch (e) { kdErr(e); }
        }
        document.addEventListener('DOMContentLoaded', () => { setInterval(bedFront, 2000);   /* chưa hiện trang chủ (còn cổng chọn âm thanh, phim giới thiệu) thì hàm tự thoát, hiện rồi mới trượt */ });
        document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(bedFront, 300); });
        /* đánh thức hoặc ngủ lại giữa đêm: kéo thẻ Phòng ngủ ra đầu ngay, kể cả khi người chơi đang để ở thẻ việc chính */
        function bedFrontForce() { window.__bedFrontMode = undefined; bedFront(); }
        window.addEventListener('kd-wake', () => { setTimeout(bedFrontForce, 300); setTimeout(bedFrontForce, 1500); });
        /* đã duyệt sức khoẻ nhưng chưa chọn công ty (lỡ tắt): nhắc lại khi vào trạm */
        /* lỡ bấm "Bỏ qua hướng dẫn" khi chưa chọn mức chơi: luồng đã đóng nên không ai hỏi lại, thẻ Chọn việc chính cũng bị ẩn. Vào Trạm thấy vậy thì hỏi mức chơi, chọn xong thẻ Chọn việc chính tự hiện. */
        /* chưa có mức chơi thì hỏi; nhưng tài khoản đã đăng nhập thì chờ máy chủ nạp xong mức cũ (kd_game_rs = 1, tối đa khoảng 9 giây) để khỏi hỏi nhầm khi đổi máy */
        { let lvTry = 0; const lvAsk = () => { try {
            if (!window.KDDaily || KDDaily.hasLevel() || flowStage() !== 'done') return;
            try { if (setupActive()) return; } catch (e) { kdErr(e); }
            let ready = true; try { ready = localStorage.getItem('kdrive_session') !== 'active' || localStorage.getItem('kd_game_rs') === '1' || lvTry >= 5; } catch (e) { kdErr(e); }
            if (!ready) { lvTry++; setTimeout(lvAsk, 1800); return; }
            if (!flowOn() && !document.querySelector('#fd, .pastel-modal.active, .kdp-ov.on, .kdc-ov.on, .kdcf-ov.on, .gp-ov.on, #sh-ov')) pickLevel(false); else if (lvTry++ < 8) setTimeout(lvAsk, 1800);
        } catch (e) { kdErr(e); } }; setTimeout(lvAsk, 1800); }
        /* vào game thấy Level hiện tại: hiện thẻ Level một lần mỗi khi Level đổi (và lần đầu với người đã chơi sẵn) */
        { let liTry = 0; const lvIntro = () => { try {
            if (!window.KDDaily || !KDDaily.hasLevel() || flowStage() !== 'done') return;
            try { if (setupActive()) return; } catch (e) { kdErr(e); }
            const n = String(KDDaily.level()); let seen = ''; try { seen = localStorage.getItem('kdrive_lv_seen') || ''; } catch (e) { kdErr(e); }
            if (seen === n) return;
            if (flowOn() || document.querySelector('#fd, #kdl, .pastel-modal.active, .kdp-ov.on, .kdc-ov.on, .kdcf-ov.on, .gp-ov.on, #sh-ov')) { if (liTry++ < 10) setTimeout(lvIntro, 2500); return; }
            try { localStorage.setItem('kdrive_lv_seen', n); } catch (e) { kdErr(e); }
            /* máy mới / vừa xoá dữ liệu / vừa đăng nhập (chưa từng ghi Level) và ban đêm: chỉ ghi nhớ, không tự bật bảng Việc hôm nay; vào thẳng Trạm. Chỉ bật khi Level đổi thật vào ban ngày. */
            let qn = false; try { qn = !!quietNow(); } catch (e) { kdErr(e); }
            if (seen === '' || qn) return;
            openTasksPopup();   /* Level đã gộp vào màn Việc hôm nay: không còn bảng Level riêng */
        } catch (e) { kdErr(e); } }; setTimeout(lvIntro, 3200); }
        setTimeout(() => { try { if (window.KDDaily && KDDaily.hasLevel() && !workChosen() && !flowOn() && !document.querySelector('.pastel-modal.active, .kdp-ov.on, .kdc-ov.on')) coDismiss(); } catch (e) { kdErr(e); } }, 2600);

        /* Phòng ngủ: 17:00-23:00 mở; 07:00-17:00 ban ngày khóa nhẹ; 23:00-07:00 khuya khóa hẳn. Dùng chung công tắc bỏ qua giờ với thẻ Nơi làm việc. */
        function bedState() {
            if (workHoursBypass()) return 'open';
            const d = new Date();
            try { const z = n => String(n).padStart(2, '0'); if (localStorage.getItem('kd_bed_closed') === d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate())) return 'night'; } catch (e) { kdErr(e); }   // đã bấm "Tắt đèn · Đi ngủ" tối nay
            const c = shiftNow();
            if (paidToday() && c.m >= 300 && c.m < c.home[1]) return 'open';   /* đã nhận lương: về nhà làm việc nhà ngay, không phải đợi tới giờ tan ca */
            if (homeAllDay()) return (c.m >= 300 && c.m < c.home[1]) ? 'open' : 'night';   /* sáng nay trả lời "Ở nhà": việc nhà mở cả ngày, từ 5 giờ sáng tới hết giờ nghỉ */
            if (c.m >= c.home[0] && c.m < c.home[1]) return 'open';
            if (c.m >= c.work[0] && c.m < c.home[0]) return 'day';
            return 'night';
        }
        /* câu buổi sáng "Hôm nay bạn có ra ngoài không?": Ở nhà thì việc nhà làm lúc nào cũng được; Chuẩn bị đi (hoặc chưa trả lời) thì việc nhà chỉ mở buổi tối, sau giờ làm */
        function paidToday() { try { return !!(window.KD && KD.workClosed && KD.workClosed()); } catch (e) { return false; } }
        function homeAllDay() { try { return careMe().out === 'home'; } catch (e) { return false; } }
        function bedToast(st) {
            return st === 'day' ? 'Phòng ngủ mở khi bạn nhận lương hoặc hết ca' : 'Đến giờ nghỉ rồi, đi ngủ thôi';
        }
        function applyBedLock() { try { paintBedCard(); } catch (e) { kdErr(e); } }
        function workClosedToast(st) {
            return st === 'lunch' ? jw('Đang nghỉ trưa, 13:30 vào ca lại nhé') : (workState() === 'done' || shiftNow().m >= shiftNow().work[1] ? jw('Hôm nay hết giờ rồi, về phòng nghỉ thôi') : 'Việc chính bắt đầu lúc ' + (window.KDShift ? KDShift.fmt(shiftNow().work[0]) : '07:00'));
        }
        function applyWorkLock() { try { paintWorkCard(); } catch (e) { kdErr(e); } }
        setInterval(function () { applyWorkLock(); applyBedLock(); }, 30000); document.addEventListener('visibilitychange', function () { applyWorkLock(); applyBedLock(); }); window.addEventListener('storage', applyWorkLock);
        window.addEventListener('pageshow', applyBedLock); setTimeout(applyBedLock, 300); setTimeout(applyBedLock, 1200);
        window.addEventListener('pageshow', applyWorkLock); setTimeout(applyWorkLock, 300); setTimeout(applyWorkLock, 1200);
        /* người mới: sau lần đầu vào Radar rồi về Trạm, việc nhà mở ngay và hiện bảng nhắc để làm luôn (không chờ đủ 7 ngày) */
        function choreAfterRadar(n) {
            try {
                if (localStorage.getItem('kd_radar_visited') !== '1') return;
                if (localStorage.getItem('kd_adapt_new') === '1') { localStorage.removeItem('kd_adapt_new'); localStorage.setItem('kd_chore_pop', '1'); try { paintBedCard(); paintMagic(); } catch (e) { kdErr(e); } }
                if (localStorage.getItem('kd_chore_pop') !== '1') return;
                const hub = document.getElementById('view-hub');
                const busy = document.hidden || !hub || !hub.classList.contains('active') || document.body.classList.contains('stage-on') || document.querySelector('#sh-ov, #fd, #kdrf, .pastel-modal.active, .kdcf-ov.on, .kdp-ov.on, .kdc-ov.on, .kdr.on, .gp-ov.on, #mg-ov:not([hidden])');
                if (busy) { if ((n || 0) < 80) setTimeout(() => choreAfterRadar((n || 0) + 1), 1500); return; }
                localStorage.removeItem('kd_chore_pop');
                if (bedState() !== 'open') return;
                goToModule('tap_luyen.html');   /* hiện luôn bảng "Về phòng thôi · việc nhà đang chờ" có sẵn */
            } catch (e) { kdErr(e); }
        }
        window.addEventListener('pageshow', () => setTimeout(() => choreAfterRadar(0), 900)); document.addEventListener('DOMContentLoaded', () => setTimeout(() => choreAfterRadar(0), 1800));
        function goToModule(url) {
            if (/test_thuy_luan/.test(url) && weekendOff()) { playTapSound(700); try { KD.toast((window.KDShift && KDShift.recovery(shiftNow().D)) ? 'Hôm nay hồi sức, nghỉ ngơi nhé' : 'Hôm nay nghỉ, mai làm lại'); } catch (e) { kdErr(e); } return; }
            if (/test_thuy_luan/.test(url) && workGate()) { playTapSound(700); workNeedNotice(); return; }
            if (/test_thuy_luan/.test(url)) { const st = workState(); if (st !== 'open') { playTapSound(700); try { KD.toast(st === 'done' ? jw('Đã nhận lương rồi, mai làm lại việc chính nhé') : workClosedToast(st)); } catch (e) { kdErr(e); } return; } }
            if (/tap_luyen/.test(url) && adaptLeft() > 0) { playTapSound(700); try { KD.toast(jw('Mở khóa sau khi đạt Vô Ngã.')); } catch (e) { kdErr(e); } return; }
            if (/tap_luyen/.test(url)) { const bs = bedState(); if (bs !== 'open') { playTapSound(700); try { KD.toast(bedToast(bs)); } catch (e) { kdErr(e); } return; } }
            if (/tap_luyen/.test(url) && flowOn()) { playTapSound(700); flowBlock(); return; }
            if (/test_thuy_luan/.test(url)) url = luanUrl();
            playTapSound(780);
            const go = () => {
                if (url === 'nhat_ky.html') { try { localStorage.setItem('kd_seen_diary', '1'); } catch (e) { kdErr(e); } }   // lần đầu mở Nhật ký: nhận thưởng làm quen khi quay lại Trạm
                try { sessionStorage.removeItem('kd_lane'); } catch (e) { kdErr(e); }
                window.location.href = url;
            };
            go();   /* vào thẳng, không hỏi lại */
        }
                function showModal(id) { const m = document.getElementById(id); if (m) m.classList.add('active'); }
        function closeModal(id) { const m = document.getElementById(id); if (m) m.classList.remove('active'); guideKick(); }
        function guideKick() { try { if (window.KDGuide) { KDGuide.tick(); setTimeout(KDGuide.tick, 350); setTimeout(KDGuide.tick, 900); } } catch (e) { kdErr(e); } }

        /* Nhạc nền: dùng chung shared/kd_music.js (5 bài theo giờ, phát tiếp giữa các trang) */
        /* Menu gọn ở hàng trên: gom Âm thanh, Chế độ thiết bị, Cài đặt, Đăng xuất */
        function toggleHubMenu(e) {
            if (e) e.stopPropagation(); playTapSound(640);
            const m = document.getElementById('hub-menu'), b = document.getElementById('hub-menu-btn'); if (!m) return;
            const open = !m.classList.contains('open'); m.classList.toggle('open', open); if (b) b.setAttribute('aria-expanded', open);
        }
        function closeHubMenu() { const m = document.getElementById('hub-menu'), b = document.getElementById('hub-menu-btn'); if (m) m.classList.remove('open'); if (b) b.setAttribute('aria-expanded', 'false'); }
        document.addEventListener('click', closeHubMenu);
        document.addEventListener('keydown', e => { if (e.key === 'Escape') closeHubMenu(); });
        function toggleVolumeBox(event) {
            event.stopPropagation();
            playTapSound(660);
            { const mb = document.getElementById('mode-box'); if (mb) mb.classList.remove('active'); }
            document.getElementById('volume-box').classList.toggle('active');
        }
        function paintAudioUI() {
            const btn = document.getElementById('audio-toggle-btn');
            const sl = document.getElementById('volume-slider');
            const live = window.KDMusic && KDMusic.isOn();
            const sfxLive = window.KDMusic && !KDMusic.isMuteAll() && KDMusic.sfxOn();
            if (btn) btn.innerHTML = KDIcons.svg((live || sfxLive) ? 'speaker' : 'speakeroff');   // loa gạch chéo chỉ khi tắt hết
            if (sl && document.activeElement !== sl) sl.value = live ? KDMusic.volume() : 0;
            const ss = document.getElementById('sfx-slider');
            if (ss && document.activeElement !== ss && window.KDMusic) ss.value = KDMusic.sfxOn() ? KDMusic.sfxVolume() : 0;
            const mb = document.getElementById('mute-all-btn');
            if (mb && window.KDMusic) { const m = KDMusic.isMuteAll(); mb.textContent = m ? 'Bật lại âm thanh' : 'Tắt tất cả âm thanh'; mb.style.background = m ? '#9B2C2C' : 'rgba(124,92,224,.16)'; mb.style.color = m ? '#fff' : ''; }
        }
        function changeSfx(val) {
            if (!window.KDMusic) return;
            const v = parseFloat(val);
            KDMusic.setSfxOn(v > 0); if (v > 0) KDMusic.setSfxVolume(v);   // kéo về 0 = tắt hiệu ứng; nhạc nền không bị ảnh hưởng
            paintAudioUI();
        }
        function toggleMuteAll() { if (!window.KDMusic) return; KDMusic.setMuteAll(!KDMusic.isMuteAll()); paintAudioUI(); }
        function changeVolume(val) {
            const v = parseFloat(val);
            if (!window.KDMusic) return;
            KDMusic.setVolume(v);   /* 0 = tắt, lớn hơn 0 = bật và đặt mức chung cho cả app */
            paintAudioUI();
        }
        window.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => { try { if (window.KDMusic && KDMusic.ensureChoice && !document.getElementById('kd-open')) KDMusic.ensureChoice(); } catch (e) { kdErr(e); } }, 900);   // người dùng cũ chưa chọn cách nghe: hỏi đúng một lần
            if (window.KDMusic) { KDMusic.onChange(paintAudioUI); paintAudioUI(); }
        });
        window.addEventListener('click', () => {
            const box = document.getElementById('volume-box');
            if (box) box.classList.remove('active');
            const mb = document.getElementById('mode-box'); if (mb) mb.classList.remove('active');
        });


        /* ---------- VỆ TINH, TỔNG HỢP CHỈ SỐ, CHẤM ĐỎ TẬP LUYỆN ---------- */
        function todayKey() { return (window.kdDayDate?kdDayDate():new Date()).toDateString(); }
        function refreshSatellites(animate) {
            const live = KDriveCore.getLiveMetrics();
            const orb = document.getElementById('sync-orb-btn');
            const dvc = KDriveCore.getDevices();
            [['watch', KDriveCore.watchEvidence(live)], ['scale', live.weight > 0 && KDriveCore.getSources().weight === 'device']].forEach(([k, has]) => {
                const el = document.getElementById('sat-' + k);
                const flag = 'kdrive_absorbed_' + k;
                const done = localStorage.getItem(flag) === todayKey();
                el.classList.remove('absorbing');
                el.classList.toggle('sat-ready', !!has);   // nhãn AI chỉ hiện khi vệ tinh có dữ liệu chờ chạm
                if (dvc[k] === false) { el.hidden = true; return; }   // người dùng khai báo chưa có thiết bị này: không hiện vệ tinh báo thiếu
                if (!has) { el.hidden = false; localStorage.removeItem(flag); return; }
                if (done) { el.hidden = true; return; }
                // có dữ liệu mà chưa chạy hiệu ứng hút hôm nay
                /* vừa mở app, dữ liệu đã có: vệ tinh đứng yên chờ bạn chạm mới bay vào quả cầu (không tự bay) */
                if (!animate) { el.hidden = false; el.querySelector('.sat-dot').style.display = 'none'; return; }
                localStorage.setItem(flag, todayKey());
                if (animate) {
                    el.hidden = false; el.querySelector('.sat-dot').style.display = 'none';
                    void el.offsetWidth; el.classList.add('absorbing');
                    setTimeout(() => { el.hidden = true; el.querySelector('.sat-dot').style.display = ''; orb.classList.remove('orb-pulse'); void orb.offsetWidth; orb.classList.add('orb-pulse'); }, 950);
                } else { el.hidden = true; }
            });
        }
        let deviceModalKind = 'watch';
        function openDeviceModal(k) {
            playTapSound(700);
            deviceModalKind = k;
            const w = k === 'watch';
            { const d = deviceStatus(); if (w ? d.watchData : d.scaleOK) { hubToast(w ? 'Đã nhận dữ liệu đồng hồ hôm nay.' : 'Đã nhận số cân hôm nay.'); animateNext = true; refreshOrbAndBadge(); return; } }
            document.getElementById('device-title').textContent = w ? 'Đồng hồ thông minh' : 'Cân thông minh';
            document.getElementById('device-desc').innerHTML = w
                ? 'Mở <b>Samsung Health</b> kiểm tra đồng hồ đã đồng bộ, rồi quay lại.'
                : 'Mở <b>app của cân</b> để cân gửi số, rồi quay lại.';
            paintDaySwitches(); showModal('modal-device');
        }
        /* Công tắc trong ngày: "Hôm nay mình không đeo đồng hồ" / "Hôm nay mình không có cân". Chỉ hiện trong bảng tóm tắt, bảng vệ tinh và bảng check-in
           (không để trên màn hình), chỉ cho người đã khai báo có thiết bị đó, tự tắt lúc 0:00. Mỗi thiết bị được miễn trừ chuỗi xếp hạng 1 lần mỗi tháng. */
        function daySwitchHtml(only) {
            let raw = { watch: null, scale: null }; try { raw = KDriveCore.rawDevices(); } catch (e) { kdErr(e); }
            const ym = KDriveCore.dayKey().slice(0, 7), item = (k, name, on) => {
                if (raw[k] !== true) return '';
                const left = localStorage.getItem('kdrive_exempt_' + k) !== ym;
                return `<button type="button" class="${on ? 'on' : ''}" aria-pressed="${on}" onclick="toggleDaySwitch('${k}')">${on ? '✓ Đã miễn trừ quên ' + name : 'Quên ' + name + (left ? ' · miễn trừ hôm nay' : ' · hết miễn trừ tháng này')}</button>`;
            };
            return (only !== 'scale' ? item('watch', 'đồng hồ', !!KDriveCore.dayNoWatch()) : '') + (only !== 'watch' ? item('scale', 'cân', !!KDriveCore.dayNoScale()) : '');
        }
        function paintDaySwitches() {
            [['device-switch', deviceModalKind]].forEach(([id, only]) => { const el = document.getElementById(id); if (el) el.innerHTML = daySwitchHtml(only); });
        }
        function toggleDaySwitch(k) {
            playTapSound(700);
            let hadLeft = true; try { hadLeft = localStorage.getItem('kdrive_exempt_' + k) !== KDriveCore.dayKey().slice(0, 7); } catch (e) { kdErr(e); }
            if (k === 'watch') KDriveCore.setDayNoWatch(!KDriveCore.dayNoWatch()); else KDriveCore.setDayNoScale(!KDriveCore.dayNoScale());
            const on = k === 'watch' ? KDriveCore.dayNoWatch() : KDriveCore.dayNoScale();
            hubToast(on ? (hadLeft ? 'Đã miễn trừ hôm nay, giữ chuỗi.' : 'Hết miễn trừ tháng này, chuỗi sẽ đứt.') : 'Đã bật lại ' + (k === 'watch' ? 'đồng hồ' : 'cân') + ' cho hôm nay.');
            closeModal('modal-device');
            refreshOrbAndBadge(); paintDaySwitches();
            if (on && window.KDDaily && KDDaily.hasLevel()) setTimeout(() => { openTasksPopup(); }, 350);   /* mọi câu hỏi nhập tay nằm trong bảng Việc hôm nay (mục Ghi chỉ số hôm nay). Chưa chọn mức thì chưa có bảng đó: không bật bảng "Gợi ý cho cơ thể hôm nay" cũ, tránh hỏi giấc ngủ hai nơi */   // bỏ qua thiết bị hôm nay: các mục cần nhập tay nằm trong bảng Việc hôm nay
        }
        /* nút đổi chế độ nhanh A, B, C, D (dành cho người thử). Đổi không cần đăng xuất, giữ Coin, chuỗi, nhật ký, đồ. */
        function paintModeBtn() {
            const k = (window.KDScenario && KDScenario.get()) || 'A', L = KDScenario.LOOK[k] || KDScenario.LOOK.A;
            const b = document.getElementById('mode-letter'); if (b) { b.textContent = k; b.style.background = L.color; }
            const box = document.getElementById('mode-box');
            if (box) box.innerHTML = '<span>Chế độ thiết bị</span>' + ['A', 'B', 'C', 'D'].map(x => '<button type="button" class="' + (x === k ? 'on' : '') + '" onclick="pickMode(\'' + x + '\')"><i style="background:' + KDScenario.LOOK[x].color + '">' + x + '</i>' + KDScenario.LOOK[x].label + '</button>').join('');
        }
        function toggleModeBox(e) { e.stopPropagation(); playTapSound(660); document.getElementById('volume-box').classList.remove('active'); paintModeBtn(); document.getElementById('mode-box').classList.toggle('active'); }
        function pickMode(k) {
            playTapSound(780); document.getElementById('mode-box').classList.remove('active');
            if (KDScenario.get() === k) return;
            KDScenario.setMode(k); paintModeBtn(); animateNext = false; refreshOrbAndBadge();
            hubToast('Đã chuyển sang chế độ ' + k + ': ' + KDScenario.LOOK[k].label + '.');
        }
        /* bước chân từ điện thoại (công tắc "Điện thoại đếm bước"): đọc lúc mở trang, lúc quay lại app và khi chạm quả cầu; có số mới thì vẽ lại */
        function kdPhoneSteps() {
            try {
                if (KDriveCore.phoneStepState() === 'install') { KDriveCore.clearHcMissing(); try { if (document.getElementById('modal-tasks').classList.contains('active')) renderDaily(); } catch (e) { kdErr(e); } }   /* quay lại app sau khi cài Health Connect: bấm Bật đếm bước lại */
                if (!(KDriveCore.phoneStepsOn && KDriveCore.phoneStepsOn())) return;
                const before = KDriveCore.getLiveMetrics().steps;
                KDriveCore.syncPhoneSteps().then(n => { if (n > 0 && n !== before) { try { animateNext = false; refreshOrbAndBadge(); } catch (e) { kdErr(e); } } });
            } catch (e) { kdErr(e); }
        }
        window.addEventListener('DOMContentLoaded', () => setTimeout(kdPhoneSteps, 900));
        document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(kdPhoneSteps, 400); });
        function onOrbTap() {
            kdPhoneSteps();
            if (flowStage() === 'goals') { openGoalsScreen(); return; }   // luồng người mới: chạm quả cầu mở thẳng Mục tiêu (chưa chọn Level nên chưa có màn Việc hôm nay)
            if (flowStage() === 'dot') { openTasksPopup(); return; }
            if (isFullyConnected()) { openTasksPopup(); return; }   // 0:00-5:00 mọi mục check-in đã khép: bấm quả cầu luôn mở bảng "Chỉ số hôm nay" (có câu đêm), không chạy đồng bộ hay mở bảng nhập trống
            const d = deviceStatus(), dvc = d.dvc;
            // phần còn thiếu đều thuộc thiết bị người dùng khai báo chưa có: mở thẳng bảng ghi, không cần dò Health Connect
            const needDevice = (!d.watch && dvc.watch !== false) || (!d.scale && dvc.scale !== false);
            if (!needDevice) { openTasksPopup(); } else runAIConnection();   /* mọi câu hỏi nằm trong bảng Việc hôm nay, không bật hộp hỏi phía trước */
        }
        const CI_LABEL = {
            sleep: { 1: 'Ngủ ngon', 2: 'Bình thường', 3: 'Thiếu ngủ' },
            move: { 1: 'Ít', 2: 'Vừa', 3: 'Nhiều' },
            energy: { 1: 'Uể oải', 2: 'Bình thường', 3: 'Sung sức' }
        };

        /* ===== QUẢ CẦU HIỂU BẠN ===== */
        function openInsight() {
            playTapSound(800);
            try { if (window.KDGuide) localStorage.setItem('kdrive_guide_ins', KDGuide.today()); } catch (e) { kdErr(e); }
            if (flowStage() === 'ins') window.__insSeen = true;
            if (window.KDProfile) KDProfile.open();
        }

        /* ===== NHIỆM VỤ NGÀY ===== */
        function questModel() {
            const E = (window.KD && KD.economy) || { measure: 8, measure_manual: 4, luan: 6, all3: 10, session: 12, rec: 5, quest: 10, share: 15 };
            const log = (window.KD && KD.dayLog) ? KD.dayLog() : {};
            const dv = deviceStatus(), noDev = dv.dvc.watch === false && dv.dvc.scale === false;
            const luanN = ['thuy_luan', 'hoa_luan', 'phong_luan'].filter(k => log['luan:' + k]).length;
            const choreN = Object.keys(log).filter(k => k.indexOf('chore:') === 0).length;
            const recN = ['thuy_luan', 'hoa_luan', 'phong_luan'].filter(k => log['rec:' + k]).length;
            const mPot = noDev ? E.measure_manual : E.measure;
            const items = [
                { id: 'measure', core: true, done: !!log.measure, name: 'Ghi sổ', sub: '',
                  coin: log.measure ? 0 : mPot, tag: '+' + mPot, act: 'orb' },
                { id: 'luan', core: true, done: !!log.all3, name: 'Việc nhà', sub: '',
                  coin: (3 - luanN) * E.luan + (log.all3 ? 0 : E.all3), tag: '+' + (3 - luanN > 0 ? E.luan : E.all3), act: 'train' },
                { id: 'session', core: true, done: !!log.session, name: 'Việc chính', sub: '',
                  coin: log.session ? 0 : E.session, tag: '+' + E.session, act: 'test' }
            ];
            const coreDone = items.filter(i => i.done).length;
            const bonus = { done: !!log.quest, coin: log.quest ? 0 : E.quest };
            const extra = { done: recN > 0, name: 'Phá kỷ lục', sub: '', tag: '+' + E.rec, act: 'train', n: recN };
            const remain = items.reduce((a, i) => a + i.coin, 0) + bonus.coin;
            return { E, log, items, coreDone, bonus, extra, remain, noDev, luanN };
        }
        /* Một nguồn số duy nhất cho Coin hôm nay: KD.walletToday() (cùng nguồn với "Ví hôm nay" ở Phòng ngủ) */
        function todayParts() {
            let R = 0, G = 0; const by = (window.KD && KD.walletToday) ? KD.walletToday() : {};
            Object.keys(by).forEach(k => { R += by[k][0]; G += by[k][1]; });
            const capR = (window.KD && KD.redMaxDay) ? KD.redMaxDay() : 83;
            return { R, G, capR };
        }
        function coinIco(k) { try { return KD.coinIco(k); } catch (e) { return k === 'r' ? ' đỏ' : ' vàng'; } }
        function todayLine() { const t = todayParts(); return t.R + coinIco('r') + (t.G > 0 ? ' + ' + t.G + coinIco('g') : ''); }
        function refreshQuests() {
            if (!document.getElementById('quest-chip') || !window.KDriveCore) return;
            try { if (localStorage.getItem('kd_seen_diary') && window.KD && KD.once) KD.once('first_diary'); } catch (e) { kdErr(e); }
            if (window.KD && KD.claimQuest) KD.claimQuest();   // đủ 3 việc mà chưa nhận thưởng bảng thì nhận ngay
            const m = questModel(), guest = !!(window.KD && KD.isGuest && KD.isGuest());
            const chip = document.getElementById('quest-chip');
            const allDone = m.coreDone === 3 && m.bonus.done;
            chip.classList.toggle('all-done', allDone);
            chip.classList.toggle('pulse', !allDone);   // còn việc: luôn nhấp nháy nhẹ mời bấm; làm xong hết thì dừng
            const left = vnLeft(), open = left === 0;
            chip.classList.add('vn'); chip.classList.toggle('vn-lock', !open); chip.classList.toggle('vn-open', open);
            let em = ''; for (let i = 0; i < 9; i++) em += '<u style="--x:' + (8 + i * 10.5) + '%;--d:' + (2.2 + (i * 7 % 5) * .55).toFixed(2) + 's;--w:' + ((i * 37 % 9) * .35).toFixed(2) + 's"></u>';
            let pips = ''; for (let i = 0; i < 5; i++) pips += '<i' + (i < 5 - left ? ' class="on"' : '') + '></i>';
            const eye = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#FFE082" stroke-linecap="round" stroke-linejoin="round">' +
                '<g class="vn-op"><path d="M4 24c6-9 13-13 20-13s14 4 20 13c-6 9-13 13-20 13S10 33 4 24z" stroke-width="1.4"/><circle cx="24" cy="24" r="7" stroke-width="1.2"/><path d="M24 15.5v17" stroke-width="2.2"/><path d="M8 14l-3-5M40 14l3-5" stroke-width="1.1" opacity=".7"/></g>' +
                '<g class="vn-cl"><path d="M4 22c6 8 13 11 20 11s14-3 20-11" stroke-width="1.5"/><path d="M12 29l-2.5 4.5M24 32.5v5M36 29l2.5 4.5" stroke-width="1.2"/><path d="M14 18c3-3 6-4.5 10-4.5s7 1.500 10 4.500" stroke-width="1" opacity=".55"/><path d="M8 13l-3-5M40 13l3-5" stroke-width="1.1" opacity=".7"/></g></svg>';
            const lock = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
            /* Khung nút là ảnh bảng rồng (assets/ui/vn_plaque_*.webp); chữ do app vẽ. Không còn mắt rồng/đốm lửa cũ. */
            const sub = open ? '' : '<small class="vn-sub-lock">' + lock + 'Sau ' + left + ' ngày<span class="vn-pips">' + pips + '</span></small>';
            /* Biển LED: chỉ hiện bạn miễn phí kế tiếp (Baby Boo 3 ngày, Kairos 7, Kuro 39) với số ngày Vô Ngã đã có; nhận đủ thì về chữ Hành trình vô ngã */
            let nx = null; try { const own = ownedCompanions(); nx = Object.keys(KD_MASCOTS).map(i => KD_MASCOTS[i]).filter(mm => mm.price === 0 && mm.auto && mm.vnNeed > 0 && !own.includes(mm.id)).sort((x, y) => x.vnNeed - y.vnNeed)[0] || null; } catch (e) { kdErr(e); }
            chip.classList.toggle('vn-led', !!(nx && open));
            try {   /* nút Hành trình nhỏ cạnh nhật ký: vòng tiến độ và số ngày tới bạn kế tiếp */
                const mini = document.getElementById('vn-mini');
                if (mini) {
                    mini.hidden = !(open && !guest);
                    const dd0 = nx ? Math.min(nx.vnNeed, vnDaysHub()) : 0, nd = nx ? nx.vnNeed : 0;
                    const arc = document.getElementById('vm-arc'), lab = document.getElementById('vm-n');
                    if (arc) arc.setAttribute('stroke-dasharray', (nx ? 107 * dd0 / nd : 107).toFixed(1) + ' 107');
                    if (lab) lab.textContent = nx ? dd0 + '/' + nd : '';
                    mini.setAttribute('aria-label', nx ? nx.name + ': ' + dd0 + ' trên ' + nd + ' ngày Vô Ngã. Bấm để mở Hành trình vô ngã' : 'Mở Hành trình vô ngã');
                }
            } catch (e) { kdErr(e); }
            if (nx && open) {
                const dd = Math.min(nx.vnNeed, vnDaysHub());
                chip.innerHTML = '<span class="vn-nm"><b>' + nx.name + '</b><span class="vn-nm-ln"><i></i><span>' + dd + '/' + nx.vnNeed + ' ngày</span><i></i></span></span>';
                chip.setAttribute('aria-label', nx.name + ': ' + dd + ' trên ' + nx.vnNeed + ' ngày Vô Ngã. Bấm để mở Hành trình vô ngã');
            } else {
            chip.innerHTML = '<span class="vn-tx"><b>Hành trình vô ngã</b>' + sub + '</span>' + (open ? '<span class="qc-go" aria-hidden="true">›</span>' : '');
            chip.setAttribute('aria-label', open ? 'Mở Hành trình vô ngã' : 'Hành trình vô ngã đang khóa. Mở sau ' + left + ' ngày');
            }
            const set = (id, txt, show) => { const el = document.getElementById(id); if (!el) return; el.hidden = !(show && !guest); el.textContent = txt; };
            const mi = m.items[0], si = m.items[2], li = m.items[1];
            ['tag-measure', 'tag-session', 'tag-luan'].forEach(id => { const el = document.getElementById(id); if (el) el.hidden = true; });   // Coin chỉ hiện ở nút Nhiệm vụ ngày, để người chơi chỉ nghĩ tới một nơi để bấm
            if (document.getElementById('modal-quests').classList.contains('active')) renderQuestBoard();
        }
        function renderQuestBoard() {
            const m = questModel(), guest = !!(window.KD && KD.isGuest && KD.isGuest());
            const G = {
                orb: '<path d="M3 12h4l2-6 4 12 2-6h6" />',
                train: '<circle cx="8" cy="9" r="5"/><circle cx="16" cy="9" r="5"/><circle cx="12" cy="15" r="5"/>',
                test: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
                closet: '<path d="M8 3 3 7l3 3 2-1v12h8V9l2 1 3-3-5-4a4 4 0 0 1-8 0z"/>',
                diary: '<path d="M6 3h12v18H6zM9 8h6M9 12h6"/>',
                share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v7h14v-7"/>',
                gift: '<path d="M4 10h16v4H4zM5 14h14v7H5zM12 10v11M12 10C9 10 8 4 11 4s1 6 1 6zm0 0c3 0 4-6 1-6s-1 6-1 6z"/>'
            };
            const ic = (k) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${G[k] || G.test}</svg>`;
            const row = (o) => `<button type="button" class="quest-row qr${o.done ? ' done' : ''}${o.locked ? ' locked' : ''}${o.core ? ' core' : ''}"${(o.done || o.locked) ? '' : ` onclick="questGo('${o.act}')"`}>
                <span class="qi">${o.done ? '✓' : ic(o.act)}</span>
                <span class="quest-tx"><b>${o.name}</b>${o.sub?'<small>'+o.sub+'</small>':''}</span>
                ${o.done ? '<span class="qd">Xong</span>' : ''}</button>`;
            const pct = m.coreDone / 3, C = 2 * Math.PI * 44;
            let h = `<div class="qh"><div class="qh-ring"><svg viewBox="0 0 100 100"><defs><linearGradient id="qhg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#f6c24b"/></linearGradient></defs><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="9"/><circle cx="50" cy="50" r="44" fill="none" stroke="url(#qhg)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/></svg><div class="qh-n"><b>${m.coreDone}</b><span>/3</span></div></div>
                <div class="qh-tx"><b>${m.coreDone === 3 ? 'Hoàn thành hôm nay' : 'Nhiệm vụ ngày'}</b></div></div>`;
            h += '<div class="quest-sec">Việc chính</div>';
            h += m.items.map(i => row({ done: i.done, core: true, name: i.name, sub: i.sub, tag: i.tag, act: i.act })).join('');
            h += `<div class="quest-row qr static bonus${m.bonus.done ? ' done' : ''}"><span class="qi">${m.bonus.done ? '✓' : ic('gift')}</span><span class="quest-tx"><b>Thưởng xong bảng</b></span>${m.bonus.done ? '<span class="qd">Xong</span>' : `<span class="coin-tag">+${m.E.quest}</span>`}</div>`;
            h += '<div class="quest-sec">Thử thách thêm</div>';
            h += row({ done: m.extra.done, soft: true, name: m.extra.name, sub: m.extra.sub, tag: m.extra.tag, act: m.extra.act });
            const os = (window.KD && KD.onceState) ? KD.onceState() : {};
            const keys = Object.keys(os);
            if (keys.length) {
                const acts = { first_measure: 'orb', first_luan: 'train', first_closet: 'closet', first_diary: 'diary' };
                h += '<div class="quest-sec">Làm quen</div>';
                h += keys.map(k => row({ done: os[k].done, name: os[k].l, sub: os[k].done ? 'Đã nhận' : '', tag: '+' + os[k].n, act: acts[k] })).join('');
            }
            document.getElementById('quest-list').innerHTML = h;
            document.getElementById('quest-bar-fill').style.width = Math.round((m.coreDone + (m.bonus.done ? 1 : 0)) / 4 * 100) + '%';
            document.getElementById('quest-note').innerHTML = guest
                ? 'Chơi thử: không nhận Coin.'
                : '';
        }
        /* Nút Hành trình vô ngã mở ngay khi đạt Vô Ngã lần đầu (cờ kd_ht_open, do màn mừng đặt) hoặc khi hết 7 ngày thích ứng. Không còn khóa 5 ngày riêng. */
        function vnEver() {
            try {
                if (localStorage.getItem('kd_ht_open') === '1') return true;
                /* người đã có Vô Ngã và đã xem màn mừng từ trước khi có cờ này: mở nút luôn, ghi cờ để không chiếu lại đoạn giới thiệu */
                if (localStorage.getItem('kd_mushin_fx_day')) { const lg = JSON.parse(localStorage.getItem('kdrive_mushin_log') || '[]'); if (Array.isArray(lg) && lg.length > 0) { localStorage.setItem('kd_ht_open', '1'); return true; } }
            } catch (e) { kdErr(e); }
            return false;
        }
        function vnLeft() { return 0; }
        window.addEventListener('kd-ht-open', e => {
            try { paintFirstRun(); refreshQuests(); } catch (x) {}
            if (e && e.detail && e.detail.burst) setTimeout(() => { const c = document.getElementById('quest-chip'); if (c) { c.classList.remove('vn-burst'); void c.offsetWidth; c.classList.add('vn-burst'); setTimeout(() => c.classList.remove('vn-burst'), 1800); } }, 2200);   // đợi màn mừng tắt rồi mới bùng
        });
        function openQuestBoard() { const lf = vnLeft(); if (lf > 0) { playTapSound(500); const c = document.getElementById('quest-chip'); if (c) { c.classList.remove('vn-shake'); void c.offsetWidth; c.classList.add('vn-shake'); } hubToast('Hắc Long Thần còn ngủ. Mở sau ' + lf + ' ngày nữa.'); return; } playTapSound(820); renderQuestBoard(); tripTab('today'); showModal('modal-quests'); }
        window.addEventListener('message', e => { try { if (e.source === document.getElementById('trip-frame').contentWindow && e.data && e.data.kdTripBack) closeModal('modal-quests'); } catch (x) {} });
        function tripTab(t) {
            document.querySelectorAll('#trip-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
            const f = document.getElementById('trip-frame'), td = document.getElementById('trip-today');
            if (t === 'today') { f.hidden = true; td.hidden = false; return; }
            td.hidden = true; f.hidden = false;
            const src = 'Test nhanh/bao_cao_tong_hop.html?shop=1&embed=1&tab=' + t;
            if (!f.getAttribute('src')) f.src = src;
            else { try { f.contentWindow.postMessage({ kdTripTab: t }, '*'); } catch (e) { f.src = src; } }
        }
        function questGo(act) {
            closeModal('modal-quests');
            if (act === 'orb') { onOrbTap(); }
            else if (act === 'train') goToModule('tap_luyen.html');
            else if (act === 'test') goToModule('Test nhanh/test_thuy_luan.html');
            else if (act === 'closet') openCloset();
            else if (act === 'diary') goToModule('nhat_ky.html');
        }

        /* bảng "Chỉ số hôm nay" đã gộp vào màn Việc hôm nay; giữ tên cũ làm lối tắt */
        function openSummaryModal() { if (flowStage() === 'goals') openGoalsScreen(); else openTasksPopup(); }
        /* số việc nhà (trong 6 việc của bạn đồng hành) hôm nay chưa làm; -1 nếu chưa đọc được bộ việc */
        function choreStat() {
            try { const MAP = { memory: 'thuy_luan', reflex: 'hoa_luan', judgment: 'phong_luan' }, c = KDChoreData.chores(currentCompanionId()); if (!c || !c.tasks) return { left: 0, total: 0 }; return { total: c.tasks.length, left: c.tasks.filter(t => !(TrainStore.bai(MAP[t.type], (t.id % 2 === 1) ? 1 : 2) > 0)).length }; } catch (e) { return { left: 0, total: 0 }; }
        }
        function choreLeftToday() {
            try { const MAP = { memory: 'thuy_luan', reflex: 'hoa_luan', judgment: 'phong_luan' }, c = KDChoreData.chores(currentCompanionId()); if (!c || !c.tasks) return -1; return c.tasks.filter(t => !(TrainStore.bai(MAP[t.type], (t.id % 2 === 1) ? 1 : 2) > 0)).length; } catch (e) { return -1; }
        }
        function refreshTrainDots() {
            let pending = 0;
            document.querySelectorAll('#train-dots i').forEach(i => {
                const done = TrainStore.scoreToday(i.dataset.k) > 0;
                i.classList.toggle('done', done);
                if (!done) pending++;
            });
            { const cl = choreLeftToday(); if (cl >= 0) pending = cl; }   /* thẻ Phòng ngủ là việc nhà: số đỏ = số việc nhà còn lại hôm nay (trước đây đếm nhầm 3 bài Luân của việc chính) */
            document.getElementById('train-num').textContent = pending;
            document.getElementById('train-dots').style.display = 'none';
            try { paintBedCard(); } catch (e) { kdErr(e); }
            refreshCompanion();
        }
        window.addEventListener('pageshow', () => { refreshTrainDots(); refreshQuests(); guideKick(); });
        window.addEventListener('kd:roster', () => { try { refreshQuests(); if (window.refreshCompanion) refreshCompanion(); } catch (e) { kdErr(e); } });   /* danh sách bạn đồng hành vừa đổi: vẽ lại biển rồng và avatar */

        /* ---------- BẠN ĐỒNG HÀNH ---------- */
        let companionFirst = false, compPick = null, compIdx = 0, compSig = '', greetActive = false;
        function isGuestMode() { return localStorage.getItem('kdrive_guest') === '1'; }
        function ownedCompanions() { return KDCompanion.owned(); }
        function getCompanion() { return KDCompanion.current(); }
        function hubToast(msg) {
            let t = document.getElementById('hub-toast');
            if (!t) { t = document.createElement('div'); t.id = 'hub-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
            t.textContent = msg; t.classList.add('on');
            clearTimeout(hubToast._t); hubToast._t = setTimeout(() => t.classList.remove('on'), 3200);
        }
        function walletCoins() {
            try { if (window.KD && KD.coins) return KD.coins(); } catch (e) { kdErr(e); }
            return 100;   // ví mới khởi tạo 100 Coin
        }
        function openShop(tab) {
            playTapSound(780);
            window.location.href = 'Test nhanh/bao_cao_tong_hop.html?shop=1' + (tab ? '&tab=' + tab : '');
        }
        function brainDoneCount() {   /* số bài xong hôm nay; việc chính đã xong (đủ dấu 3 bài hoặc đã chốt lương) thì tính đủ 3 dù điểm bài bằng 0 */
            const n = brainDoneRaw(); if (n >= 3) return n;
            try { if (workPaintPartial().all || (window.KD && KD.workClosed && KD.workClosed())) return 3; } catch (e) { kdErr(e); }
            return n;
        }
        function brainDoneRaw() {
            let n = 0;
            ['thuy_luan', 'hoa_luan', 'phong_luan'].forEach(k => { if (TrainStore.scoreToday(k) > 0) n++; });
            return n;
        }
        /* 5 trạng thái của bạn đồng hành: mỗi trạng thái có câu thoại riêng và biểu cảm (cấp 1 đến 5) tương ứng */
        const COMP_STATE_LEVEL = { not_synced: 1, in_progress: 2, mind_ready: 3, body_ready: 4, done_self: 4, mushin: 5 };   // done_self: xong hết nhưng dữ liệu tự ghi nên chưa lên Vô Ngã
        /* 3 bài việc chính xong hôm nay: tính theo điểm (>0) hoặc theo dấu "bài đã xong" của ngày, hoặc ca làm đã chốt lương. Trước đây chỉ xét điểm > 0 nên làm xong ca mà điểm bài bằng 0 thì không bao giờ lên Vô Ngã. */
        function mindOk() { try { return brainDoneCount() >= 3; } catch (e) { return false; } }
        /* MỘT nguồn duy nhất cho "hôm nay đã đủ chưa": companionState (trạng thái bạn đồng hành) và mushinGap (lý do quả cầu báo đỏ) cùng đọc từ đây, nên không thể lệch nhau */
        function dayChecks() {
            const dev = deviceStatus();
            const synced = localStorage.getItem('kdrive_ai_connected') === 'true' && dev.watch && dev.scale;   // đã nạp đủ dữ liệu cân và đồng hồ
            const h = new Date().getHours(), shiftDay = shiftKindNow() !== 'day';
            const early = false;   // 0h đến 5h: ngày mới chưa tính chỉ số cơ thể
            const todoN = (currentDirectives || []).filter(d => d.level !== 'info').length;   // chấm đỏ = các chỉ số cơ thể chưa đạt mốc tham khảo
            let listOk = true;   // bảng "Việc hôm nay" phải xong hết thì mới chạm Vô Ngã (kể cả ngày nghỉ)
            try { if (window.KDDaily && KDDaily.hasLevel()) listOk = KDDaily.stats(dailyAuto).all; } catch (e) { kdErr(e); }
            const rest = kdIsRestDay();
            let jobOk = true;   // ngày việc chính: phải làm xong ca việc chính; chưa nhận việc thì chưa xong
            try { if (!rest && !weekendOff()) jobOk = workChosen() && (workState() === 'done' || workPaintPartial().all); } catch (e) { kdErr(e); }
            return { synced: !!synced, early, body: !early && todoN === 0, todoN, listOk, part: partOk(), rest, jobOk, mind: mindOk() };
        }
        /* BÙ NGÀY: hôm nay đã xong hết mọi việc, chỉ còn thiếu số cân (cân chưa đồng bộ) thì ghi dấu "chờ cân". Hôm sau cân gửi số có giờ đo của ngày này thì sổ tự bù (xem backfillMushin). Không hiện gì trên màn hình. */
        function pendScaleCheck() {
            const K = KDriveCore;
            if (K.rawDevices().scale !== true || K.dayNoScale()) return;
            const c = dayChecks();
            if (!c.mind || !c.part || !(c.rest || c.jobOk)) return;
            const todo = (currentDirectives || []).filter(d => d.level !== 'info');
            if (todo.length !== 1 || !/Chưa có dữ liệu từ cân/.test(todo[0].title || '')) return;   // chỉ thiếu đúng cân: nếu còn thiếu đồng hồ hay gợi ý khác thì không bù
            if (window.KDDaily && KDDaily.hasLevel() && !KDDaily.list(dailyAuto).filter(k => k.st !== 'info' && k.id !== 'log').every(k => k.st === 'done')) return;
            const lm = K.getLiveMetrics(), ci = K.getCI2() || {};
            if (!(lm.sleep > 0 || ci.sleepB != null)) return;   // giấc ngủ phải có rồi
            K.notePendingScale();
        }
        function companionState() {
            const c = dayChecks();
            if (!c.synced) return 'not_synced';
            if (c.rest) return (c.body && c.part && c.listOk) ? 'mushin' : 'in_progress';   // ngày nghỉ: không việc chính, chỉ cần phần cơ thể là đạt Vô Ngã
            if (c.mind && c.body) return (c.part && c.listOk && c.jobOk) ? 'mushin' : 'in_progress';   // mọi kịch bản (máy đo hoặc tự ghi) đều lên Vô Ngã; chỉ xếp hạng và đèn xanh Radar gắn với dữ liệu thiết bị
            if (c.mind) return 'mind_ready';
            if (c.body) return 'body_ready';
            return 'in_progress';
        }
        /* Lý do trạng thái chưa lên Vô Ngã dù không còn chấm đỏ nào: để quả cầu luôn báo đỏ khi còn thiếu một thứ (cùng điều kiện với companionState) */
        const GAP_LINE = { sleep: 'Thiếu giấc ngủ. Nhập sau 5 giờ sáng.', body: 'Còn một gợi ý. Chạm chấm đỏ.', list: 'Còn việc. Chạm chấm đỏ.', part: 'Còn việc thêm buổi tối chưa làm.', job: 'Còn việc chính chưa xong.' };
        function mushinGap() {
            try {
                const c = dayChecks(); if (!c.synced) return '';
                if (!c.early && c.todoN !== 0) return 'body';
                if (!c.listOk) return 'list';
                if (!c.part) return 'part';
                if (c.rest) return c.early ? 'sleep' : '';
                if (!c.jobOk || !c.mind) return 'job';
                return c.early ? 'sleep' : '';
            } catch (e) { return ''; }
        }
        function companionLevel() {
            const st = companionState();
            if (st === 'not_synced') { return sleepNow() ? 1 : 2; }   // chưa kết nối: ban ngày (5h-22h) bạn ấy tỉnh, nháy mắt chào; chỉ ban đêm mới ngủ
            return COMP_STATE_LEVEL[st] || 2;
        }
        /* biểu cảm theo thời gian thật (áp dụng cho cả 8 nhân vật vì dùng chung 5 cấp nét mặt):
           - đến giờ ngủ: nhắm mắt buồn ngủ (kể cả khi hôm nay đã đạt Vô Ngã)
           - lần đầu mở trong buổi sáng: vừa tỉnh dậy, lim dim vài giây rồi mở mắt chào
           - vừa được vỗ về hoặc cho uống: vui vẻ vài giây */
        let compMood = { lv: 0, until: 0 }, compWake = { day: '', until: 0 }, compShownLv = 2;
        function compHappy(ms) { compMood = { lv: 4, until: Date.now() + ms }; setTimeout(() => { if (Date.now() >= compMood.until) refreshCompanion(); }, ms + 60); }
        const ORB_NIGHT = 'Đêm rồi bạn ơi, mọi việc để ngày mai nhé.';
        /* đang trong 30 phút đánh thức giữa đêm (không tính luồng người mới): chỉ việc nhà làm được, việc chính, việc thêm và Radar vẫn khóa */
        function wakeNight() { try { return !(window.kdSetupOn && kdSetupOn()) && nightNow() && !!(window.KDClock && KDClock.awakeLeft() > 0); } catch (e) { return false; } }
        function wakeOpen() { try { if (window.kdSetupOn && kdSetupOn()) return true; return !!(window.KDClock && KDClock.awakeLeft() > 0); } catch (e) { return false; } }   // đang trong 30 phút đánh thức: mọi tính năng mở như ban ngày
        function shiftKindNow() { try { return window.KDShift ? KDShift.ctx().kind : 'day'; } catch (e) { return 'day'; } }   // ca đang tính cho lúc này: day | eve | night
        /* Ban đêm mở cửa tự do: chấm đỏ, nhắc việc, hướng dẫn vẫn hoạt động như ban ngày. Chỉ im lặng khi bạn đồng hành đang ngủ thật (giờ ngủ người chơi đặt, chưa đánh thức). */
        function quietNow() { if (wakeOpen()) return false; try { return sleepNow(); } catch (e) { kdErr(e); return false; } }
        function minsToMidnight() { const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); return Math.ceil((m - n) / 60000); }
        function dayEndBucket() { const t = minsToMidnight(); return t <= 15 ? 2 : t <= 60 ? 1 : 0; }
        function dayEndLine() {     // giờ cuối trước 24:00 mà còn việc: nói nhẹ cho người nhớ ra muộn biết còn bao lâu, không giục
            if (quietNow() || !currentDirectives || softCount(currentDirectives) <= 0) return '';
            const b = dayEndBucket();
            return b === 2 ? 'Sắp hết ngày.' : b === 1 ? 'Còn chưa đầy 1 giờ.' : '';
        }
        var dayClosedAt = 0;
        function sleepNow() { try { return !!(window.KDClock && KDClock.asleep(new Date())); } catch (e) { return false; } }
        function nightNow() { try { return !!(window.KDClock && KDClock.isNight(new Date())); } catch (e) { return false; } }   // từ giờ ngủ đến 5h (kể cả đang xin thức thêm): bạn đồng hành không nhắc việc. Quả cầu bên ngoài vẫn làm việc tới 24h
        function bedInMin() { try { return window.KDClock && KDClock.bedIn ? KDClock.bedIn(new Date()) : 0; } catch (e) { return 0; } }   // còn bao nhiêu phút tới giờ ngủ (chỉ trong 30 phút cuối), ngoài ra 0
        function nightKey() { return sleepNow() + '|' + quietNow() + '|' + dayEndBucket() + '|' + (bedInMin() > 0) + '|' + nightNow(); }   // giữ nguyên thứ tự các phần đầu: nightWake đọc theo vị trí
        var lastBell = 0;
        function nightBell() {   // chuông nhỏ nhắc giờ ngủ: chỉ khi đang ở trạm điều phối, tối đa một lần mỗi phút
            try { if (Date.now() - lastBell < 60000) return; if (!document.getElementById('view-hub').classList.contains('active')) return; lastBell = Date.now(); if (window.KDSfx) KDSfx.play('bell'); } catch (e) { kdErr(e); }
        }
        function compLevelNow() {
            const now = Date.now(), st = companionState(), h = new Date().getHours(), t = dayStr();
            if (compMood.until > now) return compMood.lv;
            if (h >= 5 && h < 11 && st !== 'mushin') {                       // buổi sáng: vừa thức dậy
                if (compWake.day !== t && localStorage.getItem('kdrive_comp_wake_day') !== t) {
                    compWake = { day: t, until: now + 2600 };
                    try { localStorage.setItem('kdrive_comp_wake_day', t); } catch (e) { kdErr(e); }
                    setTimeout(refreshCompanion, 2700);
                }
                if (compWake.day === t && compWake.until > now) return 1;
            }
            if (sleepNow()) return 1;             // đến giờ ngủ: nhắm mắt, kể cả khi hôm nay đã đạt Vô Ngã (xin thức thêm thì tỉnh lại)
            return companionLevel();
        }
        (function compAlive() {
            const av = () => document.getElementById('comp-avatar');
            let raf = 0, lastX = 0, lastY = 0;
            function look() {
                raf = 0; const a = av(); if (!a || !document.getElementById('view-hub').classList.contains('active')) return;
                const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
                const dx = Math.max(-1, Math.min(1, (lastX - cx) / 220)), dy = Math.max(-1, Math.min(1, (lastY - cy) / 220));
                /* bỏ: nhân vật không còn nghiêng/dịch theo ngón tay */
            }
            document.addEventListener('pointermove', e => { lastX = e.clientX; lastY = e.clientY; if (!raf) raf = requestAnimationFrame(look); }, { passive: true });
            document.addEventListener('pointerdown', e => {
                const a = av(); if (!a || !a.contains(e.target)) return;
                a.classList.remove('poke'); void a.offsetWidth; a.classList.add('poke');
                setTimeout(() => a.classList.remove('poke'), 460);
            }, { passive: true });
            function idle() {
                const a = av();
                if (a && document.getElementById('view-hub').classList.contains('active') && !document.querySelector('.pastel-modal.active')) {
                    a.classList.remove('wiggle'); void a.offsetWidth; a.classList.add('wiggle'); setTimeout(() => a.classList.remove('wiggle'), 1050);
                }
                setTimeout(idle, 18000 + Math.random() * 17000);
            }
            setTimeout(idle, 9000);
        })();
        /* ===== ĐÁNH THỨC: giữ 2 giây vào bạn đồng hành lúc đến giờ ngủ để xin thức thêm 30 phút ===== */
        function actNightBlock(id) { return sleepNow(); }
        function nightRefreshAll() { try { refreshOrbAndBadge(); } catch (e) { refreshCompanion(); } try { paintWorkCard(); paintBedCard(); } catch (e) { kdErr(e); }
            try { const k = nightKey(); if (window.__nk !== k) { const first = window.__nk === undefined; window.__nk = k; if (!first && typeof bedFrontForce === 'function') setTimeout(bedFrontForce, 400); } } catch (e) { kdErr(e); } }
        function nightTimer() {            // hết 30 phút: bạn ấy ngáp và nhắc ngủ lại, quả cầu cũng im
            const left = window.KDClock ? KDClock.awakeLeft() : 0;
            if (left > 0) setTimeout(() => { try { if (window.KDActions && KDActions.active()) KDActions.stop('night'); } catch (e) { kdErr(e); } nightRefreshAll(); if (sleepNow()) nightBell(); }, left + 400);
        }
        (function nightWake() {
            const HOLD = 2000; let tm = 0, t0 = 0, ring = null, raf = 0, fired = false, lastSleep = nightKey();
            setInterval(() => { const n = nightKey(); if (n !== lastSleep) { const a = lastSleep.split('|'), b = n.split('|'); if (a[1] === 'false' && b[1] === 'true' && document.getElementById('view-hub').classList.contains('active')) dayClosedAt = Date.now(); if ((a[0] === 'false' && b[0] === 'true') || (a[3] === 'false' && b[3] === 'true')) nightBell(); lastSleep = n; nightRefreshAll(); } }, 20000);   // đến giờ ngủ hoặc hết giờ thức thêm khi đang mở app: tự chuyển trạng thái
            const av = () => null;   // đánh thức chỉ bằng chiếc giường (shared/kd_wake.js), không giữ vào nhân vật
            const can = () => sleepNow() && document.getElementById('view-hub').classList.contains('active') && !(window.KDActions && KDActions.active());
            function clear() { clearTimeout(tm); tm = 0; cancelAnimationFrame(raf); if (ring) { ring.remove(); ring = null; } }
            function step() { if (!ring) return; const p = Math.min(1, (Date.now() - t0) / HOLD); ring.querySelector('circle').style.strokeDashoffset = String(100 - p * 100); raf = requestAnimationFrame(step); }
            function done() {
                clear(); fired = true; if (!KDClock.wake()) { try { hubToast('Đêm nay bạn đã đánh thức đủ ' + KDClock.wakeMax + ' lần rồi, để bạn ấy ngủ nhé.'); } catch (e) { kdErr(e); } return; } try { navigator.vibrate && navigator.vibrate(30); } catch (e) { kdErr(e); }
                try { if (!(window.KDSfx && KDSfx.voice(getCompanion()))) playTapSound(700); } catch (e) { playTapSound(700); } compHappy(0); lastSleep = nightKey(); nightRefreshAll(); nightTimer();   // thức dậy rồi mới nói
            }
            function start() {
                if (tm || !can()) return; fired = false; t0 = Date.now();
                ring = document.createElement('span'); ring.className = 'act-x wake-ring'; ring.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" pathLength="100"/></svg>';
                av().appendChild(ring); step(); tm = setTimeout(done, HOLD);
            }
            function bind() {
                const a = av(); if (!a || a.dataset.nw) return; a.dataset.nw = '1';
                a.addEventListener('pointerdown', start);
                ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => a.addEventListener(ev, () => { if (!fired) clear(); }));
                a.addEventListener('contextmenu', e => e.preventDefault());
                a.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) start(); });
                a.addEventListener('keyup', e => { if ((e.key === 'Enter' || e.key === ' ') && !fired) clear(); });
                a.addEventListener('click', e => { if (fired) { fired = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);   // giữ đủ 2 giây thì không mở bảng chăm sóc
            }
            bind(); document.addEventListener('DOMContentLoaded', bind); nightTimer();
            let wkMin = -1, wkWas = false; setInterval(() => { try { if (!wakeOpen()) { if (wkWas) { wkWas = false; nightRefreshAll(); } wkMin = -1; return; } wkWas = true; const m = Math.ceil(KDClock.awakeLeft() / 60000); if (m !== wkMin) { wkMin = m; refreshCompanion(); } } catch (e) { kdErr(e); } }, 5000);   // câu canh giờ cập nhật số phút
            window.addEventListener('kd-wake', () => { try { compHappy(0); } catch (e) { kdErr(e); } lastSleep = nightKey(); nightRefreshAll(); nightTimer(); });   // bảng Đánh thức vừa đánh thức xong
        })();

        /* ===== LÀM THÊM (chỉ sinh viên): chọn thêm một việc nhẹ, ca từ lúc tan học đến 23:00, bấm "Làm thêm" để hoàn thành ===== */
        const PART_JOBS = ['tea', 'driver', 'livestream', 'security', 'community'], PART_WIN_OLD = null;
        /* Việc thêm cho mọi nghề (trừ học sinh): sinh viên chọn 1 trong 4; người làm việc chính Cộng đồng chọn trà sữa, livestream, shipper, bảo vệ; mọi việc chính còn lại chỉ có Cộng đồng. */
        function partOptions() {
            return [];   /* đã bỏ việc phụ: chỉ còn việc chính và việc nhà */
            try {
                if (!workChosen()) return []; const id = workId();
                if (id === 'school') return [];
                if (id === 'uni') return ['tea', 'driver', 'livestream', 'community'];
                if (id === 'community') return ['tea', 'livestream', 'driver', 'security'];
                return ['community'];
            } catch (e) { return []; }
        }
        function flowFinished() { try { const f = localStorage.getItem('kdrive_flow'); return !f || f === 'done'; } catch (e) { return true; } }
        function canPart() { try { const o = partOptions(); if (!o.length) return false; return isUni() || flowFinished(); } catch (e) { return false; } }
        function partWin(id) { return (id || partId()) === 'community' ? [300, 1380] : [1080, 1380]; }   /* làm thêm buổi tối 18:00 đến 23:00; Cộng đồng mở cả ngày sau khi nhận lương việc chính */
        function partTag() { return partId() === 'community' ? 'còn việc cộng đồng' : 'còn việc thêm buổi tối'; }
        function isUni() { try { return workChosen() && workId() === 'uni'; } catch (e) { return false; } }
        function partId() { try { const v = localStorage.getItem('kdrive_parttime'); return (PART_JOBS.indexOf(v) >= 0 && partOptions().indexOf(v) >= 0) ? v : ''; } catch (e) { return ''; } }
        function partComGate() { try { return !!(kdIsRestDay() || weekendOff() || KD.workClosed()); } catch (e) { return false; } }
        function partLuan() { try { const t = (window.kdDayDate ? kdDayDate() : new Date()).toDateString(); return ['thuy', 'hoa', 'phong'].map(k => localStorage.getItem('p2_' + k + '_luan_score_date') === t); } catch (e) { return [false, false, false]; } }
        function partUrl() { const d = partLuan(), pg = ['test_thuy_luan.html', 'test_hoa_luan.html', 'test_phong_luan.html'], i = d.indexOf(false); return 'Test nhanh/' + (i < 0 ? 'bao_cao_tong_hop.html' : pg[i]); }
        function partDoneToday() { try { if (localStorage.getItem('kd_part_done') === dayStr(window.kdDayDate ? kdDayDate() : new Date())) return true; return !!(partId() && window.KD && KD.dayLog && KD.dayLog().part); } catch (e) { return false; } }   /* nhận lương việc thêm (sổ Coin ghi 'part') là khóa luôn tới mai */
        function partOffToday() { try { const w = workById(partId()); return !!(w && w.off && w.off.indexOf(shiftNow().D.getDay()) >= 0 && localStorage.getItem('kd_work_hours') !== 'off'); } catch (e) { return false; } }
        function partNeeded() { return canPart() && !!partId() && !partOffToday() && shiftKindNow() !== 'eve'; }   /* làm ca tối thì hôm đó không làm việc thêm */
        function partOk() { return !partNeeded() || partDoneToday(); }   // đã đăng ký làm thêm thì phải làm xong mới đạt Vô Ngã
        /* việc thêm chỉ nhận được khi đủ 7 ngày Vô Ngã (lúc nhận Kairos); ai đã có việc thêm từ trước thì giữ nguyên. Cùng cách đếm với trang báo cáo (kể cả chế độ thử KD_TEST_RICH). */
        const PART_NEED_VN = 3;   /* việc thêm mở sau 3 ngày Vô Ngã (cộng dồn) */
        function vnDaysHub() { let t = 0; try { t = KDriveCore.vnDays(); } catch (e) { kdErr(e); } let nr = false; try { nr = localStorage.getItem('kd_dev_norich') === '1'; } catch (e) { kdErr(e); } return (window.KD_TEST_RICH && !nr) ? Math.max(t, 99) : t; }
        function partUnlocked() { try { return !!partId() || vnDaysHub() >= PART_NEED_VN; } catch (e) { return false; } }
        window.kdShiftUnlocked = function () { try { return vnDaysHub() >= 7; } catch (e) { return false; } };   /* ca tối, ca đêm vẫn mở sau 7 ngày Vô Ngã (không đổi theo việc thêm) */   /* ca tối, ca đêm mở cùng Kairos và việc thêm: đủ 7 ngày Vô Ngã */
        /* hộp cần quyết định: bấm ra ngoài không đóng, chỉ rung nhẹ nhắc chọn một nút */
        function popNudge(ov) { try { const c = ov && (ov.querySelector('.modal-card,.pt-c,.co-panel,.kds') || ov.firstElementChild); if (c && c.animate) c.animate([{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '7px 0' }, { translate: '-4px 0' }, { translate: '0 0' }], { duration: 280, easing: 'ease-out' }); } catch (e) { kdErr(e); } }
        function partUnlockCheck() {   /* đủ 7 ngày Vô Ngã: bảng nhận việc thêm tự hiện lại đúng một lần */
            try {
                if (!canPart() || !partOptions().length || partId() || !partUnlocked()) return; if (localStorage.getItem('kd_part_unlock_seen') === '1') return;
                if (flowOn() || sleepNow() || document.getElementById('pt-ov') || document.querySelector('.kdcf-ov, #kdrf, #mg-ov:not([hidden])')) return;
                partPick();
            } catch (e) { kdErr(e); }
        }
        function partState() {
            if (!canPart()) return 'hide'; if (!partId()) return partUnlocked() ? 'none' : 'lock';
            return partDoneToday() ? 'done' : 'open';   /* chỉ khóa theo 7 ngày Vô Ngã; làm lại nhiều lần, coin chỉ nhận một lần mỗi ngày */
        }
        function partLockLeft() { return 0; try { const v = localStorage.getItem('kd_part_since'); if (!v || !partId()) return 0; const a = v.split('-'); return Math.max(0, new Date(+a[0], +a[1] - 1, +a[2] + 7).getTime() - Date.now()); } catch (e) { return 0; } }
        function partCss() {
            if (document.getElementById('pt-css')) return; const s = document.createElement('style'); s.id = 'pt-css';
            s.textContent = '.pt-bar{display:flex;gap:8px;align-items:center;margin:10px 14px 0}.pt-bar[hidden]{display:none}.pt-bar .pt-main{flex:1;min-width:0;border:0;border-radius:999px;padding:13px 14px;font:800 14px/1.2 inherit;font-family:inherit;color:#3a2300;background:linear-gradient(180deg,#ffe08a,#f2b84b);box-shadow:0 4px 14px rgba(242,184,75,.3);text-wrap:balance}.pt-bar .pt-main:disabled{background:rgba(255,255,255,.14);color:rgba(255,255,255,.75);box-shadow:none}.pt-bar .pt-chg{flex:0 0 auto;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;border-radius:999px;padding:12px 14px;font:700 12px/1 inherit;font-family:inherit}' +
                '#pt-ov{position:fixed;inset:0;z-index:9640;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,3,20,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}#pt-ov .pt-c{width:min(100%,380px);max-height:88vh;overflow:auto;border-radius:24px;padding:18px;background:linear-gradient(180deg,#2a1a6e,#16103f);border:1px solid rgba(190,170,255,.35);color:#fff;font-family:inherit}#pt-ov h3{margin:0 0 4px;font-size:18px}#pt-ov p{margin:0 0 12px;color:#d7ccff;font-size:13px;line-height:1.45;text-wrap:balance}#pt-ov .pt-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}#pt-ov .pt-o{border:1.5px solid rgba(190,170,255,.3);background:rgba(255,255,255,.07);border-radius:16px;padding:0 0 8px;color:#fff;font:800 13px/1.2 inherit;font-family:inherit;overflow:hidden}#pt-ov .pt-o span{display:block;height:74px;margin-bottom:6px}#pt-ov .pt-o span svg{width:100%;height:100%;display:block}#pt-ov .pt-o.sel{border-color:#ffd36b;background:rgba(255,211,107,.14)}#pt-ov .pt-ok{width:100%;margin-top:14px;border:0;border-radius:999px;padding:14px;font:800 15px/1 inherit;font-family:inherit;color:#3a2300;background:linear-gradient(180deg,#fff0a8,#ffc93c 52%,#ff9a1f);box-shadow:0 10px 24px rgba(255,170,40,.5),0 0 22px rgba(255,205,80,.4),inset 0 2px 0 rgba(255,255,255,.65),inset 0 -5px 0 rgba(160,80,0,.28);text-shadow:0 1px 0 rgba(255,255,255,.4);transition:transform .15s,opacity .2s}#pt-ov .pt-ok:active:not(:disabled){transform:scale(.97)}#pt-ov .pt-ok:disabled{opacity:.55;background:rgba(255,255,255,.12);color:rgba(255,255,255,.72);box-shadow:none;text-shadow:none}#pt-ov .pt-o:last-child:nth-child(odd){grid-column:1/-1;justify-self:center;width:calc(50% - 5px)}#pt-ov .pt-x{width:100%;margin-top:8px;border:0;background:none;color:#d7ccff;font:700 13px/1 inherit;font-family:inherit;padding:8px}';
            document.head.appendChild(s);
        }
        /* ===== THẺ VIỆC THÊM GỌN (chỉ giao diện: vòng %, tên, dấu ?, thanh 3 nấc, nút). Mở khóa, tiến độ, chuyển thẻ giữ nguyên ===== */
        let pcTipT = 0, pcBub = false;
        function pcTip(on) {
            const t = document.getElementById('pc-tip'); if (!t) return; clearTimeout(pcTipT);
            if (!on) { t.classList.remove('show'); return; }
            try { const q = document.getElementById('pc-q').getBoundingClientRect(), b = t.getBoundingClientRect(); const x = (q.left + q.width / 2) - b.left - 6; t.style.setProperty('--tx', Math.max(14, Math.min(b.width - 30, x)) + 'px'); } catch (e) { kdErr(e); }
            try { pcTipFit(t); } catch (e) { kdErr(e); } t.classList.add('show'); pcTipT = setTimeout(() => t.classList.remove('show'), 3500);
        }
        function pcQ() { const t = document.getElementById('pc-tip'); playTapSound(700); pcTip(!(t && t.classList.contains('show'))); }
        function pcAct() { if (pcBub) { playTapSound(700); pcTip(true); } else partGo(); }
        function pcPages() { const car = document.getElementById('wcar'); return car ? Array.from(car.children).filter(x => !x.hidden && x.classList.contains('pc')) : []; }
        function pcStep(car) { return car.clientWidth + (parseFloat(getComputedStyle(car).columnGap) || 0); }
        function pcGo(k) { const car = document.getElementById('wcar'); if (car) car.scrollTo({ left: k * pcStep(car), behavior: 'smooth' }); }
        function pcNav(d, el) { const pg = el && el.closest ? el.closest('.pc') : null, ps = pcPages(), i = ps.indexOf(pg), k = i + d; if (i < 0 || k < 0 || k >= ps.length) return; playTapSound(700); pcGo(k); }
        function pcNavSync() {
            const ps = pcPages(), car = document.getElementById('wcar'); if (!car) return;
            ps.forEach((pg, i) => { const d = pg.querySelector('.pc-dots'); if (!d) return; while (d.children.length < ps.length) d.appendChild(Object.assign(document.createElement('span'), { className: 'dot' })); while (d.children.length > ps.length) d.removeChild(d.lastChild); Array.from(d.children).forEach((x, k) => x.classList.toggle('on', k === i)); const b = pg.querySelectorAll('.pc-nb'); if (b[0]) b[0].classList.toggle('end', i === 0); if (b[1]) b[1].classList.toggle('end', i === ps.length - 1); });
            if (!car.__pcd) { car.__pcd = 1; car.addEventListener('click', e => { const dot = e.target.closest && e.target.closest('.pc-dots .dot'); if (!dot) return; const k = Array.from(dot.parentNode.children).indexOf(dot); playTapSound(700); pcGo(k); }); }
        }
        /* tên thẻ luôn một dòng: thu nhỏ chữ cho vừa; dài quá thì tên trải rộng cả hàng trên, nút xuống hàng dưới */
        function pcFit(card) {
            try {
                const t = card && card.querySelector('.pc-ttl'); if (!t || !card.offsetWidth) return;
                const fits = () => t.scrollWidth <= t.clientWidth + 0.5; card.classList.remove('long'); let s = 16; t.style.fontSize = s + 'px';
                while (s > 13.5 && !fits()) { s -= 0.5; t.style.fontSize = s + 'px'; }
                if (!fits()) { card.classList.add('long'); s = 16; t.style.fontSize = s + 'px'; while (s > 12 && !fits()) { s -= 0.5; t.style.fontSize = s + 'px'; } }
            } catch (e) { kdErr(e); }
        }
        try { document.addEventListener('DOMContentLoaded', () => { try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => pcFitAll()); window.addEventListener('resize', () => pcFitAll()); } catch (e) { kdErr(e); } }); } catch (e) { kdErr(e); }
        function ftFit() { try { const a = document.querySelector('.system-footer a'); if (!a) return; a.style.fontSize = ''; a.style.letterSpacing = ''; const p = a.parentNode; let s = parseFloat(getComputedStyle(a).fontSize) || 9.5, ls = parseFloat(getComputedStyle(a).letterSpacing) || 0; while (a.scrollWidth > p.clientWidth + 0.5 && (ls > 0 || s > 6.5)) { if (ls > 0) { ls = Math.max(0, ls - 0.1); a.style.letterSpacing = ls + 'px'; } else { s -= 0.25; a.style.fontSize = s + 'px'; } } } catch (e) { kdErr(e); } }
        function pcFitAll() { ftFit(); document.querySelectorAll('#wcar .pc-card').forEach(pcFit); }
        function pcTipFit(t) { t.style.whiteSpace = 'nowrap'; let s = 13; t.style.fontSize = s + 'px'; while (s > 11.5 && t.scrollWidth > t.clientWidth + 0.5) { s -= 0.5; t.style.fontSize = s + 'px'; } if (t.scrollWidth > t.clientWidth + 0.5) { t.style.whiteSpace = 'normal'; t.style.fontSize = '13px'; } }
        /* thẻ Việc chính / Phòng ngủ: chỉ vẽ lại từ số liệu có sẵn, bấm nút = bấm nút cũ (đã ẩn) */
        const PCX = {};
        function pcTipX(p, on) {
            const t = document.getElementById(p + '-tip'); if (!t) return; clearTimeout(PCX[p].t);
            if (!on) { t.classList.remove('show'); return; }
            try { pcTipFit(t); const q = document.getElementById(p + '-q').getBoundingClientRect(), b = t.getBoundingClientRect(); const x = (q.left + q.width / 2) - b.left - 6; t.style.setProperty('--tx', Math.max(14, Math.min(b.width - 30, x)) + 'px'); } catch (e) { kdErr(e); }
            t.classList.add('show'); PCX[p].t = setTimeout(() => t.classList.remove('show'), 3500);
        }
        function pcQx(p) { const t = document.getElementById(p + '-tip'); playTapSound(700); pcTipX(p, !(t && t.classList.contains('show'))); }
        function pcActx(p) { const o = PCX[p]; if (!o) return; if (o.bub) { playTapSound(700); pcTipX(p, true); } else { try { o.go(); } catch (e) { kdErr(e); } } }
        function pcCenter(bid, gid, pct, purple) {   /* chỉ hiện % khi đã có tiến độ; mới mở thì "Mới"; còn khóa thì ổ khóa */
            const b = document.getElementById(bid), g = document.getElementById(gid); if (!b) return;
            if (pct > 0) { b.textContent = pct + '%'; if (g) g.style.display = ''; }
            else if (!purple) { b.textContent = 'Mới'; if (g) g.style.display = ''; }
            else { b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffe08a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'; if (g) g.style.display = 'none'; }
        }
        function pcPaintX(p, o) {   /* o: title, pct, n, purple, tick, label, tip, aria, bub, go */
            const card = document.getElementById(p + '-card'); if (!card) return; PCX[p] = PCX[p] || {}; PCX[p].bub = o.bub; PCX[p].go = o.go;
            card.classList.toggle('ok', !o.purple);
            document.getElementById(p + '-title').textContent = o.title;
            const arc = document.getElementById(p + '-arc'); if (arc) arc.style.strokeDashoffset = String(157 - 157 * Math.max(0, Math.min(100, o.pct)) / 100);
            document.querySelectorAll('#' + p + '-seg i').forEach((e, k) => e.classList.toggle('on', k < o.n));
            document.getElementById(p + '-gem').innerHTML = o.tick
                ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#052e16" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
                : '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#3b1e00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
            pcCenter(p + '-pct', p + '-gem', o.pct, o.purple);
            const ct = document.getElementById(p + '-act'); ct.innerHTML = '<span>' + o.label + '</span>'; ct.setAttribute('aria-label', o.aria || o.label);
            const tip = document.getElementById(p + '-tip'); if (tip) tip.textContent = o.tip;
            pcFit(card); pcNavSync();
        }
        function pcPaint(st, left, pct, live, cta) {
            const lockd = st === 'lock' || st === 'gate', purple = lockd || st === 'eve' || st === 'off' || st === 'late' || st === 'wait';
            let n = 0;
            if (st === 'lock') { try { n = Math.min(3, vnDaysHub()); } catch (e) { kdErr(e); } pct = Math.round(n / 3 * 100); }
            else if (st === 'done' || st === 'late') n = 3; else { try { n = partLuan().filter(Boolean).length; } catch (e) { kdErr(e); } }
            const card = document.getElementById('pc-card'); if (!card) return;
            try { pcFit(document.getElementById('pc-card')); pcNavSync(); } catch (e) { kdErr(e); }
            card.classList.toggle('ok', !lockd); pcBub = purple;
            const arc = document.getElementById('pc-arc'); if (arc) arc.style.strokeDashoffset = String(157 - 157 * Math.max(0, Math.min(100, pct)) / 100);
            document.querySelectorAll('#pc-seg i').forEach((e, k) => e.classList.toggle('on', k < n));
            document.getElementById('pc-gem').innerHTML = lockd
                ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#3b1e00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
                : '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#052e16" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
            pcCenter('part-pct', 'pc-gem', pct, purple);
            const lab = purple ? 'Chi tiết' : (st === 'open' ? 'Vào ngay' : st === 'done' ? 'Làm lại' : 'Chọn việc');
            const ct = document.getElementById('part-cta'); ct.innerHTML = '<span>' + lab + '</span>'; ct.setAttribute('aria-label', purple ? 'Chi tiết: ' + left : cta);
            const tip = document.getElementById('pc-tip'); if (tip) tip.textContent = purple ? left : 'Đã mở khóa việc thêm. ' + left;
            const c = document.getElementById('card-part'); if (c) c.setAttribute('aria-label', 'Việc thêm: ' + live + '. ' + left);
        }
        /* Thẻ việc thêm nằm bên trái thẻ việc chính. Bấm vào ca: tráo sang việc thêm, chạy lại 3 bài y như việc chính (tên bài theo việc thêm), xong thì trả lại việc chính. */
        function partGo() {
            const st = partState();
            if (st === 'lock') { playTapSound(700); try { KD.toast(partMsg('lock')); } catch (e) { kdErr(e); } return; }
            if (st === 'none') { partPick(); return; }
            if (st === 'wait' || st === 'open' || st === 'done') { const g = workGate(); if (g) { const n = Math.max(1, g.total - g.done), body = 'Làm xong ' + n + ' việc thể lực để vào việc thêm.'; if (window.KDConfirm) KDConfirm.ask({ title: 'Chưa thể vào việc thêm', body, icon: 'briefcase', tone: 'gold', ok: 'Làm ngay', cancel: 'Để sau', onOk: () => openTasksPopup() }); else { try { KD.toast(body); } catch (e) { kdErr(e); } } return; } }
            if (st !== 'open' && st !== 'done') { try { KD.toast(partMsg(st)); } catch (e) { kdErr(e); } return; }
            playTapSound(820); const url = partUrl(), pj = partId(); if (!pj) return;
            const go = () => { try { localStorage.setItem('p2_kdrive_workplace', pj); sessionStorage.setItem('kd_lane', 'part'); } catch (e) { kdErr(e); } window.location.href = url; };
            go();
        }
        function partMsg(st) { const f = window.KDShift ? KDShift.fmt : (x => x); return { lock: 'Việc thêm mở khóa khi đạt 3 ngày Vô Ngã', eve: 'Hôm nay bạn làm ca tối nên không làm việc thêm', wait: 'Mở lúc ' + f(partWin()[0]), done: 'Mai làm tiếp', late: 'Việc thêm hôm nay đã qua', gate: 'Xong việc chính để mở', off: 'Hôm nay nghỉ việc thêm' }[st] || ''; }
        function paintPartBar() {
            const c = document.getElementById('card-part'); if (!c) return;
            const st = partState(), show = st !== 'hide'; c.hidden = !show;
            const dots = document.getElementById('wc-dots'); if (dots) { const n = show ? 3 : 2; while (dots.children.length < n) dots.insertBefore(document.createElement('i'), dots.firstChild); while (dots.children.length > n) dots.removeChild(dots.firstChild); }
            try { window.__navUpd && window.__navUpd(); pcNavSync(); } catch (e) { kdErr(e); }
            if (!show) { window.__partInit = 0; return; }
            partCss(); const w = workById(partId()), f = window.KDShift ? KDShift.fmt : (x => x), W = partWin();
            const art = document.getElementById('wc-art-part'), key = (w ? w.id : '') + '|' + st; if (art && art.dataset.k !== key) { art.dataset.k = key; art.innerHTML = (!w || w.id === 'community') ? compWorkArt(compWork() || { world: 'hero' }) : (KDWorkChar_ok(w) ? KDWorkChar.svg(w.id, 'card') : w.art());   /* chưa chọn hoặc Cộng đồng: dùng ảnh phố đẹp như thẻ Việc chính */ }
            document.getElementById('part-title').textContent = w ? w.name : 'Việc thêm';
            const m = new Date().getHours() * 60 + new Date().getMinutes(); let live = 'Đang mở cửa', left = '', pct = 0, cta = 'Bắt đầu ca việc thêm';
            if (st === 'lock') { live = 'Chưa mở'; left = 'Mở khóa khi đạt 3 ngày Vô Ngã'; cta = 'Chưa mở'; }
            else if (st === 'none') { live = 'Chưa có việc thêm'; left = 'Chọn một việc nhẹ sau việc chính'; cta = 'Chọn việc thêm'; }
            else if (st === 'eve') { live = 'Hôm nay làm ca tối'; left = 'Ca tối thì không làm việc thêm'; cta = 'Không làm việc thêm hôm nay'; }
            else if (st === 'off') { live = 'Hôm nay nghỉ'; left = 'Mai làm lại'; cta = 'Hôm nay nghỉ'; }
            else if (st === 'done') { live = 'Đã nhận coin hôm nay'; left = 'Làm lại được, không thêm coin'; pct = 100; cta = 'Làm lại việc thêm'; }
            else if (st === 'gate') { live = 'Chờ nhận lương'; left = 'Nhận lương việc chính để mở'; cta = 'Chưa mở'; }
            else if (st === 'wait') { live = 'Chưa tới giờ'; left = 'Hôm nay làm từ ' + f(W[0]) + ' đến ' + f(W[1]); cta = 'Mở lúc ' + f(W[0]); }
            else if (st === 'late') { live = 'Hết giờ việc chính'; left = 'Hẹn mai'; pct = 100; cta = 'Hẹn bạn ngày mai'; }
            else if (partId() === 'community') { const d0 = partLuan().filter(Boolean).length; left = d0 > 0 ? (d0 === 3 ? 'Xong 3/3 bài, nhận lương nhé' : 'Xong ' + d0 + '/3 bài hôm nay') : 'Làm cả ngày hôm nay'; pct = Math.round(d0 / 3 * 100); }
            else { const d0 = partLuan().filter(Boolean).length; left = d0 > 0 ? (d0 === 3 ? 'Xong 3/3 bài, nhận lương nhé' : 'Xong ' + d0 + '/3 bài hôm nay') : 'Còn ' + Math.floor((W[1] - m) / 60) + ' giờ ' + String((W[1] - m) % 60).padStart(2, '0') + ' phút đến hết ca'; pct = Math.max(0, Math.min(100, Math.round((m - W[0]) / Math.max(1, W[1] - W[0]) * 100))); }
            const lv = document.getElementById('part-live'); lv.innerHTML = '<i></i>' + live; lv.classList.toggle('off', st !== 'open');
            document.getElementById('part-left').textContent = left; document.getElementById('part-pct').textContent = pct + '%'; document.getElementById('part-ring').style.setProperty('--p', pct + '%');
            const ct = document.getElementById('part-cta'); ct.textContent = cta; c.classList.toggle('closed', st !== 'open'); try { pcPaint(st, left, pct, live, cta); } catch (e) { kdErr(e); }
            const sw = document.getElementById('part-swap'); if (sw) sw.style.display = (st === 'none' || st === 'lock' || partLockLeft() > 0) ? 'none' : '';
            const car = document.getElementById('wcar'); if (car && !window.__partRO && window.ResizeObserver) { window.__partRO = 1; let _w = car.clientWidth; new ResizeObserver(() => { if (car.clientWidth !== _w) { _w = car.clientWidth; try { paintPartBar(); } catch (e) { kdErr(e); } } }).observe(car); }
            if (car && !window.__partInit && car.clientWidth > 0) { window.__partInit = 1; car.scrollLeft = car.clientWidth; }
        }
        function partPick(after, force) {
            const fin = () => { if (typeof after === 'function') setTimeout(after, 1100); };
            if (!(force ? partOptions().length > 0 : canPart()) || document.getElementById('pt-ov')) { fin(); return; }
            if (partId() && partLockLeft() > 0) { const d = Math.ceil(partLockLeft() / 864e5); try { KD.toast('Bạn đã chốt việc thêm. Đổi được sau ' + d + ' ngày nữa'); } catch (e) { kdErr(e); } return; }
            partCss(); const opts = partOptions(); let pick = partId() || (opts.length === 1 ? opts[0] : ''); const ov = document.createElement('div'); ov.id = 'pt-ov';
            const locked = !partUnlocked(); if (!locked) { try { localStorage.setItem('kd_part_unlock_seen', '1'); } catch (x) {} }
            const hasCom = opts.indexOf('community') >= 0, hasEve = opts.some(id => id !== 'community');
            const intro = locked ? 'Đạt 3 ngày Vô Ngã để mở việc thêm.' : 'Nhận thêm Coin mỗi ngày.';
            ov.innerHTML = '<div class="pt-c" role="dialog" aria-modal="true" aria-label="Việc thêm"><h3>Việc thêm</h3><p>' + intro + '' + '</p><div class="pt-g">' + opts.map(id => { const w = workById(id); return '<button type="button" class="pt-o' + (id === pick ? ' sel' : '') + '" data-id="' + id + '"><span>' + workArt(w) + '</span>' + ({ tea: 'Quán trà sữa', driver: 'Giao hàng nhanh', security: 'Bảo vệ ban đêm', community: 'Việc cộng đồng' }[id] || w.name) + '</button>'; }).join('') + '</div><button type="button" class="pt-ok"' + ((pick && !locked) ? '' : ' disabled') + '>' + (locked ? 'Chưa mở' : (pick ? 'Nhận việc này' : 'Chọn một công việc')) + '</button><button type="button" class="pt-x">' + (locked ? 'Để sau' : 'Để sau (Chỉ làm việc chính)') + '</button></div>';
            document.body.appendChild(ov);
            ov.addEventListener('click', e => {
                const o = e.target.closest('.pt-o'); if (o) { pick = o.dataset.id; ov.querySelectorAll('.pt-o').forEach(b => b.classList.toggle('sel', b === o)); if (!locked) { const ok = ov.querySelector('.pt-ok'); ok.disabled = false; ok.textContent = 'Nhận việc này'; } playTapSound(760); return; }
                if (e.target.closest('.pt-ok') && pick && !locked) {
                    try { localStorage.setItem('kdrive_parttime', pick); const d = new Date(); localStorage.setItem('kd_part_since', d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()); } catch (x) {}
                    ov.remove(); playTapSound(840); const k = document.getElementById('pt-bar'); if (k) k.dataset.k = ''; paintPartBar(); try { refreshCompanion(); } catch (x) {} try { KD.toast('Đã nhận việc thêm'); } catch (x) {} fin(); return;
                }
                if (e.target.closest('.pt-x')) { ov.remove(); fin(); } else if (e.target === ov) popNudge(ov);
            });
        }
        setInterval(partUnlockCheck, 20000); setTimeout(partUnlockCheck, 4500); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(partUnlockCheck, 1500); });
        setInterval(() => { try { paintPartBar(); } catch (e) { kdErr(e); } }, 15000); [500, 1200, 2500].forEach(t => setTimeout(() => { try { paintPartBar(); } catch (e) { kdErr(e); } }, t)); document.addEventListener('DOMContentLoaded', () => { try { paintPartBar(); } catch (e) { kdErr(e); } });
        { const _pwc = paintWorkCard; paintWorkCard = function () { const r = _pwc.apply(this, arguments); try { paintPartBar(); } catch (e) { kdErr(e); } return r; }; }
        /* ===== HÀNH ĐỘNG: nhảy, hát, chơi DJ + chớp mắt ===== */
        function fxLow() { try { return localStorage.getItem('kdrive_fx_low') === '1'; } catch (e) { return false; } }
        /* ===== THỜI TIẾT: nút nhỏ + bảng chọn tỉnh (nền vẽ ở shared/kd_weather.js) ===== */
        function wxIcon(k) {
            const o = 'fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
            const SUN = '#FFC94A', CL = '#DCE8FF', RN = '#6EC1FF';
            const cl = (d, y) => '<path d="' + d + '" fill="' + CL + '" fill-opacity=".3" stroke="' + CL + '"' + (y ? ' transform="translate(0 ' + y + ')"' : '') + '/>';
            const rays = (d) => '<path d="' + d + '" stroke="' + SUN + '"/>';
            const p = {
                clear: '<circle cx="12" cy="12" r="4.4" fill="' + SUN + '" fill-opacity=".35" stroke="' + SUN + '"/>' + rays('M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7'),
                partly: '<circle cx="8.6" cy="8.6" r="3.1" fill="' + SUN + '" fill-opacity=".35" stroke="' + SUN + '"/>' + rays('M8.6 2.6v1.4M2.6 8.6H4M4.4 4.4l1 1M12.8 4.4l-1 1') + cl('M9 20h8.2a3.2 3.2 0 0 0 .3-6.4 4.5 4.5 0 0 0-8.6 1.3A2.6 2.6 0 0 0 9 20z'),
                overcast: cl('M7 18.5h9.5a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 7 18.5z'),
                drizzle: cl('M7 14h9.5a3.3 3.3 0 0 0 .4-6.6 4.7 4.7 0 0 0-9 1.1A2.8 2.8 0 0 0 7 14z') + '<path d="M9 17.5v1.8M13 17.5v1.8" stroke="' + RN + '"/>',
                rain: cl('M7 13.5h9.5a3.3 3.3 0 0 0 .4-6.6 4.7 4.7 0 0 0-9 1.1A2.8 2.8 0 0 0 7 13.5z') + '<path d="M8.5 16.5l-1 3.2M12.5 16.5l-1 3.2M16.5 16.5l-1 3.2" stroke="' + RN + '"/>',
                thunder: cl('M7 13h9.5a3.3 3.3 0 0 0 .4-6.6 4.7 4.7 0 0 0-9 1.1A2.8 2.8 0 0 0 7 13z') + '<path d="M12.8 13.4l-2.6 4h3l-2 3.8" fill="' + SUN + '" fill-opacity=".4" stroke="' + SUN + '"/>',
                fog: cl('M7 11.5h9.5a3.3 3.3 0 0 0 .4-6.6 4.7 4.7 0 0 0-9 1.1A2.8 2.8 0 0 0 7 11.5z') + '<path d="M4 15h16M6.5 18.5h11" stroke="' + CL + '" stroke-opacity=".75"/>'
            };
            return '<svg viewBox="0 0 24 24" ' + o + ' aria-hidden="true">' + (p[k] || p.partly) + '</svg>';
        }
        /* WeatherState tập trung: một nơi gom dữ liệu thời tiết cho capsule, chú thích và Cài đặt.
           Chưa chọn tỉnh, chưa tải xong hoặc mất mạng: tên hiện "Hà Nội", nhiệt độ hiện "--". Không bịa số. */
        const WeatherState = {
            read() {
                if (!window.KDWeather) return { name: 'Hà Nội', temp: null, kind: 'partly', chosen: false, live: false, label: '' };
                const s = KDWeather.state(), pv = KDWeather.province();
                const live = (s.src === 'live' || s.src === 'test') && s.temp != null;
                return { name: pv ? pv.name : 'Hà Nội', temp: live ? s.temp : null, kind: (s.src === 'none') ? 'partly' : s.kind, chosen: !!pv, live, label: s.src === 'none' ? '' : KDWeather.label() };
            },
            text() { const w = this.read(); return w.name + ' · ' + (w.temp != null ? w.temp : '--') + '°C'; }
        };
        function paintWxChip() {
            const b = document.getElementById('wx-cap'); if (!b) return;
            const w = WeatherState.read();
            document.getElementById('wx-cap-ic').innerHTML = wxIcon(w.kind);
            b.className = 'wx-cap wx-' + w.kind;
            document.getElementById('wx-cap-tx').textContent = (w.temp != null ? w.temp : '--') + '°C · ' + w.name;   /* số độ đứng trước để không bị cắt */
            b.setAttribute('aria-label', 'Thời tiết: ' + WeatherState.text());
            ['set-wx-ic','wx-modal-ic'].forEach(i => { const e = document.getElementById(i); if (e) e.innerHTML = wxIcon(w.kind); }); const sb = document.getElementById('set-wx-val'); if (sb) sb.textContent = WeatherState.text();
        }
        let wxTipT = 0;
        function wxCapTap(e) {
            if (e) e.stopPropagation();
            const t = document.getElementById('wx-tip'), w = WeatherState.read();
            t.textContent = !w.chosen ? 'Chưa chọn tỉnh · vào Cài đặt' : (w.live ? (w.label || 'Đang cập nhật') : 'Đang cập nhật');
            t.classList.add('on'); clearTimeout(wxTipT);
            wxTipT = setTimeout(() => t.classList.remove('on'), 1500);
        }
        function paintWxModal() {
            if (!window.KDWeather) return;
            const s = KDWeather.state(), pv = KDWeather.province(), sel = document.getElementById('wx-prov');
            if (sel.options.length < 2) sel.insertAdjacentHTML('beforeend', KDWeather.provinces.map(p => '<option value="' + p.id + '">' + p.name + '</option>').join(''));
            sel.value = pv ? pv.id : '';
            document.getElementById('wx-on').checked = KDWeather.enabled();
            const hd = document.getElementById('wx-head'), ds = document.getElementById('wx-desc');
            const season = KDWeather.seasonName();
            if (s.src === 'live' || s.src === 'test') {
                hd.textContent = (s.src === 'test' ? 'Đang thử: ' : '') + KDWeather.label() + (s.temp != null ? ', ' + s.temp + ' độ' : '');
                ds.textContent = (pv ? pv.name + '. ' : '') + (season ? 'Đang là ' + season.toLowerCase() + '.' : '');
            } else if (s.src === 'sim') {
                /* Trời mô phỏng: nói thẳng là chưa phải thời tiết thật, để không ai hiểu nhầm nền đang theo trời ngoài kia. */
                hd.textContent = KDWeather.label() + ' (trời theo mùa)';
                ds.textContent = 'Thời tiết đang tắt.'
                    + (season ? '. Đang là ' + season.toLowerCase() : '') + '.';
            } else if (pv) {
                hd.textContent = pv.name;
                ds.textContent = 'Chưa lấy được thời tiết' + (season ? ' (' + season.toLowerCase() + ')' : '') + ', có mạng sẽ tự cập nhật.';
            } else {
                hd.textContent = 'Chưa chọn tỉnh';
                ds.textContent = 'Chọn tỉnh, thành của bạn.';
            }
            document.getElementById('wx-test').hidden = !KDWeather.test;
            if (KDWeather.test) {
                let f = null; try { f = JSON.parse(localStorage.getItem('kdrive_wx_force') || 'null'); } catch (e) { kdErr(e); }
                document.getElementById('wx-f-kind').value = f && f.kind || '';
                document.getElementById('wx-f-wind').value = f && f.wind != null ? String(f.wind) : '-1';
                document.getElementById('wx-f-season').value = f && f.season || '';
                document.getElementById('wx-f-temp').value = f && f.temp != null ? String(f.temp) : '';
            }
        }
        function openWeather() { playTapSound(700); paintWxModal(); showModal('modal-weather'); }
        /* Thời tiết là chỗ duy nhất app gọi ra Internet, nên lần đầu bật (hoặc lần đầu chọn tỉnh) phải hỏi rõ.
           Chữ lấy từ KDWeather.CONSENT để khớp với màn cài đặt ban đầu. */
        function wxConsentAsk(after) {
            const C = KDWeather.CONSENT;
            const body = C.tiles ? '' : '<p>' + C.body + '</p><ul style="margin:8px 0 0;padding-left:18px;text-align:left">' +
                C.bullets.map(x => '<li style="margin-bottom:4px">' + x + '</li>').join('') + '</ul>';
            if (!window.KDConfirm) { KDWeather.setConsent(true); after(true); return; }
            KDConfirm.ask({ title: C.title, body, tiles: C.tiles, sub: C.sub, fine: C.fine, icon: C.icon, tone: C.tone, ok: C.ok, cancel: C.no,
                onOk: () => { KDWeather.setConsent(true); after(true); },
                onCancel: () => { after(false); } });
        }
        function wxPickProvince(id) {
            if (!window.KDWeather) return;
            if (!id) { KDWeather.setProvince(null); paintWxModal(); paintWxChip(); return; }
            const save = () => { KDWeather.setProvince(id).then(paintWxModal); paintWxModal(); paintWxChip(); };
            if (KDWeather.consented()) { save(); return; }
            wxConsentAsk(ok => { if (ok) save(); else { document.getElementById('wx-prov').value = ''; paintWxModal(); paintWxChip(); } });
        }
        function wxToggle(on) {
            if (!window.KDWeather) return;
            if (on && !KDWeather.consented()) {
                wxConsentAsk(ok => { if (!ok) document.getElementById('wx-on').checked = false; paintWxModal(); paintWxChip(); });
                return;
            }
            KDWeather.setEnabled(on); paintWxChip();
        }
        function wxForce() {
            if (!window.KDWeather || !KDWeather.test) return;
            const kind = document.getElementById('wx-f-kind').value, wind = +document.getElementById('wx-f-wind').value, season = document.getElementById('wx-f-season').value, temp = document.getElementById('wx-f-temp').value;
            KDWeather.force(kind || wind >= 0 || season || temp ? { kind, wind, season, temp: temp === '' ? null : +temp } : null);
            paintWxModal(); paintWxChip();
        }
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paintWxChip); else paintWxChip();
        window.addEventListener('kdweather', () => { paintWxChip(); try { if (document.getElementById('view-hub').classList.contains('active')) refreshCompanion(); } catch (e) { kdErr(e); } });
        document.addEventListener('DOMContentLoaded', paintWxChip);
        function svgFrom(str) { const t = document.createElement('template'); t.innerHTML = str.trim(); return t.content.firstElementChild; }
        (function compBlink() {         // chớp mắt: mỗi 3 đến 6 giây khép mắt khoảng 0,15 giây, đôi khi chớp hai lần
            function once(done) {
                const av = document.getElementById('comp-avatar'), f = av && av.firstElementChild;
                if (!f || f.tagName.toLowerCase() !== 'svg' || compShownLv < 2 || (window.KDActions && KDActions.active()) || !document.getElementById('view-hub').classList.contains('active')) { done && done(); return; }
                if (window.kdBlinkEyes && kdBlinkEyes(f, 150)) { setTimeout(() => done && done(), 150); return; }
                const b = svgFrom(kdMascot(getCompanion(), compShownLv, Object.assign({ blink: true }, wornOpts())));
                av.replaceChild(b, f);
                setTimeout(() => { if (b.parentNode === av) av.replaceChild(f, b); done && done(); }, 150);
            }
            function loop() { once(() => { if (Math.random() < .18) setTimeout(() => once(), 190); }); setTimeout(loop, 3000 + Math.random() * 3200); }
            setTimeout(loop, 2500);
        })();

        /* ===== WIDGET MÀN HÌNH CHÍNH (chỉ chạy trong app Android): đẩy bạn đồng hành + lời nhắn ra ngoài, nhận lại câu trả lời bấm trên widget ===== */
        function kdWidgetPlugin() { try { return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.KDWidget; } catch (e) { return null; } }
        let wgSig = '';
        function kdWidgetScene(h, vn) {
            const P = h < 5 || h >= 19 ? { sky: '#1b1244', sun: '#f4e7b2', far: '#2a1f66', near: '#33277a', moon: 1 }
                : h < 11 ? { sky: '#8fc3ea', sun: '#ffe08a', far: '#6b7fc0', near: '#7a8fd0' }
                : h < 15 ? { sky: '#6fb2ec', sun: '#ffd45a', far: '#5a6fb0', near: '#6a7fc4' }
                : { sky: '#e9a06b', sun: '#ffd9a0', far: '#8a5f9a', near: '#9a6faa' };
            const bl = (x, y, w, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (230 - y) + '" fill="' + c + '"/>';
            return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 230"><rect width="360" height="230" fill="' + P.sky + '"/>' +
                (P.moon ? '<circle cx="300" cy="50" r="20" fill="' + P.sun + '"/><circle cx="307" cy="45" r="18" fill="' + P.sky + '"/><circle cx="70" cy="36" r="1.6" fill="#fff"/><circle cx="160" cy="20" r="1.6" fill="#fff"/><circle cx="235" cy="44" r="1.3" fill="#fff"/><circle cx="115" cy="66" r="1.3" fill="#fff"/>'
                    : '') +
                bl(0, 150, 62, P.far) + bl(52, 122, 54, P.near) + bl(112, 160, 60, P.far) + bl(180, 132, 48, P.near) + bl(234, 164, 70, P.far) + bl(298, 138, 62, P.near) +
                '<rect width="360" height="230" fill="#1b1244" opacity="' + (P.moon ? '.5' : '.42') + '"/>' +
                (P.moon ? '' : '<defs><radialGradient id="sg"><stop offset="0" stop-color="' + P.sun + '" stop-opacity=".95"/><stop offset=".45" stop-color="' + P.sun + '" stop-opacity=".35"/><stop offset="1" stop-color="' + P.sun + '" stop-opacity="0"/></radialGradient></defs><circle cx="296" cy="48" r="46" fill="url(#sg)"/><circle cx="296" cy="48" r="16" fill="#fff6d8" opacity=".92"/>') + '</svg>';  /* âm lịch, nhãn Vô Ngã nay là chữ thật trong widget (mã Android); bỏ dòng nhắc Nhật ký */
        }
        /* Âm lịch ở giữa hàng trên của widget: ngày âm, can chi ngày và tháng, năm; ngày lễ, mùng một, rằm in vàng. Vẽ vào ảnh nền nên không cần đổi mã Android. */
        /* nhãn trạng thái Vô Ngã (đạt / chưa đạt) vẽ vào ảnh nền, nằm giữa chữ K-DRIVE và dòng âm lịch. Chỉ là hình, chưa bấm được vì nút thật phải thêm bên mã Android. */
        function kdWidgetVoNga(vn) {
            if (!vn) return '';
            const ok = vn === 'y', X = 88, Y = 41, W = 84, H = 22;
            const defs = ok
                ? '<defs><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".5" stop-color="#ffcf3f"/><stop offset="1" stop-color="#e9930c"/></linearGradient><radialGradient id="vo"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#ffe9a0"/><stop offset="1" stop-color="#f0a010"/></radialGradient><filter id="vb" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>'
                : '<defs><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3f9e"/><stop offset="1" stop-color="#1b1244"/></linearGradient></defs>';
            const glow = ok ? '<rect x="' + X + '" y="' + Y + '" width="' + W + '" height="' + H + '" rx="11" fill="#ffc83a" opacity=".75" filter="url(#vb)"/>' : '';
            const body = '<rect x="' + X + '" y="' + Y + '" width="' + W + '" height="' + H + '" rx="11" fill="url(#vg)" stroke="' + (ok ? '#fff6c8' : '#ffd45a') + '" stroke-opacity="' + (ok ? '1' : '.7') + '" stroke-width="' + (ok ? '1' : '.9') + '"/>' +
                (ok ? '<rect x="' + (X + 5) + '" y="' + (Y + 1.8) + '" width="' + (W - 14) + '" height="4" rx="2" fill="#fff" opacity=".5"/>' : '');
            const cx = X + W - 12, cy = Y + 11;
            const orb = ok
                ? '<circle cx="' + cx + '" cy="' + cy + '" r="6.2" fill="url(#vo)" stroke="#a85f00" stroke-width=".6"/><path d="M' + (cx - 3) + ' ' + (cy + .2) + 'l2 2.1 3.8-4.4" fill="none" stroke="#6a3a00" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
                : '<circle cx="' + cx + '" cy="' + cy + '" r="6.2" fill="#7a1d2e" stroke="#ffd45a" stroke-width=".8"/><path d="M' + (cx - 2.8) + ' ' + (cy - 2.8) + 'l5.6 5.6M' + (cx + 2.8) + ' ' + (cy - 2.8) + 'l-5.6 5.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';
            const t1 = '<text x="' + (X + 9) + '" y="' + (Y + 15.2) + '" font-family="sans-serif" font-size="13" font-weight="800" fill="' + (ok ? '#4a2c00' : '#ffffff') + '">Vô Ngã</text>';
            const t2 = '';
            return defs + glow + body + orb + t1 + t2;
        }
        /* câu nhắc nhỏ vẽ vào ảnh nền, nằm giữa dòng nhắn của bạn đồng hành và hàng nút Lương / Bữa ăn / Nước (căn giữa hai nút Bữa ăn và Nước). Không cần đổi mã Android. */
        function kdWidgetNote() { return '<text x="238" y="147" text-anchor="middle" font-family="sans-serif" font-size="9.5" font-weight="600" fill="#ffffff" fill-opacity=".88">Quên xác nhận? Vào Nhật ký bổ sung.</text>'; }
        function widgetLunarText() { try { if (!window.KDAmLich) return ''; const L = KDAmLich.of(new Date()); return L.short + (L.tag ? ' · ' + L.tag : ''); } catch (e) { return ''; } }
        function kdWidgetLunar() {
            try {
                if (!window.KDAmLich) return '';
                const L = KDAmLich.of(new Date()), tx = (t, y, sz, w, c) => '<text x="224" y="' + y + '" text-anchor="middle" font-family="sans-serif" font-size="' + sz + '" font-weight="' + w + '" fill="' + c + '">' + t + '</text>';
                return tx(L.short, 59, 13, 700, '#ffffff') + (L.tag ? tx(L.tag, 73, 10, 700, '#ffd45a') : '');   /* y=59 hạ thấp cho ngang tâm logo K-DRIVE; các y nhỏ hơn bị widget cắt mất phần trên */
            } catch (e) { return ''; }
        }
        function kdWidgetImg(svg, w, hh, cb) {
            if (window.kd3dInline && svg.indexOf('assets/mascots/') >= 0) { kd3dInline(svg, function (sv) { kdWidgetImg0(sv, w, hh, cb); }); return; }
            kdWidgetImg0(svg, w, hh, cb);
        }
        function kdWidgetImg0(svg, w, hh, cb) {
            try {
                const img = new Image();
                img.onload = function () { try { const c = document.createElement('canvas'); c.width = w; c.height = hh; c.getContext('2d').drawImage(img, 0, 0, w, hh); cb(c.toDataURL('image/png').split(',')[1]); } catch (e) { cb(''); } };
                img.onerror = function () { cb(''); };
                img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.indexOf('xmlns') < 0 ? svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"') : svg);
            } catch (e) { cb(''); }
        }
        function kdWidgetPush(id, name, cur, lv, all) {
            const P = kdWidgetPlugin(); if (!P || !P.setState || !cur) return;
            const ask = (cur.ask && !cur.ask.chips) ? cur.ask : null, hr = new Date().getHours();
            /* câu trạng thái (Địa Luân xong, Vô Ngã...) dễ thành câu cũ trên widget vì widget chỉ đổi khi mở app: thay bằng thời tiết và giờ hỏi kế tiếp */
            let idle = ''; if (cur.stateLine) { try { idle = careIdleLine(); } catch (e) { kdErr(e); } }
            let vn = ''; try { vn = companionState() === 'mushin' ? 'y' : 'n'; } catch (e) { kdErr(e); }
            let me = { meals: {}, water: 0 }; try { me = careMe(); } catch (e) { kdErr(e); }
            const meals = Object.keys(me.meals || {}).filter(k => me.meals[k] === 1).length, water = me.water || 0;
            let pay = 0; try { pay = KD.workClosed() ? 1 : 0; } catch (e) { kdErr(e); }
            const wxEl = document.getElementById('wx-cap-tx'), wx = wxEl ? (wxEl.textContent || '').replace(/°C/, '°').trim() : '';
            let wk = ''; try { wk = (KDWeather.state() || {}).kind || ''; } catch (e) { kdErr(e); }
            const night = hr < 5 || hr >= 19;
            const wxi = /rain|drizzle|thunder|storm/.test(wk) ? 'rain' : /cloud|fog|mist|overcast/.test(wk) ? 'cloud' : (night ? 'moon' : 'sun');
            const band = hr < 5 || hr >= 19 ? 'n' : hr < 11 ? 'm' : hr < 15 ? 'd' : 'e';
            const list = (all || [cur]).filter(x => x && x.t).slice(0, 4).map(x => ({ t: (x.stateLine && idle) ? idle : x.t, k: (x.ask && !x.ask.chips) ? x.ask.k : '', yes: (x.ask && !x.ask.chips) ? x.ask.yes : '', no: (x.ask && !x.ask.chips) ? x.ask.no : '' }));
            let bedat = '0'; try { const bn = bedInMin(); if (bn > 0 && !sleepNow()) bedat = String(KDClock.bedAt()); } catch (e) { kdErr(e); }
            const sig = [id, lv, vn, list.map(x => x.t + x.k).join('~'), ask ? ask.k : '', meals, water, pay, bedat === '0' ? 0 : bedMileOf(bedInMin()), wx.indexOf('--') < 0 ? wx : '', wxi, band, (window.KDAmLich ? KDAmLich.of(new Date()).short : '')].join('|');
            if (sig === wgSig) return; wgSig = sig;
            const body = { name: name || '', vn: vn, msg: idle || cur.t || '', ask: ask ? ask.k : '', yes: ask ? ask.yes : '', no: ask ? ask.no : '',
                list: JSON.stringify(list), ryes: 'Tốt quá, mình ghi lại rồi.', rno: 'Không sao, lát mình nhắc lại nhé.',
                wx: wx.indexOf('--') < 0 ? wx : '', wxi: wxi, pay: pay, meals: meals, water: water, bedat: bedat, lunar: widgetLunarText() };
            kdWidgetImg(kdMascot(id, lv, wornOpts()), 192, 192, function (av) {
                kdWidgetImg(kdWidgetScene(hr, vn), 720, 460, function (bg) { body.avatar = av; body.bg = bg; P.setState(body); });
            });
        }

        function kdWidgetPreview() {
            const hr = new Date().getHours(), av = (function () { try { return kdMascot(getCompanion(), 1, wornOpts()); } catch (e) { return ''; } })();
            const nm = ((KD_MASCOTS[getCompanion()] || {}).name || 'Bạn đồng hành').toUpperCase();
            const ico = (d, c) => '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
            const coin = ico('<circle cx="12" cy="12" r="9"/><path d="M12 7v10"/><path d="M14.8 9a2 2 0 0 0-1.8-1h-2a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4h-2a2 2 0 0 1-1.8-1"/>', '#3d2400');
            const food = ico('<path d="M19 3v12h-5c-.02-3.7.18-7.4 5-12z"/><path d="M19 15v6h-1v-3"/><path d="M8 4v17"/><path d="M5 4v3a3 3 0 1 0 6 0v-3"/>', '#ff9f6b');
            const drop = ico('<path d="M7.5 19.4c2.6 2.1 6.4 2.1 9 0 2.6-2.1 3.3-5.7 1.6-8.5l-4.9-7.3c-.4-.6-1.3-.8-1.9-.4a1.4 1.4 0 0 0-.4.4l-4.9 7.3c-1.7 2.8-1 6.4 1.6 8.5z"/>', '#6fd3ff');
            /* thẻ xem trước giống widget thật: một câu hiệu lệnh theo giờ, kèm hai nút trả lời ngay trên widget */
            /* thẻ mời cài widget luôn cho thấy cách nhập một chạm (Ăn rồi / Chưa ăn), kể cả ban đêm và buổi chiều */
            const pq = hr >= 5 && hr < 10 ? { t: 'Ăn sáng đi nào. Bạn ăn chưa?' }
                : hr >= 10 && hr < 14 ? { t: 'Đến giờ ăn trưa. Bạn ăn chưa?' }
                : hr >= 17 && hr < 22 ? { t: 'Đến giờ ăn tối. Bạn ăn chưa?' }
                : { t: 'Bạn ăn chưa?' };
            pq.y = 'Ăn rồi'; pq.n = 'Chưa ăn';
            const bg = kdWidgetScene(hr).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style="position:absolute;inset:0" ');
            return '<div class="wpv">' + bg + '<div class="wpv-in"><div class="wpv-top"><span class="wpv-lg">K</span><b>K-DRIVE</b></div>' +
                '<div class="wpv-mid"><span class="wpv-av">' + av + '</span><span><i>' + nm + '</i><em>' + pq.t + '</em></span></div>' +
                '<div class="wpv-st">' + [[pq.y, 'pay'], [pq.n, '']].filter(x => x[0]).map(x => '<span class="' + x[1] + '">' + x[0] + '</span>').join('') + '</div></div></div>';
        }
        function kdWidgetPull() {
            const P = kdWidgetPlugin(); if (!P || !P.getAnswers) return;
            P.getAnswers().then(function (r) {
                const a = (r && r.answers) || []; if (!a.length) return;
                a.forEach(function (x) { try { careAskDone(x.k, x.v ? 1 : 0); } catch (e) { kdErr(e); } });
                wgSig = ''; try { refreshCompanion(); } catch (e) { kdErr(e); }
            }).catch(function () {});
        }
        document.addEventListener('visibilitychange', function () { if (!document.hidden) kdWidgetPull(); });
        setTimeout(kdWidgetPull, 1500);
        /* Giờ ngủ: lời chỉ nói ở mốc 30, 15, 5 phút; giữa các mốc chỉ có vòng trăng cạn dần quanh ảnh bạn đồng hành */
        let bedMile = 0;
        function bedMileOf(m) { return m > 15 ? 30 : m > 5 ? 15 : m > 0 ? 5 : 0; }
        function bedFrac() { try { const t = KDClock.bedAt() - Date.now(); return Math.max(0, Math.min(1, t / 1800000)); } catch (e) { return 0; } }
        function bedRingHTML() {
            const C = 301.6, off = (C * (1 - bedFrac())).toFixed(1);
            return '<svg class="bed-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="3"/><circle id="bed-ring-p" cx="50" cy="50" r="48" fill="none" stroke="#b9a6ff" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + off + '" transform="rotate(-90 50 50)"/></svg><span class="bed-moon" aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#e8e0ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></span>';
        }
        function bedRingTick() {
            try {
                const bin = bedInMin(), mile = bedMileOf(bin), r = document.getElementById('bed-ring-p');
                if (r && bin > 0) r.setAttribute('stroke-dashoffset', (301.6 * (1 - bedFrac())).toFixed(1));
                if (mile !== bedMile && document.getElementById('view-hub').classList.contains('active')) refreshCompanion();
            } catch (e) { kdErr(e); }
        }
        setInterval(bedRingTick, 15000);
        /* đến giờ một câu hỏi mới (hoặc hết khung giờ) thì làm mới bong bóng, kể cả khi bạn cứ để app mở */
        let careSigLast = ''; setInterval(() => { try { const a = careAskNow(), nt = a ? null : careNotice(), sg = a ? a.k + a.t : (nt ? nt.k : ''); if (sg !== careSigLast) { careSigLast = sg; if (document.getElementById('view-hub').classList.contains('active')) refreshCompanion(); } } catch (e) { kdErr(e); } }, 30000);
        function paintCompRing(id) {   /* viền quanh avatar: tô thẳng theo bạn đồng hành, không chờ kd_theme.js (hay lỗi/treo thì vẫn ra đúng màu) */
            try {
                var RING = { pig: '#E8559A', boo: '#E8559A', kairos: '#2F8FE0', lumina: '#B04FD8', aether: '#2FB5B0', cat_mecha: '#FF4FA0', fox_quantum: '#6C7CFF', lion_zen: '#3F9D78', dragon_gold: '#E0A21A', kuro: '#D69E2E', hac_long: '#FFD36B', chrono_boo: '#8B6DFF' };
                var hex = RING[id] || RING.pig, n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, f = 0.4;
                var mr = Math.round(r + (255 - r) * f), mg = Math.round(g + (255 - g) * f), mb = Math.round(b + (255 - b) * f);
                document.documentElement.style.setProperty('--comp-ring', 'rgba(' + mr + ',' + mg + ',' + mb + ',1)');
            } catch (e) {}
        }
        function refreshCompanion() {
            const id = getCompanion(), m = KD_MASCOTS[id];
            paintCompRing(id);
            const av = document.getElementById('comp-avatar'), bb = document.getElementById('comp-bubble');
            if (!av || !bb) return;
            /* phông nền đã chọn trong Tủ đồ nằm sau lưng bạn ấy trong vòng tròn */
            { const bk = window.KDCloset && KDCloset.backdrop ? KDCloset.backdrop() : null; if (bk) { av.style.backgroundImage = bk.image; av.style.backgroundSize = 'cover'; av.style.backgroundPosition = 'center'; av.style.backgroundRepeat = 'no-repeat'; av.style.borderColor = '#fff'; av.classList.add('has-bg'); } else if (av.classList.contains('has-bg')) { av.style.backgroundImage = av.style.backgroundSize = av.style.backgroundPosition = av.style.backgroundRepeat = av.style.borderColor = ''; av.classList.remove('has-bg'); } }
            if (window.KDActions && KDActions.active()) return;   // đang nhảy, hát hoặc chơi DJ: không vẽ đè
            if (!document.getElementById('view-hub').classList.contains('active')) return;   // chỉ chạy khi đang ở trạm điều phối (tránh đánh dấu đã chào khi chưa thấy)
            careTouch();
            const care = careNeed(), ask = (care && care.kind === 'sulk') ? null : careAskNow();
            compShownLv = care && care.kind === 'sulk' ? 1 : compLevelNow();
            av.innerHTML = kdMascot(id, compShownLv, wornOpts()) + cornerBadge() + ((care || ask) ? '<span class="comp-alert" aria-hidden="true">!</span>' : '');
            const done = brainDoneCount(), left = 3 - done, tasks = (localStorage.getItem('kdrive_ai_connected') === 'true' && currentDirectives) ? unseenTasks(softCount(currentDirectives)) : 0;
            const st = companionState();
            if (st === 'mushin') { try { KDriveCore.recordMushin(); } catch (e) { kdErr(e); } } else { try { pendScaleCheck(); } catch (e) { kdErr(e); } }
            try { KDriveCore.syncSelfMind(); } catch (e) { kdErr(e); }   // ngày Tự Điểm Danh: đủ 3 bài Tam Luân thì mới được cộng   // chốt sổ Vô Ngã: ghi chế độ, máy đo thật, miễn trừ đúng lúc đạt (mỗi ngày một dòng)
            if (window.KDRadarChip) KDRadarChip.syncEntry(st, KDriveCore.trustToday(), KDriveCore.modeKind());
            try { if (window.KDMushin) KDMushin.tick(st); } catch (e) { kdErr(e); }   // màn mừng Vô Ngã: mỗi ngày một lần, 0h đến 5h hoặc đang ngủ thì chỉ đổi màu và mở Radar
            const msgs = [];
            const h = new Date().getHours(), today = (window.kdDayDate?kdDayDate():new Date()).toDateString();
            /* lời chào đầu ngày và câu thời tiết nay nằm trong lời hỏi "ra ngoài" của lịch hỏi (kd_care.js): bỏ để bong bóng không nói thừa */
            const dv = deviceStatus(), miss = [];
            if (!dv.scale && dv.dvc.scale !== false) miss.push('cân'); if (!dv.watch && dv.dvc.watch !== false) miss.push('đồng hồ');
            const devText = miss.length ? miss.join(' và ') : 'cân và đồng hồ';                  // chỉ nhắc đúng thiết bị còn thiếu (thiết bị người dùng đã khai báo chưa có thì không nhắc)
            if (st === 'not_synced' && miss.length === 0) {
                const needCI = dv.dvc.watch === false && !dv.watch;
                msgs.push({ t: needCI ? 'Sáng nay bạn thấy sao? Chạm quả cầu.' : 'Cân nặng dạo này? Chạm quả cầu.' });
            } else {
                const oi = (st === 'mushin') ? null : onbInfo();   // 7 ngày đầu: lời nhắc theo nhịp thể lực rồi việc chính
                /* bạn đồng hành không nhắc việc hay Vô Ngã nữa (đã có chấm đỏ và nhãn Vô Ngã): chỉ thời tiết và giờ hỏi ăn uống kế tiếp */
                msgs.push(st !== 'not_synced' ? { t: careIdleLine() } : { t: oi ? KDCompanion.pick('onb_' + oi.kind, id, { n: oi.n }) : KDCompanion.pick('state_' + st, id, { dev: devText }) });                  // câu theo trạng thái hiện tại (khớp với biểu cảm)
            }
            /* Không đọc lại số việc / số bài: quả cầu, chấm đỏ và nút Tập luyện đã ghi rõ. Lời của bạn đồng hành chỉ là chào, nhận xét, thời tiết, quan tâm, khen, giờ ngủ. */
            let insNow = null; try { insNow = window.KDInsight ? KDInsight.compute() : null; } catch (e) { insNow = null; }
            /* nhận xét cơ thể (ngủ ít, đi nhiều, nhịp tim...) không còn nằm trong bong bóng: bạn đồng hành chỉ nói thời tiết và ăn uống */
            try { const oi2 = (st === 'mushin') ? null : onbInfo(); if (oi2 && oi2.kind === 'pick') { msgs.length = 0; msgs.push({ t: jw('Hồ sơ xong. Chọn ngành nghề ở thẻ bên dưới.') }); } } catch (e) { kdErr(e); }   // chưa chọn việc chính: chỉ một câu hướng dẫn, không lật câu khác
            if (care && care.kind === 'sulk') { msgs.length = 0; msgs.push({ t: careLine(care) }); }          // dỗi: chỉ nói câu làm lành cho tới khi được vỗ về
            else if (care) msgs.unshift({ t: careLine(care) });
            if (ask) msgs.unshift({ t: ask.t, ask });
            else { let nt = null; try { nt = careNotice(); } catch (e) { kdErr(e); } if (nt) msgs.unshift({ t: nt.t, notice: nt.k }); }   // lời báo không có ô trả lời (thời tiết lúc đi về)
            /* nút trả lời nằm ngay dưới câu hỏi; câu trả lời đã nằm trong Nhật ký */
                                                          // câu hỏi chăm sóc bản thân (ăn, uống nước, ngủ): lên đầu, kèm ô tích
            const slp = sleepNow(); document.body.classList.toggle('night-sleep', slp); document.body.classList.toggle('night-quiet', quietNow()); document.body.classList.toggle('night-lock', nightNow());
            if (!document.getElementById('kd-sleepveil')) { const v = document.createElement('div'); v.id = 'kd-sleepveil'; v.setAttribute('aria-hidden', 'true'); document.body.appendChild(v); }
            if (slp) av.insertAdjacentHTML('beforeend', '<span class="act-x zzz" aria-hidden="true"><i>z</i><i>Z</i><i>z</i></span>');
            const justWoke = window.KDClock && KDClock.isNight(new Date()) && Date.now() - KDClock.wokeAt() < 60000;
            if (slp) { msgs.length = 0; const wn = window.KDClock ? KDClock.wakeCount() : 0; const hh = new Date().getHours(), dayZz = shiftKindNow() !== 'day' && hh >= 5 && hh < 18; msgs.push({ t: wn > 0 ? KDCompanion.pickAt('night_again', id, wn - 1) : (dayZz ? ['Nghỉ ngơi cho lại sức nhé.', jw('Ngủ một giấc cho lại sức nhé.')][new Date().getDate() % 2] : KDCompanion.pick('night_sleep', id)) }); }   // giờ ngủ: chỉ một câu chúc ngủ, không thúc giục
            else if (wakeOpen() && !justWoke && !(window.kdSetupOn && kdSetupOn())) { msgs.length = 0; const mn = Math.max(1, Math.ceil(KDClock.awakeLeft() / 60000)); msgs.push({ t: 'Mình canh giờ cho bạn nhé. Còn ' + mn + ' phút.' }); }   // đang được đánh thức: bạn ấy chỉ canh giờ, hết giờ mới nói
            else if (quietNow() || nightNow()) { msgs.length = 0; msgs.push({ t: justWoke ? KDCompanion.pickAt('night_wake', id, KDClock.wakeCount() - 1) : KDCompanion.pick('night_awake', id) }); }   // 0:00-5:00: bạn đồng hành không nhắc việc gì, chỉ ở bên cạnh
            else if (justWoke) msgs.unshift({ t: KDCompanion.pickAt('night_wake', id, KDClock.wakeCount() - 1) });   // vừa được đánh thức
            const bin = bedInMin();
            if (!slp && bin > 0) { av.insertAdjacentHTML('beforeend', bedRingHTML()); bedMile = bedMileOf(bin); } else bedMile = 0;
            if (!slp && bin > 0) { msgs.length = 0; msgs.push({ t: KDCompanion.pickAt('pre_sleep', id, 0, { n: bedMileOf(bin) }), ask: careBedAsk() || undefined }); }   // 30 phút cuối trước giờ ngủ: bạn đồng hành canh giờ và báo còn bao nhiêu phút
            if (Date.now() - dayClosedAt < 90000) msgs.unshift({ t: KDCompanion.pick('day_close', id) });   // đúng 0:00 đang mở app: một câu chào chốt sổ
            /* ngày đầu của người mới: chỉ một câu cố định, không hỏi và không nhắc gì. Hộp lời nhắn vẫn tự đóng, nút ba chấm nhấp nháy vàng, chạm mới mở. */
            if (!slp && careQuietDay()) { msgs.length = 0; msgs.push({ t: 'Hôm nay mình không nhắc gì, bạn cứ khám phá nhé.' }); }
            const sig = id + '|' + st + '|' + msgs.length + '|' + (care ? care.kind : '') + '|' + (ask ? ask.k : '') + '|' + (slp ? 'z' : '') + (bin > 0 ? 'b' : '') + (window.KDClock ? KDClock.wakeCount() : 0);
            if (sig !== compSig) { compSig = sig; compIdx = 0; }
            const cur = msgs[compIdx % msgs.length];
            try { kdWidgetPush(id, m.name, cur, compShownLv, msgs); } catch (e) { kdErr(e); }
            if (cur.notice && compIsOpen()) { try { careSeen(cur.notice); } catch (e) { kdErr(e); } }
            if (cur.greet) { try { localStorage.setItem('kdrive_comp_greet_day', today); } catch (e) { kdErr(e); } }
            if (cur.insId && window.KDInsight) KDInsight.logNudge(cur.insId, 'shown');
            bb.innerHTML = '<button type="button" class="comp-fold" onclick="event.stopPropagation(); compSetOpen(false)" aria-label="Thu gọn lời nhắn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><b></b><span></span>';
            bb.querySelector('b').textContent = m.name;
            bb.querySelector('span').textContent = cur.t;
            if (cur.ask && cur.ask.chips) bb.querySelector('span').insertAdjacentHTML('afterend', '<div class="comp-ask chips">' + cur.ask.chips.map(c => '<button type="button" class="ask-chip" onclick="event.stopPropagation(); careAnswer(\'' + cur.ask.k + '\', ' + c[0] + ', this)">' + c[1] + '</button>').join('') + '</div>');
            else if (cur.ask && cur.ask.btns) bb.querySelector('span').insertAdjacentHTML('afterend', '<div class="comp-ask">' + cur.ask.btns.map((b, i) => '<button type="button" class="' + (i === 0 ? 'ask-yes' : 'ask-no') + '" onclick="event.stopPropagation(); careAnswer(\'' + cur.ask.k + '\', ' + b[0] + ', this)">' + (i === 0 ? '<i class="ask-box" aria-hidden="true"></i><span>' + b[1] + '</span>' : b[1]) + '</button>').join('') + '</div>');
            else if (cur.ask) bb.querySelector('span').insertAdjacentHTML('afterend', '<div class="comp-ask"><button type="button" class="ask-yes" onclick="event.stopPropagation(); careAnswer(\'' + cur.ask.k + '\', 1, this)"><i class="ask-box" aria-hidden="true"></i><span>' + cur.ask.yes + '</span></button><button type="button" class="ask-no" onclick="event.stopPropagation(); careAnswer(\'' + cur.ask.k + '\', 0, this)">' + cur.ask.no + '</button></div>');
            updateInsChip(insNow);
            if (slp) bb.querySelector('span').insertAdjacentHTML('afterend', '<em class="comp-hint">Giữ 2 giây vào chiếc giường để đánh thức</em>');
            else if (window.KDClock && KDClock.isNight(new Date()) && KDClock.awakeLeft() > 0) { const u = new Date(Date.now() + KDClock.awakeLeft()); bb.querySelector('span').insertAdjacentHTML('afterend', '<em class="comp-hint">' + m.name + ' thức đến ' + String(u.getHours()).padStart(2, '0') + ':' + String(u.getMinutes()).padStart(2, '0') + '</em>'); }
            bb.dataset.n = msgs.length;
            compSync(msgs, slp || quietNow() || nightNow(), m.name);
        }
        /* thu gọn / mở lời nhắn: nhớ lựa chọn; nút ba chấm chuyển vàng khi có lời nhắc chưa xem hôm nay */
        function compIsOpen() {
            /* Hộp lời nhắn KHÔNG BAO GIỜ tự bật: mặc định luôn thu gọn, nút ba chấm chuyển vàng khi có lời nhắc mới; chỉ khi người chơi chạm vào nút đó mới mở (và chỉ nhớ trong lần mở app này) */
            if (nightNow() && !wakeOpen()) return false;
            try { if (flowOn()) return false; } catch (e) { kdErr(e); }
            return !!window.__compUserOpen;
        }
        function compDelayKick(ms) {
            window.__compReadyAt = Date.now() + ms; clearTimeout(window.__compT);
            window.__compT = setTimeout(() => { window.__compFade = true; try { refreshCompanion(); } catch (e) { kdErr(e); } }, ms + 80);
        }   // luôn mở sẵn; người chơi tự đóng thì đóng đến hết hôm nay, mai lại mở sẵn
        function compHash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); }
        function compSeenGet() { try { const o = JSON.parse(localStorage.getItem('kdrive_comp_seen') || '{}'); if (o && o.d === dayStr() && Array.isArray(o.h)) return o; } catch (e) { kdErr(e); } return { d: dayStr(), h: [] }; }
        function compSeenAdd(list) {
            if (window.__kdFrozen) return;
            const o = compSeenGet(); let ch = false;
            list.forEach(h => { if (o.h.indexOf(h) < 0) { o.h.push(h); ch = true; } });
            if (ch) try { localStorage.setItem('kdrive_comp_seen', JSON.stringify(o)); } catch (e) { kdErr(e); }
        }
        let compHashes = [];
        function compSync(msgs, hush, name) {
            compHashes = msgs.filter(m => !m.quiet).map(m => compHash(m.t));
            let open = compIsOpen();
            if (open) compSeenAdd(compHashes);
            const box = document.getElementById('companion'), tab = document.getElementById('comp-tab'); if (!box || !tab) return;
            if (open || window.innerHeight < 700) box.style.minHeight = '';
            else { box.classList.add('open'); box.style.minHeight = '0'; const hh = box.offsetHeight; box.classList.remove('open'); box.style.minHeight = hh + 'px'; }   // thu gọn vẫn giữ đúng chiều cao lúc mở để quả cầu không xê dịch
            box.classList.toggle('open', open);
            if (open && window.__compFade) { window.__compFade = false; const cb = document.getElementById('comp-bubble'); if (cb) { cb.classList.add('cb-in'); setTimeout(() => cb.classList.remove('cb-in'), 1700); } }
            const seen = compSeenGet().h, fresh = !open && !hush && compHashes.some(h => seen.indexOf(h) < 0);
            tab.classList.toggle('new', fresh);
            tab.setAttribute('aria-label', 'Mở lời nhắn của ' + name + (fresh ? ', có lời nhắc mới' : ''));
        }
        document.addEventListener('click', function (e) {
            try {
                const t = document.getElementById('comp-tab'); if (!t || e.target === t || t.contains(e.target) || getComputedStyle(t).display === 'none') return;
                const r = t.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
                if (document.querySelector('.pastel-modal.active, .kdcf-ov.on, .kdp-ov.on, .kdc-ov.on, .kdr.on, .gp-ov.on, #fd, #sh-ov, #kd-mushin.on')) return;   // đang có hộp thoại thật thì để nó nhận
                e.stopPropagation(); compSetOpen(true);
            } catch (x) {}
        }, true);
        function compSetOpen(v) {
            if (v && typeof flowStage === 'function' && flowStage() === 'comp') { openFlowDialog(); return; }
            window.__compUserOpen = !!v; if (v) window.__compReadyAt = 0;
            try { localStorage.setItem('kdrive_comp_open', v ? '1' : (nightNow() && wakeOpen() ? '0w:' + KDClock.wokeAt() : '0:' + dayStr())); } catch (e) { kdErr(e); }
            const keep = compSig; let why = '';
            try { refreshCompanion(); } catch (e) { why = 'lỗi ' + String((e && e.message) || e).slice(0, 60); }
            compSig = keep;
            /* người chơi vừa bấm mở mà hộp vẫn đóng (vẽ lại bị chặn hoặc lỗi): mở thẳng và báo lý do để biết đường sửa */
            try {
                const bx = document.getElementById('companion');
                if (v && bx && !bx.classList.contains('open') && !sleepNow()) {
                    if (!why && window.KDActions && KDActions.active()) why = 'bạn ấy đang biểu diễn';
                    bx.classList.add('open');
                    const bbx = document.getElementById('comp-bubble'); if (bbx && !bbx.textContent.trim()) { try { refreshCompanion(); } catch (e) { kdErr(e); } }
                    if (why) hubToast('Chưa vẽ được lời nhắn: ' + why);
                }
            } catch (e) { kdErr(e); }
            try { playTapSound(v ? 800 : 700); } catch (e) { kdErr(e); }   // tiếng chạm sau cùng, lỗi âm thanh không được làm bong bóng không mở
        }
        /* ---------- TỦ ĐỒ: mặc đồ lên bạn đồng hành, khay uống nhanh ---------- */
        function wornOpts() {
            try {
                return window.kdWornAcc ? kdWornAcc() : {};
            } catch (e) { return {}; }
        }
        function cornerBadge() { try { return KDCloset.badge(); } catch (e) { return ''; } }
        function swapBadge() { return '<span class="comp-swap" aria-hidden="true">' + KDIcons.svg('closet') + '</span>'; }
        /* Chăm sóc, Tủ đồ, Hát/Nhảy/DJ đã tách sang trang riêng ban_dong_hanh.html để Trạm điều phối nhẹ hơn */
        function touchAvatar() {   // chạm vào bạn đồng hành: có tiếng riêng thì phát TRỌN VẸN rồi mới vào trang bạn ấy (không cắt tiếng)
            if (sleepNow()) { try { KDWake.nudge(); } catch (e) { kdErr(e); } return; }   // đang ngủ: chạm vào bạn ấy không làm gì, muốn thức dậy thì giữ 2 giây vào chiếc giường
            let d = 0; try { d = (window.KDSfx && KDSfx.voice(getCompanion())) || 0; } catch (e) { kdErr(e); }
            if (d > 0) setTimeout(() => { window.location.href = 'ban_dong_hanh.html'; }, Math.min(3300, Math.round(d * 1000) + 80)); else goCompanion();
        }
        function goCompanion(open) { playTapSound(780); window.location.href = 'ban_dong_hanh.html' + (open ? '?open=' + open : ''); }
        function openCloset(tab) { goCompanion('closet'); }
        function openCare() { goCompanion(); }
        function quickDrinks() {     // tối đa 3 món đồ uống đã có, bấm là bạn đồng hành uống ngay
            try {
                return KDCloset.drinks().slice(0, 3).map(it =>
                    `<button type="button" class="kdc-chip" onclick="event.stopPropagation(); quickSip('${it.id}')" aria-label="Cho bạn đồng hành uống: ${it.name}" title="${it.name}"><svg viewBox="0 0 48 48" aria-hidden="true">${it.svg}</svg></button>`).join('');
            } catch (e) { return ''; }
        }
        function installWidgetFromSettings() {
            playTapSound(840);
            let ok = false;
            try { const P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.KDWidget; if (P && P.requestPin) { P.requestPin(); ok = true; } } catch (e) { kdErr(e); }
            hubToast(ok ? 'Chọn Thêm.' : 'Nhấn giữ màn hình chính, chọn Widget, chọn K-DRIVE.');
        }
        /* ===== CÀI ĐẶT NGOÀI TRẠM: đồ họa, giờ ngủ và thức, giờ ăn, lời nhắc ===== */
        function openSettings() { closeHubMenu(); playTapSound(700); renderSettings(); showModal('modal-settings'); }
        function renderSettings() {
            const g = KDFx.mode(), mt = mealTimes(), hm = v => v.replace(':', ' giờ ').replace(' giờ 00', ' giờ');
            const sel = (id, opts, fn) => `<select class="care-sel" id="${id}" onchange="${fn}">${opts}</select>`;
            const mealOpts = x => { let o = ''; const lo = x[0] === 'sang' ? 5 * 60 : x[0] === 'trua' ? 10 * 60 : 17 * 60, hi = x[0] === 'sang' ? 10 * 60 : x[0] === 'trua' ? 15 * 60 : 22 * 60; for (let t = lo; t <= hi; t += 30) { const v = Math.floor(t / 60) + ':' + (t % 60 ? '30' : '00'); o += `<option value="${v}"${v === mt[x[0]] ? ' selected' : ''}>${hm(v)}</option>`; } return o; };
            const sleepRow = (lab, kind, key, we) => `<label class="set-row"><span>${lab}</span>${sel('set-' + key, sleepOpts(kind, KDClock.getSleep(key), we), `setSleepVal('${key}', this.value)`)}</label>`;
            document.getElementById('set-body').innerHTML =
                '<div class="sum-goals-h">Mã quà tặng</div>' +
                '<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:stretch"><input id="rd-code" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" maxlength="14" placeholder="KD-XXXX-XXXX" aria-label="Mã quà tặng" style="width:100%;min-width:0;height:52px;box-sizing:border-box;padding:0 14px;border-radius:14px;border:1.5px solid rgba(124,92,224,.4);background:rgba(255,255,255,.9);color:#2a2150;font:700 16px inherit;letter-spacing:.06em;text-transform:uppercase" onkeydown="if(event.key===\'Enter\')redeemFbCode()"><button type="button" class="care-bf" id="rd-go" style="width:auto;min-width:96px;height:52px;margin:0;padding:0 18px;display:inline-flex;align-items:center;justify-content:center" onclick="redeemFbCode()">Nhận</button></div>' +
                '<div style="display:flex;gap:12px;align-items:center;margin-top:12px"><svg viewBox="0 0 56 56" width="56" height="56" style="flex:none" aria-hidden="true"><rect x="8" y="26" width="40" height="24" rx="5" fill="#ede7ff" stroke="#7c5ce0" stroke-width="2.4"/><rect x="5" y="19" width="46" height="9" rx="3" fill="#ddd2ff" stroke="#7c5ce0" stroke-width="2.4"/><path d="M28 19v31" stroke="#7c5ce0" stroke-width="2.4"/><path d="M28 19c-5-9-14-7-11-2 1.5 2.5 7 2 11 2zM28 19c5-9 14-7 11-2-1.5 2.5-7 2-11 2z" fill="#ffd166" stroke="#7c5ce0" stroke-width="2.2" stroke-linejoin="round"/><circle cx="46" cy="11" r="8" fill="#ffc933" stroke="#b8860b" stroke-width="2"/><circle cx="46" cy="11" r="4" fill="none" stroke="#b8860b" stroke-width="1.6"/></svg><ol style="margin:0;padding-left:18px;font-size:14px;line-height:1.5;color:var(--ink-soft,#5b5380)"><li>Mở telepathy.id.vn trên trình duyệt.</li><li>Bấm nút "Góp ý nhận coin miễn phí" và gửi góp ý.</li><li>Chép mã nhận được, gõ vào ô trên.</li></ol></div>' +
                '<p class="modal-note" id="rd-msg" aria-live="polite">Mỗi mã dùng một lần, hết hạn sau 7 ngày. Mỗi ngày đổi được một mã.</p>' +
                '<div class="sum-goals-h">Thời tiết</div>' +
                `<button type="button" class="care-bf" onclick="closeModal('modal-settings');openWeather()"><span class="wx-sic" id="set-wx-ic" style="display:inline-grid;vertical-align:-5px;margin-right:6px;width:24px;height:24px">${wxIcon(WeatherState.read().kind)}</span>Chọn tỉnh và hiệu ứng thời tiết: <b id="set-wx-val">${WeatherState.text()}</b></button>` +
                '<div class="sum-goals-h">Widget màn hình chính</div>' +
                '<button type="button" class="care-bf" onclick="installWidgetFromSettings()"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-5px;margin-right:6px" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><path d="M17 14v6M14 17h6"/></svg>Cài widget K-DRIVE</button>' +
                '<p class="modal-note">Trả lời nhanh ngay trên màn hình chính.</p>' +
                '<div class="sum-goals-h">Level</div>' +
                (window.KDDaily && KDDaily.hasLevel() ? '<button type="button" class="care-bf on lv-card" onclick="closeModal(\'modal-settings\');pickLevel(true)"><span class="lv-badge">' + String(KDDaily.levelName()).toUpperCase() + '</span><span class="lv-txt">' + String(KDDaily.lvLine(KDDaily.lvInfo(KDDaily.level()))).replace(/^Bạn đang ở Level \d+\.\s*/i, '') + '</span></button>' : '') +
                '<p class="modal-note">' + (window.KDDaily ? KDDaily.levelNote() : '') + '</p>' +
                (KDriveCore.inLearning && !KDriveCore.inLearning() && window.KDDaily ? '<div class="gfx-row" role="group" aria-label="Phân tích và cảnh báo của AI"><button type="button" class="care-bf' + (KDDaily.aiOn() ? ' on' : '') + '" onclick="toggleAiGoal()">' + (KDDaily.aiOn() ? '✓ ' : '') + 'Phân tích và cảnh báo của AI</button></div><p class="modal-note">AI chạy ngay trên máy của bạn, dữ liệu sức khỏe không rời máy. Chỉ nhắc về thói quen, không đổi mục tiêu. Bấm để ' + (KDDaily.aiOn() ? 'tắt' : 'bật') + '.</p>' : '') +
                '<div class="sum-goals-h">Chất lượng đồ họa</div><div class="gfx-row" role="group" aria-label="Chất lượng đồ họa">' +
                [['low', 'Máy yếu'], ['std', 'Tiêu chuẩn'], ['hi', 'Cao']].map(x => `<button type="button" class="care-bf${g === x[0] ? ' on' : ''}" onclick="setGfx('${x[0]}')">${g === x[0] ? '✓ ' : ''}${x[1]}</button>`).join('') + '</div>' +
                '<p class="modal-note">Máy yếu tiết kiệm pin.</p>' +
                '<div class="sum-goals-h">Giờ ngủ và thức dậy</div>' +
                sleepRow('Ngày thường: đi ngủ', 'bed', 'bed', false) + sleepRow('Ngày thường: thức dậy', 'wake', 'wake', false) +
                sleepRow('Cuối tuần: đi ngủ', 'bed', 'bedWe', true) + sleepRow('Cuối tuần: thức dậy', 'wake', 'wakeWe', true) +
                '<p class="modal-note">Cuối tuần là đêm thứ Sáu và thứ Bảy.</p>' +
                '<div class="sum-goals-h">Giờ ăn của bạn</div>' +
                MEALS.map(x => `<label class="set-row"><span>Bữa ${x[1].toLowerCase()}</span>${sel('set-meal-' + x[0], mealOpts(x), `setMealVal('${x[0]}', this.value)`)}</label>`).join('') +
                '<div class="sum-goals-h">Lời nhắc của bạn đồng hành</div>' +
                `<button type="button" class="care-bf${rmOn('meal') ? ' on' : ''}" onclick="setRm('meal')">${rmOn('meal') ? '✓ ' : ''}Nhắc ăn và nhắc ngủ</button> ` +
                `<button type="button" class="care-bf${rmOn('water') ? ' on' : ''}" onclick="setRm('water')">${rmOn('water') ? '✓ ' : ''}Nhắc uống nước</button>` +
                '<p class="modal-note">Chạm ô tích hoặc "Để sau".</p>';
        }
        function redeemFbCode() {
            const inp = document.getElementById('rd-code'), msg = document.getElementById('rd-msg'), btn = document.getElementById('rd-go');
            if (!inp || !msg) return;
            const say = t => { msg.textContent = t; };
            const code = String(inp.value || '').trim();
            if (!code) { say('Bạn gõ mã vào ô trên nhé.'); return; }
            if (!window.KDSync || !KDSync.enabled || !KDSync.enabled()) { say('Cần kết nối máy chủ để nhận mã.'); return; }
            if (btn) btn.disabled = true; say('Đang kiểm tra mã...');
            KDSync.api('POST', '/v1/feedback/redeem', { code: code }).then(r => {
                if (btn) btn.disabled = false;
                const e = r && r.json && r.json.error;
                if (r && r.status === 200 && r.json && r.json.ok) {
                    inp.value = ''; say('Đã nhận ' + (r.json.added_gold || 50) + ' coin vàng. Cảm ơn bạn đã góp ý!'); playTapSound(900);
                    try { if (KDSync.bootstrap) KDSync.bootstrap(); } catch (x) { kdErr(x); }
                    return;
                }
                if (!r || r.status === 0) say('Chưa kết nối được máy chủ, bạn thử lại sau nhé.');
                else if (e === 'bad_code') say('Mã chưa đúng dạng. Mã có dạng KD-XXXX-XXXX.');
                else if (e === 'code_not_found') say('Không tìm thấy mã này, bạn kiểm tra lại giúp mình nhé.');
                else if (e === 'code_used') say('Mã này đã được dùng rồi.');
                else if (e === 'code_expired') say('Mã này đã hết hạn (mã chỉ dùng được trong 7 ngày).');
                else if (e === 'redeem_limit') say('Hôm nay bạn đã nhận một mã rồi, mai nhập tiếp nhé.');
                else say('Chưa nhận được mã, bạn thử lại sau nhé.');
            }).catch(() => { if (btn) btn.disabled = false; say('Chưa kết nối được máy chủ, bạn thử lại sau nhé.'); });
        }
        function setGuide() { if (window.KDGuide) KDGuide.setOn(!KDGuide.isOn()); playTapSound(700); renderSettings(); }
        function setGfx(m) { KDFx.set(m); playTapSound(700); renderSettings(); }
        function setSleepVal(k, v) { KDClock.setSleep(k, v); playTapSound(700); refreshCompanion(); }
        function setMealVal(k, v) { const o = mealTimes(); o[k] = v; try { localStorage.setItem('kdrive_meal_times', JSON.stringify(o)); } catch (e) { kdErr(e); } playTapSound(700); refreshCompanion(); }
        function setRm(k) { try { localStorage.setItem('kdrive_rm_' + k, rmOn(k) ? '0' : '1'); } catch (e) { kdErr(e); } playTapSound(700); renderSettings(); refreshCompanion(); }
        function quickSip(id) {
            const r = KDCloset.use(id);
            if (!r.ok) {
                if (r.why === 'wait') { const s = Math.ceil(r.wait / 1000); hubToast('Món này đang nghỉ, thử lại sau ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' nhé.'); }
                return;
            }
            const av = document.getElementById('comp-avatar'), bb = document.getElementById('comp-bubble');
            if (!av || !bb) return;
            av.innerHTML = kdMascot(getCompanion(), 5, wornOpts()) + cornerBadge();
            KDCloset.sip(av, id, refreshCompanion);
            bb.querySelector('span').textContent = r.line;
        }
        let askBusy = false;
        function careAnswer(k, v, btn) {            // chạm ô tích: ghi nhận, câu hỏi tắt
            if (askBusy) return; askBusy = true;
            playTapSound(v ? 820 : 600);
            if (v && btn) btn.classList.add('done');
            setTimeout(() => { try { careAskDone(k, v); } catch (e) { kdErr(e); } try { dailyLeft(); } catch (e) { kdErr(e); } askBusy = false; refreshCompanion(); }, v ? 380 : 0);
        }
        function nextCompanionLine() {            // chạm bong bóng để nghe câu khác
            if (typeof flowStage === 'function' && flowStage() === 'comp') { openFlowDialog(); return; }
            const bb = document.getElementById('comp-bubble'), n = parseInt(bb.dataset.n, 10) || 1;
            if (n < 2) return;
            playTapSound(); compIdx = (compIdx + 1) % n;
            const keep = compSig; refreshCompanion(); compSig = keep;
        }
        function openCompanionPicker(first) {
            companionFirst = !!first;
            KDSfx.play('companion', getCompanion());
            const own = ownedCompanions(), cur = getCompanion();
            compPick = own.includes(cur) ? cur : 'pig';
            document.getElementById('comp-close').style.display = first ? 'none' : '';
            document.getElementById('comp-title').textContent = first ? 'Cài đặt bản sao của bạn' : 'Đổi bạn đồng hành';
            { const sb = document.getElementById('comp-sub'); sb.style.display = first ? '' : 'none'; if (first) sb.textContent = 'Bản sao nhắc bạn tập mỗi ngày.'; }
            document.getElementById('comp-ok').textContent = first ? 'Cài đặt bản sao này' : 'Đồng hành ngay';
            const ids = Object.keys(KD_MASCOTS).filter(i => !KD_MASCOTS[i].gift || own.includes(i)), starters = ids.filter(i => KD_MASCOTS[i].starter), more = ids.filter(i => !KD_MASCOTS[i].starter);
            const aPr = id => { try { return KDActions.find(id).price; } catch (e) { return 0; } };
            const noteHtml = '';
            /* mỗi bạn chỉ có một dòng: sứ mệnh chuyển hóa của chính bạn ấy */
            const PAIN = { hero: 'Thức tỉnh năng lượng giữa đời thường', pig: 'Chữa lành & tái tạo bình an', kairos: 'Cảnh giác cao độ, tinh thần thép', lumina: 'Hải đăng định hướng không gian', aether: 'Kết nối tần số vũ trụ sâu thẳm', cat_mecha: 'Bản năng sinh tồn công nghệ cao', kuro: 'Hút vượng khí, thịnh vượng tâm trí', fox_quantum: 'Minh triết trước muôn vàn ngã rẽ', lion_zen: 'Tâm bất biến giữa dòng vạn biến', dragon_gold: 'Vững vàng giữ nhịp chặng cuối' };
            const card = id => {
                const m = KD_MASCOTS[id], has = own.includes(id), pain = (id === 'hero' ? PAIN.hero : '') || m.desc;
                return `<button type="button" class="comp-opt${has ? '' : ' locked'}${id === compPick ? ' sel' : ''}" data-id="${id}" ${has ? '' : 'aria-disabled="true"'} onclick="selectCompanion('${id}')">${kdMascot(id, 3)}<span class="co-name">${m.name}</span><span class="co-desc">${pain}</span>${has ? '' : `<span class="co-lock">${KDIcons.svg('lock')} Mở khóa: Ngày Vô Ngã ${m.vnNeed || ''}</span>`}</button>`;
            };
            document.getElementById('comp-grid').innerHTML = noteHtml + starters.map(card).join('') + (first ? '' : '<div class="comp-h">Bạn đồng hành đặc biệt</div>' + more.map(card).join(''));
            window.compCurRefresh = function () { const m = KD_MASCOTS[compPick]; if (!m) return; document.getElementById('cc-av').innerHTML = kdMascot(compPick, 3); document.getElementById('cc-name').textContent = m.name; document.getElementById('cc-pain').textContent = (compPick === 'hero' ? PAIN.hero : '') || m.desc || ''; };
            compCurRefresh();
            showModal('modal-companion');
        }
        function selectCompanion(id) {
            if (!ownedCompanions().includes(id)) return;   /* bạn chưa mở thì chỉ mở theo mốc ngày Vô Ngã, không mua */
            KDSfx.play('companion', id); compPick = id;
            document.querySelectorAll('#comp-grid .comp-opt').forEach(b => b.classList.toggle('sel', b.dataset.id === id));
            try { compCurRefresh(); } catch (e) { kdErr(e); }
        }
        function confirmCompanion() {
            if (!compPick) return;
            KDSfx.play('companion', compPick);
            try {
                localStorage.setItem('kdrive_companion', compPick);        // hiển thị ngay
                localStorage.setItem('kdrive_companion_pick', compPick);   // lõi ví sẽ xác nhận và áp dụng khi mở bài đo
                try { window.KDScene && KDScene.refresh(); } catch (e) { kdErr(e); }   // đổi bạn xong: nền và bảng màu đổi ngay
                localStorage.setItem('kdrive_companion_chosen', '1');
            } catch (e) { kdErr(e); }
            companionFirst = false;
            closeModal('modal-companion');
            refreshCompanion();
            try { applyWorkLock(); applyBedLock(); } catch (e) { kdErr(e); }   // đổi bạn đồng hành: tên nơi làm việc và phòng ngủ đổi theo ngay
            guideKick();
        }
        function maybeAskCompanion() {
            if (localStorage.getItem('kdrive_companion_chosen') === '1') return;
            try { if (setupActive()) return; } catch (e) { kdErr(e); }   /* người mới đang đi trong luồng cài đặt lần đầu */
            /* đã chọn bạn rồi (có bạn đã lưu, hoặc luồng người mới đã chạy): không hỏi lại. Muốn đổi thì vào Đổi bạn đồng hành ở trong */
            try { if (localStorage.getItem('kdrive_companion') || localStorage.getItem('kdrive_companion_pick') || flowRaw()) { localStorage.setItem('kdrive_companion_chosen', '1'); return; } } catch (e) { kdErr(e); }
            /* người đã dùng app (có nhật ký, đang có gói, hoặc đã có bạn đồng hành ngoài bạn mặc định) thì không bắt chọn lại */
            try {
                let used = false;
                try { used = (KDriveCore.getHistory() || []).length > 0; } catch (e) { kdErr(e); }
                try { if (!used && KD.tier().active) used = true; } catch (e) { kdErr(e); }
                try { if (!used && ownedCompanions().length > 1 && localStorage.getItem('kdrive_companion')) used = true; } catch (e) { kdErr(e); }
                if (used) { localStorage.setItem('kdrive_companion_chosen', '1'); return; }
            } catch (e) { kdErr(e); }
            setTimeout(() => { if (document.getElementById('view-hub').classList.contains('active')) openCompanionPicker(true); }, 700);
        }

        /* ---------- NÚT HIỂU BẠN + HƯỚNG DẪN TRONG NGÀY ---------- */
        function updateInsChip() { try { if (window.KDLazy && !KDLazy.loaded('KDProfile')) { KDLazy.later('KDProfile', updateInsChip); return; } if (window.KDProfile) KDProfile.paintChip(document.getElementById('ins-chip')); } catch (e) { kdErr(e); } }
        function guideShown(e) { return !!e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }
        /* ===== LUỒNG NGƯỜI MỚI SAU BÀI ĐO NHANH: nghe hát -> xem mục tiêu -> AI hiểu bạn -> chấm đỏ =====
           Chỉ chạy một lần cho người chơi mới (ngày dùng đầu tiên, chưa có nhật ký) khi đang bật "Chơi theo hướng dẫn".
           Trong lúc chưa xong, chưa cho vào Tập luyện: nhắc người chơi làm bước kế tiếp. */
        const FLOW_K = 'kdrive_flow';
        function flowRaw() { try { return localStorage.getItem(FLOW_K) || ''; } catch (e) { return ''; } }
        /* hướng dẫn người mới đang tắt (KDGuide.disabled): coi như luồng đã xong, không khóa nút nào, không chặn hộp nào */
        function flowStage() { if (window.KDGuide && KDGuide.disabled) return 'done'; return flowRaw(); }
        function flowSet(v) { try { localStorage.setItem(FLOW_K, v); } catch (e) { kdErr(e); } }
        /* đã chọn việc chính rồi thì bước "job" của luồng người mới coi như xong (trước đây vẫn kẹt và chặn Phòng ngủ bằng hộp "Chọn việc đã") */
        function flowOn() { if (flowStage() === 'job' && (workChosen() || !!compWork())) { setTimeout(() => { try { flowFinish(); } catch (e) { kdErr(e); } }, 0); return false; } return !!(window.KDGuide && KDGuide.isOn()) && ['ins', 'goals', 'input', 'comp', 'end', 'level', 'dot', 'job'].indexOf(flowStage()) >= 0; }
        /* đang trong luồng cài đặt lần đầu: chưa áp giờ đêm (không phủ mờ, không bắt đi ngủ) cho đến khi cài đặt xong */
        window.kdSetupOn = function () {
            try {
                const raw = flowRaw(), st = (window.KDGuide && KDGuide.disabled && raw !== '') ? 'done' : raw;   /* người mới chưa có nhật ký vẫn chưa áp giờ đêm */
                if (st === 'done') return false;
                try { if (setupActive()) return true; } catch (e) { kdErr(e); }   /* đang đi luồng cài đặt lần đầu: đĩa bay chờ, chưa áp giờ đêm */
                if (['ins', 'goals', 'input', 'comp', 'end', 'level', 'dot', 'tasks', 'job', 'work'].indexOf(st) >= 0) return true;   /* đang giữa luồng: chưa bao giờ có chiếc giường, dù hướng dẫn có đang bật hay không */
                if (st === '' && localStorage.getItem('kdrive_flow_init') !== '1') {   /* người mới chưa bấm "Bắt đầu thôi": cũng chưa cài đặt xong */
                    let n = 1; try { n = (KDriveCore.getHistory() || []).length; } catch (e) { kdErr(e); }
                    return n === 0 && (!window.KDGuide || KDGuide.daysUsed() <= 1);
                }
            } catch (e) { kdErr(e); }
            return false;
        };
        /* Lời chào đầu tiên khi người chơi mới vào Trạm điều phối */
        let __welcomeOpen = false;
        function flowWelcome() {
            try { if (localStorage.getItem('kdrive_setup_welcome') === '1') return false; } catch (e) { return false; }
            if (__welcomeOpen) return true;
            if (!window.KDConfirm) return false;
            __welcomeOpen = true;
            const done = () => { __welcomeOpen = false; try { localStorage.setItem('kdrive_setup_welcome', '1'); } catch (e) { kdErr(e); } setTimeout(() => { try { guideKick(); } catch (e) { kdErr(e); } }, 800); };
            KDConfirm.ask({ title: 'Sẵn sàng chưa?', body: 'Tạo bạn đồng hành AI của bạn.', art: 'spark', hideNo: true, ok: 'Bắt đầu ngay', onOk: done, onCancel: done });
            return true;
        }
        function flowMaybeStart() {
            if (flowStage() !== '' || localStorage.getItem('kdrive_flow_init') === '1' || !window.KDGuide || !KDGuide.isOn()) return;
            if (KDGuide.daysUsed() > 1) return;
            let n = 1; try { n = (KDriveCore.getHistory() || []).length; } catch (e) { kdErr(e); }
            if (n > 0) return;
            try { if (localStorage.getItem('kdrive_setup_welcome') !== '1') {   /* lần đầu: chờ mọi thứ lắng xuống một nhịp rồi mới hiện "Sẵn sàng chưa?" */
                if (!window.__welcomeQ) { window.__welcomeQ = true; window.__welcomeWait = true; setTimeout(() => { window.__welcomeWait = false; try { flowWelcome(); } catch (e) { kdErr(e); } }, 1600); }
                return;
            } } catch (e) { kdErr(e); }
            if (flowWelcome()) return;   /* lần đầu: lời chào trước, bấm Bắt đầu mới chạy luồng cài đặt */
            try { localStorage.setItem('kdrive_flow_init', '1'); } catch (e) { kdErr(e); }
            try { window.kdBB && kdBB('Bắt đầu luồng người mới (flow=ins): ngày dùng ' + KDGuide.daysUsed() + ', lịch sử trống'); } catch (e) { kdErr(e); }
            flowSet('ins');
        }
        function flowSync() {
            try { document.body.classList.toggle('flow-comp', flowStage() === 'comp' && !document.getElementById('fd')); } catch (e) { kdErr(e); }
        }
        function flowSteps() {
            const $g = id => document.getElementById(id), r = { ins: 1, goals: 2, input: 3, comp: 4, end: 5, level: 6, dot: 7, job: 8 }[flowStage()] || 9;
            return [
                { id: 'flow_ins', quiet: true, lock: true, done: r > 1, target: () => $g('ins-chip'), title: 'Phân tích và Cảnh báo' },
                { id: 'flow_goals', lock: true, done: r > 2, target: () => $g('sync-orb-btn'), title: 'Mục tiêu của bạn', must: true, long: 'Chạm quả cầu để mở Mục tiêu.', short: 'Chạm quả cầu để mở Mục tiêu.' },
                { id: 'flow_input', quiet: true, lock: true, done: r > 3, target: () => $g('sync-orb-btn'), title: 'Nhập chỉ số' },
                { id: 'flow_comp', quiet: true, lock: true, done: r > 4, target: () => (window.KDClock && KDClock.asleep() && guideShown($g('kd-wake'))) ? $g('kd-wake').querySelector('.kw-b') : compIsOpen() ? $g('comp-bubble') : $g('comp-tab'), title: 'Bạn đồng hành' },
                { id: 'flow_level', quiet: true, done: r > 6, target: () => $g('kdl-ok'), title: 'Level của bạn' },
                { id: 'flow_dot', lock: true, done: r > 7, target: () => $g('sync-orb-btn'), title: 'Nhiệm vụ hôm nay', must: true, long: 'Chạm quả cầu để xem việc hôm nay.', short: 'Chạm quả cầu để xem việc hôm nay.' },
                { id: 'flow_job', lock: true, done: r > 8 || workChosen() || !!pendJob() || !!document.querySelector('#co-ov:not([hidden])'), target: () => document.querySelector('#co-empty .co-e-b'), title: 'Thiết lập nhịp làm việc', must: true, long: 'Chọn công việc chính.', short: 'Chọn công việc chính.' }
            ];
        }

        /* ===== HỘP THOẠI ĐẦU TIÊN CỦA BẠN ĐỒNG HÀNH: bữa ăn -> nước -> mời widget (chỉ một lần, trong luồng người mới) ===== */
        function openFlowDialog(direct) {
            if (document.getElementById('fd')) return;
            if (document.querySelector('#co-ov:not([hidden]), #kdl, #sh-ov, .kdcf-ov.on, .pastel-modal.active, .kdp-ov.on')) { setTimeout(() => { try { openFlowDialog(direct); } catch (e) { kdErr(e); } }, 900); return; }   /* hộp khác đang mở: chờ đóng rồi mới hiện */
            const cn = (KD_MASCOTS[getCompanion()] || {}).name || 'Bạn đồng hành', hr = new Date().getHours();
            const night = hr >= 23 || hr < 5;   /* khuya: hỏi giấc ngủ, không hỏi bữa ăn */
            const meal = night ? null : hr >= 5 && hr < 10 ? ['sang', 'sáng'] : hr < 17 ? ['trua', 'trưa'] : ['toi', 'tối'];
            /* đọc trời: nhiệt độ và mưa lấy từ chip thời tiết, chưa có số liệu thì hỏi bình thường */
            const wxT = (() => { try { const e = document.getElementById('wx-cap-tx'), m = e && /(-?\d+)\s*°/.exec(e.textContent || ''); return m ? +m[1] : null; } catch (x) { return null; } })();
            const wxK = (() => { try { return (KDWeather.state() || {}).kind || ''; } catch (x) { return ''; } })();
            const rainy = /rain|drizzle|thunder|storm/.test(wxK), cold = wxT !== null && wxT <= 22, hot = wxT !== null && wxT >= 30;
            const sky = rainy && cold ? 'mưa lạnh' : rainy ? 'mưa' : cold ? 'lạnh' : hot ? 'nóng' : '';
            const el = document.createElement('div'); el.id = 'fd'; el.setAttribute('role', 'dialog');
            const bb = document.getElementById('comp-bubble'), av = document.getElementById('comp-avatar');
            const r = (bb && bb.getBoundingClientRect().height > 20) ? bb.getBoundingClientRect() : (av ? av.getBoundingClientRect() : { left: 12, top: 200, width: 300 });
            el.style.cssText = 'left:' + Math.max(10, Math.min(r.left, window.innerWidth - 250)) + 'px;right:10px;top:' + Math.max(70, Math.min(r.top, window.innerHeight - 340)) + 'px';
            /* hộp widget chặn cả màn hình: chạm ra ngoài hoặc phía sau không làm gì, chỉ bấm được hai nút trong hộp */
            const bk = document.createElement('div'); bk.id = 'fd-bk'; bk.style.cssText = 'position:fixed;inset:0;z-index:9890;background:rgba(6,4,22,.62);touch-action:none';
            ['click', 'pointerdown', 'touchstart', 'touchmove', 'wheel'].forEach(ev => bk.addEventListener(ev, e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }, { passive: false }));
            document.body.appendChild(bk);
            const rm0 = el.remove.bind(el); el.remove = () => { try { bk.remove(); } catch (e) { kdErr(e); } rm0(); };
            document.body.appendChild(el); playTapSound(800);
            const q = (id, fn) => { const b = el.querySelector(id); if (b) b.onclick = fn; };
            const me = () => { try { return careMe(); } catch (e) { return null; } };
            function wow() {
                const chips = ['Chưa', '1', '2', '3', '4', '5', 'Nhiều hơn'];
                el.querySelector('.fd-q').textContent = 'Bạn uống mấy ly nước rồi?';
                el.querySelector('.fd-a').innerHTML = chips.map((c, i) => '<button type="button" class="fd-c" data-n="' + (c === 'Chưa' ? 0 : c === 'Nhiều hơn' ? -1 : +c) + '">' + c + '</button>').join('');
                el.querySelector('.fd-a').onclick = e => {
                    const b = e.target.closest('.fd-c'); if (!b) return; playTapSound(760); let n = +b.dataset.n;
                    if (n === -1) { el.querySelector('.fd-a').innerHTML = [6, 7, 8, 9, 10].map(x => '<button type="button" class="fd-c" data-n="' + x + '">' + x + '</button>').join(''); return; }
                    try { const m = me(); if (m) { m.water = n; careMeSet(m); } } catch (e2) {}
                    widget();
                };
            }
            function widget() {
                { const m = el.querySelector('.fd-m'); if (m) m.textContent = ''; }
                el.querySelector('.fd-q').textContent = 'Nhập dữ liệu chỉ bằng một chạm'; el.style.left = '10px'; el.style.right = '10px';
                { const pv = document.createElement('div'); pv.className = 'fd-pv'; pv.innerHTML = kdWidgetPreview(); el.querySelector('.fd-q').after(pv); }
                el.querySelector('.fd-a').onclick = null;
                el.querySelector('.fd-a').innerHTML = '<button type="button" class="fd-go" id="fd-yes">Cài widget ngay</button><button type="button" class="fd-lt" id="fd-no">Để sau</button>';
                q('#fd-yes', () => { playTapSound(840); tryPinWidget(); if (!kdWidgetPlugin()) { finish(); return; } el.querySelector('.fd-q').textContent = ''; el.querySelector('.fd-a').innerHTML = ''; el.querySelector('.fd-m').textContent = 'Chọn Thêm trên hộp thoại của điện thoại nhé.'; let gone = false; const nx = () => { if (gone) return; gone = true; document.removeEventListener('visibilitychange', vis); finish(); }; const vis = () => { if (!document.hidden) setTimeout(nx, 600); }; document.addEventListener('visibilitychange', vis); setTimeout(nx, 6000); });
                q('#fd-no', () => { playTapSound(700); try { localStorage.setItem('kdrive_widget_later', String(Date.now())); } catch (e) { kdErr(e); } finish(); });
            }
            function tryPinWidget() {
                let ok = false;
                try { const P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.KDWidget; if (P && P.requestPin) { P.requestPin(); ok = true; } } catch (e) { kdErr(e); }
                if (!ok) hubToast('Nhấn giữ màn hình chính, chọn Widget, chọn K-DRIVE.');
            }
            function later() {   // "Để sau": ngón tay chỉ nút đóng
                try { localStorage.setItem('kdrive_widget_later', String(Date.now())); } catch (e) { kdErr(e); }
                el.classList.add('fd-hint');
                const x = el.querySelector('.fd-x'); x.hidden = false;
                x.onclick = () => finish();
            }
            function finish() {
                if (setupActive()) { el.remove(); setupSet('job'); try { if (workChosen() || !!compWork()) flowFinish(); } catch (e) { kdErr(e); } return; }   /* cài đặt lần đầu: xong widget sang chọn việc chính */
                el.remove(); flowSet('level');
                
                setTimeout(() => { try { pickLevel(false); guideKick(); } catch (e) { kdErr(e); } }, 350);
            }
            el.innerHTML = '<button type="button" class="fd-x" hidden aria-label="Đóng">&lsaquo;</button><div class="fd-n">' + esc2(cn.toUpperCase()) + '</div><div class="fd-m"></div><div class="fd-q"></div><div class="fd-a"></div>';
            /* bước 1: Tiểu Long chào theo buổi + nút tiếp tục; bước 2 (widget) mở sau khi bấm */
            el.querySelector('.fd-q').textContent = hr >= 5 && hr < 11 ? 'Chào buổi sáng! Ngày mới tràn đầy năng lượng nhé.' : hr >= 11 && hr < 17 ? 'Chào bạn! Chúc bạn một ngày làm việc thật hiệu quả.' : 'Chào buổi tối! Thư giãn và tái tạo lại năng lượng nhé.';
            el.querySelector('.fd-a').innerHTML = '<button type="button" class="fd-go" id="fd-next">Tiếp tục cài đặt</button>';
            q('#fd-next', () => { playTapSound(800); widget(); });
            if (direct) widget();   /* cài đặt lần đầu: vào thẳng bước widget, lời chào đã hiện ở bước 1 */
        }
        function esc2(t) { return String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
        /* Luồng người mới: sau Mục tiêu thì nhập đủ chỉ số còn thiếu trong ngày (từng mục một), xong mới xuống gặp bạn đồng hành */
        function flowInputStart() {
            if (flowStage() !== 'input' || document.querySelector('.pastel-modal.active, .kdp-ov.on')) return;
            setTimeout(() => { try { if (flowStage() === 'input') flowInputDone(); } catch (e) { kdErr(e); } }, 450);   /* không bật hộp hỏi phía trước: giấc ngủ và cân nặng được hỏi trong bảng Việc hôm nay */
        }
        function flowInputDone() {
            if (flowStage() !== 'input') return;
            flowSet('comp'); try { flowSync(); } catch (e) { kdErr(e); }
            setTimeout(() => { try { guideKick(); } catch (e) { kdErr(e); } }, 500);
        }
        function flowSkip(id) { const nx = { flow_ins: 'goals', flow_goals: 'input', flow_input: 'comp', flow_comp: 'level', flow_dot: 'job', flow_job: 'done' }[id]; if (nx) flowSet(nx); if (id === 'flow_comp') { setTimeout(() => { try { pickLevel(false); guideKick(); } catch (e) { kdErr(e); } }, 350); } if (id === 'flow_job') { try { KDGuide.setOn(false); } catch (e) { kdErr(e); } } }
        /* stage 'tasks': đang làm việc thể lực đầu tiên. Xong hết thì sang bước chọn việc chính và mở bảng chọn (chỉ hiện việc đang mở cửa). */
        function flowTasksCheck() {
            if (flowStage() !== 'tasks') return;
            if (workChosen() || !!compWork()) { flowSet('job'); try { flowFinish(); } catch (e) { kdErr(e); } return; }
            if (!window.KDDaily || !KDDaily.allDone(dailyAuto)) return;
            flowSet('job');
        }
        /* stage 'job' mà chưa chọn việc: nhịp một giây kiểm tra, không có bảng nào đang che thì mở bảng chọn */
        function flowJobOpen() { try { if (!window.__jobAsked && flowStage() === 'job' && !workChosen() && !compWork() && !pendJob() && !document.querySelector('#co-ov:not([hidden])') && !document.querySelector('#fd, .pastel-modal.active, .kdp-ov.on, .kdc-ov.on, .kdcf-ov.on, #sh-ov') && !(window.KDClock && KDClock.asleep && KDClock.asleep())) { window.__jobAsked = true; coOpen(); } } catch (e) { kdErr(e); } }
        /* ===== CÀI ĐẶT LẦN ĐẦU CHO NGƯỜI MỚI (không ngón tay, không màn tối, không khóa nút) =====
           Lời chào khởi tạo bạn đồng hành AI -> mức thể lực -> việc chính -> "Khởi tạo thành công" -> đĩa bay giới thiệu -> phim Radar -> đĩa bay bay tới.
           Trạng thái nhớ ở kd_setup_step (welcome, level, job, wait, done) nên thoát app giữa chừng vẫn tiếp tục đúng chỗ. */
        const SETUP_K = 'kd_setup_step';
        function setupStep() { try { return localStorage.getItem(SETUP_K) || ''; } catch (e) { return ''; } }
        function setupSet(v) { try { localStorage.setItem(SETUP_K, v); } catch (e) { kdErr(e); } }
        function setupIsNew() {
            try {
                const L = localStorage;
                if (L.getItem('kdrive_flow') || L.getItem('kdrive_flow_init') === '1') return false;
                if (workChosen() && window.KDDaily && KDDaily.hasLevel()) return false;   /* đã dùng rồi */
                if (L.getItem('kd_cycle_note')) return false;   /* đã xem phim Radar: cài đặt đã xong từ trước */
                return true;
            } catch (e) { return false; }
        }
        function setupActive() { const st = setupStep(); if (st === 'done') return false; if (st) return true; return setupIsNew(); }
        function setupIdle() {
            const h = document.getElementById('view-hub');
            if (!h || !h.classList.contains('active') || document.hidden) return false;
            try { if (window.KDClock && KDClock.asleep && KDClock.asleep()) return false; } catch (e) { kdErr(e); }
            return !document.querySelector('#fd, .pastel-modal.active, .kdp-ov.on, .kdc-ov.on, .kdcf-ov.on, .gp-ov.on, #sh-ov, #kdl, #co-ov:not([hidden]), #wc-pick, #kdrf, #kd-story, #slp, #jl-ov');
        }
        function setupEnd() {
            try {
                if (setupStep() === 'done') return;
                setupSet('done');
                const L = localStorage; L.setItem('kdrive_flow', 'done'); L.setItem('kdrive_flow_init', '1'); L.setItem('kdrive_setup_welcome', '1');
                try { nightRefreshAll(); } catch (e) { kdErr(e); }
                try { paintMagic(); } catch (e) { kdErr(e); }
            } catch (e) { kdErr(e); }
        }
        function setupTick() {
            try {
                if (!setupActive()) return;
                let st = setupStep();
                if (st === 'wait' || window.__afterJobStarted || !setupIdle()) return;
                if (!st) { st = 'welcome'; setupSet(st); try { localStorage.setItem('kd_quiet_day', dayStr()); usedDays(); } catch (e) { kdErr(e); } }
                if (st === 'welcome') {
                    if (localStorage.getItem('kdrive_setup_welcome') === '1' || !window.KDConfirm) { setupSet('level'); st = 'level'; }
                    else {
                        const ok = () => { try { localStorage.setItem('kdrive_setup_welcome', '1'); } catch (e) { kdErr(e); } setupSet('level'); };
                        KDConfirm.ask({ title: 'Sẵn sàng chưa?', body: 'Bắt đầu khởi tạo nhân vật AI đồng hành của bạn.', art: 'spark', hideNo: true, ok: 'Bắt đầu ngay', onOk: ok, onCancel: ok });
                        return;
                    }
                }
                if (st === 'level') { if (window.KDDaily && KDDaily.hasLevel()) { setupSet('widget'); st = 'widget'; } else if (window.KDDaily) { pickLevel(false); return; } }
                if (st === 'widget') { setupSet('widget'); openFlowDialog(true); return; }
                if (st === 'job') {
                    if (workChosen() || pendJob()) { setupSet('wait'); return; }
                    if (!window.__setupJobAsked) { window.__setupJobAsked = true; coOpen(); }   /* hỏi một lần mỗi lần mở app; đóng rồi thì thẻ "Bạn chưa có việc chính" ở dưới nhắc tiếp */
                    return;
                }
            } catch (e) { kdErr(e); }
        }
        function flowFinish() { try { setupEnd(); } catch (e) { kdErr(e); } if (flowStage() !== 'job') return; flowSet('done'); try { KDGuide.setOn(false); } catch (e) { kdErr(e); } try { nightRefreshAll(); } catch (e) { kdErr(e); } }
        function flowGo() {
            const st = flowStage();
            if (st === 'comp') openFlowDialog(); else if (st === 'input') { try { flowInputDone(); } catch (e) { kdErr(e); } } else if (st === 'goals') openGoalsScreen(); else if (st === 'ins') openInsight(); else if (st === 'end') flowEndCheck(true); else if (st === 'level') pickLevel(false); else if (st === 'dot') openTasksPopup(); else if (st === 'job') coOpen();
        }
        function flowBlock() {
            const st = flowStage(), cn = (KD_MASCOTS[getCompanion()] || {}).name || 'bạn đồng hành';
            const t = { comp: [cn + ' đang đợi bạn', 'chat'],
                        input: ['Ghi chỉ số hôm nay đã', 'activity'],
                        goals: ['Xem mục tiêu đã', 'flag'],
                        ins: ['Ghé Phân tích và Cảnh báo đã', 'brain'],
                        end: ['Còn một việc nhỏ nữa', 'check'],
                        job: ['Chọn việc đã', 'briefcase'],
                        level: ['Xem Level của bạn đã', 'flag'],
                        dot: ['Chạm chấm đỏ đã', 'check'] }[st] || ['', 'sparkle'];
            if (window.KDConfirm) KDConfirm.ask({ title: t[0], icon: t[1], tone: 'violet', hideNo: true, ok: 'Đi thôi', cancel: 'Đóng', onOk: flowGo }); else flowGo();
        }
        function flowEndCheck(force) { if (flowStage() !== 'end') return; flowSet('done'); try { guideKick(); } catch (e) { kdErr(e); } }
        function flowEndOk() { flowSet('done'); gpHide(); try { guideKick(); } catch (e) { kdErr(e); } }
        window.addEventListener('kdp-closed', () => { if (window.__insSeen && flowStage() === 'ins') { flowSet('goals'); window.__insSeen = false; } });

        function guideSteps() {
            try { flowMaybeStart(); flowSync(); } catch (e) { kdErr(e); }
            if (window.__welcomeWait) return [];   /* đang chờ hiện lời chào: chưa chỉ gì cả */
            const $g = id => document.getElementById(id);
            const devS = [['watch', 'sat-watch'], ['scale', 'sat-scale']].map(([k, id]) => ({ id: 'dev:' + k, quiet: true, lock: true, done: !guideShown($g(id)), target: () => $g(id), title: k }));
            if (flowOn()) return (['level', 'dot', 'job'].indexOf(flowStage()) >= 0 ? [] : devS).concat(flowSteps());
            const m = questModel(), cn = (KD_MASCOTS[getCompanion()] || {}).name || 'Bạn đồng hành';
            if (wakeNight()) return [{ id: 'luan:wake', done: !!m.items[1].done,   /* đánh thức giữa đêm: chỉ chỉ đúng một việc, việc nhà */
                target: () => { try { const b = $g('card-bed'), car = $g('wcar'); if (b && car) { const i = Array.from(car.children).filter(x => !x.hidden).indexOf(b); if (i >= 0 && Math.abs(car.scrollLeft - i * car.clientWidth) > 8) car.scrollTo({ left: i * car.clientWidth, behavior: 'smooth' }); } return $g('bed-cta') || b; } catch (e) { return null; } },
                title: 'Việc nhà', long: 'Khuya rồi, chỉ việc nhà làm được. Chạm Vào phòng ngủ.', short: 'Chạm Vào phòng ngủ để làm việc nhà.' }];
            const steps = [];
            // 1 · ghi chỉ số: nối thiết bị còn thiếu, hoặc chạm quả cầu
            const sw = guideShown($g('sat-watch')), ss = guideShown($g('sat-scale'));
            const which = sw ? 'watch' : (ss ? 'scale' : 'orb');
            steps.push({ id: 'measure:' + which, done: !!m.items[0].done || (which === 'orb' && localStorage.getItem('kdrive_input_full') === dayStr()),
                target: () => which === 'watch' ? $g('sat-watch') : which === 'scale' ? $g('sat-scale') : $g('sync-orb-btn'),
                quiet: which !== 'orb',
                title: which === 'watch' ? 'Nối đồng hồ' : which === 'scale' ? 'Nối cân' : 'Ghi chỉ số hôm nay',
                long: which === 'watch' ? 'Chạm để lấy số từ đồng hồ.' : which === 'scale' ? 'Chạm, rồi bước lên cân một lần.' : 'Chạm quả cầu, ghi nhanh vài ô.',
                short: which === 'orb' ? 'Chạm quả cầu để ghi hôm nay.' : 'Chạm để kết nối.' });
            // 1b · còn mục check-in chưa ghi: ngón tay chỉ lại quả cầu
            const ciRest = (() => { try { return ciLeft(); } catch (e) { return 0; } })();
            steps.push({ id: 'ci:left', done: ciRest === 0 || $g('sync-orb-btn').classList.contains('connected'), target: () => $g('sync-orb-btn'),
                title: 'Còn ' + ciRest + ' mục check-in', long: 'Chạm quả cầu để ghi nốt.', short: 'Chạm quả cầu để ghi nốt.' });
            // 2 · bài đo tốc độ não
            const sc0 = shiftNow(), gm = sc0.m;   /* giờ làm và giờ về lấy từ một nguồn: KDShift */
            steps.push({ id: 'test', done: !!m.items[2].done || gm < sc0.work[0] || gm >= sc0.work[1], target: () => document.getElementById('card-work'),
                title: 'Vào việc chính', long: 'Chạm để bắt đầu việc chính hôm nay.', short: 'Chạm để vào việc chính.' });
            // 3 · tập luyện riêng
            const wkN = wakeNight();
            steps.push({ id: wkN ? 'luan:wake' : 'luan', done: !!m.items[1].done || (gm < sc0.home[0] && !wkN),
                target: () => { try { const b = $g('card-bed'), car = $g('wcar'); if (b && car) { const i = Array.from(car.children).filter(x => !x.hidden).indexOf(b); if (i >= 0 && Math.abs(car.scrollLeft - i * car.clientWidth) > 8) car.scrollTo({ left: i * car.clientWidth, behavior: 'smooth' }); } return wkN ? ($g('bed-cta') || b) : b; } catch (e) { return null; } },   /* việc nhà luôn là thẻ Phòng ngủ (card-bed), không phải thẻ đầu tiên không nổi bật: từ khi có thẻ Việc thêm (đang khóa), cách cũ chỉ ngón tay vào thẻ khóa hoặc cái mép thẻ nằm ngoài màn hình */
                title: 'Việc nhà', long: wkN ? 'Khuya rồi, chỉ việc nhà làm được. Chạm Vào phòng ngủ.' : 'Chạm để dọn nhà trước khi ngủ.', short: wkN ? 'Chạm Vào phòng ngủ để làm việc nhà.' : 'Chạm để dọn nhà.' });
            // 4 · bạn đồng hành hỏi thăm
            let ask = null; try { const care = careNeed(); ask = (care && care.kind === 'sulk') ? null : careAskNow(); } catch (e) { ask = null; }
            const open = compIsOpen();
            steps.push({ id: 'comp:' + (open ? 'open' : 'closed'), done: !ask,
                target: () => open ? (document.querySelector('#comp-bubble .comp-ask') || $g('comp-bubble')) : $g('comp-tab'),
                title: open ? cn + ' đang hỏi' : cn + ' có lời nhắn', long: open ? 'Chạm ô tích để trả lời.' : 'Chạm mở lời nhắn.', short: open ? 'Chạm ô tích để trả lời.' : 'Chạm để mở lời nhắn.' });
            // 5 · hiểu bạn (những ngày đầu)
            const seen = localStorage.getItem('kdrive_guide_ins') === KDGuide.today();
            steps.push({ id: 'ins', done: seen || KDGuide.daysUsed() > 3, target: () => $g('ins-chip'),
                title: 'Phân tích và Cảnh báo', long: 'Chạm xem tiến độ 7 ngày.', short: 'Chạm xem tiến độ.' });
            return steps;
        }
        function initGuide() {
            updateInsChip();
            setInterval(setupTick, 1500);
            if (!window.KDGuide) return;
            setInterval(() => { try { flowSync(); flowEndCheck(); flowTasksCheck(); } catch (e) { kdErr(e); } }, 1000); setInterval(() => { try { flowJobOpen(); } catch (e) { kdErr(e); } }, 2500);
            KDGuide.init({
                onSkip: flowSkip,
                setupOn: () => { try { return window.kdSetupOn ? !!window.kdSetupOn() : false; } catch (e) { return false; } },
                onSkipAll: () => { flowSet('done'); try { flowSync(); } catch (e) { kdErr(e); } },
                canShow: () => { const h = document.getElementById('view-hub'); return !!h && localStorage.getItem('kdrive_companion_chosen') === '1' && h.classList.contains('active') && !document.querySelector('.pastel-modal.active:not(#modal-summary), .kdc-ov.on, .kdr.on, .kdp-ov.on, .kdcf-ov.on, .gp-ov.on, #fd, #kdrf, #co-ov:not([hidden]), #sh-ov') && !(window.KDActions && KDActions.active && KDActions.active()) && !document.body.classList.contains('leaving') && !document.body.classList.contains('stage-on'); },
                steps: guideSteps, toast: hubToast
            });
        }

        /* ---------- KHỞI ĐỘNG ---------- */
        window.addEventListener('DOMContentLoaded', () => {
            try { KDCloset.onChange(() => { refreshCompanion(); try { paintOrbSkin(isFullyConnected()); } catch (e) { kdErr(e); } }); } catch (e) { kdErr(e); }
            if (window.KDScenario && KDScenario.needIntro()) { location.replace('gioi_thieu_thiet_bi.html'); return; }   // đã đăng nhập mà chưa xác nhận thiết bị trong phiên này
            try { compDelayKick(7000); } catch (e) { kdErr(e); }
            initInputPanel();
            KDriveCore.checkMidnightReset();
            try { KDriveCore.watchMidnight(() => location.reload()); } catch (e) { kdErr(e); }   /* app mở qua 0:00: chốt ngày rồi tải lại */
            KDriveCore.runEmpatheticAIAnalysis();

            if (KDriveCore.isInitialized()) {
                switchView('view-hub');
                refreshOrbAndBadge();
                refreshTrainDots();
                maybeAskCompanion();
                initGuide();
                if (flowStage() === 'level' && window.KDGuide && KDGuide.isOn() && !quietNow()) setTimeout(() => { try { pickLevel(false); } catch (e) { kdErr(e); } }, 900);
                /* qua 5:00 mà app còn mở từ đêm: tự tiếp tục bước Chọn mức (đêm đã dừng ở hết cài widget) */
                setInterval(() => { try { const k = document.getElementById('kdl-ok'); if (flowStage() === 'level' && !quietNow() && window.KDGuide && KDGuide.isOn() && document.getElementById('view-hub').classList.contains('active') && !(k && k.offsetParent) && !document.querySelector('#fd, .pastel-modal.active, .kdcf-ov.on, .kdp-ov.on, .kdc-ov.on, .gp-ov.on')) pickLevel(false); } catch (e) { kdErr(e); } }, 20000);
                if (new URLSearchParams(location.search).get('tasks') === '1') { try { history.replaceState(null, '', location.pathname); } catch (e) { kdErr(e); } setTimeout(() => { try { if (document.getElementById('view-hub').classList.contains('active')) openTasksPopup(); } catch (e) { kdErr(e); } }, 700); }   /* từ hộp đếm ngược ở màn hình khác: mở Việc hôm nay */
                if (new URLSearchParams(location.search).get('pick') === '1') { try { history.replaceState(null, '', location.pathname); } catch (e) { kdErr(e); } setTimeout(() => openCompanionPicker(false), 400); }   /* dùng một lần: xoá ?pick=1 khỏi địa chỉ để quay lại từ Gói tháng/trang khác không bật lại bảng */   // từ trang Bạn đồng hành bấm "Đổi bạn"
            } else {
                openBodyInputScreen(false);
            }
        });

/* ===== QUÀ MỚI CHƯA GẮN: chấm đỏ trên bạn đồng hành + thẻ "Gắn hết" ngay tại Trạm =====
   Món cần gắn: Đĩa Vịt Vàng (phi thuyền) và Sao Thất Sắc (hiệu ứng). Ly Cocktail là đồ uống nên không cần gắn.
   Coi là "đã xem" khi người chơi bấm Gắn hết, hoặc tự gắn món đó, hoặc đã bấm Gắn hết ở màn nhận quà (d.gift_seen).
   Chỉ im lặng khi bạn ấy đang ngủ (ban đêm vẫn hiện bình thường), không hiện khi đang chạy hướng dẫn, đang có bảng mở hoặc bạn ấy đang ngủ. */
(function () {
    var NAMES = { ga_s_duck: 'Đĩa Vịt Vàng', mn_rainbow: 'Sao Thất Sắc' };
    var KDAY = 'kd_qg_day';
    function D() { return (window.KD && KD.data) || null; }
    function today() { var t = new Date(); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); }
    function worn(d, id) { var e = d.equipped || {}; return id === 'ga_s_duck' ? !!(e.ufo && e.ufo.hull === id) : e.mini === id; }
    function pending() {
        var d = D(); if (!d || !Array.isArray(d.owned_items)) return [];
        var seen = Array.isArray(d.gift_seen) ? d.gift_seen : [], out = [];
        Object.keys(NAMES).forEach(function (id) { if (d.owned_items.indexOf(id) >= 0 && seen.indexOf(id) < 0 && !worn(d, id)) out.push(id); });
        return out;
    }
    function quiet() { try { return !!(window.KDClock && KDClock.asleep && KDClock.asleep()); } catch (e) { return false; } }   /* chỉ im lặng khi bạn ấy đang ngủ; ban đêm vẫn hiện bình thường */
    function hubOn() { var h = document.getElementById('view-hub'); return !!(h && h.classList.contains('active')); }
    function busy() { try { return (typeof flowOn === 'function' && flowOn()) || !!document.querySelector('.pastel-modal.active, #kd-gift, #kd-snd-choice, #kd-open'); } catch (e) { return false; } }
    function equipAll() {
        var d = D(); if (!d) return;
        var list = pending();
        d.equipped = d.equipped || {}; d.gift_seen = Array.isArray(d.gift_seen) ? d.gift_seen : [];
        list.forEach(function (id) {
            if (id === 'ga_s_duck') { var u = {}, old = d.equipped.ufo || {}; Object.keys(old).forEach(function (k) { u[k] = old[k]; }); u.hull = id; d.equipped.ufo = u; }
            else d.equipped.mini = id;
            if (d.gift_seen.indexOf(id) < 0) d.gift_seen.push(id);
        });
        try { KD.save(); } catch (e) {}
        try { if (typeof refreshCompanion === 'function') refreshCompanion(); } catch (e) {}
        try { if (typeof hubToast === 'function') hubToast('Đã gắn xong.'); } catch (e) {}
    }
    function closeCard() { var c = document.getElementById('kd-qg'); if (c) c.remove(); }
    function showCard() {
        if (document.getElementById('kd-qg')) return;
        var list = pending(); if (!list.length) return;
        if (!document.getElementById('kd-qg-css')) {
            var st = document.createElement('style'); st.id = 'kd-qg-css';
            st.textContent = '#kd-qg{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);z-index:9000;max-width:420px;margin:0 auto;padding:14px 16px;border-radius:22px;background:linear-gradient(180deg,#3a2a7a,#241752);border:2px solid #f4cf7a;box-shadow:0 14px 34px rgba(8,4,30,.55);color:#fff;font-family:"Be Vietnam Pro",system-ui,sans-serif;animation:kdqgIn .35s both}'
                + '#kd-qg b{display:block;font-weight:800;font-size:18px;line-height:1.3;color:#ffe596;text-wrap:balance}'
                + '#kd-qg p{margin:4px 0 12px;font-weight:600;font-size:16px;line-height:1.4;text-wrap:pretty}'
                + '#kd-qg .r{display:flex;gap:10px}#kd-qg button{flex:1;min-height:48px;border:0;border-radius:999px;font:800 16px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}'
                + '#kd-qg .y{background:linear-gradient(180deg,#ffe596,#f0a93c);color:#2c1c4a}#kd-qg .n{background:rgba(255,255,255,.14);color:#fff}'
                + '.kd-newdot{position:absolute;top:-4px;right:-4px;width:20px;height:20px;border-radius:50%;background:#ff3b4e;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);z-index:6;cursor:pointer}'
                + '@keyframes kdqgIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){#kd-qg{animation:none}}';
            document.head.appendChild(st);
        }
        var c = document.createElement('div'); c.id = 'kd-qg'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Quà mới');
        c.innerHTML = '<b>Quà mới của bạn</b><p>' + list.map(function (id) { return NAMES[id]; }).join(' và ') + '</p><div class="r"><button type="button" class="y" id="kd-qg-y">Gắn hết</button><button type="button" class="n" id="kd-qg-n">Để sau</button></div>';
        document.body.appendChild(c);
        document.getElementById('kd-qg-y').onclick = function () { equipAll(); closeCard(); paintDot(); };
        document.getElementById('kd-qg-n').onclick = function () { try { localStorage.setItem(KDAY, today()); } catch (e) {} closeCard(); };
    }
    function paintDot() {
        var av = document.getElementById('comp-avatar'); if (!av) return;
        var d = av.querySelector('.kd-newdot'), on = pending().length > 0 && !quiet() && hubOn();
        if (!on) { if (d) d.remove(); return; }
        if (d) return;
        d = document.createElement('span'); d.className = 'kd-newdot'; d.setAttribute('role', 'button'); d.setAttribute('aria-label', 'Có quà mới chưa gắn');
        d.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); showCard(); }, true);
        av.appendChild(d);
    }
    function tick() {
        try {
            paintDot();
            if (!pending().length) { closeCard(); return; }
            var doneToday = false; try { doneToday = localStorage.getItem(KDAY) === today(); } catch (e) {}
            if (!doneToday && hubOn() && !quiet() && !busy()) { showCard(); try { localStorage.setItem(KDAY, today()); } catch (e) {} }
        } catch (e) {}
    }
    setTimeout(tick, 4500);
    setInterval(function () { try { paintDot(); } catch (e) {} }, 2500);
})();
