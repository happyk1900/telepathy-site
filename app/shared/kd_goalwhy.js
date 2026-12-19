/* Lý do khoa học cho từng mục tiêu cơ thể (dùng chung: màn Mục tiêu trong Trạm và màn Chỉ số cơ thể mục tiêu lúc cài đặt) */
(function () {
function data(k) {
    const pr = KDriveCore.getProfile() || {}, t = KDriveCore.getTargets(), age = Math.max(13, new Date().getFullYear() - (pr.birthYear || 1990)), nu = pr.sex === 'female';
    const f1 = x => String(Math.round(x * 10) / 10).replace('.', ','), mx = Math.round(208 - 0.7 * age);
    const D = {
        hr: { t: 'Vì sao nhịp tim tập luyện của bạn là ' + Math.round(t.hr) + ' nhịp/phút?', p: [
            'Tối đa khoảng <b>' + mx + '</b> nhịp/phút (208 trừ 0,7 nhân ' + age + '). Mục tiêu bằng 75%: <b>' + Math.round(t.hr) + '</b>, nâng lên một lần mỗi ngày.'],
            n: 'Có bệnh tim thì hỏi bác sĩ.' },
        fat: { t: 'Vì sao mỡ cơ thể mục tiêu là ' + f1(t.fat) + '%?', p: [
            'Mốc cho ' + (nu ? 'nữ' : 'nam') + ' khoảng ' + age + ' tuổi: <b>' + f1(t.fat) + '%</b>. Nhìn xu hướng nhiều ngày.'],
            n: 'Mốc tham khảo.' },
        weight: { t: 'Vì sao cân nặng mục tiêu là ' + f1(t.weight) + ' kg?', p: [
            'BMI 21 với cao ' + (pr.height || '?') + ' cm: <b>' + f1(t.weight) + ' kg</b>. Là hướng tới, không cần đạt ngay.'],
            n: 'Mốc tham khảo.' },
        water: { t: 'Vì sao nước trong cơ thể mục tiêu là ' + Math.round(t.water) + '%?', p: [
            'Mốc cho ' + (nu ? 'nữ' : 'nam') + ': <b>' + Math.round(t.water) + '%</b>. Nhìn xu hướng nhiều ngày.'],
            n: 'Mốc tham khảo.' },
        sleep: { t: (KDriveCore.isTeen() ? 'Vì sao giấc ngủ mục tiêu là 8 giờ?' : 'Vì sao giấc ngủ mục tiêu từ 6 giờ trở lên?'), p: [
            (KDriveCore.isTeen() ? 'Tuổi 13 đến 17 cần <b>8 đến 10 giờ</b> mỗi đêm.' : 'Người lớn cần <b>7 đến 9 giờ</b> mỗi đêm. App lấy <b>6 giờ</b> làm mốc tối thiểu.'),
            'Số giấc ngủ từ đồng hồ có thể sai khi mặt cảm biến bị bẩn hoặc đeo lỏng. Bạn nhớ lau nhẹ mặt sau đồng hồ bằng khăn mềm khô và đeo vừa khít khi ngủ nhé.'],
            n: 'Mốc tham khảo.' },
        steps: { t: 'Vì sao bước chân mục tiêu là ' + String(t.steps).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' bước?', p: [
            'Đi khoảng <b>6.000 đến 8.000 bước</b> mỗi ngày là có lợi rõ. Chia nhỏ trong ngày vẫn tính.'],
            n: 'Mốc tham khảo.' }
    };
    return D[k];
}

  window.KDGoalWhy = { data: data };
})();
