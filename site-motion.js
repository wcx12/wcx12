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
  if (/^#(?:project-|evidence-|figure|publication-|selected-|practice|lessons)/.test(location.hash)) url.hash = location.hash;
  language.href = url.href;
}
window.addEventListener('hashchange', resolveLocation);
resolveLocation();
