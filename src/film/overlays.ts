/**
 * Textos HTML de la película: entran y salen según `data-r` con el efecto `data-fx`:
 * rise | scale | slam | fade. `data-space="p"` mide el rango con el scroll real `P`; por defecto se
 * mide con el tiempo de los dioses `p` (congelado durante el pasillo de proyectos).
 *
 * Solo se usa opacidad (no `visibility`): los lectores de pantalla leen todos los textos.
 */
import { envelope, parseRange, type Range } from './core/timeline';

export type Fx = 'rise' | 'scale' | 'slam' | 'fade';
const FX: readonly Fx[] = ['rise', 'scale', 'slam', 'fade'];

export interface OverlayStyle { opacity: number; transform: string; filter: string; interactive: boolean }

const round = (x: number, digits = 1) => Math.round(x * 10 ** digits) / 10 ** digits;

export function overlayStyle(fx: Fx, r: Range, p: number, reduce: boolean): OverlayStyle {
  const { tin, tout, v } = envelope(p, r);
  let transform = 'none';
  if (!reduce) {
    if (fx === 'rise') transform = `translateY(${round((1 - tin) * 50 - tout * 50)}px)`;
    else if (fx === 'scale') transform = `scale(${round(1.4 - 0.4 * tin + 0.25 * tout, 3)})`;
    // slam: llega desde muy grande, como un golpe
    else if (fx === 'slam') transform = `scale(${round(2.2 - 1.2 * tin, 3)})`;
  }
  const blurMax = fx === 'slam' ? 18 : 10;
  const filter = !reduce && v > 0.01 && v < 0.99 ? `blur(${((1 - v) * blurMax).toFixed(1)}px)` : 'none';
  return { opacity: round(v, 3), transform, filter, interactive: v >= 0.01 };
}

interface Item { el: HTMLElement; fx: Fx; r: Range; space: 'p' | 'u'; last: string }

export function collectOverlays(root: ParentNode): Item[] {
  return Array.from(root.querySelectorAll<HTMLElement>('[data-fx]')).map((el) => {
    const fx = el.dataset.fx as Fx;
    if (!FX.includes(fx)) throw new Error(`data-fx desconocido: "${fx}"`);
    return { el, fx, r: parseRange(el.dataset.r), space: el.dataset.space === 'p' ? 'p' : 'u', last: '' };
  });
}

/** `u` = tiempo de los dioses, `P` = scroll real. */
export function applyOverlays(items: Item[], u: number, P: number, reduce: boolean): void {
  for (const it of items) {
    const s = overlayStyle(it.fx, it.r, it.space === 'p' ? P : u, reduce);
    const key = `${s.opacity}|${s.transform}|${s.filter}`;
    if (key === it.last) continue;
    it.last = key;
    const st = it.el.style;
    st.opacity = String(s.opacity);
    st.transform = s.transform;
    st.filter = s.filter;
    st.pointerEvents = s.interactive ? '' : 'none';
  }
}

/** Momento (en el espacio de su rango) en el que un elemento se ve del todo: centro de su meseta. */
export function restingProgress([, b, c]: Range): number {
  return Math.min(1, Math.max(0, (b + Math.min(c, 1)) / 2));
}
