// Static hand-built plates for the teaching page. Geometry and curves are exact or sampled,
// never decorative stand-ins; colours come from the site tokens so all three themes follow.
const n = v => Math.round(v * 10) / 10;
const pt = v => `${n(v[0])} ${n(v[1])}`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const wrap = (body, label) => `<figure class="lesson-plate" role="img" aria-label="${esc(label)}"><svg viewBox="0 0 340 220" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${body}</svg></figure>`;

function trace(fn, a, b, px, py, top, bottom, steps = 120) {
  let d = '', pen = false;
  for (let i = 0; i <= steps; i++) {
    const x = a + (b - a) * i / steps, y = py(fn(x));
    if (!(y >= top && y <= bottom)) { pen = false; continue; }
    d += (pen ? 'L' : 'M') + n(px(x)) + ' ' + n(y);
    pen = true;
  }
  return d;
}

// 1. Product rule: an x by y rectangle grows by dx and dy.
function rulePlate() {
  return `<defs><pattern id="lp1h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="var(--accent)" stroke-width="1.1" opacity=".45"/></pattern></defs>
  <rect x="60" y="76" width="168" height="92" fill="color-mix(in srgb,var(--accent) 8%,var(--paper))" stroke="var(--accent)" stroke-width="1.6"/>
  <rect x="228" y="76" width="28" height="92" fill="url(#lp1h)" stroke="var(--accent)" stroke-width="1.6"/>
  <rect x="60" y="56" width="168" height="20" fill="url(#lp1h)" stroke="var(--accent)" stroke-width="1.6"/>
  <rect x="228" y="56" width="28" height="20" class="lp-fill-verm"/>
  <path class="lp-hair" d="M48 168V56M44 168h8M44 76h8M44 56h8M228 184h28M228 180v8M256 180v8M256 120h6M144 46v8"/>
  <text x="144" y="207" text-anchor="middle" class="lp-m">x</text>
  <text x="242" y="207" text-anchor="middle" class="lp-m">Δx</text>
  <text x="34" y="122" text-anchor="middle" transform="rotate(-90 34 122)" class="lp-m">y</text>
  <text x="40" y="71" text-anchor="end" class="lp-m">Δy</text>
  <text x="266" y="126">y·Δx</text>
  <text x="144" y="40" text-anchor="middle">x·Δy</text>
  <text x="262" y="67" class="lp-sm lp-verm">Δx·Δy</text>`;
}

// 2. Convex function: the chord AB sits above the graph; gap marked at the midpoint.
// Axis ticks are selective (no tick at the minimum) and labels sit in the open region outside the curve.
function convexPlate() {
  const f = x => 0.5 * x * x + 1;
  const px = x => 56 + (x + 2.4) * (244 / 4.8), py = y => 176 - y * (146 / 4.6);
  const x1 = -2, x2 = 1.5, y1 = f(x1), y2 = f(x2), xm = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  const A = [px(x1), py(y1)], B = [px(x2), py(y2)];
  const area = `M${pt(A)}L${pt(B)}${trace(f, x2, x1, px, py, 34, 176).replace(/^M/, 'L')}Z`;
  let ticks = '';
  for (const v of [-2, -1, 1, 2]) ticks += `<path class="lp-hair" d="M${n(px(v))} 176v8"/><text x="${n(px(v))}" y="196" text-anchor="middle" class="lp-sm lp-muted">${v < 0 ? '−' + (-v) : v}</text>`;
  for (const v of [2, 3, 4]) ticks += `<path class="lp-hair" d="M${n(px(0) - 4)} ${n(py(v))}h8"/><text x="${n(px(0) + 9)}" y="${n(py(v) + 4)}" text-anchor="start" class="lp-sm lp-muted">${v}</text>`;
  return `<path d="${area}" fill="color-mix(in srgb,var(--rust) 12%,var(--paper))"/>
  <path class="lp-axis" d="M44 176H310M178 186V22"/>
  <path d="M310 176l-7 -3.2v6.4zM178 22l-3.2 7h6.4z" fill="var(--muted)"/>
  ${ticks}
  <path class="lp-ink-line" d="${trace(f, -2.4, 2.4, px, py, 34, 176)}"/>
  <path class="lp-verm-line" d="M${pt(A)}L${pt(B)}"/>
  <path class="lp-verm-line lp-dash" d="M${n(px(xm))} ${n(py(cy))}V${n(py(f(xm)))}"/>
  <circle cx="${n(px(xm))}" cy="${n(py(cy))}" r="3.2" fill="var(--rust)" stroke="var(--paper)" stroke-width="1.2"/>
  <circle cx="${n(px(xm))}" cy="${n(py(f(xm)))}" r="3.2" fill="var(--accent)" stroke="var(--paper)" stroke-width="1.2"/>
  <circle cx="${n(A[0])}" cy="${n(A[1])}" r="3" fill="var(--accent)" stroke="var(--paper)" stroke-width="1.2"/>
  <circle cx="${n(B[0])}" cy="${n(B[1])}" r="3" fill="var(--accent)" stroke="var(--paper)" stroke-width="1.2"/>
  <circle cx="178" cy="${n(py(1))}" r="3.2" fill="var(--accent)" stroke="var(--paper)" stroke-width="1.2"/>
  <text x="${n(A[0] - 8)}" y="${n(A[1] + 19)}" text-anchor="end" class="lp-m">A</text>
  <text x="${n(B[0] + 9)}" y="${n(B[1] + 19)}" class="lp-m">B</text>
  <text x="232" y="45" text-anchor="middle" class="lp-m">f(x)</text>
  <text x="186" y="${n(py(1) + 19)}" class="lp-sm">(0, 1)</text>`;
}

// 3. Taylor: e^x, P1 = 1 + x and P2 = 1 + x + x^2/2 about x0 = 0.
// The legend sits in the empty upper-left; the shared point (0, 1) is labelled in the open wedge below it.
function taylorPlate() {
  const px = x => 56 + (x + 2) * (244 / 3.45), py = y => 178 - y * (138 / 4.5);
  const p1 = x => 1 + x, p2 = x => 1 + x + x * x / 2, x0 = px(0), y1 = py(1);
  let ticks = '';
  for (const v of [-2, -1, 0, 1]) ticks += `<path class="lp-hair" d="M${n(px(v))} 178v8"/><text x="${n(px(v))}" y="202" text-anchor="middle" class="lp-sm lp-muted">${v < 0 ? '−' + (-v) : v}</text>`;
  for (const v of [2, 3, 4]) ticks += `<path class="lp-hair" d="M${n(x0 - 4)} ${n(py(v))}h8"/><text x="${n(x0 - 9)}" y="${n(py(v) + 4)}" text-anchor="end" class="lp-sm lp-muted">${v}</text>`;
  return `<path class="lp-axis" d="M48 178H310M${n(x0)} 186V22"/>
  <path d="M310 178l-7 -3.2v6.4zM${n(x0)} 22l-3.2 7h6.4z" fill="var(--muted)"/>
  ${ticks}
  <path class="lp-verm-line" d="${trace(p2, -2, 1.45, px, py, 38, 178)}"/>
  <path class="lp-ink-line lp-dash" d="${trace(p1, -2, 1.45, px, py, 38, 178)}"/>
  <path class="lp-ink-line" d="${trace(Math.exp, -2, 1.45, px, py, 38, 178)}"/>
  <circle cx="${n(x0)}" cy="${n(y1)}" r="3.8" fill="var(--rust)" stroke="var(--paper)" stroke-width="1.6"/>
  <text x="${n(x0 + 8)}" y="${n(y1 + 19)}" class="lp-sm">(0, 1)</text>
  <g transform="translate(56 42)">
    <path class="lp-ink-line" d="M0 0h18"/><text x="26" y="4.5" class="lp-sm">e<tspan dy="-5" font-size="9">x</tspan></text>
    <path class="lp-ink-line lp-dash" d="M0 21h18"/><text x="26" y="25.5" class="lp-sm">P<tspan dy="3.5" font-size="9">1</tspan><tspan dy="-3.5"> = 1 + x</tspan></text>
    <path class="lp-verm-line" d="M0 42h18"/><text x="26" y="46.5" class="lp-sm">P<tspan dy="3.5" font-size="9">2</tspan><tspan dy="-3.5"> = 1 + x + x²/2</tspan></text>
  </g>`;
}

// 4. g(x) = (x + 1) ln x - a(x - 1) for a = 1, 2, 3: all pass (1, 0) with slope 2 - a.
// The y-axis stands exactly at x = 0; only x > 0 is sampled, so no curve touches the axis.
function familyPlate() {
  const g = a => x => (x + 1) * Math.log(x) - a * (x - 1);
  const sx = 244 / 2.7, sy = 40;
  const px = x => 54 + x * sx, py = y => 144 - y * sy;
  const X = px(1), Y = py(0);
  let ticks = '';
  for (const v of [-1, 0, 1, 2]) ticks += `<path class="lp-hair" d="M54 ${n(py(v))}h-5"/><text x="40" y="${n(py(v) + 4.5)}" text-anchor="end" class="lp-sm lp-muted">${v < 0 ? '−' + (-v) : v}</text>`;
  ticks += `<path class="lp-hair" d="M${n(X)} 144v6"/><path class="lp-hair" d="M${n(px(2))} 144v6"/><text x="${n(px(2))}" y="167" text-anchor="middle" class="lp-sm lp-muted">2</text>`;
  let curves = '';
  for (const [a, cls] of [[1, 'lp-ink-line lp-dash'], [2, 'lp-ink-line'], [3, 'lp-verm-line']])
    curves += `<path class="${cls}" d="${trace(g(a), 0.1, 2.7, px, py, 34, 206, 160)}"/>`;
  const label = (a, text) => `<text x="303" y="${n(py(g(a)(2.7)) + 4.5)}" class="lp-sm">${text}</text>`;
  return `<path class="lp-axis" d="M44 ${n(Y)}H312M54 206V20"/>
  <path d="M312 ${n(Y)}l-7 -3.2v6.4zM54 20l-3.2 7h6.4z" fill="var(--muted)"/>
  ${ticks}${curves}
  <circle cx="${n(X)}" cy="${n(Y)}" r="3.8" fill="var(--accent)" stroke="var(--paper)" stroke-width="1.6"/>
  <text x="${n(X)}" y="${n(Y + 31)}" text-anchor="middle" class="lp-sm">(1, 0)</text>
  ${label(1, 'a = 1')}${label(2, 'a = 2')}${label(3, 'a = 3')}`;
}

// 5. Tetrahedron ABCD in parallel projection: A left, B right, D top, C bottom.
// CD is the front edge; AB is hidden behind the two front faces ACD and BCD, so it is dashed
// and drawn before CD. G is the equal-weight centroid and P a different convex combination.
function tetraPlate() {
  const A = [62, 56], B = [296, 70], C = [160, 190], D = [120, 37];
  const mix = ([a, b, c, d]) => [0, 1].map(i => a * A[i] + b * B[i] + c * C[i] + d * D[i]);
  const g = mix([.25, .25, .25, .25]);
  const p = mix([.10, .30, .45, .15]);
  const edge = (u, v, cls) => `<path class="${cls}" d="M${pt(u)}L${pt(v)}"/>`;
  return `<path d="M${pt(A)}L${pt(C)}L${pt(D)}Z" fill="color-mix(in srgb,var(--accent) 6%,var(--paper))"/>
  <path d="M${pt(B)}L${pt(C)}L${pt(D)}Z" fill="color-mix(in srgb,var(--accent) 11%,var(--paper))"/>
  ${edge(A, B, 'lp-ink-line lp-dash')}
  ${edge(A, D, 'lp-ink-line')}${edge(D, B, 'lp-ink-line')}${edge(B, C, 'lp-ink-line')}${edge(C, A, 'lp-ink-line')}${edge(C, D, 'lp-ink-line')}
  ${edge(p, g, 'lp-verm-line')}
  ${[A, B, C, D].map(v => `<circle cx="${n(v[0])}" cy="${n(v[1])}" r="2.4" fill="var(--accent)"/>`).join('')}
  <circle cx="${n(g[0])}" cy="${n(g[1])}" r="3.4" fill="var(--accent)" stroke="var(--paper)" stroke-width="1.5"/>
  <circle cx="${n(p[0])}" cy="${n(p[1])}" r="3.8" fill="var(--rust)" stroke="var(--paper)" stroke-width="1.5"/>
  <text x="52" y="63" text-anchor="end" class="lp-m">A</text>
  <text x="306" y="75" class="lp-m">B</text>
  <text x="160" y="207" text-anchor="middle" class="lp-m">C</text>
  <text x="120" y="25" text-anchor="middle" class="lp-m">D</text>
  <text x="${n(g[0] + 10)}" y="${n(g[1] - 3)}" class="lp-m">G</text>
  <text x="${n(p[0] + 11)}" y="${n(p[1] + 5)}" class="lp-m lp-verm">P</text>
  <text x="332" y="208" text-anchor="end" class="lp-sm lp-muted">G = (A + B + C + D)/4</text>`;
}

const texts = {
  rule: [
    'A rectangle of width x and height y grows by Δx to the right and Δy upward: the added area splits into a hatched strip y·Δx, a hatched strip x·Δy and a small vermilion corner Δx·Δy.',
    '宽 x、高 y 的矩形向右增加 Δx、向上增加 Δy：新增面积分成 y·Δx 的竖条、x·Δy 的横条，以及朱色的小角 Δx·Δy。'
  ],
  convex: [
    'For the convex curve f(x) = x²/2 + 1, the chord from A at x = −2 to B at x = 1.5 lies above the graph; A and B are labelled outside the curve, the lowest point is marked at (0, 1), and the dashed segment marks the vertical gap at the chord midpoint.',
    '对凸函数 f(x) = x²/2 + 1，连接 x = −2 处的 A 与 x = 1.5 处的 B 的弦位于图像上方；A、B 标在曲线外侧，最低点标在 (0, 1)，中点处的虚线标出弦与曲线的竖直距离。'
  ],
  taylor: [
    'At x₀ = 0 the curve y = eˣ meets its first Taylor polynomial P₁ = 1 + x and its second P₂ = 1 + x + x²/2; all three pass through (0, 1), and away from x₀, P₂ lies above eˣ for x < 0 and below eˣ for x > 0.',
    '在展开点 x₀ = 0 处，曲线 y = eˣ 与一阶泰勒多项式 P₁ = 1 + x、二阶泰勒多项式 P₂ = 1 + x + x²/2 都经过 (0, 1)；离开 x₀ 后，x < 0 时 P₂ 在 eˣ 上方，x > 0 时 P₂ 在 eˣ 下方。'
  ],
  derivatives: [
    'The curves g(x) = (x + 1) ln x − a(x − 1) on x > 0 for a = 1, 2, 3 all pass through (1, 0); the y-axis marks x = 0, and at (1, 0) the three curves have slopes 2 − a = 1, 0 and −1.',
    'a = 1、2、3 时，函数 g(x) = (x + 1) ln x − a(x − 1) 在 x > 0 上的三条曲线都经过 (1, 0)；纵轴对应 x = 0，在 (1, 0) 处三条曲线的斜率分别为 2 − a = 1、0、−1。'
  ],
  tetra: [
    'Tetrahedron ABCD in parallel projection: A sits at the left, B at the right, D at the top and C at the bottom. The dashed edge AB is hidden behind the two front faces ACD and BCD and passes behind the solid front edge CD. G is the equal-weight centroid, the average of the four vertices; P is a different interior point with positive weights summing to 1; the short vermilion segment joins P and G.',
    '按平行投影画出的四面体 ABCD：A 在左，B 在右，D 在顶部，C 在下方。虚线棱 AB 被前面的两个面 ACD 与 BCD 遮住，并从实线的前棱 CD 后方穿过。G 是四个顶点的等权重心，即四点的平均值；P 是取正权重且权重之和为 1 的另一个内部点；朱色短线连接 P 与 G。'
  ]
};

export function lessonPlate(key, language) {
  const draw = { rule: rulePlate, convex: convexPlate, taylor: taylorPlate, derivatives: familyPlate, tetra: tetraPlate }[key];
  return wrap(draw(), texts[key][language === 'zh' ? 1 : 0]);
}
