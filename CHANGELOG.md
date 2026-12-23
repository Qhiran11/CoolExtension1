# Changelog

Seluruh perubahan penting pada **AuraTab** dicatat pada file ini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/).

## [2.1.0] — 2026-12-23

### Ditambahkan
- **3 Mode Tata Letak Adaptif (Tombol `L` & Pengaturan)**:
  - **Meluas (*Spread*)**: Objek tengah wallpaper terbuka lebar; Bookmark + Rencana (2 item) tersusun atas–bawah di kiri, menu utama (Search + Dock) turun rendah di tengah bawah, Jadwal Sholat meninggi + Jam di kanan bawah.
  - **Menu Kiri (*Left*)**: Seluruh menu merapat ke sisi kiri (cocok untuk wallpaper dengan objek utama di sisi kanan).
  - **Menu Kanan (*Right*)**: Seluruh menu merapat ke sisi kanan dengan bilah bookmark meluas ke arah kiri (cocok untuk wallpaper dengan objek utama di sisi kiri).
- **Kontrol Transparansi & Kaca Menyatu Wallpaper**: Slider kegelapan panel menu (`6%–68%`, default `22%`), slider blur kaca (`0–14px`, default `6px`), dan opsi **Rapat ke Tepi Layar** untuk bilah bookmark.
- **Mode Split, Movable & Adjustable Size untuk Search Bar & Aplikasi (Tombol `E`)**:
  - Toggle **Menyatu** vs **Pisah Atas–Bawah** antara *(Welcome Word + Search Bar)* dan *(Application Dock)*.
  - Geser bebas ke posisi mana saja di layar dengan *magnetic center snap* + ubah lebar (`300–760px`) dan skala ukuran (`75%–135%`) langsung lewat *drag/resize handle* maupun slider di Pengaturan.
- **Mode Ultra Ringan (Optimasi GPU)**: Toggle khusus untuk mematikan `backdrop-filter` sepenuhnya demi performa maksimal di atas live wallpaper 4K.

### Diubah & Dioptimalkan
- **Performa GPU ~85–90% Lebih Ringan**: Menghapus `backdrop-filter: blur(18px) saturate(145%)` dari belasan elemen tile individual, mengganti animasi blur pada `<video>` saat fokus search dengan lapisan *scrim* opacity murni, menambahkan CSS `contain: layout style`, dan mengeliminasi penulisan DOM jam yang berulang setiap detik.
- **Tata Letak Lebih Ringkas & Fokus Wallpaper**: Memperkecil bilah bookmark dan kartu Rencana (dibatasi maksimal **2 kegiatan** di HUD), memperkecil *config bar* dan menggesernya rapat ke pojok kanan atas, serta menyusun kembali Jadwal Sholat secara vertikal meninggi dengan tampilan modern.

## [2.0.0] — 2026-12-23

### Ditambahkan
- **Identitas & Branding Baru (`AuraTab`)**: Ikon orisinal (`16/32/48/128 px` PNG + SVG) yang aman dari hak cipta dan siap untuk publikasi Chrome Web Store.
- **Bilah Bookmark Aplikasi Samping Kiri**: Desain satu kolom *floating glass rail* yang tampil ringkas hanya ikon, meluas halus saat *hover* atau disematkan (*Pin*), dilengkapi filter pencarian instan dan *viewport* scroll terukur (5–10 item).
- **Perencana Kegiatan & Planning Harian**: Menggantikan jadwal mata kuliah hardcoded dengan sistem agenda interaktif (*Hari Ini*, *Besok*, *Mendatang*, *Rutinitas Harian*), *progress bar*, prioritas, tambah cepat, dan modal *glassmorphism* penuh.
- **Mesin Live Wallpaper 3-Mode**: Mendukung koleksi lokal `Live_WP/`, unggah video/gambar pribadi via **IndexedDB**, dan 4 tema **Aura Prosedural Canvas 60fps** sebagai fallback ringan siap CWS, lengkap dengan **Auto-Pause** saat tab tidak aktif.
- **Drawer Pengaturan Lengkap**: 5 tema aksen (*Ember Gold*, *Emerald*, *Crimson*, *Astral Blue*, *Frost Minimal*), kontrol visual overlay/blur/kecepatan video, pencarian kota jadwal sholat Indonesia, toggle seluruh widget, dan **Backup/Restore JSON**.
- **Search Bar Multi-Engine & AI Hub**: Pemilih mesin pencari (Google, YouTube, DuckDuckGo, Bing, Perplexity), deteksi URL langsung, pintasan cepat yang bisa diedit, serta Mode Zen (`Z`).
- **Dokumentasi & Skrip Packaging**: `README.md`, `LICENSE`, `PRIVACY.md`, `CONTRIBUTING.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/PUBLISHING_CWS.md`, `scripts/generate-icons.py`, dan `scripts/package-cws.ps1`.

### Diperbaiki
- Memperbaiki layout `.container` (`145vh` lama yang rawan tumpang tindih) menjadi sistem zona HUD responsif bebas tabrakan.
- Memperbaiki efek blur latar saat fokus search bar (selektor CSS dan `transform-origin` yang sebelumnya rusak).
- Menambahkan caching harian dan penanganan error offline pada Jadwal Sholat, serta pembaruan otomatis saat pergantian hari tengah malam.
- Menghapus seluruh ketergantungan CDN eksternal (Google Fonts & Boxicons) agar 100% cepat dan bekerja penuh saat offline.
- Memangkas izin `manifest.json` berlebih (`nativeMessaging`, `tabs`, `file://*/*`) serta membersihkan file prototipe/sampah lama.

## [1.0.0] — 2025–2026 (Legacy `ChromeNaruto`)
- Prototipe awal halaman New Tab dengan latar video Naruto hardcoded, search bar Google, shortcut statis, jam digital, jadwal sholat ID `2813`, dan jadwal mata kuliah hardcoded.
