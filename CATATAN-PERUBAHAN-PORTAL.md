# Perubahan: Brevo, tombol Masuk, kartu Masuk/Daftar portal

Salin file-file di zip ini ke proyek (struktur folder sama). wrangler.jsonc dan env yang sudah diset TIDAK disentuh.

## 1. Email lewat Brevo (menggantikan Resend)
- worker/mail.ts (baru): kirim email transaksional ke Brevo (api.brevo.com/v3/smtp/email).
- worker/customer.ts: email verifikasi / atur ulang sandi pelanggan lewat Brevo; pendaftaran ditutup bila BREVO_API_KEY kosong.
- worker/index.ts: notifikasi lead lewat Brevo; tipe Env memakai BREVO_API_KEY.
- Yang perlu Anda siapkan SEKALI di Cloudflare (Worker -> Settings -> Variables and secrets):
  Secret baru `BREVO_API_KEY` (dari Brevo: SMTP & API -> API Keys).
  Pengirim `NOTIFY_FROM` (sekarang "RUtusdev <leads@rutusdev.com>") harus terdaftar sebagai Sender / domain terverifikasi di Brevo.
  Variabel lain tidak berubah.

## 2. Tombol Masuk di header
- web/src/App.tsx: "Masuk" kini ke /portal (portal pelanggan). Panel admin tetap di /admin/ (diketik langsung).

## 3. Kartu Masuk / Daftar portal (gaya SPMB)
- web/src/portal/AuthCard.tsx + auth-card.css (baru): satu kartu, panel gelap bergeser; warna tema RUtusdev (biru #0369A1, hitam #080B14).
- web/src/portal/Auth.tsx, Portal.tsx: /portal/login dan /portal/register memakai kartu itu (alamat tetap berubah saat panel bergeser).
- web/public/logo-mark.svg, logo-mark-light.svg (baru): tanda logo RUtusdev (4 kotak) dibuat dari geometri logo asli; dipakai di panel dan sebagai latar tipis.
- Lupa sandi / kirim ulang verifikasi / verifikasi / atur ulang tetap memakai tampilan lama.

## 4. Dokumentasi
- docs/ENV.md, OPERASIONAL.md, PORTAL.md: Resend -> Brevo.
- Catatan: komentar di wrangler.jsonc baris 32 masih menyebut RESEND_API_KEY (hanya komentar, tidak berpengaruh).
