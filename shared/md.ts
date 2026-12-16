// Markdown aman, dipakai Worker (halaman artikel, studi kasus, layanan) DAN panel admin (pratinjau editor), jadi hasilnya identik.
// Semua teks di-escape lebih dulu; HTML mentah tidak pernah dijalankan. Tautan hanya http(s) atau jalur relatif "/…" (bukan "//").
// Gambar hanya dari pustaka media situs (kunci uploads/<id>.<ext>), disajikan responsif lewat /media/<kunci>?w=… (AVIF/WebP).
// Didukung: # ## ### (→ h2–h4 + id), paragraf, **tebal**, *miring*, `kode`, tautan, daftar poin/bernomor, > kutipan, tabel,
// ``` blok kode, --- garis, dan gambar ![alt](uploads/….webp "keterangan").
export const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const slugify = (s: string): string => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
export const MEDIA_KEY_RE = /^uploads\/[0-9a-f-]{36}\.(?:png|jpg|webp|gif)$/;
const IMG_LINE = /^!\[([^\]]*)\]\(\s*\/?(?:media\/)?(\S+?)(?:\s+"([^"]*)")?\s*\)\s*$/;
const WIDTHS = [320, 640, 960, 1280];

export function picture(key: string, alt: string, sizes = '(max-width: 760px) 100vw, 760px', extra = ''): string {
  const k = esc(key);
  if (/\.gif$/.test(key)) return `<img ${extra} src="/media/${k}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  return `<img ${extra} src="/media/${k}?w=960" srcset="${WIDTHS.map(w => `/media/${k}?w=${w} ${w}w`).join(', ')}" sizes="${sizes}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
}

export type MdHeading = { level: 2 | 3 | 4; text: string; id: string };
export type MdResult = { html: string; headings: MdHeading[]; words: number; images: string[] };

const stripInline = (t: string) => t.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').trim();
export const wordCount = (src: string | null | undefined): number =>
  (String(src ?? '').replace(/```[\s\S]*?```/g, ' ').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#>*`|_-]+/g, ' ').match(/[\p{L}\p{N}]+/gu) || []).length;
const SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const cells = (row: string) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());

const inline = (t: string) => esc(t)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
  .replace(/(^|[^!])\[([^\]]+)\]\(((?:https?:\/\/|\/(?![\/\\]))[^\s)]+)\)/g, (_m, p, a, u) => `${p}<a href="${u.replace(/"/g, '%22')}"${/^https?:/.test(u) ? ' rel="noopener nofollow" target="_blank"' : ''}>${a}</a>`);

export function renderMd(src: unknown): MdResult {
  const out: string[] = [], headings: MdHeading[] = [], used = new Set<string>(), images: string[] = [];
  const text = String(src ?? '');
  if (!text.trim()) return { html: '', headings, words: 0, images };
  let para: string[] = [], list: string[] = [], lt: 'ul' | 'ol' | '' = '', ls = 1, quote: string[] = [], code: string[] | null = null;
  const fp = () => { if (para.length) { out.push(`<p>${para.map(inline).join('<br>')}</p>`); para = []; } };
  const fl = () => { if (list.length) { out.push(`<${lt}${lt === 'ol' && ls !== 1 ? ` start="${ls}"` : ''}>${list.map(x => `<li>${inline(x)}</li>`).join('')}</${lt}>`); list = []; lt = ''; } };
  const fq = () => { if (quote.length) { out.push(`<blockquote><p>${quote.map(inline).join('<br>')}</p></blockquote>`); quote = []; } };
  const all = () => { fp(); fl(); fq(); };
  const lines = text.replace(/\r/g, '').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (code) { if (/^\s*```/.test(line)) { out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`); code = null; } else code.push(line); continue; }
    if (/^\s*```/.test(line)) { all(); code = []; continue; }
    const q = /^\s*>\s?(.*)$/.exec(line);
    if (q) { fp(); fl(); quote.push(q[1]); continue; }
    if (quote.length) fq();
    const h = /^(#{1,3})\s+(.+)$/.exec(line), ul = /^\s*[-*]\s+(.+)$/.exec(line), ol = /^\s*(\d{1,3})[.)]\s+(.+)$/.exec(line);
    const img = IMG_LINE.exec(line.trim()), key = img && MEDIA_KEY_RE.test(img[2]) ? img[2] : '';
    if (h) {
      all(); const level = (h[1].length + 1) as 2 | 3 | 4, t = stripInline(h[2]);
      let id = slugify(t) || `bagian-${headings.length + 1}`; for (let n = 2; used.has(id); n++) id = `${slugify(t) || 'bagian'}-${n}`; used.add(id);
      headings.push({ level, text: t, id }); out.push(`<h${level} id="${id}">${inline(h[2])}</h${level}>`);
    } else if (/^\s*([-*_])\1{2,}\s*$/.test(line)) { all(); out.push('<hr>'); }
    else if (key) { all(); images.push(key); const cap = img![3] || ''; out.push(`<figure>${picture(key, img![1])}${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`); }
    else if (line.trim().startsWith('|') && i + 1 < lines.length && SEP.test(lines[i + 1]) && lines[i + 1].includes('-')) {
      all(); const head = cells(line), rows: string[][] = []; let j = i + 2;
      while (j < lines.length && lines[j].trim().startsWith('|')) { rows.push(cells(lines[j])); j++; }
      out.push(`<div class="tbl" role="region" aria-label="Tabel" tabindex="0"><table><thead><tr>${head.map(c => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${head.map((_, k) => `<td>${inline(r[k] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      i = j - 1;
    }
    else if (ul || ol) { fp(); const t = ul ? 'ul' : 'ol'; if (lt && lt !== t) fl(); if (!list.length) { lt = t; ls = ol ? Number(ol[1]) : 1; } list.push((ul || ol)![ul ? 1 : 2]); }
    else if (!line.trim()) all();
    else { fl(); para.push(line.trim()); }
  }
  if (code) out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
  all();
  return { html: out.join(''), headings, words: wordCount(text), images };
}

export const plain = (s: unknown, n = 160): string => {
  const t = String(s ?? '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#*`>_|-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : t;
};
