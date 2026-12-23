// Left Single-Column Floating Bookmark App Rail (Icon-Only -> Hover/Pin Expand + Scrollable Viewport)

import { ICONS } from './icons.js';
import { getCleanDomain, getFaviconUrl } from './storage.js';

const FALLBACK_BOOKMARKS = [
  { title: 'Gmail', url: 'https://mail.google.com/' },
  { title: 'YouTube', url: 'https://www.youtube.com/' },
  { title: 'Google Drive', url: 'https://drive.google.com/' },
  { title: 'GitHub', url: 'https://github.com/' },
  { title: 'ChatGPT', url: 'https://chatgpt.com/' },
  { title: 'Gemini', url: 'https://gemini.google.com/' },
  { title: 'Notion Workspace', url: 'https://www.notion.so/' },
  { title: 'Figma Design', url: 'https://www.figma.com/' },
  { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/' },
  { title: 'Chrome Web Store', url: 'https://chromewebstore.google.com/' },
  { title: 'LinkedIn', url: 'https://www.linkedin.com/' },
  { title: 'Canva Studio', url: 'https://www.canva.com/' }
];

export function createBookmarkRail(getSettings, updateSettings) {
  const rail = document.getElementById('bookmarkRail');
  const listEl = document.getElementById('bookmarkList');
  const countEl = document.getElementById('bookmarkCount');
  const emptyEl = document.getElementById('bookmarkEmpty');
  const emptyText = document.getElementById('bookmarkEmptyText');
  const pinBtn = document.getElementById('bookmarkPinBtn');
  const filterInput = document.getElementById('bookmarkFilterInput');
  const scrollHint = document.getElementById('railScrollHint');

  let allBookmarks = [];
  let hoverOpenTimer = null;
  let hoverCloseTimer = null;

  function applySettings(settings) {
    const visible = settings.showBookmarks !== false;
    rail.hidden = !visible;
    document.body.classList.toggle('rail-hidden', !visible);

    const visibleItems = Math.max(5, Math.min(10, Number(settings.railVisibleItems) || 8));
    document.documentElement.style.setProperty('--rail-visible-items', String(visibleItems));

    const pinned = Boolean(settings.railPinned);
    rail.classList.toggle('is-pinned', pinned);
    pinBtn.setAttribute('aria-pressed', String(pinned));
    pinBtn.title = pinned ? 'Lepas sematan bilah bookmark (B)' : 'Sematkan bilah bookmark (B)';
    updateScrollHint();
  }

  function flattenTree(nodes, acc = []) {
    for (const node of nodes) {
      if (node.url && /^https?:\/\//i.test(node.url)) {
        acc.push({
          title: (node.title || '').trim() || getCleanDomain(node.url),
          url: node.url
        });
      }
      if (node.children) {
        flattenTree(node.children, acc);
      }
    }
    return acc;
  }

  function updateScrollHint() {
    const visibleItems = Number(getSettings().railVisibleItems) || 8;
    const renderedCount = listEl.children.length;
    scrollHint.hidden = renderedCount <= visibleItems;
  }

  function createFaviconTile(bookmark) {
    const box = document.createElement('div');
    box.className = 'rail-icon-box';

    const letter = (bookmark.title || getCleanDomain(bookmark.url) || '?').charAt(0).toUpperCase();
    const fallback = () => {
      box.innerHTML = '';
      const mono = document.createElement('span');
      mono.className = 'rail-monogram';
      mono.textContent = letter;
      box.appendChild(mono);
    };

    const faviconUrl = getFaviconUrl(bookmark.url, 32);
    if (!faviconUrl) {
      fallback();
      return box;
    }

    const img = document.createElement('img');
    img.className = 'rail-favicon';
    img.src = faviconUrl;
    img.alt = '';
    img.loading = 'lazy';
    img.addEventListener('error', fallback, { once: true });
    box.appendChild(img);
    return box;
  }

  function render(query = '') {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? allBookmarks.filter(
          (b) => b.title.toLowerCase().includes(q) || getCleanDomain(b.url).toLowerCase().includes(q)
        )
      : allBookmarks;

    listEl.innerHTML = '';
    countEl.textContent = `${filtered.length} aplikasi`;

    if (!filtered.length) {
      emptyEl.hidden = false;
      emptyText.textContent = q ? 'Tidak ada kecocokan' : 'Belum ada bookmark';
      updateScrollHint();
      return;
    }

    emptyEl.hidden = true;
    const frag = document.createDocumentFragment();

    for (const bookmark of filtered) {
      const a = document.createElement('a');
      a.className = 'rail-item';
      a.href = bookmark.url;
      a.title = `${bookmark.title} — ${getCleanDomain(bookmark.url)}`;

      const iconBox = createFaviconTile(bookmark);

      const meta = document.createElement('div');
      meta.className = 'rail-meta';

      const name = document.createElement('span');
      name.className = 'rail-name';
      name.textContent = bookmark.title;

      const domain = document.createElement('span');
      domain.className = 'rail-domain';
      domain.textContent = getCleanDomain(bookmark.url);

      meta.append(name, domain);

      const arrow = document.createElement('span');
      arrow.className = 'rail-arrow';
      arrow.innerHTML = ICONS.chevronRight;

      a.append(iconBox, meta, arrow);
      frag.appendChild(a);
    }

    listEl.appendChild(frag);
    updateScrollHint();
  }

  function loadBookmarks() {
    if (typeof chrome !== 'undefined' && chrome.bookmarks?.getTree) {
      chrome.bookmarks.getTree((tree) => {
        if (chrome.runtime.lastError || !tree) {
          allBookmarks = FALLBACK_BOOKMARKS;
          render(filterInput.value);
          return;
        }
        const items = flattenTree(tree);
        allBookmarks = items.length ? items : FALLBACK_BOOKMARKS;
        render(filterInput.value);
      });
    } else {
      allBookmarks = FALLBACK_BOOKMARKS;
      render(filterInput.value);
    }
  }

  function togglePin() {
    const nextPinned = !getSettings().railPinned;
    updateSettings({ railPinned: nextPinned });
    if (!nextPinned) {
      rail.classList.remove('is-expanded');
    }
  }

  // Smooth Hover Expansion with Anti-Flicker Intent Delay
  rail.addEventListener('mouseenter', () => {
    if (!getSettings().railHoverExpand) return;
    clearTimeout(hoverCloseTimer);
    hoverOpenTimer = window.setTimeout(() => {
      rail.classList.add('is-expanded');
    }, 85);
  });

  rail.addEventListener('mouseleave', () => {
    clearTimeout(hoverOpenTimer);
    if (getSettings().railPinned || document.activeElement === filterInput) return;
    hoverCloseTimer = window.setTimeout(() => {
      rail.classList.remove('is-expanded');
    }, 220);
  });

  filterInput.addEventListener('input', () => render(filterInput.value));
  filterInput.addEventListener('blur', () => {
    if (!rail.matches(':hover') && !getSettings().railPinned) {
      rail.classList.remove('is-expanded');
    }
  });

  pinBtn.addEventListener('click', togglePin);

  // Auto-refresh when Chrome bookmarks change
  if (typeof chrome !== 'undefined' && chrome.bookmarks) {
    const sync = () => loadBookmarks();
    chrome.bookmarks.onCreated?.addListener(sync);
    chrome.bookmarks.onRemoved?.addListener(sync);
    chrome.bookmarks.onChanged?.addListener(sync);
    chrome.bookmarks.onMoved?.addListener(sync);
  }

  loadBookmarks();

  return {
    applySettings,
    togglePin,
    reload: loadBookmarks
  };
}
