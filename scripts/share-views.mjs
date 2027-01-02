// Capture the public pages at social-preview dimensions (1200 × 630). Run after
// build:pages with the loopback QA server running, then package again to include
// the PNGs. Each still is rebuilt as a small book cover from nodes that already
// exist on the page; the site pages themselves are never changed.
import { chromium } from '@playwright/test';
import { staticPublications } from '../site-data.js';
import { detailPages } from './detail-previews.mjs';

const port = Number(process.argv[2] || 4282);
const browser = await chromium.launch();
const details = Object.fromEntries(Object.entries(detailPages).map(([slug, section]) => [slug, section + '/' + slug + '/']));
const pages = {home: '', research: 'research/', projects: 'projects/',
  major: 'projects/major-intel/', teaching: 'teaching/',
  publications: 'publications/', profile: 'resume/', blog: 'blog/', ...details};

// Build the cover inside the loaded page. Everything is cloned or copied from
// the rendered page, so the text, language, figures and canvas pixels are the
// ones a reader sees. Controls, navigation and unrelated sections are left out.
function buildSheet({ name, isZh, route, paperLabel, detail }) {
  const main = document.querySelector('main') || document.body;
  const fail = (message) => { throw new Error(name + ': ' + message); };
  const q = (selector, root = main) => {
    const node = root.querySelector(selector);
    if (!node) fail('missing ' + selector);
    return node;
  };
  const qa = (selector, root = main) => [...root.querySelectorAll(selector)];
  const clean = (text) => String(text || '').replace(/\s+/g, ' ').trim();
  const txt = (selector, root = main) => clean(q(selector, root).textContent);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  const strip = (root, selector) => {
    root.querySelectorAll(selector).forEach((node) => node.remove());
    return root;
  };
  const shown = (node) => {
    if (!node) return false;
    const style = getComputedStyle(node);
    return style.display !== 'none' && style.visibility !== 'hidden' && node.getClientRects().length > 0;
  };
  // Copy every resolved custom property from a page node onto a share-sheet
  // node so moved figures keep the colours and sizes they inherited in place.
  const copyVars = (from, to) => {
    if (!from || !to) return;
    const style = getComputedStyle(from);
    for (const prop of style) {
      if (prop.startsWith('--')) to.style.setProperty(prop, style.getPropertyValue(prop));
    }
  };

  const sheet = el('div', 'og-sheet');
  sheet.dataset.page = name;
  sheet.lang = isZh ? 'zh-CN' : 'en';

  const head = el('header', 'og-masthead');
  const brand = el('span', 'og-brand');
  const iconLink = document.querySelector('link[rel~="icon"]');
  if (iconLink && iconLink.href) {
    const mark = document.createElement('img');
    mark.className = 'og-mark';
    mark.alt = '';
    mark.src = iconLink.href;
    brand.append(mark);
  }
  const brandSource = document.querySelector('.site-header .brand, .site-header .blog-brand');
  brand.append(document.createTextNode(brandSource ? clean(brandSource.textContent) : 'wcx12'));
  head.append(brand, el('span', 'og-path', route));

  const body = el('div', 'og-body');
  const foot = el('footer', 'og-foot');
  const signature = el('span', 'og-signature', 'Chenxu Wang');
  signature.lang = 'en';
  foot.append(signature);
  let footNote = '';

  // ---------- Home: name, research direction and the complete night plate ----------
  if (name === 'home') {
    body.classList.add('og-home');
    const introHead = q('.intro-head');
    const col = el('div', 'og-home-copy');
    col.append(el('h1', 'og-home-name', txt('h1', introHead)));
    const role = q('.intro-role', introHead).cloneNode(true);
    role.className = 'og-home-role';
    col.append(role);

    col.append(el('hr', 'og-rule'));
    const lead = q('.intro-lead').cloneNode(true);
    lead.className = 'og-home-lead';
    col.append(lead);
    footNote = txt('.intro-education');

    const figure = el('figure', 'og-home-plate recall plate');
    figure.dataset.scene = 'night';
    // Move the page's own plate instead of cloning it: its SVG defs keep their
    // ids and it keeps every custom property it inherited from .intro.
    const plateSource = qa('.plate-art').find(shown) || q('.plate-art');
    figure.style.fontSize = getComputedStyle(plateSource).fontSize;
    copyVars(plateSource, figure);
    figure.append(plateSource);
    const caption = el('figcaption', 'og-caption');
    caption.append(el('span', 'og-square'));
    const note = q('.plate-note .note-night').cloneNode(true);
    note.classList.add('og-plate-note');
    caption.append(note);
    figure.append(caption);
    body.append(col, figure);
  }

  // ---------- Research index: one plate and opening question per topic ----------
  if (name === 'research') {
    body.classList.add('og-research');
    const source = q('.research-contents-header');
    const top = el('header', 'og-index-head');
    const title = el('div', 'og-index-title');
    const kicker = source.querySelector('.blog-kicker');
    if (shown(kicker)) title.append(el('p', 'og-kicker', clean(kicker.textContent)));
    title.append(el('h1', 'og-h1', txt('h1', source)));
    const intro = q('h1 + p', source).cloneNode(true);
    intro.className = 'og-index-intro';
    top.append(title, intro);

    const grid = el('div', 'og-topics');
    for (const link of qa('.research-topic-link')) {
      const card = el('article', 'og-topic');
      const plate = q('.research-plate', link).cloneNode(true);
      plate.classList.add('og-topic-plate');
      const strong = q('.research-topic-copy strong', link);
      const description = q('.research-topic-copy > span', link);
      const question = clean(description.textContent).split(/(?<=[?？])/)[0].trim() || clean(description.textContent);
      card.append(plate, el('h2', 'og-topic-title', clean(strong.textContent)), el('p', 'og-topic-q', question));
      grid.append(card);
    }
    body.append(top, grid);
  }

  // ---------- Teaching: three lesson plates with titles and questions ----------
  if (name === 'teaching') {
    body.classList.add('og-teaching');
    const source = q('.research-header.lesson-front');
    const top = el('header', 'og-teach-head');
    top.append(el('h1', 'og-h1', txt('h1', source)));
    const intro = q('h1 + p', source).cloneNode(true);
    intro.className = 'og-teach-intro';
    top.append(intro);
    const grid = el('div', 'og-lessons');
    for (const lesson of qa('.lesson-book .lesson').slice(0, 3)) {
      const card = el('article', 'og-lesson');
      const plate = q('.lesson-plate', lesson).cloneNode(true);
      const index = txt('.lesson-index', lesson);
      const heading = q('h3', lesson).cloneNode(true);
      const question = q('.lesson-question', lesson).cloneNode(true);
      card.append(plate, el('p', 'og-lesson-index', index), heading, question);
      grid.append(card);
    }
    body.append(top, grid);
  }

  // ---------- Engineering: the fictional listing pair, one input state only ----------
  if (name === 'projects') {
    body.classList.add('og-eng');
    const source = q('.research-header.research-header-compact');
    const top = el('header', 'og-eng-head');
    top.append(el('h1', 'og-h1', txt('h1', source)));
    const lead = q('h1 + p', source).cloneNode(true);
    lead.className = 'og-eng-lead';
    top.append(lead);

    const grid = el('div', 'og-eng-grid');
    const job = el('section', 'job-example og-job');
    job.lang = isZh ? 'zh-CN' : 'en';
    const jobHead = q('#practice .research-section-head');
    const labelRow = el('div', 'og-label-row');
    labelRow.append(el('h2', 'og-sec-title', txt('h2', jobHead)), el('span', 'og-tag', txt('span', jobHead)));
    job.append(labelRow, el('h3', 'og-job-q', txt('.job-lead h3')));
    const intro = q('.job-lead .job-intro').cloneNode(true);
    intro.className = 'og-job-intro';
    job.append(intro);
    const panel = q('[data-job-panel="url"]');
    const markRow = el('div', 'og-job-mark');
    const figure = q('.job-figure', panel).cloneNode(true);
    figure.className = 'job-figure og-job-figure';
    const result = q('.job-result', panel).cloneNode(true);
    result.className = 'job-result og-job-result';
    markRow.append(figure, result);
    job.append(markRow);
    const compare = q('.job-compare', panel).cloneNode(true);
    compare.classList.add('og-job-compare');
    job.append(compare);

    const role = el('aside', 'og-role');
    const roleHead = q('.research-role-brief .research-section-head');
    const roleTop = el('div', 'og-role-head');
    roleTop.append(el('h2', 'og-sec-title', txt('h2', roleHead)), el('span', 'og-role-when', txt('span', roleHead)));
    role.append(roleTop);
    const roleText = q('.research-role-brief .practice-notes p').cloneNode(true);
    roleText.className = 'og-role-text';
    role.append(roleText);
    grid.append(job, role);
    body.append(top, grid);
  }

  // ---------- major-intel: one short input state beside the full diagram ----------
  if (name === 'major') {
    body.classList.add('og-mi-page');
    const top = el('header', 'og-mi-head');
    const title = el('div', 'og-mi-title');
    title.append(el('p', 'og-kicker', txt('.mi-head a').replace(/^[←→↗\s]+/, '')));
    title.append(el('h1', 'og-mi-name', txt('.mi-head h1')));
    const question = q('.mi-head h1 + p').cloneNode(true);
    question.className = 'og-mi-q';
    top.append(title, question);

    const source = q('figure.mi-example');
    const story = source.closest('.mi-story');
    const figure = el('figure', 'og-mi ' + [story ? story.className : 'mi-story', source.className].filter(Boolean).join(' '));
    figure.lang = isZh ? 'zh-CN' : 'en';
    const plateSource = q('.mi-plate', source);
    for (const node of [story, source, plateSource, source.querySelector('.mi-diagram')]) {
      if (node) copyVars(node, figure);
    }
    figure.style.fontSize = getComputedStyle(source).fontSize;

    const heading = q('h2', source).cloneNode(true);
    const grid = el('div', 'og-mi-grid');

    // Left: the short query verbatim, the missing-field status and its explanation.
    const left = el('div', 'og-mi-left');
    const panel = q('[data-story-panel]', source);
    const copy = panel.cloneNode(true);
    strip(copy, '[data-story-case="full"]');
    copy.querySelectorAll('[data-story-case="short"]').forEach((node) => {
      node.hidden = false;
      node.removeAttribute('hidden');
    });
    copy.hidden = false;
    copy.removeAttribute('hidden');
    const query = copy.querySelector('.mi-query');
    if (query) {
      query.classList.add('og-mi-query');
      left.append(query);
    }
    const status = copy.querySelector('.mi-status');
    const statusBox = status ? (status.closest('p') || status) : null;
    let noteNode = null;
    const after = statusBox || (query && (query.closest('p') || query));
    if (after) {
      let next = after.nextElementSibling;
      while (next && next.tagName !== 'P') next = next.nextElementSibling;
      noteNode = next;
    }
    if (statusBox) {
      statusBox.classList.add('og-mi-status');
      left.append(statusBox);
    }
    if (noteNode) {
      noteNode.classList.add('og-mi-note');
      left.append(noteNode);
    }

    // Right: the page's own plate moved whole, so the diagram keeps its defs,
    // palette and current missing-field state, with the offline note as caption.
    const right = el('div', 'og-mi-right');
    plateSource.classList.add('og-mi-plate');
    right.append(plateSource);
    const caption = q('figcaption', source).cloneNode(true);
    caption.className = 'og-mi-caption';
    right.append(caption);

    grid.append(left, right);
    figure.append(heading, grid);
    body.append(top, figure);
  }

  // ---------- Publications index: two first-author papers ----------
  if (name === 'publications') {
    body.classList.add('og-pubs');
    const source = q('.research-contents-header');
    const top = el('header', 'og-pubs-head');
    const title = el('div', 'og-index-title');
    const kicker = source.querySelector('.blog-kicker');
    if (shown(kicker)) title.append(el('p', 'og-kicker', clean(kicker.textContent)));
    title.append(el('h1', 'og-h1', txt('h1', source)));
    const intro = q('h1 + p', source).cloneNode(true);
    intro.className = 'og-pubs-intro';
    top.append(title, intro);

    const grid = el('div', 'og-pubs-grid');
    for (const card of qa('.publications-archive .research-evidence')) {
      const item = el('article', 'og-paper');
      const citation = card.querySelector('.research-meta > div:first-child dd');
      const meta = el('p', 'og-paper-cite');
      meta.append(el('span', 'og-paper-venue', citation ? clean(citation.textContent) : ''));
      const paperTitle = el('h2', 'og-paper-title', txt('.research-evidence-title', card));
      paperTitle.lang = q('.research-evidence-title', card).getAttribute('lang') || 'en';
      const authors = q('.research-authors', card).cloneNode(true);
      authors.className = 'og-paper-authors';
      const summary = q('.publication-summary', card).cloneNode(true);
      summary.className = 'og-paper-summary';
      item.append(meta, paperTitle, authors, summary);
      grid.append(item);
    }
    body.append(top, grid);
  }

  // ---------- Profile: masthead and the three record facts ----------
  if (name === 'profile') {
    body.classList.add('og-profile');
    const masthead = q('.profile-masthead');
    const heading = q('.profile-heading', masthead);
    const kicker = heading.querySelector('.blog-kicker');
    if (shown(kicker)) {
      body.append(el('p', 'og-kicker', clean(kicker.textContent)));
      footNote = clean(kicker.textContent);
    }
    body.append(el('h1', 'og-h1', txt('h1', heading)));
    const identity = q('.profile-identity', heading).cloneNode(true);
    identity.className = 'og-profile-identity';
    body.append(identity);
    const summary = q('.profile-summary', heading).cloneNode(true);
    summary.className = 'og-profile-summary';
    body.append(summary);
    const facts = q('.profile-facts', masthead).cloneNode(true);
    facts.className = 'og-profile-facts';
    body.append(facts);
  }

  // ---------- Writing index: hero, contents links and the painted lead cover ----------
  if (name === 'blog') {
    body.classList.add('og-blog');
    const hero = q('.blog-index-hero');
    const kicker = hero.querySelector('.blog-kicker');
    const copy = el('div', 'og-blog-copy');
    if (shown(kicker)) {
      copy.append(el('p', 'og-kicker', clean(kicker.textContent)));
      footNote = clean(kicker.textContent);
    }
    copy.append(el('h1', 'og-h1', txt('h1', hero)));
    const description = q('h1 + p', hero).cloneNode(true);
    description.className = 'og-blog-desc';
    copy.append(description);
    const byline = hero.querySelector('.blog-hero-author');
    if (shown(byline)) {
      const bylineCopy = byline.cloneNode(true);
      strip(bylineCopy, '.blog-rss-link');
      bylineCopy.className = 'og-blog-byline';
      copy.append(bylineCopy);
    }
    const links = qa('.blog-hero-actions .writing-link', hero);
    if (links.length) {
      const list = el('ul', 'og-contents');
      for (const link of links) {
        const item = el('li');
        const lengthNode = link.querySelector('.writing-length');
        const lengthText = lengthNode ? clean(lengthNode.textContent) : '';
        const titleCopy = link.cloneNode(true);
        titleCopy.querySelectorAll('.writing-length').forEach((node) => node.remove());
        item.append(el('span', 'og-writing-title', clean(titleCopy.textContent)));
        if (lengthText) item.append(el('span', 'writing-length', lengthText));
        list.append(item);
      }
      copy.append(list);
    }

    const card = q('.blog-grid .blog-card--lead:not([hidden])');
    const lead = el('article', 'og-lead');
    const canvas = card.querySelector('.blog-cover canvas');
    if (!canvas) fail('lead cover canvas missing');
    if (!canvas.width || !canvas.height) fail('lead cover canvas has no pixels');
    const sample = canvas.getContext('2d').getImageData(0, 0, 1, 1).data;
    if (!sample[3]) fail('lead cover canvas is not painted');
    const cover = document.createElement('img');
    cover.className = 'og-lead-cover';
    cover.alt = '';
    cover.src = canvas.toDataURL('image/png');
    cover.width = canvas.width;
    cover.height = canvas.height;
    lead.append(cover);
    const meta = card.querySelector('.blog-card-meta');
    if (meta) {
      const parts = [...meta.children].map((node) => clean(node.textContent)).filter(Boolean);
      lead.append(el('p', 'og-lead-meta', parts.join(' · ')));
    }
    const title = q('h3', card);
    lead.append(el('h3', 'og-lead-title', clean(title.textContent)));
    const text = q('h3 + p', card).cloneNode(true);
    text.className = 'og-lead-desc';
    lead.append(text);
    body.append(copy, lead);
  }

  // ---------- Detail pages: topic header + one still figure or result ----------
  if (detail) {
    body.classList.add('og-detail');
    const isPaper = Boolean(paperLabel);
    const source = isPaper ? q('article.publication-detail .research-header') : q('main .research-header');
    const header = el('header', 'og-detail-head' + (isPaper ? ' is-paper' : ''));
    if (isPaper) {
      header.append(el('p', 'og-kicker', paperLabel));
    } else {
      const kicker = source.querySelector('.blog-kicker');
      if (shown(kicker)) header.append(el('p', 'og-kicker', clean(kicker.textContent)));
    }
    const sourceTitle = q('h1', source);
    const heading = el('h1', 'og-detail-title', clean(sourceTitle.textContent));
    if (sourceTitle.getAttribute('lang')) heading.lang = sourceTitle.getAttribute('lang');
    header.append(heading);
    if (isPaper) {
      const authors = q('.research-authors', source).cloneNode(true);
      authors.className = 'og-authors';
      header.append(authors);
    } else {
      const summary = q('h1 + p', source).cloneNode(true);
      summary.className = 'og-detail-summary';
      header.append(summary);
    }

    let figure;
    if (name === 'vpr' || name === 'medical-image-analysis' || name === 'point-cloud-registration') {
      figure = q('figure.ref-figure').cloneNode(true);
      strip(figure, '.rf-enhance, .rf-lead, script, noscript');
      figure.removeAttribute('data-enhanced');
      figure.querySelectorAll('.rf-static').forEach((node) => {
        node.removeAttribute('hidden');
        node.style.removeProperty('display');
      });
      figure.className = 'ref-figure og-figure';
    } else if (name === 'generative-recommendation') {
      figure = q('section.paper-result.sid-capacity').cloneNode(true);
      strip(figure, '.result-note');
      figure.className = 'paper-result sid-capacity og-result';
    } else {
      figure = q('section.paper-result').cloneNode(true);
      if (name === 'tf-vpr') strip(figure, '.result-note');
      figure.className = 'paper-result og-result';
    }
    body.append(header, figure);
  }

  if (footNote) foot.append(el('span', 'og-footnote', footNote));
  sheet.append(head, body, foot);
  document.body.append(sheet);
  document.documentElement.classList.add('og-capturing');
}

// Audit the visible result: every HTML element and every outer SVG must stay
// inside the padded sheet, keep its own content unclipped, and read at a usable
// size. Inner SVG shapes, defs and hidden layers are judged by the SVG box.
function auditSheet() {
  const sheet = document.querySelector('.og-sheet');
  if (!sheet) return ['no sheet'];
  const issues = [];
  const sr = sheet.getBoundingClientRect();
  if (Math.round(sr.width) !== 1200 || Math.round(sr.height) !== 630) issues.push('sheet ' + sr.width + 'x' + sr.height);
  const style = getComputedStyle(sheet);
  const box = {
    left: sr.left + parseFloat(style.paddingLeft),
    right: sr.right - parseFloat(style.paddingRight),
    top: sr.top + parseFloat(style.paddingTop),
    bottom: sr.bottom - parseFloat(style.paddingBottom)
  };
  const tol = 1.5;
  const nameOf = (node) => {
    const cls = typeof node.className === 'string' ? node.className.trim().split(/\s+/)[0] : '';
    return (cls || node.tagName.toLowerCase());
  };
  for (const node of sheet.querySelectorAll('*')) {
    const tag = node.tagName.toLowerCase();
    const svg = node.closest('svg');
    if (svg && svg !== node) continue;
    if (tag === 'svg' && node.parentElement && node.parentElement.closest('svg')) continue;
    if (tag === 'style' || tag === 'script') continue;
    const cs = getComputedStyle(node);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse' || Number(cs.opacity) === 0) continue;
    const rect = node.getBoundingClientRect();
    if (rect.width < 0.5 || rect.height < 0.5) continue;
    if (rect.left < box.left - tol || rect.right > box.right + tol || rect.top < box.top - tol || rect.bottom > box.bottom + tol) {
      issues.push('out of frame ' + nameOf(node) + ' [' + [rect.left, rect.top, rect.right, rect.bottom].map(Math.round).join(',') + ']');
      continue;
    }
    if (tag === 'svg' || svg) continue;
    const cw = node.clientWidth;
    const ch = node.clientHeight;
    if (cw > 0 && node.scrollWidth > cw + 2) issues.push('clipped x ' + nameOf(node) + ' ' + node.scrollWidth + '>' + cw);
    if (ch > 0 && node.scrollHeight > ch + 2) issues.push('clipped y ' + nameOf(node) + ' ' + node.scrollHeight + '>' + ch);
    const hasText = [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim());
    if (hasText && parseFloat(cs.fontSize) < 12.5) issues.push('tiny text ' + nameOf(node) + ' ' + cs.fontSize);
  }
  return issues;
}

const sheetCss = `
  html.og-capturing, html.og-capturing body { margin:0!important; padding:0!important; width:1200px!important; height:630px!important; overflow:hidden!important; background:var(--paper)!important; }
  html.og-capturing body > *:not(.og-sheet) { display:none!important; }
  .og-sheet, .og-sheet * { box-sizing:border-box; }
  .og-sheet { position:fixed; left:0; top:0; width:1200px; height:630px; overflow:visible; margin:0; display:grid; grid-template-rows:24px minmax(0,1fr) 34px; row-gap:14px; padding:46px 64px 36px; background:var(--paper); color:var(--ink); font-family:var(--sans, system-ui, sans-serif); font-size:16px; line-height:1.5; text-align:left; }
  .og-sheet * { transition:none!important; animation:none!important; }
  .og-sheet::before { content:""; position:absolute; inset:20px; border:1px solid color-mix(in srgb,var(--ink) 15%,transparent); pointer-events:none; }
  .og-sheet a { color:inherit; text-decoration:none; }
  .og-sheet :is(h1,h2,h3,p,figure,dl,dd,ul,ol) { margin:0; }
  .og-sheet img { max-width:100%; }

  .og-masthead { display:flex; align-items:center; justify-content:space-between; gap:24px; height:24px; }
  .og-brand { display:inline-flex; align-items:center; gap:9px; font:600 17px/1 var(--sans, sans-serif); letter-spacing:.04em; color:var(--ink); }
  .og-mark { width:19px; height:19px; display:block; }
  .og-path { font:400 13.5px/1 var(--font-code, ui-monospace, monospace); color:var(--muted); letter-spacing:.01em; white-space:nowrap; }
  .og-foot { display:flex; align-items:center; justify-content:space-between; gap:24px; height:34px; padding-top:10px; border-top:1px solid var(--rule); }
  .og-signature { font:500 19px/1 var(--serif, Georgia, serif); letter-spacing:-.01em; color:var(--ink); }
  .og-footnote { font:400 13.5px/1.3 var(--sans, sans-serif); color:var(--muted); letter-spacing:.02em; text-wrap:pretty; }
  .og-body { min-width:0; min-height:0; height:100%; }
  .og-kicker { margin:0 0 8px!important; font:600 13px/1.3 var(--sans, sans-serif); letter-spacing:.14em; text-transform:uppercase; color:var(--rust); }
  .og-h1 { font:560 50px/1.06 var(--serif, Georgia, serif); letter-spacing:-.03em; color:var(--ink); text-wrap:balance; }
  .og-sheet[lang="zh-CN"] .og-h1 { font-weight:700; }
  .og-square { display:inline-block; flex:none; width:7px; height:7px; background:var(--rust); }

  /* Home */
  .og-sheet .og-home { display:grid; grid-template-columns:minmax(0,.82fr) minmax(0,1.18fr); gap:56px; align-items:stretch; height:100%; }
  .og-home-copy { display:flex; flex-direction:column; justify-content:center; min-width:0; }
  .og-home-name { margin:0!important; font:500 62px/.98 var(--serif, Georgia, serif); letter-spacing:-.035em; color:var(--ink); }
  .og-home-role { display:flex; flex-wrap:wrap; align-items:baseline; gap:0 .55rem; margin:14px 0 0!important; font:500 18px/1.45 var(--sans, sans-serif); color:var(--muted); }
  .og-home-role::before { content:""; width:.5rem; height:.5rem; background:var(--rust); flex:none; align-self:center; }
  .og-home-role [lang="zh-CN"] { font:700 25px/1.3 var(--serif, Georgia, serif); color:var(--ink); letter-spacing:.12em; }
  .og-rule { width:100%; margin:24px 0 20px!important; border:0; border-top:1px solid var(--rule); }
  .og-home-lead { margin:0!important; font:400 27px/1.5 var(--serif, Georgia, serif); color:var(--ink); text-wrap:pretty; letter-spacing:-.005em; }
  .og-home-lead a { color:inherit; text-decoration:none; border-bottom:2px solid color-mix(in srgb,var(--rust) 45%,transparent); }
  .og-sheet .og-home-plate { display:flex; flex-direction:column; gap:10px; align-self:center; justify-self:end; width:min(100%,590px); height:auto; margin:0; padding:0; border:0; background:none; }
  .og-sheet .og-home-plate .plate-art { display:block; width:100%; margin:0; border-radius:2px; box-shadow:0 10px 26px -18px rgba(24,34,54,.45); }
  .og-sheet .og-home-plate .plate-svg { display:block; width:100%; height:auto; }
  .og-sheet .og-caption { display:flex; align-items:center; gap:8px; margin:0; padding:0; font:400 14.5px/1.4 var(--sans, sans-serif); color:var(--muted); }
  .og-sheet .og-plate-note { display:inline; font:inherit; color:inherit; }

  /* Research index */
  .og-sheet .og-research { display:flex; flex-direction:column; gap:18px; height:100%; }
  .og-index-head { flex:none; display:grid; grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr); align-items:end; gap:36px; }
  .og-index-title { min-width:0; }
  .og-sheet .og-index-title .og-h1 { font-size:50px; line-height:1.05; }
  .og-index-intro { margin:0 0 3px!important; font:400 19px/1.55 var(--serif, Georgia, serif); color:var(--muted); text-wrap:pretty; }
  .og-topics { flex:1; min-height:0; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:24px; align-content:start; padding-top:16px; border-top:1px solid var(--rule); }
  .og-topic { min-width:0; display:flex; flex-direction:column; }
  .og-sheet .og-topic .og-topic-plate { display:block; width:100%; margin:0 0 12px; line-height:0; }
  .og-sheet .og-topic .og-topic-plate svg { display:block; width:100%; height:auto; }
  .og-topic-title { margin:0!important; font:560 21px/1.28 var(--serif, Georgia, serif); letter-spacing:-.012em; color:var(--ink); text-wrap:balance; }
  .og-sheet[lang="zh-CN"] .og-topic-title { font-weight:700; line-height:1.35; }
  .og-topic-q { margin:8px 0 0!important; font:400 15.5px/1.62 var(--sans, sans-serif); color:var(--muted); text-wrap:pretty; }
  .og-sheet[lang="zh-CN"] .og-topic-q { line-height:1.75; }

  /* Teaching */
  .og-sheet .og-teaching { display:flex; flex-direction:column; gap:18px; height:100%; }
  .og-teach-head { flex:none; display:grid; grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr); align-items:end; gap:36px; }
  .og-sheet .og-teach-head .og-h1 { font-size:46px; line-height:1.06; }
  .og-teach-intro { margin:0 0 3px!important; font:400 17px/1.6 var(--sans, sans-serif); color:var(--muted); text-wrap:pretty; }
  .og-lessons { flex:1; min-height:0; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:30px; align-content:start; padding-top:16px; border-top:1px solid var(--rule); }
  .og-lesson { min-width:0; display:flex; flex-direction:column; }
  .og-sheet .og-lesson .lesson-plate { width:100%; max-width:290px; margin:0 0 12px; }
  .og-sheet .og-lesson .lesson-plate svg { display:block; width:100%; height:auto; }
  .og-lesson-index { margin:0 0 4px!important; font:600 13px/1 var(--sans, sans-serif); letter-spacing:.16em; color:var(--rust); }
  .og-lesson h3 { margin:0!important; font:560 24px/1.3 var(--serif, Georgia, serif); letter-spacing:-.01em; color:var(--ink); text-wrap:balance; }
  .og-sheet[lang="zh-CN"] .og-lesson h3 { font-weight:700; }
  .og-sheet .og-lesson .lesson-question { margin:8px 0 0!important; font:400 15.5px/1.62 var(--sans, sans-serif); color:var(--muted); text-wrap:pretty; }

  /* Engineering */
  .og-sheet .og-eng { display:flex; flex-direction:column; gap:18px; height:100%; }
  .og-eng-head { flex:none; display:grid; grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr); align-items:end; gap:36px; }
  .og-sheet .og-eng-head .og-h1 { font-size:44px; line-height:1.08; }
  .og-eng-lead { margin:0 0 3px!important; font:400 17.5px/1.55 var(--serif, Georgia, serif); color:var(--muted); text-wrap:pretty; }
  .og-eng-grid { flex:1; min-height:0; display:grid; grid-template-columns:minmax(0,1.55fr) minmax(0,1fr); gap:44px; align-content:start; padding-top:16px; border-top:1px solid var(--rule); }
  .og-sheet .og-job { container-type:normal!important; min-width:0; max-width:none; margin:0; padding:0; border:0; background:none; }
  .og-label-row { display:flex; align-items:center; gap:10px; margin:0 0 10px; }
  .og-sec-title { margin:0!important; font:600 15px/1.3 var(--sans, sans-serif); letter-spacing:.06em; color:var(--ink); }
  .og-tag { font:600 14px/1.2 var(--sans, sans-serif); color:var(--rust); border:1px solid color-mix(in srgb,var(--rust) 55%,transparent); border-radius:2px; padding:4px 9px; }
  .og-job-q { margin:0 0 6px!important; font:560 25px/1.3 var(--serif, Georgia, serif); letter-spacing:-.01em; color:var(--ink); text-wrap:balance; }
  .og-sheet .og-job .og-job-intro { margin:0 0 12px!important; font:400 15px/1.6 var(--sans, sans-serif); color:var(--muted); text-wrap:pretty; }
  .og-job-mark { display:grid; grid-template-columns:220px minmax(0,1fr); gap:20px; align-items:center; margin:0 0 12px; }
  .og-sheet .og-job .og-job-figure { margin:0; max-width:none; }
  .og-sheet .og-job .job-thread-svg { display:block; width:100%; height:auto; }
  .og-sheet .og-job .og-job-result { margin:0; max-width:none; font:400 15.5px/1.55 var(--sans, sans-serif); color:var(--ink); text-wrap:pretty; }
  .og-sheet .og-job .job-result strong { display:inline; margin-inline-end:.35em; color:var(--accent); font-weight:700; }
  .og-sheet .og-job .og-job-compare { display:grid!important; grid-template-columns:repeat(2,minmax(0,1fr))!important; gap:24px!important; margin:0!important; }
  .og-sheet .og-job .job-listing { padding-top:8px; }
  .og-sheet .og-job .job-listing-label { font-size:14px!important; line-height:1.45; }
  .og-sheet .og-job .job-employer { margin:3px 0 3px; font:600 16.5px/1.4 var(--serif, Georgia, serif); }
  .og-sheet .og-job .job-line { margin:3px 0 0; font:400 14px/1.55 var(--sans, sans-serif); }
  .og-sheet .og-job .job-sheet { width:24px; height:24px; font-size:14px; }
  .og-role { min-width:0; padding-left:26px; border-left:1px solid var(--rule); }
  .og-role-head { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin:0 0 12px; padding-bottom:8px; border-bottom:1px solid var(--rule); }
  .og-role-when { font:400 13px/1.4 var(--font-code, ui-monospace, monospace); color:var(--muted); white-space:nowrap; }
  .og-role-text { margin:0!important; font:400 16.5px/1.68 var(--serif, Georgia, serif); color:var(--ink); text-wrap:pretty; }
  .og-sheet[lang="zh-CN"] .og-role-text { font:400 15.5px/1.8 var(--sans, sans-serif); }

  /* major-intel */
  .og-sheet .og-mi-page { display:flex; flex-direction:column; gap:14px; height:100%; }
  .og-mi-head { flex:none; display:grid; grid-template-columns:minmax(0,auto) minmax(0,1fr); align-items:end; gap:36px; }
  .og-mi-title { min-width:0; }
  .og-mi-title .og-kicker { margin-bottom:6px!important; }
  .og-mi-name { margin:0!important; font:560 42px/1 var(--serif, Georgia, serif); letter-spacing:-.03em; color:var(--ink); }
  .og-mi-q { margin:0 0 3px!important; font:400 18.5px/1.5 var(--serif, Georgia, serif); color:var(--muted); text-wrap:pretty; }
  .og-sheet .og-mi { display:flex!important; flex-direction:column; gap:10px; flex:1; min-height:0; height:auto; margin:0!important; padding:0!important; border:0!important; background:none!important; grid-template-columns:none!important; grid-template-rows:none!important; grid-template-areas:none!important; font-family:var(--sans, sans-serif); }
  .og-sheet .og-mi > h2 { margin:0!important; font:560 21px/1.3 var(--serif, Georgia, serif); color:var(--ink); text-wrap:balance; }
  .og-mi-grid { flex:1; min-height:0; display:grid; grid-template-columns:minmax(0,.62fr) minmax(0,1.38fr); gap:34px; align-items:center; margin-top:2px; }
  .og-mi-left, .og-mi-right { min-width:0; grid-area:auto!important; }
  .og-mi-left { display:flex; flex-direction:column; align-items:flex-start; gap:12px; }
  .og-sheet .og-mi .og-mi-left [data-story-case="short"] { display:revert!important; }
  .og-sheet .og-mi .og-mi-query { display:block!important; margin:0!important; font:600 30px/1.3 var(--serif, Georgia, serif); color:var(--ink); }
  .og-sheet[lang="zh-CN"] .og-mi .og-mi-query { font-weight:700; }
  .og-sheet .og-mi .og-mi-status { display:block!important; margin:0!important; }
  .og-sheet .og-mi .mi-status { display:inline-block; width:auto; margin:0; padding:3px 10px; border:1.5px solid currentColor; border-radius:2px; background:color-mix(in srgb,var(--accent) 6%,transparent); font:500 14.5px/1.5 var(--font-code, ui-monospace, monospace); color:var(--accent); }
  .og-sheet .og-mi .mi-status.mi-missing { background:color-mix(in srgb,var(--rust) 7%,transparent); color:var(--rust); }
  .og-sheet .og-mi .og-mi-note { display:block!important; margin:0!important; max-width:26em; font:400 16px/1.65 var(--sans, sans-serif); color:var(--ink); text-wrap:pretty; }
  .og-sheet[lang="zh-CN"] .og-mi .og-mi-note { font-size:15.5px; line-height:1.8; }
  .og-mi-right { display:flex; flex-direction:column; gap:10px; min-height:0; }
  .og-sheet .og-mi .og-mi-plate { display:block; width:100%!important; max-width:none!important; min-width:0; margin:0!important; padding:0!important; border:0!important; background:none!important; grid-area:auto!important; justify-self:auto!important; align-self:auto!important; }
  .og-sheet .og-mi .og-mi-plate svg { display:block; width:100%; height:auto; max-width:100%; max-height:268px; }
  .og-sheet .og-mi .mi-halo-1 rect { opacity:1; }
  .og-sheet .og-mi .og-mi-caption { margin:0!important; padding:0; font:400 14px/1.5 var(--sans, sans-serif); color:var(--muted); text-wrap:pretty; }
  .og-sheet .og-mi .og-mi-caption code { font-family:var(--font-code, ui-monospace, monospace); font-size:.94em; color:var(--ink); }

  /* Profile */
  .og-sheet .og-profile { display:flex; flex-direction:column; justify-content:center; height:100%; }
  .og-sheet .og-profile .og-h1 { font-size:76px; line-height:1; letter-spacing:-.035em; }
  .og-sheet .og-profile-identity { display:flex; flex-wrap:wrap; align-items:baseline; gap:0 10px; margin:12px 0 0!important; font:400 17px/1.5 var(--sans, sans-serif); color:var(--muted); }
  .og-sheet .og-profile-identity [lang="zh-CN"] { font:700 23px/1.3 var(--serif, Georgia, serif); color:var(--ink); }
  .og-sheet .og-profile-identity .profile-handle { font:400 15px/1.5 var(--font-code, ui-monospace, monospace); }
  .og-sheet .og-profile-summary { margin:22px 0 0!important; max-width:31em; font:400 24px/1.6 var(--serif, Georgia, serif); color:var(--ink); text-wrap:pretty; }
  .og-sheet[lang="zh-CN"] .og-profile-summary { font:400 21px/1.8 var(--sans, sans-serif); }
  .og-sheet .og-profile-facts { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:28px; margin:34px 0 0!important; padding-top:18px; border-top:1px solid var(--rule); }
  .og-sheet .og-profile-facts > div { display:block!important; }
  .og-sheet .og-profile-facts dt { margin:0 0 6px!important; font:400 13px/1.4 var(--sans, sans-serif); letter-spacing:.08em; color:var(--muted); }
  .og-sheet .og-profile-facts dd { margin:0!important; font:560 21px/1.4 var(--serif, Georgia, serif); color:var(--ink); }
  .og-sheet .og-profile-facts dd span { display:block; margin-top:2px; font:400 16px/1.5 var(--sans, sans-serif); color:var(--muted); }

  /* Publications index */
  .og-sheet .og-pubs { display:flex; flex-direction:column; gap:16px; height:100%; }
  .og-pubs-head { flex:none; display:grid; grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr); align-items:end; gap:36px; }
  .og-sheet .og-pubs-head .og-h1 { font-size:50px; line-height:1.05; }
  .og-pubs-intro { margin:0 0 3px!important; font:400 19px/1.55 var(--serif, Georgia, serif); color:var(--muted); text-wrap:pretty; }
  .og-sheet[lang="zh-CN"] .og-pubs-intro { font:400 17px/1.8 var(--sans, sans-serif); }
  .og-pubs-grid { flex:1; min-height:0; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:40px; align-content:start; padding-top:16px; border-top:1px solid var(--rule); }
  .og-paper { min-width:0; padding-top:12px; border-top:2px solid var(--ink); }
  .og-paper-cite { display:flex; flex-wrap:wrap; align-items:baseline; gap:2px 12px; margin:0 0 8px!important; font:500 13.5px/1.45 var(--font-code, ui-monospace, monospace); color:var(--rust); }
  .og-paper-status { font:400 13px/1.45 var(--sans, sans-serif); color:var(--muted); }
  .og-paper-title { margin:0!important; font:560 22px/1.28 var(--serif, Georgia, serif); letter-spacing:-.014em; color:var(--ink); text-wrap:pretty; }
  .og-paper-authors { margin:9px 0 0!important; font:400 13.5px/1.5 var(--sans, sans-serif); color:var(--muted); text-wrap:pretty; }
  .og-paper-summary { margin:10px 0 0!important; font:400 15.5px/1.62 var(--serif, Georgia, serif); color:var(--ink); text-wrap:pretty; }

  /* Writing index */
  .og-sheet .og-blog { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:56px; align-items:center; height:100%; }
  .og-blog-copy { min-width:0; }
  .og-sheet .og-blog .og-h1 { font-size:50px; line-height:1.03; letter-spacing:-.03em; }
  .og-blog-desc { margin:16px 0 0!important; font:400 20px/1.55 var(--serif, Georgia, serif); color:var(--muted); text-wrap:pretty; }
  .og-blog-byline { margin:10px 0 0!important; font:400 15px/1.4 var(--sans, sans-serif); color:var(--muted); }
  .og-blog-byline a { color:var(--ink); font-weight:600; }
  .og-contents { list-style:none; margin:22px 0 0!important; padding:0; border-top:1px solid var(--rule); }
  .og-contents li { display:flex; align-items:baseline; justify-content:space-between; gap:16px; padding:9px 0; border-bottom:1px solid var(--rule); font:500 16px/1.35 var(--serif, Georgia, serif); color:var(--ink); }
  .og-contents .writing-length { flex:none; font:400 13px/1.4 var(--sans, sans-serif); color:var(--muted); white-space:nowrap; }
  .og-lead { min-width:0; display:flex; flex-direction:column; gap:10px; }
  .og-lead-cover { display:block; width:100%; height:auto; border:1px solid color-mix(in srgb,var(--ink) 14%,var(--paper)); border-radius:2px; background:var(--paper); }
  .og-lead-meta { margin:0!important; font:400 13px/1.4 var(--sans, sans-serif); letter-spacing:.01em; color:var(--muted); }
  .og-lead-title { margin:0!important; font:560 26px/1.22 var(--serif, Georgia, serif); letter-spacing:-.02em; color:var(--ink); text-wrap:balance; }
  .og-lead-desc { margin:0!important; font:400 15.5px/1.62 var(--serif, Georgia, serif); color:var(--muted); text-wrap:pretty; }

  /* Detail pages */
  .og-sheet .og-detail { display:grid; grid-template-columns:minmax(0,.82fr) minmax(0,1.18fr); gap:48px; align-items:center; height:100%; }
  .og-detail-head { min-width:0; }
  .og-sheet .og-detail-title { margin:0!important; font:600 42px/1.14 var(--serif, Georgia, serif); letter-spacing:-.028em; color:var(--ink); text-wrap:balance; }
  .og-sheet .og-detail-head.is-paper .og-detail-title { font-size:31px; line-height:1.2; letter-spacing:-.02em; text-wrap:pretty; }
  .og-sheet[lang="zh-CN"] .og-detail-title { font-weight:700; line-height:1.3; }
  .og-detail-summary { margin:16px 0 0!important; font:400 18.5px/1.62 var(--serif, Georgia, serif); color:var(--muted); text-wrap:pretty; }
  .og-sheet[lang="zh-CN"] .og-detail-summary { font:400 16px/1.8 var(--sans, sans-serif); }
  .og-sheet .og-authors { margin:14px 0 0!important; font:400 15px/1.55 var(--sans, sans-serif); color:var(--muted); text-wrap:pretty; }
  .og-authorship { margin:10px 0 0!important; font:600 13px/1.4 var(--sans, sans-serif); letter-spacing:.08em; color:var(--rust); }

  .og-sheet .og-figure { display:block; min-width:0; max-width:none; margin:0; padding:18px 0 0; border:0; border-top:2px solid var(--ink); background:none; color:var(--ink); break-inside:auto; }
  .og-sheet .og-figure figcaption { margin:0 0 10px; padding:0; font:600 24px/1.32 var(--serif, Georgia, serif); color:var(--ink); text-align:left; text-wrap:pretty; }
  .og-sheet[lang="zh-CN"] .og-figure figcaption { line-height:1.4; }
  .og-sheet .og-figure .rf-picker { margin:12px 0 10px; font-size:14px; }
  .og-sheet .og-figure .rf-static { display:inline; font-weight:600; color:var(--ink); }
  .og-sheet .og-figure .rf-chart { margin:0; }
  .og-sheet .og-figure .rf-note { margin:12px 0 0; font:400 15.5px/1.6 var(--sans, sans-serif); color:var(--ink); text-wrap:pretty; }
  .og-sheet .og-figure .rf-source { margin:8px 0 0; font:400 13px/1.5 var(--sans, sans-serif); color:var(--muted); text-wrap:pretty; }
  .og-sheet .og-figure .rf-source a { color:var(--accent); text-decoration:underline; text-underline-offset:.15em; }
  .og-sheet .og-figure .rf-training-wrap { max-width:420px; margin:4px auto 0; }
  .og-sheet .og-figure .rf-training { display:block; width:100%; height:auto; }
  .og-sheet .og-figure .rf-legend { margin:6px 0 2px; font-size:13.5px; }
  .og-sheet .og-figure svg.rf-cloud { display:block; width:100%; max-width:340px; margin:2px auto 0; height:auto; }
  .og-sheet .og-figure .rf-readouts { margin:8px 0 0; font-size:15px; }

  .og-sheet .og-result { margin:0; padding:18px 0 0; border:0; border-top:2px solid var(--ink); min-width:0; max-width:none; break-inside:auto; color:var(--ink); font-family:var(--sans, sans-serif); }
  .og-sheet .og-result h2 { margin:0 0 10px!important; font:560 24px/1.32 var(--serif, Georgia, serif); letter-spacing:-.012em; color:var(--ink); text-wrap:pretty; }
  .og-sheet[lang="zh-CN"] .og-result h2 { font-weight:700; line-height:1.4; }
  .og-sheet .og-result p { margin:0 0 8px!important; max-width:none; font:400 16px/1.6 var(--sans, sans-serif); color:var(--ink); text-wrap:pretty; }
  .og-sheet .og-result p strong { font-weight:700; color:var(--accent); }
  .og-sheet .og-result .result-note { margin:8px 0 0!important; font:400 13.5px/1.5 var(--sans, sans-serif); color:var(--muted); }
  .og-sheet .og-result table { width:100%; margin:6px 0 2px; border-collapse:collapse; font-variant-numeric:tabular-nums; text-align:right; line-height:1.35; font-size:14.5px; }
  .og-sheet .og-result caption { caption-side:top; padding:0 0 6px; text-align:left; font:400 13px/1.45 var(--sans, sans-serif); color:var(--muted); }
  .og-sheet .og-result caption a { color:var(--accent); text-decoration:underline; text-underline-offset:.15em; }
  .og-sheet .og-result th, .og-sheet .og-result td { padding:7px 8px; border-bottom:1px solid var(--rule); vertical-align:baseline; }
  .og-sheet .og-result th:first-child { padding-left:0; text-align:left; font-weight:500; }
  .og-sheet .og-result thead th { font:500 13px/1.35 var(--sans, sans-serif); color:var(--muted); }
  .og-sheet .og-result thead th:not(:first-child), .og-sheet .og-result td { text-align:right; }
  .og-sheet .og-result tbody td { font-weight:500; white-space:nowrap; }
  .og-sheet .og-result tbody td strong { color:var(--ink); font-weight:700; }
`;

try {
  for (const [name, path] of Object.entries(pages)) {
    if (process.argv.length > 3 && !process.argv.slice(3).includes(name)) continue;
    for (const locale of name === 'blog' ? [''] : ['', 'zh/']) {
      const page = await browser.newPage({viewport:{width:1200,height:630}, locale:locale?'zh-CN':'en-US', reducedMotion:'reduce'});
      const response = await page.goto('http://127.0.0.1:' + port + '/wcx12/' + locale + path);
      if (!response.ok()) throw Error('Cannot capture ' + response.url());
      if (name === 'home') await page.waitForSelector('[data-recall][data-ready="true"]');
      if (name === 'blog') {
        await page.waitForFunction(() => {
          const canvas = document.querySelector('.blog-grid .blog-card--lead .blog-cover canvas');
          if (!canvas || !canvas.width || !canvas.height) return false;
          try { return canvas.getContext('2d').getImageData(0, 0, 1, 1).data[3] > 0; }
          catch { return false; }
        }, null, {timeout:15000});
      }
      await page.evaluate(() => document.fonts.ready);
      const paper = staticPublications.find(item => item.slug === name);
      await page.evaluate(buildSheet, {
        name,
        detail: Boolean(details[name]),
        isZh: Boolean(locale),
        route: 'wcx12.github.io/wcx12/' + locale + path,
        paperLabel: details[name] === 'publications' && paper ? paper.venue + ' · ' + paper.year : ''
      });
      await page.addStyleTag({content: sheetCss});
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll('.og-sheet img')].map((img) => img.decode().catch(() => {})));
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      const issues = await page.evaluate(auditSheet);
      if (issues.length) throw Error('Preview overflows on ' + response.url() + ': ' + issues.slice(0, 8).join('; '));
      console.log(name, locale || 'en', 'ok');
      await page.screenshot({path:'assets/og-' + name + (locale ? '-zh' : '') + '.png'});
      await page.close();
    }
  }
} finally {
  await browser.close();
}
