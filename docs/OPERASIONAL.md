# Operasional RUtusdev — Backup, Pemulihan, Checklist Rilis

## Backup otomatis (GitHub Actions)
Workflow `.github/workflows/backup.yml` berjalan tiap Minggu malam (bisa juga dijalankan manual lewat tab Actions → *Backup mingguan* → Run workflow):
dump database (terenkripsi gpg AES256) ke `db/` dan sinkron media R2 ke `media/` di bucket cadangan; dump lebih dari 90 hari dihapus.
Secrets yang harus dibuat tercantum di bagian atas file workflow. Catatan penting:
- Pakai connection string **Session pooler** Supabase (runner GitHub tidak mendukung IPv6).
- Taruh bucket cadangan di akun/penyedia **berbeda** dari produksi, dan buat kunci R2 produksi untuk workflow ini **read-only**.
- Simpan `BACKUP_PASSPHRASE` di password manager. Tanpa itu dump tidak bisa dipulihkan.
- Jalankan workflow manual sekali sebelum rilis dan pastikan file muncul di bucket. Jika workflow gagal, GitHub mengirim email ke pemilik repo.
- Dekripsi: `gpg --batch --pinentry-mode loopback --passphrase "$BACKUP_PASSPHRASE" -d rutusdev-YYYY-MM-DD.dump.gpg > db.dump`, lalu `pg_restore` seperti di bawah.

### Backup manual (cadangan tambahan)
**Database** (connection string ada di Supabase → Project Settings → Database):
    pg_dump "$SUPABASE_DB_URL" --no-owner --format=custom -f rutusdev-$(date +%F).dump
Simpan juga folder `supabase/` (SQL skema) di repository privat.

**Media R2**: sinkronkan bucket `rutusdev-media` ke penyimpanan lain, misalnya dengan rclone (S3-compatible endpoint R2).

## Pemulihan
1. Buat proyek Supabase baru → jalankan `supabase/schema.sql`.
2. Restore data: `pg_restore --no-owner -d "$SUPABASE_DB_URL" --data-only rutusdev-YYYY-MM-DD.dump`.
3. Buat ulang user admin (Supabase Auth) + baris `admin_profiles`.
4. Salin media ke bucket R2, perbarui `SUPABASE_URL`/secret di Worker, lalu `npm run deploy`.
**Uji pemulihan ke proyek terpisah minimal sekali per kuartal.**

## Notifikasi lead baru
Setiap lead yang masuk memicu notifikasi (tidak menunda respons form; kegagalan hanya muncul di `wrangler tail`):
- **Email (Brevo)**: di app.brevo.com buat API key (SMTP & API → API Keys) dan daftarkan/verifikasi pengirim atau domain `NOTIFY_FROM` (Senders, domains & dedicated IPs). Lalu `npx wrangler secret put BREVO_API_KEY` (atau tambah Secret `BREVO_API_KEY` di dashboard Worker), isi `NOTIFY_TO` (boleh beberapa alamat, pisah koma) dan `NOTIFY_FROM` di `wrangler.jsonc`.
- **Webhook** (untuk WhatsApp/Telegram/Slack lewat n8n, Make, Zapier, atau bot sendiri): `npx wrangler secret put NOTIFY_WEBHOOK_URL` (wajib https). Worker mengirim JSON `{ text, event: "lead.created", lead }`.
Keduanya boleh aktif bersamaan. Uji: kirim form di situs, cek inbox dan tab Prospek.

## Rate limit & login
- `wrangler.jsonc` memakai binding `ratelimits`: `RATE_LIMITER` (lead, 5/menit/IP) dan `RATE_LIMITER_ADMIN` (API admin, 120/menit/IP). Berlaku juga di `*.workers.dev`.
  Ubah angka `limit` bila perlu (`period` hanya 10 atau 60 detik). Tambahkan juga aturan WAF Rate Limiting untuk `/api/leads` bila ingin lapisan kedua.
- Login admin langsung ke Supabase Auth, jadi Worker tidak bisa membatasinya. Perlindungannya: di Supabase → Authentication → **Attack Protection** aktifkan **CAPTCHA (Turnstile)** dengan secret yang sama
  (halaman login sudah mengirim token), dan cek **Rate Limits** bawaan Auth. Matikan **Allow new users to sign up**.

## Sesi login admin (maksimal 2 hari)
- Token akses tetap singkat (±1 jam, default Supabase) dan hanya ada di `sessionStorage`. Panel memperpanjangnya diam-diam lewat `POST /api/auth/refresh` (refresh token berotasi, peran admin dicek ulang tiap kali).
- **Refresh token tidak ada di JavaScript.** Worker menyimpannya di cookie `rt` dengan atribut `HttpOnly; Secure; SameSite=Strict; Path=/api`, sehingga tidak bisa dibaca skrip (mis. bila suatu saat terjadi XSS). Isi cookie memuat waktu login; Worker menolak perpanjangan dan menghapus cookie setelah `ADMIN_SESSION_DAYS` (default **2 hari**, `shared/session.ts`) sejak login. Rotasi token tidak memperpanjang batas itu.
- `localStorage` hanya menyimpan petunjuk waktu login (`ses_t0`, bukan rahasia). Sisa kunci lama `rt`/`rt_t0` dibersihkan otomatis; admin yang masih memakai sesi versi lama cukup login ulang sekali.
- Sesi MFA tetap aal2 saat diperpanjang. "Keluar" memanggil `POST /api/auth/logout` (hapus cookie + cabut sesi perangkat itu); "Keluar semua perangkat" (tab Keamanan) mencabut semua sesi dan juga menghapus cookie.
- Disarankan juga di Supabase → Authentication → Sessions: **Time-box user sessions = 2 hari** (paket Pro) agar batas ditegakkan juga oleh Supabase. Jangan menaikkan *JWT expiry* ke 1 minggu: token akses yang bocor tidak bisa dicabut sebelum habis.
- Batas percobaan login (5/menit/IP, `RATE_LIMITER`) tidak berubah.
- `/.well-known/security.txt` disajikan Worker (RFC 9116, kontak halo@rutusdev.com). Perbarui tanggal `Expires` di `worker/index.ts` paling lambat setahun sekali.

## Analytics
Cloudflare Web Analytics (tanpa cookie): Cloudflare → Analytics & Logs → Web Analytics → tambah situs → salin token (32 karakter hex) ke
`CF_BEACON_TOKEN` di `wrangler.jsonc` **dan** `VITE_CF_BEACON_TOKEN` di `web/.env`. Beacon dipasang di landing page dan halaman artikel/proyek.

## Log
Aksi admin tercatat di tabel `activity_logs` (aktor, aksi, entitas, hasil `success`/`failure`/`denied`, IP, user agent, detail, waktu). Login admin lewat `/api/auth/login` sehingga login gagal ikut tercatat. Lihat di Admin → Keamanan & Log (peran admin). Log Worker: `npx wrangler tail`.

Peran admin (`admin_profiles.role`): `admin` = penuh, `editor` = konten situs tanpa hapus, `viewer` = hanya baca. Ubah lewat SQL Editor: `update public.admin_profiles set role = 'editor' where user_id = '<UUID>';`

Proyek punya `status` (draft/published/archived) dan `published_at` (terbit pertama). Jalankan ulang bagian Fase 3 di `supabase/schema.sql` SEBELUM deploy.

## Checklist sebelum rilis
- [ ] `npm run check:release` lolos (tidak ada placeholder `GANTI…`; dijalankan otomatis oleh `npm run deploy`)
- [ ] Domain final di `ALLOWED_ORIGIN`; WhatsApp/email/statistik di Settings admin (kosong = disembunyikan)
- [ ] Testimoni asli ditambahkan di admin (hanya dengan izin klien) atau dibiarkan kosong
- [ ] Secret: `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET`, `BREVO_API_KEY`/`NOTIFY_WEBHOOK_URL`
- [ ] Supabase Attack Protection (CAPTCHA) aktif, sign-up publik mati (portal pelanggan tetap berfungsi: akun dibuat Worker, lihat docs/PORTAL.md)
- [ ] Migration `supabase/migrations/20261128_001_customer_portal_billing.sql` dijalankan; `BREVO_API_KEY` terpasang (wajib untuk pendaftaran pelanggan)
- [ ] Lead tes → notifikasi masuk; workflow backup dijalankan manual sekali dan hasilnya terverifikasi
- [ ] Turnstile site key & secret terpasang; kirim form tes → lead muncul di admin
- [ ] MFA aktif di akun admin (admin → Keamanan & Log), lalu `REQUIRE_MFA` = `"1"` di `wrangler.jsonc`; simpan kode cadangan/kunci autentikator di password manager; hanya satu admin di `admin_profiles`
- [ ] Cloudflare Images aktif (binding `IMAGES`) dan gambar sampul tampil sebagai AVIF/WebP (cek tab Network → `?w=`)
- [ ] (Opsional) `CF_ZONE_ID` + secret `CF_API_TOKEN` agar perubahan konten langsung terlihat di semua lokasi
- [ ] RLS aktif di semua tabel (cek di Supabase → Table editor)
- [ ] Tidak ada service-role key di `public/` atau repository
- [ ] Sitemap dikirim ke Google Search Console; cek `/robots.txt`
- [ ] Uji di HP, cek kuota free tier Workers/Supabase/R2, jadwalkan backup pertama

Rincian penawaran/faktur kini di tabel `proposal_items`/`invoice_items`; tonggak pengerjaan di `projects_delivery` (tugas menunjuk lewat `tasks.milestone_id`). PDF dibuat di server: Admin → Penawaran/Faktur → Unduh PDF (`GET /api/admin/pdf/<proposal|invoice>/<id>`, memakai pdf-lib; jalankan `bun install`/`npm i` sebelum deploy).

## Turnstile pada formulir masuk
- Tombol masuk/daftar/kirim terkunci sampai Turnstile lolos; tanpa site key, formulir tetap terkunci.
- Worker menolak login tanpa token. **Keaslian token login diperiksa Supabase**, jadi CAPTCHA di Authentication → Attack Protection WAJIB aktif (secret sama dengan `TURNSTILE_SECRET`). Bila mati, token palsu akan diterima.
- Lokal: pakai kunci tes Cloudflare, site key `1x00000000000000000000AA`.
