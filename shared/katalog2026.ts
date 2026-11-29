// Data harga & layanan dari PDF "Katalog Layanan & Daftar Harga — Revisi 2026". Murni data (tanpa React/DOM/Worker).
// Dipakai halaman panduan /jasa/jasa-pembuatan-website-aplikasi-cloud-hosting. Bila katalog diperbarui, ubah angka di sini.
// Catatan: shared/katalog.ts (halaman /layanan & kartu landing) sudah disamakan dengan berkas ini; ubah kedua berkas bersamaan bila katalog berubah.

// [paket, biaya pembuatan awal, hosting disarankan/minimum, cakupan standar]
export const WEB_PROFIL: string[][] = [
  ['Landing Page Starter', 'Mulai Rp375.000', 'Shared Hemat / Cloud Lite', '1 halaman responsif; profil, produk/jasa, kontak, tombol WhatsApp; 1 revisi.'],
  ['Landing Page Business', 'Mulai Rp750.000', 'Shared Hemat / Cloud Lite', '1 halaman dengan tata letak pilihan, CTA, formulir kontak; 2 revisi.'],
  ['Company Profile', 'Mulai Rp1.250.000', 'Shared Hemat / Cloud Lite', 'Maksimal 5 halaman: profil, layanan, galeri, kontak, media sosial; 2 revisi.'],
  ['Company Profile Pro', 'Mulai Rp1.750.000', 'Shared Pro / Cloud Lite', 'Maksimal 8 halaman, tata letak khusus, SEO dasar, optimasi kecepatan.'],
  ['Katalog Produk', 'Mulai Rp1.750.000', 'Shared Pro / Cloud Business', 'Maksimal 50 produk awal, kategori, detail produk, pemesanan melalui WhatsApp.'],
];
export const WEB_PROFIL_NOTE = 'Termasuk tampilan responsif dan SSL apabila didukung provider. Teks, foto, logo, dan materi final disediakan pelanggan. Domain dibayar terpisah.';

export const WEB_PANEL_TOKO: string[][] = [
  ['Blog / Portal Berita', 'Mulai Rp2.000.000', 'Shared Pro / Cloud Business', 'Artikel, kategori, login admin/editor, pengelolaan konten.'],
  ['Website Sekolah', 'Mulai Rp2.500.000', 'Shared Pro / Cloud Business', 'Profil, berita/pengumuman, galeri, kontak, panel kelola konten.'],
  ['Dynamic Basic', 'Mulai Rp2.000.000', 'Shared Pro / Cloud Business', 'Login admin, 1 modul data utama, dashboard ringkas, 1 jenis laporan.'],
  ['Dynamic Business', 'Mulai Rp3.500.000', 'Cloud Business', 'Panel admin, pencarian/filter data, beberapa status/proses, laporan ringkas.'],
  ['Dynamic Professional', 'Mulai Rp5.000.000', 'Cloud Advanced', 'Multi-akun, hak akses berbasis peran, hingga 5 jenis laporan, ekspor data.'],
  ['Store Starter', 'Mulai Rp2.500.000', 'Cloud Business', 'Katalog, kategori, keranjang sederhana atau pemesanan WhatsApp sesuai kesepakatan.'],
  ['Store Business', 'Mulai Rp4.500.000', 'Cloud Business', 'Keranjang, checkout website, status pesanan; gateway tidak termasuk.'],
  ['Store Professional', 'Mulai Rp8.000.000', 'Cloud Advanced', 'Payment gateway, stok, laporan transaksi; biaya pihak ketiga terpisah.'],
  ['Store Custom', 'Mulai Rp25.000.000', 'Cloud Dedicated', 'Promo khusus, banyak peran kasir/admin, integrasi sesuai ruang lingkup.'],
];
export const TOKO_NOTE = 'Store Starter bukan pembayaran otomatis. Metode checkout dan fitur transaksi ditetapkan dalam ruang lingkup. Gateway, biaya transaksi, dan akun pihak ketiga tidak termasuk.';

export const APLIKASI: string[][] = [
  ['Sistem Absensi', 'Mulai Rp4.000.000', 'Cloud Advanced', 'Pencatatan kehadiran, rekap, filter tanggal, ekspor.'],
  ['Pendaftaran Online', 'Mulai Rp4.500.000', 'Cloud Advanced', 'Formulir daring, unggah berkas, cek status, verifikasi admin.'],
  ['Inventaris & Stok', 'Mulai Rp5.000.000', 'Cloud Advanced', 'Data barang, masuk/keluar, perpindahan stok, laporan.'],
  ['Keuangan / CRM / Bengkel', 'Mulai Rp7.500.000', 'Cloud Advanced', 'Pencatatan transaksi dasar, riwayat pelanggan, atau servis.'],
  ['Sistem Informasi Sekolah', 'Mulai Rp10.000.000', 'Cloud Advanced', 'Data siswa/guru/kelas, pengumuman akademik, hak akses.'],
  ['LMS', 'Mulai Rp12.500.000', 'Cloud Advanced', 'Kelas, materi, pengumpulan tugas, akun siswa, pantauan nilai.'],
  ['Aplikasi Web Custom', 'Mulai Rp20.000.000', 'Cloud Dedicated', 'Dibangun sesuai alur kerja dan spesifikasi yang disepakati.'],
];
export const APLIKASI_NOTES = [
  'Harga berlaku untuk 1 cabang/unit usaha, maksimal 3 peran pengguna, dan maksimal 5 jenis laporan standar kecuali disepakati lain.',
  'Harga final ditentukan setelah analisis modul, alur kerja, integrasi, migrasi data, dan kebutuhan keamanan.',
];

export const TAMBAHAN: string[][] = [
  ['Penambahan modul', 'Mulai Rp1.500.000'],
  ['Integrasi API / pembayaran / kurir', 'Rp1.500.000 – Rp2.500.000'],
  ['PWA / versi instalasi ponsel', 'Mulai Rp3.500.000'],
  ['Impor dan pembersihan data awal', 'Mulai Rp500.000'],
  ['Pelatihan admin daring 60 menit', 'Mulai Rp300.000'],
];

// [paket, tarif, penyimpanan & database, backup, target pengguna bersamaan, cocok untuk]
export const HOSTING: string[][] = [
  ['Shared Hemat', 'Rp35.000/bln (Rp420.000/tahun)', 'Penyimpanan 500 MB; SSL jika tersedia', 'Tanpa backup harian otomatis', '–', 'Website sederhana'],
  ['Shared Pro', 'Rp65.000/bln (Rp780.000/tahun)', 'Penyimpanan 1,5 GB; database bersama 250 MB; SSL', 'Bulanan sesuai provider', '–', 'Website ringan dengan konten kelola sendiri'],
  ['Cloud Lite', 'Rp75.000 – 99.000/bln', 'CDN/SSL dan optimasi sesuai arsitektur', 'Sesuai arsitektur', '–', 'Profil atau landing page; bukan untuk aplikasi database berat'],
  ['Cloud Business', 'Rp299.000/bln', 'Database 500 MB; file 3 GB; 300 email notifikasi/bulan', 'Mingguan, simpan 4 minggu', 'Hingga 30', 'Website dinamis, toko online, panel admin'],
  ['Cloud Advanced', 'Rp499.000/bln', 'Database 1 GB; file 10 GB; 1.000 email/bulan', 'Harian, simpan 14 hari', 'Hingga 100', 'Aplikasi operasional dan database aktif'],
  ['Cloud Dedicated', 'Mulai Rp750.000/bln + server', 'CPU, RAM, database, storage, dan bandwidth ditentukan lewat asesmen', 'Ditentukan lewat asesmen', 'Sesuai pengujian', 'Skala besar atau custom'],
];
export const HOSTING_NOTE = 'Alokasi di atas adalah target layanan RUtusdev dan tetap tunduk pada batas provider. Tarif belum termasuk domain. Shared dibayar tahunan di muka; Cloud dibayar bulanan. Angka pengguna bersamaan adalah target, bukan jaminan.';

// [paket, biaya/bulan, jatah, isi, balasan awal]
export const PEMELIHARAAN: string[][] = [
  ['Basic', 'Rp250.000/bulan', '1 jam', 'Pengecekan sistem bulanan, pembaruan keamanan ringan, bantuan jam kerja.', 'Maks. 2 hari kerja'],
  ['Business', 'Rp500.000/bulan', '2 jam', 'Basic + pemeriksaan log error, pengecekan backup bulanan, bantuan terjadwal.', 'Maks. 1 hari kerja'],
  ['Priority', 'Rp1.000.000/bulan', '4 jam', 'Business + prioritas antrean, uji pemulihan backup tiap 3 bulan, laporan ringkas.', 'Maks. 4 jam kerja'],
];
export const PEMELIHARAAN_NOTE = 'Jatah jam berlaku pada bulan berjalan dan tidak diakumulasikan. Pekerjaan di luar jatah Rp225.000/jam setelah estimasi dan persetujuan. Waktu respons adalah target balasan awal, bukan jaminan masalah selesai.';

export const HARGA_PROMO = 'Harga di tabel adalah harga promo bagi pelanggan Cloud Lite, Business, atau Advanced dengan komitmen 12 bulan pertama. Pelanggan Shared Hemat/Pro atau tanpa komitmen 12 bulan memakai harga normal, yaitu 2 kali harga promo. Harga dan ruang lingkup final dikonfirmasi dalam penawaran tertulis.';
export const AKHIRI_DINI = 'Jika pelanggan mengakhiri langganan Cloud sebelum masa komitmen selesai, selisih diskon biaya pembuatan diselesaikan secara proporsional sesuai perjanjian atau penawaran. Simulasi perhitungan diberikan sebelum persetujuan pelanggan.';
export const BAYAR_HOSTING = 'Pembayaran hosting/langganan lewat transfer bank ke rekening resmi RUtusdev. Bukti pembayaran diunggah melalui portal atau kanal resmi, lalu admin mencocokkannya dengan mutasi rekening. Status layanan diperbarui setelah admin mengonfirmasi; bukti transfer saja tidak otomatis mengaktifkan layanan.';
