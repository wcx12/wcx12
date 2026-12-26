import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import test from 'node:test';
import { initialAngle, registration, reference, recallComparison } from '../assets/figures.js';
import { staticPublications } from '../site-data.js';
import { renderResearchFigure } from './research-figures.mjs';
import { renderProjectStory } from './project-story.mjs';

const read = relative => fs.readFile(new URL('../' + relative, import.meta.url), 'utf8');
const topics = ['vpr', 'medical-image-analysis', 'point-cloud-registration'];
const vpr = staticPublications.find(paper => paper.slug === 'tf-vpr');
const medical = staticPublications.find(paper => paper.slug === 'synergistic-learning-active-learning');

test('registration has missing observations and computes distance from actual point pairs', () => {
  assert.equal(reference.length, 36);
  const initial = registration(initialAngle);
  assert.equal(initial.pairs.length, 28);
  assert.ok(initial.rmse > 0);
  assert.equal(registration(0).rmse, 0);
  const cloud = renderResearchFigure('point-cloud-registration', 'en');
  const range = cloud.match(/<input\b[^>]*type="range"[^>]*>/)[0];
  const attr = key => Number(range.match(new RegExp(key + '="([^"]+)"'))[1]);
  assert.equal(attr('value'), initialAngle);
  assert.ok(attr('min') < 0 && attr('max') > 0 && attr('step') > 0);
  assert.ok(cloud.includes(initial.rmse.toFixed(2)));
  assert.equal((cloud.match(/\bdata-residual\b/g) ?? []).length, initial.pairs.length);
  for (let angle = attr('min'); angle <= attr('max'); angle += attr('step')) {
    const { pairs, rmse } = registration(angle);
    assert.deepEqual(pairs.map(({ x, y }) => [x, y]), initial.pairs.map(({ x, y }) => [x, y]));
    assert.ok(pairs.every(({ x, y }) => reference.some(([a,b]) => a === x && b === y)));
    let squared = 0;
    for (const { x, y, u, v } of pairs) {
      assert.ok(Math.abs(Math.hypot(x, y) - Math.hypot(u, v)) < 1e-9, 'rotation changed the radius');
      squared += Math.hypot(u - x, v - y) ** 2;
    }
    assert.ok(Math.abs(Math.sqrt(squared / pairs.length) - rmse) < 1e-9);
    assert.ok(Math.abs(rmse - registration(-angle).rmse) < 1e-9);
  }
});

test('the VPR selector compares methods from the same dataset in percentage points', () => {
  const chart = renderResearchFigure('vpr', 'en');
  const values = [...chart.matchAll(/<option data-recall="([^"]+)">([^<]+)<\/option>/g)]
    .map(([, scores, name]) => [name, scores.split(',').map(Number)]);
  assert.equal(values.length, 10);
  assert.equal(new Set(values.map(([name]) => name)).size, values.length);
  assert.deepEqual(values[0], ['MSLS-val', [41.1, 56.1, 57.1]]);
  assert.deepEqual([...chart.matchAll(/data-vpr-score>([\d.]+)%/g)].map(m => Number(m[1])), values[0][1]);
  assert.deepEqual([...chart.matchAll(/<rect width="([\d.]+)"[^>]*data-vpr-fill/g)].map(m => Number(m[1])), values[0][1]);
  for (const [name, scores] of values) {
    assert.equal(scores.length, 3);
    assert.ok(scores.every(score => score >= 0 && score <= 100));
    for (const zh of [true, false]) {
      const delta = recallComparison(name, scores, zh);
      assert.ok(delta.includes(name));
      assert.ok(delta.includes((scores[2] - scores[0]).toFixed(1)));
      assert.ok(delta.includes((scores[2] - scores[1]).toFixed(1)));
      assert.ok(delta.includes(zh ? '百分点' : 'percentage points'));
    }
  }
});

test('interactive controls enhance complete static diagrams without autoplay or external requests', async () => {
  const css = await read('assets/figures.css');
  assert.match(css, /:not\(\[data-enhanced\]\)\s+\.rf-enhance[^{]*\{\s*display:\s*none/);
  for (const file of ['assets/figures.js', 'assets/project-story.js']) {
    assert.doesNotMatch(await read(file), /\b(?:requestAnimationFrame|setInterval|fetch|XMLHttpRequest)\s*\(/);
  }
  for (const unknown of ['agent', 'ai4edu', 'generative-retrieval', 'unknown', '__proto__']) {
    assert.equal(renderResearchFigure(unknown, 'en'), '');
  }
  assert.doesNotMatch(renderResearchFigure('vpr', 'en', { id: 'x" onclick="x' }), /onclick/);
});

for (const lang of ['en', 'zh']) {
  const prefix = lang === 'zh' ? 'zh/' : '';
  test(lang + ': methods have separate static diagrams, accessible updates and explicit sources', () => {
    const diagrams = topics.map(id => renderResearchFigure(id, lang, { id: 'figure' }));
    for (const [index, figure] of diagrams.entries()) {
      assert.ok(figure.includes('data-research-figure="' + topics[index] + '"'));
      assert.match(figure, /<figure\b[^>]*id="figure"/);
      assert.match(figure, /<figcaption>[^<]+<\/figcaption>/);
      assert.match(figure, /aria-live="polite"/);
      assert.ok(figure.includes(lang === 'zh' ? 'lang="zh-CN"' : 'lang="en"'));
      assert.doesNotMatch(figure, /data-enhanced|<canvas|<iframe|<script/);
    }
    const [recall, training, cloud] = diagrams;
    assert.ok(recall.includes(vpr.link));
    assert.match(recall, /MSLS-val[\s\S]*41\.1%[\s\S]*57\.1%/);
    assert.match(recall, /16\.0 (?:percentage points|个百分点)/);
    assert.ok(training.includes(medical.link));
    assert.match(training, /NCT-CRC-HE[^<]*ISIC2020/);
    assert.match(training, /data-training="supervised"[^>]*aria-pressed="false"/);
    assert.match(training, /data-training="joint"[^>]*aria-pressed="true"/);
    assert.match(training, lang === 'zh' ? /示意/ : /conceptual/i);
    assert.match(cloud, lang === 'zh' ? /合成/ : /synthetic/i);
    assert.match(cloud, /<input[^>]+type="range"[^>]+aria-label="[^"]+"/);
    assert.match(cloud, /data-align\b/);
    assert.match(cloud, /data-reset\b/);
  });

  test(lang + ': topic diagrams are attached to the relevant document, with no detour through a home lab', async () => {
    for (const topic of topics) {
      const html = await read(prefix + 'research/' + topic + '/index.html');
      assert.match(html, /<figure\b[^>]*id="figure"/);
      assert.ok(html.includes('data-research-figure="' + topic + '"'));
      assert.match(html, /assets\/figures\.js\?v=[a-f0-9]{12}/);
      assert.match(html, /assets\/figures\.css\?v=[a-f0-9]{12}/);
      assert.doesNotMatch(html, /#research\/|topic-workbench|research-demo-link/);
    }
    for (const [paper, topic] of [[vpr, 'vpr'], [medical, 'medical-image-analysis']]) {
      const html = await read(prefix + 'publications/' + paper.slug + '/index.html');
      assert.ok(html.includes('data-research-figure="' + topic + '"'), paper.slug);
      assert.ok(html.includes(paper.link));
    }
  });

  test(lang + ': major-intel exposes both offline cases and three ordered steps even without JavaScript', async () => {
    const story = renderProjectStory(lang);
    assert.match(story, /data-major-story/);
    assert.deepEqual([...story.matchAll(/data-story-step="(\d+)"/g)].map(m => m[1]), ['1', '2', '3']);
    const panels = [...story.matchAll(/<div\b[^>]*data-story-panel="(\d+)"[^>]*>/g)];
    assert.deepEqual(panels.map(m => m[1]), ['1', '2', '3']);
    for (const [tag, id] of panels) {
      assert.doesNotMatch(tag, /\bhidden\b/);
      assert.ok(story.includes('aria-controls="' + tag.match(/\bid="([^"]+)"/)[1] + '"'), id);
    }
    assert.match(story, /data-story-context/);
    assert.match(story, /data-story-next/);
    assert.match(story, /needs_clarification/);
    assert.match(story, /<noscript>[\s\S]*planned[\s\S]*rank_to_major_match[\s\S]*<\/noscript>/);
    for (const query of ['580 想学计算机', '广东物理 580 想学计算机']) {
      assert.ok(story.includes('"' + query + '" --no-execute'));
    }
    assert.doesNotMatch(story, /type="range"|scanner-play|<canvas/);
    assert.ok((await read(prefix + 'projects/major-intel/index.html')).includes(story.trim()));
  });
}
