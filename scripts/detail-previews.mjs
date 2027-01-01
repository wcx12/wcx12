// Only these pages have a result or diagram suitable for a standalone still.
export const detailPages = {
  vpr: 'research',
  'medical-image-analysis': 'research',
  'point-cloud-registration': 'research',
  'generative-recommendation': 'research',
  'tf-vpr': 'publications',
  'synergistic-learning-active-learning': 'publications'
};

export function detailImage(section, slug, isZh) {
  const name = detailPages[slug] === section ? slug : section;
  return `assets/og-${name}${isZh ? '-zh' : ''}.png`;
}
