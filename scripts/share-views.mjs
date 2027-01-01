// Capture the public pages at social-preview dimensions. Run after build:pages
// with the loopback QA server running, then package again to include the PNGs.
import { chromium } from '@playwright/test';
import { staticPublications } from '../site-data.js';
import { detailPages } from './detail-previews.mjs';

const port = Number(process.argv[2] || 4282);
const browser = await chromium.launch();
const details = Object.fromEntries(Object.entries(detailPages).map(([slug, section]) => [slug, section + '/' + slug + '/']));
const pages = {home: '', research: 'research/', projects: 'projects/',
  major: 'projects/major-intel/', teaching: 'teaching/',
  publications: 'publications/', profile: 'resume/', blog: 'blog/', ...details};
try {
  for (const [name, path] of Object.entries(pages)) {
    if (process.argv.length > 3 && !process.argv.slice(3).includes(name)) continue;
    for (const locale of name === 'blog' ? [''] : ['', 'zh/']) {
      const page = await browser.newPage({viewport:{width:1200,height:630}, locale:locale?'zh-CN':'en-US', reducedMotion:'reduce'});
      const response = await page.goto('http://127.0.0.1:' + port + '/wcx12/' + locale + path);
      if (!response.ok()) throw Error('Cannot capture ' + response.url());
      if (name === 'home') await page.waitForSelector('[data-recall][data-ready="true"]');
      // In a single still, pair each topic with the opening question from its own description.
      if (name === 'research') {
        await page.locator('.research-topic-copy > span').evaluateAll(items => {
          for (const item of items) item.textContent = item.textContent.split(/(?<=[?？])/)[0].trim();
        });
      }
      // Use the text, numerical results and explanatory diagrams in the actual
      // article. Each preview must be understandable without its controls.
      if (details[name]) {
        const paper = staticPublications.find(item => item.slug === name);
        await page.evaluate(journal => {
          const main = document.querySelector('main');
          const header = main.querySelector('.research-header');
          const result = main.querySelector('.paper-result, .ref-figure');
          main.classList.add('share-detail');
          if (journal) {
            main.classList.add('share-paper');
            header.querySelector('.blog-kicker').textContent = journal;
            header.querySelector('h1 + p').remove();
          }
          const note = result.querySelector('.result-note, .rf-source');
          const citation = note?.querySelector('a');
          if (citation) note.replaceChildren(citation);
          main.replaceChildren(header, result);
        }, paper ? paper.venue + ' · ' + paper.year : '');
      }
      await page.addStyleTag({content: `
        html {scrollbar-gutter:auto;overflow:hidden}
        .blog-body .site-header {padding:0 70px;height:94px}
        .site-header .blog-brand{font-size:26px}
        .site-header .site-menu,.blog-footer,.blog-progress,.folio,.intro-links,.more-work,.blog-hero-actions,
        .research-section:not(:first-of-type,.research-topic-group),.research-section-head,.research-group-note,.research-header>.btn,
        .research-evidence>*:not(h3),.project-provenance,.profile-section,.blog-index-hero~*{display:none !important}
        .site-header::after{content:"Chenxu Wang";font:500 23px var(--sans);color:var(--muted)}
        .editorial-home .site-header::after{content:"wcx12.github.io/wcx12/${locale}"}
        .blog-body .blog-shell,.blog-body .blog-shell:has(.research-profile){
          width:1060px;padding:0;margin:auto;display:flex;flex-direction:column;justify-content:center;height:536px
        }
        .blog-body .blog-shell h1 {font-size:74px;letter-spacing:-.03em;line-height:1.1!important}
        .blog-body .intro h1 {font-size:67px}
        .blog-body .intro{gap:45px;padding:0}
        .blog-body .intro-copy p:not(.intro-role){font-size:22px;line-height:1.45}
        .blog-body .intro-copy p.intro-role{font-size:20px}
        .blog-body .recall{font-size:19px;line-height:1.48}
        .blog-body .recall h2{font-size:32px}
        .blog-body .recall-settings,.recall-detail{display:none}
        .blog-body .recall-info{border-bottom:1px solid var(--rule);padding-bottom:16px;margin-bottom:20px;text-wrap:balance}
        .blog-body .recall [data-delta]{font-size:21px}
        .blog-body .recall figcaption{font-size:17px}
        .blog-body .research-header {padding-bottom:20px}
        .blog-body .research-header>p:not(.blog-kicker){font-size:24px!important;line-height:1.4;max-width:none;text-wrap:balance}
        .blog-body .research-section{margin:0}
        .blog-body .research-topic-group .research-topic-link{
          padding:14px 0;grid-template-columns:1fr;gap:0
        }
        .research-topic-count{display:none}
        .blog-body .research-topic-copy{font-size:20px;line-height:1.35;grid-template-columns:37% 1fr}
        .blog-body .research-topic-copy strong {font-size:27px;text-decoration:none}
        .blog-body .practice-notes p+p,.blog-body .lesson-actions,.blog-body .lesson:nth-of-type(n+4),
        .blog-body .mi-head a,.blog-body .mi-story > :not(.mi-head){display:none}
        .blog-body .practice-notes{border-top:1px solid var(--rule);padding-top:12px;font-size:24px;line-height:1.5;max-width:100%}
        .blog-body .lesson{padding:12px 0;line-height:1.45;font-size:20px}
        .blog-body .lesson h3{font-size:26px}
        .blog-body .mi-story{width:100%;max-width:none;padding:0}
        .blog-body .mi-story .mi-head p{font-size:31px;line-height:1.52;max-width:58ch;text-wrap:pretty}
        .blog-body .blog-shell .research-section .research-evidence{
          display:block!important;padding:11px 0!important;border-top:1px solid var(--rule);border-bottom:none
        }
        .blog-body .research-evidence-title{font-size:28px!important}
        .blog-body .profile-masthead,.blog-body .blog-hero{border:0;display:block}
        .blog-body .profile-heading p,.blog-body .blog-hero p{font-size:26px;line-height:1.45;max-width:900px}
        .blog-body .blog-hero-author,.research-profile .profile-command,.research-profile .profile-layout,
        .research-profile .profile-facts,.blog-body .blog-shell .research-header .blog-hero-actions{display:none!important}
        .blog-body .research-profile .profile-masthead{display:block!important;border:none!important;padding:0}
        .blog-body .research-profile .profile-heading :is(.profile-summary,.profile-identity) {font-size:25px!important;line-height:1.6;max-width:960px}
        .blog-body .research-profile .profile-heading h1{font-size:76px!important}
        .blog-body .research-profile .profile-heading{max-width:100%}
        .blog-body:has(.research-profile) .site-header::after{content:"wcx12.github.io/wcx12/${locale}resume"}
        .blog-body .profile-heading .profile-handle {font-size:inherit}
        .blog-body .blog-hero p{font-size:25px!important}
        .blog-body.editorial-content main.blog-shell.share-detail{display:grid;grid-template-columns:1fr 1.08fr;align-items:center;gap:54px;max-width:none;width:1060px;padding:0}
        .share-detail > *{min-width:0;width:100%;max-width:none;margin:0;padding:0;border:0}
        .blog-body main.share-detail .research-header{padding:0;margin:0;border:0}
        .blog-body main.share-detail .blog-kicker{display:block;font:600 19px/1.4 var(--sans);color:var(--accent);margin:0 0 20px}
        .blog-body main.share-detail h1{font-size:56px;max-width:none;margin:0 0 22px;letter-spacing:-.025em;text-wrap:pretty}
        .blog-body main.share-detail.share-paper h1{font-size:39px}
        .blog-body main.share-detail .research-header>p:not(.blog-kicker){font-size:23px!important;line-height:1.52;text-wrap:pretty}
        .blog-body main.share-detail .research-header>.research-authors{display:block;font:400 19px/1.55 var(--sans)!important}
        .share-detail :is(.rf-lead,.rf-enhance,.sid-capacity h2 + p,.paper-result:has(table) .result-note){display:none!important}
        .share-detail .rf-static{display:inline!important}
        .blog-body .share-detail :is(figcaption,h2){font:600 28px/1.25 var(--serif);text-wrap:pretty;margin:0 0 16px}
        .blog-body .share-detail :is(.ref-figure,.paper-result){padding:22px 0 0;border:0;border-top:2px solid var(--ink);margin:0}
        .blog-body .share-detail :is(.rf-note,.paper-result>p){font:400 20px/1.5 var(--sans);margin:14px 0 0}
        .blog-body .share-detail :is(.rf-source,.paper-result>.result-note,caption){font:400 17px/1.4 var(--sans);margin:12px 0 0}
        .blog-body .share-detail .paper-result :is(th,td){font-size:18px;padding-block:6px}
        .blog-body .share-detail .paper-result:has(table)>p{font-size:19px;text-wrap:pretty}
        .blog-body .share-detail .paper-result table{margin-top:8px}
        .blog-body .share-detail .sid-capacity thead th{font-size:16px;white-space:nowrap}
        .blog-body .share-detail .rf-training-wrap svg,.blog-body .share-detail .rf-cloud{max-height:212px;margin:0 auto}
        .blog-body .share-detail .rf-training-wrap{margin-block:0}
      `});
      await page.evaluate(()=>document.fonts.ready);
      const bounds = await page.locator('main h1').first().boundingBox();
      const overflow = await page.locator('main *').evaluateAll(nodes => nodes.filter(node => {
        const {width, height, left, right, top, bottom} = node.getBoundingClientRect();
        return width && height && getComputedStyle(node).visibility !== 'hidden' &&
          (left < 0 || right > innerWidth || top < 94 || bottom > innerHeight);
      }).map(node => node.className || node.tagName));
      if (!bounds || bounds.y < 95 || overflow.length) throw Error('Preview overflows on ' + response.url() + ' ' + overflow);
      console.log(name, locale || 'en', Math.round(bounds.y));
      await page.screenshot({path:'assets/og-' + name + (locale ? '-zh' : '') + '.png'});
      await page.close();
    }
  }
} finally {
  await browser.close();
}
