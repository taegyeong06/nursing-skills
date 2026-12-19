/* Rnloom — 국시 문제은행 오답 선지별 감별 해설 부착 + 교과서 표준 보정 (qa-deep-data.js) */
(function () {
  'use strict';
  var L = window.NS_LPN, R = window.NS_RN;
  function attach(bank, deep) {
    if (!bank || !deep) return 0;
    var n = 0;
    Object.keys(deep).forEach(function (subj) {
      var arr = bank[subj];
      if (!Array.isArray(arr)) return;
      deep[subj].forEach(function (wx, i) {
        if (arr[i] && Array.isArray(wx) && wx.length === 5) { arr[i].wx = wx; n++; }
      });
    });
    return n;
  }
  var lpnN = attach(L && L.bank, window.NS_QA_DEEP_LPN);
  var rnN = attach(R && R.bank, window.NS_QA_DEEP_RN);

  /* 일부 문항의 데이터 오류를 표준 교과서 기준으로 보정 */
  if (L && L.bank) {
    var lb = L.bank.basic;
    if (lb && lb[6]) { lb[6].a = 0; lb[6].ex = '커프 하연은 팔꿈치 안쪽 접히는 선(팔오금) 위 2~3cm에 오게 하고, 팔은 심장 높이로 둡니다.'; }
    if (lb && lb[18]) { lb[18].a = 1; lb[18].ex = '풍선(벌룬)은 멸균증류수로 부풉니다. 생리식염수는 결정화로 풍선이 배출되지 않을 수 있습니다.'; }
    var lp = L.bank.practice;
    if (lp && lp[15]) { lp[15].o[2] = '7~10cm'; lp[15].ex = '성인 항문관 삽입 깊이는 약 7~10cm이며, 윤활제를 충분히 바르고 좌측 심스체위에서 삽입합니다.'; }
  }
  if (R && R.bank) {
    var rb = R.bank.basic;
    if (rb && rb[1]) { rb[1].o[0] = '팔꿈치 안쪽 주름에서 2~3 cm 위, 심장 높이'; rb[1].ex = '커프 하연은 팔꿈치 안쪽 주름(팔오금)에서 2~3cm 위에 오게 하고 팔은 심장 높이로 둡니다.'; }
    var rm = R.bank.maternal;
    if (rm && rm[4]) { rm[4].o[1] = '90~109회/분'; rm[4].ex = '태아심음 정상 범위는 교과서 기준 120~160회/분이며, 최신 지침은 110~160회/분입니다. 90~109회/분은 서맥입니다.'; }
  }
  window.NS_QA_DEEP_INFO = { lpn: lpnN, rn: rnN };
})();
