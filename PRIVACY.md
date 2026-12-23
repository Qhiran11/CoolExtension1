# Kebijakan Privasi — AuraTab

*Terakhir diperbarui: 23 Desember 2026*

**AuraTab — Live Wallpaper & Daily Hub** dirancang dengan prinsip **Privasi Utama (*Local-First*)**. Ekstensi ini tidak mengumpulkan, melacak, menjual, atau mengirimkan data pribadi pengguna ke server milik pengembang maupun pihak ketiga mana pun.

---

## 1. Data yang Disimpan Secara Lokal di Browser Anda

Seluruh data berikut disimpan secara lokal di perangkat Anda menggunakan `chrome.storage.local` dan `IndexedDB`, dan tidak pernah keluar dari browser Anda:
- **Preferensi Tampilan & Tema**: Pilihan tema aksen, pengaturan bilah bookmark, format jam, dan konfigurasi visual wallpaper.
- **Rencana Kegiatan & Planning**: Daftar kegiatan, rutinitas harian, catatan, dan status penyelesaian.
- **Pintasan Cepat**: Daftar situs dan asisten AI yang Anda tambahkan atau ubah.
- **Wallpaper Kustom**: File video (MP4/WebM) atau gambar yang Anda unggah sendiri disimpan hanya di `IndexedDB` lokal perangkat Anda.
- **Cache Jadwal Sholat**: Jadwal sholat harian yang telah diambil untuk kota pilihan Anda agar tetap dapat dilihat saat offline.

---

## 2. Penggunaan Izin (*Permissions*) Chrome

AuraTab hanya meminta izin minimum yang dibutuhkan agar fitur berjalan:
- **`storage`**: Menyimpan preferensi pengguna, daftar kegiatan, pintasan cepat, dan cache jadwal sholat secara lokal.
- **`bookmarks`**: Membaca struktur bookmark Chrome Anda secara *read-only* untuk menampilkannya di bilah aplikasi samping kiri. AuraTab tidak mengubah, menghapus, atau mengirimkan daftar bookmark Anda ke mana pun.
- **`favicon`**: Mengambil ikon situs (favicon) secara lokal melalui API bawaan Chrome (`/_favicon/`) untuk ditampilkan pada bilah bookmark dan pintasan cepat.
- **Host Permission `https://api.myquran.com/*`**: Hanya digunakan ketika widget **Jadwal Sholat** aktif untuk mengambil jadwal sholat harian berdasarkan ID kota yang dipilih pengguna dan untuk fitur pencarian nama kota Indonesia.

---

## 3. Permintaan Jaringan Eksternal

Ketika widget Jadwal Sholat aktif, AuraTab hanya mengirimkan permintaan `GET` anonim ke API publik `https://api.myquran.com/v2/sholat/...` dengan parameter **ID kota** dan **tanggal hari ini**. Tidak ada cookie, akun pengguna, riwayat penelusuran, maupun informasi pengenal pribadi yang dikirimkan. Anda juga dapat menonaktifkan widget Jadwal Sholat kapan saja melalui menu **Pengaturan → Tampilan**.

---

## 4. Analitik & Pelacakan

AuraTab **tidak menggunakan** Google Analytics, skrip pelacakan, iklan, ataupun kode jarak jauh (*remote code*). Seluruh aset skrip, gaya, dan ikon SVG dibundel langsung di dalam paket ekstensi.

---

## 5. Kontrol Pengguna & Penghapusan Data

Anda dapat:
- Mengekspor atau mengimpor data Anda kapan saja melalui **Pengaturan → Data**.
- Menghapus file wallpaper kustom atau mereset seluruh pengaturan ke bawaan dari menu **Pengaturan**.
- Menghapus ekstensi dari `chrome://extensions/` untuk menghapus seluruh penyimpanan lokal secara permanen.
