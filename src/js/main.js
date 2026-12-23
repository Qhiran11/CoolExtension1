// AuraTab v2.1 Main Bootstrap Orchestrator (3 Layout Modes + GPU Optimization + Dynamic Stack Offset)

import { createBookmarkRail } from './bookmarks.js';
import { createClockController } from './clock.js';
import { ICONS, hydrateIcons } from './icons.js';
import { createLayoutEditor } from './layout-editor.js';
import { createPlannerController } from './planner.js';
import { createPrayerController } from './prayer.js';
import { createSearchController } from './search.js';
import { createSettingsController } from './settings.js';
import { createShortcutsController } from './shortcuts.js';
import { loadSettings, saveSettings, showToast } from './storage.js';
import { createWallpaperController } from './wallpaper.js';

const LAYOUT_MODES = [
  { id: 'spread', label: 'Meluas (Objek di Tengah)', icon: 'layoutSpread' },
  { id: 'left', label: 'Menu Kiri (Objek di Kanan)', icon: 'layoutLeft' },
  { id: 'right', label: 'Menu Kanan (Objek di Kiri)', icon: 'layoutRight' }
];

async function bootstrap() {
  hydrateIcons(document);

  let settings = await loadSettings();
  const getSettings = () => settings;

  const layoutBtn = document.getElementById('btnLayoutCycle');
  const layoutIcon = document.getElementById('layoutModeIcon');
  const plannerHud = document.getElementById('plannerHud');

  let settingsCtrl = null;
  let wallpaperCtrl = null;
  let bookmarksCtrl = null;
  let searchCtrl = null;
  let shortcutsCtrl = null;
  let plannerCtrl = null;
  let prayerCtrl = null;
  let clockCtrl = null;
  let layoutEditor = null;

  function syncPlannerOffset() {
    if (!plannerHud || plannerHud.hidden || (settings.layoutMode || 'spread') !== 'spread') {
      document.documentElement.style.setProperty('--planner-offset', '0px');
      return;
    }
    const h = Math.ceil(plannerHud.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--planner-offset', `${h + 8}px`);
  }

  function applyLayoutAndVisuals() {
    const root = document.documentElement;
    const mode = settings.layoutMode || 'spread';

    root.dataset.theme = settings.theme || 'ember';
    document.body.dataset.layout = mode;
    document.body.classList.toggle('perf-mode', Boolean(settings.perfMode));
    document.body.classList.toggle('edge-flush', Boolean(settings.edgeFlush));

    root.style.setProperty('--menu-opacity', String((settings.menuOpacity ?? 22) / 100));
    root.style.setProperty('--glass-blur-px', `${settings.perfMode ? 0 : (settings.glassBlur ?? 6)}px`);

    const modeMeta = LAYOUT_MODES.find((m) => m.id === mode) || LAYOUT_MODES[0];
    if (layoutIcon) layoutIcon.innerHTML = ICONS[modeMeta.icon];
    if (layoutBtn) layoutBtn.title = `Mode Tata Letak: ${modeMeta.label} (L)`;
  }

  function applyAllSettings() {
    applyLayoutAndVisuals();
    layoutEditor.applySettings(settings);
    wallpaperCtrl.applyVisualFilters(settings);
    bookmarksCtrl.applySettings(settings);
    searchCtrl.applySettings(settings);
    shortcutsCtrl.applySettings(settings);
    plannerCtrl.applySettings(settings);
    prayerCtrl.applySettings(settings);
    clockCtrl.applySettings(settings);
    syncPlannerOffset();
  }

  async function updateSettings(patch, reapply = true) {
    settings = {
      ...settings,
      ...patch,
      wallpaper: patch.wallpaper ? { ...settings.wallpaper, ...patch.wallpaper } : settings.wallpaper
    };
    await saveSettings(settings);
    if (reapply) applyAllSettings();
  }

  async function cycleLayoutMode() {
    const current = settings.layoutMode || 'spread';
    const idx = LAYOUT_MODES.findIndex((m) => m.id === current);
    const next = LAYOUT_MODES[(idx + 1) % LAYOUT_MODES.length];
    await updateSettings({ layoutMode: next.id });
    settingsCtrl?.syncFormValues();
    showToast(`Tata letak: ${next.label}`, 1900);
  }

  // Instantiate modular controllers
  layoutEditor = createLayoutEditor(getSettings, updateSettings, () => settingsCtrl?.syncFormValues());
  wallpaperCtrl = createWallpaperController(getSettings, updateSettings);
  bookmarksCtrl = createBookmarkRail(getSettings, updateSettings);
  searchCtrl = createSearchController(getSettings, updateSettings);
  shortcutsCtrl = createShortcutsController(getSettings);
  plannerCtrl = createPlannerController(getSettings);
  prayerCtrl = createPrayerController(getSettings, updateSettings, () => settingsCtrl?.open('prayer'));
  clockCtrl = createClockController(getSettings, () => {
    plannerCtrl.refreshDate();
    prayerCtrl.refresh();
  });

  settingsCtrl = createSettingsController({
    getSettings,
    updateSettings,
    wallpaperCtrl,
    prayerCtrl,
    shortcutsCtrl,
    plannerCtrl,
    layoutEditor
  });

  // Dynamically keep Bookmark Rail neatly stacked directly above Rencana Hari Ini in Spread mode
  if (plannerHud && typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(syncPlannerOffset);
    ro.observe(plannerHud);
  }

  // Load persisted data & apply initial theme/layout/wallpaper
  await Promise.all([shortcutsCtrl.init(), plannerCtrl.init()]);
  applyAllSettings();
  await wallpaperCtrl.applyWallpaper(settings.wallpaper);

  // Top bar quick controls
  layoutBtn?.addEventListener('click', cycleLayoutMode);
  document.getElementById('btnQuickWallpaper')?.addEventListener('click', () => {
    wallpaperCtrl.cycleQuickWallpaper();
  });

  const toggleZen = (forceState) => {
    const active = typeof forceState === 'boolean'
      ? document.body.classList.toggle('zen-mode', forceState)
      : document.body.classList.toggle('zen-mode');
    if (active) showToast('Mode Zen aktif — tekan Z atau Esc untuk kembali', 2000);
  };

  document.getElementById('btnZenToggle')?.addEventListener('click', () => toggleZen(true));
  document.getElementById('btnExitZen')?.addEventListener('click', () => toggleZen(false));

  // Global Keyboard Shortcuts
  document.addEventListener('keydown', (event) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (event.key === 'Escape') {
      settingsCtrl.close();
      plannerCtrl.closeModal();
      shortcutsCtrl.closeModal();
      if (layoutEditor.isEditMode()) layoutEditor.setEditMode(false);
      if (document.body.classList.contains('zen-mode')) toggleZen(false);
      if (isTyping) document.activeElement.blur();
      return;
    }

    if (isTyping || event.ctrlKey || event.metaKey || event.altKey) return;

    const key = event.key.toLowerCase();
    if (event.key === '/') {
      event.preventDefault();
      if (document.body.classList.contains('zen-mode')) toggleZen(false);
      searchCtrl.focusSearch();
    } else if (key === 'e') {
      layoutEditor.toggleEditMode();
    } else if (key === 'l') {
      cycleLayoutMode();
    } else if (key === 'b') {
      bookmarksCtrl.togglePin();
    } else if (key === 'p') {
      plannerCtrl.openModal('today');
    } else if (key === 'z') {
      toggleZen();
    } else if (key === 'w') {
      wallpaperCtrl.cycleQuickWallpaper();
    } else if (event.key === ',') {
      settingsCtrl.open('appearance');
    } else if (event.code === 'Space') {
      event.preventDefault();
      wallpaperCtrl.togglePlayPause();
    }
  });
}

bootstrap();
