# AuraTab — Live Wallpaper & Daily Hub

> **Custom Chrome New Tab Extension (Manifest V3)** bertema *Dark Glassmorphism* dengan dukungan **Live Wallpaper** (video lokal, unggahan pribadi, & animasi kanvas prosedural), **Bilah Bookmark Aplikasi satu kolom**, **Perencana Kegiatan & Planning Harian**, serta **Jadwal Sholat real-time**.

---

## Fitur Utama

### 1. Mesin Live Wallpaper Cerdas & Hemat Daya
- **3 Sumber Latar Fleksibel**:
  - **Upload Sendiri (MP4 / WebM / JPG / PNG / WebP)**: Disimpan lokal di **IndexedDB** browser (mendukung file video besar tanpa batas kuota `chrome.storage`).
  - **Koleksi `Live_WP/` Lokal**: Mendeteksi koleksi video/wallpaper lokal yang kamu miliki untuk penggunaan personal.
  - **Aura Prosedural (60fps Canvas)**: 4 tema latar hidup super ringan (*Ember Aura*, *Midnight Aurora*, *Deep Nebula*, *Cyber Pulse*) — cocok untuk distribusi ringan di **Chrome Web Store**.
- **Auto-Pause Otomatis**: Video dan animasi kanvas otomatis berhenti sementara saat tab tidak aktif (`visibilitychange`) agar hemat RAM, GPU, dan baterai.
- **Kontrol Visual Real-time**: Slider tingkat gelap overlay (*vignette*), blur latar, kecepatan video (`0.5x–1.5x`), serta **Mode Zen** (`Z`) untuk menikmati wallpaper tanpa gangguan HUD.

### 2. Bilah Samping Kiri Bookmark (*Floating App Rail*)
- **Desain Satu Kolom Ringkas**: Secara default tampil ramping hanya berupa logo/favicon aplikasi Chrome Bookmark (`chrome.bookmarks` + `_favicon`) dengan fallback monogram rapi.
- **Perluasan Halus (*Hover-Expand* & *Pin*)**: Arahkan kursor untuk memperluas bilah secara halus guna melihat **logo + judul + domain + kolom filter cepat**, atau klik tombol **Pin (`B`)** untuk menahannya tetap terbuka.
- **Viewport Terukur & Bisa Digulir**: Menampilkan 5–10 item sekaligus (default 8 item, dapat diatur di Pengaturan) dengan guliran vertikal halus agar tetap bersih dan proporsional.

### 3. Perencana Kegiatan & Planning Harian
- **Widget HUD Kiri Bawah**: Menampilkan agenda hari ini lengkap dengan *progress bar*, prioritas warna, checkbox interaktif, pratinjau agenda besok, dan tombol **Tambah Cepat (`+`)**.
- **Modal Perencana Penuh (`P`)**: Kelola kegiatan untuk **Hari Ini**, **Besok**, **Mendatang**, dan **Rutinitas Harian** (otomatis reset status selesai setiap ganti hari), lengkap dengan waktu mulai–selesai, kategori, prioritas, dan catatan.
- **Fokus Chip**: Menampilkan agenda terdekat yang belum selesai tepat di bawah sapaan tengah.

### 4. Pencarian Pintar, Pintasan Cepat & AI Hub
- **Multi-Search Engine**: Ganti instan antara **Google**, **YouTube**, **DuckDuckGo**, **Bing**, dan **Perplexity**, plus deteksi URL langsung (`github.com`, `localhost:3000`, dll.).
- **Quick Launch Dock + AI Hub**: Tambah, edit, dan hapus pintasan aplikasi maupun asisten AI (ChatGPT, Gemini, Claude, dll.) langsung dari antarmuka.

### 5. Jam Digital & Jadwal Sholat Cerdas
- **Jadwal Sholat Indonesia (MyQuran API v2)**: Dilengkapi pencarian kota seluruh Indonesia, *highlight* waktu sholat berikutnya + **countdown real-time**, serta **cache harian lokal** agar tetap tampil instan meski offline.
- **Dapat Dinonaktifkan**: Widget jadwal sholat dapat dimatikan dari Pengaturan untuk pengguna global.

---

## Pintasan Keyboard

| Tombol | Fungsi |
| :---: | :--- |
| `E` | Mode Atur Posisi, Ukuran & Split (*Welcome + Search* / *Aplikasi*) |
| `L` | Ganti Mode Tata Letak (*Meluas* / *Menu Kiri* / *Menu Kanan*) |
| `/` | Fokus ke kolom pencarian |
| `B` | Sematkan / lepas bilah bookmark kiri |
| `P` | Buka modal Perencana Kegiatan & Planning |
| `W` | Ganti wallpaper cepat ke item berikutnya |
| `Z` | Aktifkan / keluar Mode Zen |
| `Space` | Jeda / putar animasi live wallpaper |
| `,` | Buka drawer Pengaturan AuraTab |
| `Esc` | Tutup modal, drawer, atau Mode Zen |

---

## Cara Memasang di Chrome (Mode Pengembang / Lokal)

1. Buka Google Chrome dan kunjungi `chrome://extensions/`.
2. Aktifkan **Developer mode** (Mode pengembang) di pojok kanan atas.
3. Klik **Load unpacked** (Muat yang belum dibuka paketnya).
4. Pilih folder root proyek ini (yang berisi `manifest.json`).
5. Buka **Tab Baru (`Ctrl + T`)** — AuraTab siap digunakan!

---

## Struktur Proyek

```text
.
├── manifest.json            # Konfigurasi Chrome Extension Manifest V3
├── newtab.html              # Halaman utama New Tab
├── assets/
│   └── icons/               # Ikon orisinal AuraTab (SVG + PNG 16/32/48/128)
├── src/
│   ├── styles/              # Desain sistem CSS glassmorphism modular
│   │   ├── tokens.css       # Variabel warna, 5 tema aksen, radius, & motion
│   │   ├── base.css         # Stage wallpaper, top bar, & Mode Zen
│   │   ├── components.css   # Tombol, input, switch, modal, & toast
│   │   ├── sidebar.css      # Bilah bookmark kiri satu kolom
│   │   ├── center.css       # Greeting, search bar, dock, & AI Hub
│   │   ├── widgets.css      # HUD Rencana Kegiatan, Jadwal Sholat, & Jam
│   │   └── settings.css     # Modal Planner penuh & Drawer Pengaturan
│   └── js/                  # Modul JavaScript ES Modules (100% CSP-compliant)
│       ├── main.js          # Orkestrator & pintasan keyboard
│       ├── storage.js       # Wrapper chrome.storage.local + fallback lokal
│       ├── db.js            # IndexedDB untuk upload video/gambar kustom
│       ├── wallpaper.js     # Engine video, kanvas prosedural, & auto-pause
│       ├── bookmarks.js     # Bilah bookmark kiri (hover, pin, filter, scroll)
│       ├── search.js        # Mesin pencari & deteksi URL langsung
│       ├── shortcuts.js     # Quick Launch Dock & AI Hub kustom
│       ├── planner.js       # Kegiatan harian, rutinitas, & modal planner
│       ├── prayer.js        # Jadwal sholat MyQuran v2, cache, & countdown
│       ├── clock.js         # Jam tabular-nums, tanggal, & sapaan
│       ├── settings.js      # Drawer pengaturan & ekspor/impor JSON
│       └── icons.js         # Koleksi ikon SVG inline (tanpa CDN)
├── Live_WP/                 # Koleksi live wallpaper lokal pengguna (opsional)
├── scripts/
│   ├── generate-icons.py    # Generator ikon PNG anti-aliased (Python stdlib)
│   └── package-cws.ps1      # Skrip build ZIP ringan siap Chrome Web Store
├── docs/
│   ├── ARCHITECTURE.md      # Rancangan arsitektur & skema data
│   ├── DESIGN_SYSTEM.md     # Panduan visual, tata letak, & token tema
│   └── PUBLISHING_CWS.md    # Panduan publikasi ke Chrome Web Store
├── PRIVACY.md               # Kebijakan privasi (wajib untuk Chrome Web Store)
├── CHANGELOG.md             # Riwayat versi
├── CONTRIBUTING.md          # Panduan kontribusi
└── LICENSE                  # Lisensi MIT
```

---

## Packaging untuk Chrome Web Store

Untuk membuat paket `.zip` bersih dan ringan (tanpa file video berhak cipta pihak ketiga di `Live_WP/`, tanpa folder `docs/` maupun `.git/`):

```powershell
powershell -ExecutionPolicy Bypass -File scripts\package-cws.ps1
```

Lihat panduan lengkap persetujuan store, kebijakan aset, dan justifikasi izin di [docs/PUBLISHING_CWS.md](docs/PUBLISHING_CWS.md).

---

## Dokumentasi Tambahan

- [Rancangan Arsitektur & Skema Data](docs/ARCHITECTURE.md)
- [Sistem Desain & Tata Letak HUD](docs/DESIGN_SYSTEM.md)
- [Panduan Publikasi Chrome Web Store](docs/PUBLISHING_CWS.md)
- [Kebijakan Privasi](PRIVACY.md)
- [Riwayat Perubahan](CHANGELOG.md)

## Lisensi

Dirilis di bawah [Lisensi MIT](LICENSE).
