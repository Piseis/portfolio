/**
 * Pergaminos de proyectos (HTML/CSS): chispa → se despliega (--u) → el texto se escribe en tinta dorada
 * (.ink, uno tras otro) → se lee → se enrolla y sube. Se escribe solo lo que cambia en el DOM.
 */
import { clamp01, smoothstep } from '../core/math';
import { FQ, FQ_STEP } from '../core/timeline';
import { CORRIDOR } from './corridor';

interface Scroll {
  el: HTMLElement;
  spark: HTMLElement | null;
  ink: HTMLElement[];
  last: string;
}

export function collectScrolls(root: ParentNode): Scroll[] {
  return Array.from(root.querySelectorAll<HTMLElement>('[data-scroll]')).map((el) => ({
    el,
    spark: el.querySelector<HTMLElement>('[data-spark]'),
    ink: Array.from(el.querySelectorAll<HTMLElement>('[data-ink]')),
    last: '',
  }));
}

export interface ScrollFrame { pv: number; pq: number; pes: number; push: number; t: number; reduce: boolean }

export function updateScrolls(scrolls: Scroll[], f: ScrollFrame) {
  const { pv, pq, pes, push, t, reduce } = f;
  scrolls.forEach((c, k) => {
    // d: distancia (en "pergaminos") entre la cámara y este pergamino; 0 = justo delante.
    const d = (FQ[k]! - pes) / FQ_STEP - push / CORRIDOR.focal;
    const dz = Math.max(d, -0.35), den = 600 + dz * 600, sc = den > 40 ? 600 / den : 15;
    const fadeIn = smoothstep(clamp01((1.15 - d) / 0.3)), fadeOut = 1 - smoothstep(clamp01((-d - 0.12) / 0.16));
    const o = pv * fadeIn * fadeOut * smoothstep(clamp01((pq - 0.07) / 0.035));
    const unroll = d >= 0 ? smoothstep(clamp01((0.42 - d) / 0.34)) : 1 - smoothstep(clamp01((-d - 0.02) / 0.2));
    const write = d >= 0 ? clamp01((0.32 - d) / 0.3) : 1 - clamp01((-d - 0.02) / 0.12);
    const spark = (1 - unroll) * smoothstep(clamp01((1.0 - d) / 0.35)) * (reduce ? 1 : 0.8 + 0.2 * Math.sin(t / 180 + k));
    const rise = -smoothstep(clamp01((-d - 0.15) / 0.3)) * 160;
    const sway = reduce ? 0 : Math.sin(t / 1300 + k) * 0.9;
    const fy = reduce ? 0 : Math.sin(t / 1700 + k) * 5, ry = reduce ? 0 : -d * 10 + Math.sin(t / 2300 + k) * 2;
    const transform = `translate(-50%,0) translate(0px,${(fy + rise).toFixed(1)}px) perspective(1100px) rotateY(${ry.toFixed(2)}deg) rotateZ(${sway.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    const filter = reduce || d < 0.45 ? 'none' : `blur(${((d - 0.45) * 3).toFixed(1)}px)`;
    const key = `${o.toFixed(3)}|${unroll.toFixed(4)}|${write.toFixed(3)}|${spark.toFixed(3)}|${transform}|${filter}`;
    if (key === c.last) return;
    c.last = key;

    const st = c.el.style;
    st.setProperty('--u', unroll.toFixed(4));
    st.opacity = o.toFixed(3);
    st.pointerEvents = o < 0.5 ? 'none' : '';
    st.zIndex = String(Math.round(200 - d * 50));
    st.transform = transform;
    st.filter = filter;
    if (c.spark) {
      c.spark.style.opacity = spark.toFixed(3);
      c.spark.style.transform = `scale(${(1 + spark * 1.5).toFixed(3)})`;
    }
    const n = c.ink.length;
    c.ink.forEach((el, i) => {
      const v = clamp01((write - (i / n) * 0.75) / 0.22);
      el.style.opacity = v.toFixed(3);
      const mid = v > 0.01 && v < 0.99;
      el.style.filter = mid && !reduce ? `blur(${((1 - v) * 4).toFixed(1)}px)` : 'none';
      el.style.textShadow = mid ? `0 0 ${(12 * (1 - v)).toFixed(1)}px rgba(232,176,74,0.9)` : 'none';
    });
  });
}

/** Fuera del pasillo los pergaminos no se ven. */
export function hideScrolls(scrolls: Scroll[]) {
  for (const c of scrolls) {
    if (c.last === 'hidden') continue;
    c.last = 'hidden';
    c.el.style.opacity = '0';
    c.el.style.pointerEvents = 'none';
  }
}
