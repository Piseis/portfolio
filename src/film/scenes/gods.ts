/** Secciones 01–07: cada dios aparece y desaparece en su tramo, a la derecha (escritorio) o arriba (móvil). */
import { clamp01, lerp, ramp } from '../core/math';
import { GODS } from '../gods';
import type { FilmStrings } from '../strings';
import type { World } from '../world';
import { beginLayer, composite, type Layer } from './layer';

export interface Stage { W: number; H: number; dpr: number; wide: boolean }

export function drawGods(main: CanvasRenderingContext2D, layer: Layer, st: Stage, p: number, t: number, pv: number, reduce: boolean, world: World, strings: FilmStrings) {
  const { W, H, dpr, wide } = st;
  const s = wide ? Math.min((W * 0.6) / 720, H / 720, 1.3) : Math.min(W / 660, (H * 0.58) / 700);
  const ax = wide ? W * 0.68 : W / 2, ay = wide ? H * 0.55 : H * 0.36;
  for (const { god, a, b } of GODS) {
    const q = clamp01((p - a) / (b - a));
    const v = ramp(p, a - 0.01, a + 0.018) * (1 - ramp(p, b - 0.018, b + 0.01)) * (1 - pv);
    if (v < 0.01) continue;
    const ctx = beginLayer(layer, main.canvas.width, main.canvas.height, dpr);
    ctx.save(); ctx.translate(ax, ay); ctx.scale(s, s);
    const z = lerp(0.94, 1.06, q); ctx.scale(z, z); // acercamiento lento durante la sección
    god({ ctx, q, t, reduce, world, strings });
    ctx.restore();
    composite(main, layer, v);
  }
}
