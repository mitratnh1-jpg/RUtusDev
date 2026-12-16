// Uji renderer Markdown, impor Prompt Studio, dan pemeriksa gaya. Jalankan: npm run test:konten
import { build } from 'esbuild';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const dir = mkdtempSync(join(tmpdir(), 'rd-konten-'));
const entry = join(dir, 'e.ts');
const root = new URL('..', import.meta.url).pathname;
writeFileSync(entry, `export * from '${root}shared/md.ts'; export * from '${root}shared/gayaTulis.ts'; export { parseMd } from '${root}web/src/admin/mdImport.ts';`);
await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: join(dir, 'o.mjs'), logLevel: 'error' });
const M = await import(join(dir, 'o.mjs'));
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };

let h = M.renderMd('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>').html;
ok(!h.includes('<script') && !h.includes('<img') && h.includes('&lt;script&gt;'), 'HTML mentah di-escape');
h = M.renderMd('[x](javascript:alert(1)) [y](//evil.com) [z](/layanan) [w](https://a.id/?q="x")').html;
ok(!h.includes('href="javascript') && !h.includes('href="//') && h.includes('href="/layanan"') && h.includes('q=&quot;x&quot;') && h.includes('rel="noopener nofollow"'), 'tautan: hanya http(s) dan relatif, tanpa javascript:/protocol-relative');
h = M.renderMd('![Foto "kantor"](uploads/0123abcd-0123-4567-89ab-0123456789ab.webp "Kantor kami")').html;
ok(h.includes('<figure>') && h.includes('srcset="/media/uploads/0123abcd-0123-4567-89ab-0123456789ab.webp?w=320 320w') && h.includes('<figcaption>Kantor kami</figcaption>') && h.includes('alt="Foto &quot;kantor&quot;"') && h.includes('loading="lazy"'), 'gambar pustaka media → responsif + keterangan');
h = M.renderMd('![a](https://evil.com/x.png)\n\n![b](uploads/../../etc.webp)').html;
ok(!h.includes('<img') && !h.includes('href="https://evil.com'), 'gambar luar/kunci tidak valid tidak menjadi <img>');
h = M.renderMd('# Judul\n## Sub\n### Kecil\n\n1. satu\n2. dua\n\n- a\n- b\n\n> kutip\n\n---\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n```\n<b>x</b>\n```').html;
ok(h.includes('<h2 id="judul">') && h.includes('<h3 id="sub">') && h.includes('<h4') && h.includes('<ol>') && h.includes('<ul>') && h.includes('<blockquote>') && h.includes('<hr>') && h.includes('<table>') && h.includes('<pre><code>&lt;b&gt;x&lt;/b&gt;</code></pre>'), 'heading, daftar, kutipan, garis, tabel, blok kode');
h = M.renderMd('Satu **tebal** dan *miring* dan `kode`').html;
ok(h === '<p>Satu <strong>tebal</strong> dan <em>miring</em> dan <code>kode</code></p>', 'format inline (kompatibel isi lama)');
ok(M.renderMd('## A\n## A').html.includes('id="a-2"'), 'id heading unik');
ok(M.renderMd('').html === '' && M.renderMd(null).html === '', 'isi kosong aman');

let r = M.parseMd('articles', '```\n@@ Judul\nCara memilih hosting\n@@ Slug\nCara Memilih Hosting!\n@@ Isi\n## A\nTeks [PERLU VERIFIKASI: harga]\n@@ Deskripsi SEO\n' + 'x'.repeat(200) + '\n@@ Asal\nzz\n@@ Laporan verifikasi\n- cek harga\n```');
ok(r.fill.title === 'Cara memilih hosting' && !r.fill.slug && r.fill.body.startsWith('## A'), 'impor: kolom terbaca, slug tidak valid dibuang');
ok(r.fill.seo_description.length === 160 && r.over.length === 1 && r.review.includes('Isi') && r.unknown.some(x => x === 'Asal') && r.report === '- cek harga', 'impor: dipotong, ditandai verifikasi, laporan terbaca');
r = M.parseMd('projects', '@@ Judul\nToko A\n@@ Ringkasan\nRingkas\n@@ Isi\nIsi\n@@ Slug\ntoko-a');
ok(r.fill.slug === 'toko-a' && r.fill.summary === 'Ringkas', 'impor portofolio');

const t = M.periksaKlise('Di era digital ini, solusi terbaik bukan sekadar website, melainkan sistem. Bawa bisnis ke level berikutnya!');
ok(t.length >= 3 && t.some(x => x.label === 'di era digital') && t.some(x => x.label.startsWith('ke level')), 'pemeriksa gaya menemukan klise');
ok(M.periksaKlise('Website ini dimuat dalam 1,2 detik di jaringan 4G.').length === 0, 'teks konkret bersih');
ok(!/supabase/i.test(M.ATURAN_GAYA), 'aturan gaya tanpa nama vendor');
console.log(fail ? `\n${fail} GAGAL` : '\nKONTEN: SEMUA LULUS'); process.exit(fail ? 1 : 0);
