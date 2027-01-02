import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { profileData } from '../profile-data.js';
import { localRepos, staticPublications, ORCID_ID } from '../site-data.js';
import {
  RESEARCH_CONFIG_LIMITS,
  WORKFLOW_DISPATCH_INPUT_MAX_LENGTH
} from './research-config-schema.js';

const read = relative => fs.readFile(new URL('../' + relative, import.meta.url), 'utf8');
const researchConfig = JSON.parse(await read('research-config.json'));
const topicIds = new Set(researchConfig.interests.flatMap(interest => interest.children.map(child => child.id)));
const home = { en: await read('index.html'), zh: await read('zh/index.html') };
const content = html => html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';

for (const [language, html] of Object.entries(home)) {
  const zh = language === 'zh';
  const label = zh ? 'zh-CN' : 'en';
  const body = content(html);
  test(language + ': home conveys the same verified profile in metadata and readable copy', () => {
    assert.ok(body);
    assert.match(html, new RegExp('<html[^>]* lang="' + label + '"[^>]* data-fixed-language="' + language + '"'));
    assert.match(html, /<body[^>]*\beditorial-home\b/);
    assert.equal((body.match(/<h1\b/g) ?? []).length, 1);
    assert.match(body, /<h1\b[^>]*>[\s\S]*?Chenxu Wang[\s\S]*?<\/h1>/);
    assert.ok(body.includes(profileData.affiliation[language]));
    assert.ok(body.includes(profileData.location[language]));
    const entities = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/g)].map(m => JSON.parse(m[1]));
    const profile = entities.find(item => item['@type'] === 'ProfilePage');
    const website = entities.find(item => item['@type'] === 'WebSite');
    assert.ok(profile?.mainEntity && website?.publisher);
    const person = profile.mainEntity;
    assert.equal(website.publisher['@id'], person['@id']);
    assert.equal(person['@type'], 'Person');
    assert.equal(person.name, profileData.name);
    assert.equal(person.identifier.propertyID, 'ORCID');
    assert.equal(person.identifier.value, ORCID_ID);
    assert.equal(person.homeLocation.name, profileData.location.en);
    assert.equal(person.alumniOf.name, profileData.education.institution.en);
    assert.equal(person.worksFor, undefined);
    assert.equal(person.jobTitle, undefined);
    assert.doesNotMatch(html, /data-i18n="timeline_2026"|heroPreviewCanvas|id="typeTarget"/);
  });

  test(language + ': the homepage compares matched descriptors and preserves every observation without JS', () => {
    const figure = body.match(/<figure\b[^>]*data-recall\b[\s\S]*?<\/figure>/)?.[0];
    assert.ok(figure);
    assert.match(figure, /17 × 768/);
    assert.match(figure, /CAM \+ CLS[\s\S]*CAM \+ GAM \+ CLS/);
    assert.ok(figure.includes(staticPublications.find(paper => paper.slug === 'tf-vpr').link));
    assert.match(figure, /<button\b[^>]*data-set="0"[^>]*aria-pressed="true"/);
    assert.deepEqual([...figure.matchAll(/<button\b[^>]*data-set="(\d+)"/g)].map(m => m[1]), ['0','1','2','3']);
    assert.match(figure, /data-series="0"[\s\S]*<details\b[^>]*data-recall-all\b[^>]*>[\s\S]*data-series="1"[\s\S]*data-series="2"[\s\S]*data-series="3"[\s\S]*<\/details>/);
    const observations = [...figure.matchAll(/data-series="\d+"[\s\S]*?<strong>([\d.]+%)<\/strong>[\s\S]*?<strong>([\d.]+%)<\/strong>[\s\S]*?data-delta[^>]*>([^·<]+)/g)];
    assert.deepEqual(observations.map(([, before, after, dataset]) => [dataset.trim(), before, after]), [
      ['SVOX Night', '38.2%', '40.7%'], ['SVOX Sun', '61.7%', '61.7%'],
      ['SVOX Rain', '57.1%', '57.6%'], ['MSLS-val', '57.4%', '57.7%']
    ]);
    assert.doesNotMatch(body, /data-alignment|<(?:iframe|dialog)\b|id="(?:researchScanner|openCommand|repoMap|readmeDrawer|interactiveLab)"/);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, references] of html.matchAll(/\s(?:aria-labelledby|aria-describedby|aria-controls|for)="([^"]+)"/g)) {
      for (const id of references.split(/\s+/)) assert.ok(ids.includes(id), 'missing control reference ' + id);
    }
  });

  test(language + ': first-author contributions and companion code are credited separately from exploratory work', () => {
    const papers = [...body.matchAll(/<article\b[^>]*data-publication="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
    assert.equal(papers.length, 2);
    for (const [, slug, row] of papers) {
      const source = staticPublications.find(paper => paper.slug === slug);
      assert.ok(source && row.includes(source.link) && row.includes(source.code_url));
      assert.match(row, zh ? /第一作者[\s\S]*我的贡献/ : /First author[\s\S]*My role/);
      assert.match(row, /<a\b[^>]+>[^<]*ddfs430<\/a>/);
    }
    assert.match(body, zh ? /研究探索[\s\S]*随机种子/ : /Exploratory study[\s\S]*random seed/);
    assert.match(body, zh ? /本科毕业设计/ : /Undergraduate thesis/);
  });

  test(language + ': the registration page retains the labelled scan control and attribution', async () => {
    const topic = await read((zh ? 'zh/' : '') + 'research/point-cloud-registration/index.html');
    const figure = content(topic).match(/<figure\b[^>]*data-alignment\b[\s\S]*?<\/figure>/)?.[0];
    assert.ok(figure);
    assert.match(figure, /<canvas\b[^>]*role="img"[^>]*aria-label="[^"]+"/);
    assert.match(figure, /<figcaption[\s\S]*?href="https:\/\/graphics\.stanford\.edu\/data\/3Dscanrep\/"/);
    assert.match(figure, /<input\b[^>]*type="range"[^>]*min="0"[^>]*max="100"[^>]*value="20"/);
    assert.match(figure, /<button\b[^>]*type="button"[^>]*>[^<]+<\/button>/);
    assert.match(figure, /<output\b[^>]*for="alignment-range"[^>]*>20%<\/output>/);
    assert.match(figure, /<label\b[^>]*for="alignment-range"/);
    assert.match(figure, /<div class="alignment-control" hidden>/);
    assert.match(topic, /assets\/alignment\.js\?v=[a-f0-9]{12}/);
  });

  test(language + ': local assets have a release stamp and no preview or heavy research module is preloaded', async () => {
    const scripts = [...html.matchAll(/<script\b[^>]*src="([^"]+)"/g)].map(match => match[1]);
    const styles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]);
    const all = [...scripts, ...styles];
    assert.ok(scripts.some(src => src.includes('assets/landing.js?')));
    assert.ok(!scripts.some(src => src.includes('assets/alignment.js?')));
    assert.ok(!styles.some(href => href.includes('assets/job-example.css?')), 'job controls only appear on the engineering page');
    assert.ok(body.includes('href="#practice"') && body.includes('href="#selected-research"'));
    assert.ok(scripts.some(src => src.includes('site-motion.js?')));
    assert.ok(styles.some(href => href.includes('assets/editorial.css?')));
    assert.ok(styles.some(href => href.includes('site-tokens.css?')));
    assert.ok(!styles.some(href => href.includes('blog/assets/blog.css')), 'home needs only its own and shared styles');
    assert.ok(html.indexOf('theme-init.js?') > 0 && html.indexOf('theme-init.js?') < html.indexOf('site-tokens.css?'));
    for (const asset of all) {
      assert.match(asset, /^(?:\.\.?\/)?[\w./-]+\.(?:js|css)\?v=[a-f0-9]{12}$/);
      assert.doesNotMatch(asset, /(?:hero-|featured-posters|research-scanner|research-canvas|repo-map|topic-|vendor\/three|homepage-bootstrap|homepage-i18n|site-data)/);
    }
    assert.equal(new Set(all.map(href => href.split('?v=')[1])).size, 1);
    const icon = html.match(/<link[^>]+rel="icon"[^>]+href="([^"]+)"/)?.[1];
    assert.equal(icon?.split('/').pop(), 'favicon.svg?v=' + all[0].split('?v=')[1]);
    assert.doesNotMatch(html, /fonts\.(?:googleapis|gstatic)\.com|rel="modulepreload"[^>]+(?:research-|topic-|three)/i);
    const bytes = await Promise.all(scripts.map(async src => {
      const file = new URL(src, new URL(zh ? '../zh/' : '../', import.meta.url));
      return Buffer.byteLength((await fs.readFile(file, 'utf8')).replaceAll('\r\n', '\n'));
    }));
    assert.ok(bytes.reduce((sum, value) => sum + value, 0) < 190 * 1024, 'homepage runtime exceeded its total JS budget');
  });

  test(language + ': home requires neither repository credentials nor remote tracking images', () => {
    assert.match(html, /http-equiv="Content-Security-Policy"[^>]*script-src 'self';/);
    assert.doesNotMatch(html, /type="password"|github_pat_|<img\b[^>]+src="(?:https?:)?\/\/|on(?:click|load|input)=/i);
    assert.doesNotMatch(body, /managerUpdatePayload|wcx12-github-token|Registration Sandbox|\banomal(?:y|ies|ous|y-detection)\b/i);
  });
}

test('the point cloud uses a local scan, retains a fallback image and never runs a frame loop', async () => {
  const script = await read('assets/alignment.js');
  const styles = await read('assets/editorial.css');
  const scan = await fs.readFile(new URL('../assets/bunny.bin', import.meta.url));
  const preview = await fs.readFile(new URL('../assets/bunny-still.webp', import.meta.url));
  assert.equal(scan.length, 17_974 * 6, 'the scan must contain six bytes of position and normal data per point');
  assert.equal(preview.toString('ascii', 8, 12), 'WEBP');
  assert.match(script, /new URL\(['"]\.\/bunny\.bin['"], import\.meta\.url\)/);
  assert.doesNotMatch(script, /\b(?:requestAnimationFrame|setInterval|setTimeout)\s*\(|getBoundingClientRect\(/);
  assert.match(styles, /:not\(\[data-ready="true"\]\)[^{]+\{[^}]*bunny-still\.webp/);
});

test('initial settings respect reduced motion, reject unknown themes and purge old credentials even if one store fails', async () => {
  const source = await read('theme-init.js');
  for (const reduced of [false, true]) {
    for (const theme of ['warm', 'mono', 'neon', 'invalid', null]) {
      const dataset = {};
      const removed = [];
      const storage = {
        removeItem(key) {
          if (theme === null) throw new Error('storage disabled');
          removed.push('local/' + key);
        },
        getItem(key) {
          if (theme === null) throw new Error('storage disabled');
          if (key === 'wcx12-motion' && theme === 'mono') return 'off';
          return key === 'wcx12-theme' ? theme : null;
        }
      };
      const sessionStorage = { removeItem: key => removed.push('session/' + key) };
      const matchMedia = query => ({ matches: reduced && query.includes('prefers-reduced-motion') });
      let ready;
      const document = { documentElement: { dataset }, querySelector: () => null,
        addEventListener(name, callback) { if (name === 'DOMContentLoaded') ready = callback; }
      };
      runInNewContext(source, { matchMedia, localStorage: storage, sessionStorage, document });
      assert.equal(dataset.navLoading, '');
      ready();
      assert.equal(dataset.navLoading, undefined);
      assert.ok(removed.includes('session/wcx12-github-token'));
      if (theme) assert.ok(removed.includes('local/wcx12-github-token'));
      assert.equal(dataset.theme, ['mono', 'warm'].includes(theme) ? theme : 'neon');
      assert.equal(dataset.motion, reduced || theme === 'mono' ? 'off' : 'on');
      assert.equal(dataset.blogMotion, dataset.motion);
    }
  }
});

test('research mapping remains bounded and token-free on public pages', async () => {
  assert.equal(RESEARCH_CONFIG_LIMITS.assignments, 512);
  assert.equal(RESEARCH_CONFIG_LIMITS.idsPerAssignment, 64);
  assert.equal(RESEARCH_CONFIG_LIMITS.itemNameLength, 300);
  assert.equal(RESEARCH_CONFIG_LIMITS.localizedTextLength, 1200);
  assert.equal(WORKFLOW_DISPATCH_INPUT_MAX_LENGTH, 65_535);
  for (const file of ['site-motion.js', 'assets/landing.js', 'assets/alignment.js', 'blog-src/assets/blog.js']) {
    assert.doesNotMatch(await read(file), /Authorization:\s*[\x60'"]Bearer|github_pat_|api\.github\.com\/(?:repos|users)|raw\.githubusercontent\.com/);
  }
  const workflow = await read('scripts/apply-research-config.mjs');
  assert.match(workflow, /normalizeResearchConfigUpdateInput\(process\.env\.RESEARCH_CONFIG_UPDATE_BASE64\)/);
  assert.match(workflow, /normalizeResearchConfigUpdatePayload\(JSON\.parse\(/);
});

test('canonical repository and publication data stays unique and classifiable', () => {
  assert.ok(localRepos.length >= 9, 'repository snapshot unexpectedly lost records');
  assert.equal(new Set(localRepos.map((repo) => repo.name)).size, localRepos.length, 'repository names must be unique');
  assert.equal(new Set(localRepos.map((repo) => repo.html_url)).size, localRepos.length, 'repository URLs must be unique');
  for (const repo of localRepos) {
    assert.ok(repo.descriptionZh, `${repo.name} is missing a curated Chinese description`);
    assert.ok(repo.stage?.en && repo.stage?.zh, `${repo.name} is missing a bilingual maturity stage`);
    assert.ok(repo.evidence?.en && repo.evidence?.zh, `${repo.name} is missing a bilingual public-evidence note`);
  }
  assert.equal(localRepos.find((repo) => repo.name === 'codex-pet-battle')?.stage?.en, 'Planning');
  assert.equal(localRepos.find((repo) => repo.name === 'TrendRadar')?.stage?.en, 'Upstream fork');
  assert.ok(localRepos.every((repo) => Object.hasOwn(repo, 'license_spdx')), 'repository license status must be explicit');
  assert.ok(
    localRepos.every((repo) => repo.license_spdx === null || /^[A-Za-z0-9.+-]+$/.test(repo.license_spdx)),
    'repository SPDX values must be null or normalized identifiers'
  );
  const demoRepos = new Set(localRepos.filter((repo) => repo.demo_url).map((repo) => repo.name));
  for (const name of ['FusionTrack', 'shuxuepeiyou', 'tetrahedron-visualizer']) {
    assert.ok(demoRepos.has(name), `${name} unexpectedly lost its public demo`);
  }
  assert.ok(localRepos.filter((repo) => repo.demo_url).every((repo) => /^https:\/\//.test(repo.demo_url)));

  assert.ok(staticPublications.length >= 2, 'canonical publication data unexpectedly lost verified papers');
  assert.equal(new Set(staticPublications.map((publication) => publication.doi)).size, staticPublications.length, 'publication DOIs must be unique');
  assert.equal(new Set(staticPublications.map((publication) => publication.slug)).size, staticPublications.length, 'publication route slugs must be unique');
  for (const doi of ['10.1016/j.neucom.2026.133399', '10.1016/j.neucom.2026.134314']) {
    assert.ok(staticPublications.some((publication) => publication.doi === doi), `verified publication is missing: ${doi}`);
  }
  for (const publication of staticPublications) {
    assert.match(publication.slug || '', /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${publication.doi} has an invalid publication route slug`);
    assert.ok(publication.summaryZh, `${publication.doi} is missing a Chinese summary`);
    assert.ok((publication.published_date || publication.issue_date) && publication.volume && publication.article_number, `${publication.doi} is missing canonical bibliographic data`);
    assert.ok(publication.citation_key && publication.citation_month && publication.citation_date, `${publication.doi} is missing citation export data`);
    assert.equal(publication.open_access, true, `${publication.doi} open-access status drifted`);
    assert.match(publication.license || '', /^https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/$/);
    assert.match(publication.code_url || '', /^https:\/\/github\.com\/ddfs430\//);
    assert.ok(publication.code_note?.en && publication.code_note?.zh, `${publication.doi} is missing a bilingual code-hosting note`);
  }

  const assignmentGroups = [
    ...Object.entries(researchConfig.repoAssignments),
    ...Object.entries(researchConfig.paperAssignments),
    ...localRepos.map((repo) => [repo.name, repo.interests || []]),
    ...staticPublications.map((publication) => [publication.title, publication.interests || []])
  ];
  for (const [name, assignments] of assignmentGroups) {
    for (const id of assignments) assert.ok(topicIds.has(id), `${name} uses unknown research topic ${id}`);
  }

  assert.deepEqual(researchConfig.repoAssignments.FusionTrack, ['point-cloud-registration']);
  assert.equal(
    researchConfig.interests.flatMap((domain) => domain.children).find((child) => child.id === 'point-cloud-registration')?.indexable,
    true,
    'the manually reviewed core registration topic should remain indexable'
  );
  assert.deepEqual(topicIds, new Set(['vpr', 'medical-image-analysis', 'generative-recommendation', 'point-cloud-registration']));
  for (const { name, interests = [] } of localRepos) {
    if (name === 'FusionTrack') continue;
    assert.deepEqual(researchConfig.repoAssignments[name] ?? [], [], name + ' is not a research artifact');
    assert.deepEqual(interests, [], name + ' must not reappear via an automatic research tag');
  }
  assert.deepEqual(
    researchConfig.paperAssignments['Synergistic learning for active learning: A unified training objective for sample-efficient medical image classification'],
    ['medical-image-analysis']
  );
});
