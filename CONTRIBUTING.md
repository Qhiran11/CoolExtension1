# Panduan Kontribusi — AuraTab

Terima kasih tertarik berkontribusi pada **AuraTab**! Berikut standar teknis agar ekstensi tetap cepat, bersih, dan mematuhi kebijakan Chrome Web Store Manifest V3.

## Prinsip Pengembangan
1. **Zero Build Step & Zero External CDN**: Gunakan HTML5, CSS modern (modular), dan Vanilla JavaScript (ES Modules) murni tanpa skrip/font eksternal yang melanggar CSP atau gagal saat offline.
2. **Strict Manifest V3 CSP**: Jangan gunakan `eval()`, `new Function()`, inline `<script>`, atau atribut event handler inline (`onclick="..."`).
3. **Least-Privilege Permissions**: Jangan menambahkan izin baru di `manifest.json` tanpa alasan kuat dan pembaruan pada `PRIVACY.md`.
4. **Offline-First & Hemat Daya**: Setiap fitur jaringan harus punya cache/fallback offline, dan setiap animasi berat harus menghormati `document.hidden` serta `prefers-reduced-motion`.

## Alur Kontribusi
1. Buat branch fitur baru dari `main` (`feat/nama-fitur` atau `fix/nama-bug`).
2. Uji langsung di Chrome via `chrome://extensions/` → **Load unpacked** → **Reload**.
3. Pastikan tidak ada error di DevTools Console pada resolusi `1366×768` dan `1920×1080`.
4. Jika mengubah aset ikon, regenerasi PNG lewat `python scripts/generate-icons.py`.
5. Perbarui `CHANGELOG.md` atau dokumentasi di `docs/` bila ada perubahan arsitektur.
