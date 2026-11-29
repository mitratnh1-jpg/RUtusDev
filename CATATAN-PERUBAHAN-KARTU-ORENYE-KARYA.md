# Perubahan landing RUtusDev (gabungan)

File yang berubah (timpa ke proyek, struktur folder sama; wrangler.jsonc/env tidak disentuh):
- web/src/Swarm.tsx – kartu oranye: bola dunia berputar + logo RUtusDev
- web/src/useDragScroll.ts – seret mendatar (mouse, jari, pena) untuk Karya & Artikel
- web/src/Reveal.tsx – pembungkus efek slide-up kini memakai efek yang sama dengan seluruh halaman
- web/src/App.tsx – ticker/efek reveal, slider Karya & Artikel, kartu oranye
- web/public/styles.css – semua gaya terkait

## Kartu oranye "Bersama klien"
- Bola dunia kerangka berputar pelan; logo RUtusDev menempel di pita lintang (seperti kotak/kontainer) dan satu cincin orbit, ikut berputar.
- Ditekan: logo terlepas dan memencar 3D tak karuan (berputar, berdenyut, berubah warna, berjejak), bola berputar lebih cepat.
- Dilepas: logo tertarik kembali ke bola yang masih berputar.

## Hero
- Ticker merek teknologi rata tengah di tiap slot. Ticker ikut efek masuk dari bawah.
- Tulisan "Software house & ..." di HP diperkecil (11px; 10px di <= 380px).

## Efek slide dari bawah diseragamkan
- Satu efek (naik 48px + memudar, bertahap) untuk kartu, judul/teks pembuka semua bagian, daftar, tombol, kisi klien, Teknologi, Layanan & harga, Kontak, footer.
- Bagian yang dimuat belakangan (formulir kontak, konten CMS) otomatis ikut lewat MutationObserver.
- Varian lama (Proses dari kiri, statistik 36px) dibuat sama.

## Karya & Artikel: scroll vertikal tidak lagi tertahan
- Slider memakai touch-action: pan-y: gerak vertikal selalu menggulir halaman; gerak mendatar diseret lewat JS (mouse, jari, pena) dengan luncuran dan berhenti di kartu terdekat.
- Snap diubah dari mandatory ke proximity. Tombol ← → tetap ada. Karya di PC/tablet berupa satu baris yang bisa di-slide.

## Hero: bola dunia di belakang teks
- <Swarm hero /> dipasang di Hero (web/src/App.tsx), opasitas ~60% dan teks diberi bayangan tipis agar tetap kontras. Di PC/tablet bola ada di sisi kanan; di HP di tengah dengan opasitas lebih rendah.
- Ditekan: logo memencar. Digeser (mouse/jari mendatar): logo di sekitar kursor ikut terlempar searah gerakan. Scroll halaman ikut memutar bola sesaat.
- Tombol dan tautan tetap normal (tidak memicu efek). Scroll vertikal di HP tetap menggulir halaman.

## Peta tiruan di globe
- Benua (Amerika, Greenland, Eropa, Afrika, Asia, Australia, Jepang, Inggris, Madagaskar, Sumatra, Kalimantan) disederhanakan jadi poligon kasar di Swarm.tsx, lalu dijadikan titik-titik daratan berwarna biru muda di permukaan bola.
- Peta ikut berputar (timur ke kanan, utara di atas); sisi belakang redup. Saat ditekan peta meredup sementara logo memencar, lalu kembali. Berlaku di Hero dan kartu "Bersama klien".

## Penyesuaian globe Hero (PC/tablet)
- Opasitas globe di Hero 20% di semua layar (PC, tablet, HP), ukuran tidak diubah, posisi di tengah. Pengaturan ada di Swarm.tsx (AL).

## Efek sentuh lingkaran dihapus + perbaikan glitch
- Gelombang lingkaran saat disentuh (Swarm.tsx) dihapus; titik biru yang menyala di sekitar sentuhan pada Dots.tsx juga dihapus. Efek sentuh kini hanya pada bola dunia dan logo RUtusDev yang memencar.
- Glitch di screenshot (garis lingkaran rapat, layar terbelah) diduga dari gambar lingkaran besar yang menumpuk saat disentuh berulang. Penyebabnya sudah dihapus, dan resolusi kanvas Hero dibatasi 1,5x agar ringan dan tidak memicu masalah tile GPU.
