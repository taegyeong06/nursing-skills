/* Rnloom v1.3.0 — NANDA 간호진단 · 케이스스터디 도우미 (#/nanda)
   - 31종 핵심 NANDA 간호진단: 정의·관련요인·객관적/주관적 근거·단기/장기 목표·간호중재+이론적 근거
   - 검색(진단명·영문명·태그·정의) · 영역별 필터 · 상세 펼치기 · 원클릭 복사
   - 비로그인(게스트): 첫 진입 둘러보기 허용(검색 입력·복사는 로그인 유도 모달로 잠금) */
(function () {
  'use strict';

  var DATA = window.NS_NANDA_DATA || { domains: [], dx: [] };
  var DOMAINS = DATA.domains || [];
  var DX = DATA.dx || [];
  var DOMAIN_LABEL = {};
  var DOMAIN_IC = {};
  DOMAINS.forEach(function (d) { DOMAIN_LABEL[d.key] = d.label; DOMAIN_IC[d.key] = d.ic; });

  var st = { q: '', domain: 'all', openId: '', lastCopied: '' };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isGuest() {
    return !!(window.NS_AUTH && NS_AUTH.isAuthed && !NS_AUTH.isAuthed());
  }
  function toast(msg) {
    if (window.NS_FOOTER && NS_FOOTER.showToast) NS_FOOTER.showToast(msg);
    else { try { console.log(msg); } catch (e) {} }
  }
  function copyText(text, okMsg) {
    st.lastCopied = text;
    function done() { toast(okMsg || '클립보드에 복사했어요'); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, ta.value.length);
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        if (ok) done(); else toast('복사가 막혔어요. 길게 눌러 직접 복사해 주세요');
      } catch (e) { toast('복사가 막혔어요. 길게 눌러 직접 복사해 주세요'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else fallback();
  }

  function hay(d) {
    return [d.name, d.en, d.id, (d.tags || []).join(' '), d.def,
      (d.factors || []).join(' '), (d.obj || []).join(' '), (d.subj || []).join(' ')].join(' ').toLowerCase();
  }
  function filtered() {
    var q = String(st.q || '').trim().toLowerCase();
    var nq = q.replace(/\s+/g, '');
    var out = DX.filter(function (d) {
      if (st.domain && st.domain !== 'all' && d.domain !== st.domain) return false;
      if (!q) return true;
      if (hay(d).indexOf(q) !== -1) return true;
      // 공백 무시(예: '급성통증' → '급성 통증')
      return !!(nq && hay(d).replace(/\s+/g, '').indexOf(nq) !== -1);
    });
    if (q) {
      out.sort(function (a, b) {
        function sc(d) {
          var nm = (d.name + ' ' + d.en).toLowerCase();
          var tg = (d.tags || []).join(' ').toLowerCase();
          if (nm.indexOf(q) !== -1 || (nq && nm.replace(/\s+/g, '').indexOf(nq) !== -1)) return 0;
          if (tg.indexOf(q) !== -1) return 1;
          if ((d.def || '').toLowerCase().indexOf(q) !== -1) return 2;
          return 3;
        }
        return sc(a) - sc(b);
      });
    }
    return out;
  }

  function ivs(d) { return d.interventions || d.interven || []; }
  function dxText(d) {
    var lines = [];
    lines.push('[NANDA 간호진단]');
    lines.push('진단명: ' + d.name + ' (' + d.en + ')');
    lines.push('영역: ' + (DOMAIN_LABEL[d.domain] || d.domain));
    lines.push('정의: ' + d.def);
    lines.push('');
    lines.push('■ 관련 요인');
    (d.factors || []).forEach(function (x, i) { lines.push(' ' + (i + 1) + ') ' + x); });
    lines.push('');
    lines.push('■ 객관적 사정 근거');
    (d.obj || []).forEach(function (x, i) { lines.push(' ' + (i + 1) + ') ' + x); });
    lines.push('');
    lines.push('■ 주관적 사정 근거');
    (d.subj || []).forEach(function (x, i) { lines.push(' ' + (i + 1) + ') ' + x); });
    lines.push('');
    lines.push('■ 기대되는 결과 (목표)');
    lines.push(' [단기 목표]');
    (d.short || []).forEach(function (x, i) { lines.push('  ' + (i + 1) + '. ' + x); });
    lines.push(' [장기 목표]');
    (d.long || []).forEach(function (x, i) { lines.push('  ' + (i + 1) + '. ' + x); });
    lines.push('');
    lines.push('■ 간호중재 및 이론적 근거');
    ivs(d).forEach(function (iv, i) {
      lines.push(' ' + (i + 1) + '. ' + iv.t);
      lines.push('    · 근거: ' + iv.r);
    });
    return lines.join('\n');
  }

  function listHTML() {
    var list = filtered();
    if (!list.length) {
      return '<div class="empty nanda-empty" id="nanda-empty"><b>조건에 맞는 간호진단이 없어요</b><p>다른 검색어(예: 통증, 호흡, 낙상, 체액)나 영역을 선택해 보세요.</p></div>';
    }
    return list.map(function (d) {
      var open = st.openId === d.id;
      var dom = DOMAIN_LABEL[d.domain] || d.domain;
      var ic = DOMAIN_IC[d.domain] || '📝';
      var h = '<article class="card nanda-item' + (open ? ' open' : '') + '" id="nanda-item-' + esc(d.id) + '" data-dx="' + esc(d.id) + '">' +
        '<button type="button" class="nanda-item-hd" data-act="nanda-open" data-id="' + esc(d.id) + '" id="nanda-open-' + esc(d.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
          '<span class="nanda-ic" aria-hidden="true">' + ic + '</span>' +
          '<span class="nanda-tx"><b class="nanda-name">' + esc(d.name) + '</b><small class="nanda-en">' + esc(d.en) + '</small></span>' +
          '<span class="nanda-meta"><span class="tag key nanda-domtag">' + esc(dom) + '</span><span class="nanda-chev" aria-hidden="true">' + (open ? '▴' : '▾') + '</span></span>' +
        '</button>' +
        '<p class="nanda-def">' + esc(d.def) + '</p>';
      if (open) {
        h += '<div class="nanda-detail" id="nanda-detail-' + esc(d.id) + '">' +
          '<section class="nanda-sec nanda-sec-factors"><h4>⚡ 관련 요인</h4><ul>' + (d.factors || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' +
          '<div class="nanda-evidence-grid">' +
            '<section class="nanda-sec nanda-sec-obj"><h4>🔍 객관적 사정 근거</h4><ul>' + (d.obj || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' +
            '<section class="nanda-sec nanda-sec-subj"><h4>💬 주관적 사정 근거</h4><ul>' + (d.subj || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' +
          '</div>' +
          '<section class="nanda-sec nanda-sec-goal"><h4>🎯 기대되는 결과 (목표)</h4>' +
            '<div class="nanda-goal-block"><b>단기 목표</b><ol>' + (d.short || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>' +
            '<div class="nanda-goal-block"><b>장기 목표</b><ol>' + (d.long || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>' +
          '</section>' +
          '<section class="nanda-sec nanda-sec-int"><h4>🩺 간호중재 및 이론적 근거</h4><ol class="nanda-int-list">' + ivs(d).map(function (iv) {
            return '<li><p class="nanda-int-t">' + esc(iv.t) + '</p><p class="nanda-int-r"><b>근거</b> ' + esc(iv.r) + '</p></li>';
          }).join('') + '</ol></section>' +
          '<div class="nanda-detail-acts">' +
            '<button type="button" class="btn primary nanda-copy-btn" data-act="nanda-copy" data-id="' + esc(d.id) + '" id="nanda-copy-' + esc(d.id) + '"' + (isGuest() ? ' data-guest-lock="NANDA 간호진단 원클릭 복사"' : '') + '>📋 이 진단 원클릭 복사</button>' +
            '<button type="button" class="btn ghost nanda-close-btn" data-act="nanda-open" data-id="' + esc(d.id) + '" id="nanda-close-' + esc(d.id) + '">접기</button>' +
          '</div>' +
        '</div>';
      }
      return h + '</article>';
    }).join('');
  }

  function chipsHTML() {
    var q = st.q;
    var html = '<div class="nanda-chips" role="group" aria-label="간호진단 영역 필터">' +
      '<button type="button" class="nanda-chip' + (st.domain === 'all' ? ' on' : '') + '" data-act="nanda-domain" data-domain="all" id="nanda-chip-all" aria-pressed="' + (st.domain === 'all') + '">전체 <small>' + DX.length + '</small></button>';
    DOMAINS.forEach(function (d) {
      var n = DX.filter(function (x) { return x.domain === d.key; }).length;
      if (!n) return;
      html += '<button type="button" class="nanda-chip' + (st.domain === d.key ? ' on' : '') + '" data-act="nanda-domain" data-domain="' + esc(d.key) + '" id="nanda-chip-' + esc(d.key) + '" aria-pressed="' + (st.domain === d.key) + '">' + d.ic + ' ' + esc(d.label) + ' <small>' + n + '</small></button>';
    });
    return html + '</div>';
  }

  function html() {
    var guest = isGuest();
    var list = filtered();
    return '<div class="page nanda-page" id="nanda-page" data-view="nanda">' +
      '<header class="card nanda-head">' +
        '<div class="nanda-head-row">' +
          '<a class="icon-btn back" href="#/" id="nanda-back" aria-label="홈으로">←</a>' +
          '<div class="nanda-head-tx"><span class="nanda-kicker">NANDA-I 간호진단</span><h1 id="nanda-title">📝 NANDA 간호진단 · 케이스스터디 도우미</h1></div>' +
          '<span class="tag key nanda-total" id="nanda-total">' + DX.length + '종</span>' +
        '</div>' +
        '<p class="nanda-lead">실습 케이스스터디에 자주 쓰는 핵심 간호진단 ' + DX.length + '종 — 정의 · 관련 요인 · 객관적/주관적 근거 · 단기/장기 목표 · 간호중재 및 이론적 근거를 검색하고 원클릭으로 복사하세요.</p>' +
      '</header>' +
      '<section class="card nanda-search-card" id="nanda-search-card">' +
        '<label class="nfield nanda-search-field"><span>진단명 · 영문명 · 키워드 검색</span>' +
          '<input id="nanda-search" type="search" inputmode="search" autocomplete="off" placeholder="' + (guest ? '로그인 후 검색을 이용할 수 있어요.' : '예: 통증, 호흡, 낙상, 체액, 불안, 지식') + '" value="' + esc(st.q) + '"' + (guest ? ' readonly data-guest-lock="NANDA 간호진단 검색"' : '') + ' aria-label="NANDA 간호진단 검색">' +
        '</label>' +
        chipsHTML() +
        '<p class="nanda-count small muted" id="nanda-count">검색 결과 <b>' + list.length + '</b>종 / 전체 ' + DX.length + '종</p>' +
      '</section>' +
      '<div class="nanda-list" id="nanda-list">' + listHTML() + '</div>' +
      '<p class="ncalc-warn nanda-warn">이 내용은 NANDA-I 정의를 바탕으로 실습·학습용으로 정리한 참고 자료예요. 대상자 사정에 맞게 관련 요인·근거·목표·중재를 개별화하고, 학교·병원 지침과 담당 교수님의 피드백을 함께 확인하세요.</p>' +
    '</div>';
  }

  function refreshList() {
    var list = filtered();
    var listEl = document.getElementById('nanda-list');
    if (listEl) listEl.innerHTML = listHTML();
    var cnt = document.getElementById('nanda-count');
    if (cnt) cnt.innerHTML = '검색 결과 <b>' + list.length + '</b>종 / 전체 ' + DX.length + '종';
    var chips = document.querySelectorAll('.nanda-chip');
    for (var i = 0; i < chips.length; i++) {
      var on = chips[i].getAttribute('data-domain') === st.domain;
      chips[i].classList.toggle('on', on);
      chips[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function onInput(e) {
    var t = e.target;
    if (t && t.id === 'nanda-search') {
      if (isGuest()) { if (window.NS_AUTH && NS_AUTH.guestLock) NS_AUTH.guestLock('NANDA 간호진단 검색'); return true; }
      st.q = t.value;
      refreshList();
      return true;
    }
    return false;
  }

  function onClick(act, t) {
    if (!act || act.indexOf('nanda-') !== 0) return false;
    if (act === 'nanda-domain') {
      var dom = t.getAttribute('data-domain') || 'all';
      st.domain = dom;
      refreshList();
      return true;
    }
    if (act === 'nanda-open') {
      var id = t.getAttribute('data-id') || '';
      st.openId = (st.openId === id) ? '' : id;
      var listEl = document.getElementById('nanda-list');
      if (listEl) listEl.innerHTML = listHTML();
      return true;
    }
    if (act === 'nanda-copy') {
      if (isGuest()) { if (window.NS_AUTH && NS_AUTH.guestLock) NS_AUTH.guestLock('NANDA 간호진단 원클릭 복사'); return true; }
      var cid = t.getAttribute('data-id') || '';
      var dx = null;
      for (var i = 0; i < DX.length; i++) if (DX[i].id === cid) dx = DX[i];
      if (dx) copyText(dxText(dx), '‘' + dx.name + '’ 내용을 클립보드에 복사했어요');
      return true;
    }
    return false;
  }

  function afterRender() {
    /* 스크롤 복원·포커스는 app.js가 처리 */
  }

  function info() {
    var list = filtered();
    var opened = null;
    for (var i = 0; i < DX.length; i++) if (DX[i].id === st.openId) opened = DX[i];
    return {
      total: DX.length, count: list.length, q: st.q, domain: st.domain,
      openId: st.openId, openName: opened ? opened.name : '',
      ids: list.map(function (x) { return x.id; }),
      lastCopied: st.lastCopied, guest: isGuest()
    };
  }

  window.NS_NANDA = {
    html: html, afterRender: afterRender, onInput: onInput, onClick: onClick, info: info,
    copyText: copyText, buildText: dxText, state: st, DX: DX, DOMAINS: DOMAINS,
    _setDomainForTest: function (k) { st.domain = k || 'all'; },
    _setOpenForTest: function (id) { st.openId = id || ''; }
  };
})();
