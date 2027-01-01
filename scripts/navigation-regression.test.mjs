import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { profileData } from '../profile-data.js';
import { SITE } from './blog-content.mjs';
import { localRepos, staticPublications } from '../site-data.js';

const read = relative => fs.readFile(new URL('../' + relative, import.meta.url), 'utf8');
const config = JSON.parse(await read('research-config.json'));
const topics = config.interests.flatMap(interest => interest.children);
const posts = JSON.parse(await read('blog/posts.json'));
const motion = await read('site-motion.js');
const hrefs = (html, base) => [...html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map(match => new URL(match[1], base).href);
const main = html => html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';

test('identity and location retain the confirmed profile without an outdated employment label', () => {
  assert.equal(profileData.education.major.zh, '数据科学与大数据技术');
  assert.equal(profileData.education.major.en, 'Data Science and Big Data Technology');
  assert.equal(profileData.location.zh, '中国深圳');
  assert.equal(profileData.experience, undefined);
  assert.equal(profileData.currentWork, undefined);
  assert.equal(profileData.status, undefined);
});

for (const language of ['en', 'zh']) {
  const zh = language === 'zh';
  const prefix = zh ? 'zh/' : '';
  const base = SITE.url + '/' + prefix;
  const page = route => read(prefix + route + 'index.html');
  const home = await page('');
  const research = await page('research/');
  const projects = await page('projects/');

  test(language + ': home provides a static crawl path to every section, topic and publication', async () => {
    const all = hrefs(home, base);
    for (const route of ['research/', 'projects/', 'publications/', 'teaching/', 'resume/']) {
      assert.ok(all.includes(base + route), 'missing direct section link to ' + route);
    }
    assert.ok(all.includes(SITE.url + '/blog/'));
    assert.ok(all.some(href => href.startsWith('mailto:c2675668@gmail.com')));
    const researchIndex = hrefs(main(research), base + 'research/');
    for (const topic of topics) {
      assert.ok(researchIndex.includes(base + 'research/' + topic.id + '/'), 'unreachable topic ' + topic.id);
    }
    const publicationIndex = hrefs(main(await page('publications/')), base + 'publications/');
    for (const publication of staticPublications) {
      assert.ok(publicationIndex.includes(base + 'publications/' + publication.slug + '/'), publication.slug);
    }
  });

  test(language + ': selected works and recent writing link directly to their content', () => {
    const links = hrefs(main(home), base);
    const editions = new Map();
    for (const post of posts) {
      const key = post.translationKey || post.slug;
      if (post.lang === language || !editions.has(key)) editions.set(key, post);
    }
    const experiment = editions.get('tiger-semantic-id-codebook-capacity');
    const reading = [...editions.values()].filter(post => post !== experiment)
      .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2);
    const selected = [experiment, ...reading].filter(Boolean);
    assert.deepEqual(
      links.filter(url => url.startsWith(SITE.url + '/blog/posts/')),
      selected.map(post => SITE.url + '/blog/posts/' + post.slug + '/')
    );
    for (const url of [
      base + 'projects/major-intel/',
      base + 'publications/tf-vpr/',
      base + 'publications/synergistic-learning-active-learning/',
      base + 'research/generative-recommendation/',
      base + 'teaching/',
      base + 'research/point-cloud-registration/'
    ]) assert.ok(links.includes(url), 'missing primary work destination ' + url);
    for (const href of links) {
      assert.doesNotMatch(href, /^(?:javascript:|data:)|#research\/|#project-major-intel$/);
    }
  });

  test(language + ': the engineering index is curated and the personal campus link follows the language of the page', async () => {
    const links = hrefs(main(projects), base + 'projects/');
    const university = localRepos.find(project => project.name === 'university-island');
    const island = 'https://wcx12.github.io/university-island/' + (zh ? 'zh/index.html' : '');
    assert.equal(zh ? university.demo_url_zh : university.demo_url, island);
    assert.ok(hrefs(main(home), base).includes(island), island);
    assert.ok(!links.includes(island));
    assert.ok(links.includes(base + 'projects/major-intel/'));
    assert.match(projects, /id="project-major-intel"/);
    assert.doesNotMatch(projects, /data-evidence-key="repo:(?!major-intel")/);
    assert.match(await page('research/point-cloud-registration/'), /id="project-FusionTrack"/);
    assert.match(await page('projects/major-intel/'), /href="https:\/\/github.com\/wcx12\/major-intel#readme"/);
  });

  test(language + ': portfolio pages have a native skip link and reciprocal fixed language link', async () => {
    for (const route of [
      '', 'research/', 'projects/', 'projects/major-intel/', 'publications/', 'teaching/', 'resume/',
      ...topics.map(topic => 'research/' + topic.id + '/'),
      ...staticPublications.map(publication => 'publications/' + publication.slug + '/')
    ]) {
      const html = await page(route);
      assert.match(html, /<a\b[^>]*\bhref="#main-content"/, route);
      assert.match(html, /<main\b[^>]*\bid="main-content"/, route);
      const link = html.match(/<a\b[^>]*\bid="blogLangLink"[^>]*>/)?.[0];
      assert.ok(link, route);
      assert.ok(link.includes('hreflang="' + (zh ? 'en' : 'zh-CN') + '"'), route);
      assert.deepEqual(hrefs(link, base + route), [SITE.url + (zh ? '/' : '/zh/') + route]);
      assert.doesNotMatch(html, /@view-transition\s*\{[^}]*navigation:\s*auto|#research\/[\w-]+\/demo/);
    }
  });
}

test('page navigation does not trigger a second scroll or a shared work heading transition', async () => {
  assert.doesNotMatch(motion, /wcx12-work-transition|work-heading|viewTransitionName|\.scrollIntoView\(|\.scrollTo\(/);
  for (const file of ['site-motion.css', 'site-nav.css', 'assets/editorial.css', 'blog-src/assets/blog.css']) {
    assert.doesNotMatch(await read(file), /@view-transition|::view-transition|view-transition-name\s*:/, file);
  }
});

function followFragments(zh, route = '') {
  const base = SITE.url + (zh ? '/zh/' : '/') + route;
  const alternate = SITE.url + (zh ? '/' : '/zh/') + route;
  const link = { href: alternate };
  const handlers = new Map();
  const redirects = [];
  const location = { hash: '', replace: path => redirects.push(new URL(path, base).href) };
  const document = {
    documentElement: { lang: zh ? 'zh-CN' : 'en', dataset: {} },
    body: { classList: { contains: name => !route && name === 'editorial-home' } },
    querySelector: selector => selector === '#blogLangLink' ? link : null,
    querySelectorAll: () => [],
    addEventListener() {}
  };
  const window = { dispatchEvent() {}, addEventListener: (name, action) => handlers.set(name, action) };
  runInNewContext(motion, {
    URL, location, document, window, CustomEvent: class {},
    matchMedia: () => ({ matches: false, addEventListener() {} })
  });
  assert.deepEqual(redirects, []);
  return hash => {
    location.hash = hash;
    handlers.get('hashchange')();
    return { language: link.href, redirects: redirects.splice(0) };
  };
}

test('old home bookmarks resolve only to known local topics and existing figure anchors', () => {
  const illustrated = new Set(['vpr', 'point-cloud-registration', 'medical-image-analysis', 'generative-recommendation']);
  for (const zh of [false, true]) {
    const follow = followFragments(zh);
    const base = SITE.url + (zh ? '/zh/' : '/');
    for (const { id } of topics) {
      const path = 'research/' + id + '/';
      assert.deepEqual(follow('#' + path + 'demo').redirects, [base + path + (illustrated.has(id) ? '#figure' : '')]);
      assert.deepEqual(follow('#research/' + id).redirects, [base + path]);
    }
    assert.deepEqual(follow('#profile').redirects, [base + 'resume/']);
    assert.deepEqual(follow('#writing').redirects, [SITE.url + '/blog/']);
    assert.deepEqual(follow('#research/unknown/demo').redirects, [base + 'research/']);
    for (const hash of ['#main-content', '#figure', '#//example.org/', '#__proto__']) {
      assert.deepEqual(follow(hash).redirects, []);
    }
  }
});

test('switching languages retains work anchors and clears a previous anchor after native navigation', () => {
  for (const zh of [false, true]) {
    for (const [route, anchor] of [['projects/', '#project-major-intel'], ['projects/', '#my-work'], ['projects/major-intel/', '#mi-title'], ['research/point-cloud-registration/', '#project-FusionTrack'], ['research/vpr/', '#figure']]) {
      const follow = followFragments(zh, route);
      const target = SITE.url + (zh ? '/' : '/zh/') + route;
      assert.deepEqual(follow(anchor), { language: target + anchor, redirects: [] });
      assert.deepEqual(follow('#main-content'), { language: target, redirects: [] });
      assert.deepEqual(follow('#research/vpr/demo'), { language: target, redirects: [] });
    }
  }
});
