# Panduan Publikasi ke Chrome Web Store — AuraTab

Dokumen ini merangkum seluruh langkah dan persyaratan agar **AuraTab** lolos peninjauan Chrome Web Store (CWS) dengan mulus.

---

## 1. Catatan Penting Hak Cipta & Ukuran Paket

> **Penting**: Folder `Live_WP/` berisi video wallpaper pribadi berukuran total >150 MB yang mengandung karakter berhak cipta pihak ketiga (Naruto, Spider-Man, Iron Man, Matrix). **Jangan menyertakan video pihak ketiga tersebut dalam paket ZIP publik Chrome Web Store** untuk menghindari penolakan DMCA/trademark.

AuraTab sudah dirancang khusus agar tetap memukau di versi publik CWS:
1. Skrip `scripts/package-cws.ps1` secara default **mengecualikan** `Live_WP/`, `.git/`, `docs/`, dan `scripts/` sehingga ukuran ZIP hanya **< 100 KB**!
2. Di versi publik CWS, ekstensi otomatis menggunakan **4 tema Aura Prosedural Canvas 60fps** orisinal sebagai default, dan pengguna bebas mengunggah video MP4/WebM atau gambar 4K milik mereka sendiri lewat **Pengaturan → Wallpaper (IndexedDB)**.

---

## 2. Cara Membuat Paket ZIP Siap Upload

Jalankan perintah berikut dari root proyek:

```powershell
# Paket ringan & bersih siap upload ke Chrome Web Store
powershell -ExecutionPolicy Bypass -File scripts\package-cws.ps1
```

File hasil akan tersimpan di `dist/auratab-cws-v2.0.0.zip`.

*(Opsional: jika ingin membuat arsip cadangan pribadi yang ikut menyertakan koleksi `Live_WP/`, tambahkan flag `-IncludeLocalWallpapers`.)*

---

## 3. Daftar Justifikasi Izin (*Permission Justifications*) untuk Formulir CWS

Saat mengisi tab **Privacy** di Chrome Web Store Developer Dashboard, Anda dapat menggunakan penjelasan berikut:

- **Single Purpose Description**:
  > Mengganti halaman New Tab Chrome menjadi dashboard personal bergaya glassmorphism dengan dukungan live wallpaper lokal/prosedural, bilah samping bookmark, perencana kegiatan harian, dan jadwal sholat opsional.
- **`storage`**:
  > Menyimpan preferensi tampilan, tema, pintasan cepat, daftar kegiatan harian, dan cache jadwal sholat secara lokal di perangkat pengguna.
- **`bookmarks`**:
  > Membaca daftar bookmark browser pengguna secara read-only untuk menampilkannya sebagai bilah aplikasi vertikal yang dapat diperluas pada halaman New Tab.
- **`favicon`**:
  > Menampilkan ikon situs (favicon) secara lokal melalui API bawaan Chrome (`/_favicon/`) untuk bookmark dan pintasan cepat pengguna.
- **`host_permissions` (`https://api.myquran.com/*`)**:
  > Mengambil jadwal waktu sholat harian dan pencarian nama kota Indonesia dari API publik MyQuran v2 ketika widget Jadwal Sholat diaktifkan oleh pengguna.
- **Remote Code**: Pilih **No, I am not using remote code** (semua JS, CSS, dan SVG lokal 100%).
- **Privacy Policy URL**: Publikasikan file `PRIVACY.md` di repositori GitHub publik Anda lalu masukkan URL-nya.

---

## 4. Daftar Aset Promosi yang Perlu Disiapkan di CWS Dashboard

Sebelum menekan **Submit for Review**, siapkan aset grafis berikut:
- [x] **Store Icon (`128×128 px`)**: Sudah tersedia di `assets/icons/icon-128.png`.
- [ ] **Screenshots (`1280×800 px`, minimal 1, ideal 3–5 gambar)**:
  1. Tampilan utama New Tab (tema Ember Gold + bilah bookmark ringkas + HUD kegiatan & sholat).
  2. Bilah bookmark kiri saat diperluas (*expanded*) + pencarian filter aktif.
  3. Modal Perencana Kegiatan & Planning harian.
  4. Drawer Pengaturan Wallpaper & Tema Aksen.
- [ ] **Small Promo Tile (`440×280 px`)**: Banner logo AuraTab dengan latar dark glassmorphism.
- [ ] **Marquee Promo Tile (`1400×560 px`, opsional)**: Untuk peluang tampil di halaman utama CWS.
