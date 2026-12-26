import { test, expect } from '@playwright/test';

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
    const link = page.locator(`main a[href*="${path}"]`).first();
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
