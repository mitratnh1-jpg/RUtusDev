// Fakta situs yang dipakai bersama oleh halaman (web/src/App.tsx), chatbot di browser, dan Worker (worker/chat.ts).
// Satu sumber agar jawaban chatbot tidak berbeda dari isi halaman. Murni data: tanpa React, DOM, maupun API Worker.
export const STEPS: [string, string][] = [
  ['Konsultasi', 'Positioning, layanan, struktur halaman, dan konten.'],
  ['Desain', 'Design token, komponen, dan prototipe responsif.'],
  ['Pengembangan', 'Frontend, CMS, API, dan pustaka media.'],
  ['Peluncuran', 'SEO, keamanan, uji kualitas, cadangan data, dan rilis.'],
];
export const STACK = ['React', 'Vite', 'TypeScript', 'Cloudflare Workers', 'Supabase', 'R2'];
export const PACKAGES = [
  { n: 'Mulai', pr: 'Rp375.000 – Rp1.750.000', d: 'Landing page (mulai Rp375.000 dan Rp750.000), company profile (mulai Rp1.250.000), company profile Pro dan katalog produk (mulai Rp1.750.000). Responsif, ruang lingkup dan jumlah revisi jelas.', href: '/layanan/website-statis' },
  { n: 'Studio', pr: 'Rp2.000.000 – Rp5.000.000', d: 'Website + panel admin: blog/portal berita, website sekolah, dan Dynamic Basic, Business, hingga Professional (multi-akun, hak akses berbasis peran, ekspor data). Toko online mulai Rp2.500.000.', href: '/layanan/website-dinamis' },
  { n: 'Custom', pr: 'Rp4.000.000 – Rp20.000.000', d: 'Aplikasi web: absensi, pendaftaran online, inventaris, keuangan/CRM/bengkel, sistem informasi sekolah, LMS, hingga aplikasi web custom (mulai Rp20 juta). Harga final setelah analisis modul, alur kerja, integrasi, dan keamanan.', href: '/layanan/aplikasi-web' },
];
// Biaya berulang (dari katalog 2026): hosting/cloud dan pemeliharaan.
export const RECURRING = ['Hosting: Shared Hemat Rp35.000/bln hingga Cloud Advanced Rp499.000/bln (Cloud Dedicated mulai Rp750.000/bln + server)', 'Pemeliharaan: Rp250.000 – Rp1.000.000/bulan (jatah 1–4 jam)', 'Domain dibeli terpisah atas nama Anda'];
export const SECURITY_POINTS = [
  'Akses data ditolak secara bawaan (RLS)',
  'Turnstile dan honeypot di formulir',
  'Batas ukuran dan laju permintaan',
  'Rahasia hanya tersimpan di Worker',
];
export const SERVICE_KINDS = ['website dan landing page', 'aplikasi web', 'sistem informasi', 'aplikasi custom'];
export const REPLY_TIME = '1×24 jam kerja';

// Kontak resmi RUtusdev: satu sumber untuk footer (React & halaman Worker), tombol kontak, chatbot, email notifikasi, dan data terstruktur.
// Nilai di Admin → Pengaturan → Kontak (tabel site_settings) tetap boleh menimpa email/WhatsApp; jalankan supabase/ubah-kontak.sql agar sama.
export const CONTACT = {
  email: 'halo@rutusdev.com',
  whatsapp: '6283180270019',                 // format wa.me (tanpa +/0 di depan); nomor yang sama dipakai untuk Telegram
  telegramUser: 'rutusdev',                  // @rutusdev
  instagramUser: 'rutusdev',
  instagramUrl: 'https://www.instagram.com/rutusdev?gwpx=MXQ4ZHBlNm43NWJueA==',
};
const waText = (wa: string) => (/^62\d{9,13}$/.test(wa) ? `+62 ${wa.slice(2, 5)} ${wa.slice(5, 9)} ${wa.slice(9)}` : `+${wa}`);
export const telegramNumberUrl = (wa: string) => `https://t.me/+${wa}`;   // Telegram lewat nomor yang sama dengan WhatsApp
export type ContactLink = { key: 'whatsapp' | 'telegram' | 'instagram' | 'email'; label: string; text: string; href: string };
// Daftar kontak untuk footer. wa/email dari pengaturan situs bila ada, selain itu memakai CONTACT.
export function contactLinks(wa = CONTACT.whatsapp, email = CONTACT.email): ContactLink[] {
  return [
    { key: 'whatsapp', label: 'WhatsApp', text: waText(wa), href: `https://wa.me/${wa}` },
    { key: 'telegram', label: 'Telegram', text: `@${CONTACT.telegramUser}`, href: `https://t.me/${CONTACT.telegramUser}` },
    { key: 'instagram', label: 'Instagram', text: `@${CONTACT.instagramUser}`, href: CONTACT.instagramUrl },
    { key: 'email', label: 'Email', text: email, href: `mailto:${email}` },
  ];
}
// Isi <svg viewBox="0 0 24 24"> bergaris (stroke=currentColor) untuk tiap kontak.
export const CONTACT_ICON: Record<ContactLink['key'], string> = {
  whatsapp: '<path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.4L3 21z"/><path d="M9 9.2c.3 2.2 2.6 4.4 4.8 4.8l1.2-1.3-1.9-1-.9.7a4 4 0 0 1-1.9-1.9l.7-.9-1-1.9z"/>',
  telegram: '<path d="M21.5 3.5 2.5 11l6.2 2.3L10.8 20l3.2-4.1 4.6 3.4z"/><path d="m8.7 13.3 12.8-9.8"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r=".6"/>',
  email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
};
