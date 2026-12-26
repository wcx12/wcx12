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
      if (name === 'home') await page.waitForSelector('[data-alignment][data-ready="true"]');
      await page.addStyleTag({content: `
        html {scrollbar-gutter:auto;overflow:hidden}
        .blog-body .site-header {padding:0 70px;height:94px}
        .site-header .blog-brand{font-size:26px}
        .site-header .site-menu,.blog-footer,.blog-progress,.folio,.intro-links,.alignment-control,.blog-hero-actions,
        .research-section:not(:first-of-type),.research-section-head,.research-group-note,
        .research-evidence>*:not(h3),.project-provenance,.profile-section,.blog-index-hero~*{display:none !important}
        .site-header::after{content:"Chenxu Wang";font:500 23px var(--sans);color:var(--muted)}
        .editorial-home .site-header::after{content:"wcx12.github.io/wcx12"}
        .blog-body .blog-shell,.blog-body .blog-shell:has(.research-profile){
          width:1060px;padding:0;margin:auto;display:flex;flex-direction:column;justify-content:center;height:536px
        }
        .blog-body .blog-shell h1 {font-size:74px;letter-spacing:-.03em;line-height:1.1!important}
        .blog-body .intro h1 {font-size:67px}
        .blog-body .intro{gap:45px;padding:0}
        .blog-body .intro-copy p:not(.intro-role){font-size:21px;line-height:1.5}
        .blog-body .intro-copy p.intro-role{font-size:20px}
        .blog-body .alignment-key{position:static;display:flex;justify-content:center;gap:20px}
        .blog-body .alignment figcaption{text-align:center}
        .blog-body .research-header {padding-bottom:20px}
        .blog-body .research-header>p:not(.blog-kicker){font-size:26px;line-height:1.4;max-width:none}
        .blog-body .research-section{margin:0}
        .blog-body .research-topic-group .research-topic-link{
          padding:14px 0;grid-template-columns:1fr;gap:0
        }
        .research-topic-count{display:none}
        .blog-body .research-topic-copy{font-size:18px;line-height:1.4}
        .blog-body .research-topic-copy strong {font-size:26px}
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
        .blog-body .research-header>p:not(.blog-kicker){font-size:24px!important}
        .blog-body .blog-hero p{font-size:25px!important}
      `});
      await page.evaluate(()=>document.fonts.ready);
      const bounds = await page.locator('main h1').first().boundingBox();
      console.log(path,locale,bounds.y);
      if (!bounds || bounds.y < 95) throw Error('Preview overflows on ' + response.url());
      await page.screenshot({path:'assets/og-' + name + (locale ? '-zh' : '') + '.png'});
      await page.close();
    }
  }
} finally {
  await browser.close();
}
