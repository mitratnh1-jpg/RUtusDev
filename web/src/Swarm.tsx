import { useEffect, useRef } from 'react';

// Kartu oranye "Bersama klien": BOLA DUNIA berputar pelan, logo RUtusDev menempel di permukaannya (pita lintang seperti kotak/kontainer)
// dan di satu cincin orbit, ikut berputar mengikuti alur bola.
// Ditekan (mouse/sentuh/pena): gelombang kejut, logo terlepas dari bola, memencar tak karuan dalam 3D (berputar, berdenyut, berubah warna, berjejak).
// Dilepas: semua tertarik kembali ke posisinya di bola yang masih berputar. Berhenti di luar layar; statis bila "kurangi gerakan".

type P = {
  x: number; y: number; z: number; vx: number; vy: number; vz: number;
  hx: number; hy: number; hz: number;               // posisi asal di kerangka bola
  s: number; hs: number; a: number; va: number; f: number; k: number; ph: number; tr: number[];
};

const rr = (x: number, y: number, w = 6, r = 1.5) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${w - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${w - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}z`;
const DEG = Math.PI / 180;

export default function Swarm() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d');
    const host = c.parentElement as HTMLElement;
    if (!g) return;
    const ctx = g;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = new Path2D(rr(9, 5)), bottom = new Path2D([rr(2, 13), rr(9, 13), rr(16, 13)].join(''));
    let w = 0, h = 0, cx = 0, cy = 0, R = 100, F = 400, raf = 0, vis = true, lastW = 0, lastH = 0, last = 0;
    let yaw = 0.6, tilt = 0.4, press = 0, down = false;
    let cY = 1, sY = 0, cT = 1, sT = 0;
    let pts: P[] = [], order: P[] = [];
    let wire: Float32Array[] = [], wproj: Float32Array[] = [];
    const m = { x: 0, y: 0 };
    const rings: { x: number; y: number; t: number }[] = [];
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const T = [0, 0, 0];

    const setRot = () => { cY = Math.cos(yaw); sY = Math.sin(yaw); cT = Math.cos(tilt); sT = Math.sin(tilt); };
    const tf = (x: number, y: number, z: number) => {                 // putar Y (yaw) lalu miring X (tilt)
      const x1 = x * cY + z * sY, z1 = -x * sY + z * cY;
      T[0] = x1; T[1] = y * cT - z1 * sT; T[2] = y * sT + z1 * cT;
    };

    const build = () => {
      R = Math.min(w, h) * 0.36; F = R * 4.2; cx = w / 2; cy = h / 2;
      const ns = Math.round(Math.min(90, Math.max(30, (R * R) / 190)));
      const base = Math.min(19, Math.max(9, R * 0.16));
      const bands = 7, lats: number[] = [], cos: number[] = [];
      for (let b = 0; b < bands; b++) { const lat = (-66 + (132 * b) / (bands - 1)) * DEG; lats.push(lat); cos.push(Math.cos(lat)); }
      const sum = cos.reduce((a, b) => a + b, 0), homes: number[][] = [];
      for (let b = 0; b < bands; b++) {
        const cnt = Math.max(4, Math.round((ns * cos[b]) / sum));
        for (let j = 0; j < cnt; j++) {
          const lon = ((j + (b % 2) * 0.5) / cnt) * Math.PI * 2;
          homes.push([R * cos[b] * Math.cos(lon), R * Math.sin(lats[b]), R * cos[b] * Math.sin(lon)]);
        }
      }
      const rn = Math.round(ns * 0.16) + 5, rad = R * 1.34, rt = 0.45;
      for (let j = 0; j < rn; j++) {                                    // cincin orbit miring, ikut berputar bersama bola
        const u = (j / rn) * Math.PI * 2, x = rad * Math.cos(u), z = rad * Math.sin(u);
        homes.push([x * Math.cos(rt), x * Math.sin(rt), z]);
      }
      pts = homes.map(([hx, hy, hz]) => ({ x: hx, y: hy, z: hz, vx: 0, vy: 0, vz: 0, hx, hy, hz, s: base, hs: base * rand(0.85, 1.15), a: 0, va: 0,
        f: Math.random(), k: rand(0.7, 1.3), ph: rand(0, 6.28), tr: [] }));
      order = pts.slice();
      // kerangka kawat: 8 meridian, 5 paralel, 1 cincin
      wire = [];
      for (let i = 0; i < 8; i++) {
        const phi = (i / 8) * Math.PI * 2, a: number[] = [];
        for (let lat = -90; lat <= 90; lat += 10) { const L = lat * DEG; a.push(R * Math.cos(L) * Math.cos(phi), R * Math.sin(L), R * Math.cos(L) * Math.sin(phi)); }
        wire.push(new Float32Array(a));
      }
      for (const lat of [-60, -30, 0, 30, 60]) {
        const L = lat * DEG, a: number[] = [];
        for (let lon = 0; lon <= 360; lon += 10) { const o = lon * DEG; a.push(R * Math.cos(L) * Math.cos(o), R * Math.sin(L), R * Math.cos(L) * Math.sin(o)); }
        wire.push(new Float32Array(a));
      }
      const ring: number[] = [];
      for (let lon = 0; lon <= 360; lon += 6) { const u = lon * DEG, x = rad * Math.cos(u), z = rad * Math.sin(u); ring.push(x * Math.cos(rt), x * Math.sin(rt), z); }
      wire.push(new Float32Array(ring));
      wproj = wire.map(a => new Float32Array(a.length));
    };

    const size = () => {
      lastW = c.offsetWidth; lastH = c.offsetHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = lastW; h = lastH; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build(); setRot();
      for (const p of pts) { tf(p.hx, p.hy, p.hz); p.x = T[0]; p.y = T[1]; p.z = T[2]; }
      if (reduce) paint(0);
    };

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
      const calm = 1 - press * 0.85;
      // bola: cakram lembut + garis tepi
      const gr = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.08, cx, cy, R);
      gr.addColorStop(0, `rgba(255,255,255,${0.3 * calm})`); gr.addColorStop(1, `rgba(255,255,255,${0.04 * calm})`);
      ctx.globalAlpha = 1; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${0.4 * calm})`; ctx.lineWidth = 1.2; ctx.stroke();
      // kerangka kawat diproyeksikan: belakang redup, depan lebih terang
      for (let i = 0; i < wire.length; i++) {
        const a = wire[i], o = wproj[i];
        for (let j = 0; j < a.length; j += 3) {
          tf(a[j], a[j + 1], a[j + 2]); const ps = F / (F - T[2]);
          o[j] = cx + T[0] * ps; o[j + 1] = cy + T[1] * ps; o[j + 2] = T[2];
        }
      }
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        for (let i = 0; i < wproj.length; i++) {
          const o = wproj[i];
          for (let j = 3; j < o.length; j += 3) {
            const front = o[j + 2] + o[j - 1] > 0;
            if ((pass === 1) !== front) continue;
            ctx.moveTo(o[j - 3], o[j - 2]); ctx.lineTo(o[j], o[j + 1]);
          }
        }
        ctx.strokeStyle = `rgba(255,255,255,${(pass ? 0.34 : 0.12) * calm})`; ctx.lineWidth = pass ? 1.1 : 0.8; ctx.stroke();
      }
      // logo, urut dari yang terjauh
      order.sort((a, b) => a.z - b.z);
      const hue0 = (now / 12) % 360, zr = R * 2.8;
      for (const p of order) {
        const ps = F / Math.max(F * 0.2, F - p.z), sx = cx + p.x * ps, sy = cy + p.y * ps;
        const dn = Math.min(1, Math.max(0, (p.z + R * 1.4) / zr)), sz = p.s * ps * (0.6 + 0.4 * dn);
        const hue = press > 0.2 ? (hue0 + p.f * 120) % 360 : null;
        if (press > 0.15) for (let i = 0; i < p.tr.length; i += 4) {      // jejak bayangan saat memencar
          mark(p.tr[i], p.tr[i + 1], p.tr[i + 3] * 0.8, p.tr[i + 2], press * 0.3 * (1 - i / p.tr.length), hue ?? 0);
        }
        const pulse = 1 + Math.sin(now / 90 * p.k + p.ph) * 0.28 * press;
        mark(sx, sy, sz * pulse, p.a, 0.3 + 0.62 * dn, hue);
        if (press > 0.15) { p.tr.unshift(sx, sy, p.a, sz); if (p.tr.length > 24) p.tr.length = 24; } else if (p.tr.length) p.tr.length = 0;
      }
      ctx.globalAlpha = 1;
      for (let i = rings.length - 1; i >= 0; i--) {                        // gelombang kejut
        const r = rings[i], age = (now - r.t) / 700;
        if (age >= 1) { rings.splice(i, 1); continue; }
        ctx.beginPath(); ctx.arc(r.x, r.y, 10 + age * Math.max(w, h) * 0.7, 0, 7);
        ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - age)})`; ctx.lineWidth = 2.4 * (1 - age) + 0.4; ctx.stroke();
      }
    };

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (!vis || document.hidden) { last = 0; return; }
      const dtf = last ? Math.min(2.2, (now - last) / 16.67) : 1; last = now;
      press += ((down ? 1 : 0) - press) * (down ? 0.12 : 0.045) * dtf;
      if (press < 0.002 && !down) press = 0;
      yaw += (0.3 + press * 2.4) * (dtf / 60);                              // bola berputar; makin cepat saat ditekan
      tilt = 0.4 + Math.sin(now / 5200) * 0.06;
      setRot();
      const k = 0.0025 + (1 - press) * 0.085, damp = down ? 0.992 : 0.84 + press * 0.1, tt = now / 1000;
      const pw = { x: m.x - cx, y: m.y - cy };
      for (const p of pts) {
        tf(p.hx, p.hy, p.hz);
        p.vx += (T[0] - p.x) * k * dtf; p.vy += (T[1] - p.y) * k * dtf; p.vz += (T[2] - p.z) * k * dtf;   // tertarik ke posisinya di bola yang berputar
        if (press > 0.01) {
          const dx = p.x - pw.x, dy = p.y - pw.y, dz = p.z, d = Math.hypot(dx, dy, dz) + 30, A = press * (0.55 + p.f * 0.9);
          const push = (420 / d) * A * 0.6;
          p.vx += (dx / d * push - p.y / R * 0.9 * A + Math.sin(tt * 7 * p.k + p.ph) * 0.7 * A) * dtf;
          p.vy += (dy / d * push + p.x / R * 0.9 * A + Math.cos(tt * 6.3 * p.k + p.ph * 2) * 0.7 * A) * dtf;
          p.vz += (dz / d * push + Math.sin(tt * 5.1 * p.k + p.ph * 3) * 0.8 * A) * dtf;
          p.va += (Math.sin(tt * 5 + p.ph) * 0.02 + (p.f - 0.5) * 0.015) * press * dtf;
        }
        const sp = Math.hypot(p.vx, p.vy, p.vz), cap = 4 + press * 16;
        if (sp > cap) { const q = cap / sp; p.vx *= q; p.vy *= q; p.vz *= q; }
        const dm = Math.pow(damp, dtf);
        p.vx *= dm; p.vy *= dm; p.vz *= dm; p.x += p.vx * dtf; p.y += p.vy * dtf; p.z += p.vz * dtf;
        const bx = w / 2 - 8, by = h / 2 - 8, bz = R * 1.8;                 // pantul lembut di tepi kartu
        if (p.x < -bx) { p.x = -bx; p.vx = Math.abs(p.vx) * 0.9; } else if (p.x > bx) { p.x = bx; p.vx = -Math.abs(p.vx) * 0.9; }
        if (p.y < -by) { p.y = -by; p.vy = Math.abs(p.vy) * 0.9; } else if (p.y > by) { p.y = by; p.vy = -Math.abs(p.vy) * 0.9; }
        if (p.z < -bz) { p.z = -bz; p.vz = Math.abs(p.vz) * 0.9; } else if (p.z > bz) { p.z = bz; p.vz = -Math.abs(p.vz) * 0.9; }
        p.va += (0 - p.a) * 0.01 * (1 - press) * dtf; p.va *= Math.pow(down ? 0.995 : 0.92, dtf); p.a += p.va * dtf;
        p.s += ((p.hs * (1 + press * (p.f - 0.3) * 0.9)) - p.s) * 0.08 * dtf;
      }
      paint(now);
    };

    const pos = (e: PointerEvent) => { const r = host.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pos(e); down = true; rings.push({ x: m.x, y: m.y, t: performance.now() });
      const pw = { x: m.x - cx, y: m.y - cy };
      for (const p of pts) {                                               // impuls awal: ledakan dari titik tekan
        const dx = p.x - pw.x, dy = p.y - pw.y, dz = p.z, d = Math.hypot(dx, dy, dz) + 20, f = Math.min(18, 1200 / d) * (0.6 + p.f);
        p.vx += (dx / d) * f + rand(-3, 3); p.vy += (dy / d) * f + rand(-3, 3); p.vz += (dz / d) * f + rand(-5, 5); p.va += rand(-0.35, 0.35);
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
