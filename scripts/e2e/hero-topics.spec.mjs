import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const prefix of ['', 'zh/']) {
  const language = prefix ? 'zh' : 'en';

  test(`home is a readable article with direct work links and a keyboard-operable figure (${language})`, async ({ page }, info) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(prefix || './');
    await expect(page.locator('body.editorial-home')).toBeVisible();
    await expect(page.locator('main h1')).toHaveCount(1);
    for (const path of ['projects/major-intel/', 'publications/tf-vpr/', 'research/point-cloud-registration/', 'blog/posts/tiger-generative-retrieval-reading/']) {
      const link = page.locator(`main a[href$="${path}"]`).first();
      await expect(link).toBeVisible();
      expect(await link.evaluate(node => new URL(node.href).pathname)).toBe('/wcx12/' + (path.startsWith('blog/') ? '' : prefix) + path);
    }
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

  test(`home and project figure reflow across themes without cropped controls (${language})`, async ({ page }, info) => {
    await page.goto(prefix || './');
    const figure = page.locator('[data-alignment]');
    for (const theme of ['neon', 'warm', 'mono']) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.locator('#blogThemeSelect').selectOption(theme);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      for (const width of [1440, 1024, 768, 390, 360, 320, 1920]) {
        await page.setViewportSize({ width, height: 844 });
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        expect(await figure.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
        await expect(figure.getByRole('slider')).toBeVisible();
        if ([1440, 390].includes(width)) {
          await page.screenshot({ path: info.outputPath(`home-${language}-${theme}-${width}.png`), fullPage: true });
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { document.documentElement.style.fontSize = '150%'; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('main h1')).toBeVisible();
  });

  test(`homepage figure is accessible under reduced motion in ${language}`, async ({ page }) => {
    await page.goto(prefix || './');
    const { violations } = await new AxeBuilder({ page }).include('[data-alignment]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(violations).toEqual([]);
  });
}

test('home still shows the figure and links to the research if its optional module fails', async ({ page }) => {
  let blocked = false;
  await page.route('**/assets/alignment.js*', route => { blocked = true; return route.abort(); });
  await page.goto('./');
  expect(blocked).toBe(true);
  await expect(page.locator('[data-alignment] canvas')).toBeVisible();
  await expect(page.locator('[data-alignment] input')).not.toBeVisible();
  await expect(page.locator('main a[href$="research/point-cloud-registration/"]').first()).toBeVisible();
  await page.locator('main a[href$="research/point-cloud-registration/"]').first().click();
  await expect(page).toHaveURL(/research\/point-cloud-registration\/$/);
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
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await request;
  await page.evaluate(() => document.fonts.ready);
  const link = page.locator('main a[href$="publications/tf-vpr/"]').first();
  const position = () => link.evaluate(node => node.getBoundingClientRect().top + scrollY);
  const before = await position();
  release();
  await expect(page.locator('[data-alignment] input')).toBeVisible();
  expect(Math.abs(await position() - before)).toBeLessThan(2);
});

test('project anchors survive locale changes and island destinations use the right language', async ({ page }) => {
  await page.goto('projects/#project-major-intel');
  for (const prefix of ['', 'zh/']) {
    const url = new URL(page.url());
    expect(url.pathname + url.hash).toBe('/wcx12/' + prefix + 'projects/#project-major-intel');
    const project = page.locator('#project-major-intel');
    await expect(project.locator('h3')).toBeInViewport();
    const island = page.locator('#project-university-island a[href*="github.io/university-island/"]');
    await expect(island).toHaveAttribute('href', 'https://wcx12.github.io/university-island/' + (prefix ? 'zh/index.html' : ''));
    if (prefix === '') {
      await page.locator('#blogLangLink').click();
      await expect(page).toHaveURL(/zh\/projects\/#project-major-intel$/);
    } else {
      await page.locator('#blogLangLink').click();
      await expect(page).toHaveURL(/wcx12\/projects\/#project-major-intel$/);
    }
  }
});
