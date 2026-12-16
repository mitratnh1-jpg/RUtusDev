// Kompresi gambar di peramban sebelum diunggah ke R2 (server tidak ikut menanggung beban, dan R2 hanya menyimpan berkas kecil).
// Strategi: decode sekali → skala ke sisi terpanjang ≤ maxSide → encode WebP dengan kualitas adaptif sampai ≤ targetBytes →
// bila masih besar, perkecil dimensi bertahap (tidak di bawah minSide). Maksimal 6× encode per gambar; hasil terkecil dipakai.
// Encode ulang membuang metadata EXIF/GPS. GIF (bisa beranimasi) dan PDF dikirim apa adanya.
export type PackOpts = { maxSide: number; minSide: number; targetBytes: number; qualities: number[] };
export type Packed = { file: File; before: number; after: number; resized: boolean; width?: number; height?: number };

export const PACK_MEDIA: PackOpts = { maxSide: 1600, minSide: 960, targetBytes: 250 * 1024, qualities: [0.82, 0.74, 0.66, 0.58] };
export const PACK_PROOF: PackOpts = { maxSide: 1800, minSide: 1200, targetBytes: 450 * 1024, qualities: [0.86, 0.8, 0.72] };
export const MAX_INPUT = 40_000_000;

const encode = (cv: HTMLCanvasElement | OffscreenCanvas, type: string, q: number): Promise<Blob | null> =>
  'convertToBlob' in cv ? cv.convertToBlob({ type, quality: q }).catch(() => null) : new Promise(res => (cv as HTMLCanvasElement).toBlob(res, type, q));

export async function packImage(file: File, o: PackOpts = PACK_MEDIA): Promise<Packed> {
  const keep: Packed = { file, before: file.size, after: file.size, resized: false };
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || typeof createImageBitmap !== 'function') return keep;
  let bmp: ImageBitmap | null = null;
  try {
    bmp = await createImageBitmap(file); // orientasi EXIF diterapkan otomatis oleh peramban modern
    const longest = Math.max(bmp.width, bmp.height);
    let side = Math.min(longest, o.maxSide), best: Blob | null = null, bestType = 'image/webp', bw = bmp.width, bh = bmp.height, enc = 0;
    while (enc < 6) {
      const s = side / longest, w = Math.max(1, Math.round(bmp.width * s)), h = Math.max(1, Math.round(bmp.height * s));
      const cv: HTMLCanvasElement | OffscreenCanvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
      const ctx = cv.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
      if (!ctx) break;
      ctx.imageSmoothingQuality = 'high'; ctx.drawImage(bmp, 0, 0, w, h);
      let done = false;
      for (const q of o.qualities) {
        if (enc++ >= 6) break;
        let b = await encode(cv, 'image/webp', q), t = 'image/webp';
        if (b && b.type !== 'image/webp') { b = await encode(cv, 'image/jpeg', q); t = 'image/jpeg'; } // peramban tanpa encoder WebP
        if (!b) continue;
        if (!best || b.size < best.size) { best = b; bestType = t; bw = w; bh = h; }
        if (b.size <= o.targetBytes) { done = true; break; }
      }
      if (done || side <= o.minSide) break;
      side = Math.max(o.minSide, Math.round(side * 0.8));
    }
    if (!best) return keep;
    const resized = bw < bmp.width;
    if (best.size >= file.size && file.type !== 'image/jpeg' && !resized) return { ...keep, width: bmp.width, height: bmp.height }; // jangan memperbesar PNG/WebP yang sudah efisien
    const out = new File([best], file.name.replace(/\.[^.]+$/, '') + (bestType === 'image/webp' ? '.webp' : '.jpg'), { type: bestType });
    return { file: out, before: file.size, after: out.size, resized, width: bw, height: bh };
  } catch { return keep; } finally { bmp?.close(); }
}

export const kb = (n: number) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
