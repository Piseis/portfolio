import type { FilmStrings } from '../strings';
import type { World } from '../world';

/** Lo que recibe un dios en cada fotograma. El canvas ya está centrado en su pedestal y escalado. */
export interface GodFrame {
  ctx: CanvasRenderingContext2D;
  /** progreso 0..1 dentro de su sección */
  q: number;
  /** reloj en ms (0 con movimiento reducido) */
  t: number;
  reduce: boolean;
  world: World;
  strings: FilmStrings;
}

export type God = (g: GodFrame) => void;
