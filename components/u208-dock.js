/* Lucian UX/UI Prompt #208 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#208 */
(function () {
  var root = document.getElementById('miniHomeDock') || document.querySelector('.u208');
  if (!root) return;

  var dk = root.querySelector('.u208-dk');
  var tip = root.querySelector('.u208-tip');
  if (!dk || !tip) return;

  var mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  var rm = mql.matches;
  if (mql.addEventListener) {
    mql.addEventListener('change', function (e) { rm = e.matches; });
  } else if (mql.addListener) {
    mql.addListener(function (e) { rm = e.matches; });
  }

  function getScrollBehavior() {
    return rm ? 'auto' : 'smooth';
  }

  function clickFilterTab(label) {
    var group = document.getElementById('filterGroup');
    if (!group) return;
    var btns = group.querySelectorAll('.filter-btn');
    for (var i = 0; i < btns.length; i++) {
      var first = btns[i].firstChild;
      var txt = first ? first.textContent.trim() : btns[i].textContent.trim();
      if (txt === label) {
        btns[i].click();
        return;
      }
    }
  }

  function scrollToSection(id) {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
  }

  function openWorkByTitle(title) {
    var search = document.getElementById('searchInput');
    if (search && search.value) {
      search.value = '';
      search.dispatchEvent(new Event('input', { bubbles: true }));
    }
    clickFilterTab('全部');
    var cards = document.querySelectorAll('#worksGrid .work-card');
    for (var i = 0; i < cards.length; i++) {
      var h = cards[i].querySelector('.card-title');
      if (h && h.textContent.trim() === title) {
        cards[i].click();
        return;
      }
    }
    scrollToSection('gallery');
  }

  function toolIconForWork(work) {
    if (work && work.id === 'gravity-chimes') {
      return [
        '#8BB098',
        '#567A63',
        '<ellipse cx="23" cy="23" rx="14" ry="7" transform="rotate(-24 23 23)" fill="none" stroke="#FFFDF9" stroke-width="2" stroke-opacity=".85"/>' +
        '<ellipse cx="23" cy="23" rx="14" ry="7" transform="rotate(32 23 23)" fill="none" stroke="#F6E3BE" stroke-width="1.8" stroke-opacity=".85"/>' +
        '<circle cx="23" cy="23" r="4.8" fill="#FFFDF9"/>' +
        '<circle cx="33" cy="18" r="2.6" fill="#F6D5B0"/>'
      ];
    }
    if (work && work.id === 'palette-note') {
      return [
        '#F0DFC2',
        '#D6A873',
        '<rect x="9" y="10" width="28" height="26" rx="5" fill="#FFFDF9"/>' +
        '<rect x="13" y="14" width="5" height="12" rx="2" fill="#E3A8A1"/>' +
        '<rect x="20.5" y="14" width="5" height="12" rx="2" fill="#6F927B"/>' +
        '<rect x="28" y="14" width="5" height="12" rx="2" fill="#739BB3"/>' +
        '<line x1="13" y1="31" x2="27" y2="31" stroke="#B7A896" stroke-width="2" stroke-linecap="round"/>'
      ];
    }
    return [
      '#9AC2B3',
      '#638F7E',
      '<path d="M23 11l2.8 7.6L33 21.4l-7.2 2.8L23 32l-2.8-7.8L13 21.4l7.2-2.8z" fill="#FFFDF9"/>'
    ];
  }

  var data = window.MINI_HOME_DATA || {};
  var works = Array.isArray(data.works) ? data.works : [];
  var toolWorks = works.filter(function (w) { return w && w.type === 'tool'; }).slice(0, 2);

  var items = [
    {
      name: '小屋首页',
      aria: '小屋首页 · 返回顶部',
      group: 'nav',
      initialRun: true,
      icon: [
        '#8BB098',
        '#6F927B',
        '<path d="M11 21.5L23 11.5l12 10" fill="none" stroke="#FFFDF9" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M14.5 20.5V33a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5V20.5" fill="none" stroke="#FFFDF9" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M20 34.5V27a3 3 0 0 1 6 0v7.5" fill="none" stroke="#F6E3BE" stroke-width="2.2" stroke-linecap="round"/>'
      ],
      action: function () { scrollToSection('top'); }
    },
    {
      name: '全部展品',
      aria: '全部展品 · 查看所有作品',
      group: 'nav',
      icon: [
        '#F0D8B2',
        '#D5AC70',
        '<rect x="11" y="11" width="10" height="10" rx="2.6" fill="#FFFDF9"/>' +
        '<rect x="25" y="11" width="10" height="10" rx="2.6" fill="#FFFDF9" fill-opacity=".86"/>' +
        '<rect x="11" y="25" width="10" height="10" rx="2.6" fill="#FFFDF9" fill-opacity=".86"/>' +
        '<rect x="25" y="25" width="10" height="10" rx="2.6" fill="#FFFDF9"/>'
      ],
      action: function () {
        clickFilterTab('全部');
        scrollToSection('gallery');
      }
    },
    {
      name: '图文手账',
      aria: '图文手账 · 筛选图文作品',
      group: 'nav',
      icon: [
        '#EBB098',
        '#D48566',
        '<rect x="9" y="12" width="28" height="22" rx="4" fill="#FFFDF9"/>' +
        '<circle cx="17" cy="19" r="2.6" fill="#E8C99B"/>' +
        '<path d="M12 30l7-7 5 5 4-4 6 6v1H12z" fill="#6F927B" fill-opacity=".85"/>'
      ],
      action: function () {
        clickFilterTab('图文');
        scrollToSection('gallery');
      }
    },
    {
      name: '影像短片',
      aria: '影像短片 · 筛选视频作品',
      group: 'nav',
      icon: [
        '#9FC1D4',
        '#739BB3',
        '<rect x="9" y="12" width="28" height="22" rx="5" fill="#FFFDF9" fill-opacity=".95"/>' +
        '<polygon points="20,17.5 30,23 20,28.5" fill="#5D849C"/>'
      ],
      action: function () {
        clickFilterTab('视频');
        scrollToSection('gallery');
      }
    },
    {
      name: '互动工具',
      aria: '互动工具 · 筛选工具作品',
      group: 'nav',
      icon: [
        '#89BFA9',
        '#5C8F7B',
        '<path d="M23 10l2.9 7.8L34 21l-8.1 3.1L23 32l-2.9-7.9L12 21l8.1-3.2z" fill="#FFFDF9"/>' +
        '<circle cx="33" cy="12" r="2" fill="#F6E3BE"/>'
      ],
      action: function () {
        clickFilterTab('工具');
        scrollToSection('gallery');
      }
    }
  ];

  toolWorks.forEach(function (w) {
    items.push({
      name: w.title,
      aria: w.title + ' · 打开体验',
      group: 'tool',
      icon: toolIconForWork(w),
      action: function () { openWorkByTitle(w.title); }
    });
  });

  items.push({
    name: '关于小屋',
    aria: '关于小屋 · 跳转到简介',
    group: 'nav',
    icon: [
      '#B8C7B4',
      '#7F957D',
      '<path d="M13 31c0-10 8-17 20-18-1 12-8 20-18 20-1 0-2-.8-2-2z" fill="#FFFDF9" fill-opacity=".94"/>' +
      '<path d="M14 31c4-5 9-9 15-13" fill="none" stroke="#6F927B" stroke-width="2" stroke-linecap="round"/>'
    ],
    action: function () { scrollToSection('about'); }
  });

  items.push({
    name: '留言本',
    aria: '留言本 · 写下一句留言',
    group: 'nav',
    icon: [
      '#F2C6B0',
      '#D48566',
      '<rect x="9" y="11" width="28" height="24" rx="5" fill="#FFFDF9" fill-opacity=".96"/>' +
      '<path d="M15 19h16M15 24h16M15 29h9" stroke="#D48566" stroke-width="2.1" stroke-linecap="round"/>'
    ],
    action: function () { scrollToSection('guestbook'); }
  });

  var BASE = 28;
  var MAX = 54;
  var SPREAD = 58;
  var GAP = 3;
  var mx = null;
  var fi = -1;
  var raf = 0;
  var uid = Math.random().toString(36).slice(2, 7);

  var A = items.map(function (item, i) {
    var b = document.createElement('button');
    var gid = 'u208g' + uid + i;
    b.type = 'button';
    b.className = 'u208-a' + (item.initialRun ? ' is-run' : '');
    b.setAttribute('aria-label', item.aria);
    b.innerHTML =
      '<svg viewBox="0 0 46 46" aria-hidden="true">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + item.icon[0] + '"/>' +
      '<stop offset="1" stop-color="' + item.icon[1] + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="46" height="46" fill="url(#' + gid + ')"/>' +
      item.icon[2] +
      '</svg>';

    b.addEventListener('click', function () {
      b.classList.remove('is-hop');
      void b.offsetWidth;
      b.classList.add('is-hop');
      if (item.group === 'nav') {
        A.forEach(function (other) {
          if (other.item.group === 'nav') other.el.classList.remove('is-run');
        });
      }
      b.classList.add('is-run');
      item.action();
    });

    b.addEventListener('focus', function () {
      mx = null;
      fi = i;
      run();
    });

    b.addEventListener('blur', function () {
      fi = -1;
      run();
    });

    dk.appendChild(b);
    return { el: b, s: BASE, item: item };
  });

  dk.addEventListener('keydown', function (e) {
    var cur = A.findIndex(function (a) { return a.el === document.activeElement; });
    if (cur < 0) return;
    var next = -1;
    if (e.key === 'ArrowRight') next = (cur + 1) % A.length;
    else if (e.key === 'ArrowLeft') next = (cur - 1 + A.length) % A.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = A.length - 1;
    if (next >= 0) {
      e.preventDefault();
      A[next].el.focus();
    }
  });

  function frame() {
    raf = 0;
    if (!root.isConnected) return;
    var busy = false;
    var best = -1;
    var bestS = 0;

    A.forEach(function (a, i) {
      var c = (i - (A.length - 1) / 2) * (BASE + GAP);
      var tg = BASE;
      if (mx !== null) {
        var d = (mx - c) / SPREAD;
        tg = BASE + (MAX - BASE) * Math.exp(-d * d * 1.6);
      } else if (fi === i) {
        tg = MAX * 0.8;
      }

      a.s += (tg - a.s) * (rm ? 1 : 0.28);
      if (Math.abs(tg - a.s) > 0.1) busy = true;
      else a.s = tg;

      a.el.style.setProperty('--s', a.s.toFixed(2) + 'px');
      a.el.style.setProperty('--lift', ((a.s - BASE) * 0.25).toFixed(2) + 'px');

      if (a.s > bestS) {
        bestS = a.s;
        best = i;
      }
    });

    if ((mx !== null || fi >= 0) && bestS > BASE + 8) {
      var el = A[best].el;
      var er = el.getBoundingClientRect();
      var rr = root.getBoundingClientRect();
      var kk = root.offsetWidth / (rr.width || 1);
      tip.textContent = items[best].name;
      tip.style.left = ((er.left + er.width / 2 - rr.left) * kk).toFixed(1) + 'px';
      tip.style.bottom = ((rr.bottom - er.top) * kk + 10).toFixed(1) + 'px';
      tip.classList.add('is-on');
    } else {
      tip.classList.remove('is-on');
    }

    if (busy) raf = requestAnimationFrame(frame);
  }

  function run() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  window.addEventListener('pointermove', function (e) {
    if (document.body.classList.contains('modal-open')) {
      if (mx !== null) { mx = null; run(); }
      return;
    }
    var dr = dk.getBoundingClientRect();
    var y = e.clientY - dr.bottom;
    var relX = e.clientX - (dr.left + dr.width / 2);
    var nextMx = y > -130 && y < 10 && Math.abs(relX) <= dr.width / 2 + SPREAD ? relX : null;
    if (nextMx !== mx) {
      mx = nextMx;
      run();
    }
  });

  document.addEventListener('pointerleave', function () {
    mx = null;
    run();
  });

  window.addEventListener('blur', function () {
    mx = null;
    run();
  });
})();
