/** Matemáticas y easing compartidos. Puro: sin DOM ni canvas. */

export const PI = Math.PI;

export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

export const smoothstep = (x: number): number => x * x * (3 - 2 * x);

/** smootherstep (Perlin): x³(6x² − 15x + 10), con derivadas primera y segunda nulas en los extremos. */
export const smootherstep = (x: number): number => x * x * x * (x * (x * 6 - 15) + 10);

export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Avance suavizado 0..1 de `q` entre `a` y `b`. */
export const ramp = (q: number, a: number, b: number): number => smoothstep(clamp01((q - a) / (b - a)));

/** easeOutBack: se pasa un poco y vuelve (rebote). */
export const easeOutBack = (x: number): number => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const u = clamp01(x);
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};

export const easeOutCubic = (x: number): number => 1 - Math.pow(1 - clamp01(x), 3);

export const easeInCubic = (x: number): number => Math.pow(clamp01(x), 3);

/** easeOutBack aplicado al tramo a→b. */
export const rampBack = (q: number, a: number, b: number): number => easeOutBack((q - a) / (b - a));

/** Refleja un ángulo respecto al eje vertical (brazo izquierdo ↔ derecho). */
export const mirror = (a: number): number => PI - a;

/** Generador pseudoaleatorio determinista (mulberry32). */
export function createRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
