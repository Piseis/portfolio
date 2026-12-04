/**
 * Salto entre secciones (menú «Secciones»). En vez de recorrer a toda prisa la película hasta el destino,
 * un efecto tapa la pantalla, con ella tapada el scroll salta sin animación justo antes de la sección
 * (`land`) y, al destaparse, avanza solo hasta donde se ve del todo (`at`): se ve entrar la sección.
 *
 * El efecto se dibuja en su propio lienzo, encima de los textos HTML, para poder taparlos también.
 */
import { clamp01, smoothstep } from './core/math';
import type { World } from './world';

/** Duración del efecto (tapar + destapar). */
export const JUMP_MS = 1800;
/** Momento (0..1 del efecto) en el que la pantalla está tapada del todo y se salta. */
export const SNAP_AT = 0.45;
/** Tapado total entre estos dos momentos. */
const FULL_FROM = 0.35, FULL_TO = 0.55;
/** Tras el salto, el scroll avanza de `land` a `at` en este tiempo. */
export const GLIDE_MS = 1200;
/** Con movimiento reducido: fundido corto y sin avance. */
export const JUMP_MS_REDUCED = 500;

/** Cuánto tapa el efecto (0 = nada, 1 = todo) en el momento `k` (0..1). */
export function coverAt(k: number): number {
  if (k <= FULL_FROM) return smoothstep(clamp01(k / FULL_FROM));
  if (k <= FULL_TO) return 1;
  return 1 - smoothstep(clamp01((k - FULL_TO) / (1 - FULL_TO)));
}

/** Opacidad de la cartela del capítulo: entra con la pantalla tapada y sale al destaparse. */
export function cardAt(k: number): number {
  return smoothstep(clamp01((k - 0.3) / 0.12)) * (1 - smoothstep(clamp01((k - 0.58) / 0.14)));
}

export interface JumpFrame {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  /** progreso del efecto 0..1 (el salto ocurre en SNAP_AT) */
  k: number;
  /** cuánto debe tapar el efecto ahora mismo (ver coverAt) */
  cover: number;
  /** 1 hacia delante en la película, -1 hacia atrás */
  dir: 1 | -1;
  /** reloj en ms */
  t: number;
  reduce: boolean;
  world: World;
  /** el lienzo de la película, por si el efecto quiere deformar lo que se ve */
  scene: HTMLCanvasElement;
}

export type JumpFx = (f: JumpFrame) => void;

/** Efecto por defecto: fundido a negro. */
export const fadeFx: JumpFx = ({ ctx, W, H, cover }) => {
  ctx.fillStyle = `rgba(5,6,8,${cover.toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);
};

/** El efecto que usa la película: la estela de Hermes (src/film/jumps/hermes.ts). */
export { hermesFx as jumpFx } from './jumps/hermes';
