import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { assertPublicEditor } from './package-pages.mjs';
import './blog-privacy.test.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifactDir = path.join(rootDir, 'output', 'pages');
const projectPath = '/wcx12/';

async function walk(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) files.push({ absolute, type: 'symlink' });
    else if (entry.isDirectory()) files.push(...await walk(absolute));
    else if (entry.isFile()) files.push({ absolute, type: 'file' });
  }
  return files;
}

function relative(file) {
  return path.relative(artifactDir, file).replace(/\\/g, '/');
}

test('Pages artifact contains only the explicit public surface', async () => {
  const entries = await walk(artifactDir);
  const paths = entries.map((entry) => relative(entry.absolute));
  assert.ok(paths.includes('.nojekyll'));
  for (const required of [
    'index.html',
    'content.css',
    'site-tokens.css',
    'site-nav.css',
    'site-motion.js',
    'site-motion.css',
    'assets/alignment.js',
    'assets/bunny.bin',
    'assets/job-example.css',
    'assets/semantic-comparison.css',
    'assets/portfolio-sections.css',
    'assets/landing.js',
    'teaching/index.html',
    'zh/teaching/index.html',
    'research/generative-recommendation/index.html',
    'zh/research/generative-recommendation/index.html',
    'assets/bunny-still.webp',
    'assets/figures.js',
    'assets/figures.css',
    'assets/reading.css',
    'assets/editorial.css',
    'assets/cv.css',
    'assets/project-story.css',
    'assets/project-story.js',
    'theme-init.js',
    'zh/index.html',
    'resume/index.html',
    'zh/resume/index.html',
    'blog/index.html',
    'blog/drafts/index.html',
    'research/index.html',
    'projects/index.html',
    'projects/major-intel/index.html',
    'zh/projects/major-intel/index.html',
    'publications/index.html',
    'publications/citations/10-1016-j-neucom-2026-133399.bib',
    'publications/citations/10-1016-j-neucom-2026-133399.ris',
    'publications/citations/10-1016-j-neucom-2026-134314.bib',
    'publications/citations/10-1016-j-neucom-2026-134314.ris',
    'scripts/portfolio-ranking.js',
    'scripts/research-config-schema.js'
  ]) assert.ok(paths.includes(required), `artifact is missing ${required}`);

  assert.ok(entries.every((entry) => entry.type === 'file'), 'Pages artifact must not contain symbolic links');
  assert.ok(paths.every((value) => !value.endsWith('.md')), 'source Markdown must not be deployed');
  assert.ok(paths.every((value) => !/\.(?:markdown|map)$/i.test(value)), 'source sidecars must not be deployed');
  assert.deepEqual(paths.filter((value) => /^blog\/drafts\//i.test(value)), ['blog/drafts/index.html']);
  assert.deepEqual(await fs.readdir(path.join(artifactDir, 'blog', 'drafts')), ['index.html'], 'only the public editor shell may be deployed under blog/drafts');
  assert.ok(paths.every((value) => !/^(?:\.git|\.github|blog-src|content|node_modules)(?:\/|$)/.test(value)));
  for (const forbidden of ['resume.html', 'publications.html', 'publications.md', 'resume.md', 'resume.zh.md']) {
    assert.ok(!paths.includes(forbidden), `source-derived duplicate leaked into artifact: ${forbidden}`);
  }
});

test('public editor shell and runtime contain no legacy draft data transport', async () => {
  const shell = await fs.readFile(path.join(artifactDir, 'blog', 'drafts', 'index.html'), 'utf8');
  assertPublicEditor(shell, { shell: true });
  for (const entry of await walk(path.join(artifactDir, 'blog', 'assets'))) {
    if (entry.absolute.endsWith('.js')) assertPublicEditor(await fs.readFile(entry.absolute, 'utf8'));
  }
});

test('every local HTML asset and link remains inside the Pages artifact', async () => {
  const entries = await walk(artifactDir);
  const htmlFiles = entries.filter((entry) => entry.type === 'file' && entry.absolute.endsWith('.html'));
  for (const file of htmlFiles) {
    const source = await fs.readFile(file.absolute, 'utf8');
    for (const match of source.matchAll(/\b(?:href|src)="([^"]+)"/gi)) {
      const raw = match[1];
      if (!raw || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(raw)) continue;
      const clean = decodeURIComponent(raw.split(/[?#]/, 1)[0]);
      if (!clean) continue;
      let target;
      if (clean.startsWith('/')) {
        assert.ok(clean.startsWith(projectPath), `${relative(file.absolute)} uses a host-root path outside ${projectPath}: ${raw}`);
        target = path.resolve(artifactDir, clean.slice(projectPath.length));
      } else {
        target = path.resolve(path.dirname(file.absolute), clean);
      }
      if (/[\\/]$/.test(clean)) target = path.join(target, 'index.html');
      const withinArtifact = path.relative(artifactDir, target);
      assert.ok(withinArtifact && !withinArtifact.startsWith('..') && !path.isAbsolute(withinArtifact), `${relative(file.absolute)} escapes artifact: ${raw}`);
      const exists = await fs.stat(target).then(() => true, () => false);
      assert.ok(exists, `${relative(file.absolute)} references missing artifact file: ${raw}`);
    }
  }
});

test('the public release ships the same interactive modules as the static build without obsolete demo assets', async () => {
  const paths = (await walk(artifactDir)).map(entry => relative(entry.absolute));
  const obsolete = /^(?:assets\/vendor\/three(?:[/.]|$)|(?:hero-[\w-]+|featured-posters|topic-[\w-]+|repo-map|research-(?:canvas|scanner)|homepage-bootstrap|script|styles)\.(?:js|css)$)/;
  assert.deepEqual(paths.filter(name => obsolete.test(name)), []);
  for (const file of ['site-motion.js', 'assets/alignment.js', 'assets/bunny.bin', 'assets/project-story.js', 'assets/figures.js']) {
    const packed = await fs.readFile(path.join(artifactDir, file));
    assert.ok(packed.length > 0);
    assert.deepEqual(packed, await fs.readFile(path.join(rootDir, file)), file);
  }
  const scripts = await fs.readdir(path.join(artifactDir, 'scripts'));
  assert.deepEqual(scripts.sort(), ['portfolio-ranking.js', 'research-config-schema.js']);
});

test('locally served fonts ship with their open font licenses', async () => {
  const fonts = path.join(artifactDir, 'assets', 'fonts');
  for (const [slug, family] of [['newsreader', 'Newsreader'], ['space-grotesk', 'SpaceGrotesk'], ['jetbrains-mono', 'JetBrainsMono']]) {
    const font = await fs.readFile(path.join(fonts, slug + '-latin.woff2'));
    assert.equal(font.toString('ascii', 0, 4), 'wOF2');
    const license = await fs.readFile(path.join(fonts, 'OFL-' + family + '.txt'), 'utf8');
    assert.match(license, /SIL OPEN FONT LICENSE Version 1\.1/i);
  }
});
