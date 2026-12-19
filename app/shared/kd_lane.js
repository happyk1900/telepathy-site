/* Làn việc thêm: khi sessionStorage.kd_lane === 'part' (do trạm đặt lúc bấm vào ca việc thêm), mọi đọc/ghi các khoá của ba bài test và nơi làm việc
   được chuyển sang khoá riêng có tiền tố "p2_". Việc chính không bao giờ bị đụng vào, không cần tráo rồi trả lại.
   Trạm xoá cờ này mỗi lần mở; tắt app thì sessionStorage mất theo, nên không thể kẹt ở làn phụ. Chỉ nạp ở ba trang test và trang báo cáo. */
(function () {
  var on = false; try { on = sessionStorage.getItem('kd_lane') === 'part'; } catch (e) {}
  if (!on || window.KD_LANE) return;
  window.KD_LANE = 'part';
  var SET = {}; ('thuy_luan_score,thuy_luan_score_date,hoa_luan_score,hoa_luan_score_date,phong_luan_score,phong_luan_score_date,mod1_thuy_luan_score,mod1_hoa_luan_score,mod1_phong_luan_score,mod1_thuy_luan_longterm,mod1_thuy_luan_shortterm,mod1_thuy_luan_maxlen,mod1_thuy_luan_ms,mod1_hoa_luan_acc,mod1_hoa_luan_avg_ms,mod1_hoa_luan_burst_cps,mod1_hoa_luan_hits,mod1_phong_luan_attention,mod1_phong_luan_focus,mod1_phong_luan_spatial,mod1_phong_luan_tracking_ratio,mod1_thuy_luan_retry_count,mod1_hoa_luan_retry_count,mod1_phong_luan_retry_count,k_drive_session_finalized_for,k_drive_global_session_start,kdrive_workplace').split(',').forEach(function (k) { SET[k] = 1; });
  var P = Storage.prototype, g = P.getItem, s = P.setItem, r = P.removeItem;
  function m(o, k) { return (o === window.localStorage && SET[k]) ? 'p2_' + k : k; }
  P.getItem = function (k) { return g.call(this, m(this, k)); };
  P.setItem = function (k, v) { return s.call(this, m(this, k), v); };
  P.removeItem = function (k) { return r.call(this, m(this, k)); };
})();
