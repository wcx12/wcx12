// Two rigid poses of the same Stanford Bunny sample. No solver or accuracy claim.
const figure = document.querySelector('[data-alignment]');
const canvas = figure.querySelector('canvas');
const ctx = canvas.getContext('2d');
const control = figure.querySelector('input');
const output = figure.querySelector('output');
const button = figure.querySelector('button');
const zh = document.documentElement.lang.startsWith('zh');
const url = new URL('./bunny.bin', import.meta.url);
url.search = new URL(import.meta.url).search;

function mount(points) {
  const { width, height } = canvas;
  const layer = document.createElement('canvas');
  layer.width = width;
  layer.height = height;
  const brush = layer.getContext('2d');
  const render = () => {
    const t = Number(control.value) / 100;
    const delta = 1 - t;
    const mono = document.documentElement.dataset.theme === 'mono';
    const palettes = mono ? [[22, 22, 22], [94,94,94]] : [[0, 105, 104], [199, 77, 26]];
    const adjusted = t === 1;
    ctx.clearRect(0, 0, width, height);
    // Depth and normals come from the scan. Offset and rotation are illustrative.
    for (const side of [1, 0]) {
      const angle = .29 - side * .74 * delta;
      const c = Math.cos(angle), s = Math.sin(angle);
      const theta = side * -.21 * delta;
      const co = Math.cos(theta), si = Math.sin(theta);
      const cx = width * .493 + (side - .5) * 487 * delta;
      const cy = height * .505 + (side - .5) * 37 * delta;
      const [r,g,b] = palettes[side];
      brush.clearRect(0, 0, width, height);
      brush.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
      for (let i=0; i<points.length; i+=6) {
        const nx = (points[i+3]-128) / 127, ny = (points[i+4]-128) / 127, nz = (points[i+5]-128) / 127;
        const facing = c * nz - s * nx;
        if (facing < -.04) continue;
        const x = (points[i]-128) * c + (points[i+2]-128) * s;
        const y = points[i+1]-128;
        const px = cx + 2.2 * (x * co - y * si);
        const py = cy - 2.2 * (x * si + y * co);
        const shade = Math.min(1, Math.max(0, .45 + .24 * facing - .32 * ny + .28 * nx));
        brush.globalAlpha = .27 + .72 * shade;
        const radius = 1.28 + 1.48 * shade;
        brush.beginPath();
        brush.arc(px, py, radius, 0, 2 * Math.PI);
        brush.fill();
      }
      ctx.globalAlpha = adjusted && side ? 0 : 1;
      ctx.drawImage(layer, 0, 0);
    }
    ctx.globalAlpha = 1;
    output.value = control.value + '%';
    button.textContent = adjusted ? (zh ? '重置' : 'Reset') : (zh ? '对齐' : 'Align');
  };
  control.addEventListener('input', render);
  button.addEventListener('click', () => {
    control.value = control.value === '100' ? '20' : '100';
    render();
    control.dispatchEvent(new Event('change'));
  });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  render();
  figure.querySelector('.alignment-control').hidden = false;
  figure.dataset.ready = 'true';
}
fetch(url).then(response => {
  if (!response.ok) throw new Error('Scan unavailable');
  return response.arrayBuffer();
}).then(buffer => {
  if (!ctx || buffer.byteLength !== 107844) throw new Error('Unexpected scan size');
  mount(new Uint8Array(buffer));
}).catch(() => { figure.dataset.ready = 'false'; });
