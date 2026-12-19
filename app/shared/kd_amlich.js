/* KDAmLich: đổi ngày dương sang âm lịch Việt Nam (múi giờ +7), có can chi và ngày lễ âm lịch.
   Dùng: KDAmLich.of(new Date()) -> { d, m, y, leap, canChiDay, canChiMonth, canChiYear, tag, short, line }
   Thuật toán thiên văn của Hồ Ngọc Đức, chạy tại máy, không cần mạng. */
(function () {
  'use strict'; if (window.KDAmLich) return;
  var PI = Math.PI, TZ = 7, F = Math.floor;
  var CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  function jd(dd, mm, yy) { var a = F((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3; return dd + F((153 * m + 2) / 5) + 365 * y + F(y / 4) - F(y / 100) + F(y / 400) - 32045; }
  function newMoon(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    var J = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3, Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3, Fv = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M) - 0.4068 * Math.sin(Mp * dr) - 0.0161 * Math.sin(dr * 2 * Mp) - 0.0004 * Math.sin(dr * 3 * Mp) + 0.0104 * Math.sin(dr * 2 * Fv) - 0.0051 * Math.sin(dr * (M + Mp)) - 0.0074 * Math.sin(dr * (M - Mp)) + 0.0004 * Math.sin(dr * (2 * Fv + M)) - 0.0004 * Math.sin(dr * (2 * Fv - M)) - 0.0006 * Math.sin(dr * (2 * Fv + Mp)) + 0.001 * Math.sin(dr * (2 * Fv - Mp)) + 0.0005 * Math.sin(dr * (2 * Mp + M));
    var dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return F(J + C - dt + 0.5 + TZ / 24);
  }
  function sunLong(n) {
    var T = (n - 2451545.5 - TZ / 24) / 36525, T2 = T * T, dr = PI / 180, M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2, L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M), L = (L0 + DL) * dr;
    L -= PI * 2 * F(L / (PI * 2)); return F(L / PI * 6);
  }
  function month11(yy) { var off = jd(31, 12, yy) - 2415021, k = F(off / 29.530588853), nm = newMoon(k); if (sunLong(nm) >= 9) nm = newMoon(k - 1); return nm; }
  function leapOff(a11) { var k = F((a11 - 2415021.076998695) / 29.530588853 + 0.5), last = 0, i = 1, arc = sunLong(newMoon(k + i)); do { last = arc; i++; arc = sunLong(newMoon(k + i)); } while (arc !== last && i < 14); return i - 1; }
  function conv(dd, mm, yy) {
    var dn = jd(dd, mm, yy), k = F((dn - 2415021.076998695) / 29.530588853), ms = newMoon(k + 1); if (ms > dn) ms = newMoon(k);
    var a11 = month11(yy), b11 = a11, ly; if (a11 >= ms) { ly = yy; a11 = month11(yy - 1); } else { ly = yy + 1; b11 = month11(yy + 1); }
    var ld = dn - ms + 1, diff = F((ms - a11) / 29), leap = 0, lm = diff + 11;
    if (b11 - a11 > 365) { var lo = leapOff(a11); if (diff >= lo) { lm = diff + 10; if (diff === lo) leap = 1; } }
    if (lm > 12) lm -= 12; if (lm >= 11 && diff < 4) ly -= 1;
    return { d: ld, m: lm, y: ly, leap: leap, jd: dn };
  }
  var FEAST = { '1/1': 'Tết Nguyên Đán', '15/1': 'Rằm tháng Giêng', '10/3': 'Giỗ Tổ Hùng Vương', '15/4': 'Phật Đản', '5/5': 'Tết Đoan Ngọ', '15/7': 'Vu Lan', '15/8': 'Tết Trung Thu', '23/12': 'Ông Táo chầu trời' };
  function of(date) {
    date = date || new Date();
    var c = conv(date.getDate(), date.getMonth() + 1, date.getFullYear()), key = c.d + '/' + c.m;
    var tag = c.leap ? '' : (FEAST[key] || (c.d === 1 ? 'Mùng một' : c.d === 15 ? 'Ngày rằm' : ''));
    var cy = CAN[(c.y + 6) % 10] + ' ' + CHI[(c.y + 8) % 12], cm = CAN[(c.y * 12 + c.m + 3) % 10] + ' ' + CHI[(c.m + 1) % 12], cd = CAN[(c.jd + 9) % 10] + ' ' + CHI[(c.jd + 1) % 12];
    var ds = (c.d < 10 ? 'mùng ' : '') + c.d;
    return { d: c.d, m: c.m, y: c.y, leap: c.leap, canChiDay: cd, canChiMonth: cm, canChiYear: cy, tag: tag,
      short: 'Âm lịch ' + c.d + '/' + c.m + (c.leap ? ' nhuận' : ''),
      line: 'Ngày ' + ds + ' tháng ' + c.m + (c.leap ? ' nhuận' : '') + ' năm ' + cy };
  }
  window.KDAmLich = { of: of };
})();
