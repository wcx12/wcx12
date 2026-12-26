import { ORCID_ID, staticPublications, localRepos } from '../site-data.js';
import { profileData } from '../profile-data.js';

// These compact figures are explanatory captions for the adjacent papers.
// The recall values are the CLS and CAM+GAM rows of Table 5, MSLS-val.
function comparison(zh) {
  return `<svg class="paper-chart" viewBox="0 0 258 124" role="img" aria-label="${zh ? 'MSLS 验证集首位召回率，CLS 为 41.1%，CAM 加 GAM 为 57.1%' : 'MSLS-val recall at one, 41.1% for CLS and 57.1% for CAM plus GAM'}">
    <text x="4" y="17">MSLS-val · Recall@1</text>
    <path d="M5 48H253M5 94H253" stroke="var(--rule)" stroke-width="2"/>
    <path d="M5 48H107" stroke="var(--muted)" stroke-width="8"/>
    <path d="M5 94H146.6" stroke="var(--accent)" stroke-width="8"/>
    <text x="4" y="38">CLS</text><text x="253" y="38" text-anchor="end">41.1%</text>
    <text x="4" y="84">CAM + GAM</text><text x="253" y="84" text-anchor="end">57.1%</text>
  </svg>`;
}

function sampling(zh) {
  const dots = Array.from({length: 60}, (_, i) => {
    const x = (i % 12) * 19 + 20, y = Math.floor(i / 12) * 16 + 32;
    const picked = [2, 8, 17, 25, 32, 39, 47, 52, 57].includes(i);
    return `<circle cx="${x}" cy="${y}" r="${picked ? 5.5 : 4.25}" fill="${picked ? 'var(--rust)' : 'none'}" stroke="${picked ? 'var(--rust)' : 'var(--muted)'}" stroke-width="1.2"/>`;
  }).join('');
  return `<svg class="paper-chart" viewBox="0 0 258 124" aria-hidden="true">
    <text x="4" y="14">${zh ? '标注样本示意' : 'Labelled subset · illustration'}</text>${dots}
    <circle cx="10" cy="115" r="4" fill="var(--rust)"/><text x="20" y="119">${zh ? '已标注' : 'Labelled'}</text>
    <circle cx="128" cy="115" r="4" fill="none" stroke="var(--muted)"/><text x="138" y="119">${zh ? '未标注' : 'Unlabelled'}</text>
  </svg>`;
}

export function renderLanding(language, ctx, posts, escape) {
  const zh = language === 'zh';
  const t = (en, cn) => zh ? cn : en;
  const langPath = zh ? 'zh/' : '';
  const page = path => ctx.link(langPath + path + '/index.html');
  const repo = (name) => localRepos.find(item => item.name === name);
  const island = repo('university-island');
  const reading = [...posts].sort((a,b) => b.date.localeCompare(a.date)).slice(0, 3);
  const second = staticPublications.find(item => item.slug === 'synergistic-learning-active-learning');
  const tf = staticPublications.find(item => item.slug === 'tf-vpr');
  const papers = [
    [tf, comparison(zh), t('Can we recognise a place without fine-tuning?', '不微调模型，能认出同一个地点吗？'),
      t('On MSLS-val, TF-VPR combines two attention modules to raise first-match recall from 41.1% to 57.1% against the CLS baseline.', '在 MSLS 验证集上，TF-VPR 结合两种注意力模块，将首位召回率从 CLS 基线的 41.1% 提高到 57.1%。')],
    [second, sampling(zh), t('How do we learn more from the labels we have?', '有限的医学影像标注，怎样用得更好？'),
      t('After selecting images for labelling, we combine supervised learning with a consistency penalty to train the classifier.', '选出需要标注的样本后，我们将监督学习与一致性正则化结合，改善医学图像分类的训练过程。')]
  ];
  const heading = (name, href, label) => `<div class="folio-heading"><h2>${name}</h2><a href="${href}">${label}</a></div>`;
  return `
    <header class="intro">
      <div class="intro-copy">
        <h1>Chenxu Wang</h1>
        <p class="intro-role">${t('Machine learning researcher', '机器学习研究者')} <span>·</span> ${profileData.location[language]}</p>
        <p>${t('I study how machines recognise a place from a new viewpoint, align partial 3D scans and learn from a small set of labelled images.', '我研究机器如何在视角变化时辨认地点、对齐不完整的三维扫描，并从少量标注图像中学习。')}</p>
        <p>${t('I studied data science at ', '我在')}${profileData.affiliation[language]}${t('. My first-author papers on place recognition and medical imaging appeared in ', '学习数据科学。我的两篇第一作者论文分别研究视觉地点识别与医学影像，均发表于 ')}<cite>Neurocomputing</cite>${t('.', '。')}</p>
        <nav class="intro-links" aria-label="${t('Contact and profile','联系与履历')}">
          <a href="mailto:c2675668@gmail.com">${t('Email','邮件')}</a>
          <a href="${page('resume')}">${t('CV','学术履历')}</a>
          <a href="https://github.com/wcx12" rel="me">GitHub</a>
          <a href="https://orcid.org/${ORCID_ID}" rel="me">ORCID</a>
        </nav>
      </div>
      <figure class="alignment" data-alignment aria-labelledby="align-caption">
        <div class="alignment-view">
          <canvas width="1120" height="592" role="img" aria-label="${t('Two point sets sampled from the Stanford Bunny. Drag to undo a known rotation and translation.', '取自斯坦福兔子的两组点。拖动滑块可撤销施加的旋转和平移。')}"></canvas>
          <p class="alignment-key" aria-hidden="true"><span>${t('Reference','参考点集')}</span><span>${t('Moving','移动点集')}</span></p>
        </div>
        <div class="alignment-control" hidden>
          <label for="alignment-range">${t('Alignment', '对齐程度')}</label>
          <input type="range" id="alignment-range" min="0" max="100" value="20" step="1" autocomplete="off">
          <output for="alignment-range">20%</output>
          <button type="button">${t('Align','对齐')}</button>
        </div>
        <figcaption id="align-caption">
          <a href="${page('research/point-cloud-registration')}">${t('Point cloud registration','点云配准')}</a>${t(' · One scan, two poses.',' · 同一次扫描，两种位姿。')}
          <span>${t('Data','数据')} <a href="https://graphics.stanford.edu/data/3Dscanrep/">Stanford Computer Graphics Laboratory</a></span>
        </figcaption>
      </figure>
    </header>

    <section class="folio research-picks">
      ${heading(t('Selected research','代表研究'), page('publications'), t('All publications','全部论文'))}
      ${papers.filter(([paper]) => paper).map(([paper, visual, question, note]) => `<article class="paper-row">
        <a class="paper-primary" href="${page('publications/' + paper.slug)}">
          ${visual}
          <div><h3>${question}</h3><p>${note}</p></div>
        </a>
        <div class="paper-aside"><cite>${escape(paper.venue)}</cite> · ${paper.year}
          <div><a href="${escape(paper.link)}">DOI</a><a href="${escape(paper.code_url)}">${t('Code', '代码')}</a></div>
        </div>
      </article>`).join('')}
    </section>
    <section class="folio">
      ${heading(t('Projects','项目'),page('projects'),t('All projects','全部项目'))}
      <a class="work-line" href="${page('projects/major-intel')}"><h3>major-intel</h3><p>${t('When should a search tool ask a follow-up question? Trace two admissions queries step by step.', '检索工具什么时候需要追问？逐步对照两个高考志愿问题的检索计划。')}</p></a>
      ${repo('FusionTrack') ? `<a class="work-line" href="${escape(repo('FusionTrack').html_url)}"><h3>FusionTrack</h3><p>${t('Point cloud registration, trajectory completion and evaluation code from my thesis. View on GitHub.', '毕业设计中的点云配准、轨迹补全与评测代码。前往 GitHub。')}</p></a>` : ''}
      ${island ? `<a class="work-line" href="${escape((zh && island.demo_url_zh) || island.demo_url)}"><h3>${t('University Island','大学岛')}</h3><p>${t('Explore my memories of Beijing Institute of Technology on foot, by bike or by car in a 3D map.', '进入三维校园地图，步行、骑行或开车，重访我在北理工的四年。')}</p></a>` : ''}
    </section>
    ${reading.length ? `<section class="folio">
      ${heading(t('Fieldnotes','研究札记'),ctx.link('blog/index.html'),t('All writing','所有文章'))}
      ${reading.map(post => `<a class="work-line reading-line" href="${ctx.link('blog/posts/' + post.slug + '/index.html')}">
        <time datetime="${escape(post.date)}">${escape(post.date)}</time>
        <h3 lang="${escape(post.lang)}">${escape(post.title)}</h3>
        <span>${post.lang.startsWith('zh') ? t('Chinese','中文') : t('English','英文')}</span>
      </a>`).join('')}
    </section>` : ''}`;
}
