# Perubahan: halaman "Cara kerja & sistem layanan" (/cara-kerja)

Salin file-file di zip ini ke proyek (struktur folder sama), timpa yang lama. wrangler.jsonc dan env TIDAK disentuh.
Lalu `npm run build` (atau deploy seperti biasa). Tidak perlu migrasi database.

BARU
- worker/caraKerja.ts                 halaman /cara-kerja (dirender server, tanpa JS/database): alur 6 langkah, pilihan paket & hosting, struktur biaya, data/kode/garansi, FAQ + JSON-LD
- worker/caraKerjaSvg.ts              3 infografis sebagai teks SVG (disisipkan inline agar memakai font situs)
- web/public/infografis/*.svg         3 infografis yang sama sebagai berkas (tautan "Buka gambar ukuran penuh", bisa dicubit/zoom)

DIUBAH
- worker/pages.ts                     rute /cara-kerja, sitemap, tautan "Cara kerja" di navbar dan footer halaman server
- web/src/App.tsx                     tautan "Cara kerja" di navbar landing (pertama setelah Katalog layanan), footer, dan catatan di bawah paket
- worker/katalogPages.ts              tautan ke /cara-kerja di hub /layanan
- web/public/styles.css               gaya halaman (kelas ck-*) ditambahkan di akhir file; memakai token & gaya kartu halaman katalog

CATATAN ISI
- Angka di halaman ini mengikuti PDF "Katalog Layanan & Daftar Harga Revisi 2026" (mis. Cloud Business Rp299.000, Advanced Rp499.000, pemeliharaan Rp250.000/500.000/1.000.000).
- shared/katalog.ts dan worker/panduanCloud.ts MASIH memuat angka lama (Cloud Business Rp125.000, Advanced Rp200.000, pemeliharaan Rp75–350 rb). Samakan sebelum rilis agar halaman tidak saling bertentangan.
- Skema bayar 50/30/20 di halaman ini diambil dari PEMBAYARAN di shared/katalog.ts (sudah sama dengan PDF).
