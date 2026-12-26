import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { profileData } from '../profile-data.js';
import { localRepos, staticPublications } from '../site-data.js';
import { loadPosts, slugify } from './blog-content.mjs';
import { deriveBlogDiscovery, postTranslationKey, selectLanguagePosts } from './blog-discovery.mjs';
import { classifyResearchTopic, publicationStatusLabel } from './portfolio-ranking.js';
import {
  blogArchiveBody,
  blogIndexBody,
  createMarkdownRenderer,
  evidenceForTopic,
  evidenceHtml,
  evidenceSections,
  hydrateResumeSource,
  personEntity,
  publicationCountSummary,
  publicationDatesHtml,
  publicationHighwireMeta,
  publicationResearchNotesHtml,
  publicationSchema,
  researchTopicBody,
  selectedProjectEvidence,
  variantCardsHtml
} from './build-blog.mjs';

// Importing the generator exposes pure renderers; these tests never build or write pages.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
test('the Agent walkthrough is on the dedicated project page, with a direct link in each home edition', async () => {
  for (const prefix of ['', 'zh/']) {
    const html = await fs.readFile(path.join(root, prefix + 'index.html'), 'utf8');
    const detail = await fs.readFile(path.join(root, prefix + 'projects/major-intel/index.html'), 'utf8');
    assert.match(html, /<main\b[\s\S]*?<a\b[^>]*href="(?:\.\/)?projects\/major-intel\/"/);
    assert.doesNotMatch(html, /researchScanner|data-major-story|scanner-play/);
    assert.match(detail, /data-major-story/);
    assert.match(detail, /href="\.\.\/"/);
  }
});
const { posts } = await loadPosts(root);
const chineseWritingSystem = posts.find((post) => post.slug === 'building-a-research-writing-system-zh');
const config = JSON.parse(await fs.readFile(path.join(root, 'research-config.json'), 'utf8'));
const children = config.interests.flatMap((interest) => interest.children);
const ctx = { link: (target) => `/${target.replace(/index\.html$/, '')}` };
const runtime = await fs.readFile(path.join(root, 'blog-src/assets/blog.js'), 'utf8');

function elements(html) {
  return [...html.matchAll(/<(?:a|li)\b[^>]*\bdata-post-group="([^"]+)"[^>]*>/g)].map(([tag, group]) => ({
    tag, group, lang: tag.match(/data-post-lang="([^"]+)"/)?.[1], hidden: /\shidden(?:\s|>)/.test(tag)
  }));
}

function clientFunction(name, context = {}) {
  const start = runtime.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `missing browser function ${name}`);
  const end = runtime.indexOf('\nfunction ', start + 1);
  return runInNewContext(`${runtime.slice(start, end)}\n${name};`, context);
}

test('blog and archive show exactly one English-first fallback per translation group without JS', () => {
  const selected = selectLanguagePosts(posts, 'en');
  for (const [html, expected] of [[blogIndexBody(posts, ctx), selected.slice(0, 6)], [blogArchiveBody(posts, ctx), selected]]) {
    const visible = elements(html).filter((item) => !item.hidden);
    assert.equal(visible.length, expected.length);
    assert.equal(new Set(visible.map((item) => item.group)).size, expected.length);
    for (const post of expected) {
      assert.equal(visible.find((item) => item.group === postTranslationKey(post))?.lang, post.lang);
    }
    if (expected.some((post) => post.lang === 'zh')) assert.match(html, /Chinese original/);
  }
});

test('fallback visibility is group-based and independent of source ordering', () => {
  const make = (slug, lang, translationKey) => ({
    slug, lang, translationKey, featured: false, title: 'Public fixture', description: 'Language fallback fixture.',
    category: 'Research Notes', date: '2026-07-10', tags: [], research: [], readingMinutes: 1
  });
  const variants = [make('pair-zh', 'zh', 'pair'), make('only-zh', 'zh', 'only'), make('pair-en', 'en', 'pair')];
  for (const post of selectLanguagePosts(variants, 'en')) {
    const visible = elements(variantCardsHtml(ctx, variants, post)).filter((item) => !item.hidden);
    assert.equal(visible.length, 1);
    assert.equal(visible[0].lang, post.lang);
  }
});

test('browser language selection keeps a single variant, including the Chinese-only article', () => {
  const recentGroups = new Set(selectLanguagePosts(posts, 'en').slice(0, 6).map(postTranslationKey));
  for (const currentLang of ['en', 'zh']) {
    const nodes = elements(blogIndexBody(posts, ctx)).map((item) => ({
      dataset: { postGroup: item.group, postLang: item.lang }, hidden: item.hidden
    }));
    const sync = clientFunction('syncPostLanguageVisibility', {
      currentLang, document: { querySelectorAll: () => nodes }
    });
    sync();
    const visible = nodes.filter((node) => !node.hidden);
    const expected = selectLanguagePosts(posts, currentLang).filter((post) => recentGroups.has(postTranslationKey(post)));
    assert.equal(visible.length, expected.length);
    assert.equal(new Set(visible.map((node) => node.dataset.postGroup)).size, expected.length);
    for (const post of expected) {
      assert.equal(visible.find((node) => node.dataset.postGroup === postTranslationKey(post)).dataset.postLang, post.lang);
    }
  }
  const normalize = clientFunction('normalizeLang', { languages: ['en', 'zh'] });
  assert.equal(normalize('zh-CN'), 'zh');
  assert.equal(normalize('ZH-tw'), 'zh');
  assert.equal(normalize('en-US'), 'en');
  assert.match(runtime, /navigator\.languages\?\.\[0\] \|\| navigator\.language/);
  assert.match(runtime, /fixedLanguage \|\| readStorage\(LANG_KEY\) \|\| systemLanguage/);
  assert.match(runtime, /original_zh: 'Chinese original'/);
});

test('tag statistic equals the available tag links, without counting translation duplicates', () => {
  const display = selectLanguagePosts(posts, 'en');
  const discovery = deriveBlogDiscovery(display);
  const html = blogIndexBody(posts, ctx);
  const links = [...html.matchAll(/href="\/blog\/tags\/([^"]+)\/"/g)];
  assert.equal(links.length, discovery.activeTagEntries.length);
  if (discovery.showStats) assert.match(html, new RegExp(`<strong>${links.length}</strong> <span data-blog-i18n="stat_topics">`));
  else assert.doesNotMatch(html, /data-blog-i18n="stat_topics"/);
  for (const [tag, count] of discovery.activeTagEntries) {
    assert.ok(count >= 2);
    assert.ok(links.some(([, slug]) => slug === slugify(tag)));
  }
});

test('latest writing stays chronological and featured is a badge rather than a duplicate section', () => {
  const html = blogIndexBody(posts, ctx);
  const visible = elements(html).filter((item) => !item.hidden);
  const display = selectLanguagePosts(posts, 'en');
  const ordered = display.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  assert.deepEqual(visible.map((item) => item.group), ordered.map(postTranslationKey));
  if (ordered.some((post) => post.featured)) assert.match(html, /class="blog-featured-label"/);
  assert.doesNotMatch(html, /<h2[^>]*data-blog-i18n="section_featured_title"/);
  assert.doesNotMatch(html, /blog-stat-grid/);
  const regions = ['hero', ...(ordered.length ? ['recent'] : []), ...(deriveBlogDiscovery(display).activeTagEntries.length ? ['topics'] : [])];
  for (const region of regions) assert.ok(html.includes(`data-blog-i18n="hint_${region}"`));
});

test('Chinese writing-system Markdown links directly to its own source', { skip: !chineseWritingSystem }, () => {
  const post = chineseWritingSystem;
  const oldHref = 'https://github.com/wcx12/wcx12/blob/main/content/posts/2026-07-10-building-a-research-writing-system/index.md';
  const newHref = oldHref.replace('/2026-07-10-building-a-research-writing-system/', '/2026-07-10-building-a-research-writing-system-zh/');
  assert.ok(post.content.includes(newHref));
  assert.ok(!post.content.includes(oldHref));
  const rendered = createMarkdownRenderer().render(post.content, post).html;
  assert.ok(rendered.includes(`href="${newHref}"`));
  assert.ok(!rendered.includes(`href="${oldHref}"`));
});

test('TIGER variants map to one reading topic with no canvas or demo route', () => {
  const topic = children.find((child) => child.id === 'generative-retrieval');
  assert.equal(topic?.animation, 'none');
  const tiger = posts.filter((post) => post.translationKey === 'tiger-semantic-id-codebook-capacity');
  assert.ok(tiger.every((post) => post.research.includes(topic.id)));
  const reading = posts.find((post) => post.slug === 'tiger-generative-retrieval-reading');
  if (reading) assert.ok(reading.research.includes(topic.id));
  for (const language of ['en', 'zh']) {
    const html = researchTopicBody(posts, topic, language, ctx);
    const evidence = evidenceForTopic(topic.id, posts, language);
    assert.ok(html.includes(`data-topic-tier="${classifyResearchTopic(topic, evidence).tier}"`));
    assert.doesNotMatch(html, /<canvas|research-demo-link|\/demo/);
    const writing = evidence.filter((item) => item.type === 'BlogPosting');
    const expected = selectLanguagePosts(posts, language).filter((post) => post.research.includes(topic.id));
    assert.deepEqual(writing.map((item) => item.value.slug).sort(), expected.map((post) => post.slug).sort());
    if (expected.length) assert.match(html, /href="#evidence-BlogPosting"/);
    else assert.doesNotMatch(html, /href="#evidence-BlogPosting"/);
    if (language === 'en' && expected.some((post) => post.lang === 'zh')) assert.match(html, /Chinese original/);
    assert.equal(new Set(writing.map((item) => postTranslationKey(item.value))).size, writing.length);
    const selectedTiger = selectLanguagePosts(tiger, language)[0];
    if (selectedTiger) {
      assert.equal(writing.find((item) => item.value.translationKey === selectedTiger.translationKey)?.value.lang, selectedTiger.lang);
    }
  }
});

test('teaching repositories stay Exploring and are not labelled AI research results', () => {
  const topic = children.find((child) => child.id === 'ai4edu');
  const evidence = evidenceForTopic(topic.id, posts);
  const teaching = evidence.filter((item) => item.type === 'SoftwareSourceCode');
  for (const name of ['shuxuepeiyou', 'hlpp-crossword', 'tetrahedron-visualizer']) {
    assert.ok(teaching.some((item) => item.value.name === name));
  }
  assert.equal(classifyResearchTopic(topic, teaching).tier, 'exploring');
  const html = evidenceSections(ctx, teaching, 'en');
  assert.match(html, /Related teaching practice/);
  assert.match(html, /not AI education research results or validated learning outcomes/);
  assert.doesNotMatch(html, /id="evidence-SoftwareSourceCode"/);
});

test('representative projects have real artifacts, stable anchors, setup links, and folded provenance', () => {
  const evidence = localRepos.map((value) => ({ type: 'SoftwareSourceCode', key: `repo:${value.name}`, value }));
  const selected = selectedProjectEvidence(evidence);
  assert.deepEqual(selected.map((item) => item.value.name), ['FusionTrack', 'major-intel', 'university-island', 'shuxuepeiyou']);
  for (const item of selected) {
    const html = evidenceHtml(ctx, item, 'en');
    assert.ok(html.includes(`id="project-${item.value.name}"`));
    assert.ok(html.includes(`${item.value.html_url}#readme`));
    assert.match(html, /class="project-artifact"/);
    assert.match(html, /<details class="project-provenance">/);
    assert.doesNotMatch(html, /<details class="project-provenance" open|<dt>Public evidence<\/dt>|<dt>Stage<\/dt>/);
    if (item.value.demo_url) assert.ok(html.includes(item.value.demo_url));
  }
  const fork = evidence.find((item) => item.value.fork);
  if (fork) assert.ok(evidenceHtml(ctx, fork, 'en').includes(fork.value.source.html_url));
});

test('optional paper notes are escaped, localized, and absent when missing', () => {
  assert.equal(publicationResearchNotesHtml({}, 'en'), '');
  assert.equal(publicationResearchNotesHtml({ research_notes: { result: { en: {} } } }, 'en'), '');
  const notes = { research_notes: { method: { en: 'Method <script>' }, result: { en: 'A & B', zh: 'result-zh' }, scope: { en: 'Limited to this experiment.' } } };
  const html = publicationResearchNotesHtml(notes, 'zh');
  assert.match(html, /result-zh/);
  assert.match(html, /Method &lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.doesNotMatch(publicationResearchNotesHtml(notes, 'en', { compact: true }), /Method &lt;/);
  for (const publication of staticPublications) {
    const rendered = evidenceHtml(ctx, { type: 'ScholarlyArticle', value: publication }, 'en');
    assert.match(rendered, /class="publication-summary"/);
    assert.match(rendered, /Official implementation hosted by ddfs430/);
    assert.doesNotMatch(rendered, /Hosting note|not claimed as this profile/);
  }
});

test('online and issue dates are independent; legacy publication dates never imply online dates', () => {
  const paper = { ...staticPublications[0], title: 'Example', published_date: '2026-06-22', issue_date: '2026-10-28', issueLabel: { en: '28 October 2026' } };
  const html = publicationDatesHtml(paper, 'en');
  assert.match(html, /Issue date/);
  assert.match(html, /datetime="2026-10-28"/);
  assert.doesNotMatch(html, /Online publication|2026-06-22/);
  assert.doesNotMatch(publicationHighwireMeta(paper, '/paper/'), /citation_online_date/);
  assert.match(publicationDatesHtml({ ...paper, online_date: '2026-07-01' }, 'en'), /Online publication/);
  assert.match(publicationHighwireMeta({ ...paper, online_date: '2026-07-01' }, '/paper/'), /citation_online_date" content="2026\/07\/01"/);
  const published = staticPublications.find((item) => item.slug === 'synergistic-learning-active-learning');
  assert.equal(published.issue_date, '2026-10-28');
  const schema = publicationSchema(published);
  assert.equal(schema.datePublished, published.issue_date);
  assert.equal(schema.isPartOf.datePublished, published.issue_date);
  assert.doesNotMatch(publicationHighwireMeta(published, '/paper/'), /citation_online_date/);
  assert.equal(publicationStatusLabel(published, 'en'), 'Published');
  assert.equal(publicationStatusLabel(published, 'zh'), '已发表');
  assert.equal(publicationCountSummary(staticPublications, 'en'), '2 Published');
  assert.equal(publicationCountSummary(staticPublications, 'zh'), '2 篇已发表');
  const scheduled = { ...published, status: 'In press', status_key: 'in_press', published_date: undefined };
  assert.equal(publicationSchema(scheduled).datePublished, scheduled.year);
  assert.equal(publicationStatusLabel(scheduled, 'en'), 'Issue scheduled');
});

test('resume source retains education and location without withdrawn employment', async () => {
  for (const language of ['en', 'zh']) {
    const source = await fs.readFile(path.join(root, language === 'zh' ? 'resume.zh.md' : 'resume.md'), 'utf8');
    const hydrated = hydrateResumeSource(source, language);
    assert.ok(hydrated.includes(profileData.education.major[language]));
    assert.ok(hydrated.includes(profileData.education.period[language]));
    assert.doesNotMatch(source, /EXPERIENCE_|CURRENT_WORK|^## (?:Experience|经历)$/m);
    assert.match(hydrated, /\{\{PUBLICATIONS\}\}/);
    assert.doesNotMatch(hydrated, /\{\{(?:EDUCATION|EXPERIENCE)_/);
  }
  const person = personEntity();
  assert.equal(person.homeLocation.name, profileData.location.en);
  assert.equal(person.alumniOf.name, profileData.education.institution.en);
  assert.equal(person.worksFor, undefined);
  assert.equal(person.jobTitle, undefined);
});

test('layout explicitly hides unselected variants and compacts the blog first screen', async () => {
  const css = await fs.readFile(path.join(root, 'blog-src/assets/blog.css'), 'utf8');
  assert.match(css, /\[data-post-group\]\[hidden\]\s*\{\s*display:\s*none\s*!important/);
  assert.match(css, /\.blog-hero\.blog-index-hero\s*\{[^}]*padding:\s*24px 0/s);
  assert.match(css, /\.publication-research-notes > div\s*\{[^}]*minmax\(0, 1fr\)/s);
});

test('shared identity and demo modules are fingerprinted and copied into draft previews', async () => {
  const source = await fs.readFile(path.join(root, 'scripts/build-blog.mjs'), 'utf8');
  const fingerprint = source.slice(source.indexOf('async function computeAssetVersion('), source.indexOf('return hash.digest(', source.indexOf('async function computeAssetVersion(')));
  const scaffold = source.slice(source.indexOf('const scaffold = ['), source.indexOf('for (const relativePath of scaffold)'));
  for (const filename of ['profile-data.js', 'site-motion.js', 'assets/alignment.js', 'assets/figures.js', 'assets/figures.css', 'assets/project-story.css', 'assets/project-story.js']) {
    assert.ok(fingerprint.includes(`'${filename}'`), filename);
    assert.ok(scaffold.includes(`'${filename.split('/')[0]}'`), filename);
  }
  const shell = source.slice(source.indexOf('const shellText ='), source.indexOf('function hintHtml('));
  assert.match(shell, /nav_blog: 'Blog'/);
  assert.match(shell, /nav_profile: 'Resume'/);
  assert.doesNotMatch(shell, /nav_blog: 'Writing'|nav_profile: 'Profile'/);
});
