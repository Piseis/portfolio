/**
 * 09 Contacto — la figura de Zeus: alza el rayo, lo sostiene y lo lanza. Devuelve el punto (en sus
 * coordenadas) desde el que sale el rayo: la mano en el momento del lanzamiento.
 */
import { clamp01, easeInCubic, lerp, mirror, PI, rampBack, ramp as sq } from '../core/math';
import { eyes, jagged, orb } from '../render/fx';
import { ARM, BEARD, blob, chain, HEAD, hand, limb, neck, silhouette, tf, type Pt, type Shapes } from '../render/rig';

export function zeusFigure(ctx: CanvasRenderingContext2D, p: number, flash: number, reduce: boolean): Pt {
  const rr = rampBack((p - 0.835) / 0.04, 0, 1);
  const hold = sq(p, 0.875, 0.885);
  const th = easeInCubic((p - 0.886) / 0.01);
  const fol = p > 0.896 ? Math.sin(clamp01((p - 0.896) / 0.02) * PI) * (1 - clamp01((p - 0.896) / 0.02)) : 0;
  let up = lerp(0.95, -2.2, rr) - hold * 0.15, fo = lerp(1.3, -2.55, rr) - hold * 0.15;
  if (th > 0) { up = lerp(-2.35, 0.9, th) + fol * 0.12; fo = lerp(-2.7, 1.25, th) + fol * 0.12; }
  const lean = th * 0.08 - hold * 0.04;

  const F: Shapes = [];
  ctx.save(); ctx.rotate(lean);
  blob(F, [[-118, -46], [-96, -60], [-40, -66], [40, -66], [96, -60], [118, -46], [112, 0], [92, 60], [80, 140], [72, 260], [-72, 260], [-80, 140], [-92, 60], [-112, 0]]);
  blob(F, [[-114, -42], [-80, -62], [40, 60], [104, 150], [76, 196], [-20, 90]]);
  neck(F, 22, -50, -76);
  blob(F, tf([[-1.15, -0.2], [-1.05, -0.9], [-0.4, -1.3], [0.4, -1.3], [1.05, -0.9], [1.15, -0.2], [1.0, 0.5], [0, 0.2], [-1.0, 0.5]], 0, -104, 42));
  blob(F, tf(HEAD, 0, -102, 40));
  blob(F, tf(BEARD, 0, -102, 40));
  const JL = chain(-104, -40, mirror(1.0 - th * 0.35), 110, mirror(0.55 - th * 0.4), 100);
  limb(F, JL, ARM, 26); hand(F, JL[2], mirror(0.55 - th * 0.4), 18, th > 0.3, 1);
  const JR = chain(104, -40, up, 112, fo, 100);
  limb(F, JR, ARM, 26); hand(F, JR[2], fo, 18, th > 0.5, 1);
  silhouette(ctx, F, flash > 0.05 ? '#E6F0FF' : '#A9C8FF', 22 + flash * 40, -160, 260);
  eyes(ctx, [[-14, -108, 5], [14, -108, 5]], '#EAF3FF', 1);
  // Corona de laurel
  ctx.save(); ctx.fillStyle = '#E8B04A'; ctx.shadowColor = '#E8B04A'; ctx.shadowBlur = 8;
  for (let k = 0; k < 9; k++) { const a = PI + 0.25 + (k / 8) * (PI - 0.5); ctx.beginPath(); ctx.ellipse(Math.cos(a) * 44, -106 + Math.sin(a) * 42, 9, 4, a + PI / 2, 0, PI * 2); ctx.fill(); }
  ctx.restore();
  // Rayo cargándose en la mano alzada
  const [hx, hy] = JR[2];
  if (rr > 0.4 && th < 0.55) {
    const a = clamp01((rr - 0.4) / 0.6);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(220,235,255,${a})`; ctx.lineWidth = 3; ctx.shadowColor = '#9FC4FF'; ctx.shadowBlur = 20;
    const dx = Math.cos(fo), dy = Math.sin(fo);
    if (!reduce) for (let k = 0; k < 2; k++) jagged(ctx, hx - dx * 40, hy - dy * 40, hx + dx * 46, hy + dy * 46, 6, 12);
    ctx.restore(); orb(ctx, hx, hy, 16, '160,200,255', a);
  }
  ctx.restore();

  // Punto de salida del rayo: la mano al 55 % del lanzamiento, con la misma inclinación del cuerpo.
  const ru = lerp(-2.35, 0.9, 0.55), rf = lerp(-2.7, 1.25, 0.55);
  const ex = 104 + Math.cos(ru) * 112 + Math.cos(rf) * 118, ey = -40 + Math.sin(ru) * 112 + Math.sin(rf) * 118, ln = 0.028;
  return [ex * Math.cos(ln) - ey * Math.sin(ln), ex * Math.sin(ln) + ey * Math.cos(ln)];
}
