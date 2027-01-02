import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { profileData } from '../../profile-data.js';

const article = 'blog/posts/tiger-generative-retrieval-reading/';
async function home(page) {
  await page.goto('./');
  await expect(page.locator('main h1')).toContainText('Chenxu Wang');
}
async function menu(page) {
  const toggle = page.locator('.site-menu-toggle');
  if (await toggle.isVisible() && await page.locator('.site-menu').getAttribute('open') === null) await toggle.click();
}
test('paper, code, language context, contact and browser back', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await home(page);
  await expect(page.locator('main a[href^="mailto:"]')).toHaveAttribute('href', /c2675668@gmail.com/);
  await page.locator('[data-publication="tf-vpr"] h3 a').click();
  await expect(page.locator('h1')).toContainText('TF-VPR');
  await expect(page.locator('.blog-hero-actions a').filter({ hasText: 'Official code' })).toHaveAttribute('href', 'https://github.com/ddfs430/TF-VPR');
  await page.locator('#blogLangLink').click();
  await expect(page).toHaveURL(/zh\/publications\/tf-vpr\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await page.reload();
  await expect(page.locator('h1')).toContainText('TF-VPR');
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'BibTeX', exact: true }).click();
  expect((await download).suggestedFilename()).toMatch(/133399\.bib$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/publications\/tf-vpr\/$/);
  expect(errors).toEqual([]);
});

test('mobile navigation, persistent theme and page reflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await home(page);
  await menu(page);
  await page.locator('#blogThemeSelect').selectOption('mono');
  await page.locator('.site-navigation a[data-site-section="research"]').click();
  await expect(page.locator('h1')).toHaveText('Research');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'mono');
  await menu(page);
  await page.locator('#blogLangLink').click();
  await expect(page).toHaveURL(/zh\/research\/$/);
  await menu(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('.site-menu')).not.toHaveAttribute('open', '');
  await expect(page.locator('.site-menu-toggle')).toBeFocused();
  for (const width of [320, 360, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('mobile navigation is keyboard operable in both languages and closes without trapping focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 650 });
  for (const prefix of ['', 'zh/']) {
    await page.goto(prefix || './');
    const toggle = page.locator('.site-menu-toggle');
    await expect(page.locator('.site-menu')).not.toHaveAttribute('open', '');
    await toggle.press('Enter');
    await expect(page.locator('.site-navigation')).toBeVisible();
    await expect(page.locator('#blogLangLink')).toBeInViewport({ ratio: 0.99 });
    await page.locator('#blogLangLink').press('Escape');
    await expect(toggle).toBeFocused();
    await expect(page.locator('.site-navigation')).toBeHidden();
    await expect(page.locator('main')).not.toHaveAttribute('inert');
    await toggle.press('Space');
    const teaching = page.locator('[data-site-section="teaching"]');
    await teaching.press('Enter');
    await expect(teaching).toHaveAttribute('aria-current', 'page');
    expect(new URL(page.url()).pathname).toBe('/wcx12/' + prefix + 'teaching/');
    await expect(page.locator('main a[href*="wcx12.github.io/shuxuepeiyou/"]').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('mobile navigation keeps its labels and targets on screen at double text size', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 560 });
  for (const route of ['./', 'zh/teaching/']) {
    await page.goto(route);
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = '200%';
      await document.fonts.ready;
    });
    const toggle = page.locator('.site-menu-toggle');
    await expect(toggle).toBeInViewport({ ratio: 0.99 });
    await toggle.press('Enter');
    const items = page.locator('.site-navigation :is(a, select):visible');
    expect(await items.count()).toBeGreaterThanOrEqual(7);
    for (const item of await items.all()) {
      // A menu can extend below a short screen, but an off-screen left
      // edge is unreachable even when the document has no horizontal scroll.
      const box = await item.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(-0.5);
      expect(box.x + box.width).toBeLessThanOrEqual(320.5);
    }
    await page.locator('#blogLangLink').press('Escape');
    await expect(toggle).toBeFocused();
  }
});

test('long headings, math, contact links and lesson controls fit a phone with enlarged type', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const failures = [];
  for (const route of ['teaching/', 'resume/', 'blog/', article]) {
    await page.goto(route);
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = '200%';
      await document.fonts.ready;
      await new Promise(requestAnimationFrame);
    });
    const sizes = await page.evaluate(() => {
      const extra = document.documentElement.scrollWidth - innerWidth;
      const outside = [];
      for (const node of document.querySelectorAll(
        '.lesson-toggle, .profile-email-address, .blog-post-title, .blog-card-title-link, .blog-title-nowrap'
      )) {
        const rect = node.getBoundingClientRect();
        if (rect.width && (rect.x < -1 || rect.right > innerWidth + 1)) outside.push(node.className);
      }
      return { extra, outside };
    });
    if (sizes.extra > 1 || sizes.outside.length) failures.push({ route, ...sizes });
  }
  expect(failures).toEqual([]);
});

test.describe('the illustrated maths notes without scripting', () => {
  test.use({ javaScriptEnabled: false });
  test('each diagram has a localised explanation and still links to the original material', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    for (const prefix of ['', 'zh/']) {
      await page.goto(prefix + 'teaching/');
      const lessons = page.locator('main .lesson');
      await expect(lessons).toHaveCount(5);
      const explanations = new Set();
      for (const lesson of await lessons.all()) {
        const diagram = lesson.getByRole('img');
        await expect(diagram).toBeVisible();
        await expect(diagram).toHaveAccessibleName(prefix ? /[\u4e00-\u9fff]/ : /[a-z]{4}/);
        explanations.add(await diagram.getAttribute('aria-label'));
        await expect(lesson.locator('a.lesson-link')).toHaveAttribute('hreflang', 'zh-CN');
      }
      expect(explanations.size).toBe(5);
      const notes = lessons.locator('a[type="application/pdf"]');
      expect(await notes.evaluateAll(links => links.map(link => link.hash)))
        .toEqual(['#page=18', '#page=3', '#page=3', '#page=5']);
      const answer = lessons.last().locator('details');
      await answer.locator('summary').press('Enter');
      await expect(answer.locator('p')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
});

test('failed client scripts still leave static destinations, contact and article content', async ({ page }) => {
  const failed = [];
  await page.route('**/*', route => {
    if (route.request().resourceType() !== 'script') return route.continue();
    failed.push(route.request().url());
    return route.abort();
  });
  await page.goto('zh/');
  expect(failed.length).toBeGreaterThan(0);
  await expect(page.locator('main a[href^="mailto:"]').first()).toBeVisible();
  await page.locator('[data-publication="tf-vpr"] h3 a').click();
  await expect(page).toHaveURL(/zh\/publications\/tf-vpr\/$/);
  await expect(page.locator('main')).toContainText('TF-VPR');
  await expect(page.locator('main a[href^="https://doi.org/"]').first()).toBeVisible();
});

test('blocked local storage and unavailable external APIs do not lose publications', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } });
  });
  await page.route('https://**/*', route => route.abort());
  await home(page);
  await page.locator('main a[href$="publications/"]').first().click();
  const papers = page.locator('main');
  await expect(papers).toContainText('TF-VPR');
  await expect(papers).toContainText('Synergistic learning');
  await expect(papers).toContainText('Published');
  await expect(papers).not.toContainText(/Issue scheduled|In press/);
  const target = papers.locator('a[href*="tf-vpr/"]').first();
  await target.press('Enter');
  await expect(page.locator('h1')).toContainText('TF-VPR');
  await page.goBack();
  await expect(target).toBeInViewport();
});

test('published medical paper stays consistent across languages, profile and citation downloads', async ({ page }, testInfo) => {
  for (const [prefix, status, summary] of [['', 'Published', '2 Published'], ['zh/', '已发表', '2 篇已发表']]) {
    await page.goto(`${prefix}resume/`);
    await expect(page.locator('.profile-facts')).toContainText(summary);
    const entry = page.locator('.resume-publication-entry').filter({ hasText: 'Synergistic learning' });
    await expect(entry.locator('.resume-publication-status')).toHaveText(status);
    await entry.locator('h3 a').click();
    await expect(page).toHaveURL(/publications\/synergistic-learning-active-learning\/$/);
    const record = page.locator('.publication-record-meta');
    await expect(record).toContainText(status);
    await expect(record).toContainText('699');
    await expect(record).toContainText('134314');
    await expect(record.locator('time')).toHaveAttribute('datetime', '2026-10-28');
    await expect(record).not.toContainText(/In press|Issue scheduled|录用待刊|卷期已安排|Online publication|在线发表/);
    for (const format of ['BibTeX', 'RIS']) {
      const completed = page.waitForEvent('download');
      await page.getByRole('link', { name: format, exact: true }).click();
      const download = await completed;
      expect(download.suggestedFilename()).toMatch(/134314\.(bib|ris)$/);
      const citation = await readFile(await download.path(), 'utf8');
      expect(citation).toContain('134314');
      expect(citation).toContain('699');
      expect(citation).not.toMatch(/in press|issue scheduled/i);
    }
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await record.scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: testInfo.outputPath(`published-${prefix ? 'zh' : 'en'}-${width}.png`) });
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
});

test('article terms, disclosures, keyboard scrolling, deep links and return', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto(article);
  const term = page.locator('[data-term-chip]').filter({ hasText: 'MIPS' }).first();
  await term.click();
  await expect(term).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.term-chip-card:visible')).toContainText(/Maximum|最大/);
  await page.keyboard.press('Escape');
  await expect(term).toHaveAttribute('aria-expanded', 'false');
  const summary = page.locator('.blog-disclosure summary').filter({ hasText: /损失函数/ }).first();
  await summary.click();
  await expect(summary.locator('..')).toHaveAttribute('open', '');
  const scroller = page.locator('.blog-content > table').filter({ hasText: 'P5' }).first();
  await scroller.focus();
  await expect(scroller).toBeFocused();
  const before = await scroller.evaluate(node => node.scrollLeft);
  await scroller.press('ArrowRight');
  await expect.poll(() => scroller.evaluate(node => node.scrollLeft)).toBeGreaterThan(before);
  await page.goto(`${article}#fig-tiger-semantic-id-flow`);
  await page.reload();
  await expect(page.locator('#fig-tiger-semantic-id-flow')).toBeInViewport();
  // The new header scrolls with the document. Clicking an off-screen brand would
  // first scroll away from this deep link and intentionally save a different offset.
  await page.goto('./');
  await page.goBack();
  await expect(page).toHaveURL(/#fig-tiger-semantic-id-flow$/);
  await expect(page.locator('#fig-tiger-semantic-id-flow')).toBeInViewport();
});

test('small blog lists one result per article and language switches to its translation', async ({ page }) => {
  await page.goto('blog/');
  const english = page.locator('[data-post-card]:visible');
  expect(await english.count()).toBe(3);
  const writing = page.locator('.writing-link');
  await expect(writing.first()).toContainText('Chinese original');
  await expect(writing.last()).toContainText('English');
  await expect(writing.last()).toHaveAttribute('href', /codebook-capacity-en\/$/);
  await page.locator('#blogLangToggle').click();
  await expect(writing.last()).toContainText('中文版');
  await expect(writing.last()).toHaveAttribute('href', /codebook-capacity\/$/);
  expect(await english.count()).toBe(3);
  await expect(page.locator('#blogSearch')).toHaveCount(0);
  await page.locator('[data-post-card]:visible').filter({ hasText: '写作系统' }).locator('h3 a').click();
  await expect(page).toHaveURL(/building-a-research-writing-system-zh/);
  await menu(page);
  await page.locator('#blogLangLink').click();
  await expect(page).toHaveURL(/building-a-research-writing-system\/$/);
});

test('the Chinese title keeps its technical term together in the index and the article', async ({ page }) => {
  const cases = [
    ['blog/', '[data-post-card]:visible h3', '从语义 ID 到生成式推荐'],
    [article, 'h1', '从语义 ID 到生成式推荐'],
    ['blog/posts/tiger-semantic-id-codebook-capacity/', '.blog-content h3', '唯一语义 ID 和有效路径']
  ];
  for (const [route, selector, phrase] of cases) {
    await page.goto(route);
    const title = page.locator(selector).filter({ hasText: phrase });
    await expect(title).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const lines = await title.evaluate(node => {
        // Measure rendered glyphs, independent of markup and enhancement of the cover.
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        const term = '语义 ID';
        const start = node.textContent.indexOf(term);
        const ys = [];
        let offset = 0;
        while (walker.nextNode()) {
          const text = walker.currentNode;
          for (let i = 0; i < text.length; i++, offset++) {
            if (offset < start || offset >= start + term.length || text.data[i] === ' ') continue;
            range.setStart(text, i);
            range.setEnd(text, i + 1);
            const rect = range.getBoundingClientRect();
            ys.push(rect.top + rect.height / 2);
          }
        }
        return { glyphs: ys.length, spread: Math.max(...ys) - Math.min(...ys), line: parseFloat(getComputedStyle(node).lineHeight) };
      });
      expect(lines.glyphs).toBe(4);
      expect(lines.spread, route + ' at ' + width + 'px').toBeLessThan(lines.line / 2);
    }
  }
});

test('printed TIGER comparisons retain their last columns on A4 paper', async ({ page }) => {
  // A4 minus the 12 mm margins on both sides, at 96 CSS pixels per inch.
  await page.setViewportSize({ width: 703, height: 1062 });
  await page.emulateMedia({ media: 'print' });
  for (const suffix of ['', '-en']) {
    await page.goto('blog/posts/tiger-semantic-id-codebook-capacity' + suffix + '/');
    await page.evaluate(() => document.fonts.ready);
    const tables = page.locator('.blog-content table');
    expect(await tables.count()).toBeGreaterThan(0);
    const clipped = await tables.evaluateAll(nodes => nodes.flatMap((table, index) => {
      const rect = table.getBoundingClientRect();
      const farEdge = Math.max(...Array.from(table.rows, row => row.cells[row.cells.length - 1].getBoundingClientRect().right));
      return !rect.width || table.scrollWidth > table.clientWidth + 2 ||
        farEdge > Math.min(rect.right, innerWidth) + 2 ? [index] : [];
    }));
    expect(clipped, page.url()).toEqual([]);
    const brokenValues = await tables.evaluateAll(nodes => {
      // A table can fit the page and still put the last digit on its own line.
      const split = [];
      const range = document.createRange();
      for (const table of nodes) {
        const walker = document.createTreeWalker(table, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const text = walker.currentNode;
          if (text.parentElement.closest('math, .katex, [aria-hidden="true"]')) continue;
          for (const { index, 0: value } of text.data.matchAll(/\d+\.\d+%?|\d+%/g)) {
            range.setStart(text, index);
            range.setEnd(text, index + value.length);
            const lines = Array.from(range.getClientRects()).filter(rect => rect.width > 0);
            if (lines.some(rect => Math.abs(rect.top - lines[0].top) > 4)) split.push(value);
          }
        }
      }
      return split;
    });
    expect(brokenValues, page.url()).toEqual([]);
  }
});

test('no JavaScript keeps papers, writing, contact and wide tables usable', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 844 } });
  const page = await context.newPage();
  await page.goto(baseURL);
  await expect(page.locator('main a[href^="mailto:"]')).toBeVisible();
  await page.locator('a[href$="projects/#practice"]').click();
  await page.locator('[data-job-case="missing"]').check();
  await expect(page.locator('[data-job-decision]:visible')).toHaveText('Check the source');
  await page.goBack();
  await page.locator('main a[href*="tf-vpr"]').first().click();
  await expect(page.locator('h1')).toContainText('TF-VPR');
  await page.goto(new URL(article, baseURL).href);
  const table = page.locator('.blog-content > table').filter({ hasText: 'P5' }).first();
  await table.focus();
  await expect(table).toBeFocused();
  await table.press('ArrowRight');
  await expect.poll(() => table.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
});

test('public profile retains education and location without an employment section', async ({ page }, testInfo) => {
  for (const language of ['en', 'zh']) {
    const prefix = language === 'zh' ? 'zh/' : '';
    await page.goto(prefix || './');
    await expect(page.locator('main')).toContainText(profileData.location[language]);
    await expect(page.locator('main')).toContainText(profileData.education.institution[language]);
    await expect(page.locator('[data-profile-kind="experience"]')).toHaveCount(0);
    await page.goto(`${prefix}resume/`);
    await expect(page.locator('.profile-identity')).toContainText(profileData.location[language]);
    await expect(page.locator('.profile-identity')).toContainText('王晨旭');
    await expect(page.locator('[data-profile-kind="education"]')).toContainText(profileData.education.major[language]);
    const island = page.locator('main a[href*="github.io/university-island/"]');
    await expect(island).toHaveAttribute('href', 'https://wcx12.github.io/university-island/' + prefix);
    await expect(page.locator('main a[href$="research/generative-recommendation/"]').first()).toBeVisible();
    await expect(page.locator('[data-profile-kind="experience"]')).toHaveCount(0);
    await expect(page.locator('.profile-status')).toHaveCount(0);
    const links = page.locator('.profile-section-nav a');
    await expect(links).toHaveCount(5);
    for (const link of await links.all()) {
      const href = await link.getAttribute('href');
      await link.click();
      await expect(page.locator(href)).toBeInViewport();
    }
    const translatedSkills = await page.locator('[data-profile-kind="skills"]').getAttribute('data-alternate-fragment');
    const target = new URL(await page.locator('#blogLangLink').getAttribute('href'));
    expect(decodeURIComponent(target.hash)).toBe('#' + translatedSkills);
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => scrollTo(0, 0));
      await expect(page.locator('.profile-heading')).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: testInfo.outputPath(`profile-${language}-${width}.png`), fullPage: true });
    }
    const people = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes =>
      nodes.map(node => JSON.parse(node.textContent)).filter(data => data['@type'] === 'ProfilePage').map(data => data.mainEntity)
    );
    expect(people).toHaveLength(1);
    expect(people[0]).not.toHaveProperty('worksFor');
    expect(people[0].homeLocation.name).toBe(profileData.location.en);
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
});

test('resume printing retains identity and hides navigation; unknown route recovers', async ({ page }) => {
  await page.goto('resume/');
  await page.evaluate(() => { window.print = () => { document.documentElement.dataset.printCalled = 'yes'; }; });
  await page.locator('#printProfile').click();
  await expect(page.locator('html')).toHaveAttribute('data-print-called', 'yes');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.site-header')).not.toBeVisible();
  await expect(page.locator('.profile-email-address')).toBeVisible();
  await expect(page.locator('.profile-email-address')).toHaveText('c2675668@gmail.com');
  await expect(page.locator('.profile-actions a')).toHaveCSS('color', 'rgb(17, 17, 17)');
  await expect(page.locator('.profile-actions a')).toHaveCSS('border-top-width', '0px');
  await expect(page.locator('[data-profile-kind="skills"]')).toHaveCSS('break-inside', 'avoid');
  await expect(page.locator('#printProfile')).not.toBeVisible();
  await expect(page.locator('h1')).toContainText('Chenxu Wang');
  await page.emulateMedia({ media: 'screen' });
  expect((await page.goto('missing-qa-route/')).status()).toBe(404);
  await page.locator('a[href="/wcx12/"]').first().click();
  await expect(page.locator('h1')).toContainText('Chenxu Wang');
});

test('public project descriptions and README links do not depend on fetching GitHub content', async ({ page }) => {
  const requests = [];
  await page.route('https://**/*', route => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto('projects/');
  const project = page.locator('#project-major-intel');
  await expect(project).toContainText('SQL');
  await expect(project.locator('a[href="https://github.com/wcx12/major-intel#readme"]')).toBeVisible();
  await project.locator('a[href*="major-intel/"]').first().click();
  await expect(page.locator('main h1')).toContainText(/major-intel/i);
  await expect(page.locator('main a[href="https://github.com/wcx12/major-intel"]:visible').first()).toBeVisible();
  await expect(page.locator('main a[href^="javascript:"]')).toHaveCount(0);
  expect(requests).toEqual([]);
});

test('copy code provides clipboard content and confirmation', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Clipboard permission automation is covered in Chromium only.');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(article);
  await page.locator('.code-copy').first().click();
  await expect(page.locator('.code-copy').first()).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('用户历史');
});
