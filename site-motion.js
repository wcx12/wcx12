// The document URL owns the current location. Pages never animate or override Back.
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let preference = 'on';
try { preference = localStorage.getItem('wcx12-motion') || 'on'; } catch {}
const enabled = () => preference !== 'off' && !reduced.matches && !document.hidden;
window.SiteMotion = { enabled };

function syncMotion() {
  const state = preference !== 'off' && !reduced.matches ? 'on' : 'off';
  root.dataset.motion = state;
  root.dataset.blogMotion = state;
  document.querySelectorAll('[data-motion-setting]').forEach(input => {
    input.checked = state === 'on';
    input.disabled = reduced.matches;
  });
  window.dispatchEvent(new CustomEvent('site:motion-change', { detail: { enabled: enabled() } }));
}

syncMotion();
reduced.addEventListener('change', syncMotion);
document.addEventListener('visibilitychange', syncMotion);
window.addEventListener('storage', event => {
  if (event.key !== 'wcx12-motion') return;
  preference = event.newValue === 'off' ? 'off' : 'on';
  syncMotion();
});

const footer = document.querySelector('.blog-footer') || document.querySelector('body > footer');
if (footer && !document.querySelector('#notesEditor')) {
  const label = document.createElement('label');
  label.className = 'site-motion-setting';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.role = 'switch';
  input.dataset.motionSetting = '';
  const text = document.createElement('span');
  const translate = () => { text.textContent = root.lang.startsWith('zh') ? '动态效果' : 'Motion effects'; };
  translate();
  new MutationObserver(translate).observe(root, { attributes: true, attributeFilter: ['lang'] });
  label.append(input, text);
  footer.append(label);
  input.addEventListener('change', () => {
    preference = input.checked ? 'on' : 'off';
    try { localStorage.setItem('wcx12-motion', preference); } catch {}
    syncMotion();
  });
  syncMotion();
}

// Old lab bookmarks predate the standalone topic pages. Only resolve known paths.
const isHome = document.body.classList.contains('editorial-home');
const figures = new Set(['generative-recommendation', 'vpr', 'point-cloud-registration', 'medical-image-analysis']);
const topics = new Set([...figures, 'agent', 'generative-retrieval', 'ai4edu']);
const language = document.querySelector('#blogLangLink');
const alternate = language?.href;
// Only forward public figure choices that exist on this page. In particular,
// a language switch must not copy arbitrary incoming query parameters.
const choices = new Map();
function choiceLinks() {
  const dataset = choices.get('dataset');
  for (const row of document.querySelectorAll('[data-matched]')) {
    if (row.dataset.matched === dataset) row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  }
  for (const link of document.querySelectorAll('a[data-dataset-link]')) {
    const url = new URL(link.href);
    if (dataset || url.hash === '#matched') url.searchParams.set('dataset', dataset || 'SVOX Night');
    else url.searchParams.delete('dataset');
    link.href = url.href;
  }
}
function resolveLocation() {
  if (isHome) {
    const [section, id, panel] = location.hash.slice(1).replace(/^\//, '').split('/');
    if (section === 'research' && topics.has(id)) {
      const anchor = panel === 'demo' && figures.has(id) ? '#figure' : '';
      location.replace('./research/' + id + '/' + anchor);
      return;
    }
    const destinations = new Map([['teaching','teaching/'], ['projects','projects/'], ['research','research/'], ['publications','publications/'], ['profile','resume/'], ['writing',root.lang.startsWith('zh') ? '../blog/' : 'blog/']]);
    if (destinations.has(section)) {
      location.replace(destinations.get(section));
      return;
    }
  }
  if (!alternate) return;
  const url = new URL(alternate);
  // An early home selection may already be in the parsed link. The current
  // history entry below owns this parameter, including a return to no choice.
  if (isHome) url.searchParams.delete('dataset');
  if (location.hash) {
    try {
      const target = document.getElementById?.(decodeURIComponent(location.hash.slice(1)));
      if (target?.dataset.alternateFragment) url.hash = target.dataset.alternateFragment;
    } catch { /* An invalid percent escape should still leave a usable link. */ }
  }
  if (/^#(?:(?:project-|evidence-|publication-|selected-)[\w-]+|figure|practice|my-work|mi-title|lessons|evaluation|matched|budget|capacity)$/.test(location.hash)) url.hash = location.hash;
  for (const [key, value] of choices) url.searchParams.set(key, value);
  language.href = url.href;
}

// Use the current history entry. Changing a dataset should never add Back steps.
// Controls are enhanced before this module runs, and retain their no-JS fallbacks.
function bindState(key, parse, apply, listen) {
  let restoring = false;
  function restore() {
    const value = new URL(location.href).searchParams.get(key);
    const match = parse(value);
    if (match != null) choices.set(key, value);
    else choices.delete(key);
    restoring = true;
    try { apply(match); } finally { restoring = false; }
    choiceLinks();
    resolveLocation();
  }
  listen(value => {
    if (restoring) return;
    choices.set(key, value);
    const url = new URL(location.href);
    url.searchParams.set(key, value);
    try { history.replaceState(history.state, '', url); } catch { /* The figure still works in a restricted frame. */ }
    choiceLinks();
    resolveLocation();
  });
  window.addEventListener('popstate', restore);
  window.addEventListener('pageshow', restore);
  restore();
}

function bindChoice(key, selector, valueOf, initial, apply) {
  const nodes = [...document.querySelectorAll(selector)];
  if (!nodes.length) return;
  bindState(key, value => nodes.find(node => valueOf(node) === value), match => apply(match || initial(nodes)), change => {
    if (nodes[0].tagName === 'OPTION') {
      const select = nodes[0].parentElement;
      select.addEventListener('change', () => change(valueOf(select.selectedOptions[0])));
    } else {
      for (const node of nodes) {
        node.addEventListener(node.type === 'radio' ? 'change' : 'click', () => change(valueOf(node)));
      }
    }
  });
}

const first = nodes => nodes[0];
const press = button => {
  if (button.getAttribute('aria-pressed') !== 'true') button.click();
};
bindChoice('dataset', '[data-recall] [data-set]', node => node.dataset.benchmark, first, press);
bindChoice('dataset', '[data-vpr-select] option', node => node.value, first, option => {
  option.selected = true;
  option.parentElement.dispatchEvent(new Event('change'));
});
bindChoice('objective', '[data-training]', node => node.dataset.training, nodes => nodes.find(node => node.dataset.training === 'joint'), press);
for (const [key, selector] of [['category', '[data-semantic-category]'], ['listing', '[data-job-case]']]) {
  bindChoice(key, selector, node => node.value, first, node => { node.checked = true; });
}
bindChoice('step', '[data-story-step]', node => node.dataset.storyStep, first, press);
const context = document.querySelector('[data-story-context]');
if (context) {
  bindState('context', value => ['full', 'short'].includes(value) ? value : null, value => {
    context.checked = value === 'full';
    context.dispatchEvent(new Event('change'));
  }, change => context.addEventListener('change', () => change(context.checked ? 'full' : 'short')));
}
// Update the URL once per completed drag. Input events keep drawing at full speed.
for (const [key, selector] of [['alignment', '#alignment-range'], ['angle', '[data-research-figure="point-cloud-registration"] input[type="range"]']]) {
  const range = document.querySelector(selector);
  if (!range) continue;
  bindState(key, value => {
    if (!/^-?\d{1,3}$/.test(value)) return null;
    return Number(value) >= Number(range.min) && Number(value) <= Number(range.max) ? value : null;
  }, value => {
    range.value = value ?? range.defaultValue;
    range.dispatchEvent(new Event('input'));
  }, change => range.addEventListener('change', () => change(range.value)));
}
window.addEventListener('hashchange', resolveLocation);
resolveLocation();
