import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import test from 'node:test';
import { evidenceForTopic } from './build-blog.mjs';
import { loadPosts, SITE } from './blog-content.mjs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const config = JSON.parse(await fs.readFile(new URL('research-config.json', root), 'utf8'));
const children = config.interests.flatMap((interest) => interest.children);
const recommendation = children.find((child) => child.id === 'generative-recommendation');
const legacyTopics = {
  agent: 'projects/',
  ai4edu: 'teaching/',
  'generative-retrieval': 'research/generative-recommendation/'
};
const { posts } = await loadPosts(fileURLToPath(root));

test('the new research topic is supported by public experiment notes rather than a software or publication claim', () => {
  assert.equal(recommendation.indexable, true);
  for (const language of ['en', 'zh']) {
    const evidence = evidenceForTopic(recommendation.id, posts, language);
    assert.ok(evidence.every(item => item.type === 'BlogPosting'));
    const experiment = posts.find(post => post.translationKey === 'tiger-semantic-id-codebook-capacity' && post.lang === language);
    if (experiment) assert.ok(evidence.some(item => item.value.slug === experiment.slug));
  }
});

for (const language of ['en', 'zh']) {
  const prefix = language === 'zh' ? 'zh/' : '';
  test(`${language}: only index the new topic while its evidence is published`, async () => {
    const route = `${prefix}research/${recommendation.id}/`;
    const html = await fs.readFile(new URL(`${route}index.html`, root), 'utf8');
    const hasEvidence = posts.some(post => post.research.includes(recommendation.id));
    assert.match(html, hasEvidence ? /<meta name="robots" content="index,follow,max-image-preview:large"/ : /<meta name="robots" content="noindex,follow"/);
    const sitemap = await fs.readFile(new URL('sitemap.xml', root), 'utf8');
    assert.equal(sitemap.split(`<loc>${SITE.url}/${route}</loc>`).length - 1, Number(hasEvidence));
  });

  test(`${language}: old topic bookmarks redirect to the corresponding public section without generating search duplicates`, async () => {
    const sitemap = await fs.readFile(new URL('sitemap.xml', root), 'utf8');
    for (const [id, destination] of Object.entries(legacyTopics)) {
      assert.ok(!children.some(child => child.id === id));
      const route = prefix + 'research/' + id + '/';
      const url = SITE.url + '/' + route;
      const target = SITE.url + '/' + prefix + destination;
      const html = await fs.readFile(new URL(route + 'index.html', root), 'utf8');
      assert.match(html, /<meta name="robots" content="noindex/);
      assert.ok(!sitemap.includes('<loc>' + url + '</loc>'));
      assert.ok(html.includes('<link rel="canonical" href="' + target + '"'));
      const refresh = html.match(/<meta http-equiv="refresh" content="0;\s*url=([^"]+)"/i);
      assert.ok(refresh, 'Missing redirect at ' + url);
      assert.equal(new URL(refresh[1], url).href, target);
      const links = [...html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map(m => new URL(m[1], url).href);
      assert.ok(links.includes(target), 'Missing fallback link at ' + url);
    }
  });

  test(`${language}: explicitly excluded topics remain noindex and outside sitemap`, async () => {
    const sitemap = await fs.readFile(new URL('sitemap.xml', root), 'utf8');
    for (const child of children.filter((item) => item.indexable === false)) {
      const route = `${prefix}research/${child.id}/`;
      const html = await fs.readFile(new URL(`${route}index.html`, root), 'utf8');
      assert.match(html, /<meta name="robots" content="noindex,follow"/);
      assert.ok(!sitemap.includes(`<loc>${SITE.url}/${route}</loc>`));
    }
  });
}
