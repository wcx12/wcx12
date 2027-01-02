import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { chromium, expect } from '@playwright/test';

const base = new URL(process.argv[2] || 'https://wcx12.github.io/wcx12/');
const phase = process.argv[3] || 'online';
assert.match(phase, /^[a-z0-9-]+$/);
const output = path.resolve('output/site-quality-20260926', phase);
await fs.mkdir(output, { recursive: true });
const artifact = path.resolve('output/pages');
const hash = value => createHash('sha256').update(value).digest('hex');
const normalized = value => value.replace(/\r\n?/g, '\n');
const report = { at: new Date().toISOString(), base: base.href,
  sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  files: [], pages: [], errors: [] };
const locales = ['', 'zh/'];
const routes = [
  ...locales.flatMap(prefix => ['', 'research/', 'research/generative-recommendation/',
    'research/point-cloud-registration/', 'research/vpr/', 'research/medical-image-analysis/',
    'projects/', 'projects/major-intel/', 'publications/',
    'teaching/', 'publications/tf-vpr/', 'publications/synergistic-learning-active-learning/',
    'resume/'].map(route => prefix + route)),
  'blog/', 'blog/archive/',
  ...(await fs.readdir(path.join(artifact, 'blog'), { recursive: true }))
    .map(file => file.split(path.sep).join('/'))
    .filter(file => /^(posts|tags)\/[^/]+\/index\.html$/.test(file))
    .map(file => 'blog/' + file.slice(0, -'index.html'.length))
];
const moved = new Map(locales.flatMap(prefix => [
  [prefix + 'research/agent/', prefix + 'projects/'],
  [prefix + 'research/ai4edu/', prefix + 'teaching/'],
  [prefix + 'research/generative-retrieval/', prefix + 'research/generative-recommendation/']
]));
const allRoutes = [...routes, ...moved.keys()];
const browser = await chromium.launch();
report.engine = browser.version();
try {
  const home = await fs.readFile(path.join(artifact, 'index.html'), 'utf8');
  report.expectedFingerprint = home.match(/[?&]v=([a-f0-9]+)/)?.[1];
  assert.ok(report.expectedFingerprint);
  const resources = ['favicon.svg', 'site-tokens.css', 'content.css', 'site-nav.css', 'site-motion.js', 'site-motion.css',
    'theme-init.js', 'site-data.js', 'research-config.json', 'assets/editorial.css', 'assets/alignment.js', 'assets/bunny.bin',
    'assets/bunny-still.webp', 'assets/landing.js', 'assets/job-example.css', 'assets/semantic-comparison.css', 'assets/portfolio-sections.css',
    ...(await fs.readdir(path.join(artifact, 'publications/citations'))).filter(file => /\.(bib|ris)$/.test(file)).map(file => 'publications/citations/' + file),
    ...(await fs.readdir(path.join(artifact, 'assets'))).filter(file => /^og-[\w-]+\.png$/.test(file)).map(file => 'assets/' + file),
    'assets/fonts/newsreader-latin.woff2', 'assets/fonts/space-grotesk-latin.woff2',
    'assets/fonts/jetbrains-mono-latin.woff2', 'assets/figures.js',
    'assets/figures.css', 'assets/project-story.js', 'assets/project-story.css',
    'assets/reading.css', 'assets/cv.css', 'blog/assets/blog.js', 'blog/assets/blog.css',
    'blog/assets/cover-drawings.js', 'blog/assets/katex.min.css', 'blog/assets/katex.min.js',
    'blog/assets/auto-render.min.js', 'blog/assets/markdown-it.min.js', 'blog/assets/js-yaml.min.js',
    'blog/drafts/index.html', 'rss.xml', 'sitemap.xml', '404.html'];
  for (const file of [...allRoutes.map(route => `${route}index.html`), ...resources]) {
    const url = new URL(file, base);
    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(30000) });
    const actual = Buffer.from(await response.arrayBuffer());
    const expected = await fs.readFile(path.join(artifact, file));
    const byteMatch = actual.equals(expected);
    const isText = /\.(?:html|xml|svg|css|js|json|bib|ris)$/.test(file);
    const row = { file, status: response.status, actualHash: hash(actual), expectedHash: hash(expected),
      byteMatch, normalizedMatch: byteMatch || (isText && normalized(actual.toString()) === normalized(expected.toString())) };
    report.files.push(row);
    assert.equal(response.status, 200, file);
    assert.ok(row.normalizedMatch, `Hosted content differs: ${file}`);
    if (moved.has(file.replace(/index\.html$/, ''))) {
      assert.match(actual.toString(), /<meta name="robots" content="noindex,follow"/, file);
    }
  }
  for (const route of [...allRoutes, 'missing-release-check/']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const row = { route, consoleErrors: [], pageErrors: [], requests: [] };
    report.pages.push(row);
    page.on('pageerror', error => row.pageErrors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') row.consoleErrors.push(message.text()); });
    page.on('requestfailed', request => row.requests.push({ url: request.url(), failed: request.failure()?.errorText }));
    page.on('response', response => { if (response.status() >= 400) row.requests.push({ url: response.url(), status: response.status() }); });
    const response = await page.goto(new URL(route, base).href, { waitUntil: 'load', timeout: 45000 });
    row.status = response.status();
    assert.equal(row.status, route === 'missing-release-check/' ? 404 : 200);
    if (moved.has(route)) {
      await expect(page).toHaveURL(new URL(moved.get(route), base).href);
      row.redirect = moved.get(route);
    }
    await expect(page.locator('h1')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    // Inline artwork shares one fragment namespace. A repeated gradient or a
    // missing clip path can render the wrong image despite a successful fetch.
    const brokenFragments = await page.evaluate(() => {
      const ids = new Map();
      for (const node of document.querySelectorAll('[id]')) ids.set(node.id, (ids.get(node.id) || 0) + 1);
      const refs = new Set();
      for (const el of document.querySelectorAll('main svg, main svg *')) {
        if (el.id) refs.add(el.id);
        for (const { name, value } of el.attributes) {
          if (/NaN|Infinity|undefined/.test(value)) throw Error(`Invalid SVG ${el.localName} ${name} on ${location.pathname}`);
          if ((name === 'href' || name === 'xlink:href') && value.startsWith('#')) refs.add(value.slice(1));
          for (const [, fragment] of value.matchAll(/url\(['"]?#([^)'"\s]+)['"]?\)/g)) refs.add(fragment);
        }
      }
      return [...refs].filter(id => ids.get(id) !== 1);
    });
    assert.deepEqual(brokenFragments, [], `${route}: missing or duplicate SVG fragments: ${brokenFragments}`);
    const zh = route.startsWith('zh/');
    const localRoute = route.replace(/^zh\//, '');
    if (!localRoute) {
      const recall = page.locator('[data-recall]');
      await expect(recall).toHaveAttribute('data-ready', 'true');
      await expect(page.locator('[data-alignment]')).toHaveCount(0);
      await expect(recall.locator('.plate-svg')).toBeVisible();
      for (const [id, scene, results] of [[1, 'sun', ['61.7%', '61.7%']], [2, 'rain', ['57.1%', '57.6%']],
        [3, 'city', ['57.4%', '57.7%']], [0, 'night', ['38.2%', '40.7%']]]) {
        const setting = recall.locator(`[data-set="${id}"]`);
        await setting.click();
        await expect(setting).toHaveAttribute('aria-pressed', 'true');
        await expect(recall).toHaveAttribute('data-scene', scene);
        await expect(recall.locator('[data-series]:visible .recall-bar strong')).toHaveText(results);
      }
      await expect(page.locator('[data-publication] a[href^="https://github.com/ddfs430/"]')).toHaveCount(2);
      await expect(page.locator('[data-publication="tf-vpr"] h3 a')).toHaveAttribute('href', /publications\/tf-vpr\/\?dataset=SVOX\+Night$/);
      await expect(page.locator('.intro-copy a[href="#practice"]')).toBeVisible();
      await expect(page.locator('#practice a[href$="projects/#evaluation"]')).toBeVisible();
      await expect(page.locator('[data-job-example]')).toHaveCount(0);
      for (const destination of ['projects/major-intel/', 'research/generative-recommendation/',
        'research/point-cloud-registration/', 'teaching/', 'resume/']) {
        const link = page.locator(`main a[href$="${destination}"]`).first();
        await expect(link).toBeVisible();
        assert.equal(await link.evaluate(a => a.href), new URL(route + destination, base).href);
      }
    }
    if (localRoute === 'projects/') {
      const example = page.locator('#practice [data-job-example]');
      for (const [id, en, cn] of [['city', 'Keep both', '分别保留'], ['missing', 'Check the source', '暂不判断'],
        ['url', 'Merge the two', '合并为一条']]) {
        await example.locator(`[data-job-case="${id}"]`).check();
        await expect(example.locator('[data-job-decision]:visible')).toHaveText(zh ? cn : en);
      }
      await expect(page.locator('main [data-evidence-key]')).toHaveAttribute('data-evidence-key', 'repo:major-intel');
    }
    if (localRoute === 'research/') {
      await expect(page.locator('.research-topic-link')).toHaveCount(4);
      await expect(page.locator('.research-topic-link [data-research-plate] svg:visible')).toHaveCount(4);
      await expect(page.locator('.research-topic-link[href$="generative-recommendation/"]')).toBeVisible();
    }
    if (localRoute === 'research/generative-recommendation/') {
      await expect(page.locator('#capacity')).toContainText('0.2905');
      const comparison = page.locator('[data-semantic-comparison]');
      for (const [id, gap] of [['toys', '0.0511'], ['musical', '0.0103'], ['sports', '0.0246']]) {
        await comparison.locator(`[data-semantic-category="${id}"]`).check();
        await expect(comparison.locator('[data-semantic-gap]:visible')).toHaveText(gap);
      }
    }
    if (localRoute === 'research/point-cloud-registration/') {
      const alignment = page.locator('[data-alignment]');
      await expect(alignment).toHaveAttribute('data-ready', 'true');
      await expect(alignment.locator('input[type="range"]')).toBeVisible();
      const initial = await alignment.locator('output').innerText();
      await alignment.locator('button').click();
      await expect(alignment.locator('output')).toHaveText('100%');
      await alignment.locator('button').click();
      await expect(alignment.locator('output')).toHaveText(initial);
    }
    if (route.endsWith('projects/major-intel/')) {
      const story = page.locator('[data-major-story]');
      await story.locator('[data-story-next]').click();
      await expect(story.locator('[data-story-panel="2"]')).toBeVisible();
    }
    if (/^research\/(?:vpr|medical-image-analysis|point-cloud-registration)\/$/.test(localRoute)) {
      const topic = route.split('/').at(-2);
      await expect(page.locator(`[data-research-figure="${topic}"][data-enhanced="true"]`)).toBeVisible();
    }
    if (localRoute.startsWith('publications/') && localRoute !== 'publications/') {
      await expect(page.locator('.role-note')).toContainText('ddfs430');
    }
    if (localRoute === 'teaching/') {
      await expect(page.locator('main .lesson-link[hreflang="zh-CN"]')).toHaveCount(5);
      await expect(page.locator('main .lesson [role="img"][aria-label] svg:visible')).toHaveCount(5);
      await expect(page.locator('.lesson a[type="application/pdf"]')).toHaveCount(4);
    }
    if (localRoute === 'publications/tf-vpr/') await expect(page.locator('#matched tr[data-matched]')).toHaveCount(4);
    if (localRoute === 'publications/synergistic-learning-active-learning/') await expect(page.locator('#budget')).toContainText('82.47%');
    if (localRoute === 'blog/') {
      await expect(page.locator('.writing-link').first()).toBeVisible();
      const feed = page.locator('main a[type="application/rss+xml"]');
      await expect(feed).toBeVisible();
      assert.equal(await feed.evaluate(a => a.href), new URL('rss.xml', base).href);
    }
    if (localRoute === 'resume/') {
      await expect(page.locator('main a[href*="github.io/university-island/"]')).toBeVisible();
    }
    if (route.startsWith('blog/posts/tiger-')) {
      await expect(page.locator('.katex').first()).toBeVisible();
      await expect(page.locator('.katex-error')).toHaveCount(0);
    }
    if (route === 'missing-release-check/') {
      await page.locator('a[href="/wcx12/"]').first().click();
      await expect(page.locator('.editorial-home [data-recall]')).toHaveAttribute('data-ready', 'true');
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    row.overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    assert.equal(row.overflow, false, route);
    await page.screenshot({ path: path.join(output, `${route.replaceAll('/', '-') || 'home'}-390.png`) });
    if (!route) {
      await page.locator('.site-menu-toggle').click();
      await page.locator('#blogThemeSelect').selectOption('mono');
      await page.locator('[data-site-section="research"]').click();
      await expect(page).toHaveURL(new URL('research/', base).href);
      await expect(page.locator('h1')).toHaveText('Research');
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'mono');
      await page.locator('.site-menu-toggle').click();
      await page.locator('#blogLangLink').click();
      await expect(page).toHaveURL(/\/zh\/research\/$/);
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
      row.mobilePathPassed = true;
    }
    assert.deepEqual(row.pageErrors, [], route);
    const internalFailures = row.requests.filter(request => new URL(request.url).origin === base.origin
      && !new URL(request.url).pathname.endsWith('/missing-release-check/'));
    assert.deepEqual(internalFailures, [], route);
    row.unexpectedConsoleErrors = row.consoleErrors.filter(message =>
      !(route === 'missing-release-check/' && message.includes('404')));
    assert.deepEqual(row.unexpectedConsoleErrors, [], route);
    await context.close();
  }
} catch (error) {
  report.errors.push(error.stack);
  process.exitCode = 1;
} finally {
  await browser.close();
  report.finished = new Date().toISOString();
  await fs.writeFile(path.join(output, 'release-verification.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}
