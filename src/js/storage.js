// Persistent Storage Layer (chrome.storage.local + localStorage dev fallback)

export const STORAGE_KEYS = {
  SETTINGS: 'auratab_settings_v2',
  PLANS: 'auratab_plans_v2',
  SHORTCUTS: 'auratab_shortcuts_v2',
  PRAYER_CACHE: 'auratab_prayer_cache_v2'
};

export const DEFAULT_SETTINGS = {
  theme: 'ember',
  layoutMode: 'spread', // 'spread' (tengah bebas) | 'left' (objek kanan) | 'right' (objek kiri)
  menuOpacity: 22,      // 6..68 (%) — whisper-thin glass blended with wallpaper
  glassBlur: 6,         // 0..14 (px) — lightweight GPU-friendly blur
  perfMode: false,      // Ultra Ringan: disables backdrop-filter completely
  edgeFlush: false,     // Rapat penuh ke tepi kiri/kanan layar
  hubSplit: false,      // false = Menyatu, true = Pisah (Welcome+Search & Aplikasi independen)
  searchWidth: 500,     // 300..760 px
  searchScale: 100,     // 75..135 (%)
  dockScale: 100,       // 75..135 (%)
  hubPos: null,         // { x: 0..100, y: 0..100 } when unified block is dragged
  searchPos: null,      // { x: 0..100, y: 0..100 } when split search block is dragged
  dockPos: null,        // { x: 0..100, y: 0..100 } when split dock block is dragged
  userName: '',
  searchEngine: 'google',
  searchNewTab: false,
  searchFocusBlur: true,

  // Wallpaper
  wallpaper: {
    source: 'local', // 'local' | 'procedural' | 'custom'
    id: 'naruto-main'
  },
  overlayDim: 28,
  videoSpeed: 1.0,
  autoPauseOnHidden: true,

  // Bookmark Left Rail
  showBookmarks: true,
  railVisibleItems: 7,
  railHoverExpand: true,
  railPinned: false,

  // HUD Widgets
  showPlanner: true,
  showPrayer: true,
  showGreeting: true,
  showDock: true,
  showSeconds: false,
  use24Hour: true,

  // Prayer Times (defaults to user's existing city ID 2813)
  prayerCityId: '2813',
  prayerCityName: 'Lokasi #2813'
};

export const DEFAULT_SHORTCUTS = [
  { id: 'sc-gmail', name: 'Gmail', url: 'https://mail.google.com/', group: 'app' },
  { id: 'sc-youtube', name: 'YouTube', url: 'https://www.youtube.com/', group: 'app' },
  { id: 'sc-drive', name: 'Drive', url: 'https://drive.google.com/', group: 'app' },
  { id: 'sc-github', name: 'GitHub', url: 'https://github.com/', group: 'app' },
  { id: 'sc-calendar', name: 'Calendar', url: 'https://calendar.google.com/', group: 'app' },
  { id: 'sc-chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/', group: 'ai' },
  { id: 'sc-gemini', name: 'Gemini', url: 'https://gemini.google.com/', group: 'ai' }
];

export function formatLocalDateISO(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTomorrowDateISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return formatLocalDateISO(d);
}

export function createStarterPlans() {
  const today = formatLocalDateISO();
  const tomorrow = getTomorrowDateISO();
  return [
    {
      id: 'plan-starter-1',
      title: 'Review target utama & prioritas hari ini',
      scope: 'date',
      date: today,
      startTime: '08:30',
      endTime: '09:00',
      category: 'Proyek',
      priority: 'high',
      notes: 'Tentukan 3 hasil paling berdampak sebelum mulai kerja mendalam.',
      done: false,
      doneDates: []
    },
    {
      id: 'plan-starter-2',
      title: 'Deep work — kembangkan proyek portofolio',
      scope: 'date',
      date: today,
      startTime: '10:00',
      endTime: '12:00',
      category: 'Kerja',
      priority: 'normal',
      notes: '',
      done: false,
      doneDates: []
    },
    {
      id: 'plan-starter-3',
      title: 'Olahraga ringan & istirahat mata 20 menit',
      scope: 'routine',
      date: '',
      startTime: '16:30',
      endTime: '17:00',
      category: 'Kesehatan',
      priority: 'low',
      notes: 'Rutinitas harian agar tetap bugar.',
      done: false,
      doneDates: []
    },
    {
      id: 'plan-starter-4',
      title: 'Susun rencana mingguan & evaluasi progres',
      scope: 'date',
      date: tomorrow,
      startTime: '09:00',
      endTime: '09:30',
      category: 'Pribadi',
      priority: 'normal',
      notes: '',
      done: false,
      doneDates: []
    }
  ];
}

function hasChromeStorage() {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local);
}

export async function storageGet(key, fallbackValue) {
  if (hasChromeStorage()) {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => {
        if (chrome.runtime.lastError || result[key] === undefined) {
          resolve(fallbackValue);
        } else {
          resolve(result[key]);
        }
      });
    });
  }
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

export async function storageSet(key, value) {
  if (hasChromeStorage()) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, () => resolve());
    });
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in non-extension fallback
  }
}

export async function loadSettings() {
  const saved = await storageGet(STORAGE_KEYS.SETTINGS, null);
  if (!saved || typeof saved !== 'object') {
    return structuredClone(DEFAULT_SETTINGS);
  }
  return {
    ...structuredClone(DEFAULT_SETTINGS),
    ...saved,
    wallpaper: {
      ...DEFAULT_SETTINGS.wallpaper,
      ...(saved.wallpaper || {})
    }
  };
}

export async function saveSettings(settings) {
  await storageSet(STORAGE_KEYS.SETTINGS, settings);
}

export function showToast(message, durationMs = 2600) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  window.setTimeout(() => {
    el.classList.add('is-leaving');
    window.setTimeout(() => el.remove(), 220);
  }, durationMs);
}

export function getFaviconUrl(url, size = 32) {
  if (typeof chrome !== 'undefined' && chrome.runtime?.id) {
    return `chrome-extension://${chrome.runtime.id}/_favicon/?pageUrl=${encodeURIComponent(url)}&size=${size}`;
  }
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=${size}`;
  } catch {
    return '';
  }
}

export function getCleanDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
