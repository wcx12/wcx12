// Capture the public pages at social-preview dimensions. Run after build:pages
// with the loopback QA server running, then package again to include the PNGs.
import { chromium } from '@playwright/test';

const port = Number(process.argv[2] || 4282);
const browser = await chromium.launch();
const pages = {home: '', research: 'research/', projects: 'projects/',
  publications: 'publications/', profile: 'resume/', blog: 'blog/'};
try {
  for (const [name, path] of Object.entries(pages)) {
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
      await page.addStyleTag({content: `
        html {scrollbar-gutter:auto;overflow:hidden}
        .blog-body .site-header {padding:0 70px;height:94px}
        .site-header .blog-brand{font-size:26px}
        .site-header .site-menu,.blog-footer,.blog-progress,.folio,.intro-links,.more-work,.blog-hero-actions,
        .research-section:not(:first-of-type,.research-topic-group),.research-section-head,.research-group-note,.research-header>.btn,
        .research-evidence>*:not(h3),.project-provenance,.profile-section,.blog-index-hero~*{display:none !important}
        .site-header::after{content:"Chenxu Wang";font:500 23px var(--sans);color:var(--muted)}
        .editorial-home .site-header::after{content:"wcx12.github.io/wcx12"}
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
        .blog-body .recall-settings{display:none}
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
        .blog-body main:has(#practice) .research-header p,
        .blog-body .job-example :is(.job-cases,.job-note,.job-intro),
        .blog-body .job-example [data-job-panel]:not([data-job-panel="url"]){display:none}
        .blog-body #practice{position:relative}
        .blog-body #practice .job-example{max-width:none;margin:0}
        .blog-body .job-example h3{font-size:35px;margin-bottom:18px}
        .blog-body .job-example .job-listing{font-size:22px;line-height:1.44;padding:15px 24px}
        .blog-body .job-example .job-listing strong{font-size:26px}
        .blog-body .job-example .job-listing :is(span,small){font-size:19px}
        .blog-body .job-example .job-result{font-size:22px;line-height:1.5}
        .blog-body #practice .research-section-head{display:flex!important;position:absolute;top:0;right:0;padding:0;border:0;height:44px;align-items:center}
        .blog-body #practice .research-section-head h2{display:none}
        .blog-body #practice .research-section-head span{font-size:20px;color:var(--accent)}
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
        .blog-body:has(.research-profile) .site-header::after{content:"wcx12.github.io/wcx12/resume"}
        .blog-body .profile-heading .profile-handle {font-size:inherit}
        .blog-body .blog-hero p{font-size:25px!important}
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
