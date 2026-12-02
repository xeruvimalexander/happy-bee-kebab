/* Кебаб на первом экране, 2D.
   Нарисован на канвасе: лаваш рожком, сверху горка начинки, снизу бумага в жёлтую и чёрную полоску,
   как брюшко пчелы. Пчела прилетает и обматывает кебаб этой бумагой.
   Если навести курсор, кебаб разрезается в этом месте: верх приподнимается, на срезе видна начинка с подписями. */
(function () {
  'use strict';

  var D = window.HB_DATA, SEC = window.HBSection;
  var stage = document.getElementById('stage');
  var canvas = document.getElementById('kebab-canvas');
  var labelsEl = document.getElementById('cut-labels');
  var leadersEl = document.getElementById('cut-leaders');
  if (!stage || !canvas || !canvas.getContext || !D || !SEC) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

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

  /* ---------- срез: рисунок из section.js ---------- */
  var secCanvas = document.createElement('canvas');
  secCanvas.width = secCanvas.height = 1024;
  var anchors = {};
  var SEEDS = { classic: 11, mexican: 23, francesco: 37, crispy: 41, bigbee: 53 };
  function paintSection() { anchors = SEC.draw(secCanvas, D.cuts[api.variant].ing, SEEDS[api.variant] || 7, { chunky: true }); }
  paintSection();

  /* ---------- форма. Локальные единицы, ось вниз, (0,0) — центр верхнего края лаваша ---------- */
  var RT = 150, RB = 48, HB = 500, TIP = 58, K = 0.3;   // K — насколько сплюснуты круги: смотрим чуть сверху
  var BOTTOM = HB + TIP, PAPER_Y = 318, BAND = 34;
  var CMIN = 58, CMAX = PAPER_Y - 22;                     // где можно разрезать
  var BOX = { x: -235, y: -215, w: 470, h: BOTTOM + 240 }; // область слоёв
  var YC = 205, TILT = 0.2;                               // центр композиции и наклон (верх вправо)

  function rAt(y) {
    if (y <= 0) return RT;
    if (y <= HB) return RT - (RT - RB) * Math.pow(y / HB, 1.3);
    var k = (y - HB) / TIP;
    return k >= 1 ? 0 : RB * Math.sqrt(1 - k * k);
  }
  function rp(y) { // бумага чуть шире лаваша
    if (y <= HB) return rAt(y) + 6;
    var k = (y - HB) / (TIP + 6);
    return k >= 1 ? 0 : (RB + 6) * Math.sqrt(1 - k * k);
  }

  function sidesPath(g, y0, ex) {
    var N = 50, i, y;
    g.moveTo(-(rAt(y0) + ex), y0);
    for (i = 1; i <= N; i++) { y = y0 + (HB - y0) * i / N; g.lineTo(-(rAt(y) + ex), y); }
    g.ellipse(0, HB, RB + ex, TIP + ex, 0, Math.PI, 0, true);
    for (i = N; i >= 0; i--) { y = y0 + (HB - y0) * i / N; g.lineTo(rAt(y) + ex, y); }
  }
  function bodyPath(g) {
    g.beginPath(); sidesPath(g, 0, 0);
    g.ellipse(0, 0, RT, RT * K, 0, 0, Math.PI, true);
    g.closePath();
  }
  function paperPath(g) {
    var r0 = rp(PAPER_Y);
    g.beginPath(); sidesPath(g, PAPER_Y, 6);
    g.ellipse(0, PAPER_Y, r0, r0 * K, 0, 0, Math.PI, false);
    g.closePath();
  }
  // область ниже переднего края круга на высоте y
  function belowArc(g, y, rx) {
    g.moveTo(-rx, y);
    g.ellipse(0, y, Math.max(rx, 0.01), Math.max(rx * K, 0.01), 0, Math.PI, 0, true);
    g.lineTo(rx + 400, y); g.lineTo(rx + 400, 3000); g.lineTo(-rx - 400, 3000); g.lineTo(-rx - 400, y);
    g.closePath();
  }
  function rrect(g, x, y, w, h, rad) {
    g.beginPath();
    g.moveTo(x + rad, y); g.lineTo(x + w - rad, y); g.quadraticCurveTo(x + w, y, x + w, y + rad);
    g.lineTo(x + w, y + h - rad); g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    g.lineTo(x + rad, y + h); g.quadraticCurveTo(x, y + h, x, y + h - rad);
    g.lineTo(x, y + rad); g.quadraticCurveTo(x, y, x + rad, y); g.closePath();
  }
  function blob(g, x, y, rad, r, n, jit) {
    var pts = [], i;
    for (i = 0; i < n; i++) {
      var a = (i / n) * TAU, rr = rad * (1 - jit / 2 + r() * jit);
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    g.beginPath();
    g.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (i = 0; i < n; i++) {
      var p = pts[i], q = pts[(i + 1) % n];
      g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
    g.closePath();
  }
  function cylGrad(g, rr, stops) {
    var gr = g.createLinearGradient(-rr, 0, rr, 0);
    for (var i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
    return gr;
  }

  /* ---------- лаваш ---------- */
  var LAV = [[0, '#B4864A'], [0.1, '#D4AE75'], [0.3, '#F2DDAF'], [0.48, '#EED3A0'], [0.74, '#DDB67A'], [0.92, '#C29457'], [1, '#A1733A']];

  function foldPath(g, dy) {
    g.beginPath();
    for (var i = 0; i <= 40; i++) {
      var t = i / 40, y = 26 + 236 * t, th = -Math.PI / 2 + Math.PI * t;
      var x = rAt(y) * Math.sin(th);
      if (i) g.lineTo(x, y + dy); else g.moveTo(x, y + dy);
    }
  }

  function paintBody(g, r) {
    var y, i, u, x, rr;
    g.save(); bodyPath(g); g.clip();
    // объём: каждая полоска по высоте со своим поперечным градиентом
    for (y = -RT * K - 2; y < BOTTOM + 2; y += 2) {
      rr = Math.max(rAt(Math.max(y, 0.01)), 4);
      g.fillStyle = cylGrad(g, rr, LAV); g.fillRect(-rr - 1, y, rr * 2 + 2, 2.6);
    }
    // поджаристые пятна, у краёв сжаты — лаваш круглый
    for (i = 0; i < 230; i++) {
      y = -8 + r() * (PAPER_Y + 30); u = (r() * 2 - 1) * 0.92; rr = rAt(Math.max(y, 0)); x = u * rr;
      var fore = Math.max(Math.sqrt(1 - u * u), 0.25), sz = 3 + r() * 11, a = 0.16 + r() * 0.3;
      g.save(); g.translate(x, y); g.scale(fore, 0.75);
      var sg = g.createRadialGradient(0, 0, 0, 0, 0, sz);
      sg.addColorStop(0, 'rgba(165,98,36,' + a.toFixed(2) + ')'); sg.addColorStop(1, 'rgba(165,98,36,0)');
      g.fillStyle = sg; g.beginPath(); g.arc(0, 0, sz, 0, TAU); g.fill();
      g.restore();
    }
    for (i = 0; i < 120; i++) {
      y = r() * (PAPER_Y + 20); u = (r() * 2 - 1) * 0.9; x = u * rAt(y);
      g.fillStyle = 'rgba(125,68,22,' + (0.22 + r() * 0.4).toFixed(2) + ')';
      g.beginPath(); g.ellipse(x, y, (1 + r() * 2.6) * Math.sqrt(1 - u * u) + 0.5, 1 + r() * 2, 0, 0, TAU); g.fill();
    }
    // следы гриль-пресса
    g.lineCap = 'round';
    for (i = 0; i < 18; i++) {
      y = 20 + r() * (PAPER_Y - 20); u = (r() * 2 - 1) * 0.7; x = u * rAt(y);
      var len = 18 + r() * 26;
      g.strokeStyle = 'rgba(150,88,30,.15)'; g.lineWidth = 5 + r() * 3;
      g.beginPath(); g.moveTo(x - len * 0.5, y - len * 0.28); g.lineTo(x + len * 0.5, y + len * 0.28); g.stroke();
    }
    for (i = 0; i < 520; i++) {
      y = r() * PAPER_Y; x = (r() * 2 - 1) * rAt(y) * 0.9;
      g.fillStyle = 'rgba(255,249,228,.5)'; g.fillRect(x, y, 1.3, 1.3);
    }

    // складка: край внешнего слоя лаваша идёт наискосок
    g.save();
    foldPath(g, 0);
    for (y = 262; y >= 0; y -= 6) g.lineTo(rAt(y) + 3, y);
    g.lineTo(RT + 3, -RT * K - 6); g.lineTo(-RT - 3, -RT * K - 6); g.closePath();
    g.fillStyle = 'rgba(120,72,24,.12)'; g.fill();
    g.clip();
    foldPath(g, 0); g.lineWidth = 18; g.strokeStyle = 'rgba(110,62,18,.13)'; g.stroke();
    g.lineWidth = 7; g.strokeStyle = 'rgba(110,62,18,.16)'; g.stroke();
    g.restore();
    foldPath(g, 0); g.lineWidth = 2.6; g.strokeStyle = 'rgba(255,246,220,.95)'; g.stroke();
    foldPath(g, -1.9); g.lineWidth = 1; g.strokeStyle = 'rgba(125,75,25,.55)'; g.stroke();

    // изнанка у верхнего края
    var ig = g.createLinearGradient(0, -RT * K, 0, RT * K);
    ig.addColorStop(0, '#A87A3E'); ig.addColorStop(1, '#D8B57B');
    g.fillStyle = ig; g.beginPath(); g.ellipse(0, 0, RT - 2, (RT - 2) * K, 0, 0, TAU); g.fill();
    g.restore();

    bodyPath(g); g.lineWidth = 1.6; g.strokeStyle = 'rgba(120,78,30,.5)'; g.stroke();

    paintTop(g, r);
  }

  /* ---------- открытый верх: горка начинки ---------- */
  var DOME = 66;
  function heapH(u, v) { var q = 1 - u * u - v * v; return q <= 0 ? 0 : DOME * Math.pow(q, 0.6); }
  function heapXY(u, v) { return [u * RT * 0.93, v * RT * K * 0.93 - heapH(u, v)]; }

  // салат: волнистая кромка выглядывает из-под лаваша сзади и по бокам
  function ruffle(g) {
    var N = 220, a0 = Math.PI - 0.38, a1 = TAU + 0.38, k, base = [], edge = [];
    for (k = 0; k <= N; k++) {
      var a = lerp(a0, a1, k / N), side = Math.abs(Math.cos(a));
      var out = 4 + 14 * Math.pow(side, 2), rr = RT + out;
      var h = 14 + 24 * (1 - side) + 8 * Math.sin(a * 5 + 1) + 5 * Math.sin(a * 13) + 3.2 * Math.sin(a * 64);
      base.push([(RT - 6) * Math.cos(a), (RT - 6) * K * Math.sin(a)]);
      edge.push([rr * Math.cos(a), rr * K * Math.sin(a) - Math.max(h, 3)]);
    }
    g.beginPath(); g.moveTo(base[0][0], base[0][1]);
    for (k = 1; k <= N; k++) g.lineTo(base[k][0], base[k][1]);
    for (k = N; k >= 0; k--) g.lineTo(edge[k][0], edge[k][1]);
    g.closePath();
    var lg = g.createLinearGradient(0, -RT * K - 30, 0, RT * K);
    lg.addColorStop(0, '#B4DE68'); lg.addColorStop(0.5, '#7DB63C'); lg.addColorStop(1, '#4E8A24');
    g.fillStyle = lg; g.fill();
    g.lineJoin = 'round';
    g.beginPath(); g.moveTo(edge[0][0], edge[0][1]);
    for (k = 1; k <= N; k++) g.lineTo(edge[k][0], edge[k][1]);
    g.lineWidth = 2.4; g.strokeStyle = 'rgba(60,110,25,.7)'; g.stroke();
    g.lineWidth = 1.2; g.strokeStyle = 'rgba(225,246,175,.9)'; g.stroke();
    // прожилки
    g.strokeStyle = 'rgba(220,242,170,.55)'; g.lineWidth = 1;
    for (k = 6; k < N; k += 11) {
      g.beginPath(); g.moveTo(base[k][0], base[k][1]);
      g.lineTo(lerp(base[k][0], edge[k][0], 0.8), lerp(base[k][1], edge[k][1], 0.8)); g.stroke();
    }
  }

  function shred(g, x, y, r, len, w, col, edge, hi) {
    var a = r() * TAU, b = (r() - 0.5) * len * 0.8;
    var dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 2 * 0.6;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - dx, y - dy);
    g.quadraticCurveTo(x - Math.sin(a) * b, y + Math.cos(a) * b * 0.6, x + dx, y + dy);
    g.strokeStyle = edge; g.lineWidth = w + 1.4; g.stroke();
    g.strokeStyle = col; g.lineWidth = w; g.stroke();
    if (hi) { g.strokeStyle = hi; g.lineWidth = w * 0.4; g.stroke(); }
  }
  // кубик: передняя грань, верх и бок
  function cube(cTop, cFront, cSide, gel) {
    return function (g, x, y, r) {
      var a = 9 + r() * 5, t = a * 0.4, sk = a * 0.3, h1 = a * 0.2, h2 = a * 0.55;
      g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.7);
      g.lineJoin = 'round'; g.lineWidth = 0.9; g.strokeStyle = 'rgba(60,25,10,.35)';
      g.beginPath(); g.moveTo(-a / 2, -h1); g.lineTo(a / 2, -h1); g.lineTo(a / 2, h2); g.lineTo(-a / 2, h2); g.closePath();
      g.fillStyle = cFront; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(a / 2, -h1); g.lineTo(a / 2 + sk, -h1 - t); g.lineTo(a / 2 + sk, h2 - t); g.lineTo(a / 2, h2); g.closePath();
      g.fillStyle = cSide; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-a / 2, -h1); g.lineTo(-a / 2 + sk, -h1 - t); g.lineTo(a / 2 + sk, -h1 - t); g.lineTo(a / 2, -h1); g.closePath();
      g.fillStyle = cTop; g.fill(); g.stroke();
      if (gel) {
        g.fillStyle = 'rgba(250,170,130,.9)';
        g.beginPath(); g.ellipse(sk * 0.5, -h1 - t * 0.5, a * 0.22, t * 0.22, 0, 0, TAU); g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(-a * 0.25, -h1 + a * 0.18, a * 0.08, 0, TAU); g.fill();
      g.restore();
    };
  }

  var BITS = {
    // стружка с вертела: тонкая рваная полоска, лежит на горке, край подрумянен
    chicken: function (g, x, y, r) {
      var L = 26 + r() * 22, w = 4.5 + r() * 4, bend = (r() - 0.5) * 0.5 * L, tone = r(), N = 8, k, top = [], bot = [];
      for (k = 0; k <= N; k++) {
        var s = k / N, xx = (s - 0.5) * L, cy = Math.sin(s * Math.PI) * bend * 0.5;
        var ww = w * (0.45 + 0.55 * Math.sin(Math.PI * (0.1 + 0.8 * s))) * (0.75 + r() * 0.5);
        top.push([xx, cy - ww]); bot.push([xx + (r() - 0.5) * 2, cy + ww * (0.7 + r() * 0.3)]);
      }
      g.save(); g.translate(x, y); g.scale(1, 0.62); g.rotate(r() * TAU);
      g.beginPath(); g.moveTo(top[0][0], top[0][1]);
      for (k = 1; k <= N; k++) g.lineTo(top[k][0], top[k][1]);
      for (k = N; k >= 0; k--) g.lineTo(bot[k][0], bot[k][1]);
      g.closePath();
      var gr = g.createLinearGradient(0, -w, 0, w);
      gr.addColorStop(0, tone < 0.4 ? '#F0C27F' : tone < 0.75 ? '#E2AA66' : '#D49650');
      gr.addColorStop(1, tone < 0.4 ? '#C78642' : '#B06C2E');
      g.fillStyle = gr; g.fill();
      g.lineJoin = 'round'; g.lineWidth = 0.9; g.strokeStyle = 'rgba(110,55,15,.5)'; g.stroke();
      // подрумяненный край
      g.beginPath(); g.moveTo(top[0][0], top[0][1]);
      for (k = 1; k <= N; k++) g.lineTo(top[k][0], top[k][1]);
      g.lineWidth = 2.2; g.strokeStyle = 'rgba(128,60,16,.55)'; g.stroke();
      // волокна
      g.strokeStyle = 'rgba(255,236,200,.6)'; g.lineWidth = 0.9;
      g.beginPath(); g.moveTo(-L * 0.35, bend * 0.1); g.quadraticCurveTo(0, bend * 0.5 - w * 0.1, L * 0.35, bend * 0.1); g.stroke();
      g.restore();
    },
    // мелкая стружка, которой забита горка между крупными кусками
    crumbs: function (g, x, y, r) {
      var a = r() * TAU, len = 6 + r() * 9;
      g.lineCap = 'round'; g.lineWidth = 3 + r() * 2.5;
      g.strokeStyle = ['#D49B56', '#C3843E', '#E6B874', '#AC6D31'][Math.floor(r() * 4)];
      g.beginPath(); g.moveTo(x - Math.cos(a) * len / 2, y - Math.sin(a) * len * 0.3);
      g.lineTo(x + Math.cos(a) * len / 2, y + Math.sin(a) * len * 0.3); g.stroke();
    },
    crispy: function (g, x, y, r) {
      var s = 13 + r() * 5;
      g.save(); g.translate(x, y); g.rotate((r() - 0.5)); g.scale(1.3, 0.85);
      blob(g, 0, 0, s, r, 11, 0.3);
      var gr = g.createRadialGradient(-s * 0.3, -s * 0.4, 1, 0, 0, s * 1.1);
      gr.addColorStop(0, '#F2B957'); gr.addColorStop(0.6, '#CF8A2C'); gr.addColorStop(1, '#985814');
      g.fillStyle = gr; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(110,60,12,.7)'; g.stroke();
      for (var i = 0; i < 16; i++) {
        var a = r() * TAU, d = r() * s * 0.85;
        g.fillStyle = r() < 0.5 ? 'rgba(250,215,140,.9)' : 'rgba(130,70,15,.6)';
        g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, 0.8 + r() * 1.3, 0, TAU); g.fill();
      }
      g.restore();
    },
    fries: function (g, x, y, r) {
      var L = 22 + r() * 16, w = 9 + r() * 2;
      g.save(); g.translate(x, y + 5); g.rotate((r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.75));
      var gr = g.createLinearGradient(-w / 2, 0, w / 2, 0);
      gr.addColorStop(0, '#FBE6A8'); gr.addColorStop(0.45, '#F1C860'); gr.addColorStop(1, '#C98F30');
      rrect(g, -w / 2, -L, w, L, 2.5); g.fillStyle = gr; g.fill();
      g.lineWidth = 1; g.strokeStyle = 'rgba(150,95,25,.6)'; g.stroke();
      g.fillStyle = 'rgba(190,120,40,.35)'; rrect(g, -w / 2, -L, w, 5, 2.5); g.fill();
      g.restore();
    },
    tomato: cube('#F06244', '#D32F1F', '#A51F14', true),
    cucumber: cube('#DCE9AE', '#B5CC74', '#3E6A1D', false),
    cabbage: function (g, x, y, r) { shred(g, x, y, r, 20 + r() * 16, 3.2, r() < 0.5 ? '#EEF3D2' : '#D9E8AC', 'rgba(115,145,60,.5)'); },
    carrot: function (g, x, y, r) { shred(g, x, y, r, 16 + r() * 12, 2.6, '#EF7B22', 'rgba(150,65,10,.55)'); },
    cheese: function (g, x, y, r) { shred(g, x, y, r, 16 + r() * 12, 3.4, '#F5CB45', 'rgba(170,120,20,.5)', '#FCE58F'); },
    pepper: function (g, x, y, r) {
      var red = r() < 0.6;
      shred(g, x, y, r, 16 + r() * 10, 5, red ? '#CC3220' : '#4F8F25', red ? 'rgba(110,20,10,.6)' : 'rgba(30,70,15,.6)', red ? '#EE6A50' : '#86C24E');
    },
    corn: function (g, x, y, r) {
      for (var i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) {
        var kx = x + (r() - 0.5) * 14, ky = y + (r() - 0.5) * 8, w = 6.5;
        rrect(g, kx - w / 2, ky - w * 0.45, w, w * 0.9, 2.2); g.fillStyle = '#F6C42E'; g.fill();
        g.lineWidth = 1; g.strokeStyle = '#C48A0C'; g.stroke();
        g.fillStyle = 'rgba(255,244,190,.9)'; g.beginPath(); g.arc(kx - 1.2, ky - 1.2, 1.2, 0, TAU); g.fill();
      }
    },
    mushroom: function (g, x, y, r) {
      var w = 17 + r() * 5;
      g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 1.2); g.scale(1, 0.8);
      g.beginPath(); g.moveTo(-w * 0.62, 0); g.bezierCurveTo(-w * 0.62, -w * 0.75, w * 0.62, -w * 0.75, w * 0.62, 0);
      g.lineTo(w * 0.2, 0); g.lineTo(w * 0.22, w * 0.5); g.lineTo(-w * 0.22, w * 0.5); g.lineTo(-w * 0.2, 0); g.closePath();
      g.fillStyle = '#ECDDC2'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#8A6842'; g.stroke();
      g.restore();
    }
  };

  // чесночный соус: частый тонкий зигзаг из бутылки, местами прерывается, плюс пара капель
  function drizzle(g, r, passes) {
    var pts = [], per = 8, N = passes * per, keep = [], k;
    for (k = 0; k <= N; k++) {
      var t = k / N, v = -0.72 + 1.5 * t, half = Math.sqrt(Math.max(0, 1 - v * v));
      var ph = (k % per) / per, tri = (Math.floor(k / per) % 2 ? 1 : -1) * (1 - 2 * ph);
      var u = tri * half * 0.7 + (r() - 0.5) * 0.05;
      var p = heapXY(u, v); pts.push([p[0], p[1] - 4]);
      keep.push(r() > 0.09);
    }
    function path(dx, dy) {
      g.beginPath();
      var on = false;
      for (var i = 0; i < pts.length; i++) {
        if (!keep[i]) { on = false; continue; }
        if (!on) { g.moveTo(pts[i][0] + dx, pts[i][1] + dy); on = true; continue; }
        var q = pts[i - 1];
        g.quadraticCurveTo(q[0] + dx, q[1] + dy, (q[0] + pts[i][0]) / 2 + dx, (q[1] + pts[i][1]) / 2 + dy);
        g.lineTo(pts[i][0] + dx, pts[i][1] + dy);
      }
    }
    g.lineCap = g.lineJoin = 'round';
    path(1, 2); g.strokeStyle = 'rgba(105,58,18,.22)'; g.lineWidth = 4.4; g.stroke();
    path(0, 0); g.strokeStyle = '#FBF6EA'; g.lineWidth = 3.4; g.stroke();
    path(-0.6, -0.9); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1; g.stroke();
    for (k = 0; k < 4; k++) {
      var a = r() * TAU, d = Math.sqrt(r()) * 0.6, c = heapXY(Math.cos(a) * d, Math.sin(a) * d), s = 4 + r() * 3;
      g.fillStyle = 'rgba(105,58,18,.2)'; blob(g, c[0] + 1, c[1] - 2, s, r, 8, 0.4); g.fill();
      g.fillStyle = '#FBF6EA'; blob(g, c[0], c[1] - 3.5, s, r, 8, 0.4); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(c[0] - s * 0.3, c[1] - 3.5 - s * 0.35, s * 0.35, s * 0.18, -0.3, 0, TAU); g.fill();
    }
  }

  function paintTop(g, r) {
    var ing = D.cuts[api.variant].ing, big = api.variant === 'bigbee';
    var has = function (k) { return ing.indexOf(k) >= 0; };
    DOME = big ? 76 : 66;

    ruffle(g);

    g.save();
    // всё, что над передним краем лаваша
    g.beginPath();
    g.moveTo(-(RT + 10), 0); g.ellipse(0, 0, RT + 10, 260, 0, Math.PI, TAU, false); g.closePath();
    g.ellipse(0, 0, RT - 1, (RT - 1) * K, 0, 0, TAU);
    g.clip();

    // основа горки
    var S = 48, top = [], k, j, u, v, best;
    for (k = 0; k <= S; k++) {
      u = -1 + 2 * k / S; best = 0;
      for (j = 0; j <= 30; j++) {
        v = -1 + 2 * j / 30;
        if (u * u + v * v > 1) continue;
        best = Math.min(best, v * RT * K * 0.93 - heapH(u, v));
      }
      top.push([u * RT * 0.93, best - 3 * Math.sin(k * 1.7) - 2]);
    }
    g.beginPath(); g.moveTo(-RT * 0.93, 0);
    top.forEach(function (p) { g.lineTo(p[0], p[1]); });
    g.lineTo(RT * 0.93, 0);
    g.ellipse(0, 0, RT, RT * K, 0, 0, Math.PI, false);
    g.closePath();
    var dg = g.createLinearGradient(0, -DOME - 20, 0, RT * K);
    dg.addColorStop(0, '#D49C58'); dg.addColorStop(1, '#A56A31');
    g.fillStyle = dg; g.fill();

    // кусочки: сначала дальние
    var list = [], m = big ? 1.25 : 1;
    function add(kind, n) {
      for (var q = 0; q < n * m; q++) {
        var a = r() * TAU, d = Math.sqrt(r()) * 0.97;
        list.push({ k: kind, u: Math.cos(a) * d, v: Math.sin(a) * d });
      }
    }
    add('crumbs', 230);
    if (has('chicken')) add('chicken', 62);
    if (has('crispy')) add('crispy', 26);
    if (has('cabbage')) add('cabbage', 72);
    if (has('carrot')) add('carrot', 26);
    if (has('cheese')) add('cheese', 26);
    if (has('corn')) add('corn', 18);
    if (has('pepper')) add('pepper', 16);
    if (has('mushroom')) add('mushroom', 10);
    if (has('cucumber')) add('cucumber', 18);
    if (has('tomato')) add('tomato', 22);
    if (has('potato')) add('fries', 9);
    list.sort(function (a, b) { return (a.k === 'crumbs' ? -2 : a.v) - (b.k === 'crumbs' ? -2 : b.v); });
    list.forEach(function (p) { var xy = heapXY(p.u, p.v); BITS[p.k](g, xy[0], xy[1], r); });
    if (has('sauce')) drizzle(g, r, 8);
    g.restore();

    // передний край лаваша: видна толщина
    g.lineCap = 'round';
    g.beginPath(); g.ellipse(0, 0, RT - 1, (RT - 1) * K, 0, 0.04, Math.PI - 0.04, false);
    g.lineWidth = 7; g.strokeStyle = '#EFD9A8'; g.stroke();
    g.beginPath(); g.ellipse(0, -1.5, RT - 2, (RT - 2) * K, 0, 0.08, Math.PI - 0.08, false);
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,250,232,.9)'; g.stroke();
    g.beginPath(); g.ellipse(0, 4.2, RT, RT * K, 0, 0.05, Math.PI - 0.05, false);
    g.lineWidth = 1.4; g.strokeStyle = 'rgba(130,85,30,.5)'; g.stroke();
  }

  /* ---------- бумага: полосы как у пчелы ---------- */
  var YEL = '#FFD23F', INK = '#141210';
  var PAPER_SHADE = [[0, 'rgba(0,0,0,.42)'], [0.22, 'rgba(255,255,255,.15)'], [0.4, 'rgba(255,255,255,.04)'], [0.75, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,.45)']];

  function honey(g) {
    var s = 8, w = Math.sqrt(3) * s;
    g.strokeStyle = 'rgba(150,100,0,.17)'; g.lineWidth = 0.9;
    for (var row = 0; row < 40; row++) {
      var cy = PAPER_Y - 12 + row * s * 1.5;
      if (cy > BOTTOM + 12) break;
      for (var col = -16; col < 16; col++) {
        var cx = col * w + (row % 2 ? w / 2 : 0);
        g.beginPath();
        for (var k = 0; k < 6; k++) {
          var a = Math.PI / 6 + k * Math.PI / 3, px = cx + s * 0.9 * Math.cos(a), py = cy + s * 0.9 * Math.sin(a);
          if (k) g.lineTo(px, py); else g.moveTo(px, py);
        }
        g.closePath(); g.stroke();
      }
    }
  }

  function paintPaper(g, r) {
    var y, i, rr;
    var r0 = rp(PAPER_Y);
    // тень бумаги на лаваше
    g.save(); bodyPath(g); g.clip();
    g.beginPath(); g.rect(-400, -400, 800, 3400); belowArc(g, PAPER_Y, r0); g.clip('evenodd');
    g.beginPath(); g.ellipse(0, PAPER_Y - 2, r0, r0 * K, 0, 0, Math.PI, false);
    g.lineWidth = 12; g.strokeStyle = 'rgba(100,60,15,.18)'; g.stroke();
    g.restore();

    g.save(); paperPath(g); g.clip();
    g.fillStyle = YEL; g.fillRect(-RT, PAPER_Y - 60, RT * 2, BOTTOM + 80 - PAPER_Y);
    honey(g);
    for (i = 0; ; i++) {
      var yA = PAPER_Y + BAND * (2 * i + 1), yB = yA + BAND;
      if (yA > BOTTOM + 10) break;
      g.beginPath(); belowArc(g, yA, rp(yA)); belowArc(g, yB, rp(yB));
      g.fillStyle = INK; g.fill('evenodd');
    }
    for (y = PAPER_Y - 40; y < BOTTOM + 8; y += 2) {
      rr = Math.max(rp(y), 3);
      g.fillStyle = cylGrad(g, rr, PAPER_SHADE); g.fillRect(-rr - 1, y, rr * 2 + 2, 2.6);
    }
    // мятые складки
    g.lineCap = 'round';
    for (i = 0; i < 8; i++) {
      var u = -0.75 + r() * 1.5, f = Math.sqrt(1 - u * u), y0 = PAPER_Y + 6 + r() * 40, y1 = y0 + 60 + r() * 130;
      g.beginPath();
      g.moveTo(u * rp(y0), y0 + K * rp(y0) * f); g.lineTo(u * rp(y1), y1 + K * rp(y1) * f);
      g.lineWidth = 3 + r() * 4; g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.1)'; g.stroke();
    }
    g.restore();
    g.beginPath(); g.ellipse(0, PAPER_Y, r0, r0 * K, 0, 0.02, Math.PI - 0.02, false);
    g.lineWidth = 1.8; g.strokeStyle = 'rgba(255,250,225,.8)'; g.stroke();
    paperPath(g); g.lineWidth = 1.4; g.strokeStyle = 'rgba(20,18,16,.6)'; g.stroke();
  }

  /* ---------- слои рисуются один раз на вариант и размер ---------- */
  var bodyLayer = document.createElement('canvas'), paperLayer = document.createElement('canvas');
  var layerScale = 0;
  function prep(cv, ps) {
    cv.width = Math.ceil(BOX.w * ps); cv.height = Math.ceil(BOX.h * ps);
    var g = cv.getContext('2d');
    g.setTransform(ps, 0, 0, ps, -BOX.x * ps, -BOX.y * ps);
    return g;
  }
  function buildLayers(ps) {
    layerScale = ps;
    paintBody(prep(bodyLayer, ps), SEC.rng((SEEDS[api.variant] || 7) * 7 + 3));
    paintPaper(prep(paperLayer, ps), SEC.rng(91));
  }
  function drawLayer(g, cv) { g.drawImage(cv, BOX.x, BOX.y, BOX.w, BOX.h); }

  /* ---------- пчела ---------- */
  function wing(g, x, y, rx, ry, ang, flap, a) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(1, flap);
    g.beginPath(); g.ellipse(-rx * 0.25, -ry, rx, ry, 0, 0, TAU);
    g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.fill();
    g.lineWidth = 2; g.strokeStyle = 'rgba(22,19,14,.55)'; g.stroke();
    g.strokeStyle = 'rgba(22,19,14,.3)'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-rx * 0.4, -ry * 1.2, -rx * 1.0, -ry * 1.3); g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-rx * 0.1, -ry * 1.5, rx * 0.4, -ry * 1.7); g.stroke();
    g.restore();
  }
  var BLK = '#16130E';
  function drawBee(g, x, y, S, dir, rot, t) {
    g.save();
    g.translate(x, y); g.rotate(rot); g.scale(dir * S / 100, S / 100);
    var flap = reduce ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(t * TAU * 11));
    wing(g, -12, -24, 30, 18, -0.55, flap, 0.45);
    // брюшко
    g.save();
    g.beginPath(); g.ellipse(-12, 4, 38, 29, 0, 0, TAU);
    var bg = g.createRadialGradient(-22, -10, 4, -12, 4, 44);
    bg.addColorStop(0, '#FFE680'); bg.addColorStop(0.6, '#FFC928'); bg.addColorStop(1, '#DC980A');
    g.fillStyle = bg; g.fill(); g.clip();
    g.fillStyle = BLK;
    [[-44, 10], [-25, 11], [-5, 11]].forEach(function (b) {
      g.beginPath(); g.moveTo(b[0], -40); g.quadraticCurveTo(b[0] - 7, 4, b[0], 44);
      g.lineTo(b[0] + b[1], 44); g.quadraticCurveTo(b[0] + b[1] - 7, 4, b[0] + b[1], -40); g.closePath(); g.fill();
    });
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-20, -12, 14, 5, -0.2, 0, TAU); g.fill();
    g.restore();
    g.beginPath(); g.ellipse(-12, 4, 38, 29, 0, 0, TAU); g.lineWidth = 3; g.strokeStyle = BLK; g.stroke();
    g.beginPath(); g.moveTo(-48, 0); g.lineTo(-62, 6); g.lineTo(-48, 11); g.closePath(); g.fillStyle = BLK; g.fill();
    // лапки
    g.strokeStyle = BLK; g.lineWidth = 2.6; g.lineCap = 'round';
    [-18, -4, 10].forEach(function (lx) { g.beginPath(); g.moveTo(lx, 30); g.quadraticCurveTo(lx - 3, 40, lx - 8, 43); g.stroke(); });
    // голова
    g.beginPath(); g.arc(30, -2, 21, 0, TAU); g.fillStyle = BLK; g.fill();
    g.beginPath(); g.ellipse(38, -8, 8, 9, 0, 0, TAU); g.fillStyle = '#FFF9E6'; g.fill();
    g.beginPath(); g.arc(40.5, -7, 4.6, 0, TAU); g.fillStyle = BLK; g.fill();
    g.beginPath(); g.arc(42.2, -9.2, 1.7, 0, TAU); g.fillStyle = '#fff'; g.fill();
    g.beginPath(); g.arc(37, 5, 6.5, 0.35, Math.PI - 0.7); g.lineWidth = 2.4; g.strokeStyle = YEL; g.stroke();
    // усики
    g.lineWidth = 2.4; g.strokeStyle = BLK; g.fillStyle = BLK;
    g.beginPath(); g.moveTo(33, -20); g.quadraticCurveTo(37, -38, 49, -42); g.stroke();
    g.beginPath(); g.arc(50, -42, 3.4, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(25, -21); g.quadraticCurveTo(25, -40, 33, -49); g.stroke();
    g.beginPath(); g.arc(34, -49, 3.2, 0, TAU); g.fill();
    wing(g, -2, -26, 36, 21, -0.3, flap, 0.6);
    g.restore();
  }

  /* ---------- матрицы 2D ---------- */
  function mul(m, n) {
    return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
      m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  }
  function Tm(x, y) { return [1, 0, 0, 1, x, y]; }
  function Rm(a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, 0, 0]; }
  function Sm(k) { return [k, 0, 0, k, 0, 0]; }
  function apply(m, x, y) { return { x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] }; }
  function inv(m) {
    var det = m[0] * m[3] - m[1] * m[2];
    return [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det, (m[2] * m[5] - m[3] * m[4]) / det, (m[1] * m[4] - m[0] * m[5]) / det];
  }
  // поворот вокруг точки среза
  function hinge(c, dx, dy, a) { return mul(Tm(dx, c + dy), mul(Rm(a), Tm(0, -c))); }

  /* ---------- состояние ---------- */
  var cut = { c: (CMIN + CMAX) / 2, cT: (CMIN + CMAX) / 2, open: 0, vel: 0, want: false, manual: false };
  var mouse = { x: 0, y: 0, inside: false };
  var intro = { phase: reduce ? 'idle' : 'wait', t: 0, reveal: reduce ? 1 : 0, done: reduce };
  var demo = { at: -1, until: -1, used: reduce };
  var flight = null, lastWant = false, now = 0, scaleT = 1, scaleNow = 1;
  var bee = { x: 0, y: 0, px: 0, py: 0, dir: -1, dirS: -1, rot: 0, depth: 1, set: false };
  var W = 1, H = 1, DPR = 1, BASE = 1, SC = 1, narrow = false;
  var G = [1, 0, 0, 1, 0, 0], Lm = G, Um = G, kf = K;
  var TURNS = 3;

  function resize() {
    var rc = stage.getBoundingClientRect();
    W = Math.max(1, rc.width); H = Math.max(1, rc.height);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    narrow = W < 760;
    stage.classList.toggle('is-narrow', narrow);
    BASE = Math.min(H * (narrow ? 0.62 : 0.68) / 740, W * (narrow ? 0.66 : 0.4) / 340);
    ensureLayers();
  }
  function ensureLayers() {
    var ps = BASE * scaleT * DPR;
    if (!layerScale || Math.abs(ps - layerScale) / ps > 0.04) buildLayers(ps);
  }

  function helix(t) {
    var y = lerp(BOTTOM - 16, PAPER_Y - 8, t), phi = t * TURNS * TAU - Math.PI / 2;
    var rr = rp(y) + 28, p = apply(G, rr * Math.sin(phi), y + rr * K * Math.cos(phi));
    p.d = Math.cos(phi);
    return p;
  }
  function bez(a, b, c, t) {
    var u = 1 - t;
    return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y };
  }
  function hoverPoint() { return narrow ? apply(G, -70, -270) : apply(G, RT + 165, 150); }

  /* ---------- указатель ---------- */
  function interacted() { demo.used = true; demo.at = -1; if (demo.until > 0) { demo.until = -1; cut.want = cut.manual; } }
  function localAt(e) {
    var rc = stage.getBoundingClientRect();
    return apply(inv(G), e.clientX - rc.left, e.clientY - rc.top);
  }
  stage.addEventListener('pointermove', function (e) {
    var rc = stage.getBoundingClientRect();
    mouse.x = (e.clientX - rc.left) / W * 2 - 1; mouse.y = (e.clientY - rc.top) / H * 2 - 1; mouse.inside = true;
    if (!intro.done || e.pointerType === 'touch') return;
    var l = localAt(e), rr = rAt(clamp(l.y, 0, BOTTOM));
    var near = l.y > -60 && l.y < BOTTOM + 10 && Math.abs(l.x) < rr + 26;
    var keep = cut.open > 0.3 && Math.abs(l.x) < rr + 260 && l.y > -240 && l.y < BOTTOM + 160;
    if (near) { interacted(); cut.want = true; cut.cT = clamp(l.y, CMIN, CMAX); }
    else if (keep) cut.want = true;
    else if (!cut.manual) cut.want = false;
  });
  stage.addEventListener('pointerleave', function () {
    mouse.inside = false;
    if (!cut.manual && demo.until < 0) cut.want = false;
  });
  stage.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch' || !intro.done) return;
    var l = localAt(e), rr = rAt(clamp(l.y, 0, BOTTOM));
    if (l.y > -80 && l.y < BOTTOM + 20 && Math.abs(l.x) < rr + 50) {
      interacted();
      cut.cT = clamp(l.y, CMIN, CMAX);
      if (cut.open > 0.5 && cut.manual) setOpen(false); else setOpen(true);
    }
  });
  function setOpen(v) {
    cut.manual = !!v; cut.want = !!v;
    if (v && (cut.cT < CMIN || cut.cT > CMAX)) cut.cT = (CMIN + CMAX) / 2;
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
      return { k: k, el: el, line: line, pin: pin };
    });
  }
  buildLabels();

  function layoutLabels() {
    if (!labelsEl || !leadersEl) return;
    var on = cut.open > 0.62 && !narrow;
    labelsEl.classList.toggle('on', on);
    leadersEl.classList.toggle('on', on);
    if (!on) return;
    leadersEl.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var c = cut.c, rx = rAt(c) + 1.5, ry = rx * kf;
    var items = labelNodes.map(function (n) {
      var a = anchors[n.k] || { x: 0, y: 0 };
      var s = apply(Lm, a.x * rx, c + a.y * ry);
      return { n: n, x: s.x, y: s.y };
    });
    items.sort(function (p, q) { return p.y - q.y; });
    var gapY = 31, total = (items.length - 1) * gapY;
    var meanY = items.reduce(function (s, p) { return s + p.y; }, 0) / items.length;
    var top = clamp(meanY - total / 2, 84, H - 40 - total);
    var capC = apply(Lm, 0, c);
    var colX = Math.min(W - 280, capC.x + rx * SC + 150);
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
    scaleT = D.cuts[id].scale || 1;
    paintSection();
    buildLayers(BASE * scaleT * DPR);
    buildLabels();
    if (intro.done && !reduce) flight = { t: 0 };
    notify();
  };
  api.setOpen = function (v) { interacted(); setOpen(v); };
  api.toggle = function () { interacted(); setOpen(!(cut.want && cut.open > 0.2)); };
  api.show = function (id) { api.setVariant(id); interacted(); setOpen(true); };
  api.setLang = function (l) { api.lang = l; buildLabels(); };

  /* ---------- кадр ---------- */
  function update(dt) {
    now += dt;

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
    if (!demo.used && demo.at > 0 && now > demo.at) {
      demo.at = -1; demo.until = now + 3.4; demo.used = true;
      cut.cT = lerp(CMIN, CMAX, 0.42); cut.want = true;
    }
    if (demo.until > 0 && now > demo.until) { demo.until = -1; if (!cut.manual && !mouse.inside) cut.want = false; }

    // раскрытие: пружина с лёгким перелётом
    var target = cut.want ? 1 : 0;
    if (reduce) cut.open = damp(cut.open, target, 14, dt);
    else {
      cut.vel += (150 * (target - cut.open) - 17 * cut.vel) * dt;
      cut.open += cut.vel * dt;
      if (cut.open < 0) { cut.open = 0; cut.vel = 0; }
    }
    cut.c = damp(cut.c, cut.cT, 12, dt);
    api.isOpen = cut.want;
    if (cut.want !== lastWant) { lastWant = cut.want; notify(); }

    // кебаб
    var o = clamp(cut.open, 0, 1.2), o1 = Math.min(o, 1);
    scaleNow = damp(scaleNow, scaleT, 4, dt);
    SC = BASE * scaleNow * (1 - 0.05 * o1);
    var sway = reduce ? 0 : 0.03 * Math.sin(now * 0.55);
    var bob = reduce ? 0 : 5 * Math.sin(now * 0.9);
    var mx = mouse.inside ? mouse.x : 0;
    var cx = W * 0.5 + mx * 8, cy = H * (narrow ? 0.54 : 0.5) + bob + 16 * o1;
    G = mul(Tm(cx, cy), mul(Rm(TILT + sway + mx * 0.02), mul(Sm(SC), Tm(0, -YC))));
    var c = cut.c, rc = rAt(c), gap = (64 + rc * 0.75) * o;
    Lm = mul(G, hinge(c, -5 * o, 18 * o, -0.07 * o));
    Um = mul(G, hinge(c, 10 * o, -gap, 0.1 * o));
    kf = K + 0.2 * o1;

    // пчела
    var p, depth = 1;
    var entry = { x: W + 140, y: -80 };
    if (intro.phase === 'wait') p = entry;
    else if (intro.phase === 'enter') {
      p = bez(entry, { x: W * 0.82, y: H * 0.95 }, helix(0), smooth(clamp(intro.t / 1.15, 0, 1)));
    } else if (intro.phase === 'wrap') {
      var t2 = ease(clamp(intro.t / 3.0, 0, 1));
      intro.reveal = t2;
      p = helix(t2); depth = p.d;
    } else if (intro.phase === 'exit') {
      var e0 = helix(1), e2 = hoverPoint();
      p = bez(e0, { x: e0.x + 160 * SC, y: e0.y - 220 * SC }, e2, smooth(clamp(intro.t / 1.0, 0, 1)));
    } else {
      // парит рядом, а когда кебаб открыт — заглядывает в разрез слева
      p = o > 0.4 ? apply(Lm, -(rc + 70), c - 40) : hoverPoint();
      if (!reduce) { p.x += 10 * Math.sin(now * 1.3); p.y += 7 * Math.sin(now * 2.6); }
    }
    if (intro.phase === 'idle' && bee.set) {
      bee.x = damp(bee.x, p.x, 4, dt); bee.y = damp(bee.y, p.y, 4, dt);
    } else { bee.x = p.x; bee.y = p.y; }
    bee.depth = depth;
    if (flight) {
      flight.t += dt / 1.7;
      var ft = flight.t, ang = Math.PI * 0.5 + ease(clamp(ft, 0, 1)) * TAU, ry0 = 230;
      var rr = rAt(ry0) + 80;
      var fp = apply(G, Math.sin(ang) * rr, ry0 + Math.cos(ang) * rr * K - 60 * Math.sin(ft * Math.PI));
      var w = smooth(clamp(ft * 4, 0, 1)) * (1 - smooth(clamp((ft - 0.8) * 5, 0, 1)));
      bee.x = lerp(bee.x, fp.x, w); bee.y = lerp(bee.y, fp.y, w);
      if (w > 0.5) bee.depth = Math.cos(ang);
      if (ft >= 1) flight = null;
    }
    if (!bee.set) { bee.px = bee.x; bee.py = bee.y; bee.set = true; }
    var vx = (bee.x - bee.px) / Math.max(dt, 1e-3), vy = (bee.y - bee.py) / Math.max(dt, 1e-3);
    bee.px = bee.x; bee.py = bee.y;
    var center = apply(G, 0, 200);
    if (Math.abs(vx) > 60) bee.dir = vx > 0 ? 1 : -1;
    else if (Math.abs(vx) < 20) bee.dir = center.x > bee.x ? 1 : -1;
    bee.dirS = damp(bee.dirS, bee.dir, 9, dt);
    bee.rot = damp(bee.rot, clamp(vy * bee.dir / 1100, -0.5, 0.5), 8, dt);

    layoutLabels();
  }

  function drawPaper(g) {
    if (intro.reveal >= 1) { drawLayer(g, paperLayer); return; }
    if (intro.reveal <= 0) return;
    var y = lerp(BOTTOM + 14, PAPER_Y - 30, intro.reveal);
    g.save(); g.beginPath(); belowArc(g, y, rp(clamp(y, PAPER_Y, BOTTOM)) + 2); g.clip();
    drawLayer(g, paperLayer); g.restore();
  }
  function setM(m) { ctx.setTransform(m[0] * DPR, m[1] * DPR, m[2] * DPR, m[3] * DPR, m[4] * DPR, m[5] * DPR); }
  function drawBeeNow() {
    var d = bee.dirS;
    if (Math.abs(d) < 0.1) d = d < 0 ? -0.1 : 0.1;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawBee(ctx, bee.x, bee.y, 100 * BASE * (0.9 + 0.1 * bee.depth), d, bee.rot, now);
  }

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    if (bee.depth < 0) drawBeeNow();
    var o = cut.open;
    if (o < 0.004) {
      setM(G); drawLayer(ctx, bodyLayer); drawPaper(ctx);
    } else {
      var c = cut.c, rx = rAt(c) + 1.5, ry = rx * kf;
      // нижняя половина и срез
      setM(Lm);
      ctx.save(); ctx.beginPath(); ctx.rect(-600, c, 1200, 3000); ctx.ellipse(0, c, rx, ry, 0, 0, TAU); ctx.clip();
      drawLayer(ctx, bodyLayer); drawPaper(ctx);
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, c, rx, ry, 0, 0, TAU); ctx.clip();
      ctx.drawImage(secCanvas, -rx / 0.98, c - ry / 0.98, 2 * rx / 0.98, 2 * ry / 0.98);
      var sg = ctx.createLinearGradient(0, c - ry, 0, c + ry);
      sg.addColorStop(0, 'rgba(70,40,10,.2)'); sg.addColorStop(0.5, 'rgba(70,40,10,0)'); sg.addColorStop(1, 'rgba(255,245,220,.06)');
      ctx.fillStyle = sg; ctx.fillRect(-rx, c - ry, 2 * rx, 2 * ry);
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, c, rx, ry, 0, 0, TAU); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(120,75,25,.45)'; ctx.stroke();
      // верхняя половина
      setM(Um);
      ctx.save(); ctx.beginPath(); ctx.rect(-600, c - 3000, 1200, 3000); ctx.ellipse(0, c, rx, rx * K, 0, 0, TAU); ctx.clip();
      drawLayer(ctx, bodyLayer); drawPaper(ctx);
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, c, rx - 1, (rx - 1) * K, 0, 0.05, Math.PI - 0.05, false);
      ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(120,75,25,.55)'; ctx.stroke();
    }
    if (bee.depth >= 0) drawBeeNow();
  }

  resize();
  if ('ResizeObserver' in window) new ResizeObserver(function () { resize(); render(); }).observe(stage);
  else window.addEventListener('resize', function () { resize(); render(); });

  var last = 0, running = false, inView = true;
  function frame(ts) {
    if (!running) return;
    requestAnimationFrame(frame);
    var dt = last ? Math.min((ts - last) / 1000, 0.05) : 1 / 60;
    last = ts;
    update(dt); render();
  }
  function setRunning(v) {
    if (v === running) return;
    running = v; last = 0;
    if (v) requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      inView = es[0].isIntersecting; setRunning(inView && !document.hidden);
    }, { threshold: 0.02 }).observe(stage);
  }
  document.addEventListener('visibilitychange', function () { setRunning(inView && !document.hidden); });

  // для проверки и скриншотов: ?at=7 — перемотать на 7 секунд, ?cut=0.5 — открыть разрез, ?v=bigbee — выбрать кебаб
  var qs = new URLSearchParams(location.search);
  if (qs.has('v') && D.cuts[qs.get('v')]) { api.setVariant(qs.get('v')); flight = null; scaleNow = scaleT; }
  if (qs.has('at')) {
    var steps = Math.round(parseFloat(qs.get('at')) * 60) || 0;
    for (var st = 0; st < steps; st++) update(1 / 60);
  }
  if (qs.has('cut')) {
    intro.done = true; intro.phase = 'idle'; intro.reveal = 1; demo.used = true;
    stage.classList.add('is-ready');
    cut.cT = cut.c = lerp(CMIN, CMAX, parseFloat(qs.get('cut')) || 0.4);
    cut.want = cut.manual = true; cut.open = 1;
    for (var s2 = 0; s2 < 120; s2++) update(1 / 60);
  }
  if (reduce) stage.classList.add('is-ready');
  update(1 / 60); render();
  api.ready = true;
  setRunning(true);
  notify();
})();
