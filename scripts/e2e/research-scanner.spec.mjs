import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The former comparison scanner is now a self-contained example of major-intel's
// clarification and planning decisions. There is no dependency on live data.
for (const prefix of ['', 'zh/']) {
  const lang = prefix ? 'zh' : 'en';
  test(`major-intel: question, evidence check and answer stay in sync (${lang})`, async ({ page }, info) => {
    const errors = [], network = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(prefix || './');
    page.on('request', request => {
      if (['fetch', 'xhr'].includes(request.resourceType()) && request.frame().url().includes('/projects/major-intel/')) {
        network.push(request.url());
      }
    });
    await page.locator('main a[href*="projects/major-intel/"]').first().click();
    await expect(page).toHaveURL(new RegExp('/' + prefix + 'projects/major-intel/$'));
    await expect(page.locator('.site-navigation [data-site-section="projects"]')).toHaveAttribute('aria-current', 'location');
    const example = page.locator('[data-major-story]');
    const next = example.locator('[data-story-next]');
    const context = example.locator('[data-story-context]');
    const step = n => example.locator(`[data-story-step="${n}"]`);
    const panel = n => example.locator(`[data-story-panel="${n}"]`);
    const expectStep = async n => {
      await expect(step(n)).toHaveAttribute('aria-pressed', 'true');
      await expect(example.locator('[data-story-step][aria-pressed="true"]')).toHaveCount(1);
      await expect(panel(n)).toBeVisible();
      await expect(example.locator('[data-story-panel]:visible')).toHaveCount(1);
    };
    await expectStep(1);
    await expect(context).not.toBeChecked();
    for (const n of [2, 3, 1]) {
      await next.press('Enter');
      await expectStep(n);
      await expect(next).toBeFocused();
    }
    await step(3).press('Space');
    await expectStep(3);
    await expect(panel(3).locator('.mi-status:visible')).toHaveText('needs_clarification');
    await context.check();
    await expect(panel(3).locator('.mi-status:visible')).toHaveText('planned');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expectStep(3);
    await step(1).click();
    await next.click();
    await expectStep(2);
    await step(3).press('Enter');
    await expect(panel(3).locator('.mi-status:visible')).toHaveText('planned');
    await context.uncheck();
    await expect(panel(3).locator('.mi-status:visible')).toHaveText('needs_clarification');
    for (const theme of ['neon', 'warm', 'mono']) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.locator('#blogThemeSelect').selectOption(theme);
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 844 });
        for (const n of [1, 2, 3]) {
          await step(n).click();
          await expectStep(n);
          expect(await panel(n).evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        if (width !== 320) await example.screenshot({ path: info.outputPath(`major-${lang}-${theme}-${width}.png`) });
      }
    }
    expect(errors).toEqual([]);
    expect(network).toEqual([]);
  });
}

test('major-intel keyboard controls and both outcomes remain accessible in every theme', async ({ page }) => {
  await page.goto('zh/projects/major-intel/');
  const example = page.locator('[data-major-story]');
  await example.locator('[data-story-step="3"]').press('Enter');
  for (const theme of ['neon', 'warm', 'mono']) {
    await page.locator('#blogThemeSelect').selectOption(theme);
    for (const checked of [false, true]) {
      await example.locator('[data-story-context]').setChecked(checked);
      const result = await new AxeBuilder({ page }).include('[data-major-story]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(result.violations).toEqual([]);
    }
  }
});

test('major-intel retains all three explanations without client scripting', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 844 } });
  try {
    await page.goto(new URL('zh/projects/major-intel/', baseURL).href);
    const steps = page.locator('[data-story-panel]');
    await expect(steps).toHaveCount(3);
    for (const step of await steps.all()) {
      await expect(step).toBeVisible();
      await expect(step).not.toBeEmpty();
    }
    await expect(page.locator('main a[href^="https://github.com/wcx12/major-intel"]').first()).toBeVisible();
  } finally {
    await page.close();
  }
});
