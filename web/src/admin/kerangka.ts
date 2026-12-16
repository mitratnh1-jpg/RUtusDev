// Kerangka tulisan siap pakai di editor (tombol "Kerangka"). Teks di dalamnya adalah petunjuk untuk penulis, bukan isi jadi.
export type Kerangka = { kode: string; nama: string; ket: string; isi: string };

const ARTIKEL: Kerangka[] = [
  { kode: 'panduan', nama: 'Panduan praktis', ket: 'Menjawab satu masalah pembaca dengan langkah yang bisa langsung dicoba.', isi: `## Masalahnya\nTulis situasi nyata yang dialami pemilik usaha dalam dua atau tiga kalimat.\n\n## Yang perlu dipahami\nJelaskan konsep inti dengan bahasa sehari-hari dan satu contoh.\n\n## Langkah\n1. Langkah pertama dan hasil yang terlihat.\n2. Langkah kedua.\n3. Langkah ketiga.\n\n## Batasan\nSebutkan kondisi ketika cara ini kurang cocok.\n` },
  { kode: 'perbandingan', nama: 'Perbandingan pilihan', ket: 'Membandingkan dua atau tiga pilihan teknologi atau layanan secara adil.', isi: `## Pilihan yang dibandingkan\nSebut pilihan dan untuk siapa artikel ini ditulis.\n\n## Perbandingan singkat\n| Kriteria | Pilihan A | Pilihan B |\n| --- | --- | --- |\n| Biaya awal | Isi | Isi |\n| Perawatan | Isi | Isi |\n| Cocok untuk | Isi | Isi |\n\n## Kapan memilih A\n- Kondisi pertama.\n\n## Kapan memilih B\n- Kondisi pertama.\n\n## Catatan biaya\nCantumkan angka hanya bila ada sumbernya.\n` },
  { kode: 'studi-kasus', nama: 'Studi kasus singkat', ket: 'Menceritakan satu penerapan beserta hasil dan pelajarannya.', isi: `## Latar\nJenis usaha, kebutuhan, dan kendala awal.\n\n## Yang dikerjakan\nUraikan langkah secara berurutan.\n\n## Hasil\nTulis apa yang berubah. Cantumkan angka hanya bila terukur.\n\n## Pelajaran\n- Hal yang berhasil.\n- Hal yang perlu diubah.\n` },
  { kode: 'rilis', nama: 'Kabar layanan', ket: 'Mengumumkan layanan, harga, atau fitur baru.', isi: `## Yang baru\n- Perubahan pertama dan manfaatnya bagi pelanggan.\n- Perubahan kedua.\n\n## Siapa yang terdampak\nTulis pelanggan atau paket yang terkena perubahan.\n\n## Langkah berikutnya\nSatu tautan ke halaman layanan atau formulir kontak.\n` },
];

const PROYEK: Kerangka[] = [
  { kode: 'proyek', nama: 'Studi kasus proyek', ket: 'Tantangan, solusi, teknologi, dan hasil sebuah proyek klien.', isi: `## Tantangan\nKebutuhan klien dan masalah yang ingin diselesaikan.\n\n## Solusi\nApa yang dibangun dan alasan pilihan desainnya.\n\n## Teknologi\n- Komponen utama dan perannya.\n\n## Hasil\nPerubahan yang terukur setelah peluncuran (waktu muat, jumlah prospek, proses yang lebih singkat).\n` },
];

export const KERANGKA: Record<string, Kerangka[]> = { articles: ARTIKEL, projects: PROYEK };
