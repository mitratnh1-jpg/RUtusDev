import { useEffect, type RefObject } from 'react';

// Geser mendatar dengan mouse (klik-tahan lalu seret) pada daftar yang sudah bisa di-scroll.
// Sentuh/pena tetap memakai gulir bawaan browser. Setelah diseret, klik tautan di dalamnya dibatalkan agar tidak terbuka tak sengaja.
export function useDragScroll(ref: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let down = false, moved = false, sx = 0, sl = 0, id = -1;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; id = e.pointerId;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 5) {
        moved = true; el.classList.add('dragging');
        try { el.setPointerCapture(id); } catch { /* abaikan */ }
      }
      if (moved) { el.scrollLeft = sl - dx; e.preventDefault(); }
    };
    const end = () => {
      if (!down) return;
      down = false;
      if (moved) { el.classList.remove('dragging'); try { el.releasePointerCapture(id); } catch { /* abaikan */ } }
    };
    const onClick = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    const noDrag = (e: DragEvent) => e.preventDefault();
    el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', onClick, true); el.addEventListener('dragstart', noDrag);
    return () => {
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end);
      el.removeEventListener('click', onClick, true); el.removeEventListener('dragstart', noDrag);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
