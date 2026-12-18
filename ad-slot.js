/* NurseMate v1.0.0 — 광고 슬롯 마운트 코드 (미리 심어 두는 구조)
   - 기본값 enabled:false — 지금은 화면에 광고 영역이 전혀 보이지 않습니다.
   - 나중에 운영자가 enabled:true, clientId, slots 값을 채우면 해당 위치에 광고가 마운트됩니다. */
window.NS_AD_CONFIG = {
  enabled: false,
  provider: 'adsense',
  clientId: '',
  slots: { homeBottom: '', resultBottom: '' }
};

(function () {
  'use strict';
  function cfg() { return window.NS_AD_CONFIG || {}; }
  function isEnabled() {
    var c = cfg();
    return !!(c && c.enabled === true && c.provider === 'adsense' && String(c.clientId || '').trim());
  }
  function slotId(key) { return 'ns-ad-' + key; }
  /* 슬롯 컨테이너 HTML — enabled:false 이면 빈 문자열(광고 영역 자체가 없음) */
  function html(key) {
    if (!isEnabled()) return '';
    var c = cfg();
    var sid = c.slots && c.slots[key] ? c.slots[key] : '';
    if (!sid) return '';
    return '<div class="ad-slot" id="' + slotId(key) + '" data-ad-slot="' + key + '" aria-label="광고"></div>';
  }
  function mount(key) {
    if (!isEnabled()) return false;
    var el = document.getElementById(slotId(key));
    if (!el) return false;
    var c = cfg();
    var sid = c.slots && c.slots[key] ? c.slots[key] : '';
    if (!sid) return false;
    try {
      var ins = document.createElement('ins');
      ins.className = 'adsbygoogle';
      ins.style.display = 'block';
      ins.setAttribute('data-ad-client', c.clientId);
      ins.setAttribute('data-ad-slot', sid);
      ins.setAttribute('data-ad-format', 'auto');
      ins.setAttribute('data-full-width-responsive', 'true');
      el.innerHTML = '';
      el.appendChild(ins);
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      return true;
    } catch (e) { return false; }
  }
  function mountAll() {
    if (!isEnabled()) return;
    Object.keys(cfg().slots || {}).forEach(function (k) { mount(k); });
  }
  window.NS_AD_SLOT = { config: window.NS_AD_CONFIG, enabled: isEnabled, html: html, mount: mount, mountAll: mountAll };
})();
