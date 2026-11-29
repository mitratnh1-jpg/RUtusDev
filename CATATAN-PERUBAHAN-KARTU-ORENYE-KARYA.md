# Perubahan: kartu oranye (Bersama klien) + slider Karya

File yang berubah (timpa ke proyek, struktur folder sama):
- web/src/Swarm.tsx (BARU) – kawanan logo RUtusDev di kartu oranye
- web/src/useDragScroll.ts (BARU) – seret dengan mouse untuk slider
- web/src/App.tsx – kartu oranye memakai <Swarm/>; Karya punya ref, drag-scroll, dan tombol ← →
- web/public/styles.css – gaya kartu oranye, slider Karya PC/tablet, tombol geser

wrangler.jsonc, env, dan header keamanan TIDAK disentuh.

## Kartu oranye
- Diam: puluhan logo melayang pelan, bergantian membentuk KONTAINER (kisi kotak dalam bingkai putus-putus) dan KODE (baris berindentasi di jendela editor), lalu tersebar bebas.
- Ditekan (mouse/sentuh/pena): gelombang kejut, logo terlempar, berputar, berdenyut, berubah warna dengan jejak bayangan.
- Dilepas: logo kembali ke formasi dengan pegas memantul.
- Sentuh: scroll vertikal halaman tetap jalan. Jeda otomatis di luar layar; statis bila "kurangi gerakan".

## Karya (PC/tablet, lebar >= 861px)
- Tidak lagi bertumpuk ke bawah: satu baris yang bisa di-slide.
- Mouse: klik-tahan lalu seret; juga tombol ← →, shift+scroll, dan trackpad. Sentuh memakai gulir bawaan.
- Klik tautan tidak terpicu tak sengaja setelah menyeret.

## Smartphone (<= 760px)
- Tulisan "Software house & jasa pembuatan website Jawa Tengah" di hero diperkecil (13,5px -> 11px; 10px di layar <= 380px), padding dan titik ikut dirampingkan. Perubahan hanya di web/public/styles.css.
