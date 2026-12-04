/**
 * 08 Proyectos — pasillo de templo en perspectiva (cámara recta). La cámara avanza por `z` siguiendo
 * `pes` (posición suavizada con un muelle) y al final empuja hacia la puerta de luz.
 */
import { clamp01, easeInCubic, PI, smoothstep } from '../core/math';
import { FQ, FQ_STEP } from '../core/timeline';
import { backlight } from '../render/fx';
import type { World } from '../world';

/**
 * Longitud del pasillo en unidades de mundo y avance de cámara por unidad de `pes`. Los pergaminos quedan
 * a FQ_STEP·length = 600 unidades uno de otro (= focal, que es lo que supone scrolls.ts).
 */
export const CORRIDOR = { length: 600 / FQ_STEP, end: 600 / FQ_STEP + 180, focal: 600 } as const;

export interface CorridorFrame {
  W: number;
  H: number;
  /** visibilidad del pasillo */
  pv: number;
  /** progreso 0..1 dentro del pasillo (sin suavizar) */
  pq: number;
  /** posición de cámara suavizada (muelle) */
  pes: number;
  t: number;
  vel: number;
  reduce: boolean;
}

/** Empuje final de la cámara hacia la puerta (en unidades de z). */
export const corridorPush = (pq: number) => easeInCubic((pq - 0.9) / 0.1) * 650;

export function drawCorridor(ctx: CanvasRenderingContext2D, f: CorridorFrame, world: World) {
  const { W, H, pv, pq, pes, t, vel, reduce } = f;
  const bs = Math.min(W * 0.55, 700) / 660;
  const push = corridorPush(pq);
  const zc = pes * CORRIDOR.length + push;
  const cx = W / 2, cy = H * 0.47;
  const proj = (z: number) => { const den = CORRIDOR.focal + z - zc; return den > 25 ? CORRIDOR.focal / den : 0; };
  const fog = (z: number) => clamp01(1.15 - (z - zc) / 4200) * clamp01((z - zc + 560) / 120);
  const SX = (X: number, k: number) => cx + X * bs * k, SY = (Y: number, k: number) => cy + Y * bs * k;
  ctx.save(); ctx.globalAlpha = pv;

  // Puerta de luz al fondo, con haces
  const zEnd = CORRIDOR.end, ke = proj(zEnd);
  const near = smoothstep(clamp01((pq - 0.8) / 0.2));
  if (ke) {
    const ex = SX(0, ke), ey = SY(-20, ke), r0 = 300 * bs * ke;
    const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, r0 * (1.4 + near * 2.5));
    g.addColorStop(0, `rgba(255,250,235,${0.85 * pv})`); g.addColorStop(0.25, `rgba(255,225,170,${0.45 * pv})`); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(-W, -H, W * 3, H * 3); ctx.restore();
    ctx.save(); ctx.fillStyle = `rgba(255,248,230,${0.9 * pv})`; ctx.shadowColor = '#FFE2A8'; ctx.shadowBlur = 40;
    const hw = 300 * bs * ke, l = SX(-300, ke), r = SX(300, ke), top = SY(-260, ke), bot = SY(230, ke);
    ctx.beginPath(); ctx.moveTo(l, bot); ctx.lineTo(l, top + hw * 0.35); ctx.quadraticCurveTo(l, top, ex, top - hw * 0.15); ctx.quadraticCurveTo(r, top, r, top + hw * 0.35); ctx.lineTo(r, bot); ctx.closePath(); ctx.fill();
    ctx.restore();
    if (!reduce) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const vx = SX(0, ke), vy = SY(0, ke);
      for (let i = 0; i < 9; i++) {
        const a = -PI / 2 + (i - 4) * 0.32 + Math.sin(t / 3000 + i) * 0.05;
        const L = Math.max(W, H) * 1.4, w = (18 + (i % 3) * 14) * bs * ke * 3;
        const gr = ctx.createLinearGradient(vx, vy, vx + Math.cos(a + PI) * L, vy + Math.sin(a + PI) * L);
        gr.addColorStop(0, `rgba(255,230,180,${0.05 * pv * (0.6 + near)})`); gr.addColorStop(1, 'rgba(255,230,180,0)');
        ctx.fillStyle = gr; ctx.save(); ctx.translate(vx, vy); ctx.rotate(a + PI / 2); ctx.beginPath(); ctx.moveTo(-w * 0.2, 0); ctx.lineTo(w * 0.2, 0); ctx.lineTo(w, L); ctx.lineTo(-w, L); ctx.fill(); ctx.restore();
      }
      ctx.restore();
    }
  }

  // Suelo y techo: líneas transversales y longitudinales
  for (let i = 0; i < 46; i++) {
    const z = i * 120 - 120; if (z > zEnd) break;
    const k = proj(z); if (!k) continue;
    const a = fog(z) * 0.35; if (a <= 0.01) continue;
    const y = SY(230, k); ctx.strokeStyle = `rgba(232,176,74,${a})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(SX(-400, k), y); ctx.lineTo(SX(400, k), y); ctx.stroke();
    const yc = SY(-320, k); ctx.strokeStyle = `rgba(232,176,74,${a * 0.4})`;
    ctx.beginPath(); ctx.moveTo(SX(-400, k), yc); ctx.lineTo(SX(400, k), yc); ctx.stroke();
  }
  {
    const kn = proj(zc + 60), kf = proj(zEnd);
    ctx.strokeStyle = 'rgba(232,176,74,0.12)'; ctx.lineWidth = 1;
    for (const X of [-400, -200, 0, 200, 400]) { ctx.beginPath(); ctx.moveTo(SX(X, kn), SY(230, kn)); ctx.lineTo(SX(X, kf), SY(230, kf)); ctx.stroke(); }
  }

  // Columnas (de lejos a cerca), con estandartes entre las impares y antorchas en las pares
  const cols: number[] = [];
  for (let i = 0; i < 26; i++) { const zz = i * 240 - 240; if (zz < zEnd - 30) cols.push(zz); }
  cols.sort((a, b) => b - a);
  for (const z of cols) {
    const k = proj(z); if (!k) continue;
    const a = fog(z); if (a <= 0.01) continue;
    const idx = Math.round(z / 240);
    for (const s of [-1, 1]) {
      const x = SX(s * 400, k), w = 50 * bs * k, top = SY(-300, k), bot = SY(230, k);
      if (idx % 2 === 1) {
        const z2 = z + 240, k2 = proj(z2);
        if (k2 && z2 < zEnd) {
          const sway = reduce ? 0 : Math.sin(t / 800 + z * 0.01 + s) * 14;
          const x1 = SX(s * 390, k), x2 = SX(s * 390, k2), yt1 = SY(-280, k), yt2 = SY(-280, k2), yb1 = SY(-70, k), yb2 = SY(-70, k2);
          ctx.globalAlpha = pv * a * 0.95;
          ctx.fillStyle = '#3A120E'; ctx.strokeStyle = 'rgba(232,176,74,0.7)'; ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(x1, yt1); ctx.lineTo(x2, yt2);
          ctx.quadraticCurveTo(x2 + s * sway * 0.3 * bs * k2, (yt2 + yb2) / 2, x2 + sway * bs * k2, yb2);
          ctx.lineTo((x1 + x2) / 2 + (sway * bs * (k + k2)) / 2, (yb1 + yb2) / 2 + (30 * bs * (k + k2)) / 2);
          ctx.lineTo(x1 + sway * bs * k, yb1);
          ctx.quadraticCurveTo(x1 + s * sway * 0.3 * bs * k, (yt1 + yb1) / 2, x1, yt1);
          ctx.fill(); ctx.stroke();
        }
      }
      ctx.globalAlpha = pv * a;
      ctx.fillStyle = '#0D0C0A'; ctx.fillRect(x - w / 2, top, w, bot - top);
      ctx.fillRect(x - w * 0.8, top - 16 * bs * k, w * 1.6, 16 * bs * k); ctx.fillRect(x - w * 0.8, bot - 12 * bs * k, w * 1.6, 12 * bs * k);
      ctx.fillStyle = 'rgba(232,176,74,0.55)'; ctx.fillRect(s < 0 ? x + w / 2 - 1.5 : x - w / 2, top, 1.5, bot - top);
      if (idx % 2 === 0) {
        const fl2 = reduce ? 1 : 0.8 + 0.2 * Math.sin(t / 70 + z) * Math.sin(t / 43 + z);
        const tx = x - s * w * 0.9, ty = SY(-110, k);
        ctx.globalAlpha = 1; backlight(ctx, tx, ty, 80 * bs * k * fl2, '255,160,70', pv * a * 0.85);
        ctx.globalAlpha = pv * a;
        const fh = 26 * bs * k * fl2, fw = 7 * bs * k;
        const lean = reduce ? 0 : Math.sin(t / 160 + z) * 0.25;
        ctx.fillStyle = '#FFB347'; ctx.shadowColor = '#FF8A3D'; ctx.shadowBlur = 16 * k;
        ctx.beginPath(); ctx.moveTo(tx - fw, ty); ctx.quadraticCurveTo(tx - fw, ty - fh * 0.5, tx + lean * fh, ty - fh); ctx.quadraticCurveTo(tx + fw, ty - fh * 0.5, tx + fw, ty); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFF1C8'; ctx.beginPath(); ctx.ellipse(tx, ty - fh * 0.25, fw * 0.45, fh * 0.28, 0, 0, PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        if (!reduce) {
          for (let e = 0; e < 4; e++) {
            const ph = (t / 900 + e * 0.25 + idx * 0.13) % 1;
            const ex = tx + Math.sin(ph * 9 + e + z) * 10 * bs * k, ey = ty - fh - ph * 120 * bs * k;
            ctx.fillStyle = `rgba(255,190,110,${(1 - ph) * a})`; ctx.beginPath(); ctx.arc(ex, ey, 1.6 * k, 0, PI * 2); ctx.fill();
          }
        }
      }
    }
  }

  // Arcos dorados donde está cada pergamino
  FQ.forEach((fq) => {
    const z = fq * CORRIDOR.length, k = proj(z); if (!k) return;
    const a = fog(z) * clamp01((z - zc + 420) / 200); if (a <= 0.01) return;
    const pulse = reduce ? 1 : 0.7 + 0.3 * Math.sin(t / 500 + fq * 10);
    ctx.globalAlpha = pv * a; ctx.strokeStyle = '#E8B04A'; ctx.lineWidth = 2; ctx.shadowColor = '#E8B04A'; ctx.shadowBlur = 18 * pulse;
    const hw = 340 * bs * k, l = SX(-340, k), r = SX(340, k), mx = SX(0, k), top = SY(-280, k), bot = SY(230, k);
    ctx.beginPath(); ctx.moveTo(l, bot); ctx.lineTo(l, top + hw * 0.35); ctx.quadraticCurveTo(l, top, mx, top - hw * 0.15); ctx.quadraticCurveTo(r, top, r, top + hw * 0.35); ctx.lineTo(r, bot); ctx.stroke();
    ctx.setLineDash([4 * k, 10 * k]); ctx.lineDashOffset = reduce ? 0 : -t / 40; ctx.globalAlpha = pv * a * 0.6;
    const hw2 = hw * 0.93, l2 = SX(-316, k), r2 = SX(316, k);
    ctx.beginPath(); ctx.moveTo(l2, bot); ctx.lineTo(l2, top + hw2 * 0.4); ctx.quadraticCurveTo(l2, top + 14 * k, mx, top - hw2 * 0.08); ctx.quadraticCurveTo(r2, top + 14 * k, r2, top + hw2 * 0.4); ctx.lineTo(r2, bot); ctx.stroke();
    ctx.setLineDash([]); ctx.shadowBlur = 0;
  });

  // Polvo dorado (se estira con la velocidad)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const spd = Math.min(1, vel * 60);
  for (const d of world.dust) {
    const rz = (((d.z - zc) % 3200) + 3200) % 3200 - 400;
    const z = zc + rz, k = proj(z); if (!k) continue;
    const dx = d.x + (reduce ? 0 : Math.sin(t / 2000 + d.ph) * 30);
    const dy = d.y + (reduce ? 0 : (((t * 0.004 * d.s + d.ph * 100) % 500) - 250)) * 0.3;
    const x = SX(dx, k), y = SY(dy, k), a = fog(z) * (0.25 + 0.5 * d.s);
    ctx.strokeStyle = ctx.fillStyle = `rgba(255,214,150,${(a * pv).toFixed(3)})`;
    if (spd > 0.08 && !reduce) {
      const k2 = proj(z + 40 + spd * 120) || k * 0.9;
      ctx.lineWidth = Math.min(4, 1.2 * k + 0.3); ctx.beginPath(); ctx.moveTo(SX(dx, k2), SY(dy, k2)); ctx.lineTo(x, y); ctx.stroke();
    } else { ctx.beginPath(); ctx.arc(x, y, Math.min(6, 1.4 * k + 0.3), 0, PI * 2); ctx.fill(); }
  }
  ctx.restore();
  ctx.restore();

  // Al cruzar la puerta, todo se blanquea
  const wash = easeInCubic((pq - 0.86) / 0.14);
  if (wash > 0.01) { ctx.save(); ctx.fillStyle = `rgba(255,248,232,${(wash * 0.85 * pv).toFixed(3)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
