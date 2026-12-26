// Item-level test NDCG@10 from the July 18 TIGER experiment note,
// "Order Replication Across Five Datasets". The two columns share a quantizer.
const scores = [
  ['sports', 'Sports', '运动', 0.3070, 0.2824],
  ['toys', 'Toys', '玩具', 0.3185, 0.2674],
  ['office', 'Office', '办公', 0.2976, 0.2807],
  ['video', 'Games', '游戏', 0.4292, 0.3927],
  ['musical', 'Music', '乐器', 0.3087, 0.2984]
];

export function renderSemanticComparison(language, source) {
  const zh = language === 'zh' || language === 'zh-CN';
  const t = (en, cn) => zh ? cn : en;
  const row = (forward, score) => {
    const levels = forward ? [0, 1, 2] : [2, 1, 0];
    const label = forward ? t('Coarse to fine', '从粗到细') : t('Fine to coarse', '从细到粗');
    return `<div class="sid-row">
      <div class="sid-order">${label}<span>${levels.map(i => `<b>L${i}</b>`).join(' → ')}</span></div>
      <svg class="sid-track" viewBox="0 0 0.5 1" preserveAspectRatio="none" aria-hidden="true">
        <rect width="${score}" height="1" fill="currentColor"/>
      </svg>
      <strong>${score.toFixed(4)}</strong>
    </div>`;
  };
  return `<figure id="figure" class="sid-figure" data-semantic-comparison lang="${zh ? 'zh-CN' : 'en'}">
    <figcaption>${t('Same item IDs. Does prediction order matter?', '商品编码不变，预测顺序会影响推荐吗？')}</figcaption>
    <p>${t('Each item has a three-part code. We kept the codes fixed and trained the model to predict them in two orders. L0 gives the broadest grouping and L2 adds the finest detail.', '每件商品都有一个三段式编码。L0 表示最粗的分组，L2 补充最细的差别。我们固定每件商品的编码，只改变训练时模型预测这三段的顺序。')}</p>
    <fieldset class="sid-choices">
      <legend class="sr-only">${t('Amazon category', 'Amazon 商品类目')}</legend>
      ${scores.map(([id, en, cn], i) => `<label>
        <input type="radio" name="sid-category" value="${id}" data-semantic-category="${id}"${i ? '' : ' checked'}>
        <span>${t(en, cn)}</span>
      </label>`).join('')}
    </fieldset>
    <p class="sid-metric">${t('Test NDCG@10 · A higher score places the target item nearer the top of the first ten results.', '测试集 NDCG@10 · 目标商品在前十名里排得越靠前，得分越高。')}</p>
    <div class="sid-results" aria-live="polite" aria-atomic="true">
      ${scores.map(([id, en, cn, forward, reverse]) => `<div data-semantic-panel="${id}">
        ${row(true, forward)}
        ${row(false, reverse)}
        <div class="sid-axis" aria-hidden="true"><span>0</span><span>0.25</span><span>0.50</span></div>
        <p class="sid-result">${t(en, cn)}${t(' · Coarse to fine scored ', '类目中，从粗到细的得分高出 ')}<strong data-semantic-gap>${(forward - reverse).toFixed(4)}</strong>${t(' higher.', '。')}</p>
      </div>`).join('')}
    </div>
    <p class="sid-source"><a href="${source}">${t('TIGER experiment notes', 'TIGER 实验笔记')}</a> · ${t('The advantage was largest for toys and smallest for musical instruments. These runs used one random seed and a T5 decoder. Other seeds or models may give different results.', '五个类目中，玩具的差距最大，乐器最小。实验只用了一个随机种子和 T5 解码器，换用其他种子或模型仍需验证。')}</p>
  </figure>`;
}
