/* Rnloom — Service Worker (홈 화면에 추가 PWA 지원)
   - 정적 앱 셸(HTML·JS·CSS·manifest): 네트워크 우선 + 짧은 타임아웃 후 캐시 폴백
       → 온라인에서는 새 배포가 즉시 반영되고, 오프라인·느린 회선에서는 캐시로 열려요.
   - 이미지·음성(logo, webp, mp3): 캐시 우선(런타임 캐시)
   - API·인증(Supabase 등 외부 origin, /api/, /auth): 절대 캐시하지 않고 네트워크로만 통과
   - 새 버전 설치 시 skipWaiting() + clients.claim()으로 구버전 코드 고착 방지
   ※ 앱 파일을 수정해 배포할 때는 아래 SW_VERSION을 올려 주세요.
   ※ v2.0.1: 술기 2분 영상 21편(용량 약 190MB)은 용량이 커서 APP_SHELL 프리캐시에 넣지 않고
     <video preload="metadata"> 온디맨드 스트리밍으로 재생합니다(모바일 SW 설치 실패·용량 초과 방지). */
'use strict';

var SW_VERSION = 'rnloom-pwa-v2.46.0-2026-12-28-v2460-chesttube-interactive';
var STATIC_CACHE = 'rnloom-static-' + SW_VERSION;
var MEDIA_CACHE = 'rnloom-media-' + SW_VERSION;
var NETWORK_TIMEOUT = 3500;
var SCOPE = new URL('./', self.location.href);

/* 앱 셸: 오프라인에서도 첫 화면이 열릴 수 있도록 미리 받아 두는 정적 파일 */
var APP_SHELL = [
  './', './index.html', './manifest.webmanifest', './styles.css',
  './data-1.js', './data-2.js', './data-3.js', './data-4.js',
  './scripts-data.js', './terms-data.js', './terms-v120-1.js', './terms-v120-2.js', './terms-v120-3.js', './terms-v120-4.js', './terms-v120-data.js', './terms-v131-1.js', './terms-v131-2.js', './terms-v131-3.js', './terms-v131-4.js', './terms-v131-5.js', './terms-v131-6.js', './terms-v131-7.js', './terms-v131-8.js', './terms-v131-9.js', './terms-v131-data.js', './lab-data.js', './gfx-data.js',
  './extra-skills-data.js', './extra-skills-plus.js',
  './clinical-deep-1.js', './clinical-deep-2.js', './clinical-deep-3.js',
  './osce-data.js', './osce-extra-data.js', './osce-scenario-data.js', './osce-v120-pool-1.js', './osce-v120-pool-2.js', './osce-v120-pool-3.js', './osce-v120-data.js', './lpn-data.js', './rn-data.js',
  './charting-data.js', './charting.js',
  './qa-deep-lpn.js', './qa-deep-rn.js', './qa-deep-data.js', './schools-data.js',
  './illustrations.js', './gfx-deep-data.js', './gfx-v120-data.js', './sim-v230-data.js', './sim-v240-data.js', './sim-v250-data.js', './sim-v252-data.js', './sim-pixi.js', './sim-pixi.css', './ns-sfx.js', './iv-sim-proto.js', './iv-sim-proto.css', './im-sim-proto.js', './im-sim-proto.css', './sc-sim-proto.js', './sc-sim-proto.css', './id-sim-proto.js', './id-sim-proto.css', './po-sim-proto.js', './po-sim-proto.css', './vs-sim-proto.js', './vs-sim-proto.css', './bt-sim-proto.js', './bt-sim-proto.css', './ng-sim-proto.js', './ng-sim-proto.css', './stc-sim-proto.js', './stc-sim-proto.css', './fc-sim-proto.js', './fc-sim-proto.css', './en-sim-proto.js', './en-sim-proto.css', './preop-sim-proto.js', './preop-sim-proto.css', './postop-sim-proto.js', './postop-sim-proto.css', './adm-sim-proto.js', './adm-sim-proto.css', './ppe-sim-proto.js', './ppe-sim-proto.css', './ekg-sim-proto.js', './ekg-sim-proto.css', './o2-sim-proto.js', './o2-sim-proto.css', './ets-sim-proto.js', './ets-sim-proto.css', './trach-sim-proto.js', './trach-sim-proto.css', './cpr-sim-proto.js', './cpr-sim-proto.css', './ecg-sim-proto.js', './ecg-sim-proto.css', './bst-sim-proto.js', './bst-sim-proto.css', './wnd-sim-proto.js', './wnd-sim-proto.css', './lt-sim-proto.js', './lt-sim-proto.css', './cvc-sim-proto.js', './cvc-sim-proto.css', './ct-sim-proto.js', './ct-sim-proto.css', './fhr-sim-proto.js', './fhr-sim-proto.css', './nb-sim-proto.js', './nb-sim-proto.css', './tcpr-sim-proto.js', './tcpr-sim-proto.css', './piv-sim-proto.js', './piv-sim-proto.css', './audio-map.js', './profanity.js', './pill-db.js',
  './lab-ref-data.js', './iv-ysite-data.js', './sbar-templates-data.js', './nanda-data.js', './nanda.js',
  './ad-slot.js', './theme.js', './pwa.js', './brand-links.js', './site-footer.js', './jobs.js', './auth.js', './community.js', './nurse.js', './skill-quiz.js', './clinical-tips.js', './app.js',
  './assets/vendor/pixi.min.js',
  './assets/logo-64.png', './assets/logo-192.png', './assets/logo-512.png',
  './assets/logo-maskable-192.png', './assets/logo-maskable-512.png',
  './assets/favicon.png', './assets/favicon-32.png',
  './assets/hero.webp', './assets/study.webp', './assets/record.webp',
  './assets/patient.webp', './assets/nurse.webp',
  './assets/tutorial/home.webp', './assets/tutorial/checklist.webp', './assets/tutorial/osce.webp',
  './assets/tutorial/terms.webp', './assets/tutorial/hours.webp', './assets/tutorial/nurse.webp',
  './assets/tutorial/install.webp'
].map(function (p) { return new URL(p, SCOPE).href; });

/* ── 설치: 앱 셸 미리 캐시 + 즉시 대기 해제 ── */
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(function (cache) {
      return Promise.all(APP_SHELL.map(function (url) {
        /* cache: 'reload' — HTTP 캐시를 건너뛰고 새 배포 파일을 확실히 저장 */
        return fetch(new Request(url, { cache: 'reload' })).then(function (res) {
          if (res && res.ok) return cache.put(url, res);
        }).catch(function () { /* 개별 실패는 설치를 막지 않음 */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

/* ── 활성화: 이전 버전 캐시 정리 + 열린 탭 즉시 제어 ── */
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('rnloom-') === 0 && k !== STATIC_CACHE && k !== MEDIA_CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (event) {
  if (event && event.data === 'SKIP_WAITING' && self.skipWaiting) self.skipWaiting();
});

/* ── 요청 분류 ── */
function isNeverCache(url) {
  /* 외부 origin(Supabase·Brevo 등 API)은 respondWith 자체를 하지 않고 네트워크로 통과 */
  if (url.origin !== self.location.origin) return true;
  var p = url.pathname;
  if (p.indexOf('/api/') !== -1 || /\/api$/.test(p)) return true;
  if (/\/auth(\/|$)/.test(p)) return true;
  if (p.slice(-7) === '/sw.js') return true; /* 워커 스크립트 자체는 캐시 금지 */
  if (url.search) return true; /* 쿼리스트링 요청은 캐시하지 않음 */
  return false;
}

var MEDIA_EXT = { '.png': 1, '.jpg': 1, '.jpeg': 1, '.webp': 1, '.svg': 1, '.ico': 1, '.mp3': 1, '.woff2': 1 };
var CODE_EXT = { '.js': 1, '.css': 1, '.webmanifest': 1, '.json': 1, '.html': 1 };

function extOf(pathname) {
  var m = String(pathname).match(/\.[a-z0-9]+$/i);
  return m ? m[0].toLowerCase() : '';
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (isNeverCache(url)) return; /* Network-only */

  if (req.mode === 'navigate') { event.respondWith(networkFirst(req, true)); return; }
  var ext = extOf(url.pathname);
  if (MEDIA_EXT[ext]) { event.respondWith(cacheFirst(req)); return; }
  if (CODE_EXT[ext] || ext === '') { event.respondWith(networkFirst(req, false)); return; }
  /* 그 밖의 확장자는 그대로 네트워크로 */
});

function sleepReject(ms) {
  return new Promise(function (_, reject) { setTimeout(function () { reject(new Error('sw-timeout')); }, ms); });
}

function offlineFallback(isNav, cache) {
  return cache.match(new URL('./index.html', SCOPE).href).then(function (r) {
    if (r) return r;
    return cache.match(new URL('./', SCOPE).href).then(function (r2) {
      return r2 || new Response('오프라인 상태예요. 인터넷 연결을 확인해 주세요.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    });
  });
}

/* 네트워크 우선: 온라인 응답을 받으면 캐시를 갱신하고, 실패/타임아웃이면 캐시로 응답 */
function networkFirst(req, isNav) {
  var indexUrl = new URL('./index.html', SCOPE).href;
  var cacheKey = isNav ? indexUrl : req;
  return caches.open(STATIC_CACHE).then(function (cache) {
    return cache.match(cacheKey, { ignoreSearch: true }).then(function (cached) {
      var net;
      try {
        net = fetch(req).then(function (res) {
          if (res && res.ok && res.type === 'basic') {
            try { cache.put(cacheKey, res.clone()); } catch (e) {}
          }
          return res;
        });
      } catch (e) {
        net = Promise.reject(e);
      }
      if (!cached) {
        return net.catch(function () { return offlineFallback(isNav, cache); });
      }
      var timed = sleepReject(NETWORK_TIMEOUT).then(function () { return cached; }, function () { return cached; });
      return Promise.race([net.catch(function () { return cached; }), timed]).then(function (res) {
        return res || cached;
      });
    });
  });
}

/* 캐시 우선: 이미지·음성은 캐시에서 바로, 없으면 네트워크에서 받아 저장 */
function cacheFirst(req) {
  return caches.match(req, { ignoreSearch: true }).then(function (cached) {
    if (cached) return cached;
    return fetch(req).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        var copy = res.clone();
        caches.open(MEDIA_CACHE).then(function (cache) { try { cache.put(req, copy); } catch (e) {} });
      }
      return res;
    }).catch(function () {
      return new Response('', { status: 504, statusText: 'offline' });
    });
  });
}
