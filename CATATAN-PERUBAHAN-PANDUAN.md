# Perubahan: panduan cloud hosting disamakan dengan Katalog 2026 + /cara-kerja masuk daftar artikel

Salin file di zip ini ke proyek (struktur folder sama), timpa yang lama. Tidak ada migrasi database, wrangler.jsonc dan env tidak disentuh.

HAPUS (gambar lama berisi harga lama, tidak dipakai lagi)
- web/public/artikel/cloud-hosting-pilihan-infrastruktur.webp  dan  -836.webp
- web/public/artikel/cloud-hosting-perbandingan.webp  dan  -836.webp

BARU
- shared/katalog2026.ts                 data harga & paket dari PDF Katalog Revisi 2026 (dipakai halaman panduan)
- shared/caraKerjaMeta.ts               judul/ringkasan/tanggal/sampul /cara-kerja (satu sumber untuk rute, /articles, landing)
- web/public/artikel/cara-kerja-ringkasan.webp (+ -836)   sampul artikel /cara-kerja

DIUBAH
- worker/panduanCloud.ts   isi halaman /jasa/jasa-pembuatan-website-aplikasi-cloud-hosting ditulis ulang: paket Shared Hemat/Pro, Cloud Lite/Business/Advanced/Dedicated, kuota, backup, daftar harga 3 kategori + layanan tambahan + pemeliharaan, promo vs normal, alur bayar 50/30/20, FAQ. Gambar: 3 infografis SVG baru (pilihan paket, struktur biaya, alur pemesanan) + sampul baru.
- shared/panduanMeta.ts    ringkasan & tanggal diperbarui
- web/public/artikel/cloud-hosting-ringkasan.webp (+ -836)   sampul baru (harga katalog 2026)
- worker/pages.ts          kartu /cara-kerja di daftar /articles (tepat di bawah panduan cloud)
- web/src/App.tsx          kartu /cara-kerja di bagian Artikel landing
- worker/caraKerja.ts      CARA_PATH kini dari shared/caraKerjaMeta.ts (perilaku sama)

CATATAN
- shared/katalog.ts (halaman /layanan/* dan kartu landing) MASIH memakai skema harga lama (mis. Cloud Business Rp125.000, Landing Page Basic Rp300–500 rb) dan belum disamakan dengan PDF 2026. Halaman panduan dan /cara-kerja sekarang mengikuti PDF, jadi dua bagian itu saling bertentangan sampai katalog.ts diperbarui.
- Angka hosting juga ada di worker/caraKerja.ts (HOSTING_SPEC); idealnya diganti memakai shared/katalog2026.ts agar tidak ada dua salinan.
- Kuota "kunjungan/bulan" dan "jumlah akun" dihapus dari panduan karena tidak ada di PDF 2026 (PDF hanya menyebut target pengguna bersamaan, database, file, email, dan backup).
