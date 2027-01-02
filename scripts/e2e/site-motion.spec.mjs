import { test, expect } from '@playwright/test';

test('opening a shared scene does not animate from the wrong weather while the module loads', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    window.sceneTransitions = [];
    document.addEventListener('transitionrun', event => {
      if (event.target.closest('.plate-svg')) window.sceneTransitions.push(event.propertyName);
    }, true);
  });
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/landing.js*', async route => {
    await gate;
    await route.continue();
  });
  const frames = () => page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  const figure = page.locator('[data-recall]');
  try {
    await page.goto('zh/?dataset=SVOX+Sun', { waitUntil: 'commit' });
    await figure.locator('.plate-svg').waitFor({ state: 'attached' });
    await frames();
    if (await figure.locator('.plate-svg').isVisible()) {
      expect(await figure.getAttribute('data-scene')).toBe('sun');
    }
  } finally {
    release();
  }
  await page.waitForLoadState('load');
  await expect(figure.locator('.plate-svg')).toBeVisible();
  await expect(figure).toHaveAttribute('data-scene', 'sun');
  await expect(figure.locator('[data-series]:visible strong')).toHaveText(['61.7%', '61.7%']);
  expect(await figure.locator('[data-series]').evaluateAll(rows => rows.map(row => row.dataset.series)))
    .toEqual(['0', '1', '2', '3']);
  await frames();
  expect(await page.evaluate(() => window.sceneTransitions)).toEqual([]);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await figure.locator('[data-set="2"]').press('Enter');
  await expect(figure).toHaveAttribute('data-scene', 'rain');
  await frames();
  expect(await page.evaluate(() => window.sceneTransitions)).toEqual([]);
});

test('global motion preference survives navigation and yields to the system preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('zh/');
  const setting = page.locator('[data-motion-setting]');
  await setting.uncheck();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await page.goto('blog/');
  await expect(page.locator('[data-motion-setting]')).not.toBeChecked();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await page.goto('blog/posts/tiger-generative-retrieval-reading/');
  await expect(page.locator('.blog-footer [data-motion-setting]')).toBeVisible();
  await expect(page.locator('.blog-post-footer [data-motion-setting]')).toHaveCount(0);
  await page.locator('[data-motion-setting]').check();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'on');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('[data-motion-setting]')).toBeDisabled();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
});


test('article table of contents follows the actual heading while figures remain readable', async ({ page }) => {
  await page.goto('blog/posts/tiger-generative-retrieval-reading/');
  const heading = page.locator('.blog-content h2[id]').nth(2);
  const id = await heading.getAttribute('id');
  await heading.evaluate(node => scrollTo(0, node.getBoundingClientRect().top + scrollY - 110));
  await expect.poll(async () => decodeURIComponent(await page.locator('.blog-toc-desktop [aria-current="location"]').getAttribute('href'))).toBe('#' + id);
  await expect(page.locator('.katex').first()).toBeAttached();
});

test('a late reading font cannot displace a shared results heading', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let releaseFont;
  const gate = new Promise(resolve => { releaseFont = resolve; });
  await page.route('**/fonts/newsreader-latin.woff2', async route => {
    await gate;
    await route.continue();
  });
  const id = 'full-data-order-replication-across-five-datasets';
  const result = page.locator('#' + id);
  try {
    await page.goto('blog/posts/tiger-semantic-id-codebook-capacity-en/#' + id, { waitUntil: 'domcontentloaded' });
    await expect(result).toBeInViewport();
  } finally {
    releaseFont();
  }
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready.then(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
  await expect(result).toBeInViewport();
  await expect(page.locator('.reading-place')).toHaveText(await result.textContent());
});

test('mobile readers can check a table, change language and use the contents without losing their place', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('zh/research/generative-recommendation/');
  await page.locator('#capacity caption a').click();
  const result = page.locator('.blog-content [id="查看完整数据-sports-六组同总容量结果"]');
  await expect(result).toBeInViewport();
  const table = page.locator('.blog-content table[aria-labelledby="查看完整数据-sports-六组同总容量结果"]');
  await expect(table).toHaveAttribute('data-frozen-key', '');
  const key = table.locator('tbody tr').first().locator('td').first();
  const x = (await key.boundingBox()).x;
  await table.evaluate(node => { node.scrollLeft = node.scrollWidth; });
  expect(await table.evaluate(node => node.scrollLeft)).toBeGreaterThan(50);
  expect(Math.abs((await key.boundingBox()).x - x)).toBeLessThan(2);
  const menu = page.locator('.blog-toc-mobile');
  const summary = menu.locator(':scope > summary');
  await expect(summary).toBeInViewport();
  await expect(menu.locator('.reading-place')).toContainText('六组同总容量结果');
  await summary.click();
  await expect(menu.locator('a[aria-current]')).toBeInViewport();
  await summary.press('Escape');
  await expect(summary).toBeFocused();
  await expect(result).toBeInViewport();
  await summary.click();
  await menu.locator('a[href*="五个数据集的顺序复现"]').click();
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(page.locator('[id="查看完整数据-五个数据集的顺序复现"]')).toBeInViewport();
  await page.locator('.site-menu-toggle').click();
  await page.locator('#blogLangLink').click();
  await expect(page).toHaveURL(/-en\/#full-data-order-replication-across-five-datasets$/);
  await expect(page.locator('#full-data-order-replication-across-five-datasets')).toBeInViewport();
});


test('theme changes settle on the latest choice without hijacking navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('zh/');
  const theme = page.locator('#blogThemeSelect');
  await theme.selectOption('warm');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'warm');
  await theme.evaluate(select => {
    for (const value of ['neon', 'mono']) {
      select.value = value;
      select.dispatchEvent(new Event('change'));
    }
  });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'mono');
  await expect(page.locator('html')).not.toHaveAttribute('data-transition', 'theme');
  await page.locator('[data-site-section="research"]').click();
  await expect(page).toHaveURL(/zh\/research\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'mono');
  await page.goBack();
  await expect(page.locator('main h1')).toContainText('Chenxu Wang');
  expect(errors).toEqual([]);
});

test('ordinary navigation keeps the visible work title in place on Back, with no title morph', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  for (const path of ['publications/tf-vpr/', 'projects/major-intel/', 'blog/posts/tiger-semantic-id-codebook-capacity-en/']) {
    const link = page.locator(`main a[href$="${path}"]`).first();
    await link.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const before = await page.evaluate(() => scrollY);
    const target = await link.evaluate(node => node.href);
    await link.click();
    await expect(page).toHaveURL(target);
    await expect(page.locator('main h1')).toBeInViewport();
    await expect(page.locator('main h1')).not.toHaveCSS('view-transition-name', 'work-heading');
    await page.goBack();
    await expect(link).toBeInViewport();
    await expect.poll(async () => Math.abs(await page.evaluate(() => scrollY) - before)).toBeLessThan(3);
  }
});

test('no decorative or WebGL bootstrap in either motion mode', async ({ page }) => {
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  for (const reducedMotion of ['reduce', 'no-preference']) {
    await page.emulateMedia({ reducedMotion });
    await page.goto('zh/');
    const figure = page.locator('[data-recall]');
    await expect(figure).toBeVisible();
    await figure.hover();
    await page.locator('footer').last().scrollIntoViewIfNeeded();
    await expect(page.locator('#researchLab, #starfield, .scanner-stage, .motion-marker')).toHaveCount(0);
    expect(await page.evaluate(() => document.getAnimations().filter(a => a.effect?.getTiming().iterations === Infinity).length)).toBe(0);
    if (reducedMotion === 'reduce') {
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
      await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
    }
  }
  expect(requests.filter(url => /\/(?:assets\/vendor\/three\/|hero-scene\.js|featured-posters\.js|research-scanner\.js|alignment\.js|bunny\.bin)/.test(url))).toEqual([]);
});
