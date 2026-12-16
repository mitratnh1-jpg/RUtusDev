# Editor konten & Prompt Studio

## Editor Markdown (`web/src/admin/MdEditor.tsx`)
Dipakai untuk deskripsi layanan, isi proyek, dan isi artikel.
- Toolbar: judul H2/H3, tebal, miring, kode, daftar, daftar bernomor, kutipan, tabel, garis, tautan, gambar.
- Pintasan: Ctrl+B, Ctrl+I, Ctrl+K.
- Mode Tulis / Pratinjau / Berdampingan; jumlah kata dan perkiraan waktu baca.
- Panel **Kerangka** (`kerangka.ts`): panduan, perbandingan, studi kasus, rilis, dan proyek.
- Panel **Gaya** (`shared/gayaTulis.ts`): menandai klise ("solusi terbaik", "era digital", …) dan tanda seru/em dash berlebihan.
- **Gambar**: pilih dari Media atau unggah langsung (wajib isi teks alternatif). Disisipkan sebagai
  `![alt](uploads/<kunci>.webp "keterangan")` dan dirender jadi `<picture>` responsif dengan `loading="lazy"`.
- Batas isi 60.000 karakter (sebelumnya terpotong diam-diam di 20.000).

## Renderer (`shared/md.ts`)
Satu renderer untuk pratinjau admin dan halaman publik (`worker/pages.ts`), jadi tampilan selalu sama.
- Semua teks di-escape; HTML mentah tidak pernah dijalankan.
- Tautan hanya `http(s)://` atau path internal `/…` (bukan `//`). Tautan luar diberi `rel="noopener nofollow"`.
- Gambar hanya dari kunci media sendiri (`uploads/…`); URL gambar luar tampil sebagai teks.
- Judul H2–H4 mendapat `id` unik untuk tautan jangkar.

## Prompt Studio (admin → Konten Website → Prompt Studio)
1. Pilih jenis (artikel/proyek), isi brief: topik, audiens, kata kunci, tujuan, fakta pendukung, batasan.
2. **Salin prompt** lalu tempel di asisten AI pilihan Anda. Prompt melarang mengarang fakta/harga dan hanya
   mengizinkan tautan internal dari daftar layanan & halaman situs.
3. Tempel jawaban AI ke kotak impor. Format blok `@@ Judul`, `@@ Slug`, `@@ Ringkasan`, `@@ Isi`, dst.
   Nilai terlalu panjang dipotong dan dilaporkan; slug tidak valid dibuang; `[PERLU VERIFIKASI …]` ditandai.
4. **Buka sebagai draf** → formulir artikel/proyek terisi dengan status draft. Periksa sebelum terbit.

Tidak ada panggilan AI dari server: tidak memakai kuota Workers AI dan tidak ada kunci API yang tersimpan.

## Uji
`npm run test:konten` — escaping XSS, keamanan tautan, gambar, blok, format inline, id judul, impor, cek gaya.
