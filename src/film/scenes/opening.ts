/** Portada: campo de estrellas que se estira con la velocidad del scroll (warp) y anillo dorado del título. */
import { clamp01, PI, ramp } from '../core/math';
import type { World } from '../world';

export function drawStarfield(ctx: CanvasRenderingContext2D, W: number, H: number, p: number, t: number, vel: number, reduce: boolean, world: World) {
  const starA = 1 - ramp(p, 0.8, 0.83);
  if (starA <= 0.01) return;
  const travel = p * 9 + t * 0.00002;
  const streak = reduce ? 0 : Math.min(0.35, vel * 90);
  const fS = Math.min(W, H) * 0.32;
  for (const s of world.stars) {
    let z = (s.z - travel) % 1; if (z < 0) z += 1;
    const d = 0.04 + z, x = W / 2 + (s.x / d) * fS, y = H / 2 + (s.y / d) * fS;
    if (x < -50 || x > W + 50 || y < -50 || y > H + 50) continue;
    const b = clamp01(1.15 - z) * (0.55 + 0.45 * Math.sin(s.tw + t / 700)) * starA;
    if (streak > 0.004) {
      const d2 = d + streak;
      ctx.strokeStyle = `rgba(237,230,214,${(b * 0.7).toFixed(3)})`; ctx.lineWidth = 1.4 * (1 - z) + 0.4;
      ctx.beginPath(); ctx.moveTo(W / 2 + (s.x / d2) * fS, H / 2 + (s.y / d2) * fS); ctx.lineTo(x, y); ctx.stroke();
    } else {
      ctx.fillStyle = `rgba(237,230,214,${(b * 0.8).toFixed(3)})`;
      const sz = 2.2 * (1 - z) + 0.5; ctx.fillRect(x, y, sz, sz);
    }
  }
}

export function drawTitleRing(ctx: CanvasRenderingContext2D, W: number, H: number, p: number, t: number) {
  const tv = 1 - ramp(p, 0.035, 0.065);
  if (tv <= 0.01) return;
  ctx.save(); ctx.translate(W / 2, H / 2);
  const z = (Math.min(W, H) / 760) * (1 + ramp(p, 0, 0.065) * 2.5); ctx.scale(z, z);
  ctx.strokeStyle = '#E8B04A'; ctx.globalAlpha = tv * 0.5; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, 270, 0, PI * 2); ctx.stroke();
  ctx.setLineDash([2, 10]); ctx.rotate(t / 9000 + p * 6); ctx.beginPath(); ctx.arc(0, 0, 305, 0, PI * 2); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
