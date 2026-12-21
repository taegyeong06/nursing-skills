  /* ═══════════════════════════════════════════════════════════════
     PixiJS 2D 게임 엔진 렌더러 (v2.4.0 최종 — Three.js 제거, 2D 벡터 스프라이트)
     ─ PIXI.Application(stage) · Container(배경/무대/이펙트) · Sprite · Graphics · Ticker루프 · 트윈 · 파티클
     ═══════════════════════════════════════════════════════════════ */
  function initPixi() {
    if (window.__NS_SIM3D_NO_WEBGL || !window.PIXI) return null;
    try {
      var canvas = M.refs.canvas; var sz = stageSize(); var dpr = Math.min(2, window.devicePixelRatio || 1);
      var app = new PIXI.Application({ view: canvas, width: sz.w, height: sz.h, backgroundColor: 0x0c2024, antialias: true, resolution: dpr, autoDensity: false, powerPreference: 'high-performance' });
      app.ticker.stop();
      app.stage.sortableChildren = true;
      var root = new PIXI.Container(); app.stage.addChild(root);
      var bgC = new PIXI.Container(); var propC = new PIXI.Container(); var fxC = new PIXI.Container();
      root.addChild(bgC); root.addChild(propC); root.addChild(fxC);
      canvas.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); switchToFallback('context-lost'); }, false);
      return { app: app, root: root, bgC: bgC, propC: propC, fxC: fxC, t: 0, par: { x: 0, y: 0, tx: 0, ty: 0 }, live: {}, bursts: [], tweens: [], drops: [], prep: null, texCache: {}, pressPulse: 0 };
    } catch (e) { return null; }
  }
  function ctex(key, w, h, drawFn) {
    var P = M.P; if (P.texCache[key]) return P.texCache[key];
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d');
    try { drawFn(x, w, h); } catch (e) {}
    var t = PIXI.Texture.from(c); P.texCache[key] = t; return t;
  }
  function rr(x, a, b, w, h, r) { r = Math.min(r || 0, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  var OL = '#2f4b57';
  function ink(x, w) { x.strokeStyle = OL; x.lineJoin = 'round'; x.lineCap = 'round'; x.lineWidth = w || 3.4; }

  /* ── 2D 벡터 물품 일러스트(외곽선·음영·디테일) ── */
  function itemTexture(kind) {
    return ctex('it:' + kind, 140, 140, function (x) {
      x.clearRect(0, 0, 140, 140); x.save(); x.translate(70, 70);
      var g;
      if (kind === 'syringe') {
        x.rotate(-0.5);
        ink(x); g = x.createLinearGradient(0, -13, 0, 13); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfe2ec');
        rr(x, -46, -13, 68, 26, 6); x.fillStyle = g; x.fill(); x.stroke();
        x.fillStyle = '#7fd3e6'; rr(x, -42, -8, 40, 16, 3); x.fill();
        x.strokeStyle = '#6a8794'; x.lineWidth = 1.6; for (var i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-36 + i * 10, -13); x.lineTo(-36 + i * 10, -6); x.stroke(); }
        ink(x, 3); x.fillStyle = '#eef5f9'; rr(x, -62, -6, 14, 12, 2); x.fill(); x.stroke();
        x.fillStyle = '#9db6c4'; rr(x, -82, -18, 8, 36, 3); x.fill(); x.stroke();
        x.beginPath(); x.moveTo(-54, 0); x.lineTo(-70, 0); x.stroke();
        x.fillStyle = '#f4a340'; rr(x, 20, -8, 14, 16, 3); x.fill(); x.stroke();
        x.strokeStyle = '#41596a'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(34, 0); x.lineTo(72, 0); x.stroke();
        x.strokeStyle = OL; x.lineWidth = 3.4;
      } else if (kind === 'ivbag') {
        g = x.createLinearGradient(-28, 0, 28, 0); g.addColorStop(0, '#d6effa'); g.addColorStop(.5, '#f2fbff'); g.addColorStop(1, '#a9d6ea');
        ink(x); rr(x, -30, -58, 60, 92, 14); x.fillStyle = g; x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.globalAlpha = .85; rr(x, -20, -34, 40, 24, 4); x.fill(); x.globalAlpha = 1;
        x.strokeStyle = '#4a90d9'; x.lineWidth = 2; for (var j = 0; j < 4; j++) { x.beginPath(); x.moveTo(-22, 2 + j * 8); x.lineTo(-12, 2 + j * 8); x.stroke(); }
        ink(x); x.fillStyle = '#cfe3ee'; rr(x, -9, -66, 18, 10, 3); x.fill(); x.stroke();
        x.beginPath(); x.moveTo(-6, 34); x.quadraticCurveTo(-14, 52, 2, 64); x.stroke();
        x.fillStyle = '#7fc4e8'; x.beginPath(); x.arc(0, -22, 7, 0, 7); x.fill();
      } else if (kind === 'swab') {
        x.rotate(-0.15);
        x.fillStyle = '#ffe9dc'; ink(x); rr(x, -44, -34, 56, 68, 8); x.fill(); x.stroke();
        x.fillStyle = '#f4b8a0'; rr(x, -36, -26, 40, 20, 4); x.fill();
        x.fillStyle = '#ffffff'; rr(x, 4, -30, 42, 60, 8); x.fill(); x.stroke();
        x.fillStyle = '#e8b04a'; rr(x, 8, -34, 34, 10, 4); x.fill(); x.stroke();
        x.fillStyle = '#f7fbfd'; x.beginPath(); x.arc(25, 2, 13, 0, 7); x.fill(); x.stroke();
        x.strokeStyle = '#b8ccd8'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(16, 2); x.lineTo(34, 2); x.stroke();
      } else if (kind === 'tourniquet') {
        x.fillStyle = '#3f74b8'; ink(x); x.beginPath(); x.ellipse(0, 4, 46, 30, -0.15, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#6ea3dd'; x.beginPath(); x.ellipse(-6, -4, 40, 20, -0.15, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#e8eef3'; rr(x, 18, -24, 26, 20, 6); x.fill(); x.stroke();
        x.fillStyle = '#3f74b8'; x.beginPath(); x.arc(31, -14, 5, 0, 7); x.fill();
      } else if (kind === 'catheter') {
        ink(x, 4); x.strokeStyle = '#e9b03a'; x.lineWidth = 9; x.beginPath(); x.moveTo(-40, 24); x.bezierCurveTo(-22, -30, 22, 32, 42, -18); x.stroke();
        x.strokeStyle = '#f8d97a'; x.lineWidth = 4; x.beginPath(); x.moveTo(-40, 24); x.bezierCurveTo(-22, -30, 22, 32, 42, -18); x.stroke();
        ink(x); x.fillStyle = '#5b93c9'; rr(x, -54, 12, 22, 24, 6); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; rr(x, -50, 18, 14, 10, 3); x.fill();
      } else if (kind === 'dressing') {
        x.rotate(0.1);
        ink(x); x.fillStyle = 'rgba(214,242,252,.75)'; rr(x, -44, -36, 88, 72, 10); x.fill(); x.stroke();
        x.strokeStyle = '#8fc7dd'; x.lineWidth = 2; x.setLineDash([6, 5]); rr(x, -32, -25, 64, 50, 6); x.stroke(); x.setLineDash([]);
        x.fillStyle = '#ffffff'; x.globalAlpha = .8; rr(x, -22, -14, 26, 22, 4); x.fill(); x.globalAlpha = 1;
        x.fillStyle = '#d6f2fc'; x.beginPath(); x.arc(26, 20, 8, 0, 7); x.fill();
      } else if (kind === 'gloves') {
        var glove = function (dx, rot) { x.save(); x.translate(dx, 4); x.rotate(rot); ink(x); x.fillStyle = '#9fc6ea'; rr(x, -15, -34, 30, 62, 12); x.fill(); x.stroke();
          x.fillStyle = '#b9d8f2'; for (var f = 0; f < 4; f++) { rr(x, -15 + f * 8, -54 + (f === 1 || f === 2 ? -6 : 0), 7, 28, 3); x.fill(); x.stroke(); }
          rr(x, -26, -6, 9, 26, 4); x.fill(); x.stroke(); x.restore(); };
        glove(-22, 0.14); glove(18, -0.12);
      } else if (kind === 'card') {
        x.rotate(-0.08); ink(x); x.fillStyle = '#ffffff'; rr(x, -44, -30, 88, 60, 8); x.fill(); x.stroke();
        x.fillStyle = '#e5556e'; rr(x, -44, -30, 88, 15, 6); x.fill();
        x.strokeStyle = '#a9bfce'; x.lineWidth = 2.4; for (var c = 0; c < 3; c++) { x.beginPath(); x.moveTo(-34, -4 + c * 10); x.lineTo(30 - c * 12, -4 + c * 10); x.stroke(); }
        x.fillStyle = '#0e9384'; x.beginPath(); x.arc(30, 14, 7, 0, 7); x.fill();
      } else if (kind === 'gauze') {
        ink(x); for (var k = 0; k < 3; k++) { x.fillStyle = ['#ffffff', '#f4faf7', '#e9f3f0'][k]; rr(x, -34 + k * 5, -28 - k * 5, 56, 56, 7); x.fill(); x.stroke(); }
        x.strokeStyle = '#c5d9d4'; x.lineWidth = 1.5; for (var q = 0; q < 4; q++) { x.beginPath(); x.moveTo(-24, -14 + q * 10); x.lineTo(12, -14 + q * 10); x.stroke(); }
      } else if (kind === 'dropper') {
        ink(x); x.fillStyle = '#d9eef8'; rr(x, -16, -26, 32, 54, 9); x.fill(); x.stroke();
        x.fillStyle = '#7fc4e8'; rr(x, -12, 0, 24, 24, 6); x.fill();
        x.fillStyle = '#3d5b6b'; rr(x, -10, -44, 20, 20, 5); x.fill(); x.stroke();
        x.fillStyle = '#7fc4e8'; x.beginPath(); x.moveTo(0, 34); x.quadraticCurveTo(9, 44, 0, 50); x.quadraticCurveTo(-9, 44, 0, 34); x.fill(); x.stroke();
      } else if (kind === 'thermometer') {
        x.rotate(0.5); ink(x); x.fillStyle = '#f4fafc'; rr(x, -12, -50, 24, 90, 10); x.fill(); x.stroke();
        x.fillStyle = '#d7e7ef'; rr(x, -7, -16, 14, 30, 5); x.fill();
        x.fillStyle = '#3c8f8a'; x.beginPath(); x.arc(0, 42, 12, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#173b3a'; rr(x, -9, -44, 18, 18, 4); x.fill();
        x.fillStyle = '#9ff5da'; x.font = 'bold 11px sans-serif'; x.textAlign = 'center'; x.fillText('36', 0, -31);
      } else if (kind === 'cuff') {
        ink(x); x.fillStyle = '#4a6d8c'; rr(x, -42, -26, 54, 46, 8); x.fill(); x.stroke();
        x.fillStyle = '#2f4f6b'; rr(x, -36, -20, 42, 12, 3); x.fill();
        x.strokeStyle = OL; x.lineWidth = 3; x.beginPath(); x.moveTo(10, 8); x.bezierCurveTo(30, 20, 26, 40, 40, 38); x.stroke();
        x.fillStyle = '#e5556e'; x.beginPath(); x.ellipse(42, 36, 13, 16, 0.2, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(26, -4, 10, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(26, -4); x.lineTo(32, -10); x.stroke();
      } else if (kind === 'stethoscope') {
        ink(x, 5); x.strokeStyle = '#3a5568'; x.beginPath(); x.moveTo(-30, -40); x.bezierCurveTo(-46, 4, -20, 40, 6, 34); x.bezierCurveTo(30, 28, 34, -6, 22, -28); x.stroke();
        ink(x); x.fillStyle = '#dfe9ef'; x.beginPath(); x.arc(20, -34, 12, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#9db6c4'; x.beginPath(); x.arc(-30, -40, 7, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.arc(18, -42, 6, 0, 7); x.fill(); x.stroke();
      } else if (kind === 'scissors' || kind === 'forceps') {
        x.rotate(0.35); ink(x); x.fillStyle = '#d7e3ea'; rr(x, -8, -52, 12, 88, 6); x.fill(); x.stroke(); rr(x, 0, -52, 9, 88, 5); x.fill(); x.stroke();
        x.fillStyle = '#9db6c4'; x.beginPath(); x.arc(-2, -48, 9, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#e9f2f6'; rr(x, -20, 20, 26, 26, 8); x.fill(); x.stroke();
      } else if (kind === 'tubing') {
        ink(x, 6); x.strokeStyle = '#9fd0e6'; x.beginPath(); x.arc(0, 0, 38, 0.4, 5.6); x.stroke();
        x.strokeStyle = '#e6f6fc'; x.lineWidth = 2.6; x.beginPath(); x.arc(0, 0, 38, 0.4, 5.6); x.stroke();
        ink(x); x.fillStyle = '#bfe4f6'; rr(x, -50, -12, 20, 26, 6); x.fill(); x.stroke();
      } else if (kind === 'aed') {
        x.rotate(-0.08); ink(x); x.fillStyle = '#f6c945'; rr(x, -40, -34, 80, 68, 12); x.fill(); x.stroke();
        x.strokeStyle = '#b98a0e'; x.lineWidth = 3; x.beginPath(); x.moveTo(6, -22); x.lineTo(-10, 2); x.lineTo(4, 2); x.lineTo(-6, 24); x.stroke();
        x.fillStyle = '#ffffff'; rr(x, 12, -26, 22, 16, 4); x.fill(); x.stroke();
      } else {
        ink(x); g = x.createLinearGradient(-30, -34, 30, 34); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9dde8');
        rr(x, -32, -34, 64, 68, 12); x.fillStyle = g; x.fill(); x.stroke();
        x.fillStyle = '#0e9384'; rr(x, -8, -16, 16, 32, 3); x.fill(); rr(x, -16, -8, 32, 16, 3); x.fill();
      }
      x.restore(); ink(x, 3.4);
    });
  }
  function propTexture(key) {
    return ctex('prop:' + key, ({
      tray: [240, 150], syrup: [280, 110], bed: [320, 170], drip: [190, 360], clamp: [70, 96], gauge: [150, 150], needle: [120, 16],
      flow: [110, 200], suction: [200, 100], balloon: [200, 100], drain: [160, 130], tube: [200, 110], o2ring: [140, 140], orb: [160, 160],
      dispenser: [120, 170], faucet: [190, 140], drop: [28, 34], bubble: [48, 48], sweep: [128, 128], shadow: [120, 44], drape: [260, 170], soap: [100, 70], soapbar: [110, 70]
    })[key] || [140, 140], drawPropTexture(key));
  }
  function drawPropTexture(key) {
    return function (x, w, h) {
      x.clearRect(0, 0, w, h); x.save();
      if (key === 'tray') {
        var g = x.createLinearGradient(0, 10, 0, h - 10); g.addColorStop(0, '#fbfdfe'); g.addColorStop(.45, '#cfdfe8'); g.addColorStop(1, '#8aa2b2');
        ink(x, 5); x.fillStyle = g;
        x.beginPath(); x.moveTo(120, 10); x.bezierCurveTo(196, 10, 234, 34, 234, 64); x.bezierCurveTo(234, 92, 222, 100, 214, 108); x.bezierCurveTo(206, 132, 170, 142, 120, 142); x.bezierCurveTo(70, 142, 34, 132, 26, 108); x.bezierCurveTo(18, 100, 6, 92, 6, 64); x.bezierCurveTo(6, 34, 44, 10, 120, 10); x.closePath(); x.fill(); x.stroke();
        ink(x, 2); x.fillStyle = 'rgba(72,104,124,.32)';
        x.beginPath(); x.moveTo(120, 22); x.bezierCurveTo(182, 22, 216, 40, 216, 64); x.bezierCurveTo(216, 88, 204, 96, 198, 102); x.bezierCurveTo(190, 122, 160, 130, 120, 130); x.bezierCurveTo(80, 130, 50, 122, 42, 102); x.bezierCurveTo(36, 96, 24, 88, 24, 64); x.bezierCurveTo(24, 40, 58, 22, 120, 22); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 3; x.beginPath(); x.moveTo(40, 34); x.quadraticCurveTo(90, 18, 150, 26); x.stroke();
      } else if (key === 'syrup') {
        // 2D 주사기(수평, 바늘 끝이 왼쪽) — 디테일 외곽선·눈금·액체
        var gg = x.createLinearGradient(0, 30, 0, 80); gg.addColorStop(0, '#ffffff'); gg.addColorStop(.5, '#eaf3f8'); gg.addColorStop(1, '#b9d0dd');
        ink(x, 4); x.fillStyle = gg; rr(x, 96, 36, 128, 38, 10); x.fill(); x.stroke();
        x.fillStyle = 'rgba(127,211,200,.85)'; rr(x, 100, 42, 86, 26, 6); x.fill();
        x.strokeStyle = '#5b7a88'; x.lineWidth = 2; for (var i = 0; i < 9; i++) { x.beginPath(); x.moveTo(112 + i * 12, 36); x.lineTo(112 + i * 12, 36 + (i % 2 ? 10 : 15)); x.stroke(); }
        ink(x, 4); x.fillStyle = '#e7f0f6'; rr(x, 224, 26, 14, 58, 4); x.fill(); x.stroke();
        x.fillStyle = '#a9c0ce'; rr(x, 238, 48, 8, 14, 3); x.fill(); x.stroke();
        x.beginPath(); x.moveTo(246, 55); x.lineTo(270, 55); x.stroke();
        x.fillStyle = '#8fa9bb'; rr(x, 270, 30, 9, 50, 4); x.fill(); x.stroke();
        x.fillStyle = (window.__s3dHubCol || '#f4a340'); rr(x, 72, 42, 26, 26, 5); x.fill(); x.stroke();
        x.strokeStyle = '#41596a'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(72, 55); x.lineTo(6, 55); x.stroke();
        x.strokeStyle = '#cfe3ee'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(70, 51); x.lineTo(10, 51); x.stroke();
        // 액체 방울
        x.fillStyle = '#8fd8ff'; x.beginPath(); x.moveTo(20, 72); x.quadraticCurveTo(28, 82, 20, 88); x.quadraticCurveTo(12, 82, 20, 72); x.fill();
      } else if (key === 'bed') {
        ink(x, 4);
        x.fillStyle = '#b9ccd6'; rr(x, 20, 130, 14, 28, 4); x.fill(); x.stroke(); rr(x, 286, 130, 14, 28, 4); x.fill(); x.stroke();
        x.fillStyle = '#e8f1f5'; rr(x, 30, 104, 240, 26, 10); x.fill(); x.stroke();
        x.save(); x.translate(30, 104); x.rotate(-0.52);
        x.fillStyle = '#f4fafc'; rr(x, 0, -26, 130, 26, 10); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; rr(x, 8, -44, 40, 20, 8); x.fill(); x.stroke();
        x.fillStyle = '#f2d8c8'; x.beginPath(); x.arc(30, -50, 14, 0, 7); x.fill(); x.stroke();
        x.restore();
        x.fillStyle = '#9db6c4'; x.beginPath(); x.arc(30, 132, 8, 0, 7); x.fill(); x.stroke();
      } else if (key === 'drip') {
        // 수액백 + 점적통 + 롤러 클램프 홈 + 튜브
        ink(x, 4); var bg = x.createLinearGradient(40, 0, 150, 0); bg.addColorStop(0, '#d6effa'); bg.addColorStop(.5, '#f4fcff'); bg.addColorStop(1, '#a9d8ec');
        x.fillStyle = bg; rr(x, 44, 8, 104, 112, 20); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.globalAlpha = .85; rr(x, 62, 30, 68, 40, 8); x.fill(); x.globalAlpha = 1;
        x.strokeStyle = '#4a90d9'; x.lineWidth = 2.4; for (var u = 0; u < 4; u++) { x.beginPath(); x.moveTo(60, 80 + u * 9); x.lineTo(84, 80 + u * 9); x.stroke(); }
        ink(x, 4); x.fillStyle = '#c9e0ea'; rr(x, 82, 118, 28, 14, 4); x.fill(); x.stroke();
        x.fillStyle = 'rgba(244,250,253,.9)'; rr(x, 70, 132, 52, 120, 16); x.fill(); x.stroke();
        x.fillStyle = '#8fd3f2'; x.beginPath(); x.ellipse(96, 238, 22, 20, 0, 0, 7); x.fill(); x.stroke();
        x.strokeStyle = '#bfe4f6'; x.lineWidth = 9; x.beginPath(); x.moveTo(96, 252); x.quadraticCurveTo(98, 320, 140, 350); x.stroke();
        x.strokeStyle = '#e9f6fc'; x.lineWidth = 4; x.beginPath(); x.moveTo(96, 252); x.quadraticCurveTo(98, 320, 140, 350); x.stroke();
        ink(x, 2); x.fillStyle = '#7fc4e8'; for (var d = 0; d < 4; d++) { x.beginPath(); x.arc(88 + d * 5, 156 + d * 16, 4, 0, 7); x.fill(); }
        x.strokeStyle = OL; x.lineWidth = 4;
      } else if (key === 'clamp') {
        ink(x, 4); x.fillStyle = '#f1f7fa'; rr(x, 8, 6, 54, 84, 14); x.fill(); x.stroke();
        x.fillStyle = '#e1ebf1'; rr(x, 14, 40, 42, 10, 4); x.fill(); x.stroke();
        var cg = x.createLinearGradient(0, 16, 0, 44); cg.addColorStop(0, '#8fc4e6'); cg.addColorStop(1, '#3f74b8');
        x.fillStyle = cg; rr(x, 16, 14, 38, 28, 10); x.fill(); x.stroke();
        x.strokeStyle = '#ffffff'; x.lineWidth = 2.4; for (var k2 = 0; k2 < 4; k2++) { x.beginPath(); x.moveTo(23 + k2 * 8, 18); x.lineTo(23 + k2 * 8, 38); x.stroke(); }
        x.fillStyle = '#e5556e'; x.beginPath(); x.moveTo(35, 46); x.lineTo(41, 56); x.lineTo(29, 56); x.closePath(); x.fill();
      } else if (key === 'gauge') {
        ink(x, 4); x.fillStyle = '#eef5f9'; x.beginPath(); x.arc(75, 75, 64, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(75, 75, 52, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#2f4b57'; for (var t = 0; t < 12; t++) { var a = -Math.PI * 0.75 + t * Math.PI * 1.5 / 11; x.beginPath(); x.arc(75 + Math.cos(a) * 43, 75 + Math.sin(a) * 43, 3, 0, 7); x.fill(); }
        x.fillStyle = '#0e9384'; x.beginPath(); x.arc(75, 75, 7, 0, 7); x.fill();
      } else if (key === 'needle') {
        x.fillStyle = '#c0392b'; x.beginPath(); x.moveTo(6, 8); x.lineTo(116, 4); x.lineTo(116, 12); x.closePath(); x.fill();
      } else if (key === 'flow' || key === 'suction' || key === 'balloon' || key === 'drain' || key === 'tube' || key === 'o2ring') {
        ink(x, 4); x.fillStyle = '#e6f3fa'; rr(x, w * 0.2, h * 0.15, w * 0.6, h * 0.7, 18); x.fill(); x.stroke();
        x.fillStyle = '#9fd0e6'; rr(x, w * 0.32, h * 0.25, w * 0.1, h * 0.5, 6); x.fill(); x.stroke();
        x.fillStyle = '#e5556e'; x.beginPath(); x.arc(w * 0.37, h * 0.42, Math.min(w, h) * 0.07, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#4a90d9'; x.beginPath(); x.arc(w * 0.66, h * 0.5, Math.min(w, h) * 0.13, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w * 0.62, h * 0.46, Math.min(w, h) * 0.04, 0, 7); x.fill();
      } else if (key === 'orb') {
        var og = x.createRadialGradient(64, 54, 10, 80, 80, 76); og.addColorStop(0, '#b9f6ea'); og.addColorStop(.6, '#2fb8a6'); og.addColorStop(1, '#0e6e66');
        ink(x, 5); x.fillStyle = og; x.beginPath(); x.arc(80, 80, 66, 0, 7); x.fill(); x.stroke();
        x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.beginPath(); x.moveTo(52, 82); x.lineTo(72, 102); x.lineTo(110, 60); x.stroke();
      } else if (key === 'dispenser') {
        ink(x, 4); x.fillStyle = '#eef5f9'; rr(x, 26, 54, 68, 108, 16); x.fill(); x.stroke();
        x.fillStyle = '#5bb98c'; rr(x, 38, 20, 44, 44, 12); x.fill(); x.stroke();
        x.fillStyle = '#c9d8e2'; rr(x, 46, 60, 28, 36, 6); x.fill(); x.stroke();
        x.fillStyle = '#9db6c4'; rr(x, 74, 10, 30, 14, 6); x.fill(); x.stroke();
        x.fillStyle = '#0e9384'; x.font = 'bold 16px sans-serif'; x.textAlign = 'center'; x.fillText('✚', 60, 118);
      } else if (key === 'faucet') {
        ink(x, 5); x.fillStyle = '#cfdde6'; rr(x, 70, 0, 34, 70, 10); x.fill(); x.stroke();
        x.fillStyle = '#b9ccd8'; rr(x, 70, 44, 100, 26, 10); x.fill(); x.stroke(); rr(x, 142, 44, 28, 54, 8); x.fill(); x.stroke();
        x.strokeStyle = '#7fc4e8'; x.lineWidth = 6; x.beginPath(); x.moveTo(156, 100); x.lineTo(156, 136); x.stroke();
        x.strokeStyle = '#dff4ff'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(156, 100); x.lineTo(156, 136); x.stroke();
      } else if (key === 'drop') {
        var dg = x.createLinearGradient(0, 2, 0, 30); dg.addColorStop(0, '#d8f4ff'); dg.addColorStop(1, '#4fb6e8');
        x.fillStyle = dg; x.beginPath(); x.moveTo(14, 2); x.quadraticCurveTo(30, 20, 14, 30); x.quadraticCurveTo(-2, 20, 14, 2); x.fill();
      } else if (key === 'bubble') {
        var bgg = x.createRadialGradient(18, 16, 2, 24, 24, 22); bgg.addColorStop(0, 'rgba(255,255,255,.95)'); bgg.addColorStop(.7, 'rgba(200,246,255,.55)'); bgg.addColorStop(1, 'rgba(140,220,250,.25)');
        x.fillStyle = bgg; x.beginPath(); x.arc(24, 24, 21, 0, 7); x.fill();
        x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2; x.beginPath(); x.arc(24, 24, 21, 0, 7); x.stroke();
        x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(16, 16, 4, 0, 7); x.fill();
      } else if (key === 'sweep') {
        var sg = x.createRadialGradient(64, 64, 4, 64, 64, 64); sg.addColorStop(0, 'rgba(255,255,255,.85)'); sg.addColorStop(.4, 'rgba(190,240,255,.35)'); sg.addColorStop(1, 'rgba(160,230,255,0)');
        x.fillStyle = sg; x.fillRect(0, 0, 128, 128);
      } else if (key === 'shadow') {
        var shg = x.createRadialGradient(60, 22, 4, 60, 22, 60); shg.addColorStop(0, 'rgba(11,36,40,.34)'); shg.addColorStop(1, 'rgba(11,36,40,0)');
        x.fillStyle = shg; x.save(); x.translate(0, 0); x.scale(1, 0.37); x.translate(0, 22 / 0.37 - 22); x.beginPath(); x.arc(60, 22, 58, 0, 7); x.fill(); x.restore();
      } else if (key === 'drape') {
        ink(x, 4); var dg2 = x.createLinearGradient(0, 0, 0, h); dg2.addColorStop(0, '#9fd6ee'); dg2.addColorStop(1, '#5aa7d0');
        x.fillStyle = dg2; rr(x, 6, 8, w - 12, h - 16, 16); x.fill(); x.stroke();
        x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; for (var df = 0; df < 4; df++) { x.beginPath(); x.moveTo(30 + df * 56, 16); x.quadraticCurveTo(40 + df * 56, h / 2, 30 + df * 56, h - 16); x.stroke(); }
      } else {
        ink(x, 4); x.fillStyle = '#e8f4f8'; rr(x, 20, 16, w - 40, h - 40, 18); x.fill(); x.stroke();
        x.fillStyle = '#f7c6d0'; rr(x, 36, 28, w - 72, 22, 8); x.fill(); x.stroke();
      }
      x.restore(); ink(x, 3.4);
    };
  }

  /* ── 배경 스프라이트 ── */
  function fillTo(url, holder, cb) {
    getTex(url, function () {});
    var rec = texCache[url];
    if (rec && rec.ready) { cb(rec.tex); return; }
    var img = getImg(url);
    var fire = function () { try { cb(PIXI.Texture.from(img)); } catch (e) {} };
    if (img && img.complete && img.naturalWidth) fire(); else if (img) img.addEventListener('load', fire);
  }
  function pixiBg(name, mode, alpha, tint) {
    var P = M.P; var sz = stageSize(); var A = techAspectSafe(name);
    var sc = mode === 'containZoom' ? Math.min(sz.w / A, sz.h) * (HYG_CFG.zoom || 1.3) : Math.max(sz.w / A, sz.h);
    var dw = A * sc, dh = sc;
    var sp = new PIXI.Sprite(PIXI.Texture.EMPTY); sp.anchor.set(.5); sp.position.set(sz.w / 2, sz.h / 2); sp.width = dw; sp.height = dh; sp.alpha = alpha == null ? 1 : alpha; if (tint != null) sp.tint = tint;
    sp._dw = dw; sp._dh = dh;
    var url = sceneUrl(name);
    var apply = function (t) { sp.texture = t; var A2 = (t.width / t.height) || A; var sc2 = mode === 'containZoom' ? Math.min(sz.w / A2, sz.h) * (HYG_CFG.zoom || 1.3) : Math.max(sz.w / A2, sz.h); sp.width = A2 * sc2; sp.height = sc2; sp._dw = sp.width; sp._dh = sp.height; };
    var rec = texCache[url];
    if (rec && rec.ready && rec.tex && rec.tex.baseTexture && rec.tex.baseTexture.resource && rec.tex.baseTexture.resource.source) { apply(PIXI.Texture.from(rec.tex.baseTexture.resource.source)); }
    else fillTo(url, sp, apply);
    return sp;
  }
  function uvPx(u, v) { var sz = stageSize(); return { x: u * sz.w, y: v * sz.h }; }
  function anchorPx() { var a = curAnchorUV(); return uvPx(a[0], a[1]); }

  /* ── Pixi 월드 빌드 ── */
  function pixiClear() {
    var P = M.P; if (!P) return;
    P.bgC.removeChildren(); P.propC.removeChildren(); P.fxC.removeChildren();
    P.live = {}; P.tweens = []; P.bursts = []; P.drops = []; P.prep = null; P.t = P.t || 0; P.pressPulse = 0;
  }
  function buildPixiWorld() {
    var P = M.P; if (!P) return;
    resizeCanvas();
    pixiClear();
    var sz = stageSize();
    // 배경
    if (S.hyg.open) {
      var hn = HYG_CFG.image || 'handwash_hands';
      P.app.renderer.background.color = 0xb9cdd3;
      var cbg = pixiBg(hn, 'cover', 0.38, 0x9fb6bd); P.bgC.addChild(cbg); P.live.bgCover = cbg;
      var hbg = pixiBg(hn, 'containZoom', 1); P.bgC.addChild(hbg); P.live.bg = hbg;
    } else {
      P.app.renderer.background.color = 0x0c2024;
      var bn = curBgName(); if (bn) { var bgs = pixiBg(bn, 'cover', 1); P.bgC.addChild(bgs); P.live.bg = bgs; }
    }
    var sw2 = new PIXI.Sprite(propTexture('sweep')); sw2.anchor.set(.5); sw2.blendMode = PIXI.BLEND_MODES.ADD; sw2.alpha = 0.16; sw2.scale.set(7); P.bgC.addChild(sw2); P.live.sweep = sw2;
    if (S.phase === 'prep' && !S.hyg.open) buildPixiPrep();
    else if (S.hyg.open) buildPixiHygiene();
    else if (S.phase === 'run') buildPixiRun();
    else if (S.phase === 'done') { var orb = new PIXI.Sprite(propTexture('orb')); orb.anchor.set(.5); var p0 = uvPx(.5, .32); orb.position.set(p0.x, p0.y); orb.width = orb.height = Math.min(sz.w, sz.h) * 0.3; P.propC.addChild(orb); P.live.orb = orb; }
    lastHofPos = 0; paintHotspotPositions();
  }
  function buildPixiPrep() {
    var P = M.P; var sz = stageSize(); var L = prepLayout(); M.layout = L;
    var tc = uvPx(L.tray.cx, L.tray.cy);
    var tray = new PIXI.Sprite(propTexture('tray')); tray.anchor.set(.5); tray.position.set(tc.x, tc.y);
    tray.width = L.tray.rx * 2 * sz.w * 0.98; tray.height = L.tray.ry * 2 * sz.h * 1.02; P.propC.addChild(tray); P.live.tray = tray;
    var glow = new PIXI.Graphics(); glow.beginFill(0x7fe7ff, 0.1); glow.drawEllipse(tc.x, tc.y, L.tray.rx * sz.w * 1.18, L.tray.ry * sz.h * 1.2); glow.endFill(); P.propC.addChild(glow); P.live.trayGlow = glow;
    var prev = S._prevPrep || {}; var nextPrev = {}; var trayIdx = {}; S.trayOrder.forEach(function (idx, k) { trayIdx[idx] = k; });
    P.prep = { items: [], slots: L.slots, traySlots: L.traySlots };
    var baseSize = Math.min(sz.w, sz.h) * 0.165; if (L.portrait) baseSize = Math.min(sz.w * 0.205, sz.h * 0.12);
    S.items.forEach(function (it, i) {
      var inTray = !!S.tray[i], bad = !!S.wrong[i];
      var kind = itemKind(it.name);
      var c = new PIXI.Container();
      var sh = new PIXI.Sprite(propTexture('shadow')); sh.anchor.set(.5); sh.width = baseSize * 1.15; sh.height = baseSize * 0.42; sh.position.y = baseSize * 0.42; c.addChild(sh);
      var sp = new PIXI.Sprite(itemTexture(kind)); sp.anchor.set(.5); sp.width = sp.height = baseSize; c.addChild(sp);
      var uv = inTray ? L.traySlots[(trayIdx[i] || 0) % L.traySlots.length] : L.slots[i];
      var p = uvPx(uv.x, uv.y);
      c.position.set(p.x, p.y);
      var sc = inTray ? 0.62 : 1; c.scale.set(sc);
      if (bad) { c.scale.set(0.85); c.rotation = 0.55; c.x += 10; c.y += 8; sp.tint = 0xffc9cf; }
      if (inTray) { c.x += Math.sin(i * 2.1) * 12; c.y += Math.cos(i * 1.7) * 8; c.rotation = (i % 5 - 2) * 0.18; }
      P.propC.addChild(c);
      var rec = { idx: i, c: c, sp: sp, x: c.x, y: c.y, state: inTray ? 'tray' : bad ? 'wrong' : 'table', bob: (i % 5) * 0.7, base: sc };
      P.prep.items.push(rec); nextPrev[i] = { state: rec.state, x: c.x, y: c.y };
      var pv = prev[i];
      if (inTray && pv && pv.state !== 'tray') {
        var from = { x: pv.x, y: pv.y }, to = { x: c.x, y: c.y }; c.position.set(from.x, from.y); c.scale.set(1);
        P.tweens.push({ t: 0, dur: 0.55, fn: function (k) { var e = easeOut(k); c.x = lerp(from.x, to.x, e); c.y = lerp(from.y, to.y, e) - Math.sin(e * Math.PI) * sz.h * 0.22; c.scale.set(lerp(1, sc, e)); c.rotation = e * 4.2; }, done: function () { c.x = to.x; c.y = to.y; c.scale.set(sc); c.rotation = rec.c.rotation; } });
      } else if (bad && pv && pv.state === 'table') {
        var f2 = { x: pv.x, y: pv.y }, fin = { x: c.x, y: c.y }; c.position.set(f2.x, f2.y);
        P.tweens.push({ t: 0, dur: 0.5, fn: function (k) { if (k < 0.42) { var e1 = easeOut(k / 0.42); c.x = lerp(f2.x, tc.x, e1); c.y = lerp(f2.y, tc.y, e1); } else { var e2 = easeOut((k - 0.42) / 0.58); c.x = lerp(tc.x, fin.x, e2); c.y = lerp(tc.y, fin.y, e2); c.rotation = e2 * 0.55 + Math.sin(e2 * 20) * 0.12; } }, done: function () { c.x = fin.x; c.y = fin.y; c.rotation = 0.55; } });
        pixiBurst('bounce', uv.x, uv.y, 10, 0xff8a8a);
      } else if (pv === undefined) {
        var tp = { x: c.x, y: c.y }; c.alpha = 0; c.position.y = tp.y - 26; c.scale.set(sc * 0.6);
        P.tweens.push({ t: 0, dur: 0.4, fn: function (k) { var e = easeOut(k); c.alpha = e; c.y = lerp(tp.y - 26, tp.y, e); c.scale.set(sc * lerp(0.6, 1, e)); }, done: function () { c.alpha = 1; c.y = tp.y; c.scale.set(sc); } });
      }
    });
    S._prevPrep = nextPrev;
  }
  function buildPixiRun() {
    var P = M.P; var sz = stageSize(); var step = curStep(); if (!step) return; var L = prepLayout(); M.layout = L;
    var ap = anchorPx(); P.live.anchor = ap;
    // 적용된 물품 잔류(토니켓·알콜 소독광·투명 드레싱)
    if (S.app) {
      if (S.app.tourniquet) { var tq = new PIXI.Sprite(itemTexture('tourniquet')); tq.anchor.set(.5); tq.width = tq.height = Math.min(sz.w, sz.h) * 0.22; tq.position.set(ap.x - sz.w * 0.06, ap.y - sz.h * 0.07); P.propC.addChild(tq); P.live.tourniquet = tq; }
      if (S.app.alcohol) { var al = new PIXI.Graphics(); al.beginFill(0x6fdcff, 0.3); al.drawCircle(ap.x, ap.y, Math.min(sz.w, sz.h) * 0.085); al.endFill(); al.blendMode = PIXI.BLEND_MODES.ADD; P.propC.addChild(al); P.live.alcohol = al; }
      if (S.app.dressing) { var dr = new PIXI.Sprite(itemTexture('dressing')); dr.anchor.set(.5); dr.width = dr.height = Math.min(sz.w, sz.h) * 0.2; dr.position.set(ap.x + sz.w * 0.08, ap.y + sz.h * 0.02); P.propC.addChild(dr); P.live.dressing = dr; }
    }
    var v = step.variant || '';
    if (step.type === 'angle') {
      var hubCol = step.mode === 'im' ? '#f4a340' : step.mode === 'id' ? '#e5556e' : step.mode === 'sc' ? '#4a90d9' : step.mode === 'cath' ? '#f4a340' : '#5bb98c';
      window.__s3dHubCol = hubCol;
      var skin = new PIXI.Graphics(); skin.beginFill(0xf7d8cf, 0.32); skin.drawEllipse(ap.x, ap.y, Math.min(sz.w, sz.h) * 0.13, Math.min(sz.w, sz.h) * 0.055); skin.endFill(); P.propC.addChild(skin);
      var syr = new PIXI.Sprite(propTexture('syrup')); syr.anchor.set(0.025, 0.5); syr.position.set(ap.x, ap.y); var sw3 = Math.min(sz.w, sz.h) * 0.5; syr.width = sw3; syr.height = sw3 * 110 / 280; P.propC.addChild(syr); P.live.tool = syr;
    } else if (step.type === 'slider' && step.variant === 'bed') {
      var bg2 = pixiBg('bed_fowler', 'cover', 0, 0xffffff); P.bgC.addChild(bg2); bg2.alpha = 0; P.live.bg2 = bg2;
      var bed = new PIXI.Sprite(propTexture('bed')); bed.anchor.set(.5); var bw = Math.min(sz.w * 0.82, sz.h * 0.68); bed.width = bw; bed.height = bw * 170 / 320; var bp = uvPx(.5, .66); bed.position.set(bp.x, bp.y); P.propC.addChild(bed); P.live.bed = bed;
    } else if (isDripRateStep(step)) {
      var drip = new PIXI.Sprite(propTexture('drip')); drip.anchor.set(.5); var dh2 = Math.min(sz.h * 0.56, sz.w * 1.05); drip.height = dh2; drip.width = dh2 * 190 / 360; var dp2 = uvPx(.52, .52); drip.position.set(dp2.x, dp2.y); P.propC.addChild(drip); P.live.dripSet = drip;
      var clamp = new PIXI.Sprite(propTexture('clamp')); clamp.anchor.set(.5); clamp.width = 46; clamp.height = 62; clamp.position.set(drip.x - drip.width * 0.02, drip.y + drip.height * 0.08); P.propC.addChild(clamp); P.live.clamp = clamp;
      P.live.chamber = { x: drip.x, top: drip.y - drip.height * 0.13, bot: drip.y + drip.height * 0.17, w: drip.width * 0.2 };
      P.live.drops = []; P.dripAcc = 0; P.dripTimes = [];
    } else if (step.type === 'slider') {
      var key = ({ gauge: 'gauge', dial: 'gauge', flow: 'flow', drip: 'drip', syringe: 'syrup', timer: 'gauge', ph: 'clamp', ruler: 'clamp' })[v] || 'gauge';
      var sp = new PIXI.Sprite(propTexture(key)); sp.anchor.set(.5); var base = Math.min(sz.w, sz.h) * 0.32; sp.height = base * (key === 'flow' ? 1.5 : key === 'drip' ? 1.6 : key === 'syrup' ? 0.6 : 1); sp.width = sp.height * (({ gauge: 1, flow: 0.55, drip: 0.53, syrup: 2.5 })[key] || 1); var pp0 = uvPx(.55, .5); sp.position.set(pp0.x, pp0.y); P.propC.addChild(sp); P.live.tool = sp; P.live.toolKey = key;
      if (key === 'gauge') { var nd = new PIXI.Sprite(propTexture('needle')); nd.anchor.set(0.06, 0.5); var nw = base * 0.5; nd.width = nw; nd.height = base * 0.055; nd.position.set(sp.x, sp.y); P.propC.addChild(nd); P.live.needle = nd; }
      if (key === 'syrup') { P.live.liqMask = sp; }
    } else if (step.type === 'hold') {
      var hk = ({ o2: 'flow', drip: 'drip', suction: 'suction', balloon: 'balloon', drain: 'drain', tube: 'tube' })[v] || 'o2ring';
      var ht = new PIXI.Sprite(propTexture(hk)); ht.anchor.set(.5); var hs = Math.min(sz.w, sz.h) * 0.3; ht.height = hs * (hk === 'drip' ? 1.9 : hk === 'flow' ? 1.8 : 1); ht.width = hs * (({ flow: 0.55, drip: 0.53, suction: 2, tube: 1.8 })[hk] || 1); ht.position.set(ap.x, ap.y); P.propC.addChild(ht); P.live.tool = ht;
    } else if (step.type === 'vitals_thermo') {
      var th = new PIXI.Sprite(itemTexture('thermometer')); th.anchor.set(.5); th.width = th.height = Math.min(sz.w, sz.h) * 0.34; th.position.set(ap.x, ap.y); P.propC.addChild(th); P.live.tool = th;
    } else if (step.type === 'gauge_bp') {
      var gb = new PIXI.Sprite(propTexture('gauge')); gb.anchor.set(.5); gb.width = gb.height = Math.min(sz.w, sz.h) * 0.36; gb.position.set(ap.x, ap.y); P.propC.addChild(gb);
      var nd2 = new PIXI.Sprite(propTexture('needle')); nd2.anchor.set(0.06, 0.5); nd2.width = Math.min(sz.w, sz.h) * 0.15; nd2.height = Math.min(sz.w, sz.h) * 0.02; nd2.position.set(ap.x, ap.y); P.propC.addChild(nd2); P.live.needle = nd2;
    } else if (step.type === 'disinfect') {
      var ring = new PIXI.Graphics(); ring.lineStyle(4, 0x7fe7ff, 0.75); ring.beginFill(0x7fe7ff, 0.08); ring.drawCircle(ap.x, ap.y, Math.min(sz.w, sz.h) * 0.27); ring.endFill(); P.propC.addChild(ring); P.live.disRing = ring;
      var pad = new PIXI.Sprite(itemTexture('swab')); pad.anchor.set(.5); pad.width = pad.height = Math.min(sz.w, sz.h) * 0.16; pad.position.set(ap.x, ap.y); P.propC.addChild(pad); P.live.tool = pad;
      var cov = new PIXI.Graphics(); cov.blendMode = PIXI.BLEND_MODES.ADD; P.propC.addChild(cov); P.live.disCov = cov; P.live.disR = Math.min(sz.w, sz.h) * 0.27;
    } else if (step.type === 'drape') {
      var sh2 = new PIXI.Sprite(propTexture('drape')); sh2.anchor.set(.5); sh2.width = sz.w * 0.42; sh2.height = sz.h * 0.34; sh2.position.set(ap.x, ap.y); sh2.alpha = 0.82; P.propC.addChild(sh2); P.live.drape = sh2;
    } else if (step.type === 'hold' && v === 'cpr') {
      // handled below
    }
    if (step.type === 'hold' && v === 'cpr') {
      var hands = new PIXI.Sprite(cprHandsTexture()); hands.anchor.set(.5, 0.62); var hw2 = Math.min(sz.w, sz.h) * 0.42; hands.width = hw2; hands.height = hw2 * 1.12; hands.position.set(ap.x, ap.y); P.propC.addChild(hands); P.live.hands = hands;
      var ringC = new PIXI.Graphics(); P.propC.addChild(ringC); P.live.cprRing = ringC;
      P.live.chestR = Math.min(sz.w, sz.h) * 0.2;
    }
    // 현재 단계 물품 미니 쟁반 (무대 왼쪽 아래)
    var list = S23.trayFor ? S23.trayFor(S.id, step, S.stepIdx, S.steps) : null;
    if (list && list.length) {
      var mt = new PIXI.Sprite(propTexture('tray')); mt.anchor.set(.5); var mw = Math.min(sz.w * 0.26, 150); mt.width = mw; mt.height = mw * 150 / 240; mt.position.set(sz.w * 0.17, sz.h * 0.86); mt.alpha = 0.92; P.propC.addChild(mt); P.live.miniTray = mt;
      list.forEach(function (it, i) { var sp2 = new PIXI.Sprite(itemTexture(itemKind(it[0]))); sp2.anchor.set(.5); sp2.width = sp2.height = mw * 0.36; sp2.position.set(mt.x - mw * 0.26 + i * mw * 0.26, mt.y - 3); P.propC.addChild(sp2); });
    }
  }
  function cprHandsTexture() {
    return ctex('cprhands', 220, 240, function (x, w, h) {
      x.clearRect(0, 0, w, h); ink(x, 4.5);
      var hand = function (dx, rot, fill) {
        x.save(); x.translate(110 + dx, 150); x.rotate(rot);
        x.fillStyle = fill; rr(x, -42, -64, 84, 118, 34); x.fill(); x.stroke();
        for (var f = 0; f < 4; f++) { x.fillStyle = fill; rr(x, -40 + f * 21, -118 + (f === 1 || f === 2 ? -8 : 0), 18, 70, 9); x.fill(); x.stroke(); }
        x.fillStyle = fill; rr(x, -64, -44, 22, 62, 11); x.fill(); x.stroke();
        x.fillStyle = 'rgba(255,255,255,.35)'; rr(x, -26, -50, 22, 80, 11); x.fill();
        x.restore();
      };
      hand(-14, -0.12, '#f4d2bc'); hand(14, 0.12, '#fbe0cd');
      ink(x, 4);
    });
  }
  function buildPixiHygiene() {
    var P = M.P; var sz = stageSize(); var hy = S.hyg; var imgName = HYG_CFG.image || 'handwash_hands';
    var hp = stageFromImgUV(0.56, 0.6, imgName); var hc = uvPx(hp.u, hp.v);
    P.live.bubbles = [];
    for (var i = 0; i < 30; i++) {
      var b = new PIXI.Sprite(propTexture('bubble')); b.anchor.set(.5);
      var ang = i * 2.399, rr2 = Math.sqrt((i + .5) / 30);
      b.position.set(hc.x + Math.cos(ang) * rr2 * sz.w * 0.26, hc.y + Math.sin(ang) * rr2 * sz.h * 0.16);
      var bs = 14 + (i % 5) * 7; b.width = b.height = bs; b.visible = false; P.fxC.addChild(b); P.live.bubbles.push(b);
    }
    if (hy.method === 'gel') {
      var dpx = stageFromImgUV((HYG_CFG.dispenser || [0.885, 0.26])[0], (HYG_CFG.dispenser || [0.885, 0.26])[1], imgName); var dc = uvPx(dpx.u, dpx.v);
      var disp = new PIXI.Sprite(propTexture('dispenser')); disp.anchor.set(.5); var dw2 = sz.w * 0.16; disp.width = dw2; disp.height = dw2 * 170 / 120; disp.position.set(dc.x, dc.y); P.propC.addChild(disp); P.live.disp = disp; P.live.dispY = dc.y;
    } else {
      var fpx = stageFromImgUV((HYG_CFG.faucet || [0.49, 0.27])[0], (HYG_CFG.faucet || [0.49, 0.27])[1], imgName); var fc = uvPx(fpx.u, fpx.v);
      var fauc = new PIXI.Sprite(propTexture('faucet')); fauc.anchor.set(.5); var fw = sz.w * 0.24; fauc.width = fw; fauc.height = fw * 140 / 190; fauc.position.set(fc.x, fc.y); fauc.alpha = 0.0; P.propC.addChild(fauc);
      P.live.stream = [];
      for (var s2 = 0; s2 < 14; s2++) { var dr = new PIXI.Sprite(propTexture('drop')); dr.anchor.set(.5); dr.width = 12; dr.height = 16; dr.position.set(fc.x + Math.sin(s2 * 2.1) * 12, fc.y + (s2 * 16) % 110); dr.alpha = 0.85; dr.visible = false; P.fxC.addChild(dr); P.live.stream.push(dr); }
    }
  }

  /* ── Pixi 파티클·충격파 ── */
  function pixiBurst(kind, u, v, n, color) {
    var P = M.P; if (!P) return; var p = uvPx(u, v);
    var col = color || 0xbfefff; var sz = stageSize();
    for (var i = 0; i < n; i++) {
      var s = new PIXI.Sprite(propTexture('bubble')); s.anchor.set(.5); var sc = 8 + Math.random() * 12; s.width = s.height = sc; s.tint = col; s.alpha = 0.9;
      s.position.set(p.x, p.y); P.fxC.addChild(s);
      P.bursts.push({ s: s, vx: (Math.random() - .5) * sz.w * 0.9, vy: (Math.random() - .6) * sz.h * 0.7, life: 0, max: 0.5 + Math.random() * 0.4 });
    }
  }
  function pixiShock() {
    var P = M.P; if (!P) return; var ap = anchorPx();
    var g = new PIXI.Graphics(); g.position.set(ap.x, ap.y); P.fxC.addChild(g);
    P.tweens.push({ t: 0, dur: 0.45, fn: function (k) { g.clear(); g.lineStyle(5, 0x8fe9ff, 0.85 * (1 - k)); g.drawCircle(0, 0, Math.min(stageSize().w, stageSize().h) * (0.11 + k * 0.2)); }, done: function () { P.fxC.removeChild(g); g.destroy(); } });
  }

  /* ── Pixi 프레임 렌더 (60fps 루프) ── */
  function renderPixi(now, dt) {
    var P = M.P; if (!P) return; P.t += dt; var sz = stageSize(); var lv = P.live;
    P.par.x += (P.par.tx - P.par.x) * Math.min(1, dt * 5); P.par.y += (P.par.ty - P.par.y) * Math.min(1, dt * 5);
    var px = P.par.x, py = P.par.y;
    if (lv.bg) { lv.bg.position.x = sz.w / 2 - px * (S.hyg.open ? 6 : 12); lv.bg.position.y = sz.h / 2 + py * (S.hyg.open ? 4 : 8); }
    if (lv.bg2) lv.bg2.position.x = sz.w / 2 - px * 12;
    if (lv.bgCover) { lv.bgCover.position.x = sz.w / 2 - px * 8; lv.bgCover.position.y = sz.h / 2 + py * 6; }
    if (lv.sweep) { lv.sweep.position.set(sz.w * (0.5 + Math.sin(P.t * 0.45) * 0.38) - px * 20, sz.h * (0.36 + Math.cos(P.t * 0.33) * 0.14) + py * 12); lv.sweep.alpha = 0.13 + Math.sin(P.t * 0.9) * 0.05; }
    for (var i = P.tweens.length - 1; i >= 0; i--) { var tw = P.tweens[i]; tw.t += dt; var k = Math.min(1, tw.t / tw.dur); try { tw.fn(k); } catch (e) {} if (k >= 1) { if (tw.done) try { tw.done(); } catch (e) {} P.tweens.splice(i, 1); } }
    for (var bi = P.bursts.length - 1; bi >= 0; bi--) { var b = P.bursts[bi]; b.life += dt; var kb = b.life / b.max; b.s.x += b.vx * dt; b.s.y += b.vy * dt; b.vy += sz.h * 0.9 * dt; b.s.alpha = Math.max(0, 0.9 * (1 - kb)); b.s.rotation += dt * 3; if (kb >= 1) { try { P.fxC.removeChild(b.s); b.s.destroy(); } catch (e) {} P.bursts.splice(bi, 1); } }
    // ── 준비 단계 ──
    if (S.phase === 'prep' && !S.hyg.open && P.prep) {
      var dragIdx = M.prepDrag ? M.prepDrag.idx : -1;
      P.prep.items.forEach(function (it) {
        var c = it.c; var tx = it.x, ty = it.y, tr = c.rotation, ts = it.state === 'tray' ? 0.62 : 1;
        if (it.idx === dragIdx && M.dragPos) { var dp = uvPx(M.dragPos.x, M.dragPos.y); tx = dp.x; ty = dp.y - 8; ts = 1.22; tr = 0.12; }
        else if (it.state === 'table') { ty += Math.sin(P.t * 2.1 + it.bob) * 3.5; tr = Math.sin(P.t * 1.3 + it.bob) * 0.05; }
        else if (it.state === 'tray') { tr = Math.sin(P.t * 1.1 + it.bob) * 0.07; ty += Math.sin(P.t * 1.6 + it.bob) * 1.5; }
        c.x += (tx - c.x) * Math.min(1, dt * 16); c.y += (ty - c.y) * Math.min(1, dt * 14);
        if (it.idx === dragIdx) { c.scale.set(c.scale.x + (ts - c.scale.x) * Math.min(1, dt * 14)); c.rotation = tr; }
      });
      if (lv.tray) lv.tray.y += ((lv.tray._y0 || (lv.tray._y0 = lv.tray.y)) - lv.tray.y) * 0.2 + Math.sin(P.t * 1.4) * 0.06;
      if (lv.trayGlow) { var hov = dragIdx >= 0 && M.dragPos && inTrayUV(M.dragPos); lv.trayGlow.alpha = hov ? 0.7 + Math.sin(P.t * 8) * 0.2 : 0.25; }
    }
    // ── 실행 단계 ──
    if (S.phase === 'run' && !S.hyg.open) {
      var st = curStep(); var g = S.gfx || {}; var land = sz.w > sz.h * 1.05;
      if (st && st.type === 'angle' && lv.tool) {
        var ang = (g.angle == null ? 45 : g.angle) * Math.PI / 180; var dep = (g.depth || 0) / 100;
        var baseRot = -0.5; // 텍스처 자체가 -0.5rad 기울어져 있음 → 0°=수평
        lv.tool.rotation = baseRot - ang; lv.tool.pivot.set(0.025 * lv.tool.width, 0.5 * lv.tool.height);
        lv.tool.position.set(lv.anchor.x - Math.cos(ang) * dep * sz.w * 0.09, lv.anchor.y + Math.sin(ang) * dep * sz.w * 0.09);
      }
      if (st && st.type === 'slider' && st.variant === 'bed') {
        var deg = clamp(g.sliderVal == null ? 0 : g.sliderVal, 0, 90);
        if (lv.bed) lv.bed.rotation = -deg * Math.PI / 180 * 0.55;
        if (lv.bg2) lv.bg2.alpha = clamp((deg - 15) / 45, 0, 1);
      }
      if (st && isDripRateStep(st) && lv.clamp) {
        var sv2 = g.sliderVal == null ? sliderInitial(st) : g.sliderVal; var ppR = clamp((sv2 - st.min) / Math.max(1e-6, st.max - st.min), 0, 1);
        lv.clamp.y = lv.clamp._y0 || (lv.clamp._y0 = lv.clamp.y); lv.clamp.y = lv.clamp._y0 + (0.5 - ppR) * lv.clamp.height * 0.55;
        var gtt = Math.max(1, +sv2 || 1); var interval = 60 / gtt; P.dripAcc = (P.dripAcc || 0) + dt; var guard = 0;
        while (P.dripAcc >= interval && guard++ < 8) {
          P.dripAcc -= interval; S.gfx.dropCount = (S.gfx.dropCount || 0) + 1; P.dripTimes.push(now); if (P.dripTimes.length > 6) P.dripTimes.shift();
          if (P.dripTimes.length >= 2) { var span = P.dripTimes[P.dripTimes.length - 1] - P.dripTimes[0]; S.gfx.measuredGtt = 60000 / (span / (P.dripTimes.length - 1)); }
          var c0 = lv.chamber; var dr0 = new PIXI.Sprite(propTexture('drop')); dr0.anchor.set(.5); dr0.width = c0.w * 0.5; dr0.height = c0.w * 0.62; dr0.position.set(c0.x, c0.top + c0.w * 0.18); P.fxC.addChild(dr0); P.drops.push({ s: dr0, v: 0, y: 0, yEnd: c0.bot - (c0.top + c0.w * 0.18) });
        }
        for (var di = P.drops.length - 1; di >= 0; di--) { var dd = P.drops[di]; dd.v += dt * sz.h * 0.9; dd.y += dd.v * dt; dd.s.y += dd.v * dt; if (dd.y >= dd.yEnd) { try { P.fxC.removeChild(dd.s); dd.s.destroy(); } catch (e) {} P.drops.splice(di, 1); } }
        if (P.dripHudT == null || P.t - P.dripHudT > 0.1) { P.dripHudT = P.t; syncDripDom(st); }
      }
      if (st && st.type === 'slider' && st.variant !== 'bed' && !isDripRateStep(st) && lv.tool) {
        var sv3 = g.sliderVal == null ? st.min : g.sliderVal; var p2 = clamp((sv3 - st.min) / Math.max(1e-6, st.max - st.min), 0, 1);
        if (lv.needle) lv.needle.rotation = -Math.PI * 0.75 + p2 * Math.PI * 1.5;
        if (lv.toolKey === 'flow') lv.tool.scale.y = lv.tool._sy || (lv.tool._sy = lv.tool.scale.y);
        lv.tool.scale.x = (lv.tool._sx || (lv.tool._sx = lv.tool.scale.x)) * (0.96 + Math.sin(P.t * 1.1) * 0.03);
      }
      if (st && st.type === 'hold' && lv.tool) {
        var val = g.val || 0; var p3 = clamp(val / Math.max(1e-6, st.scaleMax), 0, 1);
        var sy0 = lv.tool._sy || (lv.tool._sy = lv.tool.scale.y), sx0 = lv.tool._sx || (lv.tool._sx = lv.tool.scale.x);
        lv.tool.scale.set(sx0 * (1 + p3 * 0.06 + Math.sin(P.t * 14) * 0.015 * (g.holding ? 2 : 0.3)), sy0 * (1 + p3 * 0.12));
        lv.tool.rotation = Math.sin(P.t * 1.4) * 0.04;
      }
      if (st && st.type === 'vitals_thermo' && lv.tool) { lv.tool.rotation = 0.2 + Math.sin(P.t * 2) * 0.05; lv.tool.y = lv.anchor.y - (g.val || 0) * sz.h * 0.08; }
      if (st && st.type === 'gauge_bp' && lv.needle) { var p4 = g.phase === 'measuring' ? (g.bpP != null ? g.bpP : 220) : 0; lv.needle.rotation = -Math.PI * 0.75 + (p4 / 300) * Math.PI * 1.5; }
      if (st && st.type === 'disinfect' && lv.tool) {
        var pts = g.points || []; var lastP = pts[pts.length - 1];
        var R2 = lv.disR || sz.w * 0.2;
        if (lastP) { var tx3 = lv.anchor.x + (lastP.x - 0.5) * R2 * 2 / 0.42 * 0.16, ty3 = lv.anchor.y + (lastP.y - 0.5) * R2 * 2 / 0.42 * 0.16; lv.tool.x += (tx3 - lv.tool.x) * 0.3; lv.tool.y += (ty3 - lv.tool.y) * 0.3; }
        lv.tool.rotation = P.t * 2 + (g.cov || 0) * 4;
        if (lv.disCov) { lv.disCov.clear(); lv.disCov.lineStyle(Math.max(6, R2 * 0.12), 0x7fe7ff, 0.42); pts.slice(-140).forEach(function (pt) { if (pt.x < 0 || pt.x > 1 || pt.y < 0 || pt.y > 1) return; lv.disCov.beginFill(0x7fe7ff, 0.16); lv.disCov.drawCircle(lv.anchor.x + (pt.x - 0.5) * R2 * 2 / 0.42 * 0.16, lv.anchor.y + (pt.y - 0.5) * R2 * 2 / 0.42 * 0.16, R2 * 0.14); lv.disCov.endFill(); }); }
      }
      if (st && st.type === 'hold' && st.variant === 'cpr' && lv.hands) {
        if (P.pressPulse > 0) P.pressPulse = Math.max(0, P.pressPulse - dt * 4.2);
        lv.hands.y = lv.anchor.y + P.pressPulse * sz.h * 0.035; lv.hands.scale.y = (lv.hands._sy || (lv.hands._sy = lv.hands.scale.y)) * (1 - P.pressPulse * 0.04);
        if (lv.cprRing) { lv.cprRing.clear(); var pul = P.pressPulse; lv.cprRing.lineStyle(3 + pul * 5, 0x8fe9ff, 0.25 + pul * 0.6); lv.cprRing.drawCircle(lv.anchor.x, lv.anchor.y, (lv.chestR || sz.w * 0.2) * (1 + (1 - pul) * 0.3)); lv.cprRing.lineStyle(2, 0xffffff, 0.35); lv.cprRing.drawCircle(lv.anchor.x, lv.anchor.y, (lv.chestR || sz.w * 0.2) * 0.75); }
      }
      if (st && st.type === 'drape' && lv.drape) { lv.drape.rotation = Math.sin(P.t * 1.2) * 0.02; }
    }
    // ── 손위생 ──
    if (S.hyg.open) {
      var hy = S.hyg; var prog = hy.prog || 0; var rubbing = hy.phase === 'rub';
      if (lv.bubbles) lv.bubbles.forEach(function (bb, i) { bb.visible = (hy.phase === 'rub' || hy.phase === 'rinse') && ((i + 1) / lv.bubbles.length) <= Math.max(0.1, prog * 1.1); if (bb.visible) { bb.x += Math.cos(P.t * 2.2 + i * 1.7) * 0.5 + (rubbing ? Math.sin(P.t * 12 + i) * 1.6 : 0); bb.y += Math.sin(P.t * 2.8 + i * 1.3) * 0.45; bb.rotation += dt * 0.6; bb.alpha = 0.75 + Math.sin(P.t * 5 + i) * 0.2; } });
      if (lv.disp) { var pk = hy._pumpT ? Math.min(1, hy._pumpT / 0.06) : 0; lv.disp.y = (lv.dispY || lv.disp.y) + pk * 6; lv.disp.rotation = Math.sin(P.t * 2) * 0.03; }
      if (lv.stream) lv.stream.forEach(function (dr, i) { dr.visible = hy.method === 'soap' && (hy.phase === 'rinse' || hy.phase === 'rub'); if (dr.visible) { dr.y += dt * (160 + (i % 4) * 30); if (dr.y > sz.h * 0.62) dr.y = sz.h * 0.22; dr.alpha = hy.phase === 'rinse' ? 0.9 : 0.45; } });
    }
    if (S.phase === 'done' && lv.orb) { lv.orb.rotation = Math.sin(P.t * 1.3) * 0.08; lv.orb.y = uvPx(.5, .32).y + Math.sin(P.t * 2) * 5; }
    P.app.renderer.render(P.app.stage);
  }
  function pixiPickItem(uv) {
    if (!M.P || !M.P.prep) return null; var sz = stageSize(); var x = uv.u * sz.w, y = uv.v * sz.h; var best = null, bd = 1e9;
    M.P.prep.items.forEach(function (it) { if (it.state !== 'table') return; var sp = uvPx(it.slot ? it.slot.x : 0, it.slot ? it.slot.y : 0); });
    var L = M.layout || prepLayout(); var thresh = Math.max(34, Math.min(sz.w, sz.h) * 0.085);
    M.P.prep.items.forEach(function (it) { if (it.state !== 'table') return; var sl = L.slots[it.idx]; if (!sl) return; var sx = sl.x * sz.w, sy = sl.y * sz.h; var d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; best = it.idx; } });
    return bd <= thresh ? best : null;
  }
