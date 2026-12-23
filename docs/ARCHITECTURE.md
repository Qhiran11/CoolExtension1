# Rancangan Arsitektur — AuraTab v2.0

Dokumen ini menjelaskan struktur teknis, alur data, skema penyimpanan lokal, serta keputusan arsitektur yang mendasari **AuraTab**.

---

## 1. Gambaran Umum Arsitektur

AuraTab dibangun sebagai aplikasi **Single-Page Chrome New Tab Extension (Manifest V3)** berbasis **ES Modules** murni tanpa *bundler* berat agar mudah diaudit, cepat dimuat (<50 ms *first paint*), dan 100% patuh terhadap Content Security Policy (`script-src 'self'; object-src 'self'`).

```mermaid
flowchart TD
    HTML[newtab.html] --> MAIN[src/js/main.js<br/>Bootstrap & Global Shortcuts]
    MAIN --> STORAGE[storage.js<br/>chrome.storage.local / localStorage]
    MAIN --> WP[wallpaper.js<br/>Video + Canvas Engine]
    MAIN --> BM[bookmarks.js<br/>Left Bookmark App Rail]
    MAIN --> SR[search.js<br/>Multi-Engine Search]
    MAIN --> SC[shortcuts.js<br/>Quick Dock & AI Hub]
    MAIN --> PL[planner.js<br/>HUD + Full Planner Modal]
    MAIN --> PR[prayer.js<br/>MyQuran v2 + Cache + Countdown]
    MAIN --> CK[clock.js<br/>Clock + Midnight Rollover]
    MAIN --> ST[settings.js<br/>Slide-Over Settings Drawer]

    WP --> IDB[(db.js / IndexedDB<br/>Custom Media Blobs)]
    WP --> LWP[Live_WP/*<br/>Optional Local Library]
    BM --> CHBM[chrome.bookmarks & _favicon]
    PR --> API[api.myquran.com/v2]
```

---

## 2. Tanggung Jawab Modul (`src/js/`)

| Modul | Tanggung Jawab Utama |
| :--- | :--- |
| `main.js` | Titik masuk tunggal: memuat pengaturan, menyinkronkan seluruh modul, menangani Mode Zen, dan mendaftarkan pintasan keyboard global. |
| `storage.js` | Abstraksi penyimpanan asinkron di atas `chrome.storage.local` dengan fallback otomatis ke `localStorage` untuk pengujian di luar konteks ekstensi. |
| `db.js` | Wrapper `IndexedDB` (`AuraTabMediaDB`) untuk menyimpan file video/gambar unggahan pengguna secara lokal tanpa terkena batas kuota 10 MB `chrome.storage.local`. |
| `wallpaper.js` | Mengelola 3 layer latar (Canvas Prosedural 60fps, `<video>` lokal/kustom, `<img>`), auto-pause saat `document.hidden`, dan fallback otomatis ke kanvas apabila paket CWS tidak menyertakan folder `Live_WP/`. |
| `bookmarks.js` | Meratakan pohon `chrome.bookmarks.getTree()`, memformat favicon via `/_favicon/` dengan fallback monogram, menangani *hover-expand* dengan *anti-flicker debounce*, tombol pin, filter instan, dan sinkronisasi *event listener* bookmark Chrome. |
| `search.js` | Pengelola mesin pencari (5 preset), pendeteksi URL langsung (`domain.tld`, `localhost`), dan kontrol kelas `search-focus-blur`. |
| `shortcuts.js` | Pengelola pintasan aplikasi utama (`group: 'app'`) dan asisten AI (`group: 'ai'`) dengan dialog CRUD. |
| `planner.js` | Pengelola kegiatan harian, agenda mendatang, dan rutinitas berulang (`scope: 'routine'`) dengan pelacakan selesai per tanggal (`doneDates[]`). |
| `prayer.js` | Mengambil jadwal sholat harian dari MyQuran API v2, menyimpannya di cache per `${cityId}_${YYYY-MM-DD}`, mendeteksi nama kota resmi secara dinamis, dan menghitung mundur waktu sholat berikutnya. |
| `clock.js` | Memperbarui jam, tanggal lokal Indonesia, sapaan kontekstual, serta memicu callback pergantian hari tepat saat tanggal berganti. |
| `settings.js` | Drawer pengaturan 4 tab (Wallpaper, Tampilan, Sholat, Data), drag-and-drop unggah media, serta ekspor/impor backup JSON. |
| `icons.js` | Library ikon SVG inline agar 100% bebas CDN eksternal dan selalu tajam di layar HiDPI. |

---

## 3. Skema Penyimpanan Data

### A. `chrome.storage.local`

- **`auratab_settings_v2`**:
  ```json
  {
    "theme": "ember",
    "userName": "",
    "searchEngine": "google",
    "searchNewTab": false,
    "searchFocusBlur": true,
    "wallpaper": { "source": "local", "id": "naruto-main" },
    "overlayDim": 42,
    "bgBlur": 0,
    "videoSpeed": 1.0,
    "autoPauseOnHidden": true,
    "showBookmarks": true,
    "railVisibleItems": 8,
    "railHoverExpand": true,
    "railPinned": false,
    "showPlanner": true,
    "showPrayer": true,
    "showGreeting": true,
    "showDock": true,
    "showSeconds": false,
    "use24Hour": true,
    "prayerCityId": "2813",
    "prayerCityName": "Lokasi #2813"
  }
  ```

- **`auratab_plans_v2`** (Array objek kegiatan):
  ```json
  {
    "id": "plan-1734912000000",
    "title": "Review target utama hari ini",
    "scope": "date | routine",
    "date": "2026-12-23",
    "startTime": "08:30",
    "endTime": "09:00",
    "category": "Proyek",
    "priority": "high | normal | low",
    "notes": "Opsional",
    "done": false,
    "doneDates": ["2026-12-23"]
  }
  ```

- **`auratab_shortcuts_v2`** (Array objek pintasan):
  ```json
  { "id": "sc-chatgpt", "name": "ChatGPT", "url": "https://chatgpt.com/", "group": "ai" }
  ```

- **`auratab_prayer_cache_v2`**:
  ```json
  {
    "2813_2026-12-23": {
      "lokasi": "KOTA KENDARI",
      "jadwal": { "subuh": "04:20", "dzuhur": "11:51", "ashar": "15:16", "maghrib": "17:58", "isya": "19:12" },
      "fetchedAt": 1734912000000
    }
  }
  ```

### B. `IndexedDB` (`AuraTabMediaDB` → Object Store `wallpapers`)
- Key: `active_custom_wallpaper`
- Value: `{ blob: File/Blob, name: string, type: string, size: number, updatedAt: number }`
- Setiap pergantian wallpaper melakukan `URL.revokeObjectURL()` pada URL sebelumnya untuk mencegah kebocoran memori.

---

## 4. Strategi Performa & Ketahanan Offline
1. **Visibility Auto-Pause**: `document.visibilitychange` langsung memanggil `video.pause()` dan menghentikan loop `requestAnimationFrame` saat pengguna berpindah tab.
2. **Zero External Font/Icon Blocking**: Tidak ada request ke `fonts.googleapis.com` maupun `cdn.jsdelivr.net`.
3. **Graceful CWS Media Fallback**: Jika ekstensi dipaketkan tanpa folder `Live_WP/` (misalnya versi publik Chrome Web Store), kegagalan `video.onerror` langsung beralih mulus ke kanvas prosedural *Ember Aura* tanpa layar hitam maupun error UI.
