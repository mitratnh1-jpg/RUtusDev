# Penyamaan harga & sistem dengan "Katalog Layanan & Daftar Harga — Revisi 2026"

Aturan: yang bertentangan dengan PDF diubah; yang lebih lengkap dari PDF dibiarkan.

## Berkas yang diubah
- shared/katalog.ts — data kartu landing, halaman /layanan/*, chatbot, opsi formulir. Seluruh harga, nama paket, hosting minimum, cakupan, jatah pemeliharaan, skema 50/30/20 (teks baru), alur 6 langkah, ketentuan promo/harga normal 2×, pengakhiran dini, kepemilikan data/kode, dan garansi 30 hari mengikuti PDF.
- shared/siteFacts.ts — paket Mulai/Studio/Custom dan biaya berulang.
- shared/chatFaq.ts, worker/chat.ts — jawaban/pengetahuan chatbot (harga promo vs normal, alur pemesanan 6 langkah, ketentuan, Rp225.000/jam).
- worker/katalogPages.ts — teks "Yang perlu Anda ketahui" dan judul bagian (tidak lagi menyebut cloud berbayar "hanya jika perlu", ditambah aturan harga promo).
- shared/katalog2026.ts, docs/PORTAL.md, CATATAN-PERUBAHAN-CARA-KERJA.md, CATATAN-PERUBAHAN-PANDUAN.md — komentar/dokumen disesuaikan.
- supabase/migrations/20261130_001_katalog_2026_plans.sql (BARU) — paket langganan di database.

## Perubahan harga utama (lama → katalog 2026)
- Landing Page Basic Rp300–500 rb → Landing Page Starter mulai Rp375.000; Business mulai Rp750.000; Company Profile mulai Rp1.250.000; Pro mulai Rp1.750.000; Katalog Produk mulai Rp1.750.000.
- Website dinamis: Blog Rp2 jt, Sekolah Rp2,5 jt, Dynamic Basic/Business/Professional mulai Rp2 jt/3,5 jt/5 jt (rentang lama sampai Rp8 jt dihapus).
- Toko online: Starter mulai Rp2,5 jt, Business Rp4,5 jt, Professional Rp8 jt, Custom Rp25 jt. Add-on lama per fitur diganti layanan tambahan katalog.
- Aplikasi: absensi Rp4 jt, pendaftaran Rp4,5 jt, inventaris & stok Rp5 jt, keuangan/CRM/bengkel Rp7,5 jt, sistem sekolah Rp10 jt, LMS Rp12,5 jt, custom mulai Rp20 jt.
- Hosting: Cloud Basic Rp0 dihapus; Shared Hemat Rp35.000, Shared Pro Rp65.000, Cloud Lite Rp75–99 rb, Business Rp299.000 (lama 125.000), Advanced Rp499.000 (lama 200.000), Dedicated mulai Rp750.000 + server (lama 350.000).
- Pemeliharaan: Rp75–350 rb → Rp250.000 / 500.000 / 1.000.000 per bulan dengan jatah 1/2/4 jam; di luar jatah Rp225.000/jam.
- Layanan tambahan: modul Rp1,5 jt, integrasi Rp1,5–2,5 jt, PWA Rp3,5 jt, impor data Rp500.000, pelatihan Rp300.000 (domain/DNS, migrasi, audit keamanan lama dihapus karena tidak ada di PDF).

## Dibiarkan karena lebih lengkap dari PDF (silakan putuskan)
- Contoh fitur per tingkat kompleksitas di halaman aplikasi (labelnya disesuaikan agar tidak lagi berarti "rentang harga").
- Garansi poin B: penanganan insiden keamanan tanpa biaya bila akibat kesalahan penyedia (PDF hanya memuat garansi fungsi 30 hari).
- Kuota visits/accounts pada paket Cloud di database.
- Peringatan pemakaian pada 70/85/100% (PDF: pemberitahuan pada 80%; batasan di database mengunci nilai 70/85/100).
- Halaman landing STEPS (4 tahap pembangunan) tetap; alur pemesanan 6 langkah ditambahkan di chatbot dan /layanan/ketentuan.

## Perlu tindakan Anda
1. Jalankan supabase/migrations/20261130_001_katalog_2026_plans.sql di Supabase SQL Editor (harga lama di tabel plans tidak otomatis berubah).
2. Infografis SVG di web/public/infografis dan worker/caraKerjaSvg.ts tidak diubah (sudah memakai angka PDF).
3. `npm run check:release && npm run build`, lalu deploy.
