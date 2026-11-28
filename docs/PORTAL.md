# Portal pelanggan & langganan

Diterapkan dari dokumen "Implementasi Portal Pelanggan & Langganan", disesuaikan dengan kondisi repo (lihat "Penyimpangan dari dokumen").

## Yang ada
- **Pelanggan** (`/portal/*`, React, tidak diindeks): daftar, verifikasi email, masuk, lupa/atur ulang sandi, katalog paket, pesan paket, status pesanan, langganan & periode, tagihan, pemakaian bulanan dengan batas paket.
- **Admin** (`/admin/`, grup menu *Langganan*): Pelanggan, Paket (harga & batas), Pesanan (setujui/tolak), Langganan (aktifkan/tangguhkan/tagih perpanjangan/berhenti), Tagihan (catat pembayaran/batalkan), Pemakaian (pantau & isi). Kartu KPI di Ringkasan: pelanggan aktif, langganan aktif, MRR, pesanan menunggu, tagihan belum lunas/lewat tempo, pelanggan mendekati batas.
- **API**: `worker/customer.ts` (`/api/customer/*` dan aksi admin). Hak akses admin: grup `billing` (admin rwd, viewer r, editor tidak ada). Semua aksi tercatat di `activity_logs`.

## Alur
1. Daftar → Worker memverifikasi Turnstile, membuat akun Auth lewat Auth Admin API (`generate_link`), menyimpan `customers` (`pending_verification`), mengirim email verifikasi via Brevo → tautan `/portal/verify` → `active`.
2. Pelanggan memilih paket → `orders` (`pending_review`). Harga dibaca dari `plans`, bukan browser.
3. Admin **Setujui** → langganan `pending` + tagihan `issued` (jatuh tempo 7 hari). Paket Rp0 langsung aktif tanpa tagihan. Paket `quote_only` wajib diisi nominal oleh admin.
4. Admin **Catat pembayaran** (manual/transfer, referensi unik mencegah pencatatan ganda). Saat tagihan lunas, langganan aktif 1 bulan (atau diperpanjang untuk tagihan perpanjangan). Aktivasi hanya terjadi sekali.
5. Perpanjangan: admin menekan **Tagih perpanjangan** → tagihan periode berikutnya → dibayar → periode diperpanjang.

## Penyimpangan dari dokumen (sengaja)
- **Sign-up publik Supabase tetap mati** (docs/OPERASIONAL.md). Akun dibuat Worker dengan Auth Admin API, email verifikasi dikirim Worker (butuh `BREVO_API_KEY`; tanpa itu pendaftaran ditutup dengan pesan jelas) dan tautannya ke domain sendiri, jadi **tidak perlu** menambah Redirect URL di Supabase.
- **CAPTCHA Supabase aktif** → login pelanggan meneruskan token Turnstile ke Supabase persis seperti login admin. Pendaftaran/lupa sandi/kirim ulang diverifikasi Worker (action `register`/`recover`/`resend`).
- **Harga mengikuti katalog situs** (`shared/katalog.ts`: Business Rp125.000, Advanced Rp200.000, Dedicated mulai Rp350.000), bukan angka usulan dokumen (150.000/275.000/500.000). Ubah di admin → Paket.
- Kuota `visits`/`accounts` (30.000/500 dan 100.000/2.000) diambil dari dokumen sebagai target penjualan yang bisa diubah; katalog situs sendiri tidak menyebut angka.
- Audit memakai `activity_logs` yang sudah ada (tidak ada tabel `audit_events`). `subscription_items` (add-on) belum dibuat. `payments` dan `usage_events` ditambahkan.
- `subscriptions.amount_monthly` (snapshot) menjadi dasar MRR, agar perubahan harga paket tidak mengubah riwayat.
- Status "lewat jatuh tempo" **diturunkan saat dibaca**; tidak ada cron yang mengubah status atau menangguhkan otomatis.

## Pasang
1. Supabase → SQL Editor: jalankan `supabase/migrations/20261128_001_customer_portal_billing.sql` (sesudah `schema.sql`). Cek seed di tab Paket.
2. `BREVO_API_KEY` (secret), pengirim `NOTIFY_FROM` sudah terdaftar/terverifikasi di Brevo. Turnstile site key/secret sudah dipakai form kontak.
3. `wrangler.jsonc` sudah menambah `RATE_LIMITER_REG` (5/mnt), `RATE_LIMITER_CLOGIN` (8/mnt), `RATE_LIMITER_CUSTOMER` (120/mnt). Pastikan *Allow new users to sign up* tetap **mati**.
4. `npm run check:release && npm run build && npx wrangler deploy --dry-run`, lalu deploy.
5. Uji: daftar akun tes → verifikasi → pesan paket → admin setujui → catat pembayaran → langganan aktif.

## Belum dikerjakan (butuh keputusan/integrasi)
Payment gateway & webhook; cron (tagihan otomatis, grace period, `past_due`, penangguhan, notifikasi 70/85/100%); pelanggan membatalkan sendiri; metering otomatis per tenant (kini diisi admin lewat tab Pemakaian; ringkasan membaca maks. 1.000 baris/bulan); ekspor CSV; notifikasi admin untuk pesanan baru; pajak; retensi `usage_events`. Dashboard lama tetap memakai 200 baris terbaru; KPI langganan dihitung di database (view `billing_kpi`).
