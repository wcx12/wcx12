// Both examples replay the offline router at this revision, with --no-execute.
// Keep these inputs and the reproduction instructions together when updating.
const repository = 'https://github.com/wcx12/major-intel';
const router = `${repository}/blob/2a51cee5acc96238b3865d79ca9340f1cf59f180/src/major_intel/agents/natural_language_entrypoint.py`;
const inputs = ['580 想学计算机', '广东物理 580 想学计算机'];

// Letterpress plate: four condition sorts, two already inked, two empty sockets.
// The short state stops at a buffer; the full state routes to a waiting plan card.
// No admissions results or schools are drawn. Ids carry the mi- prefix.
const diagram = `<svg class="mi-diagram" viewBox="0 0 640 384" aria-hidden="true" focusable="false">
  <defs>
    <pattern id="mi-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="7" stroke="var(--rule)" stroke-width="2.4"/>
    </pattern>
  </defs>

  <g class="mi-halo mi-halo-1"><rect x="0" y="8" width="286" height="322" rx="12"/></g>
  <g class="mi-halo mi-halo-2"><rect x="16" y="34" width="256" height="252" rx="10"/></g>
  <g class="mi-halo mi-halo-3"><rect x="288" y="28" width="346" height="296" rx="14"/></g>

  <path class="mi-route" d="M274 176 H340"/>

  <g class="mi-state mi-state-short">
    <path class="mi-ghost" d="M346 176 C378 176 382 104 424 104 L466 104"/>
    <rect x="472" y="52" width="160" height="116" fill="var(--rule)" opacity=".45"/>
    <rect x="466" y="46" width="160" height="116" fill="var(--paper)" stroke="var(--rule)" stroke-width="2.5" stroke-dasharray="8 7"/>
    <circle cx="546" cy="104" r="23" fill="none" stroke="var(--rule)" stroke-width="3"/>
    <path d="M530 88 L562 120" fill="none" stroke="var(--rule)" stroke-width="3"/>

    <path class="mi-route" d="M346 176 C384 176 396 250 446 250 L450 250"/>
    <path class="mi-lever" d="M346 176 L360 198"/>
    <circle cx="362" cy="201" r="6.5" fill="var(--rust)"/>
    <rect x="450" y="214" width="11" height="72" fill="var(--rust)"/>
    <path d="M461 226 L486 250 L461 274" fill="none" stroke="var(--rust)" stroke-width="5"/>
    <path d="M424 220 q7 30 0 60" fill="none" stroke="var(--rust)" stroke-width="2.2" stroke-dasharray="3 6"/>
  </g>

  <g class="mi-state mi-state-full">
    <path class="mi-ghost" d="M346 176 C384 176 396 250 446 250"/>
    <rect x="450" y="218" width="8" height="64" fill="var(--rule)"/>
    <path class="mi-route" d="M346 176 C378 176 382 104 424 104 L466 104"/>
    <path class="mi-lever" d="M346 176 L360 154"/>
    <circle cx="362" cy="151" r="6.5" fill="var(--rust)"/>

    <rect x="472" y="52" width="160" height="116" fill="url(#mi-hatch)"/>
    <rect x="466" y="46" width="160" height="116" fill="var(--paper)" stroke="var(--accent)" stroke-width="3"/>
    <rect x="490" y="36" width="44" height="16" fill="var(--accent)"/>
    <g class="mi-fine">
      <path d="M482 80 H514 L498 104 Z"/>
      <path d="M482 128 H514 L498 104 Z"/>
      <path class="mi-sand" d="M494 119 H502 L498 127 Z"/>
    </g>
    <path class="mi-line" d="M524 85 H570 M524 99 H564 M524 113 H558"/>
    <g transform="rotate(8 601 148)">
      <rect x="577" y="124" width="48" height="48" fill="var(--rust)" stroke="var(--paper)" stroke-width="3"/>
      <rect x="582" y="129" width="38" height="38" fill="none" stroke="var(--paper)" stroke-width="1.8"/>
      <text x="601" y="156" text-anchor="middle" font-size="24" font-weight="700" fill="var(--paper)">30</text>
    </g>
  </g>

  <circle cx="346" cy="176" r="7" fill="var(--paper)" stroke="var(--accent)" stroke-width="4"/>

  <g transform="rotate(-1.4 142 156)">
    <rect x="16" y="26" width="264" height="278" fill="url(#mi-hatch)"/>
    <rect x="10" y="18" width="264" height="278" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>

    <rect x="26" y="46" width="112" height="112" fill="var(--accent)"/>
    <rect x="33" y="53" width="98" height="98" fill="none" stroke="var(--paper)" stroke-width="1.4" opacity=".45"/>
    <text x="82" y="118" text-anchor="middle" font-size="44" font-weight="700" fill="var(--paper)">580</text>

    <rect x="150" y="46" width="112" height="112" fill="var(--accent)"/>
    <rect x="157" y="53" width="98" height="98" fill="none" stroke="var(--paper)" stroke-width="1.4" opacity=".45"/>
    <g fill="none" stroke="var(--paper)" stroke-width="3.6">
      <rect x="178" y="76" width="56" height="40"/>
      <path d="M206 116 v10 M190 126 h32"/>
      <path d="M190 92 l10 7 l-10 7"/>
      <path d="M206 106 h10"/>
    </g>

    <g class="mi-state mi-state-short">
      <rect x="26" y="162" width="112" height="112" fill="var(--paper)" stroke="var(--rust)" stroke-width="2.5" stroke-dasharray="9 6"/>
      <rect x="44" y="180" width="76" height="76" fill="url(#mi-hatch)" stroke="var(--rust)" stroke-width="1.6"/>
      <path d="M44 192 v-12 h12 M120 192 v-12 h-12 M44 244 v12 h12 M120 244 v12 h-12" fill="none" stroke="var(--rust)" stroke-width="2"/>

      <rect x="150" y="162" width="112" height="112" fill="var(--paper)" stroke="var(--rust)" stroke-width="2.5" stroke-dasharray="9 6"/>
      <rect x="168" y="180" width="76" height="76" fill="url(#mi-hatch)" stroke="var(--rust)" stroke-width="1.6"/>
      <path d="M168 192 v-12 h12 M244 192 v-12 h-12 M168 244 v12 h12 M244 244 v12 h-12" fill="none" stroke="var(--rust)" stroke-width="2"/>

      <g transform="rotate(8 236 266)">
        <rect x="198" y="228" width="76" height="76" fill="var(--rust)" stroke="var(--paper)" stroke-width="4"/>
        <rect x="205" y="235" width="62" height="62" fill="none" stroke="var(--paper)" stroke-width="2.2"/>
        <text x="236" y="284" text-anchor="middle" font-size="48" font-weight="700" fill="var(--paper)">?</text>
      </g>
    </g>

    <g class="mi-state mi-state-full">
      <rect x="26" y="162" width="112" height="112" fill="var(--accent)"/>
      <rect x="33" y="169" width="98" height="98" fill="none" stroke="var(--paper)" stroke-width="1.4" opacity=".45"/>
      <path d="M82 184 L89 211 L116 218 L89 225 L82 252 L75 225 L48 218 L75 211 Z" fill="none" stroke="var(--paper)" stroke-width="3"/>
      <path d="M82 210 L90 218 L82 226 L74 218 Z" fill="var(--paper)"/>

      <rect x="150" y="162" width="112" height="112" fill="var(--accent)"/>
      <rect x="157" y="169" width="98" height="98" fill="none" stroke="var(--paper)" stroke-width="1.4" opacity=".45"/>
      <g fill="none" stroke="var(--paper)" stroke-width="2.8">
        <ellipse cx="206" cy="218" rx="34" ry="13" transform="rotate(58 206 218)"/>
        <ellipse cx="206" cy="218" rx="34" ry="13" transform="rotate(-58 206 218)"/>
      </g>
      <circle cx="206" cy="218" r="5.5" fill="var(--paper)"/>
    </g>
  </g>
</svg>`;

export function renderProjectStory(lang = 'en') {
  const zh = lang === 'zh';
  const t = (en, cn) => zh ? cn : en;
  const steps = [
    t('Question', '提问'),
    t('Check', '核对'),
    t('Response', '回答')
  ];
  const copy = {
    shortQuery: t('“I scored 580 and want to study computer science.” The router picks up a score and a field of study. Which pool of applicants should it use?', '系统识别出分数和专业方向。不同省份、不同科类的考生分别排名，这个分数该放进哪一组比较？'),
    fullQuery: t('“Guangdong, physics track. I scored 580 and want to study computer science.” The first four characters specify the comparison group.', '前四个字补充了省份和科类。现在，580 分有了明确的比较范围。'),
    shortSlots: t('The router has no province or exam track. It stops before scheduling a search.', '省份和科类都缺失。系统先向考生追问，工具调用计划暂时为空。'),
    fullSlots: t('The router can now plan a search by score, major, province and track.', '四项条件都已识别，系统可以按这组条件准备查询。'),
    shortAnswer: t('The system asks which province and exam track the student is applying from. It schedules no search.', '系统先问考生在哪个省份、报考哪个科类。补齐这两项后，才能安排检索。'),
    fullAnswer: t('The router selects <code>rank_to_major_match</code> with a limit of 30. The search has not run, so there are no school matches to report.', '系统选中 <code>rank_to_major_match</code> 工具，计划最多取 30 条记录。查询尚未执行，因此没有学校名单。')
  };
  const slot = (label, value, conditional = false) => `<div>
    <dt>${label}</dt>
    <dd>${conditional ? `<span class="mi-missing" data-story-case="short">${t('Missing', '待补充')}</span><span data-story-case="full" hidden>${value}</span>` : value}</dd>
  </div>`;
  const reproduce = inputs.map(question => `python scripts/natural_language_entrypoint.py "${question}" --no-execute`).join('\n');

  return `<article class="mi-story" data-major-story>
    <header class="mi-head">
      <a href="../">${t('Engineering', '工程实践')}</a>
      <h1>major-intel</h1>
      <p>${t('A student scored 580 on the Chinese college entrance exam and wants to study computer science. What does a search tool need to know before it can look up past admissions?', '一位考生说，高考考了 580 分，想学计算机。要查往年的录取记录，系统还需要知道什么？')}</p>
    </header>
    <figure class="mi-example" aria-labelledby="mi-title">
      <h2 id="mi-title">${t('When should the system ask a follow-up?', '什么时候需要追问？')}</h2>
      <div class="mi-layout">
        <div class="mi-plate">${diagram}</div>
        <div class="mi-controls">
          <label class="mi-context" hidden>
            <input type="checkbox" data-story-context autocomplete="off">
            ${t('Add Guangdong and the physics track', '补充「广东物理」')}
          </label>
          <div class="mi-steps" role="group" aria-label="${t('Walkthrough steps', '演示步骤')}" hidden>
            ${steps.map((title, i) => `<button type="button" data-story-step="${i + 1}" aria-controls="mi-step-${i + 1}">${i + 1}. ${title}</button>`).join('')}
          </div>
        </div>
        <div class="mi-panels" aria-live="polite" aria-atomic="true">
          <div id="mi-step-1" data-story-panel="1">
            <h3>${t('The original Chinese query', '考生的原话')}</h3>
            <p class="mi-query" lang="zh-CN" data-story-case="short">${inputs[0]}</p>
            <p class="mi-query" lang="zh-CN" data-story-case="full" hidden><span>广东物理 </span>${inputs[0]}</p>
            <p data-story-case="short">${copy.shortQuery}</p>
            <p data-story-case="full" hidden>${copy.fullQuery}</p>
          </div>
          <div id="mi-step-2" data-story-panel="2">
            <h3>${t('Fields extracted by the router', '系统识别出的条件')}</h3>
            <dl class="mi-slots">
              ${slot(t('Score', '分数'), '580')}
              ${slot(t('Major', '专业方向'), t('Computing', '计算机'))}
              ${slot(t('Province', '省份'), t('Guangdong', '广东'), true)}
              ${slot(t('Track', '科类'), t('Physics', '物理'), true)}
            </dl>
            <p data-story-case="short">${copy.shortSlots}</p>
            <p data-story-case="full" hidden>${copy.fullSlots}</p>
          </div>
          <div id="mi-step-3" data-story-panel="3">
            <h3>${t('What the offline router returns', '离线规则返回的答复')}</h3>
            <div data-story-case="short">
              <code class="mi-status mi-missing">needs_clarification</code>
              <p>${copy.shortAnswer}</p>
            </div>
            <div data-story-case="full" hidden>
              <code class="mi-status">planned</code>
              <p>${copy.fullAnswer}</p>
            </div>
          </div>
        </div>
        <div class="mi-advance" hidden>
          <span data-story-progress></span>
          <button type="button" data-story-next data-next="${t('Next step', '下一步')}" data-restart="${t('Start over', '从头查看')}"></button>
        </div>
      </div>
      <div class="mi-print">
        <h3>${t('Offline router · two runs side by side', '离线规则 · 两次运行对照')}</h3>
        <table>
          <thead>
            <tr>
              <th scope="col">${t('Case and input', '情形与考生输入')}</th>
              <th scope="col">${t('Province / Track', '省份 / 科类')}</th>
              <th scope="col">${t('Status', '状态')}</th>
              <th scope="col">${t('What the router returns', '系统返回与工具计划')}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">${t('Before adding', '补充前')}<br><code lang="zh-CN">${inputs[0]}</code></th>
              <td>${t('Missing (both)', '待补充（两项）')}</td>
              <td><code>needs_clarification</code></td>
              <td>${copy.shortAnswer}</td>
            </tr>
            <tr>
              <th scope="row">${t('After adding “广东物理”', '补充「广东物理」后')}<br><code lang="zh-CN">${inputs[1]}</code></th>
              <td>${t('Guangdong / Physics', '广东 / 物理')}</td>
              <td><code>planned</code></td>
              <td>${copy.fullAnswer}</td>
            </tr>
          </tbody>
        </table>
        <p class="mi-print-facts">${t('Score 580 and Computing are recognised in both runs. Only the second run produces a tool plan, and that plan is not executed: no school matches are reported.', '两次运行都识别出分数 580 和专业方向 计算机。只有补充后的运行生成了工具计划，且尚未执行，因此没有学校名单。')}</p>
        <p class="mi-print-cmd">${t('Reproduce both runs from the major-intel repository root:', '在 major-intel 仓库根目录复现两次运行：')}</p>
        <pre><code>${reproduce}</code></pre>
      </div>
      <noscript><p>${t('Adding “广东物理” supplies the province and track. The router then returns <code>planned</code> and selects <code>rank_to_major_match</code>.', '若在问题前加上“广东物理”，系统会返回 <code>planned</code> 并选中 <code>rank_to_major_match</code> 工具。')}</p></noscript>
      <figcaption>${t('Two recorded runs of the offline rules with <code>--no-execute</code>. Neither run queried the private database.', '这里重现离线规则在 <code>--no-execute</code> 模式下的两次运行。两次均未查询私有数据库。')}</figcaption>
    </figure>
    <section class="mi-reading">
      <h2>${t('What happens after planning?', '计划生成后，答案从哪里来？')}</h2>
      <p>${t('In a live run, the selected tool queries a local MySQL database. It returns records alongside their source tables, scope notes and gaps. A school-wide employment report, for example, cannot establish the employment rate for its computer science graduates.', '在实际检索中，工具会查询本地 MySQL 数据库，并随结果返回来源表、适用范围和缺失信息。比如，一份全校就业报告只能说明整所学校的情况，无法据此推断计算机专业的就业率。')}</p>
      <p>${t('With storage enabled, the agent can queue missing evidence for review. Finding and verifying new sources still requires human work.', '开启存储后，系统可以把缺失的资料放入待核查队列。寻找和核实新证据仍需要人工参与。')}</p>
      <details>
        <summary>${t('Reproduce both runs locally', '在本地复现两次运行')}</summary>
        <p>${t('From the root of the major-intel repository, run these commands with Python. Both use the Chinese input shown above.', '进入 major-intel 仓库根目录，使用 Python 执行以下命令。')}</p>
        <pre><code>${reproduce}</code></pre>
        <p>${t('Compare <code>status</code> and <code>tool_plan</code>. The execution log <code>tool_trace</code> is empty in both runs.', '比较 <code>status</code> 和 <code>tool_plan</code> 字段。两次的执行记录 <code>tool_trace</code> 都为空。')}</p>
      </details>
      <div class="mi-links">
        <a href="${repository}">${t('Source on GitHub', 'GitHub 源码')}</a>
        <a href="${repository}#readme">${t('Setup guide', '运行说明')}</a>
        <a href="${router}#L157-L184">${t('Routing logic', '路由逻辑')}</a>
      </div>
    </section>
  </article>`;
}
