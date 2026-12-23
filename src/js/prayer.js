// Smart Prayer Times Controller (MyQuran API v2 + Daily Local Cache + Live Countdown)

import { STORAGE_KEYS, formatLocalDateISO, storageGet, storageSet } from './storage.js';

const PRAYER_ORDER = [
  { key: 'subuh', label: 'Subuh' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' }
];

export const PRESET_CITIES = [
  { id: '2813', name: 'Default (#2813)' },
  { id: '1301', name: 'Kota Jakarta' },
  { id: '1219', name: 'Kota Bandung' },
  { id: '1638', name: 'Kota Surabaya' },
  { id: '1505', name: 'Kota Yogyakarta' },
  { id: '2622', name: 'Kota Makassar' },
  { id: '1433', name: 'Kota Semarang' },
  { id: '0228', name: 'Kota Medan' },
  { id: '1709', name: 'Kota Denpasar' }
];

function parseTimeToMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function formatDuration(diffMinutes) {
  const total = Math.max(0, Math.round(diffMinutes));
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours > 0) return `${hours}j ${mins}m`;
  return `${mins} menit`;
}

export function createPrayerController(getSettings, updateSettings, onOpenPrayerSettings) {
  const hud = document.getElementById('prayerHud');
  const cityBtn = document.getElementById('prayerCityBtn');
  const cityNameEl = document.getElementById('prayerCityName');
  const nextLabelEl = document.getElementById('nextPrayerLabel');
  const nextCountdownEl = document.getElementById('nextPrayerCountdown');
  const gridEl = document.getElementById('prayerGrid');
  const statusEl = document.getElementById('prayerStatus');

  let currentSchedule = null;
  let countdownTimer = null;
  let loadedKey = null;
  let isFetching = false;

  function renderSchedule(schedule, note = '') {
    currentSchedule = schedule;
    statusEl.hidden = !note;
    statusEl.textContent = note;

    if (!schedule) {
      PRAYER_ORDER.forEach(({ key }) => {
        const cell = gridEl.querySelector(`[data-prayer="${key}"] .p-time`);
        if (cell) cell.textContent = '--:--';
      });
      nextLabelEl.textContent = 'Jadwal offline';
      nextCountdownEl.textContent = '--:--';
      return;
    }

    PRAYER_ORDER.forEach(({ key }) => {
      const cell = gridEl.querySelector(`[data-prayer="${key}"] .p-time`);
      if (cell) cell.textContent = schedule[key] || '--:--';
    });

    updateCountdown();
  }

  function updateCountdown() {
    if (!currentSchedule) return;

    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    let nextPrayer = null;
    for (const item of PRAYER_ORDER) {
      const mins = parseTimeToMinutes(currentSchedule[item.key]);
      if (mins !== null && mins > nowMins) {
        nextPrayer = { ...item, mins };
        break;
      }
    }

    PRAYER_ORDER.forEach((item) => {
      const cell = gridEl.querySelector(`[data-prayer="${item.key}"]`);
      if (!cell) return;
      const mins = parseTimeToMinutes(currentSchedule[item.key]);
      cell.classList.toggle('is-next', Boolean(nextPrayer && nextPrayer.key === item.key));
      cell.classList.toggle('is-passed', mins !== null && mins <= nowMins);
    });

    if (nextPrayer) {
      nextLabelEl.textContent = `Menuju ${nextPrayer.label}`;
      nextCountdownEl.textContent = formatDuration(nextPrayer.mins - nowMins);
    } else {
      const subuhMins = parseTimeToMinutes(currentSchedule.subuh);
      nextLabelEl.textContent = 'Menuju Subuh esok';
      nextCountdownEl.textContent = subuhMins !== null ? formatDuration(24 * 60 - nowMins + subuhMins) : '--:--';
    }
  }

  async function fetchAndLoad(forceRefresh = false) {
    const settings = getSettings();
    if (settings.showPrayer === false) return;

    const cityId = settings.prayerCityId || '2813';
    const todayIso = formatLocalDateISO();
    const cacheKey = `${cityId}_${todayIso}`;
    cityNameEl.textContent = settings.prayerCityName || `Lokasi #${cityId}`;

    if (!forceRefresh && (loadedKey === cacheKey || isFetching)) return;

    const cache = await storageGet(STORAGE_KEYS.PRAYER_CACHE, {});
    if (!forceRefresh && cache[cacheKey]?.jadwal) {
      loadedKey = cacheKey;
      if (cache[cacheKey].lokasi) {
        cityNameEl.textContent = cache[cacheKey].lokasi;
      }
      renderSchedule(cache[cacheKey].jadwal);
      return;
    }

    isFetching = true;
    try {
      const url = `https://api.myquran.com/v2/sholat/jadwal/${encodeURIComponent(cityId)}/${todayIso}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const jadwal = json?.data?.jadwal;
      const lokasi = json?.data?.lokasi;

      if (!jadwal || !jadwal.subuh) throw new Error('Format API tidak valid');

      const cleaned = {
        subuh: jadwal.subuh,
        dzuhur: jadwal.dzuhur,
        ashar: jadwal.ashar,
        maghrib: jadwal.maghrib,
        isya: jadwal.isya
      };

      const nextCache = { [cacheKey]: { jadwal: cleaned, lokasi: lokasi || settings.prayerCityName, fetchedAt: Date.now() } };
      await storageSet(STORAGE_KEYS.PRAYER_CACHE, nextCache);
      loadedKey = cacheKey;

      if (lokasi && lokasi !== settings.prayerCityName) {
        cityNameEl.textContent = lokasi;
        updateSettings({ prayerCityName: lokasi }, false);
      }

      renderSchedule(cleaned);
    } catch {
      loadedKey = cacheKey;
      // Fallback to most recent cached day for this city if offline
      const lastEntry = Object.values(cache)[0];
      if (lastEntry?.jadwal) {
        renderSchedule(lastEntry.jadwal, 'Mode offline · menampilkan jadwal tersimpan terakhir');
      } else {
        renderSchedule(null, 'Tidak dapat memuat jadwal (periksa koneksi internet)');
      }
    } finally {
      isFetching = false;
    }
  }

  async function searchCities(keyword) {
    const q = keyword.trim();
    if (q.length < 2) return [];
    const res = await fetch(`https://api.myquran.com/v2/sholat/kota/cari/${encodeURIComponent(q)}`);
    if (!res.ok) throw new Error('Gagal mencari kota');
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data.slice(0, 12) : [];
  }

  function applySettings(settings) {
    hud.hidden = settings.showPrayer === false;
    cityNameEl.textContent = settings.prayerCityName || `Lokasi #${settings.prayerCityId || '2813'}`;
    if (!hud.hidden) {
      fetchAndLoad(false);
    }
  }

  cityBtn.addEventListener('click', () => onOpenPrayerSettings?.());
  countdownTimer = window.setInterval(updateCountdown, 30000);

  return {
    applySettings,
    refresh: () => fetchAndLoad(true),
    searchCities,
    destroy: () => clearInterval(countdownTimer)
  };
}
