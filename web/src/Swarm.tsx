import { useEffect, useRef } from 'react';

// Kawanan logo RUtusDev di kartu oranye "Bersama klien".
// Diam: puluhan logo melayang pelan lalu bergantian membentuk KONTAINER (kotak bersusun) dan BARIS KODE (indentasi seperti editor).
// Ditekan (mouse/sentuh/pena): gelombang kejut, logo terlempar, berputar dan memencar tak karuan dengan jejak warna.
// Dilepas: semua kembali ke formasi dengan pegas yang memantul. Berhenti saat di luar layar; statis bila "kurangi gerakan".

type Slot = { x: number; y: number; s: number };
type Pt = {
  x: number; y: number; vx: number; vy: number; a: number; va: number; s: number; k: number; ph: number; f: number;
  hx: number; hy: number; hs: number; tr: number[];
};
type Frame = { slots: Slot[]; box?: [number, number, number, number]; kind: 'box' | 'code' | 'free' };

// Bentuk logo (viewBox 24) sebagai Path2D: satu persegi atas + tiga persegi bawah, sudut membulat.
const rr = (x: number, y: number, w = 6, r = 1.5) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${w - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${w - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}z`;

export default function Swarm() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d');
    const host = c.parentElement as HTMLElement;
    if (!g) return;
    const ctx = g;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = new Path2D(rr(9, 5)), bottom = new Path2D([rr(2, 13), rr(9, 13), rr(16, 13)].join(''));
    let w = 0, h = 0, raf = 0, vis = true, lastW = 0, lastH = 0, t0 = performance.now();
    let pts: Pt[] = [], frames: Frame[] = [];
    let press = 0, down = false;               // press: 0..1 (diperhalus), down: sedang ditekan
    const m = { x: 0, y: 0 };
    const rings: { x: number; y: number; t: number }[] = [];

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    // ---- formasi ----
    const build = () => {
      const n = Math.round(Math.min(64, Math.max(26, (w * h) / 2600)));
      const base = Math.min(24, Math.max(11, Math.min(w, h) / 8.5));
      const padX = w * 0.12, padY = h * 0.14;
      // 1) Kontainer: kisi kotak bersusun dalam bingkai
      const cols = Math.max(3, Math.round(Math.sqrt(n * (w / h)))), rows = Math.ceil(n / cols);
      const gx = (w - padX * 2) / cols, gy = (h - padY * 2 - 8) / rows;
      const box: Slot[] = Array.from({ length: n }, (_, i) => ({
        x: padX + gx * (i % cols + 0.5), y: padY + 8 + gy * (Math.floor(i / cols) + 0.5), s: Math.min(gx, gy) * 0.62 }));
      // 2) Kode: baris berindentasi dengan panjang beragam, seperti editor
      const code: Slot[] = [];
      const cs = Math.min(base * 0.9, 16), step = cs * 1.28, per = Math.floor((w - padX * 2) / step);
      const lines = Math.max(3, Math.floor((h - padY * 2) / (cs * 1.9)));
      let r = 0;
      while (code.length < n) {
        const indent = [0, 1, 2, 2, 1, 3, 0, 1][r % 8], len = 2 + ((r * 5 + 3) % 6);
        for (let i = 0; i < len && code.length < n; i++) {
          const col = indent * 2 + i;
          if (col >= per) break;
          code.push({ x: padX + step * (col + 0.5), y: padY + cs + (r % lines) * cs * 1.9 + Math.floor(r / lines) * 0, s: cs });
        }
        r++;
        if (r > 400) break;
      }
      while (code.length < n) code.push({ x: rand(padX, w - padX), y: rand(padY, h - padY), s: cs });
      // 3) Bebas: tersebar acak, melayang
      const free: Slot[] = Array.from({ length: n }, () => ({ x: rand(w * 0.06, w * 0.94), y: rand(h * 0.08, h * 0.92), s: rand(base * 0.7, base * 1.25) }));
      frames = [
        { slots: box, kind: 'box', box: [padX - 10, padY - 4, w - padX + 10, h - padY + 4] },
        { slots: code, kind: 'code', box: [padX - 12, padY - 6, w - padX + 12, h - padY + 6] },
        { slots: free, kind: 'free' },
      ];
      pts = Array.from({ length: n }, (_, i) => {
        const s0 = frames[0].slots[i];
        return { x: rand(0, w), y: rand(0, h), vx: 0, vy: 0, a: rand(-1, 1), va: 0, s: base, k: rand(0.7, 1.3), ph: rand(0, 6.28), f: Math.random(),
          hx: s0.x, hy: s0.y, hs: s0.s, tr: [] };
      });
    };

    const size = () => {
      lastW = c.offsetWidth; lastH = c.offsetHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = lastW; h = lastH; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      if (reduce) { for (const p of pts) { p.x = p.hx; p.y = p.hy; p.s = p.hs; p.a = 0; } paint(0); }
    };

    // ---- gambar ----
    const mark = (x: number, y: number, s: number, a: number, alpha: number, hue: number | null) => {
      ctx.save();
      ctx.translate(x, y); ctx.rotate(a); const k = s / 24; ctx.scale(k, k); ctx.translate(-12, -12);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#fff'; ctx.fill(bottom);
      ctx.fillStyle = hue == null ? '#4755f6' : `hsl(${hue} 95% 62%)`; ctx.fill(top);
      ctx.restore();
    };
    const paint = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      // bingkai kontainer / editor kode, memudar saat memencar
      const cyc = frames.length ? Math.floor(now / 9000) % 3 : 0, fr = frames[cyc];
      const calm = 1 - press;
      if (fr?.box && calm > 0.02) {
        const ph = (now % 9000) / 9000, fade = Math.min(1, Math.sin(ph * Math.PI) * 2.2) * calm;
        const [x1, y1, x2, y2] = fr.box;
        ctx.save(); ctx.globalAlpha = 0.5 * fade; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.setLineDash(fr.kind === 'box' ? [5, 5] : []);
        ctx.beginPath(); if ('roundRect' in ctx) ctx.roundRect(x1, y1, x2 - x1, y2 - y1, 12); else ctx.rect(x1, y1, x2 - x1, y2 - y1); ctx.stroke();
        ctx.setLineDash([]);
        if (fr.kind === 'code') { ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x1 + 12 + i * 10, y1 + 11, 2.2, 0, 7); ctx.fill(); } }
        else { ctx.beginPath(); ctx.moveTo(x1, y1 + 22); ctx.lineTo(x2, y1 + 22); ctx.stroke(); }
        ctx.restore();
      }
      const hue0 = (now / 12) % 360;
      for (const p of pts) {
        if (press > 0.15) for (let i = 0; i < p.tr.length; i += 3) {   // jejak bayangan saat memencar
          const al = (press * 0.32) * (1 - i / p.tr.length);
          mark(p.tr[i], p.tr[i + 1], p.s * 0.8, p.tr[i + 2], al, (hue0 + p.f * 120) % 360);
        }
        const pulse = 1 + Math.sin(now / 90 * p.k + p.ph) * 0.28 * press;
        mark(p.x, p.y, p.s * pulse, p.a, 0.9 - 0.1 * press, press > 0.2 ? (hue0 + p.f * 120) % 360 : null);
      }
      ctx.globalAlpha = 1;
      for (let i = rings.length - 1; i >= 0; i--) {                      // gelombang kejut
        const r = rings[i], age = (now - r.t) / 700;
        if (age >= 1) { rings.splice(i, 1); continue; }
        ctx.beginPath(); ctx.arc(r.x, r.y, 10 + age * Math.max(w, h) * 0.7, 0, 7);
        ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - age)})`; ctx.lineWidth = 2.4 * (1 - age) + 0.4; ctx.stroke();
      }
    };

    // ---- fisika ----
    let last = 0;
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (!vis || document.hidden) { last = 0; return; }
      const dt = last ? Math.min(2.2, (now - last) / 16.67) : 1; last = now;
      const target = down ? 1 : 0;
      press += (target - press) * (down ? 0.12 : 0.045) * dt;
      if (press < 0.002 && !down) press = 0;
      // formasi bergantian tiap 9 dtk (halus)
      const cyc = Math.floor(now / 9000) % frames.length, fr = frames[cyc];
      const k = 0.0105 * (1 - press) + 0.0004;                           // pegas lemah → gerak lambat
      const damp = down ? 0.992 : 0.9 - press * 0.05;
      const tt = now / 1000;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], sl = fr.slots[i];
        p.hx = sl.x; p.hy = sl.y; p.hs = sl.s;
        const drift = fr.kind === 'free' ? 14 : 5;
        const tx = p.hx + Math.sin(tt * 0.45 * p.k + p.ph) * drift, ty = p.hy + Math.cos(tt * 0.38 * p.k + p.ph * 1.3) * drift;
        p.vx += (tx - p.x) * k * dt; p.vy += (ty - p.y) * k * dt;
        if (press > 0.01) {
          const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) + 24, ux = dx / d, uy = dy / d;
          const A = press * (0.55 + p.f * 0.9);
          p.vx += (ux * 38 / d * 9 * A + -uy * 0.9 * A + Math.sin(tt * 7 * p.k + p.ph) * 0.65 * A) * dt;   // dorong + pusar + kacau
          p.vy += (uy * 38 / d * 9 * A + ux * 0.9 * A + Math.cos(tt * 6.3 * p.k + p.ph * 2) * 0.65 * A) * dt;
          p.va += (Math.sin(tt * 5 + p.ph) * 0.02 + (p.f - 0.5) * 0.015) * press * dt;
        }
        const sp = Math.hypot(p.vx, p.vy), cap = 3 + press * 15;
        if (sp > cap) { p.vx *= cap / sp; p.vy *= cap / sp; }
        const dm = Math.pow(damp, dt);
        p.vx *= dm; p.vy *= dm; p.x += p.vx * dt; p.y += p.vy * dt;
        // pantul lembut di tepi kartu
        const m2 = 6;
        if (p.x < m2) { p.x = m2; p.vx = Math.abs(p.vx) * 0.9; } else if (p.x > w - m2) { p.x = w - m2; p.vx = -Math.abs(p.vx) * 0.9; }
        if (p.y < m2) { p.y = m2; p.vy = Math.abs(p.vy) * 0.9; } else if (p.y > h - m2) { p.y = h - m2; p.vy = -Math.abs(p.vy) * 0.9; }
        // sudut: lambat menuju miring kecil saat tenang; berputar liar saat ditekan
        const idleA = fr.kind === 'free' ? Math.sin(tt * 0.5 * p.k + p.ph) * 0.35 : 0;
        p.va += (idleA - p.a) * 0.004 * (1 - press) * dt;
        p.va *= Math.pow(down ? 0.995 : 0.93, dt); p.a += p.va * dt;
        p.s += ((p.hs * (1 + press * (p.f - 0.3) * 0.9)) - p.s) * 0.08 * dt;
        if (press > 0.15) { p.tr.unshift(p.x, p.y, p.a); if (p.tr.length > 18) p.tr.length = 18; } else if (p.tr.length) p.tr.length = 0;
      }
      paint(now);
    };

    // ---- input ----
    const pos = (e: PointerEvent) => { const r = host.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pos(e); down = true; rings.push({ x: m.x, y: m.y, t: performance.now() });
      for (const p of pts) {                                              // impuls awal: ledakan dari titik tekan
        const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) + 20, f = Math.min(16, 900 / d) * (0.6 + p.f);
        p.vx += (dx / d) * f + rand(-3, 3); p.vy += (dy / d) * f + rand(-3, 3); p.va += rand(-0.35, 0.35);
      }
      try { host.setPointerCapture(e.pointerId); } catch { /* abaikan */ }
      host.classList.add('swarm-on');
    };
    const onMove = (e: PointerEvent) => { if (down) pos(e); };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false; host.classList.remove('swarm-on');
      try { host.releasePointerCapture(e.pointerId); } catch { /* abaikan */ }
      rings.push({ x: m.x, y: m.y, t: performance.now() });
    };
    const noMenu = (e: Event) => e.preventDefault();
    const rs = () => { if (c.offsetWidth !== lastW || c.offsetHeight !== lastH) size(); };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { threshold: 0 });
    io.observe(host);
    if (!reduce) host.addEventListener('pointerdown', onDown);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerup', onUp); host.addEventListener('pointercancel', onUp); host.addEventListener('lostpointercapture', onUp as EventListener);
    host.addEventListener('contextmenu', noMenu); addEventListener('resize', rs);
    size();
    if (!reduce) raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', rs);
      host.removeEventListener('pointerdown', onDown); host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerup', onUp); host.removeEventListener('pointercancel', onUp); host.removeEventListener('lostpointercapture', onUp as EventListener);
      host.removeEventListener('contextmenu', noMenu); host.classList.remove('swarm-on');
    };
  }, []);
  return <canvas className="swarm" ref={ref} aria-hidden="true" />;
}
