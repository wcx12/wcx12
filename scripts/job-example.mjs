// Fictional listings. Keep the claims about the links explicit in the records
// so a reader can check each decision against the information on screen.
export function renderJobExample(language = 'en') {
  const isZh = language === 'zh';
  const t = (en, zh) => isZh ? zh : en;
  const sep = isZh ? '\u3000' : ' · ';
  const employer = t('Bay Books · Data intern', '栖湾书店 · 数据实习生');
  const hangzhou = t('Hangzhou', '杭州');
  const suzhou = t('Suzhou', '苏州');
  const id17 = t('ID Q-17', '编号 Q-17');
  const id26 = t('ID Q-26', '编号 Q-26');
  const savedLabel = t('Saved listing', '已记录的公告');
  const newLabel = t('New listing', '新看到的公告');
  const savedSource = t('Original page · /early', '原招聘页 /early');

  const cases = [
    {
      id: 'url',
      label: t('New URL', '换了网址'),
      verdict: 'one',
      newCity: hangzhou,
      newId: id17,
      source: t('Original page redirects to /new', '原网页跳转到 /new'),
      marks: { aCity: 'same', aId: 'same', aSource: 'link', bCity: 'same', bId: 'same', bSource: 'link' },
      decision: t('Merge the two', '合并为一条'),
      gist: t('Same employer, same ID, same city; the old page forwards to the new address. One opening.', '发布方、编号和城市相同，旧网页也指向新地址：同一个岗位。'),
      reason: t('The employer, posting ID and city match. The redirect confirms that only the address changed. Keep the new link.', '发布方、岗位编号和城市相同，原网页也指向新地址。保留一条记录，更新链接即可。')
    },
    {
      id: 'city',
      label: t('New city', '同文异地'),
      verdict: 'two',
      newCity: suzhou,
      newId: id26,
      source: t('Suzhou branch · /suzhou', '苏州分店招聘页 /suzhou'),
      marks: { aCity: 'diff', aId: 'diff', aSource: '', bCity: 'diff', bId: 'diff', bSource: 'link' },
      decision: t('Keep both', '分别保留'),
      gist: t('Shared wording, but a different ID and a different city. Two openings.', '文案相同，但编号和城市都不同：两个岗位。'),
      reason: t('The branches reused the same wording, but the cities and posting IDs differ. Merging the listings would hide an opening in Suzhou.', '两家分店沿用了同一段文案，但城市和岗位编号都不同。合并会让求职者错过苏州的机会。')
    },
    {
      id: 'missing',
      label: t('No ID', '编号缺失'),
      verdict: 'open',
      newCity: hangzhou,
      newId: t('No ID given', '未给编号'),
      source: t('Repost without a source link', '转载页，缺少原始链接'),
      marks: { aCity: 'same', aId: '', aSource: '', bCity: 'same', bId: 'missing', bSource: 'missing' },
      decision: t('Check the source', '暂不判断'),
      gist: t('The ID and the source are missing. It could be a new round of hiring, so check first.', '编号和来源都缺失，可能是新一轮招聘：先核实再决定。'),
      reason: t('The city and title match, but the shop may be hiring again. Check the original posting and its date before merging.', '城市和职位名称相同，也可能是新一轮招聘。先核实原始公告和发布日期，再决定是否合并。')
    }
  ];

  const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const val = (text, mark) => `<span class="job-val"${mark ? ` data-mark="${mark}"` : ''}>${text}</span>`;

  // One sheet of paper per listing; every real field is selectable HTML text.
  const listing = (sheet, label, city, cityMark, id, idMark, source, sourceMark) => `<div class="job-listing" data-sheet="${sheet}">
    <div class="job-listing-head"><span class="job-sheet" aria-hidden="true">${sheet}</span><span class="job-listing-label">${label}</span></div>
    <strong class="job-employer">${employer}</strong>
    <p class="job-line">${val(city, cityMark)}${sep}${val(id, idMark)}</p>
    <p class="job-line job-source">${val(source, sourceMark)}</p>
  </div>`;

  // Engraved mark: sheets A and B, connecting wires and a stamped seal.
  const leaf = (x, letter) => `<g class="jm-leaf" data-sheet="${letter}">
      <path class="jm-paper" d="M${x} 8 h26 l10 10 v52 h-36 z"/>
      <path class="jm-fold" d="M${x + 26} 8 v10 h10"/>
      <text x="${x + 18}" y="50" text-anchor="middle" class="jm-letter">${letter}</text>
    </g>`;
  const seal = (cx, cy, r) => `<g class="jm-seal">
      <circle cx="${cx}" cy="${cy}" r="${r}" class="jm-seal-disc"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.max(r - 3.4, 4).toFixed(1)}" class="jm-seal-cut"/>
      <path d="M${(cx - r * .36).toFixed(1)} ${(cy - r * .22).toFixed(1)} h${(r * .72).toFixed(1)} M${(cx - r * .36).toFixed(1)} ${cy} h${(r * .72).toFixed(1)} M${(cx - r * .36).toFixed(1)} ${(cy + r * .22).toFixed(1)} h${(r * .44).toFixed(1)}" class="jm-seal-glyph"/>
    </g>`;

  const diagram = (c) => {
    let middle;
    if (c.verdict === 'one') {
      middle = `<path class="jm-wire-strong" d="M54 39 H104 M206 39 H156"/>${seal(130, 39, 21)}`;
    } else if (c.verdict === 'two') {
      middle = `<path class="jm-wire-strong" d="M54 39 H95 M206 39 H165"/>
        <path class="jm-split" d="M130 18 V60"/>
        ${seal(111, 39, 13)}${seal(149, 39, 13)}`;
    } else {
      middle = `<path class="jm-wire-strong" d="M54 39 H100"/>
        <path class="jm-wire-dash" d="M206 39 H175"/>
        ${seal(117, 39, 15)}
        <path class="jm-wire-dash" d="M134 39 H141"/>
        <circle cx="157" cy="39" r="15" class="jm-open-ring"/>
        <text x="157" y="44" text-anchor="middle" class="jm-open-mark">?</text>`;
    }
    return `<svg class="job-thread-svg" viewBox="0 0 260 78" role="img" aria-label="${esc(t('Verdict diagram: ', '判定图解：') + c.gist)}" focusable="false">
      ${middle}
      ${leaf(14, 'A')}
      ${leaf(210, 'B')}
    </svg>`;
  };

  const panel = (c) => `<div data-job-panel="${c.id}" data-verdict="${c.verdict}">
      <figure class="job-figure">${diagram(c)}</figure>
      <p class="job-result"><strong data-job-decision>${c.decision}</strong> <span>${c.reason}</span></p>
      <div class="job-compare">
        ${listing('A', savedLabel, hangzhou, c.marks.aCity, id17, c.marks.aId, savedSource, c.marks.aSource)}
        ${listing('B', newLabel, c.newCity, c.marks.bCity, c.newId, c.marks.bId, c.source, c.marks.bSource)}
      </div>
    </div>`;

  return `<article class="job-example" data-job-example>
    <div class="job-lead">
      <h3>${t('Two listings. One job or two?', '两条招聘公告，是一个岗位还是两个？')}</h3>
      <p class="job-intro">${t('Duplicate listings crowd out other internships; merge too eagerly and a real opening disappears. Compare these fictional bookshop listings.', '重复公告会挤掉其他实习机会，误合并又可能漏掉真正的岗位。用这组虚构的书店招聘公告试着判断。')}</p>
    </div>
    <fieldset class="job-cases">
      <legend class="sr-only">${t('Choose a second listing', '选择第二条公告的情形')}</legend>
      ${cases.map(({ id, label }, i) => `<label>
        <input type="radio" name="job-case" value="${id}" data-job-case="${id}"${i === 0 ? ' checked' : ''}>
        <span>${label}</span>
      </label>`).join('')}
    </fieldset>
    <div class="job-outcomes" aria-live="polite" aria-atomic="true">
      ${cases.map(panel).join('')}
    </div>
    <p class="job-note">${t('This checks whether two listings refer to the same opening. Measuring recommendation quality takes a separate test of which jobs the search retrieves and how it ranks them.', '这里判断两条公告是否指向同一岗位。要评估推荐效果，还得单独检查系统能否找到符合意向的岗位，以及排序是否合理。')}</p>
  </article>`;
}
