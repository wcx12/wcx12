// Four small colour plates for the research contents page. Each is an original
// conceptual woodblock-style mnemonic, not a result figure: no data, no
// measurements. Palette: ink navy, vermilion, paper, with a little gold.
// Geometry is shared where the motif calls for it (the same corner by day and
// night; one point cloud and its rotated copy).

const round = (value) => Math.round(value * 10) / 10;

const paper = (id, body) => `<span class="research-plate" data-research-plate="${id}" aria-hidden="true">
<svg viewBox="0 0 360 240" focusable="false">${body}</svg>
</span>`;

const frame = (extra = '') => `<rect class="rp-sheet" x="6" y="6" width="348" height="228" rx="2"/>
<rect class="rp-edge" x="12" y="12" width="336" height="216" rx="1" ${extra}/>`;

/* ── 1. Visual place recognition: one street corner, two lights ─────────── */
function vprPlate() {
  const street = `
  <g id="rp1-street">
    <rect x="0" y="0" width="158" height="208" fill="var(--sky)"/>
    <path d="M0 140 L26 118 L52 132 L84 108 L114 128 L158 114 V172 H0 Z" fill="var(--hill)"/>
    <path d="M0 158 Q40 150 80 157 T158 152 V174 H0 Z" fill="var(--hill2)"/>
    <rect x="6" y="70" width="72" height="100" fill="var(--bld)"/>
    <rect x="2" y="64" width="80" height="8" fill="var(--bld2)"/>
    <rect x="10" y="75" width="64" height="2.6" fill="var(--trim)"/>
    <g fill="var(--win)" stroke="var(--mull)" stroke-width="1.5">
      <rect x="16" y="84" width="18" height="20"/>
      <rect x="42" y="84" width="18" height="20"/>
    </g>
    <path d="M25 84V104M16 94H34M51 84V104M42 94H60" fill="none" stroke="var(--mull)" stroke-width="1.4"/>
    <rect x="62" y="99" width="11" height="11" fill="var(--sign)"/>
    <path d="M64 105 q3 -4 7 0" fill="none" stroke="var(--paper)" stroke-width="1.3" stroke-linecap="round"/>
    <rect x="18" y="118" width="44" height="9" fill="url(#rp1-stripes)"/>
    <path d="M18 127 H62" stroke="var(--bld)" stroke-width="1" opacity=".5"/>
    <rect x="26" y="130" width="24" height="40" fill="var(--door)"/>
    <circle cx="45" cy="151" r="1.4" fill="var(--knob)"/>
    <rect x="104" y="94" width="54" height="76" fill="var(--bld2)"/>
    <rect x="100" y="88" width="58" height="7" fill="var(--bld)"/>
    <g fill="var(--win)" stroke="var(--mull)" stroke-width="1.3">
      <rect x="112" y="102" width="16" height="18"/>
      <rect x="136" y="102" width="16" height="18"/>
      <rect x="112" y="130" width="16" height="18"/>
    </g>
    <path d="M120 102V120M112 111H128M144 102V120M136 111H152M120 130V148M112 139H128" fill="none" stroke="var(--mull)" stroke-width="1.2"/>
    <rect x="136" y="134" width="16" height="36" fill="var(--door2)"/>
    <path d="M0 62 Q44 76 88 60" fill="none" stroke="var(--wire)" stroke-width=".9"/>
    <path d="M90 60 Q122 74 158 68" fill="none" stroke="var(--wire)" stroke-width=".9"/>
    <rect x="86" y="50" width="3" height="120" fill="var(--pole)"/>
    <rect x="81" y="166" width="13" height="5" fill="var(--pole)"/>
    <path d="M87 54 Q87 40 100 40 H108" fill="none" stroke="var(--pole)" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M102 38 h13 l4 13 h-21 z" fill="var(--lamp)"/>
    <rect x="103" y="35" width="11" height="4" fill="var(--pole)"/>
    <rect x="0" y="170" width="158" height="8" fill="var(--walk)"/>
    <rect x="0" y="178" width="158" height="30" fill="var(--road)"/>
    <path d="M0 178 H158" stroke="var(--curb)" stroke-width="1.2"/>
    <path d="M12 195 H58 M84 195 H126" stroke="var(--mark)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="12 9"/>
    <path d="M72 164 q4 -13 11 -15 q2 9 -3 15 z" fill="var(--plant)"/>
    <rect x="68" y="164" width="12" height="6" fill="var(--pot)"/>
  </g>`;
  const day = `<g class="rp-day" clip-path="url(#rp1-clip)">
    <use href="#rp1-street"/>
    <rect x="0" y="0" width="158" height="208" fill="url(#rp1-dots-ink)"/>
    <circle cx="34" cy="36" r="16" fill="#ffc670" stroke="#de5430" stroke-width="1.8"/>
    <path d="M21 32 Q34 23 47 32 M25 40 Q34 34 43 40" fill="none" stroke="#de5430" stroke-width="1.5" opacity=".75" stroke-linecap="round"/>
    <path d="M72 34 q9 -5 18 0 M96 26 q7 -4 14 0" fill="none" stroke="#f6ecd6" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
    <path d="M56 21 q3 -4 6 0 q3 -4 6 0 M74 28 q2.5 -3.5 5 0 q2.5 -3.5 5 0" fill="none" stroke="#14203f" stroke-width="1.1" opacity=".6" stroke-linecap="round"/>
  </g>`;
  const night = `<g class="rp-night" clip-path="url(#rp1-clip)">
    <use href="#rp1-street"/>
    <rect x="0" y="0" width="158" height="208" fill="url(#rp1-dots-paper)"/>
    <g fill="#f6ecd6">
      <circle cx="22" cy="20" r="1.3"/><circle cx="52" cy="42" r="1.1"/><circle cx="66" cy="16" r="1.2"/>
      <circle cx="92" cy="30" r="1"/><circle cx="140" cy="18" r="1.3"/><circle cx="148" cy="58" r="1"/>
      <circle cx="16" cy="72" r="1"/><circle cx="74" cy="56" r="1.1"/><circle cx="42" cy="88" r=".9"/>
      <path d="M112 16v6M109 19h6" fill="none" stroke="#f6ecd6" stroke-width="1.1" stroke-linecap="round"/>
    </g>
    <circle cx="126" cy="36" r="15.5" fill="#8e2f18"/>
    <circle cx="122" cy="33" r="14.5" fill="#de5430"/>
    <path d="M113 37 h15 M119 27 h9 M125 42 h7" stroke="#f6ecd6" stroke-width="1.5" opacity=".5" stroke-linecap="round"/>
    <circle cx="108" cy="50" r="36" fill="url(#rp1-glow)"/>
    <path d="M103 51 L66 178 H146 L112 51 Z" fill="#ffc670" opacity=".15"/>
    <ellipse cx="106" cy="189" rx="28" ry="5" fill="#ffc670" opacity=".22"/>
    <g transform="translate(58 190)">
      <path d="M-13 -8 A13 10 0 0 1 13 -8 Z" fill="#de5430"/>
      <path d="M0 -18 V-8" stroke="#de5430" stroke-width="1.4"/>
      <path d="M0 -8 V2 M0 2 l-3 5 M0 2 l3 5" stroke="#0b1430" stroke-width="2" stroke-linecap="round" fill="none"/>
    </g>
  </g>`;
  return paper('vpr', `
  <defs>
    <clipPath id="rp1-clip"><rect x="0" y="0" width="158" height="208"/></clipPath>
    <pattern id="rp1-stripes" width="8" height="9" patternUnits="userSpaceOnUse"><rect width="8" height="9" fill="#f6ecd6"/><rect width="4" height="9" fill="#de5430"/></pattern>
    <pattern id="rp1-dots-ink" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".55" fill="#14203f" opacity=".16"/></pattern>
    <pattern id="rp1-dots-paper" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".55" fill="#f6ecd6" opacity=".14"/></pattern>
    <radialGradient id="rp1-glow"><stop offset="0" stop-color="#ffd88c" stop-opacity=".92"/><stop offset=".45" stop-color="#ffb352" stop-opacity=".34"/><stop offset="1" stop-color="#ffb352" stop-opacity="0"/></radialGradient>
    ${street}
  </defs>
  ${frame()}
  <g transform="translate(16 16)">${day}</g>
  <g transform="translate(186 16)">${night}</g>
  <rect x="323" y="16" width="26" height="26" fill="#f6ecd6"/>
  <path class="rp-seal-mark" d="M329 22 h13 v13 h-13 z M332 25 h7 v7 h-7 z" fill-rule="evenodd"/>
  <path d="M20 228 h26 M20 225 v6 M341 228 h-26 M341 225 v6" class="rp-register"/>`);
}

/* ── 2. Active learning: a few sealed labels, many points pulled steady ──── */
function medicalPlate() {
  const clusters = [
    { shape: 'circle', cx: 106, cy: 128, seals: [[78, 98], [136, 102], [112, 158]],
      loose: [{ to: [92, 120], from: [30, 60] }, { to: [124, 114], from: [168, 44] }, { to: [96, 142], from: [28, 168] }, { to: [132, 142], from: [178, 182] }] },
    { shape: 'square', cx: 254, cy: 128, seals: [[224, 96], [284, 102], [258, 158]],
      loose: [{ to: [238, 118], from: [204, 46] }, { to: [270, 116], from: [338, 62] }, { to: [242, 142], from: [198, 182] }, { to: [276, 142], from: [338, 170] }] }
  ];
  const mark = (x, y, shape, cls) => shape === 'circle'
    ? `<circle cx="${x}" cy="${y}" r="4.2" class="${cls}"/>`
    : `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" class="${cls}"/>`;
  const body = clusters.map(({ shape, cx, cy, seals, loose }) => {
    const ripples = [40, 55, 70].map(r => `<circle cx="${cx}" cy="${cy}" r="${r}" class="rp2-field"/>`).join('');
    const arrows = loose.map(({ to, from }, i) => {
      const mx = (to[0] + from[0]) / 2 + (i % 2 ? 10 : -10);
      const my = (to[1] + from[1]) / 2 + (from[1] < to[1] ? -12 : 12);
      const ghost = shape === 'circle'
        ? `<circle cx="${from[0]}" cy="${from[1]}" r="4.2" class="rp2-ghost"/>`
        : `<rect x="${from[0] - 4}" y="${from[1] - 4}" width="8" height="8" class="rp2-ghost"/>`;
      return `${ghost}<path class="rp2-pull" d="M${from[0]} ${from[1]} Q${round(mx)} ${round(my)} ${to[0]} ${to[1]}" marker-end="url(#rp2-arrow)"/>`;
    }).join('');
    const sealed = seals.map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(${shape === 'square' ? -3 : 2})">
      <rect x="-11" y="-11" width="22" height="22" rx="2" class="rp2-seal"/>
      <rect x="-12.5" y="7.5" width="5" height="5" fill="#de5430"/>
      <g transform="rotate(${shape === 'square' ? 3 : -2})">${mark(0, 0, shape, 'rp2-ink')}</g>
    </g>`).join('');
    const settled = loose.map(({ to }) => mark(to[0], to[1], shape, 'rp2-loose')).join('');
    return `<g class="rp2-cluster">${ripples}${arrows}${settled}${sealed}</g>`;
  }).join('');
  return paper('medical', `
  <defs>
    <marker id="rp2-arrow" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 Q2.6 5 0 1 Z" fill="#de5430"/></marker>
    <pattern id="rp2-stipple" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="1.6" r=".5" fill="#14203f" opacity=".16"/></pattern>
    <pattern id="rp2-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0V5" stroke="#14203f" stroke-width=".8" opacity=".35"/></pattern>
  </defs>
  ${frame()}
  <rect x="14" y="14" width="332" height="212" fill="url(#rp2-stipple)"/>
  <rect x="14" y="14" width="11" height="212" fill="url(#rp2-hatch)" opacity=".5"/>
  <rect x="335" y="14" width="11" height="212" fill="url(#rp2-hatch)" opacity=".5"/>
  <path class="rp2-divide" d="M180 30 Q174 50 180 70 T180 110 T180 150 T180 190 T180 210"/>
  <path class="rp2-divide-fine" d="M185 38 V206"/>
  ${body}
  <path class="rp-seal-mark" d="M329 22 h13 v13 h-13 z M332 25 h7 v7 h-7 z" fill-rule="evenodd"/>`);
}

/* ── 3. Generative recommendation: one root, a codebook of forking paths ─── */
function recommendationPlate() {
  const root = { x: 180, y: 24 };
  const l1 = [130, 180, 230].map(x => ({ x, y: 68 }));
  const l2 = l1.flatMap(p => [-26, 0, 26].map(dx => ({ x: p.x + dx, y: 114 })));
  const l3 = l2.flatMap(p => [-12, 0, 12].map(dx => ({ x: p.x + dx, y: 160 })));
  const edge = (a, b) => `M${a.x} ${a.y} C${a.x} ${round(a.y + (b.y - a.y) * .55)} ${b.x} ${round(b.y - (b.y - a.y) * .55)} ${b.x} ${b.y}`;
  const faintEdges = [
    ...l1.map(n => edge(root, n)),
    ...l1.flatMap((p, i) => [0, 1, 2].map(j => edge(p, l2[i * 3 + j]))),
    ...l2.flatMap((p, i) => [0, 1, 2].map(j => edge(p, l3[i * 3 + j])))
  ].map(d => `<path class="rp3-edge" d="${d}"/>`).join('');
  const routes = [
    { code: [0, 1, 0], cls: 'rp3-a' },
    { code: [0, 1, 2], cls: 'rp3-b' },
    { code: [1, 2, 1], cls: 'rp3-c' }
  ];
  const routeSvg = routes.map(({ code, cls }) => {
    const n1 = l1[code[0]];
    const n2 = l2[code[0] * 3 + code[1]];
    const n3 = l3[(code[0] * 3 + code[1]) * 3 + code[2]];
    return `<g class="rp3-route ${cls}">
      <path class="rp3-thread" d="${edge(root, n1)}"/>
      <path class="rp3-thread" d="${edge(n1, n2)}"/>
      <path class="rp3-thread" d="${edge(n2, n3)}"/>
      <circle cx="${n1.x}" cy="${n1.y}" r="3.3"/><circle cx="${n2.x}" cy="${n2.y}" r="3.3"/><circle cx="${n3.x}" cy="${n3.y}" r="3.3"/>
      <path class="rp3-leaf" d="M${n3.x - 5} 180 h10 v13 h-10 z M${n3.x} 183.5 a1.8 1.8 0 1 0 .01 0"/>
    </g>`;
  }).join('');
  const nodes = [
    ...l1.map(p => `<circle cx="${p.x}" cy="${p.y}" r="2.4" class="rp3-node"/>`),
    ...l2.map(p => `<circle cx="${p.x}" cy="${p.y}" r="2.2" class="rp3-node"/>`),
    ...l3.map(p => `<circle cx="${p.x}" cy="${p.y}" r="2" class="rp3-node"/>`)
  ].join('');
  const tickets = l3.map(p => `<path class="rp3-ticket" d="M${p.x - 4.5} 180 h9 v13 h-9 z"/>`).join('');
  const guides = [68, 114, 160].map(y => `<path class="rp3-guide" d="M44 ${y} H316"/>`).join('');
  const scale = [68, 114, 160].map((y, i) => {
    const dots = Array.from({ length: i + 1 }, (_, k) => `<circle cx="${30 + k * 6}" cy="${y}" r="1.7" class="rp3-depth"/>`).join('');
    return `<circle cx="24" cy="${y}" r="2.4" class="rp3-depth"/>${dots}`;
  }).join('');
  return paper('recommendation', `
  <defs>
    <pattern id="rp3-stipple" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="1.6" r=".5" fill="#14203f" opacity=".15"/></pattern>
  </defs>
  ${frame()}
  <rect x="14" y="14" width="332" height="212" fill="url(#rp3-stipple)"/>
  ${guides}
  ${faintEdges}
  ${tickets}
  ${nodes}
  ${routeSvg}
  <circle cx="180" cy="24" r="4.6" class="rp3-root"/>
  <circle cx="180" cy="24" r="1.7" fill="#f6ecd6"/>
  ${scale}
  <path class="rp-seal-mark" d="M329 22 h13 v13 h-13 z M332 25 h7 v7 h-7 z" fill-rule="evenodd"/>`);
}

/* ── 4. Point cloud registration: one scan, turned and shifted ───────────── */
function registrationPlate() {
  const seg = (a, b, step, out) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const count = Math.max(1, Math.round(len / step));
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count;
      const sway = Math.sin((out.length + 1) * 2.3) * 2.1;
      out.push([a[0] + dx * t + nx * sway, a[1] + dy * t + ny * sway]);
    }
  };
  const ref = [];
  const ridge = [[26, 178], [58, 134], [86, 150], [116, 108], [146, 132], [176, 100], [204, 124], [234, 96], [262, 122], [292, 108], [334, 138]];
  for (let i = 0; i < ridge.length - 1; i += 1) seg(ridge[i], ridge[i + 1], 9, ref);
  // A beacon on the high shoulder gives the cloud a recognisable feature.
  seg([234, 96], [234, 48], 7, ref);
  seg([234, 48], [252, 48], 7, ref);
  seg([222, 60], [246, 60], 8, ref);
  const pivot = [168, 154];
  const shift = [16, -8];
  const theta = -16 * Math.PI / 180;
  const transform = ([x, y]) => {
    const dx = x - pivot[0], dy = y - pivot[1];
    return [
      round(pivot[0] + dx * Math.cos(theta) - dy * Math.sin(theta) + shift[0]),
      round(pivot[1] + dx * Math.sin(theta) + dy * Math.cos(theta) + shift[1])
    ];
  };
  const tracked = ref
    .filter((_, i) => i % 6 !== 0 && i % 7 !== 4)
    .map((p) => ({ p, q: transform(p) }));
  const moving = tracked.map(({ q }) => q);
  const pivot2 = [pivot[0] + shift[0], pivot[1] + shift[1]];
  const landmark = [234, 48];
  const landmark2 = transform(landmark);
  const ray = (from, to, len, cls) => {
    const dx = to[0] - from[0], dy = to[1] - from[1];
    const l = Math.hypot(dx, dy);
    return `<path class="${cls}" d="M${from[0]} ${from[1]} L${round(from[0] + dx / l * len)} ${round(from[1] + dy / l * len)}"/>`;
  };
  const angle = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]);
  const a1 = angle(pivot, landmark), a2 = angle(pivot2, landmark2);
  const r = 44;
  const arcStart = [round(pivot2[0] + r * Math.cos(a1)), round(pivot2[1] + r * Math.sin(a1))];
  const arcEnd = [round(pivot2[0] + r * Math.cos(a2)), round(pivot2[1] + r * Math.sin(a2))];
  const pairs = tracked.filter((_, i) => i % 11 === 0).slice(0, 6);
  const residuals = pairs.map(({ p, q }) => `<path class="rp4-residual" d="M${round(p[0])} ${round(p[1])} L${round(q[0])} ${round(q[1])}"/>`).join('');
  const refDots = ref.map(([x, y]) => `<circle cx="${round(x)}" cy="${round(y)}" r="2" class="rp4-ref"/>`).join('');
  const movDots = moving.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" class="rp4-mov"/>`).join('');
  return paper('registration', `
  <defs>
    <marker id="rp4-arrow" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 Q2.6 5 0 1 Z" fill="#de5430"/></marker>
    <marker id="rp4-arrow-t" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 Q2.6 5 0 1 Z" fill="#b8751d"/></marker>
    <pattern id="rp4-stipple" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="1.6" r=".5" fill="#14203f" opacity=".15"/></pattern>
  </defs>
  ${frame()}
  <rect x="14" y="14" width="332" height="212" fill="url(#rp4-stipple)"/>
  <path class="rp4-ground" d="M22 200 H338"/>
  ${residuals}
  <g class="rp4-cloud-ref">${refDots}</g>
  <g class="rp4-cloud-mov">${movDots}</g>
  <circle cx="${pivot[0]}" cy="${pivot[1]}" r="5.5" class="rp4-pivot"/>
  <path class="rp4-cross" d="M${pivot[0] - 9} ${pivot[1]} h18 M${pivot[0]} ${pivot[1] - 9} v18"/>
  <circle cx="${pivot2[0]}" cy="${pivot2[1]}" r="5.5" class="rp4-pivot-mov"/>
  <path class="rp4-cross-mov" d="M${pivot2[0] - 9} ${pivot2[1]} h18 M${pivot2[0]} ${pivot2[1] - 9} v18"/>
  ${ray(pivot, landmark, 116, 'rp4-ray-ref')}
  ${ray(pivot2, landmark2, 116, 'rp4-ray-mov')}
  <path class="rp4-arc" d="M${arcStart[0]} ${arcStart[1]} A${r} ${r} 0 0 0 ${arcEnd[0]} ${arcEnd[1]}" marker-end="url(#rp4-arrow)"/>
  <path class="rp4-shift" d="M${pivot[0]} ${pivot[1]} L${pivot2[0]} ${pivot2[1]}" marker-end="url(#rp4-arrow-t)"/>
  <path class="rp-seal-mark" d="M329 22 h13 v13 h-13 z M332 25 h7 v7 h-7 z" fill-rule="evenodd"/>`);
}

const plates = {
  vpr: vprPlate,
  'medical-image-analysis': medicalPlate,
  'generative-recommendation': recommendationPlate,
  'point-cloud-registration': registrationPlate
};

export function researchPlate(id) {
  const build = plates[id];
  return build ? build() : '';
}
