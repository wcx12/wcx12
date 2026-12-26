import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { localRepos, staticPublications } from '../site-data.js';
import { homepageSeo } from '../homepage-i18n.js';
import { profileData } from '../profile-data.js';
import { SITE, loadPosts, slugify } from './blog-content.mjs';
import { deriveBlogDiscovery, postTranslationKey, selectLanguagePosts } from './blog-discovery.mjs';
import { blogArchiveBody, blogIndexBody } from './build-blog.mjs';
import {
  PUBLICATION_STATUS_LABELS,
  REPOSITORY_STAGE_LABELS,
  assignedResearchIds,
  classifyResearchTopic,
  compareRepositoriesByRelevance,
  compareResearchTopics,
  publicationStatusKey,
  publicationStatusLabel,
  repositoryStageKey,
  repositoryStageLabel
} from './portfolio-ranking.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const researchConfig = JSON.parse(await fs.readFile(path.join(rootDir, 'research-config.json'), 'utf8'));
const researchChildren = researchConfig.interests.flatMap((interest) => interest.children);
const { posts: sourcePosts } = await loadPosts(rootDir);
const publishedSlugs = new Set(sourcePosts.map((post) => post.slug));
const tigerReading = sourcePosts.find((post) => post.slug === 'tiger-generative-retrieval-reading');
const writingSystem = sourcePosts.find((post) => post.slug === 'building-a-research-writing-system');

function researchRoute(language, suffix = '') {
  return `${language === 'zh' ? 'zh/' : ''}research/${suffix}`;
}

function resumeRoute(language) {
  return `${language === 'zh' ? 'zh/' : ''}resume/`;
}

function publicationsRoute(language) {
  return `${language === 'zh' ? 'zh/' : ''}publications/`;
}

function publicationRoute(language, publication) {
  return `${publicationsRoute(language)}${publication.slug}/`;
}

function projectsRoute(language) {
  return `${language === 'zh' ? 'zh/' : ''}projects/`;
}

const staticRoutes = ['en', 'zh'].flatMap((language) => [
  resumeRoute(language),
  researchRoute(language),
  ...researchChildren.map((child) => researchRoute(language, `${child.id}/`)),
  projectsRoute(language),
  `${projectsRoute(language)}major-intel/`,
  publicationsRoute(language),
  ...staticPublications.map((publication) => publicationRoute(language, publication))
]);

const staticRouteFiles = staticRoutes.map((route) => path.join(rootDir, route, 'index.html'));

async function walk(dir, predicate) {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(absolute, predicate));
    else if (entry.isFile() && predicate(absolute)) files.push(absolute);
  }
  return files;
}

function matches(source, pattern) {
  return [...source.matchAll(pattern)];
}

function assertBlogHints(source, expectedCounts, label) {
  const counts = {};
  for (const [html, attributes, content] of matches(source, /<details\b([^>]*\bclass="blog-hint"[^>]*)>([\s\S]*?)<\/details>/g)) {
    assert.doesNotMatch(attributes, /\s(?:open|hidden)(?:\s|=|$)/, `${label}: hints must start collapsed, not hidden`);
    const summary = content.match(/^<summary\b([^>]*)>([\s\S]*?)<\/summary>/);
    assert.ok(summary, `${label}: hint must have a native clickable summary`);
    assert.match(summary[1], /aria-label="About this area"/);
    assert.match(summary[1], /title="About this area"/);
    assert.match(summary[1], /data-blog-i18n-title="hint_summary"/);
    assert.match(summary[1], /data-blog-i18n-aria="hint_summary"/);
    assert.match(summary[2], /class="blog-hint-label" data-blog-i18n="hint_summary">About this area<\/span>/);
    assert.match(summary[2], /class="blog-hint-icon" aria-hidden="true">i<\/span>/);
    const paragraph = html.match(/<p data-blog-i18n="(hint_[a-z_]+)">([^<]+)<\/p>/);
    assert.ok(paragraph, `${label}: hint must retain localized explanatory text`);
    assert.doesNotMatch(paragraph[2], /^\s*(?:undefined|null)?\s*$/);
    counts[paragraph[1]] = (counts[paragraph[1]] || 0) + 1;
  }
  assert.deepEqual(counts, expectedCounts, `${label}: every available region must retain its hint`);
}

function escapeHtml(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function evidenceRecords(source) {
  return matches(source, /(<article\b[^>]*data-evidence-key="([^"]+)"[^>]*>[\s\S]*?<\/article>)/g)
    .map(([, html, key]) => ({ html, key }));
}

function expectedTopicEvidence(child, language = 'en') {
  return [
    ...localRepos
      .filter((repo) => assignedResearchIds(repo, researchConfig.repoAssignments, researchChildren.map((item) => item.id)).includes(child.id))
      .map((repo) => ({ type: 'SoftwareSourceCode', key: `repo:${repo.name}`, value: repo })),
    ...staticPublications
      .filter((publication) => new Set([...(publication.interests || []), ...(researchConfig.paperAssignments[publication.title] || [])]).has(child.id))
      .map((publication) => ({ type: 'ScholarlyArticle', key: `paper:${publication.doi}`, value: publication })),
    ...selectLanguagePosts(sourcePosts, language)
      .filter((post) => post.research.includes(child.id))
      .map((post) => ({ type: 'BlogPosting', key: `post:${post.slug}`, value: post }))
  ];
}

function blogVariants(source) {
  return matches(source, /<(?:a|li)\b[^>]*data-post-group="([^"]+)"[^>]*>/g).map(([tag, group]) => ({
    group,
    language: tag.match(/data-post-lang="([^"]+)"/)?.[1],
    hidden: /\shidden(?:\s|>)/.test(tag)
  }));
}

function jsonLdFor(source) {
  const blocks = matches(source, /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)
    .map(([, json]) => JSON.parse(json));
  assert.ok(blocks.length, 'missing JSON-LD script');
  return blocks.length === 1 ? blocks[0] : { '@graph': blocks.flatMap(block => block['@graph'] || [block]) };
}

function graphNode(metadata, type) {
  const nodes = metadata['@graph'] || [metadata];
  return nodes.find((node) => node['@type'] === type);
}

function linkHref(source, relation, hreflang = '') {
  const tags = matches(source, /<link\b[^>]*>/gi).map(([tag]) => tag);
  const tag = tags.find((value) => new RegExp(`rel="${relation}"`, 'i').test(value)
    && (!hreflang || new RegExp(`hreflang="${hreflang}"`, 'i').test(value)));
  return tag?.match(/href="([^"]+)"/i)?.[1] || '';
}

function evidenceKeyFromSchema(item) {
  if (['SoftwareSourceCode', 'LearningResource', 'CreativeWork'].includes(item['@type'])) return `repo:${item.name}`;
  if (item['@type'] === 'ScholarlyArticle') return `paper:${item.identifier?.value}`;
  if (item['@type'] === 'BlogPosting') {
    const slug = new URL(item.url).pathname.split('/').filter(Boolean).at(-1);
    return `post:${slug}`;
  }
  return '';
}

function expectedRepositorySchemaType(repo) {
  const stageKey = repositoryStageKey(repo);
  if (stageKey === 'teaching_materials' || stageKey === 'coursework') return 'LearningResource';
  if (stageKey === 'planning') return 'CreativeWork';
  return 'SoftwareSourceCode';
}

function metaContent(source, property) {
  const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return source.match(new RegExp(`<meta\\s+(?:property|name)="${escaped}"\\s+content="([^"]*)"`, 'i'))?.[1] || '';
}

function structuredImageUrl(metadata) {
  const nodes = metadata['@graph'] || [metadata];
  for (const node of nodes) {
    const image = node.primaryImageOfPage || node.image;
    if (typeof image === 'string') return image;
    if (image?.url) return image.url;
  }
  return '';
}

async function expectedAssetVersion() {
  const { posts } = await loadPosts(rootDir);
  const files = [
    'site-tokens.css',
    'content.css',
    'site-nav.css',
    'site-motion.css',
    'site-motion.js',
    'theme-init.js',
    'homepage-i18n.js',
    'site-data.js',
    'profile-data.js',
    'scripts/landing.mjs',
    'scripts/research-figures.mjs',
    'scripts/project-story.mjs',
    'assets/alignment.js',
    'assets/cv.css',
    'assets/editorial.css',
    'assets/figures.css',
    'assets/figures.js',
    'assets/project-story.css',
    'assets/project-story.js',
    'assets/reading.css',
    'blog-src/assets/blog.css',
    'blog-src/assets/blog.js',
    'blog-src/assets/cover-drawings.js',
    'blog-src/assets/draft-studio.js',
    'blog-src/assets/private-notes.js',
    'blog-src/assets/private-notes-api.js',
    'blog-src/assets/private-notes.css',
    'scripts/notes-studio-shell.mjs',
    'node_modules/markdown-it/dist/markdown-it.min.js',
    'node_modules/js-yaml/dist/js-yaml.min.js',
    'node_modules/katex/dist/katex.min.css',
    'node_modules/katex/dist/katex.min.js',
    'node_modules/katex/dist/contrib/auto-render.min.js',
    'research-config.json',
    'resume.md',
    'resume.zh.md',
    'scripts/blog-content.mjs',
    'scripts/blog-discovery.mjs',
    'scripts/portfolio-ranking.js',
    'scripts/research-config-schema.js',
    'scripts/build-blog.mjs',
    'scripts/site-navigation.mjs',
    ...posts.map((post) => path.relative(rootDir, post.sourcePath).replace(/\\/g, '/'))
  ].sort((left, right) => left < right ? -1 : left > right ? 1 : 0);
  const hash = createHash('sha256');
  for (const relativePath of files) {
    hash.update(relativePath);
    hash.update('\0');
    const content = await fs.readFile(path.join(rootDir, relativePath), 'utf8');
    hash.update(content.replace(/\r\n?/g, '\n'));
    hash.update('\0');
  }
  hash.update(await fs.readFile(path.join(rootDir, 'assets/bunny.bin')));
  return hash.digest('hex').slice(0, 12);
}

test('site build protects generated output with rollback before destructive work', async () => {
  const source = await fs.readFile(path.join(rootDir, 'scripts', 'build-blog.mjs'), 'utf8');
  const mainSource = source.slice(source.indexOf('async function main()'));
  const backupIndex = mainSource.indexOf('await createGeneratedSiteBackup()');
  const clearIndex = mainSource.indexOf('await clearGeneratedDirectories()');
  assert.ok(backupIndex >= 0, 'build must create a generated-site backup');
  assert.ok(clearIndex > backupIndex, 'backup must complete before generated directories are cleared');
  assert.match(mainSource, /catch \(buildError\)[\s\S]*?await restoreGeneratedSite\(backup\)/);
  assert.match(source, /const generatedDirectories = \['blog', 'projects', 'resume', 'research', 'publications', 'zh'\]/);
  assert.match(source, /'blog-src\/assets\/blog\.css'[\s\S]*?'node_modules\/katex\/dist\/katex\.min\.css'/);
});

test('public HTML has stable document structure and valid JSON-LD', async () => {
  const pages = [
    path.join(rootDir, 'index.html'),
    path.join(rootDir, 'zh', 'index.html'),
    path.join(rootDir, '404.html'),
    path.join(rootDir, 'resume', 'index.html'),
    ...staticRouteFiles,
    ...await walk(path.join(rootDir, 'blog'), (file) => file.endsWith('.html'))
  ];

  assert.ok(pages.length >= 4, 'expected homepage, 404, resume, and blog pages');
  for (const file of pages) {
    const source = await fs.readFile(file, 'utf8');
    const relative = path.relative(rootDir, file).replace(/\\/g, '/');
    assert.match(source, /<html\s+[^>]*lang="(?:en|zh-CN)"/i, `${relative}: missing valid document language`);
    assert.equal(matches(source, /<h1\b/gi).length, 1, `${relative}: expected exactly one h1`);
    assert.match(source, /http-equiv="Content-Security-Policy"/i, `${relative}: missing CSP`);
    assert.match(source, /<meta\s+name="referrer"\s+content="strict-origin-when-cross-origin"\s*\/>/i, `${relative}: missing referrer policy`);

    if (relative !== '404.html') {
      assert.match(source, /<link\s+rel="canonical"/i, `${relative}: missing canonical URL`);
      assert.match(source, /class="skip-link"[^>]+href="#main-content"/i, `${relative}: missing skip link`);
      assert.match(source, /<main\s+[^>]*id="main-content"/i, `${relative}: missing main target`);
      assert.doesNotMatch(source, /fonts\.(?:googleapis|gstatic)\.com/i, `${relative}: external font dependency returned`);
      const fontPreloads = matches(source, /<link\b[^>]*rel="preload"[^>]*as="font"[^>]*>/gi);
      assert.equal(fontPreloads.length, 1, `${relative}: only the primary UI font should be preloaded`);
      assert.match(fontPreloads[0][0], /newsreader-latin\.woff2[^>]*type="font\/woff2"[^>]*crossorigin/i, `${relative}: primary font preload is incomplete`);
      assert.doesNotMatch(source, /script-src[^;"]*'unsafe-inline'/i, `${relative}: executable inline scripts must stay disabled`);
    } else {
      assert.match(source, /name="robots"\s+content="noindex,follow"/i, '404 must not be indexed');
    }

    for (const [, json] of matches(source, /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
      assert.doesNotThrow(() => JSON.parse(json), `${relative}: invalid JSON-LD`);
    }
  }
});

test('shared content navigation keeps visible labels in accessible names', async () => {
  for (const relativePath of ['index.html', 'zh/index.html', 'blog/index.html', 'research/index.html', 'resume/index.html', 'zh/research/index.html', 'zh/projects/major-intel/index.html']) {
    const source = await fs.readFile(path.join(rootDir, relativePath), 'utf8');
    assert.match(source, /<details class="site-menu blog-menu" open>[\s\S]*?<summary class="site-menu-toggle blog-menu-toggle"[^>]+>[^<]+<\/summary>/);
    assert.doesNotMatch(source.match(/<summary class="site-menu-toggle blog-menu-toggle"[\s\S]*?<\/summary>/)?.[0] || '', /aria-label=/);
    const siteNav = source.match(/<nav id="blogSiteNav"[\s\S]*?<\/nav>/)?.[0] || '';
    assert.ok(siteNav, `${relativePath}: missing shared navigation`);
    assert.doesNotMatch(siteNav, /<a\b[^>]*aria-label=/, `${relativePath}: visible nav links must name themselves`);
    if (!relativePath.startsWith('zh/')) {
      assert.match(siteNav, />Blog<\/a>/, `${relativePath}: blog navigation label drifted`);
      assert.match(siteNav, />Resume<\/a>/, `${relativePath}: resume navigation label drifted`);
      assert.doesNotMatch(siteNav, />(?:Writing|Profile)<\/a>/);
    }
    assert.doesNotMatch(siteNav.match(/<a id="blogLangLink"[\s\S]*?<\/a>/)?.[0] || '', /aria-label=/);
  }
});

test('content pages restore visible focus in forced-color mode', async () => {
  const source = await fs.readFile(path.join(rootDir, 'blog', 'assets', 'blog.css'), 'utf8');
  assert.match(source, /@media \(forced-colors: active\)[\s\S]*?:where\(a, button, input, select, textarea, summary, \[tabindex\]\):focus-visible[\s\S]*?outline:\s*3px solid Highlight !important/);
});

test('404 is a bilingual, script-free recovery page', async () => {
  const source = await fs.readFile(path.join(rootDir, '404.html'), 'utf8');
  assert.match(source, /<span lang="zh-CN">页面未找到。<\/span>/);
  assert.match(source, /<p class="zh-copy" lang="zh-CN">/);
  for (const href of ['/wcx12/', '/wcx12/research/', '/wcx12/projects/', '/wcx12/blog/']) {
    assert.ok(source.includes(`href="${href}"`), `404 is missing ${href}`);
  }
  assert.match(source, /nav a \{[^}]*min-height:\s*44px/s);
  assert.match(source, /img-src 'self'/);
  assert.match(source, /@media \(forced-colors: active\)[\s\S]*?a:focus-visible \{[^}]*outline:\s*3px solid Highlight/);
  assert.doesNotMatch(source, /<script\b/i);
  assert.doesNotMatch(source, /font-size:\s*clamp\([^)]*vw/i);
});

test('all generated local links and assets resolve inside the published tree', async () => {
  const pages = [
    path.join(rootDir, 'index.html'),
    path.join(rootDir, '404.html'),
    path.join(rootDir, 'resume', 'index.html'),
    ...await walk(path.join(rootDir, 'research'), (file) => file.endsWith('.html')),
    ...await walk(path.join(rootDir, 'projects'), (file) => file.endsWith('.html')),
    ...await walk(path.join(rootDir, 'publications'), (file) => file.endsWith('.html')),
    ...await walk(path.join(rootDir, 'zh'), (file) => file.endsWith('.html')),
    ...await walk(path.join(rootDir, 'blog'), (file) => file.endsWith('.html'))
  ];

  for (const file of pages) {
    const source = await fs.readFile(file, 'utf8');
    const relative = path.relative(rootDir, file).replace(/\\/g, '/');
    for (const [, attribute, rawValue] of matches(source, /\b(href|src)="([^"]+)"/gi)) {
      if (/^(?:https?:|mailto:|tel:|data:|#|\/\/)/i.test(rawValue)) continue;
      const cleanValue = decodeURIComponent(rawValue.split(/[?#]/, 1)[0]);
      if (!cleanValue) continue;
      let target = cleanValue.startsWith('/wcx12/')
        ? path.resolve(rootDir, cleanValue.slice('/wcx12/'.length))
        : path.resolve(path.dirname(file), cleanValue);
      if (cleanValue.startsWith('/') && !cleanValue.startsWith('/wcx12/')) {
        assert.fail(`${relative}: unsupported root-absolute ${attribute} target ${rawValue}`);
      }
      if (/[\\/]$/.test(cleanValue)) target = path.join(target, 'index.html');
      const withinRoot = path.relative(rootDir, target);
      assert.ok(withinRoot && !withinRoot.startsWith('..') && !path.isAbsolute(withinRoot), `${relative}: ${attribute} escapes the published tree: ${rawValue}`);
      const exists = await fs.stat(target).then(() => true, () => false);
      assert.ok(exists, `${relative}: missing local ${attribute} target ${rawValue}`);
    }
  }
});

test('major pages use representative social cards in metadata and structured data', async () => {
  const cases = [
    ['index.html', '/assets/og-home.png'],
    ['zh/index.html', '/assets/og-home-zh.png'],
    ['blog/index.html', '/assets/og-blog.png'],
    ['resume/index.html', '/assets/og-profile.png'],
    ['zh/resume/index.html', '/assets/og-profile-zh.png'],
    ['research/index.html', '/assets/og-research.png'],
    ['zh/research/index.html', '/assets/og-research-zh.png'],
    ['projects/index.html', '/assets/og-projects.png'],
    ['zh/projects/index.html', '/assets/og-projects-zh.png'],
    ['publications/index.html', '/assets/og-publications.png'],
    ['zh/publications/index.html', '/assets/og-publications-zh.png'],
    ['blog/posts/building-a-research-writing-system/index.html', '/blog/posts/building-a-research-writing-system/media/social-card.png']
  ].filter(([relative]) => {
    const slug = relative.match(/^blog\/posts\/([^/]+)\/index\.html$/)?.[1];
    return !slug || publishedSlugs.has(slug);
  });
  const socialImages = new Set();

  for (const [relative, expectedSuffix] of cases) {
    const source = await fs.readFile(path.join(rootDir, relative), 'utf8');
    const socialImage = metaContent(source, 'og:image');
    const twitterImage = metaContent(source, 'twitter:image');
    const socialAlt = metaContent(source, 'og:image:alt');
    assert.ok(socialImage.endsWith(expectedSuffix) || new URL(socialImage).pathname.endsWith(expectedSuffix), `${relative}: wrong social card`);
    assert.equal(twitterImage, socialImage, `${relative}: Open Graph and Twitter cards differ`);
    assert.ok(socialAlt.trim(), `${relative}: social card needs alternative text`);
    assert.equal(metaContent(source, 'twitter:image:alt'), socialAlt, `${relative}: social card alt text differs`);
    assert.equal(structuredImageUrl(jsonLdFor(source)), socialImage, `${relative}: structured image differs from visible metadata`);
    socialImages.add(new URL(socialImage).pathname);

    const imageUrl = new URL(socialImage);
    const relativeImage = decodeURIComponent(imageUrl.pathname.replace(/^\/wcx12\//, ''));
    const image = await fs.readFile(path.join(rootDir, relativeImage));
    assert.equal(image.subarray(1, 4).toString('ascii'), 'PNG', `${relative}: social card is not a PNG`);
    assert.equal(image.readUInt32BE(16), 1200, `${relative}: social card width must be 1200`);
    assert.equal(image.readUInt32BE(20), 630, `${relative}: social card height must be 630`);
  }

  assert.equal(socialImages.size, cases.length, 'major page types must not reuse one generic social card');
});

test('all executable and stylesheet assets share the current release version', async () => {
  const version = await expectedAssetVersion();
  const pages = [
    path.join(rootDir, 'index.html'),
    path.join(rootDir, 'zh', 'index.html'),
    path.join(rootDir, 'resume', 'index.html'),
    ...staticRouteFiles,
    ...await walk(path.join(rootDir, 'blog'), (file) => file.endsWith('.html'))
  ];

  for (const file of pages) {
    const source = await fs.readFile(file, 'utf8');
    const relative = path.relative(rootDir, file).replace(/\\/g, '/');
    const localAssets = [
      ...matches(source, /<link\b[^>]+href="([^"]+\.(?:css))(?:\?([^"]*))?"[^>]*>/gi),
      ...matches(source, /<script\b[^>]+src="([^"]+\.(?:js))(?:\?([^"]*))?"[^>]*><\/script>/gi)
    ];
    assert.ok(localAssets.length >= 2, `${relative}: expected versioned local assets`);
    for (const [, assetPath, query = ''] of localAssets) {
      if (/^(?:https?:)?\/\//i.test(assetPath)) continue;
      const parameters = new URLSearchParams(query);
      assert.equal(parameters.get('v'), version, `${relative}: ${assetPath} has a stale or missing release version`);
    }
  }
});

test('single-post blog avoids duplicate discovery sections', async () => {
  const posts = sourcePosts;
  if (posts.length !== 1) return;
  const source = await fs.readFile(path.join(rootDir, 'blog', 'index.html'), 'utf8');
  assert.doesNotMatch(source, /section_featured_title/, 'one post should not be repeated in a featured section');
  assert.doesNotMatch(source, /id="blogSearch"/, 'search should wait until there is useful content breadth');
  assert.doesNotMatch(source, /data-blog-i18n="stat_search"/, 'hidden search must not be advertised as ready');
  assert.doesNotMatch(source, /class="blog-stat-grid"/, 'single-post blog should lead directly into its only article');
  assert.match(source, /class="blog-section blog-latest-section"/, 'the only article should remain immediately discoverable');
  assert.doesNotMatch(source, /class="blog-hero-actions"|href="archive\//, 'single-post mode must not duplicate its only discovery route');
  assert.equal((source.match(/class="blog-card"/g) || []).length, 1, 'the only article must appear exactly once');
  const articleSource = await fs.readFile(path.join(rootDir, 'blog', 'posts', posts[0].slug, 'index.html'), 'utf8');
  assert.doesNotMatch(articleSource, /href="\.\.\/\.\.\/tags\//, 'single-use tags should not lead to thin collection pages');
  for (const tag of posts[0].tags) assert.ok(articleSource.includes(`<span class="blog-tag">${escapeHtml(tag)}</span>`));
  assert.doesNotMatch(articleSource, /class="blog-prev-next"/, 'an only article must not end with an empty post-navigation control');
  const sitemapSource = await fs.readFile(path.join(rootDir, 'sitemap.xml'), 'utf8');
  assert.doesNotMatch(sitemapSource, /\/blog\/(?:archive|tags)\//, 'thin discovery pages must stay out of the sitemap');
});

test('generated blog discovery keeps one language fallback per article and accurate tag entries', async () => {
  const displayPosts = selectLanguagePosts(sourcePosts, 'en');
  const discovery = deriveBlogDiscovery(displayPosts);
  const feed = JSON.parse(await fs.readFile(path.join(rootDir, 'blog/posts.json'), 'utf8'));
  assert.deepEqual(feed.map((post) => post.slug).sort(), sourcePosts.map((post) => post.slug).sort(), 'blog feed must match published Markdown sources');
  for (const [file, expected] of [['blog/index.html', displayPosts.slice(0, 6)], ['blog/archive/index.html', displayPosts]]) {
    const source = await fs.readFile(path.join(rootDir, file), 'utf8');
    const variants = blogVariants(source);
    const visible = variants.filter((item) => !item.hidden);
    assert.equal(visible.length, expected.length, `${file}: incorrect no-JS article count`);
    assert.equal(new Set(visible.map((item) => item.group)).size, expected.length, `${file}: duplicated article group`);
    for (const post of expected) {
      const key = postTranslationKey(post);
      assert.equal(visible.find((item) => item.group === key)?.language, post.lang, `${file}: English-first fallback selected the wrong variant`);
      assert.equal(variants.filter((item) => item.group === key).length, sourcePosts.filter((item) => postTranslationKey(item) === key).length, `${file}: alternate article variant was lost`);
      if (post.lang === 'zh') assert.match(source, /Chinese original/, `${file}: Chinese-only writing must be labelled as original`);
    }
    if (file === 'blog/index.html') {
      assert.doesNotMatch(source, /<h2[^>]*data-blog-i18n="section_featured_title"/, 'featured articles must not duplicate latest cards');
      const links = matches(source, /href="tags\/([^"]+)\/"/g).map(([, slug]) => slug);
      assert.deepEqual(links.sort(), discovery.activeTagEntries.map(([tag]) => slugify(tag)).sort());
      if (displayPosts.length >= 3) assert.ok(source.includes(`<strong>${links.length}</strong> <span data-blog-i18n="stat_topics">`), 'tag statistic must count available entry points');
    }
  }
});

test('generated article routes exactly match the published source collection', async () => {
  const generated = await walk(path.join(rootDir, 'blog', 'posts'), (file) => file.endsWith('index.html'));
  assert.deepEqual(
    generated.map((file) => path.relative(rootDir, file).replace(/\\/g, '/')).sort(),
    sourcePosts.map((post) => `blog/posts/${post.slug}/index.html`).sort(),
    'published sources require generated pages, and withdrawn sources must not leave public pages'
  );
});

test('editorial styles are shared and page-specific reading assets are scoped to the right routes', async () => {
  const pages = [
    path.join(rootDir, 'index.html'),
    path.join(rootDir, 'zh/index.html'),
    ...staticRouteFiles,
    ...await walk(path.join(rootDir, 'blog'), (file) => file.endsWith('.html'))
  ];
  for (const file of pages) {
    const source = await fs.readFile(file, 'utf8');
    const relative = path.relative(rootDir, file).replace(/\\/g, '/');
    assert.match(source, /href="(?:\.\.\/)*content\.css\?v=[a-f0-9]{12}"/, `${relative}: compact shared stylesheet is missing`);
    assert.match(source, /href="(?:\.\.\/)*assets\/editorial\.css\?v=[a-f0-9]{12}"/, `${relative}: editorial stylesheet is missing`);
    const scopedAssets = [
      ['reading.css', relative.startsWith('blog/') && !relative.startsWith('blog/drafts/')],
      ['cv.css', /^(?:zh\/)?resume\//.test(relative)],
      ['project-story.css', /^(?:zh\/)?projects\/major-intel\//.test(relative)],
      ['figures.css', source.includes('data-research-figure=')]
    ];
    for (const [asset, expected] of scopedAssets) {
      assert.equal(source.includes('assets/' + asset + '?v='), expected, `${relative}: unexpected loading state for ${asset}`);
    }
    assert.doesNotMatch(source, /href="(?:\.\.\/)*styles\.css\?v=/, `${relative}: homepage stylesheet must not leak into content routes`);
    assert.match(source, /<details class="site-menu blog-menu" open>/, `${relative}: desktop navigation must remain available without JavaScript`);
  }
});

test('home and content templates load one shared theme and font source', async () => {
  const [editorialStyles, contentStyles] = await Promise.all([
    fs.readFile(path.join(rootDir, 'assets', 'editorial.css'), 'utf8'),
    fs.readFile(path.join(rootDir, 'content.css'), 'utf8')
  ]);
  const tokens = await fs.readFile(path.join(rootDir, 'site-tokens.css'), 'utf8');
  const rules = matches(tokens, /(:root(?:\[[^\]]+\])?(?:,\s*:root(?:\[[^\]]+\])?)*)\s*\{([^}]*)\}/g);
  for (const selector of [':root', ':root[data-theme="warm"]', ':root[data-theme="mono"]']) {
    const body = rules.filter(([, selectors]) => selectors.split(/,\s*/).includes(selector))
      .map(([, , declarations]) => declarations).join('\n');
    for (const property of ['--paper', '--ink', '--accent', '--rule']) {
      assert.equal(matches(body, new RegExp(property + '\\s*:', 'g')).length, 1,
        `${selector} must define ${property} exactly once in shared styles`);
    }
  }
  for (const style of [contentStyles, editorialStyles]) {
    assert.doesNotMatch(style, /@font-face|:root(?:\[[^\]]+\])?\s*\{/);
  }
  const faces = matches(tokens, /@font-face\s*\{([^}]*)\}/g);
  for (const file of ['space-grotesk-latin.woff2', 'jetbrains-mono-latin.woff2', 'newsreader-latin.woff2']) {
    assert.equal(faces.filter(([, body]) => body.includes(file)).length, 1, file + ' must be declared once');
  }
  for (const file of ['index.html', 'zh/index.html', 'blog/index.html', 'resume/index.html']) {
    assert.match(await fs.readFile(path.join(rootDir, file), 'utf8'), /href="(?:\.\.\/)*site-tokens\.css\?v=[a-f0-9]{12}"/);
  }
});

test('blog presents the agreed fieldnotes identity', async () => {
  const indexSource = await fs.readFile(path.join(rootDir, 'blog', 'index.html'), 'utf8');
  const clientSource = await fs.readFile(path.join(rootDir, 'blog-src', 'assets', 'blog.js'), 'utf8');
  const styleSource = await fs.readFile(path.join(rootDir, 'blog-src', 'assets', 'blog.css'), 'utf8');
  assert.match(indexSource, />Research Fieldnotes<\/h1>/);
  assert.match(indexSource, /class="blog-hero-author"[\s\S]*?href="\.\.\/resume\/"[^>]*rel="author"[^>]*>Chenxu Wang<\/a>/);
  assert.match(indexSource, /data-blog-nav-en="\.\.\/research\/" data-blog-nav-zh="\.\.\/zh\/research\/"/);
  assert.match(indexSource, /data-blog-nav-en="\.\.\/resume\/" data-blog-nav-zh="\.\.\/zh\/resume\/"/);
  assert.match(clientSource, /hero_title:\s*'知研札记'/);
  assert.match(clientSource, /page_title:\s*'知研札记'/);
  assert.match(clientSource, /hero_kicker:\s*'研究 · 工程 · 思考'/);
  assert.match(
    clientSource,
    /hero_desc:\s*'研究笔记、实验记录与工程实践。'/,
  );
  assert.match(indexSource, /Research notes, experiments, and engineering practice\./);
  assert.match(indexSource, /class="blog-hero blog-index-hero"/);
  assert.match(styleSource, /\.blog-hero\.blog-index-hero\s*\{[^}]*padding:\s*24px 0/s);
  assert.match(indexSource, /id="blogLangToggle"[^>]+lang="zh-CN"[^>]+aria-label="切换到中文界面"/);
  assert.match(clientSource, /document\.title\s*=\s*t\('page_title'\)/);
  assert.match(clientSource, /document\.documentElement\.lang\s*=\s*uiLang/);
  assert.match(clientSource, /querySelectorAll\('\[data-blog-nav-en\]\[data-blog-nav-zh\]'\)[\s\S]*?node\.dataset\.blogNavZh[\s\S]*?node\.setAttribute\('href', href\)/);
  assert.match(styleSource, /html\[data-ui-lang="zh"\] \.blog-hero h1/);
  assert.match(indexSource, /<summary[^>]*data-blog-i18n-aria="hint_summary"[^>]*>[\s\S]*?class="blog-hint-label"/, 'compact typography must preserve clickable region hints');
  if (tigerReading) {
    const readingSource = await fs.readFile(path.join(rootDir, 'blog/posts/tiger-generative-retrieval-reading/index.html'), 'utf8');
    assert.match(readingSource, /class="term-chip"[^>]*aria-expanded="false"[^>]*aria-describedby="[^"]+"[^>]*data-term-chip/, 'reader glossary hints must remain accessible');
    assert.match(readingSource, /<details class="blog-disclosure"/, 'reader explanations must remain available as native disclosures');
  }
  assert.match(styleSource, /\.blog-hero\s*\{[^}]*border-top:\s*3px solid var\(--cyan\)[^}]*background:\s*transparent[^}]*box-shadow:\s*none/s);
  assert.match(styleSource, /\.blog-post-card\s*\{[^}]*border:\s*0[^}]*border-radius:\s*0[^}]*background:\s*transparent/s);
  assert.doesNotMatch(styleSource, /\.blog-body::before\s*\{[^}]*radial-gradient/s);
  assert.match(styleSource, /\.blog-content a\s*\{[^}]*overflow-wrap:\s*anywhere/s, 'long DOI links must wrap on mobile');
  assert.match(styleSource, /@media \(max-width: 560px\)[\s\S]*?\.blog-post-title\s*\{[^}]*font-size:\s*1\.9rem/s);
  assert.doesNotMatch(styleSource, /font-size:\s*clamp\([^)]*vw/);
  assert.match(styleSource, /:root\[data-theme="mono"\] \.blog-card-meta,[\s\S]*?:root\[data-theme="mono"\] \.blog-content a,[\s\S]*?color:\s*var\(--text\)/s);
  assert.match(clientSource, /new URL\('\.\.\/search\.json', import\.meta\.url\)/, 'blog search must resolve from blog/assets/ to blog/search.json');
  assert.match(clientSource, /searchUrl\.searchParams\.set\('v', assetVersion\)/, 'blog search must inherit the release version');
});

test('blog region hints remain native disclosures in compact generated bodies', () => {
  const ctx = { link: (target) => `/${target.replace(/index\.html$/, '')}` };
  const catalog = Array.from({ length: 7 }, (_, index) => ({
    title: 'Hint fixture', description: 'Public renderer fixture.', category: 'Research Notes',
    research: [], readingMinutes: 1, featured: false, translations: {},
    slug: `hint-fixture-${index}`,
    translationKey: `hint-fixture-${index}`,
    lang: 'en',
    date: `${index === 0 ? '2025' : '2026'}-01-0${index + 1}`,
    tags: ['Shared topic']
  }));
  for (const count of [0, 1, 7]) {
    const posts = catalog.slice(0, count);
    const discovery = deriveBlogDiscovery(posts);
    const source = blogIndexBody(posts, ctx);
    assertBlogHints(source, {
      hint_hero: 1,
      ...(count ? { hint_recent: 1 } : {}),
      ...(discovery.showSearch ? { hint_search: 1 } : {}),
      ...(discovery.activeTagEntries.length ? { hint_topics: 1 } : {})
    }, `index with ${count} posts`);
    assert.match(source, /class="blog-hero blog-index-hero"/);
    assert.doesNotMatch(source, /blog-stat-grid/);
  }
  assertBlogHints(blogArchiveBody(catalog, ctx), {
    hint_archive: 1, hint_archive_year: 2
  }, 'multi-year archive');
});

test('published blog regions retain accessible hints across index posts archive and tags', async () => {
  const displayPosts = selectLanguagePosts(sourcePosts, 'en');
  const discovery = deriveBlogDiscovery(displayPosts);
  const read = (relative) => fs.readFile(path.join(rootDir, relative, 'index.html'), 'utf8');
  assertBlogHints(await read('blog'), {
    hint_hero: 1,
    ...(displayPosts.length ? { hint_recent: 1 } : {}),
    ...(discovery.showSearch ? { hint_search: 1 } : {}),
    ...(discovery.activeTagEntries.length ? { hint_topics: 1 } : {})
  }, 'blog index');
  assertBlogHints(await read('blog/archive'), {
    hint_archive: 1,
    ...(displayPosts.length ? { hint_archive_year: new Set(displayPosts.map((post) => post.date.slice(0, 4))).size } : {})
  }, 'blog archive');
  for (const post of sourcePosts) {
    const peers = selectLanguagePosts(sourcePosts, post.lang || SITE.lang);
    const related = peers.some((candidate) => postTranslationKey(candidate) !== postTranslationKey(post)
      && (candidate.tags.some((tag) => post.tags.includes(tag))
        || candidate.research.some((topic) => post.research.includes(topic))));
    assertBlogHints(await read(`blog/posts/${post.slug}`), {
      hint_post: 1, hint_toc: 2,
      ...(peers.length > 1 ? { hint_prev_next: 1 } : {}),
      ...(related ? { hint_related: 1 } : {})
    }, post.slug);
  }
  for (const [tag] of discovery.activeTagEntries) {
    assertBlogHints(await read(`blog/tags/${slugify(tag)}`), {
      hint_tag: 1, hint_tag_results: 1
    }, `tag ${tag}`);
  }
});

test('portfolio routes use the researcher identity while blog routes retain their own brand', async () => {
  const researchSource = await fs.readFile(path.join(rootDir, 'research', 'index.html'), 'utf8');
  const publicationsSource = await fs.readFile(path.join(rootDir, 'publications', 'index.html'), 'utf8');
  const blogSource = await fs.readFile(path.join(rootDir, 'blog', 'index.html'), 'utf8');
  const resumeSource = await fs.readFile(path.join(rootDir, 'resume', 'index.html'), 'utf8');
  assert.match(researchSource, /<title>Research \| Chenxu Wang \(wcx12\)<\/title>/);
  assert.match(publicationsSource, /<title>Publications \| Chenxu Wang \(wcx12\)<\/title>/);
  assert.match(blogSource, /<title>Research Fieldnotes<\/title>/);
  const profile = jsonLdFor(resumeSource);
  assert.equal(profile.mainEntity['@id'], `${SITE.url}/#person`);
  assert.equal(profile.mainEntity.identifier.propertyID, 'ORCID');
  assert.equal(profile.mainEntity.identifier.value, '0009-0005-6139-4327');
});

test('TIGER main results preserve all Table 1 values and explain item-level evaluation', { skip: !tigerReading }, async () => {
  const source = await fs.readFile(path.join(rootDir, 'blog/posts/tiger-generative-retrieval-reading/index.html'), 'utf8');
  const section = source.match(/<h3[^>]*>主实验：TIGER 到底有没有赢？<\/h3>([\s\S]*?)(?=<h3)/)?.[1] ?? '';
  const mainResults = section.slice(section.indexOf('表 3a'), section.indexOf('相对提升按'));
  const tables = [...mainResults.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/g)];
  assert.equal(tables.length, 3, 'Table 1 must include all three datasets');
  const expected = [
    ["P5",["0.0061","0.0041","0.0095","0.0052","0.0163","0.0107","0.0254","0.0136","0.0070","0.0050","0.0121","0.0066"]],
    ["Caser",["0.0116","0.0072","0.0194","0.0097","0.0205","0.0131","0.0347","0.0176","0.0166","0.0107","0.0270","0.0141"]],
    ["HGN",["0.0189","0.0120","0.0313","0.0159","0.0325","0.0206","0.0512","0.0266","0.0321","0.0221","0.0497","0.0277"]],
    ["GRU4Rec",["0.0129","0.0086","0.0204","0.0110","0.0164","0.0099","0.0283","0.0137","0.0097","0.0059","0.0176","0.0084"]],
    ["BERT4Rec",["0.0115","0.0075","0.0191","0.0099","0.0203","0.0124","0.0347","0.0170","0.0116","0.0071","0.0203","0.0099"]],
    ["FDSA",["0.0182","0.0122","0.0288","0.0156","0.0267","0.0163","0.0407","0.0208","0.0228","0.0140","0.0381","0.0189"]],
    ["SASRec",["0.0233","0.0154","0.0350","0.0192","0.0387","0.0249","0.0605","0.0318","0.0463","0.0306","0.0675","0.0374"]],
    ["S3-Rec",["0.0251","0.0161","0.0385","0.0204","0.0387","0.0244","0.0647","0.0327","0.0443","0.0294","0.0700","0.0376"]],
    ["TIGER",["0.0264","0.0181","0.0400","0.0225","0.0454","0.0321","0.0648","0.0384","0.0521","0.0371","0.0712","0.0432"]],
    ["相对提升",["+5.22%","+12.55%","+3.90%","+10.29%","+17.31%","+29.04%","+0.15%","+17.43%","+12.53%","+21.24%","+1.71%","+14.97%"]]
  ];
  tables.forEach(([, table], dataset) => {
    const actual = [...table.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].slice(1).map(([, row]) =>
      [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(([, cell]) => cell.replace(/<[^>]*>/g, '').trim()));
    assert.deepEqual(actual, expected.map(([name, values]) => [name, ...values.slice(dataset * 4, dataset * 4 + 4)]));
  });
  assert.match(section, /TIGER 原文 Table 1，第 4.1 节/);
  assert.match(section, /P5 同样属于生成式方法/);
  assert.match(section, /不是调用近似 ANN 索引/);
  assert.match(section, /beam 宽度、无效候选是否补足/);
  assert.match(section, /katex/);
  assert.doesNotMatch(section, /katex-error|最强 baseline/);
});

test('TIGER prose stays reader-facing and qualifies quantization claims', { skip: !tigerReading }, async () => {
  const source = await fs.readFile(path.join(rootDir, 'blog/posts/tiger-generative-retrieval-reading/index.html'), 'utf8');
  for (const phrase of [
    '不应当被误读', '真正放进同一张实验表', '真正进入同一张实验表',
    '不代表模型架构中的额外阶段', '不能把它描述成', '三条判断标签',
    '更严谨的表述应该是', '更精确的评价应该是', '如果后续真正实现',
    '这里先把符号说清楚', '为避免后面符号太重', '某个框架对特殊 token',
    '这里很容易把几个不同概念混在一起', '先把索引这个词说白一点',
    'VAE / AutoEncoder', '单 token'
  ]) assert.ok(!source.includes(phrase), `Retired wording: ${phrase}`);
  assert.match(source, /确定性的量化后验和均匀先验下，KL 项为常量/);
  assert.match(source, /本层偏导与整个计算图的梯度/);
  assert.match(source, /TIGER 原文给出了损失形式，但没有展开这些反向传播的实现细节/);
  assert.match(source, /我的疑问是：[\s\S]*?保持目标前缀不变/);
  assert.match(source, /主实验之外，我更关心下面这条因果链是否成立/);
  for (const relative of ['scripts/build-blog.mjs', 'blog-src/assets/draft-studio.js']) {
    const renderer = await fs.readFile(path.join(rootDir, relative), 'utf8');
    assert.match(renderer, /多个位置可分别量化，输出多个 token/);
    assert.match(renderer, /Multiple positions can yield multiple tokens/);
    assert.match(renderer, /图 3\. 六种离散 ID 构造方式/);
    assert.doesNotMatch(renderer, /single token|单 token|真正进入同一张实验表/);
  }
});

test('TIGER beam example preserves cumulative scores and preview parity', async () => {
  const examples = [];
  for (const file of ['scripts/build-blog.mjs', 'blog-src/assets/draft-studio.js']) {
    const source = await fs.readFile(path.join(rootDir, file), 'utf8');
    const literal = source.match(/const tigerInferenceBeamSteps = (\[[\s\S]*?\n\]);/);
    assert.ok(literal, `${file}: beam example exists`);
    examples.push(JSON.parse(JSON.stringify(runInNewContext(literal[1], Object.create(null), { timeout: 1000 }))));
  }
  assert.deepEqual(examples[0], examples[1], 'Published and editor diagrams use the same candidates');
  let parents = new Map([['', 1]]);
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} should equal ${b}`);
  for (const [step, rows] of examples[0].entries()) {
    const retained = rows.filter(row => row[3]);
    assert.equal(retained.length, 2, 'Beam width is two in every round');
    const threshold = Math.min(...retained.map(row => row[1] * row[2]));
    const conditionalSums = new Map();
    for (const [prefix, parent, probability, kept] of rows) {
      assert.equal(prefix.length, step + 1);
      const parentKey = prefix.slice(0, -1).join(',');
      assert.ok(parents.has(parentKey), 'Only previously retained prefixes may expand');
      close(parent, parents.get(parentKey));
      assert.ok(probability >= 0 && probability <= 1);
      conditionalSums.set(parentKey, (conditionalSums.get(parentKey) || 0) + probability);
      if (!kept) assert.ok(parent * probability < threshold, 'Pruned paths rank below both survivors');
    }
    for (const [key, parent] of parents) {
      const sum = conditionalSums.get(key) || 0;
      assert.ok(sum <= 1 + 1e-9, 'Conditional probabilities do not exceed one');
      assert.ok(parent * (1 - sum) < threshold, 'Even all omitted probability mass cannot beat the beam');
    }
    parents = new Map(retained.map(([prefix, parent, probability]) => [prefix.join(','), parent * probability]));
  }
  close(parents.get('12,24,52,0'), 0.126);
  close(parents.get('87,08,06,0'), 0.096);
});

test('TIGER review fixes preserve evidence, sequence, and notation', { skip: !tigerReading }, async () => {
  const source = await fs.readFile(path.join(rootDir, 'blog/posts/tiger-generative-retrieval-reading/index.html'), 'utf8');
  const markdown = await fs.readFile(tigerReading.sourcePath, 'utf8');
  const plain = source.replace(/<[^>]+>/g, '');
  const figures = [...source.matchAll(/<figure id="(fig-tiger-[^"]+)"[\s\S]*?<figcaption>([\s\S]*?)<\/figcaption>\s*<\/figure>/g)];
  const figureNumbers = new Map([
    ['fig-tiger-semantic-id-flow', 1], ['fig-tiger-rqvae-training', 2],
    ['fig-tiger-quantizer-atlas', 3], ['fig-tiger-generator-input', 4],
    ['fig-tiger-inference-loop', 5], ['fig-tiger-semantic-hierarchy', 6], ['fig-tiger-cold-start', 7], ['fig-tiger-index-map', 8]
  ]);
  assert.deepEqual(figures.map((figure) => figure[1]), [...figureNumbers.keys()]);
  for (const figure of figures) assert.match(figure[2], new RegExp('^图 ' + figureNumbers.get(figure[1]) + '\\.'));
  for (const [, number, anchor] of markdown.matchAll(/\[图 (\d+)\]\(#(fig-tiger-[^)]+)\)/g)) {
    assert.equal(Number(number), figureNumbers.get(anchor), 'figure reference must match its caption: ' + anchor);
  }
  assert.deepEqual([...markdown.matchAll(/^\*\*表 (\d+)\./gm)].map((match) => Number(match[1])), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.match(markdown, /\*\*表 3a[\s\S]*?\*\*表 3b[\s\S]*?\*\*表 3c/);
  const fusion = source.match(/<h3[^>]*>数据集融合实验验证了什么<\/h3>([\s\S]*?)(?=<h2)/)?.[1] ?? '';
  assert.match(fusion, /原文 Table 10，第 17 页/);
  assert.match(fusion, /<td[^>]*>0\.3047\*<\/td>/);
  assert.match(fusion, /排除这一项的降幅计算/);
  assert.match(fusion, /4\.07%、2\.56%、4\.27%/);
  assert.doesNotMatch(fusion, /0\.03047|2\.6%|5\.1%|三个相近/);
  assert.match(plain, /不是词表里的一个条目/);
  assert.match(plain, /32 维码向量[\s\S]*?128 维输入表示/);
  assert.match(plain, /直通估计[\s\S]*?stop-gradient 不同/);
  assert.match(plain, /不是对每个样本都严格单调下降的结构保证/);
  assert.match(plain, /小码本限制了可用前缀数量[\s\S]*?不能仅凭容量判断实际共享率或类别纯度/);
  assert.match(plain, /category[\s\S]*?不等于训练测试泄漏/);
  assert.match(plain, /两种编号序列都可以交给生成模型/);
  assert.match(plain, /哈希桶不依据兴趣聚类/);
  assert.match(plain, /原文的做法与结果[\s\S]*?原文 Table 8[\s\S]*?我的解释与疑问/);
  assert.match(plain, /Semantic ID 不是生成式推荐成立的必要条件/);
  assert.doesNotMatch(plain, /Semantic ID 词表|只有这条链条成立|不直接对应 TIGER 想要的逐 token 语义生成/);
  const methodFold = source.indexOf('<summary>补充：不同的离散 ID 是怎样构造的？</summary>');
  const collisionAt = source.indexOf('>碰撞发生后怎么办</h3>');
  const generatorAt = source.indexOf('id="fig-tiger-generator-input"');
  const inferenceAt = source.indexOf('id="fig-tiger-inference-loop"');
  const transitionAt = source.indexOf('<summary>疑问：模型会不会主要学习同一物品内部的 token 转移？</summary>');
  assert.ok(methodFold > -1 && methodFold < source.indexOf('id="fig-tiger-quantizer-atlas"') && source.indexOf('id="fig-tiger-quantizer-atlas"') < collisionAt);
  assert.ok(transitionAt > generatorAt && transitionAt < inferenceAt);
  assert.equal((source.match(/<summary>疑问：模型会不会主要学习同一物品内部的 token 转移？<\/summary>/g) ?? []).length, 1);
  assert.match(markdown, /量化层统一从 0 开始编号/);
  assert.match(markdown, /\(c_0,c_1,c_2,u_\{\\mathrm\{col\}\}\)/);
  assert.doesNotMatch(markdown, /\(c_1,c_2,c_3,c_4\)/);
});

test('TIGER hierarchy evidence is visible before the reader discussion', { skip: !tigerReading }, async () => {
  const source = await fs.readFile(path.join(rootDir, 'blog/posts/tiger-generative-retrieval-reading/index.html'), 'utf8');
  const section = source.match(/<h3[^>]*>语义层次：前面的编号真的对应粗类别吗？<\/h3>([\s\S]*?)(?=<h3)/)?.[1] || '';
  const figure = section.match(/<figure id="fig-tiger-semantic-hierarchy"[\s\S]*?<\/figure>/)?.[0] || '';
  assert.ok(section.length > 1000);
  assert.doesNotMatch(section, /<details|::figure|::disclosure/);
  assert.match(figure, /<figcaption>图 6\.[\s\S]*?TIGER 原文 Figure 4/);
  assert.match(figure, /tiger-figure4a-original\.png\?v=[a-f0-9]+/);
  for (const code of [3, 0, 1, 2]) assert.match(figure, new RegExp('tiger-figure4b-c' + code + '\\.png\\?v=[a-f0-9]+'));
  assert.match(section, /tiger-figure4b-original\.png\?v=[a-f0-9]+/);
  assert.equal((figure.match(/<img /g) || []).length, 5);
  assert.equal((figure.match(/class="blog-paper-panel"/g) || []).length, 5);
  for (const [, img] of figure.matchAll(/(<img\b[^>]+>)/g)) {
    assert.match(img, /width="\d+"/);
    assert.match(img, /height="\d+"/);
    assert.match(img, /alt="TIGER 原文 Figure 4[ab]/);
  }
  assert.ok(source.indexOf('>表示实验：') < source.indexOf('>语义层次：'));
  assert.ok(source.indexOf('>语义层次：') < source.indexOf('>生成模型层数是否敏感'));
  assert.ok(section.indexOf('</figure>') < section.indexOf('读者讨论：'));
  assert.match(section, /4、16、256/);
  assert.match(section, /第三位没有单独的分布面板/);
  assert.match(section, /并非 decoder 输出下一个 token 的概率/);
  assert.match(section, /category[\s\S]*?去掉类别字段做对照/);
  assert.doesNotMatch(source, /href="#讨论-从粗到细-究竟是什么意思"/);
  const editor = await fs.readFile(path.join(rootDir, 'blog-src/assets/draft-studio.js'), 'utf8');
  assert.match(editor, /class="blog-paper-figure"/);
  assert.match(editor, /<figcaption>\$\{escapeHtml\(figure\[2\]\)\}/);
  const functionStarts = [...editor.matchAll(/^(?:async )?function (\w+)\(/gm)];
  const names = ['normalizeLf', 'escapeHtml', 'escapeAttribute', 'inlineMarkdown', 'isMarkdownBlockStart', 'renderMarkdown'];
  const previewCode = names.map(name => {
    const index = functionStarts.findIndex(match => match[1] === name);
    assert.ok(index >= 0, `${name} exists in the editor`);
    return editor.slice(functionStarts[index].index, functionStarts[index + 1]?.index ?? editor.length);
  }).join('\n');
  const markdown = await fs.readFile(tigerReading.sourcePath, 'utf8');
  const block = markdown.match(/^::figure\[fig-tiger-semantic-hierarchy][\s\S]*?\n::$/m)?.[0];
  assert.ok(block);
  const renderPreview = value => runInNewContext(previewCode + '\nrenderMarkdown(input, { lang: "zh" })', {
    input: value, resolvePreviewUrl: url => url, termFromUrl: () => null
  }, { timeout: 1000 });
  const preview = renderPreview(block);
  assert.equal((preview.match(/class="blog-paper-panel"/g) || []).length, 5);
  assert.equal((preview.match(/<img /g) || []).length, 5);
  assert.match(preview, /<figcaption>图 6\./);
  assert.doesNotMatch(preview, /::figure|<hr/);
  const escaped = renderPreview('::figure[fig-test][<script>bad</script>]\n<script>bad</script>\n::');
  assert.doesNotMatch(escaped, /<script>/);
  assert.match(escaped, /&lt;script&gt;/);
});

test('TIGER source additions distinguish reported evidence from teaching examples', { skip: !tigerReading }, async () => {
  const markdown = await fs.readFile(tigerReading.sourcePath, 'utf8');
  const html = await fs.readFile(path.join(rootDir, 'blog/posts/tiger-generative-retrieval-reading/index.html'), 'utf8');
  assert.match(markdown, /无显式用户 ID token/);
  assert.match(markdown, /两组都输入用户的交互历史/);
  assert.match(markdown, /假设数值，不是论文实测结果/);
  assert.match(markdown, /序列损失还包括预测结束标记的那一项/);
  for (const row of [
    '| Beauty | 22,363 | 12,101 | 8.87 | 6 |',
    '| Sports and Outdoors | 35,598 | 18,357 | 8.32 | 6 |',
    '| Toys and Games | 19,412 | 11,924 | 8.63 | 6 |',
    '| Sports and Outdoors | P5-ours | 0.0107 | 0.0076 | 0.01458 | 0.0088 |',
    '| Beauty | P5-ours | 0.035 | 0.025 | 0.048 | 0.0298 |',
    '| Toys and Games | P5-ours | 0.018 | 0.013 | 0.0235 | 0.015 |'
  ]) assert.ok(markdown.includes(row), row);
  const cold = html.match(/<h3[^>]*>冷启动：如何推荐没有交互的新物品？<\/h3>([\s\S]*?)(?=<h3)/)?.[1] || '';
  const figure = cold.match(/<figure id="fig-tiger-cold-start"[\s\S]*?<\/figure>/)?.[0] || '';
  assert.match(figure, /<figcaption>图 7\.[\s\S]*?TIGER 原文 Figure 5/);
  assert.equal((figure.match(/class="blog-paper-panel"/g) || []).length, 2);
  for (const letter of ['a', 'b']) {
    assert.match(figure, new RegExp('tiger-figure5' + letter + '-original\\.png\\?v=[a-f0-9]+'));
  }
  assert.equal((figure.match(/<img [^>]*width="\d+"[^>]*height="\d+"/g) || []).length, 2);
  assert.match(cold, /Overall[\s\S]*?Unseen/);
  assert.match(cold, /新物品召回上升并逐渐趋于平台，但整体召回下降/);
  assert.match(cold, /没有说明如何把用户历史变成查询表示/);
  assert.ok(cold.indexOf('</figure>') < cold.indexOf('<summary>讨论：冷启动收益来自哪里？'));
  assert.match(markdown, /没有给出 Probability 的归一化公式/);
  assert.match(markdown, /没有说明跨用户是先分别计算再平均/);
  assert.match(markdown, /任意有限的 beam 宽度都必然能补足/);
  assert.doesNotMatch(markdown, /普通 Item ID 把每个物品视为互不相关的原子/);
});

test('generated code blocks and article contents remain keyboard reachable', async () => {
  const clientSource = await fs.readFile(path.join(rootDir, 'blog-src', 'assets', 'blog.js'), 'utf8');
  const articleFiles = await walk(path.join(rootDir, 'blog', 'posts'), (file) => file.endsWith('index.html'));
  for (const file of articleFiles) {
    const source = await fs.readFile(file, 'utf8');
    assert.match(source, /<article\s+class="blog-post-card"\s+lang="[a-z-]+"/i, `${path.relative(rootDir, file)}: article language must remain explicit`);
    for (const [, pre] of matches(source, /(<pre\b[^>]*>)/gi)) {
      assert.match(pre, /tabindex="0"/i, `${path.relative(rootDir, file)}: scrollable pre must be focusable`);
    }
    assert.match(source, /<details class="blog-toc blog-toc-mobile">[\s\S]*?<summary[^>]*data-blog-i18n="toc_title"/, `${path.relative(rootDir, file)}: missing collapsible mobile contents navigation`);
    assert.doesNotMatch(source, /class="code-copy"/, `${path.relative(rootDir, file)}: script-only copy controls must not exist before enhancement`);
    if (file.includes('building-a-research-writing-system')) {
      assert.match(source, /href="https:\/\/github\.com\/wcx12\/wcx12\/blob\/main\/scripts\/blog-content\.mjs"/);
      assert.match(source, /href="https:\/\/github\.com\/wcx12\/wcx12\/blob\/main\/\.github\/workflows\/blog-build\.yml"/);
      assert.match(source, /href="https:\/\/wcx12\.github\.io\/wcx12\/research\/"/);
    }
    if (file.includes('tiger-generative-retrieval-reading')) {
      assert.match(source, /残差量化可以理解为一个逐层修正、<a href="#[^"]+">从粗到细<\/a>的过程。/);
      assert.match(source, /<h3[^>]*>语义层次：前面的编号真的对应粗类别吗？<\/h3>/);
      assert.match(source, /重构意义上的逐层修正[\s\S]*?人工标签树/);
      assert.doesNotMatch(source, /第三种是<strong>人工标签意义上的层次<\/strong>/);
      assert.match(source, /<details class="blog-disclosure"[^>]*>[\s\S]*?<summary>补充：为什么这个损失函数要拆成两项？<\/summary>/);
      assert.doesNotMatch(source, /<summary>讨论：“从粗到细”究竟是什么意思？<\/summary>/);
      assert.doesNotMatch(source, /<h2[^>]*>“从粗到细”究竟是什么意思<\/h2>/);
      assert.match(source, /<details class="blog-disclosure"[^>]*>[\s\S]*?<summary>补充：为什么使用 K-means 初始化码本？<\/summary>/);
      assert.match(source, /<details class="blog-disclosure"[^>]*>[\s\S]*?<summary>讨论：理论容量为什么不等于有效容量？<\/summary>/);
      assert.doesNotMatch(source, /<h2[^>]*>理论容量并不等于实际有效容量<\/h2>/);
      const capacityDiscussion = source.match(/<details class="blog-disclosure" id="讨论-理论容量为什么不等于有效容量">([\s\S]*?)<\/details>/)?.[1] ?? '';
      assert.match(capacityDiscussion, /原文附录 E，第 16 页[\s\S]*?6 个 codeword[\s\S]*?大小为 64/);
      assert.match(capacityDiscussion, /理论容量，不是论文测得的有效容量或推荐收益/);
      assert.doesNotMatch(source, /补充：六层码本配置能说明什么/);
      assert.match(source, /<h3[^>]*>表示实验：为什么不是随机 ID 或 LSH？<\/h3>/);
      assert.doesNotMatch(source, /<h2[^>]*>为什么选择 RQ-VAE，而不是其他量化方式<\/h2>/);
      assert.doesNotMatch(source, /<h2[^>]*>模型如何从概率分布变成 Top-K 物品<\/h2>/);
      assert.match(source, /id="fig-tiger-rqvae-training"/);
      const rqvaeFigure = source.match(/<figure id="fig-tiger-rqvae-training"[\s\S]*?<\/figure>/)?.[0] ?? '';
      assert.match(rqvaeFigure, /class="tiger-rqvae-vector tiger-rqvae-source"/);
      assert.match(rqvaeFigure, /class="tiger-rqvae-module tiger-rqvae-encoder"/);
      assert.match(rqvaeFigure, /class="tiger-rqvae-module tiger-rqvae-quantizer"/);
      assert.match(rqvaeFigure, /class="tiger-rqvae-decode-route"/);
      assert.match(rqvaeFigure, /class="tiger-rqvae-decoder"/);
      assert.match(rqvaeFigure, /class="tiger-rqvae-id-route"[\s\S]*?整数编号不送进 DNN decoder/);
      assert.match(rqvaeFigure, /class="tiger-rqvae-sum"[\s\S]*?码本 0 · 编号 7[\s\S]*?码本 1 · 编号 1[\s\S]*?码本 2 · 编号 4/);
      assert.match(rqvaeFigure, /class="tiger-rqvae-backward"[\s\S]*?直通估计示意[\s\S]*?不是对 argmin 求导/);
      assert.equal((rqvaeFigure.match(/class="tiger-rqvae-decoder"/g) ?? []).length, 1);
      assert.match(rqvaeFigure, /x[\s\S]*?768[\s\S]*?h_1[\s\S]*?512[\s\S]*?h_2[\s\S]*?256[\s\S]*?h_3[\s\S]*?128[\s\S]*?z[\s\S]*?32/);
      assert.equal((rqvaeFigure.match(/class="tiger-rqvae-codebook tiger-rqvae-codebook-/g) ?? []).length, 3);
      assert.equal((rqvaeFigure.match(/class="is-selected"/g) ?? []).length, 3);
      assert.match(rqvaeFigure, /class="tiger-rqvae-semantic-id"[\s\S]*?<span>7<\/span><span>1<\/span><span>4<\/span>/);
      assert.match(rqvaeFigure, /class="katex"/);
      for (const formula of ['\\hat{x}', '\\hat{z}', 'C_0', 'r_1 = r_0 - e_{c_0}', 'L_{\\mathrm{recon}} = \\lVert x - \\hat{x}\\rVert_2^2']) {
        assert.ok(rqvaeFigure.includes('<annotation encoding="application/x-tex">' + formula + '</annotation>'), 'Figure 2 must render ' + formula + ' as math');
      }
      assert.doesNotMatch(rqvaeFigure, /x-hat|z-hat|Lrecon|ec0|katex-error/);
      assert.match(source, /id="fig-tiger-generator-input"/);
      const generatorFigure = source.match(/<figure id="fig-tiger-generator-input"[\s\S]*?<\/figure>/)?.[0] ?? '';
      assert.match(generatorFigure, /<span>图 4<\/span>/);
      assert.match(generatorFigure, /user_5[\s\S]*?a1[\s\S]*?b1[\s\S]*?c1/);
      const decoderInput = generatorFigure.match(/class="tg3-five tg3-decoder-input">([\s\S]*?)<\/div>/)?.[1] ?? '';
      const decoderTarget = generatorFigure.match(/class="tg3-five tg3-target">([\s\S]*?)<\/div>/)?.[1] ?? '';
      assert.match(decoderInput, /&lt;BOS&gt;[\s\S]*?d1[\s\S]*?d2[\s\S]*?d3[\s\S]*?d4/);
      assert.doesNotMatch(decoderInput, /&lt;EOS&gt;/);
      assert.match(decoderTarget, /d1[\s\S]*?d2[\s\S]*?d3[\s\S]*?d4[\s\S]*?&lt;EOS&gt;/);
      assert.doesNotMatch(decoderTarget, /&lt;BOS&gt;/);
      assert.match(generatorFigure, /Transformer Encoder[\s\S]*?Transformer Decoder[\s\S]*?Cross-attention[\s\S]*?Softmax[\s\S]*?交叉熵损失/);
      assert.match(generatorFigure, /class="tg3-token tg3-collision">d4/);
      assert.doesNotMatch(generatorFigure, /tiger-generator-timeline/);
      assert.match(source, /<details class="blog-disclosure"[^>]*>[\s\S]*?<summary>补充：用户 token 为什么可能有效？<\/summary>/);
      assert.match(source, /2000 个 user-specific token[\s\S]*?Hashing Trick[\s\S]*?raw user ID[\s\S]*?2000 个 user ID token[\s\S]*?不同用户可能因为哈希碰撞共用同一个 user token/);
      assert.match(source, /id="fig-tiger-inference-loop"/);
      const inferenceFigure = source.match(/<figure id="fig-tiger-inference-loop"[\s\S]*?<\/figure>/)?.[0] ?? '';
      assert.match(inferenceFigure, /<span>图 5<\/span>/);
      assert.equal((inferenceFigure.match(/class="tiger-beam-round"/g) ?? []).length, 4);
      assert.equal((inferenceFigure.match(/class="tiger-beam-feedback"/g) ?? []).length, 3);
      assert.equal((inferenceFigure.match(/class="tiger-beam-candidate is-kept"/g) ?? []).length, 8);
      assert.equal((inferenceFigure.match(/class="tiger-beam-candidate is-pruned"/g) ?? []).length, 7);
      assert.match(inferenceFigure, /教学示例，非原文实验结果[\s\S]*?B = 2[\s\S]*?K = 2/);
      const beamResults = inferenceFigure.match(/class="tiger-beam-results">([\s\S]*?)<\/section>/)?.[1] ?? '';
      assert.equal((beamResults.match(/<li>/g) ?? []).length, 2);
      assert.match(beamResults, /P = 0\.126[\s\S]*?Item 831[\s\S]*?P = 0\.096[\s\S]*?Item 1620/);
      assert.doesNotMatch(inferenceFigure, /item 447|SID A|0\.42/);
      assert.match(source, /<details class="blog-disclosure"[^>]*>[\s\S]*?<summary>疑问：模型会不会主要学习同一物品内部的 token 转移？<\/summary>/);
      assert.doesNotMatch(source, /<h3[^>]*>用户 token 为什么可能有效<\/h3>/);
      assert.doesNotMatch(source, /<h3[^>]*>模型会不会主要学习同一物品内部的 token 转移<\/h3>/);
      assert.match(source, /id="fig-tiger-quantizer-atlas"/);
      assert.match(source, /class="tiger-quantizer-axis"/);
      for (const method of ['random', 'lsh', 'pq', 'tree', 'vq', 'rq']) {
        assert.match(source, new RegExp(`class="tiger-quantizer-method tiger-quantizer-${method}"`));
        assert.match(source, new RegExp(`class="tiger-q-svg tiger-q-svg-${method}"`));
      }
      assert.match(source, /split embedding dimensions/);
      assert.match(source, /quantize the remaining residual/);
      assert.match(source, /e18[\s\S]*?<text class="tiger-q-label"[^>]*>D<\/text>/);
      assert.match(source, /class="tiger-quantizer-traits"[\s\S]*?无内容[\s\S]*?随机[\s\S]*?基线/);
      assert.match(source, /class="tiger-quantizer-traits"[\s\S]*?内容[\s\S]*?学习码本[\s\S]*?残差层/);
      assert.match(source, /Product Quantization[\s\S]*?Hierarchical k-means[\s\S]*?VQ-VAE[\s\S]*?RQ-VAE/);
      const quantizerFigure = source.match(/<figure id="fig-tiger-quantizer-atlas"[\s\S]*?<\/figure>/)?.[0] ?? '';
      assert.match(quantizerFigure, /<span>图 3<\/span>/);
      assert.match(source, /id="fig-tiger-index-map"/);
      assert.match(source, /<summary>讨论：Transformer 参数为什么被说成索引？<\/summary>[\s\S]*?id="fig-tiger-index-map"[\s\S]*?<span>图 8<\/span>/);
      assert.match(source, /索引：从查询到候选地址的路径[\s\S]*?传统向量检索[\s\S]*?外部 ANN \/ MIPS 索引[\s\S]*?TIGER 生成式检索[\s\S]*?Transformer 参数/);
      assert.match(source, /<details class="blog-disclosure"[^>]*>[\s\S]*?<summary>讨论：Transformer 参数为什么被说成索引？<\/summary>/);
      assert.doesNotMatch(source, /Hint：Transformer memory 为什么可以被叫作索引？/);
      assert.match(source, /<button class="term-chip"[^>]*>[\s\S]*?<span class="term-chip-label">索引<\/span>[\s\S]*?把查询快速指向候选结果地址的机制/);
      assert.match(source, /<button class="term-chip"[^>]*>[\s\S]*?<span class="term-chip-label">ANN<\/span>[\s\S]*?近似最近邻搜索/);
      assert.match(source, /<button class="term-chip"[^>]*>[\s\S]*?<span class="term-chip-label">MIPS<\/span>[\s\S]*?最大内积搜索/);
      assert.match(source, /<button class="term-chip"[^>]*>[\s\S]*?<span class="term-chip-label">beam search<\/span>[\s\S]*?束搜索：一种自回归解码策略/);
      const architectureAt = source.indexOf('TIGER 的主要模型架构');
      const mainResultsAt = source.indexOf('主实验：TIGER 到底有没有赢？');
      const representationAt = source.indexOf('表示实验：为什么不是随机 ID 或 LSH？');
      const capabilityAt = source.indexOf('冷启动：如何推荐没有交互的新物品？');
      const coldStart = source.match(/<h3[^>]*>冷启动：如何推荐没有交互的新物品？<\/h3>([\s\S]*?)(?=<h3)/)?.[1] ?? '';
      const coldStartMain = coldStart.split('<details')[0];
      assert.match(coldStartMain, /实验设置[\s\S]*?推荐方法[\s\S]*?原文结果/);
      assert.match(coldStartMain, /Figure 5a[\s\S]*?Figure 5b/);
      assert.doesNotMatch(coldStartMain, /我的疑问|我更希望/);
      assert.match(coldStart, /<details class="blog-disclosure"[^>]*><summary>讨论：冷启动收益来自哪里？<\/summary>[\s\S]*?我的疑问[\s\S]*?Semantic_KNN 本身也使用语义表示[\s\S]*?候选列表具体怎样形成/);
      assert.doesNotMatch(source, /冷启动：TIGER 的能力，还是内容模型的能力|冷启动能力很大程度上来自内容表示/);
      const diversity = source.match(/<h3[^>]*>多样性：怎样让推荐列表不只集中在一类商品？<\/h3>([\s\S]*?)(?=<h3)/)?.[1] ?? '';
      const diversityMain = diversity.split('<details')[0];
      assert.match(diversityMain, /论文怎么做[\s\S]*?怎么判断类别是否更丰富[\s\S]*?原文结果/);
      assert.match(diversityMain, /真实类别标签[\s\S]*?不是模型输出 token 概率的熵/);
      assert.match(diversityMain, /原文 Table 3（第 9 页）[\s\S]*?原文 Table 4（第 9 页）[\s\S]*?表中没有给出每类商品的具体数量/);
      assert.doesNotMatch(diversityMain, /我的疑问|我更希望|katex-display/);
      const diversityTable = diversityMain.match(/<table\b[^>]*>([\s\S]*?)<\/table>/)?.[1] ?? '';
      const diversityRows = [...diversityTable.matchAll(/<tr>([\s\S]*?)<\/tr>/g)]
        .map((row) => [...row[1].matchAll(/<td[^>]*>([^<]+)<\/td>/g)].map((cell) => cell[1]))
        .filter((row) => row.length);
      assert.deepEqual(diversityRows, [
        ['1.0', '0.76', '1.14', '1.70'],
        ['1.5', '1.14', '1.52', '2.06'],
        ['2.0', '1.38', '1.76', '2.28']
      ], 'diversity results must preserve original Table 3');
      assert.equal((diversity.match(/<details /g) ?? []).length, 2);
      assert.match(diversity, /<details class="blog-disclosure"[^>]*><summary>补充：温度如何改变采样概率？<\/summary>[\s\S]*?katex-display[\s\S]*?贪心解码/);
      assert.match(diversity, /<details class="blog-disclosure"[^>]*><summary>讨论：类别更多，就代表推荐更好吗？<\/summary>[\s\S]*?我的疑问[\s\S]*?温度采样也可以用于其他推荐模型/);
      assert.match(decodeURI(diversity), /href="#语义层次-前面的编号真的对应粗类别吗"/);
      assert.doesNotMatch(source, /温度提高了熵，但这是谁的贡献|不是 TIGER 特有贡献/);
      const diagnosticsAt = source.indexOf('生成与解码诊断');
      const indexDiscussionAt = source.indexOf('<summary>讨论：Transformer 参数为什么被说成索引？</summary>');
      const userTokenAt = source.indexOf('<summary>补充：用户 token 为什么可能有效？</summary>');
      const inferenceAt = source.indexOf('id="fig-tiger-inference-loop"');
      assert.ok(architectureAt > -1 && architectureAt < mainResultsAt, 'TIGER architecture should come before main results');
      assert.ok(mainResultsAt < representationAt && representationAt < capabilityAt && capabilityAt < diagnosticsAt, 'TIGER experiment narrative order is wrong');
      const experiments = source.match(/<h2[^>]*>实验：从整体效果到能力边界<\/h2>([\s\S]*?)(?=<h2)/)?.[1] ?? '';
      assert.doesNotMatch(experiments, /六层码本|6 个 codeword|64\^6/);
      assert.equal((experiments.match(/<h3 id=/g) ?? []).length, 7, 'all seven reported experiment groups belong under one chapter');
      assert.match(experiments, /生成模型层数是否敏感[\s\S]*?冷启动：[\s\S]*?多样性：[\s\S]*?数据集融合实验验证了什么/);
      assert.doesNotMatch(source, /你觉得突兀|所以图里不补|没有给出 decoder 的隐藏层尺寸/);
      assert.ok(userTokenAt > source.indexOf('id="fig-tiger-generator-input"') && userTokenAt < inferenceAt, 'user token discussion should stay near the generator architecture');
      assert.ok(indexDiscussionAt > diagnosticsAt, 'Transformer-as-index discussion should be in diagnostics, not the main architecture');
      assert.doesNotMatch(source, /&lt;\/?(?:details|summary)&gt;/);
    }
  }
  assert.match(clientSource, /document\.createElement\('button'\)[\s\S]*?button\.className = 'code-copy'/);
  assert.match(clientSource, /button\.setAttribute\('aria-live', 'polite'\)/);
  assert.match(clientSource, /function openHashDisclosure\(\)[\s\S]*?details\.blog-disclosure/);
});

test('bundled post media is copied, fingerprinted, and rendered accessibly', { skip: !writingSystem }, async () => {
  const sourcePath = path.join(path.dirname(writingSystem.sourcePath), 'media', 'publishing-flow.png');
  const publicPath = path.join(rootDir, 'blog', 'posts', 'building-a-research-writing-system', 'media', 'publishing-flow.png');
  const articlePath = path.join(rootDir, 'blog', 'posts', 'building-a-research-writing-system', 'index.html');
  const [source, published, article] = await Promise.all([
    fs.readFile(sourcePath),
    fs.readFile(publicPath),
    fs.readFile(articlePath, 'utf8')
  ]);
  assert.deepEqual(published, source, 'published media bytes differ from the validated source');
  const version = createHash('sha256').update(source).digest('hex').slice(0, 12);
  assert.match(article, new RegExp(`src="media/publishing-flow\\.png\\?v=${version}"`));
  assert.match(article, /publishing-flow\.png[^>]+alt="[^"]+"[^>]+width="1200"[^>]+height="460"[^>]+loading="lazy"[^>]+decoding="async"[^>]+referrerpolicy="no-referrer"/);
  assert.match(article, /href="\.\.\/\.\.\/"[^>]*aria-current="location"[^>]*>Blog<\/a>/);
  assert.match(article, /Content-Security-Policy[^>]+img-src 'self' data:; connect-src 'self'/);
  assert.doesNotMatch(article, /Content-Security-Policy[^>]+img-src[^>]+https:/);
  assert.match(article, /<meta property="article:author" content="https:\/\/wcx12\.github\.io\/wcx12\/" \/>/);
  assert.match(article, /<meta property="article:section" content="Engineering" \/>/);
  for (const tag of ['personal-site', 'static-site', 'research-workflow']) {
    assert.match(article, new RegExp(`<meta property="article:tag" content="${tag}" \\/>`));
  }
});

test('all configured fixed-language portfolio routes exist without stale generated HTML', async () => {
  assert.equal(staticRoutes.length, 2 * (researchChildren.length + staticPublications.length + 5), 'fixed routes must follow the research, project and publication configuration');
  const generated = [
    ...await walk(path.join(rootDir, 'resume'), (file) => file.endsWith('.html')),
    ...await walk(path.join(rootDir, 'research'), (file) => file.endsWith('.html')),
    ...await walk(path.join(rootDir, 'projects'), (file) => file.endsWith('.html')),
    ...await walk(path.join(rootDir, 'publications'), (file) => file.endsWith('.html')),
    ...await walk(path.join(rootDir, 'zh'), (file) => file.endsWith('.html'))
  ].map((file) => path.relative(rootDir, file).replace(/\\/g, '/')).sort();
  const expected = [
    'zh/index.html',
    ...staticRouteFiles.map((file) => path.relative(rootDir, file).replace(/\\/g, '/'))
  ].sort();
  assert.deepEqual(generated, expected, 'generated static route set must include the Chinese homepage and follow research-config.json exactly');
});

test('fixed-language routes have unique metadata and reciprocal language links', async () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const route of staticRoutes) {
    const source = await fs.readFile(path.join(rootDir, route, 'index.html'), 'utf8');
    const isZh = route.startsWith('zh/');
    const alternateRoute = isZh ? route.slice(3) : `zh/${route}`;
    const canonical = `${SITE.url}/${route}`;
    const alternate = `${SITE.url}/${alternateRoute}`;
    const title = source.match(/<title>([^<]+)<\/title>/i)?.[1];
    const description = source.match(/<meta name="description" content="([^"]+)"/i)?.[1];

    assert.ok(title, `${route}: missing title`);
    assert.ok(description, `${route}: missing description`);
    assert.ok(!titles.has(title), `${route}: title must be unique`);
    assert.ok(!descriptions.has(description), `${route}: description must be unique`);
    titles.add(title);
    descriptions.add(description);

    assert.equal(linkHref(source, 'canonical'), canonical, `${route}: canonical must be self-referencing`);
    assert.match(source, new RegExp(`<meta property="og:url" content="${canonical.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`), `${route}: og:url must match canonical`);
    assert.equal(linkHref(source, 'alternate', 'en'), isZh ? alternate : canonical, `${route}: incorrect English alternate`);
    assert.equal(linkHref(source, 'alternate', 'zh-CN'), isZh ? canonical : alternate, `${route}: incorrect Chinese alternate`);
    assert.equal(linkHref(source, 'alternate', 'x-default'), isZh ? alternate : canonical, `${route}: x-default must select English`);
    assert.match(source, new RegExp(`data-fixed-language="${isZh ? 'zh' : 'en'}"`), `${route}: missing fixed route language`);
    assert.match(source, new RegExp(`<html[^>]+lang="${isZh ? 'zh-CN' : 'en'}"`), `${route}: document language does not match route`);
    assert.equal(metaContent(source, 'og:locale:alternate'), isZh ? 'en_US' : 'zh_CN', `${route}: missing alternate Open Graph locale`);
    assert.equal(metaContent(source, 'og:site_name'), homepageSeo[isZh ? 'zh' : 'en'].siteName, `${route}: portfolio site name drifted`);
    const expectedHome = `${SITE.url}/${isZh ? 'zh/' : ''}`;
    const brandHome = source.match(/<a class="blog-brand" href="([^"]+)"[^>]*>wcx12<\/a>/i)?.[1];
    const footerHome = source.match(/<footer class="blog-footer">[\s\S]*?<a href="([^"]+)"/i)?.[1];
    assert.equal(new URL(brandHome, canonical).href, expectedHome, `${route}: brand must return to the matching language homepage`);
    assert.equal(new URL(footerHome, canonical).href, expectedHome, `${route}: footer must return to the matching language homepage`);
    assert.doesNotMatch(source, /id="blogLangToggle"/, `${route}: fixed routes must not use the localStorage language button`);
    const switchHref = source.match(/<a id="blogLangLink"[^>]+href="([^"]+)"/i)?.[1];
    assert.ok(switchHref, `${route}: missing ordinary language link`);
    assert.equal(new URL(switchHref, canonical).href, alternate, `${route}: language link must target its mirror`);
  }
});

test('machine stage and publication status keys match canonical bilingual labels', () => {
  for (const repo of localRepos) {
    const stageKey = repositoryStageKey(repo);
    assert.notEqual(stageKey, 'unknown', `${repo.name}: unknown stage key`);
    assert.deepEqual(repo.stage, REPOSITORY_STAGE_LABELS[stageKey], `${repo.name}: stage labels drifted from stage_key`);
  }
  for (const publication of staticPublications) {
    const statusKey = publicationStatusKey(publication);
    assert.notEqual(statusKey, 'unknown', `${publication.title}: unknown publication status key`);
    assert.equal(publication.status, PUBLICATION_STATUS_LABELS[statusKey].en);
    assert.equal(publication.statusZh, PUBLICATION_STATUS_LABELS[statusKey].zh);
    const labels = statusKey === 'in_press' && publication.issue_date
      ? { en: 'Issue scheduled', zh: '卷期已安排' }
      : PUBLICATION_STATUS_LABELS[statusKey];
    for (const language of ['en', 'zh']) assert.equal(publicationStatusLabel(publication, language), labels[language]);
  }
});

test('research JSON-LD follows configured topics and visible evidence exactly', async () => {
  for (const language of ['en', 'zh']) {
    const rankedTopics = researchChildren.map((child, configIndex) => {
      const evidence = expectedTopicEvidence(child, language);
      return { child, evidence, configIndex, classification: classifyResearchTopic(child, evidence, { profileAuthor: SITE.author }) };
    }).sort(compareResearchTopics);
    const indexRoute = researchRoute(language);
    const indexSource = await fs.readFile(path.join(rootDir, indexRoute, 'index.html'), 'utf8');
    const indexMetadata = jsonLdFor(indexSource);
    const collection = graphNode(indexMetadata, 'CollectionPage');
    const topics = graphNode(indexMetadata, 'ItemList');
    assert.ok(collection, `${indexRoute}: missing CollectionPage`);
    assert.ok(topics, `${indexRoute}: missing ItemList`);
    assert.equal(topics.numberOfItems, researchChildren.length);
    assert.deepEqual(topics.itemListElement.map((entry) => entry.item.termCode), rankedTopics.map(({ child }) => child.id));
    assert.deepEqual(topics.itemListElement.map((entry) => entry.item.termCode).sort(), researchChildren.map((child) => child.id).sort());
    assert.ok(topics.itemListElement.every((entry) => entry.item['@type'] === 'DefinedTerm'));
    assert.match(indexSource, new RegExp(language === 'zh' ? '论文与实验' : 'Studies and experiments'));
    assert.match(indexSource, new RegExp(language === 'zh' ? '探索中' : '>Exploring<'));
    for (const { child, classification } of rankedTopics) {
      const title = (child.title[language] || child.title.en).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      assert.match(
        indexSource,
        new RegExp(`<a class="research-topic-link" data-topic-tier="${classification.tier}"[^>]*>(?:(?!<\\/a>)[\\s\\S])*?<strong>${title}<\\/strong>`),
        `${indexRoute}: ${child.id} is shown in the wrong evidence tier`
      );
    }
    if (rankedTopics.some((topic) => topic.evidence.length === 0)) {
      assert.match(indexSource, new RegExp(language === 'zh' ? '暂无公开证据' : 'No public evidence yet'));
    } else {
      assert.doesNotMatch(indexSource, /暂无公开证据|No public evidence yet/);
    }

    for (const child of researchChildren) {
      const route = researchRoute(language, `${child.id}/`);
      const source = await fs.readFile(path.join(rootDir, route, 'index.html'), 'utf8');
      const metadata = jsonLdFor(source);
      const page = graphNode(metadata, 'CollectionPage');
      const list = graphNode(metadata, 'ItemList');
      const expectedEvidence = expectedTopicEvidence(child, language);
      const expectedKeys = expectedEvidence.map((item) => item.key).sort();
      const visibleEvidence = matches(source, /data-evidence-type="([^"]+)" data-evidence-key="([^"]+)"/g);
      const visibleKeys = visibleEvidence.map(([, , key]) => key).sort();
      const schemaKeys = list.itemListElement.map(evidenceKeyFromSchema).sort();
      const evidenceTypes = new Set(list.itemListElement.map((item) => item['@type']));
      const figureTopics = ['point-cloud-registration', 'vpr', 'medical-image-analysis'];
      const inlineFigures = matches(source, /<figure\b[^>]*data-research-figure="([^"]+)"[^>]*>/g);

      assert.equal(page.about['@type'], 'DefinedTerm', `${route}: topic must be about a DefinedTerm`);
      assert.equal(page.about.termCode, child.id, `${route}: incorrect DefinedTerm`);
      assert.doesNotMatch(source, /href="[^"]*#research\//, `${route}: the topic must not send visitors back to a homepage demo`);
      if (figureTopics.includes(child.id)) {
        assert.deepEqual(inlineFigures.map(([, topic]) => topic), [child.id], `${route}: expected one inline figure for this topic`);
        assert.match(source, /\bid="figure"/, `${route}: missing landing point for shared demo links`);
        assert.match(source, /<script[^>]*src="[^"]*assets\/figures\.js\?v=[a-f0-9]{12}"/);
      } else {
        assert.equal(inlineFigures.length, 0, `${route}: unsupported topics must not render a generic figure`);
        assert.doesNotMatch(source, /<canvas\b|href="#figure"/);
        if (child.animation === 'none' && expectedEvidence.some((item) => item.type === 'BlogPosting')) {
          assert.match(source, /href="#evidence-BlogPosting"/);
        }
      }
      assert.deepEqual(visibleKeys, expectedKeys, `${route}: visible evidence differs from configured sources`);
      assert.deepEqual(schemaKeys, visibleKeys, `${route}: JSON-LD evidence differs from visible evidence`);
      assert.deepEqual([...evidenceTypes].filter((type) => !['SoftwareSourceCode', 'LearningResource', 'CreativeWork', 'ScholarlyArticle', 'BlogPosting'].includes(type)), [], `${route}: unsupported evidence type`);
      assert.equal(list.numberOfItems, visibleEvidence.length, `${route}: evidence count mismatch`);
      assert.equal(new Set(visibleKeys).size, visibleKeys.length, `${route}: an evidence record is repeated`);
      const writing = list.itemListElement.filter((item) => item['@type'] === 'BlogPosting');
      assert.equal(writing.length, expectedEvidence.filter((item) => item.type === 'BlogPosting').length);
      for (const item of writing) {
        const post = expectedEvidence.find((entry) => entry.key === evidenceKeyFromSchema(item))?.value;
        assert.ok(post, `${route}: unexpected writing variant`);
        assert.equal(item.inLanguage, post.lang);
        if (post.lang !== language) assert.match(source, language === 'zh' ? /英文原文/ : /Chinese original/);
      }
      for (const item of list.itemListElement.filter((entry) => ['SoftwareSourceCode', 'LearningResource', 'CreativeWork'].includes(entry['@type']))) {
        const repo = localRepos.find((entry) => entry.name === item.name);
        if (!repo) continue;
        assert.equal(item['@type'], expectedRepositorySchemaType(repo), `${route}: repository schema type is inaccurate`);
        assert.equal(item.creativeWorkStatus, repositoryStageLabel(repo, language), `${route}: repository stage is missing from JSON-LD`);
      }
      for (const [, type] of visibleEvidence) assert.ok(['SoftwareSourceCode', 'ScholarlyArticle', 'BlogPosting'].includes(type));
      for (const { html: article, key } of evidenceRecords(source)) {
        assert.match(article, /<a\s+[^>]*href="[^"]+"/i, `${route}: visible evidence needs a crawlable link`);
        if (/data-evidence-type="SoftwareSourceCode"/.test(article)) {
          const repo = localRepos.find((item) => `repo:${item.name}` === key);
          assert.ok(repo, `${route}: unknown repository`);
          assert.match(article, /<details class="project-provenance"><summary>/, `${route}: project provenance should be folded`);
          assert.ok(article.includes(escapeHtml(repositoryStageLabel(repo, language))), `${route}: project stage is missing`);
          assert.ok(article.includes(escapeHtml(repo.evidence?.[language] || repo.evidence?.en)), `${route}: artifact evidence is missing`);
          assert.match(article, new RegExp(`<dt>${language === 'zh' ? '许可证' : 'License'}<\\/dt>`), `${route}: visible project license status is missing`);
        }
      }
      if (child.id === 'ai4edu') {
        assert.match(source, /data-topic-tier="exploring"/);
        assert.match(source, language === 'zh' ? /相关教学实践/ : /Related teaching practice/);
        assert.match(source, language === 'zh' ? /不代表 AI 教育研究成果或已验证的学习效果/ : /not AI education research results or validated learning outcomes/);
      }
    }
  }
});

test('research summaries distinguish scheduled issues from unqualified in-press records', async () => {
  const scheduled = staticPublications.filter((paper) => paper.issue_date && publicationStatusKey(paper) === 'in_press');
  const unscheduled = staticPublications.filter((paper) => !paper.issue_date && publicationStatusKey(paper) === 'in_press');
  if (!scheduled.length || unscheduled.length) return;
  for (const language of ['en', 'zh']) {
    const source = await fs.readFile(path.join(rootDir, researchRoute(language), 'index.html'), 'utf8');
    assert.doesNotMatch(source, /\d+ in-press papers?|\d+ 篇录用待刊论文/, 'issue-scheduled papers must not be counted as unqualified in-press records');
  }
});

test('research profile has complete English and Chinese fixed-language records', async () => {
  const [english, chinese, chineseHome, profileStyles, profileClient] = await Promise.all([
    fs.readFile(path.join(rootDir, 'resume', 'index.html'), 'utf8'),
    fs.readFile(path.join(rootDir, 'zh', 'resume', 'index.html'), 'utf8'),
    fs.readFile(path.join(rootDir, 'zh', 'index.html'), 'utf8'),
    fs.readFile(path.join(rootDir, 'blog-src', 'assets', 'blog.css'), 'utf8'),
    fs.readFile(path.join(rootDir, 'blog-src', 'assets', 'blog.js'), 'utf8')
  ]);
  assert.match(english, /<title>Academic Profile \| Chenxu Wang \(wcx12\)<\/title>/);
  assert.match(chinese, /<title>学术履历 \| Chenxu Wang \(wcx12\)<\/title>/);
  assert.match(english, /<h2 id="profile-research-interests-title">Research Interests<\/h2>/);
  assert.match(chinese, /<h2 id="profile-研究兴趣-title">研究兴趣<\/h2>/);
  for (const [language, source] of [['en', english], ['zh', chinese]]) {
    const education = source.match(/<section\b[^>]*data-profile-kind="education"[\s\S]*?<\/section>/)?.[0] || '';
    const experience = source.match(/<section\b[^>]*data-profile-kind="experience"[\s\S]*?<\/section>/)?.[0] || '';
    for (const value of [profileData.education.institution, profileData.education.major, profileData.education.period]) {
      assert.ok(education.includes(escapeHtml(value[language])), `${language}: education facts drifted from profileData`);
    }
    assert.equal(experience, '', `${language}: withdrawn experience must not leave a section`);
    const identity = source.match(/<p class="profile-identity">[\s\S]*?<\/p>/)?.[0] || '';
    assert.ok(identity.includes(escapeHtml(profileData.location[language])));
    assert.doesNotMatch(source, /class="profile-status"/);
    assert.doesNotMatch(source, /\{\{(?:EDUCATION|EXPERIENCE|PUBLICATIONS)/);
    const counts = new Map();
    for (const publication of staticPublications) {
      const label = publicationStatusLabel(publication, language);
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    const facts = source.match(/<dl class="profile-facts">[\s\S]*?<\/dl>/)?.[0] || '';
    for (const [label, count] of counts) assert.ok(facts.includes(`${count} ${language === 'zh' ? '篇' : ''}${label}`));
    for (const value of [profileData.education.institution, profileData.education.major, profileData.education.period]) assert.ok(facts.includes(escapeHtml(value[language])));
    const person = jsonLdFor(source).mainEntity;
    assert.equal(person.alumniOf.name, profileData.education.institution.en);
    assert.equal(person.homeLocation.name, profileData.location.en);
    assert.equal(person.worksFor, undefined);
    assert.equal(person.jobTitle, undefined, 'an unconfirmed job title must not be invented');
  }
  assert.doesNotMatch(chinese, />Research Interests</);
  assert.doesNotMatch(chinese, />Current Goal</);
  assert.doesNotMatch(english, /class="blog-post-card research-profile"/);
  for (const source of [english, chinese]) {
    assert.match(source, /<header class="profile-masthead">/);
    assert.match(source, /<p class="profile-identity"><span class="profile-handle">@wcx12<\/span>/);
    assert.match(source, /<div class="profile-command">[\s\S]*?<p class="profile-command-label">/);
    assert.match(source, /<dl class="profile-facts">/);
    assert.match(source, /<details class="profile-directory" open>[\s\S]*?<summary class="profile-directory-toggle">/);
    assert.match(source, /<strong data-profile-current>/);
    assert.doesNotMatch(source, /class="profile-rail"/);
    assert.doesNotMatch(source, /<header class="profile-section-head">\s*<span/);
    assert.doesNotMatch(source, /<span aria-hidden="true">P\d{2}<\/span>/);
    assert.equal(matches(source, /data-profile-section="[^"]+"/g).length, 5);
    for (const kind of ['education', 'publications', 'interests', 'projects', 'skills']) {
      assert.match(source, new RegExp(`data-profile-kind="${kind}"`));
    }
    assert.ok(source.indexOf('data-profile-kind="publications"') < source.indexOf('data-profile-kind="interests"'));
    assert.equal(matches(source, /class="resume-publication-entry"/g).length, staticPublications.length);
    assert.equal(matches(source, /class="resume-publication-index"/g).length, staticPublications.length);
    assert.equal(matches(source, /class="resume-author-self"/g).length, staticPublications.length);
    const profileNavigation = matches(source, /class="profile-section-nav"[\s\S]*?<\/nav>/g)[0][0];
    assert.equal(profileNavigation.match(/<a href=/g)?.length, 5);
    assert.equal(profileNavigation.match(/<a [^>]*aria-label=/g)?.length, 5);
    assert.equal(profileNavigation.match(/data-mobile-label=/g)?.length, 5);
    assert.equal(metaContent(source, 'og:type'), 'profile');
    assert.equal(metaContent(source, 'profile:first_name'), 'Chenxu');
    assert.equal(metaContent(source, 'profile:last_name'), 'Wang');
    assert.equal(metaContent(source, 'profile:username'), 'wcx12');
  }
  assert.match(chinese, /<h3 lang="en"><a href="\.\.\/publications\/tf-vpr\/">TF-VPR/);
  for (const publication of staticPublications) {
    assert.match(english, new RegExp(publication.doi.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(chinese, new RegExp(publication.doi.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(english, new RegExp(`href="\\.\\.\\/publications\\/${publication.slug}\\/"`));
    assert.match(chinese, new RegExp(`href="\\.\\.\\/publications\\/${publication.slug}\\/"`));
  }
  assert.match(profileStyles, /\.profile-layout\s*\{[^}]*display:\s*grid[^}]*grid-template-columns:\s*minmax\(150px, 176px\) minmax\(0, 1fr\)/s);
  assert.match(profileStyles, /\.profile-directory\s*\{[^}]*position:\s*sticky/s);
  assert.match(profileStyles, /\.profile-section\s*\{[^}]*display:\s*block/s);
  assert.match(profileStyles, /\.profile-section\[data-profile-kind="projects"\] \.profile-section-body > ul\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/s);
  assert.match(profileStyles, /\.resume-publication-entry\s*\{[^}]*border-radius:\s*0[^}]*background:\s*transparent/s);
  assert.equal(matches(profileStyles, /Present the profile as an academic dossier instead of a dashboard/g).length, 1);
  assert.doesNotMatch(profileStyles, /\.resume-publication-entry\s*\{[^}]*border-radius:\s*8px/s);
  assert.match(profileStyles, /\.research-profile\[lang="zh-CN"\] :is\(\.profile-heading h1, \[lang="en"\]\)/s);
  assert.doesNotMatch(profileStyles, /\.profile-heading h1\s*\{[^}]*clamp\([^}]*vw/s);
  assert.match(profileStyles, /@media \(max-width: 560px\)[\s\S]*?\.profile-directory-toggle\s*\{[^}]*display:\s*grid[^}]*min-height:\s*48px/s);
  assert.match(profileStyles, /@media \(max-width: 560px\)[\s\S]*?\.profile-section-nav\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)[^}]*overflow:\s*visible/s);
  assert.match(profileStyles, /@media \(max-width: 880px\)[\s\S]*?\.profile-directory\s*\{[^}]*position:\s*static/s);
  assert.match(profileStyles, /@media \(max-width: 880px\)[\s\S]*?\.profile-section\s*\{[^}]*scroll-margin-top:\s*94px/s);
  assert.match(profileClient, /matchMedia\('\(max-width: 560px\)'\)/);
  assert.match(profileClient, /directory\.removeAttribute\('open'\)/);
  assert.match(profileClient, /directoryCurrent\.textContent/);
  assert.match(profileStyles, /@page\s*\{[^}]*size:\s*A4/s);
  assert.match(profileStyles, /@page\s*\{[^}]*margin:\s*8mm 12mm/s);
  assert.match(profileStyles, /@media print[\s\S]*?:root\[data-theme="warm"\],[\s\S]*?:root\[data-theme="mono"\]\s*\{/s);
  assert.match(profileStyles, /@media print[\s\S]*?html,[\s\S]*?\.blog-body\s*\{[^}]*background:\s*#ffffff !important/s);
  assert.match(profileStyles, /@media print[\s\S]*?\.blog-shell\s*\{[^}]*padding:\s*0/s);
  assert.match(profileStyles, /@media print[\s\S]*?\.profile-email-address\s*\{[^}]*display:\s*inline/s);
  assert.match(profileStyles, /@media print[\s\S]*?\.profile-directory,[\s\S]*?display:\s*none !important/s);
  assert.match(profileStyles, /@media print[\s\S]*?\.resume-publication-index\s*\{[^}]*display:\s*block/s);
  assert.doesNotMatch(profileStyles, /counter-reset:\s*profile-project/);
  assert.equal(jsonLdFor(english).inLanguage, 'en');
  assert.equal(jsonLdFor(chinese).inLanguage, 'zh-CN');
  assert.match(chineseHome, /href="(?:\.\/)?resume\/"/);
  assert.doesNotMatch(chineseHome, /href="\.\.\/resume\/"/);
});

test('homepage language mirrors are self-canonical and mutually discoverable', async () => {
  const english = await fs.readFile(path.join(rootDir, 'index.html'), 'utf8');
  const chinese = await fs.readFile(path.join(rootDir, 'zh', 'index.html'), 'utf8');
  const englishUrl = `${SITE.url}/`;
  const chineseUrl = `${SITE.url}/zh/`;

  assert.equal(linkHref(english, 'canonical'), englishUrl);
  assert.equal(linkHref(chinese, 'canonical'), chineseUrl);
  for (const source of [english, chinese]) {
    assert.equal(linkHref(source, 'alternate', 'en'), englishUrl);
    assert.equal(linkHref(source, 'alternate', 'zh-CN'), chineseUrl);
    assert.equal(linkHref(source, 'alternate', 'x-default'), englishUrl);
  }
  for (const [source, url, language, alternate, targetLanguage] of [
    [english, englishUrl, 'en', chineseUrl, 'zh-CN'],
    [chinese, chineseUrl, 'zh-CN', englishUrl, 'en']
  ]) {
    const toggle = source.match(/<a id="blogLangLink"[^>]+href="([^"]+)"[^>]+hreflang="([^"]+)"/);
    assert.ok(toggle, `${language}: missing static language switch`);
    assert.equal(new URL(toggle[1], url).href, alternate);
    assert.equal(toggle[2], targetLanguage);
    assert.equal(metaContent(source, 'og:url'), url);
    const metadata = jsonLdFor(source);
    const profile = graphNode(metadata, 'ProfilePage');
    const website = graphNode(metadata, 'WebSite');
    assert.equal(website.url, englishUrl);
    assert.deepEqual(website.inLanguage, ['en', 'zh-CN']);
    assert.equal(profile.mainEntity['@type'], 'Person');
    assert.equal(profile.mainEntity.name, SITE.author);
    assert.equal(profile.mainEntity['@id'], englishUrl + '#person');
    assert.equal(website.publisher['@id'], profile.mainEntity['@id']);
    assert.equal(profile['@id'], `${url}#profile`);
    assert.equal(profile.inLanguage, language);
  }
});

test('project indexes lead with selected artifacts and retain every repository with provenance', async () => {
  const expectedNames = localRepos.map((repo) => repo.name).sort();
  const rankingOptions = {
    repoAssignments: researchConfig.repoAssignments,
    validTopicIds: researchChildren.map((child) => child.id)
  };
  const expectedOrder = [...localRepos]
    .sort((left, right) => compareRepositoriesByRelevance(left, right, rankingOptions))
    .map((repo) => repo.name);
  const selected = ['FusionTrack', 'major-intel', 'university-island', 'shuxuepeiyou']
    .filter((name) => localRepos.some((repo) => repo.name === name && !repo.fork && !repo.archived));
  const expectedResearch = expectedOrder.filter((name) => !selected.includes(name) && assignedResearchIds(
    localRepos.find((repo) => repo.name === name),
    rankingOptions.repoAssignments,
    rankingOptions.validTopicIds
  ).length);
  const expectedOther = expectedOrder.filter((name) => !selected.includes(name) && !expectedResearch.includes(name));
  for (const language of ['en', 'zh']) {
    const route = projectsRoute(language);
    const source = await fs.readFile(path.join(rootDir, route, 'index.html'), 'utf8');
    const metadata = jsonLdFor(source);
    const page = graphNode(metadata, 'CollectionPage');
    const list = graphNode(metadata, 'ItemList');
    assert.ok(page, `${route}: missing CollectionPage`);
    assert.equal(page.mainEntity['@id'], `${SITE.url}/${route}#projects`);
    assert.equal(list.numberOfItems, localRepos.length);
    assert.equal(list.itemListElement.length, localRepos.length);
    assert.deepEqual(list.itemListElement.map((item) => item.name), expectedOrder, `${route}: JSON-LD must lead with research-relevant work`);
    assert.deepEqual(list.itemListElement.map((item) => item.name).sort(), expectedNames);
    const visibleOrder = matches(source, /data-evidence-key="repo:([^"]+)"/g).map(([, name]) => name);
    assert.deepEqual(visibleOrder, [...selected, ...expectedResearch, ...expectedOther], `${route}: selected projects must lead, followed by ranked research and other work`);
    assert.equal(new Set(visibleOrder).size, localRepos.length, `${route}: repositories must appear exactly once`);
    assert.deepEqual([...visibleOrder].sort(), expectedNames, `${route}: no public repository may be dropped`);
    const selectedGroup = source.match(/<section class="research-section project-evidence-group" data-project-tier="selected"[\s\S]*?<\/section>/)?.[0] || '';
    const researchGroup = source.match(/<section class="research-section project-evidence-group" data-project-tier="research-linked"[\s\S]*?<\/section>/)?.[0] || '';
    const otherGroup = source.match(/<section class="research-section project-evidence-group" data-project-tier="other-public-work"[\s\S]*?<\/section>/)?.[0] || '';
    assert.deepEqual(matches(selectedGroup, /data-evidence-key="repo:([^"]+)"/g).map(([, name]) => name), selected);
    assert.deepEqual(matches(researchGroup, /data-evidence-key="repo:([^"]+)"/g).map(([, name]) => name), expectedResearch);
    assert.deepEqual(matches(otherGroup, /data-evidence-key="repo:([^"]+)"/g).map(([, name]) => name), expectedOther);
    assert.match(selectedGroup, new RegExp(language === 'zh' ? '代表项目' : 'Selected projects'));
    if (expectedResearch.length) assert.match(researchGroup, new RegExp(language === 'zh' ? '其它研究与教学项目' : 'More research and teaching projects'));
    assert.match(otherGroup, new RegExp(language === 'zh' ? '其它公开工作' : 'Other public work'));
    for (const item of list.itemListElement) {
      const repo = localRepos.find((entry) => entry.name === item.name);
      const expectedDescription = language === 'zh' ? (repo.descriptionZh || repo.description) : repo.description;
      const record = evidenceRecords(source).find((entry) => entry.key === `repo:${repo.name}`)?.html || '';
      assert.ok(record, `${route}: missing visible record for ${repo.name}`);
      assert.ok(record.includes(`id="project-${escapeHtml(repo.name)}"`), `${route}: project anchor is missing`);
      assert.ok(record.includes(escapeHtml(expectedDescription)), `${route}: project purpose is missing`);
      assert.ok(record.includes(escapeHtml(repo.evidence?.[language] || repo.evidence?.en)), `${route}: actual artifacts are missing`);
      assert.ok(record.includes(`href="${escapeHtml(repo.html_url)}#readme"`), `${route}: setup entry is missing`);
      const demoUrl = language === 'zh' ? repo.demo_url_zh || repo.demo_url : repo.demo_url;
      if (demoUrl) assert.ok(record.includes(`href="${escapeHtml(demoUrl)}"`), `${route}: localized demo entry is missing for ${repo.name}`);
      if (repo.name === 'major-intel') {
        const links = matches(record, /<a\b[^>]*href="([^"]+)"/g).map(([, href]) => new URL(href, `${SITE.url}/${route}`).href);
        assert.ok(links.includes(`${SITE.url}/${route}major-intel/`), `${route}: project story missing`);
      }
      for (const ref of repo.evidence_refs || []) assert.ok(record.includes(`href="${escapeHtml(ref.url)}"`), `${route}: artifact source link is missing`);
      assert.match(record, /<details class="project-provenance"><summary>/, `${route}: provenance should be folded, not removed`);
      assert.ok(record.includes(escapeHtml(repositoryStageLabel(repo, language))));
      assert.equal(item['@type'], expectedRepositorySchemaType(repo), `${route}: wrong schema type for ${repo.name}`);
      assert.equal(item.description, expectedDescription, `${route}: localized description drifted for ${repo.name}`);
      assert.equal(item.creativeWorkStatus, repositoryStageLabel(repo, language));
      if (repo.fork) {
        assert.equal(item.author, undefined, `${route}: fork must not claim the profile owner as author`);
        assert.equal(item.isBasedOn?.url, repo.source.html_url, `${route}: fork is missing upstream attribution`);
        assert.equal(item.isBasedOn?.codeRepository, repo.source.html_url, `${route}: fork upstream repository is incomplete`);
        assert.match(record, new RegExp(`href="${repo.source.html_url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`), `${route}: fork needs a visible upstream link`);
      } else {
        assert.equal(item.author?.name, SITE.author, `${route}: original work is missing its author`);
      }
      if (item['@type'] === 'LearningResource') assert.equal(item.educationalUse, 'instruction');
      const expectedLicense = repo.license_spdx ? `https://spdx.org/licenses/${encodeURIComponent(repo.license_spdx)}.html` : undefined;
      assert.equal(item.license, expectedLicense, `${route}: license metadata drifted for ${repo.name}`);
      assert.ok(record.includes(escapeHtml(repo.license_spdx || (language === 'zh' ? '未声明仓库许可证' : 'No repository license declared'))));
      assert.ok(record.includes(`href="${escapeHtml(repo.html_url)}"`));
    }
  }
});

test('publication pages expose every canonical DOI record with ordered authors', async () => {
  const expectedDois = staticPublications.map((publication) => publication.doi);
  for (const language of ['en', 'zh']) {
    const route = publicationsRoute(language);
    const source = await fs.readFile(path.join(rootDir, route, 'index.html'), 'utf8');
    const metadata = jsonLdFor(source);
    const page = graphNode(metadata, 'CollectionPage');
    const list = graphNode(metadata, 'ItemList');
    assert.ok(page, `${route}: missing CollectionPage`);
    assert.equal(list.numberOfItems, staticPublications.length, `${route}: publication count must follow canonical data`);
    assert.equal(list.itemListElement.length, staticPublications.length, `${route}: publication ItemList must follow canonical data`);
    assert.ok(list.itemListElement.every((item) => item['@type'] === 'ScholarlyArticle'));
    assert.deepEqual(list.itemListElement.map((item) => item.identifier.value), expectedDois);
    for (const [index, publication] of staticPublications.entries()) {
      const topicIds = researchConfig.paperAssignments[publication.title] || publication.interests || [];
      const topic = researchChildren.find((child) => topicIds.includes(child.id));
      const expectedTopicUrl = `${SITE.url}/${researchRoute(language, `${topic.id}/`)}`;
      assert.deepEqual(
        list.itemListElement[index].author.map((author) => author.name),
        publication.authors.split(';').map((author) => author.trim()),
        `${route}: author order changed for ${publication.doi}`
      );
      assert.equal(list.itemListElement[index].about['@type'], 'DefinedTerm', `${route}: missing publication topic term`);
      assert.equal(list.itemListElement[index].about.termCode, topic.id, `${route}: publication topic mapping changed`);
      assert.equal(list.itemListElement[index].about.url, expectedTopicUrl, `${route}: JSON-LD topic URL is incorrect`);
      assert.equal(list.itemListElement[index].subjectOf?.codeRepository, publication.code_url, `${route}: official implementation is missing from JSON-LD`);
      const expectedPublicationDate = publication.published_date || publication.year;
      assert.equal(list.itemListElement[index].datePublished, expectedPublicationDate, `${route}: publication date must preserve confirmed precision`);
      if (!publication.published_date) assert.notEqual(list.itemListElement[index].datePublished, `${publication.year}-01-01`, `${route}: first publication day must not be invented`);
      assert.equal(list.itemListElement[index].isPartOf?.volumeNumber, publication.volume, `${route}: volume is missing`);
      assert.equal(list.itemListElement[index].isPartOf?.datePublished, publication.issue_date, `${route}: issue date must remain separate from article publication date`);
      assert.equal(list.itemListElement[index].pagination, publication.article_number, `${route}: article number is missing`);
      assert.equal(list.itemListElement[index].isAccessibleForFree, publication.open_access, `${route}: open-access status is missing`);
      assert.equal(list.itemListElement[index].license, publication.license, `${route}: publication license is missing`);
      assert.equal(list.itemListElement[index].creativeWorkStatus, publicationStatusLabel(publication, 'en'), `${route}: publication status is missing from JSON-LD`);

      const record = evidenceRecords(source).find((entry) => entry.key === `paper:${publication.doi}`)?.html || '';
      const detailRoute = publicationRoute(language, publication);
      const detailUrl = `${SITE.url}/${detailRoute}`;
      const detailHref = record.match(/<h3 class="research-evidence-title"[^>]*><a href="([^"]+)"/i)?.[1];
      assert.ok(detailHref, `${route}: publication ${publication.doi} is missing its local record link`);
      assert.equal(new URL(detailHref, `${SITE.url}/${route}`).href, detailUrl, `${route}: publication record link targets the wrong page`);
      const topicHref = record.match(/<a class="publication-topic-link" href="([^"]+)"/i)?.[1];
      assert.ok(topicHref, `${route}: publication ${publication.doi} is missing its visible topic link`);
      assert.equal(new URL(topicHref, `${SITE.url}/${route}`).href, expectedTopicUrl, `${route}: visible and JSON-LD topic URLs differ`);
      assert.match(record, new RegExp(publication.code_url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      const codeOwner = new URL(publication.code_url).pathname.split('/').filter(Boolean)[0];
      assert.ok(record.includes(escapeHtml(language === 'zh' ? `官方实现由 ${codeOwner} 托管。` : `Official implementation hosted by ${codeOwner}.`)), `${route}: concise official implementation attribution is missing`);
      assert.ok(record.includes(escapeHtml(language === 'zh' ? (publication.summaryZh || publication.summary) : publication.summary)), `${route}: paper summary is missing`);
      assert.ok(record.includes(escapeHtml(publicationStatusLabel(publication, language))), `${route}: public status label drifted`);
      for (const key of ['result', 'scope']) {
        const note = publication.research_notes?.[key]?.[language] || publication.research_notes?.[key]?.en;
        if (note) assert.ok(record.includes(escapeHtml(note)), `${route}: ${key} note is missing`);
      }
      for (const [dateField, labelField] of [['online_date', 'onlineLabel'], ['issue_date', 'issueLabel']]) {
        if (!publication[dateField]) continue;
        assert.ok(record.includes(`datetime="${publication[dateField]}"`), `${route}: ${dateField} is missing`);
        const display = publication[labelField]?.[language] || publication[labelField]?.en || publication[dateField];
        const dateText = display.split(/[:：]\s*/).at(-1);
        assert.ok(record.includes(`<time datetime="${publication[dateField]}">${escapeHtml(dateText)}</time>`), 'Time elements should contain the date without repeating the field label');
      }
      if (!publication.online_date) assert.doesNotMatch(record, /Online publication|Available online|在线发表/, `${route}: no online date has been confirmed`);
      assert.match(record, new RegExp(`${publication.venue} ${publication.volume} \\(${publication.year}\\), ${publication.article_number}`));
      assert.doesNotMatch(record, /Published\s*&middot;\s*Published|已发表\s*&middot;\s*已发表/);

      const citationStem = slugify(publication.doi);
      const bibPath = path.join(rootDir, 'publications', 'citations', `${citationStem}.bib`);
      const risPath = path.join(rootDir, 'publications', 'citations', `${citationStem}.ris`);
      const [bibtex, ris] = await Promise.all([fs.readFile(bibPath, 'utf8'), fs.readFile(risPath, 'utf8')]);
      assert.match(record, new RegExp(`href="[^"]*citations/${citationStem}\\.bib" download`));
      assert.match(record, new RegExp(`href="[^"]*citations/${citationStem}\\.ris" download`));
      assert.match(bibtex, new RegExp(`@article\\{${publication.citation_key},`));
      assert.match(bibtex, new RegExp(`doi = \\{${publication.doi.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\}`));
      assert.match(ris, new RegExp(`DO  - ${publication.doi.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
      assert.match(ris, new RegExp(`VL  - ${publication.volume}`));
      if (publicationStatusKey(publication) === 'in_press') {
        const status = publicationStatusLabel(publication, 'en');
        assert.ok(bibtex.includes(`note = {${status}}`));
        assert.ok(ris.includes(`N1  - ${status}`));
      } else {
        assert.doesNotMatch(bibtex, /note = \{In press\}/);
        assert.doesNotMatch(ris, /N1  - In press/);
      }

      const detailSource = await fs.readFile(path.join(rootDir, detailRoute, 'index.html'), 'utf8');
      const detailMetadata = jsonLdFor(detailSource);
      const detailPage = graphNode(detailMetadata, 'WebPage');
      const detailArticle = graphNode(detailMetadata, 'ScholarlyArticle');
      assert.ok(detailPage, `${detailRoute}: missing page-level JSON-LD`);
      assert.ok(detailArticle, `${detailRoute}: JSON-LD must describe one paper`);
      assert.equal(detailPage.inLanguage, language === 'zh' ? 'zh-CN' : 'en');
      assert.equal(detailPage.mainEntity?.['@id'], detailArticle['@id']);
      assert.equal(detailArticle.inLanguage, 'en');
      assert.equal(detailArticle.url, detailUrl, `${detailRoute}: article URL must use the local permanent record`);
      assert.equal(detailArticle.sameAs, publication.link, `${detailRoute}: publisher DOI must remain the authoritative external record`);
      assert.equal(detailArticle.mainEntityOfPage?.['@id'], detailUrl, `${detailRoute}: mainEntityOfPage is missing`);
      assert.equal(detailArticle.identifier?.value, publication.doi, `${detailRoute}: DOI identifier changed`);
      assert.equal(detailArticle.creativeWorkStatus, publicationStatusLabel(publication, 'en'));
      assert.equal(detailArticle.datePublished, expectedPublicationDate);
      assert.equal(detailArticle.isPartOf?.datePublished, publication.issue_date);
      assert.deepEqual(detailArticle.author.map((author) => author.name), publication.authors.split(';').map((author) => author.trim()));
      assert.match(detailSource, new RegExp(`<h1 lang="en">${publication.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}<\\/h1>`));
      assert.match(detailSource, new RegExp((language === 'zh' ? publication.summaryZh : publication.summary).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      for (const key of ['method', 'result', 'scope']) {
        const note = publication.research_notes?.[key]?.[language] || publication.research_notes?.[key]?.en;
        if (note) assert.ok(detailSource.includes(escapeHtml(note)), `${detailRoute}: ${key} note is missing`);
      }
      if (publication.issue_date) assert.ok(detailSource.includes(`datetime="${publication.issue_date}"`));
      if (!publication.online_date) assert.doesNotMatch(detailSource, /Online publication|Available online|在线发表/, `${detailRoute}: unverified online date must not be presented as fact`);
      assert.equal(metaContent(detailSource, 'citation_title'), publication.title);
      assert.deepEqual(
        matches(detailSource, /<meta name="citation_author" content="([^"]+)" \/>/g).map(([, author]) => author),
        publication.authors.split(';').map((author) => author.trim()),
        `${detailRoute}: Highwire author order changed`
      );
      assert.equal(metaContent(detailSource, 'citation_publication_date'), publication.citation_date);
      assert.equal(metaContent(detailSource, 'citation_online_date'), publication.online_date?.replaceAll('-', '/') || '');
      assert.equal(metaContent(detailSource, 'citation_journal_title'), publication.venue);
      assert.equal(metaContent(detailSource, 'citation_volume'), publication.volume);
      assert.equal(metaContent(detailSource, 'citation_firstpage'), publication.article_number);
      assert.equal(metaContent(detailSource, 'citation_doi'), publication.doi);
      assert.equal(metaContent(detailSource, 'citation_abstract_html_url'), detailUrl);
      assert.equal(metaContent(detailSource, 'article:published_time'), publication.published_date || '');
      assert.match(detailSource, new RegExp(`href="[^"]*citations/${citationStem}\\.bib" download`));
      assert.match(detailSource, new RegExp(`href="[^"]*citations/${citationStem}\\.ris" download`));
    }
    const visibleDois = matches(source, /data-evidence-key="paper:([^"]+)"/g).map(([, doi]) => doi);
    assert.deepEqual(visibleDois, expectedDois, `${route}: visible DOI records differ from JSON-LD`);
    assert.doesNotMatch(source, /DOI-verified/i);
  }
});

test('citation export links keep touch-sized download targets', async () => {
  const styleSource = await fs.readFile(path.join(rootDir, 'blog-src', 'assets', 'blog.css'), 'utf8');
  assert.match(
    styleSource,
    /\.research-meta a\[download\]\s*\{[^}]*min-width:\s*44px[^}]*min-height:\s*44px/s
  );
});

test('sitemap covers every configured fixed-language route', async () => {
  const sitemap = await fs.readFile(path.join(rootDir, 'sitemap.xml'), 'utf8');
  const posts = sourcePosts;
  const discoveryPosts = selectLanguagePosts(posts, 'en');
  const discovery = deriveBlogDiscovery(discoveryPosts);
  const topicEvidenceParts = (topicId) => ({
    repositories: localRepos.filter((repo) => new Set([
      ...(repo.interests || []),
      ...(researchConfig.repoAssignments[repo.name] || [])
    ]).has(topicId)).length,
    publications: staticPublications.filter((publication) => new Set([
      ...(publication.interests || []),
      ...(researchConfig.paperAssignments[publication.title] || [])
    ]).has(topicId)).length,
    posts: discoveryPosts.filter((post) => (post.research || []).includes(topicId)).length
  });
  const topicEvidenceCount = (topicId) => Object.values(topicEvidenceParts(topicId)).reduce((sum, count) => sum + count, 0);
  const topicEvidenceScore = (topicId) => {
    const evidence = topicEvidenceParts(topicId);
    return evidence.repositories + evidence.posts + (evidence.publications * 2);
  };
  const topicIsIndexable = (child) => child.indexable === true
    ? topicEvidenceCount(child.id) > 0
    : child.indexable === false
      ? false
      : topicEvidenceScore(child.id) >= 2;
  const indexableRoutes = ['en', 'zh'].flatMap((language) => [
    resumeRoute(language),
    researchRoute(language),
    ...researchChildren.filter(topicIsIndexable).map((child) => researchRoute(language, `${child.id}/`)),
    projectsRoute(language),
    `${projectsRoute(language)}major-intel/`,
    publicationsRoute(language),
    ...staticPublications.map((publication) => publicationRoute(language, publication))
  ]);
  for (const route of indexableRoutes) {
    assert.match(sitemap, new RegExp(`<loc>${`${SITE.url}/${route}`.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>`), `${route}: missing from sitemap`);
  }
  for (const child of researchChildren) {
    for (const language of ['en', 'zh']) {
      const route = researchRoute(language, `${child.id}/`);
      const locationPattern = new RegExp(`<loc>${`${SITE.url}/${route}`.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>`);
      const source = await fs.readFile(path.join(rootDir, route, 'index.html'), 'utf8');
      if (topicIsIndexable(child)) {
        assert.match(sitemap, locationPattern);
        assert.match(source, /<meta name="robots" content="index,follow,max-image-preview:large"/);
      } else {
        assert.doesNotMatch(sitemap, locationPattern);
        assert.match(source, /<meta name="robots" content="noindex,follow"/);
      }
      if (topicEvidenceCount(child.id) === 0) {
        assert.match(source, language === 'zh' ? /正在探索的研究方向/ : /exploratory direction/);
      }
    }
  }

  const entries = matches(sitemap, /<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>/g);
  assert.equal(entries.length, matches(sitemap, /<url>/g).length, 'every sitemap URL must be well formed');
  for (const [, location, lastmod] of entries) {
    if (!lastmod) continue;
    assert.match(lastmod, /^\d{4}-\d{2}-\d{2}$/, `${location}: invalid lastmod`);
    assert.ok(Number.isFinite(Date.parse(`${lastmod}T00:00:00Z`)), `${location}: unparseable lastmod`);
  }
  const lastmodByUrl = new Map(entries.map(([, location, lastmod = '']) => [location, lastmod]));
  assert.equal(lastmodByUrl.size, entries.length, 'sitemap routes must not be duplicated');
  const expectedRoutes = [
    '', 'zh/', 'blog/', ...indexableRoutes,
    ...posts.map((post) => `blog/posts/${post.slug}/`),
    ...(discovery.archive.indexable ? ['blog/archive/'] : []),
    ...discovery.activeTagEntries.map(([tag]) => `blog/tags/${slugify(tag)}/`)
  ];
  assert.deepEqual([...lastmodByUrl.keys()].sort(), expectedRoutes.map((route) => `${SITE.url}/${route}`).sort(), 'sitemap must contain exactly the indexable source-backed routes');
  assert.equal(lastmodByUrl.get(`${SITE.url}/zh/`), lastmodByUrl.get(`${SITE.url}/`));
  const validDate = (value) => {
    const day = String(value || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return '';
    const time = Date.parse(`${day}T00:00:00Z`);
    return Number.isFinite(time) && new Date(time).toISOString().startsWith(day) ? day : '';
  };
  const latestDate = (values) => values.map(validDate).filter(Boolean).sort().at(-1) || '';
  const latestProjectDate = latestDate(localRepos.map((repo) => repo.updated_at || repo.pushed_at));
  const latestPublicationDate = latestDate(staticPublications.map((publication) => publication.updated_at));
  const latestPostDate = latestDate(discoveryPosts.map((post) => post.updated || post.date));
  const topicDates = researchChildren.map((child) => {
    const date = latestDate(expectedTopicEvidence(child).map((item) => item.type === 'BlogPosting'
      ? item.value.updated || item.value.date
      : item.value.updated_at || item.value.pushed_at));
    if (topicIsIndexable(child)) {
      for (const language of ['en', 'zh']) assert.equal(lastmodByUrl.get(`${SITE.url}/${researchRoute(language, `${child.id}/`)}`), date);
    }
    return date;
  });
  const latestResearchDate = latestDate(topicDates);
  const majorIntelDate = validDate(localRepos.find(repo => repo.name === 'major-intel')?.updated_at);
  for (const language of ['en', 'zh']) {
    assert.equal(lastmodByUrl.get(`${SITE.url}/${projectsRoute(language)}`), latestProjectDate);
    assert.equal(lastmodByUrl.get(`${SITE.url}/${projectsRoute(language)}major-intel/`), majorIntelDate);
    assert.equal(lastmodByUrl.get(`${SITE.url}/${publicationsRoute(language)}`), latestPublicationDate);
    assert.equal(lastmodByUrl.get(`${SITE.url}/${researchRoute(language)}`), latestResearchDate);
  }
  for (const publication of staticPublications) {
    assert.equal(lastmodByUrl.get(`${SITE.url}/${publicationRoute('en', publication)}`), validDate(publication.updated_at));
    assert.equal(lastmodByUrl.get(`${SITE.url}/${publicationRoute('zh', publication)}`), validDate(publication.updated_at));
  }
  for (const child of researchChildren.filter((item) => !topicIsIndexable(item))) {
    assert.equal(lastmodByUrl.get(`${SITE.url}/research/${child.id}/`), undefined, 'thin research topics must stay out of the sitemap');
  }
  const latestProfileDate = latestDate([latestProjectDate, latestPublicationDate, latestResearchDate]);
  assert.equal(lastmodByUrl.get(`${SITE.url}/resume/`), latestProfileDate);
  assert.equal(lastmodByUrl.get(`${SITE.url}/zh/resume/`), latestProfileDate);
  assert.equal(lastmodByUrl.get(`${SITE.url}/`), latestDate([latestPostDate, latestProjectDate, latestPublicationDate, latestResearchDate]));
  assert.equal(lastmodByUrl.get(`${SITE.url}/blog/`), latestPostDate);
  if (discovery.archive.indexable) assert.equal(lastmodByUrl.get(`${SITE.url}/blog/archive/`), latestPostDate);
  for (const post of posts) assert.equal(lastmodByUrl.get(`${SITE.url}/blog/posts/${post.slug}/`), validDate(post.updated || post.date));
  for (const [tag] of discovery.activeTagEntries) {
    assert.equal(lastmodByUrl.get(`${SITE.url}/blog/tags/${slugify(tag)}/`), latestDate(posts.filter((post) => post.tags.includes(tag)).map((post) => post.updated || post.date)));
  }
});

test('RSS declares itself and preserves post taxonomy', async () => {
  const rss = await fs.readFile(path.join(rootDir, 'rss.xml'), 'utf8');
  assert.match(rss, /xmlns:atom="http:\/\/www\.w3\.org\/2005\/Atom"/);
  assert.match(rss, /xmlns:content="http:\/\/purl\.org\/rss\/1\.0\/modules\/content\/"/);
  assert.match(rss, /xmlns:dc="http:\/\/purl\.org\/dc\/elements\/1\.1\/"/);
  assert.match(rss, /<atom:link href="https:\/\/wcx12\.github\.io\/wcx12\/rss\.xml" rel="self" type="application\/rss\+xml" \/>/);
  const feedPosts = selectLanguagePosts(sourcePosts, 'en').slice(0, 20);
  const items = matches(rss, /<item>([\s\S]*?)<\/item>/g).map(([, item]) => item);
  assert.equal(items.length, feedPosts.length, 'RSS must contain exactly the selected public articles');
  for (const post of feedPosts) {
    const url = `${SITE.url}/blog/posts/${post.slug}/`;
    const item = items.find((value) => value.includes(`<link>${escapeHtml(url)}</link>`));
    assert.ok(item, `RSS is missing published article ${post.slug}`);
    for (const category of [post.category, ...post.tags]) {
      assert.ok(item.includes(`<category>${escapeHtml(category)}</category>`));
    }
    assert.match(item, /<dc:creator>Chenxu Wang<\/dc:creator>/);
    assert.match(item, /<content:encoded><!\[CDATA\[[\s\S]+?<\/content:encoded>/);
  }
  if (writingSystem && feedPosts.includes(writingSystem)) {
    assert.match(rss, /src="https:\/\/wcx12\.github\.io\/wcx12\/blog\/posts\/building-a-research-writing-system\/media\/publishing-flow\.png\?v=[a-f0-9]{12}"/);
  }
});

test('fixed routes ignore stored language while preserving theme selection', async () => {
  const [source, styles] = await Promise.all([
    fs.readFile(path.join(rootDir, 'blog-src', 'assets', 'blog.js'), 'utf8'),
    fs.readFile(path.join(rootDir, 'blog-src', 'assets', 'blog.css'), 'utf8')
  ]);
  assert.match(source, /const fixedLanguage = document\.documentElement\.dataset\.fixedLanguage/);
  assert.match(source, /function readStorage\(key, fallback = ''\)[\s\S]*?try[\s\S]*?localStorage\.getItem\(key\)[\s\S]*?catch/);
  assert.match(source, /function writeStorage\(key, value\)[\s\S]*?try[\s\S]*?localStorage\.setItem\(key, value\)[\s\S]*?catch/);
  assert.match(source, /normalizeLang\(fixedLanguage \|\| readStorage\(LANG_KEY\) \|\| systemLanguage\)/);
  const normalizeSource = source.slice(source.indexOf('function normalizeLang('), source.indexOf('function readStorage('));
  const languageInit = source.slice(source.indexOf('const fixedLanguage ='), source.indexOf('function t('));
  for (const [fixed, saved, system, expected] of [
    ['en', 'zh', 'zh-CN', 'en'], ['zh', 'en', 'en-US', 'zh'],
    ['', 'en', 'zh-CN', 'en'], ['', '', 'zh-CN', 'zh'], ['', '', 'fr-FR', 'en']
  ]) {
    const storage = new Map([['wcx12-lang', saved], ['wcx12-theme', 'warm']]);
    const language = runInNewContext(`${normalizeSource}\n${languageInit}\ncurrentLang;`, {
      LANG_KEY: 'wcx12-lang', languages: ['en', 'zh'],
      document: { documentElement: { dataset: { fixedLanguage: fixed } } },
      navigator: { languages: [system], language: system },
      readStorage: (key) => storage.get(key) || '', writeStorage: (key, value) => storage.set(key, value)
    });
    assert.equal(language, expected, `fixed=${fixed}, saved=${saved}, system=${system}`);
    assert.equal(storage.get('wcx12-theme'), 'warm', 'language selection must not change the saved theme');
    if (fixed) assert.equal(storage.get('wcx12-lang'), expected);
  }
  assert.match(source, /if \(fixedLanguage\) writeStorage\(LANG_KEY, currentLang\)/);
  assert.match(source, /if \(!fixedLanguage\) writeStorage\(LANG_KEY, currentLang\)/);
  assert.match(source, /applyTheme\(readStorage\(THEME_KEY, 'neon'\)\)/);
  assert.match(source, /langToggle\.lang = currentLang === 'zh' \? 'en' : 'zh-CN'/);
  assert.match(source, /lang_target_aria: '切换到中文界面'/);
  assert.match(source, /lang_target_aria: 'Switch to the English interface'/);
  assert.match(source, /blogMenu\?\.addEventListener\('focusout',[\s\S]*?!blogMenu\.contains\(event\.relatedTarget\)[\s\S]*?setBlogMenuOpen\(false\)/);
  assert.match(source, /window\.matchMedia\('\(min-width: 1024px\)'\)/);
  assert.match(styles, /@media \(max-width: 1023px\)\s*\{[\s\S]*?\.blog-menu:not\(\[open\]\) > \.blog-nav\s*\{[^}]*display:\s*none/s);
  assert.match(styles, /@media \(min-width: 1024px\)\s*\{[\s\S]*?\.blog-menu:not\(\[open\]\) > \.blog-nav\s*\{[^}]*display:\s*flex/s);
  assert.match(styles, /\.blog-menu:not\(\[open\]\) > \.blog-nav\s*\{[^}]*display:\s*none/s);
  assert.match(styles, /\.blog-hint summary:focus-visible\s*\{[^}]*outline:\s*3px solid var\(--pink\);[^}]*outline-offset:\s*3px;/s);
  assert.doesNotMatch(styles, /\.blog-hint summary:focus-visible\s*\{[^}]*outline:\s*none/s);
  assert.doesNotMatch(styles, /\.code-copy:focus-visible\s*\{[^}]*outline:\s*none/s);
  assert.doesNotMatch(styles, /\.research-topic-link:focus-visible\s*\{[^}]*outline:\s*none/s);
  assert.doesNotMatch(styles, /\.code-copy:hover,\s*\.code-copy:focus-visible\s*\{[^}]*outline:\s*none/s);
  assert.doesNotMatch(styles, /\.research-topic-link:hover,\s*\.research-topic-link:focus-visible\s*\{[^}]*outline:\s*none/s);
});

test('GitHub Actions are pinned and do not expose a long-lived metrics token', async () => {
  const workflowDir = path.join(rootDir, '.github', 'workflows');
  const workflows = await walk(workflowDir, (file) => /\.ya?ml$/i.test(file));
  assert.ok(workflows.length > 0, 'expected workflow files');
  for (const file of workflows) {
    const source = await fs.readFile(file, 'utf8');
    for (const line of source.split(/\r?\n/).filter((value) => /^\s*-?\s*uses:/.test(value))) {
      assert.match(line, /@[a-f0-9]{40}(?:\s|$)/i, `${path.basename(file)}: action must use a full commit SHA`);
    }
    assert.doesNotMatch(source, /METRICS_TOKEN/, `${path.basename(file)}: metrics must use the job-scoped token`);
  }
});

test('scheduled publishing builds before validating generated output', async () => {
  const source = await fs.readFile(path.join(rootDir, '.github', 'workflows', 'blog-build.yml'), 'utf8');
  assert.match(source, /schedule:\s*\n\s*- cron: "17 16 \* \* \*"/);
  assert.match(source, /SITE_TIME_ZONE: Asia\/Shanghai/);
  assert.match(source, /actions\/checkout@df4cb1c069e1874edd31b4311f1884172cec0e10/);
  assert.match(source, /actions\/setup-node@48b55a011bda9f5d6aeb4c2d9c7362e8dae4041e/);
  const repositorySync = source.indexOf('- name: Synchronize public repository metadata');
  const sourceValidation = source.indexOf('- name: Validate source content');
  const build = source.indexOf('- name: Build site');
  const generatedValidation = source.indexOf('- name: Validate generated site');
  const packageArtifact = source.indexOf('- name: Package public Pages artifact');
  const validateArtifact = source.indexOf('- name: Validate public Pages artifact');
  const uploadArtifact = source.indexOf('- name: Upload GitHub Pages artifact');
  const commit = source.indexOf('- name: Commit generated site');
  assert.ok(repositorySync < sourceValidation
    && sourceValidation < build
    && build < generatedValidation
    && generatedValidation < packageArtifact
    && packageArtifact < validateArtifact
    && validateArtifact < uploadArtifact
    && uploadArtifact < commit, 'scheduled publishing steps are in an unsafe order');
  assert.match(source, /if: github\.event_name == 'schedule' \|\| github\.event_name == 'workflow_dispatch'/);
  assert.match(source, /id: repository_sync\s*\n\s*if:[^\n]+\n\s*continue-on-error: true/);
  assert.match(source, /run: node scripts\/sync-github-repos\.mjs/);
  assert.match(source, /if: steps\.repository_sync\.outcome == 'failure'/);
  assert.match(source, /building from the last committed snapshot/);
  assert.match(source, /git add site-data\.js index\.html blog research projects publications zh resume/);
  assert.match(source, /persist-credentials: false/);
  assert.match(source, /GH_TOKEN: \$\{\{ github\.token \}\}/);
  assert.match(source, /pages: write/);
  assert.match(source, /id-token: write/);
  assert.match(source, /github\.repository_owner == 'wcx12'/);
  assert.match(source, /github\.ref_name == github\.event\.repository\.default_branch/);
  assert.match(source, /concurrency:\s*\n\s*group: portfolio-publish-\$\{\{ github\.repository \}\}\s*\n\s*cancel-in-progress: false/);
  assert.doesNotMatch(source, /\n\s+paths:/, 'every default-branch push must be eligible to publish the explicit public artifact');
  assert.match(source, /actions\/configure-pages@[a-f0-9]{40}/);
  assert.match(source, /actions\/upload-pages-artifact@[a-f0-9]{40}/);
  assert.match(source, /actions\/deploy-pages@[a-f0-9]{40}/);
  assert.match(source, /path: output\/pages/);
  assert.match(source, /include-hidden-files: true/);
  const quality = await fs.readFile(path.join(rootDir, '.github', 'workflows', 'quality.yml'), 'utf8');
  assert.match(quality, /- name: Validate rebuilt site\s*\n\s*run: npm run validate/);
  assert.match(quality, /npm run package:pages && npm run test:pages/);
  assert.match(quality, /git diff --exit-code -- index\.html blog research projects publications zh resume/);
});

test('research mapping workflow validates, rebuilds, and commits to the protected default branch', async () => {
  const workflow = await fs.readFile(path.join(rootDir, '.github', 'workflows', 'research-config-update.yml'), 'utf8');
  const applyScript = await fs.readFile(path.join(rootDir, 'scripts', 'apply-research-config.mjs'), 'utf8');
  const schema = await fs.readFile(path.join(rootDir, 'scripts', 'research-config-schema.js'), 'utf8');
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /persist-credentials: false/);
  assert.match(workflow, /if: \$\{\{ github\.repository_owner == 'wcx12' && github\.ref_name == github\.event\.repository\.default_branch \}\}/);
  assert.match(workflow, /environment: github-pages/);
  assert.match(workflow, /ref: \$\{\{ github\.event\.repository\.default_branch \}\}/);
  assert.match(workflow, /fetch-depth: 0/);
  assert.match(workflow, /concurrency:\s*\n\s*group: portfolio-publish-\$\{\{ github\.repository \}\}\s*\n\s*cancel-in-progress: false/);
  assert.match(workflow, /RESEARCH_CONFIG_UPDATE_BASE64: \$\{\{ inputs\.update_payload_base64 \}\}/);
  const sync = workflow.indexOf('name: Synchronize target branch');
  const validate = workflow.indexOf('name: Validate submitted mapping');
  const build = workflow.indexOf('name: Build site');
  const generatedValidation = workflow.indexOf('name: Validate generated site');
  const packageArtifact = workflow.indexOf('name: Package public Pages artifact');
  const uploadArtifact = workflow.indexOf('name: Upload GitHub Pages artifact');
  const commit = workflow.indexOf('name: Commit mapping');
  const deployArtifact = workflow.indexOf('name: Deploy GitHub Pages artifact');
  assert.ok(sync < validate && validate < build && build < generatedValidation && generatedValidation < packageArtifact);
  assert.ok(packageArtifact < uploadArtifact && uploadArtifact < commit && commit < deployArtifact);
  assert.ok(validate < workflow.indexOf('GH_TOKEN: ${{ github.token }}'));
  assert.match(workflow, /git add research-config\.json index\.html blog research projects publications zh resume publications\.md rss\.xml sitemap\.xml package-lock\.json/);
  assert.match(workflow, /actions\/configure-pages@[a-f0-9]{40}/);
  assert.match(workflow, /actions\/upload-pages-artifact@[a-f0-9]{40}/);
  assert.match(workflow, /actions\/deploy-pages@[a-f0-9]{40}/);
  assert.match(workflow, /pages: write/);
  assert.match(workflow, /id-token: write/);
  assert.doesNotMatch(workflow, /pages\/builds/);
  assert.match(applyScript, /normalizeResearchConfigUpdatePayload/);
  assert.match(schema, /payload\.version !== 1/);
  assert.match(schema, /payload\.expected_sha256/);
  assert.match(schema, /config: normalizeResearchConfigValue\(payload\.config\)/);
  assert.match(applyScript, /const configPath = path\.join\(rootDir, 'research-config\.json'\)/);
  assert.match(applyScript, /currentHash !== expectedHash/);
  assert.doesNotMatch(applyScript, /process\.env\.GH_TOKEN|github\.com/);
});

test('local draft preview rejects rebinding and symlink escapes', async () => {
  const source = await fs.readFile(path.join(rootDir, 'scripts', 'serve-preview.mjs'), 'utf8');
  const buildSource = await fs.readFile(path.join(rootDir, 'scripts', 'build-blog.mjs'), 'utf8');
  assert.match(source, /allowedHosts = new Set\(\[`\$\{host\}:\$\{port\}`, `localhost:\$\{port\}`\]\)/);
  assert.match(source, /const previewRootReal = await fs\.realpath\(previewRoot\)/);
  assert.match(source, /async function confinedRealPath\(target\)/);
  assert.match(source, /path\.relative\(previewRootReal, realTarget\)/);
  assert.match(source, /if \(!allowedHosts\.has\(requestHost\)\)/);
  assert.match(source, /'X-Frame-Options': 'DENY'/);
  const scaffold = buildSource.match(/const scaffold = \[([\s\S]*?)\];/)?.[1] || '';
  for (const entry of ['site-tokens.css', 'site-nav.css', 'site-motion.js', 'theme-init.js', 'assets', 'zh']) {
    assert.ok(scaffold.includes("'" + entry + "'"), 'draft preview must include ' + entry);
  }
  assert.doesNotMatch(scaffold, /'script\.js'|'homepage-bootstrap\.js'|'research-scanner\.js'/);
  assert.match(buildSource, /const scaffold = \[[\s\S]*?'blog',[\s\S]*?'projects',[\s\S]*?'resume'/, 'draft preview navigation must include the public Projects route');
});

test('public publication source and generated profile contain every canonical DOI', async () => {
  const source = await fs.readFile(path.join(rootDir, 'publications.md'), 'utf8');
  const headings = [...source.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
  assert.deepEqual(headings, [...new Set(staticPublications.map((paper) => publicationStatusLabel(paper, 'en')))]);
  const profile = await fs.readFile(path.join(rootDir, 'resume', 'index.html'), 'utf8');
  for (const publication of staticPublications) {
    const escapedDoi = publication.doi.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(source, new RegExp(escapedDoi), `publications.md is missing ${publication.doi}`);
    assert.match(profile, new RegExp(escapedDoi), `generated profile is missing ${publication.doi}`);
  }
  assert.doesNotMatch(source, /coming soon|work in progress/i);
});
