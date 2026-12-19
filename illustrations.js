/* Rnloom — v1.0.0 일러스트레이션 라이브러리 (의존성 없음)
   NS_ART.skillBadge(id)   술기 20종 컬러 의료 아이콘 (48×48)
   NS_ART.itemIcon(name)   물품 보관함 아이콘 (키워드 → 32×32 라인 아이콘)
   NS_ART.itemIconKey(name) 아이콘 키 이름
   NS_ART.scene(name)      실습 무대 SVG 장면 (viewBox 360×220, hotspot 좌표와 호환)
   NS_ART.rxFieldIcon(i)   투약카드 6항목 아이콘
   NS_ART.tabIcon(name)    하단 탭바 아이콘 (24×24)
   NS_ART.patientAvatar() / nurseAvatar()  말풍선 아바타 */
(function () {
  'use strict';

  var C = {
    teal: '#0E9384', deep: '#123B3A', coral: '#E5556E', orange: '#F4A340', blue: '#4A90D9',
    sky: '#7EC8E3', mint: '#D6F2EA', cream: '#FDEBD3', red: '#E96A6A', purple: '#8B7BD8',
    green: '#5BB98C', yellow: '#F7D96B', skin: '#F6C9B0', skinLine: '#E0A184', white: '#FFFFFF'
  };

  /* ───────── 1. 술기 20종 컬러 아이콘 ───────── */
  var BADGE = {
    1: '<g fill="none" stroke="' + C.teal + '" stroke-width="3.2" stroke-linecap="round">' +
       '<path d="M13 9v9a8 8 0 0016 0V9"/><path d="M21 26v3a8 8 0 008 8"/></g>' +
       '<circle cx="13" cy="8" r="3" fill="' + C.deep + '"/><circle cx="29" cy="8" r="3" fill="' + C.deep + '"/>' +
       '<circle cx="34" cy="37" r="6.5" fill="' + C.coral + '"/><circle cx="34" cy="37" r="2.4" fill="#fff"/>' +
       '<circle cx="21" cy="22" r="2.2" fill="' + C.teal + '"/>',
    2: '<g transform="rotate(-28 24 24)"><rect x="7" y="17" width="17" height="12" rx="6" fill="' + C.coral + '"/>' +
       '<rect x="23" y="17" width="17" height="12" rx="6" fill="' + C.orange + '"/>' +
       '<rect x="22.4" y="18" width="2.4" height="10" fill="#fff" opacity=".65"/></g>' +
       '<path d="M30 36h11l-1.6 6.5a2 2 0 01-2 1.5h-3.8a2 2 0 01-2-1.5z" fill="' + C.sky + '" opacity=".85"/>',
    3: '<path d="M7 39q6-11 16-6" fill="none" stroke="' + C.orange + '" stroke-width="5" stroke-linecap="round"/>' +
       '<g transform="rotate(-42 24 22)"><rect x="12" y="17" width="18" height="10" rx="2.4" fill="#fff" stroke="' + C.blue + '" stroke-width="2.2"/>' +
       '<rect x="15" y="19.4" width="8" height="5.2" rx="1" fill="' + C.sky + '"/>' +
       '<line x1="30" y1="22" x2="41" y2="22" stroke="#6B7F94" stroke-width="2.6" stroke-linecap="round"/>' +
       '<line x1="12" y1="22" x2="5" y2="22" stroke="#8FA3B8" stroke-width="2.6" stroke-linecap="round"/>' +
       '<line x1="5" y1="16.5" x2="5" y2="27.5" stroke="#8FA3B8" stroke-width="2.6" stroke-linecap="round"/></g>',
    4: '<rect x="9" y="11" width="21" height="30" rx="5" fill="#fff" stroke="' + C.teal + '" stroke-width="2.4"/>' +
       '<rect x="13" y="16" width="13" height="9" rx="2" fill="' + C.mint + '"/>' +
       '<path d="M15 20.5h3l1.5-2.5 1.5 4 1-1.5h1.5" fill="none" stroke="' + C.teal + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
       '<rect x="25" y="5" width="6" height="13" rx="1.4" fill="' + C.orange + '"/>' +
       '<rect x="13" y="31" width="12" height="4" rx="2" fill="' + C.mint + '"/>' +
       '<path d="M39 25c3.2 5 5 7.2 5 9.4a5 5 0 01-10 0c0-2.2 1.8-4.4 5-9.4z" fill="' + C.coral + '"/>',
    5: '<path d="M6 35q18-16 36 0z" fill="' + C.skin + '"/>' +
       '<path d="M6 35q18-9 36 0" fill="none" stroke="' + C.skinLine + '" stroke-width="2"/>' +
       '<ellipse cx="24" cy="27" rx="9" ry="4.6" fill="#FBE2D2" stroke="' + C.skinLine + '" stroke-width="1.6"/>' +
       '<g transform="rotate(18 34 14)"><rect x="31" y="3" width="6" height="12" rx="1.6" fill="#fff" stroke="' + C.blue + '" stroke-width="2"/>' +
       '<line x1="34" y1="15" x2="34" y2="25" stroke="#6B7F94" stroke-width="2.4" stroke-linecap="round"/>' +
       '<line x1="34" y1="2" x2="34" y2="1" stroke="#8FA3B8" stroke-width="2.4"/></g>' +
       '<circle cx="9" cy="12" r="2.4" fill="' + C.coral + '"/>',
    6: '<rect x="12" y="9" width="21" height="25" rx="6" fill="' + C.mint + '" stroke="' + C.teal + '" stroke-width="2.4"/>' +
       '<rect x="15" y="17" width="15" height="14" rx="3" fill="' + C.sky + '"/>' +
       '<rect x="18" y="4" width="9" height="6" rx="2" fill="' + C.teal + '"/>' +
       '<path d="M22.5 34v5" stroke="' + C.teal + '" stroke-width="2.6" stroke-linecap="round"/>' +
       '<path d="M39 26c3 4.4 4.6 6.4 4.6 8.4a4.6 4.6 0 01-9.2 0c0-2 1.6-4 4.6-8.4z" fill="' + C.blue + '"/>',
    7: '<rect x="12" y="9" width="21" height="25" rx="6" fill="#FBE4E8" stroke="' + C.coral + '" stroke-width="2.4"/>' +
       '<rect x="15" y="17" width="15" height="14" rx="3" fill="' + C.coral + '"/>' +
       '<rect x="18" y="4" width="9" height="6" rx="2" fill="' + C.coral + '"/>' +
       '<path d="M22.5 34v5" stroke="' + C.coral + '" stroke-width="2.6" stroke-linecap="round"/>' +
       '<path d="M39 26c3 4.4 4.6 6.4 4.6 8.4a4.6 4.6 0 01-9.2 0c0-2 1.6-4 4.6-8.4z" fill="' + C.red + '"/>',
    8: '<path d="M13 13q11-7 18 3 8 10-2 21-11 9-18-1-5-9 2-23z" fill="' + C.cream + '" stroke="' + C.orange + '" stroke-width="2.8" stroke-linejoin="round"/>' +
       '<path d="M15 6v9" stroke="' + C.teal + '" stroke-width="3" stroke-linecap="round"/>' +
       '<circle cx="20" cy="24" r="4" fill="' + C.orange + '" opacity=".55"/>' +
       '<path d="M27 22h6M27 28h4" stroke="' + C.orange + '" stroke-width="2" stroke-linecap="round"/>',
    9: '<path d="M6 11q14 0 18 12t17 14" fill="none" stroke="' + C.blue + '" stroke-width="4" stroke-linecap="round"/>' +
       '<circle cx="41" cy="37" r="4" fill="' + C.blue + '"/>' +
       '<path d="M33 8c3.4 5 5.2 7.2 5.2 9.4a5.2 5.2 0 01-10.4 0c0-2.2 1.8-4.4 5.2-9.4z" fill="' + C.sky + '"/>' +
       '<path d="M9 20h8" stroke="' + C.blue + '" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>',
    10: '<path d="M6 9q13 4 15 16 1.6 9 14 9" fill="none" stroke="' + C.teal + '" stroke-width="4" stroke-linecap="round"/>' +
       '<ellipse cx="18" cy="17" rx="6" ry="4" transform="rotate(24 18 17)" fill="' + C.sky + '" stroke="' + C.teal + '" stroke-width="1.6"/>' +
       '<rect x="32" y="26" width="12" height="17" rx="3" fill="' + C.mint + '" stroke="' + C.teal + '" stroke-width="2.2"/>' +
       '<rect x="35" y="32" width="6" height="8" rx="1.5" fill="' + C.orange + '"/>',
    11: '<rect x="9" y="7" width="23" height="21" rx="6" fill="' + C.cream + '" stroke="' + C.orange + '" stroke-width="2.4"/>' +
       '<rect x="12" y="13" width="17" height="12" rx="3" fill="' + C.orange + '" opacity=".55"/>' +
       '<path d="M20 28v7q0 6 13 6h7" fill="none" stroke="' + C.teal + '" stroke-width="3.2" stroke-linecap="round"/>' +
       '<circle cx="42" cy="41" r="3" fill="' + C.teal + '"/>',
    12: '<path d="M24 9v15" stroke="' + C.deep + '" stroke-width="3" stroke-linecap="round"/>' +
       '<path d="M21 23q-13 2-13 15 0 6 6.5 6 6.5 0 6.5-10z" fill="#FFD3CE" stroke="' + C.coral + '" stroke-width="2.2" stroke-linejoin="round"/>' +
       '<path d="M27 23q13 2 13 15 0 6-6.5 6-6.5 0-6.5-10z" fill="#FFD3CE" stroke="' + C.coral + '" stroke-width="2.2" stroke-linejoin="round"/>' +
       '<path d="M24 15l-3 3 3 3 3-3z" fill="' + C.teal + '"/>',
    13: '<ellipse cx="17" cy="31" rx="10" ry="12" fill="' + C.mint + '" stroke="' + C.teal + '" stroke-width="2.4"/>' +
       '<rect x="13" y="14" width="8" height="7" rx="2" fill="' + C.teal + '"/>' +
       '<path d="M17 14V9q0-4 8-4h6" fill="none" stroke="' + C.teal + '" stroke-width="2.6" stroke-linecap="round"/>' +
       '<path d="M12 31q5 2 10 0" stroke="' + C.teal + '" stroke-width="2" fill="none" opacity=".6"/>' +
       '<rect x="32" y="17" width="11" height="17" rx="5" fill="#fff" stroke="' + C.blue + '" stroke-width="2.2" transform="rotate(14 37 25)"/>',
    14: '<rect x="5" y="26" width="38" height="8" rx="3.5" fill="' + C.sky + '"/>' +
       '<rect x="8" y="17" width="13" height="10" rx="3.5" fill="#fff" stroke="' + C.blue + '" stroke-width="2"/>' +
       '<rect x="5" y="12" width="4" height="15" rx="2" fill="' + C.teal + '"/><rect x="39" y="19" width="4" height="14" rx="2" fill="' + C.teal + '"/>' +
       '<circle cx="31" cy="20" r="5.4" fill="' + C.skin + '"/><path d="M26 19q5-5 10 0" fill="none" stroke="#6B5B55" stroke-width="2.4" stroke-linecap="round"/>' +
       '<line x1="10" y1="34" x2="10" y2="40" stroke="#8FA6BC" stroke-width="2.6"/><line x1="38" y1="34" x2="38" y2="40" stroke="#8FA6BC" stroke-width="2.6"/>' +
       '<circle cx="10" cy="42" r="2.6" fill="#8FA6BC"/><circle cx="38" cy="42" r="2.6" fill="#8FA6BC"/>',
    15: '<path d="M17 8q11 4 11 13v15a6 6 0 01-6 6H11a6 6 0 01-6-6v-8l4.5-11Q11 12 17 8z" fill="' + C.mint + '" stroke="' + C.teal + '" stroke-width="2.4" stroke-linejoin="round"/>' +
       '<path d="M21 15v9" stroke="' + C.teal + '" stroke-width="2" opacity=".6"/>' +
       '<rect x="28" y="26" width="15" height="13" rx="4.5" fill="' + C.cream + '" stroke="' + C.orange + '" stroke-width="2.2"/>' +
       '<path d="M32 30h7M32 34h7" stroke="' + C.orange + '" stroke-width="1.8" stroke-linecap="round"/>',
    16: '<path d="M7 21h8l3.2-9 5 17 4-12 3 4h9" fill="none" stroke="' + C.coral + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
       '<rect x="6" y="31" width="36" height="10" rx="5" fill="' + C.mint + '" stroke="' + C.teal + '" stroke-width="2.4"/>' +
       '<circle cx="12.5" cy="36" r="3.4" fill="' + C.coral + '"/>' +
       '<rect x="30" y="9" width="11" height="8" rx="3" fill="' + C.blue + '"/>',
    17: '<path d="M7 27q5-15 17-9v12" fill="none" stroke="' + C.blue + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
       '<path d="M41 27q-5-15-17-9v12" fill="none" stroke="' + C.blue + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
       '<circle cx="19" cy="33" r="3" fill="' + C.teal + '"/><circle cx="29" cy="33" r="3" fill="' + C.teal + '"/>' +
       '<circle cx="39" cy="38" r="4" fill="none" stroke="' + C.sky + '" stroke-width="2.4"/>' +
       '<circle cx="31" cy="43" r="2.4" fill="none" stroke="' + C.sky + '" stroke-width="2"/>',
    18: '<rect x="5" y="6" width="11" height="9" rx="2.5" fill="' + C.blue + '"/>' +
       '<path d="M11 15q14 2 16 15t14 13" fill="none" stroke="' + C.teal + '" stroke-width="4" stroke-linecap="round"/>' +
       '<circle cx="41" cy="43" r="3.4" fill="' + C.coral + '"/>' +
       '<path d="M36 13q7 2 5 9M32 11q3 0 5 2" fill="none" stroke="' + C.sky + '" stroke-width="2.4" stroke-linecap="round"/>',
    19: '<ellipse cx="24" cy="14" rx="11" ry="5" fill="' + C.sky + '" stroke="' + C.teal + '" stroke-width="2.2"/>' +
       '<path d="M18 17q0 8 4 14l2 10M30 17q0 8-2 13" fill="none" stroke="' + C.teal + '" stroke-width="3.4" stroke-linecap="round"/>' +
       '<path d="M8 27q16 8 32 0" fill="none" stroke="' + C.orange + '" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="4 5"/>',
    20: '<path d="M24 41S7 31 7 19a8.6 8.6 0 0117-4.4A8.6 8.6 0 0141 19q0 12-17 22z" fill="' + C.coral + '"/>' +
       '<path d="M26 14l-9 13h7.4l-2 11 9.6-14h-7.4z" fill="' + C.yellow + '"/>',
    21: '<rect x="6" y="11" width="36" height="25" rx="5" fill="' + C.mint + '" stroke="' + C.teal + '" stroke-width="2.4"/>' +
       '<path d="M10 24h7l3-7 4 13 3-6h11" fill="none" stroke="' + C.coral + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
       '<rect x="18" y="38" width="12" height="3.5" rx="1.8" fill="' + C.teal + '"/>',
    22: '<rect x="12" y="8" width="18" height="32" rx="5" fill="#fff" stroke="' + C.teal + '" stroke-width="2.4"/>' +
       '<rect x="16" y="13" width="10" height="8" rx="2" fill="' + C.mint + '"/>' +
       '<path d="M18 29h6M18 33h4" stroke="' + C.teal + '" stroke-width="1.8" stroke-linecap="round"/>' +
       '<path d="M37 17c3.4 5.2 5.2 7.6 5.2 9.8a5.2 5.2 0 01-10.4 0c0-2.2 1.8-4.6 5.2-9.8z" fill="' + C.coral + '"/>',
    23: '<g transform="rotate(-40 24 24)"><rect x="6" y="17" width="36" height="14" rx="7" fill="' + C.cream + '" stroke="' + C.orange + '" stroke-width="2.4"/>' +
       '<rect x="19" y="19.5" width="10" height="9" rx="2" fill="' + C.orange + '" opacity=".45"/></g>' +
       '<path d="M24 20v8M20 24h8" stroke="' + C.coral + '" stroke-width="2.6" stroke-linecap="round"/>',
    24: '<path d="M14 8v15q0 13 12 17" fill="none" stroke="' + C.blue + '" stroke-width="3.2" stroke-linecap="round"/>' +
       '<path d="M8 9h11" stroke="' + C.teal + '" stroke-width="3" stroke-linecap="round"/>' +
       '<path d="M16 30q8-5 16 0-2 12-8 12t-8-12z" fill="' + C.cream + '" stroke="' + C.orange + '" stroke-width="2.2"/>' +
       '<circle cx="24" cy="37" r="2.4" fill="' + C.orange + '"/>',
    25: '<rect x="13" y="7" width="22" height="34" rx="8" fill="' + C.mint + '" stroke="' + C.teal + '" stroke-width="2.4"/>' +
       '<path d="M20 7v11q0 4 4 4t4-4V7" fill="none" stroke="' + C.blue + '" stroke-width="2.4" stroke-linecap="round"/>' +
       '<rect x="18" y="26" width="12" height="10" rx="3" fill="#fff" stroke="' + C.coral + '" stroke-width="2.2"/>' +
       '<path d="M39 22h4v8h-4z" fill="' + C.yellow + '"/>',
    26: '<rect x="8" y="18" width="18" height="22" rx="4" fill="' + C.mint + '" stroke="' + C.teal + '" stroke-width="2.4"/>' +
       '<path d="M8 26h18" stroke="' + C.teal + '" stroke-width="2"/>' +
       '<path d="M26 13q8 0 8 9v4" fill="none" stroke="' + C.blue + '" stroke-width="2.8" stroke-linecap="round"/>' +
       '<circle cx="34" cy="10" r="2.4" fill="' + C.sky + '"/><circle cx="30" cy="6" r="1.8" fill="' + C.sky + '"/>' +
       '<circle cx="17" cy="33" r="2.2" fill="' + C.coral + '"/>',
    27: '<path d="M24 38S9 29 9 19a7.4 7.4 0 0114.4-2.4A7.4 7.4 0 0139 19q0 10-15 19z" fill="#FFE1E6" stroke="' + C.coral + '" stroke-width="2.4"/>' +
       '<path d="M18 24h4l2-4 3 8 2-4h2" fill="none" stroke="' + C.teal + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
       '<path d="M38 30q5 3 4 9" fill="none" stroke="' + C.blue + '" stroke-width="2.4" stroke-linecap="round"/>',
    28: '<circle cx="24" cy="18" r="10" fill="' + C.cream + '" stroke="' + C.orange + '" stroke-width="2.4"/>' +
       '<path d="M18 15q3-2 5 0M25 15q2-2 5 0M21 22q3 2 6 0" fill="none" stroke="' + C.orange + '" stroke-width="2" stroke-linecap="round"/>' +
       '<path d="M14 30q10-4 20 0l3 10q-13 5-26 0z" fill="' + C.mint + '" stroke="' + C.teal + '" stroke-width="2.4"/>' +
       '<circle cx="24" cy="35" r="2.4" fill="' + C.teal + '"/>',
    29: '<path d="M24 40S10 32 10 22a7 7 0 0114-2.2A7 7 0 0138 22q0 10-14 18z" fill="' + C.coral + '"/>' +
       '<path d="M26 13l-8 12h6.4l-2 10 8.6-13h-6.4z" fill="' + C.yellow + '"/>' +
       '<path d="M6 12l4 2M42 12l-4 2M7 8l3 2M41 8l-3 2" stroke="' + C.orange + '" stroke-width="2.2" stroke-linecap="round"/>',
    30: '<path d="M8 30q10-8 22-4l10-6q3 2 1 5l-8 5q2 8-7 11-11 3-18-3z" fill="' + C.skin + '" stroke="' + C.skinLine + '" stroke-width="2"/>' +
       '<g transform="rotate(18 30 13)"><rect x="27" y="4" width="7" height="12" rx="2" fill="' + C.blue + '"/>' +
       '<rect x="31" y="4" width="6" height="13" rx="2" fill="#fff" stroke="' + C.sky + '" stroke-width="2"/></g>' +
       '<path d="M12 35q8 4 16 1" fill="none" stroke="' + C.teal + '" stroke-width="2.2" stroke-linecap="round"/>'
  };

  function skillBadge(id) {
    var inner = BADGE[id] || BADGE[1];
    return '<svg class="badge-svg" viewBox="0 0 48 48" role="img" aria-hidden="true">' + inner + '</svg>';
  }

  /* ───────── 2. 물품 아이콘 ───────── */
  var IC = {
    syringe: '<g transform="rotate(-45 16 16)"><rect x="10" y="12" width="14" height="8" rx="1.6"/><rect x="12" y="14" width="7" height="4" rx="1" fill="currentColor" fill-opacity=".35" stroke="none"/><line x1="24" y1="16" x2="30" y2="16"/><line x1="10" y1="16" x2="5" y2="16"/><line x1="4.5" y1="12" x2="4.5" y2="20"/><path d="M15 12v3M18 12v3M21 12v3"/></g>',
    needle: '<g transform="rotate(-45 16 16)"><line x1="5" y1="16" x2="27" y2="16"/><rect x="20" y="12" width="8" height="8" rx="1.6" fill="currentColor" fill-opacity=".25"/></g>',
    thermo: '<rect x="13" y="4" width="6" height="18" rx="3"/><circle cx="16" cy="24" r="4.6" fill="currentColor" fill-opacity=".3"/><line x1="16" y1="10" x2="16" y2="21"/><path d="M21 8h3M21 12h3M21 16h3M21 20h3" stroke-width="1.6"/>',
    stetho: '<path d="M10 5v8a6 6 0 0012 0V5"/><path d="M16 19v3a6 6 0 006 6"/><circle cx="24.5" cy="27" r="3.6" fill="currentColor" fill-opacity=".3"/><circle cx="10" cy="4.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="22" cy="4.5" r="1.4" fill="currentColor" stroke="none"/>',
    bp: '<circle cx="14" cy="16" r="10"/><circle cx="14" cy="16" r="1.8" fill="currentColor" stroke="none"/><line x1="14" y1="16" x2="19" y2="9"/><rect x="23" y="21" width="7" height="6" rx="2"/><path d="M26 21v-3M9 16h2M19 16h1"/>',
    clock: '<circle cx="16" cy="16" r="11"/><path d="M16 9v7l4.4 3"/>',
    glove: '<path d="M10 27V13a2 2 0 014 0v-2a2 2 0 014 0v2a2 2 0 014 0v2a2 2 0 014 0v10a5 5 0 01-5 5h-3a5 5 0 01-5-5z"/>',
    gown: '<path d="M12 6l4 3 4-3 5 4-3 5v11H10V15l-3-5z"/><path d="M16 9v14"/>',
    mask: '<path d="M5 12q11-4 22 0v8q-11 4-22 0z"/><path d="M5 14l-3-2M27 14l3-2M27 18l3 2M5 18l-3 2M11 12v8M21 12v8"/>',
    cap: '<path d="M6 19q10-12 20 0z"/><path d="M5 19h22v4H5z"/>',
    cotton: '<circle cx="11" cy="19" r="6"/><circle cx="20" cy="14" r="6"/><circle cx="21" cy="22" r="5"/>',
    sanitizer: '<rect x="11" y="12" width="11" height="15" rx="2.5"/><rect x="13.5" y="7" width="6" height="5" rx="1"/><path d="M19 9h5v4"/><path d="M12 19h9"/>',
    spray: '<rect x="11" y="13" width="10" height="14" rx="2.5"/><path d="M14 13v-3h4v3"/><path d="M21 6l4-2M21 10h5M21 14l4 2"/>',
    ampoule: '<path d="M13 4h6v5l3 4v12a2 2 0 01-2 2h-8a2 2 0 01-2-2V13l3-4z"/><path d="M12 19h8M13 4h6"/>',
    cup: '<path d="M9 9h14l-2 18H11z"/><path d="M10.4 14h11.2"/>',
    tray: '<rect x="3" y="15" width="26" height="9" rx="4.5"/><path d="M10 15v-3h12v3"/>',
    chart: '<rect x="7" y="5" width="18" height="23" rx="2.5"/><path d="M11 11h10M11 15h10M11 19h6M11 23h8"/>',
    tissue: '<rect x="6" y="11" width="20" height="15" rx="3"/><path d="M11 11V7h10v4M13 17h6"/>',
    bag: '<path d="M9 7h14v19a3 3 0 01-3 3h-8a3 3 0 01-3-3z"/><path d="M9 15h14"/><path d="M13 7V4h6v3"/><path d="M13 20h6" stroke-dasharray="2 2"/>',
    drip: '<path d="M16 3v6M10 9h12M16 9v20M8 29h16"/><path d="M11 13h10M11 17h10M11 21h10"/>',
    ivset: '<rect x="11" y="4" width="10" height="9" rx="2"/><path d="M16 13v5"/><circle cx="16" cy="22" r="3.4"/><path d="M16 25.4v4.6"/>',
    catheter: '<path d="M5 8q14 2 16 10t7 10"/><circle cx="28" cy="28" r="2.4" fill="currentColor" stroke="none"/><path d="M9 6v5"/>',
    airway: '<ellipse cx="16" cy="9" rx="6" ry="3"/><path d="M13 11q0 8 3 15M19 11q0 8-1 15"/><path d="M8 14q8 4 16 0"/>',
    o2: '<circle cx="13" cy="16" r="9"/><path d="M13 4v3M21 8l3-2"/><circle cx="10" cy="13" r="2.4" fill="currentColor" fill-opacity=".3"/><rect x="22" y="19" width="6" height="9" rx="2"/>',
    device: '<rect x="4" y="7" width="24" height="17" rx="3"/><path d="M8 16h4l2-4 3 8 2-4h5"/><path d="M13 28h6M16 24v4"/>',
    dummy: '<circle cx="16" cy="9" r="4.6"/><path d="M8 27v-7a8 8 0 0116 0v7"/><path d="M12 5q4-3 8 0"/>',
    binsharp: '<path d="M9 11h14l-2 16H11z"/><path d="M12 11V7h8v4"/><path d="M16 16l-2.4 5h3l-.8 4 3.4-5.6h-3z" fill="currentColor" fill-opacity=".35" stroke="none"/>',
    bingeneral: '<path d="M9 11h14l-2 16H11z"/><path d="M12 11V7h8v4"/><path d="M12.5 19.5l2.5 2.5 4.5-5"/>',
    tourniquet: '<ellipse cx="16" cy="17" rx="11" ry="7"/><rect x="13" y="7" width="6" height="6" rx="1.5"/><path d="M16 8l5-4"/>',
    pillow: '<rect x="4" y="10" width="24" height="14" rx="6"/><path d="M8 14q8 4 16 0"/>',
    bedpan: '<path d="M4 18q12-8 24 0l-2 6H6z"/><path d="M4 18h24"/>',
    lubricant: '<rect x="12" y="11" width="8" height="15" rx="2.5"/><path d="M14 11V7h4v4"/><path d="M10 26h12" stroke-dasharray="2 2" opacity=".6"/>',
    forceps: '<path d="M8 27L20 9M24 27L12 9"/><circle cx="16" cy="18" r="2"/>',
    patch: '<rect x="5" y="11" width="22" height="10" rx="5"/><rect x="12" y="13.4" width="8" height="5.2" rx="1.2" fill="currentColor" fill-opacity=".25"/>',
    clipboard: '<rect x="7" y="6" width="18" height="22" rx="2.5"/><rect x="12" y="4" width="8" height="5" rx="1.5" fill="currentColor" fill-opacity=".25"/><path d="M11 15l2 2 4-4M11 22h10"/>',
    kit: '<path d="M4 10l12-5 12 5v13l-12 5-12-5z"/><path d="M4 10l12 5 12-5M16 15v13"/>',
    label: '<path d="M5 8h15l7 8-7 8H5z"/><circle cx="11" cy="16" r="2"/>',
    bottle: '<path d="M12 5h8v5q3 2 3 6v9a2 2 0 01-2 2H11a2 2 0 01-2-2v-9q0-4 3-6z"/><path d="M9 19h14"/><path d="M12 5h8"/>',
    water: '<path d="M16 5c5 7 8 10 8 14a8 8 0 01-16 0c0-4 3-7 8-14z"/>',
    scale: '<rect x="4" y="6" width="24" height="20" rx="3"/><path d="M8 22a8 8 0 0116 0"/><path d="M16 22l4-8"/>',
    paper: '<path d="M8 5h12l5 5v17H8z"/><path d="M20 5v5h5M11 15h10M11 19h10M11 23h6"/>',
    scan: '<path d="M5 12V7a2 2 0 012-2h5M19 5h5a2 2 0 012 2v5M27 20v5a2 2 0 01-2 2h-5M13 27H8a2 2 0 01-2-2v-5"/><path d="M10 16h12M16 10v12"/>'
  };

  function itemIconKey(name) {
    var n = String(name || '');
    if (/폐기물 용기/.test(n)) return /손상성/.test(n) ? 'binsharp' : 'bingeneral';
    if (/모형|마네킹|인형/.test(n)) return 'dummy';
    if (/수액백 라벨|이름표|라벨/.test(n)) return 'label';
    if (/수액백|혈액제제|소변수집주머니|영양액 용기|영양액/.test(n)) return 'bag';
    if (/소독솜|거즈/.test(n)) return 'cotton';
    if (/수액세트|수혈세트|흡인 세트|도뇨세트|도뇨세트\(|멸균타월|드레싱세트/.test(n)) return 'kit';
    if (/도뇨관|직장튜브|캐뉼라|흡인 카테터|내관/.test(n)) return 'catheter';
    if (/기관절개/.test(n)) return 'airway';
    if (/기관삽관/.test(n)) return 'airway';
    if (/체온계|검온계/.test(n)) return 'thermo';
    if (/청진기/.test(n)) return 'stetho';
    if (/혈압계/.test(n)) return 'bp';
    if (/시계/.test(n)) return 'clock';
    if (/주사바늘|채혈침|바늘/.test(n)) return 'needle';
    if (/주사기|채혈기/.test(n)) return 'syringe';
    if (/장갑/.test(n)) return 'glove';
    if (/가운/.test(n)) return 'gown';
    if (/마스크|mouth shield/i.test(n)) return 'mask';
    if (/모자/.test(n)) return 'cap';
    if (/손소독제/.test(n)) return 'sanitizer';
    if (/소독제|과산화|스크럽|제모제/.test(n)) return 'spray';
    if (/약병|약\(|인슐린 약병|바이알|앰플/.test(n)) return 'ampoule';
    if (/투약컵|물컵/.test(n) || n === '물') return 'cup';
    if (/쟁반|곡반/.test(n)) return 'tray';
    if (/기록지|안내지|조사지|투약카드/.test(n)) return 'chart';
    if (/휴지|종이수건/.test(n)) return 'tissue';
    if (/수액걸대/.test(n)) return 'drip';
    if (/산소|유량계|습윤병|Wall O2|Ambu/i.test(n)) return 'o2';
    if (/Pulse oximeter|EKG monitor|^AED$|wall suction|incentive spirometer|혈당측정기/i.test(n)) return 'device';
    if (/지혈대|고정끈/.test(n)) return 'tourniquet';
    if (/베개|담요|방수포/.test(n)) return 'pillow';
    if (/소변기/.test(n)) return 'bedpan';
    if (/윤활제/.test(n)) return 'lubricant';
    if (/겸자/.test(n)) return 'forceps';
    if (/전극|반창고|투명 필름/.test(n)) return 'patch';
    if (/낙상|욕창|통증/.test(n)) return 'clipboard';
    if (/관장액|온수/.test(n)) return 'bottle';
    if (/신장·체중계/.test(n)) return 'scale';
    if (/검사지/.test(n)) return 'paper';
    if (/소변수집|소변/.test(n)) return 'bag';
    return 'kit';
  }

  function itemIcon(name) {
    var key = itemIconKey(name);
    var inner = IC[key] || IC.kit;
    return '<svg class="item-svg ic-' + key + '" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  }

  /* ───────── 3. 실습 무대 장면 (360×220) ───────── */
  var SCENE = {};
  SCENE.radial = '' +
    '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
    '<ellipse cx="196" cy="188" rx="150" ry="11" fill="#EADFD5" opacity=".55"/>' +
    '<path d="M0 92Q32 88 52 100L52 170Q30 182 0 176Z" fill="#BFE6DB"/>' +
    '<path d="M44 98L58 100L58 170L44 170Z" fill="#A5D8CA"/>' +
    '<path d="M52 100Q128 96 186 106L186 158Q128 172 52 168Z" fill="#F6C9B0"/>' +
    '<path d="M52 100Q128 96 186 106L186 116Q128 106 52 110Z" fill="#FBDDCA" opacity=".85"/>' +
    '<path d="M182 104Q204 100 218 104L218 160Q204 168 182 158Z" fill="#F3BEA2"/>' +
    '<path d="M214 104Q256 88 296 104Q332 114 334 138Q332 172 286 182Q238 186 214 160Z" fill="#F6C9B0"/>' +
    '<g fill="#F6C9B0" stroke="#E0A184" stroke-width="1.5" stroke-linejoin="round">' +
      '<path d="M300 108Q336 104 340 114Q342 124 302 124Z"/>' +
      '<path d="M314 128Q348 126 350 136Q350 146 314 146Z"/>' +
      '<path d="M310 150Q342 150 343 159Q342 168 308 168Z"/>' +
      '<path d="M290 170Q314 174 312 182Q308 190 282 182Z"/>' +
      '<path d="M228 106Q222 68 238 62Q254 60 254 98L252 112Z"/>' +
    '</g>' +
    '<g fill="#FBE3D5" stroke="#E0A184" stroke-width="1">' +
      '<ellipse cx="330" cy="114" rx="6" ry="4"/><ellipse cx="340" cy="136" rx="6" ry="4"/><ellipse cx="333" cy="159" rx="5" ry="4"/><ellipse cx="243" cy="72" rx="5" ry="6"/>' +
    '</g>' +
    '<path d="M190 110Q196 128 190 150" stroke="#DE9F84" stroke-width="1.6" fill="none" opacity=".8"/>' +
    '<path d="M60 126C100 120 140 122 178 124S200 122 224 108" fill="none" stroke="#7EA7DC" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>' +
    '<path d="M60 142C96 140 132 140 170 138" fill="none" stroke="#8FB3E2" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M224 112C244 106 268 108 292 128" fill="none" stroke="#9CC0E8" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>' +
    '<path d="M196 130q6 4 10 10" stroke="#E07A6B" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M78 158Q118 152 160 160" stroke="#E8AC90" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>' +
    '<path d="M330 106q4 4 0 8M334 104q5 5 0 10" stroke="#DE9F84" stroke-width="1.4" fill="none" opacity=".7"/>';

  SCENE.bp_arm = '' +
    '<rect x="0" y="0" width="360" height="220" rx="18" fill="#F6FAFD"/>' +
    '<ellipse cx="190" cy="192" rx="160" ry="11" fill="#DCE6EE" opacity=".6"/>' +
    '<path d="M10 96Q92 88 188 90L188 152Q96 160 12 148Z" fill="#F6C9B0"/>' +
    '<path d="M188 74Q268 62 352 78L352 164Q270 178 188 152Z" fill="#F6C9B0"/>' +
    '<path d="M10 96Q92 88 188 90L188 100Q92 98 12 106Z" fill="#FBDDCA" opacity=".85"/>' +
    '<path d="M308 72Q340 70 360 76L360 166Q338 170 310 166Q322 120 308 72Z" fill="#BFE6DB"/>' +
    '<path d="M198 92Q188 122 200 152" stroke="#DE9F84" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '<path d="M206 96Q198 120 206 146" stroke="#EAB49A" stroke-width="1.6" fill="none"/>' +
    '<path d="M222 86Q260 80 296 88" stroke="#E8AC90" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M218 150Q260 158 300 152" stroke="#E8AC90" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M26 118C70 104 120 104 160 114S196 124 230 114S282 104 316 112" fill="none" stroke="#7EA7DC" stroke-width="3.4" stroke-linecap="round" opacity=".8"/>' +
    '<path d="M196 128q14-4 24-12" fill="none" stroke="#89AEE0" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M24 140Q60 146 100 142" fill="none" stroke="#8FB3E2" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
    '<path d="M14 120q6 6 0 12" stroke="#DE9F84" stroke-width="1.4" fill="none" opacity=".7"/>';

  SCENE.arm_ruler = (function () {
    var tk = '';
    for (var c = 0; c <= 30; c++) {
      var x = 40 + c * 9;
      var h = c % 10 === 0 ? 12 : (c % 5 === 0 ? 9 : 5);
      tk += '<line x1="' + x + '" y1="172" x2="' + x + '" y2="' + (172 + h) + '" stroke="#8A6A58" stroke-width="' + (c % 10 === 0 ? 1.8 : 1.2) + '"/>';
      if (c % 10 === 0) tk += '<text x="' + x + '" y="200" text-anchor="middle" font-size="11" font-weight="700" fill="#8A6A58">' + c + '</text>';
    }
    return '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
      '<ellipse cx="180" cy="170" rx="150" ry="9" fill="#EADFD5" opacity=".5"/>' +
      '<path d="M4 100Q30 92 46 98L46 130Q26 140 4 132Z" fill="#F6C9B0"/>' +
      '<path d="M40 72Q168 62 310 72L310 148Q168 160 40 148Z" fill="#F6C9B0"/>' +
      '<path d="M40 72Q168 62 310 72L310 86Q168 78 40 88Z" fill="#FBDDCA" opacity=".85"/>' +
      '<path d="M300 74Q324 72 334 92Q338 122 320 150Q306 156 300 148Z" fill="#F3BEA2"/>' +
      '<path d="M330 80Q350 80 360 86L360 160Q346 162 330 158Z" fill="#BFE6DB"/>' +
      '<path d="M62 116C112 104 150 108 190 112S258 108 298 112" fill="none" stroke="#7EA7DC" stroke-width="3.2" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M70 132q28-10 52-12" fill="none" stroke="#8FB3E2" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M100 136Q160 144 250 134" stroke="#E8AC90" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M298 88Q290 112 300 138" stroke="#DE9F84" stroke-width="2" fill="none" opacity=".8"/>' +
      '<line x1="40" y1="172" x2="310" y2="172" stroke="#8A6A58" stroke-width="2"/>' +
      tk +
      '<text x="330" y="176" font-size="11" font-weight="700" fill="#8A6A58">cm</text>';
  })();

  SCENE.arm_veins = '' +
    '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
    '<ellipse cx="180" cy="176" rx="150" ry="10" fill="#EADFD5" opacity=".5"/>' +
    '<path d="M4 98Q30 90 46 96L46 132Q26 142 4 134Z" fill="#F6C9B0"/>' +
    '<path d="M40 70Q168 60 310 70L310 150Q168 162 40 150Z" fill="#F6C9B0"/>' +
    '<path d="M40 70Q168 60 310 70L310 84Q168 76 40 86Z" fill="#FBDDCA" opacity=".85"/>' +
    '<path d="M300 72Q324 70 334 90Q338 121 320 152Q306 158 300 150Z" fill="#F3BEA2"/>' +
    '<path d="M330 78Q350 78 360 84L360 162Q346 164 330 160Z" fill="#BFE6DB"/>' +
    '<path d="M298 86Q290 111 300 140" stroke="#DE9F84" stroke-width="2" fill="none" opacity=".8"/>' +
    '<path d="M60 110Q120 100 180 110" stroke="#E8AC90" stroke-width="2" fill="none" stroke-linecap="round" opacity=".55"/>' +
    /* 4 vein candidates */
    '<path d="M106 112C128 108 150 116 198 116" fill="none" stroke="#5D93D4" stroke-width="4" stroke-linecap="round" opacity=".9"/>' +
    '<path d="M212 124C226 110 238 106 250 110S276 110 294 112" fill="none" stroke="#6B9FD9" stroke-width="4" stroke-linecap="round" opacity=".85"/>' +
    '<path d="M44 130C56 114 70 114 84 121S102 129 114 124" fill="none" stroke="#6B9FD9" stroke-width="4" stroke-linecap="round" opacity=".85"/>' +
    '<rect x="146" y="144" width="104" height="14" rx="7" fill="#F3E9DA" stroke="#D9C6AE" stroke-width="1.4" opacity=".9"/>' +
    '<path d="M146 146C166 160 184 162 200 156S228 144 244 140" fill="none" stroke="#7EA7DC" stroke-width="3.6" stroke-linecap="round" opacity=".85"/>' +
    '<path d="M150 116q10 4 14 10M240 110q8 6 6 14" fill="none" stroke="#5D93D4" stroke-width="2" stroke-linecap="round" opacity=".5"/>' +
    '<path d="M74 102q22 42 6 44q-14 2-14-16" fill="none" stroke="#7EA7DC" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>';

  SCENE.glute = '' +
    '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
    '<ellipse cx="190" cy="208" rx="170" ry="10" fill="#EADFD5" opacity=".45"/>' +
    '<path d="M98 28Q180 16 262 28L282 62Q320 110 322 156Q324 196 276 208Q236 214 204 206Q188 210 168 208Q112 204 70 176Q42 150 54 104Q72 60 98 28Z" fill="#F6C9B0"/>' +
    '<path d="M98 28Q180 16 262 28L270 48Q180 36 90 48Z" fill="#BFE6DB"/>' +
    '<path d="M282 62Q318 110 320 156Q322 190 280 204Q300 158 282 62Z" fill="#EFB79B" opacity=".5"/>' +
    '<path d="M198 70Q190 120 194 160Q196 190 202 206" fill="none" stroke="#DE9F84" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M58 112Q90 132 150 126M206 126Q270 134 316 114" fill="none" stroke="#E8AC90" stroke-width="2" opacity=".6" stroke-linecap="round"/>' +
    '<ellipse cx="242" cy="96" rx="8" ry="5" fill="#EDB094" opacity=".85"/><ellipse cx="150" cy="96" rx="8" ry="5" fill="#EDB094" opacity=".85"/>' +
    '<line x1="68" y1="123" x2="322" y2="121" stroke="#B98A70" stroke-width="1.6" stroke-dasharray="6 5" opacity=".75"/>' +
    '<line x1="196" y1="46" x2="196" y2="206" stroke="#B98A70" stroke-width="1.4" stroke-dasharray="6 5" opacity=".4"/>';

  SCENE.abdomen = '' +
    '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
    '<ellipse cx="180" cy="122" rx="122" ry="88" fill="#F6C9B0"/>' +
    '<path d="M84 68Q132 52 180 52Q228 52 276 68" fill="none" stroke="#E8AC90" stroke-width="2.4" opacity=".65" stroke-linecap="round"/>' +
    '<path d="M112 88Q140 80 164 92M248 88Q220 80 196 92" fill="none" stroke="#E8AC90" stroke-width="2" opacity=".55" stroke-linecap="round"/>' +
    '<path d="M84 186Q180 206 276 186" fill="none" stroke="#BFE6DB" stroke-width="10" stroke-linecap="round" opacity=".8"/>' +
    '<circle cx="180" cy="150" r="46" fill="none" stroke="#4A90D9" stroke-width="1.8" stroke-dasharray="5 5" opacity=".6"/>' +
    '<circle cx="180" cy="150" r="11" fill="#DDA187"/><circle cx="180" cy="150" r="4.4" fill="#C98B70"/>' +
    '<path d="M150 120q-14 12-16 30M210 120q14 12 16 30" fill="none" stroke="#E8AC90" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>';

  SCENE.forearm_id = '' +
    '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
    '<ellipse cx="180" cy="176" rx="160" ry="10" fill="#EADFD5" opacity=".5"/>' +
    '<path d="M6 100Q34 90 58 98L58 146Q32 156 6 146Z" fill="#F6C9B0"/>' +
    '<path d="M54 82Q160 72 300 86L300 154Q166 168 54 158Z" fill="#F6C9B0"/>' +
    '<path d="M54 82Q160 72 300 86L300 98Q160 86 54 96Z" fill="#FBDDCA" opacity=".85"/>' +
    '<path d="M298 86Q326 84 338 102Q342 132 322 156Q306 160 298 154Z" fill="#F3BEA2"/>' +
    '<path d="M336 90Q352 90 360 96L360 166Q350 168 336 162Z" fill="#BFE6DB"/>' +
    '<ellipse cx="170" cy="126" rx="30" ry="18" fill="#FBDFCE" opacity=".8"/>' +
    '<path d="M290 102Q280 126 292 148" stroke="#DE9F84" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<path d="M60 100Q68 124 60 146" stroke="#DE9F84" stroke-width="1.8" fill="none" opacity=".7"/>' +
    '<path d="M72 118q14 6 26 2" stroke="#8FB3E2" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/>' +
    '<path d="M258 118q16-8 30-2" stroke="#8FB3E2" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/>' +
    '<path d="M18 110q6 12 0 24M40 108q5 14 0 28" stroke="#E0A184" stroke-width="1.4" fill="none" opacity=".6"/>';

  SCENE.bed = '' +
    '<rect x="0" y="0" width="360" height="220" rx="18" fill="#F3F8FC"/>' +
    '<line x1="10" y1="206" x2="350" y2="206" stroke="#D6E2EE" stroke-width="3"/>' +
    '<rect x="24" y="74" width="14" height="88" rx="6" fill="#9FB2C6"/>' +
    '<rect x="322" y="100" width="12" height="64" rx="6" fill="#9FB2C6"/>' +
    '<rect x="38" y="118" width="286" height="44" rx="12" fill="#DCE7F2"/>' +
    '<rect x="38" y="118" width="286" height="12" rx="6" fill="#EEF4FA"/>' +
    '<path d="M168 122Q236 110 312 126L312 156Q240 166 168 158Z" fill="#BFE6DB"/>' +
    '<path d="M168 122Q190 118 206 121L206 160Q184 160 168 158Z" fill="#DDF3ED"/>' +
    '<rect x="50" y="94" width="68" height="32" rx="12" fill="#FFFFFF" stroke="#C6D4E2" stroke-width="2"/>' +
    '<circle cx="98" cy="102" r="14" fill="#F6C9B0"/>' +
    '<path d="M84 98Q98 82 112 98Q104 92 98 94Q90 92 84 98Z" fill="#6B5B55"/>' +
    '<path d="M88 110q10 6 20 0" stroke="#DE9F84" stroke-width="1.6" fill="none" opacity=".7"/>' +
    '<g stroke="#8FA6BC" stroke-width="4" stroke-linecap="round" fill="none">' +
      '<path d="M160 106L300 106"/><path d="M172 106L172 132"/><path d="M232 106L232 132"/><path d="M292 106L292 132"/>' +
    '</g>' +
    '<rect x="70" y="160" width="10" height="24" rx="3" fill="#9FB2C6"/>' +
    '<rect x="280" y="160" width="10" height="24" rx="3" fill="#9FB2C6"/>' +
    '<circle cx="75" cy="190" r="9" fill="#8A9DB2"/><circle cx="75" cy="190" r="3.5" fill="#5C6F84"/>' +
    '<circle cx="285" cy="190" r="9" fill="#8A9DB2"/><circle cx="285" cy="190" r="3.5" fill="#5C6F84"/>' +
    '<path d="M90 186L99 198" stroke="#E07A5F" stroke-width="4.5" stroke-linecap="round"/>' +
    '<rect x="216" y="128" width="52" height="10" rx="5" fill="none" stroke="#8FC9BC" stroke-width="2"/>';

  SCENE.finger = '' +
    '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
    '<ellipse cx="170" cy="196" rx="150" ry="10" fill="#EADFD5" opacity=".5"/>' +
    '<path d="M44 118Q58 96 92 94L150 94Q176 100 172 136Q170 176 130 190Q84 196 58 172Q40 152 44 118Z" fill="#F6C9B0"/>' +
    '<path d="M106 98Q100 62 118 54Q136 52 136 84L136 104Z" fill="#F6C9B0" stroke="#E0A184" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<ellipse cx="121" cy="64" rx="6" ry="7" fill="#FBE3D5" stroke="#E0A184" stroke-width="1"/>' +
    '<g fill="#F6C9B0" stroke="#E0A184" stroke-width="1.5" stroke-linejoin="round">' +
      '<path d="M162 94Q262 90 266 108Q262 122 164 122Z"/>' +
      '<path d="M168 126Q252 122 256 136Q252 148 166 148Z"/>' +
      '<path d="M160 150Q238 148 242 159Q238 170 158 168Z"/>' +
      '<path d="M148 170Q216 172 220 180Q216 190 146 188Z"/>' +
    '</g>' +
    '<g fill="#FBE3D5" stroke="#E0A184" stroke-width="1">' +
      '<ellipse cx="255" cy="108" rx="7" ry="5"/><ellipse cx="246" cy="136" rx="6" ry="4.5"/><ellipse cx="232" cy="159" rx="6" ry="4.5"/><ellipse cx="210" cy="180" rx="5" ry="4"/>' +
    '</g>' +
    '<path d="M160 108q9 2 0 6M164 136q7 2 0 6M156 159q6 1 0 5M146 179q5 1 0 4" stroke="#DE9F84" stroke-width="1.4" fill="none" opacity=".7"/>' +
    '<path d="M70 150Q100 160 140 156" stroke="#E8AC90" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>' +
    '<path d="M86 108Q120 118 158 110" stroke="#E8AC90" stroke-width="1.8" fill="none" opacity=".5" stroke-linecap="round"/>';

  var CHEST_ART = '' +
    '<path d="M150 22Q180 34 210 22L214 46Q268 54 292 84Q306 120 298 168Q292 198 262 206L98 206Q68 198 62 168Q54 120 68 84Q92 54 146 46Z" fill="#F6C9B0"/>' +
    '<path d="M70 96Q96 62 146 50" fill="none" stroke="#FBE0CE" stroke-width="5" opacity=".7" stroke-linecap="round"/>' +
    '<path d="M188 52Q150 46 112 60M200 52Q238 46 276 60" fill="none" stroke="#E3A98C" stroke-width="2" opacity=".7" stroke-linecap="round"/>' +
    '<path d="M96 108Q132 96 176 106M216 106Q256 96 288 108" fill="none" stroke="#E8AC90" stroke-width="2.2" opacity=".7" stroke-linecap="round"/>' +
    '<line x1="194" y1="52" x2="194" y2="176" stroke="#C99A80" stroke-width="2.6" stroke-dasharray="7 5"/>' +
    '<path d="M214 120q8-10 16-2q6 8-16 24q-22-16-16-24q8-8 16 2z" fill="#F2A4A4" opacity=".32"/>' +
    '<circle cx="134" cy="136" r="4" fill="#E3A98C" opacity=".7"/><circle cx="250" cy="136" r="4" fill="#E3A98C" opacity=".7"/>' +
    '<path d="M110 168Q180 186 262 166" fill="none" stroke="#E8AC90" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>';
  SCENE.chest = '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/><ellipse cx="180" cy="210" rx="130" ry="9" fill="#EADFD5" opacity=".45"/>' + CHEST_ART;
  SCENE.aed = '<rect x="0" y="0" width="360" height="220" rx="18" fill="#F6FAFD"/><ellipse cx="180" cy="210" rx="130" ry="9" fill="#DCE6EE" opacity=".5"/>' + CHEST_ART;

  SCENE.face = '' +
    '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' +
    '<path d="M100 100Q96 34 180 28Q264 34 260 100Q266 130 242 138L118 138Q94 130 100 100Z" fill="#5B4A44"/>' +
    '<ellipse cx="108" cy="122" rx="12" ry="20" fill="#F3BEA2"/><ellipse cx="252" cy="122" rx="12" ry="20" fill="#F3BEA2"/>' +
    '<ellipse cx="180" cy="122" rx="72" ry="88" fill="#F6C9B0"/>' +
    '<path d="M110 96Q130 48 180 44Q230 48 250 96Q226 70 180 74Q138 70 110 96Z" fill="#5B4A44"/>' +
    '<ellipse cx="154" cy="108" rx="7" ry="5" fill="#4A3A34"/><ellipse cx="206" cy="108" rx="7" ry="5" fill="#4A3A34"/>' +
    '<path d="M140 96Q154 90 168 96M192 96Q206 90 220 96" stroke="#5B4A44" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="138" cy="136" rx="10" ry="6" fill="#F2A98E" opacity=".5"/><ellipse cx="222" cy="136" rx="10" ry="6" fill="#F2A98E" opacity=".5"/>' +
    '<path d="M180 112Q174 136 180 140Q186 142 190 136" fill="none" stroke="#D9967B" stroke-width="2.4" stroke-linecap="round"/>' +
    '<circle cx="172" cy="148" r="2.8" fill="#C98770"/><circle cx="188" cy="148" r="2.8" fill="#C98770"/>' +
    '<path d="M162 182Q180 194 198 182" fill="none" stroke="#C98770" stroke-width="5" stroke-linecap="round"/>';

  function scene(name) {
    /* gfx-deep-data.js — 해부학 오버레이·확장 술기 신규 무대 지원 */
    var extra = window.NS_ART_SCENE_EXTRA || {};
    if (!SCENE[name] && extra[name]) return extra[name];
    var s = SCENE[name] || SCENE.arm_veins;
    return '<rect x="0" y="0" width="360" height="220" rx="18" fill="#FDF6EF"/>' + s + (extra[name] || '');
  }

  /* ───────── 4. 투약카드 6항목 아이콘 ───────── */
  var RX_IC = [
    '<rect x="4" y="7" width="16" height="11" rx="2"/><circle cx="9" cy="12" r="1.6" fill="currentColor" stroke="none"/><path d="M12 11h5M12 14h4M4 21h6"/>',
    '<circle cx="12" cy="8" r="3.6"/><path d="M5 21c0-4.4 3-7 7-7s7 2.6 7 7"/>',
    '<g transform="rotate(-35 12 12)"><rect x="3" y="8" width="9" height="8" rx="4" fill="currentColor" fill-opacity=".25"/><rect x="12" y="8" width="9" height="8" rx="4"/></g>',
    '<path d="M8 4h8v4l-2 3v9H10v-9L8 8z"/><path d="M10 15h4"/>',
    '<path d="M4 12h16M12 4v16"/><circle cx="12" cy="12" r="8.5"/>',
    '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.4 2.4"/>'
  ];
  function rxFieldIcon(i) {
    return '<svg class="rx-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (RX_IC[i] || RX_IC[0]) + '</svg>';
  }

  /* ───────── 5. 탭바 아이콘 ───────── */
  var TAB = {
    skills: '<rect x="5" y="3.5" width="14" height="17" rx="3"/><path d="M8.5 9l1.8 1.8L13.6 7.4M8.5 14.5h7M8.5 17.5h4.5"/>',
    terms: '<rect x="3" y="6.5" width="11" height="13" rx="2.4"/><path d="M14 6.5l6 1.6a1.5 1.5 0 011 1.9l-2.4 8.6a1.5 1.5 0 01-1.9 1L14 19"/><path d="M6.4 11h4.4M6.4 14.4h3"/>',
    record: '<path d="M4.5 20V10M10 20V4.5M15.5 20v-7M21 20H3"/>',
    community: '<path d="M4 6.5A2.5 2.5 0 016.5 4h11A2.5 2.5 0 0120 6.5v7a2.5 2.5 0 01-2.5 2.5H12l-4.1 3.3c-.5.4-1.2.1-1.2-.6V16h-.2A2.5 2.5 0 014 13.5z"/><path d="M8.5 9.3h7M8.5 12.4h4.5"/>',
    feedback: '<path d="M5 4.5h14A1.5 1.5 0 0120.5 6v10.5A1.5 1.5 0 0119 18H9.6L5 21.2V18A1.5 1.5 0 013.5 16.5V6A1.5 1.5 0 015 4.5z"/><path d="M8 9h8M8 12.4h5"/>'
  };
  function tabIcon(name) {
    return '<svg class="tab-svg" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (TAB[name] || TAB.skills) + '</svg>';
  }

  function patientAvatar() {
    return '<span class="avatar avatar-patient"><img src="assets/patient.webp" alt="대상자" width="44" height="44"></span>';
  }
  function nurseAvatar() {
    return '<span class="avatar avatar-nurse"><img src="assets/nurse.webp" alt="간호사" width="44" height="44"></span>';
  }

  window.NS_ART = {
    skillBadge: skillBadge,
    itemIcon: itemIcon,
    itemIconKey: itemIconKey,
    scene: scene,
    rxFieldIcon: rxFieldIcon,
    tabIcon: tabIcon,
    patientAvatar: patientAvatar,
    nurseAvatar: nurseAvatar
  };
})();
