/** Recursos de cine encima de todo: destello de salida del pasillo, bandas negras, viñeta y grano. */
import { clamp01, ramp, smoothstep } from '../core/math';
import { P2 } from '../core/timeline';

export function drawCinema(ctx: CanvasRenderingContext2D, W: number, H: number, p: number, P: number, reduce: boolean) {
  // Al salir del pasillo, destello blanco que da paso a la tormenta
  const exitF = smoothstep(clamp01((P - (P2 - 0.022)) / 0.022)) * (1 - smoothstep(clamp01((P - P2) / 0.035)));
  if (exitF > 0.01) { ctx.fillStyle = `rgba(255,250,238,${exitF.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }

  // Bandas negras: durante las secciones, no en portada ni en la tormenta final
  const bh = Math.max(48, H * 0.075) * ramp(p, 0.05, 0.08) * (1 - ramp(p, 0.8, 0.84));
  if (bh > 0.5) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh); }

  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.8);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

  if (!reduce) {
    ctx.fillStyle = 'rgba(255,245,220,0.05)';
    for (let i = 0; i < 260; i++) ctx.fillRect(Math.random() * W, Math.random() * H, 1.3, 1.3);
  }
}
