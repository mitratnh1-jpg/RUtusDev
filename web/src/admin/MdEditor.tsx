import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { renderMd } from '../../../shared/md';
import { periksaKlise } from '../../../shared/gayaTulis';
import { MediaPicker } from './MediaPicker';
import { KERANGKA } from './kerangka';

// Editor Markdown dengan toolbar (pola dari editor konten Rutusdev Edu). Bukan contenteditable: yang tersimpan tetap teks Markdown,
// dan pratinjau memakai renderer yang sama dengan halaman publik (shared/md.ts), jadi yang terlihat = yang tayang.
type Panel = 'tautan' | 'gambar' | 'kerangka' | 'gaya' | null;
type Mode = 'tulis' | 'pratinjau' | 'dua';
type Props = { id: string; label: string; value: string; onChange: (v: string) => void; kerangka?: string; canUpload: boolean; disabled?: boolean; max?: number };

const TAUTAN_OK = /^(?:https?:\/\/|\/(?![\/\\]))\S+$/;
const Tb = ({ label, onClick, aria, on }: { label: string; onClick: () => void; aria: string; on?: boolean }) =>
  <button type="button" className={'mt' + (on ? ' on' : '')} onClick={onClick} aria-label={aria} title={aria} aria-pressed={on}>{label}</button>;

export default function MdEditor({ id, label, value, onChange, kerangka, canUpload, disabled, max = 60000 }: Props) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const [mode, setMode] = useState<Mode>('tulis'), [panel, setPanel] = useState<Panel>(null), [pick, setPick] = useState(false), [info, setInfo] = useState('');
  const [url, setUrl] = useState(''), [teks, setTeks] = useState(''), [cap, setCap] = useState(''), [alt, setAlt] = useState(''), [img, setImg] = useState(''), [pilih, setPilih] = useState('');
  const html = useMemo(() => (mode !== 'tulis' ? renderMd(value).html : ''), [mode, value]);
  const temuan = useMemo(() => (panel === 'gaya' || value.length < 20000 ? periksaKlise(value) : []), [value, panel]);
  const jumlahKlise = temuan.reduce((n, t) => n + t.jumlah, 0);
  const daftar = kerangka ? KERANGKA[kerangka] || [] : [];
  const kata = value.trim() ? (value.match(/[\p{L}\p{N}]+/gu) || []).length : 0;

  const pasang = (next: string, a: number, b: number) => {
    onChange(next.slice(0, max));
    requestAnimationFrame(() => { const t = ta.current; if (t) { t.focus(); t.setSelectionRange(a, b); } });
  };
  const sel = () => { const t = ta.current, a = t?.selectionStart ?? value.length, b = t?.selectionEnd ?? value.length; return { a, b, pilihan: value.slice(a, b) }; };
  const bungkus = (awal: string, akhir: string, contoh: string) => {
    const { a, b, pilihan } = sel(), isi = pilihan || contoh;
    pasang(value.slice(0, a) + awal + isi + akhir + value.slice(b), a + awal.length, a + awal.length + isi.length);
  };
  const barisAwal = (fn: (i: number) => string, contoh: string) => {
    const { a, b } = sel(), mulai = a === 0 ? 0 : value.lastIndexOf('\n', a - 1) + 1, ujung = b > a && value[b - 1] === '\n' ? b - 1 : b, n = value.indexOf('\n', ujung), selesai = n === -1 ? value.length : n;
    const blok = value.slice(mulai, selesai) || contoh, baris = blok.split('\n').map((l, i) => fn(i) + l.replace(/^(?:#{1,4}\s+|[-*]\s+|\d{1,3}[.)]\s+|>\s?)/, '')).join('\n');
    pasang(value.slice(0, mulai) + baris + value.slice(selesai), mulai, mulai + baris.length);
  };
  const sisipBlok = (blok: string) => {
    const { a, b } = sel(), depan = value.slice(0, a), belakang = value.slice(b);
    const pre = depan && !depan.endsWith('\n\n') ? (depan.endsWith('\n') ? '\n' : '\n\n') : '', post = belakang && !belakang.startsWith('\n\n') ? (belakang.startsWith('\n') ? '\n' : '\n\n') : '';
    const pos = (depan + pre + blok).length;
    pasang(depan + pre + blok + post + belakang, pos, pos);
  };
  const tutup = () => { setPanel(null); setUrl(''); setTeks(''); setCap(''); setAlt(''); setImg(''); setPilih(''); setInfo(''); };
  const buka = (p: Panel) => { if (panel === p) return tutup(); tutup(); setPanel(p); if (p === 'tautan') setTeks(sel().pilihan); };

  const sisipTautan = () => {
    if (!TAUTAN_OK.test(url.trim())) return setInfo('Alamat harus diawali https://, http://, atau / dan tanpa spasi.');
    const { a, b, pilihan } = sel(), lbl = (teks || pilihan || url).replace(/[[\]]/g, ''), md = `[${lbl}](${url.trim()})`;
    pasang(value.slice(0, a) + md + value.slice(b), a + md.length, a + md.length); tutup();
  };
  const sisipGambar = () => {
    if (!img) return setInfo('Pilih gambar dari pustaka media lebih dulu.');
    if (!alt.trim()) return setInfo('Teks alternatif wajib diisi agar gambar terbaca pembaca layar dan mesin pencari.');
    const k = cap.trim().replace(/"/g, "'");
    sisipBlok(`![${alt.trim().replace(/[[\]]/g, '')}](${img}${k ? ` "${k}"` : ''})`); tutup();
  };
  const pakaiKerangka = (ganti: boolean) => { const k = daftar.find(x => x.kode === pilih); if (!k) return; onChange(ganti || !value.trim() ? k.isi : `${value.replace(/\s+$/, '')}\n\n${k.isi}`); tutup(); };
  const kunci = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === 'b') { e.preventDefault(); bungkus('**', '**', 'teks tebal'); }
    else if (k === 'i') { e.preventDefault(); bungkus('*', '*', 'teks miring'); }
    else if (k === 'k') { e.preventDefault(); buka('tautan'); }
  };

  return (
    <div className="mde">
      <div className="mde-top">
        <label htmlFor={id} className="mde-lbl">{label}</label>
        <div className="tabs" role="tablist" aria-label="Mode editor">
          <button type="button" role="tab" aria-selected={mode === 'tulis'} className={mode === 'tulis' ? 'on' : ''} onClick={() => setMode('tulis')}>Tulis</button>
          <button type="button" role="tab" aria-selected={mode === 'pratinjau'} className={mode === 'pratinjau' ? 'on' : ''} onClick={() => setMode('pratinjau')}>Pratinjau</button>
          <button type="button" role="tab" aria-selected={mode === 'dua'} className={'mde-lebar' + (mode === 'dua' ? ' on' : '')} onClick={() => setMode('dua')}>Berdampingan</button>
        </div>
        <small className="dim">{kata} kata · ±{Math.max(1, Math.round(kata / 200))} menit baca</small>
      </div>
      {!disabled && <div className="mde-bar" role="toolbar" aria-label="Pemformatan teks">
        <Tb label="B" aria="Tebal (Ctrl+B)" onClick={() => bungkus('**', '**', 'teks tebal')} />
        <Tb label="i" aria="Miring (Ctrl+I)" onClick={() => bungkus('*', '*', 'teks miring')} />
        <Tb label="H2" aria="Judul bagian" onClick={() => barisAwal(() => '## ', 'Judul bagian')} />
        <Tb label="H3" aria="Sub judul" onClick={() => barisAwal(() => '### ', 'Sub judul')} />
        <Tb label="• Daftar" aria="Daftar poin" onClick={() => barisAwal(() => '- ', 'Butir daftar')} />
        <Tb label="1. Daftar" aria="Daftar bernomor" onClick={() => barisAwal(i => `${i + 1}. `, 'Langkah')} />
        <Tb label="Kutipan" aria="Kutipan" onClick={() => barisAwal(() => '> ', 'Kutipan')} />
        <Tb label="Kode" aria="Kode" onClick={() => bungkus('`', '`', 'kode')} />
        <Tb label="Tabel" aria="Sisipkan tabel" onClick={() => sisipBlok('| Kolom 1 | Kolom 2 |\n| --- | --- |\n| Isi | Isi |')} />
        <Tb label="Garis" aria="Garis pemisah" onClick={() => sisipBlok('---')} />
        <span className="mt-sep" aria-hidden />
        <Tb label="Tautan" aria="Sisipkan tautan (Ctrl+K)" on={panel === 'tautan'} onClick={() => buka('tautan')} />
        <Tb label="Gambar" aria="Sisipkan gambar" on={panel === 'gambar'} onClick={() => buka('gambar')} />
        {daftar.length > 0 && <Tb label="Kerangka" aria="Pilih kerangka tulisan" on={panel === 'kerangka'} onClick={() => buka('kerangka')} />}
        <Tb label={`Gaya${jumlahKlise ? ` (${jumlahKlise})` : ''}`} aria="Periksa gaya bahasa" on={panel === 'gaya'} onClick={() => buka('gaya')} />
      </div>}

      {panel === 'tautan' && <div className="mde-panel">
        <label>Alamat tautan<input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://… atau /layanan" inputMode="url" /></label>
        <label>Teks tautan<input value={teks} onChange={e => setTeks(e.target.value)} /></label>
        <div className="mde-act"><button type="button" onClick={sisipTautan}>Sisipkan tautan</button><button type="button" className="g" onClick={tutup}>Batal</button></div>
      </div>}

      {panel === 'gambar' && <div className="mde-panel">
        <div className="mde-img">{img ? <><img src={`/media/${img}?w=320`} alt="" /><code>{img.split('/').pop()}</code></> : <span className="dim">Belum ada gambar dipilih.</span>}
          <button type="button" className="g" onClick={() => setPick(true)}>{img ? 'Ganti gambar' : 'Pilih dari pustaka media'}</button></div>
        <label>Teks alternatif (wajib)<input value={alt} onChange={e => setAlt(e.target.value)} maxLength={200} placeholder="Jelaskan isi gambar" /></label>
        <label>Keterangan di bawah gambar (opsional)<input value={cap} onChange={e => setCap(e.target.value)} maxLength={200} /></label>
        <div className="mde-act"><button type="button" onClick={sisipGambar}>Sisipkan gambar</button><button type="button" className="g" onClick={tutup}>Batal</button></div>
        {pick && <MediaPicker canUpload={canUpload} onClose={() => setPick(false)} onPick={(k, a) => { setImg(k); setAlt(a); setInfo(''); setPick(false); }} />}
      </div>}

      {panel === 'kerangka' && <div className="mde-panel">
        <b>Pilih kerangka tulisan</b>
        <div className="mde-list">{daftar.map(k => <button type="button" key={k.kode} className={'mde-opt' + (pilih === k.kode ? ' on' : '')} onClick={() => setPilih(k.kode)} aria-pressed={pilih === k.kode}><b>{k.nama}</b><small className="dim">{k.ket}</small></button>)}</div>
        {pilih && <div className="mde-act">{value.trim()
          ? <><button type="button" className="d" onClick={() => pakaiKerangka(true)}>Ganti seluruh isi</button><button type="button" onClick={() => pakaiKerangka(false)}>Tambahkan di akhir</button></>
          : <button type="button" onClick={() => pakaiKerangka(true)}>Pakai kerangka ini</button>}<button type="button" className="g" onClick={tutup}>Batal</button></div>}
      </div>}

      {panel === 'gaya' && <div className="mde-panel">
        {temuan.length === 0 ? <p className="ok">Tidak ada frasa klise yang terdeteksi.</p> : <>
          <p><b>{jumlahKlise} frasa klise terdeteksi.</b> Tulis ulang bagian berikut.</p>
          <ul className="mde-klise">{temuan.map(t => <li key={t.label}><b>{t.label}</b> × {t.jumlah}<br /><small className="dim">Contoh: “{t.contoh}”. {t.saran}</small></li>)}</ul></>}
        <div className="mde-act"><button type="button" className="g" onClick={tutup}>Tutup</button></div>
      </div>}

      {info && <p className="err" role="alert">{info}</p>}
      <div className={'mde-body mde-' + mode}>
        {mode !== 'pratinjau' && <textarea id={id} ref={ta} className="mde-ta" rows={18} value={value} maxLength={max} disabled={disabled} onChange={e => onChange(e.target.value)} onKeyDown={kunci} spellCheck />}
        {mode !== 'tulis' && <div className="mde-pv prose" dangerouslySetInnerHTML={{ __html: html || '<p class="dim">Kosong.</p>' }} />}
      </div>
    </div>
  );
}
