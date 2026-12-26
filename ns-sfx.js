/* ═══════════════════════════════════════════════════════════════════════
   Rnloom — 전 술기 공용 효과음 모듈 (NS_SFX) · v2.37.0
   ───────────────────────────────────────────────────────────────────────
   · 외부 MP3/오디오 파일 0 — Web Audio API 즉시 합성(초경량·저지연·오프라인/PWA 100% 동작)
   · iOS Safari / Google iOS 앱(GSA/) 정책: 첫 pointerdown·touchstart·click·keydown 에서
     AudioContext 를 만들고 resume() 로 자동 언락. 미지원/차단 환경에서도 예외·콘솔 에러 없이 조용히 무시.
   · 음소거: localStorage 키 `ns.sfx.muted` ('1'/'0'), 기본값 켜짐(false).
     NS_SFX.muted() / NS_SFX.toggle() / NS_SFX.setMuted(bool)
   · 상단 헤더 스피커 버튼: NS_SFX.buttonHTML() 이 반환하는 버튼을 각 모듈 top bar 에 넣는다.
     (class="ns-sfx-btn" · aria-label="효과음 켜기/끄기" · aria-pressed · 🔊/🔇 대응 SVG 아이콘 currentColor)
     한 번 끄면 localStorage 로 전 술기·재방문까지 공통으로 꺼짐.
   · 효과음 프리셋: NS_SFX.play(name, opts) — opts = { volume: 0..1, delay: sec }
       tap, pick, drop, ok, warn, deduct, countdown, fanfare, hyg_scrub, hyg_pump, swab,
       beep_temp, korotkoff, pulse_tick, snap, click_sharp, drip, syringe_pull, syringe_push,
       pour, pill, waste
   · 호출 기록: NS_SFX.stats() → { total, calls:{name:n}, muted, last } · document 'ns-sfx' CustomEvent(detail.name)
   · 이후 07~30번 황금 모듈도 같은 API만 호출하면 즉시 동작:
       <script> sfxBtn() 은 상단 바에 NS_SFX.buttonHTML(), fx('pick') 은 NS_SFX.play('pick') 래퍼.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var VERSION = '2.37.0';
  var LS_KEY = 'ns.sfx.muted';
  var AC = null;
  try { AC = window.AudioContext || window.webkitAudioContext || null; } catch (eAC) { AC = null; }
  var supported = !!AC;

  var ctx = null;
  var master = null;
  var noiseBuf = null;

  var S = { muted: readMuted(), total: 0, calls: {}, last: null };

  function readMuted() {
    try { return window.localStorage.getItem(LS_KEY) === '1'; } catch (e) { return false; }
  }
  function writeMuted(m) {
    try { window.localStorage.setItem(LS_KEY, m ? '1' : '0'); } catch (e) {}
  }

  /* ── 헤더 음소거 버튼 스타일(자체 주입 — 별도 CSS 파일 없음) ── */
  /* v2.37.0 — GSA 844×390 상단 터치 타깃(<44px) 보정: 가시 크기는 그대로 두고 ::after 로 최소 44px 터치 영역을 확보한다.
     · home  → 위쪽 정렬 44×44 (좌우 확장 6px씩)
     · pill(손위생) → 폭은 이미 ≥44px, 높이만 44px 로 확장
     · ns-sfx-btn(음소거) → 오른쪽 정렬 44×44 (기록 버튼과 닿기만 하고 겹침 0)
     · chartbtn(기록·차트) → 오른쪽 8px 여백까지 확장한 44×44 (viewport right 844 이내)
     · rxchip(처방) → 폭 유지, 높이만 44px 확장 (overflow:visible 필요) */
  var SFX_ROOTS = ':is(.vs-root,.po-root,.im-root,.sc-root,.id-root,.v2-root,.bt-root,.ng-root,.stc-root,.fc-root,.en-root,.preop-root,.postop-root,.adm-root,.ppe-root,.ekg-root,.o2-root,.ets-root,.trach-root,.cpr-root,.ecg-root,.bst-root,.wnd-root,.lt-root,.cvc-root,.ct-root,.fhr-root,.nb-root,.tcpr-root,.piv-root)';
  var CSS = '' +
    '.ns-sfx-btn{display:inline-grid;place-items:center;flex:none;width:36px;height:36px;min-width:36px;padding:0;margin:0;' +
    'border-radius:50%;border:1.5px solid currentColor;background:transparent;color:inherit;font:inherit;line-height:1;' +
    'cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;box-sizing:border-box;vertical-align:middle}' +
    '.ns-sfx-btn svg.ns-sfx-ic{display:block;width:19px;height:19px;pointer-events:none;flex:none}' +
    '.ns-sfx-btn svg.ns-sfx-ic-off{display:none}' +
    'html[data-ns-sfx="off"] .ns-sfx-btn svg.ns-sfx-ic-on{display:none}' +
    'html[data-ns-sfx="off"] .ns-sfx-btn svg.ns-sfx-ic-off{display:block}' +
    '.ns-sfx-btn:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.vs-root .ns-sfx-btn{color:var(--vs-ink);background:var(--vs-panel);border-color:var(--vs-line)}' +
    '.po-root .ns-sfx-btn{color:var(--po-ink);background:var(--po-panel);border-color:var(--po-line)}' +
    '.im-root .ns-sfx-btn{color:var(--im-ink);background:var(--im-panel);border-color:var(--im-line)}' +
    '.sc-root .ns-sfx-btn{color:var(--sc-ink);background:var(--sc-panel);border-color:var(--sc-line)}' +
    '.id-root .ns-sfx-btn{color:var(--id-ink);background:var(--id-panel);border-color:var(--id-line)}' +
    '.v2-root .ns-sfx-btn{color:var(--v2-ink);background:var(--v2-panel);border-color:var(--v2-line)}' +
    '.bt-root .ns-sfx-btn{color:var(--bt-ink);background:var(--bt-panel);border-color:var(--bt-line)}' +
    '.ng-root .ns-sfx-btn{color:var(--ng-ink);background:var(--ng-panel);border-color:var(--ng-line)}' +
    '.stc-root .ns-sfx-btn{color:var(--stc-ink);background:var(--stc-panel);border-color:var(--stc-line)}' +
    '.fc-root .ns-sfx-btn{color:var(--fc-ink);background:var(--fc-panel);border-color:var(--fc-line)}' +
    '.en-root .ns-sfx-btn{color:var(--en-ink);background:var(--en-panel);border-color:var(--en-line)}' +
    '.preop-root .ns-sfx-btn{color:var(--preop-ink);background:var(--preop-panel);border-color:var(--preop-line)}' +
    '.postop-root .ns-sfx-btn{color:var(--postop-ink);background:var(--postop-panel);border-color:var(--postop-line)}' +
    '.adm-root .ns-sfx-btn{color:var(--adm-ink);background:var(--adm-panel);border-color:var(--adm-line)}' +
 '.ppe-root .ns-sfx-btn{color:var(--ppe-ink);background:var(--ppe-panel);border-color:var(--ppe-line)}' +
    '.ekg-root .ns-sfx-btn{color:var(--ekg-ink);background:var(--ekg-panel);border-color:var(--ekg-line)}' +
    '.o2-root .ns-sfx-btn{color:var(--o2-ink);background:var(--o2-panel);border-color:var(--o2-line)}' +
    '.ets-root .ns-sfx-btn{color:var(--ets-ink);background:var(--ets-panel);border-color:var(--ets-line)}' +
    '.trach-root .ns-sfx-btn{color:var(--trach-ink);background:var(--trach-panel);border-color:var(--trach-line)}' +
    '.cpr-root .ns-sfx-btn{color:var(--cpr-ink);background:var(--cpr-panel);border-color:var(--cpr-line)}' +
    '.ecg-root .ns-sfx-btn{color:var(--ecg-ink);background:var(--ecg-panel);border-color:var(--ecg-line)}' +
    '.bst-root .ns-sfx-btn{color:var(--bst-ink);background:var(--bst-panel);border-color:var(--bst-line)}' +
    '.wnd-root .ns-sfx-btn{color:var(--wnd-ink);background:var(--wnd-panel);border-color:var(--wnd-line)}' +
    '.lt-root .ns-sfx-btn{color:var(--lt-ink);background:var(--lt-panel);border-color:var(--lt-line)}' +
    '.cvc-root .ns-sfx-btn{color:var(--cvc-ink);background:var(--cvc-panel);border-color:var(--cvc-line)}' +
 '.ct-root .ns-sfx-btn{color:var(--ct-ink);background:var(--ct-panel);border-color:var(--ct-line)}' +
    '.fhr-root .ns-sfx-btn{color:var(--fhr-ink);background:var(--fhr-panel);border-color:var(--fhr-line)}' +
    '.nb-root .ns-sfx-btn{color:var(--nb-ink);background:var(--nb-panel);border-color:var(--nb-line)}' +
    '.tcpr-root .ns-sfx-btn{color:var(--tcpr-ink);background:var(--tcpr-panel);border-color:var(--tcpr-line)}' +
    '.piv-root .ns-sfx-btn{color:var(--piv-ink);background:var(--piv-panel);border-color:var(--piv-line)}' +
    '@media (max-height:480px){.ns-sfx-btn{width:30px;height:30px;min-width:30px}.ns-sfx-btn svg.ns-sfx-ic{width:16px;height:16px}}' +
    /* v2.37.0 — 상단 터치 타깃 44px 확장(가시 크기 유지 · 겹침 0 · 844×390 오버플로 0) */
    '@media (max-height:480px){' +
      SFX_ROOTS + ' [class$="-home"],' + SFX_ROOTS + ' [class$="-pill"],' + SFX_ROOTS + ' [class$="-chartbtn"],' + SFX_ROOTS + ' .ns-sfx-btn,' + SFX_ROOTS + ' [class$="-rxchip"]{position:relative;z-index:3}' +
      SFX_ROOTS + ' [class$="-rxchip"]{overflow:visible}' +
      SFX_ROOTS + ' [class$="-home"]::after,' + SFX_ROOTS + ' [class$="-pill"]::after,' + SFX_ROOTS + ' [class$="-chartbtn"]::after,' + SFX_ROOTS + ' .ns-sfx-btn::after,' + SFX_ROOTS + ' [class$="-rxchip"]::after{content:"";position:absolute;pointer-events:auto}' +
      SFX_ROOTS + ' [class$="-home"]::after{left:50%;top:0;width:44px;height:44px;transform:translateX(-50%)}' +
      SFX_ROOTS + ' [class$="-pill"]::after{left:0;right:0;top:0;height:44px}' +
      SFX_ROOTS + ' .ns-sfx-btn::after{right:0;top:0;width:44px;height:44px}' +
      SFX_ROOTS + ' [class$="-chartbtn"]::after{right:-8px;top:0;width:44px;height:44px}' +
      SFX_ROOTS + ' [class$="-rxchip"]::after{left:0;right:0;top:50%;height:44px;transform:translateY(-50%)}' +
    '}' +
    /* v2.37.0 — 지시문 바 CTA(`*-prep-done`, 예: ‘준비 완료 →’) 터치 히트 영역 ≥44px: 가시 크기·레이아웃은 그대로 두고
       ::after 를 버튼 세로 중앙 기준 44px 높이로 확장한다(가로는 버튼 폭 그대로 ≥61px → 옆 요소·다른 버튼과 겹침 없음). */
    SFX_ROOTS + ' [data-act$="-prep-done"]{position:relative;z-index:4}' +
    SFX_ROOTS + ' [data-act$="-prep-done"]::after{content:"";position:absolute;left:0;right:0;top:50%;height:44px;transform:translateY(-50%);pointer-events:auto}';

  var IC_ON = '<svg class="ns-sfx-ic ns-sfx-ic-on" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M4 9.4h3.3L12 5.6v12.8L7.3 14.6H4z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M15.2 8.7a4.7 4.7 0 0 1 0 6.6M17.9 6.1a8.4 8.4 0 0 1 0 11.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    '</svg>';
  var IC_OFF = '<svg class="ns-sfx-ic ns-sfx-ic-off" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M4 9.4h3.3L12 5.6v12.8L7.3 14.6H4z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M15.6 9.4l4.9 5.2M20.5 9.4l-4.9 5.2" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>' +
    '</svg>';

  function injectStyle() {
    try {
      if (document.getElementById('ns-sfx-style')) return;
      var st = document.createElement('style');
      st.id = 'ns-sfx-style';
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  function applyAttr() {
    try {
      document.documentElement.setAttribute('data-ns-sfx', S.muted ? 'off' : 'on');
    } catch (e) {}
  }

  function syncButtons() {
    applyAttr();
    try {
      var bs = document.querySelectorAll('.ns-sfx-btn');
      for (var i = 0; i < bs.length; i++) {
        bs[i].setAttribute('aria-pressed', S.muted ? 'false' : 'true');
        bs[i].setAttribute('title', S.muted ? '효과음 켜기' : '효과음 끄기');
      }
    } catch (e) {}
  }

  function buttonHTML() {
    return '<button type="button" class="ns-sfx-btn" aria-label="효과음 켜기/끄기" aria-pressed="' +
      (S.muted ? 'false' : 'true') + '" title="' + (S.muted ? '효과음 켜기' : '효과음 끄기') + '">' +
      IC_ON + IC_OFF + '</button>';
  }

  /* ── Web Audio 준비 ── */
  function ensureCtx() {
    if (!supported) return null;
    try {
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.9;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended' && ctx.resume) {
        try {
          var p = ctx.resume();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (er) {}
      }
      return ctx;
    } catch (e) { return null; }
  }

  function getNoise(c) {
    if (!noiseBuf) {
      var len = Math.floor(c.sampleRate * 0.5);
      noiseBuf = c.createBuffer(1, len, c.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return noiseBuf;
  }

  /* ── 합성 헬퍼: tm = 톤, nz = 필터드 노이즈 (at 은 t 기준 상대 초) ── */
  function makeSynth(c, t, k) {
    function tm(o) {
      var at = t + (o.at || 0), dur = o.dur;
      var osc = c.createOscillator(), g = c.createGain();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(o.f0, at);
      if (o.f1 != null && o.f1 !== o.f0) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f1), at + dur);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol), at + (o.att || 0.006));
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      var src = osc;
      if (o.filter) {
        var bq = c.createBiquadFilter();
        bq.type = o.filter.type; bq.frequency.value = o.filter.freq; bq.Q.value = o.filter.q || 0.7;
        src.connect(bq); src = bq;
      }
      src.connect(g); g.connect(master);
      osc.start(at); osc.stop(at + dur + 0.03);
    }
    function nz(o) {
      var at = t + (o.at || 0), dur = o.dur;
      var src = c.createBufferSource(); src.buffer = getNoise(c); src.loop = true;
      var bq = c.createBiquadFilter();
      bq.type = o.type || 'bandpass';
      bq.frequency.setValueAtTime(o.f0, at);
      if (o.f1 != null && o.f1 !== o.f0) bq.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), at + dur);
      bq.Q.value = o.q == null ? 0.9 : o.q;
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol), at + (o.att || 0.01));
      if (o.hold) g.gain.setValueAtTime(Math.max(0.0002, o.vol), at + o.hold);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      src.connect(bq); bq.connect(g); g.connect(master);
      src.start(at); src.stop(at + dur + 0.03);
    }
    return { tm: tm, nz: nz };
  }

  /* ── 임상 맞춤 프리셋 (tm·nz·k=volume) ── */
  var PRESETS = {
    tap: function (tm, nz, k) { tm({ type: 'sine', f0: 1250, f1: 900, dur: 0.055, vol: 0.16 * k, att: 0.004 }); },
    pick: function (tm, nz, k) { tm({ type: 'triangle', f0: 560, f1: 880, dur: 0.075, vol: 0.18 * k, att: 0.005 }); },
    drop: function (tm, nz, k) {
      tm({ type: 'sine', f0: 240, f1: 150, dur: 0.1, vol: 0.24 * k, att: 0.004 });
      nz({ dur: 0.03, vol: 0.08 * k, type: 'lowpass', f0: 700, q: 0.7 });
    },
    ok: function (tm, nz, k) {
      tm({ type: 'sine', f0: 659.25, dur: 0.16, vol: 0.17 * k, att: 0.012 });
      tm({ type: 'triangle', f0: 987.77, dur: 0.26, vol: 0.15 * k, att: 0.012, at: 0.11 });
    },
    warn: function (tm, nz, k) {
      tm({ type: 'triangle', f0: 262, f1: 247, dur: 0.11, vol: 0.2 * k, att: 0.008, filter: { type: 'lowpass', freq: 900, q: 0.6 } });
      tm({ type: 'triangle', f0: 196, f1: 185, dur: 0.16, vol: 0.2 * k, att: 0.008, at: 0.13, filter: { type: 'lowpass', freq: 800, q: 0.6 } });
    },
    deduct: function (tm, nz, k) {
      tm({ type: 'sawtooth', f0: 233, f1: 196, dur: 0.12, vol: 0.13 * k, att: 0.006, filter: { type: 'lowpass', freq: 750, q: 0.7 } });
      tm({ type: 'sawtooth', f0: 175, f1: 147, dur: 0.2, vol: 0.13 * k, att: 0.006, at: 0.14, filter: { type: 'lowpass', freq: 650, q: 0.7 } });
    },
    countdown: function (tm, nz, k) {
      tm({ type: 'sine', f0: 880, dur: 0.07, vol: 0.18 * k, att: 0.004 });
      nz({ dur: 0.02, vol: 0.05 * k, type: 'highpass', f0: 3000, q: 0.7 });
    },
    fanfare: function (tm, nz, k) {
      var fs = [523.25, 659.25, 783.99];
      for (var i = 0; i < 3; i++) {
        var last = i === 2;
        tm({ type: 'triangle', f0: fs[i], dur: last ? 0.34 : 0.14, vol: 0.16 * k, att: 0.012, at: i * 0.11 });
        tm({ type: 'sine', f0: fs[i] * 2, dur: last ? 0.3 : 0.1, vol: 0.05 * k, att: 0.012, at: i * 0.11 });
      }
    },
    hyg_scrub: function (tm, nz, k) { nz({ dur: 0.17, vol: 0.1 * k, type: 'bandpass', f0: 900, f1: 1350, q: 1.1, att: 0.03 }); },
    hyg_pump: function (tm, nz, k) {
      nz({ dur: 0.05, vol: 0.12 * k, type: 'bandpass', f0: 650, q: 0.8, att: 0.008 });
      tm({ type: 'sine', f0: 380, f1: 180, dur: 0.14, vol: 0.13 * k, att: 0.01, at: 0.03 });
    },
    swab: function (tm, nz, k) { nz({ dur: 0.16, vol: 0.09 * k, type: 'bandpass', f0: 1900, f1: 950, q: 0.9, att: 0.03 }); },
    beep_temp: function (tm, nz, k) {
      var ds = [0, 0.17, 0.34];
      for (var i = 0; i < 3; i++) tm({ type: 'square', f0: 2450, dur: 0.075, vol: 0.075 * k, att: 0.004, at: ds[i], filter: { type: 'lowpass', freq: 4200, q: 0.7 } });
    },
    korotkoff: function (tm, nz, k) {
      tm({ type: 'sine', f0: 68, f1: 42, dur: 0.11, vol: 0.42 * k, att: 0.006 });
      nz({ dur: 0.035, vol: 0.07 * k, type: 'lowpass', f0: 240, q: 0.8 });
    },
    pulse_tick: function (tm, nz, k) { tm({ type: 'sine', f0: 760, f1: 620, dur: 0.035, vol: 0.11 * k, att: 0.004 }); },
    snap: function (tm, nz, k) {
      nz({ dur: 0.018, vol: 0.2 * k, type: 'highpass', f0: 2400, q: 0.7, att: 0.002 });
      tm({ type: 'triangle', f0: 1750, f1: 1100, dur: 0.035, vol: 0.16 * k, att: 0.002 });
    },
    click_sharp: function (tm, nz, k) {
      nz({ dur: 0.012, vol: 0.18 * k, type: 'highpass', f0: 3200, q: 0.7, att: 0.001 });
      tm({ type: 'square', f0: 2100, f1: 1500, dur: 0.022, vol: 0.09 * k, att: 0.001 });
    },
    drip: function (tm, nz, k) { tm({ type: 'sine', f0: 1250, f1: 720, dur: 0.075, vol: 0.16 * k, att: 0.004 }); },
    syringe_pull: function (tm, nz, k) {
      nz({ dur: 0.13, vol: 0.06 * k, type: 'bandpass', f0: 700, f1: 1100, q: 1.4, att: 0.03 });
      tm({ type: 'sine', f0: 300, f1: 360, dur: 0.1, vol: 0.045 * k, att: 0.02 });
    },
    syringe_push: function (tm, nz, k) {
      nz({ dur: 0.11, vol: 0.055 * k, type: 'bandpass', f0: 1100, f1: 650, q: 1.3, att: 0.02 });
      tm({ type: 'sine', f0: 340, f1: 260, dur: 0.1, vol: 0.05 * k, att: 0.02 });
    },
    pour: function (tm, nz, k) {
      nz({ dur: 0.32, vol: 0.085 * k, type: 'bandpass', f0: 850, f1: 1250, q: 1.6, att: 0.04, hold: 0.16 });
      tm({ type: 'sine', f0: 520, f1: 660, dur: 0.3, vol: 0.035 * k, att: 0.05 });
    },
    pill: function (tm, nz, k) {
      tm({ type: 'sine', f0: 1750, f1: 1400, dur: 0.03, vol: 0.17 * k, att: 0.002 });
      tm({ type: 'sine', f0: 1500, f1: 1200, dur: 0.035, vol: 0.12 * k, att: 0.002, at: 0.065 });
    },
    waste: function (tm, nz, k) {
      tm({ type: 'sine', f0: 150, f1: 95, dur: 0.1, vol: 0.22 * k, att: 0.005 });
      nz({ dur: 0.04, vol: 0.07 * k, type: 'lowpass', f0: 420, q: 0.8 });
    }
  };

  var NAMES = [];
  try { for (var nk in PRESETS) { if (Object.prototype.hasOwnProperty.call(PRESETS, nk)) NAMES.push(nk); } } catch (eN) {}
  NAMES.sort();

  /* ── 공개 API ── */
  function play(name, opts) {
    try {
      if (!name || typeof name !== 'string' || !Object.prototype.hasOwnProperty.call(PRESETS, name)) return false;
      S.total++;
      S.calls[name] = (S.calls[name] || 0) + 1;
      S.last = name;
      try {
        if (typeof document !== 'undefined' && document.dispatchEvent) {
          var ev = null;
          try { ev = new CustomEvent('ns-sfx', { detail: { name: name } }); }
          catch (e1) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('ns-sfx', false, false, { name: name }); }
          document.dispatchEvent(ev);
        }
      } catch (e2) {}
      if (S.muted) return false;
      if (!supported) return false;
      var c = ensureCtx();
      if (!c) return false;
      if (c.state !== 'running') return true;   /* 아직 언락 전(서스펜드) → 소리만 조용히 건너뜀 */
      var k = (opts && typeof opts.volume === 'number') ? opts.volume : 1;
      var t = c.currentTime + 0.012 + (opts && typeof opts.delay === 'number' ? opts.delay : 0);
      var syn = makeSynth(c, t, k);
      PRESETS[name](syn.tm, syn.nz, k);
      return true;
    } catch (e) { return false; }
  }

  function muted() { return !!S.muted; }

  function setMuted(v) {
    var m = !!v;
    S.muted = m;
    writeMuted(m);
    syncButtons();
    return S.muted;
  }

  function toggle() {
    var next = setMuted(!S.muted);
    if (!next) { try { play('tap'); } catch (e) {} }
    return next;
  }

  function unlock() {
    try { ensureCtx(); } catch (e) {}
  }

  function audioState() {
    try { return ctx ? ctx.state : 'none'; } catch (e) { return 'none'; }
  }

  function stats() {
    return { total: S.total, calls: (function () { var o = {}; for (var k in S.calls) o[k] = S.calls[k]; return o; })(), muted: !!S.muted, last: S.last, supported: supported };
  }

  function resetStats() { S.total = 0; S.calls = {}; S.last = null; }

  window.NS_SFX = {
    version: VERSION,
    presets: NAMES,
    play: play,
    muted: muted,
    setMuted: setMuted,
    toggle: toggle,
    unlock: unlock,
    audioState: audioState,
    stats: stats,
    resetStats: resetStats,
    supported: supported,
    buttonHTML: buttonHTML,
    sync: syncButtons
  };

  /* ── 초기화: 스타일 주입 · attr 동기화 · 언락 · 토글 위임 · 탭 간 동기화 ── */
  try { injectStyle(); } catch (e0) {}
  try { syncButtons(); } catch (e00) {}

  try {
    var onGesture = function () { try { ensureCtx(); } catch (e) {} };
    var evs = ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click'];
    for (var i = 0; i < evs.length; i++) {
      try { window.addEventListener(evs[i], onGesture, { capture: true, passive: true }); }
      catch (e1) { try { window.addEventListener(evs[i], onGesture, true); } catch (e2) {} }
    }
  } catch (eG) {}

  try {
    document.addEventListener('click', function (e) {
      try {
        var t = e.target;
        var b = t && t.closest ? t.closest('.ns-sfx-btn') : null;
        if (!b) return;
        if (e.preventDefault) e.preventDefault();
        if (e.stopPropagation) e.stopPropagation();
        toggle();
      } catch (er) {}
    }, true);
  } catch (eC) {}

  try {
    window.addEventListener('storage', function (e) {
      try {
        if (e && e.key === LS_KEY) {
          S.muted = (e.newValue === '1');
          syncButtons();
        }
      } catch (er) {}
    });
  } catch (eS) {}
})();
