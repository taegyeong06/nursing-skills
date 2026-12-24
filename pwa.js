/* Rnloom — PWA(홈 화면에 추가) 지원 스크립트
   - standalone(앱처럼 실행) 모드 감지 → <html class="is-standalone" data-standalone="1">
   - 서비스 워커(sw.js) 등록: 오프라인 캐시 + 새 배포 시 즉시 갱신
   - 안드로이드 Chrome·삼성 인터넷의 beforeinstallprompt를 잡아 두었다가 #/install 원클릭 설치 버튼에서 사용 */
(function () {
  'use strict';
  var deferredPrompt = null;
  var installedNow = false;

  function standaloneNow() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (navigator.standalone === true) return true;
    } catch (e) {}
    return false;
  }

  function applyStandaloneClass() {
    var on = standaloneNow();
    var de = document.documentElement;
    if (on) {
      de.classList.add('is-standalone');
      de.dataset.standalone = '1';
    } else {
      de.classList.remove('is-standalone');
      de.dataset.standalone = '0';
    }
    return on;
  }
  applyStandaloneClass();

  try {
    var mq = window.matchMedia ? window.matchMedia('(display-mode: standalone)') : null;
    if (mq) {
      if (mq.addEventListener) mq.addEventListener('change', applyStandaloneClass);
      else if (mq.addListener) mq.addListener(applyStandaloneClass);
    }
  } catch (e) {}

  function platform() {
    var ua = navigator.userAgent || '';
    var touchMac = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    if (/iPhone|iPad|iPod/i.test(ua) || touchMac) return 'ios';
    return 'galaxy';
  }

  function notify() {
    try { window.dispatchEvent(new CustomEvent('ns-pwa-change')); } catch (e) {}
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    notify();
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    installedNow = true;
    notify();
  });

  function promptInstall() {
    if (!deferredPrompt) return Promise.resolve({ outcome: 'unavailable' });
    var p = deferredPrompt;
    deferredPrompt = null;
    try {
      p.prompt();
      var choice = p.userChoice || Promise.resolve({ outcome: 'dismissed' });
      return Promise.resolve(choice).then(function (c) {
        if (c && c.outcome === 'accepted') installedNow = true;
        notify();
        return c || { outcome: 'unknown' };
      }).catch(function () { notify(); return { outcome: 'unknown' }; });
    } catch (e) {
      notify();
      return Promise.resolve({ outcome: 'error' });
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    var hn = location.hostname || '';
    var secure = location.protocol === 'https:' || hn === 'localhost' || hn === '127.0.0.1' || hn === '[::1]';
    if (!secure) return;
    var doReg = function () {
      try {
        navigator.serviceWorker.register('sw.js?v=2.28.0', { scope: './', updateViaCache: 'none' }).then(function (reg) {
          try { if (reg && reg.update) reg.update(); } catch (e) {}
        }).catch(function () {});
      } catch (e) {}
    };
    if (document.readyState === 'complete') doReg();
    else window.addEventListener('load', doReg);
  }
  registerServiceWorker();

  window.NS_PWA = {
    isStandalone: standaloneNow,
    canInstall: function () { return !!deferredPrompt; },
    isInstalled: function () { return installedNow || standaloneNow(); },
    platform: platform,
    promptInstall: promptInstall,
    refreshStandalone: applyStandaloneClass,
    swSupported: ('serviceWorker' in navigator)
  };
})();
