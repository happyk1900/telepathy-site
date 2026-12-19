/* ===== kd_billing.js: lớp thanh toán tách riêng (adapter) =====
   Toàn app chỉ gọi KDBilling, không chỗ nào khác biết đến Google Play. Hiện chạy chế độ MÔ PHỎNG ('sim', không thu tiền thật).
   Khi lên Google Play: thêm plugin Capacitor tên "KDBilling" (bọc Play Billing Library) và đổi MODE sang 'play'.
   Hợp đồng của plugin native (mỗi hàm trả Promise):
     purchase({productId, kind:'sub'|'coin', offerId?})   -> {ok, purchaseToken, orderId, autoRenewing}
     manage({productId})                                   -> mở màn hình quản lý gói của Google Play
     restore()                                             -> [{productId, purchaseToken, expiryMs, autoRenewing}]
   Quy tắc an toàn: Coin và gói CHỈ được cộng sau khi máy chủ xác minh biên lai (VERIFY_URL). Bản sim bỏ qua bước này.
   Mã sản phẩm cần tạo trong Play Console: kd_sub_t1..t4 (gói tháng, tự gia hạn, có offer "first_month_50" giảm 50% tháng đầu)
   và kd_coin_p20 / p50 / p100 / p200 / p500 / p1000 (sản phẩm dùng một lần, tiêu thụ sau khi cộng Coin). */
(function () {
  'use strict';
  if (window.KDBilling) return;
  var MODE = 'sim';                                       /* 'sim' | 'play' */
  var VERIFY_URL = '';                                    /* ví dụ https://api.k-drive.example/verify-purchase */
  var PRODUCT = { sub_t1: 'kd_sub_t1', sub_t2: 'kd_sub_t2', sub_t3: 'kd_sub_t3', sub_t4: 'kd_sub_t4',
                  p20: 'kd_coin_p20', p50: 'kd_coin_p50', p100: 'kd_coin_p100', p200: 'kd_coin_p200', p500: 'kd_coin_p500', p1000: 'kd_coin_p1000' };
  var OFFER_FIRST = 'first_month_50';
  function native() { try { return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.KDBilling; } catch (e) { return null; } }
  function verify(r) {
    if (MODE !== 'play' || !VERIFY_URL) return Promise.resolve(true);
    return fetch(VERIFY_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r) })
      .then(function (x) { return x.ok ? x.json() : { ok: false }; }).then(function (j) { return !!(j && j.ok); }).catch(function () { return false; });
  }
  /* item: { id:'sub_t2' | 'p50', vnd, first } -> Promise<{ok, mock?, autoRenewing?}> */
  function purchase(item) {
    if (window.KD_PAYMENTS_OPEN !== true) return Promise.resolve({ ok: false, why: 'closed' });   /* thanh toán đang đóng: mặc định đóng nếu cờ chưa được đặt */
    var kind = /^sub_/.test(item.id) ? 'sub' : 'coin', pid = PRODUCT[item.id];
    if (MODE === 'play' && native() && pid) {
      return native().purchase({ productId: pid, kind: kind, offerId: (kind === 'sub' && item.first) ? OFFER_FIRST : undefined })
        .then(function (r) { if (!r || !r.ok) return { ok: false }; return verify({ productId: pid, token: r.purchaseToken, orderId: r.orderId })
          .then(function (ok) { return ok ? { ok: true, autoRenewing: r.autoRenewing !== false, orderId: r.orderId } : { ok: false, why: 'verify' }; }); })
        .catch(function () { return { ok: false }; });
    }
    return new Promise(function (res) { setTimeout(function () { res({ ok: true, mock: true, autoRenewing: kind === 'sub' }); }, 450); });
  }
  /* mở nơi quản lý / huỷ gói. Bản sim: trả false để giao diện tự giải thích */
  function manage(item) {
    if (MODE === 'play' && native()) { try { native().manage({ productId: PRODUCT[item && item.id] || '' }); return true; } catch (e) {} }
    try { window.open('https://play.google.com/store/account/subscriptions', '_blank'); } catch (e) {}
    return MODE === 'play';
  }
  function restore() { if (MODE === 'play' && native()) return native().restore().catch(function () { return []; }); return Promise.resolve([]); }
  window.KDBilling = { mode: function () { return MODE; }, products: PRODUCT, purchase: purchase, manage: manage, restore: restore, verify: verify };
})();
