// Smart Search Bar with Engine Switcher, Direct URL Detection & Smooth Focus Blur

const ENGINES = [
  { id: 'google', name: 'Google', badge: 'G', placeholder: 'Cari di Google atau ketik URL...', url: 'https://www.google.com/search?q=' },
  { id: 'youtube', name: 'YouTube', badge: 'YT', placeholder: 'Cari video di YouTube...', url: 'https://www.youtube.com/results?search_query=' },
  { id: 'duckduckgo', name: 'DuckDuckGo', badge: 'D', placeholder: 'Cari privat di DuckDuckGo...', url: 'https://duckduckgo.com/?q=' },
  { id: 'bing', name: 'Bing', badge: 'B', placeholder: 'Cari di Bing...', url: 'https://www.bing.com/search?q=' },
  { id: 'perplexity', name: 'Perplexity', badge: 'AI', placeholder: 'Tanya riset langsung di Perplexity...', url: 'https://www.perplexity.ai/search?q=' }
];

function normalizeDirectUrl(raw) {
  const text = raw.trim();
  if (/\s/.test(text)) return null;
  if (/^https?:\/\//i.test(text)) return text;
  if (/^localhost(:\d+)?(\/.*)?$/i.test(text)) return `http://${text}`;
  if (/^[a-z0-9-]+(\.[a-z]{2,})+(\/.*)?$/i.test(text)) return `https://${text}`;
  return null;
}

export function createSearchController(getSettings, updateSettings) {
  const form = document.getElementById('searchForm');
  const input = document.getElementById('searchInput');
  const engineBtn = document.getElementById('engineBtn');
  const engineBadge = document.getElementById('engineBadge');
  const engineMenu = document.getElementById('engineMenu');

  let activeEngine = ENGINES[0];

  function selectEngine(engineId, persist = false) {
    activeEngine = ENGINES.find((e) => e.id === engineId) || ENGINES[0];
    engineBadge.textContent = activeEngine.badge;
    input.placeholder = activeEngine.placeholder;
    renderMenu();
    if (persist) {
      updateSettings({ searchEngine: activeEngine.id });
    }
  }

  function renderMenu() {
    engineMenu.innerHTML = '';
    for (const eng of ENGINES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'option';
      btn.className = `engine-option${eng.id === activeEngine.id ? ' is-selected' : ''}`;
      btn.innerHTML = `<span class="engine-opt-badge">${eng.badge}</span><span>${eng.name}</span>`;
      btn.addEventListener('click', () => {
        selectEngine(eng.id, true);
        closeMenu();
        input.focus();
      });
      engineMenu.appendChild(btn);
    }
  }

  function closeMenu() {
    engineMenu.hidden = true;
    engineBtn.setAttribute('aria-expanded', 'false');
  }

  engineBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    const nextHidden = !engineMenu.hidden;
    if (!nextHidden) {
      const rect = form.getBoundingClientRect();
      engineMenu.classList.toggle('open-down', rect.top < window.innerHeight * 0.45);
    }
    engineMenu.hidden = nextHidden;
    engineBtn.setAttribute('aria-expanded', String(!nextHidden));
  });

  document.addEventListener('click', (event) => {
    if (!engineMenu.hidden && !event.target.closest('.engine-picker')) {
      closeMenu();
    }
  });

  // Zero-GPU-Cost Opacity Scrim on Search Focus (replaces expensive 4K video blur!)
  input.addEventListener('focus', () => {
    if (getSettings().searchFocusBlur) {
      document.body.classList.add('search-focus-dim');
    }
  });

  input.addEventListener('blur', () => {
    document.body.classList.remove('search-focus-dim');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = input.value.trim();
    if (!query) return;

    const directUrl = normalizeDirectUrl(query);
    const targetUrl = directUrl || `${activeEngine.url}${encodeURIComponent(query)}`;

    if (getSettings().searchNewTab) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      input.value = '';
    } else {
      window.location.href = targetUrl;
    }
  });

  function applySettings(settings) {
    selectEngine(settings.searchEngine || 'google', false);
    if (!settings.searchFocusBlur) {
      document.body.classList.remove('search-focus-dim');
    }
  }

  function focusSearch() {
    input.focus();
    input.select();
  }

  return {
    applySettings,
    focusSearch
  };
}
