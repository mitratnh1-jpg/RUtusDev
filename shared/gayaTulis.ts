// Pemeriksa gaya tulis: menandai frasa klise yang membuat tulisan terdengar seperti keluaran AI generik atau iklan kosong.
// Dipakai editor artikel (tombol "Gaya"), Prompt Studio (laporan impor), dan blok ATURAN_GAYA yang masuk ke prompt.
// Tambah pola baru lewat fungsi k(pola, label, saran). Pola dicocokkan per kata (tidak memotong kata lain).
export type Klise = { pola: RegExp; label: string; saran: string };

const L = '(?<![\\p{L}])';
const R = '(?![\\p{L}])';
const k = (src: string, label: string, saran: string): Klise => ({ pola: new RegExp(`${L}(?:${src})${R}`, 'giu'), label, saran });

export const KLISE: Klise[] = [
  k('bukan\\s+(?:hanya|sekadar|sekedar|cuma|semata)[^.!?\\n]{0,90}?(?:melainkan|tetapi\\s+juga|namun\\s+juga|tapi\\s+juga)', 'bukan hanya X, melainkan Y', 'Tulis langsung apa Y itu.'),
  k('tidak\\s+hanya[^.!?\\n]{0,90}?(?:tetapi\\s+juga|namun\\s+juga|tapi\\s+juga)', 'tidak hanya X, tetapi juga Y', 'Pecah menjadi dua kalimat pendek atau sebut keduanya dalam daftar.'),
  k('lebih\\s+dari\\s+(?:sekadar|sekedar)', 'lebih dari sekadar', 'Sebut fungsi sebenarnya.'),
  k('sekadar|sekedar', 'sekadar', 'Hapus kata ini atau pakai "hanya" bila memang membatasi.'),
  k('melainkan', 'melainkan', 'Pakai "tetapi" atau susun ulang menjadi dua kalimat.'),
  k('(?:di|pada|dalam)\\s+era\\s+(?:digital|modern|globalisasi|teknologi|disrupsi|industri\\s+4\\.0)(?:\\s+ini)?', 'di era digital', 'Mulai dari masalah pembaca, bukan dari zaman.'),
  k('(?:di|pada)\\s+(?:zaman|masa)\\s+(?:modern|sekarang|digital|kini)', 'di zaman modern', 'Mulai dari masalah pembaca, bukan dari zaman.'),
  k('(?:dalam\\s+)?dunia\\s+(?:yang\\s+)?serba\\s+(?:digital|cepat|online)', 'dunia yang serba digital', 'Hapus kalimat pembuka umum ini.'),
  k('di\\s+tengah\\s+(?:pesatnya|derasnya|perkembangan|kemajuan|arus|persaingan)[^.!?\\n]{0,40}', 'di tengah pesatnya perkembangan', 'Hapus kalimat pembuka umum ini.'),
  k('seiring\\s+(?:dengan\\s+)?(?:perkembangan|kemajuan|berkembangnya|majunya)\\s+(?:zaman|teknologi)', 'seiring perkembangan zaman', 'Hapus kalimat pembuka umum ini.'),
  k('revolusi(?:oner)?|game[\\s-]?changer|transformatif|mendisrupsi|disruptif', 'revolusioner / game changer', 'Ganti dengan contoh perubahan yang nyata.'),
  k('menyelami|mengupas\\s+tuntas|mari\\s+kita\\s+(?:selami|jelajahi|kupas|telusuri|bahas)', 'menyelami / mari kita jelajahi', 'Langsung masuk ke isi.'),
  k('(?:tidak|tak)\\s+(?:dapat|bisa)\\s+dipungkiri(?:\\s+bahwa)?', 'tidak dapat dipungkiri', 'Hapus; langsung sebut faktanya.'),
  k('(?:perlu|penting\\s+untuk)\\s+(?:diingat|dicatat|digarisbawahi)(?:\\s+bahwa)?', 'perlu diingat bahwa', 'Hapus pengantarnya; tulis hal yang perlu diingat.'),
  k('pada\\s+akhirnya|dapat\\s+disimpulkan\\s+bahwa|kesimpulannya', 'pada akhirnya', 'Akhiri pada langkah atau fakta terakhir, bukan rangkuman.'),
  k('tanpa\\s+batas|tak\\s+terbatas|tiada\\s+batas|tak\\s+terhingga|unlimited', 'tanpa batas', 'Sebut batas yang sebenarnya.'),
  k('kunci\\s+(?:utama|sukses|keberhasilan)', 'kunci sukses', 'Sebut langkah atau syarat yang konkret.'),
  k('solusi\\s+(?:ideal|terbaik|inovatif|komprehensif|menyeluruh|tepat|digital\\s+terbaik)', 'solusi terbaik / inovatif', 'Sebut masalah dan cara kerjanya.'),
  k('(?:ke\\s+)?level\\s+(?:berikutnya|selanjutnya|lebih\\s+tinggi)|naik\\s+kelas', 'ke level berikutnya', 'Sebut hasil yang terukur, misalnya waktu muat atau jumlah prospek.'),
  k('selangkah\\s+lebih\\s+(?:maju|depan)|satu\\s+langkah\\s+lebih\\s+(?:maju|depan)', 'selangkah lebih maju', 'Sebut keunggulan yang bisa dibuktikan.'),
  k('kelas\\s+dunia|terdepan|nomor\\s+satu|terbaik\\s+di\\s+kelasnya|tiada\\s+tanding', 'kelas dunia / terdepan', 'Hapus klaim tanpa bukti; tunjukkan contoh atau angka.'),
  k('secara\\s+(?:holistik|komprehensif)|holistik|sinergi|lanskap|seamless|mulus\\s+tanpa\\s+hambatan', 'holistik / sinergi / seamless', 'Pakai kata sehari-hari yang lebih tepat.'),
  k('memberdayakan|pemberdayaan|mengoptimalkan\\s+potensi', 'memberdayakan', 'Sebut apa yang bisa dikerjakan pembaca.'),
  k('membuka\\s+(?:pintu|peluang|jalan)\\s+(?:baru|bagi|untuk)', 'membuka pintu baru', 'Sebut peluangnya secara spesifik.'),
];

export type TemuanKlise = { label: string; saran: string; jumlah: number; contoh: string };

export function periksaKlise(teks: string): TemuanKlise[] {
  const src = String(teks ?? '').replace(/```[\s\S]*?```/g, ' ');
  const out: TemuanKlise[] = [], dipakai: [number, number][] = [];
  for (const x of KLISE) {
    let jumlah = 0, contoh = '';
    x.pola.lastIndex = 0;
    for (const m of src.matchAll(x.pola)) {
      const a = m.index ?? 0, b = a + m[0].length;
      if (dipakai.some(([s, e]) => a < e && b > s)) continue;
      dipakai.push([a, b]); jumlah++;
      if (!contoh) contoh = m[0].replace(/\s+/g, ' ').slice(0, 90);
    }
    if (jumlah) out.push({ label: x.label, saran: x.saran, jumlah, contoh });
  }
  const pisah = (src.match(/—/g) || []).length;
  if (pisah >= 3) out.push({ label: 'tanda pisah panjang (—)', saran: 'Ganti sebagian dengan titik atau koma.', jumlah: pisah, contoh: '—' });
  const seru = (src.match(/!/g) || []).length;
  if (seru >= 3) out.push({ label: 'tanda seru berulang', saran: 'Pertahankan nada tenang; hapus sebagian besar tanda seru.', jumlah: seru, contoh: '!' });
  return out;
}

export const ATURAN_GAYA = `## Gaya bahasa (wajib dipatuhi)
Tulis seperti konsultan teknis berpengalaman yang menjelaskan kepada pemilik usaha: langsung, konkret, tenang.
- Kalimat pertama sudah memuat informasi. Jangan membuka dengan kalimat umum tentang zaman, teknologi, atau persaingan bisnis.
- Jangan memakai pola kontras klise: "bukan sekadar X, melainkan Y", "bukan hanya X, tetapi juga Y", "tidak hanya X, tetapi juga Y", "lebih dari sekadar X". Nyatakan saja apa X itu.
- Kata dan frasa DILARANG: sekadar, sekedar, melainkan, lebih dari sekadar, di era digital, di zaman modern, dunia yang serba digital, di tengah pesatnya perkembangan, seiring perkembangan zaman, revolusioner, game changer, transformatif, disruptif, menyelami, mengupas tuntas, mari kita jelajahi, tidak dapat dipungkiri, perlu diingat bahwa, pada akhirnya, kesimpulannya, tanpa batas, unlimited, kunci sukses, solusi terbaik, solusi inovatif, ke level berikutnya, naik kelas, selangkah lebih maju, kelas dunia, terdepan, nomor satu, holistik, sinergi, lanskap, seamless, memberdayakan, membuka pintu baru.
- Ganti kata sifat penilaian ("luar biasa", "canggih", "cepat", "aman") dengan contoh, langkah, atau angka yang bersumber (misalnya waktu muat dalam detik).
- Variasikan panjang kalimat. Jangan menulis tiga kalimat berturut-turut dengan pola yang sama.
- Hindari pertanyaan retoris, tanda seru, dan tanda pisah panjang (—) berulang.
- Jangan menutup dengan paragraf ajakan atau rangkuman yang mengulang isi. Akhiri pada langkah, fakta, atau batasan terakhir.
- Sebelum menjawab, baca ulang draf dan tulis ulang setiap kalimat yang memuat kata atau pola terlarang di atas.`;
