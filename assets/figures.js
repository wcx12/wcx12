// Coordinates of a synthetic planar scan. Its second view misses part of the contour.
export const reference = [
  [-88, -10], [-84, -20], [-73, -23], [-62, -24], [-50, -23], [-39, -23],
  [-27, -21], [-17, -27], [-9, -35], [3, -36], [15, -36], [25, -30],
  [33, -21], [45, -18], [57, -18], [68, -21], [79, -17], [87, -9],
  [87, 3], [81, 13], [69, 15], [57, 14], [47, 20], [38, 28],
  [28, 33], [17, 34], [5, 31], [-3, 23], [-15, 21], [-26, 22],
  [-38, 23], [-48, 28], [-59, 30], [-70, 27], [-79, 20], [-83, 10]
];

export const initialAngle = 18;

export function registration(angle) {
  const radians = angle * Math.PI / 180;
  const c = Math.cos(radians), s = Math.sin(radians);
  const pairs = reference.flatMap(([x, y], index) => {
    if ((index >= 6 && index <= 10) || (index >= 21 && index <= 23)) return [];
    return [{ x, y, u: x * c - y * s, v: x * s + y * c }];
  });
  const squared = pairs.reduce((sum, { x, y, u, v }) => sum + (u - x) ** 2 + (v - y) ** 2, 0);
  return { pairs, rmse: Math.sqrt(squared / pairs.length) };
}

export function recallComparison(dataset, values, zh) {
  const [cls, cam, combined] = values;
  const gain = (combined - cls).toFixed(1);
  const extra = (combined - cam).toFixed(1);
  return zh
    ? `${dataset} 上，CAM + GAM 比 CLS 高 ${gain} 个百分点，比单独使用 CAM 高 ${extra} 个百分点。`
    : `On ${dataset}, CAM + GAM gains ${gain} percentage points over CLS and ${extra} over CAM alone.`;
}

function initRecall(figure) {
  const select = figure.querySelector('[data-vpr-select]');
  const rows = figure.querySelectorAll('[data-vpr-row]');
  function update() {
    const values = select.selectedOptions[0].dataset.recall.split(',').map(Number);
    rows.forEach((row, i) => {
      row.querySelector('[data-vpr-fill]').setAttribute('width', values[i]);
      row.querySelector('[data-vpr-score]').textContent = values[i].toFixed(1) + '%';
    });
    figure.querySelector('[data-vpr-delta]').textContent =
      recallComparison(select.value, values, figure.lang === 'zh-CN');
  }
  select.addEventListener('change', update);
  update();
}

function initTraining(figure) {
  const buttons = figure.querySelectorAll('[data-training]');
  const note = figure.querySelector('[data-training-note]');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      figure.dataset.objective = button.dataset.training;
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      note.textContent = button.dataset.explanation;
    });
  }
}

function initRegistration(figure) {
  const input = figure.querySelector('input[type="range"]');
  const lines = figure.querySelectorAll('[data-residual]');
  const points = figure.querySelector('[data-moving]');
  function update() {
    const angle = Number(input.value);
    const { pairs, rmse } = registration(angle);
    lines.forEach((line, i) => {
      line.setAttribute('x2', pairs[i].u);
      line.setAttribute('y2', pairs[i].v);
    });
    points.setAttribute('transform', `rotate(${angle})`);
    figure.querySelector('[data-angle]').textContent = angle + '°';
    figure.querySelector('[data-rmse]').textContent = rmse.toFixed(2);
    input.setAttribute('aria-valuetext', `${angle}°, RMSE ${rmse.toFixed(2)}`);
  }
  input.addEventListener('input', update);
  figure.querySelector('[data-align]').addEventListener('click', () => {
    input.value = 0;
    update();
    input.dispatchEvent(new Event('change'));
  });
  figure.querySelector('[data-reset]').addEventListener('click', () => {
    input.value = initialAngle;
    update();
    input.dispatchEvent(new Event('change'));
  });
  update();
}

// The static renderer imports the same math so the initial diagram survives without JS.
if (typeof document !== 'undefined') {
  for (const figure of document.querySelectorAll('figure[data-research-figure]')) {
    switch (figure.dataset.researchFigure) {
      case 'vpr': initRecall(figure); break;
      case 'medical-image-analysis': initTraining(figure); break;
      case 'point-cloud-registration': initRegistration(figure); break;
      default: continue;
    }
    figure.dataset.enhanced = 'true';
  }
}
