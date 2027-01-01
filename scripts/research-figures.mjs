import { initialAngle, recallComparison, reference, registration } from '../assets/figures.js';
import { staticPublications } from '../site-data.js';

// Wang et al. (2026), Table 5. Recall@1 in percent, in the same order as methods below.
// https://www.sciencedirect.com/science/article/pii/S0925231226007964
const methods = ['CLS', 'CAM', 'CAM + GAM'];
const recalls = [
  ['MSLS-val', [41.1, 56.1, 57.1]],
  ['Pitts30k', [76.6, 82.4, 83.8]],
  ['SPED', [62.4, 74.8, 75.5]],
  ['AmsterTime', [40.7, 41.6, 42.5]],
  ['St Lucia', [69.3, 88.9, 89.8]],
  ['SVOX Rain', [51.8, 52.5, 52.9]],
  ['SVOX Snow', [51.8, 68.5, 68.7]],
  ['SVOX Sun', [39.2, 56.2, 56.4]],
  ['SVOX Night', [23.7, 34.8, 35.7]],
  ['SVOX Overcast', [51.1, 54.0, 54.4]]
];

// Table 5 also holds CLS fixed in a different pair of rows. Do not subtract
// a value from these rows from the CAM-only ablation above.
export function matchedDescriptors(t) {
  return [
    [t('Night', '夜间'), 'SVOX Night', 38.2, 40.7],
    [t('Sun', '晴天'), 'SVOX Sun', 61.7, 61.7],
    [t('Rain', '雨天'), 'SVOX Rain', 57.1, 57.6],
    ['MSLS-val', 'MSLS-val', 57.4, 57.7]
  ];
}

export function paperResult(slug, language) {
  const t = (en, zh) => language === 'zh' ? zh : en;
  if (slug === 'tf-vpr') {
    return `<section class="paper-result" id="matched" aria-labelledby="matched-title">
      <h2 id="matched-title">${t('What does graph attention add at the same descriptor size?', '描述符维度相同时，图注意力能带来多少提升？')}</h2>
      <p>${t('Both runs used the global token (CLS) and descriptors of size <span class="measure">17 × 768</span>. Graph attention (GAM) helped most at night. In sunlight the scores were identical.', '两组都保留全局标记 CLS，描述符的维度均为 <span class="measure">17 × 768</span>。加入图注意力（GAM）后，夜间的提升最大，晴天的结果持平。')}</p>
      <table>
        <caption>${source(slug, t('Table 5', '表 5'))} · ${t('Recall@1 with CAM + CLS and CAM + GAM + CLS. Gains in percentage points.', '首位召回率对照。两组分别为 CAM + CLS 和 CAM + GAM + CLS，差值以百分点计。')}</caption>
        <thead><tr><th scope="col">${t('Dataset','数据集')}</th><th scope="col">${t('No GAM','不加 GAM')}</th><th scope="col">${t('With GAM','加入 GAM')}</th><th scope="col">${t('Gain','差值')}</th></tr></thead>
        <tbody>${matchedDescriptors(t).map(([, name, before, after]) => `<tr data-matched="${name}"><th scope="row">${name}</th><td>${before.toFixed(1)}%</td><td>${after.toFixed(1)}%</td><td>${before === after ? '' : '+'}${(after - before).toFixed(1)}</td></tr>`).join('')}</tbody>
      </table>
      <p class="result-note">${t('The next comparison starts from CLS alone. Its CAM variants omit CLS, so their scores differ from the two columns above.', '下一组实验以单独使用 CLS 为基线。后两种配置用 CAM 汇总局部特征，不再拼接 CLS，因此得分与上表不同。')}</p>
    </section>`;
  }
  if (slug === 'synergistic-learning-active-learning') {
    return `<section class="paper-result" id="budget" aria-labelledby="budget-title">
      <h2 id="budget-title">${t('What changed with a budget of 300 labels?', '只标注 300 张图像，改变训练目标有多大用？')}</h2>
      <p>${t('On NCT-CRC-HE, both runs used BADGE to select images. With the same annotation budget, adding consistency regularisation increased mean classification accuracy over five runs from <strong>77.23%</strong> to <strong>82.47%</strong>, a gain of 5.24 percentage points.', '在 NCT-CRC-HE 上，两组都用 BADGE 选样，标注预算相同。加入一致性正则化后，五次运行的平均分类准确率从 <strong>77.23%</strong> 提高到 <strong>82.47%</strong>，提升 5.24 个百分点。')}</p>
      <p class="result-note">${source(slug, t('Tables 1 and 2', '表 1、表 2'))} · ${t('This result is specific to that dataset, sampling method and budget. The diagram below illustrates the training objectives.', '这组结果对应上述数据集、选样方法和标注预算。下图用示意点解释训练目标。')}</p>
    </section>`;
  }
  return '';
}

function source(slug, text) {
  const publication = staticPublications.find(item => item.slug === slug);
  return `<a href="${publication.link}" rel="noreferrer">${text}</a>`;
}

function recall(zh) {
  const [dataset, values] = recalls[0];
  const options = recalls.map(([name, data]) =>
    `<option data-recall="${data.join(',')}">${name}</option>`).join('');
  const rows = methods.map((method, i) => `
    <div class="rf-plot-row" data-vpr-row>
      <span>${method}</span>
      <svg viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true">
        <rect width="100" height="1" class="rf-track" />
        <rect width="${values[i]}" height="1" data-vpr-fill />
      </svg>
      <b data-vpr-score>${values[i].toFixed(1)}%</b>
    </div>`).join('');
  return `
    <figcaption>${zh ? '以 CLS 为基线，怎样汇总图像特征更有效？' : 'How does pooling local features compare with CLS alone?'}</figcaption>
    <p class="rf-lead">${zh
      ? '每张查询图像只看排名第一的结果。正确匹配地点的查询占比就是 Top-1 召回率。'
      : 'Take only the first match for each query image. Recall@1 measures the share of queries that return the right place.'}</p>
    <div class="rf-picker">
      <strong>${zh ? 'Top-1 召回率' : 'Recall@1'}</strong>
      <label class="rf-enhance">${zh ? '数据集' : 'Dataset'} <select data-vpr-select>${options}</select></label>
      <span class="rf-static">${dataset}</span>
    </div>
    <div class="rf-chart">${rows}
      <div class="rf-axis" aria-hidden="true"><span>0</span><span>25</span><span>50</span><span>75</span><span>100%</span></div>
    </div>
    <p class="rf-note" data-vpr-delta aria-live="polite" aria-atomic="true">${recallComparison(dataset, values, zh)}</p>
    <p class="rf-source">${source('tf-vpr', zh ? 'TF-VPR 表 5' : 'TF-VPR, Table 5')} · ${zh
      ? '选取三组消融实验。CLS 使用全局标记，CAM 用原型汇总局部特征，CAM + GAM 在汇总前先让图像块交换信息。'
      : 'Three configurations from the ablation. CLS uses the global token. CAM pools local features using prototypes. CAM + GAM lets image patches exchange information before pooling.'}</p>`;
}

// A schematic of two objectives; these positions are not learned embeddings.
function trainingPlot() {
  const groups = [
    [[18, 15], [31, 33], [56, 17], [80, 54], [74, 27], [39, 63], [66, 80], [19, 89], [17, 55], [49, 45]],
    [[110, 23], [132, 45], [141, 14], [175, 25], [121, 77], [110, 55], [177, 59], [159, 44], [147, 84], [170, 80]]
  ];
  const mark = (x, y, square) => square
    ? `<rect class="rf-class-b" x="${x - 2.7}" y="${y - 2.7}" width="5.4" height="5.4"/>`
    : `<circle class="rf-class-a" cx="${x}" cy="${y}" r="3"/>`;
  const labels = groups.map((points, g) => points.map((_, i) =>
    mark(9 + i % 4 * 16 + (g ? 6 : 0), 13 + Math.floor(i / 4) * 30 + g * 14, g)
  ).join('')).join('');
  const features = groups.map((points, g) => {
    const ox = g ? 145 : 49, oy = 51;
    const tighter = points.map(([x,y]) => [ox + (x - ox) * 0.48, oy + (y - oy) * 0.48]);
    return `
      <g class="rf-loose">${points.map(([x, y]) => mark(x, y, g)).join('')}</g>
      <g class="rf-tight">
        ${points.map(([x, y], i) => `<path class="rf-guide" d="M${x} ${y} L${tighter[i].join(' ')}"/>`).join('')}
        ${tighter.map(([x, y]) => mark(x, y, g)).join('')}
      </g>`;
  }).join('');
  return `<svg class="rf-training" viewBox="0 0 292 102" aria-hidden="true">
    ${labels}
    <path d="M69 51h24m-6 -6 6 6-6 6" class="rf-arrow"/>
    <g transform="translate(99 0)">
      <path class="rf-guide" d="M96 4V98" stroke-dasharray="3 3"/>
      ${features}
    </g>
  </svg>`;
}

function training(zh) {
  const supervised = zh
    ? '交叉熵让模型把每个样本分到正确的类别。同一类的点即使离得较远，也可能都在分界线的正确一侧。'
    : 'Cross-entropy rewards the correct class. Points from one class can be far apart while still falling on the same side of the boundary.';
  const joint = zh
    ? '选出的样本没有变。训练时加入一致性正则，目标是在区分类别的同时，让同类样本的表示更紧凑。'
    : 'The labeled examples stay fixed. Adding consistency regularization encourages tighter groups within a class while preserving separation between classes.';
  return `
    <figcaption>${zh ? '选好样本后，如何更好地利用标签？' : 'What changes after the images are labeled?'}</figcaption>
    <p class="rf-lead">${zh
      ? '圆和方块代表两类已标注图像。左侧是同一批样本，右侧用点的位置说明训练目标希望模型学到什么。'
      : 'Circles and squares represent two classes of labeled images. The same examples on the left feed both objectives. The right side illustrates what each encourages the model to learn.'}</p>
    <div class="rf-toggle rf-enhance" role="group" aria-label="${zh ? '训练目标' : 'Training objective'}">
      <button type="button" data-training="supervised" data-explanation="${supervised}" aria-pressed="false">${zh ? '仅交叉熵' : 'Cross-entropy'}</button>
      <button type="button" data-training="joint" data-explanation="${joint}" aria-pressed="true">${zh ? '交叉熵与一致性正则' : 'Add consistency'}</button>
    </div>
    <div class="rf-training-wrap">
      ${trainingPlot()}
      <div class="rf-plot-label"><span>${zh ? '已标注样本' : 'Labels'}</span><span>${zh ? '特征空间示意' : 'Feature space'}</span></div>
    </div>
    <p class="rf-note" data-training-note aria-live="polite" aria-atomic="true">${joint}</p>
    <p class="rf-source">${source('synergistic-learning-active-learning', zh ? '协同学习论文' : 'Synergistic learning')} · ${zh
      ? '图中位置仅用于解释训练目标。实际分类实验见论文中的 NCT-CRC-HE 和 ISIC2020 基准结果。'
      : 'Conceptual positions only. See the paper for classification results on NCT-CRC-HE and ISIC2020.'}</p>`;
}

function pointCloud(zh) {
  const { pairs, rmse } = registration(initialAngle);
  const anchors = reference.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.1"/>`).join('');
  const moving = pairs.map(({ x, y }) => `<circle cx="${x}" cy="${y}" r="1.75"/>`).join('');
  const residuals = pairs.map(({ x, y, u, v }) =>
    `<line data-residual x1="${x}" y1="${y}" x2="${u.toFixed(3)}" y2="${v.toFixed(3)}"/>`).join('');
  return `
    <figcaption>${zh ? '旋转会让两组点偏离多远？' : 'How much error does a rotation introduce?'}</figcaption>
    <p class="rf-lead">${zh
      ? '同一轮廓的第二次观测缺失了一部分点。离旋转中心越远，实心点与对应空心点之间的距离就越大。'
      : 'The second scan misses part of the contour. For a given rotation, points farther from the center move farther from their matching rings.'}</p>
    <div class="rf-legend">
      <span class="rf-key-ref">${zh ? '参考轮廓' : 'Reference'}</span>
      <span class="rf-key-scan">${zh ? '部分观测' : 'Partial scan'}</span>
    </div>
    <svg class="rf-cloud" viewBox="-100 -62 200 124" aria-hidden="true">
      <g class="rf-guide">${residuals}</g>
      <g class="rf-anchors">${anchors}</g>
      <g data-moving transform="rotate(${initialAngle})">${moving}</g>
    </svg>
    <div class="rf-readouts">
      <span>${zh ? '旋转角度' : 'Rotation'} <b data-angle>${initialAngle}°</b></span>
      <span aria-live="polite" aria-atomic="true">RMSE <b data-rmse>${rmse.toFixed(2)}</b></span>
    </div>
    <div class="rf-adjust rf-enhance">
      <input type="range" min="-28" max="28" value="${initialAngle}" step="1" aria-label="${zh ? '旋转角度（度）' : 'Rotation in degrees'}"/>
      <button data-align type="button">${zh ? '对齐' : 'Align'}</button>
      <button data-reset type="button">${zh ? '重置' : 'Reset'}</button>
    </div>
    <p class="rf-source">${zh
      ? `二维合成示例。细线连接已知的 ${pairs.length} 对点。RMSE 为这些距离的均方根，单位为图中坐标单位。实际配准还需要寻找对应关系。`
      : `Synthetic 2D example. Lines connect ${pairs.length} known pairs. RMSE is the root mean square of these distances in plot units. Real registration also has to find the matches.`}</p>`;
}

const renderers = new Map([
  ['vpr', recall],
  ['medical-image-analysis', training],
  ['point-cloud-registration', pointCloud]
]);

export function renderResearchFigure(id, lang, opts = {}) {
  const render = renderers.get(id);
  if (!render) return '';
  const zh = lang === 'zh' || lang === 'zh-CN';
  const anchor = /^[a-zA-Z][a-zA-Z0-9_-]*$/.test(opts.id || '') ? opts.id : `figure-${id}`;
  return `<figure class="ref-figure" id="${anchor}" data-research-figure="${id}" lang="${zh ? 'zh-CN' : 'en'}">
    ${render(zh)}
  </figure>`;
}
