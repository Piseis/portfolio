/** Efectos de luz y partículas que comparten los dioses. Todos dibujan en el `ctx` que reciben. */
import { lerp, PI } from '../core/math';
import type { Particle } from '../world';

type Ctx = CanvasRenderingContext2D;

/** Halo de luz de fondo (aditivo). `rgb` = "r,g,b". */
export function backlight(ctx: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${(a * 0.9).toFixed(3)})`); g.addColorStop(0.4, `rgba(${rgb},${(a * 0.3).toFixed(3)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}

/** Ojos brillantes: [x, y, radio horizontal?]. */
export function eyes(ctx: Ctx, pts: ReadonlyArray<readonly [number, number, number?]>, col: string, a: number) {
  ctx.save(); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.globalAlpha *= a;
  for (const [x, y, rx] of pts) { ctx.beginPath(); ctx.ellipse(x, y, rx || 4, 2, 0, 0, PI * 2); ctx.fill(); }
  ctx.restore();
}

/** Niebla aplastada a ras de suelo. */
export function mist(ctx: Ctx, y: number, w: number, rgb: string, a: number) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, y, 0, 0, y, w);
  g.addColorStop(0, `rgba(${rgb},${0.22 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.scale(1, 0.18); ctx.fillStyle = g; ctx.fillRect(-w, y / 0.18 - w, w * 2, w * 2); ctx.restore();
  ctx.restore();
}

/** Etiqueta luminosa en mono (decorativa: el mismo texto está en el HTML). */
export function glowLabel(ctx: Ctx, txt: string, x: number, y: number, col: string, size: number, align: CanvasTextAlign, a: number) {
  ctx.save(); ctx.globalAlpha *= a; ctx.font = `700 ${size}px "JetBrains Mono", monospace`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.restore();
}

/** Orbe de luz con núcleo blanco. */
export function orb(ctx: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, `rgba(${rgb},0.9)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, PI * 2); ctx.fill(); ctx.restore();
}

/** Brasas que suben. */
export function embers(ctx: Ctx, parts: readonly Particle[], q: number, t: number, reduce: boolean, rgb: string, a: number, spread: number, up: number) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const pt of parts) {
    const y = 230 - ((pt.y + (reduce ? 0 : t) * 0.00005 * (0.4 + pt.s) + q * up) % 1) * 520;
    const x = (pt.x - 0.5) * spread + Math.sin(pt.ph + y * 0.02) * 12;
    const al = (0.25 + 0.5 * pt.s) * (1 - (230 - y) / 520) * a;
    ctx.fillStyle = `rgba(${rgb},${al.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(x, y, 0.8 + pt.s * 1.8, 0, PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Línea quebrada aleatoria (chispas eléctricas). Usa Math.random: cambia en cada fotograma a propósito. */
export function jagged(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, n: number, amp: number) {
  ctx.beginPath(); ctx.moveTo(x1, y1);
  for (let i = 1; i < n; i++) {
    const u = i / n;
    ctx.lineTo(lerp(x1, x2, u) + (Math.random() - 0.5) * amp, lerp(y1, y2, u) + (Math.random() - 0.5) * amp);
  }
  ctx.lineTo(x2, y2); ctx.stroke();
}
