/* Rnloom v1.3.1 — 의학용어 대폭 확충 빌더 (terms-v131-data.js)
   terms-v131-1~N.js의 RAW(과목별 [용어, 뜻, 파트, 어원, 예문])를 NS_TERMS 카드로 변환해 기존 단어장 뒤에 붙입니다.
   기존 ID(d01~d80, v12_*)는 그대로 유지하고 신규 카드는 v131_<과목>_<번호> ID를 사용합니다. */
(function () {
  'use strict';
  var RAW = window.NS_TERMS_V131_RAW || {};
  var base = window.NS_TERMS || [];
  var have = {};
  base.forEach(function (x) { have[x.id] = 1; });
  var out = [];
  Object.keys(RAW).forEach(function (sub) {
    (RAW[sub] || []).forEach(function (row, i) {
      if (!row || !row[0] || !row[1]) return;
      var id = 'v131_' + sub + '_' + (i + 1);
      if (have[id]) return;
      out.push({
        id: id,
        t: String(row[0]),
        m: String(row[1]),
        c: String(row[2] || '기본'),
        s: sub,
        pr: '',
        et: row[3] ? String(row[3]) : '',
        ex: row[4] ? String(row[4]) : String(row[1])
      });
    });
  });
  window.NS_TERMS = base.concat(out);
  window.NS_TERMS_V131_ADDED = out.length;
})();
