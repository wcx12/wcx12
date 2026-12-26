import { ORCID_ID, staticPublications, localRepos } from '../site-data.js';
import { profileData } from '../profile-data.js';
import { renderJobExample } from './job-example.mjs';

// Table 5, CAM + CLS vs CAM + GAM + CLS. Both rows use 17 × 768 descriptors.
function recallFigure(t, paperUrl) {
  const settings = [
    [t('Night', '夜间'), 'SVOX Night', 38.2, 40.7],
    [t('Sun', '晴天'), 'SVOX Sun', 61.7, 61.7],
    [t('Rain', '雨天'), 'SVOX Rain', 57.1, 57.6],
    ['MSLS-val', 'MSLS-val', 57.4, 57.7]
  ];
  const series = settings.map(([, name, before, after], index) => {
    const gain = (after - before).toFixed(1);
    const change = before === after
      ? t(`Both reach ${after}%.`, `两组相同，均为 ${after}%。`)
      : t(`Up ${gain} percentage points.`, `提升 ${gain} 个百分点。`);
    return `<div data-series="${index}">
      ${[before, after].map((score, i) => `<div class="recall-bar">
        <span>${i ? t('With GAM', '加入 GAM') : t('Without GAM', '不加 GAM')}</span>
        <span class="recall-track" aria-hidden="true"><i style="width:${score}%"></i></span>
        <strong>${score}%</strong>
      </div>`).join('')}
      <p data-delta>${name} · ${change}</p>
    </div>`;
  });
  return `<figure class="recall" data-recall aria-labelledby="recall-title">
    <p class="recall-kicker">TF-VPR · ${t('Paper explainer', '论文图解')}</p>
    <h2 id="recall-title">${t('When does graph attention help?', '图注意力在哪些场景更有帮助？')}</h2>
    <p class="recall-info">${t(
      'Recall@1 measures how often the first match shows the right place. Both descriptors have the same dimensions, 17 × 768.',
      '首位召回率衡量排在第一的图片匹配正确地点的比例。两组描述符的维度均为 17 × 768。')}</p>
    <div class="recall-settings" role="group" aria-label="${t('Compare datasets', '对比数据集')}" hidden>
      ${settings.map(([label], i) => `<button type="button" data-set="${i}" aria-pressed="${i === 0}" aria-controls="recall-results">${label}</button>`).join('')}
    </div>
    <div id="recall-results" data-recall-results aria-live="polite" aria-atomic="true">${series[0]}</div>
    <details data-recall-all><summary>${t('Compare three other conditions', '查看其他三组对比')}</summary>${series.slice(1).join('')}</details>
    <figcaption><a href="${paperUrl}">${t('Wang et al., 2026, Table 5', 'Wang 等，2026，表 5')}</a> · CAM + CLS ${t('vs', '与')} CAM + GAM + CLS</figcaption>
  </figure>`;
}

export function renderLanding(language, ctx, posts, escape) {
  const zh = language === 'zh';
  const t = (en, cn) => zh ? cn : en;
  const page = path => ctx.link((zh ? 'zh/' : '') + path + '/index.html');
  const article = slug => ctx.link('blog/posts/' + slug + '/index.html');
  const island = localRepos.find(item => item.name === 'university-island');
  const thesis = localRepos.find(item => item.name === 'FusionTrack');
  const experiment = posts.find(post => post.translationKey === 'tiger-semantic-id-codebook-capacity');
  const reading = posts.filter(post => post !== experiment).sort((a,b) => b.date.localeCompare(a.date)).slice(0, 2);
  const tf = staticPublications.find(item => item.slug === 'tf-vpr');
  const medical = staticPublications.find(item => item.slug === 'synergistic-learning-active-learning');
  const heading = (name, href, label) => `<div class="folio-heading"><h2>${name}</h2><a href="${href}">${label}</a></div>`;
  const study = (name, meta, question, url, summary, note, links, slug = '') =>
    `<article class="paper-row"${slug ? ` data-publication="${slug}"` : ''}>
      <div class="paper-aside"><strong>${name}</strong>${meta}</div>
      <div class="paper-primary">
        <h3><a href="${url}">${question}</a></h3>
        <p>${summary}</p>
        ${note ? `<p class="study-note"><b>${note[0]}</b> ${note[1]}</p>` : ''}
        <div class="study-links">${links.map(([href, label]) => `<a href="${escape(href)}">${label}</a>`).join('')}</div>
      </div>
    </article>`;
  const paper = (publication, name, question, summary, role) => study(name,
    `${t('First author', '第一作者')} · ${publication.year} <cite>${escape(publication.venue)}</cite>`,
    question, page('publications/' + publication.slug), summary, [t('My role', '我的贡献'), role], [
      [publication.link, t('Paper', '论文原文')], [publication.code_url, t('Companion code · ddfs430', '配套代码 · ddfs430')]
    ], publication.slug);
  return `
    <header class="intro">
      <div class="intro-copy">
        <h1>Chenxu Wang</h1>
        <p class="intro-role"><span lang="zh-CN">王晨旭</span> · ${profileData.location[language]}</p>
        <p>${t('I study vision and generative recommendation. My two first-author papers in <cite>Neurocomputing</cite> explore place recognition and medical imaging.', '我研究视觉识别与生成式推荐。我的两篇第一作者论文发表于 <cite>Neurocomputing</cite>，分别探讨地点识别和有限标注下的医学图像分类。')}</p>
        <p>${t('I work on retrieval systems and study how item codes and duplicate records affect rankings.', '我也参与检索系统开发，关注物品编码和重复记录对排序的影响。')}</p>
        <p class="intro-education">${profileData.affiliation[language]} · 2022–2026</p>
        <nav class="intro-links" aria-label="${t('Contact and profile','联系与履历')}">
          <a href="mailto:c2675668@gmail.com">${t('Email','邮件')}</a>
          <a href="${page('resume')}">${t('CV','学术履历')}</a>
          <a href="https://github.com/wcx12" rel="me">GitHub</a>
          <a href="https://orcid.org/${ORCID_ID}" rel="me">ORCID</a>
        </nav>
      </div>
      ${recallFigure(t, tf.link)}
    </header>

    <section class="folio research-picks">
      ${heading(t('Selected research','代表研究'),page('publications'),t('All publications','全部论文'))}
      ${paper(tf, 'TF-VPR',
        t('How can we compare place recognition models without fine-tuning?', '不做任务微调，怎样公平比较地点识别模型？'),
        t('We used the same datasets, feature extraction procedure and evaluation protocol across models. Graph attention improved recall at night, but made no difference in sunlight on SVOX.', '我们统一了数据集、特征提取和评测流程。在 SVOX 的对照实验中，图注意力改善了夜间的识别效果，晴天的首位召回率则保持不变。'),
        t('I helped develop the research question and methods, curated and analysed data, and wrote the first draft.', '我参与研究构思、方法设计、数据整理和定量分析，撰写论文初稿。'))}
      ${paper(medical, 'Synergistic Learning',
        t('How much can training improve with a fixed labelling budget?', '标注预算不变，训练方式能带来多少提升？'),
        t('We combined supervised training with a consistency penalty. With 300 images selected by BADGE on NCT-CRC-HE, mean classification accuracy over five runs rose from 77.23% to 82.47% (Tables 1 and 2).', '我们将监督分类与一致性正则化结合。在 NCT-CRC-HE 数据集上，采用 BADGE 选样、标注预算为 300 时，五次运行的平均分类准确率从 77.23% 提高到 82.47%（表 1、2）。'),
        t('I contributed to the study design, methods, data curation, experiments, quantitative analysis and visualisation.', '我参与研究构思、方法设计、数据整理、实验、定量分析和结果可视化。'))}
      ${experiment ? study(t('Generative recommendation', '生成式推荐'), t('Exploratory study', '研究探索'),
        t('Do more distinct item codes improve recommendations?', '为什么用上了更多码字，推荐却未必更准？'),
        page('research/generative-recommendation'),
        t('On Amazon Sports &amp; Outdoors, the original TIGER setup used just one of 256 first-level codes. In a follow-up experiment, expanding the first level from 512 to 1,024 gave more items unique identifiers, yet test NDCG@10 fell from 0.3070 to 0.2905.', '在 Amazon 运动与户外类目的实验中，TIGER 原始配置第一层的 256 个码字只用到了 1 个。在后续实验中，我们把第一层容量从 512 增至 1024。更多商品拥有了唯一编码，测试集上的排序指标 NDCG@10 却从 0.3070 降到了 0.2905。'),
        [t('Scope', '实验范围'), t('The two later configurations have equal total capacity. The study covers five Amazon categories and one random seed.', '后两组配置的总容量相同。实验覆盖五个 Amazon 类目，只用了一个随机种子。')],
        [[article(experiment.slug), t('Experiment notes','实验笔记')], ['https://proceedings.neurips.cc/paper_files/paper/2023/hash/20dcab0f14046a5c6b02b61da9f13229-Abstract-Conference.html',t('Original TIGER paper', 'TIGER 原始论文')]]) : ''}
      ${thesis ? study('FusionTrack', t('Undergraduate thesis · 2026', '本科毕业设计 · 2026'),
        t('Do more accurate rotations bring point clouds closer together?', '姿态估计更准，点云就更贴合吗？'),
        page('research/point-cloud-registration'),
        t('Increasing point-to-plane ICP refinement from five to ten iterations reduced mean rotation error from 5.53° to 4.19°. Chamfer distance, a measure of the gap between point sets, increased from 0.0314 to 0.0350.', '在同一个配准模型上，把点到平面 ICP 的迭代次数从 5 次增至 10 次，平均旋转误差从 5.53° 降到 4.19°。衡量点集贴合程度的 Chamfer 距离却从 0.0314 升至 0.0350。'),
        null, [[thesis.html_url + '/blob/main/code/registration/EXPERIMENT_RECORD.md#L817-L836', t('Experiment log', '实验记录')], [thesis.html_url + '/tree/main/code/registration',t('Registration code', '配准模块')]]) : ''}
    </section>

    <section class="folio" id="practice">
      ${heading(t('Retrieval in practice','检索系统实践'),page('projects'),t('Engineering','工程案例'))}
      <div class="practice-layout">
        <div class="paper-aside"><strong>${t('Data quality','数据质量与匹配')}</strong>${t('Illustrative example','概念演示')}</div>
        <div>
          ${renderJobExample(language)}
          <a class="practice-more" href="${page('projects/major-intel')}">${t('Another prototype · When should major-intel ask a follow-up question?', '另一个公开原型 · major-intel 何时应该追问？')}</a>
        </div>
      </div>
    </section>
    ${reading.length ? `<section class="folio">
      ${heading(t('Selected writing','精选文章'),ctx.link('blog/index.html'),t('All writing','全部文章'))}
      ${reading.map(post => `<a class="work-line" href="${article(post.slug)}">
        <time datetime="${escape(post.date)}">${escape(post.date)}</time>
        <h3 lang="${escape(post.lang)}">${escape(post.title)}</h3>
      </a>`).join('')}
    </section>` : ''}
    <nav class="more-work" aria-label="${t('Teaching and personal work', '教学与个人作品')}">
      <span>${t('Teaching','教学与可视化')} <a href="${page('teaching')}">${t('Math notes and interactive figures', '数学讲义与互动图解')}</a></span>
      ${island ? `<span>${t('Campus memories','校园记忆')} <a href="${escape((zh && island.demo_url_zh) || island.demo_url)}">${t('University Island','大学岛')}</a></span>` : ''}
    </nav>`;
}
