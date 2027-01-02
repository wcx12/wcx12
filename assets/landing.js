// On narrow screens the bio continues after the figure, so move that part behind
// the figure in the DOM to keep keyboard order with the visual order. Wide screens
// and print put it back inside .intro-copy. moveBefore keeps focus where supported.
for (const intro of document.querySelectorAll('.intro')) {
  const figure = intro.querySelector('[data-recall]');
  const rest = intro.querySelector('.intro-copy-rest');
  if (!figure || !rest) continue;
  const copy = rest.parentElement;
  const homeNext = rest.nextSibling;
  const narrow = window.matchMedia('screen and (max-width: 980px)');
  function place(isNarrow) {
    const target = isNarrow ? figure.parentElement : copy;
    const before = isNarrow ? figure.nextSibling : homeNext;
    if (rest.parentElement === target && rest.nextSibling === before) return;
    const active = document.activeElement;
    const keep = active && active !== document.body && rest.contains(active) ? active : null;
    if (typeof target.moveBefore === 'function') target.moveBefore(rest, before);
    else target.insertBefore(rest, before);
    if (keep && document.activeElement !== keep) keep.focus({ preventScroll: true });
  }
  place(narrow.matches);
  const onChange = () => place(narrow.matches);
  if (narrow.addEventListener) narrow.addEventListener('change', onChange);
  else if (narrow.addListener) narrow.addListener(onChange);
  window.addEventListener('beforeprint', () => place(false));
  window.addEventListener('afterprint', onChange);
}

// All measurements and captions are readable in the document if this enhancement fails.
// The plate shares one street across views; MSLS-val is a multi-city set, so it
// opens the triptych instead of another weather. Dataset → scene names come from
// the buttons rendered by scripts/landing.mjs.
for (const figure of document.querySelectorAll('[data-recall]')) {
  const settings = figure.querySelector('.recall-settings');
  const results = figure.querySelector('[data-recall-results]');
  const all = figure.querySelector('[data-recall-all]');
  // The shared URL may have promoted a different row out of <details>.
  // Preserve the published row order when all four are printed together.
  const series = [...figure.querySelectorAll('[data-series]')]
    .sort((a, b) => Number(a.dataset.series) - Number(b.dataset.series));
  const buttons = settings.querySelectorAll('[data-set]');
  let settle;
  function select(index) {
    for (const row of series) row.hidden = row.dataset.series !== index;
    for (const button of buttons) {
      const active = button.dataset.set === index;
      button.setAttribute('aria-pressed', String(active));
      if (active) figure.dataset.scene = button.dataset.scene || 'night';
    }
  }
  function endMotion() {
    clearTimeout(settle);
    delete figure.dataset.sceneMotion;
  }
  // Keep a selection theme-init.js may already have made from ?dataset=.
  const chosen = [...buttons].find(button => button.getAttribute('aria-pressed') === 'true');
  select(chosen ? chosen.dataset.set : '0');
  results.append(...series);
  all.remove();
  for (const button of buttons) {
    button.addEventListener('click', event => {
      // Initial restoration and Back/Forward use script-triggered clicks; only
      // real user clicks and keyboard presses get the short scene transition.
      if (event.isTrusted && document.documentElement.dataset.motion !== 'off') {
        figure.dataset.sceneMotion = '';
        clearTimeout(settle);
        settle = setTimeout(endMotion, 650);
      }
      select(button.dataset.set);
    });
  }
  window.addEventListener('popstate', endMotion);
  window.addEventListener('pageshow', endMotion);
  settings.hidden = false;
  figure.dataset.ready = 'true';
}
