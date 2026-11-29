# Portal pelanggan & langganan

Diterapkan dari dokumen "Implementasi Portal Pelanggan & Langganan", disesuaikan dengan kondisi repo (lihat "Penyimpangan dari dokumen").

## Yang ada
- **Pelanggan** (`/portal/*`, React, tidak diindeks): daftar, verifikasi email, masuk, lupa/atur ulang sandi, katalog paket, pesan paket, status pesanan, langganan & periode, tagihan, pemakaian bulanan dengan batas paket.
- **Admin** (`/admin/`, grup menu *Langganan*): Pelanggan, Paket (harga & batas), Pesanan (setujui/tolak), Langganan (aktifkan/tangguhkan/tagih perpanjangan/berhenti), Tagihan (catat pembayaran/batalkan), Pemakaian (pantau & isi). Kartu KPI di Ringkasan: pelanggan aktif, langganan aktif, MRR, pesanan menunggu, tagihan belum lunas/lewat tempo, pelanggan mendekati batas.
- **API**: `worker/customer.ts` (`/api/customer/*` dan aksi admin). Hak akses admin: grup `billing` (admin rwd, viewer r, editor tidak ada). Semua aksi tercatat di `activity_logs`.

## Alur
1. Daftar → Worker memverifikasi Turnstile, membuat akun Auth lewat Auth Admin API (`generate_link`), menyimpan `customers` (`pending_verification`), mengirim email verifikasi via Brevo → tautan `/portal/verify` → `active`.
2. Pelanggan memilih paket → `orders` (`pending_review`). Harga dibaca dari `plans`, bukan browser.
3. Admin **Setujui** → langganan `pending` + tagihan `issued` (jatuh tempo 7 hari). Paket Rp0 (bila admin membuatnya) langsung aktif tanpa tagihan. Paket `quote_only` wajib diisi nominal oleh admin.
4. Admin **Catat pembayaran** (manual/transfer, referensi unik mencegah pencatatan ganda). Saat tagihan lunas, langganan aktif 1 bulan (atau diperpanjang untuk tagihan perpanjangan). Aktivasi hanya terjadi sekali.
5. Perpanjangan: admin menekan **Tagih perpanjangan** → tagihan periode berikutnya → dibayar → periode diperpanjang.

## Penyimpangan dari dokumen (sengaja)
- **Sign-up publik Supabase tetap mati** (docs/OPERASIONAL.md). Akun dibuat Worker dengan Auth Admin API, email verifikasi dikirim Worker (butuh `BREVO_API_KEY`; tanpa itu pendaftaran ditutup dengan pesan jelas) dan tautannya ke domain sendiri, jadi **tidak perlu** menambah Redirect URL di Supabase.
- **CAPTCHA Supabase aktif** → login pelanggan meneruskan token Turnstile ke Supabase persis seperti login admin. Pendaftaran/lupa sandi/kirim ulang diverifikasi Worker (action `register`/`recover`/`resend`).
- **Harga mengikuti katalog 2026** (PDF "Katalog Layanan & Daftar Harga — Revisi 2026"; `shared/katalog.ts` dan `shared/katalog2026.ts`): Cloud Lite Rp75.000, Business Rp299.000, Advanced Rp499.000, Dedicated mulai Rp750.000, pemeliharaan Rp250.000/500.000/1.000.000 per bulan. Diterapkan ke database lewat `supabase/migrations/20261130_001_katalog_2026_plans.sql`. Shared Hemat/Pro dibayar tahunan di muka sehingga tidak ada di portal bulanan. Ubah di admin → Paket.
- Kuota `visits`/`accounts` (30.000/500 dan 100.000/2.000) diambil dari dokumen sebagai target penjualan yang bisa diubah. Kuota `database_bytes`/`storage_bytes` (500 MB/3 GB dan 1 GB/10 GB) mengikuti katalog 2026. Pemberitahuan pemakaian memakai ambang 70/85/100% (katalog menjanjikan pemberitahuan pada 80%, jadi pelanggan sudah diberi tahu sebelum 80%).
- Audit memakai `activity_logs` yang sudah ada (tidak ada tabel `audit_events`). `subscription_items` (add-on) belum dibuat. `payments` dan `usage_events` ditambahkan.
- `subscriptions.amount_monthly` (snapshot) menjadi dasar MRR, agar perubahan harga paket tidak mengubah riwayat.
- Status tagihan "lewat jatuh tempo" **diturunkan saat dibaca** (kolom tidak diubah). Status **langganan** (`past_due`, `suspended`, `cancelled`, `expired`) diubah cron harian, lihat bagian *Siklus langganan otomatis*.

## Pasang
1. Supabase → SQL Editor: jalankan `supabase/migrations/20261128_001_customer_portal_billing.sql` (sesudah `schema.sql`), lalu `20261129_001_billing_lifecycle.sql`, lalu `20261130_001_katalog_2026_plans.sql` (menyamakan paket dengan katalog 2026). Cek hasilnya di tab Paket.
2. `BREVO_API_KEY` (secret), pengirim `NOTIFY_FROM` sudah terdaftar/terverifikasi di Brevo. Turnstile site key/secret sudah dipakai form kontak.
3. `wrangler.jsonc` sudah menambah `RATE_LIMITER_REG` (5/mnt), `RATE_LIMITER_CLOGIN` (8/mnt), `RATE_LIMITER_CUSTOMER` (120/mnt). Pastikan *Allow new users to sign up* tetap **mati**.
4. `npm run check:release && npm run build && npx wrangler deploy --dry-run`, lalu deploy.
5. Uji: daftar akun tes → verifikasi → pesan paket → admin setujui → catat pembayaran → langganan aktif.

## Siklus langganan otomatis (worker/lifecycle.ts)
Migration tambahan: `supabase/migrations/20261129_001_billing_lifecycle.sql` (kolom `suspended_at`, tabel `usage_alerts`, fungsi `usage_apply_batch`, indeks). Jalankan sesudah migration 20261128.
Cron harian `0 20 * * *` UTC (03:00 WIB, `wrangler.jsonc` → `triggers.crons`). Tombol **Jalankan pemeriksaan langganan** di dasbor admin menjalankan hal yang sama (admin saja, tercatat di log audit). Semua langkah idempoten.
1. Langganan gratis: periode diperpanjang otomatis tanpa tagihan.
2. Tagihan perpanjangan terbit `BILLING_RENEW_LEAD_DAYS` (7) hari sebelum periode berakhir; tepat satu per periode (tidak dibuat ulang bila sudah ada, termasuk yang dibatalkan admin) + email ke pelanggan.
3. `active → past_due` bila ada tagihan belum lunas lewat jatuh tempo.
4. `→ suspended` setelah masa tenggang `BILLING_GRACE_DAYS` (7); alasan diawali `otomatis:` + email. Saat tagihan dilunasi, langganan yang ditangguhkan OTOMATIS aktif lagi; penangguhan manual admin tidak.
5. `cancel_at_period_end` dijalankan: `cancelled` saat periode berakhir, tagihan belum dibayar dibatalkan.
6. Ditangguhkan otomatis lebih dari `BILLING_EXPIRE_DAYS` (30; `0` = nonaktif) → `expired`.
7. `usage_events` dihapus setelah 90 hari.
8. Peringatan pemakaian 70/85/100% dikirim ke `NOTIFY_TO` sekali per ambang per bulan (hanya ke admin).
Batas subrequest Cloudflare (Free: 50) dijaga lewat anggaran `BILLING_MAX_CALLS` (45). Bila habis, sisanya diproses eksekusi berikutnya (hasil `truncated: true`). Naikkan nilainya bila memakai paket Workers berbayar.

## Pemakaian terukur (POST /api/usage/ingest)
Server-ke-server, bukan dari browser. Header `Authorization: Bearer <USAGE_INGEST_SECRET>` (secret, minimal 24 karakter; tanpa itu endpoint mati/503).
`{"events":[{"customer_id":"<uuid>","metric_key":"requests","quantity":120,"idempotency_key":"app1-2026-11-29T10"}]}` (1–100 event).
- Metrik penjumlahan `requests`, `visits`, `egress_bytes`: `idempotency_key` WAJIB (8–100 karakter) agar kiriman ulang tidak terhitung dua kali.
- Metrik nilai-saat-ini `storage_bytes`, `database_bytes`, `accounts`, `active_users`: menggantikan nilai bulan berjalan.
- Bulan ditentukan server (Asia/Jakarta). Aplikasi pelanggan yang mengirim harus tahu `customer_id`-nya; pemakaian Cloudflare/Supabase tingkat akun tidak otomatis terpetakan ke pelanggan.

## Belum dikerjakan (butuh keputusan/integrasi)
Payment gateway & webhook; pelanggan membatalkan sendiri; pemetaan otomatis domain→pelanggan untuk menghitung `requests`; ekspor CSV, tren 6–12 bulan, top 10 pemakaian; ringkasan pemakaian masih membaca maks. 1.000 baris/bulan; notifikasi admin untuk pesanan baru; pajak; add-on (`subscription_items`). Dashboard lama tetap memakai 200 baris terbaru; KPI langganan dihitung di database (view `billing_kpi`).

## Alur pemesanan & pembayaran manual
1. Pelanggan daftar di `/portal/register`, verifikasi email, lalu masuk.
2. Pilih paket. Harga pasti → tagihan langsung terbit. Paket "mulai dari", penawaran khusus, atau Rp0 → ditinjau admin (tab Pesanan).
3. Transfer ke rekening di `shared/billing.ts` (`BANK`).
4. Konfirmasi: unggah bukti di menu Tagihan, atau chat WhatsApp / Telegram.
5. Admin cek mutasi rekening, lalu Terima di tab **Bukti bayar** (jalur unggah) atau **Catat pembayaran** di tab Tagihan langganan (jalur chat). Tagihan lunas = langganan aktif.

Wajib: jalankan `supabase/migrations/20261201_001_payment_proofs.sql` sebelum deploy. Bukti disimpan privat di R2 (`proofs/`).
