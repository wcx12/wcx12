import fs from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';

const [phase = 'before', base = 'https://wcx12.github.io/wcx12/'] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(phase)) throw new Error('Invalid phase');
const folder = `output/playwright/topics/${phase}`;
await fs.mkdir(folder, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
try {
  // Compare the same public topic URLs before and after migration.
  await page.goto(new URL('research/', base).href);
  await page.locator('#blogThemeSelect').selectOption('mono');
  const illustrated = ['point-cloud-registration', 'vpr', 'medical-image-analysis'];
  for (const topic of [...illustrated, 'agent', 'ai4edu', 'generative-retrieval']) {
    await page.goto(new URL(`research/${topic}/`, base).href);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'mono');
    await expect(page.locator('main h1')).toBeVisible();
    if (phase !== 'before') {
      if (illustrated.includes(topic)) {
        await expect(page.locator(`[data-research-figure="${topic}"][data-enhanced="true"]`)).toBeVisible();
      } else {
        await expect(page.locator('.research-evidence a').first()).toBeVisible();
      }
    }
    await page.locator('main').screenshot({ path: `${folder}/${topic}-1440.png`, animations: 'disabled' });
  }
} catch (error) {
  errors.push(error.stack);
} finally {
  await browser.close();
  await fs.writeFile(`${folder}/review.json`, JSON.stringify({ url: base, time: new Date().toISOString(), errors }, null, 2));
}
if (errors.length) process.exitCode = 1;
