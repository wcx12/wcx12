import fs from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const [base = 'http://127.0.0.1:4286/wcx12/', phase = 'final'] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(phase)) throw new Error('Invalid phase');
const folder = `output/playwright/topics/${phase}`;
await fs.mkdir(folder, { recursive: true });
const report = { time: new Date().toISOString(), base, states: [], errors: [], failedRequests: [] };
const topics = [
  { id: 'point-cloud-registration', async interact(scene) {
    await scene.locator('[data-align]').click();
    await expect(scene.locator('[data-rmse]')).toHaveText('0.00');
    await expect(scene.locator('input[type="range"]')).toHaveValue('0');
  } },
  { id: 'vpr', async interact(scene) {
    await expect(scene.locator('[data-vpr-delta]')).toContainText('MSLS-val');
    await scene.locator('[data-vpr-select]').selectOption({ index: 1 });
    await expect(scene.locator('[data-vpr-delta]')).toContainText('Pitts30k');
    await expect(scene.locator('[data-vpr-delta]')).toContainText('7.2');
  } },
  { id: 'medical-image-analysis', async interact(scene) {
    const note = scene.locator('[data-training-note]');
    const joint = await note.innerText();
    const control = scene.locator('[data-training="supervised"]');
    await control.click();
    await expect(control).toHaveAttribute('aria-pressed', 'true');
    await expect(note).not.toHaveText(joint);
  } },
  { id: 'major-intel', route: 'projects/major-intel/', selector: '[data-major-story]', async interact(scene) {
    const result = scene.locator('[data-story-panel="3"]');
    await scene.locator('[data-story-step="3"]').click();
    await expect(result).toBeVisible();
    await expect(result.getByText('needs_clarification', { exact: false }).first()).toBeVisible();
    await scene.locator('[data-story-context]').check();
    await expect(result.getByText('planned', { exact: false }).first()).toBeVisible();
  } }
];

async function capture(page, selector, name) {
  const scene = page.locator(selector);
  await expect(scene).toBeVisible();
  await scene.screenshot({ path: `${folder}/${name}.png`, animations: 'disabled' });
  const dimensions = await scene.evaluate(node => ({
    pageOverflow: document.documentElement.scrollWidth > innerWidth,
    innerOverflow: node.scrollWidth > node.clientWidth + 1,
    viewport: node.clientHeight, content: node.scrollHeight
  }));
  const axe = await new AxeBuilder({ page }).include(selector)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  report.states.push({ name, ...dimensions, violations: axe.violations, incomplete: axe.incomplete.map(item => item.id) });
}

const browser = await chromium.launch();
try {
  for (const language of ['en', 'zh']) {
    const root = new URL(language === 'zh' ? 'zh/' : '', base);
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('requestfailed', request => report.failedRequests.push({ url: request.url(), error: request.failure()?.errorText }));
    page.on('response', response => {
      if (response.status() >= 400) report.failedRequests.push({ url: response.url(), status: response.status() });
    });
    for (const { id, route, selector, interact } of topics) {
      const region = selector || `[data-research-figure="${id}"][data-enhanced="true"]`;
      await page.goto(new URL(route || `research/${id}/`, root).href);
      await expect(page.locator('html')).toHaveAttribute('lang', language === 'zh' ? 'zh-CN' : 'en');
      for (const theme of ['neon', 'warm', 'mono']) {
        await page.setViewportSize({ width: 1440, height: 1000 });
        await page.locator('#blogThemeSelect').selectOption(theme);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        for (const width of [1440, 390]) {
          await page.setViewportSize({ width, height: 1000 });
          await capture(page, region, `${language}-${theme}-${id}-${width}`);
        }
      }
      await interact(page.locator(region));
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await capture(page, region, `${language}-mono-${id}-${width}-outcome`);
      }
    }
    await context.close();
  }
} catch (error) { report.errors.push(error.stack); }
finally { await browser.close(); }
await fs.writeFile(`${folder}/audit.json`, JSON.stringify(report, null, 2));
const issues = report.states.filter(item => item.pageOverflow || item.innerOverflow || item.violations.length);
console.log(JSON.stringify({
  states: report.states.length,
  issues: issues.map(item => ({ name: item.name, overflow: item.pageOverflow || item.innerOverflow, violations: item.violations.map(v => v.id) })),
  errors: report.errors, failedRequests: report.failedRequests
}, null, 2));
if (issues.length || report.errors.length || report.failedRequests.length) process.exitCode = 1;
