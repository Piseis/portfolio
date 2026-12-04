/**
 * 03 Backend — Thor: anticipación, alza el martillo cargado de rayos y golpea el suelo. El suelo se agrieta
 * desde el impacto y al final de cada grieta se enciende una runa con una tecnología del backend.
 */
import { clamp01, easeInCubic, easeOutCubic, lerp, mirror, PI, rampBack, ramp as sq, smoothstep } from '../core/math';
import { backlight, eyes, jagged, mist, orb } from '../render/fx';
import { ARM, BEARD, blob, chain, foot, HEAD, hand, LEG, limb, neck, silhouette, spline, tf, torso, type Shapes } from '../render/rig';
import type { God } from './types';

export const thor: God = ({ ctx, q, t, reduce, world, strings }) => {
  const em = sq(q, 0, 0.15);
  // Más alto que los demás dioses: deja sitio delante de los pies para el suelo de runas.
  ctx.translate(0, (1 - easeOutCubic(em)) * 50 - 90);
  backlight(ctx, 0, -120, 380, '110,160,255', 0.42 * em);

  // Fases del golpe
  const dip = sq(q, 0.08, 0.14) * (1 - sq(q, 0.14, 0.22));
  const rais = rampBack(q, 0.14, 0.42);
  const wind = sq(q, 0.54, 0.6);
  const slam = easeInCubic((q - 0.6) / 0.04);
  const settle = q > 0.64 ? Math.sin(clamp01((q - 0.64) / 0.08) * PI) * (1 - clamp01((q - 0.64) / 0.08)) : 0;
  const trem = reduce ? 0 : sq(q, 0.42, 0.46) * (1 - wind) * Math.sin(t / 25) * 0.03;
  let up = lerp(1.3, -1.9, rais) + dip * 0.35 - wind * 0.4 + trem;
  let fo = lerp(1.45, -2.25, rais) + dip * 0.3 - wind * 0.35 + trem;
  if (slam > 0) { up = lerp(-2.3, 0.42, slam) - settle * 0.15; fo = lerp(-2.6, 0.7, slam) - settle * 0.2; }
  const crouch = dip * 8 + slam * 14 * (1 - clamp01((q - 0.66) / 0.1)) + settle * 6;
  const impact = q >= 0.64, since = clamp01((q - 0.64) / 0.12);

  const F: Shapes = [];
  // Capa al viento
  const wv = reduce ? 0 : t / 380, wind2 = 1 + slam * 0.6;
  blob(F, [[-56, -116], [56, -116], [84 + Math.sin(wv) * 8 * wind2, -20], [100 + Math.sin(wv + 1) * 14 * wind2, 120], [118 + Math.sin(wv + 1.6) * 18 * wind2, 222], [60, 206 + Math.sin(wv + 2) * 8], [0, 218 + Math.sin(wv + 2.5) * 6], [-60, 210 + Math.sin(wv + 3) * 8], [-118 + Math.sin(wv + 1.4) * 18 * wind2, 222], [-100 + Math.sin(wv + 0.6) * 14 * wind2, 120], [-84 + Math.sin(wv) * 8 * wind2, -20]]);
  ctx.translate(0, crouch);
  for (const s of [-1, 1]) {
    const a = PI / 2 - s * (0.26 + crouch * 0.006);
    const J = chain(s * 24, 40, a, 98 - crouch * 0.3, a + s * (0.18 + crouch * 0.01), 96);
    limb(F, [[J[0][0], J[0][1]], J[1], [J[2][0], J[2][1] - crouch]], LEG, 21);
    foot(F, J[2][0], J[2][1] - crouch + 2, 18, s < 0 ? 0.1 : -0.1, s < 0 ? -1 : 1);
  }
  torso(F, { nw: 16, sw: 72, cw: 58, ww: 42, hw: 42 }, reduce ? 0 : Math.sin(t / 650) * 0.012);
  neck(F, 17, -128, -146);
  blob(F, tf(HEAD, 0, -166, 28, 0));
  blob(F, tf(BEARD, 0, -166, 28, 0));
  blob(F, tf([[-1.05, -0.15], [-0.95, -0.8], [0, -1.22], [0.95, -0.8], [1.05, -0.15], [0, -0.35]], 0, -166, 28));
  for (const s of [-1, 1]) blob(F, tf([[0.9, -0.5], [1.6, -1.2], [2.25, -1.9], [2.0, -1.35], [2.4, -1.5], [1.7, -0.8], [1.05, -0.25]], 0, -166, 28, 0, s));
  const JL = chain(-66, -108, mirror(1.15 - crouch * 0.01), 84, mirror(1.75), 76);
  limb(F, JL, ARM, 17); hand(F, JL[2], mirror(1.75), 13, false, -1);
  const JR = chain(66, -108, up, 84, fo, 78);
  limb(F, JR, ARM, 17);
  const [hx, hy] = JR[2];
  const dx = Math.cos(fo), dy = Math.sin(fo), nx = -dy, ny = dx;
  hand(F, JR[2], fo, 13, false, 1);
  // Mango y cabeza del martillo
  F.push(spline([[hx - dx * 14 + nx * 5, hy - dy * 14 + ny * 5], [hx + dx * 50 + nx * 5, hy + dy * 50 + ny * 5], [hx + dx * 50 - nx * 5, hy + dy * 50 - ny * 5], [hx - dx * 14 - nx * 5, hy - dy * 14 - ny * 5]], true));
  const hcx = hx + dx * 66, hcy = hy + dy * 66;
  blob(F, [[hcx + nx * 40 - dx * 19, hcy + ny * 40 - dy * 19], [hcx + nx * 44, hcy + ny * 44], [hcx + nx * 40 + dx * 19, hcy + ny * 40 + dy * 19], [hcx + dx * 21, hcy + dy * 21], [hcx - nx * 40 + dx * 19, hcy - ny * 40 + dy * 19], [hcx - nx * 44, hcy - ny * 44], [hcx - nx * 40 - dx * 19, hcy - ny * 40 - dy * 19], [hcx - dx * 21, hcy - dy * 21]]);
  silhouette(ctx, F, '#9CC2FF', 18, -230, 230);
  eyes(ctx, [[-9, -170], [9, -170]], '#D8E8FF', em);

  // Carga eléctrica en el martillo
  const charge = sq(q, 0.3, 0.45) * (1 - sq(q, 0.62, 0.66));
  if (charge > 0.02 && !reduce) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(200,225,255,${charge})`; ctx.lineWidth = 2; ctx.shadowColor = '#9CC2FF'; ctx.shadowBlur = 18;
    for (let k = 0; k < 4; k++) { const a = Math.random() * PI * 2, l = 40 + Math.random() * 70; jagged(ctx, hcx, hcy, hcx + Math.cos(a) * l, hcy + Math.sin(a) * l, 6, 14); }
    ctx.restore(); orb(ctx, hcx, hcy, 18, '150,190,255', charge * 0.8);
  }
  ctx.translate(0, -crouch);

  // Impacto: destello, onda y esquirlas
  if (impact) {
    const ix = hcx, iy = 232;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fl = 1 - smoothstep(since);
    backlight(ctx, ix, iy - 20, 320, '170,205,255', fl * 0.9);
    ctx.strokeStyle = `rgba(200,225,255,${fl})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(ix, iy, 30 + since * 420, 6 + since * 60, 0, 0, PI * 2); ctx.stroke();
    for (const d of world.debris.slice(0, 50)) {
      const k = since * 1.3, x = ix + d.vx * k * 260, y = iy + d.vy * k * 260 + k * k * 220;
      if (y > iy + 2) continue;
      ctx.strokeStyle = `rgba(200,225,255,${fl})`; ctx.lineWidth = 1.5 + d.s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - d.vx * 10, y - (d.vy + k) * 10); ctx.stroke();
    }
    ctx.restore();
  }
  floorRunes(ctx, hcx, q, t, reduce, strings.thorRunes);
  mist(ctx, 232, 320, '120,170,255', em);
};

const FLOOR = 232;

/** Runas (futhark simplificado): trazos [x1, y1, x2, y2] en una celda de ±0.5 × ±0.8. */
const GLYPHS: ReadonlyArray<ReadonlyArray<readonly [number, number, number, number]>> = [
  [[0, -0.8, 0, 0.8], [0, -0.35, 0.45, -0.75], [0, 0.05, 0.45, -0.35]], // fehu
  [[-0.35, 0.8, -0.35, -0.8], [-0.35, -0.8, 0.4, -0.3], [0.4, -0.3, 0.4, 0.8]], // uruz
  [[0, -0.8, 0, 0.8], [0, -0.4, 0.45, 0], [0.45, 0, 0, 0.4]], // thurisaz
  [[0, -0.8, 0, 0.8], [0, -0.8, 0.45, -0.4], [0, -0.3, 0.45, 0.1]], // ansuz
  [[-0.4, -0.8, 0.4, 0.8], [0.4, -0.8, -0.4, 0.8]], // gebo
  [[0, -0.8, 0, 0.8], [0, -0.8, 0.45, -0.45], [0.45, -0.45, 0, -0.1]], // wunjo
  [[-0.35, -0.8, -0.35, 0.8], [0.35, -0.8, 0.35, 0.8], [-0.35, -0.25, 0.35, 0.25]], // hagalaz
  [[0, -0.8, 0, 0.8], [0, -0.8, -0.45, -0.35], [0, -0.8, 0.45, -0.35]], // tiwaz
];

/** Huecos en el suelo, delante de Thor: fila del fondo (más pequeña) y fila de delante. [x, y, escala] */
const SLOTS: ReadonlyArray<readonly [number, number, number]> = [
  [-280, 244, 0.82], [-140, 244, 0.82], [0, 244, 0.82], [140, 244, 0.82], [280, 244, 0.82],
  [-275, 318, 1], [-100, 318, 1], [100, 318, 1], [275, 318, 1],
];

/** Pseudoaleatorio fijo (las grietas no tiemblan de un fotograma a otro). */
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function floorRunes(ctx: CanvasRenderingContext2D, ix: number, q: number, t: number, reduce: boolean, labels: readonly string[]) {
  if (q < 0.64) return;
  // Las grietas llegan antes a las runas más cercanas al impacto.
  const order = SLOTS.map((s, k) => ({ k, d: Math.hypot(s[0] - ix, (s[1] - FLOOR) * 3) })).sort((a, b) => a.d - b.d);
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // Suelo hundido alrededor del impacto
  const sink = sq(q, 0.64, 0.7);
  ctx.save(); ctx.fillStyle = `rgba(2,4,10,${0.75 * sink})`;
  ctx.beginPath(); ctx.ellipse(ix, FLOOR + 6, 70 * sink, 14 * sink, 0, 0, PI * 2); ctx.fill(); ctx.restore();

  order.forEach(({ k }, rank) => {
    const [sx, sy, sc] = SLOTS[k]!;
    const t0 = 0.645 + rank * 0.018;
    const grow = clamp01((q - t0) / 0.07);
    if (grow <= 0) return;
    // Grieta: quebrada con desvíos fijos, crece del impacto a la runa
    const n = 9, pts: Array<[number, number]> = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, j = i === 0 || i === n ? 0 : (hash(k * 31 + i) - 0.5);
      pts.push([lerp(ix, sx, u) + j * 26, lerp(FLOOR + 2, sy, u) + j * 7]);
    }
    const reach = grow * n, whole = Math.floor(reach);
    const path = new Path2D(); path.moveTo(pts[0]![0], pts[0]![1]);
    for (let i = 1; i <= whole; i++) path.lineTo(pts[i]![0], pts[i]![1]);
    if (whole < n) { const a = pts[whole]!, b = pts[whole + 1]!, f = reach - whole; path.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); }
    ctx.strokeStyle = 'rgba(2,4,10,0.95)'; ctx.lineWidth = 5; ctx.stroke(path);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const hot = 0.55 + 0.45 * (1 - sq(q, t0 + 0.07, t0 + 0.2));
    ctx.strokeStyle = `rgba(160,200,255,${hot})`; ctx.lineWidth = 1.6; ctx.shadowColor = '#9CC2FF'; ctx.shadowBlur = 10;
    ctx.stroke(path);
    // Ramas cortas
    if (whole >= 3) for (let i = 2; i < Math.min(whole, n - 1); i += 3) {
      const [bx, by] = pts[i]!, a = (hash(k * 17 + i) - 0.5) * 2.4, l = 14 + hash(k + i * 5) * 18;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * l, by + Math.sin(a) * l * 0.3); ctx.stroke();
    }
    ctx.restore();
  });

  // Runas encima de todas las grietas: se encienden cuando llega la suya y suben un poco del suelo
  order.forEach(({ k }, rank) => {
    const [sx, sy, sc] = SLOTS[k]!;
    const t0 = 0.645 + rank * 0.018;
    const on = sq(q, t0 + 0.06, t0 + 0.12);
    if (on <= 0) return;
    const pulse = reduce ? 1 : 0.85 + 0.15 * Math.sin(t / 320 + k * 1.7);
    backlight(ctx, sx, sy, 46 * sc, '120,170,255', 0.55 * on * pulse);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(170,210,255,${0.7 * on})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(sx, sy, 24 * sc, 6 * sc, 0, 0, PI * 2); ctx.stroke();
    const gh = 26 * sc, gy = sy - gh * 0.95 - on * 6 * sc;
    ctx.strokeStyle = `rgba(214,230,255,${on})`; ctx.lineWidth = 2.6 * sc; ctx.shadowColor = '#9CC2FF'; ctx.shadowBlur = 14 * pulse;
    ctx.beginPath();
    for (const [x1, y1, x2, y2] of GLYPHS[k % GLYPHS.length]!) { ctx.moveTo(sx + x1 * gh * 0.6, gy + y1 * gh * 0.6); ctx.lineTo(sx + x2 * gh * 0.6, gy + y2 * gh * 0.6); }
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= on; ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // Contorno oscuro para que la etiqueta se lea sobre las grietas
    ctx.strokeStyle = 'rgba(3,5,10,0.9)'; ctx.lineWidth = 5; ctx.strokeText(labels[k] ?? '', sx, sy + 19);
    ctx.fillStyle = '#D6E6FF'; ctx.shadowColor = '#5E8BFF'; ctx.shadowBlur = 8;
    ctx.fillText(labels[k] ?? '', sx, sy + 19);
    ctx.restore();
  });
  ctx.restore();
}
