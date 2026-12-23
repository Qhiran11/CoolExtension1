// Interactive Movable, Adjustable Size & Split Mode Controller (Welcome+Search & Application Dock)

import { showToast } from './storage.js';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function createLayoutEditor(getSettings, updateSettings, onSyncSettingsUI) {
  const centerStage = document.getElementById('centerStage');
  const searchModule = document.getElementById('searchModule');
  const dockModule = document.getElementById('dockModule');

  const btnEditLayout = document.getElementById('btnEditLayout');
  const editToolbar = document.getElementById('editToolbar');
  const btnToolbarSplit = document.getElementById('btnToolbarSplit');
  const toolbarSplitLabel = document.getElementById('toolbarSplitLabel');
  const btnToolbarResetPos = document.getElementById('btnToolbarResetPos');
  const btnToolbarDone = document.getElementById('btnToolbarDone');
  const snapGuideV = document.getElementById('snapGuideV');
  const snapGuideH = document.getElementById('snapGuideH');

  const TARGET_MAP = {
    hub: { el: centerStage, posKey: 'hubPos' },
    search: { el: searchModule, posKey: 'searchPos' },
    dock: { el: dockModule, posKey: 'dockPos' }
  };

  let isEditMode = false;

  function applyCustomPosition(el, pos) {
    if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') {
      el.classList.add('has-custom-pos');
      el.style.setProperty('--pos-x', `${clamp(pos.x, 4, 96)}%`);
      el.style.setProperty('--pos-y', `${clamp(pos.y, 4, 96)}%`);
    } else {
      el.classList.remove('has-custom-pos');
      el.style.removeProperty('--pos-x');
      el.style.removeProperty('--pos-y');
    }
  }

  function applySettings(settings) {
    const root = document.documentElement;
    const isSplit = Boolean(settings.hubSplit);

    document.body.classList.toggle('hub-split', isSplit);
    root.style.setProperty('--search-width', `${clamp(Number(settings.searchWidth) || 500, 300, 760)}px`);
    root.style.setProperty('--search-scale', String(clamp(Number(settings.searchScale) || 100, 75, 135) / 100));
    root.style.setProperty('--dock-scale', String(clamp(Number(settings.dockScale) || 100, 75, 135) / 100));

    if (isSplit) {
      applyCustomPosition(centerStage, null);
      applyCustomPosition(searchModule, settings.searchPos);
      applyCustomPosition(dockModule, settings.dockPos);
    } else {
      applyCustomPosition(searchModule, null);
      applyCustomPosition(dockModule, null);
      applyCustomPosition(centerStage, settings.hubPos);
    }

    if (toolbarSplitLabel) {
      toolbarSplitLabel.textContent = isSplit ? 'Gabungkan Menyatu' : 'Pisah Atas–Bawah';
    }
  }

  function setEditMode(enabled) {
    isEditMode = Boolean(enabled);
    document.body.classList.toggle('edit-layout-mode', isEditMode);
    editToolbar.hidden = !isEditMode;
    btnEditLayout?.setAttribute('aria-pressed', String(isEditMode));
    if (isEditMode) {
      showToast('Mode Atur aktif — seret pegangan atau sudut untuk memindah & ubah ukuran', 2400);
    }
  }

  async function toggleSplitMode(explicitValue) {
    const nextSplit = typeof explicitValue === 'boolean' ? explicitValue : !getSettings().hubSplit;
    await updateSettings({ hubSplit: nextSplit });
    onSyncSettingsUI?.();
    showToast(
      nextSplit
        ? 'Terpisah: Sapaan & Search (Atas) · Aplikasi (Bawah)'
        : 'Menu utama disatukan kembali',
      2000
    );
  }

  async function resetHubLayout() {
    await updateSettings({
      searchWidth: 500,
      searchScale: 100,
      dockScale: 100,
      hubPos: null,
      searchPos: null,
      dockPos: null
    });
    onSyncSettingsUI?.();
    showToast('Posisi & ukuran Search + Aplikasi dikembalikan ke standar', 1900);
  }

  // --- Drag-to-Move via Pointer Events (60fps, viewport-clamped, magnetic center snap) ---
  function bindDragHandle(handleEl) {
    const targetName = handleEl.dataset.dragTarget;
    const targetMeta = TARGET_MAP[targetName];
    if (!targetMeta?.el) return;

    handleEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      const el = targetMeta.el;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const offsetX = e.clientX - centerX;
      const offsetY = e.clientY - centerY;

      let latestPos = {
        x: (centerX / window.innerWidth) * 100,
        y: (centerY / window.innerHeight) * 100
      };

      el.classList.add('is-dragging', 'has-custom-pos');
      el.style.setProperty('--pos-x', `${latestPos.x}%`);
      el.style.setProperty('--pos-y', `${latestPos.y}%`);
      handleEl.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const halfW = Math.min(rect.width / 2, vw * 0.45);
        const halfH = Math.min(rect.height / 2, vh * 0.45);

        const rawCx = clamp(ev.clientX - offsetX, halfW + 10, vw - halfW - 10);
        const rawCy = clamp(ev.clientY - offsetY, halfH + 10, vh - halfH - 10);

        let xPct = (rawCx / vw) * 100;
        let yPct = (rawCy / vh) * 100;

        // Magnetic center snap
        const snapV = Math.abs(xPct - 50) < 1.6;
        const snapH = Math.abs(yPct - 50) < 1.8;
        if (snapV) xPct = 50;
        if (snapH) yPct = 50;

        snapGuideV.classList.toggle('is-visible', snapV);
        snapGuideH.classList.toggle('is-visible', snapH);

        latestPos = {
          x: Math.round(xPct * 100) / 100,
          y: Math.round(yPct * 100) / 100
        };

        el.style.setProperty('--pos-x', `${latestPos.x}%`);
        el.style.setProperty('--pos-y', `${latestPos.y}%`);
      };

      const onUp = async () => {
        handleEl.removeEventListener('pointermove', onMove);
        handleEl.removeEventListener('pointerup', onUp);
        handleEl.removeEventListener('pointercancel', onUp);
        el.classList.remove('is-dragging');
        snapGuideV.classList.remove('is-visible');
        snapGuideH.classList.remove('is-visible');

        await updateSettings({ [targetMeta.posKey]: latestPos }, false);
      };

      handleEl.addEventListener('pointermove', onMove);
      handleEl.addEventListener('pointerup', onUp);
      handleEl.addEventListener('pointercancel', onUp);
    });
  }

  // --- Drag-to-Resize (Width Edge & Scale Corner Handles) ---
  function bindResizeHandle(handleEl) {
    const targetName = handleEl.dataset.resizeTarget;
    const axis = handleEl.dataset.resizeAxis;
    const targetMeta = TARGET_MAP[targetName];
    if (!targetMeta?.el) return;

    handleEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      const el = targetMeta.el;
      const startX = e.clientX;
      const startY = e.clientY;
      const s = getSettings();

      const startWidth = Number(s.searchWidth) || 500;
      const startSearchScale = Number(s.searchScale) || 100;
      const startDockScale = Number(s.dockScale) || 100;

      let nextPatch = {};
      el.classList.add('is-resizing');
      handleEl.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        const root = document.documentElement;

        if (axis === 'x') {
          const w = clamp(Math.round((startWidth + dx * 2) / 5) * 5, 300, 760);
          root.style.setProperty('--search-width', `${w}px`);
          nextPatch = { searchWidth: w };
        } else {
          const deltaPct = Math.round(((dx + dy) / 2.6) / 5) * 5;
          if (targetName === 'hub') {
            const scS = clamp(startSearchScale + deltaPct, 75, 135);
            const scD = clamp(startDockScale + deltaPct, 75, 135);
            root.style.setProperty('--search-scale', String(scS / 100));
            root.style.setProperty('--dock-scale', String(scD / 100));
            nextPatch = { searchScale: scS, dockScale: scD };
          } else if (targetName === 'search') {
            const scS = clamp(startSearchScale + deltaPct, 75, 135);
            root.style.setProperty('--search-scale', String(scS / 100));
            nextPatch = { searchScale: scS };
          } else if (targetName === 'dock') {
            const scD = clamp(startDockScale + deltaPct, 75, 135);
            root.style.setProperty('--dock-scale', String(scD / 100));
            nextPatch = { dockScale: scD };
          }
        }
      };

      const onUp = async () => {
        handleEl.removeEventListener('pointermove', onMove);
        handleEl.removeEventListener('pointerup', onUp);
        handleEl.removeEventListener('pointercancel', onUp);
        el.classList.remove('is-resizing');

        if (Object.keys(nextPatch).length) {
          await updateSettings(nextPatch, false);
          onSyncSettingsUI?.();
        }
      };

      handleEl.addEventListener('pointermove', onMove);
      handleEl.addEventListener('pointerup', onUp);
      handleEl.addEventListener('pointercancel', onUp);
    });
  }

  document.querySelectorAll('[data-drag-target]').forEach(bindDragHandle);
  document.querySelectorAll('[data-resize-target]').forEach(bindResizeHandle);

  btnEditLayout?.addEventListener('click', () => setEditMode(!isEditMode));
  btnToolbarSplit?.addEventListener('click', () => toggleSplitMode());
  btnToolbarResetPos?.addEventListener('click', resetHubLayout);
  btnToolbarDone?.addEventListener('click', () => setEditMode(false));

  return {
    applySettings,
    setEditMode,
    isEditMode: () => isEditMode,
    toggleEditMode: () => setEditMode(!isEditMode),
    toggleSplitMode,
    resetHubLayout
  };
}
