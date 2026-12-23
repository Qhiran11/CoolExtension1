// Settings Slide-Over Drawer: Wallpaper Gallery/Upload, 3 Layout Modes, Transparency, GPU Perf & Backup

import { deleteCustomWallpaper, formatBytes, getCustomWallpaper, saveCustomWallpaper } from './db.js';
import { PRESET_CITIES } from './prayer.js';
import { DEFAULT_SETTINGS, showToast } from './storage.js';
import { LOCAL_WALLPAPERS, PROCEDURAL_WALLPAPERS } from './wallpaper.js';

export function createSettingsController({
  getSettings,
  updateSettings,
  wallpaperCtrl,
  prayerCtrl,
  shortcutsCtrl,
  plannerCtrl,
  layoutEditor
}) {
  const backdrop = document.getElementById('settingsBackdrop');
  const openBtn = document.getElementById('btnOpenSettings');
  const closeBtn = document.getElementById('btnCloseSettings');
  const tabsEl = document.getElementById('settingsTabs');

  // Wallpaper & GPU Perf elements
  const dropzone = document.getElementById('wallpaperDropzone');
  const fileInput = document.getElementById('wallpaperFileInput');
  const customMeta = document.getElementById('customWallpaperMeta');
  const customActions = document.getElementById('customWpActions');
  const btnUseCustom = document.getElementById('btnUseCustomWp');
  const btnDeleteCustom = document.getElementById('btnDeleteCustomWp');
  const localGrid = document.getElementById('localWallpaperGrid');
  const procGrid = document.getElementById('proceduralWallpaperGrid');

  const togglePerfMode = document.getElementById('togglePerfMode');
  const rangeOverlayDim = document.getElementById('rangeOverlayDim');
  const valOverlayDim = document.getElementById('valOverlayDim');
  const rangeVideoSpeed = document.getElementById('rangeVideoSpeed');
  const valVideoSpeed = document.getElementById('valVideoSpeed');
  const toggleAutoPause = document.getElementById('toggleAutoPause');
  const toggleSearchBlur = document.getElementById('toggleSearchBlur');

  // Layout, Split, Adjustable Size, Transparency & Appearance elements
  const layoutPicker = document.getElementById('layoutPicker');
  const splitModePicker = document.getElementById('splitModePicker');
  const rangeSearchWidth = document.getElementById('rangeSearchWidth');
  const valSearchWidth = document.getElementById('valSearchWidth');
  const rangeSearchScale = document.getElementById('rangeSearchScale');
  const valSearchScale = document.getElementById('valSearchScale');
  const rangeDockScale = document.getElementById('rangeDockScale');
  const valDockScale = document.getElementById('valDockScale');
  const btnStartEditLayout = document.getElementById('btnStartEditLayout');
  const btnResetHubLayout = document.getElementById('btnResetHubLayout');

  const rangeMenuOpacity = document.getElementById('rangeMenuOpacity');
  const valMenuOpacity = document.getElementById('valMenuOpacity');
  const rangeGlassBlur = document.getElementById('rangeGlassBlur');
  const valGlassBlur = document.getElementById('valGlassBlur');
  const toggleEdgeFlush = document.getElementById('toggleEdgeFlush');

  const themeSwatches = document.getElementById('themeSwatches');
  const inputUserName = document.getElementById('inputUserName');
  const rangeRailItems = document.getElementById('rangeRailItems');
  const valRailItems = document.getElementById('valRailItems');
  const toggleRailHover = document.getElementById('toggleRailHover');
  const toggleShowBookmarks = document.getElementById('toggleShowBookmarks');
  const toggleShowPlanner = document.getElementById('toggleShowPlanner');
  const toggleShowPrayer = document.getElementById('toggleShowPrayer');
  const toggleShowGreeting = document.getElementById('toggleShowGreeting');
  const toggleShowDock = document.getElementById('toggleShowDock');
  const toggleShowSeconds = document.getElementById('toggleShowSeconds');
  const toggle24Hour = document.getElementById('toggle24Hour');
  const toggleSearchNewTab = document.getElementById('toggleSearchNewTab');

  // Prayer tab elements
  const citySearchInput = document.getElementById('citySearchInput');
  const btnCitySearch = document.getElementById('btnCitySearch');
  const cityResults = document.getElementById('citySearchResults');
  const presetCitiesEl = document.getElementById('presetCities');

  // Data tab elements
  const btnExport = document.getElementById('btnExportData');
  const importInput = document.getElementById('importDataInput');
  const btnResetShortcuts = document.getElementById('btnResetShortcuts');
  const btnResetAll = document.getElementById('btnResetAll');

  function setTab(tabName) {
    tabsEl.querySelectorAll('.drawer-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.stab === tabName);
    });
    document.querySelectorAll('.settings-panel').forEach((panel) => {
      panel.hidden = panel.dataset.spanel !== tabName;
    });
  }

  function open(tabName = 'appearance') {
    backdrop.hidden = false;
    setTab(tabName);
    syncFormValues();
    refreshCustomWallpaperInfo();
  }

  function close() {
    backdrop.hidden = true;
  }

  function renderWallpaperGrids() {
    const activeWp = getSettings().wallpaper || {};

    localGrid.innerHTML = '';
    for (const wp of LOCAL_WALLPAPERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `wp-card${activeWp.source === 'local' && activeWp.id === wp.id ? ' is-active' : ''}`;
      btn.style.background = wp.preview;
      btn.innerHTML = `<span class="wp-card-title">${wp.name}</span><span class="wp-card-tag">${wp.tag}</span>`;
      btn.addEventListener('click', async () => {
        await updateSettings({ wallpaper: { source: 'local', id: wp.id } });
        await wallpaperCtrl.applyWallpaper({ source: 'local', id: wp.id });
        renderWallpaperGrids();
        showToast(`Wallpaper: ${wp.name}`);
      });
      localGrid.appendChild(btn);
    }

    procGrid.innerHTML = '';
    for (const wp of PROCEDURAL_WALLPAPERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `wp-card${activeWp.source === 'procedural' && activeWp.id === wp.id ? ' is-active' : ''}`;
      btn.style.background = wp.preview;
      btn.innerHTML = `<span class="wp-card-title">${wp.name}</span><span class="wp-card-tag">${wp.tag}</span>`;
      btn.addEventListener('click', async () => {
        await updateSettings({ wallpaper: { source: 'procedural', id: wp.id } });
        await wallpaperCtrl.applyWallpaper({ source: 'procedural', id: wp.id });
        renderWallpaperGrids();
        showToast(`Aura: ${wp.name}`);
      });
      procGrid.appendChild(btn);
    }
  }

  async function refreshCustomWallpaperInfo() {
    const rec = await getCustomWallpaper();
    if (rec) {
      customMeta.textContent = `${rec.name} (${formatBytes(rec.size)})`;
      customActions.hidden = false;
    } else {
      customMeta.textContent = 'Belum ada file kustom tersimpan';
      customActions.hidden = true;
    }
  }

  async function handleFileUpload(file) {
    if (!file) return;
    if (!file.type.startsWith('video/') && !file.type.startsWith('image/')) {
      showToast('Format harus berupa video (MP4/WebM) atau gambar');
      return;
    }
    try {
      await saveCustomWallpaper(file);
      await updateSettings({ wallpaper: { source: 'custom', id: 'custom' } });
      await wallpaperCtrl.applyWallpaper({ source: 'custom', id: 'custom' });
      await refreshCustomWallpaperInfo();
      renderWallpaperGrids();
      showToast(`Wallpaper kustom "${file.name}" aktif!`);
    } catch {
      showToast('Gagal menyimpan file wallpaper ke browser');
    }
  }

  function renderPresetCities() {
    const currentId = getSettings().prayerCityId;
    presetCitiesEl.innerHTML = '';
    for (const city of PRESET_CITIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `city-chip${city.id === currentId ? ' is-active' : ''}`;
      btn.textContent = city.name;
      btn.addEventListener('click', () => selectCity(city.id, city.name));
      presetCitiesEl.appendChild(btn);
    }
  }

  async function selectCity(id, name) {
    await updateSettings({ prayerCityId: String(id), prayerCityName: name });
    renderPresetCities();
    prayerCtrl.refresh();
    showToast(`Lokasi sholat: ${name}`);
  }

  function syncFormValues() {
    const s = getSettings();

    togglePerfMode.checked = Boolean(s.perfMode);
    rangeOverlayDim.value = s.overlayDim;
    valOverlayDim.textContent = `${s.overlayDim}%`;
    rangeVideoSpeed.value = s.videoSpeed;
    valVideoSpeed.textContent = `${Number(s.videoSpeed).toFixed(1)}x`;
    toggleAutoPause.checked = Boolean(s.autoPauseOnHidden);
    toggleSearchBlur.checked = Boolean(s.searchFocusBlur);

    layoutPicker.querySelectorAll('.layout-card').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.layoutChoice === (s.layoutMode || 'spread'));
    });

    splitModePicker.querySelectorAll('.split-opt-btn').forEach((btn) => {
      btn.classList.toggle('is-active', (btn.dataset.splitChoice === 'true') === Boolean(s.hubSplit));
    });

    const sw = Number(s.searchWidth) || 500;
    const ss = Number(s.searchScale) || 100;
    const ds = Number(s.dockScale) || 100;
    rangeSearchWidth.value = sw;
    valSearchWidth.textContent = `${sw}px`;
    rangeSearchScale.value = ss;
    valSearchScale.textContent = `${ss}%`;
    rangeDockScale.value = ds;
    valDockScale.textContent = `${ds}%`;

    rangeMenuOpacity.value = s.menuOpacity ?? 22;
    valMenuOpacity.textContent = `${s.menuOpacity ?? 22}%`;
    rangeGlassBlur.value = s.glassBlur ?? 6;
    valGlassBlur.textContent = `${s.glassBlur ?? 6}px`;
    toggleEdgeFlush.checked = Boolean(s.edgeFlush);

    themeSwatches.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.themeChoice === s.theme);
    });

    inputUserName.value = s.userName || '';
    rangeRailItems.value = s.railVisibleItems;
    valRailItems.textContent = `${s.railVisibleItems} item`;
    toggleRailHover.checked = Boolean(s.railHoverExpand);

    toggleShowBookmarks.checked = s.showBookmarks !== false;
    toggleShowPlanner.checked = s.showPlanner !== false;
    toggleShowPrayer.checked = s.showPrayer !== false;
    toggleShowGreeting.checked = s.showGreeting !== false;
    toggleShowDock.checked = s.showDock !== false;
    toggleShowSeconds.checked = Boolean(s.showSeconds);
    toggle24Hour.checked = s.use24Hour !== false;
    toggleSearchNewTab.checked = Boolean(s.searchNewTab);

    renderWallpaperGrids();
    renderPresetCities();
  }

  // Drawer navigation
  openBtn.addEventListener('click', () => open('appearance'));
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.drawer-tab');
    if (btn?.dataset.stab) setTab(btn.dataset.stab);
  });

  // Upload events
  fileInput.addEventListener('change', () => {
    handleFileUpload(fileInput.files?.[0]);
    fileInput.value = '';
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('is-dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    handleFileUpload(e.dataTransfer?.files?.[0]);
  });

  btnUseCustom.addEventListener('click', async () => {
    await updateSettings({ wallpaper: { source: 'custom', id: 'custom' } });
    await wallpaperCtrl.applyWallpaper({ source: 'custom', id: 'custom' });
    renderWallpaperGrids();
    showToast('Menggunakan wallpaper kustom');
  });

  btnDeleteCustom.addEventListener('click', async () => {
    await deleteCustomWallpaper();
    await updateSettings({ wallpaper: { source: 'procedural', id: 'ember-aura' } });
    await wallpaperCtrl.applyWallpaper({ source: 'procedural', id: 'ember-aura' });
    await refreshCustomWallpaperInfo();
    renderWallpaperGrids();
    showToast('File wallpaper kustom dihapus');
  });

  // Wallpaper & GPU Perf controls
  togglePerfMode.addEventListener('change', () => {
    updateSettings({ perfMode: togglePerfMode.checked });
    showToast(togglePerfMode.checked ? 'Mode Ultra Ringan aktif (blur kaca dimatikan)' : 'Mode Glass Halus aktif');
  });

  rangeOverlayDim.addEventListener('input', () => {
    const v = Number(rangeOverlayDim.value);
    valOverlayDim.textContent = `${v}%`;
    updateSettings({ overlayDim: v });
  });

  rangeVideoSpeed.addEventListener('input', () => {
    const v = Number(rangeVideoSpeed.value);
    valVideoSpeed.textContent = `${v.toFixed(1)}x`;
    updateSettings({ videoSpeed: v });
  });

  toggleAutoPause.addEventListener('change', () => updateSettings({ autoPauseOnHidden: toggleAutoPause.checked }));
  toggleSearchBlur.addEventListener('change', () => updateSettings({ searchFocusBlur: toggleSearchBlur.checked }));

  // 3-Mode Layout Picker
  layoutPicker.addEventListener('click', (e) => {
    const btn = e.target.closest('.layout-card');
    if (!btn?.dataset.layoutChoice) return;
    updateSettings({ layoutMode: btn.dataset.layoutChoice });
    syncFormValues();
  });

  // Split Mode, Adjustable Sizing & On-Canvas Edit Controls
  splitModePicker.addEventListener('click', (e) => {
    const btn = e.target.closest('.split-opt-btn');
    if (!btn) return;
    layoutEditor.toggleSplitMode(btn.dataset.splitChoice === 'true');
  });

  rangeSearchWidth.addEventListener('input', () => {
    const v = Number(rangeSearchWidth.value);
    valSearchWidth.textContent = `${v}px`;
    updateSettings({ searchWidth: v });
  });

  rangeSearchScale.addEventListener('input', () => {
    const v = Number(rangeSearchScale.value);
    valSearchScale.textContent = `${v}%`;
    updateSettings({ searchScale: v });
  });

  rangeDockScale.addEventListener('input', () => {
    const v = Number(rangeDockScale.value);
    valDockScale.textContent = `${v}%`;
    updateSettings({ dockScale: v });
  });

  btnStartEditLayout.addEventListener('click', () => {
    close();
    layoutEditor.setEditMode(true);
  });

  btnResetHubLayout.addEventListener('click', () => layoutEditor.resetHubLayout());

  rangeMenuOpacity.addEventListener('input', () => {
    const v = Number(rangeMenuOpacity.value);
    valMenuOpacity.textContent = `${v}%`;
    updateSettings({ menuOpacity: v });
  });

  rangeGlassBlur.addEventListener('input', () => {
    const v = Number(rangeGlassBlur.value);
    valGlassBlur.textContent = `${v}px`;
    updateSettings({ glassBlur: v });
  });

  toggleEdgeFlush.addEventListener('change', () => updateSettings({ edgeFlush: toggleEdgeFlush.checked }));

  themeSwatches.addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch-btn');
    if (!btn?.dataset.themeChoice) return;
    updateSettings({ theme: btn.dataset.themeChoice });
    syncFormValues();
  });

  inputUserName.addEventListener('input', () => updateSettings({ userName: inputUserName.value }));

  rangeRailItems.addEventListener('input', () => {
    const v = Number(rangeRailItems.value);
    valRailItems.textContent = `${v} item`;
    updateSettings({ railVisibleItems: v });
  });

  toggleRailHover.addEventListener('change', () => updateSettings({ railHoverExpand: toggleRailHover.checked }));
  toggleShowBookmarks.addEventListener('change', () => updateSettings({ showBookmarks: toggleShowBookmarks.checked }));
  toggleShowPlanner.addEventListener('change', () => updateSettings({ showPlanner: toggleShowPlanner.checked }));
  toggleShowPrayer.addEventListener('change', () => updateSettings({ showPrayer: toggleShowPrayer.checked }));
  toggleShowGreeting.addEventListener('change', () => updateSettings({ showGreeting: toggleShowGreeting.checked }));
  toggleShowDock.addEventListener('change', () => updateSettings({ showDock: toggleShowDock.checked }));
  toggleShowSeconds.addEventListener('change', () => updateSettings({ showSeconds: toggleShowSeconds.checked }));
  toggle24Hour.addEventListener('change', () => updateSettings({ use24Hour: toggle24Hour.checked }));
  toggleSearchNewTab.addEventListener('change', () => updateSettings({ searchNewTab: toggleSearchNewTab.checked }));

  // City search
  async function runCitySearch() {
    const q = citySearchInput.value.trim();
    if (q.length < 2) {
      cityResults.innerHTML = '<span class="setting-help">Ketik minimal 2 huruf nama kota...</span>';
      return;
    }
    cityResults.innerHTML = '<span class="setting-help">Mencari...</span>';
    try {
      const cities = await prayerCtrl.searchCities(q);
      cityResults.innerHTML = '';
      if (!cities.length) {
        cityResults.innerHTML = '<span class="setting-help">Kota tidak ditemukan.</span>';
        return;
      }
      for (const c of cities) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'city-chip';
        btn.textContent = c.lokasi;
        btn.addEventListener('click', () => selectCity(c.id, c.lokasi));
        cityResults.appendChild(btn);
      }
    } catch {
      cityResults.innerHTML = '<span class="setting-help">Gagal menghubungi API MyQuran (periksa internet).</span>';
    }
  }

  btnCitySearch.addEventListener('click', runCitySearch);
  citySearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCitySearch();
    }
  });

  // Export & Import JSON backup
  btnExport.addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: '2.1.0',
      settings: getSettings(),
      shortcuts: shortcutsCtrl.getAll(),
      plans: plannerCtrl.getAll()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auratab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON berhasil diunduh');
  });

  importInput.addEventListener('change', async () => {
    const file = importInput.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed.settings) {
        await updateSettings(parsed.settings);
        await wallpaperCtrl.applyWallpaper(getSettings().wallpaper);
      }
      if (Array.isArray(parsed.shortcuts)) await shortcutsCtrl.replaceAll(parsed.shortcuts);
      if (Array.isArray(parsed.plans)) await plannerCtrl.replaceAll(parsed.plans);
      syncFormValues();
      showToast('Backup berhasil dipulihkan!');
    } catch {
      showToast('File JSON tidak valid');
    } finally {
      importInput.value = '';
    }
  });

  btnResetShortcuts.addEventListener('click', () => shortcutsCtrl.resetDefaults());

  btnResetAll.addEventListener('click', async () => {
    await updateSettings(structuredClone(DEFAULT_SETTINGS));
    await wallpaperCtrl.applyWallpaper(DEFAULT_SETTINGS.wallpaper);
    await shortcutsCtrl.resetDefaults();
    syncFormValues();
    showToast('Pengaturan dikembalikan ke standar');
  });

  return {
    open,
    close,
    syncFormValues
  };
}
