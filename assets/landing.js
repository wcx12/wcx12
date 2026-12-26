// All measurements and captions are readable in the document if this enhancement fails.
for (const figure of document.querySelectorAll('[data-recall]')) {
  const settings = figure.querySelector('.recall-settings');
  const results = figure.querySelector('[data-recall-results]');
  const all = figure.querySelector('[data-recall-all]');
  const series = figure.querySelectorAll('[data-series]');
  const buttons = settings.querySelectorAll('[data-set]');
  function select(index) {
    for (const row of series) row.hidden = row.dataset.series !== index;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.set === index));
  }
  select('0');
  results.append(...all.querySelectorAll('[data-series]'));
  all.remove();
  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.set));
  settings.hidden = false;
  figure.dataset.ready = 'true';
}
