/* NurseMate v1.0.0 — 금칙어 시스템 (profanity.js)
   - 이름·닉네임·기타 학교명·이수시간 메모 입력 시 1차 실시간 차단
   - 공백과 특수문자(. _ - *)를 제거해 정규화한 뒤 5종(욕설/음란/혐오/스팸 URL·연락처/운영진 사칭) 금칙어를 검사합니다.
   - window.NS_PROFANITY.check(text) → { ok, blocked, category, label, word, message } */
(function () {
  'use strict';

  var CATS = [
    {
      id: 'spam', label: '스팸 · URL · 연락처',
      words: ['http', 'https', 'www', '카톡', '카카오톡', '텔레그램', '텔레', '오픈채팅', '오픈톡', '아르바이트', '알바', '대출', '토토', '카지노', '바카라', '먹튀', '도박', '성인사이트', '무료체험', '리딩방', '주식리딩', '부업', '재택근무', '수익금', '고수익', '바로가기', '링크', '문의주세요', '연락주세요', '가입코드', '추천코드']
    },
    {
      id: 'sexual', label: '음란 · 성적 표현',
      words: ['야동', '포르노', '섹스', '자위', '오르가즘', '성인방송', '조건만남', '원조교제', '몸캠', '애널', '펠라', '사까시', '딸딸이', '야사', '성인용품', '야한거', '야짤']
    },
    {
      id: 'hate', label: '혐오 · 차별 표현',
      words: ['한남충', '한남', '김치녀', '김치남', '틀딱', '급식충', '맘충', '홍어', '메갈', '워마드', '남혐', '여혐', '장애인새끼', '정신병자', '불구자', '짱깨', '조센징', '흑형', '전라디언', '경상디언']
    },
    {
      id: 'abuse', label: '욕설 · 비속어',
      words: ['시발', '씨발', '씨팔', '시팔', 'ㅅㅂ', 'ㅆㅂ', '병신', 'ㅂㅅ', '좆', '존나', '졸라', '개새끼', '개씹', '씹새', '씹년', '염병', '지랄', '니미', '미친놈', '미친년', '새끼야', '꺼져', '뒤져', '디질', 'ㅈㄴ', 'ㅈ같', '창녀', '걸레', '고아새끼', '애미', '애비없', '느금', '닝겐', '개같', '개년', '개놈', '썅', '뻑큐']
    },
    {
      id: 'impersonate', label: '운영진 · 공식 사칭',
      words: ['운영자', '운영진', '관리자', '고객센터', '공식계정', '공식운영', '담당자', '이벤트당첨', '당첨안내', '국시원', '평가원', '간호협회', '피클운영', '멘토선생', '병원장', '원장님', '교수님', '선생님', '공지사항', '긴급공지']
    }
  ];

  function normalize(text) {
    return String(text == null ? '' : text).toLowerCase().replace(/[\s._\-*·~^]+/g, '');
  }
  function rawCompact(text) {
    return String(text == null ? '' : text).toLowerCase().replace(/\s+/g, '');
  }
  var PHONE_RE = /(01[016789])[-.\s]?\d{3,4}[-.\s]?\d{4}/;
  var URL_RE = /(https?:\/\/|www\.|\.(com|net|org|kr|io|me|ly|gg|xyz|shop|site|top)\b|@[a-z0-9-]+\.[a-z]{2,})/i;

  function check(text) {
    var raw = String(text == null ? '' : text);
    if (!raw.trim()) return { ok: true, blocked: false };
    var norm = normalize(raw);
    var compact = rawCompact(raw);
    /* URL·전화번호 패턴 (원문 기준) */
    if (URL_RE.test(raw) || PHONE_RE.test(raw)) {
      return { ok: false, blocked: true, category: 'spam', label: '스팸 · URL · 연락처', word: 'URL/연락처', message: '링크·전화번호 같은 연락처 정보는 입력할 수 없어요.' };
    }
    for (var c = 0; c < CATS.length; c++) {
      var cat = CATS[c];
      for (var i = 0; i < cat.words.length; i++) {
        var w = normalize(cat.words[i]);
        if (!w) continue;
        if (norm.indexOf(w) !== -1 || compact.indexOf(w) !== -1) {
          return {
            ok: false, blocked: true, category: cat.id, label: cat.label, word: cat.words[i],
            message: '사용할 수 없는 표현이 포함되어 있어요. (' + cat.label + ') 다른 표현으로 입력해 주세요.'
          };
        }
      }
    }
    return { ok: true, blocked: false };
  }

  window.NS_PROFANITY = {
    version: '1.0.0',
    categories: CATS.map(function (c) { return { id: c.id, label: c.label }; }),
    normalize: normalize,
    check: check,
    ok: function (t) { return check(t).ok; },
    message: function (t) { var r = check(t); return r.ok ? '' : r.message; }
  };
})();
