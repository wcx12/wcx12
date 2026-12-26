const handouts = 'https://wcx12.github.io/shuxuepeiyou/';
const diagrams = handouts + '领军计划/可视化网页/';

export function teachingBody(language) {
  const t = (en, zh) => language === 'zh' ? zh : en;
  const lessons = [
    ['2026-05-22-乘积微分法则可视化', t('The product rule', '乘积微分法则'),
      t('If both sides of a rectangle grow, where do the two terms of the derivative come from? Look for two thin strips and a tiny corner.', '长和宽同时增加时，乘积的导数里为什么有两项？把新增的面积拆成两条窄边和一个小角，观察哪一块会更快缩小。')],
    ['2026-06-20-凸函数可视化', t('Convex functions', '凸函数'),
      t('Move the endpoints of a chord and compare its height with the graph. How does the picture change as the endpoints come together?', '移动弦的两个端点，比较弦和函数图像的高度。当两个端点靠近，弦与切线又有什么关系？')],
    ['2026-06-21-Taylor展开可视化', t('Taylor series', 'Taylor 展开'),
      t('Compare an approximation near the expansion point with one far away. When does adding another term help?', '在展开点附近和远处分别检查误差。多保留一项，近似就一定更好吗？')],
    ['2026-05-04-导数题图像可视化', t('Derivatives and graphs', '导数与图像'),
      t('Vary a parameter in a logarithmic or exponential function. Follow its turning points and count the roots.', '改变对数或指数函数中的参数，追踪极值点的位置，观察零点的个数什么时候发生变化。')],
    ['2026-05-04-四面体不等式可视化', t('A tetrahedron inequality', '四面体不等式'),
      t('Move a point inside a tetrahedron by changing the weights. Compare the resulting changes in volume and dihedral angles.', '调整权重，移动四面体内部的点 P，对照体积变化和二面角，寻找不等式取等号的条件。')]
  ];
  return `<header class="research-header">
    <h1>${t('Teaching mathematics', '数学教学与可视化')}</h1>
    <p>${t('I organise Chinese lecture notes and interactive diagrams for mathematics classes. Each diagram starts with a question you can investigate by changing one quantity.', '我把课堂上用到的数学讲义和互动图解整理在这里。选一个问题，先猜一猜答案，再改变图中的一个量，看看哪些关系保持不变。')}</p>
    <div class="blog-hero-actions">
      <a class="btn btn-outline" href="${handouts}">${t('Lecture notes in Chinese · PDF', '中文讲义 · PDF')}</a>
      <a class="btn btn-outline" href="${encodeURI(diagrams)}">${t('All diagrams', '互动图解目录')}</a>
      <a class="btn btn-outline" href="https://github.com/wcx12/shuxuepeiyou">${t('Source materials', '资料仓库')}</a>
    </div>
  </header>
  <section class="research-section" data-portfolio-section aria-labelledby="lessons">
    <div class="research-section-head"><h2 id="lessons">${t('Interactive diagrams', '互动图解')}</h2><span>${t('In Chinese', '中文')}</span></div>
    ${lessons.map(([path, name, question]) => `<a class="lesson-link" href="${encodeURI(diagrams + path + '/')}" hreflang="zh-CN">
      <strong>${name}</strong><span>${question}</span><span aria-hidden="true">↗</span>
    </a>`).join('\n')}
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
        <canvas width="1120" height="592" role="img" aria-label="${t('Two point sets sampled from the Stanford Bunny. Drag the slider to undo a known rotation and translation.', '取自斯坦福兔子的两组点。拖动滑块可撤销施加的旋转和平移。')}"></canvas>
        <p class="alignment-key" aria-hidden="true"><span>${t('Reference','参考点集')}</span><span>${t('Moving','移动点集')}</span></p>
      </div>
      <div class="alignment-control" hidden>
        <label for="alignment-range">${t('Alignment', '对齐程度')}</label>
        <input type="range" id="alignment-range" min="0" max="100" value="20" step="1" autocomplete="off">
        <output for="alignment-range">20%</output>
        <button type="button">${t('Align','对齐')}</button>
      </div>
      <figcaption id="align-caption">${t('Move the slider to undo a known transformation. The percentage describes the slider position. A registration algorithm must estimate the unknown pose.', '拖动滑块，逐步撤销预先施加的旋转和平移。百分比表示滑块进度。实际配准时，算法需要估计未知的位姿。')}
        <span>${t('Stanford Bunny scan from','斯坦福兔子扫描数据来自')} <a href="https://graphics.stanford.edu/data/3Dscanrep/">Stanford Computer Graphics Laboratory</a></span>
      </figcaption>
    </figure>
    <p class="role-note"><strong>FusionTrack · ${t('Thesis experiment', '毕业设计实验')}</strong> ${t('With point-to-plane ICP, increasing the refinement from five iterations to ten reduced mean rotation error from 5.53° to 4.19°. Chamfer distance rose from 0.0314 to 0.0350. The two metrics measure different properties of the alignment.', '点到平面 ICP 从 5 次迭代增加到 10 次后，平均旋转误差从 5.53° 降至 4.19°，Chamfer 距离却从 0.0314 升到 0.0350。前者衡量角度估计，后者衡量两组点的贴合程度。')} <a href="https://github.com/wcx12/FusionTrack/blob/main/code/registration/EXPERIMENT_RECORD.md#L817-L836">${t('Experiment log', '实验记录')}</a></p>
  </section>`;
}
