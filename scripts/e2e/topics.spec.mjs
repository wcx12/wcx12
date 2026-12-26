import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const topics = ['vpr', 'medical-image-analysis', 'point-cloud-registration'];
const interactive = 'figure[data-research-figure]';

for (const prefix of ['', 'zh/']) {
  const lang = prefix ? 'zh' : 'en';

  test(`research directory links point to distinct documents in ${lang}`, async ({ page }) => {
    const publishedTopics = [...topics, 'generative-recommendation'];
    for (const id of publishedTopics) {
      await page.goto(prefix + 'research/');
      await expect(page.locator('main .research-topic-link')).toHaveCount(publishedTopics.length);
      const link = page.locator(`main .research-topic-link[href$="${id}/"]`).first();
      const url = await link.evaluate(a => a.href);
      await link.press('Enter');
      await expect(page).toHaveURL(url);
      expect(new URL(page.url()).pathname).toBe('/wcx12/' + prefix + 'research/' + id + '/');
      await expect(page.locator('.site-navigation [data-site-section="research"]')).toHaveAttribute('aria-current', 'location');
      await expect(page.locator('main a[href*="#research/"]')).toHaveCount(0);
      if (topics.includes(id)) await expect(page.locator(`[data-research-figure="${id}"]`)).toBeVisible();
      else {
        const notes = page.locator('main a[href*="blog/posts/tiger-"]');
        await expect(notes.filter({ hasText: /TIGER/i }).first()).toBeVisible();
        await expect(page.locator('main a[href*="blog/posts/tiger-semantic-id-codebook-capacity"]').first()).toBeVisible();
      }
    }
  });

  test(`old research bookmarks reach the local figure on mobile (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const id of topics) {
      await page.goto((prefix || './') + '#research/' + id + '/demo');
      const target = '/wcx12/' + prefix + 'research/' + id + '/#figure';
      await expect.poll(() => {
        const url = new URL(page.url());
        return url.pathname + url.hash;
      }).toBe(target);
      const figure = page.locator('#figure');
      await expect(figure).toBeInViewport();
      await expect.poll(() => figure.evaluate(node => {
        const top = node.getBoundingClientRect().top;
        return top >= Math.max(0, document.querySelector('.site-header').getBoundingClientRect().bottom) - 1;
      })).toBe(true);
      await expect(page.locator('#researchLab, .research-demo-link[href*="#research"]')).toHaveCount(0);
    }
  });

  test(`prediction order compares the same item IDs without scripts (${lang})`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 844 } });
    try {
      await page.goto(new URL(prefix + 'research/generative-recommendation/', baseURL).href);
      const figure = page.locator('[data-semantic-comparison]');
      const source = 'tiger-semantic-id-codebook-capacity' + (prefix ? '/' : '-en/');
      await expect(figure.locator(`a[href$="${source}"]`)).toBeVisible();
      for (const [category, forward, reverse] of [
        ['sports', 0.3070, 0.2824], ['toys', 0.3185, 0.2674], ['office', 0.2976, 0.2807],
        ['video', 0.4292, 0.3927], ['musical', 0.3087, 0.2984]
      ]) {
        await figure.locator(`[data-semantic-category="${category}"]`).check();
        const panel = figure.locator('[data-semantic-panel]:visible');
        await expect(panel).toHaveAttribute('data-semantic-panel', category);
        await expect(panel.locator('.sid-row strong')).toHaveText([forward.toFixed(4), reverse.toFixed(4)]);
        await expect(panel.locator('[data-semantic-gap]')).toHaveText((forward - reverse).toFixed(4));
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    } finally {
      await page.close();
    }
  });

  test(`research figures reflow without internal scrolling in all themes (${lang})`, async ({ page }, info) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const id of topics) {
      await page.goto(prefix + 'research/' + id + '/');
      const figure = page.locator(interactive);
      await expect(figure).toHaveAttribute('data-enhanced', 'true');
      for (const theme of ['neon', 'warm', 'mono']) {
        await page.setViewportSize({ width: 1440, height: 1000 });
        await page.locator('#blogThemeSelect').selectOption(theme);
        for (const width of [1440, 768, 390, 320]) {
          await page.setViewportSize({ width, height: 844 });
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
          expect(await figure.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1)).toBe(true);
          if (theme === 'neon' && [1440, 390].includes(width)) {
            await figure.screenshot({ path: info.outputPath(`${id}-${lang}-${width}.png`) });
          }
        }
      }
    }
    expect(errors).toEqual([]);
  });
}

test('when figure scripts fail, the sources and original plots remain readable', async ({ page }) => {
  const failed = [];
  await page.route('**/assets/figures.js*', route => {
    failed.push(route.request().url());
    return route.abort();
  });
  for (const id of topics) {
    await page.goto('research/' + id + '/');
    const figure = page.locator(interactive);
    await expect(figure.locator('figcaption')).toBeVisible();
    await expect(figure.locator('svg').first()).toBeVisible();
    await expect(figure.locator('button:visible, select:visible, input:visible')).toHaveCount(0);
    await expect(figure.locator('.rf-source')).toBeVisible();
    if (id === 'vpr') {
      await expect(figure).toContainText('57.1%');
      await expect(page.locator('main a[href*="publications/tf-vpr/"]').first()).toBeVisible();
    }
  }
  expect(failed.length).toBeGreaterThanOrEqual(topics.length);
  await page.unroute('**/assets/figures.js*');
  await page.reload();
  await expect(page.locator(interactive)).toHaveAttribute('data-enhanced', 'true');
});

test('interactive figures pass WCAG A and AA checks', async ({ page }) => {
  for (const id of topics) {
    await page.goto('zh/research/' + id + '/');
    await expect(page.locator(interactive)).toHaveAttribute('data-enhanced', 'true');
    const { violations } = await new AxeBuilder({ page }).include(interactive)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(violations, id).toEqual([]);
  }
});
