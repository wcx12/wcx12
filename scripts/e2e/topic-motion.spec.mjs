import { test, expect } from '@playwright/test';

for (const prefix of ['', 'zh/']) {
  const lang = prefix ? 'zh' : 'en';
  test(`TF-VPR bars, labels and differences describe the selected benchmark (${lang})`, async ({ page }) => {
    await page.goto(prefix + 'research/vpr/');
    const figure = page.locator('[data-research-figure="vpr"]');
    const select = figure.locator('[data-vpr-select]');
    const scores = figure.locator('[data-vpr-score]');
    const changes = figure.locator('[data-vpr-delta]');
    await expect(figure.locator('a[href*="10.1016/j.neucom.2026.133399"]')).toBeVisible();
    await expect(select).toHaveValue('MSLS-val');
    await expect(scores).toHaveText(['41.1%', '56.1%', '57.1%']);
    await expect(changes).toContainText('16.0');
    await select.selectOption('Pitts30k');
    await expect(scores).toHaveText(['76.6%', '82.4%', '83.8%']);
    await expect(changes).toContainText('Pitts30k');
    await expect(changes).toContainText('7.2');
    for (const dataset of await select.locator('option').allTextContents()) {
      await select.selectOption(dataset);
      const labels = (await scores.allTextContents()).map(parseFloat);
      const bars = await figure.locator('[data-vpr-fill]').evaluateAll(nodes => nodes.map(node => Number(node.getAttribute('width'))));
      expect(bars).toEqual(labels);
      expect(bars.every(value => value > 0 && value <= 100)).toBe(true);
      await expect(changes).toContainText(dataset);
      await expect(changes).toContainText((labels[2] - labels[0]).toFixed(1));
      await expect(changes).toContainText((labels[2] - labels[1]).toFixed(1));
    }
  });

  test(`medical figure toggles the objective without changing the example set (${lang})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(prefix + 'research/medical-image-analysis/');
    const figure = page.locator('[data-research-figure="medical-image-analysis"]');
    const note = figure.locator('[data-training-note]');
    const original = await note.textContent();
    const diagram = figure.locator('svg');
    const marks = await diagram.locator(':scope > circle, :scope > rect').count();
    expect(marks).toBeGreaterThan(1);
    const joint = figure.locator('[data-training="joint"]');
    const supervised = figure.locator('[data-training="supervised"]');
    await expect(joint).toHaveAttribute('aria-pressed', 'true');
    const before = await diagram.screenshot({ animations: 'disabled' });
    await supervised.press('Enter');
    await expect(figure).toHaveAttribute('data-objective', 'supervised');
    await expect(supervised).toHaveAttribute('aria-pressed', 'true');
    await expect(joint).toHaveAttribute('aria-pressed', 'false');
    await expect(note).not.toHaveText(original);
    await expect(diagram.locator(':scope > circle, :scope > rect')).toHaveCount(marks);
    expect(await diagram.screenshot({ animations: 'disabled' })).not.toEqual(before);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await joint.press('Space');
    await expect(joint).toHaveAttribute('aria-pressed', 'true');
    await expect(note).toHaveText(original);
    await expect(figure).toContainText('ISIC2020');
  });

  test(`registration residual lines match the displayed error under keyboard input (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(prefix + 'research/point-cloud-registration/');
    const figure = page.locator('[data-research-figure="point-cloud-registration"]');
    const angle = figure.getByRole('slider');
    const error = figure.locator('[data-rmse]');
    await expect(angle).toHaveValue('18');
    const first = await error.textContent();
    expect(Number(first)).toBeGreaterThan(0);
    const plot = figure.locator('svg');
    const before = await plot.screenshot();
    for (const key of ['ArrowLeft', 'Home', 'End']) {
      await angle.press(key);
      const value = await angle.inputValue();
      await expect(figure.locator('[data-angle]')).toHaveText(value + '°');
      await expect(figure.locator('[data-moving]')).toHaveAttribute('transform', 'rotate(' + value + ')');
      const measured = await figure.locator('[data-residual]').evaluateAll(lines => Math.sqrt(
        lines.reduce((sum, line) => sum + (line.x1.baseVal.value - line.x2.baseVal.value) ** 2
          + (line.y1.baseVal.value - line.y2.baseVal.value) ** 2, 0) / lines.length
      ));
      expect(Number(await error.textContent())).toBeCloseTo(measured, 2);
    }
    await figure.locator('[data-align]').press('Enter');
    await expect(angle).toHaveValue('0');
    await expect(error).toHaveText('0.00');
    expect(await plot.screenshot()).not.toEqual(before);
    await figure.locator('[data-reset]').press('Space');
    await expect(angle).toHaveValue('18');
    await expect(error).toHaveText(first);
  });
}
