/* Рисует кебаб в поперечном разрезе на 2D-канвасе.
   Этот рисунок виден на срезе кебаба на первом экране и на карточке Big Bee в меню.
   draw() возвращает «якоря» — по одной точке на каждый ингредиент
   в долях радиуса (x вправо, y вниз), чтобы подвести к ним подписи. */
window.HBSection = (function () {
  'use strict';

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var TAU = Math.PI * 2;

  function wobblyPath(g, x, y, r, rand, n, jit) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = (i / n) * TAU;
      var rr = r * (1 - jit / 2 + rand() * jit);
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    g.beginPath();
    var m0 = mid(pts[n - 1], pts[0]);
    g.moveTo(m0[0], m0[1]);
    for (var k = 0; k < n; k++) {
      var p = pts[k], q = pts[(k + 1) % n], m = mid(p, q);
      g.quadraticCurveTo(p[0], p[1], m[0], m[1]);
    }
    g.closePath();
  }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }

  function strip(g, x, y, len, ang, bend, w, outer, inner) {
    var dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2;
    var nx = -Math.sin(ang) * bend, ny = Math.cos(ang) * bend;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - dx, y - dy); g.quadraticCurveTo(x + nx, y + ny, x + dx, y + dy);
    g.strokeStyle = outer; g.lineWidth = w; g.stroke();
    if (inner) { g.strokeStyle = inner; g.lineWidth = w * 0.45; g.stroke(); }
  }

  var P = {
    chicken: function (g, x, y, s, r) {
      g.save(); g.translate(x, y); g.rotate(r() * TAU);
      g.scale(2.1 + r() * 0.8, 0.55 + r() * 0.2);
      wobblyPath(g, 0, 0, s * 0.62, r, 11, 0.6);
      var gr = g.createLinearGradient(0, -s * 0.6, 0, s * 0.6);
      gr.addColorStop(0, '#9B5A27'); gr.addColorStop(0.35, '#D89A5B'); gr.addColorStop(1, '#B36F35');
      g.fillStyle = gr; g.fill();
      g.lineWidth = 2.2; g.strokeStyle = 'rgba(110,58,22,.85)'; g.stroke();
      g.strokeStyle = 'rgba(95,48,16,.55)'; g.lineWidth = 2.5;
      for (var i = 0; i < 2; i++) {
        g.beginPath(); var yy = (r() - 0.5) * s * 0.5;
        g.moveTo(-s * 0.4, yy); g.lineTo(s * 0.35, yy + (r() - 0.5) * 6); g.stroke();
      }
      g.restore();
    },
    crispy: function (g, x, y, s, r) {
      s *= 1.15;
      g.save(); g.translate(x, y); g.rotate(r() * TAU); g.scale(1.25, 0.9);
      wobblyPath(g, 0, 0, s * 0.7, r, 12, 0.35);
      g.fillStyle = '#C47A1B'; g.fill();
      g.lineWidth = 2; g.strokeStyle = '#8E520F'; g.stroke();
      for (var i = 0; i < 18; i++) {
        var a = r() * TAU, d = s * (0.52 + r() * 0.16);
        g.fillStyle = r() < 0.5 ? '#EDB24C' : '#8F5110';
        g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, 1.5 + r() * 2.5, 0, TAU); g.fill();
      }
      wobblyPath(g, 0, 0, s * 0.44, r, 9, 0.3);
      g.fillStyle = '#F4E3C2'; g.fill();
      g.strokeStyle = 'rgba(200,160,100,.6)'; g.lineWidth = 1.5;
      for (var k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-s * 0.3, (k - 1) * s * 0.14); g.lineTo(s * 0.3, (k - 1) * s * 0.14 + 3); g.stroke(); }
      g.restore();
    },
    cabbage: function (g, x, y, s, r) {
      strip(g, x, y, s * (1.6 + r() * 1.2), r() * TAU, (r() - 0.5) * s * 1.2, s * (0.26 + r() * 0.1),
        r() < 0.5 ? '#B9D584' : '#CFE2A1', '#F3F7DE');
    },
    carrot: function (g, x, y, s, r) {
      strip(g, x, y, s * (1.3 + r() * 1.0), r() * TAU, (r() - 0.5) * s * 0.7, s * (0.2 + r() * 0.07), '#E2691A', '#F8A443');
    },
    potato: function (g, x, y, s, r) {
      var w = s * (0.85 + r() * 0.3);
      g.save(); g.translate(x, y); g.rotate(r() * TAU);
      roundRect(g, -w / 2, -w / 2, w, w * (0.85 + r() * 0.3), 5);
      g.fillStyle = '#F5D27C'; g.fill();
      g.lineWidth = 3; g.strokeStyle = '#D19A3C'; g.stroke();
      g.fillStyle = 'rgba(255,246,214,.7)'; roundRect(g, -w / 2 + 5, -w / 2 + 5, w * 0.35, w * 0.2, 3); g.fill();
      g.restore();
    },
    tomato: function (g, x, y, s, r) {
      var rr = s * (0.85 + r() * 0.25);
      g.save(); g.translate(x, y); g.rotate(r() * TAU);
      g.beginPath(); g.arc(0, 0, rr, Math.PI * 0.05, Math.PI * 0.95); g.closePath();
      g.fillStyle = '#C7261A'; g.fill();
      g.beginPath(); g.arc(0, rr * 0.04, rr * 0.78, Math.PI * 0.1, Math.PI * 0.9); g.closePath();
      g.fillStyle = '#E9533A'; g.fill();
      g.fillStyle = 'rgba(245,140,100,.9)';
      g.beginPath(); g.ellipse(0, rr * 0.42, rr * 0.42, rr * 0.2, 0, 0, TAU); g.fill();
      g.fillStyle = '#F6DFA6';
      for (var i = 0; i < 5; i++) { g.beginPath(); g.ellipse((i - 2) * rr * 0.16, rr * 0.42 + (r() - 0.5) * 4, 3, 1.8, r(), 0, TAU); g.fill(); }
      g.restore();
    },
    cucumber: function (g, x, y, s, r) {
      var rx = s * (0.7 + r() * 0.2), ry = rx * (0.6 + r() * 0.3);
      g.save(); g.translate(x, y); g.rotate(r() * TAU);
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU);
      g.fillStyle = '#A9BE62'; g.fill(); g.lineWidth = 4.5; g.strokeStyle = '#33561A'; g.stroke();
      g.beginPath(); g.ellipse(0, 0, rx * 0.55, ry * 0.55, 0, 0, TAU); g.fillStyle = '#D5E0A2'; g.fill();
      g.fillStyle = '#F4F4DC';
      for (var i = 0; i < 6; i++) { var a = (i / 6) * TAU; g.beginPath(); g.ellipse(Math.cos(a) * rx * 0.3, Math.sin(a) * ry * 0.3, 2.6, 1.5, a, 0, TAU); g.fill(); }
      g.restore();
    },
    corn: function (g, x, y, s, r) {
      var n = 3 + Math.floor(r() * 3);
      for (var i = 0; i < n; i++) {
        var kx = x + (r() - 0.5) * s * 1.2, ky = y + (r() - 0.5) * s * 1.2, w = s * 0.42;
        g.save(); g.translate(kx, ky); g.rotate(r() * TAU);
        roundRect(g, -w / 2, -w * 0.45, w, w * 0.9, 5);
        g.fillStyle = '#F4BD22'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#C98E0B'; g.stroke();
        g.fillStyle = 'rgba(255,240,170,.8)'; g.beginPath(); g.arc(-w * 0.15, -w * 0.15, w * 0.13, 0, TAU); g.fill();
        g.restore();
      }
    },
    pepper: function (g, x, y, s, r) {
      var red = r() < 0.6;
      strip(g, x, y, s * (1.2 + r() * 0.9), r() * TAU, (r() - 0.5) * s, s * (0.28 + r() * 0.07),
        red ? '#B8261A' : '#4F8F25', red ? '#E14A33' : '#7DBA45');
    },
    mushroom: function (g, x, y, s, r) {
      var w = s * (1.05 + r() * 0.3);
      g.save(); g.translate(x, y); g.rotate(r() * TAU);
      g.beginPath();
      g.moveTo(-w * 0.62, 0);
      g.bezierCurveTo(-w * 0.62, -w * 0.75, w * 0.62, -w * 0.75, w * 0.62, 0);
      g.lineTo(w * 0.2, 0); g.lineTo(w * 0.22, w * 0.55); g.lineTo(-w * 0.22, w * 0.55); g.lineTo(-w * 0.2, 0);
      g.closePath();
      g.fillStyle = '#E8D9BC'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#7E5B36'; g.stroke();
      g.strokeStyle = 'rgba(150,115,75,.55)'; g.lineWidth = 1.4;
      for (var i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * w * 0.1, -w * 0.05); g.lineTo(i * w * 0.16, -w * 0.38); g.stroke(); }
      g.restore();
    },
    cheese: function (g, x, y, s, r) {
      g.save(); g.globalAlpha = 0.88;
      g.translate(x, y); g.rotate(r() * TAU); g.scale(1.7, 0.75);
      wobblyPath(g, 0, 0, s * 0.62, r, 10, 0.55);
      g.fillStyle = '#F1C232'; g.fill();
      g.globalAlpha = 0.7; g.fillStyle = '#FBE38D';
      wobblyPath(g, -s * 0.12, -s * 0.12, s * 0.28, r, 7, 0.5); g.fill();
      g.restore();
    },
    sauce: function (g, x, y, s, r) {
      g.save(); g.translate(x, y); g.rotate(r() * TAU); g.scale(1.4 + r() * 0.6, 0.7 + r() * 0.3);
      wobblyPath(g, 2, 3, s * 0.7, r, 10, 0.5);
      g.fillStyle = 'rgba(120,85,35,.16)'; g.fill();
      wobblyPath(g, 0, 0, s * 0.7, r, 10, 0.5);
      g.fillStyle = 'rgba(253,249,238,.95)'; g.fill();
      g.fillStyle = 'rgba(255,255,255,.95)';
      g.beginPath(); g.ellipse(-s * 0.2, -s * 0.22, s * 0.18, s * 0.06, -0.3, 0, TAU); g.fill();
      g.restore();
    }
  };

  function roundRect(g, x, y, w, h, rad) {
    g.beginPath();
    g.moveTo(x + rad, y); g.lineTo(x + w - rad, y); g.quadraticCurveTo(x + w, y, x + w, y + rad);
    g.lineTo(x + w, y + h - rad); g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    g.lineTo(x + rad, y + h); g.quadraticCurveTo(x, y + h, x, y + h - rad);
    g.lineTo(x, y + rad); g.quadraticCurveTo(x, y, x + rad, y); g.closePath();
  }

  /* Сколько кусочков каждого вида на весь срез. */
  var COUNT = { cabbage: 34, carrot: 20, pepper: 10, chicken: 13, crispy: 7, potato: 8,
                mushroom: 5, corn: 7, cucumber: 6, tomato: 6, cheese: 6, sauce: 7 };
  var ORDER = ['cabbage', 'carrot', 'pepper', 'chicken', 'crispy', 'potato', 'mushroom',
               'corn', 'cucumber', 'tomato', 'cheese', 'sauce'];

  /* opts.top — вид сверху: только начинка, без кольца лаваша; opts.chunky — крупные кусочки для маленького среза */
  function draw(canvas, ing, seed, opts) {
    var top = !!(opts && opts.top), chunky = !!(opts && opts.chunky);
    var S = canvas.width, c = S / 2, R = S * 0.49, Rf = top ? S * 0.5 : R * 0.8;
    var g = canvas.getContext('2d');
    var r = rng(seed || 11);
    var s = top ? S / 19 : chunky ? S / 14 : S / 23; // базовый размер кусочка
    g.clearRect(0, 0, S, S);

    // лаваш снаружи
    if (!top) {
      var lg = g.createRadialGradient(c, c, Rf, c, c, R);
      lg.addColorStop(0, '#F3DDAA'); lg.addColorStop(0.7, '#E4C285'); lg.addColorStop(1, '#C99752');
      g.fillStyle = lg; g.beginPath(); g.arc(c, c, R, 0, TAU); g.fill();
    }

    // начинка
    g.save();
    wobblyPath(g, c, c, Rf, r, 40, 0.04);
    g.clip();
    g.fillStyle = chunky ? '#C8914E' : '#C99A5E'; g.fillRect(0, 0, S, S);
    for (var m = 0; m < 70; m++) {
      var mx = c + (r() - 0.5) * 2 * Rf, my = c + (r() - 0.5) * 2 * Rf, mr = 20 + r() * 60;
      var mg = g.createRadialGradient(mx, my, 0, mx, my, mr);
      var juicy = r() < 0.5;
      mg.addColorStop(0, juicy ? 'rgba(200,140,70,.25)' : chunky ? 'rgba(250,244,226,.18)' : 'rgba(250,244,226,.5)');
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = mg; g.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
    }

    var fill = ing.filter(function (k) { return k !== 'lavash'; });
    var density = fill.length > 9 ? 0.78 : fill.length > 7 ? 0.9 : 1;
    ORDER.forEach(function (k) {
      if (fill.indexOf(k) < 0) return;
      var n = Math.round(COUNT[k] * density * (chunky ? 0.5 : 1));
      for (var i = 0; i < n; i++) {
        var a = r() * TAU, d = Math.sqrt(r()) * Rf * 0.96;
        P[k](g, c + Math.cos(a) * d, c + Math.sin(a) * d, s, r);
      }
    });

    // якоря: по одному крупному кусочку каждого ингредиента, по кругу
    var anchors = {};
    var n = fill.length;
    fill.forEach(function (k, i) {
      var a = -Math.PI / 2 + (i / n) * TAU + 0.2;
      var d = Rf * (i % 2 ? 0.36 : 0.6);
      var x = c + Math.cos(a) * d, y = c + Math.sin(a) * d;
      P[k](g, x, y, s * 1.18, r);
      anchors[k] = { x: (x - c) / R, y: (y - c) / R };
    });

    // зерно
    for (var q = 0; q < 2600; q++) {
      g.fillStyle = r() < 0.5 ? 'rgba(80,45,10,.07)' : 'rgba(255,255,240,.08)';
      g.fillRect(c + (r() - 0.5) * 2 * Rf, c + (r() - 0.5) * 2 * Rf, 2, 2);
    }
    g.restore();
    if (top) return anchors;

    // тень у края начинки
    var sh = g.createRadialGradient(c, c, Rf * 0.78, c, c, Rf * 1.01);
    sh.addColorStop(0, 'rgba(80,45,10,0)'); sh.addColorStop(1, 'rgba(80,45,10,.38)');
    g.fillStyle = sh; g.beginPath(); g.arc(c, c, Rf * 1.01, 0, TAU); g.fill();

    // слои свёрнутого лаваша
    g.strokeStyle = 'rgba(150,100,45,.55)'; g.lineWidth = 2.2;
    g.beginPath();
    var turns = 1.6, steps = 260;
    for (var t = 0; t <= steps; t++) {
      var th = (t / steps) * turns * TAU + 0.7;
      var rr = Rf * 1.02 + (R * 0.97 - Rf * 1.02) * (t / steps);
      var px = c + Math.cos(th) * rr, py = c + Math.sin(th) * rr;
      if (t === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    // поджаренная кромка
    g.lineWidth = 7; g.strokeStyle = 'rgba(170,115,50,.75)';
    g.beginPath(); g.arc(c, c, R - 3.5, 0, TAU); g.stroke();
    for (var p = 0; p < 160; p++) {
      var pa = r() * TAU, pd = Rf + 6 + r() * (R - Rf - 10);
      g.fillStyle = 'rgba(150,95,40,' + (0.2 + r() * 0.4).toFixed(2) + ')';
      g.beginPath(); g.arc(c + Math.cos(pa) * pd, c + Math.sin(pa) * pd, 1 + r() * 3, 0, TAU); g.fill();
    }

    var la = 0.45;
    anchors.lavash = { x: Math.cos(la) * (Rf + R) / 2 / R, y: Math.sin(la) * (Rf + R) / 2 / R };
    return anchors;
  }

  return { draw: draw, rng: rng };
})();
