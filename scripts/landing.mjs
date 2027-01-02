import { ORCID_ID, staticPublications, localRepos } from '../site-data.js';
import { profileData } from '../profile-data.js';
import { matchedDescriptors } from './research-figures.mjs';
import { nightPlateSvg, entryMarkSvg } from './landing-plate.mjs';

// The plate is an illustration. Each benchmark view keeps the same street and
// changes only the weather, palette or fold-out panels; no model output is drawn.
function plateNote(t) {
  return `<p class="plate-note">
    <span class="note-night">${t('Street illustration · Night', '街角插画 · 夜色')}</span>
    <span class="note-sun">${t('Street illustration · Daylight', '街角插画 · 晴昼')}</span>
    <span class="note-rain">${t('Street illustration · Rain', '街角插画 · 雨中')}</span>
    <span class="note-city">${t('Street illustration · Multi-city', '街角插画 · 多城市')}</span>
  </p>`;
}

// One source for dataset → plate scene; theme-init.js reads data-scenes from the
// figure, landing.js reads data-scene from each button.
const plateScenes = { 'SVOX Night': 'night', 'SVOX Sun': 'sun', 'SVOX Rain': 'rain', 'MSLS-val': 'city' };
const plateScene = name => plateScenes[name] || 'night';

// Table 5, CAM + CLS vs CAM + GAM + CLS. Both rows use 17 × 768 descriptors.
function recallFigure(t, paperUrl, detail) {
  const settings = matchedDescriptors(t);
  const series = settings.map(([, name, before, after], index) => {
    const gain = (after - before).toFixed(1);
    const change = before === after
      ? t(`Both reach ${after}%.`, `两组相同，均为 ${after}%。`)
      : t(`Up ${gain} points.`, `提升 ${gain} 个百分点。`);
    return `<div data-series="${index}">
      ${[before, after].map((score, i) => `<div class="recall-bar">
        <span>${i ? t('With GAM', '加入 GAM') : t('Without GAM', '不加 GAM')}</span>
        <span class="recall-track" aria-hidden="true"><i style="width:${score}%"></i></span>
        <strong>${score}%</strong>
      </div>`).join('')}
      <p data-delta>${name} · ${change}</p>
    </div>`;
  });
  return `<figure class="recall plate" data-recall data-scene="night" data-scenes="${settings.map(([, name]) => `${name}=${plateScene(name)}`).join(';')}" aria-labelledby="recall-title">
    <div class="plate-top">
      <div class="plate-art">${nightPlateSvg()}</div>
      <div class="plate-bar">
        <div class="recall-settings" role="group" aria-label="${t('Compare datasets', '对比数据集')}" hidden>
          ${settings.map(([label, name], i) => `<button type="button" data-set="${i}" data-benchmark="${name}" data-scene="${plateScene(name)}" aria-pressed="${i === 0}" aria-controls="recall-results">${label}</button>`).join('')}
        </div>
        ${plateNote(t)}
      </div>
    </div>
    <div class="recall-panel">
      <div class="recall-ask">
        <h2 id="recall-title">${t('When the light changes, can the model still recognise the same street?', '天色变了，还能认出同一条街吗？')}</h2>
        <p class="recall-info">${t(
          'Given a street view, does the model’s first returned photo show the same place? We use TF-VPR to compare top-1 recall with and without graph attention (GAM), at a fixed descriptor size of <span class="measure">17 × 768</span>.',
          '给模型一张街景，它返回的第一张照片拍的是同一地点吗？我们用 TF-VPR 比较加入图注意力（GAM）前后的首位召回率，描述符维度固定为 <span class="measure">17 × 768</span>。')}</p>
      </div>
      <div class="recall-data">
        <div id="recall-results" data-recall-results aria-live="polite" aria-atomic="true">${series[0]}</div>
        <details data-recall-all><summary>${t('Compare three other conditions', '查看其他三组对比')}</summary>${series.slice(1).join('')}</details>
        <p class="recall-detail-row"><a class="recall-detail" data-dataset-link href="${detail}?dataset=SVOX+Night#matched">${t('Compare all four results', '对照四组结果')}</a></p>
      </div>
    </div>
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
  const heading = (num, name, href, label) => `<div class="folio-heading">
      <div class="folio-title"><span class="folio-num" aria-hidden="true">${num}</span><h2>${name}</h2></div>
      <a href="${href}">${label}</a>
    </div>`;
  const mark = kind => `<span class="entry-mark">${entryMarkSvg(kind)}</span>`;
  const study = (kind, name, meta, question, url, summary, note, links, slug = '') =>
    `<article class="paper-row"${slug ? ` data-publication="${slug}"` : ''}>
      <div class="paper-aside">${mark(kind)}<strong>${name}</strong>${meta}</div>
      <div class="paper-primary">
        <h3><a href="${url}"${slug === 'tf-vpr' ? ' data-dataset-link' : ''}>${question}</a></h3>
        <p>${summary}</p>
        ${note ? `<p class="study-note"><b>${note[0]}</b> ${note[1]}</p>` : ''}
        <div class="study-links">${links.map(([href, label]) => `<a href="${escape(href)}">${label}</a>`).join('')}</div>
      </div>
    </article>`;
  const paper = (kind, publication, name, question, summary, role) => study(kind, name,
    `${t('First author', '第一作者')} · ${publication.year} <cite>${escape(publication.venue)}</cite>`,
    question, page('publications/' + publication.slug), summary, [t('My role', '我的贡献'), role], [
      [publication.link, t('Paper', '论文原文')], [publication.code_url, t('Companion code · ddfs430', '配套代码 · ddfs430')]
    ], publication.slug);
  return `
    <header class="intro">
      <div class="intro-column">
        <div class="intro-head">
          <h1>Chenxu Wang</h1>
          <p class="intro-role"><span lang="zh-CN">王晨旭</span> · ${profileData.location[language]}</p>
        </div>
        <div class="intro-copy">
          <p class="intro-lead">${t('I study <a href="#selected-research">visual recognition and generative recommendation</a>.', '我研究<a href="#selected-research">视觉识别与生成式推荐</a>。')}</p>
          <div class="intro-copy intro-copy-rest">
          <p class="intro-body">${t('My two first-author papers in <cite>Neurocomputing</cite> explore place recognition and medical image classification with limited labels.', '我以第一作者在 <cite>Neurocomputing</cite> 发表了两篇论文，分别研究地点识别和少量标注下的医学图像分类。')}</p>
          <p>${t('On a <a href="#practice">job search and matching</a> team, I worked on vector retrieval, match explanations and duplicate listings.', '在<a href="#practice">岗位检索与匹配</a>项目中，我参与了向量召回、匹配理由展示和重复公告核验。')}</p>
          <p class="intro-education">${profileData.affiliation[language]} · 2022–2026</p>
          <nav class="intro-links" aria-label="${t('Contact and profile','联系与履历')}">
            <a href="mailto:c2675668@gmail.com">${t('Email','邮件')}</a>
            <a href="${page('resume')}">${t('CV','学术履历')}</a>
            <a href="https://github.com/wcx12" rel="me">GitHub</a>
            <a href="https://orcid.org/${ORCID_ID}" rel="me">ORCID</a>
          </nav>
          </div>
        </div>
      </div>
      ${recallFigure(t, tf.link, page('publications/tf-vpr'))}
    </header>

    <section class="folio research-picks" id="selected-research">
      ${heading('01', t('Selected research','代表研究'), page('publications'), t('All publications','全部论文'))}
      ${paper('tf-vpr', tf, 'TF-VPR',
        t('How can we compare place recognition models without fine-tuning?', '不做任务微调，怎样公平比较地点识别模型？'),
        t('We used the same datasets, feature extraction procedure and evaluation protocol across models. Graph attention improved recall at night, but made no difference in sunlight on SVOX.', '我们统一了数据集、特征提取和评测流程。在 SVOX 的对照实验中，图注意力改善了夜间的识别效果，晴天的首位召回率则保持不变。'),
        t('I helped develop the research question and methods, curated and analysed data, and wrote the first draft.', '我参与研究构思、方法设计、数据整理和定量分析，撰写论文初稿。'))}
      ${paper('synergistic-learning', medical, 'Synergistic Learning',
        t('How much can training improve with a fixed labelling budget?', '标注预算不变，训练方式能带来多少提升？'),
        t('We combined supervised training with a consistency penalty. With 300 images selected by BADGE on NCT-CRC-HE, mean classification accuracy over five runs rose from 77.23% to 82.47% (Tables 1 and 2).', '我们将监督分类与一致性正则化结合。在 NCT-CRC-HE 数据集上，采用 BADGE 选样、标注预算为 300 时，五次运行的平均分类准确率从 77.23% 提高到 82.47%（表 1、2）。'),
        t('I contributed to the study design, methods, data curation, experiments, quantitative analysis and visualisation.', '我参与研究构思、方法设计、数据整理、实验、定量分析和结果可视化。'))}
      ${experiment ? study('generative-recommendation', t('Generative recommendation', '生成式推荐'), t('Exploratory study', '研究探索'),
        t('Do more distinct item codes improve recommendations?', '商品编码更容易区分，推荐就更准吗？'),
        page('research/generative-recommendation'),
        t('In my TIGER experiments on Amazon Sports &amp; Outdoors, I doubled the size of the first codebook and halved the last. The share of items with an unshared code rose from 67.75% to 74.47%, yet test NDCG@10 fell from 0.3070 to 0.2905.', '在 Amazon 运动与户外类目的 TIGER 实验中，我把第一层码本容量加倍，第三层减半。独占一个编码的商品比例从 67.75% 升到 74.47%，测试集排序指标 NDCG@10 却从 0.3070 降到 0.2905。'),
        [t('Scope', '实验范围'), t('Both configurations allow the same number of possible codes. I tested five Amazon categories with one random seed.', '两组配置的可用编码总数相同。实验覆盖五个 Amazon 类目，使用了一个随机种子。')],
        [[article(experiment.slug), t('Experiment notes','实验笔记')], ['https://proceedings.neurips.cc/paper_files/paper/2023/hash/20dcab0f14046a5c6b02b61da9f13229-Abstract-Conference.html',t('Original TIGER paper', 'TIGER 原始论文')]]) : ''}
      ${thesis ? study('fusion-track', 'FusionTrack', t('Undergraduate thesis · 2026', '本科毕业设计 · 2026'),
        t('Do more accurate rotations bring point clouds closer together?', '姿态估计更准，点云就更贴合吗？'),
        page('research/point-cloud-registration'),
        t('Increasing point-to-plane ICP refinement from five to ten iterations reduced mean rotation error from 5.53° to 4.19°. Chamfer distance, a measure of the gap between point sets, increased from 0.0314 to 0.0350.', '在同一个配准模型上，把点到平面 ICP 的迭代次数从 5 次增至 10 次，平均旋转误差从 5.53° 降到 4.19°。衡量点集贴合程度的 Chamfer 距离却从 0.0314 升至 0.0350。'),
        null, [[thesis.html_url + '/blob/main/code/registration/EXPERIMENT_RECORD.md#L817-L836', t('Experiment log', '实验记录')], [thesis.html_url + '/tree/main/code/registration',t('Registration code', '配准模块')]]) : ''}
    </section>

    <section class="folio" id="practice">
      ${heading('02', t('Retrieval in practice','检索系统实践'), page('projects'), t('Engineering','工程案例'))}
      ${study('job-matching', t('Job matching', '岗位检索与匹配'), t('Team project · 2026', '团队项目 · 2026'),
        t('When do two listings describe the same job?', '两条公告，算一个岗位还是两个？'), page('projects'),
        t('A repost can crowd another job out of the top results. Two branches can also advertise different openings with identical wording. Which details justify a merge?', '同一岗位被多次转载，会挤掉搜索结果里的其他机会。两家分店也可能沿用同一段招聘文案。哪些信息能帮我们区分这两种情况？'),
        [t('My role', '我的贡献'), t('I helped build vector retrieval, linked match explanations to the original listings and checked duplicates across sources.', '我参与开发岗位向量召回模块，把匹配理由关联到原始公告，并核验不同来源的重复记录。')],
        [[page('projects') + '#practice', t('Try three fictional listings', '比较三种虚构情形')], [page('projects') + '#evaluation', t('How to test the results', '查看评测方法')]])}
      ${study('major-intel', 'major-intel', t('Public prototype', '公开原型'),
        t('When should a search tool ask a follow-up question?', '专业检索工具何时应该追问？'), page('projects/major-intel'),
        t('A student gives an exam score but leaves out the province. Two offline examples show how the tool decides whether it has enough information to query the admissions database.', '考生给出了分数，却没说在哪个省参加高考。两个离线示例展示工具如何判断查询条件是否齐全。'), null,
        [[page('projects/major-intel'), t('Follow the two queries', '查看两次查询')]])}
    </section>
    ${reading.length ? `<section class="folio">
      ${heading('03', t('Selected writing','精选文章'),ctx.link('blog/index.html'),t('All writing','全部文章'))}
      ${reading.map(post => `<a class="work-line" href="${article(post.slug)}">
        <span class="work-meta"><time datetime="${escape(post.date)}">${escape(post.date)}</time>${post.lang.slice(0, 2) !== language ? ` <span>${post.lang.startsWith('zh') ? '中文原文' : 'English'}</span>` : ''}</span>
        <h3 lang="${escape(post.lang)}">${escape(post.title)}</h3>
      </a>`).join('')}
    </section>` : ''}
    <nav class="more-work" aria-label="${t('Teaching and personal work', '教学与个人作品')}">
      <span>${t('Teaching','教学与可视化')} <a href="${page('teaching')}">${t('Math notes and interactive figures', '数学讲义与互动图解')}</a></span>
      ${island ? `<span>${t('Campus memories','校园记忆')} <a href="${escape((zh && island.demo_url_zh) || island.demo_url)}">${t('University Island','大学岛')}</a></span>` : ''}
    </nav>`;
}
