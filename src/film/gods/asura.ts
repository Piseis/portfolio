/** 01–02 Sobre mí · Stack — Asura: surge con un halo de llamas y tres caras, y levanta sus seis brazos uno a uno. */
import { clamp01, easeOutCubic, lerp, mirror, PI, rampBack, ramp as sq } from '../core/math';
import { backlight, embers, eyes, glowLabel, mist, orb } from '../render/fx';
import { ARM, blob, chain, HEAD, hand, legsStanding, limb, silhouette, tf, torso, neck, type Shapes } from '../render/rig';
import type { God } from './types';

export const asura: God = ({ ctx, q, t, reduce, world, strings }) => {
  const em = sq(q, 0, 0.18), br = reduce ? 0 : Math.sin(t / 700) * 0.012;
  ctx.translate(0, (1 - easeOutCubic(em)) * 50);
  backlight(ctx, 0, -130, 360, '255,120,50', 0.45 * em);

  // Halo de llamas
  const ha = sq(q, 0.08, 0.3);
  if (ha > 0) {
    ctx.save(); ctx.translate(0, -165); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * PI * 2, fl = reduce ? 1 : 1 + 0.35 * Math.sin(t / 90 + k * 1.7) * Math.sin(t / 57 + k);
      const len = (26 + (k % 3) * 14) * fl * ha, r0 = 165;
      const g = ctx.createLinearGradient(Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len));
      g.addColorStop(0, `rgba(255,170,70,${0.55 * ha})`); g.addColorStop(1, 'rgba(255,80,30,0)');
      ctx.fillStyle = g; ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.07) * r0, Math.sin(a - 0.07) * r0);
      ctx.quadraticCurveTo(Math.cos(a + 0.05) * (r0 + len * 0.6), Math.sin(a + 0.05) * (r0 + len * 0.6), Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len));
      ctx.lineTo(Math.cos(a + 0.07) * r0, Math.sin(a + 0.07) * r0); ctx.fill();
    }
    ctx.strokeStyle = `rgba(255,190,100,${0.7 * ha})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 165, 0, PI * 2); ctx.stroke();
    ctx.restore();
  }

  const F: Shapes = [];
  legsStanding(F, 19, 0.09, 96, 17, 15, 0);
  const hem = reduce ? 0 : Math.sin(t / 600) * 5;
  blob(F, [[-40, 4], [40, 4], [56, 60], [74 + hem, 150], [36, 140], [0, 150 + hem * 0.4], [-36, 140], [-74 + hem, 150], [-56, 60]]);
  torso(F, { nw: 12, sw: 56, cw: 44, ww: 31, hw: 38 }, br);
  neck(F, 13, -128, -150);
  // Tres caras y corona
  const tilt = reduce ? 0 : Math.sin(t / 1300) * 0.04;
  blob(F, tf(HEAD, -33, -160, 21, tilt - 0.15)); blob(F, tf(HEAD, 33, -160, 21, tilt + 0.15));
  blob(F, tf(HEAD, 0, -168, 26, tilt));
  {
    const p = new Path2D();
    const pts = tf([[-1.1, -0.7], [-0.75, -1.9], [-0.45, -1.15], [0, -2.5], [0.45, -1.15], [0.75, -1.9], [1.1, -0.7]], 0, -168, 26, tilt);
    p.moveTo(pts[0]![0], pts[0]![1]); pts.slice(1).forEach(([x, y]) => p.lineTo(x, y)); p.closePath();
    F.push(p);
  }

  // Seis brazos que se levantan de uno en uno (con rebote)
  const hands: Array<{ hx: number; hy: number; r: number; side: number; item: string }> = [];
  for (let k = 0; k < 6; k++) {
    const i = Math.floor(k / 2), side = k % 2 ? -1 : 1;
    const r = rampBack(q, 0.3 + k * 0.1, 0.42 + k * 0.1);
    const sway = reduce ? 0 : Math.sin(t / 900 + k * 1.3) * 0.06;
    const tgt = [-0.95, -0.42, 0.12][i]!;
    const up = lerp(1.2 + i * 0.1, tgt, r) + sway, fo = lerp(1.42, tgt - 0.85, r) + sway * 1.6;
    const a1 = side > 0 ? up : mirror(up), a2 = side > 0 ? fo : mirror(fo);
    const J = chain(side * (50 - i * 4), -106 + i * 28, a1, 78, a2, 70);
    limb(F, J, ARM, 12 - i * 1.2);
    hand(F, J[2], a2, 10, false, 1);
    hands.push({ hx: J[2][0] + Math.cos(a2) * 10, hy: J[2][1] + Math.sin(a2) * 10, r: clamp01(r), side, item: strings.asuraItems[k] ?? '' });
  }
  silhouette(ctx, F, '#FFA25A', 16, -250, 230);
  eyes(ctx, [[-38, -162, 3], [-27, -162, 3], [-8, -170], [8, -170], [27, -162, 3], [38, -162, 3]], '#FFC36B', em);
  for (const h of hands) {
    if (h.r <= 0.02) continue;
    orb(ctx, h.hx, h.hy, 9 + 5 * h.r, '255,170,80', h.r);
    glowLabel(ctx, h.item, h.hx + h.side * 16, h.hy - 30, '#FFE2B0', 17, h.side > 0 ? 'left' : 'right', h.r);
  }
  embers(ctx, world.parts, q, t, reduce, '255,150,70', em * 0.8, 520, 0.4);
  mist(ctx, 232, 300, '255,140,60', em);
};
