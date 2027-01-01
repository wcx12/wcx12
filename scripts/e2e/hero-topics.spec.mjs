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
    await page.goto((prefix || './') + '?dataset=unknown');
    await expect(page.locator('[data-set="0"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#blogLangLink')).not.toHaveAttribute('href', /unknown/);
  });

  test(`home leads to the cited work and compares matched descriptors by keyboard (${language})`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(prefix || './');
    await expect(page.locator('body.editorial-home')).toBeVisible();
    await expect(page.locator('main h1')).toHaveCount(1);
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
    for (const [id, before, after, summary] of [
      [1, '61.7%', '61.7%', '61.7%'], [2, '57.1%', '57.6%', '0.5'],
      [3, '57.4%', '57.7%', '0.3'], [0, '38.2%', '40.7%', '2.5']
    ]) {
      const button = figure.locator(`[data-set="${id}"]`);
      await button.press(id % 2 ? 'Space' : 'Enter');
      await expect(button).toBeFocused();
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
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { document.documentElement.style.fontSize = '150%'; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('main h1')).toBeVisible();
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

test('home leaves all four benchmark comparisons readable if the enhancement fails', async ({ page }) => {
  await page.route('**/assets/landing.js*', route => route.abort());
  await page.goto('./');
  const figure = page.locator('[data-recall]');
  await expect(figure.locator('[data-set]:visible')).toHaveCount(0);
  await expect(figure.locator('[data-series]:visible')).toHaveCount(1);
  await figure.locator('details[data-recall-all] summary').press('Enter');
  await expect(figure.locator('[data-series]:visible')).toHaveCount(4);
  await expect(figure.locator('[data-series="3"] [data-delta]')).toContainText('MSLS-val');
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
  release();
  await expect(page.locator('[data-alignment] input')).toBeVisible();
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
