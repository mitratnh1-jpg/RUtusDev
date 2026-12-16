import { useEffect, useRef, useState } from 'react';
import { api, upload, errMsg, type Page } from './api';
import { useLoad } from './ui';
import { kb } from '../imgPack';
import type { Row } from './types';

// Pustaka media dalam lembar mengambang: pilih gambar yang sudah ada atau unggah baru (dikompres di peramban, anti-duplikat di server).
export function MediaPicker({ onPick, onClose, canUpload }: { onPick: (key: string, alt: string) => void; onClose: () => void; canUpload: boolean }) {
  const [page, setPage] = useState(1), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [alt, setAlt] = useState('');
  const { data, err, reload } = useLoad(() => api<Page<Row>>(`media?page=${page}`), [page]);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', esc); return () => document.removeEventListener('keydown', esc);
  }, [onClose]);
  const add = async (f?: File) => {
    if (!f) return;
    if (!alt.trim()) { setMsg('Isi teks alternatif dulu, lalu pilih berkas lagi.'); return; }
    setBusy(true); setMsg('Mengompres dan mengunggah…');
    try {
      const r = await upload(f, alt.trim());
      onPick(r.object_key, r.alt_text || alt.trim());
    } catch (x) { setMsg(errMsg(x)); reload(); } finally { setBusy(false); }
  };
  return (
    <div className="mp" role="dialog" aria-modal="true" aria-label="Pustaka media">
      <div className="shade" onClick={onClose} />
      <div className="mp-box" ref={box} tabIndex={-1}>
        <div className="mp-hd"><b>Pilih gambar</b><button type="button" className="mp-x" onClick={onClose} aria-label="Tutup pustaka media">✕</button></div>
        {canUpload && <div className="mp-up">
          <label>Teks alternatif untuk unggahan baru<input value={alt} maxLength={200} onChange={e => setAlt(e.target.value)} placeholder="Jelaskan isi gambar" /></label>
          <label>Unggah gambar baru (dikompres otomatis)<input type="file" disabled={busy} accept="image/png,image/jpeg,image/webp,image/gif" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; void add(f); }} /></label>
        </div>}
        {(msg || err) && <p className={err ? 'err' : 'dim'} role="status">{err || msg}</p>}
        {!data && !err && <p className="dim">Memuat…</p>}
        {data && <div className="mp-grid">{data.rows.map(r => (
          <button type="button" key={r.id} className="mp-it" onClick={() => onPick(r.object_key, r.alt_text || '')} title={r.alt_text || r.object_key}>
            <img src={`/media/${r.object_key}?w=320`} alt="" loading="lazy" decoding="async" />
            <small>{r.alt_text || 'tanpa teks alternatif'}{r.size ? ` · ${kb(r.size)}` : ''}</small>
          </button>))}</div>}
        {data && !data.rows.length && <p className="dim">Belum ada gambar.</p>}
        {data && data.total > data.per && <div className="pager">
          <button type="button" className="g" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Sebelumnya</button>
          <span className="dim">Halaman {page} dari {Math.ceil(data.total / data.per)}</span>
          <button type="button" className="g" disabled={page * data.per >= data.total} onClick={() => setPage(page + 1)}>Berikutnya →</button>
        </div>}
      </div>
    </div>
  );
}
