// Item-level test NDCG@10 from the July 18 TIGER experiment note,
// "Order Replication Across Five Datasets". The two columns share a quantizer.
const scores = [
  ['sports', 'Sports', '运动', 0.3070, 0.2824],
  ['toys', 'Toys', '玩具', 0.3185, 0.2674],
  ['office', 'Office', '办公', 0.2976, 0.2807],
  ['video', 'Games', '游戏', 0.4292, 0.3927],
  ['musical', 'Music', '乐器', 0.3087, 0.2984]
];

const experimentTables = [
  { en: 'full-data-six-same-total-capacity-results-on-sports', zh: '查看完整数据-sports-六组同总容量结果' },
  { en: 'full-data-order-replication-across-five-datasets', zh: '查看完整数据-五个数据集的顺序复现' }
];

export function renderSemanticComparison(language, source, sourceLanguage = language) {
  const zh = language === 'zh' || language === 'zh-CN';
  const t = (en, cn) => zh ? cn : en;
  const [capacityTable, orderTable] = experimentTables.map(ids => ids[sourceLanguage.startsWith('zh') ? 'zh' : 'en']);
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
  return `<section class="paper-result sid-capacity" data-portfolio-section id="capacity" aria-labelledby="capacity-title">
    <h2 id="capacity-title">${t('Changing the size of each codebook', '先调整三层码本的容量分配')}</h2>
    <p>${t('TIGER represents an item with a sequence of codes. In the Sports &amp; Outdoors experiment, I doubled the first codebook and halved the last. The three sizes still multiply to 16,777,216 possible codes.', 'TIGER 用一串编码表示一件商品。在运动与户外类目中，我把第一层码本容量加倍，第三层减半。三层容量相乘，两组都有 16,777,216 种可能的编码。')}</p>
    <table>
      <caption>Amazon Sports &amp; Outdoors · <a href="${source}#${capacityTable}">${t('All six configurations', '查看六组原始数据')}</a></caption>
      <thead><tr><th scope="col">${t('Codebook sizes', '三层容量')}</th><th scope="col">512 × 256 × 128</th><th scope="col">1024 × 256 × 64</th></tr></thead>
      <tbody>
        <tr><th scope="row">${t('Distinct codes / items', '不同编码数 / 商品数')}</th><td>78.98%</td><td>83.80%</td></tr>
        <tr><th scope="row">${t('Items with an unshared code', '独占编码的商品占比')}</th><td>67.75%</td><td>74.47%</td></tr>
        <tr><th scope="row">${t('Test NDCG@10', '测试集 NDCG@10')}</th><td><strong>0.3070</strong></td><td>0.2905</td></tr>
      </tbody>
    </table>
    <p>${t('More items had a code to themselves, yet ranking got worse. The model had to rank one target item among 99 alternatives. Distinct codes alone could not tell us how well it would do.', '更多商品独占一个编码，排序得分却下降了。模型要把目标商品从另外 99 件候选商品中排到前面。只看编码是否重复，无法判断它能否做好这件事。')}</p>
    <p class="result-note">${t('Changing a codebook also changes the codes themselves. To isolate the effect of prediction order, I took the first configuration above and kept every item’s code fixed.', '改变容量分配时，商品的编码也会改变。为了单独检验预测顺序的影响，我沿用第一组配置，固定每件商品的编码，只交换预测顺序。')}</p>
  </section>
  <figure id="figure" class="sid-figure" data-semantic-comparison lang="${zh ? 'zh-CN' : 'en'}">
    <figcaption>${t('Same item IDs. Does prediction order matter?', '商品编码不变，预测顺序会影响推荐吗？')}</figcaption>
    <p>${t('The first part (L0) gives the broadest grouping and the last (L2) adds the finest detail. For Sports, predicting L0 first gives the 0.3070 result above. What happens if the model starts with L2?', '第一段 L0 给出粗分组，最后一段 L2 补充细节。运动类目中，先预测 L0 就是上表的 0.3070。如果先预测 L2 呢？')}</p>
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
    <p class="sid-source"><a href="${source}#${orderTable}">${t('Results for all five categories', '查看五个类目的原始数据')}</a> · <a href="${source}">${t('TIGER experiment notes', 'TIGER 实验笔记')}</a></p>
    <p class="sid-source">${t('The advantage was largest for toys and smallest for musical instruments. These runs used one random seed and a T5 decoder. Other seeds or models may give different results.', '五个类目中，玩具的差距最大，乐器最小。实验只用了一个随机种子和 T5 解码器，换用其他种子或模型仍需验证。')}</p>
  </figure>`;
}
