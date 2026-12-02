/* Языки, меню, панель «Что внутри» и танец пчелы. */
(function () {
  'use strict';

  var D = window.HB_DATA;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia('(hover: none)').matches;

  var I18N = {
    ru: {
      skip: 'Перейти к меню',
      concept: 'Это концепт сайта для Happy Bee Kebab, а не официальная страница заведения.',
      navLabel: 'Разделы', langLabel: 'Язык сайта', menuNavLabel: 'Разделы меню',
      navInside: 'Что внутри', navMenu: 'Меню', navFind: 'Как найти',
      orderGlovo: 'Заказать в Glovo', call: 'Позвонить',
      hint: 'Наведите на кебаб — он раскроется',
      hintTouch: 'Коснитесь кебаба, чтобы раскрыть его',
      lead: 'Кебаб на Ботанике, каждый день с 8:00 до 22:00',
      sub: 'Курица, картофель фри и свежие овощи в тёплом лаваше. Заберите сами на Христо Ботев, 17/1 или закажите доставку через Glovo.',
      insideTitle: 'Что внутри', tabClassic: 'Кебаб большой',
      cutOpen: 'Разрезать', cutClose: 'Собрать обратно',
      menuTitle: 'Меню',
      menuNote: 'Блюда и цены те же, что в Glovo на 2 декабря 2026. В приложении сейчас скидка 20% на часть позиций.',
      openGlovo: 'Открыть меню в Glovo',
      sigWeight: 'Килограмм кебаба',
      sigDesc: 'Самый большой кебаб в меню: лаваш, курица, капуста, морковь, картофель, помидоры, огурцы и соус. Хватит на двоих или на одного очень голодного.',
      seeCut: 'Посмотреть разрез', cutBtn: 'Разрез',
      lei: 'лей', g: 'г', ml: 'мл', l: 'л',
      findTitle: 'Как нас найти',
      addr: 'ул. Христо Ботев, 17/1', addrFull: 'ул. Христо Ботев, 17/1, Кишинёв', area: 'Ботаника, Кишинёв',
      hoursT: 'Часы работы', hours: 'Каждый день, 8:00–22:00',
      phoneT: 'Телефон', deliveryT: 'Доставка', deliveryD: 'через Glovo',
      ratingT: 'Отзывы', rating: '4,7 из 5 в Google',
      route: 'Проложить маршрут',
      danceAlt: 'Пчела танцует восьмёркой и показывает направление к кебабной',
      danceCap: 'Пчела-разведчица рассказывает улью, где еда, танцем-восьмёркой: прямой отрезок показывает направление. Наша показывает на карту.',
      mapTitle: 'Карта: Happy Bee Kebab, ул. Христо Ботев, 17/1',
      footNote: 'Концепт сайта. Меню, цены, адрес и часы взяты из открытых источников (Glovo, Google) 2 декабря 2026 и могут измениться.',
      title: 'Happy Bee Kebab, Кишинёв',
      items: function (n) { var m10 = n % 10, m100 = n % 100; return n + (m10 === 1 && m100 !== 11 ? ' позиция' : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? ' позиции' : ' позиций'); }
    },
    ro: {
      skip: 'Sari la meniu',
      concept: 'Acesta este un concept de site pentru Happy Bee Kebab, nu pagina oficială a localului.',
      navLabel: 'Secțiuni', langLabel: 'Limba site-ului', menuNavLabel: 'Secțiunile meniului',
      navInside: 'Ce e înăuntru', navMenu: 'Meniu', navFind: 'Cum ne găsiți',
      orderGlovo: 'Comandă pe Glovo', call: 'Sunați',
      hint: 'Duceți cursorul pe kebab și se va deschide',
      hintTouch: 'Atingeți kebabul ca să-l deschideți',
      lead: 'Kebab pe Botanica, zilnic de la 8:00 la 22:00',
      sub: 'Carne de pui, cartofi pai și legume proaspete în lavaș cald. Ridicați-l de pe str. Hristo Botev 17/1 sau comandați cu livrare prin Glovo.',
      insideTitle: 'Ce e înăuntru', tabClassic: 'Kebab mare',
      cutOpen: 'Taie kebabul', cutClose: 'Închide la loc',
      menuTitle: 'Meniu',
      menuNote: 'Preparatele și prețurile sunt cele din Glovo la 2 decembrie 2026. În aplicație, unele produse au acum o reducere de 20%.',
      openGlovo: 'Deschide meniul în Glovo',
      sigWeight: 'Un kilogram de kebab',
      sigDesc: 'Cel mai mare kebab din meniu: lavaș, carne de pui, varză, morcov, cartofi, roșii, castraveți și sos. Ajunge pentru doi sau pentru unul foarte flămând.',
      seeCut: 'Vezi secțiunea', cutBtn: 'Secțiune',
      lei: 'lei', g: 'g', ml: 'ml', l: 'l',
      findTitle: 'Cum ne găsiți',
      addr: 'str. Hristo Botev 17/1', addrFull: 'str. Hristo Botev 17/1, Chișinău', area: 'Botanica, Chișinău',
      hoursT: 'Program', hours: 'Zilnic, 8:00–22:00',
      phoneT: 'Telefon', deliveryT: 'Livrare', deliveryD: 'prin Glovo',
      ratingT: 'Recenzii', rating: '4,7 din 5 pe Google',
      route: 'Traseu pe hartă',
      danceAlt: 'Albina dansează în formă de opt și arată direcția spre local',
      danceCap: 'Albina cercetașă le arată celorlalte unde e mâncarea printr-un dans în formă de opt: porțiunea dreaptă indică direcția. A noastră arată spre hartă.',
      mapTitle: 'Hartă: Happy Bee Kebab, str. Hristo Botev 17/1',
      footNote: 'Concept de site. Meniul, prețurile, adresa și programul sunt preluate din surse publice (Glovo, Google) la 2 decembrie 2026 și se pot schimba.',
      title: 'Happy Bee Kebab, Chișinău',
      items: function (n) { return n + (n === 1 ? ' produs' : n < 20 ? ' produse' : ' de produse'); }
    }
  };

  var lang = 'ru';
  try { var saved = localStorage.getItem('hb-lang'); if (saved === 'ro' || saved === 'ru') lang = saved; } catch (e) {}
  var qLang = new URLSearchParams(location.search).get('lang');   // ссылка вида ?lang=ro сразу открывает румынскую версию
  if (qLang === 'ro' || qLang === 'ru') lang = qLang;

  function t(k) { return I18N[lang][k]; }
  function money(n) { return n + ' ' + t('lei'); }
  function amount(item) {
    if (item.g) return item.g + ' ' + t('g');
    if (item.ml) return item.ml >= 1000 ? (item.ml / 1000).toString().replace('.', ',') + ' ' + t('l') : item.ml + ' ' + t('ml');
    return '';
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- тексты ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.title = t('title');
    document.querySelectorAll('[data-i18n]').forEach(function (n) {
      var v = t(n.getAttribute('data-i18n'));
      if (typeof v === 'string') n.textContent = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (n) { n.setAttribute('aria-label', t(n.getAttribute('data-i18n-aria'))); });
    document.querySelectorAll('[data-i18n-title]').forEach(function (n) { n.setAttribute('title', t(n.getAttribute('data-i18n-title'))); });
    document.querySelectorAll('.glovo-link').forEach(function (a) { a.href = D.glovo[lang]; });
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    var hint = document.getElementById('stage-hint');
    if (hint) hint.textContent = t(touch ? 'hintTouch' : 'hint');
    renderMenu();
    renderCut();
    if (window.HBKebab && window.HBKebab.setLang) window.HBKebab.setLang(lang);
  }
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () {
      lang = b.dataset.lang;
      try { localStorage.setItem('hb-lang', lang); } catch (e) {}
      applyLang();
    });
  });

  /* ---------- «Что внутри» ---------- */
  var K = window.HBKebab;
  var tabs = document.querySelectorAll('#cut-tabs button');
  var toggleBtn = document.getElementById('cut-toggle');
  function renderCut() {
    var id = K ? K.variant : 'classic', cut = D.cuts[id];
    tabs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cut === id)); });
    document.getElementById('cut-name').textContent = cut.name[lang];
    document.getElementById('cut-meta').textContent = cut.g + ' ' + t('g') + ', ' + money(cut.price);
    var ul = document.getElementById('cut-ing');
    ul.textContent = '';
    cut.ing.forEach(function (k) {
      var li = el('li'), dot = el('i');
      dot.style.background = D.ingredients[k].color;
      li.appendChild(dot); li.appendChild(document.createTextNode(D.ingredients[k][lang]));
      ul.appendChild(li);
    });
    syncToggle();
  }
  function syncToggle() {
    if (!toggleBtn) return;
    var open = !!(K && K.isOpen);
    toggleBtn.textContent = t(open ? 'cutClose' : 'cutOpen');
    toggleBtn.setAttribute('aria-pressed', String(open));
    if (open) document.getElementById('stage').classList.add('was-opened');
  }
  tabs.forEach(function (b) {
    b.addEventListener('click', function () { if (K) K.setVariant(b.dataset.cut); renderCut(); });
  });
  if (toggleBtn) toggleBtn.addEventListener('click', function () { if (K) K.toggle(); });
  if (K) {
    K.onChange = function () { renderCut(); };
    if (document.getElementById('stage').classList.contains('no-webgl')) toggleBtn.hidden = true;
  } else if (toggleBtn) toggleBtn.hidden = true;

  function showCut(id) {
    if (K && K.show) K.show(id);
    renderCut();
    document.getElementById('top').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  document.querySelectorAll('[data-show-cut]').forEach(function (b) {
    b.addEventListener('click', function () { showCut(b.getAttribute('data-show-cut')); });
  });

  /* ---------- меню ---------- */
  var menuList = document.getElementById('menu-list');
  var menuNav = document.getElementById('menu-nav');
  function renderMenu() {
    menuList.textContent = ''; menuNav.textContent = '';
    D.categories.forEach(function (cat) {
      var a = el('a', null, cat.name[lang]);
      a.href = '#cat-' + cat.id;
      menuNav.appendChild(a);

      var sec = el('section', 'menu-cat');
      sec.id = 'cat-' + cat.id;
      sec.setAttribute('aria-labelledby', 'cat-t-' + cat.id);
      var h = el('h3', 'cat-title', cat.name[lang]);
      h.id = 'cat-t-' + cat.id;
      h.appendChild(el('span', 'cat-count', I18N[lang].items(cat.items.length)));
      sec.appendChild(h);

      var compact = cat.items.every(function (it) { return !it.desc; });
      var ul = el('ul', 'dishes' + (compact ? ' is-compact' : ''));
      cat.items.forEach(function (it) {
        var li = el('li', 'dish');
        var head = el('div', 'dish-head');
        head.appendChild(el('h4', 'dish-name', it.name[lang]));
        head.appendChild(el('span', 'dish-dots'));
        head.appendChild(el('span', 'dish-price', money(it.price)));
        li.appendChild(head);
        if (it.desc) li.appendChild(el('p', 'dish-desc', it.desc[lang]));
        var am = amount(it);
        if (am || it.cut) {
          var meta = el('div', 'dish-meta');
          if (am) meta.appendChild(el('span', null, am));
          if (it.cut) {
            var b = el('button', 'dish-cut', t('cutBtn'));
            b.type = 'button';
            b.setAttribute('aria-label', t('seeCut') + ': ' + it.name[lang]);
            b.addEventListener('click', function () { showCut(it.cut); });
            meta.appendChild(b);
          }
          li.appendChild(meta);
        }
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      menuList.appendChild(sec);
    });
    observeCats();
  }

  var catObserver = null;
  function observeCats() {
    if (!('IntersectionObserver' in window)) return;
    if (catObserver) catObserver.disconnect();
    catObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        menuNav.querySelectorAll('a').forEach(function (a) {
          var on = a.getAttribute('href') === '#' + e.target.id;
          a.classList.toggle('is-current', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    menuList.querySelectorAll('.menu-cat').forEach(function (s) { catObserver.observe(s); });
  }

  /* ---------- Big Bee в разрезе ---------- */
  var sig = document.getElementById('sig-canvas');
  if (sig && window.HBSection) {
    var tmp = document.createElement('canvas'); tmp.width = tmp.height = 1024;
    window.HBSection.draw(tmp, D.cuts.bigbee.ing, 53);
    sig.getContext('2d').drawImage(tmp, 0, 0, sig.width, sig.height);
  }

  /* ---------- танец пчелы ---------- */
  (function dance() {
    var svg = document.getElementById('dance');
    var beeG = document.getElementById('dance-bee');
    var trail = document.getElementById('dance-trail');
    if (!svg || !beeG) return;
    var cx = 196, cy = 132, half = 62, loopR = 62;
    var ang = -0.32;                         // прямой пробег смотрит вправо, на карту
    var dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
    var PERIOD = 4.4;
    var pts = [];

    function at(time) {
      var p = (time % PERIOD) / PERIOD * 4, seg = Math.floor(p), f = p - seg;
      var x, y, heading, wag = 0;
      if (seg === 0 || seg === 2) {
        // виляющий пробег от хвоста восьмёрки к голове
        var s = -half + f * half * 2;
        var side = Math.sin(f * Math.PI * 14) * 6;
        x = cx + dx * s + nx * side; y = cy + dy * s + ny * side;
        heading = ang; wag = Math.sin(f * Math.PI * 14) * 0.45;
      } else {
        // возврат по дуге, по очереди вправо и влево
        var dir = seg === 1 ? 1 : -1;
        var a = f * Math.PI;
        var lx = Math.cos(a) * half, ly = Math.sin(a) * loopR * dir;
        x = cx + dx * lx + nx * ly; y = cy + dy * lx + ny * ly;
        var tx = -Math.sin(a) * half, ty = Math.cos(a) * loopR * dir;
        heading = Math.atan2(dy * tx + ny * ty, dx * tx + nx * ty);
      }
      return { x: x, y: y, h: heading, wag: wag };
    }
    function drawAt(time) {
      var s = at(time);
      beeG.setAttribute('transform', 'translate(' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + ') rotate(' + ((s.h + s.wag) * 180 / Math.PI).toFixed(1) + ')');
      return s;
    }
    if (reduce) {
      // статичная картинка: вся восьмёрка и пчела на прямом отрезке
      var d = '';
      for (var i = 0; i <= 160; i++) { var q = at(i / 160 * PERIOD); d += (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1); }
      trail.setAttribute('d', d);
      drawAt(PERIOD * 0.12);
      return;
    }
    var running = false, start = performance.now(), inView = false;
    function frame(now) {
      if (!running) return;
      var time = (now - start) / 1000;
      var s = drawAt(time);
      pts.push(s.x.toFixed(1) + ' ' + s.y.toFixed(1));
      if (pts.length > 150) pts.shift();
      trail.setAttribute('d', 'M' + pts.join('L'));
      requestAnimationFrame(frame);
    }
    function set(v) { if (v === running) return; running = v; if (v) requestAnimationFrame(frame); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; set(inView && !document.hidden); }).observe(svg);
      document.addEventListener('visibilitychange', function () { set(inView && !document.hidden); });
    } else set(true);
    drawAt(0);
  })();

  applyLang();
})();
