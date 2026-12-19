/* NurseMate — 화면 테마 (라이트 · 다크 · 시스템 자동)
   - localStorage 'ns.theme' 에 'light' | 'dark' | 'system' 저장 (기본 system)
   - 시스템 자동은 prefers-color-scheme 을 따르고, OS 설정이 바뀌면 즉시 반영합니다.
   - <html data-theme="light|dark" data-theme-pref="light|dark|system"> 로 모든 CSS 토큰이 전환됩니다. */
(function () {
  'use strict';
  var KEY = 'ns.theme';
  var OPTIONS = [
    ['light', '라이트', '☀️'],
    ['dark', '다크', '🌙'],
    ['system', '시스템 자동', '🖥']
  ];
  function norm(v) {
    if (v) {
      try { var j = JSON.parse(v); if (typeof j === 'string') v = j; } catch (e) {}
    }
    return (v === 'light' || v === 'dark' || v === 'system') ? v : 'system';
  }
  function readPref() {
    try { return norm(localStorage.getItem(KEY)); } catch (e) { return 'system'; }
  }
  function mq() {
    try { return window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null; } catch (e) { return null; }
  }
  function resolve(pref) {
    if (pref === 'light' || pref === 'dark') return pref;
    return (mq() && mq().matches) ? 'dark' : 'light';
  }
  function apply(pref, persist) {
    pref = norm(pref);
    if (persist) { try { localStorage.setItem(KEY, pref); } catch (e) {} }
    var resolved = resolve(pref);
    var de = document.documentElement;
    de.setAttribute('data-theme', resolved);
    de.setAttribute('data-theme-pref', pref);
    try { de.style.colorScheme = resolved; } catch (e) {}
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', resolved === 'dark' ? '#101214' : '#FFFFFF');
    var btns = document.querySelectorAll('[data-act="theme-set"]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-theme') === pref;
      btns[i].classList.toggle('on', on);
      btns[i].setAttribute('aria-checked', on ? 'true' : 'false');
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    return { pref: pref, theme: resolved };
  }
  function set(pref) { return apply(pref, true); }
  function segHTML(variant) {
    var pref = readPref();
    var cls = 'theme-seg' + (variant ? ' ' + variant : '');
    return '<div class="' + cls + '" role="radiogroup" aria-label="화면 테마">' +
      OPTIONS.map(function (o) {
        var on = pref === o[0];
        return '<button type="button" class="theme-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" aria-pressed="' + on + '" data-act="theme-set" data-theme="' + o[0] + '" aria-label="' + o[1] + '"><span class="theme-ic" aria-hidden="true">' + o[2] + '</span><span class="theme-tx">' + o[1] + '</span></button>';
      }).join('') + '</div>';
  }
  function info() {
    return { pref: readPref(), theme: document.documentElement.getAttribute('data-theme') || resolve(readPref()) };
  }
  var m = mq();
  if (m) {
    var onSys = function () { if (readPref() === 'system') apply('system', false); };
    if (m.addEventListener) m.addEventListener('change', onSys); else if (m.addListener) m.addListener(onSys);
  }
  window.NS_THEME = { KEY: KEY, get: readPref, set: set, apply: apply, resolve: resolve, segHTML: segHTML, info: info };
  apply(readPref(), false);
})();
