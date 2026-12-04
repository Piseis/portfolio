/**
 * 09 Contacto — tormenta: nubes que se iluminan, Zeus alza el rayo y lo lanza desde la mano; impacto con
 * destello, onda, grietas y chispas. En el impacto aparece el nombre (HTML, efecto "slam").
 */
import { clamp01, lerp, ramp, smoothstep } from '../core/math';
import { ZEUS } from '../core/timeline';
import { backlight } from '../render/fx';
import { zeusFigure } from '../gods/zeus';
import type { World } from '../world';
import { beginLayer, composite, type Layer } from './layer';
import type { Stage } from './gods';

export function drawStorm(main: CanvasRenderingContext2D, layer: Layer, st: Stage, p: number, t: number, pv: number, reduce: boolean, world: World) {
  const { W, H, dpr, wide } = st;
  const zv = ramp(p, ZEUS.in[0], ZEUS.in[1]) * (1 - pv);
  if (zv <= 0.01) return;
  const ctx = main;
  const gy = H * 0.62, ix = W / 2, iy = gy;
  const pb = clamp01((p - ZEUS.boltStart) / ZEUS.boltLen), hit = p >= ZEUS.hit, since = clamp01((p - ZEUS.hit) / 0.03);
  const flash = hit ? Math.max(0, 1 - (p - ZEUS.hit) / 0.014) : pb * 0.25;
  const flick = reduce ? 0 : Math.max(0, Math.sin(t / 53) * Math.sin(t / 131)) * 0.25 * (1 - since * 0.6);

  const drawClouds = (layerFront: boolean) => {
    for (const c of world.clouds) {
      if ((c.d > 0.55) !== layerFront) continue;
      const x = (((c.x + (reduce ? 0 : t) * 0.000004 * c.s) % 1.4) - 0.2) * W;
      const y = (layerFront ? 0.22 + c.y * 0.5 : c.y) * H;
      const R = c.r * Math.max(W, H) * (layerFront ? 0.5 : 0.6);
      const lit = clamp01(flash * 1.2 + flick * (c.d > 0.6 ? 1 : 0.3));
      const g = ctx.createRadialGradient(x, y, 0, x, y, R);
      const cr = Math.round(lerp(24, 190, lit)), cg = Math.round(lerp(29, 205, lit)), cb = Math.round(lerp(42, 255, lit));
      g.addColorStop(0, `rgba(${cr},${cg},${cb},${(layerFront ? 0.75 : 0.55) * zv})`); g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
    }
  };
  drawClouds(false);

  // Zeus, compuesto en su capa
  const zs = Math.min(W / 1300, H / 820) * 1.08;
  const zx = W / 2 + (wide ? W * 0.06 : 0), zy = H * 0.36 + (1 - ramp(p, 0.8, 0.84)) * H * 0.15;
  const lc = beginLayer(layer, main.canvas.width, main.canvas.height, dpr);
  lc.save(); lc.translate(zx, zy); lc.scale(zs, zs);
  backlight(lc, 0, -80, 420, '140,180,255', 0.35 + flash * 0.8 + flick);
  const [hx, hy] = zeusFigure(lc, p, flash + flick, reduce);
  lc.restore();
  composite(main, layer, zv);
  drawClouds(true);

  // Suelo y lluvia
  const ground = ctx.createLinearGradient(0, gy - 140, 0, H);
  ground.addColorStop(0, 'rgba(5,6,8,0)'); ground.addColorStop(0.35, `rgba(8,9,12,${zv})`); ground.addColorStop(1, `rgba(2,2,3,${zv})`);
  ctx.fillStyle = ground; ctx.fillRect(0, gy - 140, W, H - gy + 140);
  if (!reduce) {
    ctx.save(); ctx.strokeStyle = `rgba(170,190,230,${0.22 * zv})`; ctx.lineWidth = 1; ctx.beginPath();
    for (const d of world.rain) { const y = ((d.y + t * 0.0012 * d.s) % 1) * H, x = (d.x * W + y * 0.18) % W; ctx.moveTo(x, y); ctx.lineTo(x + 5, y + 26 * d.s); }
    ctx.stroke(); ctx.restore();
  }

  // Impacto
  if (hit) {
    const glowA = lerp(0.9, 0.35, since) + flick * 0.5;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const cg = ctx.createRadialGradient(ix, iy, 0, ix, iy, Math.min(W, H) * 0.45);
    cg.addColorStop(0, `rgba(190,215,255,${glowA * zv})`); cg.addColorStop(0.25, `rgba(120,160,255,${glowA * 0.35 * zv})`); cg.addColorStop(1, 'rgba(80,120,255,0)');
    ctx.fillStyle = cg; ctx.fillRect(0, 0, W, H);
    ctx.translate(ix, iy); const ks = Math.min(W, 1400) / 1400; ctx.scale(ks, ks * 0.3);
    ctx.lineWidth = 2.2; ctx.shadowColor = '#FFD27A'; ctx.shadowBlur = 14;
    for (const cr of world.cracks) {
      ctx.strokeStyle = `rgba(255,200,120,${0.75 * zv * (0.7 + flick)})`;
      ctx.beginPath(); cr.forEach(([x, y], k) => (k ? ctx.lineTo(x * 1.3, y * 1.3) : ctx.moveTo(x, y))); ctx.stroke();
    }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sw = smoothstep(since);
    ctx.strokeStyle = `rgba(200,225,255,${0.9 * (1 - sw) * zv})`; ctx.lineWidth = 4 * (1 - sw) + 1;
    ctx.beginPath(); ctx.ellipse(ix, iy, W * 0.7 * sw + 10, (W * 0.7 * sw + 10) * 0.12, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(255,220,150,${0.6 * (1 - sw) * zv})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(ix, iy, W * 0.45 * sw + 6, (W * 0.45 * sw + 6) * 0.12, 0, 0, Math.PI * 2); ctx.stroke();
    const dt = (p - ZEUS.hit) / 0.03;
    if (dt < 1) {
      for (const d of world.debris) {
        const k = dt * 1.4, x = ix + d.vx * k * W * 0.35, y = iy + d.vy * k * H * 0.55 + k * k * H * 0.45;
        if (y > iy + 4) continue;
        ctx.strokeStyle = d.s > 0.5 ? `rgba(255,220,150,${1 - dt})` : `rgba(190,215,255,${1 - dt})`; ctx.lineWidth = 1.5 + d.s * 1.5;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - d.vx * 14, y - (d.vy + k) * 14); ctx.stroke();
      }
    }
    if (!reduce) {
      for (const pt of world.parts.slice(0, 50)) {
        const y = iy - ((pt.y + t * 0.00005 * (0.4 + pt.s)) % 1) * H * 0.4, x = ix + (pt.x - 0.5) * W * 0.3 + Math.sin(pt.ph + t / 600) * 10;
        ctx.fillStyle = `rgba(255,200,120,${0.5 * (1 - (iy - y) / (H * 0.4)) * zv})`; ctx.beginPath(); ctx.arc(x, y, 1 + pt.s * 1.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // El rayo: de la mano al punto de impacto, se revela con el scroll; parpadea entre tres variantes.
  const boltA = hit ? Math.max(0, 1 - (p - ZEUS.hit) / 0.012) : 1;
  if (pb > 0 && boltA > 0.01) {
    const B = world.bolts[reduce ? 0 : Math.floor(t / 70) % 3]!;
    const sx = zx + hx * zs, sy = zy + hy * zs;
    const map = ([x, y]: [number, number]) => [sx + (ix - sx) * y + x * Math.min(W, 1200) * 0.12, sy + (iy - sy) * y] as const;
    const strokeBolt = (pts: Array<[number, number]>, reveal: number, wMul: number) => {
      const n = Math.max(2, Math.floor(pts.length * reveal));
      ctx.beginPath();
      for (let k = 0; k < n; k++) { const [x, y] = map(pts[k]!); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      for (const [lw, col, blur] of [[16 * wMul, 'rgba(120,160,255,0.18)', 40], [6 * wMul, 'rgba(180,210,255,0.6)', 20], [2.2 * wMul, 'rgba(255,255,255,1)', 8]] as const) {
        ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.shadowColor = '#9FC4FF'; ctx.shadowBlur = blur; ctx.stroke();
      }
    };
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = boltA * zv;
    strokeBolt(B.main, pb, 1);
    for (const br of B.branches) { const rv = clamp01((pb - br.start) / 0.35); if (rv > 0) strokeBolt(br.pts, rv, 0.55); }
    ctx.restore();
  }
  if (flash > 0.01) { ctx.fillStyle = `rgba(235,242,255,${flash * 0.9})`; ctx.fillRect(0, 0, W, H); }
}
