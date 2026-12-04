/** 07 Trayectoria — Cronos: gira el reloj de arena y un arco del tiempo enciende cada trabajo. */
import { clamp01, easeOutCubic, lerp, mirror, PI, ramp as sq, smoothstep } from '../core/math';
import { backlight, eyes, glowLabel, mist, orb } from '../render/fx';
import { blob, chain, hand, limb, silhouette, SLEEVE, spline, type Pt, type Shapes } from '../render/rig';
import type { God } from './types';

export const cronos: God = ({ ctx, q, t, reduce, strings }) => {
  const em = sq(q, 0, 0.15);
  ctx.translate(0, (1 - easeOutCubic(em)) * 50);
  backlight(ctx, 0, -110, 400, '230,200,140', 0.32 * em);

  // Arco del tiempo con marcas
  const sp = sq(q, 0.22, 0.95);
  ctx.save(); ctx.globalAlpha *= em; ctx.strokeStyle = 'rgba(230,200,140,0.45)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, 238, PI, PI * 2); ctx.stroke();
  for (let k = 0; k <= 24; k++) {
    const a = PI + (k / 24) * PI;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 238, Math.sin(a) * 238); ctx.lineTo(Math.cos(a) * (k % 6 ? 230 : 222), Math.sin(a) * (k % 6 ? 230 : 222)); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,214,140,0.9)'; ctx.lineWidth = 3; ctx.shadowColor = '#E8B04A'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(0, 0, 238, PI, PI + sp * PI); ctx.stroke();
  ctx.restore();
  const jobs = strings.cronosJobs;
  jobs.forEach((j, k) => {
    const f = (k + 0.5) / jobs.length, a = PI + f * PI, lit = sp >= f;
    const x = Math.cos(a) * 238, y = Math.sin(a) * 238;
    if (lit) orb(ctx, x, y, 7, '255,214,140', em);
    else { ctx.save(); ctx.globalAlpha *= em * 0.5; ctx.strokeStyle = '#E6C88A'; ctx.beginPath(); ctx.arc(x, y, 6, 0, PI * 2); ctx.stroke(); ctx.restore(); }
    glowLabel(ctx, j, Math.cos(a) * 262, Math.sin(a) * 262 - 6, lit ? '#FFF0D0' : '#8A8270', 12, Math.cos(a) > 0.3 ? 'left' : Math.cos(a) < -0.3 ? 'right' : 'center', em * (lit ? 1 : 0.6));
  });

  const F: Shapes = [];
  // Túnica
  const sw = reduce ? 0 : t / 900;
  blob(F, [[0, -212], [-30, -204], [-46, -178], [-50, -146], [-70, -124], [-84, -60], [-96, 40], [-112 + Math.sin(sw) * 5, 150], [-124 + Math.sin(sw + 0.5) * 8, 230], [-70, 224 + Math.sin(sw + 1) * 4], [-20, 232], [30, 224 + Math.sin(sw + 1.5) * 4], [80, 230], [122 + Math.sin(sw + 2) * 8, 230], [110 + Math.sin(sw + 2.4) * 5, 150], [94, 40], [82, -60], [70, -124], [50, -146], [46, -178], [30, -204]]);
  // Brazo con la guadaña
  const JS = chain(62, -112, 0.92, 72, -0.28, 62);
  limb(F, JS, SLEEVE, 16); const sh = JS[2];
  hand(F, sh, -0.28, 9, false, 1);
  F.push(spline([[sh[0] + 16, sh[1] + 300], [sh[0] - 18, sh[1] - 185], [sh[0] - 26, sh[1] - 185], [sh[0] + 8, sh[1] + 300]], true));
  const bx = sh[0] - 22, by = sh[1] - 185;
  const blade: Pt[] = [];
  for (let k = 0; k <= 12; k++) { const u = k / 12; blade.push([lerp(bx, bx - 200, u), by + Math.sin(u * PI) * -50 + u * 40]); }
  for (let k = 12; k >= 0; k--) { const u = k / 12; blade.push([lerp(bx, bx - 200, u) + 4, by + Math.sin(u * PI) * -50 * 0.55 + u * 40 + 12 * (1 - u)]); }
  F.push(spline(blade, true));
  // Brazo con el reloj de arena
  const JG = chain(-62, -112, mirror(0.95), 72, mirror(0.15), 64);
  limb(F, JG, SLEEVE, 16); const gp = JG[2];
  hand(F, gp, mirror(0.15), 9, true, 1);
  silhouette(ctx, F, '#E6C88A', 16, -280, 230);
  eyes(ctx, [[-10, -168, 4], [10, -168, 4]], '#FFE6A8', em);

  // Reloj de arena: primero gira, luego la arena cae al ritmo del arco
  const flip = smoothstep(clamp01((q - 0.06) / 0.14));
  const swing = flip < 1 ? Math.sin(flip * PI) * 10 : 0;
  ctx.save(); ctx.translate(gp[0] - 30, gp[1] - 10 - swing); ctx.globalAlpha *= em;
  const glass = () => {
    ctx.strokeStyle = '#F1D49A'; ctx.lineWidth = 2; ctx.shadowColor = '#E8B04A'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.moveTo(-26, -46); ctx.lineTo(26, -46); ctx.moveTo(-26, 46); ctx.lineTo(26, 46);
    ctx.moveTo(-20, -44); ctx.quadraticCurveTo(-20, -6, -3, 0); ctx.quadraticCurveTo(-20, 6, -20, 44);
    ctx.moveTo(20, -44); ctx.quadraticCurveTo(20, -6, 3, 0); ctx.quadraticCurveTo(20, 6, 20, 44); ctx.stroke(); ctx.shadowBlur = 0;
  };
  ctx.fillStyle = '#E8B04A';
  if (flip < 1) {
    ctx.rotate(flip * PI); glass();
    ctx.beginPath(); ctx.moveTo(-18, 42); ctx.lineTo(18, 42); ctx.lineTo(10, 16); ctx.lineTo(-10, 16); ctx.closePath(); ctx.fill();
  } else {
    glass();
    const top = 1 - sp, bot = sp;
    if (top > 0.01) { ctx.beginPath(); const h = 26 * top; ctx.moveTo(-14 * top - 3, -4 - h); ctx.lineTo(14 * top + 3, -4 - h); ctx.lineTo(3, -4); ctx.lineTo(-3, -4); ctx.closePath(); ctx.fill(); }
    if (bot > 0.01) { ctx.beginPath(); const h = 26 * bot; ctx.moveTo(-18, 42); ctx.lineTo(18, 42); ctx.lineTo(10 * bot, 42 - h); ctx.lineTo(-10 * bot, 42 - h); ctx.closePath(); ctx.fill(); }
    if (top > 0.01 && bot < 0.99) ctx.fillRect(-1, -2, 2, 44 - 26 * bot);
  }
  ctx.restore();
  mist(ctx, 232, 320, '230,200,140', em);
};
