import { useMemo, useState } from 'react';
import { parseMd } from './mdImport';
import { ATURAN_GAYA, periksaKlise } from '../../../shared/gayaTulis';
import { KATALOG } from '../../../shared/katalog';
import type { Row } from './types';

// Prompt Studio: menyusun prompt untuk alat AI pilihan admin (tidak memanggil AI dari server, jadi tanpa biaya dan tanpa kirim data),
// lalu mengimpor hasilnya sebagai DRAF di formulir. Editor tetap wajib memeriksa fakta, harga, dan hak penggunaan sebelum terbit.
const TYPES: Record<string, { label: string; tab: string; marks: string[]; struktur: string }> = {
  artikel: { label: 'Artikel', tab: 'articles', marks: ['Judul', 'Slug', 'Kutipan singkat', 'Isi', 'Judul SEO', 'Deskripsi SEO', 'Laporan verifikasi'],
    struktur: 'Pembuka yang langsung memuat masalah pembaca, 3 sampai 5 bagian ber-heading ##, contoh nyata, dan batasan. Panjang 700 sampai 1.300 kata kecuali brief menyebut lain. Judul SEO maks. 60 karakter, deskripsi SEO 120 sampai 155 karakter.' },
  proyek: { label: 'Studi kasus portofolio', tab: 'projects', marks: ['Judul', 'Slug', 'Ringkasan', 'Isi', 'Laporan verifikasi'],
    struktur: 'Bagian ## Tantangan, ## Solusi, ## Teknologi, ## Hasil. Hasil hanya memuat angka yang disebut di brief. Ringkasan satu kalimat maks. 200 karakter.' },
};
const FIELDS: [string, string, boolean?][] = [['topik', 'Topik'], ['audiens', 'Pembaca sasaran (contoh: pemilik UMKM kuliner)'], ['kata', 'Kata kunci utama SEO'], ['tujuan', 'Tujuan tulisan', true], ['fakta', 'Fakta, angka, atau data proyek yang boleh dipakai', true], ['batasan', 'Batasan (panjang, gaya, hal yang dihindari)', true]];
const RULES = `- Tulis dalam Bahasa Indonesia yang jelas dan profesional; hindari klaim berlebihan dan frasa pemasaran kosong.
- JANGAN mengarang fakta, angka, harga, nama klien, kutipan, statistik, atau tautan. Pakai hanya data di brief. Jika ragu, tulis [PERLU VERIFIKASI: alasan singkat].
- Harga layanan tidak boleh ditulis kecuali disebut di brief; arahkan pembaca ke halaman layanan.
- Jangan menyalin teks dari sumber lain; tulis ulang dengan kata sendiri.
- Gunakan Markdown dasar saja: ##, ###, daftar, tabel, **tebal**, tautan [teks](/jalur). Jangan gunakan HTML dan jangan menyisipkan gambar.
- Tautan internal hanya boleh memakai jalur dari daftar "Halaman situs" di bawah. Jangan membuat tautan eksternal.
- Jangan memakai emoji atau ikon.`;

export default function PromptStudio({ onOpen }: { onOpen: (tab: string, fill: Row) => void }) {
  const [type, setType] = useState('artikel'), [brief, setBrief] = useState<Record<string, string>>({}), [raw, setRaw] = useState(''), [msg, setMsg] = useState('');
  const T = TYPES[type];
  const halaman = useMemo(() => ['- Daftar layanan & harga: /layanan', '- Cara kerja: /cara-kerja', '- Booking konsultasi: /booking', '- Formulir kontak: /#contact', '- Artikel: /articles',
    ...KATALOG.filter(k => k.kind === 'price').map(k => `- ${k.short}: /layanan/${k.slug}`)].join('\n'), []);
  const prompt = `Anda adalah penulis konten untuk RUtusdev, studio pengembangan website dan aplikasi untuk usaha di Indonesia.

## Brief
${FIELDS.map(([k, l]) => `- ${l}: ${brief[k]?.trim() || '-'}`).join('\n')}

## Aturan
${RULES}

## Struktur
${T.struktur}

${ATURAN_GAYA}

## Halaman situs (untuk tautan internal)
${halaman}

## Format keluaran
Keluarkan HANYA blok berikut. Setiap penanda di baris sendiri dan nilainya di bawahnya. Kolom yang tidak relevan tulis "-". Slug: huruf kecil, angka, dan tanda minus.
${T.marks.map(m => `@@ ${m}\n(isi)`).join('\n')}
(Pada "Laporan verifikasi" daftarkan semua klaim yang perlu dicek editor, dan saran gambar beserta teks alternatifnya.)`;
  const hasil = useMemo(() => (raw.trim() ? parseMd(T.tab, raw) : null), [raw, T.tab]);
  const temuan = useMemo(() => periksaKlise(hasil?.fill.body || raw), [hasil, raw]);
  const copy = async () => { try { await navigator.clipboard.writeText(prompt); setMsg('Prompt tersalin. Tempel ke alat AI pilihan Anda.'); } catch { setMsg('Gagal menyalin; pilih teks prompt secara manual.'); } };
  const ok = !!hasil && !!hasil.fill.title && !!hasil.fill.body;
  return (
    <>
      <h1>Prompt Studio</h1>
      <p className="dim">Susun prompt, jalankan di alat AI pilihan Anda, lalu tempel hasilnya di bawah. Hasil hanya mengisi formulir sebagai <b>draf</b>. Periksa fakta, harga, dan nama klien sebelum menerbitkan.</p>
      <form onSubmit={e => e.preventDefault()}>
        <label>Jenis konten<select value={type} onChange={e => setType(e.target.value)}>{Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}</select></label>
        {FIELDS.map(([k, l, big]) => <label key={k}>{l}{big ? <textarea rows={3} maxLength={2000} value={brief[k] || ''} onChange={e => setBrief({ ...brief, [k]: e.target.value })} /> : <input maxLength={200} value={brief[k] || ''} onChange={e => setBrief({ ...brief, [k]: e.target.value })} />}</label>)}
      </form>
      <h2>Prompt</h2>
      <textarea className="ps-out" rows={14} readOnly value={prompt} aria-label="Prompt hasil" />
      <div className="ps-act"><button type="button" onClick={() => void copy()}>Salin prompt</button>{msg && <span className="dim" role="status">{msg}</span>}</div>
      <h2>Impor hasil AI</h2>
      <textarea className="ps-out" rows={10} maxLength={150000} value={raw} onChange={e => setRaw(e.target.value)} placeholder={'@@ Judul\n…'} aria-label="Hasil dari alat AI" />
      {hasil && <div className="ps-rep" role="status">
        <p><b>Terbaca:</b> {Object.keys(hasil.fill).length ? Object.keys(hasil.fill).join(', ') : 'belum ada kolom yang dikenali'}.</p>
        {hasil.over.length > 0 && <p className="err">Terlalu panjang: {hasil.over.join('; ')}.</p>}
        {hasil.unknown.length > 0 && <p className="dim">Diabaikan: {hasil.unknown.join('; ')}.</p>}
        {hasil.review.length > 0 && <p className="err">Ada tanda [PERLU VERIFIKASI] di: {hasil.review.join(', ')}.</p>}
        {temuan.length > 0 ? <p className="err">{temuan.reduce((n, t) => n + t.jumlah, 0)} frasa klise: {temuan.map(t => `${t.label} ×${t.jumlah}`).join(', ')}. Perbaiki di editor (tombol Gaya).</p> : <p className="ok">Tidak ada frasa klise.</p>}
        {hasil.report && <details><summary>Laporan verifikasi dari AI</summary><pre className="ps-pre">{hasil.report}</pre></details>}
      </div>}
      <div className="ps-act"><button type="button" disabled={!ok} onClick={() => hasil && onOpen(T.tab, { ...hasil.fill, status: 'draft' })}>Buka sebagai draf di formulir {T.label.toLowerCase()}</button>{raw.trim() && !ok && <span className="dim">Butuh minimal Judul dan Isi.</span>}</div>
    </>
  );
}
