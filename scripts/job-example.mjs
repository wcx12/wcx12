// Fictional listings. Keep the claims about the links explicit in the records
// so a reader can check each decision against the information on screen.
export function renderJobExample(language = 'en') {
  const t = (en, zh) => language === 'zh' ? zh : en;
  const cases = [
    {
      id: 'url',
      label: t('New URL', '换了网址'),
      fields: t('Hangzhou · ID Q-17', '杭州　编号 Q-17'),
      source: t('Original page redirects to /new', '原网页跳转到 /new'),
      decision: t('Merge the two', '合并为一条'),
      reason: t('The employer, posting ID and city match. The redirect confirms that only the address changed. Keep the new link.', '发布方、岗位编号和城市相同，原网页也指向新地址。保留一条记录，更新链接即可。')
    },
    {
      id: 'city',
      label: t('New city', '同文异地'),
      fields: t('Suzhou · ID Q-26', '苏州　编号 Q-26'),
      source: t('Suzhou branch · /suzhou', '苏州分店招聘页 /suzhou'),
      decision: t('Keep both', '分别保留'),
      reason: t('The branches reused the same wording, but the cities and posting IDs differ. Merging the listings would hide an opening in Suzhou.', '两家分店沿用了同一段文案，但城市和岗位编号都不同。合并会让求职者错过苏州的机会。')
    },
    {
      id: 'missing',
      label: t('No ID', '编号缺失'),
      fields: t('Hangzhou · No ID given', '杭州　未给编号'),
      source: t('Repost without a source link', '转载页，缺少原始链接'),
      decision: t('Check the source', '暂不判断'),
      reason: t('The city and title match, but the shop may be hiring again. Check the original posting and its date before merging.', '城市和职位名称相同，也可能是新一轮招聘。先核实原始公告和发布日期，再决定是否合并。')
    }
  ];
  const listing = (label, fields, source) => `<div class="job-listing">
    <span>${label}</span>
    <strong>${t('Bay Books · Data intern', '栖湾书店 · 数据实习生')}</strong>
    <div>${fields}</div>
    <small>${source}</small>
  </div>`;
  const original = listing(t('Saved listing', '已记录的公告'), t('Hangzhou · ID Q-17', '杭州　编号 Q-17'), t('Original page · /early', '原招聘页 /early'));
  return `<article class="job-example" data-job-example>
    <h3>${t('Two listings. One job or two?', '两条招聘公告，是一个岗位还是两个？')}</h3>
    <p class="job-intro">${t('Duplicate listings crowd out other internships. Merge too eagerly and a real opportunity disappears. Compare these fictional listings from a bookshop.', '重复公告会挤掉其他实习机会，误合并又可能漏掉真正的岗位。用下面这组虚构的书店招聘公告，看看哪些线索足以支持判断。')}</p>
    <fieldset class="job-cases">
      <legend class="sr-only">${t('Choose a second listing', '选择第二条公告的情形')}</legend>
      ${cases.map(({ id, label }, i) => `<label>
        <input type="radio" name="job-case" value="${id}" data-job-case="${id}"${i === 0 ? ' checked' : ''}>
        <span>${label}</span>
      </label>`).join('')}
    </fieldset>
    <div class="job-outcomes" aria-live="polite" aria-atomic="true">
      ${cases.map(({ id, fields, source, decision, reason }) => `<div data-job-panel="${id}">
        <div class="job-pair">${original}${listing(t('New listing', '新看到的公告'), fields, source)}</div>
        <p class="job-result"><strong data-job-decision>${decision}</strong> ${reason}</p>
      </div>`).join('')}
    </div>
    <p class="job-note">${t('This checks whether two listings refer to the same opening. Measuring recommendation quality takes a separate test of which jobs the search retrieves and how it ranks them.', '这里判断两条公告是否指向同一岗位。要评估推荐效果，还得单独检查系统能否找到符合意向的岗位，以及排序是否合理。')}</p>
  </article>`;
}
