/* Rnloom v1.0.0 — 모든 일반 페이지 최하단 공통 푸터
   - 개인정보 처리방침(#/privacy) · 관련 웹사이트 · 비즈니스·제휴 문의(#/contact)
   - 공식 SNS 채널 로고 버튼(인스타그램 · 유튜브 · X · 네이버 블로그) — brand-links.js URL 슬롯
   - 정식 첫 출시 버전 v1.0.0
   로그인/회원가입(gate) 화면에서도 auth.js가 이 모듈을 불러 씁니다. */
(function () {
  'use strict';
  var VERSION = '1.0.0';

  var SNS = [
    { key: 'instagram', label: '인스타그램', svg: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4" fill="none" stroke="currentColor" stroke-width="2"></rect><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"></circle><circle cx="17.4" cy="6.6" r="1.35" fill="currentColor"></circle></svg>' },
    { key: 'youtube', label: '유튜브', svg: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="1.8" y="4.8" width="20.4" height="14.4" rx="4.4" fill="#FF0000"></rect><path d="M10 8.6l6 3.4-6 3.4z" fill="#FFFFFF"></path></svg>' },
    { key: 'x', label: 'X', svg: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="2" y="2" width="20" height="20" rx="5" fill="currentColor" opacity=".08"></rect><path d="M5.2 5h4.1l3.2 4.4L16.4 5h2.4l-5.2 6.1L19 19h-4.1l-3.4-4.7L7.4 19H5l5.5-6.4z" fill="currentColor"></path></svg>' },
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
        '<p class="sf-ver" id="sf-version"><b>Rnloom</b> <span class="sf-ver-num">v' + VERSION + '</span><span class="sf-ver-sub"> · Nursing Skills &amp; OSCE Studio · 공식 첫 출시</span></p>' +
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
