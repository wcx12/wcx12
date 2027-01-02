import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('both point cloud examples preserve their independent settings in a shared link', async ({ page }) => {
  await page.goto('research/point-cloud-registration/?alignment=120&angle=bad#figure');
  const alignment = page.locator('#alignment-range');
  const registration = page.locator('[data-research-figure="point-cloud-registration"]');
  const angle = registration.locator('input[type="range"]');
  await expect(alignment).toHaveValue('20');
  await expect(angle).toHaveValue('18');
  await expect(page.locator('#blogLangLink')).not.toHaveAttribute('href', /angle=|alignment=/);
  await page.locator('[data-alignment] button').click();
  await angle.press('Home');
  await angle.press('ArrowRight');
  await page.locator('#blogLangLink').click();
  const target = new URL(page.url());
  expect(target.pathname).toBe('/wcx12/zh/research/point-cloud-registration/');
  expect(target.hash).toBe('#figure');
  expect(Object.fromEntries(target.searchParams)).toEqual({ alignment: '100', angle: '-27' });
  await expect(page.locator('[data-alignment] output')).toHaveText('100%');
  await expect(registration.locator('[data-angle]')).toHaveText('-27°');
  await registration.locator('[data-align]').click();
  await alignment.press('Home');
  await page.reload();
  await expect(page.locator('[data-alignment] output')).toHaveText('0%');
  await expect(registration.locator('[data-rmse]')).toHaveText('0.00');
  await registration.locator('[data-reset]').click();
  expect(new URL(page.url()).searchParams.get('angle')).toBe('18');
});

for (const prefix of ['', 'zh/']) {
  const language = prefix ? 'zh' : 'en';

  test(`shared recall comparisons survive paper navigation, Back and a language switch (${language})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto((prefix || './') + '?unrelated=local');
    const historyLength = () => page.evaluate(() => history.length);
    const initialLength = await historyLength();
    const dataset = page.locator('[data-set="3"]');
    await page.locator('[data-set="1"]').press('Space');
    await dataset.press('Enter');
    expect(await historyLength()).toBe(initialLength);
    const compare = page.locator('.recall-detail');
    await compare.scrollIntoViewIfNeeded();
    const position = await page.evaluate(() => scrollY);
    await compare.click();
    await expect(page).toHaveURL(/publications\/tf-vpr\/\?dataset=MSLS-val#matched$/);
    await expect(page.locator('#matched-title')).toBeInViewport();
    await expect(page.locator('tr[aria-current="true"] td')).toHaveText(['57.4%', '57.7%', '+0.3']);
    await expect(page.locator('[data-vpr-select]')).toHaveValue('MSLS-val');
    await page.goBack();
    await expect(dataset).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-recall]')).toHaveAttribute('data-scene', 'city');
    await expect(page.locator('[data-series]:visible strong')).toHaveText(['57.4%', '57.7%']);
    await expect.poll(async () => Math.abs(await page.evaluate(() => scrollY) - position)).toBeLessThan(4);
    await page.locator('.site-menu-toggle').click();
    await page.locator('#blogLangLink').click();
    const translated = new URL(page.url());
    expect(translated.pathname).toBe(prefix ? '/wcx12/' : '/wcx12/zh/');
    expect(translated.search).toBe('?dataset=MSLS-val');
    await expect(dataset).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(dataset).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-recall]')).toHaveAttribute('data-scene', 'city');
    await page.goto((prefix || './') + '?dataset=unknown');
    await expect(page.locator('[data-set="0"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-recall]')).toHaveAttribute('data-scene', 'night');
    await expect(page.locator('#blogLangLink')).not.toHaveAttribute('href', /unknown/);
  });

  test(`home leads to the cited work and compares matched descriptors by keyboard (${language})`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(prefix || './');
    await expect(page.locator('body.editorial-home')).toBeVisible();
    await expect(page.locator('main h1')).toHaveCount(1);
    // The wide comparison shares a grid with the bio. A transparent figure
    // over that column still looks right but intercepts every pointer click.
    const contacts = page.locator('.intro-links a');
    await expect(contacts).toHaveCount(4);
    for (const link of await page.locator('.intro-copy a').all()) {
      await link.click({ trial: true, timeout: 5000 });
    }
    const notes = 'blog/posts/tiger-semantic-id-codebook-capacity' + (prefix ? '/' : '-en/');
    for (const path of ['projects/major-intel/', 'publications/tf-vpr/', 'research/point-cloud-registration/', 'research/generative-recommendation/', 'teaching/', notes]) {
      const link = page.locator(`main a[href$="${path}"]`).first();
      await expect(link).toBeVisible();
      expect(await link.evaluate(node => new URL(node.href).pathname)).toBe('/wcx12/' + (path.startsWith('blog/') ? '' : prefix) + path);
    }
    const papers = page.locator('.paper-row[data-publication]');
    await expect(papers).toHaveCount(2);
    for (const paper of await papers.all()) {
      await expect(paper).toContainText(prefix ? '第一作者' : 'First author');
      await expect(paper.locator('a[href^="https://github.com/ddfs430/"]')).toContainText('ddfs430');
    }
    const figure = page.locator('[data-recall]');
    await expect(figure).toContainText('17 × 768');
    await expect(figure.locator('a[href*="10.1016/j.neucom.2026.133399"]')).toBeVisible();
    await expect(figure.locator('[data-set="0"]')).toHaveAttribute('aria-pressed', 'true');
    for (const [id, scene, before, after, summary] of [
      [1, 'sun', '61.7%', '61.7%', '61.7%'], [2, 'rain', '57.1%', '57.6%', '0.5'],
      [3, 'city', '57.4%', '57.7%', '0.3'], [0, 'night', '38.2%', '40.7%', '2.5']
    ]) {
      const button = figure.locator(`[data-set="${id}"]`);
      await button.press(id % 2 ? 'Space' : 'Enter');
      await expect(button).toBeFocused();
      await expect(figure).toHaveAttribute('data-scene', scene);
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(figure.locator('[data-set][aria-pressed="true"]')).toHaveCount(1);
      const series = figure.locator('[data-series]:visible');
      await expect(series).toHaveAttribute('data-series', String(id));
      await expect(series.locator('.recall-bar strong')).toHaveText([before, after]);
      expect(await series.locator('.recall-track i').evaluateAll(bars => bars.map(bar => bar.style.width))).toEqual([before, after]);
      await expect(series.locator('[data-delta]')).toContainText(summary);
    }
    expect(errors).toEqual([]);
  });

  test(`scene controls stay in reach and do not jump as the comparison changes (${language})`, async ({ page }) => {
    for (const [width, height] of [[1366, 768], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await page.goto(prefix || './');
      await page.evaluate(() => document.fonts.ready);
      const figure = page.locator('[data-recall]');
      const controls = figure.locator('[data-set]');
      const picture = figure.locator('.plate-svg');
      await expect(picture).toBeInViewport({ ratio: 0.99 });
      await expect(controls).toHaveCount(4);
      for (const button of await controls.all()) await expect(button).toBeInViewport({ ratio: 0.99 });
      const position = () => controls.evaluateAll(items =>
        items.map(item => item.getBoundingClientRect().top + window.scrollY));
      const initial = await position();
      const scenes = new Set();
      for (const button of await controls.all()) {
        await button.click();
        await expect(button).toHaveAttribute('aria-pressed', 'true');
        const top = await position();
        top.forEach((y, i) => expect(Math.abs(y - initial[i])).toBeLessThan(2));
        if (width === 390) {
          const visual = await picture.screenshot({ animations: 'disabled' });
          scenes.add(visual.toString('base64'));
        }
      }
      // Compare pictures alone. Changing a caption or a bar must not satisfy this check.
      if (width === 390) expect(scenes.size).toBe(4);
    }
  });

  test(`the registration topic lets readers align the same scan by keyboard (${language})`, async ({ page }, info) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(prefix + 'research/point-cloud-registration/');
    const figure = page.locator('[data-alignment]');
    const slider = figure.getByRole('slider');
    await expect(slider).toHaveAccessibleName(/.+/);
    const output = figure.locator('output').first();
    await expect(output).toContainText(/\d/);
    await slider.press('Home');
    await expect(slider).toBeFocused();
    const low = await output.textContent();
    const canvas = figure.locator('canvas');
    const pixels = async () => canvas.evaluate(node => {
      const data = node.getContext('2d').getImageData(0, 0, node.width, node.height).data;
      return new Uint32Array(data.buffer).reduce((count, rgba) => count + Number(rgba !== 0), 0);
    });
    const scattered = await pixels();
    expect(scattered).toBeGreaterThan(1000);
    await figure.screenshot({ path: info.outputPath(language + '-first.png') });
    await slider.press('End');
    await expect(slider).toBeFocused();
    await expect(output).not.toHaveText(low);
    await expect(output).toHaveText('100%');
    const aligned = await pixels();
    expect(aligned).toBeGreaterThan(1000);
    expect(aligned).toBeLessThan(scattered);
    await figure.screenshot({ path: info.outputPath(language + '-last.png') });
    const high = await output.textContent();
    await slider.press('ArrowLeft');
    await expect(output).not.toHaveText(high);
    const intermediate = await slider.inputValue();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(slider).toHaveValue(intermediate);
    await expect(slider).toBeFocused();
    await figure.getByRole('button').first().press('Enter');
    await expect(slider).toHaveValue('100');
    await figure.getByRole('button').first().press('Enter');
    await expect(slider).toHaveValue('20');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
    expect(errors).toEqual([]);
  });

  test(`fictional listings distinguish a new address, another opening and missing evidence (${language})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto(prefix || './');
    await expect(page.locator('#practice [data-job-example]')).toHaveCount(0);
    await page.locator('.intro-copy a[href="#practice"]').click();
    await expect(page.locator('#practice h2')).toBeInViewport();
    await page.locator('a[href$="projects/#practice"]').click();
    await expect(page.locator('#records-title')).toBeInViewport();
    const example = page.locator('[data-job-example]');
    const option = name => example.locator(`[data-job-case="${name}"]`);
    const outcome = async (name, decision) => {
      await expect(option(name)).toBeChecked();
      const visible = example.locator('[data-job-panel]:visible');
      await expect(visible).toHaveAttribute('data-job-panel', name);
      await expect(visible.locator('[data-job-decision]')).toHaveText(decision);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    };
    await outcome('url', prefix ? '合并为一条' : 'Merge the two');
    await option('url').press('ArrowRight');
    await outcome('city', prefix ? '分别保留' : 'Keep both');
    await expect(example.locator('[data-job-panel]:visible')).toContainText('Q-26');
    await option('missing').check();
    await outcome('missing', prefix ? '暂不判断' : 'Check the source');
    await page.reload();
    await outcome('missing', prefix ? '暂不判断' : 'Check the source');
  });

  test(`home and project figure reflow across themes without cropped controls (${language})`, async ({ page }, info) => {
    await page.goto(prefix || './');
    const figure = page.locator('[data-recall]');
    const jobs = page.locator('#practice');
    for (const theme of ['neon', 'warm', 'mono']) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.locator('#blogThemeSelect').selectOption(theme);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      for (const width of [1440, 1024, 768, 390, 360, 320, 1920]) {
        await page.setViewportSize({ width, height: 844 });
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        expect(await figure.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
        await expect(figure.locator('[data-set]:visible')).toHaveCount(4);
        expect(await jobs.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
        await expect(jobs.locator('a[href$="projects/#evaluation"]')).toBeVisible();
        if ([1440, 390].includes(width)) {
          await page.screenshot({ path: info.outputPath(`home-${language}-${theme}-${width}.png`), fullPage: true });
        }
      }
      await page.goto(prefix + 'projects/');
      const example = page.locator('[data-job-example]');
      await expect(example.getByRole('radio')).toHaveCount(3);
      for (const width of [1440, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 844 });
        expect(await example.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      }
      await page.goto(prefix || './');
    }
    for (const [width, scale] of [[390, 150], [320, 200], [820, 200], [981, 150]]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(value => { document.documentElement.style.fontSize = value + '%'; }, scale);
      await expect(page.locator('main h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${width}px, ${scale}% text`).toBe(true);
      expect(await figure.evaluate(node => node.scrollWidth <= node.clientWidth + 1),
        `comparison at ${width}px, ${scale}% text`).toBe(true);
    }
  });

  test(`homepage figure is accessible under reduced motion in ${language}`, async ({ page }) => {
    await page.goto(prefix || './');
    for (const [url, selector] of [['', '[data-recall]'], ['projects/', '[data-job-example]'], ['publications/tf-vpr/', '#matched'], ['research/generative-recommendation/', '#capacity']]) {
      if (url) await page.goto(prefix + url);
      await expect(page.locator(selector)).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).include(selector)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(violations).toEqual([]);
    }
    await page.goto(prefix + 'research/point-cloud-registration/');
    await expect(page.locator('[data-alignment] input')).toBeVisible();
    const alignment = await new AxeBuilder({ page }).include('[data-alignment]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(alignment.violations).toEqual([]);
  });
}

test('Tab follows the visible home columns and the stacked layout after rotation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 667 });
  // Some WebKit installations tab through controls only. Detect the platform
  // setting outside the site so a broken link on the home page cannot hide it.
  await page.setContent('<button>start</button><a href="#next">next</a><button>end</button>');
  await page.locator('button').first().focus();
  await page.keyboard.press('Tab');
  const tabsToLinks = await page.locator('a').evaluate(node => node === document.activeElement);
  await page.goto('zh/?dataset=SVOX+Rain');
  const intro = page.locator('.intro');
  const lead = intro.locator('.intro-lead a');
  const practice = intro.locator('a[href="#practice"]');
  const rain = intro.locator('[data-set="2"]');
  await expect(rain).toHaveAttribute('aria-pressed', 'true');
  const figureFirst = () => practice.evaluate(link =>
    Boolean(document.querySelector('[data-recall]').compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING));
  await expect.poll(figureFirst).toBe(true);
  await lead.focus();
  const order = ['[data-set="0"]', '[data-set="1"]', '[data-set="2"]', '[data-set="3"]'];
  if (tabsToLinks) order.push('.recall-detail', '.recall figcaption a', 'a[href="#practice"]', '.intro-links a:first-child');
  for (const selector of order) {
    await page.keyboard.press('Tab');
    await expect(intro.locator(selector)).toBeFocused();
  }
  await page.keyboard.press('Shift+Tab');
  await expect(tabsToLinks ? practice : rain).toBeFocused();
  if (!tabsToLinks) await practice.focus();
  await expect(practice).toBeFocused();
  await page.setViewportSize({ width: 1220, height: 790 });
  await expect.poll(figureFirst).toBe(false);
  await expect(practice).toBeFocused();
  if (tabsToLinks) {
    await lead.focus();
    await page.keyboard.press('Tab');
    await expect(practice).toBeFocused();
  }
  await page.setViewportSize({ width: 760, height: 900 });
  await expect.poll(figureFirst).toBe(true);
  await expect(practice).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(intro.locator(tabsToLinks ? '.recall figcaption a' : '[data-set="3"]')).toBeFocused();
  await expect(rain).toHaveAttribute('aria-pressed', 'true');
  await expect(intro.locator('.intro-links')).toHaveCount(1);
});

test('home leaves all four benchmark comparisons readable if the enhancement fails', async ({ page }) => {
  await page.route('**/assets/landing.js*', route => route.abort());
  await page.goto('./');
  const figure = page.locator('[data-recall]');
  await expect(figure.locator('.plate-svg')).toBeVisible();
  await expect(figure).toHaveAttribute('data-scene', 'night');
  await expect(figure.locator('[data-set]:visible')).toHaveCount(0);
  await expect(figure.locator('[data-series]:visible')).toHaveCount(1);
  await figure.locator('details[data-recall-all] summary').press('Enter');
  await expect(figure.locator('[data-series]:visible')).toHaveCount(4);
  await expect(figure.locator('[data-series="3"] [data-delta]')).toContainText('MSLS-val');
  await page.goto('zh/?dataset=SVOX+Sun');
  await expect(figure).toHaveAttribute('data-scene', 'sun');
  await expect(figure.locator('[data-series]:visible strong')).toHaveText(['61.7%', '61.7%']);
  await figure.locator('details[data-recall-all] summary').press('Enter');
  await expect(figure.locator('[data-series]:visible')).toHaveCount(4);
});

test('a choice made before shared navigation loads survives startup and follows every paper link', async ({ page }) => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/site-motion.js*', async route => {
    await gate;
    await route.continue();
  });
  const figure = page.locator('[data-recall]');
  const targets = page.locator('#blogLangLink, a[data-dataset-link]');
  const checkDestinations = async dataset => {
    const params = await targets.evaluateAll(links => links.map(link =>
      Object.fromEntries(new URL(link.href).searchParams)));
    expect(params).toEqual([{ dataset }, { dataset }, { dataset }]);
  };
  try {
    await page.goto('zh/?dataset=SVOX+Rain&unrelated=test', { waitUntil: 'commit' });
    await expect(figure).toHaveAttribute('data-ready', 'true');
    await checkDestinations('SVOX Rain');
    const length = await page.evaluate(() => history.length);
    await figure.locator('[data-set="1"]').press('Enter');
    await expect(figure).toHaveAttribute('data-scene', 'sun');
    expect(new URL(page.url()).searchParams.get('dataset')).toBe('SVOX Sun');
    expect(await page.evaluate(() => history.length)).toBe(length);
    await checkDestinations('SVOX Sun');
  } finally {
    release();
  }
  await page.waitForLoadState('load');
  await expect(figure).toHaveAttribute('data-scene', 'sun');
  await checkDestinations('SVOX Sun');
  await page.locator('.recall-detail').click();
  await expect(page.locator('[data-vpr-select]')).toHaveValue('SVOX Sun');
  await page.goBack();
  await expect(figure.locator('[data-set="1"]')).toHaveAttribute('aria-pressed', 'true');
});

test('print exposes every comparison and keeps the two source listings separate', async ({ page }) => {
  // The wider layout places the two records in named grid areas on screen.
  // When printed they need to occupy different cells even at that breakpoint.
  for (const prefix of ['', 'zh/']) {
    await page.setViewportSize({ width: 1024, height: 1040 });
    await page.goto(prefix || './');
    const recall = page.locator('[data-recall]');
    await recall.locator('[data-set="2"]').click();
    await page.emulateMedia({ media: 'print' });
    await expect(recall.locator('[data-set]:visible')).toHaveCount(0);
    await expect(recall.locator('[data-series]:visible')).toHaveCount(4);
    await page.emulateMedia({ media: 'screen' });
    await expect(recall.locator('[data-series]:visible')).toHaveAttribute('data-series', '2');
    await page.goto(prefix + 'projects/');
    await page.locator('[data-job-case="city"]').check();
    await page.emulateMedia({ media: 'print' });
    const panels = page.locator('[data-job-panel]:visible');
    await expect(panels).toHaveCount(3);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [703, 794, 1024]) {
      await page.setViewportSize({ width, height: 1040 });
      const collisions = await panels.evaluateAll(list => list.flatMap(panel => {
        const [a, b] = Array.from(panel.querySelectorAll('.job-listing'), node => node.getBoundingClientRect());
        const separate = a?.width && b?.width &&
          (Math.min(a.right, b.right) <= Math.max(a.left, b.left) + 1 ||
           Math.min(a.bottom, b.bottom) <= Math.max(a.top, b.top) + 1);
        return separate ? [] : [panel.dataset.jobPanel];
      }));
      expect(collisions, prefix + 'projects/ at ' + width + 'px').toEqual([]);
    }
    await page.emulateMedia({ media: 'screen' });
    await expect(page.locator('[data-job-panel]:visible')).toHaveAttribute('data-job-panel', 'city');
  }
});

test('the two point clouds use the colors of their own legend after a theme change', async ({ page }) => {
  await page.goto('research/point-cloud-registration/?alignment=0');
  const figure = page.locator('[data-alignment]');
  await expect(figure).toHaveAttribute('data-ready', 'true');
  await expect(figure.locator('input')).toHaveValue('0');
  for (const theme of ['neon', 'warm', 'mono']) {
    await page.locator('#blogThemeSelect').selectOption(theme);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const readings = await figure.evaluate(node => {
      const canvas = node.querySelector('canvas');
      // At zero alignment each scan occupies its own side of the canvas.
      // Exclude the middle and translucent edges where rounding blends colors.
      const width = Math.floor(canvas.width * 0.4);
      const context = canvas.getContext('2d');
      return Array.from(node.querySelectorAll('.alignment-key span'), (key, side) => {
        const swatch = getComputedStyle(key, '::before').backgroundColor;
        const rgb = swatch.match(/\d+/g).slice(0, 3).map(Number);
        const { data } = context.getImageData(side ? canvas.width - width : 0, 0, width, canvas.height);
        let total = 0, matching = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 200) continue;
          total++;
          if (rgb.every((color, c) => Math.abs(data[i + c] - color) < 6)) matching++;
        }
        return { swatch, coverage: total ? matching / total : 0 };
      });
    });
    expect(new Set(readings.map(item => item.swatch)).size).toBe(2);
    for (const item of readings) expect(item.coverage, theme + ' ' + item.swatch).toBeGreaterThan(0.85);
  }
});

test('the registration topic retains the static scan if its optional module fails', async ({ page }) => {
  let blocked = false;
  await page.route('**/assets/alignment.js*', route => { blocked = true; return route.abort(); });
  await page.goto('./');
  expect(blocked).toBe(false);
  await expect(page.locator('main a[href$="research/point-cloud-registration/"]').first()).toBeVisible();
  await page.locator('main a[href$="research/point-cloud-registration/"]').first().click();
  await expect(page).toHaveURL(/research\/point-cloud-registration\/$/);
  await page.waitForLoadState();
  expect(blocked).toBe(true);
  await expect(page.locator('[data-alignment] canvas')).toBeVisible();
  await expect(page.locator('[data-alignment] input')).not.toBeVisible();
  const scan = page.locator('[data-alignment]');
  await expect(scan).not.toHaveAccessibleName(/slider/i);
  await expect(scan.locator('canvas')).not.toHaveAccessibleName(/slider/i);
  await expect(scan.locator('figcaption a')).toHaveText('Stanford Computer Graphics Laboratory');
  await page.locator('#blogThemeSelect').selectOption('warm');
  const swatches = await scan.locator('.alignment-key span').evaluateAll(keys =>
    keys.map(key => getComputedStyle(key, '::before').backgroundColor));
  // The fixed two-color WebP cannot track the active site's accent.
  expect(swatches).toEqual(['rgb(0, 105, 104)', 'rgb(199, 77, 26)']);
  await expect(page.locator('[data-research-figure="point-cloud-registration"]')).toBeVisible();
});

test('a delayed scan does not push the selected work below the reading position', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let release;
  const waiting = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/bunny.bin*', async route => {
    await waiting;
    await route.continue();
  });
  const request = page.waitForRequest('**/assets/bunny.bin*');
  await page.goto('research/point-cloud-registration/', { waitUntil: 'domcontentloaded' });
  await request;
  await page.evaluate(() => document.fonts.ready);
  const link = page.locator('#project-FusionTrack h3');
  const position = () => link.evaluate(node => node.getBoundingClientRect().top + scrollY);
  const before = await position();
  const scan = page.locator('[data-alignment]');
  await expect(scan).not.toHaveAccessibleName(/slider/i);
  release();
  await expect(page.locator('[data-alignment] input')).toBeVisible();
  await expect(scan).toHaveAccessibleName(/slider/i);
  expect(Math.abs(await position() - before)).toBeLessThan(2);
});

test('project anchors survive locale changes and exclude unrelated repositories', async ({ page }) => {
  await page.goto('projects/#project-major-intel');
  for (const prefix of ['', 'zh/']) {
    const url = new URL(page.url());
    expect(url.pathname + url.hash).toBe('/wcx12/' + prefix + 'projects/#project-major-intel');
    const project = page.locator('#project-major-intel');
    await expect(project.locator('h3')).toBeInViewport();
    await expect(page.locator('main [data-job-example]')).toHaveCount(1);
    await expect(page.locator('main [id^="project-"][data-evidence-type="SoftwareSourceCode"]')).toHaveCount(1);
    await expect(page.locator('main a[href*="university-island"], main a[href*="TrendRadar"]')).toHaveCount(0);
    if (prefix === '') {
      await page.locator('#blogLangLink').click();
      await expect(page).toHaveURL(/zh\/projects\/#project-major-intel$/);
    } else {
      await page.locator('#blogLangLink').click();
      await expect(page).toHaveURL(/wcx12\/projects\/#project-major-intel$/);
    }
  }
});
