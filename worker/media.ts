import type { Env } from './index';

// Ukuran yang boleh diminta lewat ?w=… (daftar tetap agar tidak bisa dipakai membanjiri transformasi/cache).
const IMG_WIDTHS = [320, 480, 640, 960, 1280, 1600, 1920];
const MEDIA_RE = /^uploads\/[0-9a-f-]{36}\.(png|jpg|webp|gif)$/;
const IMMUTABLE = 'public, max-age=31536000, immutable';
// SHA-256 isi berkas → 32 hex pertama dalam format UUID (tetap cocok dengan pola kunci uploads/<36 karakter>).
export async function contentId(buf: ArrayBuffer): Promise<string> {
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf)).slice(0, 16)].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}
const mediaCacheKey = (origin: string, key: string, w = 0, fmt = '') => new Request(`${origin}/media/${key}${w ? `?w=${w}&f=${fmt}` : '?o=1'}`);
// Saat media dihapus: buang salinan di cache lokasi ini (lokasi lain kedaluwarsa sendiri; objek R2 sudah hilang sehingga cache miss → 404).
export async function purgeMediaCache(origin: string, key: string): Promise<void> {
  const jobs = [caches.default.delete(mediaCacheKey(origin, key))];
  for (const w of IMG_WIDTHS) for (const f of ['avif', 'webp']) jobs.push(caches.default.delete(mediaCacheKey(origin, key, w, f)));
  await Promise.allSettled(jobs);
}
// Penyajian media hemat R2: setiap varian (asli atau hasil transformasi) di-cache di edge, jadi R2 hanya dibaca saat cache miss.
// ETag + If-None-Match → 304 tanpa body. Nama kunci dari hash isi sehingga aman di-cache selamanya (immutable).
export async function media(req: Request, env: Env, ctx: ExecutionContext, key: string): Promise<Response> {
  if (!MEDIA_RE.test(key)) return new Response('Not found', { status: 404 });
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  const url = new URL(req.url), w = Number(url.searchParams.get('w')), acc = req.headers.get('Accept') || '';
  const fmt = /image\/avif/.test(acc) ? 'avif' : /image\/webp/.test(acc) ? 'webp' : '';
  const tx = !!env.IMAGES && !!fmt && IMG_WIDTHS.includes(w) && !key.endsWith('.gif'); // GIF dibiarkan utuh (bisa beranimasi)
  const ck = mediaCacheKey(url.origin, key, tx ? w : 0, tx ? fmt : '');
  const cond = (r: Response) => {
    const tag = r.headers.get('ETag'), inm = req.headers.get('If-None-Match');
    if (tag && inm && inm.split(',').some(x => x.trim() === tag)) return new Response(null, { status: 304, headers: { ETag: tag, 'Cache-Control': IMMUTABLE, Vary: 'Accept' } });
    return req.method === 'HEAD' ? new Response(null, { status: r.status, headers: r.headers }) : r;
  };
  const hit = await caches.default.match(ck);
  if (hit) return cond(hit);
  const tag = `"${key.slice(8, 44)}${tx ? `-${w}-${fmt}` : ''}"`;
  if (tx) {
    const src = await env.MEDIA.get(key);
    if (!src) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
    try {
      const out = (await env.IMAGES!.input(src.body).transform({ width: w, fit: 'scale-down' }).output({ format: `image/${fmt}`, quality: 80 })).response();
      const res = new Response(out.body, { headers: { 'Content-Type': `image/${fmt}`, 'Cache-Control': IMMUTABLE, Vary: 'Accept', ETag: tag, 'X-Content-Type-Options': 'nosniff' } });
      ctx.waitUntil(caches.default.put(ck, res.clone()));
      return cond(res);
    } catch (e) { console.error('images', e); } // gagal mengubah → jatuh ke berkas asli di bawah
  }
  const o = await env.MEDIA.get(key);
  if (!o) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const res = new Response(o.body, { headers: { 'Content-Type': o.httpMetadata?.contentType || 'application/octet-stream',
    'Cache-Control': IMMUTABLE, 'X-Content-Type-Options': 'nosniff', Vary: 'Accept', ETag: `"${key.slice(8, 44)}"` } });
  if (!tx) ctx.waitUntil(caches.default.put(mediaCacheKey(url.origin, key), res.clone()));
  return cond(res);
}

