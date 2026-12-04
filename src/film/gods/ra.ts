/** 06 Cloud y DevOps — Ra: alza los brazos, el sol se enciende y los servicios orbitan a su alrededor. */
import { easeOutCubic, lerp, mirror, PI, rampBack, ramp as sq } from '../core/math';
import { backlight, embers, eyes, glowLabel, mist, orb } from '../render/fx';
import { ARM, blob, chain, FALCON, hand, legsStanding, limb, neck, silhouette, tf, torso, type Shapes } from '../render/rig';
import type { God } from './types';

export const ra: God = ({ ctx, q, t, reduce, world, strings }) => {
  const em = sq(q, 0, 0.15);
  const ig = sq(q, 0.2, 0.5), sy = -225;
  ctx.translate(0, (1 - easeOutCubic(em)) * 50 - ig * 10 + (reduce ? 0 : Math.sin(t / 1100) * 3 * ig));
  backlight(ctx, 0, sy, 260 + 460 * ig, '255,170,60', (0.25 + 0.5 * ig) * em);

  // Rayos de sol que giran
  if (ig > 0) {
    ctx.save(); ctx.translate(0, sy); ctx.rotate(q * 0.8 + (reduce ? 0 : t / 30000)); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 24; k++) {
      ctx.rotate(PI / 12);
      const g = ctx.createLinearGradient(0, 0, 0, -700);
      g.addColorStop(0, `rgba(255,200,110,${0.16 * ig})`); g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-22 - (k % 2) * 14, -700); ctx.lineTo(22 + (k % 2) * 14, -700); ctx.lineTo(6, 0); ctx.fill();
    }
    ctx.restore();
  }

  // Servicios en órbita: los de detrás se pintan antes que el dios y más tenues
  const spin = q * 1.6 + (reduce ? 0 : t / 20000);
  type O = { n: string; a: number; k: number; x: number; y: number };
  const behind: O[] = [], front: O[] = [];
  strings.raOrbit.forEach((n, k) => {
    const a = (k / strings.raOrbit.length) * PI * 2 + spin;
    const o = { n, a, k, x: Math.cos(a) * 230, y: sy + Math.sin(a) * 70 };
    (Math.sin(a) < 0 ? behind : front).push(o);
  });
  const drawOrbit = (o: O) => {
    const ap = sq(q, 0.4 + o.k * 0.05, 0.48 + o.k * 0.05) * em * (Math.sin(o.a) < 0 ? 0.45 : 1);
    if (ap <= 0) return;
    orb(ctx, o.x, o.y, 5, '255,200,110', ap);
    glowLabel(ctx, o.n, o.x, o.y - 18, '#FFE6B8', 13, 'center', ap);
  };
  behind.forEach(drawOrbit);

  // Disco solar
  ctx.save(); ctx.globalAlpha *= em; ctx.fillStyle = '#FFC45E'; ctx.shadowColor = '#FFB44A'; ctx.shadowBlur = 50 + 40 * ig;
  ctx.beginPath(); ctx.arc(0, sy, 48 + 30 * ig, 0, PI * 2); ctx.fill(); ctx.restore();

  const F: Shapes = [];
  legsStanding(F, 17, 0.06, 98, 15, 14, 0);
  blob(F, [[-38, 6], [38, 6], [46, 60], [54, 112], [0, 118], [-54, 112], [-46, 60]]);
  torso(F, { nw: 12, sw: 52, cw: 42, ww: 30, hw: 35 }, reduce ? 0 : Math.sin(t / 700) * 0.012);
  neck(F, 12, -128, -148);
  blob(F, [[-26, -182], [26, -182], [36, -150], [38, -108], [22, -104], [16, -140], [-16, -140], [-22, -104], [-38, -108], [-36, -150]]);
  blob(F, tf(FALCON, 0, -166, 25, 0));
  const r = rampBack(q, 0.02, 0.32);
  for (const s of [-1, 1]) {
    const up = lerp(1.35, -1.08, r), fo = lerp(1.5, -1.32, r);
    const J = chain(s * 50, -106, s > 0 ? up : mirror(up), 80, s > 0 ? fo : mirror(fo), 72);
    limb(F, J, ARM, 12); hand(F, J[2], s > 0 ? fo : mirror(fo), 9, true, 1);
  }
  silhouette(ctx, F, '#FFC46A', 22, -200, 230);
  eyes(ctx, [[-12, -170, 4]], '#FFE0A0', em);
  front.forEach(drawOrbit);
  embers(ctx, world.parts, q, t, reduce, '255,200,110', em * 0.6, 700, 0.3);
  mist(ctx, 232, 320, '255,170,70', em);
};
