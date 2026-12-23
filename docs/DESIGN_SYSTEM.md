# Sistem Desain — AuraTab v2.1

## 1. Filosofi Visual: Wallpaper-First & Ultra-Ringan
AuraTab v2.1 mengedepankan **objek utama pada Live Wallpaper** dengan panel kaca yang sangat transparan, ringkas, dan menyatu dengan latar belakang:
- **Whisper-Thin Blended Glass**: Panel default hanya menggunakan tint gelap `22%` (`--menu-opacity: 0.22`) dengan `blur(6px)` ringan, garis batas tipis `rgba(255,255,255,0.09)`, serta *text-shadow* halus agar teks tetap tajam di atas bagian video yang terang.
- **Optimasi GPU Compositor**: Tidak ada `backdrop-filter` pada setiap ikon tile individual dan tidak ada animasi `filter: blur()` langsung pada elemen `<video>` 4K. Tersedia juga **Mode Ultra Ringan** (`0px` blur) untuk penggunaan GPU minimal.

---

## 2. Tiga Mode Tata Letak Adaptif (`data-layout` / Tombol `L`)

### Mode 1: Meluas (`spread`) — Default untuk Objek Wallpaper di Tengah
- **Kiri (Atas–Bawah, kompak)**: Bilah Bookmark satu kolom (`46px`, opsional rapat tepi `0px`) tepat di atas kartu **Rencana Hari Ini** (maksimal **2 item**, lebar `228px`).
- **Tengah Bawah**: Search Bar & Quick Launch Dock diturunkan rendah di bagian bawah (`bottom: 14px`) sehingga ~80% area tengah-atas layar bebas sepenuhnya.
- **Kanan Bawah**: **Jadwal Sholat vertikal meninggi** (`204px`) langsung di atas **Jam & Tanggal** kompak.
- **Pojok Kanan Atas**: *Configuration bar* mikro (`top: 7px; right: 7px`, opacity `48%` saat diam → `100%` saat hover).

### Mode 2: Menu Kiri (`left`) — Untuk Objek Wallpaper di Sisi Kanan
Seluruh HUD (*Bookmark Rail* di tepi paling kiri + kolom *Jam, Search, Dock, Rencana, Sholat* tepat di sampingnya) merapat ke sisi kiri (~25% lebar layar), menyisakan ~75% sisi tengah–kanan terbuka bersih.

### Mode 3: Menu Kanan (`right`) — Untuk Objek Wallpaper di Sisi Kiri
Cermin simetris dari Mode Kiri di tepi kanan layar — dengan bilah bookmark meluas ke arah **kiri** saat *hover* atau *pin*, menyisakan ~75% sisi kiri–tengah terbuka bersih.

---

## 3. Palet Tema Aksen (`tokens.css`)

| Tema | Warna Aksen Utama | Karakteristik |
| :--- | :--- | :--- |
| **Ember Gold** *(default)* | `#ffb84d` → `#ff7a18` | Hangat, energik (selaras dengan wallpaper Naruto/Api) |
| **Emerald** | `#34d399` → `#10b981` | Segar, cyber-tech (selaras dengan Matrix/AI) |
| **Crimson** | `#fb7185` → `#f43f5e` | Tegas, modern (selaras dengan Iron Man/Spider-Man) |
| **Astral Blue** | `#38bdf8` → `#6366f1` | Tenang, futuristik (selaras dengan Space/Minato) |
| **Frost Minimal** | `#e2e8f0` → `#94a3b8` | Monokrom netral, elegan untuk semua wallpaper |
