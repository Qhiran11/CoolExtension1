// Customizable Quick Launch Dock & Signature AI Hub

import { ICONS, getBrandIconForUrl } from './icons.js';
import {
  DEFAULT_SHORTCUTS,
  STORAGE_KEYS,
  getFaviconUrl,
  showToast,
  storageGet,
  storageSet
} from './storage.js';

export function createShortcutsController(getSettings) {
  const dockSection = document.getElementById('dockSection');
  const quickDock = document.getElementById('quickDock');
  const dockDivider = document.getElementById('dockDivider');
  const aiHub = document.getElementById('aiHub');

  // Modal controls
  const backdrop = document.getElementById('shortcutModalBackdrop');
  const modalTitle = document.getElementById('shortcutModalTitle');
  const form = document.getElementById('shortcutForm');
  const editIdInput = document.getElementById('shortcutEditId');
  const nameInput = document.getElementById('shortcutNameInput');
  const urlInput = document.getElementById('shortcutUrlInput');
  const groupInput = document.getElementById('shortcutGroupInput');
  const deleteBtn = document.getElementById('btnDeleteShortcut');
  const closeBtn = document.getElementById('btnCloseShortcutModal');

  let shortcuts = [];

  async function init() {
    const saved = await storageGet(STORAGE_KEYS.SHORTCUTS, null);
    shortcuts = Array.isArray(saved) && saved.length ? saved : structuredClone(DEFAULT_SHORTCUTS);
    render();
  }

  async function persist() {
    await storageSet(STORAGE_KEYS.SHORTCUTS, shortcuts);
    render();
  }

  function buildTileIcon(sc) {
    const tile = document.createElement('div');
    tile.className = 'dock-tile';

    const brandSvg = getBrandIconForUrl(sc.url);
    if (brandSvg) {
      tile.innerHTML = brandSvg;
      return tile;
    }

    const renderMonogram = () => {
      tile.innerHTML = '';
      const span = document.createElement('span');
      span.className = 'rail-monogram';
      span.textContent = (sc.name || '?').charAt(0).toUpperCase();
      tile.appendChild(span);
    };

    const fav = getFaviconUrl(sc.url, 32);
    if (fav) {
      const img = document.createElement('img');
      img.src = fav;
      img.alt = '';
      img.addEventListener('error', renderMonogram, { once: true });
      tile.appendChild(img);
    } else {
      renderMonogram();
    }
    return tile;
  }

  function createItemElement(sc) {
    const wrap = document.createElement('div');
    wrap.className = `dock-item${sc.group === 'ai' ? ' is-ai' : ''}`;

    const link = document.createElement('a');
    link.href = sc.url;
    link.title = sc.name;
    link.style.display = 'flex';
    link.style.flexDirection = 'column';
    link.style.alignItems = 'center';
    link.style.gap = '6px';

    const tile = buildTileIcon(sc);
    const label = document.createElement('span');
    label.className = 'dock-label';
    label.textContent = sc.name;

    link.append(tile, label);

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'dock-edit-btn';
    editBtn.title = `Edit ${sc.name}`;
    editBtn.setAttribute('aria-label', `Edit pintasan ${sc.name}`);
    editBtn.innerHTML = ICONS.edit;
    editBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openModal(sc);
    });

    wrap.append(link, editBtn);
    return wrap;
  }

  function render() {
    quickDock.innerHTML = '';
    aiHub.innerHTML = '';

    const apps = shortcuts.filter((s) => s.group !== 'ai');
    const ais = shortcuts.filter((s) => s.group === 'ai');

    for (const sc of apps) {
      quickDock.appendChild(createItemElement(sc));
    }

    // Add '+' button cleanly at end of main dock
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'dock-item dock-add-btn';
    addBtn.title = 'Tambah pintasan baru';
    addBtn.innerHTML = `<div class="dock-tile">${ICONS.plus}</div><span class="dock-label">Tambah</span>`;
    addBtn.addEventListener('click', () => openModal(null));
    quickDock.appendChild(addBtn);

    for (const sc of ais) {
      aiHub.appendChild(createItemElement(sc));
    }

    dockDivider.hidden = ais.length === 0;
    aiHub.hidden = ais.length === 0;
  }

  function openModal(shortcut) {
    if (shortcut) {
      modalTitle.textContent = 'Edit Pintasan';
      editIdInput.value = shortcut.id;
      nameInput.value = shortcut.name;
      urlInput.value = shortcut.url;
      groupInput.value = shortcut.group || 'app';
      deleteBtn.hidden = false;
    } else {
      modalTitle.textContent = 'Tambah Pintasan Cepat';
      editIdInput.value = '';
      form.reset();
      groupInput.value = 'app';
      deleteBtn.hidden = true;
    }
    backdrop.hidden = false;
    nameInput.focus();
  }

  function closeModal() {
    backdrop.hidden = true;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    let url = urlInput.value.trim();
    if (!name || !url) return;
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;

    const group = groupInput.value;
    const existingId = editIdInput.value;

    if (existingId) {
      shortcuts = shortcuts.map((s) => (s.id === existingId ? { ...s, name, url, group } : s));
      showToast(`Pintasan "${name}" diperbarui`);
    } else {
      shortcuts.push({ id: `sc-${Date.now()}`, name, url, group });
      showToast(`Pintasan "${name}" ditambahkan`);
    }

    await persist();
    closeModal();
  });

  deleteBtn.addEventListener('click', async () => {
    const id = editIdInput.value;
    if (!id) return;
    shortcuts = shortcuts.filter((s) => s.id !== id);
    await persist();
    closeModal();
    showToast('Pintasan dihapus');
  });

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  function applySettings(settings) {
    dockSection.hidden = settings.showDock === false;
  }

  async function resetDefaults() {
    shortcuts = structuredClone(DEFAULT_SHORTCUTS);
    await persist();
    showToast('Pintasan dikembalikan ke bawaan');
  }

  async function replaceAll(nextList) {
    if (!Array.isArray(nextList)) return;
    shortcuts = nextList;
    await persist();
  }

  function getAll() {
    return shortcuts;
  }

  return {
    init,
    applySettings,
    closeModal,
    resetDefaults,
    replaceAll,
    getAll
  };
}
