/** 05 Servicios e integraciones — Hermes: corre entre columnas y lanza mensajes de luz a los nodos. */
import { clamp01, easeOutCubic, PI, ramp as sq } from '../core/math';
import { backlight, eyes, glowLabel, orb } from '../render/fx';
import { ARM, blob, chain, foot, HEAD_PROFILE, hand, LEG, limb, silhouette, tf, type Chain, type Shapes } from '../render/rig';
import type { God } from './types';

export const hermes: God = ({ ctx, q, t, reduce, strings }) => {
  const em = sq(q, 0, 0.15);
  backlight(ctx, -120, -100, 380, '140,200,255', 0.4 * em);

  // Columnas y suelo que pasan (paralaje)
  const speed = reduce ? 0 : t * 0.22;
  ctx.save(); ctx.globalAlpha *= 0.85 * em;
  for (let k = 0; k < 6; k++) {
    const x = (((k * 290 - (q * 3400 + speed)) % 1740) + 1740) % 1740 - 870;
    ctx.fillStyle = '#0A0D13'; ctx.strokeStyle = 'rgba(140,200,255,0.25)'; ctx.lineWidth = 1;
    ctx.fillRect(x - 18, -150, 36, 382); ctx.strokeRect(x - 18, -150, 36, 382);
    ctx.fillRect(x - 30, -168, 60, 18); ctx.strokeRect(x - 30, -168, 60, 18);
  }
  ctx.strokeStyle = 'rgba(160,210,255,0.35)';
  for (let k = 0; k < 14; k++) {
    const x = (((k * 130 - (q * 5200 + speed * 1.6)) % 1820) + 1820) % 1820 - 910;
    ctx.beginPath(); ctx.moveTo(x, 236 + (k % 3) * 4); ctx.lineTo(x + 60, 236 + (k % 3) * 4); ctx.stroke();
  }
  ctx.restore();

  // Ciclo de carrera
  ctx.save(); ctx.translate(-150, 0);
  hermesRunner(ctx, reduce ? q * 40 : q * 30 + t / 130, reduce ? 0 : t / 150, em, HERMES_WINGS);
  ctx.restore();

  // Mensajes de luz hacia cada nodo
  strings.hermesNodes.forEach((n, k) => {
    const nx = 170, ny = -190 + k * 92;
    const u = clamp01((q - 0.15 - k * 0.12) / 0.14);
    if (u > 0 && u < 1) {
      const sx = -60, sy = -60;
      for (let tr = 0; tr < 8; tr++) {
        const uu = easeOutCubic(clamp01(u - tr * 0.03)), cxp = 40, cyp = Math.min(sy, ny) - 120;
        const x = (1 - uu) * (1 - uu) * sx + 2 * (1 - uu) * uu * cxp + uu * uu * nx;
        const y = (1 - uu) * (1 - uu) * sy + 2 * (1 - uu) * uu * cyp + uu * uu * ny;
        orb(ctx, x, y, 5 - tr * 0.5, '150,210,255', (1 - tr / 8) * em);
      }
    }
    if (u >= 1) {
      const pulse = reduce ? 1 : 0.75 + 0.25 * Math.sin(t / 300 + k);
      ctx.save(); ctx.globalAlpha *= em; ctx.strokeStyle = `rgba(160,215,255,${pulse})`; ctx.lineWidth = 2; ctx.shadowColor = '#9FD2FF'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(nx, ny, 12, 0, PI * 2); ctx.stroke(); ctx.restore();
      orb(ctx, nx, ny, 4, '150,210,255', em);
      glowLabel(ctx, n, nx + 24, ny, '#DDF0FF', 15, 'left', em);
    }
  });
};

/** Tamaño de las alas de los talones (en su sección y en el salto): mayores que en el prototipo, para que se noten. */
export const HERMES_WINGS = 2.1;

/**
 * Hermes corriendo, a contraluz y mirando a la derecha, con los pies en y≈230. `ph`: fase de la zancada;
 * `cw`: aleteo de capa y alas; `eyeA`: brillo de los ojos; `wings`: tamaño de las alas de los talones
 * (1 = las del prototipo; con más de 1, ala de perfil con plumas). Lo usan su sección y el salto.
 */
export function hermesRunner(ctx: CanvasRenderingContext2D, ph: number, cw: number, eyeA: number, wings = 1) {
  ctx.translate(0, -10 * (0.5 + 0.5 * Math.cos(2 * ph)));
  const F: Shapes = [];
  const lean = 0.2;
  const legs: Array<{ k: number; J: Chain; shin: number }> = [];
  const arms: Array<{ up: number; fo: number }> = [];
  for (const k of [0, 1]) {
    const p2 = ph + k * PI;
    const thigh = PI / 2 - 0.78 * Math.sin(p2);
    const bend = 0.15 + 1.45 * Math.pow(0.5 + 0.5 * Math.cos(p2 + 0.35), 1.6);
    const shin = thigh + bend;
    legs.push({ k, J: chain(0, 40, thigh, 94, shin, 92), shin });
    const upA = PI / 2 + 0.85 * Math.sin(p2);
    arms.push({ up: upA, fo: upA - (1.25 + 0.35 * Math.sin(p2)) });
  }
  const sh = [Math.sin(lean) * 140 + 2, -102] as const;
  const drawLeg = (l: (typeof legs)[number]) => {
    limb(F, l.J, LEG, 15);
    const [fx2, fy] = l.J[2];
    const fa = l.shin - PI / 2 - 0.15;
    foot(F, fx2, fy, 13, fa, 1);
    // alas del talón
    const flap = Math.sin(cw * 3 + l.k);
    if (wings > 1) {
      // ala grande (salto entre secciones): ala de perfil, arco alto delante y plumas escalonadas hacia atrás
      const o = flap * 0.18;
      blob(F, tf([[0.2, 0.15], [-0.15, -0.9], [-0.7, -1.7 + o], [-1.5, -1.85 + o * 1.3], [-2.7, -1.5 + o * 1.5], [-2.05, -1.05 + o], [-2.45, -0.8 + o * 0.8], [-1.7, -0.55 + o * 0.5], [-1.95, -0.25 + o * 0.4], [-1.15, -0.12], [-1.2, 0.12], [-0.4, 0.05]], fx2 - 6, fy - 6, 13 * wings, fa * 0.3));
    } else {
      blob(F, tf([[0, -0.2], [-1.6, -1.3 - flap * 0.3], [-1.2, -0.6], [-2.0, -0.7 - flap * 0.25], [-0.2, 0.25]], fx2 - 4, fy - 6, 13, fa));
    }
  };
  const drawArm = (a: (typeof arms)[number], front: boolean) => {
    const J = chain(sh[0], sh[1], a.up, 70, a.fo, 64);
    limb(F, J, ARM, 11); hand(F, J[2], a.fo, 9, front, 1);
  };
  drawArm(arms[1]!, false);
  drawLeg(legs[1]!);
  // capa
  blob(F, [[8, -112], [-56 - Math.sin(cw) * 16, -100], [-112, -54 + Math.sin(cw * 1.3) * 12], [-96, -28 + Math.sin(cw * 1.7) * 8], [-60, -40], [-6, -66]]);
  blob(F, tf([[-0.4, -0.95], [-0.55, -0.5], [-0.5, 0.05], [-0.38, 0.55], [-0.2, 0.95], [0.22, 0.98], [0.32, 0.5], [0.42, 0.0], [0.6, -0.55], [0.42, -0.95], [0.0, -1.06]], Math.sin(lean) * 70, -38, 90, lean));
  blob(F, tf([[-0.6, 0.6], [-0.5, -0.4], [0.5, -0.4], [0.7, 0.6]], Math.sin(lean) * 150, -134, 16, lean));
  // cabeza de perfil con petaso alado
  const hcx = Math.sin(lean) * 175 + 8, hcy = -152;
  blob(F, tf(HEAD_PROFILE, hcx, hcy, 24, 0.08));
  const brim = new Path2D(); brim.ellipse(hcx + 2, hcy - 22, 40, 7, 0.08, 0, PI * 2); F.push(brim);
  blob(F, tf([[-0.9, 0.1], [-0.75, -0.6], [0, -0.85], [0.75, -0.6], [0.9, 0.1]], hcx, hcy - 24, 24, 0.08));
  blob(F, tf([[-0.2, 0], [-1.7, -1.0 - Math.sin(cw * 2) * 0.2], [-1.2, -0.45], [-2.0, -0.5], [-0.4, 0.3]], hcx - 16, hcy - 26, 16, 0));
  drawLeg(legs[0]!);
  drawArm(arms[0]!, true);
  silhouette(ctx, F, '#9FD2FF', 16, -210, 230);
  eyes(ctx, [[hcx + 14, hcy - 3, 4]], '#DDF0FF', eyeA);
}
