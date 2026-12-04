/**
 * Línea de tiempo. Hay dos progresos:
 * - `P` (0..1): el scroll real (suavizado). Lo usan la barra, los proyectos y los textos con data-space="p".
 * - `p` = umap(P): el tiempo de los dioses. Se congela mientras dura el pasillo de proyectos (P1..P2).
 */
import { clamp01, smootherstep, smoothstep } from './math';

/**
 * Tramo de scroll del pasillo de proyectos. La película mide 16500px (Film.astro): ~9595px de dioses,
 * ~900px por pergamino en el pasillo y ~2400px de Zeus. Si cambia el número de pergaminos, recalcular.
 */
export const P1 = 0.5815;
export const P2 = 0.8545;
/** Separación entre pergaminos (fracción del pasillo). */
export const FQ_STEP = 0.1875;
/** Posición (0..1 dentro del pasillo) en la que se detiene la cámara ante cada pergamino. */
export const FQ = [0.12, 0.12 + FQ_STEP, 0.12 + 2 * FQ_STEP, 0.12 + 3 * FQ_STEP, 0.12 + 4 * FQ_STEP] as const;
const LAST = FQ.length - 1;

/** El 80 % del tiempo de los dioses ocurre antes del pasillo y el 20 % restante (Zeus) después. */
export const umap = (P: number): number => (P < P1 ? (P / P1) * 0.8 : P < P2 ? 0.8 : 0.8 + ((P - P2) / (1 - P2)) * 0.2);

/** Inversa de umap fuera del pasillo (para llevar el scroll a un instante de los dioses). */
export const unumap = (p: number): number => (p <= 0.8 ? (p / 0.8) * P1 : P2 + ((p - 0.8) / 0.2) * (1 - P2));

/**
 * Recorrido de la cámara por el pasillo: entre dos pergaminos se detiene (meseta del 24 % a cada lado)
 * y viaja con smootherstep, para que cada proyecto se lea sin que la cámara se mueva.
 */
export function corridorEase(pq: number): number {
  if (pq <= FQ[0] || pq >= FQ[LAST]) return pq;
  for (let k = 0; k < LAST; k++) {
    if (pq <= FQ[k + 1]!) {
      const u = (pq - FQ[k]!) / FQ_STEP;
      const hold = 0.24;
      return FQ[k]! + FQ_STEP * smootherstep(clamp01((u - hold) / (1 - 2 * hold)));
    }
  }
  return pq;
}

/** Rango de un texto: entra entre a→b y sale entre c→d. */
export type Range = readonly [a: number, b: number, c: number, d: number];

export function envelope(p: number, [a, b, c, d]: Range) {
  const tin = smoothstep(b > a ? clamp01((p - a) / (b - a)) : p >= a ? 1 : 0);
  const tout = smoothstep(d > c ? clamp01((p - c) / (d - c)) : p >= c ? 1 : 0);
  return { tin, tout, v: tin * (1 - tout) };
}

export function parseRange(attr: string | null | undefined): Range {
  const parts = (attr ?? '').split(',').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) {
    throw new Error(`Rango inválido: "${attr}" (se esperan 4 números "a,b,c,d")`);
  }
  return parts as unknown as Range;
}

export function progressFromScroll(top: number, height: number, viewport: number): number {
  const den = height - viewport;
  return den > 0 ? clamp01(-top / den) : 0;
}

/** Visibilidad del pasillo de proyectos (fundido de entrada y salida alrededor de P1..P2). */
export const corridorVisibility = (P: number): number =>
  smoothstep(clamp01((P - (P1 - 0.012)) / 0.024)) * (1 - smoothstep(clamp01((P - (P2 - 0.014)) / 0.024)));

/** Dioses de las secciones 01–07: tramo [a, b] en el tiempo `p` de los dioses. */
export const GOD_RANGES = {
  asura: [0.06, 0.21],
  thor: [0.21, 0.33],
  anubis: [0.33, 0.44],
  quetzalcoatl: [0.44, 0.55],
  ra: [0.55, 0.66],
  cronos: [0.66, 0.8],
} as const;

/** Momentos clave de Zeus (sección 09), en `p`. */
export const ZEUS = {
  /** el escenario de la tormenta aparece */
  in: [0.8, 0.83],
  /** el rayo empieza a salir de la mano */
  boltStart: 0.8915,
  boltLen: 0.0205,
  /** impacto (y aparece el nombre) */
  hit: 0.912,
} as const;
