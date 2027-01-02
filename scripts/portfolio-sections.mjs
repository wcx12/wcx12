import { lessonPlate } from './lesson-plates.mjs';

const handouts = 'https://wcx12.github.io/shuxuepeiyou/';
const diagrams = handouts + '领军计划/可视化网页/';

export function teachingBody(language) {
  const t = (en, zh) => language === 'zh' ? zh : en;
  const notes = (date, title, page) => {
    const path = `${handouts}领军计划/讲义/${date}-${title}/${title}.pdf`;
    return [encodeURI(path) + '#page=' + page, t(`Notes · PDF p. ${page}`, `讲义 PDF · 第 ${page} 页`)];
  };
  const lessons = [
    ['rule', '2026-05-22-乘积微分法则可视化', t('The product rule', '乘积微分法则'),
      t('If both sides of a rectangle grow, where do the two terms of the derivative come from? Look for two thin strips and a tiny corner.', '长和宽同时增加时，乘积的导数里为什么有两项？把新增的面积拆成两条窄边和一个小角，观察哪一块会更快缩小。'),
      notes('2026-05-04', '微分及其逆运算', 18)],
    ['convex', '2026-06-20-凸函数可视化', t('Convex functions', '凸函数'),
      t('Move the endpoints of a chord and compare its height with the graph. How does the picture change as the endpoints come together?', '移动弦的两个端点，比较弦和函数图像的高度。当两个端点靠近，弦与切线又有什么关系？'),
      notes('2026-06-20', '凸函数', 3)],
    ['taylor', '2026-06-21-Taylor展开可视化', t('Taylor series', 'Taylor 展开'),
      t('Compare an approximation near the expansion point with one far away. When does adding another term help?', '在展开点附近和远处分别检查误差。多保留一项，近似就一定更好吗？'),
      notes('2026-06-21', 'Taylor展开', 3)],
    ['derivatives', '2026-05-04-导数题图像可视化', t('Derivatives and graphs', '导数与图像'),
      t('In the first example, vary a in (x + 1) ln x − a(x − 1). The curve always passes through (1, 0). How does its slope change there?', '在例 1 中，改变函数 (x + 1) ln x − a(x − 1) 的参数 a。图像始终过点 (1, 0)，那里的斜率怎样变化？'),
      notes('2026-05-04', '导数专题-对数指数与多极值点最值问题', 5)],
    ['tetra', '2026-05-04-四面体不等式可视化', t('A tetrahedron inequality', '四面体不等式'),
      t('In part B, hold the weights fixed and drag P towards the weighted centroid G. Where does the difference between the two sides vanish?', '看选项 B。固定四个权重，把点 P 移向加权重心 G。不等式左右两边的差在什么位置变成零？')]
  ];
  return `<header class="research-header lesson-front">
    <h1>${t('Teaching mathematics', '数学图解与讲义')}</h1>
    <p>${t('Chinese lecture notes and interactive diagrams from mathematics classes. Each plate opens with a question to guess before changing one quantity.', '课堂上用到的中文数学讲义与互动图解。每幅图从一个可以先猜再验证的问题开始。')}</p>
    <div class="blog-hero-actions">
      <a class="btn btn-outline" href="${handouts}">${t('Lecture notes in Chinese · PDF', '中文讲义 · PDF')}</a>
      <a class="btn btn-outline" href="${encodeURI(diagrams)}">${t('All diagrams', '互动图解目录')}</a>
      <a class="btn btn-outline" href="https://github.com/wcx12/shuxuepeiyou">${t('Source materials', '资料仓库')}</a>
    </div>
  </header>
  <section class="research-section lesson-book" data-portfolio-section aria-labelledby="lessons">
    <div class="research-section-head"><h2 id="lessons">${t('Interactive diagrams', '互动图解')}</h2><span>${t('In Chinese', '中文')}</span></div>
    ${lessons.map(([key, path, name, question, pdf], index) => `<article class="lesson lesson--${key}">
      ${lessonPlate(key, language)}
      <div class="lesson-copy">
        <p class="lesson-index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</p>
        <h3>${name}</h3>
        <p class="lesson-question">${question}</p>
        <div class="lesson-actions">
          <a class="lesson-link" href="${encodeURI(diagrams + path + '/')}" hreflang="zh-CN">${t('Open diagram', '打开图解')}<span class="sr-only"> · ${name}</span></a>
          ${pdf ? `<a href="${pdf[0]}" hreflang="zh-CN" type="application/pdf">${pdf[1]}<span class="sr-only"> · ${name}</span></a>` : ''}
        </div>
        ${!pdf ? `<details class="lesson-details"><summary><span class="lesson-toggle"><span class="lesson-toggle-mark" aria-hidden="true"></span><span class="lesson-toggle-title">${t('Check the equality case', '核对取等条件')}</span><span class="lesson-toggle-hint"><span class="hint-open">${t('show', '展开')}</span><span class="hint-close">${t('hide', '收起')}</span></span></span></summary><p>${t('For positive weights the difference is the square of their sum multiplied by the squared distance from P to G. It vanishes exactly when P and G coincide.', '当四个权重都为正时，左右两边的差等于权重之和的平方乘以距离 PG 的平方。只有 P 和 G 重合时，这个差才是零。')}</p></details>` : ''}
      </div>
    </article>`).join('\n')}
  </section>`;
}

export function contributionNote(slug, language) {
  const t = (en, zh) => language === 'zh' ? zh : en;
  const details = {
    'tf-vpr': t('I contributed to the research question, methodology, data curation and formal analysis, and wrote the first draft.', '我参与研究构思、方法设计、数据整理和定量分析，撰写论文初稿。'),
    'synergistic-learning-active-learning': t('I contributed to the research question, methodology, data curation, experiments, formal analysis and visualisation.', '我参与研究构思、方法设计、数据整理、实验、定量分析和结果可视化。')
  };
  return details[slug] ? `<p class="role-note" data-portfolio-section><strong>${t('First author', '第一作者')}</strong> ${details[slug]} ${t('The paper credits my co-author for software development. The companion code is hosted by ddfs430.', '论文中的软件开发由合作者负责，配套代码由 ddfs430 托管。')}</p>` : '';
}

export function pointCloudStudy(language) {
  const t = (en, zh) => language === 'zh' ? zh : en;
  return `<section class="research-section" data-portfolio-section aria-labelledby="pose-title">
    <div class="research-section-head"><h2 id="pose-title">${t('One scan, two poses', '同一次扫描，两种位姿')}</h2></div>
    <figure class="alignment" data-alignment aria-labelledby="align-caption">
      <div class="alignment-view">
        <canvas width="1120" height="592" role="img" aria-label="${t('Two poses of the same Stanford Bunny point cloud, a reference set and a moving set.', '斯坦福兔子同一次扫描的两个位姿，分别为参考点集和移动点集。')}"></canvas>
        <p class="alignment-key" aria-hidden="true"><span>${t('Reference','参考点集')}</span><span>${t('Moving','移动点集')}</span></p>
      </div>
      <div class="alignment-control" hidden>
        <label for="alignment-range">${t('Alignment', '对齐程度')}</label>
        <input type="range" id="alignment-range" min="0" max="100" value="20" step="1" autocomplete="off">
        <output for="alignment-range">20%</output>
        <button type="button">${t('Align','对齐')}</button>
      </div>
      <figcaption id="align-caption">
        <div class="alignment-captions">
          <p class="alignment-caption-static">${t('The same point cloud in two poses. A known rotation and translation were applied, and registration estimates the unknown pose.', '同一点云的两个位姿。图中对同一点云施加了已知的旋转与平移，实际配准需要估计未知的位姿。')}</p>
          <p class="alignment-caption-live">${t('Move the slider to undo a known transformation. The percentage describes the slider position. A registration algorithm must estimate the unknown pose.', '拖动滑块，逐步撤销预先施加的旋转和平移。百分比表示滑块进度。实际配准时，算法需要估计未知的位姿。')}</p>
        </div>
        <span>${t('Stanford Bunny scan from','斯坦福兔子扫描数据来自')} <a href="https://graphics.stanford.edu/data/3Dscanrep/">Stanford Computer Graphics Laboratory</a></span>
      </figcaption>
    </figure>
    <p class="role-note"><strong>FusionTrack · ${t('Thesis experiment', '毕业设计实验')}</strong> ${t('With point-to-plane ICP, increasing the refinement from five iterations to ten reduced mean rotation error from 5.53° to 4.19°. Chamfer distance rose from 0.0314 to 0.0350. The two metrics measure different properties of the alignment.', '点到平面 ICP 从 5 次迭代增加到 10 次后，平均旋转误差从 5.53° 降至 4.19°，Chamfer 距离却从 0.0314 升到 0.0350。前者衡量角度估计，后者衡量两组点的贴合程度。')} <a href="https://github.com/wcx12/FusionTrack/blob/main/code/registration/EXPERIMENT_RECORD.md#L817-L836">${t('Experiment log', '实验记录')}</a></p>
  </section>`;
}
