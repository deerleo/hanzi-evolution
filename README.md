# 汉字演变馆 hanzi-evolution

**从甲骨文到楷书，看一个字的五千年。** 一个零依赖的纯前端汉字字形演变馆：选一个字，看它走过甲骨文 → 金文 → 小篆 → 隶书 → 楷书五个阶段，配部件拆解树与《说文解字》解说。

> An offline-ready, zero-dependency web app for exploring the 3,000-year visual evolution of Chinese characters, from oracle bone script to modern regular script.

![汉字演变馆首页](docs/screenshot-home.png)

## 特性

- **五阶段演变主视图**：拓片风大字舞台 + 笔画生长动画，「播放演变」一键从商代甲骨文演到今日楷书，时间轴与阶段条任意跳转，支持键盘 ←/→ 与触屏滑动
- **部件拆解树**：会意、形声字展示造字部件（休 = 人 + 木，武 = 止 + 戈），点部件直接跳转该字的字源页
- **字源解说**：《说文解字》节引 + 白话解读 + 甲骨卜辞用例（如「立中」「今日雨」）
- **字库浏览**：131 个字源丰富的常用字，按天文、地理、动物、人伦、植物·农事、器物、动作、数字·时序八类组织
- **检索与随手一字**：按字、拼音、繁体、部件、《说文》原文全文检索；「随手一字」随机跳转
- **纯静态零依赖**：原生 HTML/CSS/JS，无构建、无框架、无运行时外部依赖，`python3 -m http.server` 即可离线运行

![五阶段演变详情](docs/screenshot-detail.png)

## 在线体验

**https://deerleo.github.io/hanzi-evolution/**

## 本地运行

无需安装任何依赖：

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```

或直接用浏览器打开 `index.html`（数据内置，离线可用）。

移动端（390px 宽）完全可用：阶段条横向滑动，舞台支持左右滑动切换阶段。

![移动端](docs/screenshot-mobile.png)

## 数据来源与口径声明

- **字源数据**（`data/hanzi.js`，131 字）：依据《说文解字》（公有领域，大徐本通行文本）及公开字源资料口径自行整理；引文为节引，个别字有异文者从通行本
- **字形示意**：甲骨文、金文、小篆三阶段字形为**本项目自绘 SVG 示意字形**，取古文字的典型结构特征绘制，**非古文字原件摹本**，仅供学习参考；隶书、楷书以系统字体渲染今文字
- **卜辞用例**：采用学界习见的著名刻辞句式（如四方雨卜辞、「立中」「王占曰」），为示意性引用
- 全部内容仅供学习参考，不构成任何学术结论

## 技术结构

```
index.html          入口
css/main.css        碑帖风样式（宣纸底/墨色/朱砂印章/拓片舞台）
js/glyphs.js        五阶段元数据与字形渲染器（SVG/字体双渲染，笔画生长动画）
js/app.js           路由、字库浏览、演变舞台、拆解树、检索
data/hanzi.js       字源数据（131 字 × 五阶段 + 部件 + 说文 + 白话）
docs/               截图
```

## 华夏文脉系列

- [山海经异兽图 shanhaijing-atlas](https://deerleo.github.io/shanhaijing-atlas/)
- [二十八宿星图 star-mansions-28](https://deerleo.github.io/star-mansions-28/)
- [诗词地图 poem-map](https://deerleo.github.io/poem-map/)
- [汉字演变馆 hanzi-evolution](https://deerleo.github.io/hanzi-evolution/)（本应用）

系列形态致敬 [江山时序 jiangshan-map](https://github.com/DeanChensj/jiangshan-map)（GPL-3.0）——纯前端、零构建、数据内置的中文文化可视化思路。

## 协议

[GPL-3.0](LICENSE)
