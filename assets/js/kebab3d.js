/* 3D-кебаб на первом экране.
   Пчела прилетает и обматывает кебаб полосатой бумагой (жёлтый/чёрный — как её брюшко),
   потом кебаб раскрывается там, где курсор, и показывает начинку в разрезе. */
(function () {
  'use strict';

  var T = window.THREE, D = window.HB_DATA, SEC = window.HBSection;
  var stage = document.getElementById('stage');
  var canvas = document.getElementById('kebab-canvas');
  var labelsEl = document.getElementById('cut-labels');
  var leadersEl = document.getElementById('cut-leaders');
  if (!stage || !canvas) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = Math.PI * 2;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var damp = function (a, b, k, dt) { return lerp(a, b, 1 - Math.exp(-k * dt)); };

  var api = {
    variant: 'classic', lang: document.documentElement.lang === 'ro' ? 'ro' : 'ru',
    isOpen: false, ready: false, onChange: null
  };
  window.HBKebab = api;

  /* ---------- разрез (2D) ---------- */
  var secCanvas = document.createElement('canvas');
  secCanvas.width = secCanvas.height = 1024;
  var anchors = {};
  var SEEDS = { classic: 11, mexican: 23, francesco: 37, crispy: 41, bigbee: 53 };
  function paintSection() {
    anchors = SEC.draw(secCanvas, D.cuts[api.variant].ing, SEEDS[api.variant] || 7);
  }
  paintSection();

  /* ---------- WebGL или запасной вариант ---------- */
  var renderer = null;
  try {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { renderer = null; }

  if (!renderer) { fallback(); return; }

  function fallback() {
    stage.classList.add('no-webgl');
    var img = document.createElement('canvas');
    img.width = img.height = 1024;
    img.className = 'cut-fallback';
    img.setAttribute('aria-hidden', 'true');
    stage.appendChild(img);
    function copy() { img.getContext('2d').clearRect(0, 0, 1024, 1024); img.getContext('2d').drawImage(secCanvas, 0, 0); }
    copy();
    api.ready = true; api.isOpen = true;
    api.setVariant = function (id) { if (!D.cuts[id]) return; api.variant = id; paintSection(); copy(); notify(); };
    api.setOpen = function () {}; api.toggle = function () {}; api.setLang = function (l) { api.lang = l; };
    api.show = function (id) { api.setVariant(id); };
  }

  if ('ColorManagement' in T && 'legacyMode' in T.ColorManagement) T.ColorManagement.legacyMode = false;
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.localClippingEnabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  var maxAniso = renderer.capabilities.getMaxAnisotropy();

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(30, 1, 0.1, 100);

  /* мягкое окружение для бликов */
  (function () {
    var env = new T.Scene();
    var g = new T.SphereGeometry(20, 32, 16);
    var cols = [];
    var p = g.attributes.position;
    var top = new T.Color('#FFFBEA'), mid = new T.Color('#FFE58A'), bot = new T.Color('#6B4E12');
    for (var i = 0; i < p.count; i++) {
      var y = p.getY(i) / 20, c = new T.Color();
      if (y > 0) c.copy(mid).lerp(top, y); else c.copy(mid).lerp(bot, -y);
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    env.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    var box = new T.Mesh(new T.PlaneGeometry(14, 6), new T.MeshBasicMaterial({ color: 0xffffff }));
    box.position.set(6, 12, 8); box.lookAt(0, 0, 0); env.add(box);
    var pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.04).texture;
    pm.dispose();
  })();

  scene.add(new T.HemisphereLight(0xFFF4D6, 0x7A5A1E, 0.55));
  var key = new T.DirectionalLight(0xFFF0D2, 1.5); key.position.set(4, 6, 6); scene.add(key);
  var fillL = new T.DirectionalLight(0xFFE39A, 0.45); fillL.position.set(-6, 1, 4); scene.add(fillL);
  var rim = new T.DirectionalLight(0xFFFFFF, 0.8); rim.position.set(-2, 5, -6); scene.add(rim);

  /* ---------- форма кебаба ---------- */
  var L = 3.6, R = 0.62, Y0 = -L / 2, Y1 = L / 2;
  var YB = Y0 + 0.3, YS = Y0 + 1.36, TURNS = 4.5; // бумага: от стаканчика до YS
  var C_MIN = YS + 0.22, C_MAX = Y1 - 0.42;

  function radiusAt(y) {
    var t = (y - Y0) / L;
    if (t <= 0 || t >= 1) return 0;
    var r = R, k;
    if (t < 0.1) { k = t / 0.1; r = R * Math.sqrt(1 - (1 - k) * (1 - k)); }
    else if (t > 0.86) { k = (t - 0.86) / 0.14; r = R * Math.sqrt(Math.max(0, 1 - k * k)); }
    return r * (1 + 0.035 * Math.sin(t * Math.PI));
  }
  function bump(phi, y) {
    var d = phi - y * 1.25 - 0.8; d = ((d % TAU) + TAU) % TAU;
    var seam = 0.016 * Math.min(1, d / 0.1);       // край свёрнутого лаваша
    return 0.02 * Math.sin(phi * 3 + y * 1.7) + 0.011 * Math.sin(phi * 7 - y * 3.1) +
           0.006 * Math.sin(phi * 13 + y * 5) + seam;
  }
  function rimRadius(phi, y) { var r = radiusAt(y); return r + bump(phi, y) * (r / R); }

  function lavashTexture() {
    var S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S;
    var g = cv.getContext('2d'), r = SEC.rng(5);
    g.fillStyle = '#D9AE6C'; g.fillRect(0, 0, S, S);
    function wrapX(x, w, fn) { fn(x); if (x < w) fn(x + S); if (x > S - w) fn(x - S); }
    var i;
    for (i = 0; i < 240; i++) {
      var x = r() * S, y = r() * S, rad = 25 + r() * 100, light = r() < 0.55;
      wrapX(x, rad, function (xx) {
        var gr = g.createRadialGradient(xx, y, 0, xx, y, rad);
        gr.addColorStop(0, light ? 'rgba(240,212,155,.2)' : 'rgba(170,112,45,.26)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(xx - rad, y - rad, rad * 2, rad * 2);
      });
    }
    // следы гриль-пресса: короткие размытые полосы, а не сплошные линии
    for (i = 0; i < 70; i++) {
      var gx = r() * S, gy = r() * S, gl = 60 + r() * 140;
      wrapX(gx, gl, function (xx) {
        g.save(); g.translate(xx, gy); g.rotate(0.42);
        var lg = g.createLinearGradient(0, -gl / 2, 0, gl / 2);
        lg.addColorStop(0, 'rgba(120,68,22,0)'); lg.addColorStop(0.5, 'rgba(120,68,22,.42)'); lg.addColorStop(1, 'rgba(120,68,22,0)');
        g.fillStyle = lg; g.fillRect(-5, -gl / 2, 10, gl);
        g.restore();
      });
    }
    // подпалины
    for (i = 0; i < 520; i++) {
      var sx = r() * S, sy = r() * S, sr = 2 + r() * 13, a = 0.22 + r() * 0.45;
      wrapX(sx, sr, function (xx) {
        g.fillStyle = 'rgba(128,72,24,' + a.toFixed(2) + ')';
        g.beginPath(); g.ellipse(xx, sy, sr, sr * (0.6 + r() * 0.5), r() * 3, 0, TAU); g.fill();
        if (sr > 8) { g.fillStyle = 'rgba(85,45,14,.4)'; g.beginPath(); g.arc(xx, sy, sr * 0.4, 0, TAU); g.fill(); }
      });
    }
    for (i = 0; i < 900; i++) { g.fillStyle = 'rgba(255,250,235,.45)'; g.fillRect(r() * S, r() * S, 1.5, 1.5); }
    var tex = new T.CanvasTexture(cv);
    tex.encoding = T.sRGBEncoding; tex.wrapS = T.RepeatWrapping; tex.anisotropy = maxAniso;
    return tex;
  }

  var lavTex = lavashTexture();
  var pts = [], NP = 150, i;
  for (i = 0; i <= NP; i++) { var yy = Y0 + (L * i) / NP; pts.push(new T.Vector2(Math.max(radiusAt(yy), 0.0005), yy)); }
  var kebabGeo = new T.LatheGeometry(pts, 160, Math.PI, TAU);
  (function () {
    var p = kebabGeo.attributes.position;
    for (var j = 0; j < p.count; j++) {
      var x = p.getX(j), y = p.getY(j), z = p.getZ(j), r0 = Math.hypot(x, z);
      if (r0 < 1e-3) continue;
      var r1 = r0 + bump(Math.atan2(x, z), y) * (r0 / R);
      p.setX(j, (x * r1) / r0); p.setZ(j, (z * r1) / r0);
    }
    kebabGeo.computeVertexNormals();
  })();

  function lavashMat(plane) {
    return new T.MeshStandardMaterial({
      map: lavTex, bumpMap: lavTex, bumpScale: 0.014, roughness: 0.88, metalness: 0,
      envMapIntensity: 0.38, side: T.DoubleSide, clippingPlanes: [plane]
    });
  }
  var planeLow = new T.Plane(), planeUp = new T.Plane();
  var matLow = lavashMat(planeLow), matUp = lavashMat(planeUp);

  /* крышка среза */
  var secTex = new T.CanvasTexture(secCanvas);
  secTex.encoding = T.sRGBEncoding; secTex.anisotropy = maxAniso;
  var CAP_N = 160;
  var capGeo = new T.BufferGeometry();
  var capPos = new Float32Array((CAP_N + 2) * 3), capUV = new Float32Array((CAP_N + 2) * 2), capNor = new Float32Array((CAP_N + 2) * 3);
  for (i = 0; i < CAP_N + 2; i++) capNor[i * 3 + 1] = 1;
  var capIdx = [];
  for (i = 0; i < CAP_N; i++) capIdx.push(0, i + 1, i + 2);
  capGeo.setIndex(capIdx);
  capGeo.setAttribute('position', new T.BufferAttribute(capPos, 3));
  capGeo.setAttribute('uv', new T.BufferAttribute(capUV, 2));
  capGeo.setAttribute('normal', new T.BufferAttribute(capNor, 3));
  var capRt = 1;
  function updateCap(c) {
    var r = radiusAt(c), env = r / R;
    capRt = (r + 0.06 * env) / 0.98;
    capPos[0] = 0; capPos[1] = c; capPos[2] = 0; capUV[0] = 0.5; capUV[1] = 0.5;
    for (var k = 0; k <= CAP_N; k++) {
      var phi = Math.PI + (k / CAP_N) * TAU, rr = rimRadius(phi, c) * 1.004;
      var x = rr * Math.sin(phi), z = rr * Math.cos(phi), o = (k + 1) * 3, u = (k + 1) * 2;
      capPos[o] = x; capPos[o + 1] = c; capPos[o + 2] = z;
      capUV[u] = 0.5 + x / (2 * capRt); capUV[u + 1] = 0.5 + z / (2 * capRt);
    }
    capGeo.attributes.position.needsUpdate = true;
    capGeo.attributes.uv.needsUpdate = true;
    capGeo.computeBoundingSphere();
  }
  var capMat = new T.MeshStandardMaterial({
    map: secTex, bumpMap: secTex, bumpScale: 0.01, roughness: 0.78, metalness: 0,
    envMapIntensity: 0.3, side: T.DoubleSide
  });

  /* полосатая бумага — лента по спирали */
  function paperTexture() {
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
    var g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = 2;
    var s = 16, w = Math.sqrt(3) * s;
    for (var row = -1; row < 6; row++) {
      for (var col = -1; col < 10; col++) {
        var cx = col * w + (row % 2 ? w / 2 : 0), cy = row * s * 1.5;
        g.beginPath();
        for (var k = 0; k < 6; k++) {
          var a = Math.PI / 6 + (k * Math.PI) / 3;
          var px = cx + s * 0.86 * Math.cos(a), py = cy + s * 0.86 * Math.sin(a);
          if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.closePath(); g.stroke();
      }
    }
    g.fillStyle = 'rgba(0,0,0,.05)';
    for (var q = 0; q < 500; q++) g.fillRect(Math.random() * 256, Math.random() * 128, 1, 1);
    var tex = new T.CanvasTexture(cv);
    tex.encoding = T.sRGBEncoding; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.anisotropy = maxAniso;
    return tex;
  }
  var RIB_SEG = 120 * TURNS;
  var ribbonGeo = (function () {
    var pitch = (YS - YB) / TURNS, w = pitch * 1.3;
    var pos = [], col = [], uv = [];
    var yel = new T.Color('#FFD23F'), blk = new T.Color('#171512');
    function P(t, side) {
      var phi = t * TURNS * TAU;
      var y = YB + (YS - YB) * t + side * w / 2;
      var rr = radiusAt(clamp(y, YB - 0.2, Y1)) + 0.08 + 0.022 * t;
      return [rr * Math.sin(phi), y, rr * Math.cos(phi)];
    }
    for (var s = 0; s < RIB_SEG; s++) {
      var t0 = s / RIB_SEG, t1 = (s + 1) / RIB_SEG;
      var a = P(t0, -1), b = P(t0, 1), c = P(t1, -1), d = P(t1, 1);
      // цвет меняется на задней стороне, чтобы спереди полосы шли ровно
      var cc = Math.floor(t0 * TURNS + 0.5) % 2 ? yel : blk;
      var u0 = t0 * TURNS * 6, u1 = t1 * TURNS * 6;
      [[a, u0, 0], [c, u1, 0], [b, u0, 1], [b, u0, 1], [c, u1, 0], [d, u1, 1]].forEach(function (v) {
        pos.push(v[0][0], v[0][1], v[0][2]); col.push(cc.r, cc.g, cc.b); uv.push(v[1], v[2]);
      });
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  })();
  var paperMat = new T.MeshStandardMaterial({
    vertexColors: true, map: paperTexture(), roughness: 0.78, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.6
  });
  var ribbon = new T.Mesh(ribbonGeo, paperMat);

  /* чёрный бумажный стаканчик снизу — в нём кебаб с самого начала */
  var cup = (function () {
    var cp = [new T.Vector2(0.001, Y0 - 0.05)];
    for (var k = 0; k <= 30; k++) {
      var y = Y0 - 0.02 + (YB + 0.12 - (Y0 - 0.02)) * (k / 30);
      cp.push(new T.Vector2(radiusAt(clamp(y, Y0 + 0.004, Y1)) + 0.062, y));
    }
    var g = new T.LatheGeometry(cp, 96, Math.PI, TAU);
    return new T.Mesh(g, new T.MeshStandardMaterial({ color: '#171512', roughness: 0.75, side: T.DoubleSide, envMapIntensity: 0.6 }));
  })();

  /* иерархия: две половинки на шарнирах в точке разреза */
  var root = new T.Group(); scene.add(root);
  root.rotation.z = -0.45;
  var lowPivot = new T.Group(), upPivot = new T.Group(), lowBody = new T.Group(), upBody = new T.Group();
  root.add(lowPivot, upPivot); lowPivot.add(lowBody); upPivot.add(upBody);
  var capMatLow = capMat.clone(); capMatLow.color.set(0xB4B0A8);
  var capLow = new T.Mesh(capGeo, capMatLow), capUp = new T.Mesh(capGeo, capMat);
  lowBody.add(new T.Mesh(kebabGeo, matLow), ribbon, cup, capLow);
  upBody.add(new T.Mesh(kebabGeo, matUp), capUp);

  /* ---------- пчела ---------- */
  function beeStripeTex() {
    var cv = document.createElement('canvas'); cv.width = 64; cv.height = 256;
    var g = cv.getContext('2d');
    g.fillStyle = '#FFCB2B'; g.fillRect(0, 0, 64, 256);
    g.fillStyle = '#16130E';
    [[0, 0.17], [0.31, 0.44], [0.57, 0.69]].forEach(function (b) { g.fillRect(0, b[0] * 256, 64, (b[1] - b[0]) * 256); });
    for (var q = 0; q < 900; q++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)';
      g.fillRect(Math.random() * 64, Math.random() * 256, 1, 2);
    }
    var t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
  }
  function wingTex() {
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
    var g = cv.getContext('2d');
    g.beginPath(); g.ellipse(128, 64, 122, 56, 0, 0, TAU);
    g.fillStyle = 'rgba(255,255,255,.42)'; g.fill();
    g.lineWidth = 3; g.strokeStyle = 'rgba(25,22,15,.55)'; g.stroke();
    g.strokeStyle = 'rgba(25,22,15,.32)'; g.lineWidth = 1.6;
    [[10, 64, 200, 40], [10, 64, 230, 70], [10, 64, 180, 100], [90, 58, 150, 20]].forEach(function (l) {
      g.beginPath(); g.moveTo(l[0], l[1]); g.quadraticCurveTo((l[0] + l[2]) / 2, (l[1] + l[3]) / 2 - 8, l[2], l[3]); g.stroke();
    });
    var t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
  }
  var wings = [];
  function makeBee() {
    var bee = new T.Group();
    var black = new T.MeshStandardMaterial({ color: '#15120D', roughness: 0.38, metalness: 0.1 });
    var abd = new T.Mesh(new T.SphereGeometry(0.2, 40, 28),
      new T.MeshStandardMaterial({ map: beeStripeTex(), roughness: 0.55, envMapIntensity: 0.8 }));
    abd.scale.set(1, 1.5, 1.04); abd.rotation.x = -Math.PI / 2; abd.position.set(0, 0, -0.24);
    var thorax = new T.Mesh(new T.SphereGeometry(0.15, 32, 24),
      new T.MeshStandardMaterial({ color: '#E8AE22', roughness: 0.95 }));
    thorax.position.set(0, 0.02, 0.02);
    var head = new T.Mesh(new T.SphereGeometry(0.13, 32, 24), black);
    head.position.set(0, 0.03, 0.25);
    var eyeMat = new T.MeshStandardMaterial({ color: '#050505', roughness: 0.08, metalness: 0.2 });
    var shine = new T.MeshBasicMaterial({ color: 0xffffff });
    [-1, 1].forEach(function (sx) {
      var eye = new T.Mesh(new T.SphereGeometry(0.05, 20, 16), eyeMat);
      eye.scale.set(1, 1.25, 0.7); eye.position.set(sx * 0.062, 0.075, 0.355); bee.add(eye);
      var hl = new T.Mesh(new T.SphereGeometry(0.013, 8, 8), shine);
      hl.position.set(sx * 0.062 + 0.012, 0.1, 0.392); bee.add(hl);
      var curve = new T.CatmullRomCurve3([
        new T.Vector3(sx * 0.04, 0.13, 0.31), new T.Vector3(sx * 0.07, 0.25, 0.37), new T.Vector3(sx * 0.13, 0.31, 0.44)
      ]);
      bee.add(new T.Mesh(new T.TubeGeometry(curve, 16, 0.008, 6), black));
      var tip = new T.Mesh(new T.SphereGeometry(0.02, 10, 8), black);
      tip.position.set(sx * 0.13, 0.31, 0.44); bee.add(tip);
      for (var k = 0; k < 3; k++) {
        var leg = new T.Mesh(new T.CylinderGeometry(0.009, 0.006, 0.17, 5), black);
        leg.position.set(sx * 0.085, -0.13, 0.09 - k * 0.09);
        leg.rotation.z = sx * 0.55; leg.rotation.x = 0.25 - k * 0.2; bee.add(leg);
      }
    });
    var smile = new T.Mesh(new T.TorusGeometry(0.034, 0.0075, 8, 24, Math.PI),
      new T.MeshStandardMaterial({ color: '#FFD23F', roughness: 0.4 }));
    smile.rotation.z = Math.PI; smile.position.set(0, 0.005, 0.378);
    var sting = new T.Mesh(new T.ConeGeometry(0.03, 0.1, 12), black);
    sting.rotation.x = -Math.PI / 2; sting.position.set(0, 0, -0.55);
    bee.add(abd, thorax, head, smile, sting);

    var wt = wingTex();
    var wMat = new T.MeshStandardMaterial({
      map: wt, transparent: true, side: T.DoubleSide, depthWrite: false, roughness: 0.2, metalness: 0.1, envMapIntensity: 1.2
    });
    [[1, 1, 0.45, 0], [-1, 1, -0.45, 0], [1, 0.68, 0.95, 0.4], [-1, 0.68, -0.95, 0.4]].forEach(function (cfg) {
      var sx = cfg[0], sc = cfg[1];
      var geo = new T.PlaneGeometry(0.46, 0.23); geo.translate(0.23, 0, 0); geo.rotateX(-Math.PI / 2);
      if (sx < 0) geo.scale(-1, 1, 1);
      var m = new T.Mesh(geo, wMat); m.scale.setScalar(sc);
      var sweep = new T.Group(); sweep.rotation.y = cfg[2]; sweep.add(m);
      var pivot = new T.Group(); pivot.position.set(sx * 0.07, 0.14, 0.03 - cfg[3] * 0.12); pivot.add(sweep);
      pivot.userData = { side: sx, phase: cfg[3] };
      wings.push(pivot); bee.add(pivot);
    });
    bee.scale.setScalar(0.95);
    return bee;
  }
  var bee = makeBee(); scene.add(bee);
  bee.position.set(9, 6, 2);

  /* ---------- состояние ---------- */
  var cut = { c: (C_MIN + C_MAX) / 2, cT: (C_MIN + C_MAX) / 2, open: 0, vel: 0, want: false, manual: false };
  var THETA = 0.72;
  var mouse = { x: 0, y: 0, inside: false };
  var intro = { phase: reduce ? 'idle' : 'wait', t: 0, reveal: reduce ? 1 : 0, done: reduce };
  var demo = { at: -1, until: -1, used: reduce };
  var flight = null;   // облёт при смене кебаба
  var lastWant = false;
  var now = 0;
  var scaleT = 1;
  var beePrev = new T.Vector3().copy(bee.position);
  var beeBase = new T.Vector3().copy(bee.position);
  var vA = new T.Vector3(), vB = new T.Vector3(), vC = new T.Vector3(), vD = new T.Vector3();
  var dummy = new T.Object3D();
  var HOVER = new T.Vector3(1.1, 1.05, 0.7), PEEK = new T.Vector3(1.35, 1.5, 0.5);
  var ENTRY = new T.Vector3(8, 5.5, 2.5);

  function helixLocal(t, out) {
    var phi = t * TURNS * TAU, y = YB + (YS - YB) * t, rr = radiusAt(y) + 0.3;
    return out.set(rr * Math.sin(phi), y, rr * Math.cos(phi));
  }
  function bez(p0, p1, p2, t, out) {
    var a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
    return out.set(p0.x * a + p1.x * b + p2.x * c, p0.y * a + p1.y * b + p2.y * c, p0.z * a + p1.z * b + p2.z * c);
  }

  /* ---------- камера и размер ---------- */
  var W = 1, H = 1;
  function resize() {
    var r = stage.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    var tanH = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    var needH = 5.6, needW = W < 760 ? 4.3 : 5.2;
    var dist = Math.max(needH / 2 / tanH, needW / 2 / (tanH * camera.aspect));
    camera.position.set(0, 0.25, dist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    stage.classList.toggle("is-narrow", W < 760);
    if (W < 760) { HOVER.set(0.5, 1.4, 0.9); PEEK.set(0.45, 1.85, 0.6); } else { HOVER.set(1.1, 1.05, 0.7); PEEK.set(1.35, 1.5, 0.5); }
  }
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize);

  /* ---------- указатель ---------- */
  function toScreen(v) {
    vD.copy(v).project(camera);
    return { x: (vD.x + 1) / 2 * W, y: (1 - vD.y) / 2 * H };
  }
  function axisInfo() {
    var a0 = Y0 + 0.3, a1 = Y1 - 0.2;
    var A = toScreen(root.localToWorld(vA.set(0, a0, 0)));
    var B = toScreen(root.localToWorld(vA.set(0, a1, 0)));
    var O = toScreen(root.localToWorld(vA.set(0, 0, 0)));
    var Q = toScreen(root.localToWorld(vA.set(R, 0, 0)));
    return { A: A, B: B, a0: a0, a1: a1, r: Math.hypot(Q.x - O.x, Q.y - O.y) };
  }
  function pointerAt(px, py) {
    var ax = axisInfo(), dx = ax.B.x - ax.A.x, dy = ax.B.y - ax.A.y;
    var len2 = dx * dx + dy * dy || 1;
    var t = ((px - ax.A.x) * dx + (py - ax.A.y) * dy) / len2;
    var tc = clamp(t, 0, 1);
    var cx = ax.A.x + dx * tc, cy = ax.A.y + dy * tc;
    return { dist: Math.hypot(px - cx, py - cy), t: t, y: lerp(ax.a0, ax.a1, tc), r: ax.r };
  }
  function interacted() { demo.used = true; demo.at = -1; if (demo.until > 0) { demo.until = -1; cut.want = cut.manual; } }

  stage.addEventListener('pointermove', function (e) {
    var rc = stage.getBoundingClientRect();
    var px = e.clientX - rc.left, py = e.clientY - rc.top;
    mouse.x = px / W * 2 - 1; mouse.y = py / H * 2 - 1; mouse.inside = true;
    if (!intro.done || e.pointerType === 'touch') return;
    var p = pointerAt(px, py);
    var near = p.dist < p.r * 1.7 && p.t > -0.08 && p.t < 1.08;
    var keep = cut.open > 0.3 && p.dist < p.r * 4.2;
    if (near || keep) {
      if (near) interacted();
      cut.want = true;
      cut.cT = clamp(p.y, C_MIN, C_MAX);
    } else if (!cut.manual) {
      cut.want = false;
    }
  });
  stage.addEventListener('pointerleave', function () {
    mouse.inside = false;
    if (!cut.manual && demo.until < 0) cut.want = false;
  });
  stage.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch' || !intro.done) return;
    var rc = stage.getBoundingClientRect();
    var p = pointerAt(e.clientX - rc.left, e.clientY - rc.top);
    if (p.dist < p.r * 2.2) {
      interacted();
      cut.cT = clamp(p.y, C_MIN, C_MAX);
      if (cut.open > 0.5 && cut.manual) setOpen(false); else setOpen(true);
    }
  });

  function setOpen(v) {
    cut.manual = !!v; cut.want = !!v;
    if (v && (cut.cT < C_MIN || cut.cT > C_MAX)) cut.cT = (C_MIN + C_MAX) / 2;
  }

  /* ---------- подписи ингредиентов ---------- */
  var labelNodes = [];
  function buildLabels() {
    if (!labelsEl || !leadersEl) return;
    labelsEl.textContent = ''; leadersEl.textContent = '';
    labelNodes = D.cuts[api.variant].ing.map(function (k) {
      var el = document.createElement('div');
      el.className = 'cut-label';
      var dot = document.createElement('i'); dot.style.background = D.ingredients[k].color;
      var tx = document.createElement('span'); tx.textContent = D.ingredients[k][api.lang];
      el.appendChild(dot); el.appendChild(tx);
      labelsEl.appendChild(el);
      var line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      var pin = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      pin.setAttribute('r', '3.5');
      leadersEl.appendChild(line); leadersEl.appendChild(pin);
      return { k: k, el: el, line: line, pin: pin, w: 0 };
    });
    requestAnimationFrame(function () { labelNodes.forEach(function (n) { n.w = n.el.offsetWidth; }); });
  }
  buildLabels();

  function layoutLabels() {
    var on = cut.open > 0.62 && W >= 760;
    labelsEl.classList.toggle('on', on);
    leadersEl.classList.toggle('on', on);
    if (!on) return;
    leadersEl.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var items = labelNodes.map(function (n) {
      var a = anchors[n.k] || { x: 0, y: 0 };
      vA.set(a.x * 0.98 * capRt, cut.c, -a.y * 0.98 * capRt);
      lowBody.localToWorld(vA);
      var s = toScreen(vA);
      return { n: n, x: s.x, y: s.y };
    });
    items.sort(function (p, q) { return p.y - q.y; });
    var gapY = 31, total = (items.length - 1) * gapY;
    var meanY = items.reduce(function (s, p) { return s + p.y; }, 0) / items.length;
    var top = clamp(meanY - total / 2, 84, H - 40 - total);
    var capC = toScreen(lowBody.localToWorld(vA.set(0, cut.c, 0)));
    var colX = Math.min(W - 280, capC.x + 220);
    items.forEach(function (p, idx) {
      var ly = top + idx * gapY;
      p.n.el.style.transform = 'translate(' + colX.toFixed(1) + 'px,' + (ly - 13).toFixed(1) + 'px)';
      var ex = colX - 10, bx = colX - 46;
      p.n.line.setAttribute('points', p.x.toFixed(1) + ',' + p.y.toFixed(1) + ' ' + bx.toFixed(1) + ',' + ly.toFixed(1) + ' ' + ex.toFixed(1) + ',' + ly.toFixed(1));
      p.n.pin.setAttribute('cx', p.x.toFixed(1)); p.n.pin.setAttribute('cy', p.y.toFixed(1));
    });
  }

  /* ---------- API ---------- */
  function notify() { if (typeof api.onChange === 'function') api.onChange(api); }
  api.setVariant = function (id) {
    if (!D.cuts[id] || id === api.variant) return;
    api.variant = id;
    paintSection(); secTex.needsUpdate = true;
    buildLabels();
    scaleT = D.cuts[id].scale || 1;
    if (intro.done && !reduce) flight = { t: 0, from: bee.position.clone() };
    notify();
  };
  api.setOpen = function (v) { interacted(); setOpen(v); };
  api.toggle = function () { interacted(); setOpen(!(cut.want && cut.open > 0.2)); };
  api.show = function (id) { api.setVariant(id); interacted(); setOpen(true); };
  api.setLang = function (l) { api.lang = l; buildLabels(); };
  api.ready = true;

  /* ---------- кадр ---------- */
  function update(dt) {
    now += dt;

    // вступление
    if (!intro.done) {
      intro.t += dt;
      if (intro.phase === 'wait' && intro.t > 0.4) { intro.phase = 'enter'; intro.t = 0; }
      if (intro.phase === 'enter' && intro.t > 1.15) { intro.phase = 'wrap'; intro.t = 0; }
      if (intro.phase === 'wrap' && intro.t > 3.0) { intro.phase = 'exit'; intro.t = 0; intro.reveal = 1; }
      if (intro.phase === 'exit' && intro.t > 1.0) {
        intro.phase = 'idle'; intro.done = true; demo.at = now + 2.2;
        stage.classList.add('is-ready');
      }
    }

    // автопоказ разреза, если человек сам не навёл
    if (!demo.used && demo.at > 0 && now > demo.at) {
      demo.at = -1; demo.until = now + 3.4; demo.used = true;
      cut.cT = lerp(C_MIN, C_MAX, 0.42); cut.want = true;
    }
    if (demo.until > 0 && now > demo.until) { demo.until = -1; if (!cut.manual && !mouse.inside) cut.want = false; }

    // раскрытие: пружина с лёгким перелётом
    var target = cut.want ? 1 : 0;
    if (reduce) { cut.open = damp(cut.open, target, 14, dt); }
    else {
      var acc = 150 * (target - cut.open) - 17 * cut.vel;
      cut.vel += acc * dt; cut.open += cut.vel * dt;
      if (cut.open < 0) { cut.open = 0; cut.vel = 0; }
    }
    cut.c = damp(cut.c, cut.cT, 12, dt);
    api.isOpen = cut.want;
    if (cut.want !== lastWant) { lastWant = cut.want; notify(); }

    // кебаб
    var sway = reduce ? 0 : 0.22 * Math.sin(now * 0.35);
    var o = clamp(cut.open, 0, 1.2);
    root.rotation.y = damp(root.rotation.y, lerp(sway, 0.1, Math.min(o, 1)) + mouse.x * 0.18, 3, dt);
    root.rotation.x = damp(root.rotation.x, 0.1 + mouse.y * 0.06, 3, dt);
    root.position.y = reduce ? 0 : 0.06 * Math.sin(now * 0.9);
    var sc = damp(root.scale.x, scaleT, 4, dt); root.scale.setScalar(sc);

    var rc = radiusAt(cut.c), gap = rc * Math.sin(THETA) + 0.1;
    lowPivot.position.set(0, cut.c - gap * o, 0); lowPivot.rotation.x = THETA * o;
    upPivot.position.set(0, cut.c + gap * o, 0); upPivot.rotation.x = -THETA * o;
    lowBody.position.set(0, -cut.c, 0); upBody.position.set(0, -cut.c, 0);
    var showCap = o > 0.01;
    capLow.visible = capUp.visible = showCap;
    if (showCap) updateCap(cut.c);
    root.updateMatrixWorld(true);
    planeLow.set(vA.set(0, -1, 0), cut.c).applyMatrix4(lowBody.matrixWorld);
    planeUp.set(vA.set(0, 1, 0), -cut.c).applyMatrix4(upBody.matrixWorld);

    // лента бумаги
    ribbonGeo.setDrawRange(0, Math.floor(intro.reveal * RIB_SEG) * 6);

    // пчела
    beePrev.copy(bee.position);
    var pos = vB;
    if (intro.phase === 'wait') pos.copy(ENTRY);
    else if (intro.phase === 'enter') {
      var t1 = smooth(clamp(intro.t / 1.15, 0, 1));
      var h0 = root.localToWorld(helixLocal(0, vC.set(0, 0, 0)));
      bez(ENTRY, vA.set(3.2, 3.2, 3.6), h0, t1, pos);
    } else if (intro.phase === 'wrap') {
      var t2 = ease(clamp(intro.t / 3.0, 0, 1));
      intro.reveal = clamp(t2 - 0.012, 0, 1);
      root.localToWorld(helixLocal(t2, pos));
    } else if (intro.phase === 'exit') {
      var t3 = smooth(clamp(intro.t / 1.0, 0, 1));
      var e0 = root.localToWorld(helixLocal(1, vC.set(0, 0, 0)));
      var e2 = root.localToWorld(vA.copy(HOVER));
      bez(e0, vD.set(e0.x + 1.6, e0.y + 0.4, e0.z + 1.4), e2, t3, pos);
    } else {
      // парит рядом, а когда кебаб открыт — заглядывает в разрез
      if (o > 0.4) {
        lowBody.localToWorld(pos.set(0, cut.c, 0));
        pos.add(PEEK);
      } else {
        root.localToWorld(pos.copy(HOVER));
      }
      if (!reduce) pos.add(vA.set(0.12 * Math.sin(now * 1.3), 0.09 * Math.sin(now * 2.6), 0.06 * Math.sin(now * 0.9)));
    }
    if (intro.phase === 'idle') {
      beeBase.set(damp(beeBase.x, pos.x, 4, dt), damp(beeBase.y, pos.y, 4, dt), damp(beeBase.z, pos.z, 4, dt));
    } else beeBase.copy(pos);
    bee.position.copy(beeBase);
    if (flight) {
      // облёт вокруг кебаба при смене начинки
      flight.t += dt / 1.7;
      var ft = flight.t, ang = Math.PI * 0.5 + ease(clamp(ft, 0, 1)) * TAU;
      var rr = (R + 0.55) * sc;
      vC.set(Math.sin(ang) * rr, 0.35 + 0.3 * Math.sin(ft * Math.PI), Math.cos(ang) * rr);
      root.localToWorld(vC);
      var w = smooth(clamp(ft * 4, 0, 1)) * (1 - smooth(clamp((ft - 0.8) * 5, 0, 1)));
      bee.position.lerp(vC, w);
      if (ft >= 1) flight = null;
    }

    // куда смотрит пчела
    var vel = vC.subVectors(bee.position, beePrev).divideScalar(Math.max(dt, 1e-3));
    var speed = vel.length();
    var look = vA;
    var focus = vD;
    if (o > 0.4) lowBody.localToWorld(focus.set(0, cut.c, 0)); else root.localToWorld(focus.set(0, 0.6, 0));
    var calm = vB.subVectors(camera.position, bee.position).normalize().multiplyScalar(0.55)
      .add(focus.sub(bee.position).normalize()).normalize();
    var k = clamp((speed - 0.6) / 1.6, 0, 1);
    look.copy(calm).multiplyScalar(1 - k);
    if (speed > 1e-4) look.add(vel.normalize().multiplyScalar(k));
    look.normalize();
    dummy.position.copy(bee.position);
    dummy.lookAt(vB.copy(bee.position).add(look));
    bee.quaternion.slerp(dummy.quaternion, 1 - Math.exp(-9 * dt));

    // крылья
    for (var wi = 0; wi < wings.length; wi++) {
      var wg = wings[wi], d = wg.userData;
      var flap = reduce ? 0.35 : 0.3 + 0.62 * Math.sin(now * TAU * 23 + d.phase * 2);
      wg.rotation.z = d.side * flap;
    }

    layoutLabels();
  }

  var clock = new T.Clock(), running = false, inView = true;
  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    update(Math.min(clock.getDelta(), 0.05));
    renderer.render(scene, camera);
  }
  function setRunning(v) {
    if (v === running) return;
    running = v;
    if (v) { clock.getDelta(); requestAnimationFrame(frame); }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      inView = es[0].isIntersecting; setRunning(inView && !document.hidden);
    }, { threshold: 0.02 }).observe(stage);
  }
  document.addEventListener('visibilitychange', function () { setRunning(inView && !document.hidden); });

  // ?at=7 — перемотать анимацию на 7 секунд (для проверки и скриншотов), ?cut=0.5 — открыть разрез
  var qs = new URLSearchParams(location.search);
  if (qs.has('v') && D.cuts[qs.get('v')]) { api.setVariant(qs.get('v')); flight = null; root.scale.setScalar(scaleT); }
  if (qs.has('at')) {
    var steps = Math.round(parseFloat(qs.get('at')) * 60) || 0;
    for (var st = 0; st < steps; st++) update(1 / 60);
  }
  if (qs.has('cut')) {
    intro.done = true; intro.phase = 'idle'; intro.reveal = 1; demo.used = true;
    stage.classList.add('is-ready');
    cut.cT = cut.c = lerp(C_MIN, C_MAX, parseFloat(qs.get('cut')) || 0.4);
    cut.want = cut.manual = true; cut.open = 1;
    for (var s2 = 0; s2 < 120; s2++) update(1 / 60);
  }
  renderer.render(scene, camera);
  setRunning(true);
  notify();
})();
