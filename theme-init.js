(function () {
  var off = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var theme = 'neon';
  try { localStorage.removeItem('wcx12-github-token'); } catch {}
  try { sessionStorage.removeItem('wcx12-github-token'); } catch {}
  try {
    off = off || localStorage.getItem('wcx12-motion') === 'off';
    var stored = localStorage.getItem('wcx12-theme');
    if (/^(neon|warm|mono)$/.test(stored || '')) theme = stored;
  } catch {}
  root.dataset.motion = root.dataset.blogMotion = off ? 'off' : 'on';
  root.dataset.theme = theme;
  // A native open menu keeps desktop links accessible without JS. Hide it on
  // small screens until the navigation module has applied its initial state.
  root.dataset.navLoading = '';
  document.addEventListener('DOMContentLoaded', function () {
    delete root.dataset.navLoading;
  }, { once: true });
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', {neon:'#fffefa', warm:'#faf3e5', mono:'#ffffff'}[theme]);
}());
