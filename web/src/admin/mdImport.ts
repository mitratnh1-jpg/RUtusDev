// Mengurai keluaran AI berpenanda "@@ Nama Kolom" menjadi nilai formulir. Murni sisi-klien: hanya MENGISI formulir sebagai draf,
// tidak menyimpan apa pun. Label harus sama dengan penanda yang diminta Prompt Studio.
type Spec = Record<string, [key: string, max: number]>;
export const MD_IMPORT: Record<string, Spec> = {
  articles: { judul: ['title', 200], slug: ['slug', 100], 'kutipan singkat': ['excerpt', 300], isi: ['body', 60000], 'judul seo': ['seo_title', 70], 'deskripsi seo': ['seo_description', 160] },
  projects: { judul: ['title', 200], slug: ['slug', 100], ringkasan: ['summary', 300], isi: ['body', 60000] },
};
export type Imported = { fill: Record<string, string>; unknown: string[]; over: string[]; review: string[]; report: string };
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
const SLUG_OK = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseMd(tab: string, raw: string): Imported {
  const spec = MD_IMPORT[tab] || {}, out: Imported = { fill: {}, unknown: [], over: [], review: [], report: '' };
  let lines = raw.replace(/\r/g, '').split('\n');
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  if (lines.length > 1 && /^```/.test(lines[0].trim()) && /^```\s*$/.test(lines[lines.length - 1])) lines = lines.slice(1, -1);
  let label: string | null = null, buf: string[] = [];
  const flush = () => {
    if (label === null) return;
    const val = buf.join('\n').trim(), n = norm(label), hit = spec[n];
    if (n === 'laporan verifikasi') { if (val && val !== '-') out.report = val; return; }
    if (!val || val === '-') return;
    if (!hit) { out.unknown.push(label); return; }
    let v = val;
    if (hit[0] === 'slug') { v = v.toLowerCase(); if (!SLUG_OK.test(v)) { out.unknown.push(`Slug "${val.slice(0, 40)}" tidak valid (dikosongkan, dibuat otomatis dari judul)`); return; } }
    if (v.length > hit[1]) { out.over.push(`${label} (${v.length}/${hit[1]} karakter, dipotong)`); v = v.slice(0, hit[1]); }
    out.fill[hit[0]] = v;
    if (/\[PERLU VERIFIKASI/i.test(v)) out.review.push(label);
  };
  for (const l of lines) { const m = /^@@\s*(.+?)\s*$/.exec(l); if (m) { flush(); label = m[1]; buf = []; } else if (label !== null) buf.push(l); }
  flush();
  return out;
}
