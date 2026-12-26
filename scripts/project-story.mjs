// Both examples replay the offline router at this revision, with --no-execute.
// Keep these inputs and the reproduction instructions together when updating.
const repository = 'https://github.com/wcx12/major-intel';
const router = `${repository}/blob/2a51cee5acc96238b3865d79ca9340f1cf59f180/src/major_intel/agents/natural_language_entrypoint.py`;
const inputs = ['580 想学计算机', '广东物理 580 想学计算机'];

export function renderProjectStory(lang = 'en') {
  const zh = lang === 'zh';
  const t = (en, cn) => zh ? cn : en;
  const steps = [
    t('Question', '提问'),
    t('Check', '核对'),
    t('Response', '回答')
  ];
  const slot = (label, value, conditional = false) => `<div>
    <dt>${label}</dt>
    <dd>${conditional ? `<span class="mi-missing" data-story-case="short">${t('Missing', '待补充')}</span><span data-story-case="full" hidden>${value}</span>` : value}</dd>
  </div>`;

  return `<article class="mi-story" data-major-story>
    <header class="mi-head">
      <a href="../">${t('All projects', '全部项目')}</a>
      <h1>major-intel</h1>
      <p>${t('A student scored 580 on the Chinese college entrance exam and wants to study computer science. What does a search tool need to know before it can look up past admissions?', '一位考生说，高考考了 580 分，想学计算机。要查往年的录取记录，系统还需要知道什么？')}</p>
    </header>
    <figure class="mi-example" aria-labelledby="mi-title">
      <h2 id="mi-title">${t('When should the system ask a follow-up?', '什么时候需要追问？')}</h2>
      <label class="mi-context" hidden>
        <input type="checkbox" data-story-context autocomplete="off">
        ${t('Add Guangdong and the physics track', '补充「广东物理」')}
      </label>
      <div class="mi-steps" role="group" aria-label="${t('Walkthrough steps', '演示步骤')}" hidden>
        ${steps.map((title, i) => `<button type="button" data-story-step="${i + 1}" aria-controls="mi-step-${i + 1}">${i + 1}. ${title}</button>`).join('')}
      </div>
      <div class="mi-panels" aria-live="polite" aria-atomic="true">
        <div id="mi-step-1" data-story-panel="1">
          <h3>${t('The original Chinese query', '考生的原话')}</h3>
          <p class="mi-query" lang="zh-CN"><span data-story-case="full" hidden>广东物理 </span>${inputs[0]}</p>
          <p data-story-case="short">${t('“I scored 580 and want to study computer science.” The router picks up a score and a field of study. Which pool of applicants should it use?', '系统识别出分数和专业方向。不同省份、不同科类的考生分别排名，这个分数该放进哪一组比较？')}</p>
          <p data-story-case="full" hidden>${t('“Guangdong, physics track. I scored 580 and want to study computer science.” The first four characters specify the comparison group.', '前四个字补充了省份和科类。现在，580 分有了明确的比较范围。')}</p>
        </div>
        <div id="mi-step-2" data-story-panel="2">
          <h3>${t('Fields extracted by the router', '系统识别出的条件')}</h3>
          <dl class="mi-slots">
            ${slot(t('Score', '分数'), '580')}
            ${slot(t('Major', '专业方向'), t('Computing', '计算机'))}
            ${slot(t('Province', '省份'), t('Guangdong', '广东'), true)}
            ${slot(t('Track', '科类'), t('Physics', '物理'), true)}
          </dl>
          <p data-story-case="short">${t('The router has no province or exam track. It stops before scheduling a search.', '省份和科类都缺失。系统先向考生追问，工具调用计划暂时为空。')}</p>
          <p data-story-case="full" hidden>${t('The router can now plan a search by score, major, province and track.', '四项条件都已识别，系统可以按这组条件准备查询。')}</p>
        </div>
        <div id="mi-step-3" data-story-panel="3">
          <h3>${t('What the offline router returns', '离线规则返回的答复')}</h3>
          <div data-story-case="short">
            <code class="mi-status mi-missing">needs_clarification</code>
            <p>${t('The system asks which province and exam track the student is applying from. It schedules no search.', '系统先问考生在哪个省份、报考哪个科类。补齐这两项后，才能安排检索。')}</p>
          </div>
          <div data-story-case="full" hidden>
            <code class="mi-status">planned</code>
            <p>${t('The router selects <code>rank_to_major_match</code> with a limit of 30. The search has not run, so there are no school matches to report.', '系统选中 <code>rank_to_major_match</code> 工具，计划最多取 30 条记录。查询尚未执行，因此没有学校名单。')}</p>
          </div>
        </div>
      </div>
      <div class="mi-advance" hidden>
        <span data-story-progress></span>
        <button type="button" data-story-next data-next="${t('Next step', '下一步')}" data-restart="${t('Start over', '从头查看')}"></button>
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
        <pre><code>${inputs.map(question => `python scripts/natural_language_entrypoint.py "${question}" --no-execute`).join('\n')}</code></pre>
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
