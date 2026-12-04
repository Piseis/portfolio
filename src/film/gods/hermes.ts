/**
 * Hermes corriendo, para el salto entre secciones (src/film/jumps/hermes.ts). En el prototipo era el dios de la
 * sección 05; ahora esa sección es de Quetzalcóatl y Hermes solo aparece en el salto.
 */
import { PI } from '../core/math';
import { eyes } from '../render/fx';
import { ARM, blob, chain, foot, HEAD_PROFILE, hand, LEG, limb, silhouette, spline, tf, type Chain, type Pt, type Shapes } from '../render/rig';

/** Pluma unitaria a lo largo de +x (de la raíz a la punta redondeada), algo curvada hacia arriba. */
const PLUME: Pt[] = [[0, -0.3], [0.3, -0.5], [0.65, -0.5], [0.9, -0.36], [1.03, -0.12], [1.0, 0.06], [0.82, 0.22], [0.5, 0.36], [0.2, 0.36], [0, 0.26]];

/**
 * Ala emplumada del talón: cinco plumas en abanico hacia atrás (las de abajo, más largas), con huecos entre las
 * puntas, y una capa de plumas cortas que cubre las raíces. `u`: unidad de tamaño; `a`: giro del ala.
 */
function plumedWing(F: Shapes, plumes: Path2D[], x: number, y: number, u: number, a: number, flap: number) {
  const feather = (ang: number, len: number, wid: number, from: number, outline: boolean) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    const pts = PLUME.map(([px, py]): Pt => {
      const lx = from + px * len, ly = py * wid;
      return [x + lx * c - ly * s, y + lx * s + ly * c];
    });
    const path = spline(pts, true);
    F.push(path); if (outline) plumes.push(path);
  };
  const spread = 0.27 + flap * 0.05;
  for (let i = 0; i < 5; i++) feather(PI + a + 0.2 + i * spread, u * (2.5 - i * 0.22), u * 0.52, u * 0.2, true);
  // plumas cortas (coberteras) sobre las raíces
  for (let i = 0; i < 3; i++) feather(PI + a + 0.45 + i * 0.4, u * 1.1, u * 0.58, 0, false);
}

/** Tamaño de las alas de los talones en el salto: mayores que en el prototipo, para que se noten. */
export const HERMES_WINGS = 2.1;

/**
 * Hermes corriendo, a contraluz y mirando a la derecha, con los pies en y≈230. `ph`: fase de la zancada;
 * `cw`: aleteo de capa y alas; `eyeA`: brillo de los ojos; `wings`: tamaño de las alas de los talones
 * (1 = las del prototipo; con más de 1, abanico de plumas).
 */
export function hermesRunner(ctx: CanvasRenderingContext2D, ph: number, cw: number, eyeA: number, wings = 1) {
  ctx.translate(0, -10 * (0.5 + 0.5 * Math.cos(2 * ph)));
  const F: Shapes = [];
  const plumes: Path2D[] = [];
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
      plumedWing(F, plumes, fx2 - 6, fy - 6, 13 * wings, fa * 0.3 + flap * 0.12, flap);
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
  // contorno tenue de cada pluma, para que el ala se lea emplumada y no como una sola membrana
  if (plumes.length) {
    ctx.save(); ctx.strokeStyle = 'rgba(159,210,255,0.4)'; ctx.lineWidth = 1.1;
    for (const pl of plumes) ctx.stroke(pl);
    ctx.restore();
  }
  eyes(ctx, [[hcx + 14, hcy - 3, 4]], '#DDF0FF', eyeA);
}
