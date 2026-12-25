/* Rnloom v2.31.0 — 모든 일반 페이지 최하단 공통 푸터
   - 개인정보 처리방침(#/privacy) · 관련 웹사이트 · 비즈니스·제휴 문의(#/contact)
   - 공식 SNS 채널 로고 버튼(인스타그램 · 유튜브 · Threads · 네이버 블로그) — brand-links.js URL 슬롯
   - v1.1.2 — 홈 히어로 🎲 실전 모의시험·✍️ 차팅 연습 버튼 정리 · OSCE 준비물/선택지 클릭 시 스크롤 유지(아이폰 스크롤 튐 수정)
   로그인/회원가입(gate) 화면에서도 auth.js가 이 모듈을 불러 씁니다. */
(function () {
  'use strict';
  var VERSION = '2.31.0';

  var SNS = [
    { key: 'instagram', label: '인스타그램', svg: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4" fill="none" stroke="currentColor" stroke-width="2"></rect><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"></circle><circle cx="17.4" cy="6.6" r="1.35" fill="currentColor"></circle></svg>' },
    { key: 'youtube', label: '유튜브', svg: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="1.8" y="4.8" width="20.4" height="14.4" rx="4.4" fill="#FF0000"></rect><path d="M10 8.6l6 3.4-6 3.4z" fill="#FFFFFF"></path></svg>' },
    { key: 'threads', label: 'Threads', svg: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="2" y="2" width="20" height="20" rx="5" fill="currentColor" opacity=".08"></rect><path transform="translate(3.1 3.1) scale(0.7417)" d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" fill="currentColor"></path></svg>' },
    { key: 'naverBlog', label: '네이버 블로그', svg: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="2" y="2" width="20" height="20" rx="5" fill="#03C75A"></rect><text x="12" y="15.6" text-anchor="middle" font-family="Pretendard, Arial, sans-serif" font-size="6.6" font-weight="800" fill="#FFFFFF">blog</text></svg>' }
  ];

  var SITES = [
    ['한국간호교육평가원 (KABONE)', 'https://www.kabone.or.kr'],
    ['한국보건의료인국가시험원 (국시원)', 'https://www.kuksiwon.or.kr'],
    ['식품의약품안전처 의약품안전나라', 'https://nedrug.mfds.go.kr'],
    ['약학정보원', 'https://www.health.kr']
  ];

  function links() { return window.NS_BRAND_LINKS || {}; }

  function snsHTML() {
    var map = links();
    return SNS.map(function (s) {
      var url = String(map[s.key] || '').trim();
      if (url) {
        return '<a class="sf-sns-btn sf-sns-' + s.key + '" href="' + url.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener noreferrer" data-sns="' + s.key + '" aria-label="' + s.label + ' 공식 채널로 이동" title="' + s.label + ' 공식 채널">' + s.svg + '<span class="sf-sns-nm">' + s.label + '</span></a>';
      }
      return '<button type="button" class="sf-sns-btn sf-sns-' + s.key + ' is-soon" data-act="sns-soon" data-ch="' + s.label + '" data-sns="' + s.key + '" aria-label="' + s.label + ' 공식 채널 오픈 준비 중" title="' + s.label + ' · 공식 채널 오픈 준비 중">' + s.svg + '<span class="sf-sns-nm">' + s.label + '</span></button>';
    }).join('');
  }

  function sitesHTML() {
    return SITES.map(function (x) {
      return '<a class="sf-site-link" href="' + x[1] + '" target="_blank" rel="noopener noreferrer">' + x[0] + ' <span aria-hidden="true">↗</span></a>';
    }).join('');
  }

  function html() {
    return '<footer class="site-footer" id="site-footer" data-version="' + VERSION + '" aria-label="사이트 하단 공통 정보">' +
      '<div class="sf-inner">' +
        '<nav class="sf-links" aria-label="사이트 안내">' +
          '<a class="sf-link" href="#/privacy" id="sf-privacy">개인정보 처리방침</a>' +
          '<span class="sf-dot" aria-hidden="true">·</span>' +
          '<details class="sf-sites" id="sf-sites">' +
            '<summary class="sf-link sf-sites-sum">관련 웹사이트</summary>' +
            '<div class="sf-sites-panel" role="group" aria-label="관련 웹사이트 목록">' + sitesHTML() + '</div>' +
          '</details>' +
          '<span class="sf-dot" aria-hidden="true">·</span>' +
          '<a class="sf-link" href="#/contact" id="sf-contact">비즈니스·제휴 문의</a>' +
        '</nav>' +
        '<div class="sf-sns" role="group" aria-label="Rnloom 공식 SNS 채널">' + snsHTML() + '</div>' +
        '<p class="sf-ver" id="sf-version"><b>Rnloom</b> <span class="sf-ver-num">v' + VERSION + '</span><span class="sf-ver-sub"> · Nursing Skills &amp; OSCE Studio · 랜덤 시나리오·차팅 스튜디오</span></p>' +
      '</div>' +
    '</footer>';
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('sf-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sf-toast';
      el.className = 'sf-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg || '공식 채널 오픈 준비 중이에요';
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  window.NS_FOOTER = { html: html, showToast: showToast, version: VERSION, SNS: SNS };
})();
