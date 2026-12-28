/**
 * K-DRIVE BRAIN ENGINE (kdrive_brain.js) — đối tượng window.KDriveCore
 * Bộ não trung tâm: Quản lý hồ sơ lõi, lưu nhật ký trọn đời,
 * đọc Samsung Health (Health Connect), A.I Thấu Cảm (7 ngày) & Đánh giá nhiệm vụ.
 */
(function (global) {
    'use strict';

    const KDriveCore = {
        isScanning: false,

        /* =========================================================
           1. HỒ SƠ CƠ THỂ & TÍNH MỤC TIÊU LÕI
        ========================================================= */
        getProfile() {
            const year = parseInt(localStorage.getItem('kdrive_core_year') || '0', 10);
            const height = parseFloat(localStorage.getItem('kdrive_core_height') || '0');
            const weight = parseFloat(localStorage.getItem('kdrive_core_weight_init') || localStorage.getItem('kdrive_core_weight') || '0');
            const sex = localStorage.getItem('kdrive_core_sex') === 'female' ? 'female' : (localStorage.getItem('kdrive_core_sex') === 'male' ? 'male' : null);
            if (year >= 1940 && height >= 100 && weight >= 30) {
                return { birthYear: year, height, weight, sex };
            }
            return null;
        },

        isInitialized() {
            const p = this.getProfile();
            return localStorage.getItem('kdrive_core_initialized') === 'true' && p !== null && p.sex !== null;
        },

        /* Nhóm tuổi: 'teen' = 16 đến 17 (tính theo năm sinh), 'adult' = từ 18. Nhóm teen KHÔNG có mục tiêu cân nặng, mỡ, nước,
           không ước tính mỡ, không cảnh báo hay chấm điểm về cân/mỡ (cân nặng chỉ ghi xu hướng). */
        ageOf(birthYear) { return new Date().getFullYear() - birthYear; },
        ageGroup() {
            let y = 0;
            try { y = parseInt(localStorage.getItem('kdrive_core_year') || '0', 10); } catch (e) {}
            if (!y) return 'adult';
            return this.ageOf(y) < 18 ? 'teen' : 'adult';
        },
        isTeen() { return this.ageGroup() === 'teen'; },

        /* Mục tiêu cân, mỡ, nước, nhịp tim từ năm sinh, chiều cao, cân nặng: công thức nằm ở máy chủ (POST /v1/profile/targets).
           Máy chỉ gửi hồ sơ, nhận lại số rồi ghi vào bộ nhớ. Chưa có mạng hoặc chưa đăng nhập thì để chờ, tự thử lại khi có mạng. */
        applyCoreTargets() {
            const self = this;
            let ls;
            try { ls = { y: parseInt(localStorage.getItem('kdrive_core_year') || '0', 10), h: parseFloat(localStorage.getItem('kdrive_core_height') || '0'), w: parseFloat(localStorage.getItem('kdrive_core_weight_init') || '0'), s: localStorage.getItem('kdrive_core_sex') }; } catch (e) { return Promise.resolve(false); }
            if (!(ls.y > 0 && ls.h > 0 && ls.w > 0) || !window.KDSync || !KDSync.api) return Promise.resolve(false);
            return KDSync.api('POST', '/v1/profile/targets', { year: ls.y, height: ls.h, weight: ls.w, sex: ls.s }).then(function (r) {
                if (!(r && r.status === 200 && r.json && r.json.ok && r.json.t)) return false;
                const t = r.json.t;
                try {
                    localStorage.setItem('kdrive_core_hr', String(t.hr));
                    if (t.group === 'teen') {
                        ['kdrive_target_weight', 'kdrive_target_fat', 'kdrive_target_water', 'kdrive_core_weight'].forEach(k => localStorage.removeItem(k));
                        localStorage.setItem('kdrive_core_agegroup', 'teen');
                    } else {
                        localStorage.setItem('kdrive_core_weight', t.weight.toFixed(1));
                        localStorage.setItem('kdrive_target_weight', t.weight.toFixed(1));
                        localStorage.setItem('kdrive_target_fat', t.fat.toFixed(1));
                        localStorage.setItem('kdrive_target_water', t.water.toFixed(1));
                        localStorage.setItem('kdrive_core_agegroup', 'adult');
                    }
                    localStorage.removeItem('kdrive_core_pending');
                } catch (e) { return false; }
                try { self.refreshLvTab(true); } catch (e) {}
                try { self.runEmpatheticAIAnalysis(); self.recalculateScore(); window.dispatchEvent(new Event('kd-level')); } catch (e) {}
                return true;
            }).catch(function () { return false; });
        },
        applyBodyEstimate() {
            const self = this;
            let p = null, pr = null;
            try { p = JSON.parse(localStorage.getItem('kdrive_body_pending') || 'null'); pr = this.getProfile(); } catch (e) {}
            if (!p || !(p.w > 0) || !pr || !(pr.height > 0) || !(pr.birthYear > 0) || !window.KDSync || !KDSync.api) return Promise.resolve(false);
            return KDSync.api('POST', '/v1/body/estimate', { year: pr.birthYear, height: pr.height, weight: p.w, sex: pr.sex }).then(function (r) {
                if (!(r && r.status === 200 && r.json && r.json.ok && r.json.t)) return false;
                try {
                    if (localStorage.getItem('kdrive_live_fat_src') !== 'measured') {
                        localStorage.setItem('kdrive_live_fat', r.json.t.fat.toFixed(1));
                        localStorage.setItem('kdrive_live_fat_src', 'estimated');
                        localStorage.setItem('kdrive_live_water', r.json.t.water.toFixed(1));
                    }
                    localStorage.removeItem('kdrive_body_pending');
                } catch (e) { return false; }
                try { self.recalculateScore(); } catch (e) {}
                return true;
            }).catch(function () { return false; });
        },
        ensureBodyEstimate() { try { if (localStorage.getItem('kdrive_body_pending')) return this.applyBodyEstimate(); } catch (e) {} return Promise.resolve(false); },

        ensureCoreTargets() { try { if (localStorage.getItem('kdrive_core_pending') === '1') return this.applyCoreTargets(); } catch (e) {} return Promise.resolve(false); },

        /* Từ 16 tuổi. Trả về { error } nếu không hợp lệ (không lưu gì). */
        saveProfile(birthYear, heightCm, weightKg, sex) {
            const age = new Date().getFullYear() - birthYear;
            if (!(age >= 16)) return { error: 'UNDER_16' };
            if (sex !== 'male' && sex !== 'female') return { error: 'NO_SEX' };
            localStorage.setItem('kdrive_core_sex', sex);

            localStorage.setItem('kdrive_core_year', String(birthYear));
            localStorage.setItem('kdrive_core_height', String(heightCm));
            localStorage.setItem('kdrive_core_weight_init', String(weightKg));
            localStorage.setItem('kdrive_core_initialized', 'true');
            /* cân nặng vừa khai ở hồ sơ tính luôn là cân nhập tay hôm nay (7 ngày), khỏi hỏi lại ở check-in */
            try { if (!this.getManualWeight(3650) && weightKg >= 30 && weightKg <= 250) localStorage.setItem('kdrive_manual_weight', JSON.stringify({ kg: parseFloat(Number(weightKg).toFixed(1)), ts: Date.now() })); } catch (e) {}

            /* mục tiêu cơ thể do máy chủ tính (applyCoreTargets). Hồ sơ mới: xoá mục tiêu cũ, đặt cờ chờ, rồi gọi máy chủ ngay. */
            ['kdrive_target_weight', 'kdrive_target_fat', 'kdrive_target_water', 'kdrive_core_weight', 'kdrive_core_hr'].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
            localStorage.setItem('kdrive_core_agegroup', age < 18 ? 'teen' : 'adult');
            localStorage.setItem('kdrive_core_pending', '1');
            const ready = this.applyCoreTargets();
            this.runEmpatheticAIAnalysis();
            this.recalculateScore();

            return Object.assign({ ready }, this.getTargets());
        },

        /* Mục tiêu: bảng cố định theo Level (bước, nhịp tim) và chuẩn gốc (ngủ 6 giờ, nhóm 16-17 là 8 giờ). A.I KHÔNG đổi mục tiêu, chỉ phân tích và cảnh báo.
           Chỉ số người chơi tự chỉnh bằng tay (đánh dấu trong kdrive_target_user) thì giữ đúng số đó. Cân, mỡ, nước lấy từ hồ sơ; chưa có hồ sơ thì trả 0 (không hiện mục tiêu). */
        userTargets() { try { return JSON.parse(localStorage.getItem('kdrive_target_user') || '{}') || {}; } catch (e) { return {}; } },
        setUserTarget(k, v) { try { const u = this.userTargets(); u[k] = 1; localStorage.setItem('kdrive_target_user', JSON.stringify(u)); localStorage.setItem('kdrive_target_' + k, String(v)); } catch (e) {} },
        getTargets() {
            const n = k => parseFloat(localStorage.getItem(k)) || 0, u = this.userTargets(), f = this.fixedGoals(), teen = this.isTeen();
            const own = (k, fixed) => (u[k] && n('kdrive_target_' + k) > 0) ? n('kdrive_target_' + k) : fixed;
            return {
                hr: own('hr', f.hr),
                steps: own('steps', f.steps),
                sleep: own('sleep', teen ? 8.0 : 6.0),
                weight: teen ? 0 : own('weight', n('kdrive_core_weight')),
                fat: teen ? 0 : n('kdrive_target_fat'),
                water: teen ? 0 : n('kdrive_target_water')
            };
        },
        /* lọc số bất thường trước khi tính: ngủ trên 14 giờ, bước trên 60.000, nhịp tim dưới 30 hoặc trên 220 thì coi như không có số */
        okVal(k, v) { v = parseFloat(v); if (!(v > 0)) return 0; if (k === 'sleep' && v > 14) return 0; if (k === 'steps' && v > 60000) return 0; if (k === 'hr' && (v < 30 || v > 220)) return 0; return v; },

        getLiveMetrics() {
            return {
                hr: parseFloat(localStorage.getItem('kdrive_live_hr') || '0') || 0,
                weight: parseFloat(localStorage.getItem('kdrive_live_weight') || '0') || 0,
                sleep: parseFloat(localStorage.getItem('kdrive_live_sleep') || '0') || 0,
                fat: parseFloat(localStorage.getItem('kdrive_live_fat') || '0') || 0,
                water: parseFloat(localStorage.getItem('kdrive_live_water') || '0') || 0,
                steps: parseInt(localStorage.getItem('kdrive_live_steps') || '0', 10) || 0
            };
        },

        /* =========================================================
           1b. THIẾT BỊ CỦA NGƯỜI DÙNG, NGUỒN DỮ LIỆU, CHECK-IN CẢM NHẬN, CÂN NẶNG NHẬP TAY
           - Người chưa có cân/đồng hồ khai báo một lần: app không báo thiếu dữ liệu nữa, đổi sang gợi ý nhẹ.
           - Số đo từ thiết bị luôn thắng nhập tay; nhập tay nhận Coin như số đo thiết bị (chuyên cần là chuyên cần; xem kdrive_core.js, nguồn "measure_manual").
        ========================================================= */
        /* Thiết bị đã khai báo (gốc, không tính công tắc trong ngày) */
        rawDevices() {
            let o = {};
            try { o = JSON.parse(localStorage.getItem('kdrive_devices') || '{}') || {}; } catch (e) { o = {}; }
            const pick = v => (v === true || v === false) ? v : null;      // null = chưa hỏi
            return { watch: pick(o.watch), scale: pick(o.scale) };
        },
        /* Công tắc "Hôm nay mình không đeo đồng hồ": chỉ có hiệu lực đúng ngày bật, tự tắt lúc 0:00. Bật thì cả ngày tính như chưa có đồng hồ. */
        dayNoWatch() { try { return localStorage.getItem('kdrive_nowatch_day') === (window.kdDayDate?kdDayDate():new Date()).toDateString() && this.rawDevices().watch === true; } catch (e) { return false; } },
        setDayNoWatch(on) {
            try { if (on && this.rawDevices().watch === true) localStorage.setItem('kdrive_nowatch_day', (window.kdDayDate?kdDayDate():new Date()).toDateString()); else localStorage.removeItem('kdrive_nowatch_day'); } catch (e) {}
            return this.dayNoWatch();
        },
        /* Công tắc "Hôm nay mình không có cân" (đi công tác...): cùng luật với công tắc đồng hồ, tự tắt lúc 0:00. */
        dayNoScale() { try { return localStorage.getItem('kdrive_noscale_day') === (window.kdDayDate?kdDayDate():new Date()).toDateString() && this.rawDevices().scale === true; } catch (e) { return false; } },
        setDayNoScale(on) {
            try { if (on && this.rawDevices().scale === true) localStorage.setItem('kdrive_noscale_day', (window.kdDayDate?kdDayDate():new Date()).toDateString()); else localStorage.removeItem('kdrive_noscale_day'); } catch (e) {}
            return this.dayNoScale();
        },
        /* số ngày liên tiếp có khai báo đồng hồ mà không nhận được nhịp tim hay giấc ngủ nào từ máy (để hỏi "Bạn còn đeo đồng hồ không?") */
        watchGoneDays() {
            try {
                if (this.rawDevices().watch !== true) return 0;
                const seen = localStorage.getItem('kdrive_watch_seen');
                if (!seen) { localStorage.setItem('kdrive_watch_seen', this.dayKey()); return 0; }
                const t0 = Date.parse(this.dayKey() + 'T00:00:00'), t1 = Date.parse(seen + 'T00:00:00');
                return isNaN(t0 - t1) ? 0 : Math.max(0, Math.round((t0 - t1) / 864e5));
            } catch (e) { return 0; }
        },
        /* máy có số liệu mà người dùng đã khai không có thiết bị: trả về {watch,scale} còn cần hỏi (đã trả lời "Không" thì không hỏi lại) */
        devSeen() {
            try {
                const sn = JSON.parse(localStorage.getItem('kdrive_dev_seen') || '{}') || {}, dn = JSON.parse(localStorage.getItem('kdrive_dev_deny') || '{}') || {}, rd = this.rawDevices();
                return { watch: !!(sn.watch && !dn.watch && rd.watch === false), scale: !!(sn.scale && !dn.scale && rd.scale === false) };
            } catch (e) { return {}; }
        },
        devSeenAnswer(kind, yes) {
            try {
                const sn = JSON.parse(localStorage.getItem('kdrive_dev_seen') || '{}') || {}, dn = JSON.parse(localStorage.getItem('kdrive_dev_deny') || '{}') || {};
                if (yes) this.setDevices(kind === 'watch' ? true : undefined, kind === 'scale' ? true : undefined); else dn[kind] = 1;
                delete sn[kind];
                localStorage.setItem('kdrive_dev_seen', JSON.stringify(sn)); localStorage.setItem('kdrive_dev_deny', JSON.stringify(dn));
            } catch (e) {}
        },
        /* Bằng chứng có đồng hồ: giấc ngủ từ máy hôm nay, hoặc đã thấy giấc ngủ từ máy hôm qua (ân hạn 1 ngày: đêm đó chưa ngủ hay đồng hồ chưa kịp đồng bộ thì không báo oan). Bước chân và nhịp tim không tính (điện thoại và cân cũng cho ra). */
        watchEvidence(v) {
            try {
                v = v || this.getLiveMetrics();
                if (v.sleep > 0 && localStorage.getItem('kdrive_sleep_src') !== 'manual') return true;
                const seen = localStorage.getItem('kdrive_sleep_seen'); if (!seen) return false;
                const n = Math.round((Date.parse(this.dayKey() + 'T00:00:00') - Date.parse(seen + 'T00:00:00')) / 864e5);
                return !isNaN(n) && n <= 1;
            } catch (e) { return false; }
        },
        watchStillOn() { try { localStorage.setItem('kdrive_watch_seen', this.dayKey()); } catch (e) {} },
        getDevices() {
            const d = this.rawDevices();
            return { watch: this.dayNoWatch() ? false : d.watch, scale: this.dayNoScale() ? false : d.scale };
        },
        devicesAsked() {
            try { if ((JSON.parse(localStorage.getItem('kdrive_devices') || '{}') || {}).asked === true) return true; } catch (e) {}
            const d = this.getDevices();
            return d.watch !== null && d.scale !== null;
        },
        setDevices(watch, scale) {
            const cur = this.rawDevices();
            const next = {
                watch: (watch === true || watch === false) ? watch : cur.watch,
                scale: (scale === true || scale === false) ? scale : cur.scale
            };
            localStorage.setItem('kdrive_devices', JSON.stringify({ watch: next.watch, scale: next.scale, asked: true }));   // đã trả lời một lần thì không hỏi lại
            return next;
        },
        /* Giờ địa phương kèm múi giờ (vd 2026-11-22T06:40:00+07:00): lưu để sau này so sánh giờ ngủ/thức, không phụ thuộc máy đổi múi giờ */
        localISO(d) {
            d = d instanceof Date ? d : new Date(d);
            if (isNaN(d.getTime())) return null;
            const p = n => String(n).padStart(2, '0'), o = -d.getTimezoneOffset(), a = Math.abs(o);
            return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) + (o >= 0 ? '+' : '-') + p(Math.floor(a / 60)) + ':' + p(a % 60);
        },
        /* Nguồn của từng chỉ số trong ngày: 'device' (đo thật) | 'manual' (tự nhập/ước tính từ số tự nhập) | null (không có số) */
        metricSources(live) {
            live = live || this.getLiveMetrics();
            const src = this.getSources();
            const dev = v => (v > 0 ? 'device' : null);   // (giữ lại cho nơi khác)
            const wSrc = live.weight > 0 ? (src.weight === 'device' ? 'device' : 'manual') : null;
            const fatMeasured = localStorage.getItem('kdrive_live_fat_src') === 'measured';
            return {
                hr: live.hr > 0 ? (localStorage.getItem('kdrive_src_hr') === 'manual' ? 'manual' : 'device') : null, sleep: live.sleep > 0 ? (localStorage.getItem('kdrive_sleep_src') === 'manual' ? 'manual' : 'device') : null,
                steps: live.steps > 0 ? (localStorage.getItem('kdrive_src_steps') === 'manual' ? 'manual' : 'device') : null,
                weight: wSrc,
                fat: live.fat > 0 ? (fatMeasured ? 'device' : 'manual') : null,
                water: live.water > 0 ? (fatMeasured ? 'device' : 'manual') : null
            };
        },
        getSources() {
            const s = k => { const v = localStorage.getItem(k); return (v === 'device' || v === 'manual') ? v : null; };
            return { watch: s('kdrive_src_watch'), weight: s('kdrive_src_weight') };
        },
        /* Cân nặng nhập tay gần nhất còn hạn (mặc định 7 ngày): cân nặng đổi chậm nên không bắt nhập mỗi ngày */
        getManualWeight(maxDays) {
            try {
                const o = JSON.parse(localStorage.getItem('kdrive_manual_weight') || 'null');
                if (!o || !(o.kg >= 30 && o.kg <= 250) || !o.ts) return null;
                const days = Math.floor((Date.now() - o.ts) / 86400000);
                if (days < 0 || days > (maxDays == null ? 7 : maxDays)) return null;
                return { kg: o.kg, days };
            } catch (e) { return null; }
        },
        /* Người chưa có cân: dùng lại cân nặng nhập tay còn hạn cho hôm nay (không tính là nhập mới hôm nay) */
        ensureCarriedWeight() {
            if (this.getDevices().scale !== false) return;
            if (parseFloat(localStorage.getItem('kdrive_live_weight') || '0') > 0) return;
            const mw = this.getManualWeight(7);
            if (!mw) return;
            localStorage.setItem('kdrive_live_weight', mw.kg.toFixed(1));
            localStorage.setItem('kdrive_src_weight', 'manual');
            try { const o = JSON.parse(localStorage.getItem('kdrive_manual_weight') || 'null'); if (o && o.ts) localStorage.setItem('kdrive_live_weight_at', this.localISO(new Date(o.ts))); } catch (e) {}
        },
        /* ===== CHECK-IN THEO MỤC, CẢ NGÀY (kdrive_ci2) =====
           sleepB 0..5 (0 = chưa ngủ, 1 dưới 5, 2 5-6, 3 6-7, 4 7-8, 5 trên 8 giờ; 0 là một câu trả lời nhưng KHÔNG ghi số giờ ngủ) | walk 0..3 (chưa, 10, 20, 30+ phút) | ex 0..2 (chưa, nhẹ, xong) | feel 1..3 (ngăn Bản thân, không bắt buộc)
           Mỗi mục lưu ngay khi chạm. Hết lượt lúc 0:00 (khóa theo ngày). Đi bộ đạt từ 20 phút, tập thể dục đạt khi chọn "xong". */
        SLEEP_BANDS: [{ h: 0, l: 'Chưa ngủ' }, { h: 4.5, l: 'Dưới 5 giờ' }, { h: 5.5, l: '5 đến 6 giờ' }, { h: 6.5, l: '6 đến 7 giờ' }, { h: 7.5, l: '7 đến 8 giờ' }, { h: 8.5, l: 'Trên 8 giờ' }],
        /* Level (kdrive_level, 1 đến 9): số phút vận động theo Level (5 đến 20). Mục "đạt" vẫn là ô thứ 3 (walk >= 2), chỉ đổi số phút ghi trên ô cho khớp Level. */
        /* Mục tiêu bước chân hôm nay theo Level, dùng chung cho điện thoại và đồng hồ */
        stepGoal() { return this.STEP_TABLE[this.lvIdx()]; },   /* một bảng chung cho điện thoại và đồng hồ */
        /* ===== MỤC TIÊU THỂ LỰC THEO LEVEL VÀ THEO LUỒNG: MỘT CHỖ DUY NHẤT =====
           Bảng 9 Level bên dưới. Có đồng hồ: bước chân và nhịp tim giữ trên 50% đến 70% nhịp tim tối đa (208 trừ 0,7 nhân tuổi); chưa có tuổi thì 110 / 125 / 140.
           Không đồng hồ: vận động bấm giờ (5 đến 20 phút) và bước chân do điện thoại đếm. Điện thoại và đồng hồ dùng chung một bảng bước chân.
           Mục tiêu là BẢNG CỐ ĐỊNH cho mọi người, A.I không đổi mục tiêu. Từ ngày thứ 8 A.I (mặc định bật, tắt được, chạy ngay trên máy) chỉ phân tích nhật ký và cảnh báo thói quen (aiWarn).
           Giới hạn an toàn: nhịp tim sàn 50%, trần 85% nhịp tối đa; bước chân trần 10.000 (8.000 từ 60 tuổi). */
        /* ===== 9 LEVEL (thay 3 mức tự chọn) =====
           MỘT BẢNG DUY NHẤT cho mọi thứ tính theo số ngày Vô Ngã: Level, tặng nhân vật (kd_charsync), cửa hàng, thanh tiến độ, hồ sơ.
           LV_CUM = số ngày cộng dồn để XONG mỗi Level; nhân vật LV_CHAR[i] đến đúng khi xong Level i+1. Sau Level 9 còn chặng vượt cấp tới LV_HL ngày: tặng Hắc Long Thần và mở Radar vũ trụ.
           Qua Level 9 vẫn cộng dồn ở mục tiêu Level 9. Lỡ ngày không bị trừ. Mục tiêu của ngày CHỐT từ số ngày TRƯỚC hôm nay (lưu trong kdrive_daily.lv), nên đạt Vô Ngã giữa ngày không làm mục tiêu hôm đó tăng.
           Số ngày lấy từ MỘT nguồn: vnDays(). Nơi nào cần số ngày Vô Ngã đều gọi hàm này, không tự đếm lại. */
        /* BẢNG LEVEL do máy chủ giữ (POST /v1/level/table): ngày lên cấp (LV_CUM), nhân vật theo Level (LV_CHAR), mốc Hắc Long Thần (LV_HL),
           mục tiêu theo Level (nước, thở, vận động, bước, nhịp tim) và giới hạn an toàn. Máy nhớ bản gần nhất trong kdrive_lvtab (làm mới 12 giờ một lần hoặc khi đổi năm sinh).
           Chưa có bảng (máy mới chưa có mạng): số trung tính, KHÔNG có nhân vật nào (LV_CHAR rỗng) và mốc Hắc Long Thần không bao giờ tới, để không tặng hay gỡ nhầm. */
        _lvRaw: null, _lvObj: null,
        lvTab() {
            let raw = null; try { raw = localStorage.getItem('kdrive_lvtab'); } catch (e) {}
            if (raw !== this._lvRaw) { this._lvRaw = raw; let o = null; try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; } this._lvObj = (o && o.t && Array.isArray(o.t.cum) && o.t.cum.length === 9) ? o.t : null; }
            return this._lvObj;
        },
        lvReady() { return !!this.lvTab(); },
        get LV_CUM() { const t = this.lvTab(); return t ? t.cum : [3, 6, 9, 12, 15, 18, 21, 24, 27]; },
        get LV_NEED() { return this.LV_CUM.map((c, i) => c - (i ? this.LV_CUM[i - 1] : 0)); },
        get LV_CHAR() { const t = this.lvTab(); return t ? t.chars : []; },
        get LV_HL() { const t = this.lvTab(); return t ? t.hl : 9999; },
        get LV_WATER() { const t = this.lvTab(); return t ? t.water : [4, 4, 4, 4, 4, 4, 4, 4, 4]; },
        get LV_BREATH() { const t = this.lvTab(); return t ? t.breath : [1, 1, 1, 1, 1, 1, 1, 1, 1]; },
        get LV_MOVE() { const t = this.lvTab(); return t ? t.move : [5, 5, 5, 5, 5, 5, 5, 5, 5]; },
        get STEP_TABLE() { const t = this.lvTab(); return t ? t.steps : [2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000]; },
        get HR_ROWS() { const t = this.lvTab(); return t ? t.hr : [110, 110, 110, 110, 110, 110, 110, 110, 110]; },
        get HR_CAP() { const t = this.lvTab(); return t ? t.hrCap : 0.85; },
        get HR_FLOOR_PCT() { const t = this.lvTab(); return t ? t.hrFloorPct : 0.5; },
        get HR_FLOOR_NOAGE() { const t = this.lvTab(); return t ? t.hrFloorNoAge : 100; },
        get STEP_CEIL() { const t = this.lvTab(); return t ? t.stepCeil : 10000; },
        get STEP_CEIL_60() { const t = this.lvTab(); return t ? t.stepCeil60 : 8000; },
        refreshLvTab(force) {
            if (!window.KDSync || !KDSync.api) return Promise.resolve(false);
            let y = 0; try { y = parseInt(localStorage.getItem('kdrive_core_year') || '0', 10) || 0; } catch (e) {}
            let o = null; try { o = JSON.parse(localStorage.getItem('kdrive_lvtab') || 'null'); } catch (e) { o = null; }
            if (!force && o && o.t && o.y === y && Date.now() - (o.at || 0) < 12 * 3600 * 1000) return Promise.resolve(true);
            return KDSync.api('POST', '/v1/level/table', { year: y }).then(r => {
                if (!(r && r.status === 200 && r.json && r.json.ok && r.json.t && Array.isArray(r.json.t.cum))) return false;
                const same = !!(o && o.t) && JSON.stringify(o.t) === JSON.stringify(r.json.t);
                try { localStorage.setItem('kdrive_lvtab', JSON.stringify({ y, at: Date.now(), t: r.json.t })); } catch (e) { return false; }
                if (!same) { try { window.dispatchEvent(new Event('kd-level')); } catch (e) {} }
                return true;
            }).catch(() => false);
        },
        lvFromDays(n) { n = Math.max(0, n | 0); let i = 0; while (i < 8 && n >= this.LV_CUM[i]) i++; return i + 1; },   /* 1..9 */
        /* nhân vật nhận được khi xong Level n (1..9), và ngược lại: nhân vật đến ở mốc nào (số ngày cộng dồn), 0 nếu không nằm trong bảng */
        lvChar(n) { return this.LV_CHAR[(n | 0) - 1] || ''; },
        charNeed(id) { if (id === 'hac_long') return this.LV_HL; const i = this.LV_CHAR.indexOf(id); return i < 0 ? 0 : this.LV_CUM[i]; },
        /* số ngày Vô Ngã đã chốt (đúng cách đếm của phần thưởng bạn đồng hành). NGUỒN DUY NHẤT. */
        vnDays() { try { const s = this.mushinStats(); return Math.max(0, (s && s.shopTotal) || 0); } catch (e) { return 0; } },   /* chỉ shopTotal: không rơi sang total, vì total còn đếm cả dòng tự điểm danh chờ Trí (s=1, t=0) mà shopTotal cố ý bỏ */
        /* như trên nhưng bỏ ngày hôm nay (để chốt Level của ngày): lấy vnDays() rồi trừ dòng sổ của hôm nay nếu nó đang được tính */
        vnDaysBefore() {
            try {
                const t = this.dayKey(), e = this.getMushinLog().find(x => x && x.d === t), counted = !!e && !(e.s === 1 && e.t === 0);
                return Math.max(0, this.vnDays() - (counted ? 1 : 0));
            } catch (e) { return 0; }
        },
        /* Level của HÔM NAY (1..9): đọc từ ngày đã chốt trong kdrive_daily, chưa có thì tính từ số ngày trước hôm nay */
        lvToday() {
            try { const o = JSON.parse(localStorage.getItem('kdrive_daily') || 'null'), t = (window.kdDayDate ? kdDayDate() : new Date()); const d = t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); if (o && o.d === d && o.lv >= 1 && o.lv <= 9) return o.lv | 0; } catch (e) {}
            return this.lvFromDays(this.vnDaysBefore());
        },
        /* tiến độ Level theo số ngày tính cả hôm nay: { n, days, from, need, done, left, fin, cap, char, hl, hlLeft }
           hl = true khi đã xong Level 9 và đang ở chặng vượt cấp (hlLeft = số ngày còn lại để gặp Hắc Long Thần; 0 khi đã đủ) */
        lvInfo(n) {
            n = n >= 1 && n <= 9 ? n | 0 : this.lvToday();
            if (!this.lvReady()) return { n, days: this.vnDays(), from: 0, need: 1, done: 0, left: 1, fin: false, cap: false, char: '', hl: false, hlLeft: 0 };   /* chưa có bảng Level từ máy chủ */
            const days = this.vnDays(), from = n > 1 ? this.LV_CUM[n - 2] : 0, need = this.LV_NEED[n - 1], done = Math.max(0, Math.min(need, days - from));
            const fin = days >= this.LV_CUM[n - 1], cap = n === 9;
            return { n, days, from, need, done, left: need - done, fin, cap, char: this.lvChar(n), hl: cap && fin, hlLeft: cap && fin ? Math.max(0, this.LV_HL - days) : 0 };
        },
        lvIdx(id) {
            if (typeof id === 'number' && id >= 1 && id <= 9) return id - 1;
            if (typeof id === 'string' && /^[1-9]$/.test(id)) return parseInt(id, 10) - 1;
            return this.lvToday() - 1;
        },
        ageNow() { let y = 0; try { y = parseInt(localStorage.getItem('kdrive_core_year') || '0', 10) || 0; } catch (e) {} const a = y > 1900 ? new Date().getFullYear() - y : 0; return (a >= 13 && a <= 100) ? a : 0; },
        /* sàn nhịp tim theo % nhịp tối đa (người lớn tuổi không bị đẩy lên mức cao); chưa có tuổi thì 100 */
        hrFloor() { const m = this.hrMax(); return m > 0 ? Math.round(m * this.HR_FLOOR_PCT) : this.HR_FLOOR_NOAGE; },
        /* sàn bước chân = Level 1 của bảng (2.000, chung cho điện thoại và đồng hồ), trần 10.000, từ 60 tuổi 8.000 (lợi ích chững lại) */
        stepFloor() { return this.STEP_TABLE[0]; },
        stepCeil() { return this.ageNow() >= 60 ? this.STEP_CEIL_60 : this.STEP_CEIL; },
        hrMax() { const a = this.ageNow(); return a > 0 ? 208 - 0.7 * a : 0; },
        absentDays() { try { const ds = this.getHistory().map(e => (e && e.date) ? Date.parse(e.date) : NaN).filter(x => !isNaN(x)); if (!ds.length) return 0; const t0 = new Date((window.kdDayDate ? kdDayDate() : new Date()).toDateString()).getTime(); return Math.max(0, Math.round((t0 - Math.max.apply(null, ds)) / 864e5)); } catch (e) { return 0; } },
        aiOn() {
            try {
                if (this.inLearning() || !(window.KDDaily && KDDaily.hasLevel())) return false;
                const raw = localStorage.getItem('kdrive_daily_ai'), o = raw ? JSON.parse(raw) : null;
                if (o && o.on === false) return false;
                if (!o) localStorage.setItem('kdrive_daily_ai', JSON.stringify({ on: true, auto: 1 }));   /* mặc định bật từ ngày thứ 8 */
                return true;
            } catch (e) { return false; }
        },
        setAiOn(on) { try { localStorage.setItem('kdrive_daily_ai', JSON.stringify({ on: !!on })); window.dispatchEvent(new Event('kd-level')); } catch (e) {} },
        /* bảng cố định cho mức đang chọn (hoặc mức id) */
        fixedGoals(id) {
            const i = this.lvIdx(id), watch = this.getDevices().watch === true;
            const a = this.ageNow(), mx = this.hrMax();
            return { steps: this.STEP_TABLE[i], hr: this.HR_ROWS[i], water: this.LV_WATER[i], breath: this.LV_BREATH[i], move: this.LV_MOVE[i], lv: i + 1 };
        },
        /* mục tiêu hôm nay: { steps, hr }. Bảng cố định theo mức; A.I không đổi mục tiêu, chỉ phân tích và cảnh báo (aiWarn). */
        levelGoals(id) { const f = this.fixedGoals(id); return { steps: f.steps, hr: f.hr, water: f.water, breath: f.breath, move: f.move, lv: f.lv, ai: false }; },
        /* "Phân tích và cảnh báo của A.I": mặc định bật từ ngày thứ 8, tắt được. Chạy trên máy, chỉ nói về thói quen, không hứa kết quả, không nói bệnh. */
        aiWarn() {
            try {
                if (!this.aiOn()) return null;
                /* mỗi ngày tối đa 1 cảnh báo: đã có lời của hôm nay thì giữ nguyên cả ngày */
                const dk = (window.kdDayDate ? kdDayDate() : new Date()).toDateString();
                try { const m = JSON.parse(localStorage.getItem('kdrive_warn_day') || 'null'); if (m && m.d === dk && m.msg) return m.msg; } catch (e) {}
                const keep = msg => { if (msg) { try { localStorage.setItem('kdrive_warn_day', JSON.stringify({ d: dk, msg })); } catch (e) {} } return msg || null; };
                const t0s = dk, h = this.getHistory().filter(e => e && e.date !== t0s).slice(-7), t = this.getTargets();
                const val = (e, k) => { const o = e && e.phys && e.phys[k]; if (!o || (k === 'hr' && o.est)) return 0; return this.okVal(k, o.val); };
                const sl = h.slice(-4).map(e => val(e, 'sleep')).filter(x => x > 0);
                if (sl.length >= 3 && sl.filter(x => x < t.sleep).length >= 3) return keep('Mấy hôm nay bạn ngủ ít hơn mức mục tiêu. Tối nay thử đi ngủ sớm hơn một chút.');
                const mx = this.hrMax();
                if (mx > 0) { const near = h.map(e => { const o = e && e.phys && e.phys.hr; return (o && !o.est && o.sus > 0) ? o.sus : 0; }).filter(x => x >= mx * this.HR_CAP * 0.97).length; if (near >= 3)   /* chỉ tính mức GIỮ liên tục, không tính đỉnh lẻ */ return keep('Nhịp tim của bạn hay chạm sát mức trần. Hôm nay đi chậm lại và nghỉ giữa chừng nhé.'); }
            } catch (e) {}
            return null;
        },
        /* số bước hôm nay do điện thoại đếm (không tính số nhập tay); -1 nếu chưa bật công tắc đếm bước */
        phoneStepsToday() { if (!this.phoneStepsOn()) return -1; const v = this.getLiveMetrics(); return (v.steps > 0 && localStorage.getItem('kdrive_src_steps') === 'device') ? v.steps : 0; },
        levelMin() { return this.LV_MOVE[this.lvIdx()]; },
        get WALK_LABEL() { const T = this.levelMin(); return ['Chưa đi', 'Dưới ' + T + ' phút', T + ' phút', (T + 10) + ' phút trở lên']; },
        EX_LABEL: ['Chưa tập', 'Tập nhẹ', 'Đã tập xong'],
        getCI2() {
            const t = (window.kdDayDate?kdDayDate():new Date()).toDateString();
            try { const o = JSON.parse(localStorage.getItem('kdrive_ci2') || 'null'); if (o && o.d === t) return o; } catch (e) {}
            return { d: t };
        },
        setCheckinItem(key, val) {
            this.checkMidnightReset();   /* qua 0:00 mà chưa tải lại: chốt ngày cũ vào nhật ký trước, rồi mới ghi sang ngày mới (không để mất ngày cũ) */
            const ok = { sleepB: v => v >= 0 && v <= 5, walk: v => v >= 0 && v <= 3, ex: v => v >= 0 && v <= 2, feel: v => v >= 1 && v <= 3 };
            const k = key === 'sleep' ? 'sleepB' : key;
            if (!ok[k] || !(typeof val === 'number' && ok[k](val))) return { ok: false, error: 'CHECKIN_RANGE' };
            const o = this.getCI2(), now = new Date();
            o[k] = val; o.at = this.localISO(now);
            localStorage.setItem('kdrive_ci2', JSON.stringify(o));
            if (k === 'sleepB') {
                const live = this.getLiveMetrics(), dev = live.sleep > 0 && localStorage.getItem('kdrive_sleep_src') !== 'manual';
                if (!dev && val === 0) {   // chưa ngủ: là câu trả lời, không ghi số giờ; bỏ số giờ nhập tay cũ nếu có
                    if (localStorage.getItem('kdrive_sleep_src') === 'manual') { localStorage.setItem('kdrive_live_sleep', '0'); localStorage.removeItem('kdrive_sleep_src'); }
                } else if (!dev) {   // số đo từ đồng hồ luôn thắng
                    localStorage.setItem('kdrive_live_sleep', String(this.SLEEP_BANDS[val].h));
                    localStorage.setItem('kdrive_sleep_src', 'manual');
                    if (localStorage.getItem('kdrive_src_watch') !== 'device') localStorage.setItem('kdrive_src_watch', 'manual');
                }
            }
            if (k === 'ex') {   // "Đã tập xong" chính là nhịp tim đạt (người chưa có đồng hồ)
                const hrDev = localStorage.getItem('kdrive_src_hr') === 'device' && this.getLiveMetrics().hr > 0;
                if (!hrDev) {
                    if (val === 2) {
                        localStorage.setItem('kdrive_live_hr', String(Math.round(this.getTargets().hr)));
                        localStorage.setItem('kdrive_src_hr', 'manual'); localStorage.setItem('kdrive_hr_from_ex', '1');
                        localStorage.setItem('kdrive_live_hr_at', this.localISO(now));
                    } else if (localStorage.getItem('kdrive_hr_from_ex') === '1') {
                        localStorage.setItem('kdrive_live_hr', '0'); localStorage.removeItem('kdrive_src_hr'); localStorage.removeItem('kdrive_hr_from_ex'); localStorage.removeItem('kdrive_live_hr_at'); localStorage.removeItem('kdrive_live_hr_sus');
                    }
                }
            }
            if (k !== 'feel') { localStorage.setItem('kdrive_ai_connected', 'true'); }
            localStorage.setItem('kdrive_last_sync_date', now.toDateString());
            try { const a = JSON.parse(localStorage.getItem('kdrive_entry_log') || '[]') || []; a.push({ k: 'ci_' + k, v: val, at: this.localISO(now) }); localStorage.setItem('kdrive_entry_log', JSON.stringify(a.slice(-40))); } catch (e) {}
            this.recalculateScore();
            return { ok: true, directives: this.evaluateDirectives(this.getLiveMetrics()) };
        },
        /* Danh sách mục check-in hôm nay theo thiết bị đang dùng (đã tính công tắc "không đeo đồng hồ").
           required = bắt buộc để lên Vô Ngã; open = đã tới giờ (tính vào số "còn n mục" trên quả cầu); done = đã xong. */
        checkinPlan() {
            this.ensureCarriedWeight();
            /* Việc "Vận động" hôm nay (đồng hồ đếm ngược đủ số phút theo mức chơi) đã xong thì check-in đi bộ và tập thể dục tự đóng, khỏi hỏi lại. */
            try {
                if (this.getDevices().watch === false && window.KDDaily && KDDaily.hasLevel()) {
                    const mv = KDDaily.list().find(k => k.id === 'move'), c0 = this.getCI2();
                    if (mv && mv.st === 'done' && !mv.byAuto) {   /* chỉ khi bạn tự bấm giờ xong, không lấy việc tự xong để ghi ngược vào check-in (tránh vòng lặp) */
                        if (!(c0.walk >= 2)) this.setCheckinItem('walk', 2);
                        if (c0.ex !== 2) this.setCheckinItem('ex', 2);
                    }
                }
            } catch (e) {}
            const dvc = this.getDevices(), v = this.getLiveMetrics(), ci = this.getCI2(), h = new Date().getHours();
            const sleepDev = v.sleep > 0 && localStorage.getItem('kdrive_sleep_src') !== 'manual';
            const noWatch = dvc.watch === false, items = [];
            items.push({ key: 'sleep', label: 'Giấc ngủ', required: true, open: true, done: sleepDev || ci.sleepB != null, auto: sleepDev });
            /* Không đồng hồ, không đếm bước: việc "Vận động" bấm giờ đã thay cho hai câu hỏi đi bộ và tập thể dục, khỏi hỏi trùng */
            const oneMove = noWatch && !!(window.KDDaily && KDDaily.hasLevel());   /* có bảng Việc hôm nay: Vận động là bấm giờ, Bước chân là việc riêng do điện thoại đếm; không hỏi đi bộ, tập thể dục */
            if (noWatch && !oneMove) {
                const ps = this.phoneStepsToday(), goal = this.levelGoals().steps;
                if (ps >= 0) items.push({ key: 'walk', label: 'Đi bộ', required: true, open: h >= 5, done: ps >= goal || ci.walk >= 2, level: ci.walk, phone: true, steps: ps, goal });   /* điện thoại đếm bước: không hỏi, tự xong khi đủ bước */
                else items.push({ key: 'walk', label: 'Đi bộ', required: true, open: h >= 5, done: ci.walk >= 2, level: ci.walk });
                items.push({ key: 'ex', label: 'Tập thể dục', required: true, open: h >= 5, done: ci.ex === 2, level: ci.ex });
            }
            if (dvc.scale === false) items.push({ key: 'weight', label: 'Cân nặng', required: true, open: h >= 5, done: v.weight > 0 });
            return { items, remaining: items.filter(i => i.required && i.open && !i.done).length, missing: items.filter(i => i.required && !i.done).length };
        },
        getCheckin() {
            { const c2 = this.getCI2();
              if (c2.sleepB != null) return { sleep: c2.sleepB <= 1 ? 3 : (c2.sleepB <= 3 ? 2 : 1), move: (c2.ex === 2 || c2.walk >= 3) ? 3 : ((c2.walk >= 1 || c2.ex >= 1) ? 2 : 1), energy: c2.feel || 2, sleepB: c2.sleepB, walk: c2.walk, ex: c2.ex, feel: c2.feel }; }
            try {
                const o = JSON.parse(localStorage.getItem('kdrive_checkin') || 'null');
                if (!o || o.date !== (window.kdDayDate?kdDayDate():new Date()).toDateString()) return null;
                const ok = v => v === 1 || v === 2 || v === 3;
                return (ok(o.sleep) && ok(o.move) && ok(o.energy)) ? { sleep: o.sleep, move: o.move, energy: o.energy } : null;
            } catch (e) { return null; }
        },
        /* ===== SỔ NGÀY VÔ NGÃ (lưu cả đời, máy người chơi) =====
           Mỗi ngày đạt Vô Ngã ghi một dòng, chốt đúng lúc đạt: { d: 'YYYY-MM-DD', m: chế độ 'A'|'B'|'C'|'D', v: máy đo thật (true/false), x: 1 nếu dùng quyền miễn trừ quên đồng hồ }.
           Đổi chế độ sau đó không sửa dòng của hôm nay. Xếp hạng chỉ nhận dòng m = 'A' và v = true. */
        dayKey(d) { d = d || (window.kdDayDate?kdDayDate():new Date()); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); },
        modeKind() {
            const dv = this.getDevices();
            if (dv.watch === null || dv.scale === null) return null;
            return dv.watch ? (dv.scale ? 'A' : 'B') : (dv.scale ? 'C' : 'D');
        },
        getMushinLog() { try { const a = JSON.parse(localStorage.getItem('kdrive_mushin_log') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
        recordMushin() {
            const d = this.dayKey(), log = this.getMushinLog();
            if (log.some(e => e && e.d === d)) return false;   // đã chốt hôm nay: không đổi nữa
            const raw = this.rawDevices(), ym = d.slice(0, 7);
            let x = 0, xd = '';
            /* Miễn trừ: mỗi thiết bị 1 lần mỗi tháng, tính riêng (đồng hồ: kdrive_exempt_watch, cân: kdrive_exempt_scale). Ngày bật cả hai công tắc cần còn đủ cả hai quyền. */
            if (raw.watch === true && raw.scale === true && (this.dayNoWatch() || this.dayNoScale())) {
                const need = [this.dayNoWatch() ? 'watch' : null, this.dayNoScale() ? 'scale' : null].filter(Boolean);
                if (need.every(k => localStorage.getItem('kdrive_exempt_' + k) !== ym)) { need.forEach(k => localStorage.setItem('kdrive_exempt_' + k, ym)); x = 1; xd = need.join('+'); }
            }
            log.push(x ? { d, m: this.modeKind() || 'D', v: this.trustToday() === 'device', x, xd } : { d, m: this.modeKind() || 'D', v: this.trustToday() === 'device', x });   /* xd: thiết bị được miễn trừ ('watch', 'scale' hoặc 'watch+scale') để báo máy chủ đúng quota */
            try { localStorage.setItem('kdrive_mushin_log', JSON.stringify(log)); } catch (e) { return false; }
            return true;
        },
        mushinToday() { const d = this.dayKey(); return this.getMushinLog().find(e => e && e.d === d) || null; },
        /* ===== BÙ NGÀY QUÊN ĐỒNG BỘ CÂN =====
           Điều kiện "đạt Vô Ngã" ghép từ nhiều phần chỉ có trong ngày (việc chính, danh sách việc, chấm đỏ), nên sang ngày mới không tính lại được ngày cũ.
           Vì vậy ngay lúc ngày đó đã xong hết mọi việc và chỉ còn thiếu số cân, Trạm ghi dấu "chờ cân" (kdrive_mushin_pend). Hôm sau, khi Health Connect có số cân
           mang giờ đo của ĐÚNG ngày đó thì ngày đó được ghi vào sổ (cờ bu:1). Tối đa 3 ngày, chỉ nhận số cân máy gửi (không nhận nhập tay). Không hiện gì trên màn hình, chỉ vào Nhật ký. */
        getMushinPend() { try { const o = JSON.parse(localStorage.getItem('kdrive_mushin_pend') || '{}'); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; } catch (e) { return {}; } },
        notePendingScale() {
            const d = this.dayKey(), o = this.getMushinPend();
            if (o[d] || this.getMushinLog().some(e => e && e.d === d)) return false;
            o[d] = { m: this.modeKind() || 'A', t: Date.now() };
            const keep = this.dayKey(new Date(Date.now() - 5 * 86400000));
            Object.keys(o).forEach(k => { if (k < keep) delete o[k]; });
            try { localStorage.setItem('kdrive_mushin_pend', JSON.stringify(o)); } catch (e) { return false; }
            return true;
        },
        async backfillMushin(Health) {
            if (!Health) return 0;
            const pend = this.getMushinPend(), today = this.dayKey();
            const minD = this.dayKey(new Date(Date.now() - 3 * 86400000));
            const log = this.getMushinLog();
            const todo = Object.keys(pend).filter(d => /^\d{4}-\d\d-\d\d$/.test(d) && d < today && d >= minD && !log.some(e => e && e.d === d)).sort();
            if (!todo.length) return 0;
            let res;
            try { res = await Health.readSamples({ sampleName: 'weight', dataType: 'weight', startDate: new Date(todo[0] + 'T00:00:00').toISOString(), endDate: new Date().toISOString(), limit: 1000 }); } catch (e) { return 0; }
            const list = (res && (res.samples || res.values)) || [];
            let n = 0;
            todo.forEach(d => {
                const lo = new Date(d + 'T00:00:00').getTime(), hi = lo + 86400000;
                const ok = list.some(s => { const t = Date.parse((s && (s.endDate || s.startDate)) || ''); return !isNaN(t) && t >= lo && t < hi && parseFloat(s.value) > 0; });
                if (ok) { log.push({ d, m: pend[d].m || 'A', v: true, x: 0, bu: 1 }); n++; }
            });
            if (n) {
                log.sort((a, b) => a.d < b.d ? -1 : 1);
                try { localStorage.setItem('kdrive_mushin_log', JSON.stringify(log)); } catch (e) { return 0; }
                try { if (window.KDSync && window.KDSync.syncDays) window.KDSync.syncDays(); } catch (e) {}
            }
            return n;
        },
        /* Tự Điểm Danh Ý Thức: lối đi cho người không có đồng hồ hoặc cân. Thở chánh niệm 3 phút trong app và tự xác nhận khung giờ ngủ.
           Một lần mỗi ngày. Ngày này được tính cho Điện Kỷ Luật, Đài Cửu Giới và mốc mở khóa (shopTotal), nhưng KHÔNG vào xếp hạng/Radar (total chỉ nhận ngày máy đo thật). */
        /* TRÍ: đủ 3 bài Tam Luân (Thủy, Hỏa, Phong) có điểm trong ngày. Bắt buộc cho MỌI người chơi, có máy hay không. */
        mindDoneToday() {
            try {
                if (window.kdIsRestDay && kdIsRestDay()) return true;   // ngày nghỉ: không cần ba bài Tam Luân
                if (window.TrainStore) return ['thuy_luan', 'hoa_luan', 'phong_luan'].every(k => TrainStore.scoreToday(k) > 0);
                const t = (window.kdDayDate?kdDayDate():new Date()).toDateString();
                return ['thuy_luan', 'hoa_luan', 'phong_luan'].every(k => localStorage.getItem('train_' + k + '_score_date') === t && (parseFloat(localStorage.getItem('train_' + k + '_score')) || 0) > 0);
            } catch (e) { return false; }
        },
        /* Chốt phần TRÍ cho ngày Tự Điểm Danh: dòng sổ có s=1 (Thân xong) nhưng t=0 chưa tính vào Vô Ngã cho tới khi đủ 3 bài. Gọi mỗi lần Trạm làm tươi. */
        syncSelfMind() {
            const d = this.dayKey(), log = this.getMushinLog(), e = log.find(x => x && x.d === d);
            if (!e || e.s !== 1 || e.t === 1) return false;
            if (!this.mindDoneToday()) return false;
            e.t = 1;
            try { localStorage.setItem('kdrive_mushin_log', JSON.stringify(log)); } catch (er) { return false; }
            return true;
        },
        selfCheckToday() { const e = this.mushinToday(); return !!(e && e.s === 1); },
        markSelfCheck(sleepFrom, sleepTo, breathSec) {
            if (!(breathSec >= 170)) return { ok: false, why: 'breath' };   // phải thở đủ 3 phút (cho sai số nhỏ)
            const ok = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t || '');
            if (!ok(sleepFrom) || !ok(sleepTo)) return { ok: false, why: 'sleep' };
            const d = this.dayKey(), log = this.getMushinLog();
            let e = log.find(x => x && x.d === d);
            if (e && e.s === 1) return { ok: false, why: 'done' };
            if (e && e.m === 'A' && e.v === true && !e.x) return { ok: false, why: 'ranked' };   // hôm nay đã là Vô Ngã máy đo thật rồi
            if (!e) { e = { d, m: this.modeKind() || 'D', v: false, x: 0 }; log.push(e); }
            e.s = 1; e.sl = sleepFrom + '-' + sleepTo; if (e.t !== 1) e.t = 0;   // Thân xong; Trí (3 bài) quyết định ngày có được cộng không
            try { localStorage.setItem('kdrive_mushin_log', JSON.stringify(log)); } catch (er) { return { ok: false, why: 'save' }; }
            return { ok: true };
        },
        /* Số ngày Vô Ngã (tổng, cả đời), chuỗi hiện tại, kỷ lục: chỉ tính ngày chế độ A có máy đo thật; ngày miễn trừ giữ chuỗi nhưng không cộng ngày */
        mushinStats() {
            const log = this.getMushinLog().filter(e => e && /^\d{4}-\d\d-\d\d$/.test(e.d)).sort((a, b) => a.d < b.d ? -1 : 1);
            const ranked = e => e.m === 'A' && e.v === true && !e.x && !e.sd;   // sd = ngày ảo của tài khoản thử: không vào xếp hạng, không tính chuỗi
            const val = e => !e ? null : (e.x ? 0 : (ranked(e) ? 1 : -1));   // 1 cộng ngày, 0 giữ chuỗi, -1 đứt chuỗi
            const parse = k => new Date(k + 'T12:00:00'), prev = k => { const t = parse(k); t.setDate(t.getDate() - 1); return this.dayKey(t); };
            const map = {}; log.forEach(e => { map[e.d] = e; });
            let total = 0, best = 0, run = 0, last = null;
            log.forEach(e => {
                const v = val(e);
                if (v === 1) total++;
                if (v === -1) run = 0; else { run = (last && prev(e.d) === last) ? run + v : v; if (run > best) best = run; }
                last = e.d;
            });
            let cur = 0, day = this.dayKey();
            if (!map[day]) day = prev(day);
            for (let i = 0; i < 4000; i++) { const v = val(map[day]); if (v === null || v === -1) break; cur += v; day = prev(day); }
            const shopTotal = log.filter(e => !(e.s === 1 && e.t === 0)).length;   /* ngày dùng phao (x) vẫn cộng vào Danh Dự */   /* Trạm đã chốt Vô Ngã cho mọi chế độ: mỗi dòng sổ là một ngày đạt (trừ ngày miễn trừ x). Điện Danh Dự và cửa hàng chỉ đọc số này. Ngày Tự Điểm Danh chờ đủ 3 bài (t=0) thì chưa tính. */   // ngày tự điểm danh chỉ tính khi đã đủ Thân + Trí (t=0 là còn thiếu 3 bài Tam Luân; dòng cũ không có t giữ nguyên)
            const pendingMind = log.some(e => e.s === 1 && e.t === 0 && e.d === this.dayKey());   // ngày máy đo thật + ngày tự điểm danh (dùng cho cửa hàng, không dùng cho xếp hạng)
            return { total, shopTotal, pendingMind, current: cur, best: Math.max(best, cur), days: log.length };
        },

        /* Dòng sổ của ngày Vô Ngã thứ n (đếm giống shopTotal). Dùng để xét HẠNG phần thưởng Điện Danh Dự theo chế độ lúc đạt mốc. */
        mushinNth(n) {
            const log = this.getMushinLog().filter(e => e && /^\d{4}-\d\d-\d\d$/.test(e.d)).sort((a, b) => a.d < b.d ? -1 : 1).filter(e => !e.x && !(e.s === 1 && e.t === 0));
            return log[n - 1] || null;
        },
        /* Hạng thưởng: 'quant' = chế độ A (đồng bộ cả đồng hồ lẫn cân, Lượng Tử); 'gold' = chế độ C (đồng bộ cân, Vàng); 'plat' = chế độ B (đồng bộ đồng hồ, Bạc); còn lại (D, nhập tay) = 'basic'. */
        dienTier(e) { if (!e) return 'basic'; if (e.s === 1 && e.v !== true) return 'basic'; if (e.m === 'A' && e.v === true) return 'quant'; if (e.m === 'C' && e.v === true) return 'gold'; if (e.m === 'B' && e.v === true) return 'plat'; return 'basic'; },

        /* Kiểu đo hôm nay: 'device' nếu các thiết bị CÓ của chế độ đang chọn đều là thiết bị thật, ngược lại 'manual' (Tự ghi: Coin vẫn như nhau, chỉ không vào xếp hạng).
           Chế độ B (không cân) chỉ cần đồng hồ thật; chế độ C (không đồng hồ) chỉ cần cân thật; chưa rõ chế độ thì đòi đủ cả hai như chế độ A (an toàn). */
        measureKind() {
            const m = this.modeKind();
            if (m === 'D') return 'manual';   /* không thiết bị nào thì không có gì để máy đo thật, luôn Tự ghi */
            const s = this.getSources();
            const needWatch = m !== 'C', needScale = m !== 'B';
            const typed = localStorage.getItem('kdrive_src_hr') === 'manual' || localStorage.getItem('kdrive_src_steps') === 'manual' || localStorage.getItem('kdrive_sleep_src') === 'manual';   // nhịp tim, bước chân hoặc giấc ngủ do bạn nhập: cả ngày là Tự ghi
            const watchOk = !needWatch || s.watch === 'device', scaleOk = !needScale || s.weight === 'device';
            return (watchOk && scaleOk && !typed) ? 'device' : 'manual';
        },

        /* Độ tin cậy dữ liệu hôm nay: 'device' (máy đo: cả đồng hồ lẫn cân là số thật từ thiết bị) hoặc 'self' (tự ghi: có phần nhập tay).
           Ngày 'device' mới vào bảng xếp hạng và có đèn xanh Radar; mọi ngày (cả 'self') đều lên được Vô Ngã, tính chuỗi và nhận Coin. Đây là rào nhẹ phía máy người chơi, chống gian thật sự cần kiểm tra thêm trên máy chủ. */
        trustToday() { return this.measureKind() === 'device' ? 'device' : 'self'; },

        /* =========================================================
           2. CHỐT SỔ NHẬT KÝ TRỌN ĐỜI QUA ĐÊM (KHÔNG GIỚI HẠN 30 NGÀY)
        ========================================================= */
        /* 7 ngày đầu chỉ nhập dữ liệu: chưa có mục tiêu, chưa phân tích. learnDays = số ngày đã có số liệu (cùng cách đếm với kdrive_insight). */
        LEARN_DAYS: 7,
        /* Bỏ dùng app quá 7 ngày (hoặc có khoảng trống quá 7 ngày giữa hai ngày ghi): A.I quên số cũ, đặt mốc học lại từ ngày quay lại
           (dùng chung mốc kdrive_learn_from với "Xóa những gì AI đã học"), nên quy trình 7 ngày làm quen chạy lại từ đầu. Mỗi ngày kiểm một lần. */
        ABSENT_DAYS: 7,
        /* Nhận xét cuối tuần: mỗi tuần một lần (tuần ISO), A.I đẩy một bảng hologram vào hàng đợi thành tựu của Trạm (kdAchPush): một lời khuyên chọn theo điểm yếu nhất,
           kèm điều A.I vừa hiểu ra nếu có (từ KDInsight). Chỉ khi đã qua 7 ngày làm quen; Trạm tự chờ nếu đang ngủ hoặc đang có bảng khác. Không lặp trong cùng tuần. */
        weeklyNote() {
            try {
                if (!window.kdAchPush || this.inLearning()) return;
                const rv = this.aiReview(); if (!rv) return;
                const d = (window.kdDayDate ? kdDayDate() : new Date()), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
                t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
                const y = t.getUTCFullYear(), wk = Math.ceil((((t - new Date(Date.UTC(y, 0, 1))) / 864e5) + 1) / 7);
                let ins = ''; try { const r = window.KDInsight && KDInsight.compute(); const pt = r && r.list && r.list.filter(x => x.kind === 'pattern')[0]; if (pt) ins = ' ' + pt.short; } catch (e) {}
                kdAchPush('wk:' + y + '-' + wk, 'AI NHẬN XÉT TUẦN NÀY', rv.tip + ins + ' Xem chi tiết ở bảng "Phân tích và Cảnh báo".', 'core');
            } catch (e) {}
        },
        /* Số phiên bản logic A.I: đổi số này khi đổi luật, lần đầu mở bản mới sẽ dọn dữ liệu cũ một lần. */
        AI_VER: '4',
        migrateAI() {
            try {
                if (localStorage.getItem('kd_ai_ver') === this.AI_VER) return;
                localStorage.setItem('kd_ai_ver', this.AI_VER);
                if (this.isTeen()) localStorage.removeItem('kdrive_target_weight');
                /* v4: A.I không còn tự đổi mục tiêu. Xóa các mục tiêu A.I từng ghi; chỉ giữ số người chơi tự chỉnh (có đánh dấu kdrive_target_user). */
                const u = this.userTargets(); ['hr', 'sleep', 'steps', 'weight'].forEach(k => { if (!u[k]) localStorage.removeItem('kdrive_target_' + k); });
                try { localStorage.removeItem('kd_sleep6_v1'); } catch (e2) {}
            } catch (e) {}
        },
        checkAbsence() {
            this.migrateAI();
            try {
                const now = (window.kdDayDate ? kdDayDate() : new Date()), stamp = now.toDateString();
                if (this._absDay === stamp) return; this._absDay = stamp;
                const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(), DAY = 864e5;
                const ds = this.getHistory().map(e => (e && e.date) ? Date.parse(e.date) : NaN).filter(x => !isNaN(x)).sort((a, b) => a - b);
                if (!ds.length) return;
                let start = 0;
                for (let i = 1; i < ds.length; i++) if (Math.round((ds[i] - ds[i - 1]) / DAY) > this.ABSENT_DAYS) start = ds[i];
                if (Math.round((t0 - ds[ds.length - 1]) / DAY) > this.ABSENT_DAYS) start = t0;
                const lf = parseInt(localStorage.getItem('kdrive_learn_from') || '0', 10) || 0;
                if (start > lf) localStorage.setItem('kdrive_learn_from', String(start));
                this.weeklyNote();
            } catch (e) {}
        },
        /* MỘT cách đếm ngày cho cả A.I (chip, Hiểu bạn, nhận xét, cảnh báo): số ngày ĐÃ TRỌN có số liệu, tính từ mốc kdrive_learn_from. Hôm nay KHÔNG tính (hôm nay chỉ dùng để so với mức quen). */
        dayHasData(e) {
            if (!e) return false; const p = e.phys || {};
            for (const k in p) { const o = p[k]; if (o && !(k === 'hr' && o.est) && this.okVal(k, o.val) > 0) return true; }
            const b = e.brain || {}; for (const g in b) for (const kk in (b[g] || {})) if (parseFloat(b[g][kk]) > 0) return true;
            return !!e.checkin;
        },
        learnDaySet() {
            const t = (window.kdDayDate ? kdDayDate() : new Date()).toDateString(), seen = {};
            let lf = 0; try { lf = parseInt(localStorage.getItem('kdrive_learn_from') || '0', 10) || 0; } catch (e) {}
            this.getHistory().forEach(e => { if (e && e.date && e.date !== t && this.dayHasData(e)) { const ts = Date.parse(e.date); if (!lf || (!isNaN(ts) && ts >= lf)) seen[e.date] = 1; } });
            return seen;
        },
        learnDays() { this.checkAbsence(); return Object.keys(this.learnDaySet()).length; },
        inLearning() { return this.learnDays() < this.LEARN_DAYS; },
        getHistory() {
            try {
                return JSON.parse(localStorage.getItem('kdrive_history') || '[]') || [];
            } catch (e) {
                return [];
            }
        },

        /* Điểm não trong ngày được chốt (Test nhanh + Tập luyện) để nhật ký đọc lại */
        collectBrainScores(dateStr) {
            const out = { quick: {}, train: {} };
            const num = k => parseFloat(localStorage.getItem(k) || '0') || 0;
            ['thuy_luan', 'hoa_luan', 'phong_luan'].forEach(n => {
                if (localStorage.getItem('mod1_' + n + '_score_date') === dateStr || localStorage.getItem(n + '_score_date') === dateStr) {
                    out.quick[n] = num(n + '_score');
                }
                if (localStorage.getItem('train_' + n + '_score_date') === dateStr) {
                    out.train[n] = num('train_' + n + '_score');
                }
            });
            return out;
        },

        /* Các mốc giờ của ngày đang ghi (chuỗi giờ địa phương kèm múi giờ); chỉ có khi đọc được từ thiết bị hoặc người dùng vừa nhập */
        collectTimes() {
            const g = k => localStorage.getItem(k) || undefined;
            const t = { bed: g('kdrive_live_sleep_bed'), wake: g('kdrive_live_sleep_wake'), hrAt: g('kdrive_live_hr_at'), stepsAt: g('kdrive_live_steps_at'), weightAt: g('kdrive_live_weight_at') };
            Object.keys(t).forEach(k => { if (!t[k]) delete t[k]; });
            return t;
        },
        /* ===== Bản ghi một ngày: dùng chung cho chốt 0:00 và trang "Hôm nay" của Nhật ký (xem số liệu ngay, không đợi qua đêm) ===== */
        _dayKeys(dateStr) {
            const d = new Date(dateStr); if (isNaN(d.getTime())) return null;
            const p2 = n => String(n).padStart(2, '0');
            return { iso: d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), raw: d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() };
        },
        /* ăn, uống nước, giờ ngủ, ra ngoài: bạn đồng hành ghi trong ngày (kd_care.js: kdrive_care.me, ngày cũ nằm ở .arch) */
        collectCare(dateStr) {
            try {
                const k = this._dayKeys(dateStr); if (!k) return undefined;
                const c = JSON.parse(localStorage.getItem('kdrive_care') || '{}') || {};
                const me = (c.me && c.me.d === k.iso) ? c.me : (c.arch && c.arch[k.iso]);
                if (!me) return undefined;
                const NM = { 1: 'done', 2: 'skip', 3: 'later' }, meals = {};
                Object.keys(me.meals || {}).forEach(id => { meals[id] = NM[me.meals[id]] || 'none'; });
                return { meals, water: me.water || 0, cups: me.cups || undefined, bed: me.bed ? 1 : 0, out: me.out ? { a: me.out, wx: me.wx && me.wx.k || undefined, t: me.wx && me.wx.t != null ? me.wx.t : undefined } : undefined, log: Array.isArray(me.log) ? me.log : [] };
            } catch (e) { return undefined; }
        },
        /* mức chơi hằng ngày và các việc nhỏ (kd_daily.js: kdrive_daily, ngày cũ ở kdrive_daily_arch) */
        collectDaily(dateStr) {
            try {
                const k = this._dayKeys(dateStr); if (!k) return undefined;
                let s = JSON.parse(localStorage.getItem('kdrive_daily') || 'null');
                if (!s || s.d !== k.raw) { const ar = JSON.parse(localStorage.getItem('kdrive_daily_arch') || '{}') || {}; s = ar[k.raw] ? Object.assign({ d: k.raw }, ar[k.raw]) : null; }
                if (!s) return undefined;
                const lv = s.lv || localStorage.getItem('kdrive_level') || '1', st = {};
                ['water', 'breath', 'log'].concat(s.n === 5 ? ['steps', ((s.done || []).indexOf('hr') >= 0 || (s.done || []).indexOf('move') < 0 && this.getDevices().watch === true) ? 'hr' : 'move'] : ['move']).forEach(id => { st[id] = (s.done || []).indexOf(id) >= 0 ? 'done' : 'todo';   /* không còn "bỏ qua": dấu cũ coi như chưa làm */ });
                return { lv, st, at: s.at || {} };
            } catch (e) { return undefined; }
        },
        /* việc đã làm trong ngày theo giờ: bài Test nhanh, Tập luyện (kdrive_train_log), Vô Ngã (kdrive_mushin_log) */
        collectActs(dateStr) {
            const out = [];
            try {
                const k = this._dayKeys(dateStr); if (!k) return out;
                (JSON.parse(localStorage.getItem('kdrive_train_log') || '[]') || []).forEach(x => { if (x && x.d === dateStr) out.push({ k: 'train', key: x.k, sc: x.s, h: x.h }); });
                (this.getMushinLog() || []).forEach(x => { if (x && x.d === k.iso && !x.sd) out.push({ k: 'mushin', dev: !!x.v, m: x.m, bu: !!x.bu }); });
            } catch (e) {}
            return out;
        },
        buildDayEntry(dateStr) {
            const live = this.getLiveMetrics();
            let ciRaw = null;
            try { ciRaw = JSON.parse(localStorage.getItem('kdrive_checkin') || 'null'); } catch (e) { ciRaw = null; }
            return {
                    date: dateStr,
                    score: parseFloat(localStorage.getItem('kdrive_sci_score') || '0') || 0,
                    brain: this.collectBrainScores(dateStr),
                    trust: this.trustToday(),
                    src: this.metricSources(live),
                    t: this.collectTimes(),
                    checkin: (() => {
                        let c2 = null; try { c2 = JSON.parse(localStorage.getItem('kdrive_ci2') || 'null'); } catch (e) { c2 = null; }
                        if (c2 && c2.d === dateStr && (c2.sleepB != null || c2.walk != null || c2.ex != null || c2.feel)) {
                            return { sleepB: c2.sleepB, walk: c2.walk, ex: c2.ex, feel: c2.feel, sleep: c2.sleepB != null ? (c2.sleepB <= 1 ? 3 : (c2.sleepB <= 3 ? 2 : 1)) : undefined, at: c2.at || undefined };
                        }
                        return (ciRaw && ciRaw.date === dateStr) ? { sleep: ciRaw.sleep, move: ciRaw.move, energy: ciRaw.energy, at: ciRaw.at || undefined } : undefined;
                    })(),
                    phys: {
                        hr: (localStorage.getItem('kdrive_hr_from_ex') === '1') ? { val: live.hr, est: 1 } : (localStorage.getItem('kdrive_live_hr_sus') != null ? { val: live.hr, sus: parseInt(localStorage.getItem('kdrive_live_hr_sus'), 10) || 0 } : { val: live.hr }),   /* sus: mức nhịp tim đồng hồ GIỮ được vài phút (không phải đỉnh lẻ) */
                        weight: { val: live.weight },
                        sleep: { val: live.sleep },
                        steps: { val: live.steps },
                        fat: { val: live.fat },
                        water: { val: live.water }
                    },
                    mode: this.modeKind() || undefined,   // hạng dữ liệu theo thiết bị: A đồng hồ + cân, B chỉ đồng hồ, C chỉ cân, D nhập tay
                    care: this.collectCare(dateStr),
                    daily: this.collectDaily(dateStr),
                    acts: this.collectActs(dateStr)
                };
        },
        checkMidnightReset() {
            const lastSyncDate = localStorage.getItem('kdrive_last_sync_date');
            const today = (window.kdDayDate?kdDayDate():new Date()).toDateString();

            if (lastSyncDate && lastSyncDate !== today) {
                const live = this.getLiveMetrics();
                const historyLogs = this.getHistory();
                let ciRaw = null;
                try { ciRaw = JSON.parse(localStorage.getItem('kdrive_checkin') || 'null'); } catch (e) { ciRaw = null; }

                // Lưu nối tiếp trọn đời, không cắt bỏ bản ghi cũ
                historyLogs.push(this.buildDayEntry(lastSyncDate));
                localStorage.setItem('kdrive_history', JSON.stringify(historyLogs));

                if (live.weight > 0) localStorage.setItem('kdrive_yesterday_weight', String(live.weight));
                if (live.fat > 0) localStorage.setItem('kdrive_yesterday_fat', String(live.fat));

                // Reset dữ liệu ngày mới
                localStorage.setItem('kdrive_live_hr', '0'); localStorage.removeItem('kdrive_live_hr_sus');
                localStorage.setItem('kdrive_live_weight', '0');
                localStorage.setItem('kdrive_live_fat', '0');
                localStorage.setItem('kdrive_live_water', '0');
                localStorage.setItem('kdrive_live_steps', '0');
                localStorage.setItem('kdrive_live_sleep', '0');
                localStorage.removeItem('kdrive_live_fat_src');
                ['kdrive_live_sleep_bed', 'kdrive_live_sleep_wake', 'kdrive_live_hr_at', 'kdrive_live_steps_at', 'kdrive_live_weight_at', 'kdrive_src_hr', 'kdrive_src_steps', 'kdrive_entry_log'].forEach(k => localStorage.removeItem(k));
                localStorage.removeItem('kdrive_src_watch');
                localStorage.removeItem('kdrive_sleep_src'); localStorage.removeItem('kdrive_hr_from_ex'); localStorage.removeItem('kdrive_nowatch_day'); localStorage.removeItem('kdrive_noscale_day');
                localStorage.removeItem('kdrive_src_weight');
                localStorage.removeItem('kdrive_sci_score');
                localStorage.setItem('kdrive_last_sync_date', today);
                return true;   /* vừa chốt sang ngày mới */
            }
            return false;
        },

        /* Canh qua 0:00 khi app đang mở: gọi định kỳ và khi mở lại app; trả true nếu vừa chốt ngày (trang nên tải lại để hiện ngày mới) */
        watchMidnight(onRoll) {
            const chk = () => { try { if (this.checkMidnightReset() && typeof onRoll === 'function') onRoll(); } catch (e) {} };
            setInterval(chk, 20000);
            document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(chk, 300); });
            window.addEventListener('pageshow', () => setTimeout(chk, 300));
        },

        /* =========================================================
           3. A.I CHỈ PHÂN TÍCH VÀ CẢNH BÁO, KHÔNG ĐỔI MỤC TIÊU
           Hàm giữ tên cũ để các nơi gọi không vỡ; không còn ghi kdrive_target_* (mục tiêu = bảng cố định theo Level, xem getTargets / fixedGoals).
        ========================================================= */
        runEmpatheticAIAnalysis() { try { this.checkAbsence(); } catch (e) {} },

        /* Nhận xét của AI về tối đa 7 ngày gần nhất trong Nhật ký (chỉ đọc số trên máy): trung bình, tỉ lệ xong việc, một lời khuyên và mục tiêu tuần tới. */
        aiReview() {
            this.checkAbsence();
            let lfr = 0; try { lfr = parseInt(localStorage.getItem('kdrive_learn_from') || '0', 10) || 0; } catch (e) {}
            const all14 = this.getHistory().filter(e => e && e.date && (!lfr || Date.parse(e.date) >= lfr));   /* sau khi vắng lâu, nhận xét chỉ dựa trên ngày từ lúc quay lại */
            const h = all14.slice(-7), prevW = all14.slice(-14, -7); if (h.length < 3) return null;
            const val = (e, k) => { const o = e.phys && e.phys[k]; if (!o || (k === 'hr' && o.est)) return 0; return this.okVal(k, o.val); };
            const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, r1 = x => String(Math.round(x * 10) / 10).replace('.', ',');
            const sl = avg(h.map(e => val(e, 'sleep')).filter(x => x > 0)), st = avg(h.map(e => val(e, 'steps')).filter(x => x > 0));
            const cu = avg(h.map(e => parseFloat(e.care && (e.care.cups || e.care.water)) || 0).filter(x => x > 0));
            const dd = h.filter(e => e.daily && e.daily.st && Object.keys(e.daily.st).length && Object.keys(e.daily.st).every(k => e.daily.st[k] === 'done')).length;
            const hasMeal = h.filter(e => e.care && e.care.meals), ml = hasMeal.filter(e => ['sang', 'trua', 'toi'].every(k => e.care.meals[k] === 'done')).length;
            const t = this.getTargets(), n = h.length, lines = [];
            if (sl > 0) lines.push('Ngủ trung bình ' + r1(sl) + ' giờ.');
            if (cu > 0) lines.push('Uống trung bình ' + Math.round(cu) + ' ly nước mỗi ngày.');
            if (st > 0) lines.push('Đi trung bình ' + Math.round(st).toLocaleString('vi-VN') + ' bước mỗi ngày.');
            lines.push('Xong đủ việc nhỏ ' + dd + '/' + n + ' ngày.');
            if (hasMeal.length) lines.push('Ăn đủ ba bữa ' + ml + '/' + hasMeal.length + ' ngày.');
            /* Lời khuyên chọn theo chỗ yếu nhất (lệch xa mục tiêu nhất), không theo thứ tự cố định; yếu không đáng kể thì khen. Có chỉ số tốt hơn tuần trước thì ghi nhận trước. */
            const cand = [];
            if (cu > 0 && cu < 5) cand.push([(5 - cu) / 5, 'Nước còn ít. Thử thêm một ly vào buổi chiều.']);
            const slStd = Math.max(t.sleep, this.isTeen() ? 8.0 : 6.0);   /* mức độ yếu tính theo chuẩn gốc */
            if (sl > 0 && sl < t.sleep) cand.push([(slStd - sl) / slStd, 'Giấc ngủ còn ngắn. Tối nay thử đi ngủ sớm khoảng 15 phút.']);
            if (st > 0 && t.steps > 0 && st < t.steps * 0.8) cand.push([(t.steps - st) / t.steps, 'Bước chân còn ít so với mục tiêu. Thử đi thêm một vòng ngắn sau bữa tối.']);
            if (dd * 7 < 5 * n) cand.push([1 - dd / n, 'Mỗi ngày làm một ít là đủ. Mức hiện tại đang vừa sức, đừng bỏ ngày nào.']);
            if (hasMeal.length && ml * 7 < 5 * hasMeal.length) cand.push([1 - ml / hasMeal.length, 'Bữa ăn còn thiếu. Nhớ ghi đủ bữa vào Nhật ký cuối ngày.']);
            cand.sort((x, y) => y[0] - x[0]);
            let praise = '';
            if (prevW.length >= 3) {
                const pv = (e, k) => { const o = e.phys && e.phys[k]; if (!o) return 0; const v = parseFloat(o.val); return v > 0 ? v : 0; };
                const pSl = avg(prevW.map(e => pv(e, 'sleep')).filter(x => x > 0)), pSt = avg(prevW.map(e => pv(e, 'steps')).filter(x => x > 0));
                if (st > 0 && pSt > 0 && st >= pSt * 1.1) praise = 'Tuần này bạn đi nhiều hơn tuần trước, tốt lắm. ';
                else if (sl > 0 && pSl > 0 && sl >= pSl + 0.3) praise = 'Tuần này bạn ngủ nhiều hơn tuần trước, tốt lắm. ';
            }
            let tip;
            if (cand.length && cand[0][0] >= 0.1) tip = praise + cand[0][1];
            else tip = praise + 'Bạn giữ nhịp rất tốt. Cứ đều đặn như vậy nhé.';
            return { n, lines, tip, next: 'Mục tiêu hiện tại: ' + t.steps.toLocaleString('vi-VN') + ' bước, ngủ ' + r1(t.sleep) + ' giờ.' };
        },

        /* =========================================================
           4. ĐỌC DỮ LIỆU SAMSUNG HEALTH (HEALTH CONNECT)
        ========================================================= */
        /* ===== BƯỚC CHÂN TỪ ĐIỆN THOẠI (công tắc "Điện thoại đếm bước" ở màn Liên kết sinh lực) =====
           Chỉ xin và đọc quyền "bước chân" của Health Connect, không đụng nhịp tim / giấc ngủ / cân nặng. Khi công tắc bật, app không bao giờ nhắc nhập tay số bước. */
        phoneStepsOn() { try { return localStorage.getItem('kdrive_phone_steps') === '1'; } catch (e) { return false; } },
        async enablePhoneSteps() {
            const Health = global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.Health;
            if (!Health) { try { localStorage.setItem('kdrive_hc_missing', '1'); } catch (e2) {} return { ok: false, why: 'no_plugin' }; }
            try { if (typeof Health.isAvailable === 'function') { const a = await Health.isAvailable(); if (a && typeof a === 'object' ? a.available === false : a === false) { try { localStorage.setItem('kdrive_hc_missing', '1'); } catch (e2) {} return { ok: false, why: 'unavailable' }; } } } catch (e) {}
            try { await Health.requestAuthorization({ read: ['steps'] }); } catch (e) { return { ok: false, why: 'denied' }; }
            try { localStorage.setItem('kdrive_phone_steps', '1'); localStorage.removeItem('kdrive_phone_steps_na'); localStorage.removeItem('kdrive_hc_missing'); } catch (e) {}
            await this.syncPhoneSteps(true);
            return { ok: true };
        },
        /* trạng thái bước chân của điện thoại: 'on' đang đếm, 'off' chưa bật, 'install' máy chưa có / chưa sẵn sàng Health Connect (hướng dẫn cài, KHÔNG ẩn), 'na' máy thật sự không có cảm biến bước (ẩn việc; chỉ đặt bằng setPhoneStepsNa, Health Connect không báo được chuyện này) */
        /* true khi hôm nay đọc được Health Connect nhưng suốt 5 phút trở lên vẫn 0 bước: nhiều khả năng Samsung Health chưa chia sẻ Số bước */
        phoneStepsEmptyLong() { try { const e0 = JSON.parse(localStorage.getItem('kdrive_ps_empty') || 'null'); return !!e0 && e0.d === this.dayKey() && Date.now() - e0.t >= 300000; } catch (e) { return false; } },
        /* Nút "Kiểm tra kết nối" ở bảng Bước chân: tự thử đọc Health Connect rồi nói bằng lời thường chuyện đang kẹt ở đâu.
           Thấy bước chỉ từ điện thoại (7 ngày qua không có đồng hồ nào) mà app đang để chế độ có đồng hồ thì chuyển về điện thoại đếm.
           Thấy bước từ đồng hồ mà app đang để không đồng hồ thì chuyển sang có đồng hồ. Chỉ xin quyền bước chân. */
        async checkStepConnection() {
            const Health = global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.Health;
            if (!Health) return { ok: false, msg: 'Không thấy Health Connect trên máy này. Bản chạy trên điện thoại Android mới kiểm tra được.' };
            try { if (typeof Health.isAvailable === 'function') { const a = await Health.isAvailable(); if (a && typeof a === 'object' ? a.available === false : a === false) return { ok: false, msg: 'Máy chưa có Health Connect. Cài Health Connect từ Google Play rồi quay lại kiểm tra.' }; } } catch (e) {}
            try { await Health.requestAuthorization({ read: ['steps'] }); } catch (e) { return { ok: false, msg: 'Chưa được cấp quyền bước chân. Vào Health Connect, Quyền cho ứng dụng, K-Drive, bật Số bước.' }; }
            const now = new Date(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
            const WATCHRE = /watch|wear|band|fitbit|garmin|zepp|amazfit|polar|coros|suunto|oura|whoop|wearable|mi fitness/, PHONERE = /phone|điện thoại|this device/;
            const isW = n => WATCHRE.test(n) && !PHONERE.test(n);
            const read = async since => { try { const r = await Health.readSamples({ sampleName: 'steps', dataType: 'steps', startDate: since.toISOString(), endDate: now.toISOString(), limit: 1000 }); const l = (r && (r.samples || r.values)) || [], o = {}; l.forEach(i => { const n = (i.sourceName || i.packageName || i.device || 'unknown').toLowerCase(); o[n] = (o[n] || 0) + parseInt(i.value || 0, 10); }); return o; } catch (e) { return null; } };
            const today = await read(d0), week = await read(new Date(now.getTime() - 7 * 86400e3));
            if (today === null || week === null) return { ok: false, msg: 'Chưa đọc được Health Connect lúc này. Thử lại sau ít phút.' };
            const tn = Object.keys(today).filter(n => today[n] > 0), wn = Object.keys(week).filter(n => week[n] > 0);
            if (!wn.length) return { ok: false, msg: 'Health Connect chưa có bước chân nào. Samsung Health chưa chia sẻ sang. Mở Samsung Health, Cài đặt, Health Connect, bật Số bước. Rồi đi vài bước và kiểm tra lại.' };
            const watchSeen = wn.some(isW), dv = this.getDevices();
            if (!tn.length) return { ok: false, msg: 'Health Connect có bước của những ngày trước nhưng hôm nay chưa có. Đi vài bước, đợi 1 đến 2 phút rồi kiểm tra lại.' };
            const todayWatch = tn.some(isW);
            /* Kiểm tra chỉ BÁO kết quả, không tự đổi chế độ (đồng hồ hay điện thoại): muốn đổi thì người dùng bấm nút đồng ý (applyStepMode) */
            if (todayWatch || watchSeen) {
                if (dv.watch !== true) return { ok: true, offer: 'watch', msg: 'Thấy bước chân từ đồng hồ. Hiện bạn đang ở chế độ không đồng hồ. Muốn dùng số bước và nhịp tim của đồng hồ thì bấm nút bên dưới.' };
                try { await this.triggerHealthConnectSync(); } catch (e) {}
                return { ok: true, msg: 'Đã thấy bước chân từ đồng hồ. App đang lấy số bước từ đồng hồ.' };
            }
            /* Health Connect gộp bước của đồng hồ và điện thoại thành một số (Samsung Health gộp), nên không phân biệt được nguồn: người đã khai có đồng hồ thì giữ nguyên, không đề nghị đổi */
            if (dv.watch === true) { try { await this.triggerHealthConnectSync(); } catch (e) {} return { ok: true, msg: 'Đã thấy bước chân hôm nay.' }; }
            const r = await this.enablePhoneSteps();
            return r && r.ok ? { ok: true, msg: 'Đã thấy bước chân từ điện thoại. App đang để điện thoại đếm bước.' } : { ok: false, msg: 'Thấy bước chân nhưng chưa bật được việc đếm. Thử lại.' };
        },
        /* người dùng đã bấm đồng ý đổi chế độ sau khi kiểm tra kết nối */
        async applyStepMode(mode) {
            try {
                if (mode === 'watch') { this.setDevices(true, undefined); try { await this.triggerHealthConnectSync(); } catch (e) {} return { ok: true, msg: 'Đã chuyển sang chế độ đồng hồ. Bước chân và nhịp tim lấy từ đồng hồ.' }; }
                this.setDevices(false, undefined);
                const r = await this.enablePhoneSteps();
                return r && r.ok ? { ok: true, msg: 'Đã chuyển sang chế độ không đồng hồ. Vận động là bấm giờ, điện thoại đếm bước.' } : { ok: true, msg: 'Đã chuyển sang chế độ không đồng hồ. Điện thoại chưa bật được việc đếm bước, thử Kiểm tra kết nối lại.' };
            } catch (e) { return { ok: false, msg: 'Chưa đổi được. Thử lại.' }; }
        },
        phoneStepState() { try { if (localStorage.getItem('kdrive_phone_steps_na') === '1') return 'na'; if (!this.phoneStepsOn() && localStorage.getItem('kdrive_hc_missing') === '1') return 'install'; } catch (e) {} return this.phoneStepsOn() ? 'on' : 'off'; },
        setPhoneStepsNa(on) { try { if (on) localStorage.setItem('kdrive_phone_steps_na', '1'); else localStorage.removeItem('kdrive_phone_steps_na'); } catch (e) {} },
        /* Cảm biến bước THẬT: hỏi hệ thống máy qua plugin native KDWidget.hasStepSensor() (trả { has: true/false }, xem KDWidget_hasStepSensor.java.txt).
           Chưa có hàm đó trong bản native thì là "unknown": KHÔNG đoán ở đây. Kết quả lưu ở kdrive_step_sensor ('1' có, '0' không). */
        stepSensor() { try { const v = localStorage.getItem('kdrive_step_sensor'); return (v === '1' || v === '0') ? v : 'unknown'; } catch (e) { return 'unknown'; } },
        async checkStepSensor() {
            const P = global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.KDWidget;
            if (!P || typeof P.hasStepSensor !== 'function') return 'unknown';
            try {
                const r = await P.hasStepSensor(), has = (r && typeof r === 'object') ? r.has === true : r === true;
                if (r === undefined || r === null) return 'unknown';
                localStorage.setItem('kdrive_step_sensor', has ? '1' : '0'); return has ? '1' : '0';
            } catch (e) { return 'unknown'; }
        },
        /* Gọi sau mỗi lần ĐỌC THÀNH CÔNG số bước (nghĩa là quyền Health Connect đang bật).
           1) Cảm biến '0' (hệ thống xác nhận không có) và chưa từng thấy bước: đặt "máy không có".
           2) Cảm biến '1': không bao giờ đoán, gỡ trạng thái "máy không có" nếu đang đặt.
           3) Chưa kiểm tra được (unknown): chỉ đoán từ số 0 khi công tắc đếm bước đang bật và đủ PS_ZERO_DAYS (7) ngày liên tiếp có đọc mà cả ngày đều 0 bước.
           Đọc được số bước > 0 dù một lần là tự gỡ. */
        PS_ZERO_DAYS: 7,
        notePhoneStepsRead(steps) {
            try {
                const t = this.dayKey(), sen = this.stepSensor(); let r = JSON.parse(localStorage.getItem('kdrive_ps_zero') || 'null');
                if (!r || typeof r !== 'object') r = { d: '', max: 0, run: 0 };
                const na = localStorage.getItem('kdrive_phone_steps_na') === '1';
                if (r.d !== t) { if (r.d) r.run = r.max > 0 ? 0 : r.run + 1; r.d = t; r.max = 0; }
                if (steps > 0) { r.run = 0; if (na) this.setPhoneStepsNa(false); }
                if (steps > r.max) r.max = steps;
                if (sen === '1') { if (na) this.setPhoneStepsNa(false); }
                else if (sen === '0') { if (!(steps > 0)) this.setPhoneStepsNa(true); }
                else if (this.phoneStepsOn() && r.run >= this.PS_ZERO_DAYS) this.setPhoneStepsNa(true);
                localStorage.setItem('kdrive_ps_zero', JSON.stringify(r));
            } catch (e) {}
        },
        /* đọc thất bại (mất quyền, Health Connect lỗi): chuỗi ngày 0 bước đứt, không kết luận gì */
        notePhoneStepsFail() { try { const r = JSON.parse(localStorage.getItem('kdrive_ps_zero') || 'null'); if (r && r.run) { r.run = 0; localStorage.setItem('kdrive_ps_zero', JSON.stringify(r)); } } catch (e) {} },
        clearHcMissing() { try { localStorage.removeItem('kdrive_hc_missing'); } catch (e) {} },
        disablePhoneSteps() { try { localStorage.setItem('kdrive_phone_steps', '0'); } catch (e) {} },
        async syncPhoneSteps(force) {
            if (!this.phoneStepsOn()) return 0;
            if (this.isScanning) return 0;
            const Health = global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.Health;
            if (!Health) return 0;
            try {
                const now = Date.now(); if (!force && this._phoneAt && now - this._phoneAt < 60000) return 0; this._phoneAt = now;
                if (this.stepSensor() === 'unknown' && !this._senAsked) { this._senAsked = true; await this.checkStepSensor(); }
                this.checkMidnightReset();
                const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
                try { if (window.KDShift && KDShift.dayStart) { const ds = KDShift.dayStart(new Date()); if (ds !== todayStart.getTime() && ds <= now) todayStart.setTime(ds); } } catch (e) {}
                const res = await Health.readSamples({ sampleName: 'steps', dataType: 'steps', startDate: todayStart.toISOString(), endDate: new Date().toISOString(), limit: 1000 });
                const list = (res && (res.samples || res.values)) || [], bySrc = {};
                list.forEach(i => { const src = (i.sourceName || i.packageName || i.device || 'unknown').toLowerCase(); bySrc[src] = (bySrc[src] || 0) + parseInt(i.value || 0, 10); });
                let steps = 0; for (const k in bySrc) if (bySrc[k] > steps) steps = bySrc[k];
                this.notePhoneStepsRead(steps);
                /* đọc được nhưng 0 bước: nhớ từ lúc nào, để app gợi ý bật chia sẻ Số bước trong Samsung Health nếu 0 kéo dài */
                try { const dk = this.dayKey(); if (steps > 0) localStorage.removeItem('kdrive_ps_empty'); else { const e0 = JSON.parse(localStorage.getItem('kdrive_ps_empty') || 'null'); if (!e0 || e0.d !== dk) localStorage.setItem('kdrive_ps_empty', JSON.stringify({ d: dk, t: Date.now() })); } } catch (e) {}
                if (steps > 0) { localStorage.setItem('kdrive_live_steps', String(steps)); localStorage.setItem('kdrive_src_steps', 'device'); localStorage.removeItem('kdrive_live_steps_at'); }
                return steps;
            } catch (e) { this.notePhoneStepsFail(); return 0; }
        },
        /* Chỉ để đối chiếu: ghi lại số mẫu theo nguồn và nhãn cách ghi (rm: 0 không rõ, 1 chủ động, 2 tự ghi, 3 nhập tay) của lần đọc Health Connect gần nhất. Chưa dùng để lọc số nào. */
        noteRm(type, res) {
            try {
                const list = (res && (res.samples || res.values)) || [], m = {};
                list.forEach(i => { const k = String(i.sourceName || i.sourceId || '?') + ' | ' + (i.recordingMethod == null ? 'rm?' : 'rm' + i.recordingMethod) + (i.deviceType ? ' | ' + i.deviceType : ''); m[k] = (m[k] || 0) + 1; });
                let o = {}; try { o = JSON.parse(localStorage.getItem('kdrive_rm_diag') || '{}') || {}; } catch (e) { o = {}; }
                o.t = Date.now(); o.d = o.d || {}; o.d[type] = m;
                localStorage.setItem('kdrive_rm_diag', JSON.stringify(o));
            } catch (e) {}
        },
        async triggerHealthConnectSync() {
            if (this.isScanning) return { status: 'busy' };
            this.isScanning = true;

            this.checkMidnightReset();
            this.runEmpatheticAIAnalysis();

            let hasWatchError = false;
            let hasScaleError = false;

            try {
                const Health = (global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.Health)
                    ? global.Capacitor.Plugins.Health
                    : null;

                if (!Health) {
                    throw new Error('NO_PLUGIN');
                }

                await Health.requestAuthorization({
                    read: ['steps', 'heartRate', 'sleep', 'weight', 'bodyFat']
                });

                const now = new Date();
                const todayStart = new Date();
                todayStart.setHours(0, 0, 0, 0);
                /* người làm ca tối/ca đêm: ngày bắt đầu lúc ngày cũ khép, không phải 0h; giấc ngủ vừa rồi tính theo mốc đó */
                let sleepLo = todayStart.getTime(), sleepHi = Infinity;
                try { if (window.KDShift && KDShift.dayStart) { const ds = KDShift.dayStart(now); if (ds !== todayStart.getTime() && ds <= now.getTime()) { todayStart.setTime(ds); sleepLo = ds - 8 * 3600e3; sleepHi = ds + 12 * 3600e3; } } } catch (e) {}
                const lookback72h = new Date(now.getTime() - 72 * 60 * 60 * 1000);
                const sleepStartWindow = new Date(now.getTime() - 36 * 60 * 60 * 1000);

                const safeQuery = async (type, startISO) => {
                    try {
                        const rr = await Health.readSamples({
                            sampleName: type,
                            dataType: type,
                            startDate: startISO,
                            endDate: now.toISOString(),
                            limit: 1000
                        });
                        this.noteRm(type, rr);
                        return rr;
                    } catch (e) {
                        return { samples: [] };
                    }
                };

                // 1. Bước chân (chống đếm trùng theo nguồn)
                const resSteps = await safeQuery('steps', todayStart.toISOString());
                const listSteps = resSteps?.samples || resSteps?.values || [];
                const stepSources = {};
                listSteps.forEach(i => {
                    const src = (i.sourceName || i.packageName || i.device || 'unknown').toLowerCase();
                    stepSources[src] = (stepSources[src] || 0) + parseInt(i.value || 0, 10);
                });
                /* Mỗi ngày chỉ lấy bước chân từ MỘT nguồn, không cộng chung: có đồng hồ thì lấy nguồn đồng hồ, không có thì lấy điện thoại.
                   Chọn xong khóa nguồn cho cả ngày (nguồn đã chọn còn dữ liệu thì cứ dùng nó). */
                let liveSteps = 0;
                {
                    /* chỉ nhận tên nguồn là thiết bị đeo; ứng dụng sức khỏe của hãng điện thoại (xiaomi, huawei, samsung health...) không tính là đồng hồ */
                    const WATCHRE = /watch|wear|band|fitbit|garmin|zepp|amazfit|polar|coros|suunto|oura|whoop|wearable|mi fitness/, PHONERE = /phone|điện thoại|this device/, names = Object.keys(stepSources).filter(n => stepSources[n] > 0);
                    const isW = n => WATCHRE.test(n) && !PHONERE.test(n);
                    const wantWatch = this.getDevices().watch === true;
                    const dayKey = (window.kdDayDate ? kdDayDate() : new Date()).toDateString();
                    let lock = null; try { lock = JSON.parse(localStorage.getItem('kdrive_steps_src') || 'null'); } catch (e) {}
                    let pick = (lock && lock.d === dayKey && stepSources[lock.s] > 0) ? lock.s : null;
                    /* sáng sớm đồng hồ chưa đồng bộ nên đã khóa nguồn điện thoại: khi nguồn đồng hồ xuất hiện thì chuyển sang đồng hồ (và khóa lại) */
                    if (pick && wantWatch && !isW(pick) && names.some(n => isW(n) && stepSources[n] > 0)) pick = null;
                    if (!pick && names.length) {
                        const pref = names.filter(n => wantWatch ? isW(n) : !isW(n));
                        const pool = pref.length ? pref : names;
                        pick = pool.reduce((a, b) => stepSources[b] > stepSources[a] ? b : a);
                        try { localStorage.setItem('kdrive_steps_src', JSON.stringify({ d: dayKey, s: pick })); } catch (e) {}
                    }
                    if (pick) liveSteps = stepSources[pick] || 0;
                }

                // 2. Nhịp tim đỉnh trong ngày
                const resHR = await safeQuery('heartRate', todayStart.toISOString());
                const listHR = resHR?.samples || resHR?.values || [];
                let peakHRToday = 0, peakHRAt = null, hrPool = listHR;
                listHR.forEach(s => {
                    const val = parseInt(s.value || 0, 10);
                    if (val > peakHRToday) { peakHRToday = val; peakHRAt = s.startDate || s.endDate || null; }
                });
                if (peakHRToday === 0) {
                    const resHR72 = await safeQuery('heartRate', lookback72h.toISOString());
                    const listHR72 = resHR72?.samples || resHR72?.values || []; hrPool = listHR72;
                    listHR72.forEach(s => {
                        const d = new Date(s.endDate || s.startDate);
                        if (d >= todayStart) {
                            const val = parseInt(s.value || 0, 10);
                            if (val > peakHRToday) { peakHRToday = val; peakHRAt = s.startDate || s.endDate || null; }
                        }
                    });
                }
                const liveHR = peakHRToday > 0 ? peakHRToday : null;
                /* nhịp tim "giữ trên mức trong vài phút", không phải một đỉnh: mức cao nhất mà các lần đo liên tiếp (mỗi lần cách nhau không quá 3 phút) cùng đạt */
                let hrSustained = 0;
                try {
                    /* mức cao nhất mà các lần đo LIỀN NHAU đều giữ được, mỗi lần cách nhau không quá 3 phút, kéo dài ít nhất 5 phút */
                    const pts = hrPool.map(x => ({ t: Date.parse(x.startDate || x.endDate), v: parseInt(x.value || 0, 10) })).filter(x => !isNaN(x.t) && x.v > 0 && x.t >= todayStart.getTime()).sort((a, b) => a.t - b.t);
                    for (let i = 0; i < pts.length; i++) {
                        let mn = pts[i].v;
                        for (let j = i + 1; j < pts.length; j++) {
                            if (pts[j].t - pts[j - 1].t > 3 * 60000) break;
                            mn = Math.min(mn, pts[j].v);
                            if (pts[j].t - pts[i].t >= 5 * 60000 && mn > hrSustained) hrSustained = mn;
                        }
                    }
                } catch (e) {}

                // 3. Giấc ngủ (gộp các khoảng chồng lấn trong 36h)
                const resSleep = await safeQuery('sleep', sleepStartWindow.toISOString());
                const listSleep = resSleep?.samples || resSleep?.values || resSleep?.records || [];
                const sleepIntervals = [];
                listSleep.forEach(i => {
                    const start = new Date(i.startDate || i.startTime).getTime();
                    const end = new Date(i.endDate || i.endTime).getTime();
                    if (end > start && end >= sleepLo && end <= sleepHi) {
                        sleepIntervals.push({ start, end });
                    }
                });
                sleepIntervals.sort((a, b) => a.start - b.start);
                const mergedIntervals = [];
                if (sleepIntervals.length > 0) {
                    let cur = sleepIntervals[0];
                    for (let i = 1; i < sleepIntervals.length; i++) {
                        const next = sleepIntervals[i];
                        if (cur.end >= next.start) cur.end = Math.max(cur.end, next.end);
                        else { mergedIntervals.push(cur); cur = next; }
                    }
                    mergedIntervals.push(cur);
                }
                let liveSleepMins = 0;
                mergedIntervals.forEach(iv => { liveSleepMins += (iv.end - iv.start) / 60000; });
                const liveSleep = liveSleepMins > 0 ? (liveSleepMins / 60).toFixed(1) : null;
                /* giờ đi ngủ / thức dậy = khoảng ngủ dài nhất trong cửa sổ (giấc đêm chính, không phải giấc chợp mắt) */
                let mainSleep = null;
                mergedIntervals.forEach(iv => { if (!mainSleep || (iv.end - iv.start) > (mainSleep.end - mainSleep.start)) mainSleep = iv; });
                /* đêm có lúc tỉnh giữa chừng (các khoảng cách nhau dưới 2 giờ) vẫn là MỘT giấc đêm: giờ đi ngủ = đầu khoảng đầu tiên, giờ thức = cuối khoảng cuối cùng, khớp với tổng giờ ngủ hiển thị */
                if (mainSleep) {
                    const GAP = 2 * 3600 * 1000, mi = mergedIntervals.indexOf(mainSleep);
                    let lo = mi, hi = mi;
                    while (lo > 0 && mergedIntervals[lo].start - mergedIntervals[lo - 1].end <= GAP) lo--;
                    while (hi < mergedIntervals.length - 1 && mergedIntervals[hi + 1].start - mergedIntervals[hi].end <= GAP) hi++;
                    mainSleep = { start: mergedIntervals[lo].start, end: mergedIntervals[hi].end };
                }

                // 4. Cân nặng & Mỡ cơ thể hôm nay
                const resWeight = await safeQuery('weight', lookback72h.toISOString());
                const listWeight = resWeight?.samples || resWeight?.values || [];
                let liveWeight = null, liveWeightAt = null;
                let liveFat = null;
                if (listWeight.length > 0) {
                    listWeight.sort((a, b) => new Date(b.endDate || b.startDate) - new Date(a.endDate || a.startDate));
                    const latestWeightDate = new Date(listWeight[0].endDate || listWeight[0].startDate);
                    if (latestWeightDate >= todayStart) {
                        liveWeight = parseFloat(listWeight[0].value).toFixed(1);
                        liveWeightAt = listWeight[0].endDate || listWeight[0].startDate || null;
                        const resFat = await safeQuery('bodyFat', lookback72h.toISOString());
                        const listFat = resFat?.samples || resFat?.values || [];
                        if (listFat.length > 0) {
                            listFat.sort((a, b) => new Date(b.endDate || b.startDate) - new Date(a.endDate || a.startDate));
                            const latestFatDate = new Date(listFat[0].endDate || listFat[0].startDate);
                            if (latestFatDate >= todayStart) {
                                liveFat = parseFloat(listFat[0].value).toFixed(1);
                            }
                        }
                    } else {
                        hasScaleError = true;
                    }
                } else {
                    hasScaleError = true;
                }

                // 5. Tự tính % Nước từ % Mỡ
                let liveWater = null;
                if (liveWeight !== null && liveFat !== null) {
                    liveWater = ((1 - parseFloat(liveFat) / 100) * 73.2).toFixed(1);
                }

                /* chỉ ghi những số đọc được; không xóa về 0 những số đã có (ví dụ anh vừa nhập tay), sang ngày mới thì đã có bước đặt lại riêng */
                {   // đọc được số từ máy mà người dùng đã khai "chưa có": KHÔNG tự đổi luồng (nhịp tim, giấc ngủ, cân có thể của điện thoại hoặc app khác), chỉ đánh dấu để hỏi lại một lần
                    const rd0 = this.rawDevices();
                    const gotWatch = (liveHR !== null || liveSleep !== null), gotScale = (liveWeight !== null);
                    if ((gotWatch && rd0.watch === false) || (gotScale && rd0.scale === false)) {
                        try {
                            const sn = JSON.parse(localStorage.getItem('kdrive_dev_seen') || '{}') || {};
                            if (gotWatch && rd0.watch === false) sn.watch = 1;
                            if (gotScale && rd0.scale === false) sn.scale = 1;
                            localStorage.setItem('kdrive_dev_seen', JSON.stringify(sn));
                        } catch (e) {}
                    }
                }
                /* số bước một mình có thể là của điện thoại, chưa chứng tỏ có đồng hồ: chỉ nhịp tim hoặc giấc ngủ mới đổi sang 'Máy đo' */
                if (liveSleep !== null) { localStorage.setItem('kdrive_sleep_seen', this.dayKey()); localStorage.setItem('kdrive_src_watch', 'device'); localStorage.setItem('kdrive_watch_seen', this.dayKey()); }
                if (liveWeight !== null) localStorage.setItem('kdrive_src_weight', 'device');
                if (liveHR !== null) { localStorage.setItem('kdrive_live_hr_sus', String(hrSustained)); localStorage.setItem('kdrive_live_hr', String(liveHR)); localStorage.setItem('kdrive_src_hr', 'device'); const t = peakHRAt && this.localISO(peakHRAt); if (t) localStorage.setItem('kdrive_live_hr_at', t); }
                if (mainSleep) { const b = this.localISO(new Date(mainSleep.start)), w = this.localISO(new Date(mainSleep.end)); if (b && w) { localStorage.setItem('kdrive_live_sleep_bed', b); localStorage.setItem('kdrive_live_sleep_wake', w); } }
                if (liveWeight !== null) { const t = liveWeightAt && this.localISO(liveWeightAt); if (t) localStorage.setItem('kdrive_live_weight_at', t); else localStorage.removeItem('kdrive_live_weight_at'); }
                if (liveWeight !== null) localStorage.setItem('kdrive_live_weight', String(liveWeight));
                if (liveSleep !== null) { localStorage.setItem('kdrive_live_sleep', String(liveSleep)); localStorage.removeItem('kdrive_sleep_src'); }   /* số từ đồng hồ thắng số nhập tay: bỏ nhãn "Tự nhập" */
                if (liveFat !== null) { localStorage.setItem('kdrive_live_fat', String(liveFat)); localStorage.setItem('kdrive_live_fat_src', 'measured'); }
                if (liveWater !== null) localStorage.setItem('kdrive_live_water', String(liveWater));
                if (liveSteps > 0) { localStorage.setItem('kdrive_live_steps', String(liveSteps)); localStorage.setItem('kdrive_src_steps', 'device'); localStorage.removeItem('kdrive_live_steps_at'); }
                const merged = this.getLiveMetrics();
                hasWatchError = !this.watchEvidence(merged); /* chỉ giấc ngủ mới chứng tỏ có đồng hồ: bước chân và nhịp tim có thể đến từ nguồn khác */   // cùng tiêu chuẩn với biểu tượng đồng hồ: có nhịp tim, giấc ngủ hoặc bước chân là đã có dữ liệu đồng hồ
                hasScaleError = !(merged.weight > 0);
                localStorage.setItem('kdrive_last_sync_date', (window.kdDayDate?kdDayDate():new Date()).toDateString());
                try { await this.backfillMushin(Health); } catch (e) {}   // ngày cũ quên đồng bộ cân: nếu cân vừa gửi số mang giờ đo của ngày đó thì bù vào sổ (âm thầm)
                const gotRealData = liveHR !== null || liveWeight !== null || liveSteps > 0 || liveSleep !== null;
                if (gotRealData) localStorage.setItem('kdrive_ai_connected', 'true');

                const score = this.recalculateScore();
                const directives = this.evaluateDirectives(merged, false, hasScaleError, hasWatchError);

                this.isScanning = false;
                return { status: gotRealData ? 'ok' : 'no_data', hasWatchError, hasScaleError, score, directives };

            } catch (error) {
                this.isScanning = false;
                const score = this.recalculateScore();
                const directives = this.evaluateDirectives(this.getLiveMetrics(), error.message !== 'NO_PLUGIN', false, false);
                return {
                    status: error.message === 'NO_PLUGIN' ? 'web_fallback' : 'error',
                    message: error.message,
                    score,
                    directives
                };
            }
        },

        /* =========================================================
           5. NHẬP TAY: CÂN NẶNG + CHECK-IN CẢM NHẬN (không nhập mỡ, nhịp tim, số bước, giờ ngủ)
           - Số từ thiết bị thật hôm nay luôn thắng, nhập tay không ghi đè.
           - Mỡ/nước chỉ được ước tính từ cân nặng và gắn nhãn "estimated" (không dùng để cảnh báo).
           Trả về { ok, error?, directives } ; error: 'WEIGHT_RANGE' | 'CHECKIN_PARTIAL'
        ========================================================= */
        saveManualInput({ weight, checkin, hr, steps } = {}) {
            this.checkMidnightReset();   /* như trên: chốt ngày cũ trước khi ghi */
            const profile = this.getProfile();
            const src = this.getSources();
            const hasW = !(weight === undefined || weight === null || String(weight).trim() === '');
            const w = hasW ? parseFloat(String(weight).replace(',', '.')) : 0;
            if (hasW && !(w >= 30 && w <= 250)) return { ok: false, error: 'WEIGHT_RANGE' };

            const ok3 = v => v === 1 || v === 2 || v === 3;
            let ci = null;
            if (checkin && (checkin.sleep || checkin.move || checkin.energy)) {
                if (!(ok3(checkin.sleep) && ok3(checkin.move) && ok3(checkin.energy))) return { ok: false, error: 'CHECKIN_PARTIAL' };
                ci = { sleep: checkin.sleep, move: checkin.move, energy: checkin.energy };
            }

            const hasHR = !(hr === undefined || hr === null || String(hr).trim() === '');
            const hrN = hasHR ? parseInt(String(hr).replace(',', '.'), 10) : 0;
            if (hasHR && !(hrN >= 30 && hrN <= 220)) return { ok: false, error: 'HR_RANGE' };
            const hasSt = !(steps === undefined || steps === null || String(steps).trim() === '');
            const stN = hasSt ? parseInt(String(steps).replace(/[.,\s]/g, ''), 10) : 0;
            if (hasSt && !(stN >= 0 && stN <= 100000)) return { ok: false, error: 'STEPS_RANGE' };
            const liveNow = this.getLiveMetrics();
            const logEntry = (k, v) => { try { const a = JSON.parse(localStorage.getItem('kdrive_entry_log') || '[]') || []; a.push({ k, v, at: this.localISO(new Date()) }); localStorage.setItem('kdrive_entry_log', JSON.stringify(a.slice(-40))); } catch (e) {} };   // vết mọi lần gõ trong ngày, kể cả lần sửa
            /* số từ thiết bị hôm nay luôn thắng: số gõ không ghi đè */
            if (hasHR && !(localStorage.getItem('kdrive_src_hr') === 'device' && liveNow.hr > 0)) {
                localStorage.setItem('kdrive_live_hr', String(hrN)); localStorage.setItem('kdrive_src_hr', 'manual'); localStorage.setItem('kdrive_live_hr_at', this.localISO(new Date())); logEntry('hr', hrN);
            }
            if (hasSt && !(localStorage.getItem('kdrive_src_steps') === 'device' && liveNow.steps > 0)) {
                localStorage.setItem('kdrive_live_steps', String(stN)); localStorage.setItem('kdrive_src_steps', 'manual'); localStorage.setItem('kdrive_live_steps_at', this.localISO(new Date())); logEntry('steps', stN);
            }
            const weightFromDevice = src.weight === 'device' && this.getLiveMetrics().weight > 0;
            if (hasW && !weightFromDevice) {
                localStorage.setItem('kdrive_live_weight', w.toFixed(1));
                localStorage.setItem('kdrive_src_weight', 'manual');
                localStorage.setItem('kdrive_manual_weight', JSON.stringify({ kg: parseFloat(w.toFixed(1)), ts: Date.now() }));
                localStorage.setItem('kdrive_live_weight_at', this.localISO(new Date()));
                logEntry('weight', parseFloat(w.toFixed(1)));

                if (localStorage.getItem('kdrive_live_fat_src') !== 'measured' && profile && profile.height > 0 && !this.isTeen()) {
                    /* mỡ và nước ước tính do máy chủ tính; chưa có mạng thì nhớ lại và gửi sau */
                    try { localStorage.setItem('kdrive_body_pending', JSON.stringify({ w: parseFloat(w.toFixed(1)) })); } catch (e) {}
                    this.ensureBodyEstimate();
                }
            }
            if (ci) {
                localStorage.setItem('kdrive_checkin', JSON.stringify({ date: (window.kdDayDate?kdDayDate():new Date()).toDateString(), sleep: ci.sleep, move: ci.move, energy: ci.energy, at: this.localISO(new Date()) }));
                if (this.getSources().watch !== 'device') localStorage.setItem('kdrive_src_watch', 'manual');
                logEntry('checkin', ci.sleep + '' + ci.move + '' + ci.energy);
            }

            if (hasW || ci || hasHR || hasSt) localStorage.setItem('kdrive_last_sync_date', (window.kdDayDate?kdDayDate():new Date()).toDateString());
            this.recalculateScore();
            return { ok: true, directives: this.evaluateDirectives(this.getLiveMetrics()) };
        },

        /* =========================================================
           6. ĐÁNH GIÁ NHIỆM VỤ (CHẤM ĐỎ) & TÍNH ĐIỂM SCI
        ========================================================= */
        evaluateDirectives(vals = null, hasAppError = false, hasScaleError = false, hasWatchError = false) {
            this.ensureCarriedWeight();
            const v = vals ? Object.assign({}, vals, { weight: vals.weight > 0 ? vals.weight : this.getLiveMetrics().weight }) : this.getLiveMetrics();
            const tgt = this.getTargets();
            const directives = [];
            const dvc = this.getDevices();
            const noWatch = dvc.watch === false;     // người dùng khai báo chưa có đồng hồ: đi đường check-in cảm nhận
            const noScale = dvc.scale === false;     // chưa có cân: nhập cân nặng tay (một tuần một lần là đủ)
            const ci = this.getCheckin();

            const currentHour = new Date().getHours();

            const sleepFromWatch = v.sleep > 0 && localStorage.getItem('kdrive_sleep_src') !== 'manual';
            const hasWatchData = this.watchEvidence(v);   /* chỉ giấc ngủ từ máy mới là bằng chứng có đồng hồ */
            const isMissingWatch = noWatch ? false : (hasWatchError || !hasWatchData);   // cùng tiêu chuẩn với biểu tượng đồng hồ ở trạm điều phối: có nhịp tim, giấc ngủ hoặc bước chân là đã nhận được dữ liệu đồng hồ
            const isMissingScale = noScale ? !(v.weight > 0) : (hasScaleError || v.weight === 0);

            if (isMissingWatch) {
                directives.push({
                    title: 'Chưa có dữ liệu từ đồng hồ',
                    detail: 'Đeo đồng hồ, hoặc bật "Hôm nay mình không đeo đồng hồ".',
                    level: 'warn'
                });
            }
            if (isMissingScale && !noScale) {
                directives.push({
                    title: 'Chưa có dữ liệu từ cân',
                    detail: 'Bước lên cân, hoặc chọn Nhập tay hôm nay.',
                    level: 'warn'
                });
            }
            if (isMissingWatch || (isMissingScale && !noScale)) {
                return directives;
            }

            /* mục check-in bắt buộc còn thiếu (ngủ, đi bộ, tập thể dục, cân nặng): chặn Vô Ngã cho tới khi xong */
            const CI_TXT = {
                sleep: ['Giấc ngủ', 'Đêm qua bạn ngủ mấy tiếng?'],
                walk: ['Check-in đi bộ', 'Hôm nay bạn đi bộ bao lâu? Từ ' + this.levelMin() + ' phút là đạt.'],
                ex: ['Check-in tập thể dục', 'Tập xong thì chạm "Đã tập xong".'],
                weight: ['Cân nặng', 'Mỗi tuần nhập một lần là đủ.']
            };
            this.checkinPlan().items.forEach(it => {
                if (it.required && !it.done && it.phone) { directives.push({ title: 'Đi bộ ' + it.goal + ' bước', detail: 'Hôm nay: ' + it.steps + ' bước. Điện thoại tự ghi.', level: 'warn', kind: 'checkin', key: 'walk', open: false }); return; }
                if (it.required && !it.done) directives.push({ title: CI_TXT[it.key][0], detail: (it.key === 'sleep' && it.open === false) ? 'Giấc ngủ hôm nay nhập được sau 5 giờ sáng.' : CI_TXT[it.key][1], level: 'warn', kind: 'checkin', key: it.key, open: it.open, action: it.key });
            });

            /* bước chân do máy đếm, không tự khai: không còn nhắc nhập tay */
            /* 7 ngày đầu: chỉ nhập dữ liệu, chưa đặt mục tiêu (đi bộ, nhịp tim, nước, giấc ngủ) */
            if (this.inLearning()) return directives;

            if (noWatch) {
                /* gợi ý theo check-in (chỉ gợi ý cho vui và tạo thói quen, không phải đánh giá sức khỏe) */
                if (ci && ci.sleepB === 0) directives.push({ title: 'Đêm qua chưa ngủ', detail: 'Hôm nay tìm lúc nghỉ ngơi, tối nay thử đi ngủ sớm nhé.', level: 'alert' });
                else if (ci && ci.sleepB && ci.sleepB <= 1) directives.push({ title: 'Đêm qua thiếu ngủ', detail: 'Tối nay thử đi ngủ sớm hơn một chút nhé.', level: 'alert' });
            } else {
                const fatMeasured = localStorage.getItem('kdrive_live_fat_src') === 'measured';
                const yFat = parseFloat(localStorage.getItem('kdrive_yesterday_fat')) || v.fat;
                if (!this.isTeen() && fatMeasured && v.fat > tgt.fat) {
                    if (v.fat > yFat + 0.3) {
                        directives.push({
                            title: `Mỡ nhích lên (${v.fat}%)`,
                            detail: 'Tỷ lệ mỡ cao hơn hôm qua. Thử ăn uống và vận động đều hơn nhé.',
                            level: 'alert'
                        });
                    } else {
                        if (v.steps < tgt.steps) {
                            directives.push({
                                title: `Đi bộ thêm (${v.steps}/${tgt.steps} bước)`,
                                detail: `Còn khoảng ${tgt.steps - v.steps} bước nữa là đạt mục tiêu hôm nay.`,
                                level: 'action'
                            });
                        }
                        if (v.hr > 0 && v.hr < tgt.hr) {
                            directives.push({
                                title: `Vận động nhẹ (${v.hr}/${tgt.hr} bpm)`,
                                detail: `Thử tăng nhịp tim lên khoảng ${tgt.hr} bpm một lần hôm nay, nếu sức khỏe cho phép.`,
                                level: 'action'
                            });
                        }
                    }
                } else {
                    if (v.steps < tgt.steps) {
                        directives.push({
                            title: `Đi bộ thêm (${v.steps}/${tgt.steps} bước)`,
                            detail: `Còn khoảng ${tgt.steps - v.steps} bước nữa là đạt mục tiêu hôm nay.`,
                            level: 'action'
                        });
                    }
                    if (v.hr > 0 && v.hr < tgt.hr) {
                        directives.push({
                            title: `Vận động nhẹ (${v.hr}/${tgt.hr} bpm)`,
                            detail: `Thử tăng nhịp tim lên khoảng ${tgt.hr} bpm một lần hôm nay, nếu sức khỏe cho phép.`,
                            level: 'action'
                        });
                    }
                }

                if (!this.isTeen() && fatMeasured && v.water > 0 && v.water < tgt.water) {
                    directives.push({
                        title: `Uống thêm nước (${v.water}% / ${tgt.water}%)`,
                        detail: `Ước tính nước trong cơ thể đang thấp hơn mốc tham khảo ${tgt.water}%. Hãy uống nước đều trong ngày.`,
                        level: 'warn'
                    });
                }

            }

            /* Đã bỏ hai gợi ý theo cân nặng ('Cân nặng thấp hơn mục tiêu', 'Cân nặng chưa giảm, thử điều chỉnh khẩu phần ăn'): nghe như tư vấn ăn uống, cân nặng dao động trong ngày là bình thường. */

            if (!noWatch && v.sleep > 0 && v.sleep < tgt.sleep) {
                directives.push({
                    title: `Ngủ chưa đủ (${v.sleep}h / ${tgt.sleep}h)`,
                    detail: 'Tối nay thử đi ngủ sớm hơn một chút nhé.',
                    level: 'alert'
                });
            }

            return directives;
        },

        /* Điểm sức khỏe hằng ngày do máy chủ tính (POST /v1/health/score): máy chỉ gửi số đo và mục tiêu hôm nay.
           Hàm vẫn trả ngay số đã lưu (kdrive_sci_score) để các nơi gọi không phải đổi; số mới về sau khoảng 1 giây rồi ghi lại và báo sự kiện 'kd-score'. */
        recalculateScore() {
            try { this.scheduleScore(); } catch (e) {}
            return parseFloat(localStorage.getItem('kdrive_sci_score') || '0') || 0;
        },
        scheduleScore() {
            if (this._scT) return;
            this._scT = setTimeout(() => { this._scT = 0; this.pushScore(); }, 900);
        },
        pushScore() {
            if (!window.KDSync || !KDSync.api) return Promise.resolve(false);
            const v = this.getLiveMetrics(), tgt = this.getTargets(), teen = this.isTeen(), fm = localStorage.getItem('kdrive_live_fat_src') === 'measured';
            const body = { steps: v.steps, sleep: v.sleep, hr: v.hr, weight: v.weight, fat: v.fat, water: v.water, tgtSteps: tgt.steps || 0, tgtSleep: tgt.sleep || 0, teen: !!teen, fatMeasured: fm };
            const key = JSON.stringify(body);
            if (key === this._scKey) return Promise.resolve(true);
            return KDSync.api('POST', '/v1/health/score', body).then(r => {
                if (!(r && r.status === 200 && r.json && r.json.ok && typeof r.json.score === 'number')) return false;
                this._scKey = key;
                try { localStorage.setItem('kdrive_sci_score', r.json.score.toFixed(1)); window.dispatchEvent(new Event('kd-score')); } catch (e) {}
                return true;
            }).catch(() => false);
        }
    };

    global.KDriveCore = KDriveCore;
    /* mục tiêu đang chờ máy chủ (mất mạng lúc khai hồ sơ): thử lại khi có mạng, khi quay lại màn hình, và vài giây sau khi mở */
    try {
        const kick = () => { try { KDriveCore.ensureCoreTargets(); KDriveCore.ensureBodyEstimate(); } catch (e) {} };
        window.addEventListener('online', kick);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
        setTimeout(kick, 4000); setTimeout(kick, 15000);
        const kickLv = () => { try { KDriveCore.refreshLvTab(); } catch (e) {} };
        window.addEventListener('online', kickLv); document.addEventListener('visibilitychange', () => { if (!document.hidden) kickLv(); });
        setTimeout(kickLv, 2500); setTimeout(kickLv, 9000); setInterval(kickLv, 60000);
    } catch (e) {}
})(window);

/* KHÓA 16+: máy đã khai năm sinh dưới 16 tuổi thì hiện màn khóa toàn app */
;(function(){try{var y=parseInt(localStorage.getItem('kdrive_core_year')||'0',10);if(!y||new Date().getFullYear()-y>=16)return;function show(){if(document.getElementById('kd-age-lock'))return;var d=document.createElement('div');d.id='kd-age-lock';d.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;background:#0b1020;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;font:600 18px/1.5 system-ui,sans-serif;white-space:nowrap';d.innerHTML='<div style="font-size:44px;margin-bottom:12px">&#128274;</div><div>K-DRIVE dành cho từ 16 tuổi.</div><div style="font-weight:400;font-size:15px;opacity:.8;margin-top:8px">Hẹn gặp bạn khi đủ tuổi nhé!</div>';document.body.appendChild(d)}if(document.body)show();else document.addEventListener('DOMContentLoaded',show)}catch(e){}})();
