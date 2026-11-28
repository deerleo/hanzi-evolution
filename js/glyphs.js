/* 字形渲染层：五阶段元数据 + SVG/文本字形渲染器
 * 字形数据（data/hanzi.js）中 ob/br/ss 为 0 0 100 100 视窗内的内联 SVG 片段；
 * "@"=复用甲骨文字形，"@br"=复用金文字形；cl（隶书）/kai（楷书）以字体渲染今文字。
 */
(function () {
  'use strict';

  // 五阶段元数据
  var STAGES = [
    { k: 'ob',  name: '甲骨文', era: '商', eraShort: '商', eraFull: '商代晚期', sub: '约前14—前11世纪', feature: '刀刻瘦硬，图画性强' },
    { k: 'br',  name: '金文',   era: '商周', eraShort: '周', eraFull: '商—西周', sub: '铸刻于青铜器', feature: '笔道肥厚，圆浑庄重' },
    { k: 'ss',  name: '小篆',   era: '秦', eraShort: '秦', eraFull: '秦代', sub: '书同文的标准字', feature: '线条匀称，结构修长' },
    { k: 'cl',  name: '隶书',   era: '汉', eraShort: '汉', eraFull: '汉代', sub: '隶变·今文字之始', feature: '变圆为方，笔画平直' },
    { k: 'kai', name: '楷书',   era: '魏晋至今', eraShort: '今', eraFull: '魏晋至今', sub: '通行至今的正体', feature: '横平竖直，法度谨严' }
  ];

  // 解析 "@ob" / "@br" 复用
  function resolveGlyph(entry, key, seen) {
    seen = seen || {};
    if (seen[key]) return null;
    seen[key] = true;
    var v = entry[key];
    if (v === '@') return resolveGlyph(entry, 'ob', seen);
    if (v === '@br') return resolveGlyph(entry, 'br', seen);
    if (v && v.g) return v.g;
    return null;
  }

  // 取某阶段 glyph 标记串（无则 null）
  function glyphOf(entry, key) {
    if (key !== 'ob' && key !== 'br' && key !== 'ss') return null;
    return resolveGlyph(entry, key);
  }

  // 给描边元素加 pathLength 以便笔画生长动画
  function prepSvg(svgEl) {
    var stroked = svgEl.querySelectorAll('path, line, circle, ellipse, rect, polygon');
    for (var i = 0; i < stroked.length; i++) {
      var el = stroked[i];
      if (!el.classList.contains('f')) el.setAttribute('pathLength', '100');
    }
    return svgEl;
  }

  // 渲染单阶段字形 → DOM 节点（不包含标签文字）
  function renderGlyph(entry, key, opts) {
    opts = opts || {};
    var wrap;
    if (key === 'ob' || key === 'br' || key === 'ss') {
      var g = glyphOf(entry, key);
      if (g) {
        wrap = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        wrap.setAttribute('viewBox', '0 0 100 100');
        wrap.setAttribute('class', 'glyph-svg g-' + key + (opts.cls ? ' ' + opts.cls : ''));
        wrap.setAttribute('aria-label', STAGES[key === 'ob' ? 0 : key === 'br' ? 1 : 2].name + '字形示意');
        wrap.innerHTML = g;
        prepSvg(wrap);
        return wrap;
      }
      // 未收录字形：特征占位卡
      wrap = document.createElement('div');
      wrap.className = 'glyph-missing' + (opts.cls ? ' ' + opts.cls : '');
      var meta = key === 'ob' ? STAGES[0] : key === 'br' ? STAGES[1] : STAGES[2];
      wrap.innerHTML = '<span class="gm-char">' + entry.c + '</span><span class="gm-note">' + meta.name + '未见典型字形</span>';
      return wrap;
    }
    // 隶书 / 楷书：今文字字体渲染
    wrap = document.createElement('div');
    wrap.className = (key === 'cl' ? 'glyph-text g-cl' : 'glyph-text g-kai') + (opts.cls ? ' ' + opts.cls : '');
    wrap.textContent = entry.c;
    if (key === 'cl') wrap.classList.add('li-flat');
    return wrap;
  }

  // 某阶段说明文字：优先字条目里的，缺省用阶段通用特征
  function stageDesc(entry, key) {
    var v = entry[key];
    if (v && v.d) return v.d;
    var meta = null;
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].k === key) meta = STAGES[i];
    if (key === 'kai') return '即今日通行写法' + (entry.f && entry.f !== entry.c ? '，繁体作「' + entry.f + '」' : '');
    return meta ? meta.feature : '';
  }

  window.Glyphs = {
    STAGES: STAGES,
    renderGlyph: renderGlyph,
    glyphOf: glyphOf,
    stageDesc: stageDesc
  };
})();
