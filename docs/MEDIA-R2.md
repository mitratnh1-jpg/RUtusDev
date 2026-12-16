# Media & R2: kompresi, dedupe, cache

## Alur unggah gambar (admin → Media, atau tombol Gambar di editor)
1. Peramban mengecilkan gambar dulu (`web/src/imgPack.ts`): sisi terpanjang maks. 1600 px, diubah ke WebP
   (fallback JPEG), kualitas turun bertahap 0,82 → 0,58 sampai ±250 KB. EXIF/GPS ikut terbuang karena digambar ulang di canvas.
   GIF tidak diubah (bisa beranimasi). Berkas asli boleh sampai 40 MB; yang dikirim ke server maks. 5 MB.
2. Worker (`POST /api/admin/media`) memeriksa ukuran dan *magic bytes* (PNG/JPEG/WebP/GIF), bukan hanya Content-Type.
3. Kunci objek = `uploads/<SHA-256 isi berkas dalam format UUID>.<ext>`. Unggah gambar yang sama dua kali →
   baris lama dikembalikan (HTTP 200), tidak ada objek baru di R2.
4. Bila simpan ke database gagal, objek R2 dihapus lagi supaya tidak ada berkas yatim.

Bukti bayar di portal juga dikompres (1800 px, ±450 KB, kualitas lebih tinggi agar nominal tetap terbaca). PDF tidak diubah (maks. 5 MB).

## Penyajian `/media/<kunci>`
- Hanya GET/HEAD, hanya kunci `uploads/…` (bukti bayar tidak pernah disajikan publik).
- `?w=320|480|640|960|1280|1600|1920` → AVIF/WebP lewat binding `IMAGES` (kualitas 80) sesuai header `Accept`.
- Semua varian, termasuk berkas asli, disimpan di Cache API (`caches.default`), jadi R2 Class B dan transformasi
  hanya dipakai saat cache kosong di lokasi tersebut.
- `Cache-Control: public, max-age=31536000, immutable` + `ETag`; `If-None-Match` dijawab 304 tanpa body.
  Aman karena nama kunci tidak pernah dipakai ulang untuk isi lain.
- 404 diberi `no-store` agar tidak tersimpan.

## Hapus media
Baris database dihapus dulu (gagal → 502, R2 tidak disentuh), lalu objek R2, lalu semua varian cache di lokasi itu.
Lokasi Cloudflare lain bisa masih menyajikan salinan sampai cachenya kedaluwarsa; gunakan purge zona bila perlu segera hilang.

## Catatan
- Media lama (kunci UUID acak) tetap berlaku; formatnya sama sehingga lolos validasi.
- Tidak ada migrasi database yang diperlukan.
