/* 汉字演变馆 · 应用层：路由 / 首页字库 / 详情演变 / 部件拆解 / 搜索 / 随手一字 */
(function () {
  'use strict';

  var DATA = window.HANZI_DATA || [];
  var G = window.Glyphs;
  var STAGES = G.STAGES;

  // ---------- 索引 ----------
  var byChar = {};
  var byForm = {}; // 繁体 → 字条目（URL/检索可用繁体命中）
  DATA.forEach(function (e) {
    byChar[e.c] = e;
    if (e.f && e.f !== e.c) byForm[e.f] = e;
  });

  var state = {
    entry: null,      // 当前字
    stageIdx: 0,      // 当前阶段
    playing: false,
    playTimer: null,
    theme: '全部',
    query: ''
  };

  var app = document.getElementById('app');
  var searchInput = document.getElementById('search');
  var randomBtn = document.getElementById('random-btn');

  // ---------- 工具 ----------
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch];
    });
  }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function stopPlay() {
    state.playing = false;
    if (state.playTimer) { clearInterval(state.playTimer); state.playTimer = null; }
    var b = document.getElementById('play-btn');
    if (b) { b.textContent = '▶ 播放演变'; b.classList.remove('playing'); }
  }
  function goChar(c) {
    location.hash = '#/c/' + encodeURIComponent(c);
  }

  function _keyHandler(ev) {
    if (!state.entry) return;
    if (ev.key === 'ArrowLeft') { stopPlay(); setStage(Math.max(0, state.stageIdx - 1), true); }
    if (ev.key === 'ArrowRight') { stopPlay(); setStage(Math.min(STAGES.length - 1, state.stageIdx + 1), true); }
  }

  // ---------- 路由 ----------
  function route() {
    stopPlay();
    var m = location.hash.match(/^#\/c\/(.+)$/);
    var ent = null;
    if (m) {
      var want = decodeURIComponent(m[1]);
      ent = byChar[want] || byForm[want] || null;
    }
    if (ent) {
      state.entry = ent;
      state.stageIdx = 0;
      renderDetail();
    } else {
      state.entry = null;
      renderHome();
    }
    window.scrollTo(0, 0);
  }

  // ---------- 首页：字库浏览 ----------
  function themes() {
    var set = {};
    DATA.forEach(function (e) { set[e.t] = (set[e.t] || 0) + 1; });
    return Object.keys(set).map(function (t) { return { name: t, count: set[t] }; });
  }

  function matchQuery(e, q) {
    if (!q) return true;
    q = q.toLowerCase();
    if (e.c === q) return 'exact';
    if ((e.p || '').toLowerCase().indexOf(q) === 0) return 'pinyin';
    if (e.f && e.f.indexOf(q) >= 0) return 'form';
    if ((e.t + e.n).indexOf(q) >= 0) return 'meta';
    if (e.parts && e.parts.some(function (p) { return p.c === q; })) return 'part';
    if ((e.bai || '').indexOf(q) >= 0) return 'text';
    if ((e.shuo || '').indexOf(q) >= 0) return 'text';
    return false;
  }

  function renderHome() {
    var frag = document.createDocumentFragment();

    // 序
    var intro = el('section', 'intro panel');
    intro.innerHTML =
      '<p class="intro-line">汉字是地球上仍在使用的最古老文字之一。三千多年前，商人把日月山川、鸟兽草木刻进龟甲兽骨——'
      + '那些最初近乎图画的符号，历经金文的浑厚、小篆的匀整、隶书的方折，最终定形为我们今天书写的楷书。</p>'
      + '<p class="intro-sub">本馆收录 <strong>' + DATA.length + '</strong> 个字源丰富的常用字，每字配甲骨文 → 金文 → 小篆 → 隶书 → 楷书五阶段字形演变、部件拆解与《说文解字》解说。</p>';
    frag.appendChild(intro);

    // 主题筛选
    var chips = el('div', 'chips');
    var allBtn = el('button', 'chip' + (state.theme === '全部' ? ' on' : ''), '全部 <em>' + DATA.length + '</em>');
    allBtn.dataset.theme = '全部';
    chips.appendChild(allBtn);
    themes().forEach(function (t) {
      var b = el('button', 'chip' + (state.theme === t.name ? ' on' : ''), esc(t.name) + ' <em>' + t.count + '</em>');
      b.dataset.theme = t.name;
      chips.appendChild(b);
    });
    chips.addEventListener('click', function (ev) {
      var b = ev.target.closest('.chip');
      if (!b) return;
      state.theme = b.dataset.theme;
      renderHome();
      searchInput.focus();
    });
    frag.appendChild(chips);

    // 结果说明
    var q = state.query;
    var list = DATA.filter(function (e) {
      return (state.theme === '全部' || e.t === state.theme) && matchQuery(e, q);
    }).sort(function (a, b) {
      // 精确命中排前
      var ra = matchQuery(a, q), rb = matchQuery(b, q);
      if (ra === 'exact' && rb !== 'exact') return -1;
      if (rb === 'exact' && ra !== 'exact') return 1;
      return 0;
    });

    var hint = el('p', 'result-hint',
      q ? '检索「' + esc(q) + '」：<strong>' + list.length + '</strong> 字命中' :
         (state.theme === '全部' ? '全部字库' : esc(state.theme)) + ' · ' + list.length + ' 字');
    frag.appendChild(hint);

    // 字库网格
    var grid = el('div', 'char-grid');
    if (!list.length) {
      grid.appendChild(el('p', 'empty-tip', '没有找到相关字，换个关键词试试。'));
    }
    list.forEach(function (e) {
      var card = el('button', 'char-card');
      var badge = e.n === '象形' ? '象形' : e.n === '会意' ? '会意' : e.n === '形声' ? '形声' : e.n;
      card.innerHTML =
        '<span class="cc-char">' + esc(e.c) + '</span>' +
        '<span class="cc-pinyin">' + esc(e.p) + '</span>' +
        '<span class="cc-badge">' + esc(badge) + '</span>';
      card.title = e.c + '（' + e.p + '）· ' + e.n;
      card.addEventListener('click', function () { goChar(e.c); });
      grid.appendChild(card);
    });
    frag.appendChild(grid);
    app.innerHTML = '';
    app.appendChild(frag);
  }

  // ---------- 详情：演变主视图 ----------
  function renderDetail() {
    var e = state.entry;
    app.innerHTML = '';

    var wrap = el('div', 'detail');

    // 面包屑 + 字题
    var crumb = el('div', 'crumb');
    crumb.innerHTML = '<a href="#/">← 返回字库</a><span class="crumb-sep">/</span><span>' + esc(e.t) + '</span><span class="crumb-sep">/</span><span>' + esc(e.n) + '</span>';
    wrap.appendChild(crumb);

    var headline = el('div', 'headline');
    headline.innerHTML =
      '<span class="h-char">' + esc(e.c) + '</span>' +
      '<span class="h-meta">' +
        '<span class="h-pinyin">' + esc(e.p) + '</span>' +
        (e.f && e.f !== e.c ? '<span class="h-fan">繁体 ' + esc(e.f) + '</span>' : '') +
        '<span class="h-tag">' + esc(e.n) + '</span>' +
        '<span class="h-tag gold">' + esc(e.t) + '</span>' +
      '</span>';
    wrap.appendChild(headline);

    // 主区：左列（舞台+五阶段横排） + 右栏（拆解+解说）
    var main = el('div', 'detail-main');
    var leftCol = el('div', 'left-col');

    // —— 演变舞台 ——
    var stageBox = el('section', 'stage-box panel');
    stageBox.innerHTML =
      '<div class="hero-wrap">' +
        '<div id="hero" class="hero" aria-live="polite"></div>' +
      '</div>' +
      '<div class="hero-meta"><span id="hero-name"></span><span id="hero-era"></span><span id="hero-desc"></span></div>' +
      '<div class="controls">' +
        '<button id="prev-btn" class="btn btn-ghost" title="上一阶段">‹</button>' +
        '<button id="play-btn" class="btn btn-cinnabar">▶ 播放演变</button>' +
        '<button id="next-btn" class="btn btn-ghost" title="下一阶段">›</button>' +
        '<div class="timeline" id="timeline"></div>' +
      '</div>';
    main.appendChild(leftCol);
    leftCol.appendChild(stageBox);

    // —— 五阶段横排 ——
    var strip = el('section', 'strip');
    STAGES.forEach(function (s, i) {
      var cell = el('button', 'strip-cell');
      cell.dataset.idx = i;
      var box = el('div', 'strip-glyph');
      box.appendChild(G.renderGlyph(e, s.k, { cls: 'mini' }));
      cell.appendChild(box);
      cell.appendChild(el('div', 'strip-name', s.name + '<em>' + s.era + '</em>'));
      cell.addEventListener('click', function () { stopPlay(); setStage(i, true); });
      strip.appendChild(cell);
    });
    leftCol.appendChild(strip);

    // —— 右栏 ——
    var side = el('aside', 'side');

    // 部件拆解
    if (e.parts && e.parts.length) {
      var treeBox = el('section', 'panel tree-box');
      treeBox.innerHTML = '<h3>部件拆解 <span class="h3-note">' + esc(e.n) + '字</span></h3>';
      var tree = el('ul', 'tree');
      var root = el('li', 'tree-root');
      var rootN = el('span', 'node node-root');
      rootN.innerHTML = '<span class="node-char">' + esc(e.c) + '</span><span class="node-role">' + esc(e.n) + ' · ' + esc(e.p) + '</span>';
      root.appendChild(rootN);
      tree.appendChild(root);
      var sub = el('ul', 'tree-sub');
      e.parts.forEach(function (p) {
        var li = el('li');
        var inLib = !!byChar[p.c];
        var node = el(inLib ? 'button' : 'span', 'node' + (inLib ? ' node-link' : ' node-dead'));
        node.innerHTML = '<span class="node-char">' + esc(p.c) + '</span><span class="node-role">' + esc(p.role) + '</span>';
        if (inLib) {
          node.title = '查看「' + p.c + '」的字源';
          node.addEventListener('click', function () { goChar(p.c); });
        } else {
          node.title = '「' + p.c + '」暂未收录于字库';
        }
        li.appendChild(node);
        sub.appendChild(li);
      });
      tree.appendChild(sub);
      treeBox.appendChild(tree);
      side.appendChild(treeBox);
    }

    // 字源解说
    var comm = el('section', 'panel comm-box');
    var commHtml = '<h3>字源解说</h3>';
    if (e.shuo) {
      commHtml += '<blockquote class="shuo"><span class="shuo-label">《说文解字》</span>' + esc(e.shuo) + '</blockquote>';
    }
    commHtml += '<p class="bai">' + esc(e.bai) + '</p>';
    if (e.oy) {
      commHtml += '<div class="oy"><span class="oy-label">卜辞用例</span>' + esc(e.oy) + '</div>';
    }
    comm.innerHTML = commHtml;
    side.appendChild(comm);
    main.appendChild(side);

    wrap.appendChild(main);
    app.appendChild(wrap);

    // —— 交互绑定 ——
    document.getElementById('play-btn').addEventListener('click', togglePlay);
    document.getElementById('prev-btn').addEventListener('click', function () { stopPlay(); setStage(Math.max(0, state.stageIdx - 1), true); });
    document.getElementById('next-btn').addEventListener('click', function () { stopPlay(); setStage(Math.min(STAGES.length - 1, state.stageIdx + 1), true); });

    // 时间轴
    var tl = document.getElementById('timeline');
    STAGES.forEach(function (s, i) {
      var d = el('button', 'tl-dot');
      d.title = s.name + ' · ' + s.era;
      d.style.left = (i * 25) + '%';
      d.addEventListener('click', function () { stopPlay(); setStage(i, true); });
      tl.appendChild(d);
      var lb = el('span', 'tl-label', s.eraShort);
      lb.style.left = (i * 25) + '%';
      tl.appendChild(lb);
    });

    // 键盘左右切换
    document.removeEventListener('keydown', _keyHandler);
    document.addEventListener('keydown', _keyHandler);

    // 触屏滑动切换阶段
    bindSwipe(document.getElementById('hero'));

    setStage(0, true);
  }

  function setStage(idx, animate) {
    var e = state.entry;
    state.stageIdx = idx;
    var s = STAGES[idx];
    var hero = document.getElementById('hero');
    if (!hero) return;
    hero.innerHTML = '';
    var glyph = G.renderGlyph(e, s.k);
    if (animate) glyph.classList.add(idx >= 3 ? 'fadein' : 'draw');
    hero.appendChild(glyph);

    document.getElementById('hero-name').textContent = s.name;
    document.getElementById('hero-era').textContent = s.eraFull + ' · ' + s.sub;
    document.getElementById('hero-desc').textContent = G.stageDesc(e, s.k);

    // 高亮 strip / 时间轴
    var cells = document.querySelectorAll('.strip-cell');
    for (var i = 0; i < cells.length; i++) cells[i].classList.toggle('on', i === idx);
    var dots = document.querySelectorAll('.tl-dot');
    for (var j = 0; j < dots.length; j++) dots[j].classList.toggle('on', j === idx);
  }

  function togglePlay() {
    if (state.playing) { stopPlay(); return; }
    state.playing = true;
    var b = document.getElementById('play-btn');
    b.textContent = '⏸ 暂停';
    b.classList.add('playing');
    if (state.stageIdx >= STAGES.length - 1) setStage(0, true);
    state.playTimer = setInterval(function () {
      var next = state.stageIdx + 1;
      if (next >= STAGES.length) { stopPlay(); return; }
      setStage(next, true);
    }, 1600);
  }

  function bindSwipe(node) {
    var x0 = null;
    node.addEventListener('touchstart', function (ev) { x0 = ev.touches[0].clientX; }, { passive: true });
    node.addEventListener('touchend', function (ev) {
      if (x0 == null) return;
      var dx = ev.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) {
        stopPlay(); setStage(Math.min(STAGES.length - 1, Math.max(0, state.stageIdx + (dx < 0 ? 1 : -1))), true);
      }
      x0 = null;
    }, { passive: true });
  }

  // ---------- 全局交互 ----------
  var searchTimer = null;
  function applySearch() {
    state.query = searchInput.value.trim();
    if (location.hash.startsWith('#/c/')) {
      location.hash = '#/'; // 触发 route → renderHome（保留 query）
    } else {
      renderHome();
    }
  }
  searchInput.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applySearch, 160);
  });
  searchInput.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') {
      clearTimeout(searchTimer);
      applySearch();
    }
  });

  randomBtn.addEventListener('click', function () {
    var pick = DATA[Math.floor(Math.random() * DATA.length)];
    goChar(pick.c);
  });

  window.addEventListener('hashchange', route);
  route();
})();
