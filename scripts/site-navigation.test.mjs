import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { loadPosts } from './blog-content.mjs';
import { renderSiteHeader, navigationItems } from './site-navigation.mjs';

const read = file => fs.readFile(new URL(`../${file}`, import.meta.url), 'utf8');
const { posts: sourcePosts } = await loadPosts(fileURLToPath(new URL('../', import.meta.url)));

test('all navigation variants have identical primary order, control order, and native menu structure', () => {
  assert.deepEqual(navigationItems.map(item => item.en), ['Research', 'Engineering', 'Writing', 'Teaching', 'About']);
  assert.deepEqual(navigationItems.map(item => item.zh), ['研究', '工程', '写作', '教学', '关于我']);
  for (const language of ['en', 'zh']) for (const homepage of [true, false]) for (const fixedLanguage of [true, false]) {
    const html = renderSiteHeader({ language, homepage, fixedLanguage, link: route => `/${route}`, languageControl: '<a id="testLanguage" href="/zh/">中文</a>' });
    const links = [...html.matchAll(/class="site-nav-link"[^>]*>([^<]+)<\/a>/g)].map(match => match[1]);
    assert.deepEqual(links, navigationItems.map(item => item[language]));
    assert.equal((html.match(/<nav /g) || []).length, 1);
    assert.match(html, /<details class="site-menu [^"]+" open>/);
    assert.match(html, /<summary class="site-menu-toggle /);
    assert.ok(html.indexOf('<select') < html.indexOf('id="testLanguage"'));
    assert.doesNotMatch(html, /undefined|openCommand|blogDraftStudioLink/);
    const prefix = language === 'zh' ? '/zh/' : '/';
    assert.ok(html.includes('href="' + prefix + 'index.html"'));
    const routes = [...html.matchAll(/class="site-nav-link"[^>]*href="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(routes, ['research', 'projects', 'blog', 'teaching', 'resume'].map(path =>
      (path === 'blog' ? '/' : prefix) + path + '/index.html'));
  }
});

test('translated writing pages update the brand label and use both language routes for teaching', () => {
  const html = renderSiteHeader({ fixedLanguage: false, link: route => route, languageControl: '' });
  assert.match(html, /class="blog-brand"[^>]*data-blog-nav-en="index.html" data-blog-nav-zh="zh\/index.html"[^>]*data-blog-i18n-aria="nav_brand"/);
  assert.match(html, /data-site-section="teaching"[^>]*data-blog-nav-en="teaching\/index.html" data-blog-nav-zh="zh\/teaching\/index.html" data-blog-i18n="nav_teaching"/);
});

test('the active page is a semantic attribute and never changes link text', () => {
  const html = renderSiteHeader({ link: route => route, languageControl: '', current: section => section === 'projects' ? ' aria-current="page"' : '' });
  assert.equal((html.match(/aria-current=/g) || []).length, 1);
  assert.match(html, /href="projects\/index.html" aria-current="page">Engineering<\/a>/);
});

test('every generated surface loads the same navigation stylesheet after page styles', async () => {
  const files = ['index.html', 'zh/index.html', 'research/index.html', 'projects/index.html', 'publications/index.html', 'resume/index.html',
    'zh/research/index.html', 'zh/projects/index.html', 'zh/publications/index.html', 'zh/resume/index.html',
    'teaching/index.html', 'zh/teaching/index.html',
    'blog/index.html', 'blog/archive/index.html', 'blog/drafts/index.html',
    'projects/major-intel/index.html', 'zh/projects/major-intel/index.html',
    'research/point-cloud-registration/index.html', 'zh/research/vpr/index.html',
    ...sourcePosts.map((post) => `blog/posts/${post.slug}/index.html`)];
  for (const file of files) {
    const html = await read(file);
    assert.equal((html.match(/<header class="[^"]*site-header"/g) || []).length, 1, file);
    const sheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]);
    const navIndex = sheets.findIndex(sheet => /site-nav\.css\?v=[a-f0-9]{12}$/.test(sheet));
    assert.ok(navIndex >= 0, file);
    for (const [index, sheet] of sheets.entries()) {
      if (/(?:styles|content|blog)\.css\?/.test(sheet)) assert.ok(index < navIndex, file);
    }
    const header = html.match(/<header class="[^"]*site-header">[\s\S]*?<\/header>/)?.[0];
    assert.equal((header.match(/class="site-nav-link"/g) || []).length, 5, file);
    assert.doesNotMatch(header, /openCommand|blogDraftStudioLink/, file);
  }
});

test('the shared navigation is usable on both the homepage and content pages, without a second command menu', async () => {
  for (const file of ['index.html', 'zh/index.html', 'projects/index.html', 'zh/research/index.html']) {
    const html = await read(file);
    assert.match(html, /<script\b[^>]*src="[^"]*blog\/assets\/blog\.js\?v=[a-f0-9]{12}"/);
    assert.match(html, /id="blogLangLink"/);
    assert.match(html, /<select\b[^>]*id="blogThemeSelect"[^>]*aria-label="[^"]+"/);
    assert.match(html, /<nav\b[^>]*aria-label="(?:Primary navigation|主导航)"/);
    assert.doesNotMatch(html, /openCommand|utilityMenuPanel|command-row|role="combobox"/);
  }
});

test('the common menu follows the responsive breakpoint and closes on focus departure, Escape or outside click', async () => {
  const source = await read('blog-src/assets/blog.js');
  assert.match(source, /matchMedia\('\(min-width: 1024px\)'\)/);
  assert.match(source, /addEventListener\('focusout'/);
  assert.match(source, /addEventListener\('pointerdown'/);
  assert.match(source, /event\.key !== 'Escape'[\s\S]*?setBlogMenuOpen\(false\);[\s\S]*?blogMenuToggle\?\.focus\(\)/);
  const css = await read('site-nav.css');
  assert.match(css, /max-width:\s*1023px/);
  assert.match(css, /scrollbar-gutter:\s*stable/);
  assert.match(css, /\.site-menu-toggle\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /\.site-navigation\s*\{[^}]*max-height:\s*calc\([^)]*100dvh[^)]*\)[^}]*overflow:\s*auto/);
  assert.match(css, /\[hidden\][^{]*\{[^}]*display:\s*none\s*!important/);
});

test('current navigation identifies the document or parent section irrespective of the active illustration', async () => {
  for (const prefix of ['', 'zh/']) {
    for (const [route, section, current] of [
      ['', null, null],
      ['projects/', 'projects', 'page'],
      ['projects/major-intel/', 'projects', 'location'],
      ['research/', 'research', 'page'],
      ['research/vpr/', 'research', 'location'],
      ['publications/', 'research', 'location'],
      ['publications/tf-vpr/', 'research', 'location'],
      ['teaching/', 'teaching', 'page'],
      ['resume/', 'profile', 'page']
    ]) {
      const html = await read(prefix + route + 'index.html');
      const header = html.match(/<header class="[^"]*site-header">([\s\S]*?)<\/header>/)[1];
      const active = [...header.matchAll(/<a\b[^>]*data-site-section="([^"]+)"[^>]*aria-current="([^"]+)"/g)].map(match => match.slice(1));
      assert.deepEqual(active, section ? [[section, current]] : [], prefix + route);
    }
  }
});
