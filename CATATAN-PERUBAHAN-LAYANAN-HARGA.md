# Perubahan: satu pintu "Layanan & harga" (dasar: zip RUtusDev-main_1_29)

## Temuan → perbaikan
1. Tiga pintu harga → satu pintu `#layanan` di bawah Hero (pemilih kebutuhan + kartu pembuatan + setelah live + jaminan). Tab Paket (Mulai/Studio/Custom) dan carousel dihapus.
2. Kartu keamanan & ketentuan dipisah ke baris "Jaminan & ketentuan" (bukan kartu harga).
3. Promo dan normal tampil berdampingan di landing, /layanan, halaman anak, formulir, chatbot, panduan, /cara-kerja. Normal = 2 × promo (`NORMAL_FACTOR`), dihitung otomatis. Normal sengaja tidak dicoret.
4. Slug baru: website-statis→website-profil, website-dinamis→website-kelola-sendiri, aplikasi-web→aplikasi-bisnis, cloud-server→hosting-cloud. Redirect 301 (query ikut). Nilai formulir lama tetap dikenali di dashboard admin.
5. `shared/katalog.ts` = sumber tunggal harga. `katalog2026.ts`, `siteFacts.ts`, `plansKatalog.ts` (harga bulanan), tabel di `caraKerja.ts` diturunkan darinya. Menu "Jasa" dinamai "Layanan per wilayah"; hub /layanan punya panduan "halaman mana yang perlu dibuka".
6. Layanan tambahan hanya berisi harga di /layanan/layanan-tambahan; di toko & aplikasi hanya daftar nama + tautan.
7. Pemilih kebutuhan (landing interaktif, /layanan tanpa JS) dan tabel perbandingan paket di tiap halaman harga (hosting & pemeliharaan punya kolom kapasitas).

## Hero HP
Jarak vertikal dirapatkan, tinggi hero mengikuti isi, judul 26–32px, garis pembatas ke merk berjalan dihapus.

## Perlu dicek bisnis
- Promo/normal hanya untuk biaya pembuatan; hosting, pemeliharaan, layanan tambahan dianggap tarif tetap.
- Teks pemasaran (deskripsi SEO, deskripsi paket) masih ditulis manual; migration SQL plans tidak diubah.


## Urutan bagian landing (revisi)
Hero → Mengapa RUtusdev → Karya → Layanan & harga → Kepercayaan → Proses → Teknologi → Artikel → Kontak. Akses cepat ke harga tetap lewat menu "Layanan & harga" di navbar.
