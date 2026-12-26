// Rebuild with node scripts/sample-bunny.mjs path/to/bunny/reconstruction/bun_zipper.ply
// Source: Stanford Computer Graphics Laboratory, Stanford 3D Scanning Repository.
// https://graphics.stanford.edu/data/3Dscanrep/ (free redistribution, noncommercial use).
import fs from 'node:fs';

const lines = fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/);
const first = lines.indexOf('end_header') + 1;
const count = Number(lines.find(s => s.startsWith('element vertex ')).split(' ')[2]);
if (!first || count !== 35947) throw Error('Expected Stanford bun_zipper.ply');
const vertices = lines.slice(first, first + count).map(s => s.split(' ').slice(0, 3).map(Number));
const normals = vertices.map(() => [0, 0, 0]);
for (const row of lines.slice(first + count)) {
  if (!row.startsWith('3 ')) continue;
  const indices = row.trim().split(' ').slice(1).map(Number);
  const [a, b, c] = indices.map(i => vertices[i]);
  const u = b.map((x, i) => x - a[i]), v = c.map((x, i) => x - a[i]);
  for (const idx of indices) {
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3, k = (i + 2) % 3;
      normals[idx][i] += u[j] * v[k] - u[k] * v[j];
    }
  }
}
const coords = [0,1,2].map(i => vertices.map(v => v[i]));
const centers = coords.map(p => (Math.max(...p) + Math.min(...p)) / 2);
// Six bytes per sample, coordinates in 0.65 mm units, then the unit normal.
const data = [];
for (let i = 0; i < vertices.length; i += 2) {
  const norm = Math.hypot(...normals[i]) || 1;
  data.push(...vertices[i].map((x,k) => Math.round((x - centers[k]) / .00065 + 128)),
    ...normals[i].map(x => Math.round(127 * x / norm + 128)));
}
fs.writeFileSync(new URL('../assets/bunny.bin', import.meta.url), Buffer.from(data));
