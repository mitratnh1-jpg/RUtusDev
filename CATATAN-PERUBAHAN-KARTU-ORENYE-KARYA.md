# Perubahan landing RUtusDev (gabungan)

File yang berubah (timpa ke proyek, struktur folder sama; wrangler.jsonc/env tidak disentuh):
- web/src/Swarm.tsx – kartu oranye: bola dunia berputar + logo RUtusDev
- web/src/useDragScroll.ts – seret mendatar (mouse, jari, pena) untuk Karya & Artikel
- web/src/Reveal.tsx – pembungkus efek slide-up kini memakai efek yang sama dengan seluruh halaman
- web/src/App.tsx – ticker/efek reveal, slider Karya & Artikel, kartu oranye
- web/public/styles.css – semua gaya terkait

## Kartu oranye "Bersama klien"
- Bola dunia kerangka berputar pelan; logo RUtusDev menempel di pita lintang (seperti kotak/kontainer) dan satu cincin orbit, ikut berputar.
- Ditekan: gelombang kejut, logo terlepas dan memencar 3D tak karuan (berputar, berdenyut, berubah warna, berjejak), bola berputar lebih cepat.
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
