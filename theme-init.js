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
  // Only a deep link with a non-default dataset needs work before landing.js:
  // pick the scene and its row as soon as the figure is parsed, so the first
  // frame never shows night or a second weather, and no transition can run.
  var wanted = '';
  try {
    var asked = new URLSearchParams(location.search).get('dataset');
    if (asked && asked !== 'SVOX Night') wanted = asked;
  } catch {}
  // The comparison can be usable before the navigation modules arrive.
  // Keep only a dataset provided by its own buttons on outgoing links.
  function forwardDataset(value) {
    document.querySelectorAll('#blogLangLink, a[data-dataset-link]').forEach(function (link) {
      var destination = new URL(link.href);
      destination.searchParams.set('dataset', value);
      link.href = destination.href;
    });
  }
  document.addEventListener('readystatechange', function () {
    if (document.readyState !== 'interactive') return;
    var figure = document.querySelector('[data-recall]');
    if (!figure) return;
    // The second paper link is parsed after the figure.
    var current = figure.querySelector('[data-set][aria-pressed="true"]');
    if (current && current.dataset.benchmark === asked) forwardDataset(asked);
    function remember(event) {
      if (!event.isTrusted || window.SiteMotion) return;
      var choice = event.target.closest('[data-set][data-benchmark]');
      if (!choice) return;
      var value = choice.dataset.benchmark;
      var url = new URL(location.href);
      url.searchParams.set('dataset', value);
      try { history.replaceState(history.state, '', url); } catch {}
      forwardDataset(value);
    }
    figure.addEventListener('click', remember);
    document.addEventListener('DOMContentLoaded', function () {
      if (window.SiteMotion) figure.removeEventListener('click', remember);
    }, { once: true });
  });
  if (wanted) {
    var syncRecall = function () {
      if (document.body && !document.body.classList.contains('editorial-home')) return true;
      var figure = document.querySelector('[data-recall]');
      if (!figure) return false;
      var scene = '';
      var pairs = (figure.getAttribute('data-scenes') || '').split(';');
      for (var i = 0; i < pairs.length; i++) {
        var pair = pairs[i].split('=');
        if (pair.length === 2 && pair[0] === wanted) scene = pair[1];
      }
      if (!scene) return true;
      if (figure.getAttribute('data-scene') !== scene) figure.setAttribute('data-scene', scene);
      // Wait until the parser has finished both the primary result and the
      // alternatives. Moving a partially parsed result can strand its children.
      if (!figure.querySelector('figcaption')) return false;
      var buttons = figure.querySelectorAll('[data-set]');
      var results = figure.querySelector('[data-recall-results]');
      var all = figure.querySelector('[data-recall-all]');
      if (!results || !all) return true;
      var chosen = null;
      for (var j = 0; j < buttons.length; j++) {
        var active = buttons[j].getAttribute('data-benchmark') === wanted;
        buttons[j].setAttribute('aria-pressed', String(active));
        if (active) chosen = buttons[j];
      }
      if (!chosen) return true;
      forwardDataset(wanted);
      // Native details owns the collapsed state until landing.js takes over.
      // If the module never arrives, all four comparisons remain accessible.
      var selected = all.querySelector('[data-series="' + chosen.getAttribute('data-set') + '"]');
      var initial = results.querySelector('[data-series]');
      if (selected && initial) {
        all.insertBefore(initial, all.querySelector('[data-series]'));
        results.appendChild(selected);
      }
      return true;
    };
    if (!syncRecall()) {
      var recallObserver = new MutationObserver(function () {
        if (syncRecall()) recallObserver.disconnect();
      });
      recallObserver.observe(root, { childList: true, subtree: true });
      document.addEventListener('DOMContentLoaded', function () {
        recallObserver.disconnect();
      }, { once: true });
    }
  }
}());
