/** 04 Arquitectura y datos — Anubis: balanza COMMANDS / QUERIES; caen bases de datos y queda en equilibrio. */
import { clamp01, easeInCubic, easeOutCubic, lerp, PI, ramp as sq } from '../core/math';
import { backlight, embers, eyes, glowLabel, mist } from '../render/fx';
import { ARM, blob, chain, hand, JACKAL, JACKAL_EAR_1, JACKAL_EAR_2, legsStanding, limb, neck, silhouette, tf, torso, type Shapes } from '../render/rig';
import type { God } from './types';

export const anubis: God = ({ ctx, q, t, reduce, world, strings }) => {
  const em = sq(q, 0, 0.15);
  ctx.translate(0, (1 - easeOutCubic(em)) * 50);
  backlight(ctx, -60, -120, 420, '255,190,90', 0.38 * em);
  // Pirámide al fondo
  ctx.save(); ctx.globalAlpha *= 0.9 * em;
  ctx.fillStyle = '#0B0B0E'; ctx.strokeStyle = 'rgba(232,176,74,0.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-480, 232); ctx.lineTo(60, -200); ctx.lineTo(600, 232); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Inclinación de la balanza: empieza ladeada, oscila mientras caen los cilindros y termina en equilibrio.
  const tilt = (1 - sq(q, 0.05, 0.25)) * 0.35 + Math.sin(q * 16) * 0.22 * sq(q, 0.15, 0.25) * (1 - sq(q, 0.55, 0.8));
  const F: Shapes = [];
  legsStanding(F, 16, 0.05, 100, 14, 13, 0);
  blob(F, [[-36, 6], [36, 6], [44, 60], [52, 112], [0, 118], [-52, 112], [-44, 60]]);
  torso(F, { nw: 11, sw: 48, cw: 38, ww: 28, hw: 33 }, reduce ? 0 : Math.sin(t / 750) * 0.012);
  neck(F, 11, -128, -150);
  const ht = reduce ? 0 : Math.sin(t / 1500) * 0.05 + tilt * 0.15;
  blob(F, tf(JACKAL, 0, -170, 24, ht)); blob(F, tf(JACKAL_EAR_1, 0, -170, 24, ht)); blob(F, tf(JACKAL_EAR_2, 0, -170, 24, ht));
  blob(F, tf([[0.2, -0.55], [1.15, -0.25], [1.25, 1.6], [0.45, 1.75], [0.4, 0.6]], 0, -170, 24, 0));
  const JL = chain(-46, -106, PI + 0.22 + tilt * 0.05, 78, PI + 0.48 + tilt * 0.08, 74);
  limb(F, JL, ARM, 11); hand(F, JL[2], PI + 0.48, 9, false, 1);
  const JR = chain(46, -106, 1.38, 78, 1.52, 70);
  limb(F, JR, ARM, 11); hand(F, JR[2], 1.52, 9, false, 1);
  silhouette(ctx, F, '#FFC96A', 16, -240, 230);
  eyes(ctx, [[-22, -173, 5]], '#FFD27A', em);

  // Collar y anj (ankh) en la mano derecha
  ctx.save(); ctx.globalAlpha *= em; ctx.strokeStyle = '#F1C27A'; ctx.lineWidth = 3; ctx.shadowColor = '#E8B04A'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.ellipse(0, -122, 40, 20, 0, 0.15, PI - 0.15); ctx.stroke();
  ctx.lineWidth = 4;
  const [ax2, ay2] = JR[2];
  ctx.beginPath(); ctx.ellipse(ax2, ay2 + 18, 8, 11, 0, 0, PI * 2); ctx.moveTo(ax2 - 14, ay2 + 32); ctx.lineTo(ax2 + 14, ay2 + 32); ctx.moveTo(ax2, ay2 + 29); ctx.lineTo(ax2, ay2 + 64); ctx.stroke();
  ctx.restore();

  // Balanza
  const [hx, hy] = JL[2];
  const px = hx - 6, py = hy - 42;
  const ex = Math.cos(tilt) * 115, ey = Math.sin(tilt) * 115;
  const L = [px - ex, py - ey] as const, R = [px + ex, py + ey] as const;
  ctx.save(); ctx.globalAlpha *= em; ctx.strokeStyle = '#F1C27A'; ctx.lineWidth = 3; ctx.shadowColor = '#E8B04A'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(px, py - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(R[0], R[1]); ctx.stroke();
  const pans = [[L[0], L[1] + 100], [R[0], R[1] + 100]] as const;
  ctx.lineWidth = 1.5;
  pans.forEach(([bx, by], i) => {
    const top = i ? R : L;
    for (const o of [-40, 0, 40]) { ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(bx + o, by); ctx.stroke(); }
    ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(bx, by, 52, 14, 0, 0, PI); ctx.stroke(); ctx.lineWidth = 1.5;
  });
  ctx.restore();
  const lab = sq(q, 0.12, 0.22);
  glowLabel(ctx, strings.anubisPans[0], pans[0][0], pans[0][1] + 34, '#F1C27A', 12, 'center', lab * em);
  glowLabel(ctx, strings.anubisPans[1], pans[1][0], pans[1][1] + 34, '#F1C27A', 12, 'center', lab * em);

  // Cilindros de bases de datos que caen y rebotan en los platillos
  const count = [0, 0];
  strings.anubisDbs.forEach(([name, pan], k) => {
    const d = clamp01((q - 0.22 - k * 0.08) / 0.08);
    const j = count[pan]!++;
    if (d <= 0) return;
    const tx = pans[pan][0], ty = pans[pan][1] - 12 - j * 24;
    const bounce = d >= 1 ? 0 : d > 0.8 ? Math.sin(((d - 0.8) / 0.2) * PI) * 8 : 0;
    const y = d < 0.8 ? lerp(ty - 260, ty, easeInCubic(d / 0.8)) : ty - bounce;
    ctx.save(); ctx.globalAlpha *= sq(d, 0, 0.3) * em;
    ctx.fillStyle = '#1C1710'; ctx.strokeStyle = '#F1C27A'; ctx.lineWidth = 1.5; ctx.shadowColor = '#E8B04A'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.ellipse(tx, y + 9, 44, 6, 0, 0, PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(tx - 44, y - 9, 88, 18);
    ctx.beginPath(); ctx.moveTo(tx - 44, y - 9); ctx.lineTo(tx - 44, y + 9); ctx.moveTo(tx + 44, y - 9); ctx.lineTo(tx + 44, y + 9); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(tx, y - 9, 44, 6, 0, 0, PI * 2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.fillStyle = '#FFE2B0'; ctx.font = '700 10px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(name, tx, y + 1);
    ctx.restore();
  });
  embers(ctx, world.parts, q, t, reduce, '255,200,120', em * 0.5, 700, 0.3);
  mist(ctx, 232, 320, '255,190,90', em);
};
